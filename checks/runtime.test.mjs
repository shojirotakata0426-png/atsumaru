import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext,runInThisContext} from 'node:vm';
import {createHash} from 'node:crypto';
const file=name=>readFileSync(new URL('../site/'+name,import.meta.url));
const html=file('index.html').toString();
const runtime=file('runtime.js').toString();

function app(){
  const events={}, deleted=[], calls=[];
  let timer, reloads=0;
  const listen=(type,fn)=>events[type]=fn;
  const ctx={window:{addEventListener:listen},document:{addEventListener:listen},location:{origin:'https://example.test',reload:()=>reloads++},
    localStorage:{getItem:()=>JSON.stringify({user:{id:ctx.id}})},id:'original',
    navigator:{onLine:true,serviceWorker:{getRegistration:async()=>null}},
    caches:{keys:async()=>['atsumaru-lib1','atsumaru-v1','atsumaru-st2','unrelated','atsumaru-keep'],delete:async key=>deleted.push(key)},
    fetch:async url=>{calls.push(url);return Response.json({v:'288'})},AbortController,
    setTimeout(fn,ms){if(ms===2500)timer=fn},clearTimeout(){}};
  runInNewContext(runtime,ctx);
  return {api:ctx.window.AtsumaruRuntime,ctx,events,deleted,calls,check:()=>timer(),reloads:()=>reloads};
}
test('版確認は多重起動せず、対戦や入力中の再読み込みを行わない',async()=>{
 const a=app(), notices=[];
 a.api.watchVersion('287',m=>notices.push(m));
 await Promise.all([a.check(),a.events.online(),a.events.visibilitychange()]);
 assert.equal(a.calls.length,1);assert.equal(notices.length,1);assert.equal(a.reloads(),0);
 a.ctx.document.hidden=true;assert.equal(a.api.visible(),false);
});
test('手動更新は疎通後に自分のキャッシュだけを消す',async()=>{
 const a=app(), notify=()=>{};
 a.ctx.navigator.onLine=false;await a.api.refresh(notify);assert.equal(a.calls.length,0);
 a.ctx.navigator.onLine=true;const fetch=a.ctx.fetch;
 a.ctx.fetch=()=>new Response('portal');await a.api.refresh(notify);
 assert.equal(a.reloads(),0);assert.deepEqual(a.deleted,[]);
 a.ctx.fetch=fetch;await a.api.refresh(notify);
 assert.equal(a.reloads(),1);assert.deepEqual(a.deleted,['atsumaru-lib1','atsumaru-v1','atsumaru-st2']);
});
test('別タブのログイン先変更とログアウトを検知し、同じIDの更新は通す',()=>{
 for(const next of ['new',null]){
  const a=app();let warned=0;
  const locked=a.api.guardIdentity('key',()=> 'original',()=>warned++);
  a.events.storage({key:'key'});assert.equal(locked(),false);
  a.ctx.id=next;a.events.storage({key:'other'});assert.equal(locked(),false);
  a.events.storage({key:'key'});a.events.pageshow({persisted:true});a.events.visibilitychange();
  assert.equal(warned,1);assert.equal(locked(),true);
 }
});
test('お知らせ全101件を重複なく10件ずつ表示し、一時失敗後に再試行できる',async()=>{
 const a=app(), shown=[];
 const button={remove(){this.removed=true},insertAdjacentHTML(position,html){shown.push(html)}};
 const history=JSON.parse(file('updates-286.json'));
 assert.equal(history.length,101);
 a.api.archive({querySelector:()=>button,isConnected:true},e=>e.date+'|');
 a.ctx.fetch=async()=>new Response('',{status:503});
 await button.onclick();assert.match(button.textContent,/もう一度/);
 a.ctx.fetch=async()=>Response.json(history);
 for(let n=0;n<11;n++)await button.onclick();
 assert.equal(button.removed,true);assert.equal(shown.join(''),history.map(e=>e.date+'|').join(''));
});
test('診断はコード位置を保ち、入力値・認証情報・履歴は含めない',()=>{
 const ctx={document:{},location:{origin:'https://example.test'},URL,window:{},Sentry:{init:c=>ctx.options=c,setTag(){}}};
 runInNewContext(html.match(/<script>(window.sentryOnLoad=[\s\S]*?)<\/script>/)[1],ctx);
 ctx.window.sentryOnLoad();
 const clean=ctx.options.beforeSend({user:{id:'private'},extra:{value:'private'},request:{url:'private'},breadcrumbs:['private'],
  exception:{values:[{value:'private',type:'TypeError',stacktrace:{frames:[{filename:'https://example.test/runtime.js?private',lineno:21}]}}]}});
 assert.ok(clean);assert.equal(clean.exception.values[0].stacktrace.frames[0].lineno,21);
 assert.doesNotMatch(JSON.stringify(clean),/private/);
});
test('固定版のライブラリとアイコンの実体を確認し、SDKから模擬プロフィールを取得する',async()=>{
 const versions={'three-0.128.0.min.js':'9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2','supabase-2.119.2.js':'8816af04d9915dbba1882d6f84f0b402dc40268063a63d9c66d24f52f371c263'};
 const hash=buf=>createHash('sha256').update(buf).digest('hex');
 for(const [fileName,digest] of Object.entries(versions)){
  assert.equal(hash(file('vendor/'+fileName)),digest);assert.ok(html.includes('src="/vendor/'+fileName+'"'));
 }
 const images=html.match(/img\/ui\/[0-9a-f]{16}\.webp/g);
 assert.equal(images.length,27);
 for(const path of images)assert.ok(path.includes(hash(file(path)).slice(0,16)));
 const sdk=runInThisContext('(() => {'+file('vendor/supabase-2.119.2.js')+'\nreturn supabase})()');
 const db=sdk.createClient('https://example.test','public-test-only',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  global:{fetch:async url=>{assert.equal(new URL(url).pathname,'/rest/v1/profiles');return Response.json([{id:'sample'}])}}});
 assert.equal(typeof db.auth.getClaims,'function');
 const {data,error}=await db.from('profiles').select('*').eq('id','sample').abortSignal(new AbortController().signal).maybeSingle();
 assert.equal(error,null);assert.equal(data.id,'sample');
});
