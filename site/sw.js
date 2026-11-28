// アツマル service worker：アプリ本体とライブラリを保存して、起動を速くする
const CACHE='atsumaru-v179';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.hostname.endsWith('supabase.co')||u.protocol.startsWith('ws'))return; // リアルタイム通信はそのまま
  if(u.origin===self.location.origin){ // 本体：最新を優先、オフラインなら保存版
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));return}
  if(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){ // ライブラリ・フォント：保存版を優先
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));return res})))}
});
// プッシュ通知
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'アツマル',body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'アツマル',{body:d.body||'',icon:'./icon-192.png',badge:'./favicon-96.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'},vibrate:[80,40,80]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.href).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.location.origin)){w.focus();return}}return clients.openWindow(url)}))});
