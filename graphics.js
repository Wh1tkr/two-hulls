/* Two Hulls lesson diagrams. Hand-drawn SVG, themed through CSS classes in index.html.
   window.FIGS[lessonId] = [{ svg, cap }]. Schematic only: never use for navigation. */
(function () {
  "use strict";
  var F = window.FIGS = {};
  var BUOY = { blk: "#1d1d1b", yel: "#f2c200", red: "#c8281e", grn: "#1f8a46" };

  function r(n) { return Math.round(n * 10) / 10; }
  function svg(h, aria, body) { return '<svg viewBox="0 0 360 ' + h + '" role="img" aria-label="' + aria + '">' + body + "</svg>"; }
  function water(h, y) { return '<rect x="0" y="' + (y || 0) + '" width="360" height="' + h + '" class="fsh"/>'; }
  function tx(x, y, s, cls, anchor) { return '<text x="' + r(x) + '" y="' + r(y) + '" class="' + (cls || "tl") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + s + "</text>"; }
  function ln(x1, y1, x2, y2, c, w, dash) { return '<line x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(x2) + '" y2="' + r(y2) + '" class="s' + (c || "k") + (dash ? " dsh" : "") + '" style="stroke-width:' + (w || 1.3) + '"/>'; }
  function pl(pts, c, w, dash, fillCls) { return '<polyline points="' + pts.map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" ") + '" class="s' + (c || "k") + (dash ? " dsh" : "") + " " + (fillCls || "fn") + '" style="stroke-width:' + (w || 1.3) + '"/>'; }
  function pa(d, cls, w) { return '<path d="' + d + '" class="' + cls + '"' + (w ? ' style="stroke-width:' + w + '"' : "") + "/>"; }
  function head(x2, y2, a, c, size) {
    var h = size || 7, s = h * 0.55, bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    return '<path d="M' + r(x2) + " " + r(y2) + "L" + r(bx + s * Math.sin(a)) + " " + r(by - s * Math.cos(a)) + "L" + r(bx - s * Math.sin(a)) + " " + r(by + s * Math.cos(a)) + 'Z" class="f' + (c || "k") + '"/>';
  }
  function ar(x1, y1, x2, y2, c, w, dash) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    return ln(x1, y1, x2 - h * 0.8 * Math.cos(a), y2 - h * 0.8 * Math.sin(a), c, w || 1.6, dash) + head(x2, y2, a, c);
  }
  /* curved arrow: quadratic from p0 via control c to p1 */
  function car(x0, y0, cx, cy, x1, y1, c, w, dash) {
    var a = Math.atan2(y1 - cy, x1 - cx);
    return '<path d="M' + r(x0) + " " + r(y0) + "Q" + r(cx) + " " + r(cy) + " " + r(x1 - 5 * Math.cos(a)) + " " + r(y1 - 5 * Math.sin(a)) + '" class="s' + (c || "k") + (dash ? " dsh" : "") + ' fn" style="stroke-width:' + (w || 1.6) + '"/>' + head(x1, y1, a, c);
  }
  /* arc arrow around (cx,cy), degrees clockwise from up */
  function arc(cx, cy, rad, d0, d1, c, w) {
    function pt(d) { var t = d * Math.PI / 180; return [cx + rad * Math.sin(t), cy - rad * Math.cos(t)]; }
    var p0 = pt(d0), p1 = pt(d1), large = Math.abs(d1 - d0) > 180 ? 1 : 0, sweep = d1 > d0 ? 1 : 0;
    var t1 = d1 * Math.PI / 180, dir = sweep ? 1 : -1, a = Math.atan2(dir * Math.sin(t1), dir * Math.cos(t1));
    return '<path d="M' + r(p0[0]) + " " + r(p0[1]) + "A" + rad + " " + rad + " 0 " + large + " " + sweep + " " + r(p1[0]) + " " + r(p1[1]) + '" class="s' + (c || "k") + ' fn" style="stroke-width:' + (w || 1.6) + '"/>' + head(p1[0] + 3 * Math.cos(a), p1[1] + 3 * Math.sin(a), a, c);
  }
  function grp(x, y, rot, s, inner, op) { return '<g transform="translate(' + r(x) + " " + r(y) + ") rotate(" + (rot || 0) + ") scale(" + (s || 1) + ')"' + (op ? ' opacity="' + op + '"' : "") + ">" + inner + "</g>"; }

  /* boats, bow up at rotation 0, about 60 units long */
  function catBody(o) {
    o = o || {};
    var g = '<rect x="-10" y="-12" width="20" height="30" rx="1.5" class="fc sk" style="stroke-width:1.2"/>';
    [-11, 11].forEach(function (hx) { g += '<path d="M' + hx + " -30Q" + (hx + 5.5) + " -16 " + (hx + 4.5) + " 28L" + (hx - 4.5) + " 28Q" + (hx - 5.5) + " -16 " + hx + ' -30Z" class="fk"/>'; });
    if (o.lights) g += '<circle cx="-11" cy="-22" r="2.8" class="fp"/><circle cx="11" cy="-22" r="2.8" class="fg"/>';
    if (o.boom != null) g += '<line x1="0" y1="-6" x2="' + r(o.boom * 20) + '" y2="' + r(-6 + Math.sqrt(Math.max(0, 1 - o.boom * o.boom)) * 20) + '" class="sm" style="stroke-width:2.6;stroke-linecap:round"/><circle cx="0" cy="-6" r="2.4" class="fk"/>';
    return g;
  }
  function cat(x, y, rot, s, o) { return grp(x, y, rot, s, catBody(o), o && o.op); }
  function monoBody(o) {
    o = o || {};
    var g = '<path d="M0 -30C11 -14 10 14 6.5 28L-6.5 28C-10 14 -11 -14 0 -30Z" class="fk"/>';
    if (o.boom != null) g += '<line x1="0" y1="-6" x2="' + r(o.boom * 20) + '" y2="' + r(-6 + Math.sqrt(Math.max(0, 1 - o.boom * o.boom)) * 20) + '" class="sm" style="stroke-width:2.6;stroke-linecap:round"/><circle cx="0" cy="-6" r="2.2" class="fc"/>';
    return g;
  }
  function mono(x, y, rot, s, o) { return grp(x, y, rot, s, monoBody(o), o && o.op); }
  function power(x, y, rot, s, o) {
    var g = '<path d="M0 -30C10 -18 10 10 9 28L-9 28C-10 10 -10 -18 0 -30Z" class="fk"/><rect x="-5.5" y="-4" width="11" height="14" rx="1.5" class="fc"/>';
    return grp(x, y, rot, s, g, o && o.op);
  }
  function ship(x, y, rot, s) { return grp(x, y, rot, s, '<path d="M0 -40L10 -28L10 34L-10 34L-10 -28Z" class="fk"/><rect x="-7" y="18" width="14" height="11" class="fc"/>'); }
  function windArrows(x, y, rot, n, gap, len, label) {
    var g = "";
    for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * gap; g += ar(o, -len / 2, o, len / 2, "2", 1.4); }
    return grp(x, y, rot, 1, g) + (label ? tx(label[0], label[1], "WIND", "tl c2", label[2] || "middle") : "");
  }
  function lbl(x, y, text, tx2, ty2, cls, anchor) { return ln(x, y, tx2, ty2, "2", 0.8) + tx(tx2 + (anchor === "end" ? -3 : anchor === "middle" ? 0 : 3), ty2 + 3, text, cls || "tl", anchor || "start"); }
  function box(x, y, w, h, title, sub, cls) {
    var g = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" class="' + (cls || "fc sl") + '" style="stroke-width:1"/>';
    g += tx(x + w / 2, y + (sub ? h / 2 - 2 : h / 2 + 3.5), title, "tl", "middle");
    if (sub) g += tx(x + w / 2, y + h / 2 + 10, sub, "ts", "middle");
    return g;
  }
  function chevrons(items, y, h, perRow) {
    var g = "", w = (360 - 12 - (perRow - 1) * 6) / perRow;
    items.forEach(function (it, i) {
      var row = Math.floor(i / perRow), col = i % perRow, x = 6 + col * (w + 6), yy = y + row * (h + 10);
      g += '<path d="M' + r(x) + " " + yy + "H" + r(x + w - 8) + "L" + r(x + w) + " " + (yy + h / 2) + "L" + r(x + w - 8) + " " + (yy + h) + "H" + r(x) + (col ? "L" + r(x + 8) + " " + (yy + h / 2) : "") + 'Z" class="' + (i === items.length - 1 ? "fm" : "fc sl") + '" style="stroke-width:1"/>';
      g += tx(x + 14, yy + 13, (i + 1) + "", "tl " + (i === items.length - 1 ? "cc" : "cm"));
      var lines = it.split("|");
      lines.forEach(function (t, k) { g += tx(x + w / 2 + 3, yy + h / 2 + (k - (lines.length - 1) / 2) * 11 + 3.5, t, "tl" + (i === items.length - 1 ? " cc" : ""), "middle"); });
    });
    return g;
  }
  /* real-coordinate schematic map */
  var COAST_HR = [[45.6, 13.9], [45.35, 14.3], [45.0, 14.9], [44.55, 15.15], [44.12, 15.23], [43.9, 15.5], [43.73, 15.89], [43.52, 16.25], [43.51, 16.44], [43.45, 16.7], [43.3, 17.02], [43.05, 17.43], [43.0, 17.45], [43.03, 17.03], [42.97, 17.1], [42.9, 17.4], [42.84, 17.7], [42.65, 18.09], [42.45, 18.5], [42.1, 19.1], [41.8, 19.5], [41.2, 19.5]];
  var COAST_IT = [[45.6, 12.3], [44.2, 12.4], [43.62, 13.51], [42.95, 13.9], [42.46, 14.21], [42.0, 14.99], [41.93, 15.6], [41.95, 15.95], [41.88, 16.18], [41.75, 16.05], [41.63, 15.92], [41.32, 16.28], [41.13, 16.87], [40.95, 17.3], [40.6, 18.0], [40.2, 18.5], [39.8, 18.5]];
  var ISLANDS = [[44.62, 14.4, 0.12, 0.28, 0], [44.45, 14.95, 0.2, 0.06, -35], [43.95, 15.1, 0.25, 0.05, -35], [43.8, 15.3, 0.14, 0.05, -35], [43.38, 16.27, 0.12, 0.04, 8], [43.32, 16.62, 0.3, 0.07, 6], [43.15, 16.67, 0.38, 0.045, 8], [43.05, 16.16, 0.09, 0.05, 0], [42.95, 16.92, 0.3, 0.045, 6], [42.76, 16.86, 0.1, 0.035, 0], [42.75, 17.53, 0.26, 0.035, 12], [42.68, 17.93, 0.08, 0.03, 20]];
  function mapper(lon0, lon1, lat0, lat1, w, x0, y0) {
    var sx = w / ((lon1 - lon0) * 0.731);
    var P = function (lat, lon) { return [x0 + (lon - lon0) * 0.731 * sx, y0 + (lat1 - lat) * sx]; };
    P.h = (lat1 - lat0) * sx; P.sx = sx;
    P.base = function () {
      var hr = COAST_HR.map(function (c) { return P(c[0], c[1]); }), it = COAST_IT.map(function (c) { return P(c[0], c[1]); });
      var g = '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + r(P.h) + '" class="fsh"/>';
      g += '<path d="M' + hr.map(function (p) { return r(p[0]) + " " + r(p[1]); }).join("L") + "L" + (x0 + 2000) + " " + r(hr[hr.length - 1][1]) + "L" + (x0 + 2000) + " " + (y0 - 2000) + "L" + r(hr[0][0]) + " " + (y0 - 2000) + 'Z" class="fla sk" style="stroke-width:.6"/>';
      g += '<path d="M' + it.map(function (p) { return r(p[0]) + " " + r(p[1]); }).join("L") + "L" + r(it[it.length - 1][0]) + " " + (y0 + 2000) + "L" + (x0 - 2000) + " " + (y0 + 2000) + "L" + (x0 - 2000) + " " + r(it[0][1]) + 'Z" class="fla sk" style="stroke-width:.6"/>';
      ISLANDS.forEach(function (is) { var p = P(is[0], is[1]); g += '<ellipse cx="' + r(p[0]) + '" cy="' + r(p[1]) + '" rx="' + r(is[2] * 0.731 * sx) + '" ry="' + r(is[3] * sx) + '" transform="rotate(' + is[4] + " " + r(p[0]) + " " + r(p[1]) + ')" class="fla sk" style="stroke-width:.6"/>'; });
      return g;
    };
    P.dot = function (lat, lon, name, dx, dy, anchor, cls) { var p = P(lat, lon); return '<circle cx="' + r(p[0]) + '" cy="' + r(p[1]) + '" r="2.6" class="fk"/>' + (name ? tx(p[0] + (dx || 5), p[1] + (dy || 3), name, cls || "tl", anchor) : ""); };
    return P;
  }
  function nfn(h) { return tx(354, h - 5, "SCHEMATIC · NOT FOR NAVIGATION", "tl tiny c2", "end"); }

  window.G = { F: F, BUOY: BUOY, r: r, svg: svg, water: water, tx: tx, ln: ln, pl: pl, pa: pa, ar: ar, car: car, arc: arc, grp: grp, cat: cat, catBody: catBody, mono: mono, monoBody: monoBody, power: power, ship: ship, windArrows: windArrows, lbl: lbl, box: box, chevrons: chevrons, mapper: mapper, nfn: nfn };
})();
(function () {
  "use strict";
  var G = window.G, F = G.F, svg = G.svg, tx = G.tx, ln = G.ln, ar = G.ar, car = G.car, arc = G.arc, grp = G.grp, cat = G.cat, mono = G.mono, lbl = G.lbl, box = G.box, pa = G.pa, pl = G.pl, r = G.r;

  /* ---------- Module 1 ---------- */
  F.m1l1 = [{
    cap: "Port and starboard belong to the boat, not to you. Port is red, starboard is green. Windward is the side the wind reaches first.",
    svg: svg(220, "Catamaran seen from above with bow, stern, port, starboard, windward and leeward labelled",
      G.water(220) + ln(180, 8, 180, 212, "l", 1) +
      tx(90, 22, "THE BOAT'S SIDES", "tl c2", "middle") +
      cat(90, 120, 0, 1.45, { lights: true }) +
      ar(90, 66, 90, 46, "k") + tx(90, 38, "BOW", "tl", "middle") +
      tx(90, 186, "STERN", "tl", "middle") + ln(90, 163, 90, 176, "2", .8) +
      tx(56, 104, "PORT", "tl cp", "end") + tx(56, 116, "LEFT · RED", "ts", "end") +
      tx(124, 104, "STARBOARD", "tl cg") + tx(124, 116, "RIGHT · GREEN", "ts") +
      ln(72, 200, 108, 200, "k", 1) + ln(72, 195, 72, 205, "k", 1) + ln(108, 195, 108, 205, "k", 1) + tx(90, 214, "BEAM (WIDTH)", "tl", "middle") +
      tx(270, 22, "THE WIND'S SIDES", "tl c2", "middle") +
      G.windArrows(212, 120, -90, 3, 26, 34, [212, 84]) +
      '<rect x="234" y="75" width="18" height="90" class="fm" opacity=".14"/>' +
      cat(270, 120, 0, 1.45) +
      tx(243, 184, "WINDWARD", "tl cm", "middle") + tx(243, 196, "wind hits first", "ts", "middle") +
      tx(300, 184, "LEEWARD", "tl", "middle") + tx(300, 196, "sheltered", "ts", "middle"))
  }];

  F.m1l2 = [{
    cap: "A cruising catamaran's rig from the side. Halyards raise sails, sheets trim them, and the wide traveller moves the mainsheet from side to side.",
    svg: svg(236, "Side view of a catamaran rig with mast, boom, mainsail, genoa and lines labelled",
      G.water(36, 200) +
      pa("M58 186L304 186L294 202L70 202Z", "fk") + pa("M112 186L124 166L246 166L262 186Z", "fc sk", 1.2) +
      ln(150, 18, 150, 166, "k", 2.4) + ln(150, 18, 60, 186, "2", .8) + ln(150, 18, 296, 186, "2", .8) +
      pa("M153 24L198 27L266 147L153 147Z", "fm op2 sm", 1.2) + ln(198, 27, 153, 147, "m", .5, true) +
      ln(150, 150, 270, 150, "k", 3) +
      pa("M145 32L74 180L141 168Z", "fm op1 sm", 1.2) +
      ln(152, 24, 152, 147, "w", 1, true) +
      ln(266, 150, 262, 166, "k", 1.2) + ln(232, 166, 272, 166, "w", 2.4) +
      ln(141, 168, 182, 166, "k", 1) + '<circle cx="182" cy="166" r="3" class="fk"/>' +
      lbl(150, 70, "MAST", 112, 70, "tl", "end") +
      lbl(205, 100, "MAINSAIL", 296, 92, "tl") +
      lbl(110, 140, "GENOA", 40, 138, "tl", "end") +
      lbl(270, 150, "BOOM", 312, 132, "tl") +
      lbl(152, 40, "HALYARD (raises)", 196, 14, "tl cw") +
      lbl(260, 166, "TRAVELLER", 312, 176, "tl cw") +
      lbl(168, 167, "SHEET (trims)", 206, 214, "tl") +
      tx(8, 230, "Thin lines: shrouds and forestay hold the mast up", "ts"))
  }];

  F.m1l3 = [{
    cap: "A typical layout seen from above, bow to the right. Every model differs, so find each item on your own boat.",
    svg: svg(220, "Catamaran plan view showing engines, rudders, tanks, batteries, windlass and seacocks",
      G.water(220) +
      pa("M30 42H300Q332 42 338 58Q332 74 300 74H30Z", "fk") + pa("M30 146H300Q332 146 338 162Q332 178 300 178H30Z", "fk") +
      '<rect x="96" y="74" width="168" height="72" class="fc sk" style="stroke-width:1.2"/>' + ln(300, 74, 300, 146, "k", 3) +
      tx(180, 30, "PORT HULL", "tl c2", "middle") + tx(180, 196, "STARBOARD HULL", "tl c2", "middle") +
      tx(348, 98, "BOW →", "tl", "end") +
      '<rect x="40" y="48" width="30" height="20" rx="2" class="fw"/><rect x="40" y="152" width="30" height="20" rx="2" class="fw"/>' +
      tx(55, 62, "ENG", "tl cc", "middle") + tx(55, 166, "ENG", "tl cc", "middle") +
      ln(24, 58, 32, 58, "m", 3) + ln(24, 162, 32, 162, "m", 3) + tx(6, 110, "RUDDERS", "tl cm") + ln(28, 100, 28, 64, "m", .7) + ln(28, 116, 28, 156, "m", .7) +
      '<rect x="80" y="50" width="34" height="16" class="fc"/>' + tx(97, 61, "FUEL", "tl", "middle") +
      '<rect x="80" y="154" width="34" height="16" class="fc"/>' + tx(97, 165, "FUEL", "tl", "middle") +
      '<rect x="150" y="50" width="38" height="16" class="fc"/>' + tx(169, 61, "HOLDING", "tl", "middle") +
      '<rect x="214" y="154" width="38" height="16" class="fc"/>' + tx(233, 165, "WATER", "tl", "middle") +
      '<rect x="214" y="50" width="38" height="16" class="fc"/>' + tx(233, 61, "WATER", "tl", "middle") +
      '<rect x="112" y="118" width="58" height="18" class="fk"/>' + tx(141, 130, "BATTERIES", "tl cc", "middle") +
      tx(180, 100, "SALOON", "tt", "middle") +
      '<circle cx="300" cy="110" r="7" class="fc sk" style="stroke-width:1.4"/>' + tx(286, 132, "WINDLASS", "tl", "end") +
      [[132, 58], [200, 58], [132, 162], [196, 162], [268, 58], [268, 162]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" class="fm"/>'; }).join("") +
      '<circle cx="196" cy="205" r="4" class="fm"/>' + tx(204, 209, "SEACOCK: a valve through the hull", "ts"))
  }, {
    cap: "WOBBLE: the check before every engine start. Then confirm cooling water is coming out of the exhaust.",
    svg: svg(96, "WOBBLE checklist tiles",
      ["W|WATER", "O|OIL", "B|BELTS", "B|BILGES", "L|LOOK", "E|ELECTRICS"].map(function (t, i) {
        var x = 6 + i * 58, p = t.split("|");
        return '<rect x="' + x + '" y="8" width="54" height="66" rx="4" class="' + (i % 2 ? "fc sl" : "fc sm") + '" style="stroke-width:1.2"/>' + tx(x + 27, 46, p[0], "big cm", "middle") + tx(x + 27, 66, p[1], "tl", "middle");
      }).join("") + tx(180, 90, "Look = look for leaks, loose hose clips, damage", "ts", "middle"))
  }];

  F.m1l4 = [{
    cap: "Seen from behind in a gust. The monohull leans and warns you. The catamaran stays flat and says nothing, so you reef by the numbers.",
    svg: svg(228, "Monohull heeling versus catamaran staying flat",
      G.water(78, 150) + ln(180, 6, 180, 214, "l", 1) +
      G.windArrows(26, 80, -90, 3, 24, 30) + G.windArrows(206, 80, -90, 3, 24, 30) +
      grp(100, 148, 24, 1, pa("M-32 -10Q0 30 32 -10Z", "fk") + '<rect x="-3" y="12" width="6" height="34" class="fk"/>' + ln(0, -10, 0, -118, "k", 2.2) + pa("M2 -112L2 -16L46 -16Z", "fm op2")) +
      tx(96, 208, "MONOHULL HEELS", "tl", "middle") + tx(96, 220, "you feel the overload", "ts", "middle") +
      pa("M230 140Q244 166 258 140Z", "fk") + pa("M302 140Q316 166 330 140Z", "fk") + '<rect x="230" y="128" width="100" height="12" class="fk"/>' +
      ln(280, 128, 280, 24, "k", 2.2) + pa("M282 30L282 124L326 124Z", "fm op2") +
      tx(280, 208, "CATAMARAN STAYS FLAT", "tl", "middle") + tx(280, 220, "watch the wind instrument", "ts", "middle"))
  }, {
    cap: "High topsides catch wind, and only about 1.3 m of boat is underwater. At low speed in a marina, the wind steers more than the rudders.",
    svg: svg(150, "Side view of a catamaran showing high windage and shallow draft",
      G.water(46, 104) + G.windArrows(28, 76, -90, 3, 18, 34, [28, 46]) +
      pa("M60 104L270 104L262 118L70 118Z", "fk") + pa("M80 104L94 70L230 70L250 104Z", "fc sk", 1.2) + pa("M130 70L140 54L200 54L210 70Z", "fc sk", 1.2) +
      ln(282, 54, 282, 104, "m", 1) + ln(277, 54, 287, 54, "m", 1) + tx(290, 82, "HIGH SIDES", "tl cm") +
      ln(282, 104, 282, 120, "k", 1) + ln(277, 120, 287, 120, "k", 1) + tx(290, 118, "1.3 M DRAFT", "tl") +
      tx(180, 140, "Shallow draft: you can anchor closer in", "ts", "middle"))
  }];

  /* ---------- Module 2 ---------- */
  F.m2l1 = [{
    cap: "Apparent wind is the true wind plus the wind your own movement makes. Sailing towards the wind, it is stronger and swings further ahead.",
    svg: svg(220, "Vector triangle of true wind, boat speed wind and apparent wind",
      G.water(220) + G.mono(190, 160, 0, 1.2) + ar(190, 120, 190, 80, "k", 1.6) + tx(178, 96, "BOAT SPEED", "tl", "end") +
      ar(266, 92, 192, 124, "2", 2) + tx(272, 98, "TRUE WIND", "tl c2") +
      ar(266, 32, 192, 122, "m", 2.4) + tx(272, 30, "APPARENT WIND", "tl cm") + tx(272, 42, "what you feel", "ts") +
      ln(266, 32, 266, 92, "2", 1, true) + tx(272, 62, "wind from", "ts") + tx(272, 73, "your speed", "ts") +
      tx(16, 26, "SAILING TOWARDS THE WIND", "tl") + tx(16, 40, "Feels stronger than it is", "ts") +
      tx(16, 170, "SAILING AWAY FROM IT", "tl") + tx(16, 184, "Feels weaker than it is.", "ts") + tx(16, 196, "Check true wind before", "ts") + tx(16, 208, "deciding not to reef.", "ts"))
  }, {
    cap: "The Beaufort scale in knots, and what each force means for a learner on a cruising catamaran.",
    svg: svg(110, "Beaufort forces 3 to 7 with knots and advice",
      [["F3", "7–10 KN", "Learning", "fg"], ["F4", "11–16 KN", "Ideal", "fg"], ["F5", "17–21 KN", "Think reef", "fw"], ["F6", "22–27 KN", "Strong: reef", "fw"], ["F7+", "28+ KN", "Stay in", "fp"]].map(function (b, i) {
        var x = 6 + i * 70;
        return '<rect x="' + x + '" y="10" width="66" height="70" rx="3" class="' + b[3] + '" opacity=".9"/>' + tx(x + 33, 36, b[0], "big cc", "middle") + tx(x + 33, 52, b[1], "tl cc", "middle") + tx(x + 33, 70, b[2], "ts cc2", "middle");
      }).join("") + tx(180, 100, "Gusts matter more than the average", "ts", "middle"))
  }];

  F.m2l2 = [(function () {
    var cx = 180, cy = 132, R = 92, g = G.water(250);
    g += pa("M" + cx + " " + cy + "L" + r(cx - R * Math.sin(50 * Math.PI / 180)) + " " + r(cy - R * Math.cos(50 * Math.PI / 180)) + "A" + R + " " + R + " 0 0 1 " + r(cx + R * Math.sin(50 * Math.PI / 180)) + " " + r(cy - R * Math.cos(50 * Math.PI / 180)) + "Z", "fm op1");
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="sl fn" style="stroke-width:1"/>';
    g += G.windArrows(180, 18, 0, 1, 0, 22) + tx(196, 20, "WIND", "tl c2");
    g += tx(180, 66, "NO-GO ZONE", "tl cm", "middle") + tx(180, 78, "about 50° each side", "ts", "middle");
    [[50, "CLOSE HAULED", 1], [-50, "CLOSE HAULED", 1], [90, "BEAM REACH", 1], [-90, "BEAM REACH", 1], [140, "BROAD REACH", 1], [-140, "BROAD REACH", 0], [180, "RUN", 1]].forEach(function (p) {
      var a = p[0] * Math.PI / 180, x = cx + R * Math.sin(a), y = cy - R * Math.cos(a), ab = Math.abs(p[0]);
      var b = Math.min(0.97, Math.max(0.12, Math.sin(Math.min(80, (ab - 30) * 0.6) * Math.PI / 180)));
      g += cat(x, y, p[0], 0.5, { boom: p[0] > 0 ? b : -b });
      if (p[2]) { var lx = cx + (R + 30) * Math.sin(a), ly = cy - (R + 22) * Math.cos(a); g += tx(lx, ly + 3, p[1], "tl", p[0] === 180 ? "middle" : p[0] > 0 ? "start" : "end"); }
    });
    return { cap: "The wind blows down the page. Turn away from it and the sails (magenta) go further out. A catamaran's no-go zone is a little wider than a monohull's.", svg: svg(250, "Points of sail around the wind", g) };
  })()];

  F.m2l3 = [{
    cap: "Tacking turns the bow through the wind to zigzag upwind. Gybing turns the stern through the wind, and the boom swings across hard unless you sheet in first.",
    svg: svg(230, "Path of a tack and of a gybe",
      G.water(230) + ln(180, 8, 180, 222, "l", 1) + G.windArrows(90, 20, 0, 3, 24, 20) + G.windArrows(270, 20, 0, 3, 24, 20) +
      pl([[60, 198], [110, 122], [62, 46]], "m", 1.6, true) +
      cat(60, 198, 33, .5, { boom: .35 }) + cat(62, 46, -32, .5, { boom: -.35 }) +
      tx(116, 118, "BOW THROUGH", "tl cm") + tx(116, 130, "THE WIND", "tl cm") +
      tx(120, 214, "TACK", "big", "middle") +
      pl([[214, 50], [262, 124], [216, 196]], "m", 1.6, true) +
      cat(214, 50, 147, .5, { boom: .8 }) + cat(216, 196, -147, .5, { boom: -.8 }) +
      tx(270, 120, "STERN THROUGH", "tl cm") + tx(270, 132, "THE WIND", "tl cm") +
      tx(270, 148, "Sheet in and centre", "ts") + tx(270, 160, "the traveller first", "ts") + tx(300, 214, "GYBE", "big", "middle"))
  }];

  F.m2l4 = [{
    cap: "Ribbons called telltales show the airflow on the front of the jib. You want both streaming straight back.",
    svg: svg(176, "Three jib telltale states",
      G.water(176) +
      [[0, "TRIMMED RIGHT", "Both streaming", "g", "g"], [120, "WINDWARD LIFTING", "Trim in or bear away", "p", "g"], [240, "LEEWARD LIFTING", "Ease out or head up", "g", "p"]].map(function (s) {
        var x = s[0], g = "";
        g += pa("M" + (x + 22) + " 44C" + (x + 62) + " 32 " + (x + 92) + " 52 " + (x + 106) + " 104", "sk fn", 2.4);
        g += s[3] === "g" ? ln(x + 34, 48, x + 58, 52, "g", 2.2) : pa("M" + (x + 34) + " 48q4 -8 8 -4t8 -6t8 -4", "sp fn", 2.2);
        g += s[4] === "g" ? ln(x + 36, 34, x + 60, 36, "g", 2.2) : pa("M" + (x + 36) + " 34q4 -8 8 -4t8 -6t8 -4", "sp fn", 2.2);
        g += tx(x + 60, 132, s[1], "tl", "middle") + tx(x + 60, 146, s[2], "ts", "middle");
        if (!x) g += tx(x + 22, 64, "windward side", "ts") + tx(x + 64, 24, "leeward side", "ts");
        return g;
      }).join("") + G.windArrows(18, 92, -60, 1, 0, 26) + ln(120, 10, 120, 160, "l", 1) + ln(240, 10, 240, 160, "l", 1) +
      tx(180, 168, "Seen from above, looking down on the jib", "ts", "middle"))
  }];

  F.m2l5 = [{
    cap: "Each reef lowers the mainsail to the next line of reef points. The wind speeds are an illustration only: use your boat's reefing table.",
    svg: svg(220, "Mainsail with three reef points and example wind speeds",
      G.water(220) + ln(60, 14, 60, 200, "k", 2.6) + ln(60, 196, 220, 196, "k", 3) +
      pa("M62 20L112 24L218 194L62 194Z", "fm op2 sm", 1.2) +
      [[160, "1ST REEF", "~18–20 kn"], [124, "2ND REEF", "~25 kn"], [88, "3RD REEF", "30+ kn"]].map(function (rf) {
        var y = rf[0], xr = 112 + (218 - 112) * (y - 24) / 170;
        return ln(62, y, xr, y, "k", 1.4, true) + tx(xr + 10, y - 2, rf[1], "tl") + tx(xr + 10, y + 10, rf[2] + " apparent, upwind", "ts");
      }).join("") +
      box(234, 20, 116, 40, "REEF BEFORE DARK", "and before the gust") + tx(180, 214, "ILLUSTRATIVE · USE YOUR BOAT'S TABLE", "tl cw", "middle"))
  }];

  /* ---------- Module 3 ---------- */
  F.m3l1 = [(function () {
    function panel(x, y, p, s, title, sub, motion) {
      var g = cat(x, y, 0, .9);
      [[-10, p], [10, s]].forEach(function (e) { if (e[1]) g += ar(x + e[0], y + (e[1] > 0 ? 34 : 18), x + e[0], y + (e[1] > 0 ? 20 : 34), e[1] > 0 ? "g" : "p", 2); });
      g += motion + tx(x, y + 58, title, "tl", "middle") + tx(x, y + 70, sub, "ts", "middle");
      return g;
    }
    var g = G.water(320) + ln(180, 8, 180, 312, "l", 1) + ln(8, 160, 352, 160, "l", 1);
    g += panel(90, 70, 1, 1, "BOTH AHEAD", "straight forward", ar(122, 80, 122, 40, "k", 2));
    g += panel(270, 70, -1, -1, "BOTH ASTERN", "straight back", ar(302, 40, 302, 80, "k", 2));
    g += panel(90, 228, 1, -1, "PORT AHEAD, STBD ASTERN", "spins clockwise on the spot", arc(90, 228, 40, -40, 40, "k", 2));
    g += panel(270, 228, 1, 0, "PORT AHEAD ONLY", "wide turn to starboard", car(278, 186, 300, 170, 322, 184, "k", 2));
    g += tx(8, 18, "GREEN = AHEAD · RED = ASTERN", "tl c2");
    return { cap: "Steering with the throttles. Leave the wheel centred: at slow speed the two engines turn the boat, not the rudders.", svg: svg(320, "Four combinations of twin engine thrust and the resulting motion", g) };
  })()];

  F.m3l2 = [{
    cap: "Stop in a crosswind and a cat slides sideways quickly, and its bows blow downwind first. Ask where the wind will put you before every manoeuvre.",
    svg: svg(200, "Catamaran drifting downwind with bows falling off",
      G.water(200) + G.windArrows(30, 100, -90, 4, 30, 34, [30, 30]) +
      cat(110, 104, 0, 1.1) + cat(180, 112, 22, 1.1, { op: .45 }) + cat(252, 124, 48, 1.1, { op: .22 }) +
      car(130, 60, 200, 44, 262, 74, "m", 1.6, true) + tx(196, 34, "BOWS BLOW OFF FIRST", "tl cm", "middle") +
      tx(110, 176, "NOW", "tl", "middle") + tx(182, 184, "+10 S", "tl c2", "middle") + tx(254, 194, "+20 S", "tl c2", "middle"))
  }, {
    cap: "A light catamaran stops quickly when you take the power off, so approach slowly. Never come in faster than you are willing to hit.",
    svg: svg(90, "Approach speed guide",
      [["DEAD SLOW", "berthing", "fg"], ["SLOW", "marina channel", "fw"], ["TOO FAST", "near a quay", "fp"]].map(function (s, i) {
        var x = 8 + i * 116; return '<rect x="' + x + '" y="12" width="108" height="50" rx="3" class="' + s[2] + '"/>' + tx(x + 54, 36, s[0], "tl cc", "middle") + tx(x + 54, 51, s[1], "ts cc2", "middle");
      }).join("") + tx(180, 82, "Short bursts of power, then neutral, then watch", "ts", "middle"))
  }];

  F.m3l3 = [(function () {
    var g = G.water(260) + '<rect x="0" y="0" width="360" height="40" class="fla"/>' + ln(0, 40, 232, 40, "k", 1.2) + tx(8, 24, "QUAY", "tl");
    [62, 178].forEach(function (x) { g += cat(x, 82, 180, 1.05, { op: .5 }); });
    g += cat(120, 96, 180, 1.05);
    g += '<rect x="96" y="40" width="48" height="74" class="sm dsh fn" style="stroke-width:1.2"/>';
    g += ln(108, 66, 104, 40, "k", 1.6) + ln(132, 66, 138, 40, "k", 1.6) + '<rect x="100" y="36" width="8" height="6" class="fk"/><rect x="134" y="36" width="8" height="6" class="fk"/>';
    g += pl([[150, 42], [150, 230], [124, 236]], "2", 1.2, true) + '<rect x="114" y="230" width="20" height="12" class="fk"/>' + ln(124, 230, 112, 128, "m", 1.8);
    g += G.windArrows(20, 170, -90, 2, 30, 26, [20, 140]);
    g += tx(156, 182, "LAZY LINE", "tl c2") + tx(156, 194, "on the seabed", "ts") + tx(140, 254, "CONCRETE BLOCK", "tl", "middle");
    g += '<rect x="226" y="48" width="130" height="200" rx="4" class="fc sl" style="stroke-width:1"/>';
    ["Fenders out, lines", "and boat hook ready", "Reverse in slowly", "steering on engines", "Windward stern line", "goes ashore first", "Lift the lazy line,", "walk it to the bow", "That engine in", "NEUTRAL meanwhile"].forEach(function (t, i) {
      if (i % 2 === 0) g += '<circle cx="240" cy="' + (68 + (i / 2) * 37) + '" r="8" class="fm"/>' + tx(240, 72 + (i / 2) * 37, (i / 2 + 1) + "", "tl cc", "middle");
      g += tx(252, 66 + Math.floor(i / 2) * 37 + (i % 2) * 11, t, i % 2 ? "ts" : "tl");
    });
    return { cap: "Stern-to on a lazy line, the standard Croatian marina berth. The lazy line runs from the quay along the seabed to a block; you lift it and lead it to the bow.", svg: svg(260, "Plan view of a stern-to berth with stern lines and lazy line", g) };
  })(), {
    cap: "The same berth from the side. The lazy line holds the bows off the quay, so the propellers must stay clear of it until it is cleated at the bow.",
    svg: svg(160, "Side view of stern-to berth and lazy line",
      G.water(110, 50) + '<rect x="0" y="20" width="44" height="140" class="fla"/>' + pa("M0 140L360 148L360 160L0 160Z", "fla") +
      pa("M62 50L222 50L214 64L70 64Z", "fk") + pa("M80 50L90 30L190 30L204 50Z", "fc sk", 1.2) +
      ln(62, 46, 44, 24, "k", 1.6) + tx(50, 14, "STERN LINES", "tl") +
      pl([[44, 136], [300, 144]], "2", 1.2, true) + '<rect x="296" y="134" width="22" height="12" class="fk"/>' + ln(304, 134, 222, 52, "m", 1.8) +
      tx(292, 90, "LAZY LINE", "tl cm") + tx(292, 102, "TO THE BOW", "tl cm") + tx(140, 132, "lies on the seabed until lifted", "ts", "middle") +
      tx(76, 82, "PROPS", "tl cp") + '<circle cx="80" cy="70" r="4" class="fp"/>')
  }];

  F.m3l4 = [{
    cap: "On a buoy, a line from each bow through the buoy's ring makes a V-shaped bridle, so the load is shared and the cat lies straight.",
    svg: svg(170, "Catamaran on a mooring buoy with a bridle",
      G.water(170) + G.windArrows(180, 20, 0, 3, 30, 22) +
      cat(180, 120, 0, 1.25) + '<circle cx="180" cy="52" r="7" class="fw"/>' + ln(166, 84, 180, 52, "m", 1.8) + ln(194, 84, 180, 52, "m", 1.8) +
      tx(196, 50, "BUOY", "tl") + tx(212, 74, "BRIDLE", "tl cm") + tx(180, 166, "Approach slowly into the wind", "ts", "middle"))
  }, {
    cap: "Let out at least five times the depth in chain, more if wind is forecast. Drop on pale sand, never on dark seagrass.",
    svg: svg(200, "Side view of anchoring with five to one scope over sand and seagrass",
      G.water(140, 40) + '<rect x="0" y="0" width="360" height="40" class="fc"/>' + G.windArrows(36, 22, -90, 1, 0, 30) +
      pa("M0 152L210 160L360 166L360 200L0 200Z", "fla") +
      [222, 240, 258, 276, 294, 312, 330].map(function (x) { return pa("M" + x + " 164q-3 -10 0 -18M" + (x + 4) + " 164q3 -12 0 -20", "sg fn", 1.6); }).join("") +
      pa("M252 40L332 40L326 50L258 50Z", "fk") + pa("M272 40L280 26L314 26L320 40Z", "fc sk", 1) +
      pa("M254 46Q150 120 60 154", "sk fn dsh", 1.8) + pa("M52 154l8 -6l8 6l-8 4z", "fk") +
      ln(348, 40, 348, 164, "k", 1) + tx(344, 108, "6 M", "tl", "end") +
      tx(140, 92, "CHAIN 30 M = 5 × DEPTH", "tl cm", "middle") +
      tx(20, 190, "PALE SAND: good holding", "tl") + tx(214, 190, "DARK SEAGRASS: poor, protected", "tl"))
  }];

  F.m3l5 = [{
    cap: "The departure routine, in order. Read it aloud every time in your first season.",
    svg: svg(130, "Six departure steps",
      G.chevrons(["FORECAST|+ PLAN B", "WOBBLE|ENGINES WARM", "HATCHES, STOW|SHORE POWER OFF", "BRIEF|THE CREW", "DROP LAZY|LINE, LET SINK", "STERN LINES|OFF, GO"], 8, 52, 3))
  }, {
    cap: "Coming back: call the marina on VHF, usually channel 17 in Croatia, and arrive with daylight to spare.",
    svg: svg(70, "Arrival steps",
      G.chevrons(["CALL MARINA|VHF CH 17", "SAILS DOWN|OUTSIDE", "FENDERS|+ LINES READY", "IN WITH|DAYLIGHT"], 8, 52, 4))
  }];
})();
(function () {
  "use strict";
  var G = window.G, F = G.F, B = G.BUOY, svg = G.svg, tx = G.tx, ln = G.ln, ar = G.ar, car = G.car, arc = G.arc, grp = G.grp, cat = G.cat, mono = G.mono, power = G.power, lbl = G.lbl, box = G.box, pa = G.pa, pl = G.pl, r = G.r;
  function dot(x, y, c, rad) { return '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + (rad || 3) + '" class="f' + (c || "k") + '"/>'; }
  function fill(c) { return ' style="fill:' + c + ';stroke:var(--ink2);stroke-width:.6"'; }
  function wedge(cx, cy, R, a0, a1, color, op) {
    function p(d) { var t = d * Math.PI / 180; return r(cx + R * Math.sin(t)) + " " + r(cy - R * Math.cos(t)); }
    return '<path d="M' + cx + " " + cy + "L" + p(a0) + "A" + R + " " + R + " 0 " + (a1 - a0 > 180 ? 1 : 0) + " 1 " + p(a1) + 'Z" style="fill:' + color + ";opacity:" + (op || .45) + ';stroke:var(--ink2);stroke-width:.6"/>';
  }

  /* ---------- Module 4 ---------- */
  F.m4l1 = [(function () {
    var g = G.water(240) + ln(180, 8, 180, 232, "l", 1);
    for (var i = 0; i < 4; i++) {
      var o1 = [110, 80 + 30 * (4 - i)], b1 = [110 - 24 * (4 - i), 80];
      g += ln(o1[0], o1[1], b1[0], b1[1], "2", .8) + dot(o1[0], o1[1], "m") + dot(b1[0], b1[1], "k") + tx(o1[0] + 6, o1[1] + 4, (i + 1) + "", "ts");
      var o2 = [290, 200 - 30 * i], b2 = [196 + 36 * i, 80];
      g += ln(o2[0], o2[1], b2[0], b2[1], "2", .8) + dot(o2[0], o2[1], "m") + dot(b2[0], b2[1], "k") + tx(o2[0] + 6, o2[1] + 4, (i + 1) + "", "ts");
    }
    g += pa("M104 74l12 12M116 74l-12 12", "sp", 2.4) + tx(116, 66, "MEET HERE", "tl cp");
    g += tx(90, 222, "STEADY BEARING", "tl", "middle") + tx(90, 234, "= risk of collision: act early", "ts", "middle");
    g += tx(270, 222, "BEARING CHANGING", "tl", "middle") + tx(270, 234, "= she passes ahead of you", "ts", "middle");
    g += tx(8, 20, "YOU", "tl cm") + dot(34, 16, "m") + tx(44, 20, "OTHER VESSEL", "tl") + dot(116, 16, "k");
    return { cap: "Line the other vessel up against part of your own boat, such as a shroud. If she stays lined up while getting closer, you are on a collision course.", svg: svg(240, "Steady versus changing bearing over four time steps", g) };
  })()];

  F.m4l2 = [{
    cap: "Left: on opposite tacks, the boat with the wind over her port side gives way. Right: on the same tack, the boat nearer the wind keeps clear.",
    svg: svg(230, "Port tack meeting starboard tack, and windward meeting leeward",
      G.water(230) + ln(180, 8, 180, 222, "l", 1) + G.windArrows(90, 20, 0, 3, 24, 18) + G.windArrows(270, 20, 0, 3, 24, 18) +
      cat(50, 160, 45, .55, { boom: .35 }) + cat(140, 160, -45, .55, { boom: -.35 }) +
      ar(62, 146, 92, 116, "2", 1.2, true) + ar(128, 146, 98, 116, "2", 1.2, true) +
      tx(50, 196, "PORT TACK", "tl cp", "middle") + tx(50, 208, "gives way", "ts", "middle") +
      tx(140, 196, "STARBOARD TACK", "tl cg", "middle") + tx(140, 208, "stands on", "ts", "middle") +
      cat(232, 110, 45, .55, { boom: .35 }) + cat(276, 154, 45, .55, { boom: .35 }) +
      tx(232, 76, "WINDWARD", "tl cp", "middle") + tx(232, 88, "keeps clear", "ts", "middle") +
      tx(300, 196, "LEEWARD", "tl cg", "middle") + tx(300, 208, "stands on", "ts", "middle"))
  }];

  F.m4l3 = [{
    cap: "Three meetings under engine. Head on, both turn to starboard. Crossing, the vessel that sees the other on her starboard side gives way. Overtaking, the overtaker keeps clear.",
    svg: svg(236, "Head-on, crossing and overtaking situations for power-driven vessels",
      G.water(236) + ln(120, 8, 120, 228, "l", 1) + ln(240, 8, 240, 228, "l", 1) +
      power(60, 186, 0, .55) + power(60, 46, 180, .55) +
      car(60, 162, 60, 124, 88, 104, "m", 1.6, true) + car(60, 70, 60, 110, 32, 130, "2", 1.4, true) +
      tx(60, 214, "HEAD ON", "tl", "middle") + tx(60, 226, "both to starboard", "ts", "middle") +
      power(164, 186, 0, .55) + power(214, 98, 270, .55) + dot(214, 104, "p", 3) +
      car(164, 162, 176, 116, 234, 86, "m", 1.6, true) + ar(196, 98, 150, 98, "2", 1.2, true) +
      tx(180, 214, "CROSSING", "tl", "middle") + tx(180, 226, "you give way", "ts", "middle") +
      power(300, 96, 0, .55) + power(300, 186, 0, .55) +
      car(300, 162, 334, 120, 326, 58, "m", 1.6, true) +
      tx(300, 214, "OVERTAKING", "tl", "middle") + tx(300, 226, "overtaker keeps clear", "ts", "middle") +
      tx(6, 16, "YOU = BOTTOM BOAT · MAGENTA = YOUR TURN", "tl c2"))
  }];

  F.m4l4 = [(function () {
    var rows = [["NOT UNDER COMMAND", "broken down", "nuc"], ["RESTRICTED IN ABILITY TO MANOEUVRE", "dredger, diving boat", "ram"], ["CONSTRAINED BY DRAUGHT", "deep ship in a channel", "cbd"], ["FISHING", "with nets or trawl", "fish"], ["SAILING", "under sail alone", "sail"], ["POWER-DRIVEN", "including motorsailing", "pow"]];
    var g = G.water(250) + tx(40, 16, "DAY SHAPE", "tl c2", "middle");
    rows.forEach(function (rw, i) {
      var y = 40 + i * 35, x = 40, b = B.blk;
      g += '<rect x="70" y="' + (y - 14) + '" width="230" height="28" rx="3" class="' + (i >= 4 ? "fc sm" : "fc sl") + '" style="stroke-width:1"/>';
      g += tx(80, y - 1, rw[0], "tl") + tx(80, y + 10, rw[1], "ts");
      if (rw[2] === "nuc") g += '<circle cx="' + x + '" cy="' + (y - 7) + '" r="5"' + fill(b) + '/><circle cx="' + x + '" cy="' + (y + 6) + '" r="5"' + fill(b) + "/>";
      if (rw[2] === "ram") g += '<circle cx="' + x + '" cy="' + (y - 11) + '" r="3.6"' + fill(b) + '/><path d="M' + x + " " + (y - 5) + "l4 5 -4 5 -4 -5z\"" + fill(b) + '/><circle cx="' + x + '" cy="' + (y + 11) + '" r="3.6"' + fill(b) + "/>";
      if (rw[2] === "cbd") g += '<rect x="' + (x - 4) + '" y="' + (y - 9) + '" width="8" height="18"' + fill(b) + "/>";
      if (rw[2] === "fish") g += '<path d="M' + (x - 5) + " " + (y - 10) + "h10l-5 10z M" + (x - 5) + " " + (y + 10) + "h10l-5 -10z\"" + fill(b) + "/>";
      if (rw[2] === "pow") g += '<path d="M' + (x - 5) + " " + (y - 6) + 'h10l-5 10z"' + fill(b) + "/>" + tx(x, y + 14, "if sails up", "ts", "middle");
    });
    g += tx(304, 184, "← YOU", "tl cm") + tx(304, 219, "← YOU", "tl cm");
    g += ar(340, 230, 340, 32, "k", 1.6) + tx(334, 120, "MORE PRIORITY", "tl", "middle").replace("<text", '<text transform="rotate(-90 334 120)"');
    return { cap: "Vessels that can manoeuvre less get priority. Those above you on the ladder have right of way over you. By day they show these black shapes in the rigging.", svg: svg(250, "Priority ladder of vessel types with day shapes", g) };
  })()];

  F.m4l5 = [{
    cap: "Where each light shines, seen from above. Sidelights cover 112.5° each, the masthead light 225° forward, the stern light 135° behind. Together they make a full circle.",
    svg: svg(240, "Arcs of navigation lights around a vessel",
      G.water(240) + wedge(180, 124, 104, -112.5, 112.5, "#e9dca5", .55) + wedge(180, 124, 76, -112.5, 0, "#c8281e", .45) + wedge(180, 124, 76, 0, 112.5, "#1f8a46", .45) + wedge(180, 124, 76, 112.5, 247.5, "#ffffff", .7) +
      power(180, 124, 0, .7) +
      tx(180, 14, "MASTHEAD 225° · white · under engine only", "tl", "middle") +
      tx(70, 110, "PORT", "tl cp", "end") + tx(70, 122, "red 112.5°", "ts", "end") +
      tx(290, 110, "STARBOARD", "tl cg") + tx(290, 122, "green 112.5°", "ts") +
      tx(180, 222, "STERN 135° · white", "tl", "middle") + tx(180, 234, "at anchor: one all-round white light instead", "ts", "middle"))
  }, {
    cap: "Sound signals. A short blast lasts about one second, a prolonged blast four to six seconds.",
    svg: svg(176, "Table of sound signals",
      [["Turning to starboard", "s"], ["Turning to port", "ss"], ["Engines going astern", "sss"], ["I doubt your intentions", "sssss"], ["Fog, under power · every 2 min", "P"], ["Fog, under sail · every 2 min", "Pss"]].map(function (row, i) {
        var y = 20 + i * 26, x = 214, g = tx(10, y + 4, row[0], "tl");
        row[1].split("").forEach(function (c) { g += '<rect x="' + x + '" y="' + (y - 4) + '" width="' + (c === "P" ? 34 : 9) + '" height="9" rx="4.5" class="fm"/>'; x += (c === "P" ? 40 : 14); });
        return g + ln(8, y + 12, 352, y + 12, "l", .6);
      }).join("") + tx(10, 172, "● short (about 1 s)   ▬ prolonged (4–6 s)", "ts"))
  }];

  /* ---------- Module 5 ---------- */
  F.m5l1 = [(function () {
    var g = '<rect width="360" height="230" class="fc"/>' + pa("M40 0H360V230H40Z", "fsh");
    g += pa("M250 0C270 40 300 60 296 92C292 120 330 150 360 160V0Z", "fla sk", .8);
    g += pa("M206 0C226 50 250 80 248 110C246 140 300 180 360 196", "s2 fn dsh", 1);
    [[70, 36, "40"], [150, 30, "36"], [110, 166, "33"], [176, 192, "28"], [232, 132, "18"], [262, 172, "12"], [286, 118, "7"], [306, 198, "4"], [196, 56, "25"]].forEach(function (s) { g += tx(s[0], s[1], s[2], "snd"); });
    g += '<circle cx="200" cy="92" r="9" class="s2 fn dsh" style="stroke-width:1"/>' + pa("M194 92h12M200 86v12", "sk", 1.6) + tx(200, 116, "ROCK", "tl", "middle");
    g += pa("M296 86l-4 -12q4 -6 8 0z", "fm") + dot(296, 88, "k", 2) + tx(304, 82, "LIGHTHOUSE", "tl cm");
    for (var m = 0; m <= 3; m++) {
      var y = 25 + m * 60;
      if (m < 3) g += '<rect x="0" y="' + y + '" width="12" height="60"' + (m % 2 ? ' class="fk"' : ' class="fc sk" style="stroke-width:.6"') + "/>";
      g += tx(16, y + 4, "43°" + (32 - m) + "′", "ts");
    }
    for (var t = 0; t <= 18; t++) g += ln(12, 25 + t * 10, t % 6 ? 16 : 20, 25 + t * 10, "k", .6);
    g += pl([[22, 85], [50, 115], [22, 145]], "m", 1.6) + tx(58, 112, "DIVIDERS: 1′ OF LATITUDE", "tl cm") + tx(58, 124, "= 1 NAUTICAL MILE (1,852 M)", "tl cm");
    g += ln(80, 205, 140, 205, "k", 2) + ln(80, 200, 80, 210, "k", 1) + ln(140, 200, 140, 210, "k", 1) + tx(110, 222, "1 NM", "tl", "middle");
    g += tx(170, 222, "Depths in metres · dashed: 10 m contour", "ts");
    return { cap: "Reading a chart: soundings in metres, a contour line, a rock symbol and a light. Measure distance on the latitude scale at the side, where one minute is one nautical mile.", svg: svg(230, "Chart excerpt with latitude scale, soundings, rock and lighthouse", g) };
  })()];

  F.m5l2 = [(function () {
    var cx = 90, cy = 112, R = 68, g = G.water(220) + ln(180, 8, 180, 212, "l", 1);
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="fc sk" style="stroke-width:1"/>';
    for (var d = 0; d < 360; d += 10) { var t = d * Math.PI / 180, l = d % 90 ? 5 : 10; g += ln(cx + R * Math.sin(t), cy - R * Math.cos(t), cx + (R - l) * Math.sin(t), cy - (R - l) * Math.cos(t), "k", .8); }
    [["000", 0], ["090", 90], ["180", 180], ["270", 270]].forEach(function (p) { var t = p[1] * Math.PI / 180; g += tx(cx + (R - 20) * Math.sin(t), cy - (R - 20) * Math.cos(t) + 3, p[0], "tl", "middle"); });
    g += ar(cx, cy, cx, cy - R + 4, "k", 1.6) + ar(cx, cy, cx + (R - 4) * Math.sin(5 * Math.PI / 180), cy - (R - 4) * Math.cos(5 * Math.PI / 180), "m", 1.6);
    g += tx(cx - 6, cy - R - 6, "TRUE", "tl", "end") + tx(cx + 10, cy - R - 6, "MAGNETIC", "tl cm");
    g += tx(cx, 200, "VARIATION about 5° EAST", "tl", "middle") + tx(cx, 212, "printed on the chart's rose", "ts", "middle");
    g += pa("M180 0H360V58C330 70 300 52 270 66C240 78 210 60 180 72Z", "fla sk", .8);
    g += pa("M226 46h8v-10h-8zM230 30v-8M226 26h8", "sk fn", 1.4) + tx(224, 20, "CHURCH", "tl", "end");
    g += '<rect x="326" y="36" width="8" height="18" class="fk"/>' + tx(330, 30, "TOWER", "tl", "middle");
    g += ln(230, 52, 284, 210, "m", 1.2, true) + ln(330, 54, 252, 194, "m", 1.2, true);
    g += pa("M264 166l12 0l-6 -10z", "fk") + tx(286, 176, "FIX", "tl");
    g += tx(236, 120, "341°", "tl cm", "end") + tx(314, 120, "029°", "tl cm");
    g += tx(270, 212, "Two bearings cross at your position", "ts", "middle");
    return { cap: "Left: magnetic north sits about 5° east of true north in the Adriatic. Right: bearings on two charted landmarks cross at your position, which works when the electronics don't.", svg: svg(220, "Compass rose with variation, and a two-bearing position fix", g) };
  })()];

  F.m5l3 = [{
    cap: "Cover the one you want: distance equals speed times time. At 6 knots you cover one nautical mile every 10 minutes.",
    svg: svg(200, "Speed distance time triangle and a one-hour timeline at six knots",
      G.water(200) + pa("M30 134L170 134L100 20Z", "fc sk", 1.4) + ln(52, 98, 148, 98, "k", 1.2) + ln(100, 98, 100, 134, "k", 1.2) +
      tx(100, 80, "D", "big", "middle") + tx(76, 124, "S", "big", "middle") + tx(124, 124, "T", "big", "middle") +
      tx(196, 34, "D = S × T", "tl") + tx(196, 52, "T = D ÷ S", "tl") + tx(196, 70, "S = D ÷ T", "tl") +
      tx(196, 96, "18 nm at 6 kn = 3 hours", "ts") + tx(196, 110, "85 nm at 6.5 kn ≈ 13 hours", "ts") +
      ln(20, 170, 340, 170, "k", 1.4) +
      [0, 1, 2, 3, 4, 5, 6].map(function (i) { var x = 20 + i * 53.3; return ln(x, 164, x, 176, "k", 1) + tx(x, 188, (i * 10) + " min", "ts", "middle") + (i ? tx(x - 26, 162, i + " nm", "tl cm", "middle") : ""); }).join(""))
  }];

  F.m5l4 = [(function () {
    function can(x, y) { return '<rect x="' + (x - 6) + '" y="' + (y - 9) + '" width="12" height="18"' + fill(B.red) + "/>"; }
    function cone(x, y) { return '<path d="M' + (x - 7) + " " + (y + 9) + "L" + (x + 7) + " " + (y + 9) + "L" + x + " " + (y - 10) + 'Z"' + fill(B.grn) + "/>"; }
    var g = G.water(240) + pa("M0 0H360V30H230V40H210V30H150V40H130V30H0Z", "fla sk", .8);
    g += can(130, 70) + can(122, 126) + can(114, 182) + cone(230, 70) + cone(238, 126) + cone(246, 182);
    g += mono(180, 206, 0, .6) + ar(180, 186, 180, 150, "m", 1.6);
    g += tx(100, 100, "RED TO PORT", "tl cp", "end") + tx(100, 112, "can shape", "ts", "end");
    g += tx(262, 100, "GREEN TO STARBOARD", "tl cg") + tx(262, 112, "cone shape", "ts");
    g += tx(180, 20, "HARBOUR", "tl", "middle") + tx(180, 234, "ENTERING FROM SEA · EUROPE (IALA A)", "tl", "middle");
    g += tx(8, 222, "USA is the reverse", "ts cw");
    return { cap: "Entering a harbour in Croatia or Italy: red marks on your port side, green on your starboard side. This is the opposite of the American rule.", svg: svg(240, "Harbour entrance with red and green lateral marks", g) };
  })(), (function () {
    function cardinal(x, y, t) {
      var b = B.blk, yl = B.yel, g = "", bands = { N: [b, yl], S: [yl, b], E: [b, yl, b], W: [yl, b, yl] }[t];
      bands.forEach(function (c, i) { var h = 30 / bands.length; g += '<rect x="' + (x - 7) + '" y="' + r(y - 15 + i * h) + '" width="14" height="' + r(h) + '"' + fill(c) + "/>"; });
      g += ln(x, y - 15, x, y - 18, "k", 1);
      var up = function (cy) { return '<path d="M' + (x - 6) + " " + (cy + 4) + "h12l-6 -9z\"" + fill(b) + "/>"; }, dn = function (cy) { return '<path d="M' + (x - 6) + " " + (cy - 4) + "h12l-6 9z\"" + fill(b) + "/>"; };
      var top = { N: [up, up], S: [dn, dn], E: [up, dn], W: [dn, up] }[t];
      g += top[0](y - 32) + top[1](y - 21);
      return g;
    }
    var g = G.water(250) + '<circle cx="180" cy="132" r="22" class="sp fn dsh" style="stroke-width:1.2"/>' + pa("M172 132h16M180 124v16", "sk", 2) + tx(180, 168, "DANGER", "tl cp", "middle");
    g += cardinal(180, 66, "N") + cardinal(268, 140, "E") + cardinal(180, 226, "S") + cardinal(92, 140, "W");
    g += tx(198, 52, "NORTH: pass north", "tl") + tx(198, 64, "cones both up", "ts");
    g += tx(282, 128, "EAST", "tl") + tx(282, 140, "points apart", "ts") + tx(282, 152, "(an egg)", "ts");
    g += tx(198, 222, "SOUTH: pass south", "tl") + tx(198, 234, "cones both down", "ts");
    g += tx(78, 128, "WEST", "tl", "end") + tx(78, 140, "points together", "ts", "end") + tx(78, 152, "(a wine glass)", "ts", "end");
    g += '<rect x="327" y="206" width="12" height="24"' + fill(B.blk) + '/><rect x="327" y="214" width="12" height="8"' + fill(B.red) + '/><circle cx="333" cy="200" r="3.6"' + fill(B.blk) + '/><circle cx="333" cy="191" r="3.6"' + fill(B.blk) + "/>";
    g += tx(352, 176, "ISOLATED DANGER", "tl", "end") + tx(352, 244, "sits on the hazard", "ts", "end");
    return { cap: "Cardinal marks are yellow and black and name the side of safe water. The two cones on top tell you which one you are looking at, even at a distance.", svg: svg(250, "Four cardinal marks around a danger, plus an isolated danger mark", g) };
  })()];

  F.m5l5 = [(function () {
    var g = G.water(210) + ln(180, 8, 180, 202, "l", 1), cx = 90, cy = 100, R = 52;
    [["A", "APPRAISE", 0], ["P", "PLAN", 90], ["E", "EXECUTE", 180], ["M", "MONITOR", 270]].forEach(function (s) {
      var t = s[2] * Math.PI / 180, x = cx + R * Math.sin(t), y = cy - R * Math.cos(t);
      g += '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="15" class="fm"/>' + tx(x, y + 5, s[0], "big cc", "middle");
      g += tx(x, y + (s[2] === 0 ? -20 : 28), s[1], "tl", "middle");
    });
    g += arc(cx, cy, R, 22, 68, "k", 1.2) + arc(cx, cy, R, 112, 158, "k", 1.2) + arc(cx, cy, R, 202, 248, "k", 1.2) + arc(cx, cy, R, 292, 338, "k", 1.2);
    g += pa("M180 0H360V40C320 50 280 30 250 46C220 60 200 40 180 50Z", "fla sk", .8) + tx(300, 20, "DEPART", "tl", "middle");
    g += pl([[300, 44], [276, 92], [300, 140], [250, 188]], "m", 1.6, true);
    [[276, 92, "WP1"], [300, 140, "WP2"], [250, 188, "ARRIVE"]].forEach(function (w) { g += '<circle cx="' + w[0] + '" cy="' + w[1] + '" r="4" class="fc sm" style="stroke-width:1.4"/>' + tx(w[0] + 8, w[1] + 3, w[2], "tl cm"); });
    g += '<circle cx="320" cy="96" r="9" class="sp fn dsh" style="stroke-width:1"/>' + pa("M314 96h12M320 90v12", "sk", 1.4) + tx(334, 100, "ROCK", "tl");
    g += pa("M212 120v14M206 126h12M204 132q8 8 16 0", "sk fn", 1.4) + tx(212, 148, "PLAN B", "tl", "middle") + tx(212, 160, "bolt-hole", "ts", "middle");
    return { cap: "APEM keeps going round until you arrive. A good plan marks hazards along the route and at least one bolt-hole if the weather turns.", svg: svg(210, "APEM cycle and a sketched passage plan with waypoints, hazard and bolt-hole", g) };
  })()];

  F.m5l6 = [{
    cap: "Dalmatia's tide rises and falls only a few tens of centimetres. Many of the world's coasts move several metres, with currents to match, so you need tidal practice elsewhere.",
    svg: svg(190, "Tidal range comparison with a person for scale",
      G.water(190) + ln(20, 160, 340, 160, "k", 1.2) +
      pa("M60 160v-26M60 134l-7 12M60 134l7 12M60 146l-8 14M60 146l8 14", "sk fn", 2) + '<circle cx="60" cy="124" r="6" class="fk"/>' + tx(60, 176, "PERSON 1.8 M", "tl", "middle") +
      '<rect x="128" y="152" width="44" height="8" class="fm"/>' + tx(150, 144, "~0.3 M", "tl cm", "middle") + tx(150, 176, "DALMATIA", "tl", "middle") +
      '<rect x="228" y="60" width="44" height="100" class="f2" opacity=".6"/>' + tx(250, 52, "SEVERAL METRES", "tl", "middle") + tx(250, 176, "MANY TIDAL COASTS", "tl", "middle") +
      tx(340, 186, "ILLUSTRATIVE", "tl tiny cw", "end"))
  }];

  /* ---------- Module 6 ---------- */
  F.m6l1 = [{
    cap: "Read a forecast in this order, every morning and evening. Then watch the barometer: a fast fall means wind is coming.",
    svg: svg(220, "Forecast reading order and a falling barometer trace",
      G.chevrons(["WARNINGS", "GENERAL|SITUATION", "WIND FOR|YOUR AREA", "TREND|NEXT DAYS"], 6, 40, 4) +
      ln(44, 80, 44, 190, "k", 1) + ln(44, 190, 340, 190, "k", 1) + tx(40, 88, "1018", "ts", "end") + tx(40, 190, "1006", "ts", "end") + tx(40, 100, "hPa", "ts", "end") +
      pl([[44, 96], [100, 94], [150, 96], [200, 100], [240, 120], [280, 150], [320, 178]], "m", 2.2) +
      tx(150, 86, "steady", "ts", "middle") + tx(288, 124, "FAST FALL:", "tl cm") + tx(288, 136, "wind coming", "ts") +
      tx(190, 208, "ILLUSTRATIVE · 24 HOURS", "tl tiny c2", "middle"))
  }];

  F.m6l2 = [(function () {
    var X = function (h) { return 44 + (h - 6) * 20; }, Y = function (k) { return 170 - k * 6; };
    var pts = [[6, .5], [9, 1], [11, 4], [12, 8], [13, 12], [14, 15], [15, 17], [16, 16], [17, 13], [18, 9], [19, 5], [20, 2], [21, 1]];
    var g = G.water(210) + '<rect x="' + X(6) + '" y="' + Y(21) + '" width="' + (X(21) - X(6)) + '" height="' + (Y(11) - Y(21)) + '" class="fg" opacity=".12"/>';
    g += '<rect x="' + X(6) + '" y="40" width="' + (X(11) - X(6)) + '" height="130" class="f2" opacity=".1"/>' + tx((X(6) + X(11)) / 2, 54, "MOTOR, PRACTISE", "tl", "middle") + tx((X(6) + X(11)) / 2, 66, "calm morning", "ts", "middle");
    g += tx((X(13) + X(17)) / 2, 54, "SAIL", "tl cm", "middle") + tx(X(18.4), 86, "F4–5 band", "ts cg");
    g += ln(44, 170, 344, 170, "k", 1) + ln(44, 40, 44, 170, "k", 1);
    [6, 9, 12, 15, 18, 21].forEach(function (h) { g += tx(X(h), 184, (h < 10 ? "0" : "") + h + ":00", "ts", "middle"); });
    [0, 10, 20].forEach(function (k) { g += tx(40, Y(k) + 3, k + " kn", "ts", "end"); });
    g += pl(pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), "m", 2.4);
    g += G.windArrows(320, 38, 135, 1, 0, 22) + tx(300, 30, "FROM NW", "tl", "end");
    g += tx(190, 204, "ILLUSTRATIVE SUMMER DAY", "tl tiny c2", "middle");
    return { cap: "The maestral's daily rhythm: calm mornings, building from late morning, strongest in the afternoon, gone by sunset.", svg: svg(210, "Graph of maestral wind speed through a summer day", g) };
  })()];

  F.m6l3 = [{
    cap: "Bura pours off the coastal mountains as a cold north-easterly. A cloud cap on the ridge is the classic sign. Gusts slam down onto the sea and whip up short, steep waves.",
    svg: svg(220, "Cross-section of bura wind falling from mountains onto the sea",
      G.water(70, 150) + pa("M200 150L250 90L300 46L330 60L360 54V220H200Z", "fla sk", .8) + '<rect x="200" y="150" width="160" height="70" class="fla"/>' +
      '<ellipse cx="300" cy="40" rx="40" ry="11" class="fc sk" style="stroke-width:1"/><ellipse cx="322" cy="34" rx="24" ry="9" class="fc"/>' +
      tx(300, 18, "CLOUD CAP ON THE RIDGE", "tl", "middle") +
      car(320, 64, 260, 76, 214, 136, "m", 2.4) + car(290, 70, 236, 90, 196, 150, "m", 2.4) +
      ar(180, 140, 120, 140, "m", 2) + ar(150, 156, 80, 156, "m", 2) + ar(110, 140, 40, 140, "m", 2) +
      pa("M20 152l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6", "sk fn", 1) +
      tx(90, 110, "VIOLENT GUSTS", "tl cm", "middle") + tx(90, 122, "short, steep waves", "ts", "middle") +
      tx(280, 200, "LAND (NE)", "tl", "middle") + tx(20, 196, "SEA (SW)", "tl") + tx(20, 208, "Be tied up before it arrives", "ts"))
  }];

  F.m6l4 = [(function () {
    var P = G.mapper(12.8, 19.0, 40.9, 44.9, 360, 0, 0), g = P.base(), h = Math.round(P.h);
    g += P.dot(43.51, 16.44, "SPLIT", 6, -4) + P.dot(42.65, 18.09, "DUBROVNIK", 6, -4) + P.dot(43.62, 13.51, "ANCONA", 4, 12) + P.dot(41.13, 16.87, "BARI", -6, 12, "end");
    [[41.4, 18.4, 42.4, 16.6], [41.7, 17.6, 42.9, 15.6], [42.4, 17.2, 43.5, 15.0], [43.0, 16.0, 44.0, 14.2]].forEach(function (a) { var p = P(a[0], a[1]), q = P(a[2], a[3]); g += ar(p[0], p[1], q[0], q[1], "m", 2.4); });
    g += tx(10, h - 58, "JUGO FROM THE SE", "tl cm") + tx(10, h - 46, "blows the length of the sea:", "ts") + tx(10, h - 34, "big waves, rain, low pressure", "ts");
    g += G.nfn(h);
    return { cap: "Jugo blows from the south-east along the whole length of the Adriatic, so waves have a long run to build. Harbours open to the south become dangerous.", svg: svg(h, "Map of the Adriatic with jugo wind arrows from the south-east", g) };
  })(), {
    cap: "After a jugo the front passes and the wind can swing to north-west or bura within minutes. Pick shelter that works for both directions.",
    svg: svg(70, "Wind shift sequence after jugo",
      G.chevrons(["JUGO (SE)|builds 1–2 days", "FRONT|PASSES", "SWINGS NW|OR BURA (NE)"], 8, 52, 3))
  }];

  F.m6l5 = [{
    cap: "A nevera is a summer squall, usually arriving from the west on a hot afternoon. It can bring 40 knots or more and pass in under an hour.",
    svg: svg(210, "Thunderstorm anvil cloud with gust front approaching an anchored catamaran",
      G.water(70, 140) + '<path d="M10 40Q60 18 150 24L170 30L120 36Q110 60 120 100L20 100Q12 70 30 48Z" style="fill:#3a4652;opacity:.85"/>' +
      [30, 46, 62, 78, 94].map(function (x) { return ln(x, 104, x - 8, 136, "2", 1.2, true); }).join("") +
      ar(124, 112, 190, 112, "m", 2.4) + ar(124, 132, 200, 132, "m", 2.4) +
      tx(160, 98, "GUST FRONT 40 KN+", "tl cm", "middle") + tx(70, 16, "ANVIL CLOUD FROM THE WEST", "tl", "middle") +
      pa("M270 140L340 140L334 150L276 150Z", "fk") + pa("M286 140L294 128L322 128L328 140Z", "fc sk", 1) + pa("M270 146Q240 176 214 192", "sk fn dsh", 1.4) + tx(214, 206, "MORE CHAIN", "tl") + tx(300, 170, "ENGINES ON", "tl", "middle") +
      tx(300, 186, "ready to motor into it", "ts", "middle"))
  }];

  F.m6l6 = [{
    cap: "VHF channels you will use in Dalmatia. Broadcast times and channels change, so check the current Plovput list each season.",
    svg: svg(232, "VHF channel reference card for the Croatian coast",
      '<rect x="4" y="4" width="352" height="224" rx="8" style="fill:#16222c"/>' +
      [["16", "Distress and calling", "#ff6b5e"], ["70", "DSC digital alerts only, never speak", "#e0b455"], ["67", "Split harbourmaster forecast loop", "#8fe3b0"], ["73", "Šibenik and Dubrovnik forecast", "#8fe3b0"], ["69", "Rijeka forecast", "#8fe3b0"], ["07 21 23 28 81 84", "Split Radio working channels", "#cfe3ee"], ["17", "Most marinas (check the pilot book)", "#cfe3ee"]].map(function (c, i) {
        var y = 32 + i * 28;
        return '<text x="18" y="' + y + '" style="font:600 ' + (c[0].length > 3 ? 11 : 17) + 'px var(--label);fill:' + c[2] + ';letter-spacing:.06em">' + c[0] + '</text><text x="' + (c[0].length > 3 ? 128 : 64) + '" y="' + y + '" style="font:400 11px var(--body);fill:#cfd8de">' + c[1] + "</text>";
      }).join("") + tx(346, 222, "VERIFY EACH SEASON", "tl tiny", "end").replace('class="tl tiny"', 'class="tl tiny" style="fill:#e0b455"'))
  }];
})();
(function () {
  "use strict";
  var G = window.G, F = G.F, svg = G.svg, tx = G.tx, ln = G.ln, ar = G.ar, car = G.car, arc = G.arc, grp = G.grp, cat = G.cat, power = G.power, lbl = G.lbl, box = G.box, pa = G.pa, pl = G.pl, r = G.r;
  function chip(x, y, letter, cls) { return '<circle cx="' + x + '" cy="' + y + '" r="8" class="' + (cls || "fm") + '"/>' + tx(x, y + 3.5, letter, "tl cc", "middle"); }

  /* ---------- Module 7 ---------- */
  F.m7l1 = [{
    cap: "Show every guest where the safety gear lives before you leave. This is an example layout: mark the real positions on your own boat.",
    svg: svg(250, "Catamaran plan view with safety equipment positions",
      G.water(250) +
      pa("M30 34H300Q332 34 338 50Q332 66 300 66H30Z", "fk") + pa("M30 130H300Q332 130 338 146Q332 162 300 162H30Z", "fk") +
      '<rect x="60" y="66" width="200" height="64" class="fc sk" style="stroke-width:1.2"/>' + ln(60, 98, 120, 98, "l", .8) + ln(120, 66, 120, 130, "k", 1) +
      tx(90, 84, "COCKPIT", "tl c2", "middle") + tx(190, 84, "SALOON", "tl c2", "middle") + tx(318, 102, "BOW →", "tl", "middle") +
      chip(76, 116, "L") + chip(104, 116, "L") + chip(40, 98, "R", "fp") + chip(150, 112, "F", "fp") + chip(52, 50, "F", "fp") + chip(52, 146, "F", "fp") +
      chip(230, 112, "V", "fg") + chip(206, 112, "A", "fg") + chip(176, 112, "B", "fp") + chip(240, 78, "G", "fw") +
      [["L", "Lifejackets", "fm"], ["R", "Liferaft", "fp"], ["F", "Fire extinguisher", "fp"], ["B", "Fire blanket", "fp"], ["G", "Gas shut-off", "fw"], ["V", "VHF radio", "fg"], ["A", "First aid kit", "fg"]].map(function (k, i) {
        var x = 8 + (i % 3) * 118, y = 180 + Math.floor(i / 3) * 20; return chip(x + 8, y, k[0], k[2]) + tx(x + 20, y + 4, k[1], "ts");
      }).join("") + tx(352, 244, "EXAMPLE LAYOUT", "tl tiny c2", "end"))
  }];

  F.m7l2 = [{
    cap: "The first five seconds decide a recovery. One person does nothing but point at the casualty.",
    svg: svg(70, "Four first actions for crew overboard",
      G.chevrons(["SHOUT|MAN OVERBOARD!", "POINT|never look away", "THROW|lifebuoy, cushions", "PRESS|the MOB button"], 8, 52, 4))
  }, {
    cap: "Engines on, sails under control, then come back and approach slowly from downwind so the boat stops beside the person. Neutral before they are anywhere near the sterns.",
    svg: svg(220, "Crew overboard recovery path approaching from downwind",
      G.water(220) + G.windArrows(40, 40, 0, 3, 18, 26, [40, 14]) +
      '<circle cx="180" cy="70" r="9" class="fw"/><circle cx="180" cy="70" r="4" class="fk"/>' + tx(194, 66, "CASUALTY", "tl cp") +
      cat(268, 52, 0, .5, { op: .4 }) + tx(254, 40, "WHERE IT HAPPENED", "ts", "end") +
      pa("M268 68C300 120 300 190 240 196C200 200 180 180 180 130", "sm fn dsh", 1.6) +
      cat(180, 118, 0, .7) + ar(180, 96, 180, 84, "m", 1.6) +
      tx(122, 160, "APPROACH FROM", "tl", "end") + tx(122, 172, "DOWNWIND, SLOWLY", "tl", "end") +
      tx(122, 196, "Neutral as the person", "ts", "end") + tx(122, 208, "comes alongside", "ts", "end"))
  }];

  F.m7l3 = [{
    cap: "Lift the red cover and hold the distress button about five seconds: it sends your identity and position. Then speak the Mayday on channel 16.",
    svg: svg(250, "DSC radio distress button and the Mayday script",
      G.water(250) + '<rect x="12" y="28" width="122" height="96" rx="8" style="fill:#16222c"/>' + '<rect x="24" y="40" width="98" height="34" rx="3" style="fill:#2d4a3a"/>' +
      '<text x="73" y="62" text-anchor="middle" style="font:600 16px var(--label);fill:#9ff0bd;letter-spacing:.1em">CH 16</text>' +
      '<rect x="88" y="86" width="30" height="26" rx="3" style="fill:#c8281e"/><path d="M84 84h38v8h-38z" style="fill:#ff8a80;opacity:.75"/>' + tx(103, 104, "DIST", "tl", "middle").replace('class="tl"', 'class="tl" style="fill:#fff"') +
      tx(73, 140, "LIFT COVER,", "tl", "middle") + tx(73, 152, "HOLD ~5 SECONDS", "tl", "middle") + tx(73, 176, "Or phone 195", "ts", "middle") + tx(73, 188, "(sea rescue) or 112", "ts", "middle") +
      ["MAYDAY, MAYDAY, MAYDAY", "THIS IS [BOAT] ×3, MMSI", "MAYDAY [BOAT]", "MY POSITION IS…", "NATURE OF DISTRESS", "HELP REQUIRED", "PEOPLE ON BOARD", "ANY OTHER INFORMATION · OVER"].map(function (t, i) {
        return '<rect x="150" y="' + (14 + i * 28) + '" width="200" height="22" rx="3" class="' + (i ? "fc sl" : "fm") + '" style="stroke-width:1"/>' + tx(158, 29 + i * 28, (i + 1) + "  " + t, i ? "tl" : "tl cc");
      }).join(""))
  }];

  F.m7l4 = [{
    cap: "A seacock is open when its handle lines up with the pipe and closed when it is across it. Keep a wooden bung tied beside every one.",
    svg: svg(170, "Seacock open and closed, with a wooden bung",
      G.water(40, 130) + ln(10, 130, 350, 130, "k", 2.4) +
      [[90, "OPEN", 0], [250, "CLOSED", 1]].map(function (s) {
        var x = s[0], g = '<rect x="' + (x - 8) + '" y="120" width="16" height="20" class="fk"/><rect x="' + (x - 14) + '" y="96" width="28" height="24" rx="3" class="f2"/>';
        g += ln(x, 96, x, 50, "k", 7) + ln(x, 96, x, 50, "c", 3.5);
        g += s[2] ? ln(x - 30, 104, x + 30, 104, "p", 4) : ln(x + 14, 104, x + 14, 64, "g", 4);
        g += tx(x, 34, s[1], "tl " + (s[2] ? "cp" : "cg"), "middle") + tx(x, 46, s[2] ? "handle across the pipe" : "handle along the pipe", "ts", "middle");
        return g;
      }).join("") +
      pa("M320 96l12 0l-3 26l-6 0z", "fw") + ln(326, 96, 266, 100, "2", .8, true) + tx(326, 156, "WOODEN BUNG", "tl", "middle") +
      tx(10, 156, "HULL", "tl c2"))
  }, {
    cap: "With one engine failed, the boat turns away from the working side. Starboard engine alone pushes the bow to port: counter with the rudders and keep some speed on.",
    svg: svg(180, "Single engine turning effect on a catamaran",
      G.water(180) + cat(160, 96, 0, 1.2) + G.ar(173, 140, 173, 118, "g", 2.2) + tx(186, 150, "STARBOARD", "tl cg") + tx(186, 162, "ENGINE AHEAD", "tl cg") +
      tx(118, 150, "PORT", "tl c2", "end") + tx(118, 162, "STOPPED", "tl c2", "end") + pa("M147 132l-6 6m0 -6l6 6", "sp", 1.6) +
      car(150, 46, 120, 30, 90, 50, "m", 2.2) + tx(70, 30, "BOW SWINGS", "tl cm", "middle") + tx(70, 42, "TO PORT", "tl cm", "middle") +
      tx(250, 80, "Usual causes:", "tl") + tx(250, 94, "blocked fuel filter", "ts") + tx(250, 106, "failed water impeller", "ts") + tx(250, 118, "rope round the prop", "ts"))
  }];

  F.m7l5 = [{
    cap: "Land downwind of you is a lee shore: every problem pushes you towards it. Open water upwind of hazards gives you sea room and time to fix things.",
    svg: svg(200, "Lee shore danger versus sea room",
      G.water(200) + ln(180, 8, 180, 192, "l", 1) +
      pa("M140 0H180V200H140C150 160 130 120 146 80C156 50 136 30 140 0Z", "fla sk", .8) + G.windArrows(40, 70, -90, 3, 26, 30) +
      cat(104, 110, 70, .6) + ar(116, 116, 136, 124, "p", 1.6, true) +
      tx(80, 168, "LEE SHORE", "tl cp", "middle") + tx(80, 180, "wind pushes you onto land", "ts", "middle") +
      pa("M180 0H210C200 40 220 80 206 120C196 160 214 180 210 200H180Z", "fla sk", .8) + G.windArrows(234, 40, -90, 3, 22, 24) +
      cat(306, 104, 120, .6) + ln(220, 140, 350, 140, "g", 1, true) +
      tx(290, 168, "SEA ROOM", "tl cg", "middle") + tx(290, 180, "time and space to sort it out", "ts", "middle"))
  }];

  /* ---------- Module 8 ---------- */
  F.m8l1 = [(function () {
    var cx = 92, cy = 106, R = 78, g = G.water(220);
    for (var i = 0; i < 8; i++) {
      var a0 = i * 45, a1 = a0 + 45, p = function (d, rr) { var t = d * Math.PI / 180; return r(cx + rr * Math.sin(t)) + " " + r(cy - rr * Math.cos(t)); };
      g += '<path d="M' + p(a0, R) + "A" + R + " " + R + " 0 0 1 " + p(a1, R) + "L" + p(a1, R - 22) + "A" + (R - 22) + " " + (R - 22) + " 0 0 0 " + p(a0, R - 22) + 'Z" class="' + (i % 2 ? "f2" : "fm") + '" style="stroke:var(--card);stroke-width:2"/>';
      var mid = (a0 + 22.5) * Math.PI / 180; g += tx(cx + (R - 11) * Math.sin(mid), cy - (R - 11) * Math.cos(mid) + 4, i % 2 ? "B" : "A", "tl cc", "middle");
    }
    [["00", 0], ["06", 90], ["12", 180], ["18", 270]].forEach(function (h) { var t = h[1] * Math.PI / 180; g += tx(cx + (R - 34) * Math.sin(t), cy - (R - 34) * Math.cos(t) + 4, h[0], "tl", "middle"); });
    g += tx(cx, cy + 4, "24 H", "big", "middle");
    g += tx(190, 36, "THREE ON, THREE OFF", "tl") + tx(190, 52, "Team A and team B alternate.", "ts") + tx(190, 64, "Never fewer than one alert", "ts") + tx(190, 76, "person on deck.", "ts");
    g += tx(190, 108, "WAKE THE SKIPPER FOR", "tl cm") + tx(190, 124, "a ship closer than 2 nm", "ts") + tx(190, 136, "any change in the wind", "ts") + tx(190, 148, "anything you are unsure of", "ts");
    g += tx(190, 180, "No one is ever in trouble", "ts") + tx(190, 192, "for waking the skipper.", "ts");
    return { cap: "A simple watch system for an overnight passage. Fatigue is the main hazard, so the skipper sleeps too and leaves clear orders.", svg: svg(220, "24 hour watch clock with alternating three hour watches", g) };
  })()];

  F.m8l2 = [{
    cap: "The same power vessel seen from four sides at night. Which lights you see tells you which way she is heading.",
    svg: svg(150, "Night views of a power vessel from bow, port side, starboard side and stern",
      [["BOW ON", "coming at you", [["w", 0, -22], ["g", -12, 8], ["r", 12, 8]]], ["HER PORT SIDE", "heading to your left", [["w", 0, -22], ["r", 0, 8]]], ["HER STARBOARD", "heading to your right", [["w", 0, -22], ["g", 0, 8]]], ["HER STERN", "going away", [["w", 0, 8]]]].map(function (p, i) {
        var x = 6 + i * 88, cx = x + 41, g = '<rect x="' + x + '" y="6" width="82" height="96" rx="4" style="fill:#04080c"/>';
        p[2].forEach(function (l) { var c = { w: "#fff3cf", r: "#ff4a3d", g: "#35d07f" }[l[0]]; g += '<circle cx="' + (cx + l[1]) + '" cy="' + (58 + l[2]) + '" r="10" style="fill:' + c + ';opacity:.18"/><circle cx="' + (cx + l[1]) + '" cy="' + (58 + l[2]) + '" r="4" style="fill:' + c + '"/>'; });
        return g + tx(cx, 118, p[0], "tl", "middle") + tx(cx, 131, p[1], "ts", "middle");
      }).join("") + tx(180, 146, "A vessel under sail shows no white masthead light", "ts", "middle"))
  }];

  F.m8l3 = [(function () {
    var P = G.mapper(12.8, 19.0, 40.9, 44.9, 360, 0, 0), g = P.base(), h = Math.round(P.h);
    var a = P(41.2, 17.8), b = P(44.3, 13.0);
    g += '<line x1="' + r(a[0]) + '" y1="' + r(a[1]) + '" x2="' + r(b[0]) + '" y2="' + r(b[1]) + '" class="s2" style="stroke-width:22;opacity:.18;stroke-linecap:round"/>';
    var c = P(42.3, 15.5); g += tx(c[0] - 34, c[1] + 4, "SHIPPING", "tl tiny c2").replace("<text", '<text transform="rotate(-40 ' + r(c[0] - 34) + " " + r(c[1] + 4) + ')"');
    [[43.06, 16.18, 42.46, 14.21, "~94"], [42.75, 16.88, 41.88, 16.18, "~61"], [44.53, 14.47, 43.62, 13.51, "~69"], [42.65, 18.09, 41.13, 16.87, "~106"]].forEach(function (rt) {
      var p = P(rt[0], rt[1]), q = P(rt[2], rt[3]); g += ln(p[0], p[1], q[0], q[1], "m", 1.8, true) + tx((p[0] + q[0]) / 2 + 4, (p[1] + q[1]) / 2 - 4, rt[4] + " nm", "tl cm");
    });
    g += P.dot(43.06, 16.18, "VIS", 6, -5) + P.dot(42.75, 16.88, "LASTOVO", 6, 10) + P.dot(44.53, 14.47, "MALI LOŠINJ", 6, 3) + P.dot(42.65, 18.09, "DUBROVNIK", 6, -4);
    g += P.dot(42.46, 14.21, "PESCARA", -6, 3, "end") + P.dot(41.88, 16.18, "VIESTE", -6, 12, "end") + P.dot(43.62, 13.51, "ANCONA", -6, 12, "end") + P.dot(41.13, 16.87, "BARI", -6, 12, "end") + P.dot(43.51, 16.44, "SPLIT", 6, -4);
    g += tx(8, 16, "STRAIGHT-LINE DISTANCES", "tl c2") + G.nfn(h);
    return { cap: "Common cruising routes across the Adriatic. Stage the night before on an outer island, cross the shipping lanes at a right angle, and arrive in daylight.", svg: svg(h, "Map of Adriatic crossing routes between Croatia and Italy", g) };
  })()];

  F.m8l4 = [{
    cap: "Keep every original aboard in one waterproof folder, with a scan of each on your phone.",
    svg: svg(190, "Six documents to carry aboard",
      G.water(190) + [["PASSPORTS", "and residence permit"], ["BOAT REGISTRATION", "and proof of ownership"], ["INSURANCE", "valid in Croatia and Italy"], ["SKIPPER CERTIFICATE", "covers Adriatic voyages"], ["VHF CERTIFICATE", "radio operator"], ["BOAT RADIO LICENCE", "for the set itself"]].map(function (d, i) {
        var x = 8 + (i % 3) * 116, y = 10 + Math.floor(i / 3) * 78;
        return '<rect x="' + x + '" y="' + y + '" width="108" height="68" rx="3" class="fc sl" style="stroke-width:1"/>' + pa("M" + (x + 84) + " " + y + "h24v24z", "fl") + pa("M" + (x + 10) + " " + (y + 18) + "l5 5 9 -11", "sg fn", 2) + tx(x + 30, y + 24, d[0].split(" ")[0], "tl") + (d[0].indexOf(" ") > 0 ? tx(x + 30, y + 36, d[0].split(" ").slice(1).join(" "), "tl") : "") + tx(x + 10, y + 56, d[1], "ts");
      }).join("") + tx(180, 182, "ORIGINALS ABOARD · SCANS ON YOUR PHONE", "tl", "middle"))
  }];

  F.m8l5 = [(function () {
    var P = G.mapper(15.1, 18.3, 42.5, 44.0, 360, 0, 0), g = P.base(), h = Math.round(P.h);
    var stops = [[43.51, 16.44, "Split"], [43.73, 15.89, "Šibenik"], [43.80, 15.30, "Kornati"], [43.40, 16.21, "Šolta"], [43.26, 16.65, "Brač"], [43.17, 16.44, "Hvar"], [43.06, 16.18, "Vis"], [42.96, 17.13, "Korčula"], [42.75, 16.88, "Lastovo"], [42.78, 17.37, "Mljet"], [42.68, 17.94, "Elaphiti"]];
    var pts = stops.map(function (s) { return P(s[0], s[1]); });
    g += pl(pts, "m", 1.8);
    var off = [[8, -6], [6, -8], [8, 16], [-10, 12], [8, -8], [-6, 14], [-10, 12], [8, -6], [-10, 14], [8, 14], [-8, 16]];
    pts.forEach(function (p, i) {
      g += '<circle cx="' + r(p[0]) + '" cy="' + r(p[1]) + '" r="7" class="fm"/>' + tx(p[0], p[1] + 3, (i + 1) + "", "tiny cc", "middle");
      g += tx(p[0] + off[i][0], p[1] + off[i][1], stops[i][2].toUpperCase(), "tl", off[i][0] < 0 ? "end" : "start");
    });
    g += tx(8, h - 22, "JUNE OR SEPTEMBER:", "tl cm") + tx(8, h - 10, "warm sea, half the boats", "ts") + G.nfn(h);
    return { cap: "One natural two-month loop from Split: north to Šibenik and the Kornati, back through the central islands, south to Korčula, Lastovo and Mljet, then the Elaphiti islands near Dubrovnik before working home.", svg: svg(h, "Map of a two-month island route in Dalmatia", g) };
  })()];

  /* ---------- Module 9 ---------- */
  F.m9l1 = [{
    cap: "Gross tonnage measures volume, not weight. A cruising cat has far more volume than a monohull of the same length, so check the licence limit against the boat's registered GT.",
    svg: svg(250, "Volume comparison and licence limits ladder",
      G.water(250) + tx(90, 18, "SAME 45 FT LENGTH", "tl c2", "middle") +
      pa("M50 60Q90 110 130 60Z", "fk") + '<rect x="70" y="44" width="40" height="16" class="fk"/>' + tx(90, 128, "MONOHULL", "tl", "middle") +
      '<rect x="190" y="44" width="140" height="30" class="fk"/>' + pa("M190 74Q206 104 222 74Z", "fk") + pa("M298 74Q314 104 330 74Z", "fk") + '<rect x="226" y="30" width="68" height="14" class="fk"/>' +
      tx(260, 128, "CATAMARAN: FAR MORE VOLUME", "tl cm", "middle") + tx(260, 140, "45 ft cats can pass 30 GT", "ts", "middle") +
      [["ASA 104 · yachts to 18 m", "Croatian waters only", 120, "fw"], ["ASA 106 · RYA Day Skipper", "to 24 m · Adriatic voyages", 220, "fg"], ["RYA Coastal Skipper · Yachtmaster", "to 500 GT · Adriatic voyages", 340, "fg"]].map(function (b, i) {
        var y = 156 + i * 30; return '<rect x="10" y="' + y + '" width="' + b[2] + '" height="24" rx="3" class="' + b[3] + '" opacity=".85"/>' + tx(16, y + 11, b[0], "tl cc") + tx(16, y + 21, b[1], "tiny cc");
      }).join("") + tx(350, 248, "PER MAY 2026 MINISTRY TABLE · VERIFY", "tl tiny cw", "end"))
  }];

  F.m9l2 = [{
    cap: "Buy in this order. Chartering the exact model for a week is the cheapest survey you will ever pay for.",
    svg: svg(130, "Six-step boat buying sequence",
      G.chevrons(["SHORTLIST|3 MODELS", "CHARTER|THE MODEL", "SURVEY|HAULED OUT", "SEA TRIAL|EVERY SYSTEM", "VAT PROOF,|FLAG, INSURANCE", "BERTH,|THEN BUY"], 8, 52, 3))
  }];

  F.m9l3 = [{
    cap: "A little every week keeps a boat reliable. Two engines means every engine job happens twice.",
    svg: svg(200, "Maintenance schedule in three columns",
      G.water(200) + [["EVERY WEEK", ["WOBBLE, both engines", "bilges dry", "rigging: look up", "battery monitor daily"]], ["EACH SEASON", ["oil and filters ×2", "impellers ×2", "saildrive oil", "rigging inspection", "safety gear dates"]], ["EVERY 1–2 YEARS", ["haul out", "antifouling paint", "saildrive seals", "pro rigging check", "(every few years)"]]].map(function (c, i) {
        var x = 8 + i * 116, g = '<rect x="' + x + '" y="10" width="108" height="180" rx="3" class="fc ' + (i === 0 ? "sm" : "sl") + '" style="stroke-width:1"/>' + tx(x + 54, 30, c[0], "tl " + (i === 0 ? "cm" : ""), "middle");
        c[1].forEach(function (t, k) { g += tx(x + 10, 54 + k * 24, (t[0] === "(" ? "" : "• ") + t, "ts"); });
        return g;
      }).join(""))
  }];

  F.m9l4 = [{
    cap: "Climb one step at a time with your own boat. Italy comes last, after the two-month cruise.",
    svg: svg(200, "Staircase from tuition week to crossing to Italy",
      G.water(200) + ["TUITION|WEEK", "HOME BERTH|ALL WINDS", "2-WEEK|SHAKEDOWN", "2 MONTHS|ISLANDS", "ITALY"].map(function (s, i) {
        var x = 8 + i * 70, y = 160 - i * 30, last = i === 4, g = '<rect x="' + x + '" y="' + y + '" width="66" height="' + (190 - y) + '" class="' + (last ? "fm" : "fc sl") + '" style="stroke-width:1"/>';
        s.split("|").forEach(function (t, k) { g += tx(x + 33, y + 16 + k * 12, t, "tl" + (last ? " cc" : ""), "middle"); });
        return g;
      }).join("") + tx(8, 24, "EACH STEP UNLOCKS THE NEXT", "tl c2"))
  }];
})();
(function () {
  "use strict";
  var G = window.G, F = G.F, svg = G.svg, tx = G.tx, ln = G.ln, ar = G.ar, grp = G.grp, cat = G.cat, pa = G.pa, r = G.r;

  /* power cat, top view, bow up: two hulls, wide cabin, flybridge, no mast */
  function pcatBody() {
    var g = "";
    [-11, 11].forEach(function (hx) { g += '<path d="M' + hx + " -30Q" + (hx + 5.5) + " -16 " + (hx + 4.5) + " 28L" + (hx - 4.5) + " 28Q" + (hx - 5.5) + " -16 " + hx + ' -30Z" class="fk"/>'; });
    g += '<rect x="-13" y="-16" width="26" height="38" rx="3" class="fc sk" style="stroke-width:1.2"/><rect x="-9" y="-10" width="18" height="16" rx="2" class="fl"/>';
    return g;
  }
  function pcat(x, y, rot, s, op) { return grp(x, y, rot, s, pcatBody(), op); }
  function waves(x0, y, n, gap, cls) { var g = ""; for (var i = 0; i < n; i++) { var x = x0 + i * gap; g += pa("M" + x + " " + y + "q6 -6 12 0t12 0", "fn " + (cls || "s2"), 1.2); } return g; }

  /* ---------- 10.1 ---------- */
  F.m10l1 = [{
    cap: "Seen from above. Same two hulls, but the power cat has no mast or sails, a roof-top steering position, and much bigger engines.",
    svg: svg(210, "Sailing catamaran and power catamaran compared from above",
      G.water(210) +
      cat(90, 92, 0, 1.6, { boom: 0.15 }) + '<circle cx="90" cy="82" r="4" class="fm"/>' +
      tx(90, 24, "SAILING CAT", "tl", "middle") + tx(90, 168, "mast + sails", "ts", "middle") + tx(90, 181, "2 small engines", "ts", "middle") + tx(90, 194, "can sail home if engines fail", "ts cg", "middle") +
      pcat(270, 92, 0, 1.6) + tx(270, 24, "POWER CAT", "tl", "middle") + tx(270, 168, "no mast, flybridge on top", "ts", "middle") + tx(270, 181, "2 big engines", "ts", "middle") + tx(270, 194, "engines are the only way to move", "ts cp", "middle") +
      G.lbl(90, 82, "MAST", 130, 60, "tl cm") + G.lbl(278, 80, "FLYBRIDGE", 296, 54, "tl"))
  }, {
    cap: "Seen from the side. You can steer from the flybridge on the roof or from the lower helm inside. The flybridge sees further, but not the stern corners.",
    svg: svg(190, "Side view of a power catamaran showing flybridge and lower helm",
      '<rect x="0" y="130" width="360" height="60" class="fsh"/>' +
      pa("M40 118H300Q326 118 336 104L330 132H54Q42 132 40 118Z", "fk") +
      pa("M70 118V86H250L282 118Z", "fc sk", 1.2) + pa("M100 86V62H220L236 86Z", "fc sk", 1.2) +
      '<rect x="92" y="94" width="30" height="14" class="fl"/><rect x="132" y="94" width="40" height="14" class="fl"/><rect x="182" y="94" width="40" height="14" class="fl"/>' +
      '<circle cx="190" cy="72" r="6" class="fn sk" style="stroke-width:1.4"/><circle cx="236" cy="102" r="5" class="fn sk" style="stroke-width:1.4"/>' +
      G.lbl(190, 66, "FLYBRIDGE (UPPER STEERING)", 200, 28, "tl") + G.lbl(240, 104, "LOWER HELM", 300, 74, "tl") +
      tx(352, 182, "STERN ← · → BOW", "tl tiny c2", "end") +
      ar(60, 160, 46, 126, "p", 1.2) + tx(14, 176, "stern corners: hidden from the flybridge", "ts cp"))
  }];

  /* ---------- 10.2 ---------- */
  F.m10l2 = [{
    cap: "Fuel for every nautical mile, from published tests of one 14 m power cat. Going fast costs several times more per mile.",
    svg: svg(176, "Bar chart of litres per nautical mile at three speeds",
      [["5.2 knots", 4.3 / 5.2, "fg"], ["8 knots", 12.4 / 8, "fg"], ["20 knots", 112 / 20, "fp"]].map(function (b, i) {
        var y = 34 + i * 40, w = b[1] / 6 * 200;
        return tx(10, y + 15, b[0].toUpperCase(), "tl") + '<rect x="82" y="' + y + '" width="' + r(w) + '" height="22" rx="2" class="' + b[2] + '"/>' + tx(88 + w, y + 15, b[1].toFixed(1) + " L per nm", "tl");
      }).join("") + tx(10, 18, "LITRES OF DIESEL PER NAUTICAL MILE", "tl c2") + tx(10, 168, "Figures: Leopard 46 Powercat tests. Your boat will differ.", "ts"))
  }, {
    cap: "Slow is economical: the hulls push through the water. Fast means planing: the boat rises and skims, and needs far more power.",
    svg: svg(190, "Displacement speed versus planing, side view",
      '<rect x="0" y="66" width="360" height="24" class="fsh"/><rect x="0" y="166" width="360" height="24" class="fsh"/>' +
      pa("M40 60H200Q218 60 226 50L224 72H54Q42 72 40 60Z", "fk") + pa("M224 70q10 -10 22 0", "fn s2", 1.4) +
      tx(250, 50, "DISPLACEMENT SPEED", "tl") + tx(250, 63, "pushes through the water", "ts") + tx(250, 76, "slow, little fuel", "ts cg") +
      grp(130, 156, -5, 1, pa("M-90 0H70Q88 0 96 -10L94 12H-76Q-88 12 -90 0Z", "fk")) + pa("M30 168q30 -8 60 0q30 8 60 0", "fn s2", 1.2) +
      tx(250, 140, "PLANING", "tl") + tx(250, 153, "rises and skims the top", "ts") + tx(250, 166, "fast, lots of fuel", "ts cp"))
  }, {
    cap: "The fuel rule: plan to use no more than two thirds of the tank. The last third is your reserve.",
    svg: svg(120, "Fuel tank divided into thirds",
      '<rect x="20" y="30" width="320" height="44" rx="6" class="fc sk" style="stroke-width:1.4"/>' +
      '<rect x="22" y="32" width="211" height="40" rx="5" class="fg" opacity=".8"/>' + '<rect x="233" y="32" width="105" height="40" rx="5" class="fw" opacity=".8"/>' +
      tx(128, 57, "PLAN TO USE: 2/3", "tl cc", "middle") + tx(286, 57, "RESERVE: 1/3", "tl cc", "middle") +
      tx(20, 20, "TANK", "tl c2") + tx(20, 96, "Reserve covers bad weather, detours, a slower speed,", "ts") + tx(20, 109, "and fuel gauges that read wrong.", "ts"))
  }];

  /* ---------- 10.3 ---------- */
  F.m10l3 = [{
    cap: "Croatia's 2025 rules near the coast. Inside 300 m: 8 knots at most, and no planing. Boats under 15 m must stay at least 50 m off. Some bays post lower limits.",
    svg: svg(230, "Zones from the shore: 50 metres, 300 metres, and open water",
      '<rect x="0" y="0" width="360" height="34" class="fla"/>' + tx(10, 22, "SHORE", "tl") +
      '<rect x="0" y="34" width="360" height="24" class="fp" opacity=".25"/>' + ln(0, 58, 360, 58, "p", 1.2, 1) + tx(352, 50, "50 m", "tl cp", "end") + tx(10, 50, "NO CLOSER (BOATS UNDER 15 m)", "tl cp") +
      '<rect x="0" y="58" width="360" height="92" class="fw" opacity=".18"/>' + ln(0, 150, 360, 150, "w", 1.2, 1) + tx(352, 144, "300 m", "tl cw", "end") +
      tx(10, 84, "MAX 8 KNOTS", "tl cw") + tx(10, 98, "no planing", "ts") + tx(10, 112, "slow right down near swimmers and anchored boats", "ts") +
      pcat(250, 104, 90, 0.7) + tx(250, 132, "≤ 8 kn", "tl", "middle") +
      '<rect x="0" y="150" width="360" height="80" class="fsh"/>' + tx(10, 176, "OPEN WATER", "tl") + tx(10, 190, "planing allowed when safe", "ts") +
      pcat(270, 190, 90, 0.7) + ar(296, 190, 340, 190, "k", 1.4) + tx(10, 214, "Also 8 kn max: narrow channels, harbour and anchorage approaches.", "ts"))
  }, {
    cap: "Your wash is your responsibility. Slow down well before you pass anchored boats, small boats and harbour walls.",
    svg: svg(150, "A fast boat's wash reaching an anchored boat",
      G.water(150) + pcat(70, 75, 90, 0.8) +
      pa("M48 60L10 30M48 90L10 120", "fn s2", 1.2) + pa("M48 62Q120 40 220 22M48 88Q120 110 220 128", "fn s2 dsh", 1) +
      G.mono(250, 116, 0, 0.6) + tx(280, 120, "ANCHORED", "tl") + tx(280, 133, "rolls hard", "ts cp") +
      tx(110, 74, "FAST = BIG WASH", "tl") + tx(110, 88, "slow down early, not at the last second", "ts"))
  }];

  /* ---------- 10.4 ---------- */
  F.m10l4 = [{
    cap: "Into waves (a head sea), slow down until the boat rides softly. With waves from behind (a following sea), hold a steady speed and keep straight.",
    svg: svg(200, "Head sea and following sea compared",
      G.water(200) + ln(180, 10, 180, 190, "l", 1) +
      tx(90, 22, "HEAD SEA", "tl", "middle") + waves(30, 44, 5, 24) + ar(90, 60, 90, 48, "2", 1.2) + pcat(90, 110, 0, 0.9) +
      tx(90, 160, "waves hit the front", "ts", "middle") + tx(90, 174, "SLOW DOWN", "tl cp", "middle") + tx(90, 187, "until the slamming stops", "ts", "middle") +
      tx(270, 22, "FOLLOWING SEA", "tl", "middle") + pcat(270, 80, 0, 0.9) + waves(210, 140, 5, 24) + ar(270, 132, 270, 118, "2", 1.2) +
      tx(270, 160, "waves come from behind", "ts", "middle") + tx(270, 174, "STEADY AND STRAIGHT", "tl cg", "middle") + tx(270, 187, "don't let the stern swing", "ts", "middle"))
  }];

  /* ---------- 10.5 ---------- */
  F.m10l5 = [{
    cap: "A bow thruster pushes the front of the boat sideways. Use short bursts: it is weak, and it overheats if you hold it on.",
    svg: svg(200, "Bow thruster pushing the bow sideways against the wind",
      G.water(200) + G.windArrows(50, 140, -90, 3, 20, 34, [50, 112]) +
      pcat(150, 104, 0, 1.6) + '<rect x="126" y="62" width="48" height="6" class="fm"/>' +
      ar(124, 65, 84, 65, "m", 2) + tx(10, 44, "BOW PUSHED SIDEWAYS", "tl cm") +
      G.lbl(170, 65, "THRUSTER TUNNEL", 220, 34, "tl") + tx(150, 180, "short bursts only", "ts", "middle") + tx(150, 193, "the stern still needs the two engines", "ts", "middle"))
  }, {
    cap: "Agree hand signals before you come in, because from the flybridge you may not hear the crew or see the stern corners.",
    svg: svg(130, "Three crew hand signals: stop, slow, metres left",
      G.water(130) + [["STOP", "fist held up", "fp"], ["SLOW", "flat hand, patting down", "fw"], ["3 METRES", "three fingers up", "fg"]].map(function (s, i) {
        var x = 8 + i * 118, g = '<rect x="' + x + '" y="12" width="110" height="106" rx="4" class="fc sl" style="stroke-width:1"/>';
        var cx = x + 55;
        if (i === 0) g += '<rect x="' + (cx - 14) + '" y="30" width="28" height="30" rx="8" class="' + s[2] + '"/>';
        else if (i === 1) g += '<rect x="' + (cx - 20) + '" y="40" width="40" height="12" rx="5" class="' + s[2] + '"/>' + ar(cx, 56, cx, 72, "w", 1.6);
        else [-10, 0, 10].forEach(function (d) { g += '<rect x="' + (cx + d - 3.5) + '" y="26" width="7" height="26" rx="3.5" class="' + s[2] + '"/>'; });
        if (i === 2) g += '<rect x="' + (cx - 16) + '" y="48" width="32" height="18" rx="6" class="' + s[2] + '"/>';
        return g + tx(cx, 92, s[0], "tl", "middle") + tx(cx, 106, s[1], "ts", "middle");
      }).join(""))
  }];

  /* ---------- 10.6 ---------- */
  F.m10l6 = [{
    cap: "Two ways to qualify for power. Do one route, or mix them, but always check the final certificate is on Croatia's list for the boat and the trip.",
    svg: svg(260, "American and British power-boat certificate routes",
      G.water(260) + tx(90, 20, "AMERICAN ROUTE", "tl", "middle") + tx(270, 20, "BRITISH ROUTE (RYA)", "tl", "middle") +
      [["SAFE POWERBOAT", "HANDLING"], ["BASIC POWERBOAT", "CRUISING"], ["INSHORE POWERBOAT", "CRUISING"], ["IPC: POWER, OR", "SAIL + POWER"]].map(function (b, i) {
        var y = 30 + i * 54, last = i === 3; return '<rect x="14" y="' + y + '" width="152" height="40" rx="3" class="' + (last ? "fm" : "fc sl") + '" style="stroke-width:1"/>' + tx(90, y + 17, b[0], "tl" + (last ? " cc" : ""), "middle") + tx(90, y + 30, b[1], "tl" + (last ? " cc" : ""), "middle") + (last ? "" : ar(90, y + 41, 90, y + 53, "2", 1.2));
      }).join("") +
      [["START MOTOR CRUISING", "then HELMSMAN"], ["DAY SKIPPER MOTOR", "4 days, then the ICC"], ["COASTAL SKIPPER MOTOR", "5 days"], ["YACHTMASTER", "exam for motor boats"]].map(function (b, i) {
        var y = 30 + i * 54, last = i === 3; return '<rect x="194" y="' + y + '" width="152" height="40" rx="3" class="' + (last ? "fm" : "fc sl") + '" style="stroke-width:1"/>' + tx(270, y + 17, b[0], "tl" + (last ? " cc" : ""), "middle") + tx(270, y + 30, b[1], last ? "tl cc" : "ts", "middle") + (last ? "" : ar(270, y + 41, 270, y + 53, "2", 1.2));
      }).join("") + tx(352, 254, "CONFIRM WITH THE HARBOURMASTER", "tl tiny cw", "end"))
  }];
})();
