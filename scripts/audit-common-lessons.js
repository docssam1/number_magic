// Read-only Korean common-book audit. Optional BASELINE=<git SHA> serves prior lesson data.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const {serve}=require('./showreel/lib'),{chromium}=require('./lib/playwright');
const baseRef=process.env.BASELINE;
const src=file=>baseRef?execFileSync('git',['show',baseRef+':number_magic/'+file],{maxBuffer:10000000}).toString():fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const marker='const roundsHtml = stampPg(';
const exam=src('app/exam.js').replace('guidedProblems: guided.problems, pageSizes:', 'auditSkip:noTeach, guidedProblems: guided.problems, pageSizes:').replace(marker,`
  window.__audit=rounds.filter(r=>r.thread).map(r=>({
    id:r.thread+'@'+r.level,code:r.code,scored:r.problems,first:r.problems[0]?.tex,
    skip:r.auditSkip??!!r.__redo?.item?.noTeach,draw:r.drawing,word:!!r.__redo?.item?.wordType,guide:r.guidedProblems.length,
    example:r.html.includes('class="nm-w2-example'),panel:r.html.includes('class="nm-w2-concept'),
    steps:/nm-w2-ex-steps|data-worked-|nm-elem-model|nm-mid-worked|nm-visual-model|nm-explain-how/.test(r.html)
  }));
  `+marker);
(async()=>{
 const {server,base}=await serve();
 const b=await chromium.launch();
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:900,height:1100}});
 const files={'app/exam.js':exam};
 if(baseRef)for(const file of ['ws.html','app/word-frames-decimal.js','data/units/C-23.js','data/elementary-models.js','data/threads.js','data/middle-concepts.js','data/concept-visuals.js','engine/threads/mid9.js','engine/threads/mid10.js','data/drill-topics.js'])files[file]=src(file);
 await p.route('**/*',r=>{
   const url=new URL(r.request().url()),file=url.pathname.slice('/number_magic/'.length);
   if(url.origin!==base)return r.abort();
   return files[file]?r.fulfill({body:files[file],contentType:file.endsWith('html')?'text/html; charset=utf-8':'application/javascript'}):r.continue();
 });
 for(let c=1;c<=37;c++){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(c)))continue;
   await p.goto(base+'/number_magic/ws.html?c=C'+c+'&r=1&auto=0&l=ko&w=2026-W43');
   await p.waitForFunction(()=>window.NM_WS_READY===true);
   await p.emulateMedia({media:'print'});
   await p.addStyleTag({content:'html,body,.nm-print-sheet{width:190mm!important}'});
   const count=await p.evaluate(c=>{const cr=NM_COURSES['C'+c];return (cr.studyPlan?.lessons||cr.sessions).length},c);
   for(let r=1;r<=count;r++){
    const result=await p.evaluate(async({c,r})=>{
     const course=NM_COURSES['C'+c],lessons=course.studyPlan?.lessons;
     const w=NM_EXAM.weeklyEnvelope(course,'C'+c,'2026-W43',{k:1,name:'',cad:'w1',standard:true,compactHigh:!!lessons,lesson:lessons?r-1:undefined,startSession:lessons?null:r,sessionIdx:lessons?lessons[r-1].startSession-1:r-1});
     NM_EXAM.renderPrintMulti(w.items,w.wsId,{mixed:20,cover:w.cover,units:w.units,courseSessions:w.courseSessions});
     await document.fonts.ready;await new Promise(requestAnimationFrame);
     const s=document.querySelector('.nm-print-sheet');
     const errors=[...s.querySelectorAll('.katex-error')].map(e=>e.textContent);
     const overflow=[...s.querySelectorAll('.nm-w2-page,.nm-w2-example,.nm-w2-item,.nm-w2-guide-item,.nm-elem-model,.nm-line-math')].filter(e=>e.scrollWidth>e.clientWidth+4||e.scrollHeight>e.clientHeight+5).map(e=>[e.closest('.nm-w2-page')?.dataset.wsTopic,e.className,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
     return {c,r,errors,overflow,sections:window.__audit,answers:[...s.querySelectorAll('.nm-ak-item,.nm-draw-key-item')].map(e=>e.textContent)};
    },{c,r});
    const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
    result.answers=digest(result.answers);
    for(const sec of result.sections){sec.n=sec.scored.length;sec.math=digest(sec.scored.map(p=>[p.tex,p.answer,p.wordAnswerTex,p.graph,p.steps]));sec.scored=digest(sec.scored.map(({prompt,...problem})=>problem))}
    if(!baseRef && (!result.sections.length || result.errors.length || result.overflow.length ||
        result.sections.some(s=>!s.skip && !s.draw && !s.example))) process.exitCode=1;
    console.log(JSON.stringify(result));
   }
 }
 }finally{await b.close(); server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
