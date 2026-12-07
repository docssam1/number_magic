#!/usr/bin/env node
'use strict';
/* Regression coverage for grade-aligned strategy placement and worksheet keys. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),w={console};
w.window=w;
vm.createContext(w);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<!--[\s\S]*?-->/g,'');
for(const tag of index.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/g)){
  const file=tag[1].split('?')[0];
  if(!/^(engine|data)\//.test(file))continue;
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),w,{filename:file});
  if(file==='data/high-pacing.js')break;
}
const courses=w.NM_COURSES, threads=w.NM_THREADS, generators=w.NM_TGEN;
const count=d=>d.count||d.n;
const pin=d=>d.t+'@'+d.lv;
let primary=0,high=0;
const capacities=new Map();
for(const course of Object.values(courses)){
  if(!course.previousOuter)continue;
  assert.equal(course.sessions.length,course.previousOuter.length);
  for(const [i,s] of course.sessions.entries()){
    const old=course.previousOuter[i];
    if(s.test){
      assert.equal(s.pool.reduce((n,d)=>n+d.n,0),old.pool.reduce((n,d)=>n+d.n,0));
      continue;
    }
    assert.equal(s.minutes,old.minutes);
    assert.equal(s.baseMinutes,old.baseMinutes);
    assert.equal(Number(Boolean(s.test)),Number(Boolean(old.test)));
    const items=[...(s.strategy?.practice||[]),...s.school];
    const oldItems=[...(old.strategy?.practice||[]),...old.school];
    assert.deepEqual(items.map(count),oldItems.map(count));
    if(s.strategy.practice.length && pin(s.strategy.practice[0])!==pin(old.strategy.practice[0])){
      assert(!s.school.some(d=>pin(d)===pin(s.strategy.practice[0])));
      primary++;
    }
    high+=s.school.filter(d=>d.highStrategy).length;
    for(const d of items)if(/^EP1$|^HP1$/.test(d.t)){
      const key=pin(d);
      capacities.set(key,Math.max(capacities.get(key)||0,count(d)));
    }
  }
}
assert.equal(courses.C4.sessions.slice(0,-1).filter(s=>s.strategy.practice[0].t==='EP1').length,8);
assert(courses.C48.sessions[0].school.some(d=>pin(d)==='HP1@48'));
assert(courses.C48.previousOuter[0].school.some(d=>d.t==='MD113'));
assert.equal(courses.C71.sessions.flatMap(s=>s.school||[]).some(d=>d.t==='MD149'||d.t==='MD150'),false);
let samples=0;
for(const name of ['EP1','HP1']){
  const thread=threads[name];
  for(const level of thread.levels){
    const used=new Map(), answers=new Set();
    const key=name+'@'+level.id;
    assert(capacities.has(key),key+' is used by a lesson');
    for(let seed=0;seed<2048;seed++){
      const p=generators[thread.gen](level.params,w.NM_RNG.mulberry32(seed));
      assert(Number.isInteger(p.answer),p.tex);
      assert(!/NaN|undefined/.test(JSON.stringify(p)));
      assert.equal(p.tex.match(/\\square/g)?.length,1,p.tex);
      if(used.has(p.tex))assert.equal(used.get(p.tex),p.answer,p.tex);
      used.set(p.tex,p.answer);
      answers.add(p.answer);
      if(name==='HP1'&&level.id===48){
        const [a,b,,, ,v,,u]=p.tex.match(/\d+/g).map(Number);
        assert.equal(p.answer,a*v+b*u,'row 1 times column 2');
      }
      if(name==='EP1'&&level.id===13){
        const [dividend,divisor,quotient]=p.tex.match(/\d+/g).map(Number);
        assert.equal(dividend,divisor*quotient+p.answer);
        assert(p.answer>0&&p.answer<divisor);
      }
      samples++;
    }
    assert(answers.size>1,key+' has varied answers');
    assert(used.size>=capacities.get(key)+4,key+' has enough variants for practice plus teaching');
  }
}
console.log('LESSON_STRATEGY_OK '+JSON.stringify({primary,high,samples}));
