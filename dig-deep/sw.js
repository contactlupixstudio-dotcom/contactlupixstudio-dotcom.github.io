/* Dig Deep — çevrimdışı çalışma. Güncelleme yayınlarken CACHE sürümünü artır. */
const CACHE = 'dig-deep-v6';
const FILES = ['./', 'index.html', 'index.js', 'index.audio.worklet.js', 'index.audio.position.worklet.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('dig-deep') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Oyun verisi (dd_*.txt) sayfanın kendi IndexedDB önbelleğinde tutuluyor; burada ikinci kez saklanmaz.
  if (/\/dd_[a-z]+_\d+\.txt$/.test(u.pathname)) return;
  // Sayfa, JS ve CSS önce internetten gelir: güncellemeler ilk açılışta görünür. İnternet yoksa önbellekten açılır.
  if (e.request.mode === 'navigate' || /\.(js|css)$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(cached => {
    const net = fetch(e.request).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => cached);
    return cached || net;
  }));
});
