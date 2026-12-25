const C='sangeet-v15';
const F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sangeet-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
async function add(req){
  const files=(await req.formData()).getAll('songs');
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('sangeet',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('songs',{keyPath:'id',autoIncrement:true});
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  await new Promise((ok,no)=>{const tx=db.transaction('songs','readwrite');
    for(const f of files)tx.objectStore('songs').add({name:f.name.replace(/\.[^.]+$/,''),file:f});
    tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
  db.close();
  return Response.redirect('./',303);
}
self.addEventListener('fetch',e=>e.request.method==='POST'&&new URL(e.request.url).pathname.endsWith('/share')?e.respondWith(add(e.request)):
e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request))));
