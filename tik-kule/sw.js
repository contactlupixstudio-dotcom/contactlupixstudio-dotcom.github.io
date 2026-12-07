// Her yeni sürümde bu adı değiştir (v15 → v16 ...): telefonlar eski dosyaları atıp yenilerini indirir.
const CACHE = 'tik-kule-v21';

// Yollar göreli: oyun GitHub Pages'te alt klasörde (kullanici.github.io/repo-adi/) de çalışır.
const PRECACHE = [
  './',
  'index.html',
  'css/style.css',
  'js/lupix-intro.js',
  'js/game.js',
  'fonts/fredoka-latin-wght-normal.woff2',
  'fonts/fredoka-latin-ext-wght-normal.woff2',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' tarayıcının HTTP önbelleğini atlar; böylece yeni sürüm gerçekten yeni dosyalarla kurulur.
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      // Aynı alan adında başka oyunlar da var: sadece Tık Kule'nin eski önbelleklerini sil.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tik-kule') && k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

// Önce önbellek, arka planda güncelle. İnternet yoksa da oyun açılır.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  if (nav || /\.(js|css)$/.test(url.pathname)) {
    // Sayfa, JS ve CSS önce internetten: güncellemeler ilk açılışta görünür. İnternet yoksa önbellekten.
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: nav }).then((r) => r || caches.match('./'))));
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: nav }).then((cached) => {
      const network = fetch(e.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached || (nav ? caches.match('./') : undefined));
      return cached || network;
    }),
  );
});
