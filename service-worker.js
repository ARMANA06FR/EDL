/* EDL 06 IMMO — service worker (cache hors-ligne) */
const CACHE = 'edl-v31';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './style.css',
  './app.js',
  './logo.js',
  './js/config.js',
  './js/catalogue.js',
  './js/chiffrage.js',
  './js/chifpicker.js',
  './js/storage.js',
  './js/state.js',
  './js/library.js',
  './js/cloud.js',
  './js/clients.js',
  './js/shell.js',
  './js/forms.js',
  './js/views.js',
  './js/photos.js',
  './js/render.js',
  './js/events.js',
  './js/importer.js',
  './js/prefill.js',
  './js/export.js',
  './js/a11y.js',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png',
  './fonts/barlow-400.woff',
  './fonts/barlow-500.woff',
  './fonts/barlow-600.woff',
  './fonts/barlow-condensed-600.woff',
  './logo-edl06.png'
];
const FONT_HOSTS = []; // polices désormais hébergées dans fonts/ (plus de Google Fonts)

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      // Un fichier manquant (404) ne doit pas empêcher l'installation de toute l'appli
      .then(c => Promise.all(ASSETS.map(u => c.add(u).catch(err => console.warn('SW : non mis en cache', u, err)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim()).then(() =>
      self.clients.matchAll({type: 'window'}).then(clients => {
        clients.forEach(c => c.postMessage({type: 'SW_ACTIVATED', cache: CACHE}));
      })
    )
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = FONT_HOSTS.includes(url.hostname);
  if (!sameOrigin && !isFont) return;
  // Navigation avec ?query (lien Jotform) : on sert/stocke la page sans la query,
  // sinon hors-ligne le lien ne trouve rien en cache et les données client finissent dans le cache.
  const isNavReq = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const hasQuery = sameOrigin && isNavReq && url.search !== '';
  event.respondWith(
    caches.match(req, hasQuery ? {ignoreSearch: true} : undefined).then(cached => {
      const fetched = fetch(req).then(res => {
        if (!hasQuery && res && (res.ok || (isFont && res.type === 'opaque'))) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => cached);
      // Réseau d'abord pour les pages HTML (détecter nouvelles versions plus vite)
      const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
      if (isNav) return fetched.then(r => r || cached).catch(() => cached);
      return cached || fetched;
    })
  );
});
