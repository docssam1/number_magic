#!/usr/bin/env node
/* ============================================================
   주간 학습지 전 과정 인쇄 검사 (2026-09-25) — 브라우저
   ws.html 을 과정 0~47 × 첫째·둘째 장(k=1,2)으로 실제로 열어, 학습지가 끝까지 만들어지는지와
   인쇄(A4 폭)에서 칸·장이 넘치지 않는지 본다(2026-09-25 넘침 추가).
   2026-09-24 배포부터 "같은 문항을 다시 뽑지 않고, 모자라면 실패" 규칙이 들어가
   96장 중 21장이 "중복 없는 새 문항을 확보하지 못했습니다"로 통째로 안 나왔다. 단위 검사는
   유형 하나씩만 보므로 이것을 못 잡는다 — 한 장 안에서 예시·따라 풀기·문장제·심화가 같은
   유형을 나눠 쓰기 때문이다.
     node scripts/check-weekly-sheets.js            # 전체(약 2~4분)
     node scripts/check-weekly-sheets.js C24 C29     # 지정 과정만
     node scripts/check-weekly-sheets.js --amt=1.5   # 학습량 배수(0.7·0.85·1·1.25·1.5)로 — 바꾼 문항 수도 중복 없이 채워지는지
   실패하면 exit 1, 브라우저가 없으면 exit 2(미실행).
   ============================================================ */
'use strict';
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('./lib/playwright');
const ROOT = path.resolve(__dirname, '..');
const only = process.argv.slice(2).filter(a => /^C\d+$/.test(a));
const amtArg = (process.argv.find(a => a.startsWith('--amt=')) || '').slice(6);
const amtQ = amtArg ? '&amt=' + encodeURIComponent(amtArg) : '';
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.woff2':'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if(!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()){ res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
server.listen(0, async () => {
  const port = server.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  // External font/CDN availability must not stall local print validation.
  await page.route(u => !u.href.startsWith(`http://localhost:${port}/`), r => r.abort());
  const courses = only.length ? only : Array.from({ length:(require('fs').readFileSync(require('path').join(__dirname,'../data/courses.js'),'utf8').match(/^\s*\{id:\d+,/gm)||[]).length }, (_, i) => 'C' + i);
  const bad = []; let ok = 0;
  /* WS_DETAIL=1 이면 넘친 쪽의 종류(그리드 판정·쪽 클래스)를 함께 적는다 */
  await page.addInitScript(d => { window.__nmWsDetail = d; }, !!process.env.WS_DETAIL);
  for(const c of courses) for(const k of [1, 2]){
    const before=bad.length;
    await page.goto(`http://localhost:${port}/ws.html?w=2026-W39&c=${c}&n=check&k=${k}&cad=w2&auto=0${amtQ}`);
    let txt = '';
    for(let i = 0; i < 40; i++){ await page.waitForTimeout(250); txt = await page.evaluate(() => document.body.innerText); if(/문제가 생겼어요|정답지/.test(txt)) break; }
    const m = txt.match(/문제가 생겼어요:([^\n]*)/);
    if(m) bad.push(`${c} k${k}: ${m[1].trim()}`);
    else if(!/정답지/.test(txt)) bad.push(`${c} k${k}: 10초 안에 학습지가 완성되지 않음`);
    else {
      const daily = await page.evaluate(() => ({
        plan: document.querySelector('.nm-cvw-daily')?.textContent || '',
        coverDays: [...document.querySelectorAll('.nm-cvw-day-tag')].map(x => x.textContent.trim()),
        practicePages: [...document.querySelectorAll('.nm-print-sheet .nm-w2-page .nm-w2-grid')].map(x => x.closest('.nm-w2-page')?.querySelector('.nm-w2-study-day')?.textContent.trim() || ''),
        coverOverflow: (()=>{const e=document.querySelector('.nm-cvw');return e?e.scrollHeight-e.clientHeight:0;})()
      }));
      if(!daily.plan || !daily.coverDays.length) bad.push(`${c} k${k}: 10분 일차 안내가 표지에 없음`);
      if(daily.practicePages.some(x => !x)) bad.push(`${c} k${k}: 날짜 표식이 없는 문제 쪽이 있음`);
      if(daily.coverOverflow > 3) bad.push(`${c} k${k}: 표지 일차 안내 넘침 +${Math.round(daily.coverOverflow)}px`);
      const planDays = +(daily.plan.match(/(\d+)일 학습/) || [])[1] || 0;
      /* 「1일차–3일차」처럼 한 유형이 여러 날에 걸치면 가운데 날(2일차)은 글자로 안 나온다 — 범위로 센다(2026-11-25, 하루 20문항으로 한 유형이 길어짐) */
      const markedDays = new Set(daily.coverDays.flatMap(x => { const d = [...x.matchAll(/(\d+)일차/g)].map(m => +m[1]); if(!d.length) return []; const out = []; for(let i = Math.min(...d); i <= Math.max(...d); i++) out.push(i); return out; }));
      if(planDays && markedDays.size !== planDays) bad.push(`${c} k${k}: 표지의 날짜별 분량 ${markedDays.size}일 ≠ 안내 ${planDays}일`);
      /* 지면 넘침(2026-09-25) — 인쇄 매체·A4 폭에서 칸이 내용보다 낮거나 장이 종이보다 길면 실패.
         한 유형씩 보는 check-print-overflow 는 주간 봉투의 묶음(장 전체 글씨 밴드·독셈 띠·재도전 QR)을 못 본다. */
      await page.emulateMedia({ media:'print' });
      const tag = await page.addStyleTag({ content:'html,body{width:190mm!important}.nm-print-sheet{width:190mm!important}' });
      await page.waitForTimeout(150);
      const over = await page.evaluate(() => {
        const all = [...document.querySelectorAll('.nm-print-sheet .nm-w2-page')], o = [];
        all.forEach((p, i) => {
          let worst = p.scrollHeight - p.clientHeight;
          p.querySelectorAll('.nm-w2-item').forEach(e => { worst = Math.max(worst, e.scrollHeight - e.clientHeight); });
          if(worst > 3) o.push(`${i + 1}쪽 +${Math.round(worst)}px${window.__nmWsDetail ? ' [' + (p.className.replace('nm-w2-page', '').trim() || (p.querySelector('.nm-w2-grid') ? 'grid-' + p.querySelector('.nm-w2-grid').className.split('nm-w2-grid-')[1] + ' ' + [...p.querySelectorAll('.nm-w2-item')].filter(e=>e.scrollHeight>e.clientHeight+3).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,300)).join(' | ') : '? ' + p.innerText.replace(/\s+/g, ' ').slice(0, 50))) + ']' : ''}`);
        });
        return o;
      });
      await tag.evaluate(e => e.remove()); await page.emulateMedia({ media:'screen' });
      if(over.length) bad.push(`${c} k${k}: 지면 넘침 ${over.slice(0, 4).join(', ')}${over.length > 4 ? ` 외 ${over.length - 4}` : ''}`);
      /* 빈 장(2026-11-18) — 머리(이름·제목)와 쪽 번호만 있고 문항·개념·예시가 하나도 없는 장. 문장제만인 회차의 첫 장이
         드릴 머리 높이로 재여 문항 0줄로 찍힌 적이 있다(과정 16). */
      /* 수식 오류(2026-11-20) — KaTeX 가 못 읽은 식은 throwOnError:false 라 붉은(#cc0000) 원문 그대로 찍힌다(`\gen^{2}` · `\timesy`) — .katex-error 클래스는 안 붙는다.
         눈으로는 안 보이는 채 PDF 가 나가므로 .katex-error 가 하나라도 있으면 실패한다. */
      const kerr = await page.evaluate(() => [...document.querySelectorAll('.nm-print-sheet .katex-error, .nm-print-sheet .katex mstyle[mathcolor="#cc0000"], .nm-print-sheet .katex [style*="#cc0000"]')]
        .slice(0, 3).map(e => (e.getAttribute('title') || e.textContent || '').trim().slice(0, 70)));
      if(kerr.length) bad.push(`${c} k${k}: 수식 오류 ${kerr.join(' | ')}`);
      const empty = await page.evaluate(() => [...document.querySelectorAll('.nm-print-sheet .nm-w2-page')].map((p, i) => {
        if(p.dataset.intentionalBlank === 'cutout-reverse') return 0;
        const body = [...p.children].filter(e => !/nm-w2-(wm|head|foot)\b/.test(e.className || ''));
        return body.some(e => (e.innerText || '').trim() || e.querySelector('svg,img,canvas')) ? 0 : i + 1;
      }).filter(Boolean));
      if(empty.length) bad.push(`${c} k${k}: 빈 장 ${empty.join(', ')}쪽`);
      const keyOverflow=await page.locator('.nm-print-answer-key .nm-ak-item').evaluateAll(items=>items.filter(e=>e.scrollWidth>e.clientWidth+3).length);
      if(keyOverflow)bad.push(`${c} k${k}: 정답 ${keyOverflow}칸 가로 넘침`);
      if(bad.length===before)ok++;
    }
  }
  await browser.close(); server.close();
  console.log(`주간 학습지 ${courses.length * 2}장 중 ${ok}장 정상${amtArg ? ' (학습량 ' + amtArg + '배)' : ''}`);
  if(bad.length){ console.log(`\n✗ 실패 ${bad.length}장`); bad.forEach(b => console.log('  ' + b)); process.exit(1); }
  console.log('통과 — 모든 과정의 주간 학습지가 끝까지 만들어진다.');
});
