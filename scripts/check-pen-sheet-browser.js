'use strict';
// 주간 학습지 펜으로 풀기·바로 채점 검사(2026-11-16, app/pen-sheet.js · app/pen-digits.js).
// 로컬 서버만 쓴다(외부 요청 없음). 화면 사진: NM_PEN_ARTIFACTS=<절대 경로>
//  1 숫자 읽기: 획으로 그린 0~9 400개 + 여러 자리·빼기 부호
//  2 학습지(C16 네모 칸·C1 세로셈·C60 음수 과정): 정답을 써 넣으면 ○
//  3 다른 답 → 확인 → 그대로면 ✕, 고치면 다시 채점 · 안 쓴 문항은 「답 없음」 · 스스로 ○✕ 칩
//  4 채점 뒤 그 문항에 더 쓰면 표시가 걷힘 · 지우개 · 되돌리기
//  5 새로고침 → 펜 글씨·고친 답이 남아 있음 · 6 펜을 쓴 뒤 손가락(손바닥) 획은 글씨로 안 침
//  7 인쇄 화면에는 펜 글씨·표시가 안 나옴 · 8 PDF 생성용 주소(auto=0)에는 펜 단추가 없음 · 9 영어 화면
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('node:assert/strict');
const { chromium } = require('./lib/playwright');
const root = path.resolve(__dirname, '../..'), out = process.env.NM_PEN_ARTIFACTS;
if(out) fs.mkdirSync(out, { recursive: true });
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if(!f.startsWith(root + '/') || !fs.existsSync(f) || !fs.statSync(f).isFile()){ res.writeHead(404); return res.end(); } const ext = path.extname(f); res.setHeader('Content-Type', ({ '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html' })[ext] || 'application/octet-stream'); res.end(fs.readFileSync(f)); });
// 아이 글씨를 흉내 낸 숫자 획(100×140 칸)
const P = { 0: [[[50,5],[20,25],[12,70],[22,120],[50,135],[78,118],[88,70],[78,22],[50,5]]], 1: [[[40,25],[55,5],[55,135]]], 2: [[[15,35],[30,10],[60,5],[82,25],[78,55],[15,130],[88,130]]], 3: [[[15,20],[45,5],[78,20],[75,55],[45,68],[80,85],[82,118],[50,135],[15,120]]], 4: [[[60,5],[12,95],[88,95]],[[65,40],[65,135]]], 5: [[[80,8],[25,8],[20,62],[55,55],[82,80],[78,118],[48,135],[15,122]]], 6: [[[75,10],[40,30],[18,80],[25,122],[52,135],[78,115],[75,82],[48,72],[22,90]]], 7: [[[12,8],[88,8],[45,135]]], 8: [[[50,68],[22,45],[30,12],[55,5],[78,25],[72,52],[50,68],[22,90],[25,125],[52,135],[80,120],[78,88],[50,68]]], 9: [[[78,40],[60,10],[30,8],[18,35],[35,62],[65,55],[78,40],[75,135]]], '-': [[[10,70],[90,70]]] };

function digitsCheck(){
  globalThis.window = globalThis;
  require('../app/pen-digits-model.js'); const D = require('../app/pen-digits.js');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const shape = (strokes, sc, dx, dy, rot, sh) => strokes.map(st => { const pts = []; for(let i = 1; i < st.length; i++){ const [a, b] = [st[i - 1], st[i]]; for(let t = 0; t < 1; t += 0.2) pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } pts.push(st[st.length - 1]); return pts.map(([x, y]) => { x += (rnd() - .5) * 4 - 50; y += (rnd() - .5) * 4 - 70; return [(x * Math.cos(rot) - y * Math.sin(rot) + sh * y) * sc + dx, (x * Math.sin(rot) + y * Math.cos(rot)) * sc + dy]; }); });
  let ok = 0, n = 0;
  for(let d = 0; d < 10; d++) for(let k = 0; k < 40; k++){ const r = D.readNumber(shape(P[d], 0.15 + rnd() * 0.5, 220, 300, (rnd() - .5) * 0.4, (rnd() - .5) * 0.3)); n++; if(r && r.text === String(d)) ok++; }
  assert.ok(ok / n >= 0.97, `single digits ${ok}/${n}`);
  const place = (txt, sc) => { let x = 0; const o = []; txt.split('').forEach(ch => { o.push(...shape(P[ch], sc, x + 50 * sc, 300, (rnd() - .5) * 0.2, 0)); x += 110 * sc; }); return o; };
  ['125', '-7', '40', '308', '2048', '999'].forEach(t => assert.equal(D.readNumber(place(t, 0.3)).text, t, 'multi ' + t));
  assert.equal(D.readNumber([]), null);
  return { single: `${ok}/${n}` };
}

(async () => {
  const report = { digits: digitsCheck() };
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = process.env.NM_MODE_HOST || 'http://127.0.0.1:' + server.address().port;
  const base = origin + '/number_magic/ws.html';
  const browser = await chromium.launch();
  try{
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } });
    const p = await ctx.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await ctx.route('**/*', r => r.request().url().startsWith(origin + '/') ? r.continue() : r.abort());
    const external = []; p.on('request', r => { const u = r.url(); if(!u.startsWith(origin + '/') && !/^https:\/\/(fonts\.googleapis\.com\/|cdn\.jsdelivr\.net\/gh\/orioncactus\/pretendard@)/.test(u)) external.push(r.method() + ' ' + u); });  // 학습지 글꼴 말고는 밖으로 나가는 요청이 없어야 한다(펜 글씨는 기기 안에서만)
    async function write(text, x, y, h){
      const w = h * 0.62; let cx = x;
      for(const ch of String(text)){ for(const s of P[ch]){ await p.mouse.move(cx + s[0][0] / 100 * w, y + s[0][1] / 140 * h); await p.mouse.down(); for(let i = 1; i < s.length; i++) await p.mouse.move(cx + s[i][0] / 100 * w, y + s[i][1] / 140 * h, { steps: 4 }); await p.mouse.up(); } cx += w * 1.25; }
    }
    const geo = i => p.evaluate(i => { const el = document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')[i]; el.scrollIntoView({ block: 'center' }); const R = x => { const r = x.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }; const ln = el.querySelector('.nm-print-word-blank,.nm-print-solve-ans'); return { spec: JSON.parse(el.dataset.penAns), item: R(el), boxes: [...el.querySelectorAll('.fbox')].map(R), line: ln && R(ln), vertical:el.querySelector('.nm-print-vp-bot:last-child') && R(el.querySelector('.nm-print-vp-bot:last-child')) }; }, i);
    async function answer(i, value){
      const g = await geo(i), a = value != null ? [value] : g.spec.a;
      if(g.boxes.length && g.boxes.length === a.length && a.length > 1){ for(let k = 0; k < a.length; k++){ const b = g.boxes[k]; await write(a[k], b.x + 2, b.y + b.h * 0.12, b.h * 0.75); } }
      else if(g.boxes.length){ const b = g.boxes[0]; await write(a[0], b.x + 2, b.y + b.h * 0.12, Math.min(b.h * 0.75, 28)); }
      else if(g.vertical){
        const b = g.vertical, h = Math.min(b.h * .84,b.w / (String(a[0]).length * .8));
        await write(a[0],b.x + b.w - h * .8 * String(a[0]).length,b.y + 2,h);
      }
      else if(g.line) await write(a[0], g.line.x + g.line.w * 0.35, g.line.y - 14, 22);
      else await write(a[0], g.item.x + g.item.w * 0.3, g.item.y + g.item.h - 30, 22);
      return g.spec;
    }
    const autoIdx = () => p.evaluate(() => [...document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')].map((el, i) => ({ i, s: JSON.parse(el.dataset.penAns) })).filter(x => !x.s.self).map(x => x.i));
    const results = () => p.evaluate(() => { const R = NM_PEN_SHEET._state().results, o = {}; Object.entries(R).forEach(([k, r]) => { o[k] = r.self ? 'self:' + (r.mark || '') : r.blank ? 'blank' : r.ask ? 'ask' : r.ok ? (r.fixed ? 'fixed-o' : 'o') : 'x:' + r.text; }); return o; });
    const keyOf = i => p.evaluate(i => { const all = [...document.querySelectorAll('.nm-w2-page')]; const el = document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')[i], pg = el.closest('.nm-w2-page'); return all.indexOf(pg) + ':' + [...pg.querySelectorAll('.nm-w2-item[data-pen-ans]')].indexOf(el); }, i);
    const grade = async () => { await p.click('[data-pen=grade]'); await p.waitForFunction(() => Object.keys(NM_PEN_SHEET._state().results).length > 0); };

    // 2 정답을 써 넣으면 ○ (세 과정)
    report.courses = {};
    for(const [c, r, lim] of [['C16', 1, 10], ['C1', 3, 8], ['C60', 1, 8]]){
      await p.goto(`${base}?w=2026-W47&c=${c}&n=t&r=${r}`); await p.waitForFunction(() => window.NM_WS_READY && document.getElementById('wsPen'), null, { timeout: 60000 });
      await p.evaluate(() => localStorage.clear()); await p.click('#wsPen'); await p.waitForSelector('.nm-pen-layer');
      const idx = (await autoIdx()).slice(0, lim); assert.ok(idx.length >= lim, c + ' readable items');
      for(const i of idx) await answer(i);
      if(c === 'C16') await p.click('[data-pen=plus]');  // Grade the same ink under enlargement.
      await grade(); const R = await results();
      const keys = await Promise.all(idx.map(keyOf)), got = keys.map(k => R[k]);
      assert.deepEqual(got, keys.map(() => 'o'), c + ' written answers graded right ' + JSON.stringify(got));
      report.courses[c] = `${got.length}/${got.length} ○`;
      if(out) await p.screenshot({ path: path.join(out, `pen-${c}.png`) });
    }

    // 3 틀린 답·고치기·답 없음·스스로
    await p.goto(`${base}?w=2026-W47&c=C16&n=t&r=1`); await p.waitForFunction(() => window.NM_WS_READY && document.getElementById('wsPen'));
    await p.evaluate(() => localStorage.clear()); await p.click('#wsPen'); await p.waitForSelector('.nm-pen-layer');
    const idx = await autoIdx(), right = idx[0], wrong = idx[1], blank = idx[2];
    await answer(right); const wspec = await geo(wrong); const bad = (wspec.spec.a[0] + 3) % 10; await answer(wrong, bad);
    // 스스로 ○✕ 문항(분수·식 답 등)에도 무언가 쓴다 — 쓴 쪽만 채점하므로
    const selfIdx = await p.evaluate(() => [...document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')].findIndex(el => JSON.parse(el.dataset.penAns).self));
    if(selfIdx >= 0){ const gs = await geo(selfIdx); await write(7, gs.item.x + gs.item.w * 0.5, gs.item.y + gs.item.h * 0.5, 20); }
    await grade(); let R = await results();
    const kr = await keyOf(right), kw = await keyOf(wrong), kb = await keyOf(blank);
    assert.equal(R[kr], 'o'); assert.equal(R[kw], 'ask'); assert.equal(R[kb], 'blank');
    const chip = p.locator(`.nm-pen-chip[data-key="${kw}"]`); assert.match(await chip.textContent(), new RegExp(bad + ' · 확인'));
    if(out){ await chip.scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(out, 'pen-wrong.png') }); }
    await chip.click(); await p.waitForSelector('.nm-pen-pad input');
    if(out) await p.screenshot({ path: path.join(out, 'pen-fix-pad.png') });
    assert.equal(await p.inputValue('.nm-pen-pad input'), String(bad));
    await p.click('.nm-pen-pad button[type=submit]');
    assert.equal((await results())[kw], 'x:' + bad, 'wrong only after confirming the read');
    await chip.click();
    await p.fill('.nm-pen-pad input', String(wspec.spec.a[0])); await p.click('.nm-pen-pad button[type=submit]');
    R = await results(); assert.equal(R[kw], 'fixed-o', 'fixed answer graded right');
    const selfKey = Object.keys(R).find(k => R[k].startsWith('self'));
    if(selfKey){ const sc = p.locator(`.nm-pen-chip[data-key="${selfKey}"]`); await sc.click(); assert.equal((await results())[selfKey], 'self:o'); await sc.click(); assert.equal((await results())[selfKey], 'self:x'); }
    assert.ok(selfIdx < 0 || selfKey, 'self-mark chip shown');
    report.marks = { wrongRead: true, fix: true, blank: true, self: !!selfKey };

    // 4 채점 뒤 더 쓰면 그 문항 표시가 걷힘 · 지우개 · 되돌리기
    const before = await p.evaluate(() => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0));
    const g = await geo(right); await write(1, g.item.x + g.item.w * 0.6, g.item.y + g.item.h * 0.5, 18);
    assert.equal((await results())[kr], undefined, 'mark removed after writing more');
    await p.click('[data-pen=undo]');
    assert.equal(await p.evaluate(() => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0)), before, 'undo');
    await p.click('[data-pen=erase]'); const g2 = await geo(right);
    await p.mouse.move(g2.boxes[0].x - 4, g2.boxes[0].y + g2.boxes[0].h / 2); await p.mouse.down(); await p.mouse.move(g2.boxes[0].x + g2.boxes[0].w + 4, g2.boxes[0].y + g2.boxes[0].h / 2, { steps: 12 }); await p.mouse.up();
    const afterErase = await p.evaluate(() => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0));
    assert.ok(afterErase < before, 'eraser removed strokes');
    await p.click('[data-pen=undo]'); await p.click('[data-pen=pen]');
    assert.equal(await p.evaluate(() => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0)), before, 'undo erase');

    // 5 새로고침 → 그대로
    await p.waitForTimeout(400); await p.reload(); await p.waitForFunction(() => window.NM_WS_READY && document.body.classList.contains('nm-pen-on'));
    assert.equal(await p.evaluate(() => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0)), before, 'strokes kept after reload');
    await grade(); R = await results(); assert.equal(R[kr], 'o'); assert.equal(R[kw], 'fixed-o', 'fix kept after reload');

    // 6 펜을 쓴 뒤 손가락·손바닥은 글씨가 아님
    const palm = await p.evaluate(() => {
      const L = document.querySelector('.nm-pen-layer'), r = L.getBoundingClientRect(), count = () => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0);
      const fire = (type, pointerType, id, x, y) => L.dispatchEvent(new PointerEvent(type, { pointerType, pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, cancelable: true, isPrimary: true, button: 0 }));
      const a = count();
      fire('pointerdown', 'pen', 11, 300, 300); fire('pointermove', 'pen', 11, 320, 320); fire('pointermove', 'pen', 11, 340, 330); fire('pointerup', 'pen', 11, 340, 330);
      const b = count();
      setTimeout(() => {}, 0);
      return { a, b };
    });
    assert.equal(palm.b, palm.a + 1, 'pen stroke added');
    await p.waitForTimeout(700);
    const palm2 = await p.evaluate(() => {
      const L = document.querySelector('.nm-pen-layer'), r = L.getBoundingClientRect(), count = () => Object.values(NM_PEN_SHEET._state().data.pages).reduce((a, l) => a + l.length, 0);
      const fire = (type, id, x, y) => L.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, cancelable: true, isPrimary: true, button: 0 }));
      const a = count(); fire('pointerdown', 21, 200, 500); fire('pointermove', 21, 260, 540); fire('pointerup', 21, 260, 540); return { a, b: count(), seen: NM_PEN_SHEET._state().penSeen };
    });
    assert.ok(palm2.seen && palm2.b === palm2.a, 'finger/palm ignored after pen');
    await p.click('[data-pen=undo]');

    // 7 인쇄에는 안 나옴
    await p.emulateMedia({ media: 'print' });
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('.nm-pen-layer,.nm-pen-marks,.nm-pen-bar')].every(e => getComputedStyle(e).display === 'none')), true, 'hidden in print');
    await p.emulateMedia({ media: 'screen' });

    // 8 PDF 생성용 주소 · 9 영어
    await p.goto(`${base}?w=2026-W47&c=C16&n=t&r=1&auto=0`); await p.waitForFunction(() => window.NM_WS_READY);
    assert.equal(await p.locator('#wsPen').count(), 0, 'no pen button for PDF generator');
    await p.goto(`${base}?w=2026-W47&c=C16&n=t&r=1&l=en`); await p.waitForFunction(() => window.NM_WS_READY && document.getElementById('wsPen'));
    assert.match(await p.textContent('#wsPen'), /Solve with pen|Pen off/);
    // 10 세 자리·네 자리 답칸, 중간식 한 자리 답칸, 기존 펜 기록.
    const c5 = base + '?c=C5&r=5&w=2026-W49&l=ko';
    async function guideWidths(suffix){
      await p.goto(c5 + suffix);
      await p.waitForFunction(() => window.NM_WS_READY === true);
      return p.locator('.nm-w2-guide-item').filter({
        has: p.locator('[data-tex*="148 + 385"],[data-tex*="647 + 696"]')
      }).locator('.fbox').evaluateAll(boxes => boxes.map(box => box.getBoundingClientRect().width));
    }
    const originalWidths = await guideWidths('&boxes=original');
    const newWidths = await guideWidths('&boxes=wide');
    assert.equal(newWidths.length,8);
    assert.ok(newWidths[4] > newWidths[0] && newWidths[0] > originalWidths[0], '3 and 4 digits have progressively wider boxes');
    assert.equal(newWidths[1],originalWidths[1], 'one digit keeps its original width');
    await p.evaluate(() => localStorage.setItem('nm_pen_v1:c=C5&r=5&w=2026-W49',
      JSON.stringify({pages:{4:[{p:[[250,175],[270,190]],w:2}]}})));
    assert.deepEqual(await guideWidths(''),originalWidths, 'saved pen stays aligned with the original sheet');
    const freshWorksheet=p.getByRole('link',{name:'새 학습지 보기'});
    assert.equal(new URL(await freshWorksheet.getAttribute('href')).searchParams.get('layout'),'course-1');
    report.answerWidths = {checked:true, originalInk:true};
    // 11 A real Chromium touch sequence on a narrow HiDPI viewport. Pinch
    // near an answer, keep its ink and position, write again, rotate, reset.
    const mobile = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
    await mobile.route('**/*', r => r.request().url().startsWith(origin + '/') ? r.continue() : r.abort());
    const m = await mobile.newPage();
    m.on('pageerror', e => errors.push(e.message));
    await m.goto(c5 + '&mode=pen&pg=4');
    await m.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn());
    const target = '.nm-w2-guide-item .fbox';
    await m.locator(target).first().evaluate(el => el.scrollIntoView({block:'center'}));
    const state = () => m.evaluate(target => {
      const b = document.querySelector(target).getBoundingClientRect();
      const canvases = [...document.querySelectorAll('.nm-pen-layer canvas')];
      return { pen:NM_PEN_SHEET.isOn(), mode:document.body.dataset.wsMode,
        count: Object.values(NM_PEN_SHEET._state().data.pages).flat().length,
        x:b.left + b.width/2, y:b.top + b.height/2, width:b.width,
        ratio:document.querySelector('[data-pen=fit]').textContent,
        painted:canvases.filter(c => c.width > 1).length,
        maxWidth:Math.max(...canvases.map(c => c.width)) };
    },target);
    const dev = await mobile.newCDPSession(m);
    const touch = (type, pts) => dev.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i) => ({x,y,id:i+1}))});
    await m.evaluate(() => scrollTo(0,0));
    await touch('touchStart',[[155,400]]); await touch('touchMove',[[155,250]]); await touch('touchEnd',[]);
    assert.ok(await m.evaluate(() => scrollY > 100), 'dragging the cover scrolls the worksheet');
    await m.locator(target).first().evaluate(el => el.scrollIntoView({block:'center'}));
    const first = await state(), {x,y} = first;
    await touch('touchStart',[[x,y-5]]); await touch('touchMove',[[x,y+5]]); await touch('touchEnd',[]);
    assert.equal((await state()).count,1);
    // The first contact on an eraser is provisional. A pinch must undo it.
    await m.click('[data-pen=erase]');
    await touch('touchStart',[[x,y],[x+50,y]]);
    await touch('touchMove',[[x,y],[x+100,y]]);
    await touch('touchEnd',[]);
    await m.waitForTimeout(180);
    const zoomed = await state();
    assert.ok(zoomed.pen && zoomed.mode === 'pen' && zoomed.count === 1);
    assert.ok(Math.abs(zoomed.width / first.width - 2) < .04, JSON.stringify(zoomed));
    assert.ok(Math.abs(zoomed.x - x) < 2 && Math.abs(zoomed.y - y) < 2, JSON.stringify({first,zoomed}));
    await m.click('[data-pen=pen]');
    await touch('touchStart',[[x+6,y-8]]); await touch('touchMove',[[x+6,y+8]]); await touch('touchEnd',[]);
    await m.click('[data-pen=plus]');
    const plus = await state();
    assert.ok(plus.pen && plus.count === 2 && plus.width > zoomed.width);
    await m.click('#wsPhoto');
    assert.ok(!await m.locator('.nm-pen-bar').isVisible());
    await m.evaluate(() => NM_PHOTO_GRADE.close());
    const resumed = await state();
    assert.equal(resumed.ratio,plus.ratio);
    assert.ok(resumed.pen && Math.abs(resumed.y - plus.y) < 2);
    await m.setViewportSize({width:844,height:390});
    await m.waitForTimeout(220);
    const rotated = await state();
    assert.equal(rotated.ratio,plus.ratio);
    assert.ok(rotated.pen && rotated.count === 2 && rotated.maxWidth <= 1600 && rotated.painted <= 2, JSON.stringify(rotated));
    await m.click('[data-pen=fit]');
    assert.equal((await state()).ratio,'100%');
    await m.click('#wsPen');
    assert.ok(!await m.locator('.nm-pen-bar').isVisible(), 'mode switch hides pen tools');
    await m.goto(c5);
    await m.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn());
    assert.equal((await state()).count,2, 'mode and pg do not create duplicate ink records');
    await mobile.close();
    report.pinch = { from:first.ratio, to:zoomed.ratio, rotate:rotated.ratio, retained:rotated.count };
    // 12 C5, session 5, item (12). Carries alone leave the answer blank.
    // Both handwritten 7s have a short return hook made with a separate stroke.
    await p.goto(c5 + '&boxes=wide&mode=pen');
    await p.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn());
    const sum = p.locator('.nm-w2-page .nm-w2-item[data-pen-ans]').nth(11);
    assert.match((await sum.textContent()).replace(/\s+/g,''), /868\+839/);
    await sum.evaluate(el => el.scrollIntoView({block:'center'}));
    await p.click('[data-pen=plus]');
    await p.click('[data-pen=plus]');
    await p.click('[data-pen=plus]');
    await p.click('[data-pen=plus]');
    // Pan to the right column with the move tool so all digits are on screen.
    const moveX = await sum.locator('.nm-print-vp-bot').evaluate(el => {
      const r=el.getBoundingClientRect(); return window.innerWidth/2 - r.left - r.width/2;
    });
    await p.click('[data-pen=move]');
    await p.mouse.move(moveX<0 ? 760 : 60,560); await p.mouse.down();
    await p.mouse.move((moveX<0 ? 760 : 60) + moveX,560,{steps:4}); await p.mouse.up();
    await p.click('[data-pen=pen]');
    const row = await sum.locator('.nm-print-vp-line').boundingBox(), answerKey = await keyOf(11);
    async function stroke(points){
      const toClient = ([x,y]) => [row.x + x * row.width / 215, row.y + y * row.width / 215];
      await p.mouse.move(...toClient(points[0])); await p.mouse.down();
      for(const pt of points.slice(1)) await p.mouse.move(...toClient(pt), {steps:3});
      await p.mouse.up();
    }
    await stroke([[83,-274],[56,-158]]); await stroke([[152,-283],[128,-204]]); await stroke([[162,-201],[159,-153]]);
    await grade();
    assert.equal((await results())[answerKey],'blank','do not read carries above the operands');
    const handwriting = [
      [[18,24],[17,44],[17,65]],
      [[37,51],[33,24]], [[33,24],[62,23],[58,57],[58,79],[61,102]],
      [[111,46],[118,34],[132,36],[138,47],[140,67],[132,78],[119,79],[111,70],[109,54],[113,41],[121,34]],
      [[176,42],[175,11]], [[175,11],[184,9],[201,11],[198,49],[199,89],[195,96]]
    ];
    for(const s of handwriting) await stroke(s);
    await grade();
    const reading = await p.evaluate(k => NM_PEN_SHEET._state().results[k],answerKey);
    assert.equal(reading.text,'1707', JSON.stringify(reading));
    assert.equal(reading.ok,true);
    await p.click('[data-pen=fit]'); await grade();
    assert.equal((await results())[answerKey],'o');
    report.vertical = { carriesOnly:'blank', splitHooks:reading.text };
    // 13 Partial products (two rows) are never the final multiplication answer.
    await p.goto(base + '?c=C9&r=9&w=2026-W49&mode=pen');
    await p.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn());
    const mul = p.locator('.nm-w2-page .nm-w2-item[data-pen-ans]').first();
    assert.match((await mul.textContent()).replace(/\s+/g,''), /83×11/);
    await mul.evaluate(el => el.scrollIntoView({block:'center'}));
    const partial = await mul.locator('.nm-print-vp-bot').nth(1).boundingBox(), mulKey = await keyOf(0);
    await write(83,partial.x+5,partial.y+2,partial.height*.8);
    await grade(); assert.equal((await results())[mulKey],'blank');
    await answer(0);
    await grade(); assert.equal((await results())[mulKey],'o');
    report.vertical.partialProductOnly = 'blank';
    // 14 Crossed or curved x in an integer-answer row needs human review.
    // Test reversed stroke direction/order, shears, case sizes and a mixed expression.
    await p.goto(c5 + '&mode=pen&n=symbol');
    await p.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn() && window.NM_PEN_DIGITS);
    const symbols = [
      [[[5,10],[95,90]],[[5,90],[95,10]]],
      [[[22,5],[78,96]],[[77,5],[21,95]]],
      [[[0,10],[28,9],[48,52],[75,87],[97,90]],[[94,6],[76,10],[53,49],[22,91],[6,90]]],
      [[[6,5],[25,10],[40,28],[49,51],[30,85],[7,95]],[[90,4],[70,17],[52,47],[68,81],[88,93]]],
      [[[0,0],[100,100],[50,50],[100,0],[0,100]]],
      [[[0,0],[49,49]],[[51,51],[100,100]],[[0,100],[100,0]]],
      [[[0,0],[100,100]],[[0,100],[100,0]],[[135,15],[145,0],[145,100]]]
    ];
    const crossCases = symbols.flatMap(strokes => [-.16,0,.16].map((slant,i) => {
      const paths = i === 2 ? strokes.slice().reverse().map(s => s.slice().reverse()) : strokes;
      return paths.map(s => s.map(([x,y]) => [(x + slant * (y - 50)) * (i===1 ? .65:1), y * (i===1 ? .65:1)]));
    }));
    const tests = crossCases.concat([P[4],P[7],P[9]]);
    const observed = await p.evaluate(cases => {
      const all = [...document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')];
      const keys = cases.map((strokes,i) => {
        const el = all[i], pg = el.closest('.nm-w2-page'), L = pg.querySelector('.nm-pen-layer');
        const row = el.querySelector('.nm-print-vp-bot:last-child').getBoundingClientRect();
        const fire = (type,[x,y]) => L.dispatchEvent(new PointerEvent(type, {pointerType:'pen',pointerId:1,button:0,
          clientX:row.left+6+x*.18, clientY:row.top+2+y*.18,bubbles:true,cancelable:true}));
        for(const stroke of strokes){
          fire('pointerdown',stroke[0]);
          stroke.slice(1).forEach(pt=>fire('pointermove',pt));
          fire('pointerup',stroke[stroke.length-1]);
        }
        return [...document.querySelectorAll('.nm-w2-page')].indexOf(pg)+':'+[...pg.querySelectorAll('.nm-w2-item[data-pen-ans]')].indexOf(el);
      });
      NM_PEN_SHEET.grade();
      return keys.map(k => NM_PEN_SHEET._state().results[k]);
    },tests);
    observed.slice(0,crossCases.length).forEach((r,i) => assert.ok(r.ask && r.symbol && r.ok === undefined, 'x case '+i+' '+JSON.stringify(r)));
    assert.deepEqual(observed.slice(-3).map(r => r.text),['4','7','9']);
    const symKey = await keyOf(0), symChip = p.locator(`.nm-pen-chip[data-key="${symKey}"]`);
    assert.equal(await symChip.textContent(),'기호 확인');
    await symChip.click();
    const fix = p.locator('.nm-pen-pad input');
    assert.equal(await fix.inputValue(),'');
    for(const invalid of ['x','0x10','1e2','3,4']){
      await fix.fill(invalid); await p.click('.nm-pen-pad button[type=submit]');
      assert.equal(await fix.evaluate(el => el.validity.valid),false);
      assert.equal((await results())[symKey],'ask');
    }
    await fix.fill(String(observed[0].spec.a[0])); await p.click('.nm-pen-pad button[type=submit]');
    assert.equal((await results())[symKey],'fixed-o');
    report.symbols = { review:crossCases.length, digits:[4,7,9], fixed:true };
    await p.goto(base + '?w=2026-W49&c=C29&r=1&mode=pen');
    await p.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn() && window.NM_PEN_DIGITS);
    const finalIndex = await p.evaluate(() => [...document.querySelectorAll('.nm-w2-item[data-pen-ans]')]
      .findIndex(el => el.dataset.primeItem === '18'));
    const final = await geo(finalIndex);
    assert.equal(final.boxes.length,7);
    for(const [i,value] of final.spec.a.entries()){
      const b = final.boxes[i];
      const h = Math.min(b.h*.7, b.w / (.85 * String(value).length));
      await write(value,b.x + 3,b.y + (b.h - h)/2,h);
    }
    await p.click('[data-pen=plus]');
    await grade();
    assert.equal((await results())[await keyOf(finalIndex)],'o','prime final check under enlargement');
    await p.click('#wsPhoto');
    assert.equal(await p.evaluate(() => NM_PEN_SHEET.isOn()),false);
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(() => NM_PEN_SHEET.isOn()),true);
    report.prime = {finalCheck:true, zoom:true, restorePen:true};
    await p.goto(base + '?w=2026-W49&c=C32&r=2&mode=pen');
    await p.waitForFunction(() => window.NM_WS_READY && NM_PEN_SHEET.isOn() && window.NM_PEN_DIGITS);
    const fraction = await p.evaluate(() => {
      const items = [...document.querySelectorAll('.nm-w2-page .nm-w2-item[data-pen-ans]')];
      return items.findIndex(el => el.closest('[data-ws-topic="MD9"]') && JSON.parse(el.dataset.penAns).a?.length === 2);
    });
    const fractionItem = p.locator('.nm-w2-page .nm-w2-item[data-pen-ans]').nth(fraction);
    await fractionItem.scrollIntoViewIfNeeded();
    const fractionBoxes = await fractionItem.evaluate(el => NM_MIDDLE_PAPER.answerBoxes(el).map(e => {
      const r = e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};
    }));
    assert.ok(fractionBoxes[0].y < fractionBoxes[1].y,'first answer box is the numerator');
    const fractionValues = JSON.parse(await fractionItem.getAttribute('data-pen-ans')).a;
    for(const [i,value] of fractionValues.entries()){
      const box = fractionBoxes[i], h = Math.min(box.h*.65,box.w / (.85*String(value).length));
      await write(value,box.x+3,box.y+(box.h-h)/2,h);
    }
    await p.click('[data-pen=plus]');
    await grade();
    assert.equal((await results())[await keyOf(fraction)],'o');
    report.middleFraction = true;
    const oldParams = 'w=2026-W49&c=C30&r=2';
    await p.evaluate(query => localStorage.setItem('nm_pen_v2:'+query,JSON.stringify({
      pages:{3:[{p:[[20,20],[24,25]],pen:true}]},fix:{},self:{}
    })),oldParams);
    await p.goto(base + '?' + oldParams);
    await p.waitForFunction(() => window.NM_WS_READY === true);
    assert.ok(await p.getByRole('link',{name:'이전 필기 보기'}).isVisible());
    assert.equal(await p.evaluate(() => Object.keys(NM_PEN_SHEET._state().data.pages).length),0);
    await p.getByRole('link',{name:'이전 필기 보기'}).click();
    await p.waitForFunction(() => window.NM_WS_READY === true && window.NM_PEN_SHEET.isOn());
    assert.equal(await p.locator('.nm-middle-paper').count(),0);
    assert.equal(await p.evaluate(() => NM_PEN_SHEET._state().data.pages[3].length),1);
    report.middleLegacyInk = true;
    const firstEdition = 'w=2026-W49&c=C30&r=3';
    await p.evaluate(query => localStorage.setItem('nm_pen_v2:'+query+'&layout=middle-1',JSON.stringify({
      pages:{3:[{p:[[20,20],[24,25]],pen:true}]},fix:{},self:{}
    })),firstEdition);
    await p.goto(base + '?' + firstEdition);
    await p.waitForFunction(() => window.NM_WS_READY === true);
    assert.equal(new URL(await p.getByRole('link',{name:'이전 필기 보기'}).getAttribute('href')).searchParams.get('layout'),'middle-1');
    await p.getByRole('link',{name:'이전 필기 보기'}).click();
    await p.waitForFunction(() => window.NM_WS_READY === true && window.NM_PEN_SHEET.isOn());
    assert.equal(await p.locator('.nm-middle-type').count(),0);
    assert.equal(await p.evaluate(() => NM_PEN_SHEET._state().data.pages[3].length),1);

    assert.deepEqual(errors, [], 'page errors'); assert.deepEqual(external, [], 'no external requests');
    await ctx.close();
    console.log('PEN_SHEET_BROWSER_OK', JSON.stringify(report));
  }finally{ await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
