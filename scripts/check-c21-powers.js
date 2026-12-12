'use strict';
// Compare the current paper with the edition kept for previously printed QR codes.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const w = {console};
w.window = w;
vm.createContext(w);
const html = fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<!--[\s\S]*?-->/g,'');
for(const tag of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/g)){
  const file = tag[1].split('?')[0];
  if(!/^(engine|data)\//.test(file)) continue;
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),w,{filename:file});
  if(file==='data/high-pacing.js') break;
}
const c = w.NM_COURSES.C21;
assert.equal(c.sessions.length,c.previousWordSessions.length);
for(const [i,s] of c.sessions.entries()){
  const old = c.previousWordSessions[i];
  if(s.test){ assert.deepEqual(s.pool,old.pool); continue; }
  assert.deepEqual(s.drills,old.drills);
  assert.equal(s.minutes,old.minutes);
  assert.equal(s.application[0].t,'WP12');
  assert.notEqual(old.application[0].t,'WP12');
  assert.equal(s.application[0].n,old.application[0].n);
}
const modes = new Set(), variants = new Set();
for(let seed=0;seed<2048;seed++){
  const item = w.NM_TGEN[w.NM_THREADS.WP12.gen]({},w.NM_RNG.mulberry32(seed));
  const side = Number(item.word.ko.match(/[0-9]+/)[0]);
  assert.equal(item.answer,side**(item.wp.mode==='nested'?3:2),item.prompt.ko);
  assert.equal(item.solution.at(-1).blank,item.answer);
  for(const lang of ['ko','en','zh']){
    assert.equal(item.prompt[lang].match(/[?？]/g)?.length,1,item.prompt[lang]);
    assert.doesNotMatch(item.prompt[lang]+item.answerNote[lang],/undefined|NaN|\\text/);
  }
  variants.add(item.prompt.ko);
  modes.add(item.wp.mode);
}
assert.equal(modes.size,3);
assert(variants.size>=31);
console.log('C21 OK',variants.size,'variants, 2048 seeds');
