// Povećaj CACHE pri svakom izdanju, da instalirane aplikacije povuku nove fajlove.
const CACHE = 'maricipan-1.1', SLIKE = 'maricipan-slike-1';
const FILES = ['./', 'index.html', 'styles.css', 'fonts.css', 'recepti.js', 'app.js', 'manifest.webmanifest', 'fonts/yeseva-latin.woff2', 'fonts/yeseva-latin-ext.woff2', 'fonts/figtree-latin.woff2', 'fonts/figtree-latin-ext.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('maricipan-') && k !== CACHE && k !== SLIKE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Fotografije se jednom preuzmu i ostaju na telefonu; ostalo ide prvo sa mreže.
  if (u.pathname.includes('/img/')) e.respondWith(caches.open(SLIKE).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  else e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
