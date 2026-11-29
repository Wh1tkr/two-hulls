// Usage: node check_fig.js <lessonId>
// Loads graphics.js and figs/<id>.js in a fake window and checks the new figure.
const fs = require("fs"), vm = require("vm");
const id = process.argv[2];
const win = {};
const ctx = vm.createContext({ window: win, Math, String, Array, Object, JSON, Number, console });
vm.runInContext(fs.readFileSync("content.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("graphics.js", "utf8"), ctx);
const before = (win.FIGS[id] || []).length;
vm.runInContext(fs.readFileSync("figs/" + id + ".js", "utf8"), ctx);
const figs = win.FIGS[id] || [];
const errs = [], warns = [];
if (figs.length !== before + 1) errs.push("figs/" + id + ".js must add exactly one figure to window.FIGS['" + id + "'] (before " + before + ", after " + figs.length + ")");
const f = figs[figs.length - 1] || {};
if (typeof f.svg !== "string" || !/^<svg viewBox="0 0 360 \d+(\.\d+)?"/.test(f.svg)) errs.push("svg must start with <svg viewBox=\"0 0 360 H\"> (use G.svg)");
if (typeof f.cap !== "string" || f.cap.length < 10 || f.cap.length > 160) errs.push("cap must be one plain sentence, 10-160 characters");
const svg = f.svg || "";
const hex = (svg.match(/#[0-9a-fA-F]{3,6}\b/g) || []).filter(c => !["#1d1d1b", "#f2c200", "#c8281e", "#1f8a46"].includes(c.toLowerCase()));
if (hex.length) errs.push("raw colours not allowed (use theme classes; G.BUOY colours only for buoys/lights): " + [...new Set(hex)].join(" "));
if (/\b(fill|stroke)\s*[:=]\s*["']?(red|green|blue|black|white|gray|grey|yellow|orange)\b/i.test(svg)) errs.push("named raw colours not allowed");
const H = +((svg.match(/viewBox="0 0 360 ([\d.]+)"/) || [])[1] || 0);
for (const m of svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*?(text-anchor="(\w+)")?>([^<]*)</g)) {
  const x = +m[1], y = +m[2], anchor = m[4] || "start", s = m[5], w = s.length * 5.6;
  const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, x1 = x0 + w;
  if (x0 < 2 || x1 > 358) warns.push("text may run off the edge (ignore if inside a translated group): \"" + s + "\" at x=" + x + " (" + anchor + ")");
  if (y < 8 || y > H - 1) warns.push("text outside the height (ignore if inside a translated group): \"" + s + "\" at y=" + y + " (height " + H + ")");
}
if (warns.length) console.log("WARN\n- " + warns.join("\n- "));
if (errs.length) { console.log("FAIL\n- " + errs.join("\n- ")); process.exit(1); }
console.log("OK: " + id + " now has " + figs.length + " figures; height " + H);
