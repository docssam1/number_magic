'use strict';
// Real corrected unit notes and their mathematical models. No auth or learner writes.
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),out=process.env.NM_EDITORIAL_OUT;
const ids=['A-36','C-21','C-22','C-31','H-01','M-39'],box={window:{}};
for(const id of ids)vm.runInNewContext(fs.readFileSync(path.join(root,'data/units',id+'.js'),'utf8'),box);
const U=box.window.NM_UNITS;
for(const lang of ['ko','en','zh']){
 const f=U['C-21'].discover.stages[0];assert(f.desc[lang]&&f.book[lang]);
 assert(!/나눈 어머니|가진 아이|mother|分母是大小|分母是块的大小/.test(JSON.stringify(U['C-21'])));
 assert(/tan.?90/.test(JSON.stringify(U['M-39'].discover)));
 assert(U['M-39'].discover.stages[2].desc[lang]);
}
assert.match(U['A-36'].discover.stages[1].desc.ko,/7\+5=12/);
assert(!/합이 10 이상이면 자연수/.test(U['A-36'].discover.rule.ko));
assert(!/나중에 배울|preview of.*later/i.test(JSON.stringify(U['H-01'].discover.stages[1].book)));
assert(/세\s*걸음/.test(U['H-01'].check.openHint.ko)&&U['H-01'].check.openHint.ko.includes('3÷3=1'),'The multiplier reaches 1 on the third transfer');
const sum=U['C-21'].discover.stages[1].figure;assert.equal(sum.rows[0].parts+sum.rows[1].parts,sum.rows[2].parts);
const diff=U['C-21'].discover.stages[2].figure;assert.equal(diff.rows[0].parts-diff.rows[1].parts,diff.rows[2].parts);
const area=U['C-31'].discover.stages[0].figure;assert.equal(area.selectedCols*area.selectedRows,8);assert.equal(area.cols*area.rows,15);
const division=U['C-31'].discover.stages[1].figure;assert.equal(division.rows[0].parts*9,division.rows[1].parts*8);assert.equal(division.den,12);
for(const st of U['H-01'].discover.stages){const rs=st.figure.rows;assert(rs.every(r=>r[0]*r[1]===rs[0][0]*rs[0][1]));}
console.log('EDITORIAL_MATH_MODELS_OK equal parts, operations, equivalent products and prerequisites');
if(process.argv.includes('--model-only'))process.exit(0);
const {chromium}=require('./lib/playwright');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}let data=fs.readFileSync(f);if(f.endsWith('/app/exam.js'))data=data.toString().replace('window.NM_EXAM = NM_EXAM;','window.NM_EXAM = NM_EXAM;window.__EDITORIAL_QA={graphSvg,noteTextHtml};');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(data);});
(async()=>{let b;await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,report={notes:[],screen:[],errors:[],writes:[]};if(out)fs.mkdirSync(out,{recursive:true});try{
 b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:1200}}),p=await ctx.newPage();
 await ctx.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())){report.writes.push(r.request().url());return r.abort();}return r.request().url().startsWith(base+'/')?r.continue():r.abort();});p.on('pageerror',e=>report.errors.push(e.message));
 await p.goto(base+'/ws.html?c=C14&r=1&auto=0');await p.waitForFunction(()=>window.NM_WS_READY===true);
 for(const id of ids)if(!await p.evaluate(id=>!!NM_UNITS[id],id))await p.addScriptTag({url:base+'/data/units/'+id+'.js'});
 await p.emulateMedia({media:'print'});await p.addStyleTag({content:'html,body,.nm-print-sheet{width:190mm!important}'});
 for(const lang of ['ko','en','zh'])for(const id of ids){
  await p.evaluate(({lang,id})=>{document.documentElement.lang=lang;NM_EXAM.renderPrintMulti([{magicUnit:id,seed:'editorial',grade:6,writeBig:false}], 'EDITORIAL', {mixed:20,cover:{courseNum:14,assignedCourseKeys:['C14'],courseTitle:NM_UNITS[id].title[lang],studyDays:1}});},{lang,id});
  await p.evaluate(()=>window.NM_LAST_PRINT_READY);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);
  const d=await p.evaluate(()=>{const s=document.querySelector('.nm-print-sheet'),notes=[...s.querySelectorAll('.nm-w2-page-magic')];return {pages:notes.length,checks:[...s.querySelectorAll('.nm-mn-fill[data-check-index]')].map(e=>+e.dataset.checkIndex),models:s.querySelectorAll('.nm-note-model').length,texErrors:s.querySelectorAll('.katex-error,[mathcolor="#cc0000"]').length,rawHeadFraction:[...s.querySelectorAll('.nm-mn-head,.nm-mzs-sub,.nm-mn-tag')].some(e=>[...e.childNodes].some(n=>n.nodeType===3&&/\d+\/\d+/.test(n.textContent))),overflow:notes.filter(e=>e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3).map(e=>({cls:e.className,y:e.scrollHeight-e.clientHeight,x:e.scrollWidth-e.clientWidth})),bars:[...s.querySelectorAll('.nm-fraction-strip')].map(e=>({figure:[...s.querySelectorAll('.nm-note-model')].indexOf(e.closest('.nm-note-model')),den:+e.dataset.denominator,n:+e.dataset.numerator,cells:e.children.length,shaded:e.querySelectorAll('.is-shaded').length,width:e.getBoundingClientRect().width})),area:[...s.querySelectorAll('.nm-fraction-area')].map(e=>({cells:e.children.length,overlap:e.querySelectorAll('.is-overlap').length})),text:notes.map(e=>e.innerText).join('\n')}});
  assert(d.pages>0,id+' missing note pages');assert.deepEqual(d.overflow,[],id+' '+lang+' A4');assert.equal(d.texErrors,0,id+' '+lang+' math');assert(!d.rawHeadFraction,id+' heading fractions');
  if(['C-21','C-22','C-31','H-01'].includes(id)){assert(d.models>0,id+' missing model');assert.deepEqual([...d.checks].sort((a,b)=>a-b),[0,1],'Keep both original checks exactly once');}
  for(const bar of d.bars){assert.equal(bar.cells,bar.den);assert.equal(bar.shaded,bar.n);}for(const a of d.area){assert.equal(a.cells,15);assert.equal(a.overlap,8);}
  for(const fig of new Set(d.bars.map(b=>b.figure))){const ws=d.bars.filter(b=>b.figure===fig).map(b=>b.width);assert(Math.max(...ws)-Math.min(...ws)<1,'Bars in one example must use the same whole');}
  const spacing=await p.evaluate(()=>{const center=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2;};return {overlap:[...document.querySelectorAll('.nm-illustrated-note .nm-mn-body')].flatMap(b=>[...b.children].slice(1).filter(e=>e.previousElementSibling.getBoundingClientRect().bottom>e.getBoundingClientRect().top+1).map(e=>e.className)),misaligned:[...document.querySelectorAll('.nm-transfer-change')].filter(e=>{const row=e.previousElementSibling;return Math.abs(center(e.children[0])-center(row.children[0]))>1||Math.abs(center(e.children[1])-center(row.children[2]))>1;}).length};});
  assert.deepEqual(spacing.overlap,[],id+' '+lang+' spacing overlap');assert.equal(spacing.misaligned,0,id+' transfer labels align with their factors');
  if(id==='M-39')assert(lang==='ko'?/정의되지/.test(d.text):lang==='en'?/undefined|not defined/.test(d.text):/无定义/.test(d.text));
  assert(!/교과서 말|나눈 어머니|가진 아이/.test(d.text));report.notes.push({id,lang,...d,text:undefined});
  if(out&&lang==='ko'&&['C-21','C-31','M-39','H-01'].includes(id))for(let i=0;i<await p.locator('.nm-w2-page-magic').count();i++)await p.locator('.nm-w2-page-magic').nth(i).screenshot({path:path.join(out,id+'-'+(i+1)+'.png')});
 }
 const check=await p.evaluate(()=>{
  const Q=__EDITORIAL_QA,g=Q.graphSvg({kind:'linear',m:1,b:0,xr:[-2,2],yr:[-2,2],pts:[[1,1],[-1,-1,{open:true}]]}),host=document.createElement('div');host.innerHTML=g;document.body.append(host);
  const points=[...host.querySelectorAll('.nm-gp-pt')].map(e=>({kind:e.dataset.pointKind,fill:getComputedStyle(e).fill}));host.remove();
  return {points,intro:NM_EXAM.mathTipHtml('DV8',undefined,1),later:NM_EXAM.mathTipHtml('DV8',undefined,3),fractions:Q.noteTextHtml('1/2와 √2/2, 1/√2'),main:NM_EXAM.noteModelHtml(NM_UNITS['C-31'].discover.stages[0].figure,'ko')};
 });
 assert.equal(check.intro,'');assert(check.later.includes('36')&&!check.later.includes('√'));assert.deepEqual(check.points,[{kind:'closed',fill:'rgb(0, 0, 0)'},{kind:'open',fill:'rgb(255, 255, 255)'}]);assert.equal((check.fractions.match(/data-tex=/g)||[]).length,3);assert(check.main.includes('data-area-overlap="8"'));
 await p.emulateMedia({media:'screen'});
 for(const width of [390,1100]){
  await p.setViewportSize({width,height:1000});await p.evaluate(()=>{document.querySelector('.nm-print-sheet')?.remove();document.documentElement.style.width='';document.body.style.width='';document.getElementById('editorial-screen')?.remove();const h=document.createElement('div');h.id='editorial-screen';h.style.cssText='width:calc(100vw - 32px);max-width:660px;margin:16px;';for(const id of ['C-21','C-31','H-01'])for(const st of NM_UNITS[id].discover.stages)if(st.figure)h.insertAdjacentHTML('beforeend',NM_EXAM.noteModelHtml(st.figure,'ko'));document.body.append(h);h.querySelectorAll('[data-tex]').forEach(e=>katex.render(e.dataset.tex,e,{throwOnError:true}));});
  const bad=await p.locator('#editorial-screen .nm-note-model').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>e.dataset.noteModel));assert.deepEqual(bad,[],width+' model screen');report.screen.push({width,overflow:bad.length});
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.writes,[]);console.log('EDITORIAL_BROWSER_OK '+JSON.stringify({notes:report.notes.length,screen:report.screen,graphPoints:check.points,errors:0,writes:0}));
 }finally{if(out)fs.writeFileSync(path.join(out,'editorial-corrections.json'),JSON.stringify(report,null,2));if(b)await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
