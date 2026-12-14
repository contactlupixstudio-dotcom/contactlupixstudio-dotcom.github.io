// PawCard service worker: uygulama dosyalarını önbelleğe alır, internetsiz açılış sağlar.
// Yeni sürüm yayınlarken VERSION'ı artır.
const VERSION = 'pawcard-v10';
const FILES = [
  './pawcard.html',
  './gizlilik.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './bul.html',
  './img/bg.jpg',
  './img/bowl.jpg',
  './img/btn.png',
  './img/card.jpg',
  './img/face.jpg',
  './img/p-bird.webp',
  './img/p-cat.webp',
  './img/p-dog.webp',
  './img/p-fish.webp',
  './img/p-gp.webp',
  './img/p-oth.webp',
  './img/p-rab.webp',
  './img/p-tur.webp',
  './img/room.jpg',
  './fonts/inter-400.woff',
  './fonts/inter-500.woff',
  './fonts/inter-600.woff',
  './fonts/inter-700.woff',
  './fonts/inter-800.woff'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pawcard-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Önce ağ (güncel sürüm), ağ yoksa önbellek.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || (req.mode === 'navigate' ? caches.match('./pawcard.html') : undefined)))
  );
});
// Hatırlatma bildirimine dokununca uygulamayı öne getir.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(l => { const c = l.find(x => x.url.includes('/pawcard/')); return c ? c.focus() : self.clients.openWindow('./pawcard.html'); }));
});
