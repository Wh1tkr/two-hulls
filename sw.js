/* Two Hulls offline support for the GitHub Pages copy.

   App files: each release is saved whole into its own cache (CORE_VERSION) when this worker installs,
   and served from there. A release cache is never changed after install, so a phone that loses signal
   mid-update still has one complete, matching set of files. Bump CORE_VERSION on every change to an
   app file: the browser then installs the new release in the background and uses it from the next launch.

   Pictures: lesson photos and knot pictures live in MEDIA_CACHE, filled by "Save for offline" on Home
   or as each one is viewed. They are never re-downloaded, so a replaced picture needs a new file name.
   Keep MEDIA_CACHE in step with the same name in app.js. */
var CORE_VERSION = "th-core-2026-12-13b-" + self.registration.scope;
var MEDIA_CACHE = "th-media-v1";
var FONT_CACHE = "th-fonts-v1";
var RUNTIME_CACHE = "th-runtime-v1";
var CORE = [
  "video-school.css", "film-chapters.js", "video-school.js", "videos/poster.webp", "videos/skipper-essentials.vtt",
  "videos/harbour-skills.webp", "videos/harbour-skills.vtt",
  "videos/decisions-skills.webp", "videos/decisions-skills.vtt",
  "lesson-lab.js", "lesson-lab.css", "review-lab.js", "sim-guide.js", "sim-guide.css",
  "./", "index.html", "app.js", "content.js", "graphics.js", "photos.js", "quizzes.js", "glossary.js",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "photos/hero.webp", "photos/adriatic-v2.webp",
  "basin.webp", "catamaran.webp", "powercat.webp", "learn-art.js", "rope.webp"
];
var WAIT_MS = 3500;

self.addEventListener("install", function (event) {
  // Wait for the old tabs to close. They may still need the previous graphics.js.
  // cache: "reload" skips the browser's HTTP cache, so the release is fetched fresh from GitHub Pages.
  event.waitUntil(caches.open(CORE_VERSION).then(function (c) {
    return c.addAll(CORE.map(function (u) { return new Request(u, { cache: "reload" }); }));
  }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    // CacheStorage spans the entire origin. Older releases used unscoped names, so check
    // for this specific app's shell before removing a release from a shared Pages host.
    var shell = new URL("index.html", self.registration.scope).href;
    return Promise.all(keys.map(function (key) {
      if (!key.startsWith("th-core-") || key === CORE_VERSION) return;
      return caches.match(shell, { cacheName: key }).then(function (hit) {
        if (hit) return caches.delete(key);
      });
    }));
  }).then(function () { return self.clients.claim(); }));
});

function timeout(ms) { return new Promise(function (resolve) { setTimeout(function () { resolve(null); }, ms); }); }
function okResponse(res) { return res && (res.ok || res.type === "opaque") ? res : null; }

// Files outside the release: try the network briefly, then fall back to the last saved copy.
// An HTTP error (such as 503) counts as a failure, so a saved copy is preferred over an error page.
function saveResponse(event, cacheName, response) {
  var copy = response.clone();
  event.waitUntil(caches.open(cacheName).then(function (cache) {
    return cache.put(event.request, copy);
  }).catch(function () { /* An online response is still useful when storage fills up. */ }));
}

function networkFirst(event) {
  var request = event.request;
  var fromNet = fetch(request).then(function (res) {
    if (res && res.ok) saveResponse(event, RUNTIME_CACHE, res);
    return res;
  }).catch(function () { return null; });
  event.waitUntil(fromNet);
  return Promise.race([fromNet, timeout(WAIT_MS)]).then(function (res) {
    if (okResponse(res)) return res;
    return caches.match(request, { cacheName: RUNTIME_CACHE }).catch(function () { return null; }).then(function (hit) {
      return hit || fromNet.then(function (r) { return r || Response.error(); });
    });
  });
}

// Pictures and fonts never change once published: saved copy first, network only when missing.
// A font stylesheet that does not arrive in time is answered empty, so the page uses system fonts instead of waiting.
function cacheFirst(event, cacheName, bounded) {
  var request = event.request;
  return caches.open(cacheName).then(function (cache) { return cache.match(request); }).catch(function () {
    // A storage failure should not stop an online lesson.
    return null;
  }).then(function (hit) {
    if (hit) return hit;
    var fromNet = fetch(request).then(function (res) {
      if (okResponse(res)) saveResponse(event, cacheName, res);
      return res;
    });
    if (!bounded) return fromNet;
    var safeNet = fromNet.catch(function () { return null; });
    event.waitUntil(safeNet);
    return Promise.race([safeNet, timeout(WAIT_MS)]).then(function (res) {
      return res || new Response("/* fonts unavailable offline */", { status: 200, headers: { "Content-Type": "text/css" } });
    });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (!url.href.startsWith(self.registration.scope)) return;
    // Let the browser stream and seek directly, including byte-range requests.
    if (/\/videos\/[^/]+\.mp4$/.test(url.pathname)) return;
    if (/\/(photos|knots)\//.test(url.pathname) && !/\/photos\/(hero|adriatic-v2)\.webp$/.test(url.pathname)) {
      event.respondWith(cacheFirst(event, MEDIA_CACHE, false));
      return;
    }
    // App files and page loads come from the installed release; anything else goes to the network.
    event.respondWith(caches.match(req.mode === "navigate" ? "index.html" : req, {
      cacheName: CORE_VERSION, ignoreSearch: true
    }).catch(function () { return null; }).then(function (hit) {
      return hit || networkFirst(event);
    }));
    return;
  }
  if (url.hostname === "fonts.googleapis.com") { event.respondWith(cacheFirst(event, FONT_CACHE, true)); return; }
  if (url.hostname === "fonts.gstatic.com") event.respondWith(cacheFirst(event, FONT_CACHE, false));
});
