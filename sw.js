const CACHE = 'liga-torito-v1';
const ASSETS = [
  './liga_torito_v2.html',
  './manifest.json',
  './logo_Torito.JPG',
  'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;1,700&family=Barlow:wght@400;500;600&display=swap'
];

// Instalar: cachear todos los recursos
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      return Promise.allSettled(
        ASSETS.map(url => cache.add(url).catch(() => {}))
      );
    }).then(() => self.skipWaiting())
  );
});

// Activar: limpiar caches antiguas
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache first, luego red
self.addEventListener('fetch', e => {
  // Solo GET
  if(e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if(cached) return cached;
      return fetch(e.request).then(res => {
        // Cachear respuestas válidas
        if(res && res.status === 200 && res.type !== 'opaque'){
          const resClone = res.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, resClone));
        }
        return res;
      }).catch(() => {
        // Si falla la red y no hay cache, mostrar offline page
        if(e.request.destination === 'document'){
          return caches.match('./liga_torito_v2.html');
        }
      });
    })
  );
});
