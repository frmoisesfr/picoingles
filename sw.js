// Guarda la app para usarla sin conexión. Los pictogramas salen de la caché;
// el resto se pide primero a la red, para que las novedades lleguen solas.
importScripts('js/contenido.js');
const CACHE='pico-ingles',BASE=['./','index.html','css/estilos.css','js/contenido.js','js/app.js','manifest.webmanifest','iconos/logo.svg','iconos/icono-192.png','fuentes/andika-latin-400-normal.woff2','fuentes/andika-latin-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...BASE,...allPics().map(p=>`pictos/${p}.webp`)])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 const net=()=>fetch(q).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(q,k)))}return r}),saved=()=>caches.match(q,{ignoreSearch:true});
 e.respondWith(/\/(pictos|fuentes)\//.test(u.pathname)?saved().then(r=>r||net()):net().catch(()=>saved().then(r=>r||Response.error())))});
