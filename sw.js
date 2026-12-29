const V='leben-05404dcf82',CORE=["./","index.html","manifest.webmanifest","fonts/barlow-500.woff2","fonts/barlow-700.woff2","any-192.png","any-512.png","icon-192.png","icon-512.png"];
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.all(CORE.slice(0,2).map(u=>c.match(u).then(r=>r.text())))).then(L=>{if(!L.every(s=>s.includes('4d5849e')))return caches.delete(V).then(()=>{throw 0})}));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('leben-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
