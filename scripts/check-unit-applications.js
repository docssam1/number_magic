'use strict';
// The renderer is exposed only in the local browser test; deployed scripts are untouched.
process.chdir(require('path').resolve(__dirname,'..'));
const {chromium}=require('./lib/playwright');
(async()=>{const b=await chromium.launch({headless:true});try{
const fs=require('fs'),path=require('path');const p=await b.newPage({viewport:{width:820,height:1080}});let errs=[];p.on("pageerror",e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+r.url().split('?')[0])});
await p.route("**/*",r=>{let url=new URL(r.request().url());if(url.origin!=='http://localhost')return r.abort();const f=path.resolve('.'+decodeURIComponent(url.pathname));return f.startsWith(process.cwd()+'/')&&fs.existsSync(f)?f.endsWith('app/exam.js')?r.fulfill({contentType:'application/javascript',body:fs.readFileSync(f,'utf8').replace("const NM_EXAM = {","const NM_EXAM = {renderRoundPages,") }):r.fulfill({path:f}):r.fulfill({status:404,body:'missing'})});

await p.goto('http://localhost/ws.html?auto=0&l=ko&c=C17&r=1');
const report=await p.evaluate(()=>{
let total=0,n=0,missing=[],bad=[],delta=[],high=[],t=0,used={};
for(const [key,c] of Object.entries(NM_COURSES)){
 const lessons=c.studyPlan?.lessons;
 (lessons||c.sessions).forEach((s,i)=>{
 const opts={k:1,standard:true,compactHigh:!!lessons,lesson:lessons?i:undefined,startSession:lessons?null:i+1,sessionIdx:lessons?s.startSession-1:i,cad:'w1'};
 try{
 const wk=NM_EXAM.weeklyEnvelope(c,key,'2026-W50',opts);if(!wk)return;total++;
 const old=NM_EXAM.weeklyEnvelope({...c,sessions:c.previousApplications||c.sessions},key,'2026-W50',opts);
 const count=w=>w.items.reduce((v,it)=>v+(it.count||it.n||0),0);
 if(count(wk)!==count(old))delta.push([key,i+1,count(wk),count(old)]);
 if(wk.cover.compactHigh&&!wk.cover.compactMiddle){
 const x=NM_EXAM.coreHighWorksheet(wk),y=NM_EXAM.coreHighWorksheet(old);
 if(count(x)!==count(y))high.push([key,i+1,count(x),count(y)]);
 }
 let seen=new Set();
 for(let it of wk.items){
 if(!it.optionalWord&&!/^WP1[1-5]$/.test(it.thread)&&it.role!=='application'&&!it.topicName?.startsWith('적용 · ')&&it.kind!=='drawing')continue;n++;
 try{
 let out=NM_EXAM.renderRoundPages(it,{count:it.count||it.n,roundNo:1,name:'',exclude:seen,mixed:true});
 if(!out?.problems?.length||((it.optionalWord||/^WP/.test(it.thread))&&!out.problems.some(p=>p.word)))missing.push([key,i+1,it.thread]);
 else {t+=out.problems.length;used[it.thread]=(used[it.thread]||0)+1}
 }catch(e){bad.push([key,i+1,it.thread,e.message.slice(0,80)])}
 }
 }catch(e){bad.push([key,i+1,e.message.slice(0,80)])}
 });
}
for(const t of ['WP13','WP14','WP15']){
 const th=NM_THREADS[t];
 for(const level of th.levels){
   const {course,round}=level.params;
   const target=NM_COURSES['C'+course].sessions[round-1];
   if(!target.application.some(d=>d.t===t&&d.lv===level.id))missing.push([t,level.id]);
   for(let seed=0;seed<256;seed++){
     const p=NM_TGEN[th.gen](level.params,NM_RNG.mulberry32(seed));
     if(!Number.isSafeInteger(p.answer)||p.answer!==p.wp.correct||p.answer!==p.solution[0].blank||
       ['ko','en','zh'].some(lang=>!p.word[lang]||/NaN|Infinity|undefined/.test(p.word[lang])))bad.push([t,level.id,seed]);
   }
 }
}
return {total,n,t,used,bad,delta,high,missing};
});
const assert=require('node:assert/strict');
for(const field of ['bad','missing','delta','high'])assert.deepEqual(report[field],[],field);
assert.equal(report.used.WP15,36);
assert.equal(report.total,362);
assert.deepEqual(errs,[]);
console.log('APPLICATIONS_OK',report.total,report.n,report.t);
}finally{await b.close()}})()
