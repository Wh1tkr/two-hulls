// Run with node codex/check_offline.js. Test the worker's routing and release list without a network.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const scope = "https://example.com/two-hulls/";
const handlers = {}, deleted = [];
const worker = vm.createContext({
  URL,
  self: {
    location: new URL(scope), registration: {scope},
    addEventListener(name, handle) { handlers[name] = handle; },
    clients: {claim() {}}
  },
  Request: class {
    constructor(file, options) {
      this.file = file;
      assert.equal(options.cache, "reload");
    }
  },
  caches: {
    async open(name) {
      return {
        async addAll(requests) {
          assert.equal(name, worker.CORE_VERSION);
          for (const {file} of requests) {
            const asset = path.join(root, file === "./" ? "index.html" : file);
            assert(fs.statSync(asset).size > 0, file);
          }
        },
        async match() {
          assert.equal(name, worker.MEDIA_CACHE);
          return "media";
        }
      };
    },
    async match(request, options) {
      if (request === scope + "index.html" && options.cacheName === "th-core-old") return "old-page";
      if (options.cacheName === worker.CORE_VERSION) return "current";
    },
    async keys() { return ["th-core-old", "th-core-unrelated", worker.CORE_VERSION, "th-media-v1", "other"]; },
    async delete(name) { deleted.push(name); }
  }
});
vm.runInContext(fs.readFileSync(path.join(root,"sw.js"), "utf8"), worker);
async function route(file, method = "GET") {
  let response;
  handlers.fetch({
    request: {url: new URL(file,scope).href, method},
    respondWith(value) { response = value; }
  });
  return response;
}
async function check() {
  for (const name of ["install","activate"]) {
    let pending;
    handlers[name]({waitUntil(value) { pending = value; }});
    assert(pending, name);
    await pending;
  }
  assert.deepEqual(deleted, ["th-core-old"]);
  const files = fs.readdirSync(root).filter(file => file !== "sw.js" && /\.(js|css|webp|html|png|webmanifest)$/.test(file));
  for (const file of fs.readdirSync(path.join(root, "videos"))) {
    if (file.endsWith(".mp4")) assert.equal(await route("videos/" + file), undefined);
    else files.push("videos/" + file);
  }
  for (const file of files) assert(worker.CORE.includes(file), "Missing release file " + file);
  assert.equal(await route("app.js"), "current");
  assert.equal(await route("photos/m1l1.webp"), "media");
  assert.equal(await route("../other/page"), undefined);
  assert.equal(await route("app.js", "POST"), undefined);
  console.log("Passed", worker.CORE.length, "release paths, scoped cleanup, media and streaming routing.");
}
check().catch(error => { console.error(error); process.exitCode = 1; });
