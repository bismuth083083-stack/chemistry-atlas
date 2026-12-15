const CACHE="chemistry-atlas-editorial-v2-analytical-20261215";
const SHELL=["./", "index.html", "style.css?v=20261215-ed", "content.css", "editorial.css?v=20261215-ed", "script.js", "editorial.js?v=20261215-ed", "manifest.webmanifest", "icon.svg", "lesson.css?v=20261215-ed"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.includes('/assets/')){
    e.respondWith((async()=>{
      const hit=await caches.match(e.request);
      if(hit)return hit;
      try{const res=await fetch(e.request);if(res.ok){const c=await caches.open(CACHE);c.put(e.request,res.clone());}return res;}catch{return new Response('',{status:503});}
    })());
    return;
  }
  e.respondWith((async()=>{
    try{const res=await fetch(e.request);if(res.ok){const c=await caches.open(CACHE);c.put(e.request,res.clone());}return res;}
    catch{return (await caches.match(e.request))||(e.request.mode==='navigate'?(await caches.match('index.html'))||new Response('<h1>暂时离线</h1><p>联网访问一次后即可离线阅读已缓存内容。</p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}}):new Response('',{status:503}));}
  })());
});
