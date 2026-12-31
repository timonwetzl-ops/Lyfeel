/* LYFEEL Service Worker: immer zuerst aus dem Netz laden (damit Updates sofort da sind), ohne Internet aus dem Speicher. */
const C='lyfeel-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/index.html']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.startsWith('/__/'))return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(u.searchParams.has('neu')?'/':r,cp)) /* Termin-Link: Titel und Datum nicht mit ablegen */}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('/index.html'):undefined)).then(m=>m||Response.error())))});
