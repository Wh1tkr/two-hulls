/* Two Hulls: training app logic. Progress lives in the viewer's private db subtree, with a local copy as fallback. */
(function () {
  "use strict";
  var C = window.COURSE;
  var VIEWS = ["home", "plan", "learn", "practice", "logbook", "coach"];
  var LS_KEY = "twohulls.v1";
  var CLAUDE_URL = "https://claude.ai/artifact/8zSeJrRqtMFdF4WdGQrubH";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
  function fmt(n) { return (Math.round(n * 10) / 10).toLocaleString("en-US"); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- state ---------- */
  var tickIds = { done: new Set(), steps: new Set(), knots: new Set() };
  C.modules.forEach(function (m) { m.lessons.forEach(function (l) { tickIds.done.add(l.id); }); });
  tickIds.practical = tickIds.done;
  C.phases.forEach(function (p) { p.steps.forEach(function (s) { tickIds.steps.add(s[0]); }); });
  C.knots.forEach(function (k) { tickIds.knots.add(k.id); });
  var limits = { quiz: {}, lq: {}, drills: { giveway: C.giveway.length, lights: C.lights.length, berths: Number.MAX_SAFE_INTEGER } };
  C.modules.forEach(function (m) {
    limits.quiz[m.id] = m.quiz.length;
    m.lessons.forEach(function (l) { limits.lq[l.id] = window.LESSON_QUIZ[l.id].length; });
  });

  function blank() {
    return { v: 2, done: {}, quiz: {}, lq: {}, steps: {}, knots: {}, practical: {}, track: "both", drills: {}, berthIds: {}, log: [], t: {}, gone: {}, updatedAt: 0 };
  }
  // Every logbook field that can be edited. Each edit records its time per field in entry.ft,
  // so two devices that change different fields of the same trip both keep their change.
  var LOG_FIELDS = ["date", "route", "boat", "note", "role", "nm", "days", "night", "lwl", "loa", "plannedNm", "berths", "qualDays", "passage", "overnight", "tidal", "seagoing"];
  function object(o) { return o && typeof o === "object" && !Array.isArray(o); }
  function safeId(id) {
    return typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id) && !(id in Object.prototype);
  }
  function natural(n) { return Number.isSafeInteger(n) && n >= 0; }
  function positiveNumber(n) { return typeof n === "number" && Number.isFinite(n) && n >= 0; }
  function calendarDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s.startsWith("0000")) return false;
    // Date.parse rolls some impossible dates (e.g. 30 February) into the next month.
    var date = new Date(s + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s;
  }
  function normalEntry(e) {
    if (!object(e) || !safeId(e.id)) return null;
    var item = { id: e.id };
    ["date", "route", "boat", "note", "role"].forEach(function (k) { if (typeof e[k] === "string") item[k] = e[k]; });
    ["nm", "days", "night", "lwl", "loa", "plannedNm"].forEach(function (k) { if (positiveNumber(e[k])) item[k] = e[k]; });
    ["berths", "qualDays", "editedAt"].forEach(function (k) { if (natural(e[k])) item[k] = e[k]; });
    ["passage", "overnight", "tidal", "seagoing"].forEach(function (k) { if (e[k] === 1 || e[k] === true) item[k] = 1; });
    if (object(e.ft)) {
      var ft = {};
      LOG_FIELDS.forEach(function (k) { if (natural(e.ft[k]) && e.ft[k] > 0) ft[k] = e.ft[k]; });
      if (Object.keys(ft).length) item.ft = ft;
    }
    return item;
  }
  // When each field of a trip was last changed. A trip saved by an older version of the app has no
  // per-field times, so every field counts as changed when the whole trip was last edited.
  function fieldTime(e, k) { return e.ft ? (e.ft[k] || 0) : (e.editedAt || 0); }
  function fieldValue(e, k) { return k in e ? JSON.stringify(e[k]) : ""; }
  // Combine two versions of the same trip, field by field: the later edit of each field wins, and equal
  // times are settled by the value itself, so the result is the same whatever order copies arrive in.
  function mergeEntry(x, y) {
    var vx = x.editedAt || 0, vy = y.editedAt || 0;
    var win = vx > vy || (vx === vy && JSON.stringify(x) >= JSON.stringify(y)) ? x : y, other = win === x ? y : x;
    if (!win.ft && !other.ft) return win;
    var out = Object.assign({}, win), ft = {};
    function take(k, from) { if (k in from) out[k] = from[k]; else delete out[k]; }
    LOG_FIELDS.forEach(function (k) {
      var tw = fieldTime(win, k), to = fieldTime(other, k);
      if (to > tw || (to === tw && to > 0 && fieldValue(other, k) > fieldValue(win, k))) take(k, other);
      if (Math.max(tw, to)) ft[k] = Math.max(tw, to);
    });
    // Two valid edits can combine into an impossible pair (more qualifying days than days aboard,
    // waterline longer than the boat). Then keep both values of the pair from the copy that touched it last.
    [["days", "qualDays", function (e) { return (e.qualDays || 0) > (e.days || 0); }],
     ["loa", "lwl", function (e) { return e.lwl && e.loa && e.lwl > e.loa; }]].forEach(function (pair) {
      if (!pair[2](out)) return;
      var tw = Math.max(fieldTime(win, pair[0]), fieldTime(win, pair[1])), to = Math.max(fieldTime(other, pair[0]), fieldTime(other, pair[1]));
      var src = to > tw ? other : win;
      take(pair[0], src); take(pair[1], src);
    });
    out.ft = ft; out.editedAt = Math.max(vx, vy);
    return out;
  }
  // Local history is recovered field by field. Pasted backups with invalid scores are rejected before merging.
  function normalize(o, errors) {
    var b = blank(); if (!object(o)) return b;
    function invalid() { if (errors) errors.invalid = true; }
    if (o.v != null && o.v !== 1 && o.v !== 2) invalid();
    if ("log" in o && !Array.isArray(o.log)) invalid();
    if ("updatedAt" in o && !natural(o.updatedAt)) invalid();
    ["t", "gone", "berthIds"].forEach(function (k) { if (k in o && !object(o[k])) invalid(); });
    Object.keys(tickIds).forEach(function (bag) {
      var map = o[bag]; if (!(bag in o)) return;
      if (!object(map)) return invalid();
      Object.keys(map).forEach(function (id) {
        if (!tickIds[bag].has(id) || (map[id] !== 1 && map[id] !== true && map[id] !== false && map[id] !== 0)) return invalid();
        if (map[id]) b[bag][id] = 1;
      });
    });
    Object.keys(limits).forEach(function (bag) {
      var map = o[bag]; if (!(bag in o)) return;
      if (!object(map)) return invalid();
      Object.keys(map).forEach(function (id) {
        if (!Object.prototype.hasOwnProperty.call(limits[bag], id) || !natural(map[id]) || map[id] > limits[bag][id]) return invalid();
        b[bag][id] = map[id];
      });
    });
    if (o.track === "power" || o.track === "sail" || o.track === "both") b.track = o.track;
    else if (o.track != null) invalid();
    Object.entries(object(o.t) ? o.t : {}).forEach(function (entry) {
      var key = entry[0], pair = key.split(":");
      if (natural(entry[1]) && (key === "track" || (pair.length === 2 && Object.prototype.hasOwnProperty.call(tickIds, pair[0]) && tickIds[pair[0]].has(pair[1])))) b.t[key] = entry[1];
      else invalid();
    });
    Object.entries(object(o.gone) ? o.gone : {}).forEach(function (entry) {
      if (safeId(entry[0]) && natural(entry[1]) && entry[1] > 0) b.gone[entry[0]] = entry[1]; else invalid();
    });
    Object.keys(object(o.berthIds) ? o.berthIds : {}).forEach(function (id) {
      if (safeId(id) && o.berthIds[id] === 1) b.berthIds[id] = 1; else invalid();
    });
    if (Array.isArray(o.log)) o.log.forEach(function (e) {
      var item = normalEntry(e); if (!item) return invalid();
      // Never silently turn a malformed pasted field into a deletion with a newer timestamp.
      LOG_FIELDS.concat("editedAt").forEach(function (k) {
        if (!(k in e) || k in item) return;
        if (["passage", "overnight", "tidal", "seagoing"].includes(k) && (e[k] === false || e[k] === 0)) return;
        invalid();
      });
      if ("ft" in e && (!object(e.ft) || Object.keys(e.ft).some(function (k) {
        return !LOG_FIELDS.includes(k) || !natural(e.ft[k]);
      }))) invalid();
      if (!b.gone[item.id]) b.log.push(item);
    });
    b.updatedAt = natural(o.updatedAt) ? o.updatedAt : 0;
    return b;
  }
  function merge(a, b) {
    var out = blank();
    ["t", "gone", "lq", "quiz", "drills"].forEach(function (bag) {
      Object.assign(out[bag], a[bag]);
      Object.keys(b[bag]).forEach(function (k) { out[bag][k] = Math.max(out[bag][k] || 0, b[bag][k]); });
    });
    Object.keys(tickIds).forEach(function (bag) {
      tickIds[bag].forEach(function (id) {
        var key = bag + ":" + id, ta = a.t[key] || 0, tb = b.t[key] || 0;
        // A concurrent untick wins a timestamp tie; unversioned legacy ticks are combined.
        var value = ta === tb ? (ta ? a[bag][id] && b[bag][id] : a[bag][id] || b[bag][id]) : ta > tb ? a[bag][id] : b[bag][id];
        if (value) out[bag][id] = 1;
      });
    });
    var ta = a.t.track || 0, tb = b.t.track || 0;
    out.track = ta === tb ? [a.track,b.track].sort()[0] : ta > tb ? a.track : b.track;
    Object.assign(out.berthIds, a.berthIds, b.berthIds);
    var entries = new Map();
    a.log.concat(b.log).forEach(function (e) {
      if (out.gone[e.id]) return;
      var old = entries.get(e.id);
      entries.set(e.id, old ? mergeEntry(old, e) : e);
    });
    out.log = Array.from(entries.values()).sort(function (x, y) { return x.id.localeCompare(y.id); });
    out.updatedAt = Math.max(a.updatedAt, b.updatedAt);
    return out;
  }
  function stamp(bag, id) {
    var key = bag + ":" + id;
    state.t[key] = Math.max(Date.now(), (state.t[key] || 0) + 1);
  }
  function uniqueId() {
    return Array.from(crypto.getRandomValues(new Uint32Array(4)), function (v) { return v.toString(16).padStart(8, "0"); }).join("");
  }
  var writer = uniqueId(), journalPrefix = LS_KEY + ".pending.", journalKey = journalPrefix + writer;
  var localFailed = false, compacting = false, cloudDirty = false;
  // Read the snapshot and every tab journal separately: one unreadable copy must not hide the others.
  // Unreadable copies are listed in damagedKeys and set aside (never deleted) at the next compaction.
  var damagedKeys = [], BAD_PREFIX = "twohulls.bad.";
  function readLocal() {
    var result = blank(), keys = [LS_KEY], bad = [];
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key && key.startsWith(journalPrefix)) keys.push(key);
    }
    keys.forEach(function (key) {
      var raw = localStorage.getItem(key);
      if (raw == null) return;
      try {
        var data = JSON.parse(raw), errors = {};
        if (!object(data)) throw new Error("not a progress object");
        var recovered = normalize(data, errors);
        if (!object(data.done) || !Array.isArray(data.log)) errors.invalid = true;
        result = merge(result, recovered);
        if (errors.invalid) bad.push(key); // what could be read is kept; a raw copy is set aside
      } catch (e) { bad.push(key); }
    });
    damagedKeys = bad;
    return result;
  }
  function setAsideDamaged() {
    damagedKeys.forEach(function (key) {
      var raw = localStorage.getItem(key);
      if (raw != null) localStorage.setItem(BAD_PREFIX + key + "." + Date.now(), raw);
      if (key !== LS_KEY) localStorage.removeItem(key);
    });
    damagedKeys = [];
  }
  function loadLocal() {
    try { return readLocal(); } catch (e) { localFailed = true; return blank(); }
  }
  var state = loadLocal(), startedDamaged = damagedKeys.length > 0;
  var hot = (window.claude && window.claude.hot && window.claude.hot.data) || {};
  var ui = { view: "home", moduleId: hot.moduleId || null, lessonId: hot.lessonId || null, quiz: null, tool: hot.tool || "engines", drill: null, openPhase: {}, chat: [], busy: false, pendingDel: null };

  function setSync(ok, text) {
    var s = $("#sync"); s.hidden = false; s.className = "sync" + (ok ? " ok" : "");
    s.setAttribute("role", "status"); $("span", s).textContent = text;
  }
  function warnLocal() { setSync(false, "Browser storage unavailable. Copy your progress in Logbook before closing."); }
  // Each tab owns one synchronous journal. A tab can be closed before an asynchronous lock runs.
  // Only the owning tab removes its journal, after a successful, serialized snapshot write.
  function saveLocal() {
    try {
      localStorage.setItem(journalKey, JSON.stringify(state));
      if (localFailed) setSync(true, "Saved on this device");
      localFailed = false;
      if (!navigator.locks || compacting) return;
      compacting = true;
      navigator.locks.request(LS_KEY, function () {
        var snapshot = readLocal();
        setAsideDamaged();
        localStorage.setItem(LS_KEY, JSON.stringify(snapshot));
        localStorage.removeItem(journalKey);
      }).catch(function () { /* The synchronous journal remains durable. */ }).finally(function () { compacting = false; });
    } catch (e) { localFailed = true; warnLocal(); }
  }
  function receive(copy) {
    var merged = merge(state, copy), changed = JSON.stringify(merged) !== JSON.stringify(state);
    if (changed) state = merged;
    // Incoming edits must not discard a quiz, a partially filled form, or an in-progress drill.
    if (changed && ui.view === "logbook") {
      var form = $("#logForm");
      if (form && !form.dataset.dirty && !ui.editLog && !$("#impIn").value && !form.contains(document.activeElement)) renderLogbook();
    } else if (changed && !ui.quiz && !ui.lq && !ui.drill && !["practice","coach"].includes(ui.view)) render();
    return changed;
  }
  window.addEventListener("storage", function (e) {
    if (!e.newValue || (e.key !== LS_KEY && !(e.key || "").startsWith(journalPrefix))) return;
    try { receive(normalize(JSON.parse(e.newValue))); } catch (_) { /* Ignore unreadable external state. */ }
  });

  /* ---------- cloud sync ---------- */
  var legacyDoc, writerDocs, cloudWriter, cloudId, sharedWriter = false, writing = false, timer;
  function withTimeout(p, ms) {
    var id;
    return Promise.race([p, new Promise(function (_, reject) { id = setTimeout(function () { reject(new Error("timeout")); }, ms); })])
      .finally(function () { clearTimeout(id); });
  }
  function cloudMessage(text) { if (localFailed) warnLocal(); else setSync(false, text); }
  function queueCloud() {
    cloudDirty = true;
    if (cloudWriter) { clearTimeout(timer); timer = setTimeout(flush, 350); }
  }
  // A browser profile shares one cloud document under a Web Lock. Without a shared lock,
  // each active writer gets its own document. Never allow two clients to replace a shared snapshot.
  // Read the original v1 document on each pull so older devices still contribute their progress.
  async function flush() {
    if (!cloudWriter || writing || !cloudDirty) return;
    writing = true; cloudDirty = false;
    try {
      async function publish() {
        var snapshot = state;
        if (sharedWriter) {
          var existing = await cloudWriter.get();
          if (existing && existing.exists) snapshot = merge(snapshot, normalize(existing.data()));
        }
        await cloudWriter.set(Object.assign({ writerId: cloudId }, snapshot));
      }
      if (sharedWriter) await navigator.locks.request(LS_KEY + ".cloud", publish);
      else await publish();
      if (localFailed) setSync(false, "Saved to cloud. Browser storage unavailable."); else setSync(true, "Synced");
    } catch (e) {
      cloudDirty = true; cloudMessage("Cloud sync pending. Saved on this device.");
    } finally {
      writing = false;
      if (cloudDirty) { clearTimeout(timer); timer = setTimeout(flush, 5000); }
    }
  }
  async function readWriters() {
    var combined = blank();
    if (!writerDocs) return combined;
    if (typeof writerDocs.orderBy !== "function" || typeof writerDocs.where !== "function") {
      var all = await writerDocs.get();
      if (all.hasMore) throw new Error("Incomplete writer list");
      all.docs.forEach(function (doc) { combined = merge(combined, normalize(doc.data())); });
      return combined;
    }
    var cursor = "", pageSize = 20;
    do {
      var query = cursor ? writerDocs.where("writerId", ">", cursor) : writerDocs;
      var page = await query.orderBy("writerId").limit(pageSize).get();
      page.docs.forEach(function (doc) { combined = merge(combined, normalize(doc.data())); });
      if (page.docs.length < pageSize) return combined;
      var next = page.docs[page.docs.length - 1].data().writerId;
      if (!next || next <= cursor) throw new Error("Incomplete writer page");
      cursor = next;
    } while (true);
  }
  async function pull() {
    if (!legacyDoc) return;
    try {
      var results = await withTimeout(Promise.all([legacyDoc.get(), readWriters()]), 10000);
      var remote = normalize(results[0] && results[0].exists ? results[0].data() : null);
      remote = merge(remote, results[1]);
      var changed = receive(remote);
      if (changed) saveLocal();
      if (!cloudWriter) return cloudMessage("Cloud backup is read-only here. Saved on this device.");
      if (state.updatedAt && JSON.stringify(merge(remote, state)) !== JSON.stringify(remote)) queueCloud();
      else if (!cloudDirty && !localFailed) setSync(true, "Synced");
    } catch (e) { cloudMessage("Cloud unavailable. Saved on this device."); }
  }
  // Reconnect handling is registered before the first attempt, so a start that fails while the
  // signal is dropping is retried when the device comes back online.
  var cloudStarting = false, cloudRetry = false, cloudListening = false;
  function listenCloud() {
    if (cloudListening) return; cloudListening = true;
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { if (legacyDoc) pull(); else if (cloudRetry) initCloud(); }
      else if (legacyDoc) flush();
    });
    window.addEventListener("online", function () { if (legacyDoc) { pull(); flush(); } else if (cloudRetry) initCloud(); });
  }
  async function initCloud() {
    if (localFailed) warnLocal();
    if (!window.claude || typeof window.claude.use !== "function") return;
    listenCloud();
    if (legacyDoc || cloudStarting) return;
    cloudStarting = true; cloudRetry = false;
    try {
      var r = await withTimeout(Promise.all([window.claude.use("db"), window.claude.use("user")]), 15000);
      if (!r[0] || !r[1]) return;
      var id = await withTimeout(r[1].id(), 15000);
      if (!id) { cloudRetry = true; return; }
      var path = "data/users/" + id + "/progress";
      var doc = r[0].doc(path);
      if (typeof r[0].collection === "function") {
        var collection = r[0].collection(path + "/writers");
        if (collection && typeof collection.get === "function") {
          writerDocs = collection; cloudId = writer;
          if (navigator.locks) {
            try {
              cloudId = await navigator.locks.request(LS_KEY + ".device", function () {
                var key = LS_KEY + ".device", old = localStorage.getItem(key);
                if (safeId(old)) return old;
                localStorage.setItem(key, writer); return writer;
              });
              sharedWriter = true;
            } catch (_) { /* A private session can still retain its own cloud snapshot. */ }
          }
          cloudWriter = r[0].doc(path + "/writers/" + cloudId);
        }
      }
      legacyDoc = doc;
      await pull();
      if (cloudDirty && cloudWriter) queueCloud();
    } catch (e) {
      cloudRetry = true; cloudMessage("Cloud unavailable. Saved on this device.");
    } finally { cloudStarting = false; }
  }
  function touch(rerender) { state.updatedAt = Date.now(); saveLocal(); queueCloud(); if (rerender !== false) render(); }

  /* ---------- derived ---------- */
  function allLessons() { var a = []; C.modules.forEach(function (m) { m.lessons.forEach(function (l) { a.push({ m: m, l: l }); }); }); return a; }
  function trackLessons() {
    return allLessons().filter(function (x) {
      return !(state.track === "sail" && x.m.id === "m10") && !(state.track === "power" && x.m.id === "m2");
    });
  }
  function lessonsDone() { return trackLessons().filter(function (x) { return state.done[x.l.id]; }).length; }
  function nextLesson() { var a = trackLessons(); for (var i = 0; i < a.length; i++) if (!state.done[a[i].l.id]) return a[i]; return null; }
  function phaseSteps(p) {
    var track = state.track || "both";
    return p.steps.filter(function (s) { return !s[2] || track === "both" || s[2] === track; });
  }
  function phaseDone(p) { return phaseSteps(p).filter(function (s) { return state.steps[s[0]]; }).length; }
  function currentPhaseIndex() { for (var i = 0; i < C.phases.length; i++) if (phaseDone(C.phases[i]) < phaseSteps(C.phases[i]).length) return i; return C.phases.length; }
  function localDate(date) {
    date = date || new Date();
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }
  function totals() {
    var sail = { nm: 0, days: 0, skipper: 0, passages: 0, overnight: 0, skipperedPassages: 0, tidalDays: 0, tidalNm: 0 };
    var power = { nm: 0, days: 0, skipper: 0, night: 0 };
    var t = { nm: 0, days: 0, skipper: 0, night: 0, passages: 0, berths: 0, sail: sail, power: power };
    var now = new Date(), today = localDate(now); now.setFullYear(now.getFullYear() - 10);
    var cutoff = localDate(now);
    state.log.forEach(function (e) {
      var nm = num(e.nm), days = num(e.days), night = num(e.night), skipper = e.role === "skipper";
      t.nm += nm; t.days += days; t.night += night; t.berths += e.berths || 0;
      if (skipper) t.skipper += days;
      if (e.passage) t.passages++;
      if (isPower(e)) {
        power.nm += nm; power.days += days; power.night += night;
        if (skipper) power.skipper += days;
      }
      // This tracker covers the ordinary cruising-yacht case. Larger/exceptional vessels need individual review.
      if (!["Sailing catamaran", "Sailing monohull"].includes(e.boat) || !e.seagoing ||
          !e.date || e.date < cutoff || e.date > today || !(e.lwl >= 7 && e.loa >= e.lwl && e.loa < 24)) return;
      var qualDays = Math.min(Math.floor(days), e.qualDays || 0);
      sail.nm += nm; sail.days += qualDays;
      if (skipper) sail.skipper += qualDays;
      if (e.tidal) { sail.tidalDays += qualDays; sail.tidalNm += nm; }
      if (e.passage && e.plannedNm > 60 && nm > 60) {
        sail.passages++; if (skipper) sail.skipperedPassages++; if (e.overnight) sail.overnight++;
      }
    });
    return t;
  }
  // Simulator berths: the old single counter is kept as a baseline; each new clean berth has its own id so copies add up.
  function cleanBerths() { return (state.drills.berths || 0) + Object.keys(state.berthIds).length; }
  function isPower(e) { return ["Power catamaran", "Other power boat"].includes(e.boat); }

  function quizPassed(m) { var s = state.quiz[m.id]; return s != null && s / m.quiz.length >= 0.8; }

  /* ---------- plan view ---------- */
  /* Voyage chart: schematic, drawn from real latitude and longitude (Split to Vieste). */
  var CH = { lon0: 15.35, lon1: 17.25, lat0: 41.76, lat1: 43.58, w: 360 };
  CH.k = CH.w / ((CH.lon1 - CH.lon0) * 0.731); CH.h = Math.round((CH.lat1 - CH.lat0) * CH.k);
  function cp(lat, lon) { return [Math.round((lon - CH.lon0) * 0.731 * CH.k * 10) / 10, Math.round((CH.lat1 - lat) * CH.k * 10) / 10]; }
  function cpath(pts, close) { return "M" + pts.map(function (q) { var p = cp(q[0], q[1]); return p[0] + " " + p[1]; }).join("L") + (close === false ? "" : "Z"); }
  var LAND = [
    [[43.62, 15.90], [43.53, 15.97], [43.50, 16.08], [43.52, 16.20], [43.515, 16.25], [43.55, 16.33], [43.53, 16.39], [43.512, 16.39], [43.503, 16.44], [43.505, 16.50], [43.48, 16.56], [43.44, 16.69], [43.38, 16.80], [43.29, 17.02], [43.20, 17.12], [43.15, 17.27], [43.62, 17.27]],
    [[43.00, 17.27], [43.035, 17.03], [42.98, 17.12], [42.95, 17.27]],
    [[41.92, 15.33], [41.92, 15.55], [41.93, 15.75], [41.92, 15.88], [41.945, 15.98], [41.945, 16.05], [41.91, 16.10], [41.885, 16.18], [41.84, 16.19], [41.78, 16.20], [41.74, 16.15], [41.74, 15.33]]
  ];
  var ISLES = [
    [[43.505, 16.20], [43.50, 16.30], [43.49, 16.33], [43.48, 16.28], [43.485, 16.21]],
    [[43.46, 16.12], [43.45, 16.17], [43.44, 16.15], [43.445, 16.11]],
    [[43.40, 16.18], [43.405, 16.25], [43.39, 16.33], [43.375, 16.365], [43.365, 16.33], [43.365, 16.25], [43.375, 16.18]],
    [[43.385, 16.43], [43.40, 16.55], [43.385, 16.70], [43.36, 16.82], [43.31, 16.94], [43.27, 16.91], [43.255, 16.78], [43.26, 16.62], [43.29, 16.50], [43.33, 16.43]],
    [[43.19, 16.40], [43.205, 16.53], [43.19, 16.66], [43.165, 16.82], [43.15, 16.98], [43.13, 17.12], [43.115, 17.21], [43.10, 17.19], [43.11, 17.05], [43.125, 16.90], [43.14, 16.75], [43.145, 16.60], [43.155, 16.48], [43.165, 16.41]],
    [[43.165, 16.32], [43.162, 16.40], [43.148, 16.38], [43.152, 16.32]],
    [[43.075, 16.06], [43.085, 16.13], [43.075, 16.21], [43.055, 16.25], [43.025, 16.24], [43.005, 16.17], [43.01, 16.09], [43.035, 16.05]],
    [[42.99, 15.99], [42.985, 16.035], [42.97, 16.02], [42.975, 15.99]],
    [[43.025, 15.735], [43.022, 15.775], [43.008, 15.76]],
    [[42.955, 16.66], [42.97, 16.78], [42.965, 16.90], [42.975, 17.05], [42.965, 17.17], [42.94, 17.22], [42.92, 17.15], [42.915, 17.00], [42.905, 16.86], [42.92, 16.72]],
    [[42.77, 16.78], [42.785, 16.88], [42.77, 16.96], [42.74, 16.93], [42.735, 16.82]],
    [[42.772, 16.475], [42.766, 16.525], [42.752, 16.505]],
    [[42.40, 16.235], [42.397, 16.275], [42.386, 16.262], [42.389, 16.24]],
    [[42.13, 15.47], [42.125, 15.53], [42.108, 15.51], [42.112, 15.475]],
    [[42.235, 15.74], [42.232, 15.76], [42.224, 15.752]]
  ];
  /* One waypoint per phase, at real places on the way to Italy. Extra points keep the course line off the land. */
  var WPT = [[43.50, 16.44, "Split"], [43.355, 16.392, "Splitska vrata"], [43.168, 16.436, "Hvar"], [43.068, 16.20, "Vis"], [42.405, 16.30, "Palagruža"], [41.893, 16.17, "Vieste"]];
  var LEGS = [[[43.50, 16.44], [43.46, 16.42], [43.355, 16.392]], [[43.355, 16.392], [43.25, 16.40], [43.168, 16.436]], [[43.168, 16.436], [43.10, 16.30], [43.068, 16.20]], [[43.068, 16.20], [43.09, 16.24], [43.02, 16.32], [42.405, 16.30]], [[42.405, 16.30], [41.893, 16.17]]];
  function chartSvg(cur) {
    var W = CH.w, H = CH.h, here = Math.min(cur, 5);
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Schematic chart of the voyage: Split, through the Split gate between Šolta and Brač, Hvar, Vis, the island of Palagruža, and Vieste in Italy. Each place is one waypoint of the plan.">';
    s += '<rect class="w" width="' + W + '" height="' + H + '"/>';
    var shapes = LAND.map(function (l) { return cpath(l); }).concat(ISLES.map(function (l) { return cpath(l); }));
    s += '<g class="halo">' + shapes.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</g>";
    s += '<g class="ld">' + shapes.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</g>";
    var t = function (lat, lon, txt, cls, anchor, dx, dy) { var p = cp(lat, lon); return '<text class="' + cls + '" x="' + Math.round(p[0] + (dx || 0)) + '" y="' + Math.round(p[1] + (dy || 0)) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + txt + "</text>"; };
    s += t(43.585, 16.78, "CROATIA", "pl big croatia", "middle", 0, 16) + t(41.80, 15.62, "ITALY", "pl big", "middle") + t(41.87, 15.62, "GARGANO", "pl", "middle");
    s += t(43.31, 16.80, "BRAČ", "pl brac", "middle", 0, 3) + t(43.39, 16.18, "ŠOLTA", "pl", "end", -5, 3) + t(42.94, 16.95, "KORČULA", "pl", "middle", 0, 16) + t(42.76, 16.87, "LASTOVO", "pl", "middle", 0, 16) + t(42.12, 15.50, "TREMITI", "pl", "middle", 0, 14) + t(43.02, 15.755, "SVETAC", "pl", "middle", 0, -7);
    s += '<text class="wn" transform="translate(' + cp(42.30, 15.48).join(" ") + ') rotate(-68)">ADRIATIC SEA</text>';
    [[43.25, 15.72, "112"], [42.62, 16.05, "141"], [42.55, 16.70, "128"], [42.18, 16.60, "160"], [42.02, 16.95, "412"], [43.27, 16.15, "52"], [42.35, 15.95, "105"]].forEach(function (d) { s += t(d[0], d[1], d[2], "snd", "middle"); });
    var ro = cp(43.42, 15.60); s += '<g transform="translate(' + ro.join(" ") + ')"><circle class="rose" r="20"/><circle class="rose" r="13"/><path class="rose" d="M0 -24V24M-24 0H24"/><path d="M0 -20l3.2 9h-6.4z" class="nth"/><text class="pl" text-anchor="middle" y="-27">N</text></g>';
    var sb = cp(41.82, 16.62), nm = 10 / 60 * CH.k; s += '<g class="mapScale" transform="translate(' + sb.join(" ") + ')"><path class="scl" d="M0 -4V0H' + nm.toFixed(1) + "V-4M" + (nm / 2).toFixed(1) + ' 0V-2.5"/><text class="pl" x="' + (nm / 2).toFixed(1) + '" y="-7" text-anchor="middle">10 NM</text></g>';
    LEGS.forEach(function (leg, i) { s += '<path class="crs' + (i < cur ? " made" : "") + '" d="' + cpath(leg, false) + '"/>'; });
    var off = [[13, 4, "start"], [13, 4, "start"], [-13, 4, "end"], [-13, 4, "end"], [13, 4, "start"], [13, 4, "start"]];
    WPT.forEach(function (w, i) {
      var p = cp(w[0], w[1]), st = i < cur ? " made" : i === here && cur < 6 ? " now" : "";
      if (st === " now") s += '<circle class="here" cx="' + p[0] + '" cy="' + p[1] + '" r="14"/>';
      s += '<circle class="wp' + st + '" cx="' + p[0] + '" cy="' + p[1] + '" r="8.5"/><text class="wpn' + st + '" x="' + p[0] + '" y="' + (p[1] + 3.5) + '" text-anchor="middle">' + (i+1) + "</text>";
      s += '<text class="wpl" x="' + Math.round(p[0] + off[i][0]) + '" y="' + Math.round(p[1] + off[i][1]) + '" text-anchor="' + off[i][2] + '">' + w[2].toUpperCase() + "</text>";
    });
    s += '<text class="nfn" x="' + (W - 8) + '" y="' + (H - 8) + '" text-anchor="end">SCHEMATIC, NOT FOR NAVIGATION</text></svg>';
    return s;
  }

  /* ---------- home view ---------- */
  var SHORT = ["Ground school", "First sails", "Courses", "Dalmatia", "Longer trips", "Owner"];
  function lessonNo(x) { return x.m.n + "." + (x.m.lessons.indexOf(x.l) + 1); }
  // Device-only reading aids never overwrite the portable course record.
  function readAid(key, fallback) {
    try { return JSON.parse(localStorage.getItem("twohulls.ui." + key)) ?? fallback; } catch (_) { return fallback; }
  }
  function remember(key, value) {
    try { localStorage.setItem("twohulls.ui." + key, JSON.stringify(value)); }
    catch (_) { setSync(false, "Device storage unavailable. Reading aids may not be saved."); }
  }
  function localLesson(id) { return readAid("study." + id, {}); }
  const filmChapters = window.FILM_CHAPTERS || [];
  const videoSchool = window.createVideoSchool({panel, esc, readAid, remember});
  function moduleFilms(m) {
    return m.lessons.map(l => filmChapters.findIndex(ch => ch.id === l.id)).filter(i => i >= 0);
  }
  function taskDone(l, berths) {
    return l.id === "m3l3" ? berths >= 20 : !!state.practical[l.id];
  }
  function trackChoice(id) {
    return '<label class="trackChoice" for="'+id+'">Training track<select id="'+id+'" data-chg="track">'+
      ["both","sail","power"].map(k=>'<option value="'+k+'" '+(k===(state.track||"both")?'selected':'')+'>'+({both:"Sail and power",sail:"Sail",power:"Power"})[k]+'</option>').join("")+'</select></label>';
  }
  function trainingStat(label, n, total, filter, action) {
    return '<button data-act="academy" data-id="'+filter+'" aria-label="'+label+' '+n+' of '+total+'. '+action+'">'+
      '<span>'+label+'</span><strong>'+n+' <small>/ '+total+'</small></strong><progress aria-hidden="true" max="'+total+'" value="'+n+'"></progress></button>';
  }
  function renderHome() {
    const cur = currentPhaseIndex(), ci = Math.min(cur,5), ph = C.phases[ci], t = totals();
    const track = trackLessons(), total = track.length, done = lessonsDone();
    const last = readAid("last",""), saved = track.find(x=>x.l.id===last && !state.done[last]);
    const nl = saved || nextLesson(), passed = track.filter(x=>state.lq[x.l.id]>=2).length;
    const tasks = track.filter(x=>taskDone(x.l,t.berths)).length;
    const step = phaseSteps(ph).find(x=>!state.steps[x[0]]);
    let h = '<section class="horizon"><img src="photos/adriatic-v2.webp" alt="" fetchpriority="high"><div><span class="eyebrow">ADRIATIC · CATAMARAN TRAINING</span>';
    if(nl){
      h+='<h1>'+(saved||done?esc(nl.l.t):'Learn to skipper<br>a catamaran')+'</h1><p>Lesson '+lessonNo(nl)+' · '+nl.l.mins+' min</p>'+
        '<p>' + esc(saved||done?nl.m.t:nl.l.t) + '</p><div class="row"><button class="btn" data-act="'+(saved?'resume':'openLesson')+'" data-id="'+nl.l.id+'">'+(saved?'Resume lesson':done?'Continue training':'Start lesson')+' →</button>';
    } else h+='<h1>All lessons reviewed</h1><p>Revisit a check or practise a skill.</p><div class="row"><a class="btn" href="#practice">Practice skills →</a>';
    h+='<button class="btn sailNow" data-act="academy">All lessons</button></div></div></section>';
    h+='<section class="trackProgress"><div class="sectionhead"><h2>Your progress</h2>'+trackChoice("homeTrack")+'</div><div class="deckstats">'+
      trainingStat("Lessons reviewed",done,total,"read","Show lessons to review")+
      trainingStat("Checks passed",passed,total,"check","Show lesson checks to pass")+
      trainingStat("Tasks done",tasks,total,"task","Show practice tasks to do")+'</div></section>';
    h+='<div class="bridge"><section><div class="sectionhead"><h2>Watch and practise</h2><a href="#practice">All drills →</a></div>';
    const films=nl ? moduleFilms(nl.m) : [];
    h+=videoSchool.button(films.find(i=>filmChapters[i].id===nl.l.id) ?? films[0] ?? 0);
    if(reviewLab.counts().total)h+='<div class="row recallRow">'+reviewLab.button()+'</div>';
    h+='<div class="quickgrid">'+[["engines","m3l3","Berthing simulator"],["lights","m4l5","Night lights"],state.track==="power"?["fuel","m10l2","Fuel planner"]:["sail","m2l3","Points of sail"]].map(x=>'<button data-act="launch" data-id="'+x[0]+'"><img src="photos/'+x[1]+'.webp" alt=""><span>'+x[2]+'</span></button>').join("")+'</div><div class="row"><button class="link" data-act="review" data-id="5">Five-question review</button><button class="link" data-act="flash">Flashcards</button></div></section>';
    h+='<section><div class="sectionhead"><h2>Your voyage</h2><a href="#plan">Open plan →</a></div><div class="journey"><a href="#plan" class="chart">'+chartSvg(cur)+'</a><div><h3>'+esc(ph.name)+'</h3><p class="note">Stage '+(ci+1)+' of 6 · '+esc(ph.when)+'</p><p>'+(step?esc(step[1]):'Checklist complete')+'</p><a class="seaTotals" href="#logbook">'+fmt(t.nm)+' sea miles · '+fmt(t.days)+(t.days===1?' day':' days')+' at sea →</a></div></div></section></div>';
    h+='<div class="row"><a href="#logbook">Open logbook</a><button class="link" data-act="library">Saved lessons</button><a href="#coach">Study coach</a></div>';
    if (OFFLINE_OK) h += '<section class="card offline" id="offlineCard"><h3>Use it at sea</h3><p class="note" id="offMsg" role="status">Checking what is saved on this device…</p><button class="btn sm" data-act="saveOffline" id="offBtn" hidden>Save for offline</button><p class="note">Videos stream online. Chapter transcripts and quick checks work offline.</p><p class="note">On iPhone, do this in the copy you open from your home screen: it keeps its own storage, separate from Safari.</p></section>';
    h += '<p class="note foot">This app teaches. It does not replace instruction on the water or the current rules.</p>';
    $("#view-home").innerHTML = h;
    const path=document.createElement("a");
    path.href="#plan";path.className="stageLine";
    path.setAttribute("aria-label","Training stages. Open voyage plan");
    path.innerHTML=SHORT.map((label,i)=>'<span class="'+(i<cur?'past':i===cur?'present':'')+'"><b>'+(i<cur?'✓':i+1)+'</b>'+esc(label)+'</span>').join("");
    $(".journey").after(path);
    if (OFFLINE_OK) offlineStatus();
  }

  /* ---------- offline (GitHub Pages copy only; sw.js does the caching) ---------- */
  var OFFLINE_OK = !window.claude && "serviceWorker" in navigator && "caches" in window &&
    (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");
  var MEDIA_CACHE = "th-media-v1", savingOffline = false, setupFailed = false;
  function mediaUrls() {
    var urls = Object.keys(window.PHOTOS || {}).map(function (k) { return window.PHOTOS[k].src; });
    C.knots.forEach(function (k) {
      urls.push("knots/" + k.id + ".webp");
      if(k.id!=="k2")urls.push("knots/helm-"+k.id+".webp");
    });
    return urls.map(function (u) { return new URL(u, location.href).href; });
  }
  function offlineStatus() {
    var urls = mediaUrls();
    return caches.open(MEDIA_CACHE).then(function (c) {
      return Promise.all(urls.map(function (u) { return c.match(u); }));
    }).then(function (hits) {
      var have = hits.filter(Boolean).length, msg = $("#offMsg"), btn = $("#offBtn");
      if (!msg || savingOffline) return;
      if (setupFailed && !navigator.serviceWorker.controller) {
        msg.textContent = "Offline setup failed. Reopen the app with a connection to try again.";
        btn.hidden = true; return;
      }
      var ready = have === urls.length && navigator.serviceWorker.controller;
      if (have === urls.length && !ready) { msg.textContent = "Finishing setup for offline use…"; btn.hidden = true; return; }
      msg.textContent = ready ? "Ready offline. Every lesson, photo and diagram is saved on this device." :
        "Lessons open without signal once saved. Photos and knot pictures: " + have + " of " + urls.length + " saved (about 5 MB in all).";
      btn.hidden = !!ready; btn.textContent = have ? "Save the rest" : "Save for offline";
    }).catch(function () { var msg = $("#offMsg"); if (msg) msg.textContent = "This browser cannot save the app for offline use."; });
  }
  function saveOffline() {
    if (savingOffline) return;
    savingOffline = true;
    var urls = mediaUrls(), done = 0, failed = 0, btn = $("#offBtn");
    if (btn) btn.disabled = true;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    caches.open(MEDIA_CACHE).then(function (c) {
      var queue = urls.slice();
      function next() {
        var u = queue.shift(); if (!u) return Promise.resolve();
        return c.match(u).then(function (hit) { return hit || c.add(u); }).catch(function () { failed++; }).then(function () {
          done++; var m = $("#offMsg"); if (m) m.textContent = "Saving " + done + " of " + urls.length + "…";
          return next();
        });
      }
      return Promise.all([next(), next(), next(), next()]);
    }).catch(function () { failed = urls.length; }).then(function () {
      savingOffline = false; var b = $("#offBtn"); if (b) b.disabled = false;
      if (failed) { var m = $("#offMsg"); if (m) m.textContent = "Saved " + (urls.length - failed) + " of " + urls.length + ". Try again with a better signal."; if (b) { b.hidden = false; b.textContent = "Save the rest"; } }
      else offlineStatus();
    });
  }

  /* Diagrams are large; load them after the home screen is up, or at once when a lesson or drill needs them. */
  var graphicsPromise = null;
  function loadGraphics() {
    if (window.FIGS) return Promise.resolve();
    if (!graphicsPromise) graphicsPromise = new Promise(function (resolve) {
      var sc = document.createElement("script"); sc.src = "graphics.js";
      sc.onload = function () { resolve(); };
      sc.onerror = function () { graphicsPromise = null; resolve(); };
      document.head.appendChild(sc);
    });
    return graphicsPromise;
  }

  function renderPlan() {
    var cur = currentPhaseIndex(), t = totals(), done = lessonsDone(), total = trackLessons().length;
    var h = seaHeader("voyage","Voyage plan","Six waypoints from your first sailing lesson to skippering your own catamaran from Croatia to Italy, 2026 to 2029.");
    h += '<div class="chart pchart">' + chartSvg(cur) + '<div class="chartTools"><span>Select a waypoint to see its steps.</span><button class="btn sm" data-act="zoom">Enlarge chart</button></div></div>';
    h += '<div class="figs"><div><b class="num">' + done + '<small>/' + total + '</small></b><span>lessons reviewed</span></div><div><b class="num">' + fmt(t.nm) + '</b><span>sea miles</span></div><div><b class="num">' + fmt(t.days) + '</b><span>days at sea</span></div></div>';

    var nl = nextLesson(), ph = C.phases[Math.min(cur, 5)], step = phaseSteps(ph).filter(function (s) { return !state.steps[s[0]]; })[0];
    h += '<div class="card planNext"><h2>Next on the plan</h2>';
    if (nl) h += '<div class="logTitle">'+window.learnArt(nl.l.id)+'<div><h3>' + esc(nl.l.t) + '</h3><p class="note">Lesson ' + lessonNo(nl) + " · " + esc(nl.m.t) + " · " + nl.l.mins + ' min</p></div></div><div class="row"><button class="btn go" data-act="openLesson" data-id="' + nl.l.id + '">' + (done ? "Continue learning" : "Start lesson one") + "</button></div>";
    if (step) h += '<p class="note"><b>Next waypoint task:</b> ' + esc(step[1]) + ".</p>";
    if (!nl && !step) h += "<p>Every lesson and every waypoint is done. Fair winds.</p>";
    h += "</div>";

    h += '<div class="stack"><h2>Waypoints</h2><p class="note">Choose a track to see its waypoints. Your completed steps stay saved when you switch.</p><div class="field"><label class="lab" for="planTrack">Training track</label><select id="planTrack" data-chg="track">' + [["both", "Sail and power"], ["sail", "Sail"], ["power", "Power"]].map(function (opt) { return '<option value="' + opt[0] + '"' + (opt[0] === (state.track || "both") ? " selected" : "") + '>' + opt[1] + '</option>'; }).join("") + '</select></div><ol class="route">';
    C.phases.forEach(function (p, i) {
      var d = phaseDone(p), open = ui.openPhase[p.id] != null ? ui.openPhase[p.id] : i === cur;
      h += '<li class="leg' + (i < cur ? " done" : i === cur ? " now" : "") + '"><span class="node num" aria-hidden="true">' + (i+1) + '</span><details class="phase" data-phase="' + p.id + '"' + (open ? " open" : "") + '><summary>' +
        window.learnArt("stage"+(i+1))+'<div class="phaseText"><h3>'+esc(p.name)+'</h3><span class="wpt">'+esc(WPT[i][2])+
        '</span><span class="pct num">'+d+' of '+phaseSteps(p).length+' steps</span></div><span class="phaseArrow" aria-hidden="true"></span>'+
        '<span class="when">'+esc(p.when)+'. '+esc(p.where)+'</span></summary><div class="in"><p>'+esc(p.why)+'</p><ul class="checks">';
      phaseSteps(p).forEach(function (s) { var pw = s[2] === "power", tx = pw ? s[1].replace(/^Power:\s*(.)/, function (m, c) { return c.toUpperCase(); }) : s[1]; h += '<li' + (pw ? ' class="pw"' : "") + '><label><input type="checkbox" data-chg="step" data-id="' + s[0] + '"' + (state.steps[s[0]] ? " checked" : "") + "><span>" + (pw ? '<span class="tag pw">Power</span> ' : s[2] === "sail" ? '<span class="tag">Sail</span> ' : "") + esc(tx) + "</span></label></li>"; });
      h += "</ul>";
      if (p.target) h += '<p class="note"><span class="lab">Personal logbook target for this waypoint</span><br>' + p.target.days + " days, " + p.target.nm.toLocaleString("en-US") + " nm" + (p.target.night ? ", " + p.target.night + " night hours" : "") + "</p>";
      h += "</div></details></li>";
    });
    h += "</ol></div>";

    h += '<div class="card"><h2 class="logTitle">'+window.learnArt("m8l4")+'Certificates for Croatian-flag boats</h2><p>Match the exact title on your certificate to the ministry’s list. Check the boat, propulsion, operating area and radio operator requirements. For another flag or an international crossing, also check the flag state, destination, and any charter or insurance conditions.</p><div class="tblwrap"><table><thead><tr><th>Certificate</th><th>Yacht limit</th><th>Recognised navigation area</th></tr></thead><tbody>';
    C.licences.forEach(function (r) {
      h += "<tr><td>" + (r[3] === "power" ? '<span class="tag pw">Power</span> ' : "") + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>";
    });
    h += '</tbody></table></div><p class="note">GT measures enclosed volume. Article 48(2) of the Croatian ordinance substituted 18 m for 30 BT in specific yacht-manning provisions. Ask the harbourmaster to confirm your boat and operating area before buying or booking.</p></div>';
    h += '<div class="card"><h2 class="logTitle">'+window.learnArt("journal")+'Building sea experience</h2><p>Start with instruction on the type of boat you will skipper. Record time afloat, your role, the boat and the conditions. The logbook tracks documented experience toward RYA targets. The examiner or course provider confirms eligibility, skills and other prerequisites.</p><div class="row"><a class="btn" href="#logbook">Open the logbook</a></div></div>';

    h += '<div class="card"><h2>Sources</h2><ul class="src">';
    C.sources.forEach(function (s) { h += '<li><a href="' + esc(s[1]) + '">' + esc(s[0]) + "</a></li>"; });
    h += '</ul><p class="note">Check the issuing authorities before each voyage. This app teaches; it does not replace instruction on the water or the current regulations.</p></div>';
    $("#view-plan").innerHTML = h; glossify($("#view-plan"));
    const chart=$(".pchart");
    $$(".wp",chart).forEach((circle,i)=>{
      const target=circle.cloneNode(false);target.removeAttribute("class");target.setAttribute("r","14");target.setAttribute("fill","transparent");
      target.setAttribute("tabindex","0");target.setAttribute("role","button");target.setAttribute("aria-label","Open "+WPT[i][2]);
      target.dataset.act="waypoint";target.dataset.id=i;circle.parentNode.append(target);
    });
  }

  /* ---------- learn view ---------- */
  function findLesson(id) { var a = allLessons(); for (var i = 0; i < a.length; i++) if (a[i].l.id === id) return { m: a[i].m, l: a[i].l, i: i, next: a[i + 1] || null }; return null; }
  function bodyHtml(l) {
    var blocks = l.body.map(function (b) { return Array.isArray(b) ? "<ul>" + b.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "<p>" + b + "</p>"; });
    var figs = (window.FIGS && window.FIGS[l.id]) || [], out = [], at = {};
    figs.forEach(function (fg, k) { var pos = Math.min(blocks.length, 1 + k * 2); (at[pos] = at[pos] || []).push(fg); });
    var ph = window.PHOTOS && window.PHOTOS[l.id];
    if (ph) out.push('<figure class="fig photo"><img src="' + esc(ph.src) + '" width="' + ph.w + '" height="' + ph.h + '" alt="' + esc(ph.alt) + '" loading="lazy" decoding="async"><figcaption>' + esc(ph.cap) + ' <span class="ai">AI-generated photo. Details may differ from a real boat.</span></figcaption></figure>');
    for (var i = 0; i <= blocks.length; i++) {
      (at[i] || []).forEach(function (fg) { out.push(diagramHtml(l.id,figs.indexOf(fg))); });
      if (i < blocks.length) out.push(blocks[i]);
    }
    return out.join("");
  }
  function diagramHtml(id,index) {
    const f=findLesson(id), fg=window.FIGS[id][index];
    const label=lessonNo(f)+"."+ (index+1);
    return '<figure class="fig plate" data-lesson="'+id+'" data-index="'+index+'">'+
      '<div class="plateHead"><span>FIG. '+label+'</span><button data-act="lineView" aria-pressed="false">Line drawing</button><button data-act="zoom">Enlarge ↗</button></div>'+
      fg.svg+'<figcaption>'+esc(fg.cap)+'</figcaption></figure>';
  }
  // Texture only physical water, never chart scales, labelled equipment or data cells.
  function finishDiagram(plate) {
    const svg=$("svg",plate), id=plate.dataset.lesson, key=id+":"+plate.dataset.index;
    const chart=["m5l1:0","m5l1:1","m5l2:0","m5l2:1","m5l5:0","m6l4:0","m8l3:0","m8l5:0"].includes(key);
    const signals=/^m4l[45]|^m8l2|^m5l4/.test(id)||key==="m4l3:1";
    const vessel=$(".hullPhoto,.deckDetail",svg);
    const waterScene=/^m1l|^m3l[1-4]|^m7l[15]|^m10l[1345]/.test(id)||
      ["m2l1:0","m4l1:0","m5l6:0","m6l2:1","m6l3:0","m6l5:0","m7l2:1"].includes(key);
    const sea=!chart&&!signals&&(vessel||waterScene)?$$("rect.seaLayer",svg):[];
    if(["m1l4:2","m3l3:2","m5l6:1","m6l3:1","m7l2:2","m9l3:1","m10l1:1","m10l1:2","m10l2:1","m10l3:0"].includes(key))
      sea.push(...$$("rect.fsh:not(.seaLayer)",svg).filter(r=>r.width.baseVal.value>=90));
    plate.classList.add(chart?"chartPlate":signals?"signalPlate":vessel?"fieldScene":sea.length?"profilePlate":"instrumentPlate");
    if(/magenta/i.test(svg.textContent+" "+$("figcaption",plate).textContent))plate.classList.add("magentaKey");
    if(key==="m4l4:0")$$("text",svg).find(t=>t.textContent==="if sails up")?.classList.add("insetLabel");
    // Use a separate gradient per figure so a zoomed copy keeps its own viewBox.
    const uid="face-"+id+"-"+plate.dataset.index+(plate.closest("#panel")?"-gallery":"")+(plate.closest(".answerArt")?"-answer":"");
    svg.insertAdjacentHTML("afterbegin",'<defs><linearGradient id="'+uid+'" x2="0" y2="1"><stop class="faceTop"/><stop offset="1" class="faceBase"/></linearGradient></defs>');
    $$("rect.fc.sl,rect.fc.sm",svg).forEach(r=>{
      if(r.width.baseVal.value<26||r.height.baseVal.value<16)return;
      r.classList.add("instrumentFace");
      r.style.setProperty("--face","url(#"+uid+")");
    });
    sea.forEach(rect=>{
      const image=document.createElementNS(svg.namespaceURI,"image");
      for(const k of ["x","y","width","height","rx"])if(rect.hasAttribute(k))image.setAttribute(k,rect.getAttribute(k));
      image.setAttribute("href","basin.webp");
      image.setAttribute("aria-hidden","true");
      image.setAttribute("preserveAspectRatio","xMidYMid slice");
      image.classList.add("surfacePhoto");
      rect.after(image);
    });
    if(key==="m3l3:0"||key==="m3l3:2"||key==="m10l5:2"){
      $$("rect.fla",svg).forEach(dock=>{
        const x=Number(dock.getAttribute("x")),y=Number(dock.getAttribute("y"));
        const width=Number(dock.getAttribute("width")), height=Number(dock.getAttribute("height"));
        dock.classList.add("timber");
        let path="";
        for(let a=x+6;a<x+width;a+=7)path+="M"+a+" "+y+"v"+height;
        dock.insertAdjacentHTML("afterend",'<path class="boards" d="'+path+'"/>');
      });
      $$("text",svg).filter(t=>t.textContent==="QUAY").forEach(t=>t.classList.add("quayLabel"));
    }
    $$("image.hullPhoto",svg).forEach(img=>img.addEventListener("error",()=>{
      img.classList.add("missingPhoto");
      img.previousElementSibling?.classList.add("fallbackPlan");
    }));
    const training=lessonTools;
    const tool=training[id];
    if(tool&&plate.dataset.index==="0"){
      plate.insertAdjacentHTML("beforeend",'<button class="platePractice" data-act="launch" data-id="'+tool+'">'+(tool==="engines"?"Try in simulator":"Open practice: "+TOOLS.find(pair=>pair[0]===tool)[1])+' →</button>');
    }
  }
  // Index by the original question, not by its position in a shuffled check.
  const moduleReview={
    m1:["m1l1","m1l2","m1l4","m1l3","m3l2"],m2:["m2l1","m2l3","m2l3","m2l4","m2l5"],
    m3:["m3l1","m3l3","m3l3","m3l4","m3l4"],m4:["m4l1","m4l2","m4l3","m4l3","m4l5","m4l5"],
    m5:["m5l1","m5l4","m5l4","m5l3","m5l5","m5l6"],m6:["m6l3","m6l2","m6l4","m6l4","m6l5","m6l3"],
    m7:["m7l2","m7l2","m7l3","m7l3","m7l4","m7l5"],m8:["m8l1","m8l3","m8l3","m8l3","m8l4","m9l1"],
    m9:["m9l1","m9l2","m9l2","m9l2","m9l4"],m10:["m10l1","m10l2","m10l3","m10l4","m10l2"]
  };
  const reviewLab=window.createReviewLab({readAid,remember,panel,esc,shuffle,checkRoute,answerArt,moduleReview});
  function answerArt(id,first=0){
    const f=findLesson(id);
    return f?'<details class="answerArt" data-art="'+id+'" data-first="'+first+'"><summary>Review diagrams · '+esc(f.l.t)+'</summary></details>':"";
  }
  document.addEventListener("toggle",async e=>{
    const box=e.target;
    if(!box.matches?.(".answerArt[data-art][open]")||$(".plate",box))return;
    await loadGraphics();
    if(!box.isConnected||!box.open||$(".plate",box))return;
    const id=box.dataset.art;
    $("p",box)?.remove();
    if(!window.FIGS?.[id]){box.insertAdjacentHTML("beforeend","<p>Diagrams unavailable. Reopen to retry.</p>");return;}
    const order=FIGS[id].map((_,i)=>i), first=Number(box.dataset.first);
    if(first>0&&first<order.length)order.unshift(order.splice(first,1)[0]);
    box.insertAdjacentHTML("beforeend",order.map(i=>diagramHtml(id,i)).join(""));
    $$(".plate",box).forEach(p=>{finishDiagram(p);$(".platePractice",p)?.remove();});
  },true);
  function checkRoute(label,n,total,power){
    const x=i=>22+276*i/total;
    const marks=Array.from({length:total+1},(_,i)=>'<circle cx="'+x(i)+'" cy="21" r="3.2" fill="var(--'+(i<=n?'foam':'navy')+')" stroke="var(--white)"/>').join("");
    return '<div class="checkRoute"><div><strong>'+esc(label)+'</strong><span>'+n+' / '+total+' answered</span></div>'+
      '<svg aria-hidden="true" viewBox="0 0 320 42"><path d="M22 21H298" stroke="var(--white)" stroke-dasharray="3 4"/><path d="M22 21H'+x(n)+'" stroke="var(--foam)" stroke-width="2"/>'+marks+
      '<image href="'+(power?"powercat":"catamaran")+'.webp" x="-9" y="-17" width="18" height="34" transform="translate('+x(n)+' 21) rotate(90)"/></svg></div>';
  }
  function lessonQuizHtml(l) {
    var Q = window.LESSON_QUIZ && window.LESSON_QUIZ[l.id]; if (!Q) return "";
    if (!ui.lq || ui.lq.id !== l.id) {
      const draft=readAid("check."+l.id,null);
      const valid=draft?.version===JSON.stringify(Q) && Array.isArray(draft.order) && draft.order.length===Q.length &&
        draft.picks && typeof draft.picks==="object" && Object.keys(draft.picks).length<Q.length &&
        Object.entries(draft.picks).every(([k,i])=>Number.isInteger(i)&&Q[k]?.a?.[i]!=null) &&
        Q.every((q,k)=>Array.isArray(draft.order[k]) && draft.order[k].length===q.a.length &&
          q.a.every((_,i)=>draft.order[k].includes(i)));
      ui.lq={id:l.id,picks:valid?draft.picks:{},order:valid?draft.order:Q.map(it=>shuffle(it.a.map((_,i)=>i)))};
    }
    var lq = ui.lq, answered = 0, right = 0;
    var h = '<div class="card lq checkDeck" id="lq">'+checkRoute("Lesson check",Object.keys(lq.picks).length,Q.length,l.id.startsWith("m10"));
    Q.forEach(function (it, qi) {
      var p = lq.picks[qi];
      if (p != null) { answered++; if (p === it.c) right++; }
      h += '<div class="stack"><p class="qn">' + (qi + 1) + ". " + esc(it.q) + '</p><div class="opts">';
      lq.order[qi].forEach(function (i) {
        var cls = "opt"; if (p != null) { if (i === it.c) cls += " right"; else if (i === p) cls += " wrong"; }
        h += '<button class="' + cls + '" data-act="lqPick" data-id="' + qi + ":" + i + '"' + (p != null ? " disabled" : "") + ">" + esc(it.a[i]) + "</button>";
      });
      h += "</div>";
      if (p != null) h += '<div class="fb" tabindex="-1" id="lessonFeedback' + qi + '"><b class="' + (p === it.c ? "r" : "x") + '">' + (p === it.c ? "Correct." : "Not quite.") + "</b> " + esc(it.why) + "</div>";
      h += "</div>";
    });
    if (answered === Q.length) h += '<div class="row"><b class="num">' + right + " of " + Q.length + "</b><span>" + (right >= 2 ? "Knowledge check passed." : "Two of three is a pass. Reread and try again.") + '</span><button class="btn sm" data-act="lqReset">Try again</button></div>';
    if(answered===Q.length)h+=answerArt(l.id);
    return h + "</div>";
  }

  const lessonTools={m1l4:"engines",m2l2:"sail",m2l3:"sail",m3l1:"engines",m3l2:"engines",m3l3:"engines",m4l2:"giveway",m4l3:"giveway",m4l5:"lights",m7l3:"mayday",m10l2:"fuel",m10l5:"engines"};
  function updateBest(l){
    const best=state.lq[l.id];
    $("#bestCheck").textContent=best==null?"":"Best knowledge check: "+best+"/3"+(best>=2?" · passed":"");
    if(Object.keys(ui.lq?.picks||{}).length===3&&reviewLab.counts().total)
      $("#bestCheck").insertAdjacentHTML("beforeend",reviewLab.button());
  }
  function lessonActions(f){
    const next=f.next?.m===f.m, done=!!state.done[f.l.id];
    const label=next?"Continue to "+lessonNo(f.next):"Take module check";
    return '<button class="btn go" data-act="completeLesson" data-id="'+f.l.id+'">'+
      (done?label:"Mark reviewed &amp; "+label.toLowerCase())+' →</button>'+
      '<button class="link" data-act="toggleDone" data-id="'+f.l.id+'">'+(done?"Undo review":"Mark reviewed &amp; stay")+'</button>'+
      (done?"":'<button class="link" data-act="'+(next?'openLesson':'startQuiz')+'" data-id="'+(next?f.next.l.id:f.m.id)+'">'+(next?"Skip for now":"Take check only")+'</button>');
  }
  function renderLearn() {
    var v = $("#view-learn");
    remember("inLesson",!!(ui.lessonId&&!ui.words&&!ui.quiz));
    if (ui.words) return renderWords(v);
    if (ui.quiz) return renderQuiz(v);
    var f = ui.lessonId && findLesson(ui.lessonId);
    if (f) {
      var h = '<div class="lesson"><button class="link" data-act="closeLesson">← Module ' + f.m.n + ", " + esc(f.m.t) + '</button><div class="stack"><span class="lab">Lesson ' + (f.m.lessons.indexOf(f.l) + 1) + " of " + f.m.lessons.length + " · " + f.l.mins + ' min</span><h1>' + esc(f.l.t) + '</h1></div><div class="body">' + bodyHtml(f.l) + "</div>";
      h += '<div class="drill"><span class="lab">Practice task</span><p>' + esc(f.l.drill) + "</p></div>";
      if (f.l.id === "m3l3") {
        var berths = totals().berths || 0;
        h += '<p class="note"><b>On-water target' + (berths >= 20 ? ' reached' : '') + ':</b> ' + fmt(berths) + ' of 20 real stern-to berths logged. <a href="#logbook">Record a maneuver</a></p>';
      } else h += '<ul class="checks"><li><label><input type="checkbox" data-chg="practical" data-id="' + f.l.id + '"' + (state.practical && state.practical[f.l.id] ? ' checked' : '') + '><span>I completed this practice task</span></label></li></ul>';
      if (f.l.verify) h += '<p class="verify">' + esc(f.l.verify) + "</p>";
      h += '<div id="rehearsal">'+window.lessonLab(f.l.id)+'</div>';
      h += lessonQuizHtml(f.l);
      h += '<div id="bestCheck" class="note"></div><div class="row" id="finishLesson">'+lessonActions(f)+'</div>';
      if(window.claude?.use)h+='<button class="link" data-act="askCoach" data-id="'+f.l.id+'">Ask the coach to explain this another way</button>';
      h+='</div>';
      v.innerHTML = h; glossify($(".body",v)); study(v,f); return;
    }
    const track=trackLessons(), onTrack=new Set(track.map(f=>f.m.id));
    const harbour=filmChapters.map((ch,i)=>ch.movie==="harbour-skills"?videoSchool.button(i):"").join("");
    const studyTools='<div class="tools schoolTools"><button class="btn sm" data-act="lookup">Search everything</button><button class="btn sm" data-act="words">Glossary</button><button class="btn sm" data-act="library">Saved lessons</button><button class="btn sm" data-act="review" data-id="15">Practice exam</button><button class="btn sm" data-act="flash">Flashcards</button>'+reviewLab.button()+'</div>';
    let out='<div class="schoolHead"><div><h1>Lessons</h1><p>'+onTrack.size+' modules · '+lessonsDone()+' of '+track.length+' lessons reviewed</p></div>'+trackChoice("learnTrack")+'</div>'+
      '<div class="libraryTools"><div class="row">'+(filmChapters.length?'<button class="btn go" data-act="watchFilm" data-id="0" aria-haspopup="dialog">Video lessons · '+filmChapters.length+' chapters</button>':'')+
      '<button class="btn" data-act="atlas">Lesson graphics</button></div>'+
      (harbour?'<details class="harbour"><summary>Harbour skills demos</summary><div class="grid2">'+harbour+'</div></details>':'')+'<details class="studyMenu"><summary>Study tools</summary>'+studyTools+'</details></div>'+
      '<div class="courseFilters"><label class="field">Search lessons<input type="search" id="lessonQuery" placeholder="Try wind, knots or 3.1" value="'+esc(ui.lessonQuery||"")+'"></label>'+
      '<label class="field">Show<select id="lessonFilter"><option value="">My track</option><option value="read">To review</option><option value="check">Checks to pass</option><option value="task">Tasks to do</option><option value="all">All tracks</option></select></label></div>'+
      '<div class="sectionhead"><span id="matchCount" class="note" role="status"></span><button class="link" data-act="resetLessons" hidden>Clear filters</button></div>'+
      '<div class="stack" id="moduleList"></div>';
    v.innerHTML = out;
    $("#lessonFilter").value = ui.lessonFilter || "";
    updateModules();
  }

  function updateModules() {
    const next=nextLesson(), onTrack=new Set(trackLessons().map(f=>f.m.id)), berths=totals().berths;
    ui.lessonQuery=$("#lessonQuery").value;
    const query=ui.lessonQuery.trim().toLowerCase(), filter=ui.lessonFilter=$("#lessonFilter").value;
    const filtered=!!query || (!!filter && filter!=="all");
    const selected=(filter==="all"||onTrack.has(ui.moduleId))&&ui.moduleId || next?.m.id;
    let out="", count=0;
    C.modules.forEach(function (m) {
      if (filter!=="all"&&!onTrack.has(m.id)) return;
      const matches=m.lessons.filter(l=>{
        if (filter==="read"&&state.done[l.id] || filter==="check"&&state.lq[l.id]>=2 || filter==="task"&&taskDone(l,berths)) return false;
        return !query || [m.t,l.t,lessonNo({m,l}),l.body.join(" "),l.drill].join(" ").replace(/<[^>]+>/g,"").toLowerCase().includes(query);
      });
      if(!matches.length)return;
      count+=matches.length;
      var d = m.lessons.filter(function (l) { return state.done[l.id]; }).length, sc = state.quiz[m.id];
      var open = filtered || selected===m.id;
      out+='<details class="mod courseModule" data-mod="'+m.id+'"'+(open?" open":"")+'><summary>'+
        window.learnArt(m.id)+'<div class="moduleInfo"><h2><span class="moduleNo">Module '+m.n+(onTrack.has(m.id)?"":" · Optional")+' </span>'+esc(m.t)+'</h2>'+
        '<span class="sub">'+esc(m.sub)+'</span><div class="moduleStats"><span class="segments" aria-hidden="true">'+m.lessons.map(l=>'<i class="'+(state.done[l.id]?"done":"")+'"></i>').join("")+'</span>'+
        '<span>'+d+'/'+m.lessons.length+' reviewed</span>'+(sc!=null?'<span>Check '+esc(sc)+'/'+m.quiz.length+(quizPassed(m)?" · Passed":"")+'</span>':"")+'</div></div><span class="fold" aria-hidden="true"></span></summary><div class="in"><ul class="les">';
      matches.forEach(l=>{
        const score=state.lq[l.id], read=state.done[l.id];
        out+='<li><button data-act="openLesson" data-id="'+l.id+'">'+window.learnArt(l.id)+'<span class="t"><small>'+lessonNo({m,l})+(next?.l===l?' · Up next':read?' · Reviewed':' · To review')+'</small>'+esc(l.t)+
          '<span class="outcomes">'+(score==null?'No check yet':(score>=2?'Passed ':'Retry ')+score+'/3')+' · '+(taskDone(l,berths)?'Task done':'Task pending')+'</span></span><span class="m num">'+l.mins+' min</span></button></li>';
      });
      out+='</ul>';
      if(filtered) {
        out+='</div></details>';
        return;
      }
      out+=moduleFilms(m).map(videoSchool.button).join("")+'<p class="note">Each lesson includes a practice task, a scenario and three questions. Score 80% to pass the module check.</p>';
      out += '<div class="row"><button class="btn sm' + (d === m.lessons.length && !quizPassed(m) ? " go" : "") + '" data-act="startQuiz" data-id="' + m.id + '">' + (sc == null ? "Take the check" : "Retake the check") + "</button>" + (sc != null ? '<span class="note num">Best score ' + esc(sc) + "/" + m.quiz.length + (quizPassed(m) ? ", passed" : ", not yet a pass") + "</span>" : "") + "</div></div></details>";
    });
    $("#moduleList").innerHTML=out;
    const empty = query ? "No matching lessons" : ({read:"All track lessons reviewed", check:"All lesson checks passed", task:"All practice tasks done"})[filter];
    $("#matchCount").textContent=count ? count+(count===1?" lesson":" lessons")+(filter==="all"?" across all tracks":" on your track") : empty;
    $('[data-act="resetLessons"]').hidden=!query&&!filter;
  }

  function renderQuiz(v) {
    var q = ui.quiz, m = q.m;
    if (q.i >= q.order.length) {
      var pass = q.score / q.order.length >= 0.8;
      v.innerHTML = '<div class="stack"><span class="lab">Module ' + m.n + " check</span><h1>" + q.score + " out of " + q.order.length + "</h1><p class=\"lede\">" + (pass ? "That is a pass. The knowledge is there; the drills on the water make it stick." : "Not a pass yet. Reread the lessons you hesitated on and try again. The questions are reshuffled each time.") + '</p><div class="row"><button class="btn go" data-act="closeQuiz">Back to modules</button><button class="btn" data-act="startQuiz" data-id="' + m.id + '">Try again</button></div></div>';
      const next=trackLessons().find(f=>f.m.n>m.n&&!state.done[f.l.id])||nextLesson();
      if(pass&&next)$(".row",v).insertAdjacentHTML("afterbegin",'<button class="btn go" data-act="openLesson" data-id="'+next.l.id+'">Continue to '+lessonNo(next)+' · '+esc(next.l.t)+'</button>');
      if(q.missed?.size){
        v.insertAdjacentHTML("beforeend",'<section class="card"><h2>Topics to revisit</h2><p class="note">These lessons cover the questions you missed.</p>'+[...q.missed].map(findLesson).filter(Boolean).map(lessonHit).join("")+reviewLab.button()+'</section>');
      }
      return;
    }
    var item = m.quiz[q.order[q.i]];
    var h = '<div class="stack"><button class="link" data-act="closeQuiz">← Leave the check</button><span class="lab">Module ' + m.n + " check · question " + (q.i + 1) + " of " + q.order.length + '</span><h2>' + esc(item.q) + '</h2></div><div class="opts">';
    q.opts[q.order[q.i]].forEach(function (i) {
      var a = item.a[i], cls = "opt"; if (q.picked != null) { if (i === item.c) cls += " right"; else if (i === q.picked) cls += " wrong"; }
      h += '<button class="' + cls + '" data-act="pick" data-id="' + i + '"' + (q.picked != null ? " disabled" : "") + ">" + esc(a) + "</button>";
    });
    h += "</div>";
    if (q.picked != null) h += '<div class="fb" tabindex="-1"><b class="' + (q.picked === item.c ? "r" : "x") + '">' + (q.picked === item.c ? "Correct." : "Not quite.") + "</b> " + esc(item.why) + '</div><div class="row"><button class="btn go" data-act="quizNext">' + (q.i + 1 < q.order.length ? "Next question" : "See the result") + "</button></div>";
    const priority={"m1:2":2,"m2:1":1,"m3:1":2,"m3:3":1,"m4:4":1,"m5:2":1,"m6:3":1,"m7:1":1,"m9:0":1,"m10:4":2};
    const index=q.order[q.i];
    v.innerHTML = '<div class="card checkDeck moduleCheck">'+checkRoute("Module "+m.n+" check",q.i+Number(q.picked!=null),q.order.length,m.n===10)+h+(q.picked!=null?answerArt(moduleReview[m.id]?.[index],priority[m.id+":"+index]):"")+'</div>';
  }

  /* ---------- glossary ---------- */
  var GL = window.GLOSSARY || [], GL_RE = null, GL_MAP = {};
  (function () {
    var forms = [];
    GL.forEach(function (g, i) { [g.t].concat(g.m || []).forEach(function (f) { GL_MAP[f.toLowerCase()] = i; forms.push(f); }); });
    forms.sort(function (a, b) { return b.length - a.length; });
    if (forms.length) GL_RE = new RegExp("\\b(" + forms.map(function (f) { return f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")\\b", "gi");
  })();
  function glossify(root) {
    if (!GL_RE || !root) return;
    var used = {}, nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var p = node.parentNode, inB = false, skip = false;
      for (var q = p; q && q !== root; q = q.parentNode) {
        var nn = q.nodeName.toUpperCase();
        if (nn === "B" || nn === "STRONG" || nn === "H1") inB = true;
        if (/^(BUTTON|A|SVG|TEXT|TEXTAREA|INPUT|SELECT|OPTION|FIGCAPTION|H2|H3)$/.test(nn) || (q.classList && (q.classList.contains("gl") || q.classList.contains("lab")))) skip = true;
      }
      var txt = node.nodeValue; GL_RE.lastIndex = 0;
      if (skip) return;
      var m, last = 0, frag = null;
      while ((m = GL_RE.exec(txt))) {
        var i = GL_MAP[m[0].toLowerCase()]; if (i == null || used[i]) continue;
        used[i] = 1; if (inB) continue;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var sp = document.createElement("span"); sp.className = "gl"; sp.setAttribute("role", "button"); sp.tabIndex = 0; sp.dataset.act = "gloss"; sp.dataset.id = i; sp.textContent = m[0];
        frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); p.replaceChild(frag, node); }
    });
  }
  var glossaryOpener;
  function showGloss(i, opener) {
    var g = GL[i]; if (!g) return;
    $("#glT").textContent = g.t; $("#glD").textContent = g.d;
    $("#glL").textContent = /^\d/.test(g.l) ? "Taught in lesson " + g.l : "Explained on the Plan page";
    glossaryOpener = opener;
    $("#gl").showModal();
    $("#gl button").focus();
  }
  function renderWords(v) {
    var list = GL.slice().sort(function (a, b) { return a.t.localeCompare(b.t); });
    var h = '<div class="stack"><button class="link" data-act="closeWords">← Back to modules</button><span class="lab">Words A–Z</span><h1>Every term, in plain words</h1><div class="field"><label class="lab" for="glQ">Search</label><input id="glQ" type="search" placeholder="Type a word, such as reef" autocomplete="off"></div></div><dl class="words" id="wordList">';
    list.forEach(function (g) { h += '<div class="word" data-k="' + esc((g.t + " " + (g.m || []).join(" ")).toLowerCase()) + '"><dt>' + esc(g.t) + "</dt><dd>" + esc(g.d) + (/^\d/.test(g.l) ? ' <span class="note">Lesson ' + esc(g.l) + "</span>" : "") + "</dd></div>"; });
    v.innerHTML = h + "</dl>";
  }

  /* ---------- practice view ---------- */
  var TOOLS = [["engines", "Twin engines"], ["sail", "Points of sail"], ["giveway", "Who gives way"], ["lights", "Lights at night"], ["knots", "Knots"], ["fuel", "Fuel planner"], ["mayday", "Mayday"]];
  function renderPractice() {
    clearInterval(ui.sweep);
    stopSim();
    const art={engines:"m3l3",sail:"m2l2",giveway:"m4l2",lights:"m4l5",knots:"rope",fuel:"m10l2",mayday:"m7l3"};
    var h = '<div class="stack practiceTop"><h1>'+esc(TOOLS.find(t=>t[0]===ui.tool)[1])+'</h1></div><div class="practiceRail" aria-label="Practice tools" role="group">';
    TOOLS.forEach(([id,name])=>{h+='<button aria-pressed="'+(ui.tool===id)+'" data-act="tool" data-id="'+id+'">'+window.learnArt(art[id])+'<span>'+name+'</span></button>';});
    h += '</div><div id="tool"></div>';
    $("#view-practice").innerHTML = h;
    if(ui.tool==="engines"){
      $("#view-practice h1").textContent="Berthing simulator";
    }
    {
      const picker=document.createElement("select");
      picker.className="toolPicker";picker.setAttribute("aria-label","Practice tool");
      TOOLS.forEach(([id,name])=>picker.add(new Option(name,id)));
      picker.value=ui.tool;
      picker.onchange=()=>actions.tool(null,picker.value);
      $("#view-practice .stack").append(picker);
      const rail=$(".practiceRail"),active=$('[aria-pressed="true"]',rail);
      const index=TOOLS.findIndex(t=>t[0]===ui.tool);
      rail.scrollLeft=Math.max(0,index-1)*(rail.children[1].offsetLeft-rail.children[0].offsetLeft);
    }
    if(ui.fromLesson){
      const f=findLesson(ui.fromLesson);
      $(".practiceTop").insertAdjacentHTML("beforeend",'<button class="link" data-act="resume" data-id="'+f.l.id+'">Return to lesson '+lessonNo(f)+'</button>');
    }
    var box = $("#tool");
    if (ui.tool === "engines") toolEngines(box);
    else if (ui.tool === "sail") toolSail(box);
    else if (ui.tool === "giveway" || ui.tool === "lights") toolDrill(box);
    else if (ui.tool === "knots") toolKnots(box);
    else if (ui.tool === "fuel") toolFuel(box);
    else toolMayday(box);
    box.dataset.practice=ui.tool;
  }

  /* twin-engine berthing simulator */
  var sim = null;
  let waterPhoto,boatPhoto;
  var BERTH = { x: 170, quay: 40, L: 76, B: 42, others: [46, 108, 232, 294] };
  function toolEngines(box) {
    var best = cleanBerths();
    box.innerHTML = '<div class="card simwrap"><h2>Back her in, stern to the quay</h2><canvas id="sim" width="680" height="640" aria-label="Top-down berthing simulator"></canvas><div class="simmsg" id="simmsg" aria-live="polite"></div><div class="eng"><div class="col p"><span>PORT ENGINE</span><div><button data-eng="p" data-v="-1">Astern</button><button data-eng="p" data-v="0" class="on">Neutral</button><button data-eng="p" data-v="1">Ahead</button></div></div><div class="col s"><span>STARBOARD ENGINE</span><div><button data-eng="s" data-v="-1">Astern</button><button data-eng="s" data-v="0" class="on">Neutral</button><button data-eng="s" data-v="1">Ahead</button></div></div></div><div class="field" style="max-width:400px;width:100%;align-self:center"><label class="lab" for="wind">Crosswind from the left: <span id="windv">0</span> knots</label><input type="range" id="wind" min="0" max="20" step="1" value="0"></div><div class="row" style="justify-content:center"><button class="btn sm" data-act="simReset">Start again</button><span class="note num" id="berths">Clean berths: ' + best + '</span></div><p class="note"></p></div>';
    const wrap=$(".simwrap");
    if(!waterPhoto){
      waterPhoto=new Image();waterPhoto.src="basin.webp";
      boatPhoto=new Image();boatPhoto.src="catamaran.webp";
    }
    $("h2",wrap).insertAdjacentHTML("afterend",'<label class="lab">Scenario<select id="scenario"><option value="0">Calm marina</option><option value="1">Aligned approach</option><option value="2">Crosswind · 8 kn</option><option value="3">Night arrival</option><option value="4">Opposite approach</option></select></label>');
    $("#simmsg").insertAdjacentHTML("beforebegin",'<div class="instruments" id="inst"></div>');
    $(".eng",wrap).insertAdjacentHTML("afterend",'<div class="row"><button class="btn sm" data-act="pause" id="pauseSim">Pause</button><button class="btn sm" data-act="replay" id="reviewRun">Replay</button><button class="btn sm" data-act="full" id="focusSim">Full screen</button></div>');
    $(".row:has(#berths)",wrap).insertAdjacentHTML("afterend",'<details class="runRecord"><summary>Review this run</summary><p id="runStats"></p><p class="note">Training model only. Heading is relative to screen up. Replays show the last two minutes.</p></details>');
    $("#scenario").addEventListener("change",()=>actions.simReset(null,"scenario"));
    $(".eng",wrap).insertAdjacentHTML("afterend",'<details class="lever"><summary>Twin throttle levers</summary>'+["p","s"].map((side,i)=>'<label class="helm">'+(i?"Starboard":"Port")+' <input type="range" min="-1" value="0" max="1" step="1" id="lever'+side+'" aria-valuetext="Neutral"></label>').join("")+'<small>Left: astern · Centre: neutral · Right: ahead</small></details>');
    ["p","s"].forEach(side=>$("#lever"+side).oninput=e=>setEngine(side,+e.target.value));
    $("#inst").innerHTML=["Heading","Speed","Wind","Elapsed"].map((name,i)=>'<div><small>'+name+'</small><b id="readout'+i+'">...</b></div>').join("");
    const guide=document.createElement("details");
    guide.className="guide";
    guide.innerHTML="<summary>How to practice</summary>";
    const notes=$(".simwrap > p.note");
    notes.textContent="Back into the dashed box with the stern (back) towards the dock. Set both engines to Neutral and settle almost still without touching the dock or other boats. Gears stay selected until you change them. Pause to set both engines before resuming. Port means left when facing the bow (front); Starboard means right. Port Ahead turns the bow to starboard. Keyboard: Q / A / Z for port and E / D / C for starboard, in order Ahead / Neutral / Astern.";
    notes.textContent+=" Speed includes sideways drift. In this model the wind setting applies to open water. The marked berth gradually shelters the boat as it backs in.";
    guide.append(notes);wrap.append(guide);
    const controls=document.createElement("div");controls.className="simControls";
    const bar=$(".simwrap .row:has(#focusSim)");
    const goal=$(".simwrap h2");goal.textContent="Back into the marked berth";
    const footer=$(".simwrap .row:has(#berths)");
    const camera=document.createElement("div");camera.className="camera";
    camera.append($("#sim"),bar);
    controls.append(goal,$(".simwrap>.lab"),$("#inst"),$("#simmsg"),$(".simwrap>.eng"),$(".simwrap>.lever"),$(".simwrap>.field"),footer,$(".simwrap>.runRecord"),guide);
    wrap.append(camera,controls);
    startSim($("#sim"));
  }
  function simFresh(wind) { return { history:[], elapsed:0, changes:0, mode:0, x: 110, y: 250, th: Math.PI / 2, u: 0, v: 0, r: 0, p: 0, s: 0, wind: wind || 0, bumps: 0, done: false, msg: "", last: 0 }; }
  function corners(s) {
    var c = Math.cos(s.th), n = Math.sin(s.th), hl = BERTH.L / 2, hb = BERTH.B / 2, out = [];
    [[-hb, -hl], [hb, -hl], [hb, hl], [-hb, hl], [0, hl], [0, -hl], [-hb, 0], [hb, 0]].forEach(function (p) { out.push([s.x + p[0] * c - p[1] * n, s.y + p[0] * n + p[1] * c]); });
    return out;
  }
  function hits(s) {
    var cs = corners(s), hb = BERTH.B / 2;
    for (var i = 0; i < cs.length; i++) {
      var x = cs[i][0], y = cs[i][1];
      if (y < BERTH.quay + 2 || y > 316 || x < 4 || x > 336) return true;
      if (y < BERTH.quay + BERTH.L + 2) for (var j = 0; j < BERTH.others.length; j++) if (Math.abs(x - BERTH.others[j]) < hb) return true;
    }
    return false;
  }
  function setEngine(side, v) {
    if (!sim || sim.done || sim.replaying) return; if(sim[side]!==v)sim.changes++; sim[side] = v;
    $$('.eng [data-eng="' + side + '"]').forEach(function (b) { b.classList.toggle("on", +b.dataset.v === v); });
  }
  function simStep(dt) {
    var s = sim, eff = function (e) { return e > 0 ? 1 : e < 0 ? -0.7 : 0; }, fp = eff(s.p), fs = eff(s.s);
    var bx = Math.sin(s.th), by = -Math.cos(s.th), sx = Math.cos(s.th), sy = Math.sin(s.th);
    // Fade wind load between the moored boats. A constant beam wind would
    // otherwise make the neutral drift limit unattainable even at 8 knots.
    const exposure = Math.abs(s.x-BERTH.x) <= 24
      ? Math.min(1,Math.max(0,(s.y-BERTH.quay-BERTH.L/2-12)/(BERTH.L/2))) : 1;
    var aw = s.wind * exposure * 0.9, wSurge = aw * bx * 0.3, wSway = aw * sx;
    var px = s.x, py = s.y, pth = s.th;
    s.u += (20 * (fp + fs) + wSurge - 0.9 * s.u) * dt;
    s.v += (wSway - 1.5 * s.v) * dt;
    s.r += (0.41 * (fp - fs) + 0.012 * wSway - 1.6 * s.r) * dt;
    s.th += s.r * dt;
    s.x += (s.u * bx + s.v * sx) * dt; s.y += (s.u * by + s.v * sy) * dt;
    if (hits(s)) {
      var hard = Math.abs(s.u) + Math.abs(s.v) > 9;
      s.x = px; s.y = py; s.th = pth; s.u = 0; s.v = 0; s.r = 0;
      if (!s.inContact) {
        s.bumps++;
        s.msg = hard ? "Hard contact. Reduce speed before reaching the quay." : "Contact. Leave clearance from the quay and other boats.";
      }
      s.inContact = true;
      s.clearTime = 0;
    } else if (s.inContact) {
      // Tiny free steps between collision responses are still one impact.
      s.clearTime += dt;
      if (s.clearTime >= 0.2) { s.inContact = false; s.msg = ""; }
    }
    var dth = Math.abs(((s.th - Math.PI) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    var clearance = Math.min.apply(null, corners(s).map(function (p) { return p[1]; })) - BERTH.quay;
    if (!s.done && Math.abs(s.x - BERTH.x) < 13 && clearance >= 2 && clearance < 12 && dth < 0.17 && Math.abs(s.u) < 3 && Math.abs(s.v) < 2 && Math.abs(s.r) < 0.05 && !s.p && !s.s) {
      s.done = true; s.p = 0; s.s = 0; s.u = 0; s.v = 0; s.r = 0;
      if (s.bumps === 0) { state.berthIds["b" + uniqueId()] = 1; touch(false); var b = $("#berths"); if (b) b.textContent = "Clean berths: " + cleanBerths(); s.msg = "Berthed without contact."; }
      else s.msg = "Made fast, with " + s.bumps + (s.bumps === 1 ? " bump" : " bumps") + ". Try for a clean one.";
      $$(".eng button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "0"); });
    }
  }
  let palette={};
  function cssVar(n) { return palette[n] || (palette[n]=getComputedStyle(document.documentElement).getPropertyValue(n).trim()); }
  function marina(ctx,s){
    const night=s.mode===3;
    const water=ctx.createLinearGradient(0,38,115,320);
    water.addColorStop(0,night?cssVar("--navy"):cssVar("--sea"));
    water.addColorStop(1,night?cssVar("--glass"):cssVar("--lagoon"));
    ctx.fillStyle=water;ctx.fillRect(0,0,340,320);
    if(waterPhoto.naturalWidth){
      ctx.globalAlpha=night?.27:.94;
      ctx.drawImage(waterPhoto,0,0,340,320);
      ctx.globalAlpha=1;
    }
    ctx.save();ctx.fillStyle=cssVar("--white");
    for(let j=0;j<250;j++){
      ctx.globalAlpha=.03+.07*(j%5)/5;
      ctx.fillRect((j*127.57+Math.sin(s.elapsed+j)*2)%340,42+(j*47.52)%280,2+j%8,.85);
    }
    ctx.restore();
    ctx.fillStyle=night?cssVar("--glass"):cssVar("--wood");ctx.fillRect(0,0,340,40);
    ctx.save();ctx.globalAlpha=.21;ctx.fillStyle=cssVar("--navy");
    for(let i=0;i<340;i+=9) ctx.fillRect(i,0,1,40);
    ctx.fillRect(0,39,340,4);ctx.restore();
    ctx.fillStyle=night?cssVar("--safe"):cssVar("--navy");ctx.font="bold 9px sans-serif";ctx.fillText("QUAY",10,21);
    for(let i=15;i<340;i+=31){ctx.fillRect(i,34,6,4);ctx.fillRect(i-1,33,8,2);}
    ctx.fillStyle=cssVar("--navy");ctx.fillRect(144,8,52,21);
    ctx.fillStyle=cssVar("--safe");ctx.fillText("BERTH 03",148,22);
    ctx.save();ctx.translate(312,289);ctx.fillStyle=cssVar("--navy");ctx.globalAlpha=.75;
    ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle=cssVar("--white");ctx.font="bold 8px sans-serif";ctx.fillText("N",-3,-8);
    ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(-6,11);ctx.lineTo(0,7);ctx.lineTo(6,11);ctx.fill();ctx.restore();
  }
  function drawCat(ctx, col, portCol, stbdCol, deck) {
    var hl = BERTH.L / 2;
    ctx.save();
    const white=cssVar("--white"),glass=cssVar("--glass"),trim=portCol?cssVar("--safe"):cssVar("--wash");
    ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;ctx.shadowBlur=5;ctx.shadowColor=cssVar("--navy");
    if(boatPhoto.naturalWidth){
      ctx.drawImage(boatPhoto,-21,-hl,42,hl*2);ctx.restore();
      if(portCol){
        ctx.fillStyle=cssVar("--safe");ctx.fillRect(-10,-6,20,11);
        ctx.fillStyle=glass;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(6,3);ctx.lineTo(0,1);ctx.lineTo(-6,3);ctx.fill();
        ctx.fillStyle=portCol;ctx.fillRect(-19,hl-9,7,5);
        ctx.fillStyle=stbdCol;ctx.fillRect(12,hl-9,7,5);
      }
      return;
    }
    col=portCol?white:cssVar("--wash");deck=col;
    ctx.fillStyle = deck; ctx.fillRect(-13, -12, 26, 40);
    ctx.fillStyle = col;
    [-16, 16].forEach(function (hx) { ctx.beginPath(); ctx.moveTo(hx, -hl); ctx.quadraticCurveTo(hx + 6, -hl + 16, hx + 5, hl); ctx.lineTo(hx - 5, hl); ctx.quadraticCurveTo(hx - 6, -hl + 16, hx, -hl); ctx.fill(); });
    ctx.restore();
    ctx.fillStyle=glass;ctx.fillRect(-14,-12,28,24);
    ctx.fillRect(-15,-21,30,1.5);
    ctx.fillStyle=trim;ctx.fillRect(-11,-7,22,20);
    ctx.fillStyle=glass;ctx.fillRect(-10,17,20,9);
    ctx.fillStyle=col;ctx.fillRect(-8,19,16,4);ctx.fillRect(-1,-25,2,34);
    ctx.fillStyle=glass;ctx.fillRect(-6,-4,4,4);ctx.fillRect(3,-4,4,4);
    for(const side of [-16,16]){for(let i=-17;i<=16;i+=12)ctx.fillRect(side-2,i,4,5);}
    if (portCol) { ctx.fillStyle = portCol; ctx.fillRect(-21, hl - 8, 10, 6); ctx.fillStyle = stbdCol; ctx.fillRect(11, hl - 8, 10, 6); }
  }
  function simDraw(ctx, col) {
    var s = sim.replaying ? sim.history[sim.playIndex] : sim; ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 340, 320);
    marina(ctx,s);
    col.magenta=cssVar("--safe");col.ink2=cssVar("--white");col.card=col.ink2;
    BERTH.others.forEach(function (ox) { ctx.save(); ctx.translate(ox, BERTH.quay + 4 + BERTH.L / 2); ctx.rotate(Math.PI); drawCat(ctx, col.ink2, null, null, col.line); ctx.restore(); });
    ctx.save();
    ctx.fillStyle=cssVar("--safe");ctx.globalAlpha=.14;ctx.fillRect(BERTH.x-24,44,48,78);ctx.globalAlpha=1;
    ctx.strokeStyle=cssVar("--wash");ctx.lineWidth=.65;
    for(const x of BERTH.others){for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(x+side*14,49);ctx.lineTo(x+side*24,36);ctx.stroke();}}
    if(s.mode===3){
      ctx.fillStyle=cssVar("--safe");ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;
      for(let x=18;x<340;x+=31){ctx.beginPath();ctx.arc(x,35,1.6,0,Math.PI*2);ctx.fill();}
    }
    ctx.restore();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = col.magenta; ctx.lineWidth = 1.5; ctx.strokeRect(BERTH.x - 24, BERTH.quay + 4, 48, BERTH.L + 2); ctx.setLineDash([]);
    if(sim.replaying){
      ctx.strokeStyle=col.magenta;ctx.beginPath();sim.history.slice(0,sim.playIndex+1).forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();
    }
    if (s.wind > 0) { ctx.strokeStyle = col.ink2; ctx.fillStyle = col.ink2; ctx.lineWidth = 1.5; for (var wy = 150; wy <= 290; wy += 70) { var len = 10 + s.wind * 1.4; ctx.beginPath(); ctx.moveTo(8, wy); ctx.lineTo(8 + len, wy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(8 + len + 6, wy); ctx.lineTo(8 + len, wy - 4); ctx.lineTo(8 + len, wy + 4); ctx.fill(); } }
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.th);
    ctx.strokeStyle = col.card; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
    [["p", -16], ["s", 16]].forEach(function (e) { var g = s[e[0]]; if (!g) return; ctx.beginPath(); var y0 = BERTH.L / 2 + (g > 0 ? 2 : -10); for (var k = 0; k < 3; k++) { ctx.moveTo(e[1] - 4 + k * 4, y0); ctx.lineTo(e[1] - 4 + k * 4, y0 + (g > 0 ? 9 : -7)); } ctx.stroke(); });
    ctx.globalAlpha = 1;
    drawCat(ctx, col.ink, col.port, col.stbd, col.card);
    ctx.restore();
  }
  function startSim(canvas) {
    var ctx = canvas.getContext("2d"), col = {}, frame = 0;
    function readCols() { ["shoal", "land", "ink", "ink2", "line", "card", "magenta", "port", "stbd"].forEach(function (k) { col[k] = cssVar("--" + k); }); }
    sim = simFresh(0); readCols();
    var msg = $("#simmsg");
    const guide = window.SimGuide.mount(canvas.closest(".simwrap"), BERTH);
    function loop(ts) {
      if (!sim || sim.raf == null) return;
      if (ui.view !== "practice" || ui.tool !== "engines" || !document.body.contains(canvas)) { sim = null; return; }
      var dt = sim.last ? Math.min(0.05, (ts - sim.last) / 1000) : 0; sim.last = ts;
      if(sim.replaying){
        sim.timer+=dt*2;
        const time=sim.history[0].elapsed+sim.timer;
        while(sim.history[sim.playIndex+1]?.elapsed<=time)sim.playIndex++;
        if(time>sim.history[sim.history.length-1].elapsed+.1){sim.replaying=false;$("#reviewRun").textContent="Replay";}
      }else if(!sim.paused&&!sim.done&&dt){
        sim.elapsed+=dt;simStep(dt/2);if(!sim.done)simStep(dt/2);
        if(!sim.history.length||sim.elapsed-sim.history[sim.history.length-1].elapsed>=.1||sim.done){
          const {x,y,th,p,s,wind,mode,elapsed,u,v,bumps,changes,done}=sim;
          sim.history.push({x,y,th,p,s,wind,mode,elapsed,u,v,bumps,changes,done});
          while(elapsed-sim.history[0].elapsed>120)sim.history.shift();
        }
      }
      if (frame++ % 90 === 0) {palette={};readCols();}
      guide.update(sim);
      simDraw(ctx, col);
      const sample=sim.replaying?sim.history[sim.playIndex]:sim;
      if(frame%6===0){
        ["p","s"].forEach(side=>{
          const lever=$("#lever"+side);
          lever.disabled=!!(sim.done||sim.replaying);
          lever.value=sample[side];lever.setAttribute("aria-valuetext",["Astern","Neutral","Ahead"][sample[side]+1]);
          $$(".eng [data-eng="+side+"]").forEach(b=>{
            const selected=+b.dataset.v===sample[side];b.classList.toggle("on",selected);b.setAttribute("aria-pressed",selected);b.disabled=lever.disabled;
          });
        });
        $("#pauseSim").disabled=!!(sim.done||sim.replaying);
        $("#reviewRun").disabled=!sim.history.length;
        $("#wind").disabled=!!sim.replaying;
        const head=(Math.round(sample.th*180/Math.PI)%360+360)%360;
        const sec=Math.floor(sample.elapsed);
        [String(head).padStart(3,"0")+"°",(Math.hypot(sample.u,sample.v)/7).toFixed(1)+" kn",sample.wind+" kn",Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")].forEach((val,i)=>{
          const out=$("#readout"+i);if(out.textContent!==val)out.textContent=val;
        });
        $("#runStats").textContent=sample.bumps+" contacts · "+sample.changes+" engine changes · "+(sample.done?"Berthed":"In progress");
      }
      var kn=Math.hypot(sample.u,sample.v)/7;
      const message=sim.replaying?"Replay · 2× speed":sim.paused?"Paused":sim.msg || (kn>2.5 && sample.y<BERTH.quay+2*BERTH.L?"Too fast near the quay":sim.p||sim.s?"Engines engaged":"Both engines neutral");
      if(msg.textContent!==message)msg.textContent=message;
      sim.raf = requestAnimationFrame(loop);
    }
    sim.raf = requestAnimationFrame(loop);
  }
  function stopSim() { if (sim && sim.raf) cancelAnimationFrame(sim.raf); sim = null; }

  /* points of sail */
  function sailInfo(a) {
    if (a < 50) return ["No-go zone", "The sails flap and the boat stops. Turn away from the wind until they fill. A cruising cat needs about 50 degrees."];
    if (a < 62) return ["Close hauled", "As near the wind as she will go. Sheets in tight, traveller near the centre. Don't steer too close to the wind: a cat needs speed more than angle."];
    if (a < 80) return ["Close reach", "Ease the sheets a little. The boat speeds up noticeably."];
    if (a < 105) return ["Beam reach", "Wind from the side, sails about halfway out. The fastest, easiest point of sail on a cat."];
    if (a < 155) return ["Broad reach", "Sails well out, traveller down to leeward. The wind feels lighter than it is, so check the true wind before deciding you do not need a reef."];
    return ["Run", "Wind dead astern. Slow and unstable on a cat: the mainsail blankets the jib and an accidental gybe is close. Steer a broad reach instead and gybe downwind in zigzags."];
  }
  function toolSail(box) {
    box.innerHTML = '<div class="card dial"><div class="stack"><h2>Points of sail</h2><p class="note">The wind blows down the screen. Turn the boat and watch where the sails go.</p></div><svg viewBox="0 0 320 290" id="dial" role="img" aria-label="Boat and wind diagram"></svg><div class="field"><label class="lab" for="ang">Angle off the wind: <span id="angv">90</span>°</label><input type="range" id="ang" min="0" max="180" value="90"></div><div class="stack"><h2 id="posn"></h2><p id="post"></p></div></div>';
    drawDial(90);
    $("#dial").insertAdjacentHTML("afterend",'<div class="tools"><button class="btn sm" data-act="sweep">Animate wind angles</button><button class="btn sm" data-act="stopSweep">Pause</button></div>');
  }
  function drawDial(a) {
    var svg = $("#dial"); if (!svg) return;
    var cx = 160, cy = 160, R = 118, rad = function (d) { return d * Math.PI / 180; };
    var p = function (deg, r) { return (cx + r * Math.sin(rad(deg))).toFixed(1) + "," + (cy - r * Math.cos(rad(deg))).toFixed(1); };
    var boom = Math.max(6, Math.min(75, (a - 30) * 0.55));
    var s = '<path d="M' + cx + "," + cy + " L" + p(-50, R) + " A" + R + "," + R + " 0 0 1 " + p(50, R) + ' Z" fill="var(--magenta)" opacity=".16"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="var(--line)"/>';
    [[50, "CLOSE HAULED"], [90, "BEAM REACH"], [135, "BROAD REACH"], [180, "RUN"]].forEach(function (m) { var q = p(m[0], R + 2).split(","), i = p(m[0], R - 8).split(","); s += '<line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + i[0] + '" y2="' + i[1] + '" stroke="var(--ink2)"/>'; });
    s += '<text x="160" y="16" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" font-size="11" letter-spacing="1.5" fill="var(--ink2)">WIND</text><path d="M160 20v20m-5-6l5 7 5-7" fill="none" stroke="var(--ink2)" stroke-width="1.5"/>';
    s += '<text x="160" y="72" text-anchor="middle" font-family="Newsreader, serif" font-style="italic" font-size="12" fill="var(--magenta)">no-go zone</text>';
    s += '<g transform="translate(' + cx + " " + cy + ") rotate(" + a + ')"><image href="catamaran.webp" x="-21" y="-42" width="42" height="78"/>';
    s += '<g transform="translate(0 -14) rotate(' + (-boom) + ')"><line x1="0" y1="0" x2="0" y2="52" stroke="var(--magenta)" stroke-width="3" stroke-linecap="round"/></g>';
    s += '<g transform="translate(0 -44) rotate(' + (-boom * 0.85) + ')"><line x1="0" y1="0" x2="0" y2="30" stroke="var(--magenta)" stroke-width="2" stroke-linecap="round" opacity=".7"/></g><circle cx="0" cy="-14" r="2.5" fill="var(--ink)"/></g>';
    svg.innerHTML = s;
    var info = sailInfo(a); $("#angv").textContent = a; $("#posn").textContent = info[0]; $("#post").textContent = info[1];
  }

  /* give-way and lights drills */
  function boatGlyph(o, label) {
    var k = o.k, g = '<g transform="translate(' + o.x + " " + o.y + ") rotate(" + o.h + ')">';
    if (k === "ship") g += '<path d="M0 -34l9 10v44h-18v-44z" fill="var(--ink)"/><rect x="-6" y="4" width="12" height="12" fill="var(--card)"/><path d="M-6 -22H6V-12H-6ZM-6 -10H6V0H-6Z" fill="var(--wood)"/>';
    else if(k==="power"||k==="sail"||k==="motorsail")g+='<image href="'+(k==="power"?"powercat":"catamaran")+'.webp" x="-10" y="-18" width="20" height="35"/>';
    else g += '<path d="M0 -18c7 9 7 24 5 34h-10c-2-10-2-25 5-34z" fill="var(--ink)"/>';
    if (k === "sail" || k === "motorsail") { var boomX = (o.h % 360) < 180 ? 11 : -11; g += '<line x1="0" y1="-8" x2="' + boomX + '" y2="16" stroke="var(--magenta)" stroke-width="2.5" stroke-linecap="round"/>'; }
    if (k === "power" || k === "motorsail" || k === "ship" || k === "fish") g += '<path d="M-4 ' + (k === "ship" ? 24 : 19) + "v7M0 " + (k === "ship" ? 24 : 19) + "v9M4 " + (k === "ship" ? 24 : 19) + 'v7" stroke="var(--ink2)" stroke-width="1.2" fill="none"/>';
    if (k === "fish") g += '<path d="M0 28v26" stroke="var(--ink2)" stroke-dasharray="3 3" fill="none"/><path d="M-7 54h14" stroke="var(--ink2)"/>';
    g += "</g>";
    g += '<text x="' + o.x + '" y="' + (o.y + (o.y > 130 ? 46 : -30)) + '" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" font-size="12" letter-spacing="1.2" fill="' + (label === "YOU" ? "var(--magenta)" : "var(--ink)") + '">' + label + "</text>";
    return g;
  }
  function situationSvg(sc) {
    return '<svg viewBox="0 0 320 240" role="img" aria-label="Diagram of two vessels"><text x="160" y="16" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="600" font-size="11" letter-spacing="1.5" fill="var(--ink2)">WIND</text><path d="M160 20v18m-5-6l5 7 5-7" fill="none" stroke="var(--ink2)" stroke-width="1.5"/>' + boatGlyph(sc.b, "B") + boatGlyph(sc.you, "YOU") + "</svg>";
  }
  function describeLights(lights) {
    var colors = { r: "red", g: "green", w: "white" };
    var levels = Array.from(new Set(lights.map(function (l) { return l[2]; }))).sort(function (a,b) { return a-b; });
    if (lights.length === 1) return "One " + colors[lights[0][0]] + " light.";
    return "From top to bottom: " + levels.map(function (y) {
      var row = lights.filter(function (l) { return l[2] === y; }).sort(function (a,b) { return a[1]-b[1]; });
      if (row.length === 1) return colors[row[0][0]];
      return row.map(function (l) { return colors[l[0]]; }).join(" then ") + " from left to right";
    }).join("; ") + ".";
  }
  function lightsSvg(sc) {
    var colr = { r: "#ff4a3d", g: "#35d07f", w: "#fff3cf" }, s = '<svg viewBox="0 0 320 160" role="img" aria-label="' + esc(describeLights(sc.l)) + '"><rect width="320" height="160" fill="#04080c"/><line x1="0" y1="128" x2="320" y2="128" stroke="#12202c"/>';
    sc.l.forEach(function (l) { s += '<circle cx="' + l[1] + '" cy="' + l[2] + '" r="13" fill="' + colr[l[0]] + '" opacity=".18"/><circle cx="' + l[1] + '" cy="' + l[2] + '" r="5" fill="' + colr[l[0]] + '"/>'; });
    return s + "</svg>";
  }
  function toolDrill(box) {
    var kind = ui.tool, set = C[kind];
    if (!ui.drill || ui.drill.kind !== kind) ui.drill = { kind: kind, order: shuffle(set.map(function (_, i) { return i; })), opts: set.map(function (sc) { return shuffle(sc.a.map(function (_, i) { return i; })); }), i: 0, score: 0, picked: null };
    var d = ui.drill, best = state.drills[kind];
    var title = kind === "giveway" ? "Who gives way?" : "What are you looking at?";
    if (d.i >= d.order.length) {
      box.innerHTML = '<div class="card"><span class="lab">' + title + '</span><h2 class="num">' + d.score + " out of " + d.order.length + '</h2><p class="note">' + (d.score === d.order.length ? "Clean sheet. Do it twice running before you call it learned." : "Run it again. The order changes each time.") + '</p><div class="row"><button class="btn go" data-act="drillAgain">Run it again</button></div></div>';
      return;
    }
    var sc = set[d.order[d.i]];
    var h = '<div class="card sit' + (kind === "lights" ? " night" : "") + '"><div class="row" style="justify-content:space-between"><span class="lab">' + title + " · " + (d.i + 1) + " of " + d.order.length + "</span>" + (best != null ? '<span class="note num">Best ' + best + "/" + set.length + "</span>" : "") + "</div>" + (kind === "giveway" ? situationSvg(sc) + "<p>" + esc(sc.note) + "</p>" : lightsSvg(sc) + '<details><summary>Describe the lights</summary><p>' + esc(describeLights(sc.l)) + "</p></details>") + '<div class="opts">';
    d.opts[d.order[d.i]].forEach(function (i) { var a = sc.a[i], cls = "opt"; if (d.picked != null) { if (i === sc.c) cls += " right"; else if (i === d.picked) cls += " wrong"; } h += '<button class="' + cls + '" data-act="drillPick" data-id="' + i + '"' + (d.picked != null ? " disabled" : "") + ">" + esc(a) + "</button>"; });
    h += "</div>";
    if (d.picked != null) h += '<div class="fb" tabindex="-1"><b class="' + (d.picked === sc.c ? "r" : "x") + '">' + (d.picked === sc.c ? "Correct." : "Not quite.") + "</b> " + esc(sc.why) + '</div><div class="row"><button class="btn go" data-act="drillNext">Next</button></div>';
    box.innerHTML = h + "</div>";
    $(".sit",box).classList.add("checkDeck");
  }

  // ViewBox windows on the source plates. A few operations share one drawing.
  const knotViews={
    k1:[[7,6,92,229],[100,45,92,238],[100,45,92,238],[191,6,90,198],[281,72,72,174]],
    k2:[[8,6,344,271],[8,281,344,271],[8,281,344,271],[8,556,344,213],[8,556,344,213]],
    k3:[[8,6,165,261],[175,6,177,254],[175,6,177,254],[54,263,251,251],[54,263,251,251]],
    k4:[[0,0,360,90],[8,112,170,201],[157,252,195,284],[157,252,195,284]],
    k5:[[0,0,360,80],[0,0,360,80],[0,0,360,80],[6,86,348,136]],
    k6:[[6,6,139,263],[196,69,157,241],[138,207,100,234],[138,207,100,234]]
  };
  function knotPlate(k,i,step){
    const fig=window.KNOT_FIGS?.[k.id];
    if(!fig)return "";
    const focus=step!=null, photo=k.id==="k2";
    const svg=fig.svg.replace('href="knots/',photo?'href="knots/':'href="knots/helm-');
    return '<figure class="fig plate knotPlate" data-knot="'+k.id+'"><div class="plateHead"><span>'+(focus?'STEP '+(step+1)+' / '+k.steps.length:'KNOT 0'+(i+1))+'</span>'+
      (focus?'<button data-act="knotFocus" data-id="'+step+'">Full picture</button>':photo?'':'<button data-act="knotOriginal">Original</button>')+
      '<button data-act="zoom">Enlarge ↗</button></div>'+svg+
      (focus?'':'<figcaption>'+esc(fig.cap)+' <a href="'+esc(fig.sourceUrl)+'">'+esc(fig.sourceLabel)+'</a></figcaption>')+'</figure>';
  }
  function knotFrame(svg,bounds){
    const [x,y,w,h]=bounds.split(" ").map(Number);
    svg.setAttribute("viewBox",bounds);
    svg.style.setProperty("--frameWidth",(42*w/h)+"dvh");
    // A viewBox alone still paints adjacent stages into the letterbox margins.
    const crop=$("clipPath path",svg);
    crop.setAttribute("d",x===196&&y===69?"M196 69H353V310H230V180H196Z":
      "M"+x+" "+y+"h"+w+"v"+h+"h-"+w+"Z");
  }
  function prepareKnot(plate,step){
    const svg=$("svg",plate),img=$("image",svg),id=plate.dataset.knot;
    svg.dataset.full=svg.getAttribute("viewBox");
    if(id==="k2")img.insertAdjacentHTML("afterend",'<path class="photoDivider" d="M8 279H352M8 554H352"/>');
    if(step!=null){
      const group=document.createElementNS(svg.namespaceURI,"g");
      group.setAttribute("clip-path","url(#knotStage)");
      group.append(...Array.from(svg.childNodes));
      svg.insertAdjacentHTML("afterbegin",'<defs><clipPath id="knotStage" clipPathUnits="userSpaceOnUse"><path/></clipPath></defs>');
      svg.append(group);
      knotFrame(svg,knotViews[id][step].join(" "));
    }
    img.addEventListener("error",()=>{
      if(img.getAttribute("href").includes("helm-")){
        img.setAttribute("href","knots/"+id+".webp");
        $('[data-act="knotOriginal"]',plate)?.remove();
      }else if(!$(".unavailable",plate))plate.insertAdjacentHTML("beforeend",'<figcaption class="unavailable">Picture unavailable. Reconnect and save for offline use.</figcaption>');
    });
  }
  function toolKnots(box) {
    const n=C.knots.filter(k=>state.knots[k.id]).length;
    box.innerHTML='<div class="knotIntro"><p>Six knots cover almost everything on a cruising boat. Use a metre of real rope, not a shoelace. A knot is learned when you can tie it behind your back.</p>'+
      '<div class="row"><span class="lab num">'+n+' of '+C.knots.length+' learned</span><select aria-label="Jump to knot" id="findKnot"><option value="">Jump to knot</option>'+C.knots.map((k,i)=>'<option value="'+k.id+'">'+(i+1)+'. '+esc(k.t)+'</option>').join("")+'</select></div></div>'+
      C.knots.map((k,i)=>'<article class="card knotCard" tabindex="-1" id="tie-'+k.id+'"><div class="knotInfo"><h2>'+esc(k.t)+'</h2><p>'+esc(k.use)+'</p></div>'+
        knotPlate(k,i)+'<div class="knotInstructions"><button class="btn go" data-act="stepKnot" data-id="'+i+':0">Practice step by step</button>'+
        '<ol>'+k.steps.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol><label><input type="checkbox" data-chg="knot" data-id="'+k.id+'"'+(state.knots[k.id]?' checked':'')+'> I can tie it without looking</label></div></article>').join("");
    $$(".knotPlate",box).forEach(plate=>prepareKnot(plate));
    $("#findKnot").onchange=e=>{
      if(!e.target.value)return;
      const target=$("#tie-"+e.target.value);
      target.focus({preventScroll:true});target.scrollIntoView({block:"start"});
      e.target.value="";
    };
    if(!window.KNOT_FIGS)loadGraphics().then(()=>{
      if(ui.view==="practice"&&ui.tool==="knots"&&box.isConnected&&window.KNOT_FIGS)toolKnots(box);
    });
  }

  /* fuel planner (power cats, or any boat motoring) */
  var ROUTES = [["Split to Vis", 29], ["Lastovo to Vieste", 61], ["Lošinj to Ancona", 69], ["Vis to Pescara", 94], ["Dubrovnik to Bari", 106]];
  function toolFuel(box) {
    var h = '<div class="card"><div class="stack"><h2>Fuel planner</h2><p class="note">Keep one third of the usable fuel actually aboard at departure in reserve. Enter your planned route distance. The preset distances are straight-line examples.</p></div>';
    h += '<div class="field"><label class="lab" for="fuRoute">Trip</label><select id="fuRoute">' + ROUTES.map(function (r) { return '<option value="' + r[1] + '">' + esc(r[0]) + " · " + r[1] + " nm</option>"; }).join("") + '<option value="">My own distance</option></select></div>';
    h += '<div class="grid2"><div class="field"><label class="lab" for="fuNm">Distance (nm)</label><input id="fuNm" type="number" min="0" step="1" value="29" inputmode="decimal"></div><div class="field"><label class="lab" for="fuTank">Usable fuel aboard at departure (litres)</label><input id="fuTank" type="number" min="0" step="any" placeholder="Enter fuel aboard" inputmode="decimal"></div></div>';
    h += '<div class="grid2"><div class="field"><label class="lab" for="fuKn">Speed over ground (knots)</label><input id="fuKn" type="number" min="0.5" step="0.5" value="8" inputmode="decimal"></div><div class="field"><label class="lab" for="fuLph">Both engines combined (litres per hour)</label><input id="fuLph" type="number" min="0" step="0.1" value="12.4" inputmode="decimal"></div></div>';
    h += '<div class="chips"><button class="chip" data-act="fuPreset" data-id="5.2,4.3">Slow: 5.2 kn</button><button class="chip" data-act="fuPreset" data-id="8,12.4">Economy: 8 kn</button><button class="chip" data-act="fuPreset" data-id="20,112">Fast: 20 kn</button></div><p class="note">Presets are published test figures for one 14 m power cat, the Leopard 46 Powercat. Use your own boat\'s figures when you have them.</p>';
    h += '<div class="script" id="fuOut" aria-live="polite"></div></div>';
    box.innerHTML = h; fuel();
  }
  function fuel() {
    var out = $("#fuOut"); if (!out) return;
    var nm = num($("#fuNm").value), tank = num($("#fuTank").value), kn = num($("#fuKn").value), lph = num($("#fuLph").value);
    if (!nm || !kn || !lph || !tank) {
      out.textContent = "Enter a positive distance, speed, combined fuel use and actual usable fuel aboard.";
      return;
    }
    var perNm = lph / kn, hrs = nm / kn, need = perNm * nm, usable = tank * 2 / 3, range = usable / perNm;
    if (![hrs, need, range, perNm].every(Number.isFinite)) {
      out.textContent = "Check the distances and units entered.";
      return;
    }
    var remaining = tank - need;
    var arrival = remaining >= 0 ? fmt(remaining) + " L at arrival" : fmt(-remaining) + " L short of reaching the destination";
    var hh = Math.floor(hrs), mm = Math.round((hrs - hh) * 60); if (mm === 60) { hh++; mm = 0; }
    out.textContent = "Time: " + hh + " h " + mm + " min\nFuel per mile: " + perNm.toFixed(1) + " L\nFuel for this trip: " + fmt(need) + " L\n" + arrival + "\nReserve target: " + fmt(tank / 3) + " L\nRange with this reserve: " + Math.floor(range) + " nm\n" + (need <= usable ? "OK: you keep at least a third in reserve." : "Not enough: slow down, or plan a fuel stop.");
  }
  function toolMayday(box) {
    box.innerHTML = '<div class="card"><div class="stack"><h2>Mayday builder</h2><p class="note">Fill in a practice boat, then read the script aloud, slowly. Never transmit a practice Mayday on a real radio.</p></div><div class="grid2"><div class="field"><label class="lab" for="mdName">Boat name</label><input id="mdName" value="Maestral" autocomplete="off"></div><div class="field"><label class="lab" for="mdId">Call sign, if known</label><input id="mdId" placeholder="Practice call sign" autocomplete="off"></div><div class="field"><label class="lab" for="mdMmsi">MMSI, if known (9 digits)</label><input id="mdMmsi" placeholder="Practice MMSI" inputmode="numeric" maxlength="9" autocomplete="off"></div></div><div class="field"><label class="lab" for="mdPos">Position</label><input id="mdPos" value="two miles south of Hvar town, 43 degrees 08 north, 016 degrees 26 east" autocomplete="off"></div><div class="field"><label class="lab" for="mdType">Type of boat</label><select id="mdType"><option>sailing catamaran</option><option>motor catamaran</option><option>sailing yacht</option><option>motor yacht</option></select></div><div class="grid2"><div class="field"><label class="lab" for="mdWhat">What has happened</label><select id="mdWhat"><option>I am on fire</option><option>I am taking on water and sinking</option><option>I am aground and breaking up</option><option>I have a person overboard, not recovered</option><option>I have a crew member with a life-threatening injury</option></select></div><div class="field"><label class="lab" for="mdPob">People aboard</label><input id="mdPob" type="number" min="1" value="4" inputmode="numeric"></div></div><div class="script" id="mdOut"></div><p class="note">At the dock, check your radio’s programmed MMSI and displayed position and time. In grave and imminent danger, use the distress alert as directed on your radio, then call on channel 16. If position data or DSC is unavailable, make the voice call and give the best position you have. Croatia’s sea rescue number is 195.</p></div>';
    mayday();
  }
  function mayday() {
    var out = $("#mdOut"); if (!out) return;
    var n = ($("#mdName").value || "boat name").trim().toUpperCase(), id = $("#mdId").value.trim(), pos = $("#mdPos").value.trim() || "position", what = $("#mdWhat").value, pob = $("#mdPob").value || "?";
    var digits = $("#mdMmsi").value.trim();
    if (digits && !/^\d{9}$/.test(digits)) { out.textContent = "Enter a nine-digit practice MMSI or leave that field empty."; return; }
    var mm = (id ? ", call sign " + id.toUpperCase() : "") + (digits ? ", MMSI " + digits.split("").join(" ") : ""), type = $("#mdType") ? $("#mdType").value : "sailing catamaran";
    out.textContent = "MAYDAY, MAYDAY, MAYDAY.\nThis is " + n + ", " + n + ", " + n + mm + ".\nMAYDAY " + n + mm + ".\nMy position is " + pos + ".\n" + what + ".\nI require immediate assistance.\n" + pob + " persons on board.\nWe are a " + type + ".\nOver.";
  }

  /* ---------- logbook ---------- */
  function barRow(label, val, goal, mark, unit) {
    var pct = Math.min(100, val / goal * 100);
    return '<div class="bar"><span>' + label + '</span><span class="num note">' + fmt(val) + " / " + goal.toLocaleString("en-US") + " " + unit + '</span><div class="track"><div class="fill" style="width:' + pct + '%"></div>' + (mark ? '<div class="mk" style="left:' + (mark / goal * 100) + '%" title="Yachtmaster Coastal"></div>' : "") + "</div></div>";
  }
  function qualificationFields() {
    return '<div class="field"><label class="lab" for="lgBerths">Actual stern-to berths you completed</label><input id="lgBerths" type="number" min="0" step="1" inputmode="numeric"></div>' +
      '<details id="lgEvidence"><summary>Yachtmaster Offshore sail evidence (optional)</summary><div class="stack">' +
      '<label><input id="lgSeagoing" type="checkbox"> Seagoing sailing yacht of up to 500 GT (gross tonnage)</label>' +
      '<div class="grid2"><div class="field"><label class="lab" for="lgLwl">Length at the waterline (m)</label><input id="lgLwl" type="number" step="any" min="0" inputmode="decimal"></div>' +
      '<div class="field"><label class="lab" for="lgLoa">Length overall (m)</label><input id="lgLoa" type="number" step="any" min="0" inputmode="decimal"></div></div>' +
      '<div class="field"><label class="lab" for="lgQualDays">Qualifying days in this entry</label><input id="lgQualDays" type="number" min="0" step="1" inputmode="numeric"><p class="note">Each day needs eight consecutive hours aboard, mostly at sea. Count once per 24 hours, in one entry only. Use separate entries for trips on opposite sides of the ten-year cutoff or in different tidal conditions.</p></div>' +
      '<label><input id="lgTidal" type="checkbox"> Published tidal effects were significant for planning and executing this trip</label>' +
      '<div class="field"><label class="lab" for="lgPlanned">Shortest safe planned port-to-port route (nm)</label><input id="lgPlanned" type="number" min="0" step="any" inputmode="decimal"><p class="note">For a passage, tick non-stop above. Choose skipper only if you were the nominated skipper responsible for planning and execution from departure to arrival. If command changed, nobody may claim skipper credit for that passage.</p></div>' +
      '<label><input id="lgOvernight" type="checkbox"> This non-stop passage ran overnight</label></div></details>';
  }
  function seaHeader(scene,title,copy) {
    return '<header class="seaHeading">'+window.learnArt(scene)+'<div><h1>'+title+'</h1>'+(copy?'<p>'+copy+'</p>':'')+'</div></header>';
  }
  function logTotals(t) {
    return [["nm","Nautical miles"],["days","Days aboard"],["skipper","Skipper days"],["night","Night hours"],["berths","Stern-to berths"]]
      .map(([key,label])=>'<div><dt>'+label+'</dt><dd>'+fmt(t[key])+'</dd></div>').join("");
  }
  function entryArt(boat) {
    return window.learnArt(({"Sailing catamaran":"sailLog","Sailing monohull":"m1l2","Power catamaran":"motorLog","Other power boat":"motorLog"})[boat]||"journal");
  }
  function renderLogbook() {
    var t = totals(), E = C.expert, today = localDate(), S = t.sail, P = t.power;
    var editing = ui.editLog && state.log.find(function (e) { return e.id === ui.editLog; });
    var h = '<div class="logOverview">'+seaHeader("logbook","Logbook","Your time on the water across all trips.")+'<dl class="logTotals">'+logTotals(t)+'</dl></div>';
    h += '<div class="card"><h2 class="logTitle">'+window.learnArt("sailLog")+'Sail · Yachtmaster Offshore experience</h2>' +
      barRow("Nautical miles", S.nm, E.nm, 0, "nm") + barRow("Qualifying days", S.days, E.days, 0, "days") +
      barRow("Days as skipper", S.skipper, E.skipper, 0, "days") + barRow("Non-stop passages over 60 nm", S.passages, E.passages, 0, "") +
      barRow("Of those, overnight", S.overnight, 2, 0, "") + barRow("Of those, as skipper", S.skipperedPassages, 2, 0, "") +
      '<p class="note">Of the miles and days above, ' + fmt(S.tidalNm) + ' nm and ' + fmt(S.tidalDays) + ' days were tidal. At least half the qualifying sea time should be tidal and on vessels under 24 m. The same passage may count as both overnight and skippered.</p>' +
      '<p class="note">For a first Offshore sail exam, this tracker counts documented experience in the last ten years on seagoing sailing yachts of at least 7 m waterline length, under 24 m overall and up to 500 GT. Entries without these details count toward your general log. Select Edit on an existing trip to add evidence. Ask the RYA about larger vessels, other-discipline qualifications and the full exam prerequisites.</p></div>';
    h += '<div class="card"><h2 class="logTitle">'+window.learnArt("motorLog")+'Power · Coastal Skipper Motor course experience</h2>' +
      barRow("Nautical miles", P.nm, 300, 0, "nm") + barRow("Days aboard", P.days, 15, 0, "days") +
      barRow("Days as skipper", P.skipper, 2, 0, "days") + barRow("Night hours", P.night, 8, 0, "hours") +
      '<p class="note">The course also requires Day Skipper motor handling and navigation to Coastal Skipper &amp; Yachtmaster Offshore shorebased standard. Confirm your practical skills with the training centre.</p></div>';

    h += '<form class="card" id="logForm" novalidate><h2>' + (editing ? 'Edit trip' : 'Add a day or a trip') + '</h2><div class="grid2"><div class="field"><label class="lab" for="lgDate">Date</label><input type="date" id="lgDate" value="' + today + '"></div><div class="field"><label class="lab" for="lgRole">Your role throughout this entry</label><select id="lgRole"><option value="crew">Crew</option><option value="skipper">Skipper (sole command throughout)</option><option value="shared">Shared or relief command</option></select></div></div><div class="field"><label class="lab" for="lgRoute">From and to</label><input id="lgRoute" placeholder="Trogir to Maslinica" autocomplete="off"></div><div class="grid3"><div class="field"><label class="lab" for="lgNm">Miles</label><input id="lgNm" type="number" min="0" step="any" inputmode="decimal"></div><div class="field"><label class="lab" for="lgDays">Days</label><input id="lgDays" type="number" min="0" step="any" value="1" inputmode="decimal"></div><div class="field"><label class="lab" for="lgNight">Night hrs</label><input id="lgNight" type="number" min="0" step="any" inputmode="decimal"></div></div><div class="grid2"><div class="field"><label class="lab" for="lgBoat">Boat</label><select id="lgBoat"><option>Sailing catamaran</option><option>Sailing monohull</option><option>Power catamaran</option><option>Other power boat</option><option>Dinghy or other</option></select></div><div class="field"><label class="lab" for="lgNote">Notes</label><input id="lgNote" placeholder="2 stern-to berths, reefed once" autocomplete="off"></div></div><ul class="checks"><li><label><input type="checkbox" id="lgPass"><span>This was one non-stop port-to-port or safe-haven passage</span></label></li></ul>' + qualificationFields() + '<div class="row"><button class="btn go" type="submit">' + (editing ? 'Save trip changes' : 'Add to logbook') + '</button>' + (editing ? '<button type="button" class="btn" data-act="cancelEdit">Cancel</button>' : '') + '<span class="note" id="lgErr" role="alert"></span></div></form>';
    h += '<div class="card"><h2>Entries</h2>';
    if (!state.log.length) h += '<div class="logTitle">'+window.learnArt("journal")+'<p class="note">No trips yet. Choose Add trip to record your first day on the water.</p></div>';
    state.log.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).forEach(function (e) {
      h += '<div class="entry"><div class="logTitle">'+entryArt(e.boat)+'<div><b>' + esc(e.route || "Day sail") + '</b> <span class="pill' + (e.role === "skipper" ? " sk" : "") + '">' + (e.role === "skipper" ? "Skipper" : e.role === "shared" ? "Shared command" : "Crew") + "</span></div></div>" + '<div class="row acts"><button class="link tap" data-act="editLog" data-id="' + esc(e.id) + '">Edit</button><button class="link tap' + (ui.pendingDel === e.id ? " danger" : "") + '" data-act="delLog" data-id="' + esc(e.id) + '">' + (ui.pendingDel === e.id ? "Tap again to delete" : "Delete") + '</button></div><div class="meta num">' + esc(e.date) + " · " + fmt(num(e.nm)) + " nm · " + fmt(num(e.days)) + (num(e.days) === 1 ? " day" : " days") + (num(e.night) ? " · " + fmt(num(e.night)) + " night hrs" : "") + " · " + esc(e.boat || "") + (e.passage ? " · passage" : "") + (e.berths ? " · " + fmt(e.berths) + " stern-to berths" : "") + (e.note ? "<br>" + esc(e.note) : "") + "</div></div>";
    });
    h += "</div>";
    h += '<div class="card"><h2>Move your progress</h2><p class="note">Copy the code to your other device to combine course progress and logbook entries. The best scores stay. Newer edits and unticked items apply, and deleted trips stay deleted.</p><p class="note">Keep the code private. It includes trip routes and notes. Lesson notes, bookmarks, drafts, review schedules and vessel profiles stay on this device.</p><div class="row"><button class="btn sm" data-act="copyProgress">Copy progress code</button><span class="note" id="cpMsg" role="status"></span></div><div class="field"><label class="lab" for="impIn">Paste a progress code</label><textarea id="impIn" rows="3" spellcheck="false" autocomplete="off"></textarea></div><div class="row"><button class="btn sm" data-act="importProgress">Load and combine</button><span class="note" id="impMsg" role="alert"></span></div></div>';
    $("#view-logbook").innerHTML = h;
    setupLog(editing);
    if (editing) {
      var fields = { lgDate:"date", lgRoute:"route", lgNm:"nm", lgDays:"days", lgNight:"night", lgRole:"role", lgBoat:"boat", lgNote:"note",
        lgBerths:"berths", lgQualDays:"qualDays", lgLwl:"lwl", lgLoa:"loa", lgPlanned:"plannedNm" };
      Object.keys(fields).forEach(function (id) {
        var value = editing[fields[id]]; $("#" + id).value = value == null ? "" : value;
      });
      $("#lgPass").checked = !!editing.passage; $("#lgOvernight").checked = !!editing.overnight;
      $("#lgSeagoing").checked = !!editing.seagoing; $("#lgTidal").checked = !!editing.tidal;
      $("#lgEvidence").open = true;
    }
  }

  /* ---------- coach ---------- */
  var samplePromise = null;
  function getSample() { if (!samplePromise) samplePromise = (window.claude && typeof window.claude.use === "function") ? window.claude.use("sample") : Promise.resolve(null); return samplePromise; }
  function coachBrief() {
    var t = totals(), cur = Math.min(currentPhaseIndex(), 5), ph = C.phases[cur];
    var passed = C.modules.filter(quizPassed).map(function (m) { return m.t; });
    return "You are the sailing instructor inside a training app called Two Hulls. You coach one adult who started as a complete beginner. Their goal: within two to three years, own a cruising catamaran based in Dalmatia, Croatia (they are learning both sailing catamarans and power catamarans, and will choose between them), spend two months island hopping, and cross the Adriatic to Italy as skipper.\n" +
      "Their selected waypoint track is " + (state.track || "both") + ". Their plan has six phases: ground school at home; first sails on a small keelboat (ASA 101, 103); bareboat and catamaran courses (ASA 104, 114, VHF certificate, IPC); a Dalmatia apprenticeship season on charter cats; passage making including the Adriatic crossing and RYA Yachtmaster Coastal; then ownership. For licensing, refer to the exact credential, propulsion, flag and navigation area. Keep practical skills, reviewed lessons and quiz scores distinct.\n" +
      "Where they are now: phase " + cur + " (" + ph.name + "). Lessons read: " + lessonsDone() + " of " + trackLessons().length + " on the chosen track. Module checks passed: " + (passed.length ? passed.join(", ") : "none yet") + ". Logbook: " + fmt(t.nm) + " nautical miles, " + fmt(t.days) + " days, " + fmt(t.skipper) + " days as skipper, " + fmt(t.night) + " night hours (" + fmt(t.power.nm) + " nm of that under power).\n" +
      "How to answer: plain text only, no markdown symbols, no headings. Short paragraphs. Under 170 words unless asked for more. Explain every sailing term the first time you use it. Be specific to cruising catamarans and to the Croatian Adriatic (maestral, bura, jugo, nevera, stern-to berthing with lazy lines). Use knots, nautical miles and metres. When the topic is law, licences, border rules or anything safety-critical, say plainly what they must confirm with a school, the harbourmaster or the current regulations, and never invent a regulation, a channel or a number. If they ask for a scenario drill, describe one realistic situation in a few sentences, ask what they would do, and stop. When they answer, tell them what was right, what was missing, and the textbook response. End most answers with one short question that checks understanding.";
  }
  function renderCoach() {
    if(!window.claude || typeof window.claude.use!=="function"){
      const tools = [["review","Review five questions"],["flash","Flashcards"],["lookup","Find a lesson"]];
      $("#view-coach").innerHTML=seaHeader("coach","Study coach","Review what you’ve learned or look up a lesson. These tools work offline.")+
        '<div class="studyActions">'+tools.map(([act,title])=>
          '<button data-act="'+act+'"'+(act==="review"?' data-id="5"':'')+'>'+window.learnArt(act)+'<span>'+title+'</span></button>'
        ).join("")+'</div>'+
        '<div class="card"><h2>Ask a question in Claude</h2><p>Live answers are available in the Claude edition. To bring your progress with you, use Logbook → Move your progress.</p><a target="_blank" rel="noopener" href="'+esc(CLAUDE_URL)+'">Open Two Hulls in Claude ↗</a></div>';
      $(".studyActions").insertAdjacentHTML("afterend",'<div class="row">'+reviewLab.button()+'<span class="note">Review missed questions on this device without changing your scores.</span></div>');
      return;
    }
    var h = seaHeader("coach","Study coach","Ask Claude about your plan or practise a scenario. Confirm legal and safety advice with a qualified instructor.");
    const ideas=["m3l2","review","journal","m6l3","m8l3","m4l4"];
    h += '<div class="studyActions prompts">' + ["Give me a scenario drill", "Quiz me on what I have read so far", "What should I do this week?", "Explain bura to a beginner", "Critique my plan for Split to Vis", "Sail cat or power cat for me?"].map(function (q,i) { return '<button data-act="quick">'+window.learnArt(ideas[i])+'<span>' + q + "</span></button>"; }).join("") + "</div>";
    h += '<div class="chat" id="chat" aria-live="polite"></div><form class="ask" id="askForm"><textarea id="askIn" rows="2" placeholder="Why do catamarans struggle to tack?" aria-label="Your question"></textarea><button class="btn go" type="submit" id="askBtn">Send</button></form>';
    $("#view-coach").innerHTML = h;
    var chat = $("#chat");
    if (!ui.chat.length) addBubble(chat, "sys", "Try a scenario drill first. The coach describes a situation on the water, you say what you would do, and it tells you what you missed.");
    ui.chat.forEach(function (m) { addBubble(chat, m.role === "user" ? "u" : "c", m.content); });
  }
  function addBubble(chat, cls, text) { var d = document.createElement("div"); d.className = "msg " + cls; d.textContent = text; chat.appendChild(d); return d; }
  function sendCoach(text) {
    text = (text || "").trim(); if (!text || ui.busy) return;
    var chat = $("#chat"); if (!chat) return;
    ui.busy = true; $("#askBtn").disabled = true; $("#askIn").value = "";
    ui.chat.push({ role: "user", content: text }); addBubble(chat, "u", text);
    var bubble = addBubble(chat, "c", "Thinking…");
    bubble.scrollIntoView({ block: "nearest" });
    var hist = ui.chat.slice(-11); while (hist.length && hist[0].role !== "user") hist.shift();
    var msgs = hist.map(function (m, i) { return { role: m.role, content: i === 0 ? coachBrief() + "\n\nThe learner says: " + m.content : m.content }; });
    function finish() { ui.busy = false; var b = $("#askBtn"); if (b) b.disabled = false; }
    getSample().then(function (sample) {
      if (!sample) { ui.chat.pop(); bubble.className = "msg sys"; bubble.textContent = "The coach runs inside Claude, so it does not answer in this copy. "; var a = document.createElement("a"); a.href = CLAUDE_URL; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Open the Claude copy of Two Hulls"; bubble.appendChild(a); bubble.appendChild(document.createTextNode(" to use it. Your progress moves across with Logbook → Move your progress.")); return finish(); }
      return sample(msgs, { cache: false, onText: function (e) { if (e && e.text) bubble.textContent = e.text; } }).then(function (res) {
        var out = (res && res.text) || bubble.textContent; bubble.textContent = out; ui.chat.push({ role: "assistant", content: out }); finish();
      });
    }).catch(function (e) {
      ui.chat.pop(); bubble.className = "msg sys";
      bubble.textContent = e && e.code === "rate_limited" ? "The coach is busy. Wait a minute, then ask again." : e && e.code === "not_granted" ? "The coach was not given permission to answer here. Reload and allow it when asked." : "The coach could not answer just now. Try again in a moment.";
      finish();
    });
  }

  /* ---------- routing and events ---------- */
  function render() {
    if (ui.view === "home") renderHome(); else if (ui.view === "plan") renderPlan(); else if (ui.view === "learn") renderLearn(); else if (ui.view === "practice") renderPractice(); else if (ui.view === "logbook") renderLogbook(); else renderCoach();
  }
  function show(view, keepScroll) {
    if($("#panel").open)$("#panel").close();
    if(window.speechSynthesis?.speaking) speechSynthesis.cancel();
    if (VIEWS.indexOf(view) < 0) view = "home";
    if (view !== "practice") {stopSim();$(".focusmap")?.classList.remove("focusmap");}
    if ($("#gl").open) $("#gl").close();
    if(view==="learn"&&ui.view==="practice"&&ui.lessonId&&ui.lessonId===ui.fromLesson){
      ui.restore=ui.lessonId;
      ui.restorePoint=ui.practicePoint;
    }
    if(view!=="practice"){ui.fromLesson=null;ui.practicePoint=null;}
    ui.view = view;
    VIEWS.forEach(function (v) { $("#view-" + v).hidden = v !== view; });
    document.body.classList.toggle("on-home", view === "home");
    $$(".tabs a").forEach(function (a) { var on = a.dataset.tab === view; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    render(); if (!keepScroll) window.scrollTo(0, 0);
    const heading=$("#view-"+view+" h1");if(heading&&!keepScroll){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    if (!window.FIGS && (view === "learn" || view === "practice")) loadGraphics().then(function () {
      if (ui.view !== view) return;
      if (view === "learn" && ui.lessonId && !ui.quiz) {ui.noGraphics=!window.FIGS;renderLearn();}
    });
  }
  function go(view) { if (location.hash === "#" + view) show(view); else location.hash = view; }

  function panel(title,html,wide) {
    const dialog=$("#panel");
    dialog.classList.toggle("wide",!!wide);
    dialog.setAttribute("aria-labelledby","panelTitle");
    $("#panelTitle").textContent=title;
    $("#panelBody").innerHTML=html;
    dialog.scrollTop=0;
    if(!dialog.open) dialog.showModal();
  }
  function lessonHit(f) {
    const data=localLesson(f.l.id);
    return '<button class="hit" data-act="jump" data-id="'+f.l.id+'"><b>'+lessonNo(f)+' · '+esc(f.l.t)+'</b><small>'+esc(f.m.t)+(data.saved?' · Bookmarked':'')+(data.note?' · '+esc(data.note.slice(0,80)):'')+'</small></button>';
  }
  function results() {
    const text=$("#query").value.trim().toLowerCase();
    const lessons=allLessons().filter(f=>[f.m.t,f.l.t,lessonNo(f),f.l.body.join(" "),localLesson(f.l.id).note].join(" ").toLowerCase().includes(text));
    const words=GLOSSARY.filter(w=>text && [w.t,w.d].join(" ").toLowerCase().includes(text));
    const drills=TOOLS.filter(tool=>text&&tool[1].toLowerCase().includes(text));
    const diagrams=allLessons().filter(f=>text&&!lessons.some(l=>l.l.id===f.l.id)&&window.FIGS?.[f.l.id]?.some(fig=>String(fig.cap).toLowerCase().includes(text)));
    lessons.push(...diagrams);
    $("#results").innerHTML=(drills.map(d=>'<button class="hit" data-act="launch" data-id="'+d[0]+'">Practice · '+esc(d[1])+'</button>').join("")+words.slice(0,12).map(w=>'<details><summary>'+esc(w.t)+'</summary><p>'+esc(w.d)+'</p></details>').join("")+lessons.map(lessonHit).join(""))||'<p>No matches. Try a shorter term.</p>';
  }
  function study(v,f) {
    const data=localLesson(f.l.id), lesson=$(".lesson",v);
    const returnTo = ui.restore===f.l.id;
    if (readAid("last","")!==f.l.id) remember("last",f.l.id);
    const aside=document.createElement("aside");
    aside.className="studyAside stack";
    aside.innerHTML='<div class="tools"><button class="btn sm" data-act="mark" aria-pressed="'+!!data.saved+'">'+(data.saved?'Bookmarked':'Bookmark')+'</button><button class="btn sm" data-act="notes">Notes</button>' + ("speechSynthesis" in window?'<button class="btn sm" data-act="listen">Listen</button>':'')+'</div><div class="stack syllabus"><strong>'+esc(f.m.t)+'</strong>'+f.m.lessons.map(l=>'<button class="hit" data-act="openLesson" data-id="'+l.id+'" '+(l.id===f.l.id?'aria-current="page"':'')+'>'+esc(l.t)+(state.done[l.id]?' ✓':'')+'</button>').join("")+'</div>';
    $(".tools",aside).insertAdjacentHTML("afterend",'<label>Confidence<select id="confidence"><option value="">Not rated</option><option value="low">Unfamiliar</option><option value="mid">Learning</option><option value="high">Confident</option></select></label>');
    $("#confidence",aside).value=data.confidence||"";
    $("#confidence",aside).onchange=e=>updateNotebook({confidence:e.target.value});
    $(".lesson .stack",v).after(aside);
    updateBest(f.l);
    const task=$(".drill",lesson),tool=lessonTools[f.l.id];
    task.id="task";
    if(tool) task.insertAdjacentHTML("beforeend",'<button class="btn sm" data-act="launch" data-id="'+tool+'">Practise: '+esc(TOOLS.find(t=>t[0]===tool)[1])+' →</button>');
    $(".body",lesson).id="reading";
    $(".lesson>.stack",v).insertAdjacentHTML("beforeend",'<nav class="lessonNav" aria-label="Lesson sections">'+[["reading","Read"],["task","Practise"],["rehearsal","Scenario"],["lq","Check"]].map(([id,name])=>'<button data-act="section" data-id="'+id+'">'+name+'</button>').join("")+'</nav>');
    const chapter=filmChapters.findIndex(ch=>ch.id===f.l.id);
    if(chapter>=0) $(".lesson>.stack",v).insertAdjacentHTML("beforeend",videoSchool.button(chapter));
    if(f.l.id==="m1l1"){
      $(".photo",lesson).insertAdjacentHTML("beforebegin",orientationIntro());
      $(".photo",lesson).insertAdjacentHTML("afterend",'<button class="btn" data-act="anatomy">Explore the boat · Interactive view</button>');
    }
    $$(".plate",lesson).forEach(finishDiagram);
    addZoom(lesson);
    if(returnTo && (window.FIGS || ui.noGraphics)){
      ui.restore=null;
      const point=ui.restorePoint;
      ui.restorePoint=null;
      requestAnimationFrame(()=>{
        if(!lesson.isConnected)return;
        const anchor=point&&$(point.selector,lesson);
        window.scrollTo(0,anchor?anchor.getBoundingClientRect().top+scrollY-point.offset:Number(data.y)||0);
      });
    }
  }
  function addZoom(el) {
    $$(".fig:not(.plate)",el).forEach(fig=>fig.insertAdjacentHTML("beforeend",'<button class="link enlarge" data-act="zoom">Enlarge ↗</button>'));
  }
  function reviewQuestion(){
    const r=ui.review,item=r.items[r.i];
    if(!item) return panel("Review complete",'<h3>'+r.score+' of '+r.items.length+' correct</h3><p>Practice scores do not replace lesson checks.</p>'+r.missed.map(lessonHit).join("")+'<button class="btn" data-act="review" data-id="'+r.items.length+'">Try another round</button>');
    panel("Question "+(r.i+1)+" of "+r.items.length,checkRoute("Practice exam",r.i,r.items.length,item.f.m.n===10)+'<div class="checkDeck practiceCheck"><p>'+esc(item.q.q)+'</p>'+shuffle(item.q.a.map((a,i)=>i)).map(i=>'<button class="opt" data-act="respond" data-id="'+i+'">'+esc(item.q.a[i])+'</button>').join("")+'<div class="stack" id="explain" role="status"></div></div>');
  }
  function updateNotebook(patch){
    const key="study."+ui.lessonId;
    remember(key,Object.assign({},localLesson(ui.lessonId),patch));
  }
  function position(){
    if(ui.view==="learn" && ui.lessonId && !ui.restore && $(".lesson") && !ui.quiz && !ui.words) updateNotebook({y:scrollY});
  }
  let scrollTimer;
  window.addEventListener("scroll",()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(position,160);},{passive:true});
  window.addEventListener("pagehide",position);
  document.addEventListener("input",e=>{
    const t=e.target;
    if(t.id==="lessonQuery") updateModules();
    if(t.id==="query") results();
    if(t.id==="personalNote")updateNotebook({note:t.value});
    if(t.id==="scaleFigure")$("#panel .zoom>*").style.width=t.value+"%";
    if(t.closest("#logForm")&&!ui.editLog){
      let draft={}; $$("#logForm input,#logForm textarea,#logForm select").forEach(x=>draft[x.id]=x.type==="checkbox"?x.checked:x.value);
      remember("draft",draft);
    }
  });
  function setupLog(editing){
    const root=$("#view-logbook"),form=$("#logForm");
    const [sail,power]=$$("#view-logbook>.card");
    const storedProfiles=readAid("vessels",[]);
    const profiles=Array.isArray(storedProfiles) ? storedProfiles.filter(boat=>object(boat) && typeof boat.name==="string") : [];
    const profilesBox=document.createElement("details");
    profilesBox.innerHTML='<summary>Vessel profiles on this device</summary><div class="stack"><p class="note">Save the selected boat type and lengths for future trips. Check each trip’s qualification evidence separately.</p><div class="tools" id="boats"></div><label>Vessel name <input id="boatName" maxlength="60"></label><button class="btn sm" type="button" id="keepBoat">Save vessel profile</button><span role="status" id="boatStatus"></span></div>';
    $("h2",form).after(profilesBox);
    function showProfiles(){
      const list=$("#boats");list.replaceChildren();
      profiles.forEach((boat,i)=>{
        const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent=boat.name;
        b.onclick=()=>{["lgBoat","lgLwl","lgLoa"].forEach(k=>$("#"+k).value=boat[k]);$("#lgBoat").dispatchEvent(new Event("input",{bubbles:true}));$("#boatStatus").textContent="Loaded "+boat.name;};
        list.append(b);
      });
    }
    showProfiles();
    $("#keepBoat").onclick=()=>{
      const name=$("#boatName").value.trim();if(!name){$("#boatStatus").textContent="Enter a vessel name.";return;}
      const index=profiles.findIndex(b=>b.name===name);
      profiles[index<0?profiles.length:index]={name,lgBoat:$("#lgBoat").value,lgLwl:$("#lgLwl").value,lgLoa:$("#lgLoa").value};
      remember("vessels",profiles);showProfiles();$("#boatStatus").textContent="Saved "+name;
    };
    const qual=document.createElement("details");qual.className="qual";
    qual.innerHTML='<summary>Qualification progress · Sail and power</summary>';
    form.after(qual);qual.append(sail,power);
    form.insertAdjacentHTML("beforebegin",'<div class="tools"><button class="btn go" data-act="addTrip">Add trip</button><button class="btn" data-act="printLog">Print log</button><button class="btn" data-act="exportTrips">Export trips</button></div>');
    if(!editing){
      const draft=readAid("draft",null);
      if(object(draft)) {
        $$("input,textarea,select",form).forEach(x=>{if(x.id in draft)x[x.type==="checkbox"?"checked":"value"]=draft[x.id];});
        form.insertAdjacentHTML("afterbegin",'<div class="row">Draft on this device <button type="button" class="link" data-act="discard">Discard draft</button></div>');
      }
      form.hidden=!object(draft);
    }
    const entries=qual.nextElementSibling;
    if(entries) qual.before(entries);
    if(ui.logged){ui.logged=false;root.firstElementChild.insertAdjacentHTML("beforeend",'<p role="status">Trip saved.</p>');}
  }
  const pins=[["Bow",40,14],["Stern",60,85],["Port",39,46],["Starboard",61,46]];
  function orientationIntro(){
    return '<div class="firstWatch"><div><b>Can you find port when the boat turns?</b><p>The bow is the front. The stern is the back. Face the bow: port is left and starboard is right.</p><button class="btn sm" data-act="orient">Try four turns</button></div>'+window.learnArt("m1l1")+'</div>';
  }
  function orientationRound(){
    const {round,order}=ui.orientation;
    const names=["bow","starboard","stern","port"], dirs=["top","right","bottom","left"];
    const heading=round, target=order[round], answer=(target+heading)%4;
    const tips=["The bow is the front.","Starboard is right when facing the bow.","The stern is the back.","Port is left when facing the bow."];
    panel("Find your bearings",'<p class="turnPrompt" tabindex="-1">Turn '+(round+1)+' of 4 · Find '+(target%2?"":"the ")+'<b>'+names[target]+'</b>. The bow points to the '+dirs[heading]+'.</p>'+
      '<div class="bearingBoard"><img alt="" src="catamaran.webp" style="transform:rotate('+(90*heading)+'deg)">'+
      dirs.map((d,i)=>'<button type="button" data-direction="'+i+'">'+d+'</button>').join("")+'</div>'+
      '<p id="turnFeedback" role="status">Choose a position around the boat.</p><div class="row" id="turnNext"></div>');
    $(".turnPrompt").focus({preventScroll:true});
    $$(".bearingBoard button").forEach(b=>b.onclick=()=>{
      const i=+b.dataset.direction,correct=i===answer;
      if(!correct){
        ui.orientation.retry=true;
        $("#turnFeedback").textContent="That’s the "+names[(i-heading+4)%4]+". "+tips[target]+" Try again.";
        return;
      }
      if(!ui.orientation.retry)ui.orientation.score++;
      b.classList.add("found");
      $$(".bearingBoard button").forEach(x=>x.disabled=true);
      $("#turnFeedback").textContent="Correct. "+tips[target];
      $("#turnNext").innerHTML=round<3?'<button class="btn go" data-act="nextTurn">Turn the boat →</button>':
        '<b>'+ui.orientation.score+' of 4 on the first try</b><button class="btn go" data-act="dismiss">Back to lesson</button><button class="link" data-act="orient">Try again</button>';
      $("#turnNext button").focus();
    });
  }
  var actions = {
    watchFilm(t,id){
      window.speechSynthesis?.cancel();
      videoSchool.open(Number(id));
    },
    orient(){ui.orientation={round:0,order:shuffle([0,1,2,3]),score:0};orientationRound();},
    nextTurn(){ui.orientation.round++;ui.orientation.retry=false;orientationRound();},
    misses(){reviewLab.open();},
    async atlas(t,id){
      panel("Lesson graphics","<p>Loading illustrations…</p>");
      await loadGraphics();
      if(!$("#panel").open||$("#panelTitle").textContent!=="Lesson graphics")return;
      if(!window.FIGS){panel("Lesson graphics",'<p>Illustrations could not load. Check your connection.</p><button class="btn" data-act="atlas">Try again</button>');return;}
      const list=allLessons();
      const f=list.find(v=>v.l.id===id)||list[0];
      const menu=C.modules.map(m=>'<optgroup label="'+esc(m.t)+'">'+m.lessons.map(l=>'<option value="'+l.id+'" '+(f.l===l?'selected':'')+'>'+lessonNo({m,l})+' · '+esc(l.t)+'</option>').join("")+'</optgroup>').join("");
      const figs=window.FIGS[f.l.id];
      $("#panelBody").innerHTML='<select aria-label="Choose a lesson" id="atlasLesson">'+menu+'</select>'+
        '<div class="atlasNav"><button class="link" data-act="atlas" data-id="m1l1">Boat anatomy</button><button class="link" data-act="atlas" data-id="m3l1">Engines</button><button class="link" data-act="atlas" data-id="m3l3">Berthing</button><button class="link" data-act="atlas" data-id="m10l1">Sail vs. power</button></div>'+
        figs.map((fg,i)=>diagramHtml(f.l.id,i)).join("")+
        '<button class="btn go" data-act="jump" data-id="'+f.l.id+'">Read lesson '+lessonNo(f)+'</button>';
      $("#atlasLesson").onchange=e=>actions.atlas(null,e.target.value);
      $$("#panelBody .plate").forEach(finishDiagram);
      $("#panel").scrollTop=0;
      $("#atlasLesson").focus({preventScroll:true});
    },
    lineView(t){
      const fig=t.closest(".plate");
      const line=fig.classList.toggle("lineMode");
      t.textContent=line?"Simulator style":"Line drawing";
      t.setAttribute("aria-pressed",line);
    },
    knotOriginal(t){
      const plate=t.closest(".knotPlate"),original=plate.classList.toggle("lineMode");
      $("image",plate).setAttribute("href","knots/"+(original?"":"helm-")+plate.dataset.knot+".webp");
      t.textContent=original?"Illustrated":"Original";
    },
    knotFocus(t,id){
      const plate=t.closest(".knotPlate"),svg=$("svg",plate);
      const full=svg.getAttribute("viewBox")!==svg.dataset.full;
      knotFrame(svg,full?svg.dataset.full:knotViews[plate.dataset.knot][id].join(" "));
      t.textContent=full?"Step view":"Full picture";
    },
    stepKnot(t,id){
      const [i,k]=id.split(":").map(Number),knot=C.knots[i];
      panel(knot.t,knotPlate(knot,i,k)+'<p role="status">Step '+(k+1)+' of '+knot.steps.length+' · '+esc(knot.steps[k])+'</p><div class="row knotNav">'+(k?'<button class="btn" data-act="stepKnot" data-id="'+i+':'+(k-1)+'">Back</button>':'')+(k+1<knot.steps.length?'<button class="btn go" data-act="stepKnot" data-id="'+i+':'+(k+1)+'">Next step</button>':'<button class="btn go" data-act="dismiss">Finish</button>')+'</div>');
      const plate=$("#panel .knotPlate");
      if(plate)prepareKnot(plate,k);
      $(".knotNav .go").focus({preventScroll:true});
    },
    sweep(){
      clearInterval(ui.sweep);
      const a=$("#ang");if(+a.value===180)a.value=0;
      ui.sweep=setInterval(()=>{if(!a.isConnected||ui.view!=="practice"||+a.value>=180){clearInterval(ui.sweep);return;}a.value=+a.value+1;drawDial(+a.value);},65);
    },
    stopSweep(){clearInterval(ui.sweep);},
    theme(){const dark=(document.documentElement.dataset.theme|| (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))==="dark";document.documentElement.dataset.theme=dark?"light":"dark";remember("theme",document.documentElement.dataset.theme);},
    dismiss(){ $("#panel").close(); },
    resetLessons(){$("#lessonQuery").value=$("#lessonFilter").value="";updateModules();$("#lessonQuery").focus();},
    academy(t,id){ui.lessonQuery="";ui.lessonFilter=id||"";ui.lessonId=null;ui.quiz=null;ui.words=false;go("learn");},
    launch(t,id){
      ui.fromLesson=ui.view==="learn"&&ui.lessonId&&!ui.words&&!ui.quiz?ui.lessonId:null;
      if(ui.fromLesson){
        position();
        const plate=t?.closest(".lesson .plate");
        const selector=plate?'.plate[data-index="'+plate.dataset.index+'"]':t?.closest("#task")?"#task":null;
        ui.practicePoint=selector?{selector,offset:$(selector,$(".lesson")).getBoundingClientRect().top}:null;
      }
      if($("#panel").open)actions.dismiss();
      ui.tool=id;ui.drill=null;go("practice");
    },
    resume(t,id){ui.restore=id;actions.openLesson(t,id);},
    jump(t,id){actions.dismiss();actions.openLesson(t,id);},
    lookup(){panel("Search the academy",'<input id="query" type="search" aria-label="Search" placeholder="Lesson, term or personal note"><div id="results" class="stack"></div>');results();$("#query").focus();},
    library(){panel("Saved lessons",allLessons().filter(f=>{const d=localLesson(f.l.id);return d.saved||d.note;}).map(lessonHit).join("")||"<p>Bookmark a lesson or add a note to find it here. Notes and bookmarks stay on this device.</p>");},
    mark(t){const saved=!localLesson(ui.lessonId).saved;updateNotebook({saved});t.textContent=saved?"Bookmarked":"Bookmark";t.setAttribute("aria-pressed",saved);},
    notes(){panel("Lesson notes",'<label for="personalNote">Saved automatically on this device</label><textarea rows="8" id="personalNote">'+esc(localLesson(ui.lessonId).note)+'</textarea>');},
    listen(t){if(speechSynthesis.speaking){speechSynthesis.cancel();t.textContent="Listen";return;}const utterance=new SpeechSynthesisUtterance($$(".lesson .body>p,.lesson .body>ul").map(x=>x.textContent).join("\n"));utterance.lang="en-US";t.textContent="Stop audio";utterance.onend=()=>t.textContent="Listen";utterance.onerror=()=>t.textContent="Audio unavailable";speechSynthesis.speak(utterance);},
    zoom(t){const src=t.closest("figure,.pchart,.card")||$(".pchart");const graphic=$("svg,img",src);if(!graphic)return;
      if(src.matches(".plate")&&src.closest("#panel")){
        const wide=!$(".magnified",src);
        $$("#panel .magnified").forEach(stage=>{
          stage.classList.remove("magnified");
          $('[data-act="zoom"]',stage.closest(".plate")).textContent="Enlarge ↗";
        });
        $("#panel").classList.toggle("wide",wide);
        t.textContent=wide?"Fit view":"Enlarge ↗";
        let stage=graphic.parentNode;
        if(!stage.classList.contains("atlasStage")){
          stage=document.createElement("div");stage.className="atlasStage";graphic.before(stage);stage.append(graphic);
        }
        stage.classList.toggle("magnified",wide);
        if(wide)stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
        src.scrollIntoView({block:"start",behavior:"instant"});
        return;
      }
      panel("Detail view",'<label>Zoom <input type="range" min="100" max="350" value="100" id="scaleFigure"></label><div class="zoom"></div><p>'+esc($("figcaption",src)?.textContent||"Schematic, not for navigation")+'</p>',true);
      const copy=graphic.cloneNode(true);copy.style.cssText="width:100%;height:auto;display:block;max-width:none;max-height:none";$$("[data-act]",copy).forEach(el=>{el.removeAttribute("data-act");el.removeAttribute("tabindex");});const z=$(".zoom");z.classList.add(src.classList.contains("pchart")?"chart":"fig");z.append(copy);
      if(src.classList.contains("plate")){
        z.classList.add(...src.classList);
        const gradient=$("linearGradient",copy);
        if(gradient){
          gradient.id+="-detail";
          $$(".instrumentFace",copy).forEach(r=>r.style.setProperty("--face","url(#"+gradient.id+")"));
        }
        if(matchMedia("(max-width:600px)").matches){
          const scale=$("#scaleFigure");
          scale.value=175;
          copy.style.width=scale.value+"%";
          z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;
          scale.parentElement.insertAdjacentHTML("beforeend",' <button type="button" class="link" data-act="fitDiagram">Fit view</button>');
        }
      }
    },
    fitDiagram(){const scale=$("#scaleFigure");scale.value=100;scale.dispatchEvent(new Event("input",{bubbles:true}));},
    anatomy(){panel("Explore the catamaran",'<div class="pinboard"><img src="photos/m1l1.webp" alt="Overhead catamaran, bows pointing up">'+pins.map((p,i)=>'<button aria-label="'+p[0]+'" style="left:'+p[1]+'%;top:'+p[2]+'%" data-act="pin" data-id="'+i+'">'+(i+1)+'</button>').join("")+'</div><p id="pinText" role="status">Select a marker to identify a part of the boat.</p><small>AI-generated image. Details may differ from a real boat.</small>');},
    pin(t,id){const name=pins[id][0];$$(".pinboard button").forEach(x=>x.setAttribute("aria-pressed",x===t));$("#pinText").textContent=name+" · "+(GLOSSARY.find(x=>x.t.toLowerCase()===name.toLowerCase())?.d||["Front of the boat","Back of the boat","Left when facing forward","Right when facing forward"][id]);},
    flash(){const w=GLOSSARY[Math.floor(Math.random()*GLOSSARY.length)];panel("Flashcards",'<h2>'+esc(w.t)+'</h2><details><summary>Reveal definition</summary><p>'+esc(w.d)+'</p></details><button class="btn" data-act="flash">Next term →</button>');},
    review(t,id){
      const ranked=trackLessons().map(f=>{
        const a=localLesson(f.l.id);
        const weight=(a.retry?8:0)+(a.confidence==="low"?4:0)+((state.lq[f.l.id]??0)<2?3:0)+(state.done[f.l.id]?1:0);
        return {f,weight};
      });
      const bank=ranked.flatMap(({f,weight})=>LESSON_QUIZ[f.l.id].map(q=>({f,q,weight})));
      const items=shuffle(bank).sort((a,b)=>b.weight-a.weight).slice(0,+id||5);
      ui.review={i:0,items,score:0,missed:[]};reviewQuestion();
    },
    respond(t,id){const r=ui.review,{f,q}=r.items[r.i],ok=+id===q.c;
      reviewLab.record(q,+id);
      $$('#panel [data-act="respond"]').forEach(b=>b.disabled=true);
      if(ok)r.score++;else if(!r.missed.includes(f))r.missed.push(f);
      remember("study."+f.l.id,Object.assign({},localLesson(f.l.id),{retry:!ok}));
      $("#explain").innerHTML='<b>'+(ok?'Correct':'Review: '+esc(q.a[q.c]))+'</b><p>'+esc(q.why)+'</p><button class="btn go" data-act="advance">Continue →</button>'+answerArt(f.l.id);
      $$('#panel [data-act="respond"]').forEach(b=>{if(+b.dataset.id===q.c)b.classList.add('right');else if(b===t)b.classList.add('wrong');});
      $(".checkRoute",$("#panel")).outerHTML=checkRoute("Practice exam",r.i+1,r.items.length,f.m.n===10);
      $("#explain").scrollIntoView({block:"nearest"});
    },
    advance(){ui.review.i++;reviewQuestion();},
    waypoint(t,id){const phase=$$(".phase")[Number(id)];if(phase){phase.open=true;$("summary",phase).focus();phase.scrollIntoView({block:"start"});}},
    addTrip(){if(ui.editLog){$("#lgRoute").focus();return;}$("#logForm").hidden=false;$("#lgDate").focus();$("#logForm").scrollIntoView({block:"start"});},
    discard(){remember("draft",null);renderLogbook();},
    printLog(){window.print();},
    exportTrips(){const url=URL.createObjectURL(new Blob([JSON.stringify(state.log,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="two-hulls-trips.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},
    fuPreset: function (t, id) { var v = id.split(","); $("#fuKn").value = v[0]; $("#fuLph").value = v[1]; fuel(); },
    openLesson(t,id){
      if(window.speechSynthesis?.speaking)speechSynthesis.cancel();
      const f=findLesson(id);if(!f)return;
      if(ui.lessonId!==id){position();ui.lq=null;}
      ui.lessonId=id;ui.quiz=null;ui.words=false;ui.moduleId=f.m.id;
      if(ui.view==="learn")show("learn");else go("learn");
    },
    closeLesson(){
      position();
      window.speechSynthesis?.cancel();
      const id=ui.lessonId;
      ui.lessonId=null;
      renderLearn();
      const back=$('#moduleList [data-id="'+id+'"]');
      if(back){
        back.closest("details").open=true;
        back.focus({preventScroll:true});
        back.scrollIntoView({block:"center"});
      }else{
        window.scrollTo(0,0);
        $("#lessonQuery").focus({preventScroll:true});
      }
    },
    section(t,id){
      const el=document.getElementById(id);if(!el)return;
      el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"start"});
    },
    completeLesson(t,id){
      const f=findLesson(id);if(!f)return;
      if(!state.done[id]){state.done[id]=1;stamp("done",id);touch(false);}
      if(f.next?.m===f.m)actions.openLesson(t,f.next.l.id);else actions.startQuiz(t,f.m.id);
    },
    toggleDone(t,id){
      if(state.done[id])delete state.done[id];else state.done[id]=1;
      stamp("done",id);touch(false);
      $("#finishLesson").innerHTML=lessonActions(findLesson(id));
      const current=$(".syllabus [aria-current]");
      if(current)current.textContent=findLesson(id).l.t+(state.done[id]?" ✓":"");
      $("#finishLesson [data-act=toggleDone]").focus({preventScroll:true});
    },
    startQuiz: function (t, id) { var m = C.modules.filter(function (x) { return x.id === id; })[0]; if (!m) return; ui.moduleId = id; ui.lessonId = null; ui.quiz = { m: m, order: shuffle(m.quiz.map(function (_, i) { return i; })), opts: m.quiz.map(function (it) { return shuffle(it.a.map(function (_, i) { return i; })); }), i: 0, score: 0, picked: null }; renderLearn(); window.scrollTo(0, 0); },
    pick(t,id){
      const q=ui.quiz;
      if(!q || q.picked!=null)return;
      q.picked=+id;
      const item=q.m.quiz[q.order[q.i]];
      reviewLab.record(item,q.picked);
      if(q.picked===item.c)q.score++;
      else (q.missed??=new Set()).add(moduleReview[q.m.id][q.order[q.i]]);
      renderLearn(); $("#view-learn .fb").focus();
    },
    quizNext: function () { var q = ui.quiz; if (!q) return; q.i++; q.picked = null; if (q.i >= q.order.length) { var prev = state.quiz[q.m.id]; if (prev == null || q.score > prev) { state.quiz[q.m.id] = q.score; touch(false); } } renderLearn(); window.scrollTo(0, 0); },
    lqPick: function (t, id) {
      var parts = id.split(":"), qi = +parts[0], i = +parts[1], lq = ui.lq; if (!lq || lq.picks[qi] != null) return;
      lq.picks[qi] = i;
      var Q = window.LESSON_QUIZ[lq.id], n = Object.keys(lq.picks).length;
      reviewLab.record(Q[qi],i);
      remember("check."+lq.id,n===Q.length?null:{version:JSON.stringify(Q),picks:lq.picks,order:lq.order});
      if (n === Q.length) {
        var right = Q.filter(function (it, k) { return lq.picks[k] === it.c; }).length;
        if (state.lq[lq.id] == null || right > state.lq[lq.id]) state.lq[lq.id] = right;
        touch(false);
      }
      const lesson=findLesson(lq.id).l;
      $("#lq").outerHTML=lessonQuizHtml(lesson);
      if(n===Q.length)updateBest(lesson);
      const feedback=$("#lessonFeedback"+qi);
      feedback.focus({preventScroll:true});
      if(feedback.getBoundingClientRect().bottom>innerHeight-90 || feedback.getBoundingClientRect().top<70)
        feedback.scrollIntoView({block:"center"});
    },
    lqReset(){
      remember("check."+ui.lessonId,null);
      ui.lq=null;$("#lq").outerHTML=lessonQuizHtml(findLesson(ui.lessonId).l);
      actions.section(null,"lq");
    },
    closeQuiz: function () { ui.quiz = null; renderLearn(); window.scrollTo(0, 0); },
    askCoach: function (t, id) { if(!window.claude?.use){go("coach");return;} var f = findLesson(id); if (!f) return; ui.pendingAsk = 'Explain the lesson "' + f.l.t + '" from module ' + f.m.n + " in a different way from a textbook, with one concrete example on a catamaran in Dalmatia, then ask me two questions to check I understood."; go("coach"); },
    tool: function (t, id) { ui.tool = id; ui.drill = null; renderPractice(); },
    pause(){if(!sim||sim.replaying||sim.done)return;sim.paused=!sim.paused;$("#pauseSim").textContent=sim.paused?"Resume":"Pause";},
    full(){const wrap=$(".simwrap");const open=wrap.classList.toggle("focusmap");$("#focusSim").textContent=open?"Exit":"Full screen";wrap.scrollTop=0;},
    replay(){if(!sim||!sim.history.length)return;sim.replaying=!sim.replaying;sim.timer=0;sim.playIndex=0;sim.paused=!sim.done;$("#pauseSim").textContent=sim.paused?"Resume":"Pause";$("#reviewRun").textContent=sim.replaying?"End replay":"Replay";},
    simReset(t,id){
      if(!sim)return;
      const mode=+$("#scenario").value,wind=id==="scenario"?(mode===2?8:0):sim.wind,raf=sim.raf;
      sim=simFresh(wind);sim.raf=raf;sim.mode=mode;
      if(mode===1){sim.x=170;sim.th=Math.PI;if($("#scenario").hasAttribute("data-guided"))sim.y=104;}
      if(mode===4){sim.x=230;sim.th=-Math.PI/2;}
      $("#wind").value=wind;$("#windv").textContent=wind;$("#pauseSim").textContent="Pause";$("#reviewRun").textContent="Replay";
      $$(".eng button").forEach(b=>b.classList.toggle("on",b.dataset.v==="0"));
    },
    drillPick: function (t, id) { var d = ui.drill; if (!d || d.picked != null) return; d.picked = +id; if (d.picked === C[d.kind][d.order[d.i]].c) d.score++; toolDrill($("#tool")); $("#tool .fb").focus(); },
    drillNext: function () { var d = ui.drill; if (!d) return; d.i++; d.picked = null; if (d.i >= d.order.length) { var prev = state.drills[d.kind]; if (prev == null || d.score > prev) { state.drills[d.kind] = d.score; touch(false); } } toolDrill($("#tool")); },
    drillAgain: function () { ui.drill = null; toolDrill($("#tool")); },
    editLog: function (t, id) {
      var entry = state.log.find(function (e) { return e.id === id; });
      if (!entry) return;
      ui.editLog = id; ui.editVersion = entry.editedAt || 0; ui.editSnap = JSON.parse(JSON.stringify(entry)); renderLogbook(); $("#lgRoute").focus();
    },
    cancelEdit: function () { ui.editLog = null; ui.editSnap = null; renderLogbook(); },
    delLog: function (t, id) {
      // The first tap only relabels this button, so a trip being typed in the form above is kept.
      if (ui.pendingDel !== id) {
        $$('[data-act="delLog"]').forEach(function (b) { b.textContent = "Delete"; b.classList.remove("danger"); });
        ui.pendingDel = id; t.textContent = "Tap again to delete"; t.classList.add("danger"); return;
      }
      ui.pendingDel = null; state.log = state.log.filter(function (e) { return e.id !== id; }); state.gone[id] = Date.now();
      var form = $("#logForm");
      if (ui.editLog === id) { ui.editLog = null; ui.editSnap = null; touch(); return; }
      if (form && (form.dataset.dirty || ui.editLog)) {
        // Keep the half-filled form: save, then remove just this row and refresh the totals line.
        touch(false); var row = t.closest(".entry"); if (row) row.remove();
        $(".logTotals").innerHTML = logTotals(totals());
      } else touch();
    },
    quick: function (t) { sendCoach(t.textContent); },
    saveOffline: function () { saveOffline(); },
    gloss: function (t, id) { showGloss(+id, t); },
    glClose: function () { $("#gl").close(); },
    words: function () { ui.words = true; renderLearn(); window.scrollTo(0, 0); },
    closeWords: function () { ui.words = false; renderLearn(); window.scrollTo(0, 0); },
    copyProgress: function () {
      var code = JSON.stringify(state), msg = $("#cpMsg"), box = $("#impIn");
      function fallback() { box.value = code; box.focus(); box.select(); msg.textContent = "Selected below. Copy it with your device's copy command."; }
      try { navigator.clipboard.writeText(code).then(function () { msg.textContent = "Copied. Paste it into the other copy of the app."; }, fallback); } catch (e) { fallback(); }
    },
    importProgress: function () {
      var raw = ($("#impIn").value || "").trim(), msg = $("#impMsg"), data;
      if ($("#logForm").dataset.dirty || ui.editLog) {
        msg.textContent = "Finish the trip you’re editing first, then paste the code again."; return;
      }
      try { data = JSON.parse(raw); } catch (e) { data = null; }
      if (!data || typeof data !== "object" || !object(data.done) || !Array.isArray(data.log) || (data.v != null && data.v !== 1 && data.v !== 2)) { msg.textContent = "That is not a progress code. Copy it again from the other device."; return; }
      var errors = {}; data = normalize(data, errors);
      // These values survive normalization intact. Reject inconsistent imports without repeatedly
      // archiving an otherwise readable local trip that the owner can correct in the form.
      if (errors.invalid || data.log.some(function (item) {
        return (item.qualDays || 0) > (item.days || 0) || (item.lwl && item.loa && item.lwl > item.loa) ||
          Object.values(item.ft || {}).some(function (time) { return time > (item.editedAt || 0); });
      })) { msg.textContent = "Invalid progress code. Check the trip details, scores and course IDs. Nothing was imported."; return; }
      var future = data.log.filter(function (e) { return e.date != null && (!calendarDate(e.date) || e.date > localDate()); });
      if (future.length) { msg.textContent = "This code has " + future.length + (future.length === 1 ? " trip" : " trips") + " with a future or unreadable date. Fix the date on the other device, then copy the code again."; return; }
      var before = lessonsDone(), logs = state.log.length;
      state = merge(state, data); touch(); $("#impIn").value = "";
      var m2 = $("#impMsg"); if (m2) m2.textContent = "Combined. Lessons reviewed: " + before + " → " + lessonsDone() + ". Logbook entries: " + logs + " → " + state.log.length + ".";
    }
  };

  document.addEventListener("click", function (e) {
    var eng = e.target.closest("[data-eng]"); if (eng) { setEngine(eng.dataset.eng, +eng.dataset.v); return; }
    if(e.target.closest("a[href^='#']"))position();
    var tab = e.target.closest(".tabs a"); if (tab && tab.dataset.tab === ui.view) { e.preventDefault(); ui.lessonId = null; ui.quiz = null; ui.words = false; render(); window.scrollTo(0, 0); return; }
    var t = e.target.closest("[data-act]"); if (!t) return;
    var fn = actions[t.dataset.act]; if (fn) { e.preventDefault(); fn(t, t.dataset.id); }
  });
  document.addEventListener("change", function (e) {
    if(e.target.id==="lessonFilter") return updateModules();
    var t = e.target, k = t.dataset && t.dataset.chg; if (!k) return;
    if (k === "track") {
      state.track = t.value; state.t.track = Math.max(Date.now(), (state.t.track || 0) + 1);
      ui.openPhase = {}; if(ui.lessonFilter==="all")ui.lessonFilter=""; touch(); $("select[data-chg=track]",$("#view-"+ui.view)).focus(); return;
    }
    var bagName = { step: "steps", knot: "knots", practical: "practical" }[k];
    if (!bagName) return;
    var bag = state[bagName];
    if (t.checked) bag[t.dataset.id] = 1; else delete bag[t.dataset.id];
    stamp(bagName, t.dataset.id);
    touch(k === "step");
    if (k === "knot") { var lab = $("#tool .lab.num"); if (lab) lab.textContent = C.knots.filter(function (x) { return state.knots[x.id]; }).length + " of " + C.knots.length + " learned"; }
  });
  document.addEventListener("input", function (e) {
    if (e.target.form && e.target.form.id === "logForm") e.target.form.dataset.dirty = "1";
    var id = e.target.id;
    if (id === "ang") drawDial(+e.target.value);
    else if (id === "wind") { if (sim) sim.wind = +e.target.value; $("#windv").textContent = e.target.value; }
    else if (id && id.indexOf("md") === 0) mayday();
    else if (id === "fuRoute") { $("#fuNm").value = e.target.value; fuel(); }
    else if (id === "fuNm") { $("#fuRoute").value = ""; fuel(); }
    else if (id && id.indexOf("fu") === 0) fuel();
    else if (id === "glQ") { var qv = e.target.value.trim().toLowerCase(); $$("#wordList .word").forEach(function (d) { d.hidden = qv && d.dataset.k.indexOf(qv) < 0 && d.textContent.toLowerCase().indexOf(qv) < 0; }); }
  });
  document.addEventListener("toggle", function (e) {
    var d = e.target; if (!d.dataset) return;
    if (d.dataset.phase) ui.openPhase[d.dataset.phase] = d.open;
    else if (d.dataset.mod && d.open && d.isConnected && !ui.lessonQuery && (!ui.lessonFilter||ui.lessonFilter==="all")) ui.moduleId = d.dataset.mod;
  }, true);
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "askForm") return sendCoach($("#askIn").value);
    if (e.target.id !== "logForm") return;
    var err = $("#lgErr"), date = $("#lgDate").value;
    var inputs = ["lgNm","lgDays","lgNight","lgBerths","lgLwl","lgLoa","lgQualDays","lgPlanned"];
    function invalid(id,message){const field=$("#"+id);if(field.closest("details"))field.closest("details").open=true;err.textContent=message;field.setAttribute("aria-describedby","lgErr");field.focus();field.setCustomValidity(message);field.reportValidity();field.setCustomValidity("");}
    const bad=inputs.find(id=>!$("#"+id).validity.valid);
    if(bad){
      return invalid(bad,$("#"+bad).validationMessage);
    }
    var nm = num($("#lgNm").value), days = num($("#lgDays").value), berths = num($("#lgBerths").value);
    if (!nm && !days && !berths) { err.textContent = "Enter miles, days or berths for this entry."; return; }
    var qualDays = num($("#lgQualDays").value), lwl = num($("#lgLwl").value), loa = num($("#lgLoa").value);
    if (!calendarDate(date)) return invalid("lgDate", "Enter a valid trip date.");
    if (date > localDate() || qualDays > days || (lwl && loa && lwl > loa)) {
      if(date>localDate())return invalid("lgDate","Use a past or current date.");
      if(qualDays>days)return invalid("lgQualDays","Qualifying days cannot exceed days aboard.");
      return invalid("lgLwl","Waterline length cannot exceed overall length.");
    }
    var original = ui.editLog && state.log.find(function (e) { return e.id === ui.editLog; });
    if (ui.editLog && (!original || (original.editedAt || 0) !== ui.editVersion)) {
      err.textContent = "This trip changed on another device. Cancel and reopen it to review the latest entry."; return;
    }
    var entry = normalEntry({
      id: original ? original.id : "e" + uniqueId(), editedAt: original ? Math.max(Date.now(), ui.editVersion + 1) : 0, date: date, route: $("#lgRoute").value.trim().slice(0, 120), nm: nm, days: days,
      night: num($("#lgNight").value), role: $("#lgRole").value, boat: $("#lgBoat").value, note: $("#lgNote").value.trim().slice(0, 240),
      passage: $("#lgPass").checked, berths: berths, seagoing: $("#lgSeagoing").checked, lwl: lwl, loa: loa,
      qualDays: qualDays, tidal: $("#lgTidal").checked, plannedNm: num($("#lgPlanned").value), overnight: $("#lgOvernight").checked
    });
    if (original) {
      // Apply only the fields you changed in the form (compared with the trip as it was when you opened it)
      // to the latest copy, so an edit that arrived from another device meanwhile is kept.
      var snap = ui.editSnap || original, now = entry.editedAt, merged = Object.assign({}, original), ft = {};
      LOG_FIELDS.forEach(function (k) {
        var t = fieldTime(original, k);
        if (JSON.stringify(entry[k]) !== JSON.stringify(snap[k])) { if (k in entry) merged[k] = entry[k]; else delete merged[k]; t = now; }
        if (t) ft[k] = t;
      });
      merged.editedAt = now; merged.ft = ft;
      if ((merged.qualDays || 0) > (merged.days || 0) || (merged.lwl && merged.loa && merged.lwl > merged.loa)) {
        err.textContent = "Another device changed this trip's days or lengths. Cancel and reopen it to review the latest entry."; return;
      }
      state.log[state.log.indexOf(original)] = merged;
    } else { state.log.push(entry);remember("draft",null); }
    ui.logged=true;
    ui.editLog = null; ui.editSnap = null; touch();
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.id === "askIn" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); return sendCoach(e.target.value); }
    if($("#panel").open)return;
    if(e.key==="Escape" && $(".focusmap"))actions.full();
    if((e.key==="Enter"||e.key===" ")&&e.target.dataset.act==="waypoint"){e.preventDefault();actions.waypoint(e.target,e.target.dataset.id);return;}
    if ($("#gl").open) return;
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("gl")) { e.preventDefault(); showGloss(+e.target.dataset.id, e.target); return; }
    if (!sim || e.ctrlKey || e.metaKey || e.altKey || e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var map = { q: ["p", 1], a: ["p", 0], z: ["p", -1], e: ["s", 1], d: ["s", 0], c: ["s", -1] }, m = map[e.key.toLowerCase()];
    if (m) setEngine(m[0], m[1]);
  });
  $("#gl").addEventListener("close", function () {
    if (glossaryOpener && glossaryOpener.isConnected) glossaryOpener.focus({ preventScroll: true });
    glossaryOpener = null;
  });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); if (ui.view === "coach" && ui.pendingAsk) { var q = ui.pendingAsk; ui.pendingAsk = null; sendCoach(q); } });

  if (window.claude && window.claude.hot && typeof window.claude.hot.snapshot === "function") {
    window.claude.hot.snapshot(function () { return { moduleId: ui.moduleId, lessonId: ui.lessonId, tool: ui.tool }; });
  }
  const theme=readAid("theme",null);if(["dark","light"].includes(theme))document.documentElement.dataset.theme=theme;
  if(location.hash==="#learn" && findLesson(readAid("last","")) && readAid("inLesson",false)){ui.lessonId=ui.restore=readAid("last","");}
  show(location.hash.slice(1)||"home",true);
  if (OFFLINE_OK) navigator.serviceWorker.addEventListener("controllerchange", function () { if (ui.view === "home") offlineStatus(); });
  if (OFFLINE_OK) {
    // A registration can succeed even if a missing asset subsequently prevents installation.
    function setupError() {
      setupFailed = true;
      if (ui.view === "home") offlineStatus();
    }
    navigator.serviceWorker.register("sw.js").then(function (registration) {
      function watchInstall() {
        var worker = registration.installing;
        if (worker) worker.addEventListener("statechange", function () {
          if (worker.state === "redundant" && !registration.active) setupError();
        });
      }
      registration.addEventListener("updatefound", watchInstall);
      watchInstall();
      if (!registration.installing && !registration.waiting && !registration.active) setupError();
    }).catch(setupError);
  }
  setTimeout(loadGraphics, 1500);
  if (startedDamaged) setSync(false, "Part of your saved progress on this device was damaged. Everything readable loaded. The original is kept separately when progress next saves.");
  initCloud();
})();
