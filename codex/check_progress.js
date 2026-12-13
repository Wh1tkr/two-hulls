// Run with node codex/check_progress.js. Exercise real app code with isolated, in-memory copies.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const key = "twohulls.v1";
const raw = JSON.stringify({done:{m1l1:1},log:"damaged"});
const store = new Map([[key, raw], [key+".pending.second", JSON.stringify({done:{m1l2:1},log:[]})]]);
const fields = {"#logForm":{dataset:{}}, "#impIn":{}, "#impMsg":{}, "#gl":{addEventListener(){}}};
const scope = vm.createContext({
  window: {addEventListener() {}, createVideoSchool(){}, createReviewLab(){}},
  document: {querySelector: selector => fields[selector], addEventListener(){}},
  navigator:{}, crypto:require("node:crypto").webcrypto,
  localStorage:{
    get length(){return store.size;}, key:i=>Array.from(store.keys())[i],
    getItem:k=>store.get(k) ?? null, setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k)
  }
});
for (const file of ["content.js","quizzes.js","photos.js"]) vm.runInContext(read(file),scope);
const src = read("app.js");
const boot = src.indexOf("  const theme=readAid(");
assert(boot > 0, "Update boot marker in test");
vm.runInContext(src.slice(0,boot) + `
  render = function () {};
  window.test = {get state(){return state;}, normalize, merge, setAsideDamaged, actions, ui};
})();`, scope);
const app = scope.window.test;
assert(app.state.done.m1l1 && app.state.done.m1l2);
app.setAsideDamaged();
assert([...store].some(([k,v])=>k.startsWith("twohulls.bad.") && v===raw));
assert(store.has(key+".pending.second"));

const backup = {v:1,done:{m1l3:1},log:[{id:"trip",date:"2024-02-29",nm:10,note:"keep"}]};
function load(data) {
  fields["#impIn"].value=JSON.stringify(data);
  fields["#impMsg"].textContent="";
  app.actions.importProgress();
  return fields["#impMsg"].textContent;
}
assert.match(load(backup),/Combined/);
assert(app.state.done.m1l1 && app.state.done.m1l2 && app.state.done.m1l3);
assert.equal(app.state.v,2);
const saved=JSON.stringify(app.state);
for(const bad of [
  {gone:[]}, {berthIds:"oops"}, {t:[]}, {lq:{m1l1:4}}, {v:3},
  ...[{date:"2025-02-29"}, {date:"2024-02-30"}, {date:"9999-01-01"}, {note:42,editedAt:5},
      {nm:-1}, {qualDays:3,days:1}, {lwl:12,loa:11}, {ft:{note:3},editedAt:1}].map(fields=>({log:[{...backup.log[0],...fields}]}))
]) {
  assert.match(load({...backup,...bad}),/Invalid|not a progress|unreadable date/);
  assert.equal(JSON.stringify(app.state),saved);
}
fields["#logForm"].dataset.dirty="1";
assert.match(load(backup),/Finish/);
delete fields["#logForm"].dataset.dirty;
app.ui.editLog="trip";
assert.match(load(backup),/Finish/);
app.ui.editLog=null;
assert.equal(JSON.stringify(app.state),saved);

const a=app.normalize({log:[{id:"trip",note:"new",nm:10,editedAt:3,ft:{note:3}}],
  done:{m1l1:1},t:{"done:m1l1":2},lq:{m1l1:3},berthIds:{one:1}});
const b=app.normalize({log:[{id:"trip",note:"old",nm:12,editedAt:4,ft:{nm:4}}],
  t:{"done:m1l1":3},lq:{m1l1:1},berthIds:{one:1,two:1}});
for (const result of [app.merge(a,b),app.merge(b,a)]) {
  assert.equal(result.done.m1l1,undefined);
  assert.equal(result.log[0].nm,12);
  assert.equal(result.log[0].note,"new");
  assert.equal(result.lq.m1l1,3);
  assert.equal(Object.keys(result.berthIds).length,2);
  assert.equal(app.merge(result,app.normalize({gone:{trip:5}})).log.length,0);
}
console.log("Passed progress migration, damaged-copy preservation, import rejection, draft protection and device merges.");
