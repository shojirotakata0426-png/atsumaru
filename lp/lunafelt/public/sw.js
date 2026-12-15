const cache="felt-fe062155928f",files=["index.html","style.css","app.js","lunafelt.js","lf/automaton.glb","lf/lounge.glb","lf/mark.svg","lf/share.jpg"];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('felt-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(url.origin!==self.location.origin||req.method!=='GET')return
 const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
 if(files.includes(file))e.respondWith(caches.open(cache).then(c=>c.match(file)).then(hit=>hit||fetch(req)))
})
