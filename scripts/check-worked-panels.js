// Render the new teaching panels at actual A4 width, without account or network access.
'use strict';
const {chromium}=require('./lib/playwright');
const {serve}=require('./showreel/lib');
const assert=require('node:assert/strict');
(async()=>{
 const {base,server}=await serve();
 let browser;
 try {
  browser=await chromium.launch();
  const p=await browser.newPage({serviceWorkers:'block'});
  await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(()=>window.NM_NO_AUTOPRINT=true);
  await p.goto(base+'/number_magic/drill.html');
  await p.emulateMedia({media:'print'});
  await p.addStyleTag({content:'html,body,.nm-print-sheet{width:190mm!important}'});
  const targets=await p.evaluate(()=>Object.entries(NM_THREADS).flatMap(([thread,t])=>
   t.levels.filter(l=>NM_MIDDLE_CONCEPTS[thread]||(!NM_CONCEPT_VISUALS.html(thread,l.id,'ko')&&(NM_ELEM_MODELS.html(thread,l.id)||NM_PLACE_MODEL(thread,l.id))))
    .map(l=>({thread,level:l.id,mid:!!NM_MIDDLE_CONCEPTS[thread]}))));
  const failures=[];
  let sets=0;
  for(const cfg of targets)for(const size of ['m','xl']){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(cfg.thread))continue;
   const bad=await p.evaluate(async({cfg,size})=>{
    localStorage.setItem('nm_ws_fontsize',size);
    const render=()=>{NM_EXAM.renderPrintMulti([{...cfg,count:10,seed:'panel-proof'}],'PANEL',{mixed:true});return document.querySelector('.nm-print-sheet')};
    const scored=s=>JSON.stringify(['.nm-w2-item','.nm-ak-item'].map(sel=>[...s.querySelectorAll(sel)].map(e=>e.textContent)));
    const bad=[];
    let old;
    if(size==='m'){
     const [models,place,middle]=[NM_ELEM_MODELS,NM_PLACE_MODEL,NM_MIDDLE_CONCEPTS];
     window.NM_ELEM_MODELS=window.NM_PLACE_MODEL=null;
     if(cfg.mid)window.NM_MIDDLE_CONCEPTS={...middle,[cfg.thread]:{...middle[cfg.thread],worked:null,levelExamples:null}};
     old=scored(render());
     Object.assign(window,{NM_ELEM_MODELS:models,NM_PLACE_MODEL:place,NM_MIDDLE_CONCEPTS:middle});
    }
    const s=render();await document.fonts.ready;await new Promise(requestAnimationFrame);
    if(old&&scored(s)!==old)bad.push('content changed');
    if(cfg.mid?s.querySelectorAll('.nm-line-math .katex').length!==3:!s.querySelector('[data-model]'))bad.push('missing');
    if(s.querySelector('.katex-error'))bad.push('invalid math');
    for(const e of s.querySelectorAll('.nm-w2-page,.nm-w2-item,.nm-elem-model,.nm-place>div,.nm-line-math,.nm-line-reason,.nm-w2-guide-item')){
     if(e.scrollWidth>e.clientWidth+4||e.scrollHeight>e.clientHeight+5)bad.push((e.closest('.nm-w2-page')?.querySelector('.nm-w2-concept')?'teach ':'other ')+e.className+' '+(e.scrollWidth-e.clientWidth)+'x'+(e.scrollHeight-e.clientHeight));
    }
    return [...new Set(bad)];
   },{cfg,size});
   sets++;
   if(bad.length)failures.push([cfg.thread,cfg.level,size,bad]);
   if(size==='m'&&process.env.PROOF&&['AD6:5','MD64:1','FR2:1','ML3:2'].includes(cfg.thread+':'+cfg.level))
    await p.locator('.nm-w2-concept').first().screenshot({path:process.env.PROOF+'/'+cfg.thread+'.png'});
  }
  console.log(JSON.stringify({elem:targets.filter(t=>!t.mid).length,mid:targets.filter(t=>t.mid).length,sets,failures}));
  assert(sets&&failures.length===0);
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
