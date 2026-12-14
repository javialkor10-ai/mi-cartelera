const CACHE='micartelera-shell-v2';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('micartelera-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return; // APIs (TMDB, Anthropic), pósters y plataformas: nunca se interceptan ni se cachean
  if(!url.pathname.startsWith(new URL('./',self.location).pathname))return; // solo dentro del ámbito propio (subcarpeta)
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok&&r.type==='basic'){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));}
    return r;
  }).catch(()=>caches.match(req,{ignoreSearch:req.mode==='navigate'}).then(m=>m||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
