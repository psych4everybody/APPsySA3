/* Service worker for the Summative 3 Set B page.
   It keeps a copy of the page so that a reload while Wi-Fi is off still opens the test.
   It always tries the network first, so updates arrive as normal when online. */
var CACHE = "sa3-setb-page-v1";
var PAGE = "./index.html";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.add(PAGE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("sa3-setb-page-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  var scope = new URL(self.registration.scope).pathname;
  if (url.pathname !== scope && url.pathname !== scope + "index.html") return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(PAGE, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(PAGE, { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
    })
  );
});
