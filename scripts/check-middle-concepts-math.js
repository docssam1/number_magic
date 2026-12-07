#!/usr/bin/env node
'use strict';
// |a|-|b|는 일반 산술 파서가 건너뛰므로, 실제 발견한 오개념을 별도로 재현한다.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),w={console};w.window=w;vm.createContext(w);
for(const f of ['engine/rng.js','engine/generators.js','engine/threads/mid.js','engine/threads/mid10.js','engine/threads/middle-strategy.js','data/threads.js','data/courses.js','data/middle-concepts.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),w);
const t=w.NM_THREADS.MD2,lv=t.levels.find(l=>l.id===2);
let negativeFirst=0,positiveFirst=0;
for(let seed=0;seed<4000;seed++){
  const p=w.NM_TGEN[t.gen](lv.params,w.NM_RNG.mulberry32(seed));
  const nums=p.tex.match(/-?\d+/g).map(Number);assert.equal(p.answer,nums[0]+nums[1]);
  if(nums[0]<0)negativeFirst++;else positiveFirst++;
  for(const name of ['steps','solution']){
    const line=p[name][0],m=/^\|(-?\d+)\| - \|(-?\d+)\|/.exec(line.tex);assert(m,line.tex);
    assert.equal(Math.abs(Number(m[1]))-Math.abs(Number(m[2])),line.blank,line.tex);
    assert.equal(line.blank,Math.abs(Math.abs(nums[0])-Math.abs(nums[1])));
    assert.equal(p[name][1].blank,p.answer);
  }
}
assert(negativeFirst&&positiveFirst);
console.log('PASS MD2 different-sign addition: 4,000 problems / 8,000 absolute-value steps; both sign orders.');
const seen=new Set();
for(let seed=0;seed<1000;seed++){
  const p=w.NM_TGEN.md69_proportionGraph({mode:'inverseGraph'},w.NM_RNG.mulberry32(seed));
  const a=p.graph.k;assert.equal(a,p.answer);assert.notEqual(a,0);
  for(const x of [-6,-3,-1,1,3,6]){
    const y=a/x,q=x>0?(y>0?1:4):(y>0?2:3);
    assert((a>0?[1,3]:[2,4]).includes(q));seen.add(q);
  }
}
assert.equal(seen.size,4);
assert(w.NM_MIDDLE_CONCEPTS.MD69.steps.join(' ').includes('제1·3사분면'));
assert(w.NM_MIDDLE_CONCEPTS.MD69.steps.join(' ').includes('제2·4사분면'));
console.log('PASS inverse proportion: 1,000 generated constants / 6,000 points; positive I/III, negative II/IV.');

const signs = new Set();
for(let seed=0;seed<1000;seed++){
  const p=w.NM_TGEN.md4_intMulDiv({mode:'factorDivisor'},w.NM_RNG.mulberry32(seed));
  const [a,b]=p.tex.match(/-?\d+/g).map(Number);
  const [divisor,first]=p.steps[0].tex.match(/\d+/g).map(Number);
  const [second,middle,quotient,answer]=p.steps.map(step=>step.blank);
  assert.equal(first*second,Math.abs(b));
  assert.equal(divisor,Math.abs(b));
  assert.equal(middle,Math.abs(a)/first);
  assert.equal(quotient,middle/second);
  assert.equal(answer,a/b);
  assert.equal(p.answer,answer);
  signs.add(Math.sign(answer));
}
assert.equal(signs.size,2);
console.log('PASS C30 factor the divisor: 1,000 generated questions, both quotient signs.');

let generated=0;
for(let course=29;course<=37;course++){
  for(const session of w.NM_COURSES['C'+course].sessions){
    const core=[...(session.school||[]),...(session.strategy?.practice||[]),...(session.application||[]),...(session.pool||[])];
    for(const d of core){
      assert(w.NM_THREADS[d.t]?.levels.some(level=>level.id===d.lv),'missing core level '+d.t+'@'+d.lv);
      assert(!/^(CH|MX)/.test(d.t||''),'contest type in middle core: '+d.t);
      assert(d.t!=='ML20' && !(d.t==='MD66'&&d.lv===6),'advanced strategy in middle core');
    }
    if(session.test)continue;
    const strategy=session.strategy.practice[0], source=session.strategy.previousPractice[0];
    assert.equal(strategy.count,source.count,'strategy count stays constant');
    assert(!session.school.some(d=>d.t===strategy.t&&d.lv===strategy.lv),'strategy is distinct from the school block');
    if(!strategy.t.startsWith('MS'))continue;
    const params=w.NM_THREADS[strategy.t].levels.find(l=>l.id===strategy.lv).params;
    const unique=new Map();
    for(let seed=0;seed<1024;seed++){
      const p=w.NM_TGEN.middleStrategy(params,w.NM_RNG.mulberry32(seed));
      assert(Number.isInteger(p.answer),p.tex);
      assert(!/NaN|undefined/.test(p.tex));
      assert.equal(p.tex.match(/\\square/g)?.length,1,p.tex);
      const key=JSON.stringify([p.tex,p.graph,p.printPrompt]);
      if(unique.has(key))assert.equal(p.answer,unique.get(key),p.tex);
      unique.set(key,p.answer);
      generated++;
    }
    assert(unique.size>=strategy.count+4,`${strategy.t}@${strategy.lv}: practice plus example and three guided questions`);
    assert(new Set(unique.values()).size>1,`${strategy.t}@${strategy.lv}: the answer should vary`);
  }
}
console.log(`PASS middle strategy: ${generated.toLocaleString('en-US')} samples across 9 courses.`);

for(let seed=0;seed<1024;seed++){
  const gen=lesson=>w.NM_TGEN.middleStrategy({course:36,lesson},w.NM_RNG.mulberry32(seed));
  const product=gen(1),[a,b,base,,offset]=product.tex.match(/\d+/g).map(Number);
  assert.equal((a+b)/2,base);
  assert.equal(b-base,offset);
  assert.equal(a*b,product.answer);
  const equation=gen(10),[shift,square,small]=equation.tex.match(/[-+]?\d+/g).map(Number).filter((_,i)=>i!==1);
  assert.equal((small+shift)**2,square);
  assert.equal((equation.answer+shift)**2,square);
  assert(small<equation.answer,'show the smaller root first');
}
console.log('PASS middle factoring: 1,024 products and 1,024 quadratic equations independently verified.');
