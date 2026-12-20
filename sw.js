// Secret Santa app: keeps the app itself on the phone so it opens instantly; data always comes live from the server.
const CACHE='secret-santa-50864e5a';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==CACHE+'-fonts').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate'&&url.origin===location.origin){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(ca=>ca.put('./index.html',c))}return r}).catch(()=>caches.match('./index.html')));return}
  if(url.origin===location.origin){e.respondWith(caches.match(req).then(m=>m||fetch(req)));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.open(CACHE+'-fonts').then(c=>c.match(req).then(m=>{const f=fetch(req).then(r=>{c.put(req,r.clone());return r}).catch(()=>m);return m||f})))}
});
