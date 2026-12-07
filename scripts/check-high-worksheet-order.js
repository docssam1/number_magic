// Real Korean common worksheets. Use --core to check the default shorter book.
// Use --baseline=<git ref> to compare the full book's problems, answers and seeds.
// No account, external request or production test hooks are needed.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {chromium} = require('./lib/playwright');
const {serve} = require('./showreel/lib');

const root = path.resolve(__dirname, '../..');
const baseline = process.argv.find(a => a.startsWith('--baseline='))?.slice(11);
const core = process.argv.includes('--core');
assert(!(core && baseline), 'Run snapshot parity on the full practice edition');
const selected = process.argv.slice(2).filter(a => /^C\d+$/.test(a));
const git = (...args) => execFileSync('git', args, {cwd:root,maxBuffer:32<<20});
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const exam = 'number_magic/app/exam.js';
const revisions = baseline ? [git('rev-parse','--verify',baseline+'^{commit}').toString().trim(),null] : [null];
const runs = [];
const errors = [];

async function open(browser, base, revision) {
  const page = await browser.newPage({viewport:{width:1100,height:1100},serviceWorkers:'block'});
  const files = new Map();
  // Serve the old versions of every changed runtime file, not just the print renderer.
  if (revision) {
    for (const file of git('diff','--name-only','--diff-filter=MD',revision,'--','number_magic').toString().trim().split('\n')) {
      if (/\.(js|html|css)$/.test(file)) files.set(file, git('show',revision+':'+file));
    }
  }
  const source = String(files.get(exam) || fs.readFileSync(path.join(root,exam)));
  const marker = 'const roundsHtml = stampPg(';
  assert(source.includes(marker),'Update the test hook after renderer changes');
  files.set(exam,source.replace(marker,`
    window.__worksheetRounds = rounds.map(r => ({
      code:r.code, note:r.__magic?.item.magicUnit, seed:r.__magic?.item.seed,
      problems:r.problems, pages:w2PagesOf(r), answerKey:r.akHtml
    }));
    `+marker));
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    const req=r.request(), url=new URL(req.url());
    if (!['GET','HEAD'].includes(req.method())) { errors.push('Unexpected write'); return r.abort(); }
    if (url.origin!==base) return r.abort();
    const file=url.pathname.slice(1);
    if (!files.has(file)) return r.continue();
    const type={'.html':'text/html','.css':'text/css','.js':'text/javascript'}[path.extname(file)];
    return r.fulfill({body:files.get(file),contentType:type+'; charset=utf-8'});
  });
  return page;
}

async function read(page, base, course, lesson) {
  await page.emulateMedia({media:'screen'});
  await page.goto(base+'/number_magic/ws.html?c='+course+'&r='+lesson+'&w=2026-W43&auto=0&l=ko'+(core?'':'&view=full'));
  await page.waitForFunction(()=>window.NM_WS_READY===true);
  await page.emulateMedia({media:'print'});
  await page.addStyleTag({content:'html,body,.nm-print-sheet{width:190mm!important}'});
  await page.evaluate(()=>document.fonts.ready);
  return page.evaluate(course=>{
    const sheet=document.querySelector('.nm-print-sheet');
    const pages=[...sheet.querySelectorAll('.nm-w2-page')].filter(p=>p.querySelector('.nm-w2-study-day'));
    return {
      core:document.querySelector('.ws-editions a[aria-current="page"]')?.textContent==='핵심 학습',
      plans:Object.values(NM_COURSES).filter(c=>['highmath1','highmath2','algebra','calculus1'].includes(c.tier))
        .map(c=>['C'+c.order,c.studyPlan.lessons.length]),
      units:NM_COURSES[course].sessions.flatMap(s=>s.magic||[]),
      rounds:window.__worksheetRounds,
      pages:pages.map(p=>({code:p.querySelector('.nm-w2-foot-code')?.textContent,
        day:parseInt(p.querySelector('.nm-w2-study-day').textContent),
        pg:parseInt(p.querySelector('.nm-w2-pg')?.textContent)})),
      // Long matrix answer sections may repeat their header on the continuation page.
      answers:[...sheet.querySelectorAll('.nm-ak-subcode')].map(e=>e.textContent)
        .filter((code,i,codes)=>!i||code!==codes[i-1]),
      brokenLinks:[...sheet.querySelectorAll('a[href^="#nm-study-"]')]
        .filter(a=>!sheet.querySelector(a.hash)).map(a=>a.hash),
      daily:[...sheet.querySelectorAll('.nm-high-days a')].map(a=>({
        day:parseInt(a.textContent), start:parseInt(a.hash.split('-').at(-1)),
        count:Number(a.textContent.match(/(\d+)문항/)?.[1])
      })),
      toc:[...sheet.querySelectorAll('.nm-cvw-day-tag')].map(e=>{
        const row=e.closest('tr'); return [e.textContent,row.cells[4].textContent];
      }),
      overflow:[...sheet.querySelectorAll('.nm-w2-page,.nm-w2-item,.nm-cvw,.nm-print-answer-key')].filter(e=>
        e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3).map(e=>[e.className,
          e.closest('.nm-w2-page')?.querySelector('.nm-w2-foot-code')?.textContent,
          e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]),
      errors:sheet.querySelectorAll('.katex-error').length
    };
  },course);
}

function inspect(sheet, id) {
  assert.equal(sheet.core,core,id+' requested worksheet edition');
  const {rounds,pages}=sheet;
  assert.equal(sheet.errors,0,id+' formula errors');
  assert.deepEqual(sheet.brokenLinks,[],id+' contents links');
  assert(pages.length>0,id+' no study pages');
  assert.deepEqual(pages.map(p=>p.code),rounds.flatMap(r=>Array(r.pages).fill(r.code)),id+' physical page order');
  assert.deepEqual(sheet.answers,rounds.filter(r=>!r.note||r.answerKey).map(r=>r.code),id+' answer key order');
  const days=pages.map(p=>p.day);
  assert(days.every((d,i)=>d>0&&(!i||days[i-1]<=d)),id+' day labels out of order');
  assert.deepEqual(sheet.daily.map(x=>x.day),[...new Set(days)],id+' daily index');
  for(const {day,start} of sheet.daily)assert.equal(pages.find(p=>p.day===day).pg,start,id+' day start');
  assert.equal(sheet.daily.reduce((n,d)=>n+d.count,0),
    rounds.reduce((n,r)=>n+r.problems.length,0),id+' advertised daily totals');
  let offset=0;
  for (const [dayRange,pageRange] of sheet.toc) {
    const [from,to=from]=pageRange.match(/\d+/g).map(Number);
    const [first,last=first]=dayRange.match(/\d+/g).map(Number);
    const block=pages.slice(offset,offset+to-from+1);
    assert.equal(block[0]?.pg,from,id+' TOC start');
    assert.equal(block.at(-1)?.pg,to,id+' TOC end');
    assert.equal(block[0].day,first,id+' TOC start day');
    assert.equal(block.at(-1).day,last,id+' TOC end day');
    offset+=block.length;
  }
  assert.equal(offset,pages.length,id+' TOC coverage');
}

async function run(browser,base,revision) {
  const page=await open(browser,base,revision);
  const first=await read(page,base,selected[0]||'C38',1);
  const courses=first.plans.filter(([c])=>!selected.length||selected.includes(c));
  assert.equal(courses.length,selected.length||36);
  const stats={revision,courses:courses.length,lessons:0,concepts:0,late:[],overflow:[],problems:0,drills:[],keys:[]};
  runs.push(stats);
  for(const [course,length] of courses){
    const timeline=[], expected=new Set();
    for(let lesson=1;lesson<=length;lesson++){
      const sheet=course===(selected[0]||'C38')&&lesson===1 ? first : await read(page,base,course,lesson);
      const id=course+' r'+lesson;
      if(sheet.overflow.length) stats.overflow.push([id,sheet.overflow]);
      if(!revision) {
        try { inspect(sheet,id); } catch(e){errors.push(e.message);}
      }
      sheet.units.forEach(u=>expected.add(u));
      stats.lessons++;
      for(const r of sheet.rounds){
        timeline.push({id,note:r.note,thread:r.code.match(/MD\d+/)?.[0]});
        if(r.note){
          stats.keys.push([course,r.note,r.seed,hash(r.answerKey||'')]);
        }else{
          stats.problems+=r.problems.length;
          stats.drills.push([id,r.code,hash(r.problems)]);
        }
      }
    }
    for(const unit of expected){
      const thread=unit.replace(/^M-/,'MD');
      const match=timeline.findIndex(r=>r.thread===thread);
      const notes=timeline.filter(r=>r.note===unit);
      assert.equal(notes.length,1,course+' expected one '+unit);
      assert(match>=0,course+' missing '+thread);
      if(timeline.indexOf(notes[0])>=match) stats.late.push(course+' '+unit);
      if(!revision && (timeline[match-1]!==notes[0]||timeline[match].id!==notes[0].id))
        errors.push(course+' '+unit+' should immediately precede its first drill in the same lesson');
      stats.concepts++;
    }
  }
  stats.keys.sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));
  await page.close();
}

(async()=>{
  const {server,base}=await serve();
  let browser;
  try{
    browser=await chromium.launch();
    await Promise.all(revisions.map(r=>run(browser,base,r)));
    const after=runs.find(r=>!r.revision), before=runs.find(r=>r.revision);
    assert.deepEqual(errors,[]);
    assert.deepEqual(after.late,[],'Concept after the first related drill');
    if(!selected.length)assert.equal(after.concepts,106);
    if(before){
      assert.deepEqual(after.drills,before.drills,'Practice sequence, seeds, questions or answers changed');
      assert.deepEqual(after.keys,before.keys,'Concept seeds or check answers changed');
    }
    assert.deepEqual(after.overflow,[],'A4 overflow');
    console.log('HIGH_WORKSHEET_ORDER_OK',JSON.stringify({courses:after.courses,lessons:after.lessons,
      concepts:after.concepts,lateBefore:before?.late.length,lateAfter:after.late.length,
      drills:after.drills.length,problems:after.problems,parity:!!before}));
  }finally{
    if(process.env.NM_HIGH_ORDER_OUT)fs.writeFileSync(process.env.NM_HIGH_ORDER_OUT,JSON.stringify(runs,null,2));
    await browser?.close();
    await new Promise(r=>server.close(r));
  }
})().catch(e=>{console.error(e);process.exitCode=1});
