/* ============================================================
   Numbers of Magic — 주간 학습지 펜으로 풀기 · 바로 채점 (app/pen-sheet.js, 2026-11-16)
   원장 「태블릿에서 펜으로 풀고 바로 채점되는 기능」 → 「주간 학습지 그대로」.

   ws.html 위 막대의 「펜으로 풀기」를 누르면 학습지 쪽마다 투명한 종이를 얹는다.
     · 펜(애플 펜슬·S펜)이나 손가락으로 쓴다. 펜을 한 번이라도 쓰면 그다음부터 손가락·손바닥은 글씨로 안 친다
       (손바닥이 닿아 생기는 낙서를 막는다). 두 손가락으로 종이를 확대·축소하거나 옮긴다.
     · 쓴 것은 이 기기에 학습지마다 저장된다(localStorage). 아무 데도 보내지 않는다.
   「필기 채점」:
     · 정답이 정수인 문항(exam.js penAnswerSpec → 칸의 data-pen-ans)은 답 칸(네모)에 쓴 글씨를 읽는다
       (app/pen-digits.js). 네모가 없으면 그 문항 칸의 맨 아랫줄 글씨(세로셈의 답 줄, 「답:」 줄)를 읽는다.
     · 맞으면 빨간 ○, 다르면 읽은 값을 보여 주고 확인받는다. 확인한 답이 다를 때만 ✕.
       자신 없게 읽은 것은 ○✕를 하지 않고 「다시 읽기」로 묻는다. 아무것도 안 쓴 문항은 「답 없음」.
     · 분수·식·그림·고르기 답은 「스스로 ○✕」 — 학습지 맨 뒤 정답지와 비교해 아이가 눌러 표시한다.
   인쇄·PDF에는 펜 글씨와 채점 표시가 나오지 않는다(@media print 에서 숨김).
   ============================================================ */
(function(){
'use strict';
/* 숫자 읽기(모델 73KB)는 처음 「펜으로 풀기」를 누를 때만 받는다 — 보거나 인쇄만 하는 사람은 안 받는다 */
const PEN_V = '20261204-handwriting-variants';
let D = window.NM_PEN_DIGITS || null, dReady = null;
function loadDigits(){
  if(D) return Promise.resolve(D);
  if(dReady) return dReady;
  const add = src => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error(src)); document.head.appendChild(sc); });
  dReady = (window.NM_PEN_DIGIT_MODEL ? Promise.resolve() : add('app/pen-digits-model.js?v=' + PEN_V))
    .then(() => window.NM_PEN_DIGITS ? null : add('app/pen-digits.js?v=' + PEN_V))
    .then(() => (D = window.NM_PEN_DIGITS))
    .catch(e => { dReady = null; throw e; });
  return dReady;
}
const qs = new URLSearchParams(location.search);
const lang = ['en', 'zh'].includes(qs.get('l')) ? qs.get('l') : 'ko';
const t = (ko, en, zh) => lang === 'en' ? en : lang === 'zh' ? zh : ko;
const savedParams = new URLSearchParams(qs);
['auto', 'l', 'boxes', 'mode', 'pg', 'ck'].forEach(key => savedParams.delete(key));
window.NM_PRIME_WORKSHEET?.storageParams(qs, savedParams);
const editions = window.NM_MIDDLE_PAPER;
editions?.storageParams(qs, savedParams);
if(editions?.outerEdition(qs) && !qs.has('layout') && !qs.has('boxes') && qs.get('auto')!=='0' &&
   qs.get('mode')!=='photo' && !hasSavedLayout('nm_pen_v2:'+savedParams.toString())){
  const previous = new URLSearchParams(savedParams);
  previous.delete('layout');
  if(['nm_pen_v1:','nm_pen_v2:'].some(prefix=>hasMarks(load(prefix+previous.toString())))){
    window.NM_PEN_ARCHIVED_OUTER = true;
    savedParams.delete('layout');
  }
}
const oldKey = 'nm_pen_v1:' + savedParams.toString();
const newKey = 'nm_pen_v2:' + savedParams.toString();
const originalData = load(oldKey);
function hasMarks(data){
  return Object.values(data.pages).some(strokes => strokes && strokes.length) ||
    Object.keys(data.fix).length > 0 || Object.keys(data.self).length > 0;
}
const hasOriginalInk = hasMarks(originalData);
function previousInkLayout(){
  const paper = window.NM_MIDDLE_PAPER, outer = paper?.outerEdition(qs);
  const current = outer || paper?.edition(qs);
  if(!current)return null;
  const previous = new URLSearchParams(savedParams);
  const hasInk = () => ['nm_pen_v1:','nm_pen_v2:'].some(prefix => hasMarks(load(prefix + previous.toString())));
  const editions = outer
    ? (qs.get('c')==='C21' ? [paper.OUTER_VERSION,paper.C21_OUTER_VERSION,'course-1'] : [paper.OUTER_VERSION,'course-1'])
    : [paper.VERSION,...paper.ARCHIVED];
  for(const archived of editions.slice(editions.indexOf(current)+1)){
    previous.set('layout',archived);
    if(hasInk())return archived;
  }
  previous.delete('layout');
  return hasInk() ? 'legacy' : null;
}
// Coordinates of earlier strokes belong to the sheet on which they were written.
window.NM_ORIGINAL_ANSWER_BOXES = qs.get('boxes') === 'original'
  || (!qs.has('boxes') && qs.get('auto') !== '0' && hasOriginalInk && !hasSavedLayout(newKey));
const KEY = window.NM_ORIGINAL_ANSWER_BOXES ? oldKey : newKey;
function hasSavedLayout(key){
  try{ return localStorage.getItem(key) !== null; }catch(e){ return false; }
}
const INK = '#1b2340', RED = '#d93025';

let on = false, tool = 'pen', penSeen = false, pages = [], data = load(), undo = [], results = {};
function load(key = KEY){ try{ const v = JSON.parse(localStorage.getItem(key) || 'null'); if(v && v.pages) return { pages: v.pages, fix: v.fix || {}, self: v.self || {} }; }catch(e){} return { pages: {}, fix: {}, self: {} }; }
let saveT = 0;
function flush(){
  if(!saveT) return;
  if(active?.removed){ save(); return; }
  clearTimeout(saveT); saveT = 0;
  try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){ note(t('이 기기에 저장 공간이 모자라 펜 글씨를 저장하지 못했어요.', 'Not enough storage to keep the pen writing.', '存储空间不足，无法保存笔迹。')); }
}
function save(){ clearTimeout(saveT); saveT = setTimeout(flush, 250); }
addEventListener('pagehide', () => { cancelPointers(); flush(); });
document.addEventListener('visibilitychange', () => { if(document.hidden){ cancelPointers(); flush(); } });

/* ---------- 화면 틀 ---------- */
function css(){
  if(document.getElementById('nmPenCss')) return;
  const st = document.createElement('style'); st.id = 'nmPenCss';
  st.textContent = `
  .nm-pen-layer{position:absolute;inset:0;z-index:4;touch-action:none;cursor:crosshair}
  .nm-pen-layer canvas{position:absolute;left:0;top:0;width:100%;height:100%}
  .nm-pen-marks{position:absolute;inset:0;z-index:5;pointer-events:none}
  .nm-pen-ring{position:absolute;border:3px solid ${RED};border-radius:50%;opacity:.9}
  .nm-pen-x{position:absolute;color:${RED};font:900 30px/1 system-ui,sans-serif}
  .nm-pen-chip{position:absolute;pointer-events:auto;max-width:46mm;padding:3px 8px;border-radius:999px;border:1.5px solid #c9d6ef;background:#fff;color:#1b2340;font:700 12px/1.35 Pretendard,system-ui,sans-serif;box-shadow:0 2px 8px rgba(20,27,93,.15);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .nm-pen-chip.x{border-color:#f0b4ae;color:#a3261b}
  .nm-pen-chip.ask{border-color:#e9c46a;background:#fff8e1;color:#6b4e00}
  .nm-pen-chip.blank{color:#6b7280}
  .nm-pen-chip.self{border-style:dashed}
  .nm-pen-chip.self[data-mark=o]{border:2px solid ${RED};color:${RED}}
  .nm-pen-chip.self[data-mark=x]{border:2px solid ${RED};color:${RED};background:#fff1f0}
  .nm-pen-bar{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:max(10px,env(safe-area-inset-bottom));z-index:30;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:calc(100vw - 20px);padding:8px;border-radius:18px;background:#fff;border:1px solid #e0e9f8;box-shadow:0 8px 28px rgba(20,27,93,.22);font-family:Pretendard,system-ui,sans-serif}
  .nm-pen-bar[hidden]{display:none}
  .nm-pen-tools,.nm-pen-zoom{display:flex;align-items:center;justify-content:center;gap:3px}
  .nm-pen-bar button{min-height:44px;min-width:44px;padding:6px 12px;border:1px solid #e0e9f8;border-radius:12px;background:#f2f6fd;color:#1b2340;font:700 15px/1 Pretendard,system-ui,sans-serif;cursor:pointer}
  .nm-pen-bar button[aria-pressed=true]{background:#243184;border-color:#243184;color:#fff}
  .nm-pen-bar .nm-pen-grade{background:#edf8f3;color:#135b45;border-color:#89c2ad}
  .nm-pen-bar [data-pen=fit]{min-width:57px;font-variant-numeric:tabular-nums}
  .nm-pen-bar [data-pen=minus],.nm-pen-bar [data-pen=plus]{font-size:20px}
  .nm-pen-bar button:disabled{opacity:.45;cursor:default}
  @media (max-width:720px){
    .nm-pen-bar{bottom:max(4px,env(safe-area-inset-bottom));gap:4px;padding:5px}
    .nm-pen-bar button{font-size:14px;padding-inline:5px}
    .nm-pen-bar .nm-pen-tools{flex-wrap:wrap;max-width:100%}
  }
  .nm-pen-bar button:focus-visible,.nm-pen-chip:focus-visible{outline:3px solid #2a6df4;outline-offset:2px}
  .nm-pen-sum{position:fixed;top:64px;left:0;right:0;margin:0 auto;width:max-content;z-index:31;padding:10px 16px;border-radius:14px;background:#fff;border:1px solid #e0e9f8;box-shadow:0 8px 28px rgba(20,27,93,.2);color:#1b2340;font:700 15px/1.5 Pretendard,system-ui,sans-serif;text-align:center;max-width:calc(100vw - 24px)}
  .nm-pen-sum b{color:#243184}
  .nm-pen-pad{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(20,27,64,.35)}
  .nm-pen-pad form{width:min(92vw,340px);padding:18px;border-radius:18px;background:#fff;box-shadow:0 12px 40px rgba(20,27,93,.3);font-family:Pretendard,system-ui,sans-serif;color:#1b2340}
  .nm-pen-pad p{margin:0 0 10px;line-height:1.5;word-break:keep-all}
  .nm-pen-pad input{width:100%;box-sizing:border-box;font:800 28px/1.2 inherit;padding:10px;border:2px solid #c9d6ef;border-radius:12px;text-align:center}
  .nm-pen-pad .row{display:flex;gap:8px;margin-top:12px}
  .nm-pen-pad button{flex:1;min-height:46px;border-radius:12px;border:1px solid #e0e9f8;background:#f2f6fd;font:800 16px inherit;color:#1b2340}
  .nm-pen-pad button[type=submit]{background:#243184;color:#fff;border-color:#243184}
  body.nm-pen-on .ws-bar{z-index:32}
  @media screen{
    html.nm-pen-view{overflow-x:clip}
    body.nm-pen-on{overflow-x:clip;overflow-anchor:none;padding-bottom:calc(var(--pen-extra,0px) + 160px)}
    body.nm-pen-on>.nm-print-sheet{touch-action:none;transform-origin:center top;transform:translateX(var(--pen-shift,0%)) scale(var(--pen-scale,1))}
    body.nm-pen-on[data-pen-tool=move] .nm-pen-layer{cursor:grab}
  }
  @media print{.nm-pen-layer,.nm-pen-marks,.nm-pen-bar,.nm-pen-sum,.nm-pen-pad{display:none!important}}`;
  document.head.appendChild(st);
}

/* ---------- 쪽마다 종이 ---------- */
function unitScale(pg){ const r = pg.el.getBoundingClientRect(); return pg.el.offsetWidth / (r.width || 1); }
function toUnits(pg, e){ const r = pg.el.getBoundingClientRect(), k = pg.el.offsetWidth / (r.width || 1); return [Math.round((e.clientX - r.left) * k * 10) / 10, Math.round((e.clientY - r.top) * k * 10) / 10]; }
function rectUnits(pg, el){
  const r = pg.el.getBoundingClientRect(), e = el.getBoundingClientRect(), k = pg.el.offsetWidth / (r.width || 1);
  return { x: (e.left - r.left) * k, y: (e.top - r.top) * k, w: e.width * k, h: e.height * k };
}
function setupPage(el, idx){
  const layer = document.createElement('div'); layer.className = 'nm-pen-layer';
  const cv = document.createElement('canvas'); layer.appendChild(cv);
  const marks = document.createElement('div'); marks.className = 'nm-pen-marks';
  el.appendChild(layer); el.appendChild(marks);
  const pg = { el, idx, layer, cv, marks, ctx: cv.getContext('2d'), k: 1 };
  if(!data.pages[idx]) data.pages[idx] = [];
  cv.width = cv.height = 1;
  return pg;
}
// Do not allocate a zoomed retina canvas for every A4 page. Mobile browsers
// may discard the tab on long worksheets. Only visible ink needs a bitmap.
function syncCanvas(pg){
  if(active?.pg === pg) return;
  const r = pg.el.getBoundingClientRect();
  if(on && r.bottom >= -150 && r.top <= document.documentElement.clientHeight + 150 && data.pages[pg.idx].length){
    sizeCanvas(pg);
  }else if(pg.cv.width > 1){
    pg.cv.width = pg.cv.height = 1;
  }
}
function sizeCanvas(pg){
  const r = pg.el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1, 1600 / r.width);
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if(pg.cv.width === w && pg.cv.height === h) return;
  pg.cv.width = w; pg.cv.height = h;
  pg.k = w / (pg.el.offsetWidth || 1);
  redraw(pg);
}
function strokePath(ctx, s){
  const p = s.p; if(!p.length) return;
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  if(p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
  for(let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.stroke();
}
function redraw(pg){
  if(pg.cv.width === 1) return;
  const c = pg.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pg.cv.width, pg.cv.height);
  c.setTransform(pg.k, 0, 0, pg.k, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.2;
  data.pages[pg.idx].forEach(s => strokePath(c, s));
}

/* ---------- 확대·이동 ---------- */
// --ws-zoom fits the paper to the viewport. Magnify the rendered sheet without
// reflowing the problems. The answer boxes and ink share this exact transform.
let sheet, scale = 1, resizeT, resumeView;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function focusPoint(){
  const header = document.getElementById('wsBar');
  return [document.documentElement.clientWidth / 2,
    ((header?.getBoundingClientRect().bottom || 0) + (bar?.getBoundingClientRect().top || innerHeight)) / 2];
}
function anchorAt([x, y]){
  const r = sheet.getBoundingClientRect();
  return [(x - r.left) / r.width, (y - r.top) / r.height];
}
function navigate(value, point = focusPoint(), anchor = anchorAt(point)){
  const r = sheet.getBoundingClientRect(), viewport = document.documentElement.clientWidth;
  const next = clamp(value, 1, 4), w = r.width / scale, h = r.height / scale;
  const limit = Math.max(0, (w * next - viewport) / 2);
  const dx = clamp(point[0] - viewport / 2 - (anchor[0] - .5) * w * next, -limit, limit);
  const top = scrollY + r.top + anchor[1] * h * next - point[1];
  sheet.style.setProperty('--pen-shift', (100 * dx / w) + '%');
  sheet.style.setProperty('--pen-scale', next);
  document.body.style.setProperty('--pen-extra', (h * (next - 1)) + 'px');
  window.scrollTo(0, top);
  if(scale !== next){
    scale = next;
    bar.querySelector('[data-pen=fit]').textContent = Math.round(100 * next) + '%';
    bar.querySelector('[data-pen=minus]').disabled = next <= 1;
    bar.querySelector('[data-pen=plus]').disabled = next >= 4;
    refreshSoon();
  }
}
function refreshSoon(){
  clearTimeout(resizeT);
  resizeT = setTimeout(() => { if(on) pages.forEach(syncCanvas); }, 120);
}

/* ---------- 펜·손가락 ---------- */
// One gesture for the entire worksheet, even with fingers on adjacent pages.
const touches = new Map();
let active = null, gesture = null, lastPen = 0;
function contact(){
  const [a, b = a] = touches.values();
  return { point: [(a[0]+b[0])/2,(a[1]+b[1])/2], span: Math.hypot(a[0]-b[0],a[1]-b[1]) };
}
function beginGesture(){
  const { point, span } = contact();
  gesture = { anchor: anchorAt(point), scale, span };
}
function cancelInk(){
  if(!active) return;
  const { pg, removed } = active;
  if(removed) removed.reverse().forEach(r => data.pages[pg.idx].splice(r.i, 0, r.s));
  active = null; redraw(pg);
}
function cancelPointers(){
  cancelInk(); gesture = null; touches.clear();
}
function bindPointers(){
  const byLayer = new Map(pages.map(pg => [pg.layer, pg]));
  sheet.addEventListener('pointerdown', e => {
    if(!on || e.button > 0) return;
    const pg = byLayer.get(e.target.closest('.nm-pen-layer'));
    const pen = e.pointerType === 'pen', touch = e.pointerType === 'touch';
    if(pen){ penSeen = true; lastPen = Date.now(); cancelPointers(); }
    if(touch){
      if(active?.pen || e.width > 55 || e.height > 55) return;
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if(touches.size >= 2){
        cancelInk(); beginGesture(); return;
      }
      if(penSeen || !pg){
        if(Date.now() - lastPen > 350) beginGesture();
        return;
      }
    }
    if(!pg || active || gesture) return;
    e.preventDefault(); try{ pg.layer.setPointerCapture(e.pointerId); }catch(err){}
    if(tool === 'move'){
      touches.set(e.pointerId, [e.clientX, e.clientY]); beginGesture(); return;
    }
    sizeCanvas(pg);
    active = { pg, pen, id:e.pointerId, p:[toUnits(pg, e)] };
    if(tool === 'erase'){ active.removed = []; eraseAt(pg, active.p[0], active); }
    else strokePath(pg.ctx, active);
  }, { passive: false });
  sheet.addEventListener('pointermove', e => {
    if(!on) return;
    if(touches.has(e.pointerId)){
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      if(gesture){
        const { point, span } = contact();
        navigate(gesture.scale * (gesture.span ? span / gesture.span : 1), point, gesture.anchor);
        return;
      }
    }
    if(e.pointerId !== active?.id) return;
    e.preventDefault();
    const pg = active.pg, c = pg.ctx;
    const evs = e.getCoalescedEvents?.();
    (evs?.length ? evs : [e]).forEach(ev => {
      const q = toUnits(pg, ev);
      if(active.removed){ eraseAt(pg, q, active); return; }
      const last = active.p[active.p.length - 1];
      if(Math.abs(q[0] - last[0]) + Math.abs(q[1] - last[1]) < 0.6) return;
      c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(q[0], q[1]); c.stroke(); active.p.push(q);
    });
  }, { passive: false });
  const end = e => {
    if(touches.delete(e.pointerId) && gesture){
      gesture = null;
      if(touches.size) beginGesture();
    }
    if(e.pointerId !== active?.id) return;
    if(active.pen) lastPen = Date.now();
    if(e.type !== 'pointerup'){ cancelInk(); return; }
    const { pg, removed, p } = active; active = null;
    if(removed){
      if(removed.length){ undo.push({ type: 'erase', page: pg.idx, items: removed }); staleAround(pg, removed.map(r => r.s)); save(); }
    }else{
      data.pages[pg.idx].push({ p }); undo.push({ type: 'add', page: pg.idx });
      staleAround(pg, [{ p }]); save();
    }
  };
  ['pointerup','pointercancel','lostpointercapture'].forEach(name => sheet.addEventListener(name, end));
  addEventListener('blur', cancelPointers);
  // iPad 사파리: 펜슬로 끌면 화면이 같이 움직이는 것을 막는다.
  sheet.addEventListener('touchstart', e => { if(on && [...e.touches].some(x => x.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
}
function eraseAt(pg, q, cur){
  const list = data.pages[pg.idx], R = 9;
  for(let i = list.length - 1; i >= 0; i--){
    if(list[i].p.some(([x, y]) => Math.abs(x - q[0]) < R && Math.abs(y - q[1]) < R)){
      cur.removed.push({ i, s: list[i] }); list.splice(i, 1);
    }
  }
  if(cur.removed.length) redraw(pg);
}
function doUndo(){
  const a = undo.pop(); if(!a) return;
  const pg = pages[a.page], list = data.pages[a.page];
  if(a.type === 'add') staleAround(pg, [list.pop()]);
  else if(a.type === 'erase') a.items.slice().reverse().forEach(r => list.splice(r.i, 0, r.s));
  else if(a.type === 'clear') data.pages[a.page] = a.items;
  syncCanvas(pg); redraw(pg); save();
}

/* ---------- 채점 ---------- */
function items(pg){ return [...pg.el.querySelectorAll('.nm-w2-item[data-pen-ans]')]; }
function itemKey(pg, i){ return pg.idx + ':' + i; }
function sb(p){ let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; p.forEach(([x, y]) => { if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
function centerIn(s, r, pad){ const b = sb(s.p); const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return cx >= r.x - pad && cx <= r.x + r.w + pad && cy >= r.y - pad && cy <= r.y + r.h + pad; }
function overlapRatio(s, r){
  const b = sb(s.p), w = Math.max(1, b.w), h = Math.max(1, b.h);
  const ix = Math.min(b.x1 + 0.5, r.x + r.w) - Math.max(b.x0 - 0.5, r.x), iy = Math.min(b.y1 + 0.5, r.y + r.h) - Math.max(b.y0 - 0.5, r.y);
  return ix > 0 && iy > 0 ? (ix * iy) / ((w + 1) * (h + 1)) : 0;
}
function grow(r, k){ const dx = r.w * k, dy = r.h * k; return { x: r.x - dx, y: r.y - dy, w: r.w + 2 * dx, h: r.h + 2 * dy }; }
// The last ruled row holds the answer. Carries, borrowing and the
// two intermediate rows of long multiplication are working space.
function verticalAnswer(pg, el){
  const row = el.querySelector('.nm-print-vp-bot:last-child');
  if(!row) return null;
  const r = rectUnits(pg, row), rule = row.previousElementSibling;
  const top = rule?.matches('.nm-print-vp-line') ? rectUnits(pg, rule).y : r.y;
  return { x: r.x - r.w * .2, w: r.w * 1.4, y: top, h: r.y + r.h * 1.2 - top };
}
// The digit classifier only knows 0..9. A letter or multiplication sign can
// therefore get a confident digit score. Check geometry before reading an
// integer, independently of the answer key and of the pen-lift order.
function looksLikeX(paths){
  const b = D.bbox(paths);
  if(!b.h || b.w < .28*b.h || b.w > 2.1*b.h) return false;
  // Unequal arms often put the crossing well off centre. For two strokes
  // whose chords form opposite diagonals, check their interior intersection.
  if(paths.length === 2){
    const [a,c] = paths.map(path => {
      const [x,y] = path[0], [x1,y1] = path[path.length-1];
      const u=x1-x, v=y1-y;
      if(Math.abs(u)<.14*b.w || Math.abs(v)<.35*b.h) return null;
      const straight = path.every(([px,py]) => Math.abs((px-x)*v-(py-y)*u) < .25*(u*u+v*v));
      return straight ? {x,y,u,v} : null;
    });
    if(a && c && a.u*a.v*c.u*c.v < 0){
      const det=a.u*c.v-c.u*a.v, dx=c.x-a.x, dy=c.y-a.y;
      const i=(dx*c.v-dy*c.u)/det, j=(dx*a.v-dy*a.u)/det;
      if(i>.06 && i<.94 && j>.06 && j<.94) return true;
    }
  }
  const rows = [.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75].map(y => ({ y, xs:[] }));
  let arms = 0, joins = 0;
  for(const path of paths){
    let px, py;
    for(const [sx, sy] of path){
      const x = (sx-b.x0)/b.w, y = (sy-b.y0)/b.h;
      if(y < .34) arms |= x < .32 ? 1 : x > .68 ? 2 : 0;
      if(y > .66) arms |= x < .32 ? 4 : x > .68 ? 8 : 0;
      if(px != null){
        // Closed loops above AND below the waist are typical of 8.
        if((px < .5) !== (x < .5)){
          const cy = py + (.5-px)*(y-py)/(x-px);
          if(cy < .25) joins |= 1;
          if(cy > .75) joins |= 2;
        }
        for(const row of rows){
          if((py < row.y) !== (y < row.y)) row.xs.push(px + (row.y-py)*(x-px)/(y-py));
        }
      }
      px=x; py=y;
    }
  }
  if(paths.length === 1 && joins){
    const p=paths[0], a=p[0], z=p[p.length-1];
    // A single looped 8 can have a small opening at the top.
    if(Math.abs(a[1]-z[1]) < .24*b.h && Math.abs(a[0]-z[0]) < .65*b.w) return false;
  }
  // In one-stroke cursive the pen may travel up one or both sides.
  // Diagonals exchange left/right positions on either side of the waist.
  function exchange(n,i,j,margin){
    const gaps=rows.filter(row => row.xs.length===n).map(row => row.xs[i]-row.xs[j]);
    return gaps.length >= 4 && Math.min(...gaps) < -margin && Math.max(...gaps) > margin;
  }
  if(paths.length===2 && !joins && exchange(2,0,1,.15)) return true;
  if(paths.length===1){
    const p=paths[0], a=p[0], z=p[p.length-1];
    if(Math.abs(a[1]-z[1])>.55*b.h && !joins && exchange(3,0,2,.15)) return true;
    if(Math.abs(a[0]-z[0])>.7*b.w && Math.abs(a[1]-z[1])<.3*b.h && exchange(4,1,2,.06)) return true;
  }
  // Four arms must meet or nearly meet, including curved, back-to-back arcs.
  return arms === 15 && joins !== 3 && rows.some(({ xs,y }) => y>=.35 && y<=.65 && xs.length >= 2 &&
    Math.min(...xs) > .22 && Math.max(...xs) < .78 && Math.max(...xs)-Math.min(...xs) < .25);
}
function containsX(paths){
  const {groups,H} = D.clusters(paths);
  if(groups.length < 2) return looksLikeX(paths);
  // Do not treat adjacent numerals (e.g. 14) as one crossed symbol.
  // Two curved half-strokes, however, may meet without overlapping.
  return groups.some((g,i) => {
    const ink = g.items.map(p => p.s);
    if(looksLikeX(ink)) return true;
    const next=groups[i+1];
    if(!next || next.x0-g.x1 > .2*H) return false;
    if(next.x0 > g.x1){
      // Only combine horizontally separated strokes when they bow toward
      // one another, as in the handwritten lowercase x made with two arcs.
      if(ink.length !== 1 || next.items.length !== 1) return false;
      const a=ink[0], b=next.items[0].s;
      if(g.x1-Math.max(a[0][0],a[a.length-1][0]) < .1*H ||
         Math.min(b[0][0],b[b.length-1][0])-next.x0 < .1*H) return false;
    }
    return looksLikeX(ink.concat(next.items.map(p => p.s)));
  });
}
/* 한 문항: 읽을 획 고르기 → 읽기 */
function readItem(pg, el, spec){
  const box = rectUnits(pg, el), mine = data.pages[pg.idx].filter(s => centerIn(s, box, 2));
  if(!mine.length) return { blank: true };
  const pts = s => s.p;
  const boxes = (window.NM_MIDDLE_PAPER?.answerBoxes(el) || [...el.querySelectorAll('.fbox,.nm-w2-abox-big')])
    .map(b => grow(rectUnits(pg, b), 0.45));
  let groups = null;
  if(boxes.length){
    const by = boxes.map(() => []);
    mine.forEach(s => { let best = -1, bv = 0.25; boxes.forEach((r, i) => { const v = overlapRatio(s, r); if(v > bv){ bv = v; best = i; } }); if(best >= 0) by[best].push(s); });
    if(spec.a.length > 1 && boxes.length === spec.a.length && by.every(g => g.length)) groups = by;
    else if(by.some(g => g.length)) groups = [by.flat()];
  }
  if(!groups){
    const line = el.querySelector('.nm-print-word-blank, .nm-print-solve-ans');
    if(line){
      const answerLines = el.closest('.nm-middle-paper') && line.querySelectorAll('.nm-w2-blank,.nm-print-solve-line');
      const answer = answerLines?.length ? answerLines[answerLines.length - 1] : line;
      const r = grow(rectUnits(pg, answer), 0.35), g = mine.filter(s => overlapRatio(s, r) > 0.25);
      if(g.length) groups = [g];
      else if(answer !== line) return {blank:true};
    }
  }
  if(!groups){
    const row = verticalAnswer(pg, el);
    if(row){
      const written = mine.filter(s => centerIn(s, row, 0) && overlapRatio(s, row) > .25);
      if(!written.length) return { blank: true };
      groups = [written];
    }
  }
  if(!groups){ const rows = D.rows(mine.map(pts)), low = rows.reduce((a, b) => b.y1 > a.y1 ? b : a); groups = [low.strokes.map(p => ({ p }))]; }
  const at = sb(groups.flat().flatMap(pts));   // 읽은 글씨 자리 — 표시를 그 옆에 붙인다
  if(groups.some(g => containsX(g.map(pts)))) return { symbol:true, at };
  const reads = groups.map(g => D.readNumber(g.map(pts)));
  if(reads.some(r => !r)) return { blank: true };
  if(reads.some(r => r.text.includes('×'))) return { symbol:true, at };
  return { reads, at, text: reads.map(r => r.text).join(', '), conf: Math.min.apply(null, reads.map(r => r.conf)) };
}
function judge(spec, values){ return values.length === spec.a.length && values.every((v, i) => v === spec.a[i]); }
function grade(){
  let o = 0, x = 0, ask = 0, blank = 0, self = 0;
  results = {};
  pages.forEach(pg => {
    pg.marks.innerHTML = '';
    // 아무것도 안 쓴 쪽은 채점하지 않는다(아직 안 푼 쪽에 「답 없음」이 줄줄이 붙지 않게)
    if(!data.pages[pg.idx].length && !items(pg).some((el, i) => data.fix[itemKey(pg, i)] || data.self[itemKey(pg, i)])) return;
    items(pg).forEach((el, i) => {
      const key = itemKey(pg, i); let spec; try{ spec = JSON.parse(el.dataset.penAns); }catch(e){ spec = { self: 1 }; }
      let res;
      if(spec.self){ res = { self: true, mark: data.self[key] || '' }; self++; }
      else if(data.fix[key]){ const v = data.fix[key], rr = readItem(pg, el, spec); res = { fixed: true, text: v.join(', '), ok: judge(spec, v), at: rr.at }; res.ok ? o++ : x++; }
      else{
        const r = readItem(pg, el, spec);
        if(r.blank){ res = { blank: true }; blank++; }
        else if(r.symbol){ res = { ask: true, symbol: true, at: r.at }; ask++; }
        else if(r.conf < 0.8 || !judge(spec,r.reads.map(v => v.value))){ res = { ask: true, text: r.text, at: r.at }; ask++; }
        else{ res = { text: r.text, at: r.at, ok: true }; o++; }
      }
      res.spec = spec; results[key] = res; paintMark(pg, el, key, res);
    });
  });
  summary(o, x, ask, blank, self);
}
function paintMark(pg, el, key, res){
  pg.marks.querySelectorAll(`[data-key="${key}"]`).forEach(n => n.remove());
  const r = rectUnits(pg, el), add = (cls, css, html) => { const n = document.createElement(cls === 'chip' ? 'button' : 'div'); n.dataset.key = key; n.className = cls === 'chip' ? 'nm-pen-chip' : cls; Object.assign(n.style, css); if(html != null) n.innerHTML = html; pg.marks.appendChild(n); return n; };
  const num = el.querySelector('.nm-w2-num'), nr = num ? rectUnits(pg, num) : { x: r.x, y: r.y, w: 18, h: 14 };
  if(res.ok === true) add('nm-pen-ring', { left: (nr.x - 9) + 'px', top: (nr.y - 10) + 'px', width: (nr.w + 18) + 'px', height: (nr.h + 20) + 'px' });
  if(res.ok === false) add('nm-pen-x', { left: (nr.x - 4) + 'px', top: (nr.y - 12) + 'px' }, '✕');
  let label, cls = '';
  if(res.self){ label = res.mark === 'o' ? t('○ 스스로 맞음', '○ marked right', '○ 自评正确') : res.mark === 'x' ? t('✕ 스스로 틀림', '✕ marked wrong', '✕ 自评错误') : t('정답지와 비교해 ○✕', 'Check the answer key: ○/✕', '对照答案 ○✕'); cls = 'self'; }
  else if(res.blank){ label = t('답 없음', 'No answer', '未作答'); cls = 'blank'; }
  else if(res.symbol){ label = t('기호 확인', 'Check symbol', '确认符号'); cls = 'ask'; }
  else if(res.ask){ label = t(`${res.text} · 확인`, `${res.text}? · confirm`, `${res.text}？· 确认`); cls = 'ask'; }
  else if(res.ok){ label = res.fixed ? t(`${res.text} (고침)`, `${res.text} (fixed)`, `${res.text}（已改）`) : res.text; }
  else{ label = t(`${res.text} · 고치기`, `Read as ${res.text} · fix`, `识别为 ${res.text} · 修改`); cls = 'x'; }
  // 읽은 글씨가 있으면 그 오른쪽(자리가 없으면 왼쪽)에, 없으면 문항 칸 오른쪽 위에 붙인다
  const at = res.at, pw = pg.el.offsetWidth;
  const pos = at ? (at.x1 + 140 < pw ? { left: (at.x1 + 6) + 'px', top: ((at.y0 + at.y1) / 2 - 12) + 'px' } : { left: (at.x0 - 6) + 'px', top: ((at.y0 + at.y1) / 2 - 12) + 'px', transform: 'translateX(-100%)' })
    : { left: (nr.x + nr.w + 8) + 'px', top: (nr.y - 5) + 'px' };   // 글씨가 없으면 문항 번호 바로 옆
  const chip = add('chip', pos, null);
  chip.type = 'button'; chip.textContent = label; if(cls) chip.classList.add(cls); if(res.self) chip.dataset.mark = res.mark || '';
  chip.onclick = () => res.self ? cycleSelf(pg, el, key) : askFix(pg, el, key, res);
}
function cycleSelf(pg, el, key){
  const m = data.self[key] || ''; data.self[key] = m === '' ? 'o' : m === 'o' ? 'x' : ''; save();
  results[key] = { self: true, mark: data.self[key], spec: results[key]?.spec }; paintMark(pg, el, key, results[key]); recount();
}
function askFix(pg, el, key, res){
  const spec = res.spec, many = spec.a.length > 1;
  const wrap = document.createElement('div'); wrap.className = 'nm-pen-pad';
  wrap.innerHTML = `<form><p>${res.symbol ? t('x나 ×처럼 보여요. ', 'This looks like x or ×. ', '看起来像 x 或 ×。') : ''}${many ? t(`쓴 답을 차례대로 넣어 주세요(칸마다 쉼표).`, 'Type what you wrote, in order (comma between boxes).', '按顺序输入你写的答案（每格用逗号隔开）。') : res.text ? t('내가 쓴 수와 같은지 확인해요. 다르면 고쳐 주세요.', 'Check that this is what you wrote. Edit it if needed.', '核对你写的数，如有不同请修改。') : t('내가 쓴 답을 넣어 주세요.', 'Type the answer you wrote.', '请输入你写的答案。')}</p>
    <input inputmode="${many ? 'text' : 'numeric'}" autocomplete="off" aria-label="${t('내가 쓴 답', 'My answer', '我的答案')}" value="${res.text ? String(res.text).replace(/[^\d,\- ]/g, '') : ''}">
    <div class="row"><button type="button" data-act="cancel">${t('그만두기', 'Cancel', '取消')}</button><button type="submit">${t('이걸로 채점', 'Grade this', '用这个评分')}</button></div></form>`;
  document.body.appendChild(wrap);
  const input = wrap.querySelector('input'); input.focus(); input.select();
  wrap.querySelector('[data-act=cancel]').onclick = () => wrap.remove();
  wrap.onclick = e => { if(e.target === wrap) wrap.remove(); };
  input.oninput = () => input.setCustomValidity('');
  wrap.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const parts = input.value.trim().split(/[,\s]+/);
    const v = parts.map(Number);
    if(parts.some(s => !/^-?\d+$/.test(s)) || v.some(n => !Number.isSafeInteger(n))){ input.setCustomValidity(t('정수만 넣어 주세요.', 'Whole numbers only.', '请只输入整数。')); input.reportValidity(); return; }
    if(v.length !== spec.a.length){ input.setCustomValidity(t('답칸마다 수를 하나씩 넣어 주세요.', 'Enter one number per box.', '每格输入一个数。')); input.reportValidity(); return; }
    data.fix[key] = v; save(); wrap.remove();
    const r = { fixed: true, text: v.join(', '), ok: judge(spec, v), spec, at: res.at }; results[key] = r; paintMark(pg, el, key, r); recount();
  };
}
function recount(){
  let o = 0, x = 0, ask = 0, blank = 0, self = 0;
  Object.values(results).forEach(r => { if(r.self) self++; else if(r.blank) blank++; else if(r.ask) ask++; else if(r.ok) o++; else x++; });
  summary(o, x, ask, blank, self);
}
function summary(o, x, ask, blank, self){
  let el = document.getElementById('nmPenSum');
  if(!el){ el = document.createElement('div'); el.id = 'nmPenSum'; el.className = 'nm-pen-sum'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  const auto = o + x;
  el.innerHTML = t(`<b>맞음 ${o}</b> · 틀림 ${x}` + (ask ? ` · 확인 ${ask}` : '') + (blank ? ` · 답 없음 ${blank}` : '') + (self ? ` · 스스로 ○✕ ${self}` : '') + `<br><small>표시된 수를 누르면 내가 쓴 답을 확인하거나 고칠 수 있어요.</small>`,
    `<b>${o} right</b> / ${auto} read` + (ask ? ` · confirm ${ask}` : '') + (blank ? ` · blank ${blank}` : '') + (self ? ` · self-check ${self}` : '') + `<br><small>Tap a number to confirm or correct the reading.</small>`,
    `<b>正确 ${o}</b> / 自动评分 ${auto}` + (ask ? ` · 待确认 ${ask}` : '') + (blank ? ` · 未作答 ${blank}` : '') + (self ? ` · 自评 ${self}` : '') + `<br><small>点击数字核对或修改识别结果。</small>`);
  placeSum(el); clearTimeout(summary.t); el.hidden = false; summary.t = setTimeout(() => { el.hidden = true; }, 6000);
}
function placeSum(el){ const b = document.getElementById('wsBar'); el.style.top = ((b ? b.getBoundingClientRect().bottom : 0) + 8) + 'px'; }
/* 채점한 뒤에 그 문항에 더 쓰거나 지우면 그 문항의 채점 표시를 걷는다(다시 「필기 채점」) */
function staleAround(pg, strokes){
  if(!Object.keys(results).length && !Object.keys(data.fix).length) return;
  items(pg).forEach((el, i) => {
    const key = itemKey(pg, i); if((!results[key] && !data.fix[key]) || results[key]?.self) return;
    const vertical = verticalAnswer(pg, el);
    const r = rectUnits(pg, el);
    if(strokes.some(s => s && centerIn(s, r, 2) && (!vertical || centerIn(s, vertical, 0)))){ delete results[key]; delete data.fix[key]; pg.marks.querySelectorAll(`[data-key="${key}"]`).forEach(n => n.remove()); }
  });
}

/* ---------- 막대 ---------- */
let bar = null;
function note(msg){ const el = document.getElementById('nmPenSum') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'nmPenSum', className: 'nm-pen-sum' })); el.textContent = msg; placeSum(el); el.hidden = false; clearTimeout(summary.t); summary.t = setTimeout(() => { el.hidden = true; }, 5000); }
function currentPage(){ let best = pages[0], bd = Infinity; const mid = innerHeight / 2; pages.forEach(pg => { const r = pg.el.getBoundingClientRect(); const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if(d < bd){ bd = d; best = pg; } }); return best; }
function buildBar(){
  bar = document.createElement('div'); bar.className = 'nm-pen-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', t('펜 도구', 'Pen tools', '笔工具'));
  const B = (id, label, title) => `<button type="button" data-pen="${id}" aria-label="${title || label}" title="${title || label}">${label}</button>`;
  bar.innerHTML = '<span class="nm-pen-tools">' + B('pen', t('펜', 'Pen', '笔')) + B('erase', t('지우개', 'Erase', '橡皮'))
    + B('move', t('이동','Move','移动'), t('종이 이동','Move paper','移动纸张'))
    + B('undo', '↶', t('되돌리기', 'Undo', '撤销'))
    + B('clear', t('쪽 지우기', 'Clear', '清空本页'), t('이 쪽 지우기','Clear this page','清空本页')) + '</span>'
    + '<span class="nm-pen-zoom">' + B('minus', '−', t('축소','Zoom out','缩小'))
    + B('fit', '100%', t('화면에 맞추기','Fit to screen','适应屏幕'))
    + B('plus', '+', t('확대','Zoom in','放大')) + '</span>'
    + `<button type="button" class="nm-pen-grade" data-pen="grade">${t('필기 채점', 'Grade ink', '笔迹评分')}</button>`;
  bar.querySelector('[data-pen=minus]').disabled = true;
  bar.onclick = e => {
    const b = e.target.closest('[data-pen]'); if(!b) return;
    const a = b.dataset.pen;
    if(active || gesture) return;
    if(a === 'pen' || a === 'erase' || a === 'move'){ tool = a; paintTools(); }
    else if(a === 'minus' || a === 'plus' || a === 'fit') navigate(a === 'fit' ? 1 : scale + (a === 'minus' ? -.25 : .25));
    else if(a === 'undo') doUndo();
    else if(a === 'clear'){ const pg = currentPage(); if(!pg || !data.pages[pg.idx].length) return; if(!confirm(t('이 쪽에 쓴 것을 모두 지울까요?', 'Clear everything written on this page?', '要清空本页的笔迹吗？'))) return; undo.push({ type: 'clear', page: pg.idx, items: data.pages[pg.idx] }); data.pages[pg.idx] = []; redraw(pg); pg.marks.innerHTML = ''; Object.keys(results).filter(k => k.startsWith(pg.idx + ':')).forEach(k => delete results[k]); save(); }
    else if(a === 'grade'){ b.disabled = true; loadDigits().then(grade, () => note(t('채점 도구를 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.', 'Could not load the grader. Check the connection and try again.', '无法加载评分工具，请检查网络后重试。'))).finally(() => { b.disabled = false; }); }
  };
  document.body.appendChild(bar); paintTools();
}
function paintTools(){ document.body.dataset.penTool = tool; if(bar) bar.querySelectorAll('[data-pen=pen],[data-pen=erase],[data-pen=move]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pen === tool))); }
function setOn(v){
  if(on === !!v) return;
  if(!v){
    cancelPointers(); flush();
    if(scale !== 1){
      resumeView = { scale, anchor: anchorAt(focusPoint()) };
      navigate(1);
    }
  }
  on = !!v; document.body.classList.toggle('nm-pen-on', on);
  document.documentElement.classList.toggle('nm-pen-view', on);
  const btn = document.getElementById('wsPen');
  if(btn) btn.setAttribute('aria-pressed', String(on));
  if(on && !sheet){
    css();
    sheet = document.querySelector('body>.nm-print-sheet');
    pages = [...sheet.querySelectorAll('.nm-w2-page')].map(setupPage);
    bindPointers(); buildBar();
    if(window.IntersectionObserver){
      const lookup = new Map(pages.map(pg => [pg.el, pg]));
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => syncCanvas(lookup.get(entry.target)));
      }, { rootMargin: '150px' });
      pages.forEach(pg => observer.observe(pg.el));
    }else addEventListener('scroll', refreshSoon);
    // Capture the paper position before fitWidth updates --ws-zoom.
    let anchor;
    addEventListener('resize', () => { if(on) anchor = anchorAt(focusPoint()); }, true);
    addEventListener('resize', () => {
      if(on){ navigate(scale, focusPoint(), anchor); refreshSoon(); }
    });
  }
  pages.forEach(pg => {
    pg.layer.style.display = pg.marks.style.display = on ? '' : 'none';
    syncCanvas(pg);
  });
  if(on) loadDigits().catch(() => {});
  if(bar) bar.hidden = !on;
  if(!on){ const s = document.getElementById('nmPenSum'); if(s) s.hidden = true; }
  window.dispatchEvent(new Event('nm-pen-change'));
  if(resumeView){
    if(!on) resumeView.scroll = scrollY;
    else{
      // A cancelled print/photo dialog should leave the pen at the same
      // answer. If the reader has moved elsewhere, keep the new page.
      if(Math.abs(scrollY - resumeView.scroll) < 80) navigate(resumeView.scale, focusPoint(), resumeView.anchor);
      resumeView = null;
    }
  }
}
/* ws.html 이 학습지를 다 그린 뒤 부른다 */
function mount(){
  if(document.getElementById('wsPen')) return;
  if(!document.querySelector('body>.nm-print-sheet .nm-w2-page')) return;
  const host = document.getElementById('wsBar'); if(!host) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'wsPen'; b.className = 'ws-pen'; b.setAttribute('aria-pressed', 'false');
  b.textContent = t('펜으로 풀기', 'Solve with pen', '用笔作答');
  b.onclick = () => { if(!active && !touches.size) setOn(!on); };
  const print = document.getElementById('wsPrint'); if(print) print.before(b); else host.appendChild(b);
  // 이 학습지에 펜 글씨가 남아 있으면 바로 펜 화면으로
  if(qs.get('mode') === 'pen' || (!qs.has('mode') && qs.get('auto') !== '0' && Object.values(data.pages).some(l => l && l.length))) setOn(true);
}
window.NM_PEN_SHEET = { mount, grade, setOn, previousInkLayout, isOn: () => on, _state: () => ({ data, results, penSeen }) };
})();
