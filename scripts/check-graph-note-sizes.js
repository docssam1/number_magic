'use strict';
// Real graph concept pages at normal/large/extra-large type, without account or server writes.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('./lib/playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.NM_GRAPH_NOTE_ARTIFACTS;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch(),report={cases:[],errors:[],writes:[]};
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const p=await b.newPage({viewport:{width:1100,height:1100}});
    await p.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())){report.writes.push(r.request().url());return r.abort();}return r.request().url().startsWith(base+'/')?r.continue():r.abort();});
    p.on('pageerror',e=>report.errors.push(e.message));
    await p.goto(base+'/number_magic/ws.html?c=C60&r=1&auto=0');await p.waitForFunction(()=>window.NM_WS_READY===true);
    for(const id of ['M-136','M-137','M-138','M-139'])if(!await p.evaluate(id=>!!NM_UNITS[id],id))await p.addScriptTag({url:base+'/number_magic/data/units/'+id+'.js'});
    await p.emulateMedia({media:'print'});await p.addStyleTag({content:'html,body,.nm-print-sheet{width:190mm!important}'});
    for(const lang of ['ko','en','zh'])for(const size of ['m','l','xl'])for(const id of ['M-136','M-137','M-138','M-139']){
      await p.evaluate(({lang,size,id})=>{document.documentElement.lang=lang;localStorage.setItem('nm_ws_fontsize',size);NM_EXAM.renderPrintMulti([{magicUnit:id,seed:'graph-note-size',grade:10,schoolTier:'high',compactHigh:true}], 'GRAPH', {mixed:12,compactHigh:true,cover:{compactHigh:true,courseNum:60,assignedCourseKeys:['C60'],courseTitle:NM_UNITS[id].title[lang],studyDays:1}});},{lang,size,id});
      await p.evaluate(()=>NM_LAST_PRINT_READY);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(30);
      const d=await p.evaluate(()=>{const s=document.querySelector('.nm-print-sheet'),pages=[...s.querySelectorAll('.nm-w2-page-magic')];const svg=s.querySelector('.nm-mn-graph svg'),stroke=cls=>parseFloat(getComputedStyle(svg.querySelector(cls)).strokeWidth);return{ink:{vectorEffect:getComputedStyle(svg.querySelector('.nm-gp-curve')).vectorEffect,grid:stroke('.nm-gp-grid'),axis:stroke('.nm-gp-axis'),curve:stroke('.nm-gp-curve'),asymptote:stroke('.nm-gp-asymptote'),pointToCell:Math.max(0,...[...svg.querySelectorAll('.nm-gp-pt')].map(e=>(2*e.r.baseVal.value+parseFloat(getComputedStyle(e).strokeWidth))/10))},pages:pages.length,stages:s.querySelectorAll('.nm-mn-stage').length,graphs:s.querySelectorAll('.nm-mn-graph svg').length,fills:s.querySelectorAll('.nm-mn-fill').length,bad:pages.filter(e=>e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3).map(e=>({x:e.scrollWidth-e.clientWidth,y:e.scrollHeight-e.clientHeight})),mathErrors:s.querySelectorAll('.katex-error,[mathcolor="#cc0000"]').length,zoom:[...s.querySelectorAll('.nm-mn-stages')].map(e=>Number(e.style.zoom||1))};});
      const foundation=lang==='ko'&&!!(await p.evaluate(id=>window.NM_HIGH_FOUNDATIONS?.get(id),id));const extra=foundation?(size==='xl'||['M-136','M-138'].includes(id)&&size==='l'?2:1):0;assert.equal(d.pages,(size==='m'?2:3)+extra);assert.equal(d.stages,3);assert.equal(d.fills,await p.evaluate(id=>Math.min(3,NM_UNITS[id].check.fills.length),id));assert(d.graphs>0);assert.deepEqual(d.bad,[],JSON.stringify({lang,size,id,...d}));assert.equal(d.mathErrors,0);assert.equal(d.ink.vectorEffect,'non-scaling-stroke');assert(d.ink.grid<d.ink.axis&&d.ink.axis<d.ink.curve,'Graph stroke hierarchy');assert(d.ink.curve/10<.12&&d.ink.pointToCell<.45,'Graph ink must not obscure grid cells');assert(d.ink.asymptote<d.ink.curve);
      report.cases.push({lang,size,id,...d});
      if(out&&id==='M-136'&&lang==='ko'&&size==='xl')await p.locator('.nm-w2-page-magic').nth(1).screenshot({path:path.join(out,'M-136-xl.png')});
    }
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.writes,[]);console.log('GRAPH_NOTE_SIZES_OK '+JSON.stringify({cases:report.cases.length,stages:3,overflow:0,mathErrors:0,writes:0}));
  }finally{if(out)fs.writeFileSync(path.join(out,'graph-note-sizes.json'),JSON.stringify(report,null,2));await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
