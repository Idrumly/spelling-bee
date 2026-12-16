const CACHE='spelling-bee-round-audio-v1',PREFIX='/spelling-bee/media/';
// Public art only. Never cache HTML, student records, Cloud calls or video here.
// Bump the art revision when replacing a file at an unchanged URL.
const ART='spelling-bee-garden-start-v2';
const PLANTS='spelling-bee-plant-models-v1';
// Refresh Pearltide’s new eyes without clearing the other plant models.
self.addEventListener('activate',event=>event.waitUntil(Promise.all([ART,PLANTS].map(async name=>{
 const cache=await caches.open(name);
 if(name===PLANTS)return;
 const stale=(await cache.keys()).filter(req=>/\/plants\/pearltide\.(png|glb)$/.test(new URL(req.url).pathname));
 await Promise.all(stale.map(req=>cache.delete(req)));
})).catch(()=>{})));
const artPath=/^\/spelling-bee\/assets\/(?:good-bees|entrance-arch|weeds|wildlife|sanctuary|garden|lanternwhorl|lumenfrond|plants|hall)\/[\w.-]+\.(?:glb|png|webp)$/;
self.addEventListener('activate',e=>e.waitUntil(caches.delete('spelling-bee-garden-start-v1').catch(()=>{})));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!artPath.test(url.pathname)||
    request.headers.has('range')||request.cache==='no-store')return;
 const plant=/\/(plants|lanternwhorl|lumenfrond)\//.test(url.pathname)&&url.pathname.endsWith('.glb');
 let write;
 const response=(async()=>{
  let cache;
  try{
   cache=await caches.open(plant?PLANTS:ART);
   const hit=await cache.match(request);
   if(hit)return hit;
  }catch{/* Managed browsers may disable Cache Storage. */}
  const network=await fetch(request);
  if(cache&&network.status===200&&!network.redirected&&
     !/text\/html/i.test(network.headers.get('content-type')||'')&&
     !/no-store|private/i.test(network.headers.get('cache-control')||'')){
   const copy=network.clone();
   write=(async()=>{
    await cache.put(request,copy);
    const keys=await cache.keys(),limit=plant?32:64;
    for(const old of keys.slice(0,Math.max(0,keys.length-limit)))await cache.delete(old);
   })().catch(()=>{});
  }
  return network;
 })();
 event.respondWith(response);
 event.waitUntil(response.then(()=>write,()=>{}));
});
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;e.respondWith((async()=>{let c;try{c=await caches.open(CACHE);const hit=await c.match(u.href);if(hit)return hit;}catch{}const r=await fetch(e.request);if(c&&r.ok&&r.status===200){try{await c.put(u.href,r.clone());}catch{}}return r;})());});
self.addEventListener('message',e=>{if(e.data?.type!=='CACHE_ROUND'||!Array.isArray(e.data.urls))return;e.waitUntil((async()=>{const c=await caches.open(CACHE),urls=[...new Set(e.data.urls)].filter(s=>{const u=new URL(s);return u.origin===self.location.origin&&u.pathname.startsWith(PREFIX);}).slice(0,70);for(const url of urls){if(await c.match(url))continue;try{const r=await fetch(url,{priority:'low'});if(r.ok)await c.put(url,r);}catch{}}const keys=await c.keys();for(const k of keys.slice(0,Math.max(0,keys.length-160)))await c.delete(k);})());});
