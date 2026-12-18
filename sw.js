/* Trip Finder service worker (Dec 2026).
 *
 * It is here so the site can be installed as an app on a computer or a phone
 * (Chrome, Edge, Android). It keeps nothing stale: every request of the site
 * goes to the network first, and the last copy is used only when there is no
 * network at all. Flight prices and the search itself (other hosts) are never
 * touched. The loader in index.html already cache-busts every file with
 * APP_VER, so a new release is picked up as before.
 */
const CACHE = 'tf-v1';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
      if (hit) return hit;
      if (req.mode !== 'navigate') return Response.error();
      return caches.match('./', { ignoreSearch: true }).then(function (h) { return h || Response.error(); });
    });
  }));
});
