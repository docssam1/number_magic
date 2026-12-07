/* 한 장에 한 쪽 / 두 쪽 인쇄(2026-11-28, 원장 「한쪽인쇄 또는 한장에 두쪽인쇄 가능하도록」 → 「메뉴 이동 및 구성 사용자 동선 고려했어?」)
   인쇄하기를 누르면 작은 창에서 고른다 — 위 막대에 늘 붙어 있지 않게(휴대폰에서 막대가 두 줄이 됐다), 고르는 때가 인쇄하는 순간이 되게.
   문자로 받은 학습지(ws.html)와 앱 안 인쇄 편집기(exam.js openPrintEditor) 두 길이 같은 창을 쓴다.
   고른 값은 이 기기에 기억(nm_ws_nup) — 창을 거치지 않는 Ctrl+P 도 그 값으로 인쇄한다.
   두 쪽이면(두 쪽 사이 16mm · 가운데 점선 자르는 선, 2026-11-28 「붙어 있다」) 인쇄 직전에만 html.ws-nup2 + 가로 @page 를 붙여 시트를 두 칸 격자로 보인다. 쪽 DOM은 옮기지 않는다 —
   인쇄 매체로 바뀔 때 정답지가 쪽을 다시 짜서(exam.js paginateAnswers) 묶어 둔 칸이 빈 채로 남았다. */
(function(){
  'use strict';
  var KEY = 'nm_ws_nup';
  var disabled = false;
  var installed = false;

  function lang(){ var l = (document.documentElement.lang || 'ko').slice(0, 2); return l === 'en' || l === 'zh' ? l : 'ko'; }
  function t(ko, en, zh){ var l = lang(); return l === 'en' ? en : l === 'zh' ? zh : ko; }
  function hasCutouts(){ var s = sheet(); return !!(s && s.querySelector('.nm-pt-page')); }
  function get(){ if(disabled || hasCutouts()) return 1; try{ return localStorage.getItem(KEY) === '2' ? 2 : 1; }catch(e){ return 1; } }
  function set(n){ try{ localStorage.setItem(KEY, n === 2 ? '2' : '1'); }catch(e){} }
  function sheet(){ var all = document.querySelectorAll('body>.nm-print-sheet'); return all.length ? all[all.length - 1] : null; }
  function pageCount(){ var s = sheet(); return s ? [].filter.call(s.children, function(e){ return !e.classList.contains('nm-print-wm') && e.tagName !== 'SCRIPT' && e.tagName !== 'STYLE'; }).length : 0; }

  function apply(){
    if(get() !== 2){ clear(); return; }
    if(document.getElementById('ws2upPage')) return;
    /* 맨 뒤에 붙여 exam.js 의 @page{size:A4} 를 이긴다(이름 붙인 @page 는 PDF에서 먹지 않았다) */
    var rule = document.createElement('style'); rule.id = 'ws2upPage'; rule.textContent = '@page{size:A4 landscape;margin:8mm}';
    document.head.appendChild(rule);
    document.documentElement.classList.add('ws-nup2');
  }
  function clear(){
    var rule = document.getElementById('ws2upPage'); if(rule) rule.remove();
    document.documentElement.classList.remove('ws-nup2');
  }

  var CSS = [
    /* 두 쪽 모아: 쪽 폭 190mm 는 그대로 두고 통째로 0.69배, 홀수 쪽 앞에서 종이를 넘긴다 */
    '@media print{',
    ' html.ws-nup2 body>.nm-print-sheet{display:grid!important;grid-template-columns:repeat(2,max-content);justify-content:center;column-gap:16mm;row-gap:0;align-items:start;background:repeating-linear-gradient(to bottom,#b9b3a4 0 2mm,transparent 2mm 4mm) center top/.25mm 100% no-repeat!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    ' html.ws-nup2 body>.nm-print-sheet>*{width:190mm;zoom:.69;break-before:auto!important;page-break-before:auto!important;break-after:auto!important;page-break-after:auto!important}',
    ' html.ws-nup2 body>.nm-print-sheet>:nth-child(2n+1){break-before:page!important;page-break-before:always!important}',
    ' html.ws-nup2 body>.nm-print-sheet>:first-child{break-before:auto!important;page-break-before:auto!important}',
    ' .nm-nup-back{display:none!important}',
    '}',
    /* 고르는 창 — 학습지 위 막대와 같은 결(흰 바탕 · 얇은 선 · 남색 하나) */
    '.nm-nup-back{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,27,52,.42);font-family:Pretendard,"Noto Sans KR",system-ui,sans-serif;-webkit-font-smoothing:antialiased}',
    /* 인쇄 편집기가 열려 있으면 편집기 말고는 다 숨긴다(body.nm-pe-modal-open> :not(.nm-pe-overlay)) — 이 창은 그 위에 보여야 한다 */
    'html body.nm-pe-modal-open>div.nm-nup-back{display:flex!important}',
    '@media print{html body>div.nm-nup-back,html body.nm-pe-modal-open>div.nm-nup-back{display:none!important}}',
    '.nm-nup{width:min(420px,100%);box-sizing:border-box;padding:20px;border-radius:18px;background:#fff;color:#1b2340;box-shadow:0 18px 48px rgba(20,27,93,.22)}',
    '.nm-nup h2{margin:0 0 4px;font-size:19px;font-weight:800;letter-spacing:-.02em}',
    '.nm-nup p{margin:0 0 14px;color:#6b7391;font-size:14px;line-height:1.5;word-break:keep-all}',
    '.nm-nup-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.nm-nup-opt{display:flex;flex-direction:column;align-items:center;gap:8px;min-height:44px;padding:14px 8px 12px;border:1.5px solid #dfe5f1;border-radius:14px;background:#fff;color:#1b2340;font:inherit;cursor:pointer;text-align:center}',
    '.nm-nup-opt[aria-checked=true]{border-color:#243184;background:#f3f5fd;box-shadow:inset 0 0 0 1px #243184}',
    '.nm-nup-opt:focus-visible{outline:3px solid #2a6df4;outline-offset:2px}',
    '.nm-nup-opt svg{display:block;height:58px;width:auto}',
    '.nm-nup-opt b{font-size:15px;font-weight:800;letter-spacing:-.02em;word-break:keep-all}',
    '.nm-nup-opt small{color:#6b7391;font-size:13px;font-weight:500;line-height:1.4;font-variant-numeric:tabular-nums;word-break:keep-all}',
    '.nm-nup-acts{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}',
    '.nm-nup-acts button{min-height:44px;padding:0 18px;border:1px solid #cfd6e6;border-radius:12px;background:#fff;color:#243184;font:700 15px/1 inherit;cursor:pointer}',
    '.nm-nup-acts .nm-nup-go{background:#243184;border-color:#243184;color:#fff}',
    '.nm-nup-acts button:focus-visible{outline:3px solid #2a6df4;outline-offset:2px}'
  ].join('\n');

  /* 종이 그림 — 세로 한 쪽 / 가로에 두 쪽(줄 몇 개로 글을 흉내) */
  function paperSvg(n){
    var lines = function(x, y, w){ var s = ''; for(var i = 0; i < 5; i++) s += '<rect x="' + x + '" y="' + (y + i * 7) + '" width="' + (i === 4 ? w * .6 : w) + '" height="2.4" rx="1.2" fill="#c3cbe0"/>'; return s; };
    if(n === 1) return '<svg viewBox="0 0 44 60" aria-hidden="true"><rect x="1" y="1" width="42" height="58" rx="3" fill="#fff" stroke="#8a95b8" stroke-width="1.5"/><rect x="7" y="8" width="20" height="4" rx="2" fill="#243184"/>' + lines(7, 18, 30) + '</svg>';
    return '<svg viewBox="0 0 84 60" aria-hidden="true"><rect x="1" y="1" width="82" height="58" rx="3" fill="#fff" stroke="#8a95b8" stroke-width="1.5"/>' +
      '<rect x="6" y="6" width="34" height="48" rx="2" fill="#fff" stroke="#c3cbe0"/><rect x="44" y="6" width="34" height="48" rx="2" fill="#fff" stroke="#c3cbe0"/>' +
      '<rect x="10" y="11" width="14" height="3" rx="1.5" fill="#243184"/><rect x="48" y="11" width="14" height="3" rx="1.5" fill="#243184"/>' + lines(10, 19, 24).replace(/height="2.4"/g, 'height="2"') + lines(48, 19, 24).replace(/height="2.4"/g, 'height="2"') + '</svg>';
  }

  function install(){
    if(installed) return; installed = true;
    var st = document.createElement('style'); st.id = 'nm-nup-style'; st.textContent = CSS; document.head.appendChild(st);
    window.addEventListener('beforeprint', apply);
    window.addEventListener('afterprint', clear);
    /* beforeprint 가 없는 브라우저(옛 사파리)는 인쇄 매체 전환으로 */
    try{ var mq = matchMedia('print'); var on = function(m){ m.matches ? apply() : clear(); }; mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on); }catch(e){}
  }

  /* ask({pages, onPrint, onCancel}) — 고르는 창을 띄우고, 「인쇄」면 고른 값을 기억한 뒤 onPrint() (기본 window.print()) */
  function ask(o){
    o = o || {}; install();
    var print = typeof o.onPrint === 'function' ? o.onPrint : function(){ window.print(); };
    if(disabled){ print(); return; }
    var old = document.querySelector('.nm-nup-back'); if(old) old.remove();
    var pages = o.pages != null ? o.pages : pageCount();
    var cutouts = hasCutouts(), pick = get();
    var count = function(n){ if(!pages) return ''; var sheets = n === 2 ? Math.ceil(pages / 2) : pages; return t('A4 ' + (n === 2 ? '가로' : '세로') + ' · ' + sheets + '장', 'A4 ' + (n === 2 ? 'landscape' : 'portrait') + ' · ' + sheets + (sheets === 1 ? ' sheet' : ' sheets'), 'A4' + (n === 2 ? '横向' : '纵向') + ' · ' + sheets + '张'); };
    var back = document.createElement('div'); back.className = 'nm-nup-back';
    var titleId = 'nmNupTitle';
    back.innerHTML = '<div class="nm-nup" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '">' +
      '<h2 id="' + titleId + '">' + t('인쇄', 'Print', '打印') + '</h2>' +
      '<p>' + (cutouts ? t('교구 뒷면을 백지로 남기기 위해 한 장에 한 쪽씩 인쇄합니다. 양면 인쇄도 가능합니다.', 'One page per sheet keeps each cut-out reverse blank. Double-sided printing is supported.', '为保留教具背面的空白，每张纸印一页，也可以双面打印。') : t('종이 한 장에 몇 쪽씩 인쇄할지 골라 주세요. 두 쪽이면 글씨가 조금 작아져요.', 'Choose how many pages go on each sheet. With two, the print is a little smaller.', '请选择每张纸印几页。每张两页时字会小一些。')) + '</p>' +
      '<div class="nm-nup-opts" role="radiogroup" aria-label="' + t('한 장에 몇 쪽', 'Pages per sheet', '每张几页') + '">' +
      [1, 2].map(function(n){
        return '<button type="button" class="nm-nup-opt" role="radio" data-n="' + n + '"' + (cutouts && n === 2 ? ' disabled aria-disabled="true"' : '') + ' aria-checked="' + (n === pick) + '" tabindex="' + (n === pick ? 0 : -1) + '">' + paperSvg(n) +
          '<b>' + (n === 1 ? t('한 장에 한 쪽', '1 page per sheet', '每张1页') : t('한 장에 두 쪽', '2 pages per sheet', '每张2页')) + '</b><small>' + count(n) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="nm-nup-acts"><button type="button" class="nm-nup-no">' + t('취소', 'Cancel', '取消') + '</button><button type="button" class="nm-nup-go">' + t('인쇄', 'Print', '打印') + '</button></div></div>';
    document.body.appendChild(back);
    var opts = [].slice.call(back.querySelectorAll('.nm-nup-opt'));
    var before = document.activeElement;
    function choose(n, focus){ if(cutouts && n === 2)return; pick = n; opts.forEach(function(b){ var on = +b.dataset.n === n; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if(on && focus) b.focus(); }); }
    function close(){ back.remove(); document.removeEventListener('keydown', key, true); try{ before && before.focus && before.focus(); }catch(e){} }
    function go(){ set(pick); close(); setTimeout(print, 60); /* 창이 닫힌 화면을 인쇄하도록 한 틱 뒤에 */ }
    function cancel(){ close(); if(typeof o.onCancel === 'function') o.onCancel(); }
    function key(e){
      if(e.key === 'Escape'){ e.preventDefault(); cancel(); }
      else if(e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown'){ if(opts.indexOf(document.activeElement) >= 0){ e.preventDefault(); choose(pick === 1 ? 2 : 1, true); } }
      else if(e.key === 'Tab'){ /* 창 안에서만 돈다 */
        var f = [opts[pick - 1], back.querySelector('.nm-nup-no'), back.querySelector('.nm-nup-go')];
        var i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    opts.forEach(function(b){ b.onclick = function(){ choose(+b.dataset.n, true); }; b.ondblclick = go; });
    back.querySelector('.nm-nup-go').onclick = go;
    back.querySelector('.nm-nup-no').onclick = cancel;
    back.addEventListener('click', function(e){ if(e.target === back) cancel(); });
    document.addEventListener('keydown', key, true);
    back.querySelector('.nm-nup-go').focus();
  }

  window.NM_PRINT_NUP = { install: install, ask: ask, get: get, set: set, apply: apply, clear: clear, pageCount: pageCount,
    disable: function(){ disabled = true; clear(); } };
  install();
})();
