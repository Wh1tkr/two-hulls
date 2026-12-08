/* Two Hulls offline support for the GitHub Pages copy.
   The app shell is cached on install. Lesson photos and knot pictures go in a separate media cache,
   filled when the learner taps "Save for offline" on the home screen (or as each one is viewed).
   Bump CORE_VERSION whenever app files change, so phones pick up the new copy. */
var CORE_VERSION = "th-core-2026-12-08a";
var MEDIA_CACHE = "th-media-v1";
var FONT_CACHE = "th-fonts-v1";
var CORE = [
  "./", "index.html", "app.js", "content.js", "graphics.js", "photos.js", "quizzes.js", "glossary.js",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "photos/hero.webp"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CORE_VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("th-core-") === 0 && k !== CORE_VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Network first for app files, with a short wait so a weak signal at sea falls back to the saved copy quickly.
function networkFirst(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    var fromNet = fetch(request).then(function (res) {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    });
    var timeout = new Promise(function (resolve) { setTimeout(resolve, 3500); });
    return Promise.race([fromNet.catch(function () { return null; }), timeout]).then(function (res) {
      if (res) return res;
      return cache.match(request, { ignoreSearch: true }).then(function (hit) {
        return hit || fromNet;
      });
    });
  });
}

// Cache first for pictures and fonts: they never change once published.
function cacheFirst(request, cacheName) {
  return caches.match(request).then(function (hit) {
    if (hit) return hit;
    return fetch(request).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) {
        var copy = res.clone();
        caches.open(cacheName).then(function (c) { c.put(request, copy); });
      }
      return res;
    });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (/\/(photos|knots)\//.test(url.pathname)) { event.respondWith(cacheFirst(req, MEDIA_CACHE)); return; }
    if (req.mode === "navigate") {
      event.respondWith(networkFirst(req, CORE_VERSION).then(function (res) {
        return res || caches.match("index.html");
      }).catch(function () { return caches.match("index.html"); }));
      return;
    }
    event.respondWith(networkFirst(req, CORE_VERSION));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(cacheFirst(req, FONT_CACHE));
  }
});
