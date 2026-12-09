const CACHE_NAME = 'snbt-go-pro-v23';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './assets/icon.svg',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './js/storage.js',
  './js/data.js',
  './js/banks/pu.js',
  './js/banks/ppu.js',
  './js/banks/pbm.js',
  './js/banks/pk.js',
  './js/banks/lit_indo.js',
  './js/banks/lit_ing.js',
  './js/banks/pm.js',
  './js/soal_master.js',
  './js/gospeak.js',
  './js/aimentor.js',
  './js/aibubble.js',
  './js/belajar_drill.js',
  './js/flashcard.js',
  './js/musicplayer.js',
  './js/gamesfx.js',
  './js/arenagames.js',
  './js/pomodoro.js',
  './js/formulas.js',
  './js/errorlog.js',
  './js/quiz.js',
  './js/speeddrill.js',
  './js/schedule.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.pathname.startsWith('/api/') || reqUrl.origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then((c) => c || caches.match('./index.html')))
  );
});
