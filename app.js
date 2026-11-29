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
  function blank() { return { v: 1, done: {}, quiz: {}, lq: {}, steps: {}, knots: {}, drills: {}, log: [], t: {}, gone: {}, updatedAt: 0 }; }
  function normalize(o) {
    var b = blank(); if (!o || typeof o !== "object") return b;
    ["done", "quiz", "lq", "steps", "knots", "drills", "t", "gone"].forEach(function (k) { if (o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) b[k] = o[k]; });
    if (Array.isArray(o.log)) b.log = o.log.filter(function (e) { return e && typeof e === "object"; });
    b.updatedAt = +o.updatedAt || 0; return b;
  }
  function loadLocal() { try { return normalize(JSON.parse(localStorage.getItem(LS_KEY))); } catch (e) { return blank(); } }
  /* Combine two copies of progress (this device and the cloud, or a pasted code) without losing work from either.
     Ticks use the most recent change per item (state.t), so an un-tick on one device is not undone by the other.
     Scores keep the best result. Logbook entries are joined by id; deleted ids are remembered in state.gone. */
  function merge(a, b) {
    a = normalize(a); b = normalize(b); var o = blank(), k;
    for (k in a.t) o.t[k] = a.t[k]; for (k in b.t) o.t[k] = Math.max(o.t[k] || 0, b.t[k]);
    for (k in a.gone) o.gone[k] = a.gone[k]; for (k in b.gone) o.gone[k] = Math.max(o.gone[k] || 0, b.gone[k]);
    ["done", "steps", "knots"].forEach(function (bag) {
      var keys = {}; for (k in a[bag]) keys[k] = 1; for (k in b[bag]) keys[k] = 1; for (k in a.t) if (k.indexOf(bag + ":") === 0) keys[k.slice(bag.length + 1)] = 1; for (k in b.t) if (k.indexOf(bag + ":") === 0) keys[k.slice(bag.length + 1)] = 1;
      for (k in keys) { var ta = a.t[bag + ":" + k] || 0, tb = b.t[bag + ":" + k] || 0; var on = ta === tb ? (a[bag][k] || b[bag][k]) : (tb > ta ? b[bag][k] : a[bag][k]); if (on) o[bag][k] = 1; }
    });
    ["quiz", "lq", "drills"].forEach(function (bag) { for (k in a[bag]) o[bag][k] = a[bag][k]; for (k in b[bag]) if (o[bag][k] == null || b[bag][k] > o[bag][k]) o[bag][k] = b[bag][k]; });
    var seen = {}; a.log.concat(b.log).forEach(function (e) { if (!e.id || seen[e.id] || o.gone[e.id]) return; seen[e.id] = 1; o.log.push(e); });
    o.updatedAt = Math.max(a.updatedAt, b.updatedAt); return o;
  }
  function stamp(bag, id) { state.t[bag + ":" + id] = Date.now(); }
  function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable: cloud copy still applies */ } }

  var state = loadLocal();
  var hot = (window.claude && window.claude.hot && window.claude.hot.data) || {};
  var ui = { view: "home", moduleId: hot.moduleId || null, lessonId: hot.lessonId || null, quiz: null, tool: hot.tool || "engines", drill: null, openPhase: {}, chat: [], busy: false, pendingDel: null };

  /* ---------- cloud sync ---------- */
  var docRef = null, saving = false, dirty = false, timer = null, cloudOn = false;
  function setSync(ok, text) { var s = $("#sync"); s.hidden = false; s.className = "sync" + (ok ? " ok" : ""); $("span", s).textContent = text; }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej({ code: "unavailable" }); }, ms); })]); }
  function queueCloud() { if (!cloudOn) return; dirty = true; clearTimeout(timer); timer = setTimeout(flush, 1200); }
  function flush() {
    if (!cloudOn || saving || !dirty) return;
    saving = true; dirty = false;
    docRef.set(JSON.parse(JSON.stringify(state))).then(function () {
      saving = false; setSync(true, "Synced"); if (dirty) flush();
    }, function (e) {
      saving = false;
      if (e && e.code === "unavailable") { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 6000); setSync(false, "Offline: saved here"); }
      else { cloudOn = false; setSync(false, "Saved on this device"); }
    });
  }
  function initCloud() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      var db = r[0], user = r[1]; if (!db || !user) return null;
      return user.id().then(function (id) {
        if (!id) return null;
        docRef = db.doc("data/users/" + id + "/progress");
        return withTimeout(docRef.get(), 10000);
      });
    }).then(function (snap) {
      if (!snap) return;
      cloudOn = true; applyRemote(snap);
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") pull(); });
    }).catch(function () { setSync(false, "Saved on this device"); });
  }
  function applyRemote(snap) {
    var remote = snap && snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null;
    var merged = remote ? merge(state, remote) : state, changed = JSON.stringify(merged) !== JSON.stringify(state);
    state = merged;
    if (changed) { saveLocal(); if (!ui.quiz && !(ui.lq && Object.keys(ui.lq.picks).length) && ui.view !== "coach") render(); }
    if (!remote || JSON.stringify(merged) !== JSON.stringify(normalize(remote))) { dirty = true; queueCloud(); } else setSync(true, "Synced");
  }
  function pull() {
    if (!cloudOn || !docRef || saving) return;
    withTimeout(docRef.get(), 10000).then(applyRemote, function () { /* offline: keep working locally */ });
  }
  function touch(rerender) { state.updatedAt = Date.now(); saveLocal(); queueCloud(); if (rerender !== false) render(); }

  /* ---------- derived ---------- */
  function allLessons() { var a = []; C.modules.forEach(function (m) { m.lessons.forEach(function (l) { a.push({ m: m, l: l }); }); }); return a; }
  function lessonsDone() { return allLessons().filter(function (x) { return state.done[x.l.id]; }).length; }
  function nextLesson() { var a = allLessons(); for (var i = 0; i < a.length; i++) if (!state.done[a[i].l.id]) return a[i]; return null; }
  function phaseDone(p) { return p.steps.filter(function (s) { return state.steps[s[0]]; }).length; }
  function currentPhaseIndex() { for (var i = 0; i < C.phases.length; i++) if (phaseDone(C.phases[i]) < C.phases[i].steps.length) return i; return C.phases.length; }
  function totals() {
    var t = { nm: 0, days: 0, skipper: 0, night: 0, passages: 0, sail: blank(), power: blank() };
    function blank() { return { nm: 0, days: 0, skipper: 0, night: 0, passages: 0 }; }
    state.log.forEach(function (e) {
      var b = isPower(e) ? t.power : t.sail;
      b.nm += num(e.nm); b.days += num(e.days); b.night += num(e.night);
      if (e.role === "skipper") b.skipper += num(e.days);
      if (e.passage && num(e.nm) >= 60) b.passages += 1;
      t.nm += num(e.nm); t.days += num(e.days); t.night += num(e.night);
      if (e.role === "skipper") t.skipper += num(e.days);
      if (e.passage && num(e.nm) >= 60) t.passages += 1;
    });
    return t;
  }
  function isPower(e) { return /power/i.test(e.boat || ""); }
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
    s += t(43.585, 16.78, "CROATIA", "pl big", "middle", 0, 16) + t(41.80, 15.62, "ITALY", "pl big", "middle") + t(41.87, 15.62, "GARGANO", "pl", "middle");
    s += t(43.31, 16.80, "BRAČ", "pl", "middle", 0, 3) + t(43.39, 16.18, "ŠOLTA", "pl", "end", -5, 3) + t(42.94, 16.95, "KORČULA", "pl", "middle", 0, 16) + t(42.76, 16.87, "LASTOVO", "pl", "middle", 0, 16) + t(42.12, 15.50, "TREMITI", "pl", "middle", 0, 14) + t(43.02, 15.755, "SVETAC", "pl", "middle", 0, -7);
    s += '<text class="wn" transform="translate(' + cp(42.30, 15.48).join(" ") + ') rotate(-68)">ADRIATIC SEA</text>';
    [[43.25, 15.72, "112"], [42.62, 16.05, "141"], [42.55, 16.70, "128"], [42.18, 16.60, "160"], [42.02, 16.95, "412"], [43.27, 16.15, "52"], [42.35, 15.95, "105"]].forEach(function (d) { s += t(d[0], d[1], d[2], "snd", "middle"); });
    var ro = cp(43.42, 15.60); s += '<g transform="translate(' + ro.join(" ") + ')"><circle class="rose" r="20"/><circle class="rose" r="13"/><path class="rose" d="M0 -24V24M-24 0H24"/><path d="M0 -20l3.2 9h-6.4z" class="nth"/><text class="pl" text-anchor="middle" y="-27">N</text></g>';
    var sb = cp(41.82, 16.62), nm = 10 / 60 * CH.k; s += '<g transform="translate(' + sb.join(" ") + ')"><path class="scl" d="M0 -4V0H' + nm.toFixed(1) + "V-4M" + (nm / 2).toFixed(1) + ' 0V-2.5"/><text class="pl" x="' + (nm / 2).toFixed(1) + '" y="-7" text-anchor="middle">10 NM</text></g>';
    LEGS.forEach(function (leg, i) { s += '<path class="crs' + (i < cur ? " made" : "") + '" d="' + cpath(leg, false) + '"/>'; });
    var off = [[13, 4, "start"], [13, 4, "start"], [-13, 4, "end"], [-13, 4, "end"], [13, 4, "start"], [13, 4, "start"]];
    WPT.forEach(function (w, i) {
      var p = cp(w[0], w[1]), st = i < cur ? " made" : i === here && cur < 6 ? " now" : "";
      if (st === " now") s += '<circle class="here" cx="' + p[0] + '" cy="' + p[1] + '" r="14"/>';
      s += '<circle class="wp' + st + '" cx="' + p[0] + '" cy="' + p[1] + '" r="8.5"/><text class="wpn' + st + '" x="' + p[0] + '" y="' + (p[1] + 3.5) + '" text-anchor="middle">' + i + "</text>";
      s += '<text class="wpl" x="' + Math.round(p[0] + off[i][0]) + '" y="' + Math.round(p[1] + off[i][1]) + '" text-anchor="' + off[i][2] + '">' + w[2].toUpperCase() + "</text>";
    });
    s += '<text class="nfn" x="' + (W - 8) + '" y="' + (H - 8) + '" text-anchor="end">SCHEMATIC, NOT FOR NAVIGATION</text></svg>';
    return s;
  }

  /* ---------- home view ---------- */
  var SHORT = ["Ground school", "First sails", "Courses", "Dalmatia", "Longer trips", "Owner"];
  function lessonNo(x) { return x.m.n + "." + (x.m.lessons.indexOf(x.l) + 1); }
  function renderHome() {
    var cur = currentPhaseIndex(), ci = Math.min(cur, 5), done = lessonsDone(), total = allLessons().length, nl = nextLesson(), ph = C.phases[ci], t = totals();
    var step = ph.steps.filter(function (x) { return !state.steps[x[0]]; })[0];
    var h = '<header class="hero"><img src="photos/m1l1.jpg" width="1200" height="800" alt="A catamaran seen from directly above, anchored in clear turquoise water" fetchpriority="high"><div class="hero-in"><h1 class="mast">Two Hulls</h1><p>Learn to skipper a catamaran, from your first lesson ashore to your own boat in Dalmatia and a crossing to Italy.</p></div></header>';
    h += '<div class="next">';
    if (nl) {
      h += '<p class="k">' + (done ? "Pick up where you left off" : "Start here") + '</p><h2>' + esc(nl.l.t) + '</h2><p class="note">Lesson ' + lessonNo(nl) + ", " + esc(nl.m.t) + ", " + nl.l.mins + ' minutes</p>';
      h += '<button class="btn go big" data-act="openLesson" data-id="' + nl.l.id + '">' + (done ? "Continue with lesson " + lessonNo(nl) : "Start lesson one") + "</button>";
    } else h += '<p class="k">Every lesson learned</p><h2>Fair winds</h2><p class="note">Keep your logbook growing on the water.</p>';
    h += '<div class="meter" role="img" aria-label="' + done + " of " + total + ' lessons learned"><i style="width:' + Math.round(done / total * 100) + '%"></i></div><p class="note">' + done + " of " + total + " lessons learned</p></div>";

    h += '<section class="voyage"><h2>Your voyage</h2><ol class="legs">';
    C.phases.forEach(function (p, i) { h += '<li class="' + (i < cur ? "done" : i === ci && cur < 6 ? "now" : "") + '"><span class="dot num">' + i + "</span><span>" + SHORT[i] + "</span></li>"; });
    h += "</ol>";
    h += cur > 5 ? "<p>All six waypoints made. You are a skipper.</p>" : "<p>You are at waypoint " + ci + ", <b>" + esc(ph.name.toLowerCase()) + "</b>, planned for " + esc(ph.when) + ".</p>" + (step ? '<p class="note">Next off the screen: ' + esc(step[1].replace(/^Power:\s*/, "")) + ".</p>" : "");
    h += '<a class="btn" href="#plan">Open the passage plan</a></section>';

    var coachLine = window.claude ? "Ask questions, or run a situation drill" : "Answers questions in the Claude copy of the app";
    var doors = [["learn", "Learn", total + " short lessons with photos, diagrams and a check after each", done + "/" + total, '<path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z"/>'],
      ["practice", "Practice", "Twin-engine simulator, night lights, who gives way, Mayday, fuel", "", '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'],
      ["logbook", "Logbook", "Record days on the water and track them against the plan", fmt(t.nm) + " nm", '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 8h6M9 12h6M9 16h3"/>'],
      ["coach", "Coach", coachLine, "", '<path d="M4 5h16v11H10l-4 4v-4H4z"/>']];
    h += '<nav class="doors" aria-label="Sections">';
    doors.forEach(function (d) { h += '<a href="#' + d[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + d[4] + '</svg><span><b>' + d[1] + "</b><small>" + d[2] + "</small></span>" + (d[3] ? '<em class="num">' + d[3] + "</em>" : "") + "</a>"; });
    h += '</nav><p class="note foot">This app teaches. It does not replace instruction on the water or the current rules.</p>';
    $("#view-home").innerHTML = h;
  }

  function renderPlan() {
    var cur = currentPhaseIndex(), t = totals(), done = lessonsDone(), total = allLessons().length;
    var h = '<div class="stack"><h1>Passage plan</h1><p class="lede">Six waypoints take you from never having sailed to skippering your own catamaran to Italy, 2026 to 2029. Courses make you legal. Time on the water makes you good.</p></div>';
    h += '<div class="chart pchart">' + chartSvg(cur) + "</div>";
    h += '<div class="figs"><div><b class="num">' + done + '<small>/' + total + '</small></b><span>lessons learned</span></div><div><b class="num">' + fmt(t.nm) + '</b><span>sea miles</span></div><div><b class="num">' + fmt(t.days) + '</b><span>days at sea</span></div></div>';

    var nl = nextLesson(), ph = C.phases[Math.min(cur, 5)], step = ph.steps.filter(function (s) { return !state.steps[s[0]]; })[0];
    h += '<div class="card key"><span class="lab">Next on the plan</span>';
    if (nl) h += '<div class="stack"><h3>' + esc(nl.l.t) + '</h3><p class="note">Lesson ' + lessonNo(nl) + ", " + esc(nl.m.t) + ", " + nl.l.mins + ' minutes</p></div><div class="row"><button class="btn go" data-act="openLesson" data-id="' + nl.l.id + '">' + (done ? "Continue learning" : "Start lesson one") + "</button></div>";
    if (step) h += '<p class="note"><b>Then, off the screen:</b> ' + esc(step[1]) + ".</p>";
    if (!nl && !step) h += "<p>Every lesson and every waypoint is done. Fair winds.</p>";
    h += "</div>";

    h += '<div class="stack"><h2>Waypoints</h2><p class="note">Tick each step as you do it. Steps tagged Power are for power catamarans.</p><ol class="route">';
    C.phases.forEach(function (p, i) {
      var d = phaseDone(p), open = ui.openPhase[p.id] != null ? ui.openPhase[p.id] : i === cur;
      h += '<li class="leg' + (i < cur ? " done" : i === cur ? " now" : "") + '"><span class="node num" aria-hidden="true">' + i + '</span><details class="phase" data-phase="' + p.id + '"' + (open ? " open" : "") + '><summary><span class="wpt">Waypoint ' + i + ", " + esc(WPT[i][2]) + "</span><h3>" + esc(p.name) + '</h3><span class="pct num">' + d + "/" + p.steps.length + '</span><span class="when">' + esc(p.when) + ". " + esc(p.where) + '</span></summary><div class="in"><p>' + esc(p.why) + '</p><ul class="checks">';
      p.steps.forEach(function (s) { var pw = s[2] === "power", tx = pw ? s[1].replace(/^Power:\s*(.)/, function (m, c) { return c.toUpperCase(); }) : s[1]; h += '<li' + (pw ? ' class="pw"' : "") + '><label><input type="checkbox" data-chg="step" data-id="' + s[0] + '"' + (state.steps[s[0]] ? " checked" : "") + "><span>" + (pw ? '<span class="tag pw">Power</span> ' : "") + esc(tx) + "</span></label></li>"; });
      h += "</ul>";
      if (p.target) h += '<p class="note"><span class="lab">Logbook by the end</span><br>' + p.target.days + " days, " + p.target.nm.toLocaleString("en-US") + " nm" + (p.target.night ? ", " + p.target.night + " night hours" : "") + "</p>";
      h += "</div></details></li>";
    });
    h += "</ol></div>";

    h += '<div class="card"><h3>What the law asks for</h3><p>To be in charge of a boat in Croatia you need two things: a skipper certificate that Croatia\'s Ministry of the Sea recognises, <b>and</b> a certificate to use the boat\'s VHF radio. For a power cat, the certificate must cover power boats. To go on to Italy, it must also allow trips between countries.</p><div class="tblwrap"><table><thead><tr><th>Certificate</th><th>Croatia</th><th>To Italy</th></tr></thead><tbody>';
    C.licences.forEach(function (r) { h += "<tr><td>" + (r[3] === "power" ? '<span class="tag pw">Power</span> ' : "") + esc(r[0]).replace(/(\d) (m|GT)\b/g, "$1&nbsp;$2") + "</td><td>" + esc(r[1]).replace(/(\d) (m|GT)\b/g, "$1&nbsp;$2") + '</td><td class="' + (r[2] === "Yes" ? "yes" : r[2] === "No" ? "no" : "maybe") + '">' + r[2] + "</td></tr>"; });
    h += '</tbody></table></div><p class="note">GT (gross tonnage) measures the space inside a boat. Catamarans are roomy: cats over about 42 feet can be over 30 GT, the limit of Croatia\'s own basic licence. Choose the boat and the certificate together.</p><p class="note">US powerboat certificates are not named in Croatia\'s table. Before relying on a power IPC, confirm with the charter company and the harbourmaster.</p><p class="verify">Read from the ministry table filed May 2026. Croatia announced a licence reform in June 2026 with compulsory practical training, so confirm at the harbourmaster\'s office before you rely on any row.</p></div>';

    h += '<div class="card"><h3>American or British certificates?</h3><p>Start with the <b>ASA</b> (American Sailing Association). Its courses, numbered 101, 103, 104 and 114, are easy to book in the US. They lead to the IPC, a certificate that Croatian boat-rental companies accept. Once you are spending seasons in Croatia, add courses from the British <b>RYA</b> (Royal Yachting Association) there. Its top qualification, the <b>Yachtmaster</b>, is the one European insurers and examiners know best, and it is this plan\'s measure of "expert".</p><p>For power cats the same pattern works: <b>US Powerboating</b> courses at home (they lead to a power IPC from US Sailing, which sits alongside your ASA IPC for sail), then the RYA\'s motor cruising courses in Croatia. Lesson 10.6 has both routes.</p></div>';

    h += '<div class="card"><h3>What "expert" means here</h3><p>The sailing experience the RYA requires before it will test you for its Yachtmaster Offshore qualification: <b>2,500 nautical miles sailed, 50 days aboard, 5 days as skipper, and 5 trips longer than 60 nautical miles</b>, two of them overnight and two as skipper. (A nautical mile is 1,852 metres, a little longer than a road mile.) The Logbook tab adds up your progress.</p><div class="row"><a class="btn" href="#logbook">Open the logbook</a></div></div>';

    h += '<div class="card"><h3>Sources</h3><ul class="src">';
    C.sources.forEach(function (s) { h += '<li><a href="' + esc(s[1]) + '">' + esc(s[0]) + "</a></li>"; });
    h += '</ul><p class="note">Checked November 2026. This app teaches; it does not replace instruction on the water or the current regulations.</p></div>';
    $("#view-plan").innerHTML = h; glossify($("#view-plan"));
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
      (at[i] || []).forEach(function (fg) { out.push('<figure class="fig">' + fg.svg + "<figcaption>" + esc(fg.cap) + "</figcaption></figure>"); });
      if (i < blocks.length) out.push(blocks[i]);
    }
    return out.join("");
  }
  function lessonQuizHtml(l) {
    var Q = window.LESSON_QUIZ && window.LESSON_QUIZ[l.id]; if (!Q) return "";
    if (!ui.lq || ui.lq.id !== l.id) ui.lq = { id: l.id, picks: {}, order: Q.map(function (it) { return shuffle(it.a.map(function (_, i) { return i; })); }) };
    var lq = ui.lq, answered = 0, right = 0;
    var h = '<div class="card lq" id="lq"><span class="lab">Check this lesson · 3 questions</span>';
    Q.forEach(function (it, qi) {
      var p = lq.picks[qi];
      if (p != null) { answered++; if (p === it.c) right++; }
      h += '<div class="stack"><p class="qn">' + (qi + 1) + ". " + esc(it.q) + '</p><div class="opts">';
      lq.order[qi].forEach(function (i) {
        var cls = "opt"; if (p != null) { if (i === it.c) cls += " right"; else if (i === p) cls += " wrong"; }
        h += '<button class="' + cls + '" data-act="lqPick" data-id="' + qi + ":" + i + '"' + (p != null ? " disabled" : "") + ">" + esc(it.a[i]) + "</button>";
      });
      h += "</div>";
      if (p != null) h += '<div class="fb"><b class="' + (p === it.c ? "r" : "x") + '">' + (p === it.c ? "Correct." : "Not quite.") + "</b> " + esc(it.why) + "</div>";
      h += "</div>";
    });
    if (answered === Q.length) h += '<div class="row"><b class="num">' + right + " of " + Q.length + "</b><span>" + (right >= 2 ? "Passed. Lesson marked as learned." : "Two of three is a pass. Reread and try again.") + '</span><button class="btn sm" data-act="lqReset">Try again</button></div>';
    else if (state.lq[l.id] != null) h += '<p class="note num">Best so far: ' + state.lq[l.id] + " of " + Q.length + "</p>";
    return h + "</div>";
  }

  function renderLearn() {
    var v = $("#view-learn");
    if (ui.words) return renderWords(v);
    if (ui.quiz) return renderQuiz(v);
    var f = ui.lessonId && findLesson(ui.lessonId);
    if (f) {
      var h = '<div class="lesson"><button class="link" data-act="closeLesson">← Module ' + f.m.n + ", " + esc(f.m.t) + '</button><div class="stack"><span class="lab">Lesson ' + (f.m.lessons.indexOf(f.l) + 1) + " of " + f.m.lessons.length + " · " + f.l.mins + ' min</span><h1>' + esc(f.l.t) + '</h1></div><div class="body">' + bodyHtml(f.l) + "</div>";
      h += '<div class="drill"><span class="lab">Practice task</span><p>' + esc(f.l.drill) + "</p></div>";
      if (f.l.verify) h += '<p class="verify">' + esc(f.l.verify) + "</p>";
      h += lessonQuizHtml(f.l);
      h += '<div class="row"><button class="btn' + (state.done[f.l.id] ? "" : " go") + '" data-act="toggleDone" data-id="' + f.l.id + '">' + (state.done[f.l.id] ? "Learned ✓ (undo)" : "Mark as learned") + "</button>";
      if (f.next && f.next.m === f.m) h += '<button class="btn" data-act="openLesson" data-id="' + f.next.l.id + '">Next lesson →</button>';
      else h += '<button class="btn" data-act="startQuiz" data-id="' + f.m.id + '">Take the module check →</button>';
      h += '</div><div class="row"><button class="link" data-act="askCoach" data-id="' + f.l.id + '">Ask the coach to explain this another way</button></div></div>';
      v.innerHTML = h; glossify(v); return;
    }
    var out = '<div class="stack"><span class="lab">Ground school</span><h1>' + C.modules.length + ' modules, ' + allLessons().length + ' short lessons</h1><p class="lede">Read each lesson and its diagrams, answer the three questions at the end, and do its practice task when you are next on a boat. Every module ends with a longer check: 80% correct is a pass. Tap any underlined word to see what it means.</p><div class="row"><button class="btn sm" data-act="words">Words A–Z: every term explained</button></div><p class="lede" hidden></p></div>';
    C.modules.forEach(function (m) {
      var d = m.lessons.filter(function (l) { return state.done[l.id]; }).length, sc = state.quiz[m.id];
      var open = ui.moduleId === m.id || (!ui.moduleId && nextLesson() && nextLesson().m === m);
      out += '<details class="mod" data-mod="' + m.id + '"' + (open ? " open" : "") + '><summary><span class="snd num">' + m.n + "</span><h3>" + esc(m.t) + '</h3><span class="pct num">' + d + "/" + m.lessons.length + (quizPassed(m) ? " ✓" : "") + '</span><span class="sub">' + esc(m.sub) + '</span></summary><div class="in"><ul class="les">';
      m.lessons.forEach(function (l) { out += '<li><button data-act="openLesson" data-id="' + l.id + '"><span class="tick' + (state.done[l.id] ? " on" : "") + '"></span><span class="t">' + esc(l.t) + '</span><span class="m num">' + (state.lq[l.id] != null ? state.lq[l.id] + "/3 · " : "") + l.mins + " min</span></button></li>"; });
      out += '</ul><div class="row"><button class="btn sm' + (d === m.lessons.length && !quizPassed(m) ? " go" : "") + '" data-act="startQuiz" data-id="' + m.id + '">' + (sc == null ? "Take the check" : "Retake the check") + "</button>" + (sc != null ? '<span class="note num">Best score ' + sc + "/" + m.quiz.length + (quizPassed(m) ? ", passed" : ", not yet a pass") + "</span>" : "") + "</div></div></details>";
    });
    v.innerHTML = out;
  }

  function renderQuiz(v) {
    var q = ui.quiz, m = q.m;
    if (q.i >= q.order.length) {
      var pass = q.score / q.order.length >= 0.8;
      v.innerHTML = '<div class="stack"><span class="lab">Module ' + m.n + " check</span><h1>" + q.score + " out of " + q.order.length + "</h1><p class=\"lede\">" + (pass ? "That is a pass. The knowledge is there; the drills on the water make it stick." : "Not a pass yet. Reread the lessons you hesitated on and try again. The questions are reshuffled each time.") + '</p><div class="row"><button class="btn go" data-act="closeQuiz">Back to modules</button><button class="btn" data-act="startQuiz" data-id="' + m.id + '">Try again</button></div></div>';
      return;
    }
    var item = m.quiz[q.order[q.i]];
    var h = '<div class="stack"><button class="link" data-act="closeQuiz">← Leave the check</button><span class="lab">Module ' + m.n + " check · question " + (q.i + 1) + " of " + q.order.length + '</span><div class="prog"><i style="width:' + (q.i / q.order.length * 100) + '%"></i></div><h2>' + esc(item.q) + '</h2></div><div class="opts">';
    q.opts[q.order[q.i]].forEach(function (i) {
      var a = item.a[i], cls = "opt"; if (q.picked != null) { if (i === item.c) cls += " right"; else if (i === q.picked) cls += " wrong"; }
      h += '<button class="' + cls + '" data-act="pick" data-id="' + i + '"' + (q.picked != null ? " disabled" : "") + ">" + esc(a) + "</button>";
    });
    h += "</div>";
    if (q.picked != null) h += '<div class="fb"><b class="' + (q.picked === item.c ? "r" : "x") + '">' + (q.picked === item.c ? "Correct." : "Not quite.") + "</b> " + esc(item.why) + '</div><div class="row"><button class="btn go" data-act="quizNext">' + (q.i + 1 < q.order.length ? "Next question" : "See the result") + "</button></div>";
    v.innerHTML = h;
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
  function showGloss(i) {
    var g = GL[i]; if (!g) return;
    $("#glT").textContent = g.t; $("#glD").textContent = g.d;
    $("#glL").textContent = /^\d/.test(g.l) ? "Taught in lesson " + g.l : "Explained on the Plan page";
    $("#gl").hidden = false;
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
    stopSim();
    var h = '<div class="stack"><span class="lab">Practice</span><h1>Drills you can do ashore</h1></div><div class="chips" role="tablist">';
    TOOLS.forEach(function (t) { h += '<button class="chip' + (ui.tool === t[0] ? " on" : "") + '" data-act="tool" data-id="' + t[0] + '">' + t[1] + "</button>"; });
    h += '</div><div id="tool"></div>';
    $("#view-practice").innerHTML = h;
    var box = $("#tool");
    if (ui.tool === "engines") toolEngines(box);
    else if (ui.tool === "sail") toolSail(box);
    else if (ui.tool === "giveway" || ui.tool === "lights") toolDrill(box);
    else if (ui.tool === "knots") toolKnots(box);
    else if (ui.tool === "fuel") toolFuel(box);
    else toolMayday(box);
  }

  /* twin-engine berthing simulator */
  var sim = null;
  var BERTH = { x: 170, quay: 40, L: 76, B: 42, others: [46, 108, 232, 294] };
  function toolEngines(box) {
    var best = state.drills.berths || 0;
    box.innerHTML = '<div class="card simwrap"><h3>Back her in, stern to the quay</h3><canvas id="sim" width="680" height="640" aria-label="Top-down berthing simulator"></canvas><div class="simmsg" id="simmsg" aria-live="polite"></div><div class="eng"><div class="col p"><span>PORT ENGINE</span><div><button data-eng="p" data-v="-1">Astern</button><button data-eng="p" data-v="0" class="on">Neutral</button><button data-eng="p" data-v="1">Ahead</button></div></div><div class="col s"><span>STARBOARD ENGINE</span><div><button data-eng="s" data-v="-1">Astern</button><button data-eng="s" data-v="0" class="on">Neutral</button><button data-eng="s" data-v="1">Ahead</button></div></div></div><div class="field" style="max-width:400px;width:100%;align-self:center"><label class="lab" for="wind">Crosswind from the left: <span id="windv">0</span> knots</label><input type="range" id="wind" min="0" max="20" step="1" value="0"></div><div class="row" style="justify-content:center"><button class="btn sm" data-act="simReset">Start again</button><span class="note num" id="berths">Clean berths: ' + best + '</span></div><p class="note">A cat steers with its engines, not its wheel. Put the stern in the marked berth between the moored boats, slowly. Engines stay in gear until you change them, like real levers. Port engine ahead pushes the bow to starboard. Once the stern faces the quay, the controls feel reversed: that confusion is the lesson. Keyboard: Q A Z for port, E D C for starboard.</p></div>';
    startSim($("#sim"));
  }
  function simFresh(wind) { return { x: 110, y: 250, th: Math.PI / 2, u: 0, v: 0, r: 0, p: 0, s: 0, wind: wind || 0, bumps: 0, done: false, msg: "", last: 0 }; }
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
    if (!sim || sim.done) return; sim[side] = v;
    $$('.eng [data-eng="' + side + '"]').forEach(function (b) { b.classList.toggle("on", +b.dataset.v === v); });
  }
  function simStep(dt) {
    var s = sim, eff = function (e) { return e > 0 ? 1 : e < 0 ? -0.7 : 0; }, fp = eff(s.p), fs = eff(s.s);
    var bx = Math.sin(s.th), by = -Math.cos(s.th), sx = Math.cos(s.th), sy = Math.sin(s.th);
    var aw = s.wind * 0.9, wSurge = aw * bx * 0.3, wSway = aw * sx;
    var px = s.x, py = s.y, pth = s.th;
    s.u += (20 * (fp + fs) + wSurge - 0.9 * s.u) * dt;
    s.v += (wSway - 1.5 * s.v) * dt;
    s.r += (0.41 * (fp - fs) + 0.012 * wSway - 1.6 * s.r) * dt;
    s.th += s.r * dt;
    s.x += (s.u * bx + s.v * sx) * dt; s.y += (s.u * by + s.v * sy) * dt;
    if (hits(s)) {
      var hard = Math.abs(s.u) + Math.abs(s.v) > 9;
      s.x = px; s.y = py; s.th = pth; s.u = 0; s.v = 0; s.r = 0;
      if (hard) { s.bumps++; s.msg = "Contact. Never approach faster than you are willing to hit."; }
    }
    var dth = Math.abs(((s.th - Math.PI) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    var sternY = s.y - BERTH.L / 2;
    if (!s.done && Math.abs(s.x - BERTH.x) < 13 && sternY < BERTH.quay + 12 && dth < 0.17 && Math.abs(s.u) < 7) {
      s.done = true; s.p = 0; s.s = 0; s.u = 0; s.v = 0; s.r = 0;
      if (s.bumps === 0) { state.drills.berths = (state.drills.berths || 0) + 1; touch(false); var b = $("#berths"); if (b) b.textContent = "Clean berths: " + state.drills.berths; s.msg = "Made fast, no contact. Now add wind."; }
      else s.msg = "Made fast, with " + s.bumps + (s.bumps === 1 ? " bump" : " bumps") + ". Try for a clean one.";
      $$(".eng button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "0"); });
    }
  }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function drawCat(ctx, col, portCol, stbdCol, deck) {
    var hl = BERTH.L / 2;
    ctx.fillStyle = deck; ctx.fillRect(-13, -12, 26, 40);
    ctx.fillStyle = col;
    [-16, 16].forEach(function (hx) { ctx.beginPath(); ctx.moveTo(hx, -hl); ctx.quadraticCurveTo(hx + 6, -hl + 16, hx + 5, hl); ctx.lineTo(hx - 5, hl); ctx.quadraticCurveTo(hx - 6, -hl + 16, hx, -hl); ctx.fill(); });
    if (portCol) { ctx.fillStyle = portCol; ctx.fillRect(-21, hl - 8, 10, 6); ctx.fillStyle = stbdCol; ctx.fillRect(11, hl - 8, 10, 6); }
  }
  function simDraw(ctx, col) {
    var s = sim; ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 340, 320);
    ctx.fillStyle = col.shoal; ctx.fillRect(0, 0, 340, 320);
    ctx.fillStyle = col.land; ctx.fillRect(0, 0, 340, BERTH.quay); ctx.strokeStyle = col.ink2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, BERTH.quay); ctx.lineTo(340, BERTH.quay); ctx.stroke();
    ctx.fillStyle = col.ink2; ctx.font = "600 10px 'Barlow Condensed', sans-serif"; ctx.fillText("QUAY", 8, 24);
    for (var bx = 20; bx < 340; bx += 31) { ctx.fillRect(bx, BERTH.quay - 6, 4, 4); }
    BERTH.others.forEach(function (ox) { ctx.save(); ctx.translate(ox, BERTH.quay + 4 + BERTH.L / 2); ctx.rotate(Math.PI); drawCat(ctx, col.ink2, null, null, col.line); ctx.restore(); });
    ctx.setLineDash([5, 4]); ctx.strokeStyle = col.magenta; ctx.lineWidth = 1.5; ctx.strokeRect(BERTH.x - 24, BERTH.quay + 4, 48, BERTH.L + 2); ctx.setLineDash([]);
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
    function loop(ts) {
      if (!sim || sim.raf == null) return;
      if (ui.view !== "practice" || ui.tool !== "engines" || !document.body.contains(canvas)) { sim = null; return; }
      var dt = sim.last ? Math.min(0.05, (ts - sim.last) / 1000) : 0; sim.last = ts;
      if (!sim.done && dt) { simStep(dt / 2); simStep(dt / 2); }
      if (frame++ % 90 === 0) readCols();
      simDraw(ctx, col);
      var kn = Math.abs(sim.u) / 7;
      msg.textContent = sim.msg || ("Speed " + kn.toFixed(1) + " kn" + (kn > 2.5 ? " · too fast near the quay" : ""));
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
    box.innerHTML = '<div class="card dial"><div class="stack"><h3>Points of sail</h3><p class="note">The wind blows down the screen. Turn the boat and watch where the sails go.</p></div><svg viewBox="0 0 320 290" id="dial" role="img" aria-label="Boat and wind diagram"></svg><div class="field"><label class="lab" for="ang">Angle off the wind: <span id="angv">90</span>°</label><input type="range" id="ang" min="0" max="180" value="90"></div><div class="stack"><h3 id="posn"></h3><p id="post"></p></div></div>';
    drawDial(90);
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
    s += '<g transform="translate(' + cx + " " + cy + ") rotate(" + a + ')"><path d="M-14 -42c5 10 5 50 4 78h-8c-1-28-1-68 4-78zM14 -42c5 10 5 50 4 78h-8c-1-28-1-68 4-78z" fill="var(--ink)"/><rect x="-11" y="-12" width="22" height="34" fill="var(--card)" stroke="var(--ink)"/>';
    s += '<g transform="translate(0 -14) rotate(' + (-boom) + ')"><line x1="0" y1="0" x2="0" y2="52" stroke="var(--magenta)" stroke-width="3" stroke-linecap="round"/></g>';
    s += '<g transform="translate(0 -44) rotate(' + (-boom * 0.85) + ')"><line x1="0" y1="0" x2="0" y2="30" stroke="var(--magenta)" stroke-width="2" stroke-linecap="round" opacity=".7"/></g><circle cx="0" cy="-14" r="2.5" fill="var(--ink)"/></g>';
    svg.innerHTML = s;
    var info = sailInfo(a); $("#angv").textContent = a; $("#posn").textContent = info[0]; $("#post").textContent = info[1];
  }

  /* give-way and lights drills */
  function boatGlyph(o, label) {
    var k = o.k, g = '<g transform="translate(' + o.x + " " + o.y + ") rotate(" + o.h + ')">';
    if (k === "ship") g += '<path d="M0 -34l9 10v44h-18v-44z" fill="var(--ink)"/><rect x="-6" y="4" width="12" height="12" fill="var(--card)"/>';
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
  function lightsSvg(sc) {
    var colr = { r: "#ff4a3d", g: "#35d07f", w: "#fff3cf" }, s = '<svg viewBox="0 0 320 160" role="img" aria-label="Lights seen at night"><rect width="320" height="160" fill="#04080c"/><line x1="0" y1="128" x2="320" y2="128" stroke="#12202c"/>';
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
    var h = '<div class="card sit' + (kind === "lights" ? " night" : "") + '"><div class="row" style="justify-content:space-between"><span class="lab">' + title + " · " + (d.i + 1) + " of " + d.order.length + "</span>" + (best != null ? '<span class="note num">Best ' + best + "/" + set.length + "</span>" : "") + "</div>" + (kind === "giveway" ? situationSvg(sc) + "<p>" + esc(sc.note) + "</p>" : lightsSvg(sc) + "<p>It is night. You see these lights ahead.</p>") + '<div class="opts">';
    d.opts[d.order[d.i]].forEach(function (i) { var a = sc.a[i], cls = "opt"; if (d.picked != null) { if (i === sc.c) cls += " right"; else if (i === d.picked) cls += " wrong"; } h += '<button class="' + cls + '" data-act="drillPick" data-id="' + i + '"' + (d.picked != null ? " disabled" : "") + ">" + esc(a) + "</button>"; });
    h += "</div>";
    if (d.picked != null) h += '<div class="fb"><b class="' + (d.picked === sc.c ? "r" : "x") + '">' + (d.picked === sc.c ? "Correct." : "Not quite.") + "</b> " + esc(sc.why) + '</div><div class="row"><button class="btn go" data-act="drillNext">Next</button></div>';
    box.innerHTML = h + "</div>";
  }

  function toolKnots(box) {
    var n = C.knots.filter(function (k) { return state.knots[k.id]; }).length;
    var h = '<div class="stack"><p class="lede">Six knots cover almost everything on a cruising boat. Use a metre of real rope, not a shoelace. A knot is learned when you can tie it behind your back.</p><span class="lab num">' + n + " of " + C.knots.length + " learned</span></div>";
    C.knots.forEach(function (k) {
      h += '<div class="card"><h3>' + esc(k.t) + "</h3><p>" + esc(k.use) + "</p><ol style=\"margin:0;padding-left:20px\" class=\"stack\">" + k.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ol><ul class="checks"><li><label><input type="checkbox" data-chg="knot" data-id="' + k.id + '"' + (state.knots[k.id] ? " checked" : "") + "><span>I can tie it without looking</span></label></li></ul></div>";
    });
    box.innerHTML = '<div class="stack" style="gap:12px">' + h + "</div>";
  }

  /* fuel planner (power cats, or any boat motoring) */
  var ROUTES = [["Split to Vis", 29], ["Lastovo to Vieste", 61], ["Lošinj to Ancona", 69], ["Vis to Pescara", 94], ["Dubrovnik to Bari", 106]];
  function toolFuel(box) {
    var h = '<div class="card"><div class="stack"><h3>Fuel planner</h3><p class="note">Work out how much diesel a trip needs, and whether it fits the rule: use no more than two thirds of the tank, and keep a third in reserve. Straight-line distances; real routes are longer.</p></div>';
    h += '<div class="field"><label class="lab" for="fuRoute">Trip</label><select id="fuRoute">' + ROUTES.map(function (r) { return '<option value="' + r[1] + '">' + esc(r[0]) + " · " + r[1] + " nm</option>"; }).join("") + '<option value="">My own distance</option></select></div>';
    h += '<div class="grid2"><div class="field"><label class="lab" for="fuNm">Distance (nm)</label><input id="fuNm" type="number" min="0" step="1" value="29" inputmode="decimal"></div><div class="field"><label class="lab" for="fuTank">Tank (litres)</label><input id="fuTank" type="number" min="0" step="10" value="1850" inputmode="decimal"></div></div>';
    h += '<div class="grid2"><div class="field"><label class="lab" for="fuKn">Speed (knots)</label><input id="fuKn" type="number" min="0.5" step="0.5" value="8" inputmode="decimal"></div><div class="field"><label class="lab" for="fuLph">Fuel use (litres per hour)</label><input id="fuLph" type="number" min="0" step="0.1" value="12.4" inputmode="decimal"></div></div>';
    h += '<div class="chips"><button class="chip" data-act="fuPreset" data-id="5.2,4.3">Slow: 5.2 kn</button><button class="chip" data-act="fuPreset" data-id="8,12.4">Economy: 8 kn</button><button class="chip" data-act="fuPreset" data-id="20,112">Fast: 20 kn</button></div><p class="note">Presets are published test figures for one 14 m power cat, the Leopard 46 Powercat. Use your own boat\'s figures when you have them.</p>';
    h += '<div class="script" id="fuOut" aria-live="polite"></div></div>';
    box.innerHTML = h; fuel();
  }
  function fuel() {
    var out = $("#fuOut"); if (!out) return;
    var nm = num($("#fuNm").value), tank = num($("#fuTank").value), kn = num($("#fuKn").value), lph = num($("#fuLph").value);
    if (!(kn > 0) || !(lph > 0) || !(tank > 0)) { out.textContent = "Enter a speed, a fuel use and a tank size."; return; }
    var perNm = lph / kn, hrs = nm / kn, need = perNm * nm, usable = tank * 2 / 3, range = usable / perNm;
    var hh = Math.floor(hrs), mm = Math.round((hrs - hh) * 60); if (mm === 60) { hh++; mm = 0; }
    out.textContent = "Time: " + hh + " h " + mm + " min\nFuel per mile: " + perNm.toFixed(1) + " L\nFuel for this trip: " + Math.round(need) + " L\nSafe range (two thirds of the tank): " + Math.round(range) + " nm\n" + (need <= usable ? "OK: you keep at least a third in reserve." : "Not enough: slow down, or plan a fuel stop.");
  }
  function toolMayday(box) {
    box.innerHTML = '<div class="card"><div class="stack"><h3>Mayday builder</h3><p class="note">Fill in a practice boat, then read the script aloud, slowly. Never transmit a practice Mayday on a real radio.</p></div><div class="grid2"><div class="field"><label class="lab" for="mdName">Boat name</label><input id="mdName" value="Maestral" autocomplete="off"></div><div class="field"><label class="lab" for="mdId">Call sign or MMSI</label><input id="mdId" value="238123456" autocomplete="off"></div></div><div class="field"><label class="lab" for="mdPos">Position</label><input id="mdPos" value="two miles south of Hvar town, 43 degrees 08 north, 016 degrees 26 east" autocomplete="off"></div><div class="field"><label class="lab" for="mdType">Type of boat</label><select id="mdType"><option>sailing catamaran</option><option>motor catamaran</option><option>sailing yacht</option><option>motor yacht</option></select></div><div class="grid2"><div class="field"><label class="lab" for="mdWhat">What has happened</label><select id="mdWhat"><option>I am on fire</option><option>I am taking on water and sinking</option><option>I am aground and breaking up</option><option>I have a person overboard, not recovered</option><option>I have a crew member with a life-threatening injury</option></select></div><div class="field"><label class="lab" for="mdPob">People aboard</label><input id="mdPob" type="number" min="1" value="4" inputmode="numeric"></div></div><div class="script" id="mdOut"></div><p class="note">Radio first: lift the red cover and hold the distress button for about five seconds, then speak on channel 16. In Croatia the sea rescue centre also answers the phone on 195.</p></div>';
    mayday();
  }
  function mayday() {
    var out = $("#mdOut"); if (!out) return;
    var n = ($("#mdName").value || "boat name").trim().toUpperCase(), id = $("#mdId").value.trim(), pos = $("#mdPos").value.trim() || "position", what = $("#mdWhat").value, pob = $("#mdPob").value || "?";
    var mm = id ? ", " + id.split("").join(" ") : "", type = $("#mdType") ? $("#mdType").value : "sailing catamaran";
    out.textContent = "MAYDAY, MAYDAY, MAYDAY.\nThis is " + n + ", " + n + ", " + n + mm + ".\nMAYDAY " + n + mm + ".\nMy position is " + pos + ".\n" + what + ".\nI require immediate assistance.\n" + pob + " persons on board.\nWe are a " + type + ".\nOver.";
  }

  /* ---------- logbook ---------- */
  function barRow(label, val, goal, mark, unit) {
    var pct = Math.min(100, val / goal * 100);
    return '<div class="bar"><span>' + label + '</span><span class="num note">' + fmt(val) + " / " + goal.toLocaleString("en-US") + " " + unit + '</span><div class="track"><div class="fill" style="width:' + pct + '%"></div>' + (mark ? '<div class="mk" style="left:' + (mark / goal * 100) + '%" title="Yachtmaster Coastal"></div>' : "") + "</div></div>";
  }
  function renderLogbook() {
    var t = totals(), E = C.expert, today = new Date().toISOString().slice(0, 10);
    var h = '<div class="stack"><span class="lab">Logbook</span><h1>Sea time is the real qualification</h1><p class="lede">Log every day afloat. Examiners, insurers and charter bases all ask for it, and you cannot reconstruct it later.</p></div>';
    var S = t.sail, P = t.power;
    h += '<div class="card"><div class="row" style="justify-content:space-between"><h3>Sail: towards Yachtmaster Offshore</h3><span class="note">▍marks Yachtmaster Coastal</span></div>' + barRow("Nautical miles", S.nm, E.nm, 800, "nm") + barRow("Days at sea", S.days, E.days, 30, "days") + barRow("Days as skipper", S.skipper, E.skipper, 2, "days") + barRow("Night hours", S.night, E.night, 0, "hours") + barRow("Passages over 60 nm", S.passages, E.passages, 0, "") + '<p class="note">Counts sailing boats only. At least half of Yachtmaster sea time should be in tidal waters, which Dalmatia cannot give you.</p></div>';
    h += '<div class="card"><h3>Power: ready for RYA Coastal Skipper Motor</h3>' + barRow("Nautical miles", P.nm, 300, 0, "nm") + barRow("Days at sea", P.days, 15, 0, "days") + barRow("Days as skipper", P.skipper, 2, 0, "days") + barRow("Night hours", P.night, 8, 0, "hours") + '<p class="note">Counts power boats only. These are the RYA\'s entry requirements for the five-day Coastal Skipper Motor course.</p></div>';
    h += '<form class="card" id="logForm" novalidate><h3>Add a day or a trip</h3><div class="grid2"><div class="field"><label class="lab" for="lgDate">Date</label><input type="date" id="lgDate" value="' + today + '"></div><div class="field"><label class="lab" for="lgRole">Your role</label><select id="lgRole"><option value="crew">Crew</option><option value="skipper">Skipper</option></select></div></div><div class="field"><label class="lab" for="lgRoute">From and to</label><input id="lgRoute" placeholder="Trogir to Maslinica" autocomplete="off"></div><div class="grid3"><div class="field"><label class="lab" for="lgNm">Miles</label><input id="lgNm" type="number" min="0" step="0.1" inputmode="decimal"></div><div class="field"><label class="lab" for="lgDays">Days</label><input id="lgDays" type="number" min="0" step="0.5" value="1" inputmode="decimal"></div><div class="field"><label class="lab" for="lgNight">Night hrs</label><input id="lgNight" type="number" min="0" step="0.5" inputmode="decimal"></div></div><div class="grid2"><div class="field"><label class="lab" for="lgBoat">Boat</label><select id="lgBoat"><option>Sailing catamaran</option><option>Sailing monohull</option><option>Power catamaran</option><option>Other power boat</option><option>Dinghy or other</option></select></div><div class="field"><label class="lab" for="lgNote">Notes</label><input id="lgNote" placeholder="2 stern-to berths, reefed once" autocomplete="off"></div></div><ul class="checks"><li><label><input type="checkbox" id="lgPass"><span>This was one non-stop passage</span></label></li></ul><div class="row"><button class="btn go" type="submit">Add to logbook</button><span class="note" id="lgErr" role="alert"></span></div></form>';
    h += '<div class="card"><h3>Entries</h3>';
    if (!state.log.length) h += '<p class="note">Nothing logged yet. Your first entry will be the guest sail in Phase 0.</p>';
    state.log.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).forEach(function (e) {
      h += '<div class="entry"><div><b>' + esc(e.route || "Day sail") + '</b> <span class="pill' + (e.role === "skipper" ? " sk" : "") + '">' + (e.role === "skipper" ? "Skipper" : "Crew") + "</span></div>" + '<button class="link" data-act="delLog" data-id="' + esc(e.id) + '">' + (ui.pendingDel === e.id ? "Tap again to delete" : "Delete") + '</button><div class="meta num">' + esc(e.date) + " · " + fmt(num(e.nm)) + " nm · " + fmt(num(e.days)) + (num(e.days) === 1 ? " day" : " days") + (num(e.night) ? " · " + fmt(num(e.night)) + " night hrs" : "") + " · " + esc(e.boat || "") + (e.passage ? " · passage" : "") + (e.note ? "<br>" + esc(e.note) : "") + "</div></div>";
    });
    h += "</div>";
    h += '<div class="card"><h3>Move your progress</h3><p class="note">Progress saves in the browser you use. To carry it between your phone, your laptop, the GitHub copy and the Claude copy, copy the code here and load it on the other one. Loading combines the two: nothing already on this device is lost.</p><div class="row"><button class="btn sm" data-act="copyProgress">Copy progress code</button><span class="note" id="cpMsg" role="status"></span></div><div class="field"><label class="lab" for="impIn">Paste a progress code</label><textarea id="impIn" rows="3" spellcheck="false" autocomplete="off"></textarea></div><div class="row"><button class="btn sm" data-act="importProgress">Load and combine</button><span class="note" id="impMsg" role="alert"></span></div></div>';
    $("#view-logbook").innerHTML = h;
  }

  /* ---------- coach ---------- */
  var samplePromise = null;
  function getSample() { if (!samplePromise) samplePromise = (window.claude && typeof window.claude.use === "function") ? window.claude.use("sample") : Promise.resolve(null); return samplePromise; }
  function coachBrief() {
    var t = totals(), cur = Math.min(currentPhaseIndex(), 5), ph = C.phases[cur];
    var passed = C.modules.filter(quizPassed).map(function (m) { return m.t; });
    return "You are the sailing instructor inside a training app called Two Hulls. You coach one adult who started as a complete beginner. Their goal: within two to three years, own a cruising catamaran based in Dalmatia, Croatia (they are learning both sailing catamarans and power catamarans, and will choose between them), spend two months island hopping, and cross the Adriatic to Italy as skipper.\n" +
      "Their plan has six phases: ground school at home; first sails on a small keelboat (ASA 101, 103); bareboat and catamaran courses (ASA 104, 114, VHF certificate, IPC); a Dalmatia apprenticeship season on charter cats; passage making including the Adriatic crossing and RYA Yachtmaster Coastal; then ownership. A power-cat track runs alongside: US Powerboating Basic and Inshore Powerboat Cruising, a US Sailing power IPC next to the ASA sailing IPC, RYA Day Skipper Motor and an RYA ICC for power, a week on a rented power cat, Coastal Skipper Motor. Croatia limits all boats to 8 knots within 300 m of the coast and in narrow channels, with no planing there.\n" +
      "Where they are now: phase " + cur + " (" + ph.name + "). Lessons read: " + lessonsDone() + " of " + allLessons().length + ". Module checks passed: " + (passed.length ? passed.join(", ") : "none yet") + ". Logbook: " + fmt(t.nm) + " nautical miles, " + fmt(t.days) + " days, " + fmt(t.skipper) + " days as skipper, " + fmt(t.night) + " night hours (" + fmt(t.power.nm) + " nm of that under power).\n" +
      "How to answer: plain text only, no markdown symbols, no headings. Short paragraphs. Under 170 words unless asked for more. Explain every sailing term the first time you use it. Be specific to cruising catamarans and to the Croatian Adriatic (maestral, bura, jugo, nevera, stern-to berthing with lazy lines). Use knots, nautical miles and metres. When the topic is law, licences, border rules or anything safety-critical, say plainly what they must confirm with a school, the harbourmaster or the current regulations, and never invent a regulation, a channel or a number. If they ask for a scenario drill, describe one realistic situation in a few sentences, ask what they would do, and stop. When they answer, tell them what was right, what was missing, and the textbook response. End most answers with one short question that checks understanding.";
  }
  function renderCoach() {
    var h = '<div class="stack"><span class="lab">Coach</span><h1>Ask anything, or ask to be tested</h1><p class="lede">The coach knows your plan and your progress. It is Claude answering, so treat it as a knowledgeable tutor and confirm anything legal or safety-critical before relying on it.</p></div>';
    h += '<div class="chips">' + ["Give me a scenario drill", "Quiz me on what I have read so far", "What should I do this week?", "Explain bura to a beginner", "Critique my plan for Split to Vis", "Sail cat or power cat for me?"].map(function (q) { return '<button class="chip" data-act="quick">' + q + "</button>"; }).join("") + "</div>";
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
    if (VIEWS.indexOf(view) < 0) view = "home";
    if (view !== "practice") stopSim();
    var gl = $("#gl"); if (gl) gl.hidden = true;
    ui.view = view;
    VIEWS.forEach(function (v) { $("#view-" + v).hidden = v !== view; });
    document.body.classList.toggle("on-home", view === "home");
    $$(".tabs a").forEach(function (a) { var on = a.dataset.tab === (view === "plan" ? "home" : view); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    render(); if (!keepScroll) window.scrollTo(0, 0);
  }
  function go(view) { if (location.hash === "#" + view) show(view); else location.hash = view; }

  var actions = {
    fuPreset: function (t, id) { var v = id.split(","); $("#fuKn").value = v[0]; $("#fuLph").value = v[1]; fuel(); },
    openLesson: function (t, id) { ui.lessonId = id; ui.quiz = null; ui.lq = null; ui.words = false; var f = findLesson(id); if (f) ui.moduleId = f.m.id; if (ui.view === "learn") { renderLearn(); window.scrollTo(0, 0); } else go("learn"); },
    closeLesson: function () { ui.lessonId = null; renderLearn(); window.scrollTo(0, 0); },
    toggleDone: function (t, id) { if (state.done[id]) delete state.done[id]; else state.done[id] = 1; stamp("done", id); touch(); },
    startQuiz: function (t, id) { var m = C.modules.filter(function (x) { return x.id === id; })[0]; if (!m) return; ui.moduleId = id; ui.lessonId = null; ui.quiz = { m: m, order: shuffle(m.quiz.map(function (_, i) { return i; })), opts: m.quiz.map(function (it) { return shuffle(it.a.map(function (_, i) { return i; })); }), i: 0, score: 0, picked: null }; renderLearn(); window.scrollTo(0, 0); },
    pick: function (t, id) { var q = ui.quiz; if (!q || q.picked != null) return; q.picked = +id; if (q.picked === q.m.quiz[q.order[q.i]].c) q.score++; renderLearn(); },
    quizNext: function () { var q = ui.quiz; if (!q) return; q.i++; q.picked = null; if (q.i >= q.order.length) { var prev = state.quiz[q.m.id]; if (prev == null || q.score > prev) { state.quiz[q.m.id] = q.score; touch(false); } } renderLearn(); window.scrollTo(0, 0); },
    lqPick: function (t, id) {
      var parts = id.split(":"), qi = +parts[0], i = +parts[1], lq = ui.lq; if (!lq || lq.picks[qi] != null) return;
      lq.picks[qi] = i;
      var Q = window.LESSON_QUIZ[lq.id], n = Object.keys(lq.picks).length;
      if (n === Q.length) {
        var right = Q.filter(function (it, k) { return lq.picks[k] === it.c; }).length;
        if (state.lq[lq.id] == null || right > state.lq[lq.id]) state.lq[lq.id] = right;
        if (right >= 2 && !state.done[lq.id]) { state.done[lq.id] = 1; stamp("done", lq.id); }
        touch(false);
      }
      renderLearn();
    },
    lqReset: function () { if (ui.lq) ui.lq = null; renderLearn(); var q = $("#lq"); if (q) q.scrollIntoView({ block: "start" }); },
    closeQuiz: function () { ui.quiz = null; renderLearn(); window.scrollTo(0, 0); },
    askCoach: function (t, id) { var f = findLesson(id); if (!f) return; ui.pendingAsk = 'Explain the lesson "' + f.l.t + '" from module ' + f.m.n + " in a different way from a textbook, with one concrete example on a catamaran in Dalmatia, then ask me two questions to check I understood."; go("coach"); },
    tool: function (t, id) { ui.tool = id; ui.drill = null; renderPractice(); },
    simReset: function () { if (!sim) return; var w = sim.wind, raf = sim.raf; sim = simFresh(w); sim.raf = raf; $$(".eng button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "0"); }); },
    drillPick: function (t, id) { var d = ui.drill; if (!d || d.picked != null) return; d.picked = +id; if (d.picked === C[d.kind][d.order[d.i]].c) d.score++; toolDrill($("#tool")); },
    drillNext: function () { var d = ui.drill; if (!d) return; d.i++; d.picked = null; if (d.i >= d.order.length) { var prev = state.drills[d.kind]; if (prev == null || d.score > prev) { state.drills[d.kind] = d.score; touch(false); } } toolDrill($("#tool")); },
    drillAgain: function () { ui.drill = null; toolDrill($("#tool")); },
    delLog: function (t, id) { if (ui.pendingDel !== id) { ui.pendingDel = id; renderLogbook(); return; } ui.pendingDel = null; state.log = state.log.filter(function (e) { return e.id !== id; }); state.gone[id] = Date.now(); touch(); },
    quick: function (t) { sendCoach(t.textContent); },
    gloss: function (t, id) { showGloss(+id); },
    glClose: function () { $("#gl").hidden = true; },
    words: function () { ui.words = true; renderLearn(); window.scrollTo(0, 0); },
    closeWords: function () { ui.words = false; renderLearn(); window.scrollTo(0, 0); },
    copyProgress: function () {
      var code = JSON.stringify(state), msg = $("#cpMsg"), box = $("#impIn");
      function fallback() { box.value = code; box.focus(); box.select(); msg.textContent = "Selected below. Copy it with your device's copy command."; }
      try { navigator.clipboard.writeText(code).then(function () { msg.textContent = "Copied. Paste it into the other copy of the app."; }, fallback); } catch (e) { fallback(); }
    },
    importProgress: function () {
      var raw = ($("#impIn").value || "").trim(), msg = $("#impMsg"), data;
      try { data = JSON.parse(raw); } catch (e) { data = null; }
      if (!data || typeof data !== "object" || !data.done || !Array.isArray(data.log)) { msg.textContent = "That is not a progress code. Copy it again from the other device."; return; }
      var before = lessonsDone(), logs = state.log.length;
      state = merge(state, data); touch(); $("#impIn").value = "";
      var m2 = $("#impMsg"); if (m2) m2.textContent = "Combined. Lessons learned: " + before + " → " + lessonsDone() + ". Logbook entries: " + logs + " → " + state.log.length + ".";
    }
  };

  document.addEventListener("click", function (e) {
    var eng = e.target.closest("[data-eng]"); if (eng) { setEngine(eng.dataset.eng, +eng.dataset.v); return; }
    var tab = e.target.closest(".tabs a"); if (tab && tab.dataset.tab === ui.view) { e.preventDefault(); ui.lessonId = null; ui.quiz = null; ui.words = false; render(); window.scrollTo(0, 0); return; }
    var t = e.target.closest("[data-act]"); if (!t) return;
    var fn = actions[t.dataset.act]; if (fn) { e.preventDefault(); fn(t, t.dataset.id); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target, k = t.dataset && t.dataset.chg; if (!k) return;
    var bag = k === "step" ? state.steps : state.knots;
    if (t.checked) bag[t.dataset.id] = 1; else delete bag[t.dataset.id];
    stamp(k === "step" ? "steps" : "knots", t.dataset.id);
    touch(k === "step");
    if (k === "knot") { var lab = $("#tool .lab.num"); if (lab) lab.textContent = C.knots.filter(function (x) { return state.knots[x.id]; }).length + " of " + C.knots.length + " learned"; }
  });
  document.addEventListener("input", function (e) {
    var id = e.target.id;
    if (id === "ang") drawDial(+e.target.value);
    else if (id === "wind") { if (sim) sim.wind = +e.target.value; $("#windv").textContent = e.target.value; }
    else if (id && id.indexOf("md") === 0) mayday();
    else if (id === "fuRoute") { if (e.target.value) $("#fuNm").value = e.target.value; fuel(); }
    else if (id && id.indexOf("fu") === 0) fuel();
    else if (id === "glQ") { var qv = e.target.value.trim().toLowerCase(); $$("#wordList .word").forEach(function (d) { d.hidden = qv && d.dataset.k.indexOf(qv) < 0 && d.textContent.toLowerCase().indexOf(qv) < 0; }); }
  });
  document.addEventListener("toggle", function (e) {
    var d = e.target; if (!d.dataset) return;
    if (d.dataset.phase) ui.openPhase[d.dataset.phase] = d.open;
    else if (d.dataset.mod && d.open) ui.moduleId = d.dataset.mod;
  }, true);
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "askForm") return sendCoach($("#askIn").value);
    if (e.target.id !== "logForm") return;
    var nm = num($("#lgNm").value), days = num($("#lgDays").value), err = $("#lgErr");
    if (!nm && !days) { err.textContent = "Enter the miles or the days for this entry."; return; }
    state.log.push({ id: "e" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), date: $("#lgDate").value || new Date().toISOString().slice(0, 10), route: $("#lgRoute").value.trim().slice(0, 120), nm: nm, days: days, night: num($("#lgNight").value), role: $("#lgRole").value === "skipper" ? "skipper" : "crew", boat: $("#lgBoat").value, note: $("#lgNote").value.trim().slice(0, 240), passage: $("#lgPass").checked ? 1 : 0 });
    touch();
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.id === "askIn" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); return sendCoach(e.target.value); }
    if (e.key === "Escape") { var gl = $("#gl"); if (gl && !gl.hidden) { gl.hidden = true; return; } }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("gl")) { e.preventDefault(); showGloss(+e.target.dataset.id); return; }
    if (!sim || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var map = { q: ["p", 1], a: ["p", 0], z: ["p", -1], e: ["s", 1], d: ["s", 0], c: ["s", -1] }, m = map[e.key.toLowerCase()];
    if (m) setEngine(m[0], m[1]);
  });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); if (ui.view === "coach" && ui.pendingAsk) { var q = ui.pendingAsk; ui.pendingAsk = null; sendCoach(q); } });

  if (window.claude && window.claude.hot && typeof window.claude.hot.snapshot === "function") {
    window.claude.hot.snapshot(function () { return { moduleId: ui.moduleId, lessonId: ui.lessonId, tool: ui.tool }; });
  }
  /* Every visit opens on the home screen. */
  if (location.hash && location.hash !== "#home" && history.replaceState) history.replaceState(null, "", location.pathname + location.search + "#home");
  show("home", true);
  initCloud();
})();
