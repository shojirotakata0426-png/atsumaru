// アツマル Cloudflare 中継：みんな共通のデータを数秒だけためて、まとめて配る（DBの負担を減らす）
const SB = 'https://xzofibxlfescszjhrjyd.supabase.co';
const KEY = 'sb_publishable_cYyr1WV1gKj2rJiH7pp_5A_0Azg4lpl';
// 関数名 → ためておく秒数（ログイン中の人に関係なく、全員に同じ結果を返す関数だけ）
const ALLOW = { geo_world: 3 };
const mem = new Map();
const inflight = new Map();

function out(v, how) {
  return new Response(v.body, {
    status: v.status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-edge': how,
      'x-age': String(Math.max(0, Date.now() - v.t)),
    },
  });
}

async function edge(req, fn, ctx) {
  const ttl = ALLOW[fn];
  if (!ttl) return new Response('{"message":"not allowed"}', { status: 404, headers: { 'x-edge': 'deny' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'x-edge': 'opt' } });
  const body = req.method === 'POST' ? await req.text() : '{}';
  if (body.length > 400) return new Response('{"message":"too big"}', { status: 400, headers: { 'x-edge': 'deny' } });
  const key = fn + '|' + body;
  const now = Date.now();
  const c = mem.get(key);
  if (c && now - c.t < ttl * 1000) return out(c, 'mem');
  const ck = new Request('https://edge.atsumaru.cache/' + encodeURIComponent(key));
  try {
    const hit = await caches.default.match(ck);
    if (hit) {
      const t = +hit.headers.get('x-t') || now;
      if (now - t < ttl * 1000) {
        const v = { t, body: await hit.text(), status: 200 };
        mem.set(key, v);
        return out(v, 'cache');
      }
    }
  } catch (e) {}
  let p = inflight.get(key);
  const shared = !!p;
  if (!p) {
    p = (async () => {
      const r = await fetch(SB + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { apikey: KEY, 'content-type': 'application/json', accept: 'application/json' },
        body,
      });
      return { t: Date.now(), body: await r.text(), status: r.status };
    })();
    inflight.set(key, p);
    p.finally(() => inflight.delete(key)).catch(() => {});
  }
  let v;
  try {
    v = await p;
  } catch (e) {
    if (c) return out(c, 'stale');
    return new Response('{"message":"upstream fetch failed"}', { status: 503, headers: { 'x-edge': 'err' } });
  }
  if (v.status === 200) {
    if (!shared) {
      if (mem.size > 300) mem.clear();
      mem.set(key, v);
      try {
        ctx.waitUntil(caches.default.put(ck, new Response(v.body, { headers: { 'content-type': 'application/json', 'cache-control': 'max-age=' + ttl, 'x-t': String(v.t) } })));
      } catch (e) {}
    }
    return out(v, shared ? 'join' : 'miss');
  }
  // DBが混んでいて失敗したときは、少し古くても前の結果を返す（30秒以内）
  if (c && now - c.t < 30000) return out(c, 'stale');
  return out(v, 'fail');
}

// 限定公開の期間と署名鍵は Pages の非公開 KV に置く。設定がない時は通常営業。
const earlyHeaders={'Cache-Control':'private, no-store','Vary':'Cookie'};
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{...earlyHeaders,...headers}});
const validId=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const handleRE=/^[a-z0-9_]{3,15}$/;
const hours=3600000;
async function signed(c,kind,id){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(c.secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=await crypto.subtle.sign('HMAC',key,enc.encode([kind,c.start,id].join(':')));
 return id+'.'+btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
async function verify(c,kind,value){
 if(typeof value!=='string'||value.length!==80)return null;
 const id=value.slice(0,36);
 if(!validId.test(id))return null;
 const expected=await signed(c,kind,id);
 let diff=0;for(let i=0;i<80;i++)diff|=expected.charCodeAt(i)^value.charCodeAt(i);
 return diff===0?id:null;
}
async function earlyAPI(req,kv,c){
 const end=c.start+72*hours;
 const reset={'Set-Cookie':'__Host-amEarly=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax'};
 if(req.method==='GET')return reply({active:true,end,updated:!!c.updated});
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},403);
 const raw=await req.text();if(raw.length>1200)return reply({},413);
 const {action,invite,name,handle}=JSON.parse(raw);
 if(!['status','lookup','register','setHandle'].includes(action))return reply({},400);
 const auth=req.headers.get('Authorization');
 const headers={apikey:KEY,'Content-Type':'application/json'};
 if(auth)headers.Authorization=auth;
 async function db(path,body){
   const res=await fetch(SB+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(9000)});
   if(!res.ok)throw new Error('db:'+res.status);
   return res.status===201?null:res.json();
 }
 const profile=async id=>(await db('/rest/v1/profiles?select=id,handle,invited_by&id=eq.'+id+'&limit=1'))[0];
 const sender=await verify(c,'invite',invite);
 if(action==='lookup'){
   if(!sender)return reply({invalid:true});
   const p=await profile(sender);
   return reply(p?.handle?{from:p.handle}:{invalid:true});
 }
 if(!auth?.startsWith('Bearer '))return reply({login:true},401);
 const user=await db('/auth/v1/user');
 const id=user.id;
 if(!validId.test(id))return reply({login:true},401);
 const key=(type,uid)=>[c.start,type,uid].join(':');
 const put=(type,uid,value)=>kv.put(key(type,uid),value,{expiration:Math.ceil(end/1000)+120});
 const pass=async()=>reply({allowed:true},200,{'Set-Cookie':'__Host-amEarly='+await signed(c,'play',id)+'; Path=/; Max-Age='+Math.max(1,Math.floor((end-Date.now())/1000))+'; Secure; HttpOnly; SameSite=Lax'});
 let p=await profile(id);
 if(p&&await kv.get(key('ok',id)))return pass();
 if((!p&&action==='register')||(p&&!p.handle&&action==='setHandle')){
   if(typeof handle!=='string'||!handleRE.test(handle)||!await db('/rest/v1/rpc/handle_available',{h:handle}))return reply({taken:true});
 }
 if(p&&!p.handle&&action==='setHandle'){
   const res=await fetch(SB+'/rest/v1/profiles?id=eq.'+id+'&handle=is.null',{method:'PATCH',headers,body:JSON.stringify({handle})});
   if(res.status===409)return reply({taken:true});
   if(!res.ok)throw Error('db');
   p=await profile(id);
 }
 let pending=null;
 if(!p&&action==='register'){
   if(typeof name!=='string'||!name.trim()||[...name.trim()].length>10||typeof handle!=='string'||!handleRE.test(handle))return reply({invalidForm:true});
   if(invite){
     const from=sender&&sender!==id&&await profile(sender);
     if(!from?.handle||!(Date.parse(user.created_at)>=c.start)||!user.is_anonymous)return reply({invalid:true});
     pending={from:sender,handle,created:user.created_at};
   }
   if(pending)await put('pending',id,JSON.stringify(pending));
   // INSERT のみ。既存プロフィールの上書き・後付け招待はしない。
   try{await db('/rest/v1/profiles',{id,name:name.trim(),handle,avatar:'ap:0',bio:''})}
   catch(e){if(e.message==='db:409')return reply({taken:true});throw e}
   p={id,handle};
 }
 if(!p)return reply({register:true},200,reset);
 if(!pending&&Date.parse(user.created_at)>=c.start)pending=await kv.get(key('pending',id),'json');
 if(pending&&pending.handle===p.handle&&pending.created===user.created_at){
   const from=await profile(pending.from);
   if(!from?.handle||from.id===id)return reply({invalid:true});
   if(!p.invited_by){
     const result=await db('/rest/v1/rpc/redeem_invite',{h:from.handle});
     if(!result?.ok||result.id!==from.id)return reply({retry:true});
   }else if(p.invited_by!==from.id)return reply({invalid:true});
   // 先に招待者へ付与。途中で切断されても pending から再開できる。
   if(!await kv.get(key('ok',from.id)))await put('ok',from.id,'1');
   await put('ok',id,'1');
   return pass();
 }
 return reply({handle:p.handle,link:p.handle?await signed(c,'invite',id):null,existing:!!invite},200,reset);
}
async function early(req,env,url){
 const api=url.pathname==='/api/early';
 const c=env.EARLY&&await env.EARLY.get('window','json');
 const now=Date.now();
 if(!c?.secret||!(now>=c.start&&now<c.start+72*hours))return api?reply({active:false,ready:!!env.EARLY}):null;
 if(api)return earlyAPI(req,env.EARLY,c);
 const cookie=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-amEarly=([^;]+)/)?.[1];
 const id=await verify(c,'play',cookie);
 // ゲームの本体は許可済みの時だけ返す。共有キャッシュには保存しない。
 const asset=await env.ASSETS.fetch(new URL(id?'/':'/early',url).href);
 if(!asset.ok)throw new Error('asset');
 const h=new Headers(asset.headers);h.delete('etag');h.delete('last-modified');
 for(const [k,v] of Object.entries(earlyHeaders))h.set(k,v);
 h.set('X-AM-Access',id?'open':'early');
 if(!id)return new Response(asset.body,{headers:h});
 const invite=await signed(c,'invite',id);
 h.delete('content-length');h.delete('content-encoding');
 const html=(await asset.text()).replace('<head>','<head><script>window.earlyUser="'+id+'";window.earlyInvite="'+invite+'";window.earlyEnd='+(c.start+72*hours)+';</script>');
 return new Response(html,{headers:h});
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if(u.pathname==='/api/early'||/^\/(?:index(?:\.html)?\/?)?$/.test(u.pathname)){
      try{const gate=await early(req,env,u);if(gate)return gate}
      catch(e){return u.pathname==='/api/early'?reply({retry:true},e.message==='db:401'?401:503):new Response('通信を確認して、もう一度開いてください。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8',...earlyHeaders}})}
    }
    if (u.pathname === '/api/ping') return new Response('{"ok":true}', { headers: { 'content-type': 'application/json', 'x-edge': 'ping' } });
        if (u.pathname === '/api/img-requests') {
      const r = await fetch('https://raw.githubusercontent.com/shojirotakata0426-png/atsumaru/dev/site/img-requests.md');
      return new Response(r.ok ? await r.text() : 'まだリストがありません', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } });
        }
    if (u.pathname.startsWith('/api/rpc/')) return edge(req, u.pathname.slice(9), ctx);
    return env.ASSETS.fetch(req);
  },
};
