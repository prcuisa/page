const C='tone-lab-fd78bc4f52';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png'])).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tone-lab-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// Halaman: jaringan dulu biar selalu terbaru. Sisanya: cache dulu.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith('http'))return;
  if(r.url.includes('/ai/'))return e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.status===200){const y=x.clone();e.waitUntil(caches.open('tone-ai-1').then(c=>c.put(r,y)).catch(()=>{}))}return x})));
  const net=()=>fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x});
  e.respondWith(r.mode==='navigate'?net().catch(()=>caches.match('./')):caches.match(r).then(h=>h||net()))});
