/* Two Hulls lesson diagrams. Hand-drawn SVG, themed through CSS classes in index.html.
   window.FIGS[lessonId] = [{ svg, cap }]. Schematic only: never use for navigation. */
(function () {
  "use strict";
  var F = window.FIGS = {};
  var BUOY = { blk: "#1d1d1b", yel: "#f2c200", red: "#c8281e", grn: "#1f8a46" };

  function r(n) { return Math.round(n * 10) / 10; }
  function svg(h, aria, body) { return '<svg viewBox="0 0 360 ' + h + '" role="img" aria-label="' + aria + '">' + body + "</svg>"; }
  function water(h, y) { return '<rect x="0" y="' + (y || 0) + '" width="360" height="' + h + '" class="fsh seaLayer"/>'; }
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
  // Each sprite uses the exact same footprint and transform as its line drawing.
  // Keep lights, gear, sails and direction vectors in a separate foreground layer.
  function vessel(body, model) {
    return '<g class="hullPlan">'+body+'</g><image class="hullPhoto" href="'+model+'.webp" x="-15.5" y="-30" width="31" height="58" preserveAspectRatio="none" aria-hidden="true"/>';
  }
  function catBody(o) {
    o = o || {};
    var g = '<rect x="-10" y="-12" width="20" height="30" rx="1.5" class="fc sk" style="stroke-width:1.2"/>';
    [-11, 11].forEach(function (hx) { g += '<path d="M' + hx + " -30Q" + (hx + 5.5) + " -16 " + (hx + 4.5) + " 28L" + (hx - 4.5) + " 28Q" + (hx - 5.5) + " -16 " + hx + ' -30Z" class="fk"/>'; });
    g = vessel(g,"catamaran");
    if (o.lights) g += '<circle cx="-11" cy="-22" r="2.8" class="fp sideMark"/><circle cx="11" cy="-22" r="2.8" class="fg sideMark"/>';
    if (o.boom != null) g += '<line x1="0" y1="-6" x2="' + r(o.boom * 20) + '" y2="' + r(-6 + Math.sqrt(Math.max(0, 1 - o.boom * o.boom)) * 20) + '" class="sm" style="stroke-width:2.6;stroke-linecap:round"/><circle cx="0" cy="-6" r="2.4" class="fk"/>';
    return g;
  }
  function cat(x, y, rot, s, o) { return grp(x, y, rot, s, catBody(o), o && o.op); }
  window.GearArt = {vessel:vessel};
  // Small-scale deck details sit inside the existing hull outline, below the rig.
  function deck(detail) { return '<g class="deckDetail" aria-hidden="true">'+detail+'</g>'; }
  function monoBody(o) {
    o = o || {};
    var g = '<path d="M0 -30C11 -14 10 14 6.5 28L-6.5 28C-10 14 -11 -14 0 -30Z" class="fk"/>';
    g += deck('<path d="M0 -24Q7 -9 5 23H-5Q-7 -9 0 -24Z" class="teak"/><rect x="-4.7" y="-9" width="9.4" height="18" rx="3" class="cabin"/><path d="M-3 -6H3V5H-3Z M-3 12H3V20H-3Z" class="glazing"/>');
    if (o.boom != null) g += '<line x1="0" y1="-6" x2="' + r(o.boom * 20) + '" y2="' + r(-6 + Math.sqrt(Math.max(0, 1 - o.boom * o.boom)) * 20) + '" class="sm" style="stroke-width:2.6;stroke-linecap:round"/><circle cx="0" cy="-6" r="2.2" class="fc"/>';
    return g;
  }
  function mono(x, y, rot, s, o) { return grp(x, y, rot, s, monoBody(o), o && o.op); }
  function power(x, y, rot, s, o) {
    var g = '<path d="M0 -30C10 -18 10 10 9 28L-9 28C-10 10 -10 -18 0 -30Z" class="fk"/><rect x="-5.5" y="-4" width="11" height="14" rx="1.5" class="fc"/>';
    g += deck('<path class="teak" d="M0 -25Q6 -15 6 -9H-6Q-6 -15 0 -25ZM-7 13H7V25H-7Z"/><path class="glazing" d="M-7 -6Q0 -13 7 -6V11H-7Z"/><rect class="cabin" x="-5.4" y="-3" width="10.8" height="13" rx="2"/><path class="cabin" d="M-6 15H6V19H-6Z"/>');
    return grp(x, y, rot, s, g, o && o.op);
  }
  function ship(x, y, rot, s) { return grp(x, y, rot, s, '<path d="M0 -40L10 -28L10 34L-10 34L-10 -28Z" class="fk"/><rect x="-7" y="18" width="14" height="11" class="fc"/>'+
    deck('<path class="glazing" d="M0 -36L8 -26V15H-8V-26Z"/><path class="teak" d="M-6 -24H6V-14H-6ZM-6 -11H6V-1H-6ZM-6 2H6V12H-6Z"/><path class="cabin" d="M-5 22H5V27H-5Z"/>')); }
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
      lbl(260, 166, "TRAVELLER", 286, 185, "tl cw") +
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
      '<rect x="140" y="50" width="52" height="16" class="fc"/>' + tx(166, 61, "HOLDING", "tl", "middle") +
      '<rect x="214" y="154" width="38" height="16" class="fc"/>' + tx(233, 165, "WATER", "tl", "middle") +
      '<rect x="214" y="50" width="38" height="16" class="fc"/>' + tx(233, 61, "WATER", "tl", "middle") +
      '<rect x="112" y="118" width="58" height="18" class="fk"/>' + tx(141, 130, "BATTERIES", "tl cc", "middle") +
      tx(180, 100, "SALOON", "tt", "middle") +
      '<circle cx="300" cy="110" r="7" class="fc sk" style="stroke-width:1.4"/>' + ln(292, 114, 260, 128, "2", .8) + tx(257, 132, "WINDLASS", "tl", "end") +
      [[132, 58], [200, 58], [132, 162], [196, 162], [268, 58], [268, 162]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" class="fm"/>'; }).join("") +
      '<circle cx="196" cy="205" r="4" class="fm"/>' + tx(204, 209, "SEACOCK: a valve through the hull", "ts"))
  }, {
    cap: "WOBBLE: the check before every engine start. Check the engine’s cooling-water inlet is open before starting. Confirm exhaust water flow after starting.",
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
    var cx = 180, cy = 132, R = 92, g = G.water(262);
    g += pa("M" + cx + " " + cy + "L" + r(cx - R * Math.sin(50 * Math.PI / 180)) + " " + r(cy - R * Math.cos(50 * Math.PI / 180)) + "A" + R + " " + R + " 0 0 1 " + r(cx + R * Math.sin(50 * Math.PI / 180)) + " " + r(cy - R * Math.cos(50 * Math.PI / 180)) + "Z", "fm op1");
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="sl fn" style="stroke-width:1"/>';
    g += G.windArrows(180, 18, 0, 1, 0, 22) + tx(196, 20, "WIND", "tl c2");
    g += tx(180, 66, "NO-GO ZONE", "tl cm", "middle") + tx(180, 78, "about 50° each side", "ts", "middle");
    [[50, "CLOSE HAULED", 1], [-50, "CLOSE HAULED", 1], [90, "BEAM REACH", 1], [-90, "BEAM REACH", 1], [140, "BROAD REACH", 1], [-140, "BROAD REACH", 0], [180, "RUN", 1]].forEach(function (p) {
      var a = p[0] * Math.PI / 180, x = cx + R * Math.sin(a), y = cy - R * Math.cos(a), ab = Math.abs(p[0]);
      var b = Math.min(0.97, Math.max(0.12, Math.sin(Math.min(80, (ab - 30) * 0.6) * Math.PI / 180)));
      g += cat(x, y, p[0], 0.5, { boom: p[0] > 0 ? b : -b });
      if (p[2]) { var lx = cx + (R + 30) * Math.sin(a), ly = cy - (R + 22) * Math.cos(a); if (ab === 90) { lx = p[0] > 0 ? 315 : 45; ly -= 18; } g += tx(lx, ly + 3, p[1], "tl", ab === 90 || p[0] === 180 ? "middle" : p[0] > 0 ? "start" : "end"); }
    });
    return { cap: "The wind blows down the page. Turn away from it and the sails (magenta) go further out. A catamaran's no-go zone is a little wider than a monohull's.", svg: svg(262, "Points of sail around the wind", g) };
  })()];

  F.m2l3 = [{
    cap: "Tacking turns the bow through the wind to zigzag upwind. For a controlled gybe, clear the boom, traveller and mainsheet sweep. Bring the boom under control for the turn and ease the sheet on the new tack.",
    svg: svg(230, "Path of a tack and of a gybe",
      G.water(230) + ln(180, 8, 180, 222, "l", 1) + G.windArrows(90, 20, 0, 3, 24, 20) + G.windArrows(270, 20, 0, 3, 24, 20) +
      pl([[60, 198], [110, 122], [62, 46]], "m", 1.6, true) +
      cat(60, 198, 33, .5, { boom: .35 }) + cat(62, 46, -32, .5, { boom: -.35 }) +
      tx(116, 118, "BOW THROUGH", "tl cm") + tx(116, 130, "THE WIND", "tl cm") +
      tx(120, 214, "TACK", "big", "middle") +
      pl([[214, 50], [262, 124], [216, 196]], "m", 1.6, true) +
      cat(214, 50, 147, .5, { boom: .8 }) + cat(216, 196, -147, .5, { boom: -.8 }) +
      tx(270, 120, "STERN THROUGH", "tl cm") + tx(270, 132, "THE WIND", "tl cm") +
      tx(268, 148, "Crew clear", "ts") + tx(268, 160, "Control the boom", "ts") + tx(268, 172, "Ease on new tack", "ts") + tx(300, 214, "GYBE", "big", "middle"))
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
    g += pl([[150, 42], [151, 202], [112, 128]], "2", 1.2, true) + '<rect x="114" y="230" width="20" height="12" class="fk"/>' + ln(124, 230, 112, 128, "m", 1.8);
    g += G.windArrows(20, 170, -90, 2, 30, 26, [20, 140]);
    g += tx(156, 182, "PICKUP", "tl c2") + tx(156, 194, "thin line", "ts") + ar(117, 165, 121, 203, "m", 2) + tx(140, 254, "CONCRETE BLOCK", "tl", "middle");
    g += '<rect x="226" y="48" width="130" height="200" rx="4" class="fc sl" style="stroke-width:1"/>';
    ["Sides + stern", "rig the fenders", "Reverse slowly", "crew ready", "Windward stern", "line ashore first", "Lift pickup line", "lead to bow", "Secure bow line", "adjust clearance"].forEach(function (t, i) {
      if (i % 2 === 0) g += '<circle cx="240" cy="' + (68 + (i / 2) * 37) + '" r="8" class="fm"/>' + tx(240, 72 + (i / 2) * 37, (i / 2 + 1) + "", "tl cc", "middle");
      g += tx(252, 66 + Math.floor(i / 2) * 37 + (i % 2) * 11, t, i % 2 ? "ts" : "tl");
    });
    return { cap: "Stern-to on a lazy line, the standard Croatian marina berth. Lead the thin pickup line to the bow to retrieve the heavier bow line. Secure the heavy line and adjust bow and stern lines to keep clearance from the wall.", svg: svg(260, "Plan view of a stern-to berth with stern lines and lazy line", g) };
  })(), {
    cap: "The heavy bow line resists motion toward the quay. The stern lines resist motion away. Forward thrust against the stern lines does not test the bow line. Keep loose lines clear of propellers.",
    svg: svg(160, "Side view of stern-to berth and lazy line",
      G.water(110, 50) + '<rect x="0" y="20" width="44" height="140" class="fla"/>' + pa("M0 140L360 148L360 160L0 160Z", "fla") +
      pa("M62 50L222 50L214 64L70 64Z", "fk") + pa("M80 50L90 30L190 30L204 50Z", "fc sk", 1.2) +
      ln(62, 46, 44, 24, "k", 1.6) + tx(50, 14, "STERN LINES", "tl") +
      pl([[44, 26], [48, 128], [132, 141], [222, 52]], "2", 1.2, true) + '<rect x="296" y="134" width="22" height="12" class="fk"/>' + ln(304, 134, 222, 52, "m", 1.8) +
      ar(250, 80, 281, 112, "m", 2) + ar(65, 49, 49, 30, "k", 2) + tx(350, 77, "BOW LINE", "tl cm", "end") + tx(350, 90, "carries load", "ts", "end") + tx(140, 132, "Thin pickup line", "ts", "middle") +
      tx(76, 82, "PROPS", "tl cp") + '<circle cx="80" cy="70" r="4" class="fp"/>')
  }];

  F.m3l4 = [{
    cap: "Follow the operator’s attachment instructions and vessel limit. At Kornati National Park the attachment is a loop on the mooring rope alongside the marked buoy. This sketch shows that loop.",
    svg: svg(170, "Catamaran on a mooring buoy with a bridle",
      G.water(170) + G.windArrows(180, 20, 0, 3, 30, 22) +
      cat(180, 120, 0, 1.25) + '<circle cx="180" cy="52" r="7" class="fw"/>' + ln(180, 52, 191, 56, "k", 1) + '<circle cx="193" cy="58" r="4" class="sk fn"/>' + ln(166, 84, 191, 61, "m", 1.8) + ln(194, 84, 195, 61, "m", 1.8) +
      tx(196, 50, "BUOY", "tl") + tx(210, 68, "ROPE LOOP", "tl cm") + tx(180, 166, "Approach slowly into the wind", "ts", "middle"))
  }, {
    cap: "Illustrative scope uses the height from seabed to bow roller at the highest expected water level. Check the sounder’s reference, forecast water level and roller height. At 7.5 m total height, 37.5 m of chain makes 5:1.",
    svg: svg(222, "Scope example: 6 m of water plus 1.5 m to the roller; 5 times 7.5 m equals 37.5 m of chain.",
      G.water(100, 62) + ln(0, 62, 360, 62, "2", 1) + pa("M0 157H360V177H0Z", "fla") +
      pa("M183 45L263 45L255 66L200 66Z", "fk") + pa("M211 45L217 29H247L256 45Z", "fc sk", 1) +
      pa("M184 45Q120 152 45 157", "sm fn", 2) + pa("M35 156l10 -7l9 7l-10 4z", "fk") +
      ln(280,45,280,157,"k",1.3) + [45,62,157].map(function(y){return ln(274,y,287,y,"k",1.3);}).join("") +
      tx(290,56,"1.5 m","tl") + tx(290,117,"6 m","tl") + tx(12,22,"ILLUSTRATIVE · NOT TO SCALE","tl c2") +
      tx(10,57,"HIGH WATER LEVEL","tl c2") + tx(10,183,"Seabed to bow roller: 6 + 1.5 = 7.5 m","tl") +
      tx(10,205,"Chain for this 5:1 example: 37.5 m","tl cm"))
  }];

  F.m3l5 = [{
    cap: "The departure routine, in order. Read it aloud every time in your first season.",
    svg: svg(130, "Six departure steps",
      G.chevrons(["FORECAST|+ PLAN B", "WOBBLE|ENGINES WARM", "HATCHES, STOW|SHORE POWER OFF", "BRIEF|THE CREW", "DROP LAZY|LINE, LET SINK", "STERN LINES|OFF, GO"], 8, 52, 3))
  }, {
    cap: "Confirm the marina’s working channel before arrival. Channel 17 is listed for ACI marinas. Allow daylight to spare.",
    svg: svg(70, "Arrival steps",
      G.chevrons(["CALL MARINA|CHECK VHF", "SAILS DOWN|OUTSIDE", "FENDERS|+ LINES READY", "IN WITH|DAYLIGHT"], 8, 52, 4))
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
    g += tx(270, 222, "BEARING CHANGING", "tl", "middle") + tx(270, 234, "Here she passes ahead. Keep watch.", "ts", "middle");
    g += tx(8, 20, "YOU", "tl cm") + dot(38, 16, "m") + tx(50, 20, "OTHER VESSEL", "tl") + dot(139, 16, "k");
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
    cap: "Three ordinary power-driven vessels’ meeting situations in sight of one another. Head on, both turn to starboard. Crossing, the vessel that sees the other on her starboard side gives way. Overtaking, the overtaker keeps clear.",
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
    var rows = [["NOT UNDER COMMAND", "unable to manoeuvre as required", "nuc"], ["RESTRICTED IN ABILITY TO MANOEUVRE", "dredger, diving boat", "ram"], ["CONSTRAINED BY DRAUGHT", "deep ship in a channel", "cbd"], ["FISHING", "with nets or trawl", "fish"], ["SAILING", "under sail alone", "sail"], ["POWER-DRIVEN", "Cone only when using sails and engine", "pow"]];
    var g = G.water(250) + '<rect x="16" y="20" width="48" height="212" rx="5" class="mark-inset"/>' + tx(40, 16, "DAY SHAPE", "tl c2", "middle");
    rows.forEach(function (rw, i) {
      var y = 40 + i * 35, x = 40, b = B.blk;
      g += '<rect x="70" y="' + (y - 14) + '" width="230" height="28" rx="3" class="' + (i >= 4 ? "fc sm" : "fc sl") + '" style="stroke-width:1"/>';
      g += tx(80, y - 1, rw[0], "tl") + tx(80, y + 10, rw[1], "ts");
      if (rw[2] === "nuc") g += '<circle cx="' + x + '" cy="' + (y - 7) + '" r="5"' + fill(b) + '/><circle cx="' + x + '" cy="' + (y + 6) + '" r="5"' + fill(b) + "/>";
      if (rw[2] === "ram") g += '<circle cx="' + x + '" cy="' + (y - 11) + '" r="3.6"' + fill(b) + '/><path d="M' + x + " " + (y - 5) + "l4 5 -4 5 -4 -5z\"" + fill(b) + '/><circle cx="' + x + '" cy="' + (y + 11) + '" r="3.6"' + fill(b) + "/>";
      if (rw[2] === "cbd") g += '<rect x="' + (x - 4) + '" y="' + (y - 9) + '" width="8" height="18"' + fill(b) + "/>";
      if (rw[2] === "fish") g += '<path d="M' + (x - 5) + " " + (y - 10) + "h10l-5 10z M" + (x - 5) + " " + (y + 10) + "h10l-5 -10z\"" + fill(b) + "/>";
      if (rw[2] === "pow") g += '<path d="M' + (x - 5) + " " + (y - 6) + 'h10l-5 10z"' + fill(b) + "/>";
    });
    g += tx(175, 241, "IDENTIFY THE SHAPE, THEN APPLY THE RULES", "ts", "middle");

    return { cap: "Identify the vessel and visibility first. If overtaking, keep clear. Check narrow channel and traffic scheme duties before applying an in-sight meeting rule. Avoid impeding the safe passage of a vessel displaying the constrained-by-draught signals.", svg: svg(250, "Identification guide to vessels and their day shapes", g) };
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
    svg: svg(218, "International sound signals including three restricted visibility examples",
      [["Turning to starboard", "s"], ["Turning to port", "ss"], ["Engines going astern", "sss"], ["I doubt your intentions", "sssss"], ["Fog: power making way", "P"], ["Fog: power stopped, underway", "PP"], ["Fog: sailing vessel", "Pss"]].map(function (row, i) {
        var y = 20 + i * 26, x = 214, g = tx(10, y + 4, row[0], "tl");
        row[1].split("").forEach(function (c) { g += '<rect x="' + x + '" y="' + (y - 4) + '" width="' + (c === "P" ? 34 : 9) + '" height="9" rx="4.5" class="fm"/>'; x += (c === "P" ? 40 : 14); });
        return g + ln(8, y + 12, 352, y + 12, "l", .6);
      }).join("") + tx(10, 198, "Short: about 1 s. Prolonged: 4–6 s.", "ts") + tx(10, 211, "Repeat these fog signals at intervals no longer than 2 min.", "ts"))
  }];

  /* ---------- Module 5 ---------- */
  F.m5l1 = [(function () {
    var g = '<rect width="360" height="230" class="fc"/>' + pa("M40 0H360V230H40Z", "fsh");
    g += pa("M250 0C270 40 300 60 296 92C292 120 330 150 360 160V0Z", "fla sk", .8);
    g += pa("M206 0C226 50 250 80 248 110C246 140 300 180 360 196", "s2 fn dsh", 1);
    [[70, 36, "40"], [150, 30, "36"], [110, 166, "33"], [176, 192, "28"], [232, 132, "18"], [262, 172, "12"], [286, 118, "7"], [306, 198, "4"], [196, 56, "25"]].forEach(function (s) { g += tx(s[0], s[1], s[2], "snd"); });
    g += '<circle cx="200" cy="92" r="9" class="s2 fn dsh" style="stroke-width:1"/>' + pa("M194 92h12M200 86v12", "sk", 1.6) + tx(201, 78, "ROCK", "tl", "middle");
    g += pa("M296 86l-4 -12q4 -6 8 0z", "fm") + dot(296, 88, "k", 2) + tx(291, 71, "LIGHTHOUSE", "tl cm", "end");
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
    g += tx(352, 100, "GREEN TO STARBOARD", "tl cg", "end") + tx(262, 112, "cone shape", "ts");
    g += tx(180, 20, "HARBOUR", "tl", "middle") + tx(180, 234, "ENTERING FROM SEA · EUROPE (IALA A)", "tl", "middle");
    g += tx(8, 222, "USA is the reverse", "ts cw");
    return { cap: "Entering a harbour in Croatia or Italy: red marks on your port side, green on your starboard side. This is the opposite of the American rule.", svg: svg(240, "Harbour entrance with red and green lateral marks", g) };
  })(), (function () {
    function cardinal(x, y, t) {
      var b = B.blk, yl = B.yel, g = '<rect x="' + (x - 11) + '" y="' + (y - 40) + '" width="22" height="58" rx="4" class="mark-inset"/>', bands = { N: [b, yl], S: [yl, b], E: [b, yl, b], W: [yl, b, yl] }[t];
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
    g += '<rect x="322" y="183" width="22" height="50" rx="4" class="mark-inset"/><rect x="327" y="206" width="12" height="24"' + fill(B.blk) + '/><rect x="327" y="214" width="12" height="8"' + fill(B.red) + '/><circle cx="333" cy="200" r="3.6"' + fill(B.blk) + '/><circle cx="333" cy="191" r="3.6"' + fill(B.blk) + "/>";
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
    g += '<circle cx="320" cy="96" r="9" class="sp fn dsh" style="stroke-width:1"/>' + pa("M314 96h12M320 90v12", "sk", 1.4) + tx(348, 120, "ROCK", "tl", "end");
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
    g += G.windArrows(320, 26, -45, 1, 0, 22) + tx(300, 30, "FROM NW", "tl", "end");
    g += tx(190, 204, "ILLUSTRATIVE SUMMER DAY", "tl tiny c2", "middle");
    return { cap: "Illustrative maestral pattern: a light morning breeze builds in the afternoon and often eases in the evening. Check the forecast.", svg: svg(210, "Graph of maestral wind speed through a summer day", g) };
  })()];

  F.m6l3 = [{
    cap: "Bura pours off the coastal mountains as a cold north-easterly. A cloud cap on the ridge is the classic sign. Gusts slam down onto the sea and whip up short, steep waves.",
    svg: svg(220, "Cross-section of bura wind falling from mountains onto the sea",
      G.water(70, 150) + pa("M200 150L250 90L300 46L330 60L360 54V220H200Z", "fla sk", .8) + '<rect x="200" y="150" width="160" height="70" class="fla"/>' +
      '<ellipse cx="300" cy="40" rx="40" ry="11" class="fc sk" style="stroke-width:1"/><ellipse cx="322" cy="34" rx="24" ry="9" class="fc"/>' +
      tx(283, 18, "CLOUD CAP ON THE RIDGE", "tl", "middle") +
      car(320, 64, 260, 76, 214, 136, "m", 2.4) + car(290, 70, 236, 90, 196, 150, "m", 2.4) +
      ar(180, 140, 120, 140, "m", 2) + ar(150, 156, 80, 156, "m", 2) + ar(110, 140, 40, 140, "m", 2) +
      pa("M20 152l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6", "sk fn", 1) +
      tx(90, 110, "VIOLENT GUSTS", "tl cm", "middle") + tx(90, 122, "short, steep waves", "ts", "middle") +
      tx(280, 200, "LAND (NE)", "tl", "middle") + tx(20, 196, "SEA (SW)", "tl") + tx(20, 208, "Be tied up before it arrives", "ts"))
  }];

  F.m6l4 = [(function () {
    var P = G.mapper(12.8, 19.0, 40.9, 44.9, 360, 0, 0), g = P.base(), h = Math.round(P.h);
    g += P.dot(43.51, 16.44, "SPLIT", 6, -4) + P.dot(42.65, 18.09, "DUBROVNIK", 39, -16, "end") + P.dot(43.62, 13.51, "ANCONA", 4, 12) + P.dot(41.13, 16.87, "BARI", -6, -10, "end");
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
      tx(160, 98, "GUST FRONT 40 KN+", "tl cm", "middle") + tx(91, 16, "ANVIL CLOUD FROM THE WEST", "tl", "middle") +
      pa("M270 140L340 140L334 150L276 150Z", "fk") + pa("M286 140L294 128L322 128L328 140Z", "fc sk", 1) + pa("M270 146Q240 176 214 192", "sk fn dsh", 1.4) + tx(214, 206, "MORE CHAIN", "tl") + tx(300, 170, "ENGINES ON", "tl", "middle") +
      tx(300, 186, "ready to motor into it", "ts", "middle"))
  }];

  F.m6l6 = [{
    cap: "VHF channels you will use in Dalmatia. Broadcast times and channels change, so check the current Plovput list each season.",
    svg: svg(232, "VHF channel reference card for the Croatian coast",
      '<rect x="4" y="4" width="352" height="224" rx="8" style="fill:#16222c"/>' +
      [["16", "Distress and calling", "#ff6b5e"], ["70", "DSC digital alerts only, never speak", "#e0b455"], ["67", "Split recording (verify locally)", "#8fe3b0"], ["73", "Dubrovnik (verify locally)", "#8fe3b0"], ["69", "Rijeka (verify locally)", "#8fe3b0"], ["07 21 23 28 81 84", "Split Radio working channels", "#cfe3ee"], ["17", "ACI marinas (confirm locally)", "#cfe3ee"]].map(function (c, i) {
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
    cap: "A person still attached by a tether needs the boat stopped urgently. For a separated person, preserve sight, mark the position, throw flotation and alert help early. Divide tasks only if crew are available.",
    svg: svg(210, "Two distinct responses to a person overboard, depending on whether the person is attached.",
      G.water(210) + tx(180,24,"PERSON OVERBOARD","tl cm","middle") +
      box(10,42,162,53,"STILL TETHERED","Stop the boat urgently") +
      box(188,42,162,53,"SEPARATED","Keep them in sight") +
      box(10,107,162,54,"ALERT HELP","Recover alongside") +
      box(188,107,162,54,"THROW FLOTATION","Mark MOB and alert help") +
      tx(180,188,"Only one crew aboard? Steer, keep sight and call.","ts","middle"))
  }, {
    cap: "Example approach for a detached casualty only. Choose the approach for wind, sea, drift and boat handling. Keep lines and the person clear of the propellers. Take propulsion out of gear before the casualty is alongside.",
    svg: svg(160, "Detached casualty and final approach. Reduce closing speed and stop propulsion before reaching the person.",
      G.water(160) + cat(86,98,0,.8) + ar(86,66,86,44,"m",1.6) +
      '<circle cx="94" cy="32" r="8" class="fw"/><circle cx="94" cy="32" r="3" class="fk"/>' +
      tx(145,44,"DETACHED CASUALTY","tl cm") + tx(145,74,"Keep visual contact","tl") +
      tx(145,94,"Control closing speed","tl") + tx(145,114,"Keep propellers clear","tl") +
      tx(145,134,"Use a suitable recovery point","ts"))
  }];

  F.m7l3 = [{
    cap: "Use your radio’s distress procedure. DSC sends your programmed MMSI and includes a position only if one is available. Check the displayed position and time before departure. Give position by voice on channel 16.",
    svg: svg(250, "DSC radio distress button and the Mayday script",
      G.water(250) + '<rect x="12" y="28" width="122" height="96" rx="8" style="fill:#16222c"/>' + '<rect x="24" y="40" width="98" height="34" rx="3" style="fill:#2d4a3a"/>' +
      '<text x="73" y="62" text-anchor="middle" style="font:600 16px var(--label);fill:#9ff0bd;letter-spacing:.1em">CH 16</text>' +
      '<rect x="88" y="86" width="30" height="26" rx="3" style="fill:#c8281e"/><path d="M84 84h38v8h-38z" style="fill:#ff8a80;opacity:.75"/>' + tx(103, 104, "DIST", "tl", "middle").replace('class="tl"', 'class="tl" style="fill:#fff"') +
      tx(73, 140, "LIFT COVER,", "tl", "middle") + tx(73, 152, "HOLD AS DIRECTED", "tl", "middle") + tx(73, 176, "Or phone 195", "ts", "middle") + tx(73, 188, "(sea rescue) or 112", "ts", "middle") +
      ["MAYDAY, MAYDAY, MAYDAY", "THIS IS [BOAT] ×3 + IDs", "MAYDAY [BOAT] + IDs", "MY POSITION IS…", "NATURE OF DISTRESS", "HELP REQUIRED", "PEOPLE ON BOARD", "ANY OTHER INFORMATION · OVER"].map(function (t, i) {
        return '<rect x="150" y="' + (14 + i * 28) + '" width="200" height="22" rx="3" class="' + (i ? "fc sl" : "fm") + '" style="stroke-width:1"/>' + tx(158, 29 + i * 28, (i + 1) + "  " + t, i ? "tl" : "tl cc");
      }).join(""))
  }];

  F.m7l4 = [{
    cap: "This quarter-turn seacock is open when its handle lines up with the pipe and closed when it lies across it. Isolate the affected fitting. Keep a wooden bung tied beside every one.",
    svg: svg(170, "Seacock open and closed, with a wooden bung",
      G.water(40, 130) + ln(10, 130, 350, 130, "k", 2.4) +
      [[90, "OPEN", 0], [250, "CLOSED", 1]].map(function (s) {
        var x = s[0], g = '<rect x="' + (x - 8) + '" y="120" width="16" height="20" class="fk"/><rect x="' + (x - 14) + '" y="96" width="28" height="24" rx="3" class="f2"/>';
        g += ln(x, 96, x, 50, "k", 7) + ln(x, 96, x, 50, "c", 3.5);
        g += s[2] ? ln(x - 30, 104, x + 30, 104, "p", 4) : ln(x + 14, 104, x + 14, 64, "g", 4);
        g += tx(x, 34, s[1], "tl " + (s[2] ? "cp" : "cg"), "middle") + tx(x, 46, s[2] ? "handle across the pipe" : "handle along the pipe", "ts", "middle");
        return g;
      }).join("") +
      pa("M320 96l12 0l-3 26l-6 0z", "fw") + ln(326, 96, 266, 100, "2", .8, true) + tx(315, 156, "WOODEN BUNG", "tl", "middle") +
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
    g += P.dot(43.06, 16.18, "VIS", 6, -5) + P.dot(42.75, 16.88, "LASTOVO", 6, 10) + P.dot(44.53, 14.47, "MALI LOŠINJ", 6, 3) + P.dot(42.65, 18.09, "DUBROVNIK", 39, -16, "end");
    g += P.dot(42.46, 14.21, "PESCARA", -6, 3, "end") + P.dot(41.88, 16.18, "VIESTE", -6, 12, "end") + P.dot(43.62, 13.51, "ANCONA", 6, 12) + P.dot(41.13, 16.87, "BARI", -6, -10, "end") + P.dot(43.51, 16.44, "SPLIT", 6, -4);
    g += tx(8, 16, "STRAIGHT-LINE DISTANCES", "tl c2") + G.nfn(h);
    return { cap: "Common cruising routes across the Adriatic. Distances are illustrative straight lines. For an adopted traffic separation scheme, avoid crossing where practicable; if obliged to cross, head as nearly as practicable at right angles to traffic flow. Check traffic throughout.", svg: svg(h, "Map of Adriatic crossing routes between Croatia and Italy", g) };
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
    var off = [[8, -6], [6, -8], [8, 16], [-10, 12], [8, -8], [-14, -4], [-10, 14], [8, -6], [-10, 14], [-3, 19], [-2, -15]];
    pts.forEach(function (p, i) {
      g += '<circle cx="' + r(p[0]) + '" cy="' + r(p[1]) + '" r="7" class="fm"/>' + tx(p[0], p[1] + 3, (i + 1) + "", "tiny cc", "middle");
      g += tx(p[0] + off[i][0], p[1] + off[i][1], stops[i][2].toUpperCase(), "tl", off[i][0] < 0 ? "end" : "start");
    });
    g += tx(8, h - 22, "JUNE OR SEPTEMBER:", "tl cm") + tx(8, h - 10, "often less crowded", "ts") + G.nfn(h);
    return { cap: "One natural two-month loop from Split: north to Šibenik and the Kornati, back through the central islands, south to Korčula, Lastovo and Mljet, then the Elaphiti islands near Dubrovnik before working home.", svg: svg(h, "Map of a two-month island route in Dalmatia", g) };
  })()];

  /* ---------- Module 9 ---------- */
  F.m9l1 = [{
    cap: "Croatian-flag yacht examples from the Croatian ministry’s recognition table. Exact certificate titles matter. Check current navigation area, endorsements, boat details and the destination’s rules.",
    svg: svg(195, "Croatian-flag yacht certificate examples: ASA 104 up to 18 m, ASA 106 up to 24 m, and two distinct RYA Day Skipper entries.",
      tx(14,22,"CHECK THE EXACT DOCUMENT","tl cm") +
      [["ASA 104 Bareboat Cruising","18 m"],["ASA 106 Advanced Coastal Cruising","24 m"],
       ["RYA Day Skipper practical course","18 m"],["RYA Day Skipper Certificate of Competence","24 m"]].map(function(row,i){
        var y=49+i*32;
        return tx(14,y,row[0],"ts") + tx(347,y,row[1],"tl","end") + ln(14,y+10,347,y+10,"l",1);
      }).join("") + tx(14,179,"LENGTH LIMITS · SEE PLAN FOR AREA AND SOURCES","ts c2"))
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
  function pcat(x, y, rot, s, op) { return grp(x, y, rot, s, window.GearArt.vessel(pcatBody(),"powercat"), op); }
  G.powerCat=pcat;
  function waves(x0, y, n, gap, cls) { var g = ""; for (var i = 0; i < n; i++) { var x = x0 + i * gap; g += pa("M" + x + " " + y + "q6 -6 12 0t12 0", "fn " + (cls || "s2"), 1.2); } return g; }

  /* ---------- 10.1 ---------- */
  F.m10l1 = [{
    cap: "Seen from above. Same two hulls, but the power cat has no mast or sails, a roof-top steering position, and much bigger engines.",
    svg: svg(210, "Sailing catamaran and power catamaran compared from above",
      G.water(210) +
      '<rect class="comparisonKey" x="0" y="153" width="360" height="57"/>' +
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
      G.lbl(190, 66, "FLYBRIDGE (UPPER STEERING)", 200, 28, "tl") + G.lbl(240, 104, "LOWER HELM", 276, 74, "tl") +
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
      tx(236, 50, "DISPLACEMENT SPEED", "tl") + tx(236, 63, "pushes through the water", "ts") + tx(250, 76, "slow, little fuel", "ts cg") +
      grp(130, 156, -5, 1, pa("M-90 0H70Q88 0 96 -10L94 12H-76Q-88 12 -90 0Z", "fk")) + pa("M30 168q30 -8 60 0q30 8 60 0", "fn s2", 1.2) +
      tx(250, 140, "PLANING", "tl") + tx(250, 153, "rises and skims the top", "ts") + tx(250, 166, "fast, lots of fuel", "ts cp"))
  }, {
    cap: "This planning example holds back one third of the usable fuel actually aboard at departure.",
    svg: svg(120, "Usable fuel aboard at departure divided into thirds",
      '<rect x="20" y="30" width="320" height="44" rx="6" class="fc sk" style="stroke-width:1.4"/>' +
      '<rect x="22" y="32" width="211" height="40" rx="5" class="fg" opacity=".8"/>' + '<rect x="233" y="32" width="105" height="40" rx="5" class="fw" opacity=".8"/>' +
      tx(128, 57, "PLAN TO USE: 2/3", "tl cc", "middle") + tx(286, 57, "RESERVE: 1/3", "tl cc", "middle") +
      tx(20, 20, "USABLE FUEL ABOARD AT DEPARTURE", "tl c2") + tx(20, 96, "Reserve covers bad weather, detours, a slower speed,", "ts") + tx(20, 109, "and fuel gauges that read wrong.", "ts"))
  }];

  /* ---------- 10.3 ---------- */
  F.m10l3 = [{
    cap: "For a boat under 15 m, the normal minimum distance from shore is 50 m. Necessary slow approaches have specified exceptions. Stay clear of marked bathing areas and at least 50 m from a prescribed dive marker unless attending that dive. Check the current local notices.",
    svg: svg(230, "Zones from the shore: 50 metres, 300 metres, and open water",
      '<rect x="0" y="0" width="360" height="34" class="fla"/>' + tx(10, 22, "SHORE", "tl") +
      '<rect x="0" y="34" width="360" height="24" class="fp" opacity=".25"/>' + ln(0, 58, 360, 58, "p", 1.2, 1) + tx(352, 50, "50 m", "tl cp", "end") + tx(10, 50, "USUAL LIMIT (BOATS UNDER 15 m)", "tl cp") +
      '<rect x="0" y="58" width="360" height="92" class="fw" opacity=".18"/>' + ln(0, 150, 360, 150, "w", 1.2, 1) + tx(352, 144, "300 m", "tl cw", "end") +
      tx(10, 84, "MAX 8 KNOTS", "tl cw") + tx(10, 98, "no planing", "ts") + tx(10, 112, "Keep outside marked bathing areas", "ts") +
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
    cap: "Into waves (a head sea), slow down until the boat rides softly. With waves from astern, adjust speed and heading to maintain control. Avoid overtaking a steep or breaking wave.",
    svg: svg(200, "Head sea and following sea compared",
      G.water(200) + ln(180, 10, 180, 190, "l", 1) +
      tx(90, 22, "HEAD SEA", "tl", "middle") + waves(30, 44, 5, 24) + ar(90, 60, 90, 48, "2", 1.2) + pcat(90, 110, 0, 0.9) +
      tx(90, 160, "waves hit the front", "ts", "middle") + tx(90, 174, "SLOW DOWN", "tl cp", "middle") + tx(90, 187, "until the slamming stops", "ts", "middle") +
      tx(270, 22, "FOLLOWING SEA", "tl", "middle") + pcat(270, 80, 0, 0.9) + waves(210, 140, 5, 24) + ar(270, 132, 270, 118, "2", 1.2) +
      tx(270, 160, "waves come from behind", "ts", "middle") + tx(270, 174, "ADJUST TO THE WAVES", "tl cg", "middle") + tx(270, 187, "avoid overtaking a breaker", "ts", "middle"))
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

/* ---------- second diagram per lesson ----------
   Drawn by OpenAI Codex from codex/GRAPHICS_TASKS.md, one job per lesson, then checked by hand
   against the lesson text (three corrected: m3l1, m5l4, m9l2). Each block appends to window.FIGS[id]. */

/* m1l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa, box = G.box;
  var body = G.water(384) + tx(180, 24, 'VIEW FROM ABOVE', 'tl c2', 'middle');

  // The lesson does not name the net or steps, so show them without new terms.
  body += pa('M116 60Q92 88 94 166L94 342H144V166Q146 88 116 60Z', 'fc sk', 1.8);
  body += pa('M244 60Q214 88 216 166V342H266V166Q268 88 244 60Z', 'fc sk', 1.8);
  body += ln(120, 94, 240, 94, 'k', 3);
  body += '<rect x="144" y="98" width="72" height="60" class="fc s2"/>';
  for (var x = 150; x < 216; x += 6) body += ln(x, 98, x, 158, '2', 0.5);
  for (var y = 104; y < 158; y += 6) body += ln(144, y, 216, y, '2', 0.5);

  // A continuous deck joins the hulls and carries the two living areas.
  body += '<rect x="124" y="158" width="112" height="146" rx="5" class="fc sk" style="stroke-width:1.4"/>';
  body += '<rect x="130" y="166" width="100" height="68" rx="8" class="fsh sk" style="stroke-width:1.3"/>';
  body += pa('M137 181V176Q137 172 142 172H218Q223 172 223 176V181Z', 'fc sk', 0.8);
  body += ln(164, 172, 164, 181, 'k', 0.8) + ln(196, 172, 196, 181, 'k', 0.8);
  body += box(141, 190, 78, 34, 'SALOON', 'indoor living room', 'fc');
  body += box(139, 240, 82, 58, 'COCKPIT', 'outdoor seating', 'fc sl');
  body += pa('M143 246V258H150V246Z M143 286V293H217V286Z', 'fsh s2', 0.8);

  // Wheel and seat together identify the helm.
  body += '<rect x="229" y="237" width="27" height="37" rx="4" class="fc sm" style="stroke-width:1.4"/>';
  body += '<circle cx="242" cy="247" r="7" class="fn sm" style="stroke-width:1.3"/>';
  body += ln(235, 247, 249, 247, 'm', 1) + ln(242, 240, 242, 254, 'm', 1);
  body += '<rect x="235" y="261" width="14" height="8" rx="2" class="fm op2 sm"/>';
  body += ln(256, 249, 275, 249, '2', 0.8) + tx(280, 252, 'HELM', 'tl cm');

  [94, 216].forEach(function (left) {
    body += '<rect x="' + (left + 6) + '" y="310" width="38" height="28" class="fsh s2" style="stroke-width:.8"/>';
    [317, 324, 331].forEach(function (step) { body += ln(left + 6, step, left + 44, step, 'k', 1); });
  });

  body += tx(116, 46, 'BOW', 'tl', 'middle') + ln(116, 49, 116, 57, '2', 0.8);
  body += tx(244, 46, 'BOW', 'tl', 'middle') + ln(244, 49, 244, 57, '2', 0.8);
  body += tx(116, 365, 'STERN', 'tl', 'middle') + ln(116, 345, 116, 353, '2', 0.8);
  body += tx(244, 365, 'STERN', 'tl', 'middle') + ln(244, 345, 244, 353, '2', 0.8);

  window.FIGS['m1l1'] = (window.FIGS['m1l1'] || []).concat([{
    svg: G.svg(384, 'Cruising catamaran from above, with two bows, a net, saloon, cockpit, helm and steps at both sterns', body),
    cap: 'The saloon is the indoor living room, the cockpit is the outdoor seating area at the back, and you steer from the helm.'
  }]);
})();

/* m1l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  // The lesson does not define head, luff, leech, foot, battens,
  // reef points or clew, so show only the relationships it teaches.
  var body = tx(180, 22, 'MAINSAIL, SHOWN APART', 'tl', 'middle') +
    tx(180, 39, 'Pieces separated for this view.', 'ts', 'middle') +

    // Pull the sail away from the mast and boom for a closer look.
    ln(108, 65, 108, 316, 'k', 4) +
    ln(142, 316, 266, 316, 'k', 4) +
    ln(108, 65, 142, 65, '2', 0.9, true) +
    ln(108, 256, 142, 256, '2', 0.9, true) +
    ln(142, 256, 142, 316, '2', 0.9, true) +
    ln(266, 256, 266, 316, '2', 0.9, true) +
    pa('M142 65L173 69L266 256H142Z', 'fsh sk', 1.4) +
    ln(142, 256, 266, 256, 'm', 3) +
    tx(176, 208, 'MAINSAIL', 'tl') +

    ln(66, 101, 104, 101, '2', 0.9) +
    tx(16, 98, 'MAST', 'tl') +
    tx(16, 113, 'Tall pole', 'ts') +
    ln(202, 259, 202, 272, 'm', 0.9) +
    tx(202, 286, 'BOTTOM EDGE', 'tl cm', 'middle') +
    tx(202, 301, 'Fixed along the boom', 'ts', 'middle') +
    tx(142, 337, 'BOOM', 'tl') +
    tx(142, 352, 'Pole below the mainsail', 'ts') +

    ln(16, 369, 344, 369, 'l', 1) +
    tx(16, 389, 'REEFING', 'tl cm') +
    tx(16, 405, 'Reefing lines make the mainsail smaller', 'ts') +
    tx(16, 420, 'in strong wind.', 'ts');

  window.FIGS['m1l2'] = (window.FIGS['m1l2'] || []).concat([{
    svg: G.svg(436, 'Mainsail separated from the mast and boom, with its bottom edge highlighted and reefing explained', body),
    cap: 'The mainsail\'s bottom edge is fixed along the boom, and reefing makes the sail smaller in strong wind.'
  }]);
})();

/* m1l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;

  function mark(x, y, n) {
    return '<circle cx="' + x + '" cy="' + y + '" r="8" class="fm"/>' +
      tx(x, y + 3, n, 'tl cc', 'middle');
  }

  var body = tx(22, 22, 'ONE ENGINE BAY', 'tl') +
    tx(22, 38, 'SCHEMATIC', 'ts') +
    '<rect x="18" y="50" width="324" height="194" rx="10" class="fc sl"/>' +

    // The engine and the two water-check locations.
    '<rect x="94" y="103" width="144" height="94" rx="12" class="fla sk"/>' +
    tx(164, 124, 'ENGINE', 'tl', 'middle') +
    '<rect x="125" y="77" width="78" height="25" rx="4" class="fsh sk"/>' +
    tx(164, 93, 'Coolant', 'ts', 'middle') + mark(117, 77, '1') +
    '<rect x="39" y="90" width="34" height="42" rx="5" class="fsh sk"/>' +
    ln(44, 104, 68, 104, '2') + ln(44, 111, 68, 111, '2') +
    ln(44, 118, 68, 118, '2') + mark(39, 82, '1') +
    tx(36, 151, 'Seawater', 'ts') + tx(36, 164, 'strainer', 'ts') +

    // Oil and a simple rubber-belt loop, without additional engine parts.
    '<rect x="114" y="143" width="43" height="28" rx="4" class="fc sk"/>' +
    tx(135, 161, 'Oil', 'ts', 'middle') + mark(106, 143, '2') +
    pa('M181 143Q180 136 188 136H209Q217 136 217 144V164Q217 172 209 172H188Q181 172 181 164Z', 'fn sk', 3) +
    mark(225, 138, '3') + tx(199, 188, 'Belt', 'ts', 'middle') +

    // Electrics: a switch in its on position and connected wires.
    '<rect x="272" y="84" width="42" height="29" rx="4" class="fc sk"/>' +
    ln(293, 104, 301, 92, 'm', 2) + tx(313, 77, 'ON', 'ts', 'end') +
    pa('M282 113V138H238M304 113V148H238', 'fn s2', 1.3) +
    mark(265, 84, '6') + tx(259, 170, 'Battery', 'ts') +
    tx(259, 183, 'switch', 'ts') + tx(265, 125, 'Wires', 'ts', 'end') +

    // Look applies across the engine bay; the bilge is the lowest space.
    '<rect x="27" y="60" width="299" height="149" rx="10" class="fn sm dsh"/>' +
    mark(325, 207, '5') +
    pa('M29 214Q180 245 331 214', 'fn sk', 1.3) +
    tx(180, 242, 'Bilge', 'ts', 'middle') + mark(141, 228, '4') +

    tx(22, 266, 'BEFORE EVERY ENGINE START', 'tl');

  [
    ['W - Water', 'Coolant level, strainer clear, seawater inlet open.'],
    ['O - Oil', 'Check the oil level.'],
    ['B - Belts', 'Tight and not cracked.'],
    ['B - Bilges', 'Dry.'],
    ['L - Look', 'Look for leaks or damage.'],
    ['E - Electrics', 'Battery switches on; no loose wires.']
  ].forEach(function (check, i) {
    var y = 290 + i * 35;
    body += mark(30, y - 3, String(i + 1)) +
      tx(48, y, check[0], 'tl') + tx(48, y + 14, check[1], 'ts');
  });

  window.FIGS['m1l3'] = (window.FIGS['m1l3'] || []).concat([{
    svg: G.svg(494, 'One engine bay with parts linked to the six WOBBLE checks in lesson order', body),
    cap: 'Before every engine start, match the numbered parts in this schematic engine bay to the six WOBBLE checks.'
  }]);
})();

/* m1l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;
  var body = tx(16, 22, 'SAME GUST', 'tl cm') +
    tx(16, 39, 'Seen from behind', 'ts') +
    '<rect x="8" y="52" width="164" height="224" rx="4" class="fc sl"/>' +
    '<rect x="188" y="52" width="164" height="224" rx="4" class="fc sl"/>' +
    tx(20, 71, 'MONOHULL', 'tl') + tx(200, 71, 'CATAMARAN', 'tl') +
    '<rect x="9" y="185" width="162" height="42" class="fsh"/>' +
    '<rect x="189" y="185" width="162" height="42" class="fsh"/>';

  // Identical arrows show the same gust in both panels.
  [97, 113, 129].forEach(function (y) {
    body += ar(24, y, 58, y, '2') + ar(204, y, 238, y, '2');
  });

  // Rear views: rotate the whole monohull; keep the cat's deck level.
  body += G.grp(91, 183, 24, 1,
    pa('M-27 -8Q0 28 27 -8Z', 'fk') +
    '<rect x="-3" y="10" width="6" height="27" class="fk"/>' +
    ln(0, -8, 0, -100, 'k', 2.2) +
    pa('M3 -94L3 -14L35 -14Z', 'fm op2 sm', 1)) +
    pa('M220 181Q231 210 242 181Z', 'fk') +
    pa('M290 181Q301 210 312 181Z', 'fk') +
    '<rect x="220" y="173" width="92" height="8" class="fk"/>' +
    ln(266, 173, 266, 83, 'k', 2.2) +
    pa('M269 89L269 167L304 167Z', 'fm op2 sm', 1) +
    ln(9, 185, 171, 185, '2', 0.8) +
    ln(189, 185, 351, 185, '2', 0.8) +
    tx(20, 245, 'Heeling: leaning over', 'ts') +
    tx(20, 263, 'A warning you can feel.', 'ts') +
    tx(200, 245, 'Often heels less', 'ts') +
    tx(200, 263, 'Less warning from heel.', 'ts') +
    '<rect x="8" y="286" width="344" height="43" rx="4" class="fc sm"/>' +
    tx(20, 303, 'Make the sails smaller early', 'tl cm') +
    tx(20, 319, 'when the wind builds.', 'ts');

  window.FIGS['m1l4'] = (window.FIGS['m1l4'] || []).concat([{
    svg: G.svg(338, 'A cruising catamaran can heel less than a monohull in a gust', body),
    cap: 'A cruising catamaran can give less warning through heel. Reduce sail early according to the boat’s guidance.'
  }]);
})();

/* m2l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar;
  var body = tx(12, 24, 'Same wind, more boat speed', 'tl') +
    ar(12, 44, 40, 44, '2', 1.6, true) +
    tx(48, 48, 'True wind: same in all panels', 'ts') +
    ar(12, 64, 40, 64, 'm', 2.4) +
    tx(48, 68, 'Apparent wind: what you feel', 'ts') +
    tx(12, 89, 'Arrows show air moving to the boat.', 'ts');

  [
    { x: 62, title: 'Stopped', sub: '', rise: 0, note: 'Same as true', note2: 'wind' },
    { x: 180, title: 'Sailing', sub: 'slowly', rise: 22, note: 'More ahead', note2: 'and stronger' },
    { x: 298, title: 'Sailing', sub: 'faster', rise: 49, note: 'Further ahead', note2: 'and stronger' }
  ].forEach(function (panel) {
    var x = panel.x;
    body += '<rect x="' + (x - 54) + '" y="104" width="108" height="207" rx="4" class="fsh sl"/>' +
      tx(x, 124, panel.title, 'tl', 'middle') +
      tx(x, 138, panel.sub, 'ts', 'middle') +
      ln(x, 147, x, 271, 'l', 1, true) +
      G.cat(x, 252, 0, 0.65) +
      ar(x + 42, 202, x, 225, '2', panel.rise ? 1.6 : 5, true) +
      ar(x + 42, 202 - panel.rise, x, 225, 'm', 2.4) +
      tx(x, 289, panel.note, 'ts', 'middle') +
      tx(x, 302, panel.note2, 'ts', 'middle');
    if (panel.rise) {
      body += ar(x - 28, 268, x - 28, 250 - panel.rise / 2, 'k', 1.6);
    }
  });

  body += tx(12, 332, 'The front of each boat points up.', 'ts') +
    ar(12, 349, 32, 349, 'k', 1.6) +
    tx(40, 353, 'Boat movement', 'ts') +
    tx(12, 376, 'BOAT SPEEDS ILLUSTRATIVE', 'tl c2');

  window.FIGS['m2l1'] = (window.FIGS['m2l1'] || []).concat([{
    svg: G.svg(390, 'Same true wind with a boat stopped, sailing slowly and sailing faster', body),
    cap: 'As the boat sails faster towards the same true wind, the wind you feel comes from further ahead and grows stronger.'
  }]);
})();

/* m2l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;
  var cx = 180, cy = 260, radius = 105;
  var body = G.water(510);

  // One example on each heading keeps the sail and its sheet easy to see.
  // Angles place the drawings; they are not additional sailing limits.
  function sailingCat(heading, opening, flapping) {
    var angle = heading * Math.PI / 180;
    var x = cx + radius * Math.sin(angle);
    var y = cy - radius * Math.cos(angle);
    var boat = G.catBody();
    if (flapping) {
      boat += pa('M0 -7Q8 -1 0 6T0 20', 'fn sm', 2.2);
    } else {
      var side = heading < 0 ? -1 : 1;
      var bx = side * 24 * Math.sin(opening);
      var by = -7 + 24 * Math.cos(opening);
      boat += pa('M0 -7Q' + G.r(bx * 0.7 + side * 4) + ' ' +
        G.r(by - 8) + ' ' + G.r(bx) + ' ' + G.r(by) + 'Z', 'fm op2');
      boat += ln(0, -7, bx, by, 'm', 2.6);
      boat += ln(bx, by, 0, 24, 'k', 1.5, true);
      boat += '<circle cx="0" cy="-7" r="2" class="fk"/>';
    }
    return G.grp(x, y, heading, 0.85, boat);
  }

  body += tx(180, 23, 'SAILS AND SHEETS', 'tl', 'middle');
  body += tx(180, 45, 'WIND FROM HERE', 'tl c2', 'middle');
  body += ar(164, 55, 164, 83, '2') + ar(180, 55, 180, 83, '2') +
    ar(196, 55, 196, 83, '2');

  var edge = 50 * Math.PI / 180;
  var left = [cx - radius * Math.sin(edge), cy - radius * Math.cos(edge)];
  var right = [cx + radius * Math.sin(edge), left[1]];
  body += pa('M180 260L' + G.r(left[0]) + ' ' + G.r(left[1]) +
    'A105 105 0 0 1 ' + G.r(right[0]) + ' ' + G.r(right[1]) + 'Z', 'fm op1');
  body += '<circle cx="180" cy="260" r="105" class="fn sl"/>';
  [0, 50, -70, 90, -140, 180].forEach(function (heading) {
    var a = heading * Math.PI / 180;
    body += ln(cx, cy, cx + radius * Math.sin(a), cy - radius * Math.cos(a), 'l', 1);
  });

  body += sailingCat(0, 0, true);
  body += sailingCat(50, 0.16, false);
  body += sailingCat(-70, 0.42, false);
  body += sailingCat(90, 0.8, false);
  body += sailingCat(-140, 1.18, false);
  body += sailingCat(180, 1.35, false);

  body += tx(180, 108, 'NO-GO ZONE', 'tl cm', 'middle');
  body += tx(180, 122, 'Sails flap', 'ts', 'middle');
  body += tx(277, 141, 'CLOSE HAULED', 'tl', 'middle');
  body += tx(277, 155, 'Sails pulled in tight', 'ts', 'middle');
  body += ln(267, 162, 261, 170, '2', 0.8);
  body += tx(76, 176, 'CLOSE REACH', 'tl', 'middle');
  body += tx(76, 190, 'Let out a little', 'ts', 'middle');
  body += '<circle cx="180" cy="260" r="3" class="fk"/>';
  body += tx(278, 317, 'BEAM REACH', 'tl', 'middle');
  body += tx(278, 331, 'Wind across the side', 'ts', 'middle');
  body += tx(74, 396, 'BROAD REACH', 'tl', 'middle');
  body += tx(74, 410, 'Sails well out', 'ts', 'middle');
  body += tx(215, 396, 'RUN', 'tl', 'middle');
  body += tx(215, 410, 'Wind directly behind', 'ts', 'middle');

  body += ln(16, 432, 344, 432, 'l', 1);
  body += ln(26, 453, 56, 453, 'm', 3) + tx(65, 457, 'Sail', 'ts');
  body += ln(175, 453, 205, 453, 'k', 1.5, true) + tx(214, 457, 'Sheet (rope)', 'ts');
  body += tx(180, 482, 'Sheets pull sails in or let them out.', 'ts', 'middle');
  body += tx(180, 498, 'Sail positions are simplified.', 'ts', 'middle');

  window.FIGS['m2l2'] = (window.FIGS['m2l2'] || []).concat([{
    svg: G.svg(510, 'Wind rose with five sailing directions, the no-go zone and sheets drawn on cruising catamarans', body),
    cap: 'Use the sheets to pull sails in near the wind and let them out as you turn away from it.'
  }]);
})();

/* m2l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa, grp = G.grp;

  // Bow up locally; the magenta triangle is the jib, ahead of the mast.
  // Keep its clew on the same boat-relative side until the final frame.
  function boat(x, heading, side) {
    return grp(x, 147, heading, 1.05,
      G.catBody() +
      pa('M0 -29Q' + (side * 17) + ' -23 ' + (side * 13) + ' -7L0 -6Z',
        'fm op2 sm', 1.5) +
      '<circle cx="0" cy="-6" r="2" class="fk"/>');
  }

  var body = G.water(332) +
    tx(180, 22, 'A TACK, STEP BY STEP', 'tl', 'middle') +
    tx(180, 43, 'Wind blows down the page', 'ts', 'middle') +
    '<rect x="180" y="57" width="82" height="200" rx="5" class="fc sm"/>' +
    ln(90, 63, 90, 252, 'l', 1) + ln(177, 63, 177, 252, 'l', 1) +
    ln(267, 63, 267, 252, 'l', 1);

  [47, 134, 221, 308].forEach(function (x) {
    body += G.windArrows(x, 77, 0, 2, 15, 24);
  });

  body += boat(47, -55, 1) + boat(134, 0, 1) +
    boat(221, 25, 1) + boat(308, 55, -1) +
    // Curved arrows show the bow continuing through the wind.
    G.arc(134, 147, 40, -35, 30, '2', 1.4) +
    G.arc(221, 147, 41, -5, 55, 'm', 1.8) +
    ar(80, 188, 101, 188, '2', 1.2) +
    ar(167, 188, 188, 188, '2', 1.2) +
    ar(254, 188, 275, 188, '2', 1.2) +
    tx(47, 212, '1. SPEED', 'tl', 'middle') +
    tx(47, 231, 'Get up', 'ts', 'middle') +
    tx(47, 244, 'to speed.', 'ts', 'middle') +
    tx(134, 212, '2. TURN', 'tl', 'middle') +
    tx(134, 231, 'Turn', 'ts', 'middle') +
    tx(134, 244, 'steadily.', 'ts', 'middle') +
    tx(221, 212, '3. HOLD JIB', 'tl cm', 'middle') +
    tx(221, 231, 'Old side,', 'ts', 'middle') +
    tx(221, 244, 'a moment.', 'ts', 'middle') +
    tx(308, 212, '4. FINISH', 'tl', 'middle') +
    tx(308, 231, 'Bow turns', 'ts', 'middle') +
    tx(308, 244, 'through wind.', 'ts', 'middle') +
    tx(180, 279, 'Magenta: jib (the front sail)', 'tl cm', 'middle') +
    tx(180, 300, 'Hold it on its old side for a moment;', 'ts', 'middle') +
    tx(180, 315, 'the wind pushes the bow round.', 'ts', 'middle');

  window.FIGS['m2l3'] = (window.FIGS['m2l3'] || []).concat([{
    svg: G.svg(332, 'Four stages of a catamaran tack, highlighting the jib held briefly on its old side to push the bow round', body),
    cap: 'Build speed, turn steadily and hold the jib on its old side for a moment so the wind pushes the bow round.'
  }]);
})();

/* m2l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa, box = G.box;
  var body = tx(180, 20, 'JIB: READ THE TELLTALES', 'tl', 'middle') +
    tx(180, 36, 'Ribbons show airflow; both sides shown', 'ts', 'middle') +
    ln(36, 53, 66, 53, 'm', 2.4) + tx(76, 56, 'Wind-facing side', 'ts') +
    ln(36, 70, 66, 70, 'k', 2.4, true) + tx(76, 73, 'Sheltered side', 'ts') +
    ln(122, 88, 122, 334, 'l', 1) + ln(238, 88, 238, 334, 'l', 1);

  [
    { x: 8, title: 'OVER-TRIMMED', sub: 'Too tight', lift: 'sheltered',
      note: 'Sheltered ribbon', state: 'lifts', action: 'LET SHEET OUT' },
    { x: 124, title: 'CORRECT', sub: 'Set right', lift: '',
      note: 'Both ribbons', state: 'stream back', action: 'KEEP THIS TRIM' },
    { x: 240, title: 'UNDER-TRIMMED', sub: 'Too loose', lift: 'windward',
      note: 'Wind-facing ribbon', state: 'lifts', action: 'PULL SHEET IN' }
  ].forEach(function (s) {
    var x = s.x, cx = x + 56;
    body += tx(cx, 100, s.title, 'tl', 'middle') +
      tx(cx, 115, s.sub, 'ts', 'middle') +
      pa('M' + (x + 26) + ' 128L' + (x + 16) + ' 239Q' + (x + 58) +
        ' 240 ' + (x + 100) + ' 229Q' + (x + 58) + ' 181 ' + (x + 26) + ' 128Z', 'fc sk', 1.4);

    // Dashed ribbon: sheltered side; solid ribbon: wind-facing side.
    body += s.lift === 'sheltered' ?
      pa('M' + (x + 30) + ' 176q9 -18 17 -12t17 -12', 'sk fn dsh', 2.4) :
      ln(x + 30, 176, x + 72, 176, 'k', 2.4, true);
    body += s.lift === 'windward' ?
      pa('M' + (x + 28) + ' 199q9 -14 17 -8t17 -6', 'sm fn', 2.4) :
      ln(x + 28, 199, x + 70, 199, 'm', 2.4);
    body += '<circle cx="' + (x + 30) + '" cy="176" r="2" class="fk"/>' +
      '<circle cx="' + (x + 28) + '" cy="199" r="2" class="fm"/>' +
      tx(cx, 263, s.note, 'ts', 'middle') +
      tx(cx, 277, s.state, 'ts', 'middle') +
      box(x + 2, 294, 108, 34, s.action);
  });

  window.FIGS['m2l4'] = (window.FIGS['m2l4'] || []).concat([{
    svg: G.svg(340, 'Over-trimmed, correct and under-trimmed jib sails with telltales and sheet adjustments', body),
    cap: 'Let the sheet out if the sheltered ribbon lifts, or pull it in if the wind-facing ribbon lifts, until both stream back.'
  }]);
})();

/* m2l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;
  var body = tx(16, 22, 'REEFING THE MAINSAIL', 'tl') +
    tx(16, 38, 'Side view at the mast and boom', 'ts');

  // The lesson supports lowering and tying down, not a boat-specific line route.
  function rig(y, stage) {
    var s = '';
    if (stage === 1) {
      s += pa('M48 ' + (y + 20) + 'L156 ' + (y + 108) +
        'H48Z', 'fm op2 sm', 1.2);
    } else {
      s += pa('M48 ' + (y + 48) + 'L122 ' + (y + 108) +
        'H48Z', 'fm op2 sm', 1.2);
      if (stage === 2) {
        // The bottom section hangs loose as the sail comes down.
        s += pa('M48 ' + (y + 108) + 'H122L156 ' + (y + 136) +
          'Q104 ' + (y + 146) + ' 48 ' + (y + 136) + 'Z', 'fm op1 sm', 1.2);
        s += ar(170, y + 24, 170, y + 62, 'm');
      } else {
        // Folded cloth and simple ties, without specifying hardware or routing.
        s += pa('M48 ' + (y + 110) + 'Q66 ' + (y + 103) + ' 84 ' + (y + 110) +
          'Q104 ' + (y + 104) + ' 124 ' + (y + 110) + 'L124 ' + (y + 120) +
          'Q104 ' + (y + 114) + ' 84 ' + (y + 120) +
          'Q66 ' + (y + 114) + ' 48 ' + (y + 120) + 'Z', 'fm op2 sm', 1.2);
      }
    }
    s += ln(44, y + 14, 44, y + 140, 'k', 2.6) +
      ln(44, y + 110, 162, y + 110, 'k', 3);
    if (stage === 3) {
      s += pa('M54 ' + (y + 105) + 'Q50 ' + (y + 113) + ' 54 ' + (y + 123) +
        'M122 ' + (y + 105) + 'Q128 ' + (y + 113) + ' 122 ' + (y + 123), 'sm fn', 2);
    }
    return s;
  }

  body += rig(52, 1) +
    tx(12, 86, 'Mast', 'ts') + ln(32, 90, 42, 98, '2', 0.8) +
    tx(100, 186, 'Boom', 'ts') + ln(112, 176, 112, 165, '2', 0.8) +
    tx(190, 92, '1  FULL SAIL', 'tl') +
    tx(190, 112, 'Start with the', 'ts') +
    tx(190, 127, 'full-size mainsail.', 'ts') +
    ln(16, 208, 344, 208, 'l', 1) +
    rig(220, 2) +
    tx(190, 260, '2  LOWER PART WAY', 'tl') +
    tx(190, 280, 'Lower the sail', 'ts') +
    tx(190, 295, 'part way down the mast.', 'ts') +
    tx(190, 330, 'Loose bottom section', 'ts') +
    ln(184, 334, 151, 354, '2', 0.8) +
    ln(16, 384, 344, 384, 'l', 1) +
    rig(396, 3) + ar(48, 506, 48, 528, 'm', 2) + ar(122, 506, 148, 524, 'm', 2) +
    tx(190, 436, '3  SECURE THE REEF', 'tl') +
    tx(190, 456, 'Load the new tack', 'ts') +
    tx(190, 471, 'and clew. Gather spare', 'ts') +
    tx(190, 486, 'cloth with loose ties.', 'ts') +
    tx(190, 526, 'Smaller sail = less power', 'ts');

  window.FIGS['m2l5'] = (window.FIGS['m2l5'] || []).concat([{
    svg: G.svg(548, 'Slab reefing sequence with arrows at the reinforced tack and clew', body),
    cap: 'For a slab reef, the reinforced forward corner (tack) and aft corner (clew) take the load. The middle ties gather loose cloth. Follow the rig’s reefing procedure.'
  }]);
})();

/* m3l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, cat = G.cat;
  var height = 738;
  var body = tx(180, 20, 'TWO THROTTLES, EIGHT COMBINATIONS', 'tl', 'middle') +
    tx(180, 36, 'Seen from above; front of boat points up.', 'ts', 'middle') +
    tx(180, 51, 'At slow speed, keep the wheel centred.', 'ts', 'middle');

  // All combinations with drive; both-neutral is explained below the grid.
  // The lesson does not describe turns with one engine astern and one neutral.
  var panels = [
    ['Ahead', 'Ahead', 'Straight forward', '', 'forward'],
    ['Astern', 'Astern', 'Straight back', '', 'back'],
    ['Ahead', 'Astern', 'Spin on the spot', 'Front swings right', 'spinRight'],
    ['Astern', 'Ahead', 'Spin on the spot', 'Front swings left', 'spinLeft'],
    ['Ahead', 'Neutral', 'Wide turn right', 'Away from the working engine', 'right'],
    ['Neutral', 'Ahead', 'Wide turn left', 'Away from the working engine', 'left'],
    ['Astern', 'Neutral', 'One engine drives backwards', 'Use short bursts', 'portBack'],
    ['Neutral', 'Astern', 'One engine drives backwards', 'Use short bursts', 'starboardBack']
  ];

  function lever(x, y, gear) {
    var yy = y + (gear === 'Ahead' ? 39 : gear === 'Neutral' ? 53 : 67);
    return tx(x, y + 28, gear, 'ts', 'middle') +
      ln(x, y + 39, x, y + 67, '2', 2) +
      ln(x - 4, y + 53, x + 4, y + 53, '2', 1) +
      '<rect x="' + (x - 7) + '" y="' + (yy - 3) + '" width="14" height="6" rx="2" class="fm"/>';
  }

  panels.forEach(function (p, i) {
    var x = 8 + (i % 2) * 176, y = 65 + Math.floor(i / 2) * 157;
    var cx = x + 84, cy = y + 96, motion = p[4];
    body += '<rect x="' + x + '" y="' + y + '" width="168" height="149" rx="4" class="fc sl"/>' +
      tx(x + 45, y + 14, 'PORT', 'tl', 'middle') +
      tx(x + 123, y + 14, 'STARBOARD', 'tl', 'middle') +
      lever(x + 45, y, p[0]) + lever(x + 123, y, p[1]) +
      cat(cx, cy, 0, 0.48);

    if (motion === 'forward') body += ar(cx + 29, cy + 11, cx + 29, cy - 15, 'm');
    if (motion === 'back') body += ar(cx + 29, cy - 15, cx + 29, cy + 11, 'm');
    if (motion === 'spinRight') body += G.arc(cx, cy, 23, -65, 70, 'm');
    if (motion === 'spinLeft') body += G.arc(cx, cy, 23, 65, -70, 'm');
    if (motion === 'right') body += G.car(cx + 18, cy + 10, cx + 15, cy - 19, cx + 47, cy - 10, 'm');
    if (motion === 'left') body += G.car(cx - 18, cy + 10, cx - 15, cy - 19, cx - 47, cy - 10, 'm');
    // These arrows mark only the working engine's backwards drive.
    if (motion === 'portBack') body += ar(cx - 5.3, cy + 15, cx - 5.3, cy + 22, 'm');
    if (motion === 'starboardBack') body += ar(cx + 5.3, cy + 15, cx + 5.3, cy + 22, 'm');
    body += tx(cx, y + 127, p[2], 'ts', 'middle');
    if (p[3]) body += tx(cx, y + 141, p[3], 'ts', 'middle');
  });

  body += tx(180, 708, 'Both neutral: engines running, no drive.', 'ts', 'middle') +
    tx(180, 725, 'Use short bursts, then neutral; wait and see.', 'ts', 'middle');
  window.FIGS['m3l1'] = (window.FIGS['m3l1'] || []).concat([{
    svg: G.svg(height, 'Eight pairs of throttle settings and the effects described in the lesson', body),
    cap: 'Each pair shows the two throttle settings and the result described in the lesson.'
  }]);
})();

/* m3l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, cat = G.cat;
  var body = G.water(360) +
    tx(16, 24, 'STOPPING FROM SLOW SPEED', 'tl') +
    tx(16, 43, 'Both start at the same slow speed.', 'ts') +

    tx(16, 72, 'NEUTRAL: NO ENGINE DRIVE', 'tl') +
    cat(58, 107, 90, 0.8, { op: 0.35 }) +
    ar(90, 107, 268, 107, '2', 1.5, true) +
    cat(302, 107, 90, 0.8) +
    tx(36, 139, 'Start', 'ts') + tx(286, 139, 'Stop', 'tl') +
    ln(58, 151, 302, 151, 'k', 1) +
    ln(58, 146, 58, 156, 'k', 1) + ln(302, 146, 302, 156, 'k', 1) +
    tx(100, 169, 'Coasting distance', 'ts') +

    ln(16, 184, 344, 184, 'l', 1) +
    tx(16, 206, 'SHORT BURST ASTERN (BACKWARDS)', 'tl cm') +
    tx(16, 224, 'Then return to neutral.', 'ts') +
    cat(58, 260, 90, 0.8, { op: 0.35 }) +
    ar(90, 260, 180, 260, 'm', 1.5, true) +
    cat(214, 260, 90, 0.8) +
    tx(36, 292, 'Start', 'ts') + tx(198, 292, 'Stop', 'tl') +
    ln(58, 304, 214, 304, 'm', 1) +
    ln(58, 299, 58, 309, 'm', 1) + ln(214, 299, 214, 309, 'm', 1) +
    tx(100, 322, 'Shorter distance', 'ts cm') +
    tx(16, 348, 'ILLUSTRATIVE - no distance scale', 'ts');

  window.FIGS['m3l2'] = (window.FIGS['m3l2'] || []).concat([{
    svg: G.svg(360, 'Catamaran stopping from slow speed by coasting or using a short burst of backwards power, then neutral', body),
    cap: 'From slow speed, a short burst of astern (backwards power), then neutral, helps the cat stop sooner than coasting alone.'
  }]);
})();

/* m3l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, cat = G.cat;
  var height = 862;
  var body = tx(16, 22, 'STERN-FIRST IN A CROSSWIND', 'tl') +
    tx(16, 40, 'Seen from above; read from top to bottom.', 'ts');

  function rect(x, y, w, h, cls) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w +
      '" height="' + h + '" rx="3" class="' + cls + '"/>';
  }

  function sternRopes(y, firstOnly) {
    var ropes = ln(85, y + 64, 70, y + 47, 'm', 2);
    if (!firstOnly) ropes += ln(103, y + 64, 118, y + 47, 'k', 1.5);
    return ropes;
  }

  var frames = [
    ['Prepare and turn', ['Side and stern fenders.', 'Two stern ropes ready.', 'Boat hook ready.', 'Turn to face the gap.']],
    ['Reverse slowly', ['Back into the gap.', 'Steer with the engines.']],
    ['Wind-side rope first', ['Send this stern rope', 'ashore first; it stops', 'the wind pushing you', 'onto the next boat.', 'Then the other rope.']],
    ['Walk the rope forward', ['Walk the pickup line', 'forward to the bow.', 'Keep that side\'s engine', 'in neutral near the rope.', 'Secure the heavy bow line.']],
    ['Set the clearance', ['Adjust the bow line', 'and both stern lines.', 'Check room at the quay.']]
  ];

  frames.forEach(function (frame, i) {
    var y = 56 + i * 158;
    body += rect(8, y, 344, 152, 'fc sl');
    body += tx(20, y + 18, (i + 1) + ' / 5', 'tl cm');
    body += tx(174, y + 46, frame[0], 'tl');
    frame[1].forEach(function (text, j) {
      body += tx(174, y + 65 + j * 15, text, 'ts');
    });

    // The same quay, gap and left-to-right wind in every frame.
    body += rect(18, y + 49, 140, 96, 'fsh');
    body += rect(18, y + 28, 140, 21, 'fla');
    body += ln(18, y + 49, 158, y + 49, 'k', 1.2);
    body += tx(25, y + 42, 'QUAY', 'tl');
    body += ar(25, y + 80, 56, y + 80, '2');
    body += tx(25, y + 97, 'Wind', 'ts');
    // Muted neighbours make the gap visible without adding extra labels.
    body += cat(64, y + 79, 180, .63, { op: .23 });
    body += cat(130, y + 79, 180, .63, { op: .23 });

    var boatY = y + (i === 0 ? 119 : i === 1 ? 106 : 88);
    body += cat(94, boatY, 180, .85);

    if (i === 0) {
      // Bumpers on both sides; the boat is aligned outside the gap.
      [77, 108].forEach(function (x) {
        body += rect(x, boatY - 10, 4, 9, 'fc sm');
        body += rect(x, boatY + 5, 4, 9, 'fc sm');
      });
      body += ln(94, y + 54, 94, y + 88, 'm', 1.2, true);
    }
    if (i === 1) body += ar(94, y + 76, 94, y + 54, 'm', 2);
    if (i === 2) {
      body += sternRopes(y, true);
      // Dashed second rope distinguishes the order, not another route.
      body += ln(103, y + 64, 118, y + 47, '2', 1.3, true);
    }
    if (i === 3) {
      body += sternRopes(y, false);
      body += G.pl([[76, y + 48], [74, y + 115], [84, y + 115]], 'm', 1.8);
      body += ar(60, y + 111, 60, y + 133, 'm');
      body += tx(22, y + 143, 'To bow', 'ts cm');
      // Highlight the engine beside the passing rope, with its state labelled.
      body += '<circle cx="85" cy="' + (y + 68) + '" r="4" class="fc sm"/>';
      body += ln(85, y + 68, 112, y + 18, 'm', .8);
      body += tx(151, y + 18, 'NEUTRAL', 'tl cm', 'end');
    }
    if (i === 4) {
      body += sternRopes(y, false);
      // The secured lazy line leads out from the bow, away from the quay.
      body += ln(85, y + 113, 85, y + 140, 'm', 2);
      body += rect(80, y + 138, 10, 5, 'fk');
      body += ar(109, y + 121, 109, y + 140, 'm', 2);
    }
  });

  body += G.grp(-4, 0, 0, 1, G.nfn(height));
  window.FIGS['m3l3'] = (window.FIGS['m3l3'] || []).concat([{
    svg: G.svg(height, 'Five overhead frames of a stern-first arrival with wind blowing across the berth', body),
    cap: 'Reverse slowly, secure the wind-side stern rope first, then bring the pickup line forward with propellers clear. Secure the heavy bow line and adjust clearance.'
  }]);
})();

/* m3l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  var body = G.water(332) +
    tx(16, 22, 'NARROW COVE: VIEW FROM ABOVE', 'tl') +
    pa('M0 48L30 66Q60 110 50 182Q42 246 88 286Q180 340 272 286Q318 246 310 182Q300 110 330 66L360 48V332H0Z', 'fla') +
    pa('M30 66Q60 110 50 182Q42 246 88 286Q180 340 272 286Q318 246 310 182Q300 110 330 66', 's2 fn', 1.2) +

    // Anchor and chain lead forward; the bridle shares the pull between bows.
    '<circle cx="180" cy="63" r="3" class="fn sk"/>' +
    ln(180, 66, 180, 81, 'k', 2) + ln(172, 70, 188, 70, 'k', 1.5) +
    pa('M169 75Q180 91 191 75', 'sk fn', 2) +
    ln(180, 82, 180, 124, 'k', 1.8, true) +
    ln(180, 124, 166.8, 148, 'm', 2) +
    ln(180, 124, 193.2, 148, 'm', 2) +
    tx(205, 74, 'Anchor', 'tl') +
    tx(205, 105, 'Chain', 'tl') +
    ln(199, 101, 184, 101, '2', 0.8) +
    tx(218, 133, 'Bridle', 'tl cm') +
    tx(218, 146, 'shares the pull', 'ts') +
    ln(211, 132, 191, 137, '2', 0.8) +

    // Two stern lines end on separate rocks ashore, as described in the lesson.
    ln(166.8, 217.6, 88, 286, 'm', 2) +
    ln(193.2, 217.6, 272, 286, 'm', 2) +
    G.cat(180, 184, 0, 1.2) +
    tx(218, 183, 'Bow (front)', 'ts') +
    ln(211, 179, 199, 153, '2', 0.8) +
    tx(218, 217, 'Stern (back)', 'ts') +
    ln(211, 213, 199, 218, '2', 0.8) +
    tx(71, 239, 'Long lines', 'tl cm') +
    tx(71, 252, 'to shore', 'ts') +
    ln(126, 246, 137, 244, '2', 0.8) +
    pa('M77 282L82 273L95 276L101 287L91 296L79 292Z', 'fc sk', 1.2) +
    pa('M259 282L268 274L280 279L283 291L270 297L260 291Z', 'fc sk', 1.2) +
    tx(62, 315, 'Rock ashore', 'ts') +
    tx(235, 315, 'Rock ashore', 'ts') +
    tx(180, 276, 'Stops the boat', 'ts', 'middle') +
    tx(180, 289, 'swinging', 'ts', 'middle') +

    tx(16, 355, 'Before settling in, ask where a', 'ts') +
    tx(16, 369, 'night-time north-east wind would push you.', 'ts') +
    '<g transform="translate(-2 0)">' + G.nfn(398) + '</g>';

  window.FIGS['m3l4'] = (window.FIGS['m3l4'] || []).concat([{
    svg: G.svg(398, 'Narrow cove with an anchor ahead and two stern lines to rocks ashore', body),
    cap: 'In a narrow cove, an anchor ahead and two long lines from the sterns to rocks ashore stop the boat swinging.'
  }]);
})();

/* m3l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;
  var body = '<rect x="12" y="12" width="336" height="288" rx="4" class="fc sk"/>' +
    tx(28, 34, 'DEPARTURE CHECKLIST', 'tl cm') +
    ln(28, 47, 332, 47, 'm', 1.3);

  // Keep the lesson's five checklist items, with only line breaks added.
  var items = [
    { y: 70, lines: [
      'Weather forecast checked this morning,',
      'and a back-up harbour chosen in case',
      'the weather turns.'
    ] },
    { y: 126, lines: [
      'WOBBLE checks done and both engines',
      'warmed up.'
    ] },
    { y: 168, lines: [
      'Hatches (the opening windows in the deck)',
      'shut, loose things put away, and the',
      'shore power cable unplugged.'
    ] },
    { y: 224, lines: [
      'Crew told who lets go of which line,',
      'and in what order.'
    ] },
    { y: 266, lines: [
      'Lazy line dropped first and given time',
      'to sink before any propeller turns.'
    ] }
  ];

  items.forEach(function (item, i) {
    body += '<rect x="28" y="' + (item.y - 10) + '" width="12" height="12" rx="1" class="fn sm"/>';
    item.lines.forEach(function (line, j) {
      body += tx(52, item.y + j * 14, line, 'ts');
    });
    if (i < items.length - 1) {
      var bottom = item.y + (item.lines.length - 1) * 14;
      body += ln(52, bottom + 12, 332, bottom + 12, 'l', 0.8);
    }
  });

  window.FIGS['m3l5'] = (window.FIGS['m3l5'] || []).concat([{
    svg: G.svg(312, 'Departure card with the five checks to read before leaving', body),
    cap: 'Read this departure checklist aloud every time during your first season.'
  }]);
})();

/* m4l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa, grp = G.grp;

  // Side view from your boat: the same railing post stays fixed in each view.
  function snapshot(x, y, title, shipX, size) {
    var postX = x + 52, shipY = y + 48;
    var ship = pa('M-26 0H27L19 9H-20Z', 'fk') +
      pa('M-16 0V-10H-5V0M-13 -10V-15H-9V-10', 'fk') +
      pa('M0 -7H10V0H0Z', 'fk');
    return '<rect x="' + x + '" y="' + y + '" width="104" height="116" rx="3" class="fsh sl"/>' +
      tx(x + 8, y + 15, title, 'ts') +
      ln(x + 6, shipY + 9, x + 98, shipY + 9, '2', 0.7) +
      ln(postX, y + 79, x + shipX, shipY, 'm', 1.2, true) +
      grp(x + shipX, shipY, 0, size, ship) +
      ln(x + 6, y + 102, x + 98, y + 102, 'k', 2.5) +
      ln(postX, y + 79, postX, y + 115, 'k', 4);
  }

  var body = tx(16, 22, 'BEARING = DIRECTION FROM YOU', 'tl') +
    tx(16, 40, 'Compare the ship with a railing post.', 'ts') +
    tx(16, 68, 'STEADY BEARING, CLOSING RANGE', 'tl cm');

  ['First look', 'Later', 'Later still'].forEach(function (title, i) {
    body += snapshot(12 + i * 116, 82, title, 52, [0.55, 0.8, 1.1][i]);
  });
  body += tx(16, 217, 'Same bearing while she gets closer:', 'ts') +
    tx(16, 233, 'Collision unless someone changes course.', 'ts') +
    tx(16, 263, 'BEARING CHANGING', 'tl');

  ['First look', 'Later', 'Later still'].forEach(function (title, i) {
    body += snapshot(12 + i * 116, 277, title, [25, 52, 79][i], [0.55, 0.7, 0.8][i]);
  });
  body += tx(16, 412, 'She moves along your railing.', 'ts') +
    tx(16, 428, 'Keep watching and listening.', 'ts');

  window.FIGS['m4l1'] = (window.FIGS['m4l1'] || []).concat([{
    svg: G.svg(444, 'Three views of a ship against a fixed railing post, comparing steady and changing bearing', body),
    cap: 'If the ship stays lined up with your railing post while she gets closer, you will collide unless someone changes course.'
  }]);
})();

/* m4l2 */
(function () {
  var G = window.G, tx = G.tx, ar = G.ar, cat = G.cat;

  function panel(x, y, title) {
    return '<rect x="' + x + '" y="' + y + '" width="168" height="228" rx="4" class="fc sl"/>' +
      tx(x + 10, y + 18, title, 'tl');
  }
  function markedBoat(x, y, heading, boom) {
    return '<circle cx="' + x + '" cy="' + y + '" r="23" class="fm op1"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="23" class="fn sm"/>' +
      cat(x, y, heading, 0.6, { boom: boom });
  }

  var body = G.water(550) +
    tx(16, 20, 'WHO KEEPS CLEAR?', 'tl') +
    tx(344, 20, 'Ring = gives way', 'ts cm', 'end') +

    panel(8, 34, 'OPPOSITE TACKS') +
    tx(92, 70, 'WIND', 'tl c2', 'middle') + ar(92, 77, 92, 98, '2') +
    markedBoat(49, 148, 45, 0.55) + cat(130, 148, -45, 0.6, { boom: -0.55 }) +
    ar(64, 133, 83, 114, '2', 1.2, true) + ar(115, 133, 96, 114, '2', 1.2, true) +
    tx(49, 186, 'PORT', 'tl', 'middle') + tx(130, 186, 'STARBOARD', 'tl', 'middle') +
    tx(92, 211, 'Port tack gives way', 'tl cm', 'middle') +
    tx(92, 229, 'Wind on the boat\'s left side.', 'ts', 'middle') +

    panel(184, 34, 'SAME TACK') +
    tx(268, 70, 'WIND', 'tl c2', 'middle') + ar(268, 77, 268, 98, '2') +
    markedBoat(223, 121, 110, 0.55) + cat(285, 159, 60, 0.6, { boom: 0.55 }) +
    tx(198, 99, 'A', 'tl cm') + tx(314, 168, 'B', 'tl') +
    ar(244, 129, 267, 137, '2', 1.2, true) + ar(304, 148, 325, 136, '2', 1.2, true) +
    tx(268, 193, 'A is nearer the wind', 'ts', 'middle') +
    tx(268, 211, 'A gives way', 'tl cm', 'middle') +
    tx(268, 229, 'Both have wind on the left.', 'ts', 'middle') +

    panel(8, 270, 'COMING FROM BEHIND') +
    tx(36, 316, 'WIND', 'tl c2', 'middle') + ar(22, 329, 54, 329, '2') +
    cat(94, 351, 0, 0.6, { boom: 0.55 }) + markedBoat(94, 417, 0, 0.55) +
    ar(94, 329, 94, 309, '2', 1.2, true) + ar(94, 393, 94, 378, '2', 1.2, true) +
    tx(117, 354, 'Ahead', 'ts') + tx(123, 420, 'Behind', 'ts cm') +
    tx(92, 463, 'Boat behind keeps clear', 'tl cm', 'middle') +
    tx(92, 481, 'Whatever the tacks.', 'ts', 'middle') +

    panel(184, 270, 'OTHER TACK UNCLEAR') +
    tx(268, 310, 'Other boat to windward', 'ts', 'middle') +
    '<circle cx="222" cy="332" r="15" class="fn s2 dsh"/>' +
    tx(222, 338, '?', 'big c2', 'middle') +
    tx(224, 370, 'WIND', 'tl c2', 'middle') + ar(209, 383, 242, 383, '2') +
    markedBoat(268, 417, 0, 0.55) +
    tx(302, 420, 'YOU', 'tl cm') +
    tx(268, 463, 'On port tack? Give way', 'tl cm', 'middle') +
    tx(268, 481, 'Do not guess the other tack.', 'ts', 'middle') +

    tx(180, 521, 'Give way early and obviously.', 'tl cm', 'middle') +
    tx(180, 539, 'Stand on initially; keep watch and act if required.', 'ts', 'middle');

  window.FIGS['m4l2'] = (window.FIGS['m4l2'] || []).concat([{
    svg: G.svg(550, 'Four sailboat meetings: opposite tacks, same tack, overtaking and an unknown tack to windward', body),
    cap: 'On port tack with a vessel to windward, keep clear if you cannot establish which tack she is on. An overtaking vessel keeps clear until finally past and clear.'
  }]);
})();

/* m4l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;

  // Light identities: content.js m4l5 and COURSE.lights.
  // Meeting actions: content.js m4l3. No hulls or hidden lights are drawn.
  function light(x, y, colour) {
    if (colour === 'white') {
      return '<circle cx="' + x + '" cy="' + y + '" r="5" class="fn sk" style="stroke-width:2"/>';
    }
    return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + G.BUOY[colour] + '"/>';
  }

  function view(x, y, who, lights, description, action) {
    var s = tx(x, y, who, 'tl', 'middle');
    if (lights === 'front') {
      s += light(x, y + 24, 'white') + light(x - 18, y + 48, 'grn') + light(x + 18, y + 48, 'red');
    } else if (lights === 'rear') {
      s += light(x, y + 48, 'white');
    } else {
      s += light(x, y + 24, 'white') + light(x, y + 48, lights);
    }
    return s + tx(x, y + 68, description, 'ts', 'middle') + tx(x, y + 87, action, 'tl cm', 'middle');
  }

  var body = tx(18, 20, 'MEETING AT NIGHT UNDER ENGINE', 'tl') +
    tx(18, 38, 'White lights are shown as hollow circles.', 'ts');

  body += ln(12, 52, 348, 52, 'l') +
    tx(18, 70, 'HEAD ON', 'tl') +
    tx(18, 86, 'The boats approach each other.', 'ts') +
    view(94, 108, 'YOU SEE', 'front', 'Green + red + white', 'Turn right') +
    view(266, 108, 'THE OTHER BOAT SEES', 'front', 'Green + red + white', 'Turn right');

  body += ln(12, 210, 348, 210, 'l') +
    tx(18, 228, 'CROSSING', 'tl') +
    tx(18, 244, 'The other boat is on your right.', 'ts') +
    view(94, 266, 'YOU SEE', 'red', 'Red + white', 'Give way') +
    view(266, 266, 'THE OTHER BOAT SEES', 'grn', 'Green + white', 'Stand on initially');

  body += ln(12, 368, 348, 368, 'l') +
    tx(18, 386, 'OVERTAKING', 'tl') +
    tx(18, 402, 'You are catching up from behind.', 'ts') +
    view(94, 424, 'YOU SEE AHEAD', 'rear', 'White stern light', 'Keep clear') +
    view(266, 424, 'OTHER BOAT LOOKS BACK', 'front', 'Green + red + white', 'Stand on initially');

  body += ln(12, 526, 348, 526, 'l') +
    tx(18, 546, 'Views shown before either boat turns.', 'ts') +
    tx(18, 562, 'A lone white light may also be an anchor light.', 'ts');

  window.FIGS['m4l3'] = (window.FIGS['m4l3'] || []).concat([{
    svg: G.svg(578, 'Lights each boat sees in head-on, crossing and overtaking meetings under engine', body),
    cap: 'At night, use the lights to understand how the boats are meeting and which boat must keep clear.'
  }]);
})();

/* m4l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  var B = G.BUOY;

  // Light patterns: COURSE.lights; ordinary lights: lesson m4l5.
  // Physical day shapes and white lights keep their colours in both themes.
  function lamp(x, y, colour) {
    var fill = colour === 'white' ? ' fill="white" class="sk"' :
      ' fill="' + (colour === 'red' ? B.red : B.grn) + '" class="sk"';
    return '<circle cx="' + x + '" cy="' + y + '" r="4.5"' + fill +
      ' style="stroke-width:0.7"/>';
  }
  function stack(x, y, colours) {
    return colours.map(function (colour, i) {
      return lamp(x, y + i * 15, colour);
    }).join('');
  }
  function ball(y) {
    return '<circle cx="40" cy="' + y + '" r="4.5" class="day-shape"/>';
  }
  function day(y, kind) {
    if (kind === 'nuc') return ball(y - 8) + ball(y + 8);
    if (kind === 'ram') return ball(y - 15) +
      pa('M40 ' + (y - 6) + 'l5 6 -5 6 -5 -6Z', 'day-shape') + ball(y + 15);
    if (kind === 'cbd') return '<rect x="35" y="' + (y - 13) +
      '" width="10" height="26" class="day-shape"/>';
    if (kind === 'fish') return pa('M33 ' + (y - 12) +
      'h14l-7 12Z M33 ' + (y + 12) + 'h14l-7 -12Z', 'day-shape');
    return tx(40, y + 3, 'None', 'ts', 'middle');
  }

  var body = tx(12, 22, 'IDENTIFY THE VESSEL', 'tl') +
    tx(12, 39, 'Use the shapes and lights with the situation.', 'ts') +
    tx(40, 61, 'DAY', 'tl c2', 'middle') +
    tx(118, 61, 'NIGHT', 'tl c2', 'middle');

  var rows = [
    { y: 82, title: 'Not under command', kind: 'nuc',
      lights: ['red', 'red'], words: ['Red over red', "Cannot manoeuvre as required"] },
    { y: 174, title: 'Restricted in ability to manoeuvre', kind: 'ram',
      lights: ['red', 'white', 'red'], words: ['Red, white, red', 'Work limits movement'] },
    { y: 266, title: 'Constrained by draught', kind: 'cbd',
      lights: ['red', 'red', 'red'], words: ['May show three red lights', 'in a vertical line'] },
    { y: 358, title: 'Fishing with nets or a trawl', kind: 'fish' },
    { y: 486, title: 'Sailing: under sail alone', kind: 'sail' },
    { y: 582, title: 'Power-driven: engine pushing', kind: 'pow' }
  ];
  rows.forEach(function (row) {
    var y = row.y, cy = y + 42;
    body += ln(12, y - 10, 348, y - 10, 'l', 1) +
      tx(12, y + 5, row.title, 'tl');
    if (row.kind !== 'sail') body += '<rect x="26" y="' + (cy-24) + '" width="28" height="46" rx="4" class="mark-inset"/>';
    if (row.kind === 'pow') {
      // m4l5 gives the cone only for boats using sails and engine.
      body += pa('M33 ' + (cy - 10) + 'h14l-7 14Z', 'day-shape') +
        tx(40, cy + 35, 'If sails up', 'ts', 'middle');
    } else {
      body += day(cy, row.kind);
    }
    if (row.lights) body += stack(118, cy - (row.lights.length - 1) * 7.5, row.lights);
    if (row.words) row.words.forEach(function (word, i) {
      body += tx(155, cy - 2 + i * 16, word, 'ts');
    });
    if (row.kind === 'fish') {
      body += stack(118, y + 30, ['red', 'white']) +
        tx(155, y + 33, 'Red over white', 'ts') +
        tx(155, y + 48, 'Fishing, not trawling', 'ts') +
        stack(118, y + 76, ['green', 'white']) +
        tx(155, y + 79, 'Green over white', 'ts') +
        tx(155, y + 94, 'Trawling: dragging a net', 'ts');
    }
    if (row.kind === 'sail' || row.kind === 'pow') {
      // Front view: the vessel's green right side is on our left.
      if (row.kind === 'pow') body += lamp(118, cy - 14, 'white');
      body += lamp(106, cy + 8, 'green') + lamp(130, cy + 8, 'red') +
        tx(155, cy - 10, 'Red and green: front view', 'ts') +
        tx(155, cy + 6, row.kind === 'sail' ? 'No white light above' : 'White light above', 'ts') +
        tx(155, cy + 22, 'White light faces backwards', 'ts');
    }
  });
  body += ln(12, 668, 348, 668, 'l', 1) +
    tx(12, 687, 'Coloured stacks: recognition lights only.', 'ts') +
    tx(12, 703, 'Other lights may also be visible.', 'ts');

  window.FIGS['m4l4'] = (window.FIGS['m4l4'] || []).concat([{
    svg: G.svg(718, 'Day shapes and night lights by vessel type', body),
    cap: 'Match the day shapes to the night lights, keeping clear early of vessels that find it harder to move.'
  }]);
})();

/* m4l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, cat = G.cat;

  // Outline white lights so they stay distinct from the hull in both themes.
  function light(x, y, colour) {
    return '<circle cx="' + x + '" cy="' + y + '" r="4.5" class="sk' +
      (colour ? '' : ' fc') + '"' +
      (colour ? ' fill="' + colour + '"' : '') + '/>';
  }

  var body = G.water(368) +
    tx(180, 22, 'SAME BOAT, DIFFERENT LIGHTS', 'tl', 'middle') +
    tx(180, 40, 'Light positions seen from above', 'ts', 'middle') +
    ln(180, 58, 180, 246, 'l', 1) +
    tx(92, 76, 'UNDER SAIL ALONE', 'tl', 'middle') +
    tx(268, 76, 'ENGINE DRIVING', 'tl', 'middle');

  [92, 268].forEach(function (x) {
    body += tx(x, 104, 'FRONT', 'ts', 'middle') +
      cat(x, 157, 0, 1.35, { boom: 0.6 }) +
      light(x - 15, 127, G.BUOY.red) +
      light(x + 15, 127, G.BUOY.grn) +
      light(x, 196) +
      tx(x, 216, 'BACK', 'ts', 'middle');
  });

  body += '<circle cx="268" cy="149" r="9" class="fn sm"/>' +
    light(268, 149) +
    tx(92, 238, 'No masthead light', 'ts', 'middle') +
    tx(268, 238, 'Adds a masthead light', 'ts', 'middle') +
    ln(16, 254, 344, 254, 'l', 1) +
    light(23, 276, G.BUOY.red) +
    tx(37, 279, 'Red sidelight: left (port)', 'ts') +
    light(23, 296, G.BUOY.grn) +
    tx(37, 299, 'Green sidelight: right (starboard)', 'ts') +
    tx(37, 315, 'Both shine forward and out to their side.', 'ts') +
    light(23, 334) +
    tx(37, 337, 'Stern light: white, shines backwards.', 'ts') +
    tx(16, 358, 'Masthead light: white, high up, shines forward.', 'ts');

  window.FIGS['m4l5'] = (window.FIGS['m4l5'] || []).concat([{
    svg: G.svg(368, 'Sailing catamaran light positions compared with the same boat under engine', body),
    cap: 'Under sail alone, show sidelights and a stern light; when the engine drives the boat, add a white masthead light.'
  }]);
})();

/* m5l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  var h = 398;
  var body = tx(16, 24, 'CHART FEATURE KEY', 'tl');

  // Separate samples form a key, rather than another chart excerpt.
  body += '<rect x="24" y="42" width="48" height="28" class="fla sk"/>' +
    tx(96, 52, 'LAND', 'tl') +
    tx(96, 68, 'Sand-brown on the chart', 'ts');

  body += '<rect x="24" y="94" width="48" height="28" class="fsh sk"/>' +
    tx(96, 104, 'SHALLOW WATER', 'tl') +
    tx(96, 120, 'Blue on the chart', 'ts');

  // The example depth also appears in the anchoring quiz in content.js.
  body += tx(42, 161, '6', 'snd') +
    tx(96, 150, 'SOUNDINGS', 'tl') +
    tx(96, 166, 'Metres below the chart datum', 'ts') +
    tx(96, 182, '6 metres: ILLUSTRATIVE', 'ts c2');

  body += ln(38, 222, 58, 222, 'k', 1.6) +
    ln(48, 212, 48, 232, 'k', 1.6) +
    tx(96, 214, 'ROCK', 'tl') +
    tx(96, 230, 'At or just under the surface', 'ts');

  body += '<circle cx="48" cy="278" r="3" class="fk"/>' +
    pa('M48 278L43 264Q47 257 53 262L48 278Z', 'fm') +
    tx(96, 268, 'LIGHT', 'tl') +
    tx(96, 284, 'A light shown on the chart', 'ts');

  // A neutral chart-style buoy, without adding a colour or passing rule.
  body += '<circle cx="44" cy="336" r="3" class="fc sk"/>' +
    pa('M46 333L51 321L59 325L52 336Z', 'fc sk', 1.2) +
    ln(33, 340, 61, 340, 'k', 1) +
    tx(96, 324, 'BUOY', 'tl') +
    tx(96, 340, 'A buoy shown on the chart', 'ts');

  body += G.nfn(h).replace('x="354"', 'x="352"');
  window.FIGS['m5l1'] = (window.FIGS['m5l1'] || []).concat([{
    svg: G.svg(h, 'Schematic key to land, shallow water, soundings, rocks, lights and buoys', body),
    cap: 'Use this key to recognise the colours, depth numbers and symbols mentioned in the lesson.'
  }]);
})();

/* m5l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body = tx(180, 22, 'NORTH: A WORKED EXAMPLE', 'tl', 'middle') +
    tx(180, 40, 'ILLUSTRATIVE', 'tl cm', 'middle');

  body += box(46, 58, 268, 48, '000° TRUE NORTH', 'The starting direction on the chart');
  body += ar(180, 112, 180, 154, 'm', 1.6) +
    tx(196, 128, '+ 5° east', 'tl cm') +
    tx(196, 143, 'Variation', 'ts');
  body += box(46, 160, 268, 58, 'MAGNETIC NORTH', '005° measured from true north', 'fc sm');
  body += tx(180, 242, '000° + 5° = 005°', 'big cm', 'middle') +
    tx(180, 262, 'East is clockwise from true north here.', 'ts', 'middle');

  body += ln(24, 282, 336, 282, 'l', 1) +
    tx(24, 304, 'DEVIATION: A SEPARATE ERROR', 'tl') +
    tx(24, 323, "The boat's metal and electrics also", 'ts') +
    tx(24, 339, 'pull the compass needle a little.', 'ts');

  window.FIGS['m5l2'] = (window.FIGS['m5l2'] || []).concat([{ svg: G.svg(356, 'Illustrative calculation locating magnetic north with 5 degrees east variation, plus a separate deviation reminder', body), cap: 'With illustrative 5° east variation, magnetic north is 005° from true north; deviation is a separate error caused by the boat.' }]);
})();

/* m5l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body =
    tx(180, 22, 'FUEL FOR THE WHOLE PASSAGE', 'tl', 'middle') +
    tx(180, 40, 'ILLUSTRATIVE', 'ts', 'middle') +
    tx(180, 66, '18 nautical miles', 'tl', 'middle') +
    ar(32, 90, 328, 90, 'k', 2) +
    ln(32, 80, 32, 100, 'k') + ln(328, 80, 328, 100, 'k') +
    tx(32, 116, 'Leave', 'ts') + tx(328, 116, 'Arrive', 'ts', 'end') +
    ln(32, 126, 32, 168, '2', 1, true) +
    ln(328, 126, 328, 168, '2', 1, true) +
    '<rect x="32" y="142" width="296" height="24" rx="3" class="fm op2"/>' +
    ar(32, 154, 328, 154, 'm', 2) +
    tx(180, 190, 'Check fuel to motor the whole way', 'tl', 'middle') +
    tx(180, 208, 'if the wind dies.', 'ts', 'middle') +
    box(32, 230, 296, 44, 'Plan at 5.5 to 6 knots', 'Use a careful speed.');
  window.FIGS['m5l3'] = (window.FIGS['m5l3'] || []).concat([{
    svg: G.svg(290, 'Fuel must cover the entire illustrative 18 nautical mile passage if the wind dies', body),
    cap: 'Plan at 5.5 to 6 knots and check you have enough fuel to motor the whole passage if the wind dies.'
  }]);
})();

/* m5l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar;
  var B = G.BUOY;

  // The lesson gives a boat-light memory aid, but no mark light
  // characteristics: do not invent buoy lights or flash patterns.
  function light(x, y, colour) {
    return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + colour + '" opacity=".12"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + colour + '" opacity=".25"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + colour + '"/>';
  }

  var body = tx(180, 22, 'AT NIGHT: REMEMBER THE SIDES', 'tl', 'middle') +
    tx(180, 40, 'Coming into harbour from the sea', 'ts', 'middle') +
    '<rect x="12" y="56" width="336" height="198" rx="5" class="fsh"/>' +
    ar(180, 118, 180, 83, 'm', 1.8) +
    tx(180, 73, 'HARBOUR', 'tl', 'middle') +
    G.cat(180, 177, 0, 1.15) +
    light(167.4, 151.7, B.red) + light(192.7, 151.7, B.grn) +
    ln(157, 152, 110, 132, '2', .8) +
    ln(203, 152, 250, 132, '2', .8) +
    tx(84, 111, 'PORT (LEFT)', 'tl', 'middle') +
    tx(84, 128, 'Red boat light', 'ts', 'middle') +
    tx(276, 111, 'STARBOARD (RIGHT)', 'tl', 'middle') +
    tx(276, 128, 'Green boat light', 'ts', 'middle') +
    tx(180, 233, 'YOUR BOAT, SEEN FROM ABOVE', 'tl', 'middle') +
    tx(180, 278, 'Match these colours to the marks', 'tl', 'middle') +
    tx(180, 297, 'Red marks to your left; green to your right.', 'ts', 'middle');

  window.FIGS['m5l4'] = (window.FIGS['m5l4'] || []).concat([{
    svg: G.svg(312, 'Night-time boat lights as a memory aid for IALA A mark colours when entering harbour', body),
    cap: 'Coming into harbour in IALA A, use your boat\'s red left light and green right light to remember which side to keep the matching marks.'
  }]);
})();

/* m5l5 */
(function () {
  var G = window.G, tx = G.tx, ar = G.ar;
  var body = tx(18, 22, 'A SHORT TRIP: ILLUSTRATIVE', 'tl cm') +
    tx(18, 40, 'Departure harbour to arrival harbour', 'ts');

  function step(y, h, letter, title, lines) {
    var s = '<rect x="12" y="' + y + '" width="336" height="' + h +
      '" rx="5" class="fc sl"/>' +
      '<circle cx="34" cy="' + (y + 22) + '" r="13" class="fm"/>' +
      tx(30, y + 26, letter, 'tl cc') +
      tx(56, y + 26, title, 'tl');
    lines.forEach(function (line, i) {
      s += tx(24, y + 50 + i * 17, line, 'ts');
    });
    return s;
  }

  body += step(56, 114, 'A', 'APPRAISE: INFORMATION READY', [
    'Charts and harbour guide checked.',
    'Forecast checked; crew fit to go.',
    'Daylight and fuel checked.',
    'Paper chart ready as a backup.'
  ]);
  body += ar(180, 174, 180, 188, 'm');
  body += step(192, 96, 'P', 'PLAN: ROUTE READY', [
    'Route points drawn; dangers marked.',
    'Safe escape harbour chosen.',
    'Whole route checked zoomed in.'
  ]);
  body += ar(180, 292, 180, 306, 'm');
  body += step(310, 80, 'E', 'EXECUTE: CREW BRIEFED', [
    'Route explained to the crew.',
    'Departure chosen to arrive in daylight.'
  ]);
  body += ar(180, 394, 180, 408, 'm');
  body += step(412, 96, 'M', 'MONITOR: POSITION CHECKED', [
    'Position compared with the plan.',
    'Time and position written in logbook.',
    'Repeat checks until arrival.'
  ]);

  window.FIGS['m5l5'] = (window.FIGS['m5l5'] || []).concat([{
    svg: G.svg(522, 'Filled APEM example for a short trip between two unnamed harbours', body),
    cap: 'For this illustrative harbour-to-harbour trip, prepare the information and route, brief the crew, then keep checking and recording your position.'
  }]);
})();

/* m5l6 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;

  function quay(top, high, low, bottom) {
    return '<rect x="24" y="' + top + '" width="68" height="' + (bottom - top) + '" class="fla"/>' +
      '<rect x="92" y="' + low + '" width="244" height="' + (bottom - low) + '" class="fsh"/>' +
      '<rect x="92" y="' + high + '" width="244" height="' + (low - high) + '" class="fm op1"/>' +
      ln(24, top, 92, top, 'k', 2) + ln(92, top, 92, bottom, 'k', 2) +
      tx(58, top + 19, 'Quay', 'tl', 'middle') +
      ln(92, high, 336, high, 'm', 1.5) +
      ln(92, low, 336, low, '2', 1.3, true) +
      ln(174, high, 174, low, 'm', 1.3) +
      ln(169, high, 179, high, 'm', 1.3) +
      ln(169, low, 179, low, 'm', 1.3);
  }

  var body = tx(24, 20, 'DALMATIA (ADRIATIC)', 'tl') +
    tx(24, 36, 'A few tens of centimetres', 'ts') +
    quay(48, 108, 118, 140) +
    tx(330, 101, 'Higher water', 'ts cm', 'end') +
    tx(330, 133, 'Lower water', 'ts', 'end') +
    tx(24, 166, 'MANY OCEAN COASTS', 'tl') +
    tx(24, 182, 'Several metres', 'ts') +
    quay(194, 206, 276, 298) +
    tx(330, 200, 'Higher water', 'ts cm', 'end') +
    tx(330, 291, 'Lower water', 'ts', 'end') +
    tx(336, 318, 'ILLUSTRATIVE', 'tl tiny c2', 'end');

  window.FIGS['m5l6'] = (window.FIGS['m5l6'] || []).concat([{
    svg: G.svg(328, 'Quays seen from the side show a small rise and fall in Dalmatia and a much larger ocean tide', body),
    cap: 'The sea rises and falls a few tens of centimetres beside a quay in Dalmatia, compared with several metres on many ocean coasts.'
  }]);
})();

/* m6l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body =
    box(12, 12, 336, 138, '', '', 'fc sl') +
    tx(24, 34, 'DIRECTION = WHERE WIND COMES FROM', 'tl') +
    tx(24, 53, 'A north-west wind comes from the north-west.', 'ts') +
    tx(30, 79, 'NORTH-WEST', 'tl cm') +
    ar(68, 88, 138, 131, 'm', 2.4) +
    tx(172, 109, 'The arrow shows', 'ts') +
    tx(172, 125, 'where the air moves.', 'ts') +

    box(12, 162, 336, 96, '', '', 'fc sl') +
    tx(24, 184, 'STRENGTH', 'tl') +
    tx(24, 203, 'Knots measure speed.', 'ts') +
    tx(24, 219, 'Beaufort force is a wind-strength scale.', 'ts') +
    tx(24, 243, 'Force 4 = 11 to 16 knots', 'tl cm') +

    box(12, 270, 336, 134, '', '', 'fc sl') +
    tx(24, 292, 'GUSTS = SHORT, STRONGER BURSTS', 'tl') +
    tx(24, 311, 'Pay more attention to forecast gusts.', 'ts') +
    ln(24, 366, 336, 366, '2', 1, true) +
    G.pl([[24, 366], [94, 366], [102, 361], [113, 366],
      [158, 366], [180, 334], [194, 366], [255, 366],
      [264, 361], [274, 366], [336, 366]], 'm', 2.4) +
    tx(202, 340, 'gust', 'ts cm') +
    ln(196, 337, 185, 337, 'm', 0.8) +
    tx(24, 388, 'average wind', 'ts') +
    tx(24, 420, 'ILLUSTRATIVE', 'tl tiny c2');
  window.FIGS['m6l1'] = (window.FIGS['m6l1'] || []).concat([{
    svg: G.svg(428, 'Wind direction, knots and Beaufort force, and a short gust above average wind', body),
    cap: 'Read where the wind comes from and how strong it is, then pay more attention to gusts than to the average.'
  }]);
})();

/* m6l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;
  var h = 330;
  var body = G.water(h) +
    tx(16, 23, 'MAESTRAL', 'tl') +
    tx(16, 42, 'A sea breeze that builds in the afternoon', 'ts') +
    // Abstract coast and islands: no navigable positions or distances.
    pa('M190 65L211 88L218 118L243 139L254 167L280 191L291 221L318 245L340 274L360 287V65Z', 'fla sk', 1.2) +
    pa('M106 138Q119 133 130 149L161 185Q170 200 160 205Q150 210 138 195L110 158Q101 146 106 138Z', 'fla sk', 1.2) +
    pa('M180 221Q190 216 201 232L231 267Q240 280 231 285Q219 288 209 273L183 241Q175 229 180 221Z', 'fla sk', 1.2) +
    tx(265, 112, 'MAINLAND', 'tl') +
    tx(18, 193, 'ISLANDS', 'tl') +
    ln(70, 189, 113, 173, '2', 0.8) +
    // All wind arrows travel from upper left (north-west) to lower right.
    tx(16, 76, 'FROM NORTH-WEST', 'tl cm') +
    ar(40, 89, 83, 132, 'm', 1.6) +
    ar(16, 117, 59, 160, 'm', 1.6) +
    ar(159, 121, 200, 162, 'm', 3.2) +
    ar(199, 169, 240, 210, 'm', 3.2) +
    ar(239, 217, 280, 258, 'm', 3.2) +
    tx(16, 253, 'STRONGEST IN THE CHANNELS', 'tl cm') +
    tx(16, 270, 'Water between islands and mainland', 'ts') +
    ln(171, 239, 184, 208, 'm', 0.9) +
    // Move the standard map notice left so all text stays within x 8 to 352.
    G.grp(-6, 0, 0, 1, G.nfn(h));
  window.FIGS['m6l2'] = (window.FIGS['m6l2'] || []).concat([{
    svg: G.svg(h, 'Schematic maestral sea breeze from the north-west, strongest between islands and mainland', body),
    cap: 'The maestral builds in the afternoon and blows from the north-west, strongest between the islands and the mainland.'
  }]);
})();

/* m6l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa, car = G.car;
  var h = 330;
  var body = tx(180, 22, 'BURA: WARNING SIGNS', 'tl', 'middle') +
    tx(180, 40, 'Cold, dry wind from the north-east', 'ts', 'middle');

  // Side view: the mountain slope leads down to the sea, not a navigable map.
  body += '<rect x="8" y="230" width="344" height="56" class="fsh"/>' +
    pa('M8 230L30 184L56 144L78 108L113 141L154 179L190 216L214 230V286H8Z', 'fla sk', 1.2) +
    pa('M22 105Q14 93 29 89Q28 77 45 79Q56 66 70 79Q90 72 98 86Q116 83 123 95Q129 105 114 109H34Q26 109 22 105Z', 'fc sk', 1.2) +
    tx(64, 63, 'Cloud cap', 'tl', 'middle') +
    ln(64, 67, 64, 77, '2', 1) +
    tx(250, 68, 'Unusually clear air', 'ts', 'middle') +
    tx(250, 84, 'A sudden chill', 'ts', 'middle') +
    tx(65, 221, 'Velebit', 'tl', 'middle') +
    tx(65, 235, 'mountains', 'ts', 'middle');

  // Separate arrows show air pouring down and gusts striking the water.
  body += tx(181, 118, 'Cold air', 'tl cm', 'middle') +
    car(114, 113, 181, 130, 228, 191, 'm', 2.5) +
    car(111, 136, 170, 167, 210, 214, 'm', 2.5) +
    tx(289, 153, 'Violent gusts', 'tl cm', 'middle') +
    ar(264, 169, 282, 218, 'm', 2.5) +
    ar(306, 178, 323, 220, 'm', 2.5) +
    pa('M216 232l8 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9 9 -9 5 9', 'sk fn', 1.2) +
    ln(259, 217, 253, 210, '2', 1) +
    ln(268, 215, 265, 206, '2', 1) +
    ln(294, 217, 288, 209, '2', 1) +
    tx(283, 254, 'Sea', 'tl', 'middle') +
    tx(283, 268, 'Short, steep waves', 'ts', 'middle') +
    tx(283, 282, 'and flying spray', 'ts', 'middle') +
    tx(180, 306, 'Be sheltered before it arrives.', 'tl', 'middle') +
    '<g transform="translate(-2 0)">' + G.nfn(h) + '</g>';

  window.FIGS['m6l3'] = (window.FIGS['m6l3'] || []).concat([{
    svg: G.svg(h, 'Schematic side view of bura descending from Velebit, with its cloud cap, warning signs and gusts over the sea', body),
    cap: 'A cloud cap over Velebit, unusually clear air and a sudden chill are warning signs of bura.'
  }]);
})();

/* m6l4 */
(function () {
  var G = window.G, tx = G.tx, ar = G.ar, ln = G.ln, pa = G.pa;
  var body = tx(180, 22, 'JUGO AND LOW PRESSURE', 'tl', 'middle') +
    '<rect x="16" y="36" width="328" height="104" rx="8" class="fc sl"/>' +
    '<ellipse cx="94" cy="85" rx="65" ry="33" class="fc sm"/>' +
    tx(94, 80, 'LOW PRESSURE', 'tl cm', 'middle') +
    tx(94, 96, 'Low air pressure', 'ts', 'middle') +
    pa('M218 86Q205 85 208 74Q210 65 220 66Q221 51 236 54Q247 44 258 57Q274 54 278 68Q292 68 292 79Q291 87 281 87Z', 'fsh s2', 1.2) +
    ln(225, 94, 220, 104, '2') + ln(246, 94, 241, 104, '2') + ln(267, 94, 262, 104, '2') +
    tx(249, 124, 'Cloud and rain', 'ts', 'middle') +
    ar(180, 144, 180, 165, '2') +
    '<rect x="16" y="174" width="328" height="154" rx="8" class="fsh"/>' +
    tx(326, 195, 'ADRIATIC', 'tl', 'end') +
    tx(34, 201, 'North-west', 'ts') +
    ar(276, 286, 84, 219, 'm', 3) +
    tx(222, 231, 'JUGO', 'tl cm', 'middle') +
    tx(222, 247, 'Warm, damp wind', 'ts', 'middle') +
    tx(326, 308, 'From the south-east', 'tl cm', 'end') +
    tx(16, 349, 'Builds slowly over a day or two.', 'ts') +
    G.grp(-4, 0, 0, 1, G.nfn(374));
  window.FIGS['m6l4'] = (window.FIGS['m6l4'] || []).concat([{ svg: G.svg(374, 'Low pressure with cloud and rain brings warm, damp jugo from the south-east up the Adriatic', body), cap: 'Low pressure brings cloud, rain and a warm, damp jugo wind from the south-east along the Adriatic.' }]);
})();

/* m6l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;

  // Cloud names identify the requested shapes; weather advice stays within
  // m6l2 (puffy clouds), m6l1 (forecast warnings) and m6l5 (anvil warning).
  var body = tx(16, 24, 'CLOUD IDENTIFICATION', 'tl') +
    tx(16, 42, 'Match the shape, then read the forecast.', 'ts') +
    ln(16, 56, 344, 56, 'l', 1) +

    pa('M26 122C17 117 20 103 32 102C32 88 49 83 59 93' +
      'C66 76 88 81 90 97C105 94 118 107 110 119' +
      'Q107 125 98 125H36Q29 125 26 122Z', 'fc sk', 1.5) +
    tx(136, 79, 'CUMULUS', 'tl') +
    tx(136, 97, 'Puffy clouds', 'ts') +
    tx(136, 117, 'Go with fine weather', 'ts') +
    tx(136, 132, 'in the maestral sea breeze.', 'ts') +
    ln(16, 152, 344, 152, 'l', 1) +

    pa('M29 252C17 245 21 230 34 229C23 216 31 201 44 202' +
      'C35 186 48 175 60 181C59 165 79 163 84 178' +
      'C99 174 108 190 98 202C112 208 110 222 101 227' +
      'C117 230 115 249 103 253Z', 'fc sk', 1.5) +
    tx(136, 178, 'TOWERING CUMULUS', 'tl') +
    tx(136, 196, 'A taller, piled-up shape', 'ts') +
    tx(136, 221, 'Check the forecast:', 'ts') +
    tx(136, 236, 'read warnings first.', 'ts') +
    ln(16, 274, 344, 274, 'l', 1) +

    pa('M20 307Q53 294 115 300L121 304L101 312L86 316' +
      'Q81 322 88 332C99 338 98 349 108 353' +
      'Q121 367 105 377H31C20 374 20 363 29 358' +
      'Q22 343 39 338Q46 326 37 319Z', 'f2 sk', 1.5) +
    tx(136, 302, 'THUNDERSTORM CLOUD', 'tl cm') +
    tx(136, 320, 'Anvil = flat, spreading top', 'ts') +
    tx(136, 342, 'Tall, dark cloud to the west:', 'ts') +
    tx(136, 357, 'a nevera warning.', 'ts') +
    tx(136, 379, 'Take sails down early.', 'tl cm') +
    tx(16, 408, 'Start engines; put everyone in lifejackets.', 'ts');

  window.FIGS['m6l5'] = (window.FIGS['m6l5'] || []).concat([{
    svg: G.svg(426, 'Cloud card comparing cumulus, towering cumulus and a thunderstorm anvil with sailing advice', body),
    cap: 'Read forecast warnings and prepare early when a tall, dark anvil cloud appears to the west.'
  }]);
})();

/* m6l6 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body =
    tx(16, 24, 'TUNE THE VHF RADIO', 'tl cm') +
    tx(16, 42, 'Generic set: channel selection only', 'ts') +

    // A generic channel dial, with no model-specific controls or settings.
    '<rect x="44" y="62" width="272" height="122" rx="12" class="fc sk"/>' +
    '<rect x="62" y="80" width="126" height="82" rx="5" class="fsh sl"/>' +
    tx(80, 100, 'CHANNEL', 'tl c2') +
    tx(80, 139, '16', 'big cm') +
    '<circle cx="256" cy="113" r="26" class="fc sk"/>' +
    ln(256, 92, 256, 102, 'm', 3) +
    tx(218, 160, 'CHANNEL', 'tl') +

    ln(256, 184, 256, 204, 'm') +
    tx(16, 222, 'Choose a numbered channel', 'tl cm') +
    tx(16, 240, 'Confirm local recordings with the port.', 'ts') +
    tx(16, 258, 'Listen in English and write the forecast down.', 'ts') +

    ln(16, 276, 344, 276, 'l') +
    tx(16, 298, 'WHEN A WARNING IS ANNOUNCED', 'tl cm') +
    box(16, 312, 142, 58, 'CHANNEL 16', 'Calling and emergencies') +
    ar(165, 341, 195, 341, 'm') +
    box(202, 312, 142, 58, 'WORKING CHANNEL', 'Listen to the warning') +
    tx(16, 391, 'Listen for announcements', 'ts') +
    tx(202, 391, 'Warning read out here', 'ts') +
    tx(16, 419, 'Confirm channels each season:', 'ts') +
    tx(16, 435, 'check the current Plovput listing.', 'ts');

  window.FIGS['m6l6'] = (window.FIGS['m6l6'] || []).concat([{
    svg: G.svg(450, 'Generic VHF channel dial and the move from a warning announcement on channel 16 to a working channel', body),
    cap: 'Choose the forecast channel for your area, and listen for warnings announced on channel 16 before they are read on a working channel.'
  }]);
})();

/* m7l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa, pl = G.pl;
  var body =
    tx(180, 25, 'LIFEJACKETS BEFORE LEAVING', 'tl', 'middle') +

    // A guest wearing a lifejacket, seen from the front.
    '<circle cx="252" cy="76" r="21" class="fc s2"/>' +
    pa('M241 96V108M263 96V108', 'fn s2', 1.4) +
    pa('M222 111Q204 116 198 142L188 192Q187 201 195 204Q203 206 206 196L220 151' +
      'M282 111Q300 116 306 142L316 192Q317 201 309 204Q301 206 298 196L284 151', 'fc s2', 1.4) +
    pa('M220 148L218 221L226 252H245L252 224L259 252H278L286 221L284 148', 'fc s2', 1.4) +
    pa('M222 110L237 105Q252 124 267 105L282 110L288 199Q272 213 252 207' +
      'Q232 213 216 199Z', 'fm op2') +
    pa('M222 110L237 105L252 140L267 105L282 110L288 199Q272 213 252 207' +
      'Q232 213 216 199Z', 'fn sm', 2) +
    ln(252, 140, 252, 206, 'm', 1.5) +

    tx(16, 79, 'FIND THEM', 'tl cm') +
    tx(16, 97, 'Show every guest', 'ts') +
    tx(16, 111, 'where they are.', 'ts') +
    pl([[130, 107], [171, 107], [220, 123]], '2', 1) +

    tx(16, 171, 'PUT ONE ON', 'tl cm') +
    tx(16, 189, 'Show every guest', 'ts') +
    tx(16, 203, 'how to put one on.', 'ts') +
    pl([[133, 197], [170, 197], [216, 183]], '2', 1) +

    '<rect x="12" y="273" width="336" height="58" rx="4" class="fsh"/>' +
    tx(180, 290, 'OUTSIDE', 'tl', 'middle') +
    tx(180, 306, 'Children and non-swimmers', 'ts', 'middle') +
    tx(180, 320, 'wear a lifejacket.', 'ts', 'middle');

  window.FIGS['m7l1'] = (window.FIGS['m7l1'] || []).concat([{
    svg: G.svg(343, 'Show guests where the lifejackets are and how to put one on before leaving', body),
    cap: 'Before leaving, show every guest where the lifejackets are and how to put one on.'
  }]);
})();

/* m7l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;

  function panel(y) {
    return '<rect x="8" y="' + y + '" width="344" height="124" rx="5" class="fc sl"/>';
  }
  function person(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="6" class="fk"/>' +
      ln(x, y + 9, x, y + 28, 'k', 3) +
      ln(x - 11, y + 18, x + 11, y + 18, 'k', 2) +
      ln(x, y + 28, x - 8, y + 40, 'k', 2) +
      ln(x, y + 28, x + 8, y + 40, 'k', 2);
  }

  var body = tx(20, 24, 'GETTING BACK ABOARD', 'tl') +
    panel(38) + panel(174) + panel(310);

  // Calm water: a side view of the steps at the back of a hull.
  body += '<rect x="20" y="120" width="112" height="30" class="fsh"/>' +
    pa('M24 81H55V94H69V107H83V120H24Z', 'fk') +
    person(108, 98) + ar(96, 139, 66, 103, 'm', 2) +
    ln(24, 132, 54, 132, '2', 1) +
    tx(146, 62, 'STERN STEPS', 'tl') +
    tx(146, 80, 'Steps at the back of each hull.', 'ts') +
    tx(146, 108, 'CALM WATER', 'tl cm') +
    tx(146, 126, 'The easy way back aboard.', 'ts');

  // The lesson specifies a lifting sling, without a particular product or rig.
  body += person(73, 206) +
    pa('M57 222V239Q73 257 89 239V222', 'fn sm', 5) +
    ar(112, 252, 112, 211, 'm', 2) +
    pa('M24 274Q32 267 40 274T56 274T72 274T88 274T104 274T120 274', 'fn s2', 1.2) +
    tx(146, 198, 'LIFTING SLING', 'tl') +
    tx(146, 216, 'A sling to lift the person.', 'ts') +
    tx(146, 244, 'IN WAVES', 'tl cm') +
    tx(146, 262, 'At the side, near the middle.', 'ts') +
    tx(146, 280, 'The back rises and falls hard.', 'ts');

  // A rope and lift symbol, deliberately omitting attachment details.
  body += ln(73, 332, 73, 356, 'm', 2) +
    person(73, 366) + ar(112, 403, 112, 354, 'm', 2) +
    pa('M24 410Q32 403 40 410T56 410T72 410T88 410T104 410T120 410', 'fn s2', 1.2) +
    tx(146, 334, 'HALYARD + WINCH', 'tl') +
    tx(146, 352, 'Use the sail rope and drum', 'ts') +
    tx(146, 368, 'to lift the person.', 'ts') +
    tx(146, 396, 'IN WAVES', 'tl cm') +
    tx(146, 414, 'At the side, near the middle.', 'ts');

  body += tx(20, 458, 'ENGINES IN NEUTRAL', 'tl cm') +
    tx(20, 476, 'Before the person gets near the back.', 'ts');

  window.FIGS['m7l2'] = (window.FIGS['m7l2'] || []).concat([{
    svg: G.svg(492, 'Recovery choices: stern steps in calm water, lifting sling or halyard and winch at the side in waves', body),
    cap: 'Use the stern steps in calm water, or lift the person at the side near the middle in waves.'
  }]);
})();

/* m7l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;
  var body = G.water(500) +
    '<rect x="12" y="12" width="336" height="476" rx="5" class="fc sl"/>' +
    '<rect x="12" y="12" width="336" height="34" rx="3" class="fm"/>' +
    tx(28, 34, 'MAYDAY: WHAT TO SAY, IN ORDER', 'tl cc');
  var steps = [
    ['Mayday, Mayday, Mayday.', ''],
    ['This is [boat name], [boat name],', '[boat name], call sign and MMSI if available.'],
    ['Mayday [boat name].', 'Repeat call sign and MMSI if available.'],
    ['My position is [where you are].', ''],
    ['What is wrong.', ''],
    ['What help you need.', ''],
    ['How many people are aboard.', ''],
    ['Anything else useful. Over.', 'Over means: your turn to speak.']
  ];
  steps.forEach(function (step, i) {
    var y = 58 + i * 52;
    body += '<rect x="24" y="' + y + '" width="312" height="46" rx="3" class="fc sl"/>' +
      tx(34, y + 19, String(i + 1), 'tl cm') +
      tx(54, y + 19, step[0], 'tl');
    if (step[1]) body += tx(54, y + 34, step[1], 'ts');
  });
  body += ln(24, 478, 336, 478, 'l', 1);
  window.FIGS['m7l3'] = (window.FIGS['m7l3'] || []).concat([{
    svg: G.svg(500, 'Mayday script in eight steps, from the opening call to Over', body),
    cap: 'Practise saying the Mayday script aloud in this order, using a made-up boat name.'
  }]);
})();

/* m7l4 */
(function () {
  var G = window.G, tx = G.tx, ar = G.ar, box = G.box, pl = G.pl;
  var body = tx(180, 24, 'FIRE TRIANGLE', 'tl c2', 'middle') +
    pl([[180, 62], [104, 142], [256, 142], [180, 62]], 'm', 2, false, 'fn') +
    tx(180, 52, 'HEAT', 'tl', 'middle') +
    tx(76, 146, 'FUEL', 'tl', 'middle') +
    tx(284, 146, 'AIR', 'tl', 'middle') +
    tx(180, 120, 'FIRE', 'tl cm', 'middle') +
    tx(180, 181, 'PROTECT PEOPLE AND ALERT HELP', 'tl c2', 'middle');

  var steps = [
    ['Shout', ''],
    ['Alert rescue services early', 'While crew move to safety in lifejackets'],
    ['Get a headcount in a safe place', 'Keep an escape route open'],
    ['Isolate fuel only if safe to reach', ''],
    ['Only tackle a small fire if safe', 'Leave if smoke, heat or spread threatens you']
  ];
  steps.forEach(function (step, i) {
    var y = 198 + i * 56;
    body += '<circle cx="28" cy="' + (y + 20) + '" r="12" class="fm"/>' +
      tx(28, y + 23.5, String(i + 1), 'tl cc', 'middle') +
      box(52, y, 292, 40, step[0], step[1], 'fc sl');
    if (i < steps.length - 1) body += ar(28, y + 33, 28, y + 53, 'm', 1.4);
  });

  window.FIGS['m7l4'] = (window.FIGS['m7l4'] || []).concat([{
    svg: G.svg(478, 'Fire triangle labelled heat, fuel and air, followed by five fire actions in lesson order', body),
    cap: 'Raise the alarm and call for help early while crew get clear. Attempt a small fire only with a safe escape route.'
  }]);
})();

/* m7l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;
  var body = tx(180, 22, 'BAD WEATHER', 'tl cm', 'middle') +
    G.box(8, 34, 344, 42, 'Best: be in harbour', 'before strong wind and big waves arrive.') +
    tx(180, 98, "IF YOU'RE CAUGHT OUT", 'tl', 'middle');

  // Equal panels compare actions to take together, rather than a sequence.
  [[8, 110], [186, 110], [8, 276], [186, 276]].forEach(function (p) {
    body += '<rect x="' + p[0] + '" y="' + p[1] + '" width="166" height="154" rx="4" class="fc sl"/>';
  });

  body += tx(91, 131, 'REEF EARLY AND A LOT', 'tl cm', 'middle') +
    ln(73, 148, 73, 204, 'k', 2) + ln(73, 204, 117, 204, 'k', 2) +
    pa('M77 174L97 199H77Z', 'fm') +
    ln(65, 212, 124, 212, '2', 1) +
    tx(91, 238, 'Make the sails', 'ts', 'middle') +
    tx(91, 252, 'much smaller.', 'ts', 'middle');

  body += tx(269, 131, 'SLOW DOWN', 'tl cm', 'middle') +
    G.cat(257, 178, 90, 0.65) + ar(284, 178, 301, 178, 'm') +
    pa('M214 209Q223 201 232 209T250 209T268 209T286 209T304 209T322 209', 'fn s2', 1.2) +
    tx(269, 238, 'Too fast: the underside', 'ts', 'middle') +
    tx(269, 252, 'slams into waves.', 'ts', 'middle');

  body += tx(91, 297, 'SECURE EVERYONE', 'tl cm', 'middle') +
    pa('M76 314L67 322L65 352H87V329L82 314ZM100 314L94 329V352H116L114 322L105 314Z', 'fm sk', 0.8) +
    ln(87, 341, 94, 341, 'k', 2) +
    tx(91, 374, 'Lifejackets and clipped on.', 'ts', 'middle') +
    tx(91, 392, 'Hatches shut.', 'ts', 'middle') +
    tx(91, 410, 'Loose things put away.', 'ts', 'middle');

  body += tx(269, 297, 'CARE FOR THE CREW', 'tl cm', 'middle') +
    pa('M249 324H279V346Q264 359 249 346ZM279 328H286Q295 338 279 343', 'fc sm', 1.8) +
    pa('M258 319Q253 314 258 309M270 319Q265 314 270 309', 'fn s2', 1.2) +
    tx(269, 374, 'Warm and fed.', 'ts', 'middle') +
    tx(269, 392, 'Resting in turns.', 'ts', 'middle') +
    tx(269, 410, 'Tired skippers make mistakes.', 'ts', 'middle');

  body += ln(8, 446, 352, 446, 'l', 1) +
    tx(180, 465, 'BEFORE RACING FOR HARBOUR', 'tl cm', 'middle') +
    tx(180, 482, 'Is its entrance safe in this wind?', 'ts', 'middle');

  window.FIGS['m7l5'] = (window.FIGS['m7l5'] || []).concat([{
    svg: G.svg(496, 'Bad weather actions compared: smaller sails, slower speed, securing everyone and caring for the crew', body),
    cap: 'If caught out, make the sails smaller, slow down, secure everyone and keep the crew warm, fed and resting in turns.'
  }]);
})();

/* m8l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;
  var body = tx(12, 24, 'TAKE TURNS OVER 24 HOURS', 'tl') +
    tx(12, 43, 'Example: three hours on, three hours off.', 'ts');

  body += tx(12, 75, 'HOUR', 'tl c2');
  for (var i = 0; i <= 8; i++) {
    var x = 76 + i * 33;
    body += tx(x, 75, ('0' + i * 3).slice(-2), 'ts', 'middle') +
      ln(x, 80, x, 85, '2', 0.8);
  }

  ['TEAM A', 'TEAM B'].forEach(function (team, row) {
    var y = 90 + row * 48;
    body += tx(12, y + 18, team, 'tl');
    for (var slot = 0; slot < 8; slot++) {
      var on = slot % 2 === row, left = 76 + slot * 33;
      body += '<rect x="' + left + '" y="' + y +
        '" width="33" height="28" class="' +
        (on ? 'fm sc' : 'fsh sl') + '" style="stroke-width:1"/>' +
        tx(left + 16.5, y + 18, on ? 'ON' : 'OFF',
          on ? 'tl cc' : 'tl c2', 'middle');
    }
  });

  body += tx(12, 189, 'ON = on duty; OFF = time to rest.', 'ts') +
    tx(12, 214, 'At least one fully alert person stays', 'ts') +
    tx(12, 229, 'on deck; the skipper must sleep too.', 'ts') +
    tx(12, 252, 'ILLUSTRATIVE', 'tl tiny c2');

  window.FIGS['m8l1'] = (window.FIGS['m8l1'] || []).concat([{
    svg: G.svg(264, 'Two team bars show alternating three-hour duty and rest periods over 24 hours', body),
    cap: 'In this example, one team rests while the other is on duty for three hours.'
  }]);
})();

/* m8l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;

  function torch(y, red) {
    var beam = red ? 'p' : '2';
    return '<rect x="28" y="' + (y - 8) + '" width="28" height="16" rx="2" class="fc sk"/>' +
      pa('M56 ' + (y - 8) + 'L68 ' + (y - 15) + 'V' + (y + 15) + 'L56 ' + (y + 8) + 'Z', 'fc sk') +
      (red ? '<rect x="65" y="' + (y - 13) + '" width="3" height="26" fill="' + G.BUOY.red + '"/>' : '') +
      ln(76, y, 92, y, beam, 1.6) +
      ln(75, y - 9, 88, y - 16, beam, 1.6) +
      ln(75, y + 9, 88, y + 16, beam, 1.6);
  }

  function eye(y) {
    return pa('M136 ' + y + 'Q154 ' + (y - 20) + ' 172 ' + y +
      'Q154 ' + (y + 20) + ' 136 ' + y + 'Z', 'fc sk', 1.5) +
      '<circle cx="154" cy="' + y + '" r="5" class="fk"/>';
  }

  var body = tx(18, 24, 'PROTECT YOUR NIGHT VISION', 'tl') +
    tx(18, 46, 'Allow about 30 minutes for your eyes', 'ts') +
    tx(18, 60, 'to adjust to the dark.', 'ts') +
    '<rect x="12" y="78" width="336" height="90" rx="5" class="fc sl"/>' +
    torch(124, true) + ar(100, 124, 127, 124, '2') + eye(124) +
    tx(190, 104, 'RED LIGHT', 'tl cp') +
    tx(190, 126, 'Keep task lights dim.', 'ts') +
    tx(190, 148, 'Shield the lookout.', 'ts') +
    '<rect x="12" y="180" width="336" height="90" rx="5" class="fc sl"/>' +
    torch(226, false) + ar(100, 226, 127, 226, '2') + eye(226) +
    ln(139, 212, 169, 240, 'm', 2) +
    tx(190, 206, 'BRIGHT WHITE LIGHT', 'tl') +
    tx(190, 228, 'Undoes the adjustment', 'ts') +
    tx(190, 250, 'One bright light is enough.', 'ts') +
    tx(18, 296, 'Dim the screens too.', 'tl');

  window.FIGS['m8l2'] = (window.FIGS['m8l2'] || []).concat([{
    svg: G.svg(312, 'Dim task lights help protect night vision. Bright lights can disrupt it.', body),
    cap: 'Allow about 30 minutes for night vision. Dim screens and task lights, never the required navigation lights.'
  }]);
})();

/* m8l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar;
  var body =
    tx(180, 24, 'CROSSING TO ITALY', 'tl', 'middle') +
    tx(180, 44, '84 nautical miles in this example', 'ts', 'middle') +
    tx(180, 66, 'ILLUSTRATIVE TIMELINE', 'tl c2', 'middle') +

    // The arrival range spans 12 to 15 hours after departure.
    '<rect x="16" y="248" width="328" height="80" rx="4" class="fsh"/>' +
    ln(44, 109, 44, 269, 'm', 2.5) +
    ln(44, 269, 44, 309, 'm', 2.5, true) +
    ar(44, 315, 44, 334, '2', 1.2) +
    '<circle cx="44" cy="109" r="5" class="fm"/>' +
    tx(72, 109, 'LEAVE', 'tl cm') +
    tx(72, 129, 'Evening or before dawn', 'ts') +

    tx(72, 184, '12 TO 15 HOURS AT SEA', 'tl cm') +
    tx(72, 204, '84 nm at 5.6–7 kn over ground.', 'ts') +

    ln(36, 269, 52, 269, 'm', 2) +
    ln(36, 309, 52, 309, 'm', 2) +
    tx(64, 273, '12 hours', 'ts') +
    tx(64, 313, '15 hours', 'ts') +
    G.pa('M137 260H146V318H137', 'fn s2', 1.2) +
    tx(170, 281, 'ARRIVE IN ITALY', 'tl') +
    tx(170, 302, 'In daylight', 'tl cm') +
    tx(180, 356, 'Choose departure for daylight arrival.', 'ts', 'middle');

  window.FIGS['m8l3'] = (window.FIGS['m8l3'] || []).concat([{
    svg: G.svg(372, 'Illustrative crossing timeline with departure in the evening or before dawn and arrival in Italy in daylight after 12 to 15 hours', body),
    cap: 'Illustrative trip of 84 nm at an average 7 kn takes 12 hours, or 15 hours at 5.6 kn. Use the charted route, expected speed over ground and a margin to plan a daylight arrival.'
  }]);
})();

/* m8l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body =
    tx(16, 24, 'SCHENGEN: 90 DAYS IN ANY 180', 'tl') +
    tx(16, 42, 'US visitor on a short stay; no other right of residence', 'ts') +
    tx(16, 66, 'ILLUSTRATIVE DATES', 'tl cm') +
    tx(16, 82, 'Example uses a non-leap year', 'ts') +

    tx(24, 108, 'CHECK ON 29 JUN', 'tl') +
    box(24, 118, 252, 42, '180 DAYS', 'At most 90 days in Schengen', 'fsh sm') +
    ln(276, 114, 276, 164, 'm', 2) +
    tx(24, 176, '1 Jan', 'ts') +
    tx(276, 176, '29 Jun', 'ts', 'end') +

    ar(24, 200, 67.4, 200, 'm') +
    tx(82, 203, 'Move the window as the date moves', 'ts') +

    tx(67.4, 228, 'CHECK ON 30 JUL', 'tl') +
    box(67.4, 238, 252, 42, '180 DAYS', 'At most 90 days in Schengen', 'fsh sm') +
    ln(319.4, 234, 319.4, 284, 'm', 2) +
    tx(67.4, 296, '1 Feb', 'ts') +
    tx(319.4, 296, '30 Jul', 'ts', 'end') +

    tx(16, 322, 'Count your days inside each moving window.', 'ts');

  window.FIGS['m8l4'] = (window.FIGS['m8l4'] || []).concat([{
    svg: G.svg(336, 'Two rolling 180-day windows with a maximum of 90 days in Schengen for a US tourist with no other right of residence', body),
    cap: 'For this US tourist with no other right of residence, count short-stay days throughout Schengen within each rolling 180-day period. The limit is 90 days.'
  }]);
})();

/* m8l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body = tx(24, 22, 'LIVING ABOARD: DAILY ROUTINE', 'tl cm') +
    box(44, 42, 300, 42, 'MORNING', 'Check weather.', 'fc sm') +
    ln(194, 84, 194, 94, '2') + ln(114, 94, 274, 94, '2') +
    ar(114, 94, 114, 106, '2') + ar(274, 94, 274, 106, '2') +
    box(44, 106, 140, 38, 'Good day', 'Move.') +
    box(204, 106, 140, 38, 'Doubtful day', 'Stay put.') +
    ln(114, 144, 114, 154, '2') + ln(274, 144, 274, 154, '2') +
    ln(114, 154, 274, 154, '2') + ar(194, 154, 194, 168, '2') +
    '<rect x="44" y="168" width="300" height="66" rx="3" class="fc sl"/>' +
    tx(60, 186, 'POWER: EVERY DAY', 'tl') +
    tx(60, 202, 'Check the battery level.', 'ts') +
    tx(60, 218, 'Solar covers most needs at anchor in summer.', 'ts') +
    ar(194, 234, 194, 252, '2') +
    box(44, 252, 300, 42, 'EVENING', 'Check weather.', 'fc sm') +
    ln(44, 273, 20, 273, 'm') + ln(20, 273, 20, 63, 'm') +
    ar(20, 63, 44, 63, 'm') +
    '<rect x="44" y="316" width="300" height="72" rx="3" class="fsh sl"/>' +
    tx(60, 334, 'WATER: PLAN REFILLS', 'tl') +
    tx(60, 350, 'Tanks last a few days with care.', 'ts') +
    tx(60, 366, 'Refill at marinas and town quays.', 'ts');
  window.FIGS['m8l5'] = (window.FIGS['m8l5'] || []).concat([{
    svg: G.svg(400, 'Daily weather and battery routine with a water refill reminder', body),
    cap: 'Check weather morning and evening, check the battery daily, and plan water refills.'
  }]);
})();

/* m9l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body = tx(180, 22, 'CHECK BOTH LIMITS', 'tl', 'middle') +
    box(12, 38, 160, 112, '', '', 'fc sl') +
    box(188, 38, 160, 112, '', '', 'fc sl') +
    tx(92, 57, 'LENGTH', 'tl cm', 'middle') +
    G.cat(92, 90, 90, 1.1) +
    ln(61, 117, 125, 117, 'm') +
    ln(61, 112, 61, 122, 'm') +
    ln(125, 112, 125, 122, 'm') +
    tx(92, 139, 'How long is the boat?', 'ts', 'middle') +
    tx(268, 57, 'GROSS TONNAGE (GT)', 'tl cm', 'middle') +
    '<rect x="242" y="72" width="52" height="35" rx="3" class="fsh sm"/>' +
    tx(268, 94, 'SPACE', 'tl', 'middle') +
    tx(268, 125, 'Space inside the boat,', 'ts', 'middle') +
    tx(268, 139, 'not its weight', 'ts', 'middle') +
    ln(92, 150, 92, 166, 'm') +
    ln(268, 150, 268, 166, 'm') +
    ln(92, 166, 268, 166, 'm') +
    ar(180, 166, 180, 187, 'm') +
    box(30, 192, 300, 32, 'BOTH must fit the certificate', '', 'fsh sm') +
    tx(20, 249, 'LESSON CERTIFICATE LIMITS', 'tl c2') +
    ln(20, 259, 340, 259, 'l') +
    tx(24, 279, 'ASA 104', 'tl') +
    tx(336, 279, 'up to 18 m', 'tl cm', 'end') +
    ln(20, 290, 340, 290, 'l') +
    tx(24, 310, 'ASA 106', 'tl') +
    tx(336, 310, 'up to 24 m', 'tl cm', 'end') +
    ln(20, 321, 340, 321, 'l') +
    tx(24, 340, 'RYA Coastal Skipper', 'tl') +
    tx(24, 354, 'Certificate of Competence', 'tl') +
    tx(336, 347, 'up to 500 GT', 'tl cm', 'end') +
    ln(20, 365, 340, 365, 'l') +
    tx(20, 387, 'CROATIAN-FLAG YACHT EXAMPLES', 'tl cm') +
    tx(20, 403, 'Operating area and vessel flag matter.', 'ts') +
    tx(20, 417, 'Similar certificate names have different limits.', 'ts') +
    tx(20, 440, 'Ask for official GT in writing.', 'tl') +
    tx(20, 457, 'May 2026 limits: confirm with the', 'ts') +
    tx(20, 471, 'harbourmaster before paying a deposit.', 'ts');

  window.FIGS['m9l1'] = (window.FIGS['m9l1'] || []).concat([{
    svg: G.svg(486, 'Boat length and gross tonnage must both fit the certificate, with the lesson licence limits', body),
    cap: 'Check both the boat\'s length and its official gross tonnage against your certificate before paying a deposit.'
  }]);
})();

/* m9l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;

  function item(x, y, title, lines) {
    var body = '<rect x="' + x + '" y="' + y + '" width="160" height="76" rx="4" class="fc sl"/>';
    body += '<rect x="' + (x + 10) + '" y="' + (y + 12) + '" width="10" height="10" rx="1" class="fc sm"/>';
    body += tx(x + 28, y + 21, title, 'tl');
    lines.forEach(function (line, i) {
      body += tx(x + 10, y + 43 + i * 14, line, 'ts');
    });
    return body;
  }

  var body = tx(180, 24, 'BEFORE YOU BUY A CAT', 'tl', 'middle') +
    tx(180, 43, 'Pay an independent boat inspector.', 'ts', 'middle') +
    tx(180, 58, 'Have the boat lifted out of the water.', 'ts', 'middle');

  // Only the parts described in content.js are located in this simple view.
  body += '<rect x="112" y="107" width="136" height="18" rx="2" class="fm"/>' +
    pa('M72 101H112V153Q92 170 72 153Z', 'fc sk', 1.5) +
    pa('M248 101H288V153Q268 170 248 153Z', 'fc sk', 1.5) +
    tx(180, 86, 'BRIDGEDECK', 'tl cm', 'middle') +
    ln(180, 91, 180, 105, 'm', 1) +
    ln(92, 164, 92, 192, 'm', 5) + ln(268, 164, 268, 192, 'm', 5) +
    ln(82, 188, 102, 196, 'k', 2) + ln(82, 196, 102, 188, 'k', 2) +
    ln(258, 188, 278, 196, 'k', 2) + ln(258, 196, 278, 188, 'k', 2) +
    tx(180, 186, 'SAILDRIVES', 'tl cm', 'middle') +
    ln(103, 179, 138, 183, 'm', 1) + ln(222, 183, 257, 179, 'm', 1);

  body += item(16, 218, 'BRIDGEDECK', ['Deck joining', 'the two hulls.']) +
    item(184, 218, 'SAILDRIVES', ['Legs carrying propellers:', 'check rubber seals and oil.']);

  // These requested topics have no inspection details in the course;
  // leave them as questions for the independent professional.
  body += item(16, 304, 'SEA TRIAL', ['Both engines at full power;', 'every sail and system on.']) +
    item(184, 304, 'PAPERS', ['Proof EU VAT was paid;', 'which flag it is under.']);

  window.FIGS['m9l2'] = (window.FIGS['m9l2'] || []).concat([{
    svg: G.svg(396, 'Catamaran buying checklist: bridgedeck and saildrives for the surveyor, then a sea trial and the papers', body),
    cap: 'Have an independent boat inspector check the boat out of the water, then do a sea trial and check the papers before you buy.'
  }]);
})();

/* m9l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  var body =
    tx(16, 24, 'SAILDRIVE CROSS-SECTION', 'tl') +
    tx(16, 43, 'Cut away to show the oil inside.', 'ts') +
    '<rect x="16" y="132" width="328" height="142" class="fsh"/>' +

    // The hull is cut on either side of the opening for the leg.
    pa('M24 116H144V132H24Z M212 116H336V132H212Z', 'fl sk', 1.4) +
    pa('M164 68Q178 62 192 68V211Q198 220 223 220H235V242H178Q164 242 164 228Z', 'fc sk', 1.8) +

    // Oil is shown as a cutaway tint, without suggesting a fill level.
    pa('M172 76H184V216Q189 228 223 228H227V234H179Q172 234 172 226Z', 'fm op2') +
    ln(174, 146, 182, 138, 'm', 0.8) +
    ln(174, 164, 182, 156, 'm', 0.8) +
    ln(174, 182, 182, 174, 'm', 0.8) +
    ln(174, 200, 182, 192, 'm', 0.8) +

    // Two cut faces of the rubber seal around the leg.
    pa('M144 115H156Q160 115 164 109V134Q155 128 144 130Z', 'fm sm', 1) +
    pa('M192 109Q196 115 200 115H212V130Q201 128 192 134Z', 'fm sm', 1) +

    // A side view of the propeller, attached to the bottom of the leg.
    pa('M238 229Q223 213 231 193Q245 198 245 225Z', 'fl sk', 1.3) +
    pa('M243 234Q258 248 248 266Q236 261 236 239Z', 'fl sk', 1.3) +
    pa('M230 225H246Q255 231 246 237H230Z', 'fc sk', 1.4) +

    tx(16, 83, 'RUBBER SEAL', 'tl cm') +
    pa('M88 88L122 88L151 120', 'fn sm', 1) +
    tx(268, 97, 'HULL', 'tl') +
    ln(284, 102, 284, 116, '2', 1) +
    tx(260, 160, 'LEG', 'tl') +
    ln(252, 157, 192, 165, '2', 1) +
    tx(16, 190, 'OIL INSIDE', 'tl cm') +
    ln(88, 187, 174, 187, 'm', 1) +
    tx(262, 231, 'PROPELLER', 'tl') +
    ln(256, 228, 249, 230, '2', 1) +
    tx(16, 295, 'Check the rubber seal and oil regularly.', 'ts');

  window.FIGS['m9l3'] = (window.FIGS['m9l3'] || []).concat([{
    svg: G.svg(312, 'Saildrive cutaway showing the leg through the hull, rubber seal, oil and propeller', body),
    cap: 'The saildrive leg passes through the hull and carries the propeller, while its rubber seal and oil need regular checks.'
  }]);
})();

/* m9l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;
  var body = '<rect x="16" y="16" width="328" height="328" rx="8" class="fc sk"/>' +
    tx(32, 42, 'MY PERSONAL LIMITS CARD', 'tl cm') +
    tx(32, 62, 'Stay in harbour beyond my limits.', 'ts') +
    ln(32, 76, 328, 76, 'l');

  [
    'Wind strength',
    'Sea state (waves)',
    'Visibility (how far I can see)',
    'Crew (number of people)'
  ].forEach(function (label, i) {
    var y = 98 + i * 56;
    body += tx(32, y, label, 'tl') + ln(32, y + 24, 328, y + 24, '2', 1);
  });

  body += tx(32, 324, 'Review each season as experience grows.', 'ts');
  window.FIGS['m9l4'] = (window.FIGS['m9l4'] || []).concat([{
    svg: G.svg(360, 'Blank personal limits card for wind, waves, visibility and crew', body),
    cap: 'Write your own limits for staying in harbour and review them each season.'
  }]);
})();

/* m10l1 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, pa = G.pa;
  var body =
    tx(180, 18, 'SIDE VIEWS', 'tl c2', 'middle') +
    tx(90, 40, 'SAILING CAT', 'tl', 'middle') +
    tx(270, 40, 'POWER CAT', 'tl', 'middle') +
    ln(180, 52, 180, 235, 'l', 1) +
    '<rect x="16" y="185" width="150" height="20" class="fsh"/>' +
    '<rect x="194" y="185" width="150" height="20" class="fsh"/>' +

    // Sailing cat: mast and two sails, with a smaller engine visible inside.
    ln(78, 68, 78, 163, 'k', 2.2) +
    pa('M74 76L35 157L74 150Z', 'fm op1 sm', 1) +
    pa('M82 73L103 78L137 149H82Z', 'fm op2 sm', 1) +
    ln(78, 153, 140, 153, 'k', 2) +
    pa('M57 172L67 157H120L135 172Z', 'fc sk', 1.2) +
    pa('M24 172H140L162 165L155 190H36Z', 'fc sk', 1.5) +
    '<rect x="43" y="177" width="14" height="9" rx="2" class="fm"/>' +
    ln(39, 182, 43, 182, 'm', 2) +
    tx(90, 61, 'Mast + sails', 'ts', 'middle') +

    // Power cat: no rig, and a wheel above the cabin on the flybridge.
    pa('M219 172V143H291L315 172Z', 'fc sk', 1.2) +
    pa('M237 143V125H277L292 143Z', 'fc sk', 1.2) +
    ln(232, 124, 293, 124, 'k', 1.6) +
    '<circle cx="274" cy="132" r="4" class="fn sk"/>' +
    ln(274, 136, 274, 142, 'k', 1.2) +
    pa('M228 150H249V162H228Z M256 150H282L295 162H256Z', 'fl') +
    pa('M202 172H318L340 165L333 190H214Z', 'fc sk', 1.5) +
    '<rect x="222" y="175" width="30" height="12" rx="2" class="fm"/>' +
    ln(216, 181, 222, 181, 'm', 2) +
    tx(270, 81, 'FLYBRIDGE', 'tl', 'middle') +
    tx(270, 95, 'roof-top steering', 'ts', 'middle') +
    ln(270, 102, 274, 119, '2', 0.8) +

    // Labels sit below the boats, away from the sails and steering wheel.
    ln(50, 188, 50, 214, 'm', 0.8) +
    ln(237, 189, 237, 214, 'm', 0.8) +
    tx(90, 229, 'Smaller engines', 'ts cm', 'middle') +
    tx(270, 229, 'Much bigger engines', 'ts cm', 'middle') +
    tx(180, 253, 'One engine in each hull', 'tl', 'middle') +
    tx(180, 270, 'Engine shapes shown through the hulls.', 'ts', 'middle');

  window.FIGS['m10l1'] = (window.FIGS['m10l1'] || []).concat([{
    svg: G.svg(284, 'Side views of a sailing cat with mast and sails and a power cat with a flybridge and larger engines', body),
    cap: 'A sailing cat has a mast and sails, while a power cat has much bigger engines and usually a steering position on the roof.'
  }]);
})();

/* m10l2 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln;
  var points = [[5.2, 4.3], [8, 12.4], [20, 112]];
  var left = 48, right = 328, top = 96, bottom = 264;
  function x(speed) { return left + speed / 20 * (right - left); }
  function y(fuel) { return bottom - fuel / 120 * (bottom - top); }

  var body = tx(16, 24, 'FUEL USE AGAINST SPEED', 'tl') +
    tx(16, 42, 'Leopard 46 Powercat test figures', 'ts') +
    tx(16, 70, 'Litres per hour', 'tl');

  [0, 40, 80, 120].forEach(function (fuel) {
    body += ln(left, y(fuel), right, y(fuel), 'l', 1) +
      tx(38, y(fuel) + 3, String(fuel), 'ts', 'end');
  });
  body += ln(left, top, left, bottom, 'k') +
    ln(left, bottom, right, bottom, 'k');

  // Only plot the three published points: no estimated intermediate values.
  points.forEach(function (point) {
    var px = x(point[0]), py = y(point[1]);
    body += ln(px, py + 5, px, bottom, '2', 1, true) +
      '<circle cx="' + G.r(px) + '" cy="' + G.r(py) + '" r="4" class="fm"/>' +
      ln(px, bottom, px, bottom + 5, 'k') +
      tx(px, 284, String(point[0]), 'ts', 'middle');
  });
  body += tx(left, 284, '0', 'ts', 'middle') +
    tx(x(5.2) - 10, y(4.3) - 16, '4.3', 'tl cm', 'end') +
    tx(x(8) + 10, y(12.4) - 16, 'about 12.4', 'tl cm') +
    tx(x(20) - 10, y(112) - 8, '112', 'tl cm', 'end') +
    tx(188, 307, 'Speed (knots)', 'tl', 'middle') +
    tx(16, 332, 'ILLUSTRATIVE', 'tl tiny c2');

  window.FIGS['m10l2'] = (window.FIGS['m10l2'] || []).concat([{
    svg: G.svg(344, 'Fuel use per hour at three tested speeds for a Leopard 46 Powercat', body),
    cap: 'In the Leopard 46 Powercat tests, fuel use rose steeply as speed increased.'
  }]);
})();

/* m10l3 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, box = G.box, pa = G.pa;
  var h = 372;
  var body = G.water(272, 36) +
    tx(16, 22, 'BAY: VIEW FROM ABOVE', 'tl') +
    // The curved band follows both sides and the head of this unnamed bay.
    pa('M30 42V160Q30 280 180 280Q330 280 330 160V42H250V160Q250 200 180 200Q110 200 110 160V42Z', 'fm op1') +
    pa('M0 42H30V160Q30 280 180 280Q330 280 330 160V42H360V308H0Z', 'fla') +
    pa('M30 42V160Q30 280 180 280Q330 280 330 160V42', 'fn sk', 1.6) +
    pa('M110 42V160Q110 200 180 200Q250 200 250 160V42', 'fn sm dsh', 1.4) +
    tx(130, 66, '300 m from coast', 'ts cm') +
    ln(250, 88, 330, 88, 'm', 1.2) +
    ln(250, 83, 250, 93, 'm', 1.2) +
    ln(330, 83, 330, 93, 'm', 1.2) +
    tx(266, 78, '300 m', 'tl cm') +
    tx(143, 112, 'Bay', 'tt') +
    // Swimming is depicted without a marked boundary or an invented clearance.
    '<circle cx="69" cy="154" r="3.5" class="fk"/>' +
    pa('M57 169L65 162L76 166L83 161M54 177Q59 173 64 177T74 177T84 177', 'fn sk', 1.3) +
    tx(126, 149, 'Swimming area', 'tl') +
    tx(126, 164, 'Keep well clear of swimmers', 'ts') +
    ln(120, 154, 88, 164, '2', 0.8) +
    box(108, 218, 144, 47, '8 knots at most', 'No planing', 'fc sm') +
    tx(52, 207, 'Within', 'ts cm') +
    tx(52, 221, '300 m', 'tl cm') +
    tx(157, 298, 'COAST', 'tl') +
    tx(16, 327, 'Some bays have lower posted limits.', 'ts') +
    tx(16, 342, 'Read the signs and the pilot book.', 'ts') +
    // Shift the standard map note so its text ends inside x = 352.
    G.grp(-4, 0, 0, 1, G.nfn(h));
  window.FIGS['m10l3'] = (window.FIGS['m10l3'] || []).concat([{ svg: G.svg(h, 'Schematic bay with a coastal speed band, a 300 m boundary and swimmers', body), cap: 'Within 300 m of the coast, keep to 8 knots or less without planing, and keep well clear of swimmers.' }]);
})();

/* m10l4 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, pa = G.pa;

  // Both panels use the same waves; the boat's speed changes.
  function sea(y) {
    var d = 'M8 ' + y;
    for (var x = 8; x < 328; x += 64) {
      d += ' q16 -18 32 0 t32 0';
    }
    return pa(d + ' V' + (y + 31) + ' H8 Z', 'fsh') + pa(d, 'fn s2', 1.4);
  }

  // Side view: the offset far hull makes the two hulls visible.
  function powerCat(y, pitch) {
    var boat = pa('M-68 -7 H77 L65 8 H-61 Z', 'f2 sk', 1) +
      pa('M-76 0 H70 L58 16 H-67 Z', 'fk') +
      pa('M-68 -8 H71 V0 H-68 Z', 'fc sk', 1.3) +
      pa('M-44 -8 L-31 -35 H19 L43 -8 Z', 'fc sk', 1.3) +
      pa('M-27 -30 H-5 V-15 H-34 Z M1 -30 H16 L30 -15 H1 Z', 'fk') +
      ln(-37, -38, 23, -38, 'k', 2.4);
    return G.grp(158, y, pitch, 1, boat);
  }

  var body = tx(180, 21, 'HEAD SEA: WAVES FROM AHEAD', 'tl', 'middle') +
    tx(16, 49, 'TOO FAST: SLAMMING', 'tl cm') +
    tx(50, 76, 'Boat moves', 'ts') + ar(50, 85, 130, 85, 'k', 1.6) +
    tx(272, 76, 'Waves', 'ts') + ar(316, 85, 266, 85, '2', 1.6) +
    sea(151) + powerCat(138, 6) +
    // Impact and spray where the wave hits the underside at the front.
    pa('M205 146 L211 136 L216 149 L224 138 L224 153 L236 149', 'fn sm', 2) +
    pa('M229 139 Q236 126 245 127 M237 146 Q250 137 257 141', 'fn sm', 1.5) +
    tx(180, 199, 'Waves hit the underside hard.', 'ts', 'middle') +
    ln(16, 215, 344, 215, 'l', 1) +
    tx(16, 241, 'SLOWER: RIDING SOFTLY', 'tl cg') +
    tx(50, 268, 'Boat moves', 'ts') + ar(50, 277, 90, 277, 'k', 1.6) +
    tx(272, 268, 'Waves', 'ts') + ar(316, 277, 266, 277, '2', 1.6) +
    sea(343) + powerCat(330, 0) +
    tx(180, 391, 'Slow down until the ride feels soft.', 'ts', 'middle');

  window.FIGS['m10l4'] = (window.FIGS['m10l4'] || []).concat([{
    svg: G.svg(408, 'Side views of a power cat slamming when too fast into waves and riding softly at a lower speed', body),
    cap: 'Into waves from ahead, reduce speed until the boat rides softly and the underside stops slamming.'
  }]);
})();

/* m10l5 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar;
  var body = G.water(568) +
    tx(180, 22, 'BACKING STERN-TO', 'tl', 'middle') +
    tx(180, 39, 'Back of boat towards the quay', 'ts', 'middle');

  // Repeat the same top view as the stern gets closer to the quay.
  function scene(top, boatY, moving) {
    var quayY = top + 142;
    var view = tx(88, top + 15, 'WIND', 'tl c2', 'middle') +
      ar(30, top + 28, 146, top + 28, '2') +
      G.powerCat(88, boatY, 0, 1.2) +
      '<rect x="16" y="' + quayY + '" width="144" height="18" class="fla"/>' +
      ln(16, quayY, 160, quayY, 'k', 2) +
      tx(88, quayY + 12, 'QUAY', 'tl', 'middle');
    if (moving) view += ar(88, boatY + 41, 88, quayY - 7, 'm', 2);
    return view;
  }

  body += scene(54, 124, true) +
    tx(180, 91, '1. CHECK THE WIND', 'tl') +
    tx(180, 113, 'Wind pushes sideways.', 'ts') +
    tx(180, 129, 'Keep the wheel centred.', 'ts') +
    tx(180, 145, 'Use the two throttles.', 'ts') +
    ln(16, 221, 344, 221, 'l', 1) +
    scene(218, 300, true) +
    tx(180, 255, '2. BACK IN AT IDLE', 'tl cm') +
    tx(180, 277, 'Use the lowest engine speed.', 'ts') +
    tx(180, 293, 'Briefly select reverse,', 'ts') +
    tx(180, 309, 'then return to neutral.', 'ts') +
    ln(16, 385, 344, 385, 'l', 1) +
    scene(382, 478, false) +
    tx(180, 419, '3. KEEP CHECKING', 'tl') +
    tx(180, 441, 'Short shifts into gear,', 'ts') +
    tx(180, 457, 'then back to neutral.', 'ts') +
    tx(180, 481, 'Crew signals the gap', 'ts') +
    tx(180, 497, 'from the stern to the quay.', 'ts') +
    G.grp(-2, 0, 0, 1, G.nfn(568));

  window.FIGS['m10l5'] = (window.FIGS['m10l5'] || []).concat([{
    svg: G.svg(568, 'Top views of a power cat backing towards a quay in a crosswind, using idle and short gear shifts', body),
    cap: 'Back towards the quay at idle, using short shifts into gear and back to neutral while checking wind and crew signals.'
  }]);
})();

/* m10l6 */
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box;
  var body = tx(180, 24, 'CHECK YOUR POWER ROUTE', 'tl', 'middle') +
    box(64, 40, 232, 36, 'Choose a training route') +
    ln(180, 76, 180, 90, '2') + ln(92, 90, 268, 90, '2') +
    ar(92, 90, 92, 110, '2') + ar(268, 90, 268, 110, '2') +

    '<rect x="12" y="112" width="160" height="232" rx="4" class="fc sm"/>' +
    tx(92, 132, 'AMERICAN', 'tl cm', 'middle') +
    tx(92, 151, 'US Powerboating', 'ts', 'middle') +
    tx(92, 175, 'Basic Powerboat Cruising', 'ts', 'middle') +
    tx(92, 192, '+ Inshore Powerboat', 'ts', 'middle') +
    tx(92, 207, 'Cruising certificates', 'ts', 'middle') +
    ar(92, 216, 92, 232, 'm') +
    tx(92, 249, 'POWER IPC', 'tl cm', 'middle') +
    ln(24, 263, 160, 263, 'l') +
    tx(92, 281, 'US powerboat certificates', 'ts', 'middle') +
    tx(92, 297, 'are not named on', 'ts', 'middle') +
    tx(92, 313, "Croatia's list:", 'ts', 'middle') +
    tx(92, 332, 'confirm before relying on IPC.', 'ts cw', 'middle') +

    '<rect x="188" y="112" width="160" height="232" rx="4" class="fc sm"/>' +
    tx(268, 132, 'BRITISH', 'tl cm', 'middle') +
    tx(268, 151, 'RYA motor cruising courses', 'ts', 'middle') +
    tx(268, 176, 'Check the final certificate:', 'ts', 'middle') +
    tx(268, 201, 'ICC: POWER', 'tl cm', 'middle') +
    tx(268, 219, 'Coastal waters, up to 24 metres', 'ts', 'middle') +
    tx(268, 237, 'Trips across the Adriatic', 'ts', 'middle') +
    ln(200, 263, 336, 263, 'l') +
    tx(268, 281, 'Powerboat Level 2 or', 'ts', 'middle') +
    tx(268, 297, 'Advanced Powerboat:', 'ts', 'middle') +
    tx(268, 313, 'up to 18 metres,', 'ts', 'middle') +
    tx(268, 332, 'Croatian waters only.', 'ts cw', 'middle') +

    ln(92, 344, 92, 356, '2') + ln(268, 344, 268, 356, '2') +
    ln(92, 356, 268, 356, '2') + ar(180, 356, 180, 372, '2') +
    G.pa('M180 374L302 411L180 448L58 411Z', 'fsh sk', 1.2) +
    tx(180, 407, 'Certificate covers', 'tl', 'middle') +
    tx(180, 424, 'your boat and trip?', 'tl', 'middle') +

    ln(58, 411, 30, 411, '2') + ln(30, 411, 30, 460, '2') +
    ar(30, 460, 92, 460, '2') + ar(92, 460, 92, 486, '2') +
    tx(92, 448, 'NO / UNSURE', 'tl cw', 'middle') +
    '<rect x="12" y="488" width="160" height="92" rx="4" class="fc sw"/>' +
    tx(92, 508, 'CONFIRM WITH', 'tl cw', 'middle') +
    tx(92, 527, 'Charter company', 'ts', 'middle') +
    tx(92, 543, 'and harbourmaster', 'ts', 'middle') +
    tx(92, 568, 'Then check again.', 'ts', 'middle') +

    ln(302, 411, 330, 411, 'm') + ln(330, 411, 330, 460, 'm') +
    ar(330, 460, 268, 460, 'm') + ar(268, 460, 268, 486, 'm') +
    tx(268, 448, 'YES', 'tl cm', 'middle') +
    '<rect x="188" y="488" width="160" height="92" rx="4" class="fc sm"/>' +
    tx(268, 508, 'ALSO NEEDED', 'tl cm', 'middle') +
    tx(268, 531, 'VHF radio certificate', 'tl', 'middle') +
    tx(268, 553, 'You need both certificates', 'ts', 'middle') +
    tx(268, 568, 'in Croatia.', 'ts', 'middle');

  window.FIGS['m10l6'] = (window.FIGS['m10l6'] || []).concat([{
    svg: G.svg(594, 'Power certificate routes, boat and trip checks, and the separate VHF certificate', body),
    cap: 'Choose a power route, confirm cover for your boat and trip, and hold a separate VHF radio certificate.'
  }]);
})();

/* Original figures from the US Coast Guard Boat Crew Handbook, BCH 16114.4
   (December 2017), chapter 2. Offline plates preserve the printed crossings. */
(function () {
  "use strict";
  var G = window.G;
  var handbook = "https://rdept.cgaux.org/documents/BoatCrewHandbooks/BoatCrewBCH16114.4.pdf";
  var entries = {
    k1: ["Bowline", "2-10", 40, 623/779, "Trace the arrow from the free end through the small loop, behind the standing part and back through. The finished tail lies inside the fixed eye. Load the eye against the standing part."],
    k2: ["Securing a line to a cleat", "2-36", 71, 1219/550, "Follow the photographs down the page. The line from the load enters at the far horn, turns round the base, then crosses between horns. Compare the top crossings with the final photograph."],
    k3: ["Clove hitch", "2-14", 44, 694/471, "The arrows follow the dark-tipped working end around the post twice. Tuck it under the diagonal crossing. The two wraps straddle the crossing in the final picture."],
    k4: ["Two half hitches", "2-12", 42, 688/559, "Begin with the round turn shown above the plate. The Coast Guard detail below isolates the two finishing hitches: the dark-tipped end circles the standing part twice in the same direction."],
    k5: ["Figure eight stopper", "2-22", 52, 422/1350, "Follow the working end through the loop as shown in the steps, then compare your loose knot with the Coast Guard drawing below. Dress both lobes and pull the two ends apart."],
    k6: ["Rolling hitch", "2-13", 43, 776/616, "The dark-tipped end works around the host line. Two gripping turns lie on the load side and the finishing hitch lies on the other. Before loading, pull the standing part parallel to the host and check for slip."]
  };
  function roundTurn() {
    // Oblique view along a rail. Hidden arcs pass behind it.
    var rail = '<rect x="46" y="35" width="185" height="25" rx="12" class="fla sl"/>';
    var far = G.pa("M81 36C92 25 104 27 109 38M112 36C123 25 135 27 140 38", "s2 fn dsh", 3);
    var near = G.pa("M71 81Q77 68 81 36M109 38Q113 58 100 66Q94 70 93 60Q95 45 112 36M140 38Q144 54 135 62L128 80", "sm fn", 3);
    return G.tx(14,18,"1  ROUND TURN AROUND THE RAIL","tl") + rail + far + near +
      G.tx(160,80,"Dashed = hidden behind rail","ts") +
      G.tx(13,105,"2  FINISH WITH THE TWO HITCHES BELOW","tl");
  }
  function stopper() {
    var loop = G.pa("M12 55C36 55 52 40 60 42C88 45 85 76 65 73C49 71 49 49 40 45L28 35","sm fn",3);
    return G.tx(12,19,"1  MAKE A LOOP","tl") + loop +
      G.tx(113,47,"2  Take the tail behind the standing part.","ts") +
      G.tx(113,66,"3  Feed it through the first loop.","ts") +
      G.tx(12,98,"CHECK THE FINISHED WEAVE","tl");
  }
  window.KNOT_FIGS = {};
  Object.keys(entries).forEach(function(id) {
    var item = entries[id], y = id === "k4" || id === "k5" ? 112 : 6;
    var height = Math.ceil(item[3] * 344);
    var lead = id === "k4" ? roundTurn() : id === "k5" ? stopper() : "";
    window.KNOT_FIGS[id] = {
      svg: G.svg(y + height + 8, item[0] + ". " + item[4], lead +
        '<image x="8" y="' + y + '" width="344" height="' + height + '" href="knots/' + id + '.webp"/>'),
      cap: item[4],
      sourceLabel: "US Coast Guard · Seamanship Fundamentals (2017), figure " + item[1] + ", p. 2-" + (item[2]-16),
      sourceUrl: handbook + "#page=" + item[2]
    };
  });
})();
