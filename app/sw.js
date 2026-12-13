/* Service worker : garde l'application et le texte coranique hors ligne. */
const CACHE = 'islam-web-v4';
const AUDIO = 'islam-audio';
const SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'data/cities.json',
  'data/quran.json',
  'audio/adhan.mp3',
  'fonts/amiri-quran.woff2',
  'icons/4-icon-192.png',
  'icons/5-icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/1-favicon-16.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // التلاوات: من الذاكرة إن نُزّلت، وإلا من الشبكة
  if (url.hostname === 'everyayah.com') {
    e.respondWith(
      caches.open(AUDIO).then(c => c.match(req).then(hit => hit || fetch(req)))
    );
    return;
  }
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
