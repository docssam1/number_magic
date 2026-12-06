#!/usr/bin/env node
/* about.html의 유닛·유형·레벨 통계가 실데이터와 일치하는지 검사.
   리디자인 §6-5의 교훈: 하드코딩 숫자는 콘텐츠가 자라면 조용히 썩는다 —
   실제로 159/424로 적힌 채 배포돼 있었다(실데이터 180/492). 재발 방지용. */
'use strict';
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
global.window={};
for(const f of fs.readdirSync(path.join(ROOT,'data/units')).filter(f=>f.endsWith('.js'))){
  try{ new Function('window',fs.readFileSync(path.join(ROOT,'data/units',f),'utf8'))(window); }catch(e){}
}
new Function('window',fs.readFileSync(path.join(ROOT,'data/threads.js'),'utf8'))(window);
for(const g of ['1-3','4-6','7-9','10-12','13-15']) new Function('window',fs.readFileSync(path.join(ROOT,'data/g1/'+g+'-threads.js'),'utf8'))(window);  /* 브라우저는 index.html 이 이어 싣는다 */
new Function('window',fs.readFileSync(path.join(ROOT,'data/courses.js'),'utf8'))(window);
const units=Object.keys(window.NM_UNITS||{}).length;
const threads=Object.keys(window.NM_THREADS||{}).length;
let levels=0; for(const t of Object.values(window.NM_THREADS||{})) levels+=(t.levels||[]).length;

const about=fs.readFileSync(path.join(ROOT,'about.html'),'utf8');
const nums=[...about.matchAll(/<span class="stat-num">(\d+)<\/span><span class="stat-cap" data-i18n="stat(Units|Threads|Levels)"/g)]
  .reduce((o,m)=>(o[m[2]]=+m[1],o),{});
const want={Units:units,Threads:threads,Levels:levels};
let fail=0;
for(const k of ['Units','Threads','Levels']){
  const ok=nums[k]===want[k];
  if(!ok)fail++;
  console.log((ok?'✓':'✗')+' '+k+': about='+nums[k]+' 실데이터='+want[k]);
}
const landing=fs.readFileSync(path.join(ROOT,'landing.html'),'utf8');
const landingFacts=[
  '<span><b>'+units+'</b><span data-i18n="pUnits">유닛</span></span>',
  '<span><b>'+threads+'</b><span data-i18n="pThreads">유형</span></span>',
  '유닛 '+units+' · 과정 74 · 유형 '+threads,
  units+' units · 74 courses · '+threads+' types',
  '单元'+units+' · 课程74 · 类型'+threads
];
landingFacts.forEach((fact,i)=>{
  const ok=landing.includes(fact);
  if(!ok)fail++;
  console.log((ok?'✓':'✗')+' landing metric '+(i+1)+': '+(ok?'matches live data':'missing or stale'));
});
process.exit(fail?1:0);
