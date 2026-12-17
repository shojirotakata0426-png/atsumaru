// アツマル service worker：アプリ本体とライブラリを保存して、起動を速くする
const CACHE='atsumaru-v270-early';      // 本体（index.html など）。版ごとに入れかえ
const LIB='atsumaru-lib1';        // 外部ライブラリ・フォント。版が変わっても消さない
const ST='atsumaru-st1';          // 画像・地図データ・?v=つきのJS。版が変わっても消さない
const SHELL=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==LIB&&k!==ST).map(k=>caches.delete(k)))));self.clients.claim()});
const put=(name,req,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(name).then(c=>c.put(req,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.hostname.endsWith('supabase.co')||u.protocol.startsWith('ws'))return; // リアルタイム通信はそのまま
  if(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){ // ライブラリ：保存版を優先
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>put(LIB,req,res))));return}
  if(u.origin!==self.location.origin)return;
  const p=u.pathname;
  if(p==='/api/early'||/^\/(?:index(?:\.html)?\/?)?$/.test(p)){
    e.respondWith(fetch(req,{cache:'no-store'}).catch(()=>new Response('通信を確認して、もう一度開いてください。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})));return}
  if(/manifest\.json$/.test(p)||/\.html$|\/$/.test(p)||req.mode==='navigate'){ // 本体：最新を優先。3.5秒かかったら保存版で先に開く
    e.respondWith(new Promise(ok=>{let done=false;
      const net=fetch(req).then(res=>{put(CACHE,req,res);if(!done){done=true;ok(res)}return res}).catch(()=>null);
      setTimeout(()=>{if(done)return;caches.match(req).then(r=>{if(r&&!done){done=true;ok(r)}})},3500);
      net.then(res=>{if(done)return;if(res){done=true;ok(res);return}caches.match(req).then(r=>r||caches.match('./index.html')).then(r=>{done=true;ok(r||Response.error())})})}));return}
  if(u.search.includes('v=')||/\.(webp|png|jpg|jpeg|svg|mp3|ogg|wav|woff2?)$/.test(p)||/\/geo\//.test(p)){ // 画像・地図・版つきJS：保存版ですぐ出して、裏で更新
    const ver=u.search.includes('v=');const get=()=>fetch(req).then(res=>put(ST,req,res));
    e.respondWith(caches.open(ST).then(c=>c.match(req).then(r=>{if(r){if(!ver)e.waitUntil(get().catch(()=>{}));return r}return get()})));return}
  e.respondWith(fetch(req).then(res=>put(CACHE,req,res)).catch(()=>caches.match(req)));
});
// プッシュ通知
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'アツマル',body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'アツマル',{body:d.body||'',icon:'./icon-192.png',badge:'./favicon-96.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'},vibrate:[80,40,80]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.href).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.location.origin)){w.focus();return}}return clients.openWindow(url)}))});
