// Abre o app sem internet e guarda as capas ja vistas. Mude V ao publicar uma versao nova.
const V = 'leituras-13', COVERS = 'capas-2', SHELL = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('leituras-') && k !== V) || k === 'capas-1').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(x => { if (x.ok) { const k = x.clone(); e.waitUntil(caches.open(V).then(c => c.put(r.mode === 'navigate' ? './' : r, k))); } return x; }).catch(async () => (await caches.match(r.mode === 'navigate' ? './' : r)) || Response.error()));
  } else if ((r.destination === 'image' && /-L\.jpg|600x600bb/.test(u.href)) || /^fonts\./.test(u.hostname)) {
    e.respondWith(caches.open(COVERS).then(async c => (await c.match(r)) || (r.destination === 'image' && r.mode !== 'cors' ? fetch(r.url, {mode:'cors', credentials:'omit'}).catch(() => fetch(r)) : fetch(r)).then(x => { if (x.ok || (x.type === 'opaque' && r.destination !== 'image')) e.waitUntil(c.put(r, x.clone())); return x; })));
  }
});
