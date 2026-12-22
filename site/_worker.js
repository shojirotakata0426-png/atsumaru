// アツマル Cloudflare Pages。プレイヤーごとの応答は共有しない。
const SB = 'https://xzofibxlfescszjhrjyd.supabase.co';
const KEY = 'sb_publishable_cYyr1WV1gKj2rJiH7pp_5A_0Azg4lpl';
// _headers は静的ファイル用。Worker が作る応答にも同じ制限を付ける。
const commonHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
  'Referrer-Policy': 'strict-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), payment=()',
};
const unavailable = { 'Cache-Control': 'private, no-store', 'Retry-After': '5' };

// 招待のフォームは最大1200文字。分割して送られた場合も読み込む量を制限する。
async function readForm(req) {
  const maxBytes = 4800;
  if (Number(req.headers.get('Content-Length')) > maxBytes) return { status: 413 };
  if (!req.body) return { status: 400 };
  const reader = req.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let raw = '', size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        try { await reader.cancel(); } catch {}
        return { status: 413 };
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    if (raw.length > 1200) return { status: 413 };
    const form = JSON.parse(raw);
    if (!form || typeof form !== 'object' || Array.isArray(form)) return { status: 400 };
    return { form };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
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
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin||!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return reply({},403);
 const {form,status}=await readForm(req);
 if(status)return reply({},status);
 const {action,invite,name,handle}=form;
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
   const res=await fetch(SB+'/rest/v1/profiles?id=eq.'+id+'&handle=is.null',{method:'PATCH',headers,body:JSON.stringify({handle}),signal:AbortSignal.timeout(9000)});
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

async function imageRequests() {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' };
  try {
    const r = await fetch('https://raw.githubusercontent.com/shojirotakata0426-png/atsumaru/dev/site/img-requests.md', {
      signal: AbortSignal.timeout(6000),
    });
    if (r.ok) return new Response(await r.text(), { headers: { ...headers, 'Cache-Control': 'public, max-age=300' } });
    if (r.status === 404) return new Response('まだリストがありません', { headers: { ...headers, 'Cache-Control': 'no-store' } });
  } catch {}
  return new Response('リストを取得できませんでした。しばらくしてからもう一度開いてください。', {
    status: 503, headers: { ...headers, ...unavailable },
  });
}

// 非公開の素材庫への引っこし用。暗号化した素材を、鍵を知っているときだけ元にもどす（終わったら消す）
async function libAsset(path) {
  const m = /^\/api\/lib\/([0-9a-f]{64})\/(\d{3})\/[\w-]+\.(glb|mp3|webp|png)$/.exec(path);
  if (!m) return null;
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  try {
    const r = await fetch('https://raw.githubusercontent.com/shojirotakata0426-png/atsumaru/lib-tmp/' + m[2] + '.bin', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    const b = new Uint8Array(await r.arrayBuffer());
    const raw = Uint8Array.from(m[1].match(/../g), x => parseInt(x, 16));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12));
    const type = { glb: 'model/gltf-binary', mp3: 'audio/mpeg', webp: 'image/webp', png: 'image/png' }[m[3]];
    return new Response(data, { headers: { ...headers, 'Content-Type': type, 'Content-Length': String(data.byteLength) } });
  } catch { return null; }
}

async function route(req, env, url) {
  const path = url.pathname;
  if (path === '/api/early' || /^\/(?:index(?:\.html)?\/?)?$/.test(path)) {
    const gate = await early(req, env, url);
    if (gate) return gate;
  }
  if (path === '/api/ping') return Response.json({ ok: true }, { headers: { 'X-Edge': 'ping', 'Cache-Control': 'no-store' } });
  if (path === '/api/img-requests') return imageRequests();
  // 地球戦争はプレイヤーごとに視界が違う。共有中継を使っていた旧版は
  // X-Edge がないとき、ログイン中のセッションで直接取得する。
  if (path.startsWith('/api/rpc/')) return reply({ message: 'use direct RPC' }, 410);
  if (path.startsWith('/api/lib/')) { const a = await libAsset(path); if (a) return a; }
  if (path.startsWith('/api/')) return reply({ message: 'not found' }, 404);
  return env.ASSETS.fetch(req);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let response;
    try {
      response = await route(req, env, url);
    } catch (error) {
      if (url.pathname === '/api/early' && error?.message === 'db:401') {
        response = reply({ login: true }, 401);
      } else if (url.pathname.startsWith('/api/')) {
        response = reply({ retry: true }, 503, unavailable);
      } else {
        response = new Response('通信を確認して、もう一度開いてください。', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...earlyHeaders, ...unavailable },
        });
      }
    }
    const result = new Response(req.method === 'HEAD' ? null : response.body, response);
    for (const [key, value] of Object.entries(commonHeaders)) result.headers.set(key, value);
    if (!url.pathname.startsWith('/api/') && !result.headers.has('X-AM-Access') && result.status < 400) {
      // 通常公開の本体は毎回再確認し、更新がなければ ETag で転送を省く。
      result.headers.set('Cache-Control', 'private, no-cache, must-revalidate');
    }
    return result;
  },
};
