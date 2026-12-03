/* Wasally service worker: الصفحة من الشبكة الأول (عشان أي تحديث يوصل فورًا)،
   والأصول من الكاش مع تحديث في الخلفية، ولو مفيش نت نستخدم آخر نسخة محفوظة. */
const V='wasally-1796286000';
const CORE=['./','./index.html','./styles.css','./app.min.js','./admin.min.js','./admin2.min.js','./admin3.min.js','./sync.min.js','./logo.png','./icon-180.png'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).catch(()=>{}));
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==V).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
async function netFirst(req,timeout){
  const c=await caches.open(V);
  try{
    const ctrl=new AbortController();
    const t=setTimeout(()=>ctrl.abort(),timeout||4000);
    const r=await fetch(req,{signal:ctrl.signal,cache:'no-store'});
    clearTimeout(t);
    if(r&&r.ok){c.put(req,r.clone()).catch(()=>{});return r;}
    throw new Error('bad');
  }catch(e){
    const hit=await c.match(req,{ignoreSearch:true});
    if(hit)return hit;
    const idx=await c.match('./index.html',{ignoreSearch:true});
    if(idx)return idx;
    return new Response('مفيش اتصال بالإنترنت',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }
}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('index.html')){
    e.respondWith(netFirst(req,4500));
    return;
  }
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone()).catch(()=>{});return r;}).catch(()=>null);
    return hit||(await net)||new Response('',{status:504});
  })());
});
