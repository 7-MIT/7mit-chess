/* Service worker: network-first untuk berkas aplikasi, cadangan cache agar bisa dipakai offline. */
const CACHE = 'catur7mit-v6';
const ASSETS = ['./', 'index.html', 'css/style.css', 'icon.svg', 'manifest.webmanifest', 'js/icons.js', 'js/i18n.js', 'js/learn.js', 'js/recog.js', 'js/sound.js', 'js/chess.js', 'js/ai.js', 'js/engine.js', 'js/ai-worker.js', 'js/openings.js', 'js/puzzles.js', 'js/net.js', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => { })).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // server.7mit (Supabase) tidak di-cache
  e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
});
