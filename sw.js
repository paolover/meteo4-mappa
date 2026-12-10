// Service worker: avvio rapido (app servita subito dalla copia salvata, aggiornata in background)
// e funzionamento anche senza rete.
const CACHE = 'meteo4-v104';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './i18n-en.js',
  './icons/m4-192.png',
  './icons/m4-512.png',
  './icons/logo-associazione.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js'
];
// file che cambiano raramente: si usano dalla cache (confini comunali, librerie)
const STATIC_HOSTS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const own = url.origin === location.origin;
  const stat = STATIC_HOSTS.includes(url.hostname);
  if (!own && !stat) return; // dati meteo, tessere e radar sempre dalla rete
  if (/\.mp4$/.test(url.pathname) || e.request.headers.has('range')) return;   // video: il browser chiede pezzi (range), li serve la rete

  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request);
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    if (cached){
      if (own) e.waitUntil(fresh);           // l'app si aggiorna in background per la prossima apertura
      return cached;
    }
    return (await fresh) || (own ? cache.match('./index.html') : Response.error());
  }));
});
