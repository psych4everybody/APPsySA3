/* The test is closed: this replaces the old service worker, clears its offline copy and removes itself. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("sa3-setb-page-") === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }).then(function () {
    return self.clients.matchAll().then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} }); });
  }));
});
