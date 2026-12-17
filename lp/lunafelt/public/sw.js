// Pages redirects /index.html to /. A cached redirected response cannot
// satisfy a browser navigation with redirect mode "manual".
const cache="felt-02a8fdbec115-root1";
const files=["/","/style.css","/app.js","/lunafelt.js","/lf/automaton.glb","/lf/lounge.glb","/lf/mark.svg","/lf/share.jpg"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cache);
 await c.addAll(files.map(path=>new Request(path,{cache:'reload',redirect:'error'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('felt-')&&k!==cache).map(k=>caches.delete(k)));
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(url.origin!==self.location.origin||req.method!=='GET')return;
 const file=['/index.html','/play'].includes(url.pathname)?'/':url.pathname;
 if(!files.includes(file))return;
 e.respondWith((async()=>{
  const hit=await caches.match(file,{cacheName:cache}).catch(()=>null);
  return hit && !hit.redirected ? hit : fetch(req);
 })());
});
