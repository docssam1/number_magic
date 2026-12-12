/* ============================================================
   Numbers of Magic — 시험(Exam) & 인쇄 학습지 모듈
   CURRICULUM_DESIGN.md §6 구현.
   의존: engine/rng.js (NM_RNG), data/threads.js (NM_THREADS),
         engine/generators.js or thread generators (NM_TGEN)
   ============================================================ */
(function(){
'use strict';

/* ── 인쇄 CSS 주입 (1회) ─────────────────────────────── */
(function injectPrintCSS(){
  if(document.getElementById('nm-print-style')) return;
  const s = document.createElement('style');
  s.id = 'nm-print-style';
  s.textContent = `
.nm-print-wm { display: none; }
@media print {
  @page { size: A4; margin: 10mm; }
  body > *:not(.nm-print-sheet) { display: none !important; }
  /* ⚠️ 앱이 body::before/::after 로 깔아 둔 흐린 마을·방 사진(styles.css, 2026-09-16)은
     position:fixed 라 위의 자식 선택자 규칙에 걸리지 않는다 — 그대로 두면 학습지 종이 위에
     마을 지도가 인쇄된다(실제로 그렇게 나왔다). 인쇄에서는 반드시 끈다. */
  body::before, body::after { display: none !important; }
  html, body { background: #fff !important; margin:0 !important; height:auto !important; }
  .nm-print-sheet { width:auto !important; max-width:none !important; margin:0 !important; zoom:1 !important; }
  /* 글꼴은 지정하지 않는다(2026-09-06). 전에는 여기서 sans-serif를 박았는데, 이 <style>은
     exam.js 로딩 시 <head> 끝에 붙어 ws.html의 Pretendard 스택(같은 특이도)을 인쇄 매체에서
     덮어써 PDF 전체가 러너 기본 산세리프(DejaVu)로 나갔다. 페이지(ws.html·styles.css)의
     글꼴 스택을 그대로 물려받는다. */
  .nm-print-sheet { display: block !important; }
  /* 이름 워터마크 — fixed는 인쇄에서 페이지마다 반복된다. 문제를 가리지 않게
     아주 옅게(6%), 흑백 프린터에서도 회색 띠가 아닌 큰 글자로 남는다. */
  .nm-print-wm { display: block !important; position: fixed; top: 46%; left: 0; right: 0;
    text-align: center; transform: rotate(-27deg); font-size: 46px; font-weight: 900;
    color: #1A2233; opacity: .06; letter-spacing: .12em; pointer-events: none; z-index: 0;
    white-space: nowrap; }
}
/* ── 조판 규칙(레이아웃·타이포)만 화면에서도 켠다(2026-09-05, 인쇄 미리보기
   편집기 openPrintEditor) — renderRoundPages 등이 만드는 같은 HTML을 그대로
   화면에 얹어 보여주기 위해서다. 위 블록의 두 규칙(전체 숨기고 .nm-print-sheet만
   보이기·워터마크 fixed 오버레이)은 실제 인쇄에만 필요해 print 전용으로 남겨
   뒀다 — 이 아래는 전부 특정 클래스(.nm-print-*, .nm-w2-*, .nm-cv-*, .nm-ak-*,
   .nm-cp-*, .nm-b10*, .nm-nl*, .nm-bond*, .nm-pp-*)에만 걸리는 순수 조판
   규칙이라, 그 클래스를 달지 않는 일반 화면 UI에는 영향이 없다(전수 grep
   확인, styles.css·main.js 어디도 이 접두어를 쓰지 않는다). */
@media print, screen {
  .nm-print-plan { width: 100%; border-collapse: collapse; font-size: 0.95em; }
  .nm-print-plan th, .nm-print-plan td { border: 1px solid #999; padding: 7px 9px; text-align: left; vertical-align: top; }
  .nm-print-plan th { background: #f0f0f0; font-size: 0.85em; }
  .nm-print-plan .nm-pp-cal { white-space: nowrap; font-weight: 700; }
  .nm-print-plan .nm-pp-magic { font-weight: 700; }
  .nm-pp-note { margin-top: 12px; font-size: 0.85em; color: #555; }
  .nm-print-answer-key { page-break-before: always; }
  .nm-print-header { border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 16px; }
  .nm-print-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  /* 짧은 연산만 있는 학습지는 4열로 촘촘하게(예전 그리드 학습지 밀도). 50문항을
     2열로 뽑으면 장수가 두 배가 된다 — fillPrintGrid가 내용을 보고 붙인다. */
  .nm-print-grid.nm-print-grid-dense { grid-template-columns: repeat(4, 1fr); }
  .nm-print-item { border: 1px solid #ccc; border-radius: 4px; padding: 10px; min-height: 48px; }
  .nm-print-item .nm-q-num { font-weight: bold; font-size: 0.8em; color: #555; }
  .nm-print-item .nm-q-tex { font-size: 1.1em; margin-top: 4px; }
  .nm-print-blank { display: inline-block; min-width: 40px; border-bottom: 2px solid #000; }
  /* 세로셈(예: 34+12=□) 인쇄 박스 — "그리드 학습지" 인쇄가 이 서식을 만들면서도
     CSS가 아예 없어(2026-08-28 발견) 실제로는 안 꾸며진 채 인쇄되고 있었다.
     renderPrint에 통합하며 함께 채움. */
  .nm-print-item-vp { text-align: center; }
  .nm-print-item-vp .nm-q-num { display: block; }
  .nm-print-vp { display: inline-flex; flex-direction: column; min-width: 2.6em; margin: 6px auto 0;
    font-family: "SFMono-Regular", Consolas, monospace; font-size: 1.15em; }
  .nm-print-vp-top { text-align: right; padding: 0 2px 2px; }
  .nm-print-vp-mid { display: flex; justify-content: space-between; gap: 6px; padding: 0 2px 2px; }
  .nm-print-vp-line { border-top: 1.5px solid #000; margin: 0 0 4px; }
  .nm-print-vp-bot { min-height: 1.3em; text-align: right; padding: 0 2px; }
  /* 문장제 — 본문·물음·보기.
     본문을 .nm-q-tex로 찍으면 안 된다. 저학년 학습지(nm-print-age-young)에서
     .nm-q-tex가 1.9em이라 문장 두 줄이 한 페이지를 잡아먹는다(수식 한 줄을
     전제로 잡힌 크기다). 문장은 읽는 글이므로 따로 크기를 준다. */
  .nm-print-word { font-size: 1.02em; line-height: 1.6; margin-top: 4px; word-break: keep-all; }
  .nm-print-wordask { font-size: 1.08em; line-height: 1.55; margin-top: 6px; font-weight: 800; color: var(--w2-strong, #0E2C57);
    word-break: keep-all; }
  /* 보기 — 번호를 붙여 한 줄씩. 답이 보기 번호라 번호가 곧 답이다. */
  .nm-print-choices { margin: 5px 0 0; padding: 0; list-style: none;
    font-size: 0.95em; line-height: 1.5; }
  .nm-print-choices li { margin: 2px 0 0; padding-left: 1.5em; text-indent: -1.5em;
    word-break: keep-all; }
  .nm-print-word-blank { margin-top: 6px; font-size: 0.85em; }
  /* 식 틀 — 문장제인데 답이 '식'인 유형(WP4)이 채워 넣을 자리다. 답 줄("답: ___")을
     대신하므로 둘이 같이 나오지 않는다. 기호뿐이라 언어를 타지 않고, 손으로 크게 쓰는
     자리라 본문보다 키우고 자간을 넓힌다. */
  .nm-print-word-eq { margin-top: 8px; font-size: 1.5em; font-weight: 700; letter-spacing: .22em;
    font-family: "SFMono-Regular", Consolas, monospace; }
  /* WP2 장면(○●) — 연필로 칠하고 지우는 자리라 큼직하게 */
  .nm-wp-scene { margin: 6px 0 2px; padding: 5px 7px; border: 1px solid #cfd6d6; border-radius: 3mm; background: #fff; }
  .nm-wp-dots { font-size: 1.35em; letter-spacing: .18em; line-height: 1.5; word-break: break-all; }
  .nm-wp-row { display: grid; grid-template-columns: 16mm 1fr; align-items: center; gap: 2mm; }
  .nm-wp-row b { font-size: .85em; }
  .nm-wp-boxes { display: flex; flex-wrap: wrap; gap: 2mm; }
  .nm-wp-box { display: inline-block; min-width: 20mm; min-height: 12mm; padding: 1.5mm; border: 1px dashed #5b7b80; border-radius: 2.5mm; }
  .nm-print-age-young .nm-wp-dots { font-size: 1.6em; }
  /* 문장제 칸은 장을 넘기지 않는다 — A4로 재 보니 24문항짜리에서 문제 칸이 종이 경계를
     걸치고 **이야기만 남고 물음·보기·답 줄이 다음 장으로 넘어가는** 것이 실제로 나왔다
     (1280·430 화면에서는 보이지 않는다. 종이에만 있는 결함이다). 이야기와 답할 자리가
     갈라지면 그 문항은 못 푼다.
     2026-08-30에는 식 틀이 있는 칸(WP4)에만 걸었다 — 문장제 전체에 걸면 WP1·WP3 학습지의
     쪽 나눔이 바뀌기 때문이었다. 원장 승인을 받아 2026-08-31에 문장제 칸 전체로 넓혔다.
     ⚠️ 범위는 .nm-print-item-word (= p.word가 있는 칸)뿐이다. word를 내는 생성기는
     engine/threads/wp.js 하나뿐이라 다른 480여 레벨의 인쇄물에는 닿지 않는다 —
     넓히기 전에 한국어 전 레벨 렌더 글자를 md5로 대조해 확인했다. */
  .nm-print-item-word,
  .nm-print-item-eq { break-inside: avoid; page-break-inside: avoid; }
  .nm-print-age-young .nm-print-word-eq { font-size: 1.75em; }
  .nm-print-age-young .nm-print-word { font-size: 1.15em; line-height: 1.7; }
  .nm-print-age-young .nm-print-wordask { font-size: 1.08em; }
  .nm-print-age-young .nm-print-choices { font-size: 1.05em; }

  /* ── 언어별 줄바꿈 ────────────────────────────────────────
     위의 word-break:keep-all은 한국어 규칙이다 — 어절 한가운데서 끊지 말라는 뜻.
     이 값을 그대로 세 언어에 쓰면 안 된다:
       · 중국어는 글자 사이에 빈칸이 없어서, keep-all이면 문장 전체가 끊을 데 없는
         한 덩어리가 되어 칸을 그냥 넘어간다(줄바꿈 자체가 금지된다).
       · 영어는 빈칸에서는 끊기지만 긴 낱말(multiplication 등)이 좁은 칸에 걸리면
         그대로 삐져나온다.
     한국어 규칙은 기본값 그대로 두고(lang 속성이 없거나 ko면 예전 인쇄물과 같다),
     영어·중국어만 여기서 덮어쓴다. lang은 renderPrint가 시트에 박는다. */
  .nm-print-sheet[lang="zh"] .nm-print-word,
  .nm-print-sheet[lang="zh"] .nm-print-wordask,
  .nm-print-sheet[lang="zh"] .nm-print-choices li,
  .nm-print-sheet[lang="zh"] .nm-print-ask,
  .nm-print-sheet[lang="zh"] .nm-cv-title { word-break: normal; line-break: strict; overflow-wrap: anywhere; }
  .nm-print-sheet[lang="en"] .nm-print-word,
  .nm-print-sheet[lang="en"] .nm-print-wordask,
  .nm-print-sheet[lang="en"] .nm-print-choices li,
  .nm-print-sheet[lang="en"] .nm-print-ask,
  .nm-print-sheet[lang="en"] .nm-cv-title { word-break: normal; overflow-wrap: break-word; }
  /* 저학년 조판은 한국어 글자 너비에 맞춰 잡은 크기다(nm-print-age-young).
     같은 문장을 영어로 쓰면 글자 수가 눈에 띄게 늘고(빈칸까지 는다), 중국어는
     글자 수는 줄지만 한 글자가 더 넓다 — 둘 다 저학년 칸에서 줄이 하나씩 더
     생긴다. 문장 계열만 살짝 낮춰 칸 안에 앉힌다(수식 크기는 건드리지 않는다). */
  .nm-print-sheet[lang="en"].nm-print-age-young .nm-print-word,
  .nm-print-sheet[lang="zh"].nm-print-age-young .nm-print-word { font-size: 1.06em; line-height: 1.6; }
  .nm-print-sheet[lang="en"].nm-print-age-young .nm-print-wordask,
  .nm-print-sheet[lang="zh"].nm-print-age-young .nm-print-wordask { font-size: 1em; }
  .nm-print-sheet[lang="en"].nm-print-age-young .nm-print-choices,
  .nm-print-sheet[lang="zh"].nm-print-age-young .nm-print-choices { font-size: .98em; }
  /* 단계 풀이 줄 — 화면이 단계마다 묻는 유형은 인쇄도 단계를 묻는다(printSteps) */
  .nm-print-steps { margin-top: 6px; border-top: 1px dashed #bbb; padding-top: 5px; }
  .nm-print-step { font-size: .92em; margin: 3px 0; }

  /* 질문 줄 — tex만으로 물음이 성립하지 않는 유형에만 붙는다(printAskText) */
  .nm-print-ask { font-size: 0.8em; line-height: 1.5; color: #222; margin: 2px 0 4px;
    word-break: keep-all; }

  /* 십진블록 — 백판·십막대·낱개. 개수가 많아 줄바꿈되게 둔다(흑백, 선만). */
  .nm-print-item-vis { text-align: center; }
  .nm-print-item-vis .nm-q-num { display: block; }
  .nm-b10 { display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
    gap: 4px 7px; margin-top: 6px; }
  .nm-b10-group { display: inline-flex; flex-wrap: wrap; align-items: flex-end; gap: 4mm; max-width: 60mm; }
  .nm-b10-den { display: inline-flex; align-items: flex-end; }
  /* 한 칸(작은 정육면체) 크기를 --u로 두고 나머지는 전부 여기서 파생시킨다 —
     백판=10u×10u, 십막대=u×10u, 낱개=u×u. 비례를 지켜야 "십막대 열 개가 백판"이
     그림으로 읽힌다. 저학년은 아래에서 --u를 키운다. */
  .nm-b10 { --u: 1.5mm; --g: 1.1mm; }
  .nm-b10-h { flex-wrap: wrap; max-width: 100%; gap: calc(var(--u) * 1.1); }
  .nm-b10-t { gap: var(--g); }
  /* 낱개는 5개씩 끊어 줄바꿈 — 한 줄로 아홉 개를 늘어놓으면 세기 어렵다 */
  .nm-b10-o { flex-wrap: wrap; gap: var(--g); width: calc(var(--u) * 5 + var(--g) * 4); }
  .nm-b10-flat { flex: 0 0 auto; width: calc(var(--u) * 10); height: calc(var(--u) * 10); }
  .nm-b10-rod  { width: var(--u); height: calc(var(--u) * 10); }
  .nm-b10-one  { width: var(--u); height: var(--u); }
  .nm-b10 svg rect, .nm-b10 svg path { fill: none; stroke: #000; stroke-width: .9;
    vector-effect: non-scaling-stroke; }
  .nm-b10-op { font-size: 1.3em; font-weight: 700; align-self: center; padding: 0 2px; }
  .nm-b10-blank { display: inline-block; width: 16mm; height: 8mm; border: 1px dashed #000; align-self: center; }
  .nm-b10-blank.nm-teach-solved{display:inline-flex;align-items:center;justify-content:center;color:#2f6b4a;font-size:20px}
  .nm-concrete-teach{margin:2mm 0;text-align:center}
  .nm-concrete-teach .nm-b10{--u:1.3mm;font-size:18px}
  .nm-concrete-teach .nm-b10-group{max-width:90mm}
  .nm-b10-key{display:flex;gap:4mm;justify-content:center;align-items:center;font-size:12px;margin:1mm 0}
  .nm-b10-key>span{display:inline-flex;gap:1mm;align-items:center}
  .nm-b10-key svg{width:8px;height:8px;fill:none;stroke:#2a241c}
  .nm-b10-key svg rect,.nm-b10-key svg path{fill:none;stroke:#2a241c;stroke-width:.3}
  .nm-b10-key .nm-b10-one rect,.nm-b10-key .nm-b10-rod rect,.nm-b10-key .nm-b10-rod path{stroke-width:.12}
  .nm-b10-key .nm-b10-rod{width:3px;height:18px}
  .nm-b10-key .nm-b10-flat{width:18px;height:18px}
  .nm-wp-completed-dot{display:inline-block;position:relative;font-size:1.35em;line-height:1.5;letter-spacing:.18em}
  .nm-wp-completed-dot[data-wp-mark="added"],.nm-wp-completed-dot[data-wp-mark="extra"]{color:#2f6b4a}
  .nm-wp-completed-dot[data-wp-mark="removed"]:after{content:'';position:absolute;left:0;right:.18em;top:50%;border-top:2px solid #b4512e;transform:rotate(-40deg)}

  /* 수직선 점프 */
  /* 좌표평면(graphSvg) — 흑백 레이저에서도 격자·축·곡선이 서로 구분되게 굵기로만 나눈다.
     격자 한 칸이 정수 1이므로 칸이 뭉개지면 문제가 성립하지 않는다(폭을 넉넉히 준다). */
  /* 좌표평면 — 폭(mm)과 비율은 SVG 가 인라인 style 로 직접 준다(graphSvg). 한 칸이 늘
     같은 크기여야 모눈이 모눈으로 보이기 때문이다. flex 칸 안에서 눌리지 않게 flex:0 0 auto.
     (이 블록은 JS 템플릿 문자열 안이라 역따옴표를 쓰면 안 된다 — 한 번 깨뜨렸다.) */
  .nm-gp { height: auto; flex: 0 0 auto; margin: 3px auto 2px; display: block; max-width: 100%; }
  .nm-gp .nm-gp-frame { fill: #fff; stroke: #777; stroke-width: .4; }
  .nm-gp .nm-gp-grid { fill: none; stroke: #999; stroke-width: .28; }
  .nm-gp .nm-gp-axis { stroke: #000; stroke-width: 1.2; stroke-linecap: square; }
  .nm-gp .nm-gp-arrow { fill: #000; }
  .nm-gp .nm-gp-tickbig { stroke: #000; stroke-width: 1.2; }
  .nm-gp .nm-gp-ticksm { stroke: #000; stroke-width: .7; }
  /* Ten SVG units form one grid cell. Thin textbook strokes must stay
     subordinate to the grid cell even in an enlarged concept figure. */
  .nm-gp .nm-gp-curve { fill: none; stroke: #000; stroke-width: .9; stroke-linecap: round; stroke-linejoin: round; }
  .nm-gp .nm-gp-pt { fill: #000; stroke: #000; stroke-width: 1.6; }
  .nm-gp:not(.nm-gp-nl) .nm-gp-axis { stroke-width: .7; }
  .nm-gp:not(.nm-gp-nl) .nm-gp-pt { stroke-width: .55; }
  .nm-gp text { font-family: sans-serif; fill: #000; }
  .nm-gp .nm-gp-tick { font-size: 8px; font-weight: 400; }
  .nm-gp .nm-gp-ax { font-size: 9px; font-weight: 400; font-style: italic; }
  .nm-gp .nm-gp-pt-open { fill:#fff; }
  .nm-gp:not(.nm-gp-nl):not(.nm-gp-boxplot) :is(path,line,rect,circle) { vector-effect:non-scaling-stroke; }
  .nm-note-model{margin:4mm 0;padding:3mm 0;border-block:1px solid #d7ccb7;break-inside:avoid}
  .nm-fraction-row{display:grid;grid-template-columns:36mm minmax(0,1fr);align-items:center;gap:3mm;margin:2.3mm 0}
  .nm-fraction-label{font-family:Pretendard,sans-serif;font-size:16px;line-height:1.5;text-align:center}
  .nm-fraction-strip{display:grid;grid-template-columns:repeat(var(--fraction-den),minmax(0,1fr));height:9mm;border:1.25px solid #465a48;box-sizing:border-box}
  .nm-fraction-cell{display:block;min-width:0;background:#fff;border-right:1px solid #687b67;box-sizing:border-box}
  .nm-fraction-cell:last-child{border-right:0}
  .nm-fraction-cell.is-shaded{background:#79a98b}
  .nm-fraction-cell.is-gold{background:#d7b569}
  .nm-note-model figcaption{font:400 12px/1.65 Pretendard,sans-serif;color:#435347;margin-top:3mm;word-break:keep-all}
  .nm-fraction-area{display:grid;grid-template-columns:repeat(var(--fraction-cols),1fr);grid-auto-rows:8mm;width:64mm;max-width:100%;margin:1mm auto 3mm;border-top:1px solid #465a48;border-left:1px solid #465a48}
  .nm-fraction-area .nm-fraction-cell{border-right:1px solid #687b67;border-bottom:1px solid #687b67}
  .nm-fraction-cell.is-column{background:#dceade}
  .nm-fraction-cell.is-row{background:#f0e3c6}
  .nm-fraction-cell.is-overlap{background:#3f7852}
  .nm-fraction-legend{display:flex;align-items:center;justify-content:center;gap:3mm;font-size:18px}
  .nm-transfer-row{display:grid;grid-template-columns:1fr 6mm 1fr 6mm 1fr;align-items:center;text-align:center;gap:2mm;font:500 23px/1.5 Pretendard,sans-serif;padding:2mm 0}
  .nm-transfer-row>span:first-child{color:#2f6b4a}
  .nm-transfer-row>span:nth-child(3){color:#8d6524}
  .nm-transfer-row i{font-style:normal}
  .nm-transfer-row b{font-weight:600}
  .nm-transfer-change{display:grid;grid-template-columns:1fr 6mm 1fr 6mm 1fr;gap:2mm;width:100%;font:500 12px/1.5 Pretendard,sans-serif;color:#6b614e;text-align:center;padding:1mm 0}
  .nm-transfer-change>span:nth-child(2){grid-column:3}
  .nm-note-route{display:flex;align-items:center;gap:3mm;padding:2mm 0;margin:0 0 4mm;border-bottom:1px solid #c9bda2;font:500 12px/1.4 Pretendard,sans-serif;color:#706752}
  .nm-note-route i{font-style:normal;color:#a87c22}
  .nm-note-route .is-current{color:#2f6b4a;font-weight:700}
  .nm-conversion-lesson{padding:3mm 0;border:0;color:#191511}
  .nm-conversion-lesson h3{font:700 calc(20px * var(--ws-fs,1))/1.4 "NM Workbook Serif",serif;margin:0 0 3mm}
  .nm-conversion-lesson p{font:400 calc(15px * var(--ws-fs,1))/1.75 "NM Workbook Serif",serif;margin:0;word-break:keep-all}
  .nm-convert-bars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3mm;margin:5mm 0 6mm}
  .nm-convert-whole{min-width:0;text-align:center}
  .nm-convert-whole>span{display:block;margin-top:2mm;font-size:calc(17px * var(--ws-fs,1))}
  .nm-convert-bars figcaption{grid-column:1/-1;text-align:center;font-size:calc(20px * var(--ws-fs,1));margin-top:2mm}
  .nm-conversion-lesson section{border-top:1px solid #c9bda2;padding-top:4mm;margin-top:5mm}
  .nm-conversion-lesson h4{font:600 calc(15px * var(--ws-fs,1))/1.5 "NM Series Sans",Pretendard,sans-serif;color:#2f6b4a;margin:0 0 3mm}
  .nm-convert-equation{display:flex;flex-wrap:wrap;align-items:center;gap:4mm;padding:4mm 0 2mm;font-size:calc(20px * var(--ws-fs,1))}
  .nm-mn-head .nm-w2-tex,.nm-mzs-title .nm-w2-tex,.nm-mzs-sub .nm-w2-tex,.nm-mn-tag .nm-w2-tex,.nm-fraction-label .nm-w2-tex{font-size:inherit}

  .nm-gp .nm-gp-ptlabel { font-size: 10px; font-weight: 800; }
  /* MD86 상자그림 — 얇은 한 축에서 다섯 위치를 읽고 직접 그릴 수 있게 한다.
     blank는 학생용 눈금만, complete는 교사용 상자·중앙선·수염까지 그린다. */
  .nm-gp-boxplot .nm-bp-grid { stroke:#d6dfde; stroke-width:.7; }
  .nm-gp-boxplot .nm-bp-axis { stroke:#536563; stroke-width:1.2; }
  .nm-gp-boxplot .nm-bp-tick { stroke:#536563; stroke-width:1; }
  .nm-gp-boxplot .nm-bp-whisker,.nm-gp-boxplot .nm-bp-cap,.nm-gp-boxplot .nm-bp-median { stroke:#183f42; stroke-width:2.2; }
  .nm-gp-boxplot .nm-bp-box { fill:#d9ece8; stroke:#183f42; stroke-width:2; }
  .nm-gp-boxplot .nm-bp-label { font-size:9px; font-weight:650; fill:#334846; }
  .nm-gp-boxplot .nm-bp-work { fill:#fff; stroke:none; }
  .nm-gp-boxplot.nm-bp-blank .nm-bp-work { fill:#f8fbfa; stroke:#9badab; stroke-width:1; stroke-dasharray:4 3; }
  /* 뛰어 세기 수직선은 유아 활동(.nm-nl)과 별도 이름을 쓴다. SVG 선에는 직접 스타일을 건다. */
  .nm-jump-nl { width: 78mm; max-width: 100%; height: auto; margin: 3mm auto 1mm; display: block; }
  .nm-jump-nl .nm-jump-nl-axis { stroke: #172e3a; stroke-width: 2; stroke-linecap: round; }
  .nm-jump-nl .nm-jump-nl-tip { fill: #172e3a; }
  .nm-jump-nl .nm-jump-nl-tick { stroke: #172e3a; stroke-width: 1.8; }
  .nm-jump-nl .nm-jump-nl-hop { fill: none; stroke: #176a60; stroke-width: 2.5; stroke-linecap: round; }
  .nm-jump-nl .nm-jump-nl-blank { fill: #fff; stroke: #172e3a; stroke-width: 1.4; stroke-dasharray: 4 3; }
  .nm-jump-nl text { font-family: Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif; font-size: 15px; font-weight: 750; fill: #172e3a; }
  .nm-jump-nl .nm-jump-nl-step { font-size: 13px; fill: #176a60; }

  /* 수 묶음(모으기·가르기) — 등식 대신 그림이 문제다. 빈 동그라미가 답 자리. */
  .nm-print-item-bond { text-align: center; }
  .nm-print-item-bond .nm-q-num { display: block; }
  .nm-bond { width: 34mm; height: auto; margin: 4px auto 0; }
  .nm-bond circle, .nm-bond line { fill: none; stroke: #2f4a6e; stroke-width: 1.6; }
  .nm-bond circle { fill: #fffaf0; }
  .nm-bond .nm-bond-blank { stroke-dasharray: 4 3; }
  .nm-bond text { font-family: sans-serif; font-weight: 700; font-size: 20px; fill: #1f5fbf; }

  /* NL(수의 나라, 유아) 그림 — nlVisualHtml() 참조(2026-09-19 재작성). 무대(.nm-nl-stage) 안에
     30px 이모지, 답 칸(.nm-nl-ans)은 카드 안. 흑백 레이저에서도 선·칸이 남게 진한 선만 쓴다. */
  .nm-nl { display:flex; flex-direction:column; align-items:center; gap:1.8mm; margin:1.2mm auto 0; width:100%; max-width:80mm; }
  .nm-nl-stage { border:1.3px solid #2f4a6e; border-radius:3.5mm; padding:2.5mm 3.5mm; background:#fffaf0; min-width:40mm; max-width:100%;
    display:flex; flex-direction:column; align-items:center; gap:1.5mm; box-sizing:border-box; }
  .nm-story-change{display:flex;align-items:center;justify-content:center;gap:3mm;max-width:100%}
  .nm-story-change section{min-width:0;text-align:center;flex:1}
  .nm-story-change small{font-size:11px;line-height:1.3;display:block;margin-bottom:1mm}
  .nm-story-group svg,.nm-story-group img{width:1em;height:1em;flex:none}
  .nm-story-group{display:flex;flex-wrap:wrap;justify-content:center;gap:1mm}
  .nm-story-group>span{position:relative;display:inline-flex;font-size:24px;line-height:1}
  .nm-story-given{opacity:.65}
  .nm-story-given:after{content:'';position:absolute;left:0;right:0;top:50%;border-top:2px solid #b4512e;transform:rotate(-40deg)}
  .nm-nl-person { display:inline-block; width:1em; height:1.7em; object-fit:contain; vertical-align:bottom; }
  .nm-nl-stage-bond { border:0; padding:0; }
  .nm-nl-stage-bond-objects{width:60mm;max-width:100%}
  .nm-nl .nm-nl-stage-bond-objects .nm-bond{width:50mm;max-width:100%}
  .nm-bond-objects{display:grid;grid-template-columns:1fr 1fr;gap:3mm;width:100%;align-items:stretch}
  .nm-bond-objects-part{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:1mm;padding:1.5mm;min-height:10mm;min-width:0;border:1px solid #2f6b4a;border-radius:2mm;background:#fdfbf5}
  .nm-bond-objects-part[data-bond-part="b"]{border-color:#a87c22}
  .nm-bond-objects [data-bond-object]{display:inline-flex;width:22px;height:22px;flex:0 0 22px}
  .nm-bond-objects [data-bond-object]>svg,.nm-bond-objects [data-bond-object]>img{display:block;width:100%;height:100%;object-fit:contain}
  .nm-bond-whole{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:1mm;width:100%;margin-bottom:1mm}
  .nm-bond-whole>small{font-size:13px;color:#2a241c}
  .nm-bond-whole [data-bond-object]{display:inline-flex;width:22px;height:22px}
  .nm-bond-whole [data-bond-object]>svg{width:100%;height:100%}
  .nm-bond-objects-part.nm-bond-plate{border-radius:45%;min-height:13mm}
  .nm-bond-objects-part[data-bond-unknown]{border-style:dashed;background:#fff}
  .nm-bond-whole-ladybug [data-bond-object]{width:18px;height:18px}
  .nm-nl-stage-bond-objects .nm-bond-ladybug{display:block;width:30mm;height:auto;max-width:100%}
  .nm-coin-row{display:flex;flex-wrap:wrap;gap:2mm;align-items:center;justify-content:center}
  .nm-coin-given{display:inline-flex;flex-direction:column;align-items:center;font-size:24px}
  .nm-coin-given small{font-size:11px;color:#2a241c}
  .nm-coin-add{display:flex;align-items:center;gap:2mm;font-size:20px}
  .nm-coin-empty{display:inline-block;width:8mm;height:8mm;border:1.5px dashed #a87c22;border-radius:50%}
  .nm-draw-key{display:flex;align-items:center;justify-content:center;gap:2mm;font-size:13px;margin-bottom:2mm;color:#2a241c}
  .nm-draw-key>span{display:inline-flex;width:24px;height:24px;align-items:center;justify-content:center}
  .nm-draw-key svg{width:100%;height:100%}
  .nm-bond text[data-bond-part="a"]{fill:#2f6b4a}
  .nm-bond text[data-bond-part="b"]{fill:#a87c22}
  /* 2026-10-05 원장 "너무 흑백이야" — 유아 그림은 화면과 같은 색으로 인쇄(흑백 프린터는 회색 농도로 구분). */
  .nm-nl, .nm-nl *, .nm-bond, .nm-bond * { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-nl-stage .nm-bond { width:38mm; }
  .nm-nl-row { display:flex; justify-content:center; align-items:center; gap:2mm; font-size:30px; line-height:1.15; }
  .nm-nl-g { display:inline-block; }
  .nm-nl-g svg, .nm-nl-sc svg, .nm-nl-fchip svg { display:block; width:1em; height:1em; }
  .nm-nl-g svg { vertical-align:-.15em; display:inline-block; }
  .nm-nl-scatter { position:relative; width:60mm; height:34mm; border:1.3px solid #2f4a6e; border-radius:3.5mm; background:#fffaf0; overflow:hidden; }
  .nm-nl-sc { position:absolute; font-size:27px; line-height:1; }
  .nm-nl-dg { display:inline-block; font-size:36px; line-height:1; font-weight:900; color:#1F2A3A; }
  .dgp0 { font-family:Georgia,serif; } .dgp1 { font-family:'Courier New',monospace; } .dgp2 { font-family:Arial,sans-serif; }
  .dgp3 { font-family:'Comic Sans MS',cursive; } .dgp4 { font-family:Impact,'Arial Black',sans-serif; font-weight:400; }
  .nm-nl-fchip { display:block; font-size:7.6mm; line-height:1; }
  .nm-nl-cell { display:inline-flex; align-items:center; justify-content:center; width:9.5mm; height:9.5mm; box-sizing:border-box;
    border:1.3px solid #2f4a6e; border-radius:2mm; font-size:18px; font-weight:700; line-height:1; background:#fff; color:#1f5fbf; }
  .nm-nl-cell-round { border-radius:50%; }
  .nm-nl-cell-blank { border-style:dashed; border-width:1.6px; }
  .nm-nl-cell-empty { border-style:dashed; border-color:#8A8F99; }
  .nm-nl-num { font-family:inherit; font-variant-numeric:tabular-nums; }
  .nm-nl-arrow { font-size:16px; font-weight:700; color:#1F2A3A; padding:0 .5mm; }
  .nm-nl-seq { font-size:18px; }
  .nm-nl-ends { display:flex; justify-content:space-between; width:100%; font-size:9.5px; font-weight:700; color:#555; letter-spacing:.3px; }
  .nm-nl-ans { display:flex; align-items:center; gap:2mm; font-size:14px; font-weight:800; color:#1F2A3A; }
  .nm-nl-ansbox { display:inline-block; width:12mm; height:9.5mm; border:1.5px solid #1F2A3A; border-radius:2mm; background:#fff; box-sizing:border-box; }
  .nm-nl-unit { font-size:13px; font-weight:700; }
  .nm-nl-dots { width:28mm; height:28mm; display:block; }
  .nm-nl-dots circle { fill:#e0483e; } .nm-nl-dots text { fill:#1F2A3A; }
  .nm-nl-pyramid { display:flex; flex-direction:column; align-items:center; gap:1.5mm; }
  .nm-nl-pyramid .nm-nl-row { gap:2.5mm; }
  .nm-nl-pyramid .nm-nl-cell { background:#fde9b8; border-color:#c98a1a; }
  .nm-nl-pyramid .nm-nl-cell-blank { background:#fffaf0; }
  .nm-nl-stairs { height:30mm; max-width:100%; display:block; }
  .nm-nl-stairs rect { fill:#fde9b8; stroke:#1F2A3A; stroke-width:1.4; }
  .nm-nl-stairs line { stroke:#1F2A3A; }
  .nm-nl-scale { width:60mm; display:block; }
  .nm-nl-scale line, .nm-nl-scale path { stroke:#1F2A3A; stroke-width:1.4; fill:#fff; stroke-linecap:round; }
  .nm-nl-scale circle { fill:#e0483e; }
  .nm-nl-scale text { fill:#1F2A3A; }
  .nm-nl-mrow { font-size:18px; gap:1.5mm; }
  .nm-nl-mach { display:inline-flex; align-items:center; justify-content:center; min-width:13mm; height:9.5mm; padding:0 2mm;
    border:1.6px solid #1F2A3A; border-radius:2mm; background:#dbe9fb; font-size:15px; font-weight:800; box-sizing:border-box; }
  .nm-nl-cross { display:flex; flex-direction:column; align-items:center; gap:1.5mm; }
  .nm-nl-plus { font-size:14px; padding:0 1.5mm; color:#1F2A3A; }
  .nm-nl-tenframe { display:grid; grid-template-columns:repeat(5, 10mm); grid-auto-rows:10mm; border:1.6px solid #1F2A3A; }
  .nm-nl-tf { border:.8px solid #1F2A3A; display:flex; align-items:center; justify-content:center; box-sizing:border-box; }
  .nm-nl-tf-on::after { content:''; width:6.5mm; height:6.5mm; border-radius:50%; background:#e5a82a; border:.8px solid #0e2c57; box-sizing:border-box; }
  .nm-nl-tally { height:9mm; width:auto; max-width:60mm; display:block; }
  .nm-nl-tally line { stroke:#1F2A3A; stroke-width:1.6; stroke-linecap:round; }
  .nm-nl-tallyboard { width:52mm; height:14mm; border:1.3px dashed #8A8F99; border-radius:2mm; display:grid; place-items:center; }
  .nm-nl-tallygroups { display:flex; align-items:center; justify-content:center; gap:6mm; }
  .nm-nl-tallygroups .nm-nl-tally { max-width:25mm; }
  .nm-nl-match { display:flex; align-items:stretch; gap:0; }
  .nm-nl-mcol { display:flex; flex-direction:column; gap:2mm; }
  .nm-nl-mgap { width:18mm; }
  .nm-nl-mcard { position:relative; display:flex; align-items:center; justify-content:center; min-width:16mm; height:11mm; padding:0 2mm;
    border:1.3px solid #2f4a6e; border-radius:2mm; font-size:19px; font-weight:800; box-sizing:border-box; background:#fffaf0; color:#1f5fbf; }
  .nm-nl-mcard .nm-nl-tally { height:7mm; }
  .nm-nl-tag { position:absolute; right:-6mm; top:50%; transform:translateY(-50%); font-size:12px; color:#555; }
  .nm-nl-dice { display:inline-flex; flex-wrap:wrap; gap:1.2mm; max-width:14mm; justify-content:center; }
  .nm-nl-dice i { width:3mm; height:3mm; border-radius:50%; background:#e0483e; display:block; }
  .nm-nl-baskets { display:flex; gap:8mm; justify-content:center; margin-top:1mm; }
  .nm-nl-basket { display:flex; align-items:center; gap:1.5mm; font-size:14px; font-weight:700; }
  .nm-nl-bk { font-size:26px; }
  .nm-nl-bk-tag { font-size:16px; }
  .nm-nl-basket .nm-nl-ansbox { width:10mm; height:8.5mm; }

  /* ── 연령별 조판 ──────────────────────────────────────────
     6세와 중학생에게 같은 크기로 뽑아 주지 않는다(2026-08-28 원장 지시).
     저학년일수록 글자를 키우고 열을 줄여 한 문제에 주는 자리를 넓힌다 —
     그래서 한 장에 담기는 문항 수도 자연히 줄어든다. */
  .nm-print-age-young .nm-print-grid.nm-print-grid-dense { grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .nm-print-age-young .nm-print-item { min-height: 22mm; padding: 12px 10px; }
  .nm-print-age-young .nm-print-item .nm-q-num { font-size: 1em; }
  .nm-print-age-young .nm-print-item .nm-q-tex { font-size: 1.9em; }
  .nm-print-age-young .nm-print-vp { font-size: 1.8em; }
  .nm-print-age-young .nm-bond { width: 40mm; }
  .nm-print-age-young .nm-b10 { --u: 1.9mm; --g: 1.3mm; }
  .nm-print-age-young .nm-jump-nl { max-width: 80mm; }
  .nm-print-age-young .nm-print-answer-key .nm-ak-item,
  .nm-print-age-young .nm-print-answer-key .nm-ak-guide-item { font-size: 1em; }

  .nm-print-age-mid .nm-print-item { min-height: 17mm; }
  .nm-print-age-mid .nm-print-item .nm-q-tex { font-size: 1.4em; }
  .nm-print-age-mid .nm-print-vp { font-size: 1.4em; }

  /* ── 로드맵 세션 학습지 — 20문항/페이지(문장제만이면 10문항) 고정 그리드
     (원장 지시 2026-09-04 "한 페이지에 20문제씩 정리, 잘 배치되도록"). 위 연령별
     확대 규칙이 .nm-print-item에 그대로 걸리면(특히 young=22mm 최소높이·1.9em
     글자) 20칸이 한 장을 넘친다 — 그래서 이 그리드 안에서는 나이와 무관하게
     크기를 고정한다. 선택자를 3단으로 올려(.nm-print-age-* .nm-print-grid-NN
     .nm-print-item) 위 2단 규칙(.nm-print-age-* .nm-print-item)보다 우선하게
     한다. */
  .nm-print-grid.nm-print-grid-20 { grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .nm-print-grid.nm-print-grid-20 .nm-print-item { padding: 6px 7px; min-height: 30px; }
  .nm-print-grid-20 .nm-print-item .nm-q-num { font-size: 0.72em; }
  .nm-print-grid-20 .nm-print-item .nm-q-tex { font-size: 1em; margin-top: 2px; }
  .nm-print-grid-20 .nm-print-vp { font-size: 0.95em; }
  /* 섞기 모드(roadWordType='mix')의 문장제·식 틀 칸은 좁은 1/4칸에 안 들어가므로
     두 칸을 쓴다 — 그만큼 그 줄의 실제 칸 수는 줄고 자연히 다음 줄로 밀린다
     (높이는 grid가 auto-flow로 알아서 늘린다, JS는 20칸을 그대로 하나의
     그리드에 다 붓기만 한다). */
  .nm-print-grid-20 .nm-print-item-word,
  .nm-print-grid-20 .nm-print-item-eq { grid-column: span 2; }
  .nm-print-age-young .nm-print-grid-20 .nm-print-item,
  .nm-print-age-mid   .nm-print-grid-20 .nm-print-item { padding: 6px 7px; min-height: 30px; }
  .nm-print-age-young .nm-print-grid-20 .nm-print-item .nm-q-tex,
  .nm-print-age-mid   .nm-print-grid-20 .nm-print-item .nm-q-tex { font-size: 1em; }
  .nm-print-age-young .nm-print-grid-20 .nm-print-vp,
  .nm-print-age-mid   .nm-print-grid-20 .nm-print-vp { font-size: 0.95em; }
  .nm-print-age-young .nm-print-grid-20.nm-print-grid { grid-template-columns: repeat(4, 1fr); }
  /* 문장제만(roadWordType='all') — 본문이 길어 한 칸을 넓게 준다, 2열×5행 */
  .nm-print-grid.nm-print-grid-10 { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .nm-print-grid.nm-print-grid-10 .nm-print-item { padding: 9px 10px; min-height: 40px; }
  .nm-print-age-young .nm-print-grid-10 .nm-print-item,
  .nm-print-age-mid   .nm-print-grid-10 .nm-print-item { padding: 9px 10px; min-height: 40px; }
  /* 드릴별 학습지 코드 나열 — 헤더·정답지 양쪽에(?ws= 도우미가 이해하는 형식 그대로) */
  .nm-print-mix-note { font-size: 0.72em; color: #555; margin-top: 6px; font-family: monospace;
    word-break: break-all; }

  .nm-print-answer-key .nm-ak-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 6px; }
  .nm-print-answer-key .nm-ak-item,
  .nm-print-answer-key .nm-ak-guide-item { font-size: 0.9em; }
  .nm-print-qr-wrap { margin-left: auto; display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .nm-print-qr-code { font-family: monospace; font-size: 10px; }
  .nm-print-qr-wrap svg { width: 21mm; height: 21mm; shape-rendering: crispEdges; }
  .nm-print-qr-cap { font-size: 8.5px; color: #333; max-width: 26mm; text-align: center; line-height: 1.15; }
  .nm-print-concept-page { page-break-after: always; break-after: page; }
  .nm-cp-body { margin-top: 6px; }
  .nm-cp-block { margin-bottom: 16px; }
  .nm-cp-badge { display: inline-block; font-size: 11px; background: #eee; border-radius: 10px; padding: 2px 10px; margin-bottom: 4px; }
  .nm-cp-title { margin: 0 0 6px; font-size: 16px; }
  .nm-cp-sentence { margin: 0; font-size: 13px; line-height: 1.6; }
  .nm-cp-stage { margin-bottom: 10px; }
  .nm-cp-stage-h { font-weight: bold; font-size: 13px; margin-bottom: 2px; }
  .nm-cp-stage-d { font-size: 12.5px; line-height: 1.6; }
  .nm-cp-mathsteps { margin: 6px 0; font-size: 13px; }
  .nm-cp-mathsteps > div { margin: 2px 0; }
  .nm-cp-arrow { color: #888; }
  .nm-cp-rule { background: #f4f4f4; border-radius: 6px; padding: 8px 10px; font-size: 12px; margin-top: 6px; }
  .nm-cp-rule p { margin: 4px 0 0; }

  /* 표지 — 지오메트리 랩 학습지의 A4 표지(브랜드/제목/구분선/캐릭터/이름칸/코드)와
     같은 짜임이지만, 톤은 Numbers of Magic(종이+잉크+골드)로. 2026-08-28. */
  /* 높이는 .nm-w2-page와 같은 277mm 고정(2026-09-06). min-height:255mm이던 때는 크림 지면과
     ::after 테두리가 아래 30mm를 남기고 끊겨 흰 띠가 생겼다(단일 표지·주간 표지 공용). */
  .nm-print-cover { --cv-accent:#C9A063; position:relative; display:flex; flex-direction:column;
    height:277mm; min-height:0; padding:16mm 14mm; box-sizing:border-box; background:#FBFAF7;
    break-after:page; page-break-after:always; overflow:hidden; }
  .nm-print-cover::after { content:""; position:absolute; inset:7mm; border:1px solid #E4E2DC; pointer-events:none; }
  .nm-cv-brand { position:relative; display:flex; align-items:baseline; justify-content:space-between;
    padding:0 2mm 5mm; border-bottom:2px solid #0E2C57; }
  .nm-cv-brand span { font-size:12px; font-weight:900; letter-spacing:2px; color:var(--cv-accent); }
  .nm-cv-brand strong { font-size:12px; font-weight:800; letter-spacing:1.6px; color:#0E2C57; }
  .nm-cv-brand strong i { font-style:normal; color:var(--cv-accent); }
  .nm-cv-copy { position:relative; margin:auto 0 0; text-align:center; }
  .nm-cv-kicker { margin:0 0 6mm; font-size:12px; font-weight:900; letter-spacing:3px; color:var(--cv-accent); }
  .nm-cv-title { margin:0; font-size:32px; line-height:1.35; font-weight:900; color:#0E2C57; word-break:keep-all; }
  .nm-cv-rule { width:26mm; height:3px; margin:9mm auto; background:var(--cv-accent); }
  .nm-cv-sub { margin:0; font-size:13px; line-height:1.9; color:#5c6a72; }
  /* 캐릭터 대신 넘버스매직의 상표 모티프(1·2·4·8·16, about.html 히어로 성좌와 같은 수열)로
     장식 — 지오메트리처럼 별도 캐릭터 스프라이트 자산이 없어도 브랜드가 드러난다. */
  .nm-cv-marks { position:relative; display:flex; justify-content:center; gap:8mm; margin:8mm auto auto; }
  .nm-cv-marks span { display:flex; align-items:center; justify-content:center; width:14mm; height:14mm;
    border-radius:50%; background:#0E2C57; color:#F5D98B; border:1.2px solid var(--cv-accent);
    font-family:monospace; font-weight:700; font-size:12px;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-cv-meta { position:relative; display:grid; grid-template-columns:1fr 1fr 1fr; gap:6mm;
    margin:0 6mm; padding:7mm 4mm; border-top:1px solid #c9c6be; border-bottom:1px solid #c9c6be; }
  .nm-cv-meta > div { display:grid; grid-template-columns:auto 1fr; align-items:end; gap:3mm; }
  .nm-cv-meta span { font-size:11px; font-weight:800; color:#4a5468; white-space:nowrap; }
  .nm-cv-meta i { font-style:normal; height:8mm; border-bottom:1px solid #1A2233; display:block; }
  .nm-cv-meta b { font-style:normal; font-size:13px; font-weight:800; color:var(--cv-accent); justify-self:start; }
  .nm-cv-footer { position:relative; display:flex; justify-content:space-between; margin-top:8mm;
    padding:0 2mm; font-size:10px; font-weight:800; letter-spacing:1px; color:#0E2C57; }
  .nm-cv-footer b { color:var(--cv-accent); }
  .nm-cv-code { position:relative; margin:3mm 2mm 0; font-family:monospace; font-size:9.5px; color:#555; }
  /* 표지 점수 칸 "점수 ___ / 60" — 분모(총 문항)를 같이 찍는다(2026-09-06) */
  .nm-cvw .nm-cv-meta-total { grid-template-columns:auto 1fr auto; }
  /* 개인 로드맵 표의 단계 구분 줄(2026-09-08) */
  .nm-print-plan tr.nm-pp-stage td { background:#EFEDE7; font-weight:800; color:#0E2C57; font-size:0.95em;
    padding-top:4mm; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-print-plan tr.nm-pp-stage span { font-weight:700; color:#6b6257; margin-left:6px; font-size:.88em; }

  /* 오려 쓰는 교구: 실제 조각이 중심, 놀이 순서와 보호자 준비 안내는 아래에 분리. */
  .nm-pt-page { gap:0; scroll-margin-top:80px; }
  /* A cut-out must have an unprinted reverse, including in the standalone export. */
  .nm-w2-page.nm-cutout-back { background:#fff!important; border:0!important; padding:0!important; box-shadow:none!important; }
  .nm-cutout-back::before, .nm-cutout-back::after { display:none!important; content:none!important; }
  .nm-pt-primary .nm-hist-head b { font-size:20px; }
  .nm-pt-intro { display:flex; align-items:center; gap:3mm; flex:0 0 auto; }
  .nm-pt-intro img { width:14mm; height:14mm; object-fit:contain; flex:none; }
  .nm-pt-why { margin:2mm 0; font-size:12px; line-height:1.6; color:#20343b; }
  .nm-pt-primary .nm-pt-why { font-size:14px; font-weight:600; }
  .nm-pt-legend { display:flex; gap:6mm; margin:2mm 0 0; font-size:11px; color:#39494d; }
  .nm-pt-legend span { display:flex; align-items:center; gap:2mm; }
  .nm-pt-legend i { width:8mm; border-top:1.5px dashed #20343b; }
  .nm-pt-legend .nm-pt-solid { border-top-style:solid; }
  .nm-pt-art { flex:1 1 auto; min-height:0; display:block; margin:3mm 0; overflow:hidden; }
  .nm-pt-art svg { width:100%; height:100%; display:block; }
  /* 유아용은 위에서부터 배치하고, 폭을 기준으로 조각의 실제 크기를 지킨다. */
  .nm-pt-primary .nm-pt-art { flex:0 0 auto; }
  .nm-pt-primary .nm-pt-art svg { height:auto; }
  .nm-pt-play { flex:0 0 auto; border-top:1.2px solid #245b60; padding-top:2.5mm; }
  .nm-pt-play > b { display:block; font-size:12px; color:#245b60; margin-bottom:2mm; }
  .nm-pt-steps { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(3,1fr); gap:3mm; }
  .nm-pt-steps li { font-size:11px; line-height:1.55; color:#20343b; padding-left:6mm; position:relative; }
  .nm-pt-primary .nm-pt-steps li { font-size:14px; }
  .nm-pt-steps b { position:absolute; left:0; top:0; width:4.4mm; height:4.4mm; border-radius:50%;
    background:#245b60; color:#fff; font-size:9px; display:flex; align-items:center; justify-content:center;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-pt-choose { flex:0 0 auto; margin-top:4mm; padding-top:3mm; border-top:1px solid #c9d6d3;
    display:grid; grid-template-columns:1fr auto 1fr; gap:3mm; align-items:stretch; }
  .nm-pt-primary .nm-pt-choose { margin-top:auto; }
  .nm-pt-opt { display:flex; gap:3mm; text-decoration:none; color:inherit; padding:1mm 0; }
  .nm-pt-opt-txt { min-width:0; }
  .nm-pt-qr { flex:0 0 22mm; text-align:center; }
  .nm-pt-qr svg { width:22mm; height:22mm; display:block; background:#fff; padding:1mm; box-sizing:border-box; }
  .nm-pt-qr span { display:block; font-size:8px; color:#555; margin-top:.8mm; }
  .nm-pt-tag { display:block; font-size:9px; font-weight:700; color:#536564; margin-bottom:1mm; }
  .nm-pt-opt b { display:block; font-size:12px; color:#20343b; }
  .nm-pt-opt p { margin:1mm 0 0; font-size:10.5px; line-height:1.5; color:#39494d; }
  .nm-pt-opt i { display:block; font-size:9px; font-style:normal; color:#536564; margin-top:1mm; }
  .nm-pt-or { align-self:center; font-size:10px; color:#536564; }
  .nm-pt-frac { display:inline-grid; grid-template-rows:1fr 1fr; text-align:center; vertical-align:-.45em; line-height:1.08; font-size:.9em; margin:0 .15em; min-width:.8em; }
  .nm-pt-frac > span:last-child { border-top:1px solid currentColor; padding-top:.08em; }
  .nm-pt-page svg { -webkit-print-color-adjust:exact; print-color-adjust:exact; }

  @font-face { font-family:'NM Tools Sans';src:url('assets/fonts/pretendard-var.woff2') format('woff2');font-weight:100 700;font-display:swap; }
  /* 개념 칸 머리말 「Today's Mission」 — 책 표지·마법책과 같은 손글씨 디자인 글꼴(원장 2026-11-23 「이 정도는 영어로 해도 돼 디자인 폰트」 → 「넣어」) */
  @font-face { font-family:'NM Kalam';src:url('assets/fonts/kalam-cover.ttf') format('truetype');font-weight:400;font-display:block; }
  .nm-mission { font-family:'NM Kalam',cursive; font-weight:400; font-size:1.3em; line-height:1; letter-spacing:.01em; color:#b38a3c; text-transform:none; }
  .nm-pt-designed { font-family:'NM Tools Sans',Pretendard,sans-serif; color:#191511; }
  .nm-pt-designed .nm-hist-head { border-color:#2f6b4a; margin-bottom:2mm; }
  .nm-pt-designed .nm-hist-head b { color:#191511;font-size:18px;font-weight:700; }
  .nm-pt-designed .nm-hist-kicker { color:#6d5827;letter-spacing:0;font-weight:600; }
  .nm-pt-designed .nm-pt-why { color:#191511;font-size:13px;font-weight:400;line-height:1.5; }
  .nm-pt-designed .nm-pt-intro img { width:13mm;height:13mm; }
  .nm-pt-designed .nm-pt-legend { font-size:10.5px;margin-top:1mm;gap:5mm; }
  .nm-pt-designed .nm-pt-art { margin:2mm 0; }
  .nm-pt-designed svg text { font-family:'NM Tools Sans',Pretendard,sans-serif!important; }
  .nm-pt-example { flex:0 0 auto;display:grid;grid-template-columns:1fr 92mm;align-items:center;gap:3mm;padding:2mm 0;margin:1mm 0 2mm;border-top:1px solid #c9bda2; }
  .nm-pt-example b { font-size:11px;font-weight:600;color:#2f6b4a; }
  .nm-pt-example p { font-size:11px;line-height:1.4;margin:1mm 0 0; }
  .nm-pt-example-math { font-size:15px;margin-top:1mm;color:#191511; }
  .nm-pt-example-math .katex { font-size:1em; }
  .nm-pt-demo svg { display:block;width:100%;height:auto; }
  .nm-pt-designed .nm-pt-play { padding-top:2mm;border-color:#2f6b4a; }
  .nm-pt-designed .nm-pt-play > b { margin-bottom:1.5mm;color:#2f6b4a;font-weight:600; }
  .nm-pt-designed .nm-pt-steps li { font-size:12px;line-height:1.45; }
  .nm-pt-designed .nm-pt-steps b { background:#2f6b4a;font-weight:600; }
  .nm-pt-designed .nm-pt-choose { margin-top:2mm;padding-top:2mm;gap:2mm;border-color:#c9bda2; }
  .nm-pt-designed .nm-pt-opt { gap:2mm;padding:0; }
  .nm-pt-designed .nm-pt-opt b { font-size:11px;line-height:1.3;font-weight:600; }
  .nm-pt-designed .nm-pt-opt p { font-size:9.5px;line-height:1.4; }
  .nm-pt-designed .nm-pt-opt i { font-size:8.5px;line-height:1.3; }
  .nm-pt-designed .nm-pt-qr { flex-basis:22mm; }
  .nm-pt-secondary .nm-pt-example-math { font-size:13px; }
  .nm-pt-child .nm-pt-why { font-size:14px; }
  .nm-pt-child .nm-pt-steps li { font-size:13px; }
  .nm-pt-primary .nm-pt-steps li { font-size:14px; }
  .nm-pt-primary .nm-hist-head b { font-size:20px; }

  /* 수학사 지면 + 실험실 QR (w2HistoryPageHtml, 2026-09-06) */
  .nm-hist-page { gap:0; }
  .nm-hist-head { flex:0 0 auto; display:flex; align-items:baseline; gap:10px;
    border-bottom:1.5px solid #0E2C57; padding-bottom:6px; margin-bottom:10px; }
  .nm-hist-kicker { font-size:10px; font-weight:900; letter-spacing:2px; color:#C9A063; }
  .nm-hist-head b { font-size:14px; color:#0E2C57; }
  .nm-hist-code { margin-left:auto; font-family:monospace; font-size:9.5px; color:#555; }
  .nm-hist-grid { flex:1; display:grid; grid-template-columns:1fr 1fr; grid-template-rows:1fr 1fr;
    gap:7mm 6mm; min-height:0; }
  /* 칸 안 채우기(2026-09-06): 그림 상한 38mm→55mm(만화 SVG는 전부 200×140 viewBox라 그대로
     커진다), 캡션 11→12.5px. 칸 크기(2×2 grid, flex:1)는 그대로 — 전엔 칸의 60%가 비었다. */
  .nm-hist-panel { position:relative; margin:0; display:flex; flex-direction:column; gap:3mm;
    border:1px solid #E4E2DC; border-radius:4mm; padding:6mm 6mm 5mm; background:#FBFAF7;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-hist-no { position:absolute; top:-3mm; left:5mm; width:7mm; height:7mm; border-radius:50%;
    background:#0E2C57; color:#F5D98B; font-size:10px; font-weight:800;
    display:flex; align-items:center; justify-content:center;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-hist-art { flex:1; min-height:0; display:flex; align-items:center; justify-content:center; }
  .nm-hist-art svg { width:100%; height:100%; max-height:55mm; }
  .nm-hist-panel figcaption { font-size:12.5px; line-height:1.65; color:#1A2233; word-break:keep-all; }
  /* 매거진 지면 (w2MagazinePageHtml, 2026-09-20) — 원장: "도형이 여기 있을 리 없어, 매거진인 거야".
     유닛에 안 붙는 읽을거리(평균·도형·확률)를 한 장짜리 기사로 싣는다. 만화 지면과 같은 머리띠를
     쓰되(한 학습지 안에서 두 지면이 따로 놀지 않게) 본문은 글+그림이 번갈아 흐르는 2단 배치다. */
  .nm-mz-page { gap:0; }
  /* 매거진 머리띠 — 수학사 지면과 같은 틀을 쓰되 꼭지(kicker)는 한글 두 글자가 많아
     자간 2px 을 그대로 두면 낱자가 흩어져 얼룩처럼 보인다. 알약 모양으로 따로 잡는다. */
  .nm-mz-kicker { font-size:10px; font-weight:900; letter-spacing:0; color:#fff; background:#C9A063;
    border-radius:99px; padding:1mm 3mm; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mz-lede { flex:0 0 auto; font-size:13px; line-height:1.7; color:#0E2C57; font-weight:700;
    word-break:keep-all; margin:0 0 4mm; }
  .nm-mz-hero { flex:0 0 auto; display:flex; justify-content:center; margin-bottom:5mm; }
  .nm-mz-hero svg { width:100%; max-width:158mm; height:auto; max-height:60mm; }
  /* 지면을 고르게 채운다 — 기사 길이가 들쭉날쭉해 그냥 쌓으면 아래쪽에 한 뼘씩 빈 칸이 남는다
     (실제로 A4 한 장의 3분의 1이 비었다). 남는 높이를 절 사이로 나눈다. */
  .nm-mz-body { flex:1; min-height:0; display:flex; flex-direction:column;
    justify-content:space-evenly; gap:4mm; }
  .nm-mz-sec { display:grid; grid-template-columns:1fr 62mm; gap:6mm; align-items:center;
    border-top:1px solid #E4E2DC; padding-top:4mm; }
  .nm-mz-sec h4 { margin:0 0 1.5mm; font-size:12.5px; color:#0E2C57; }
  .nm-mz-sec p { margin:0; font-size:12px; line-height:1.65; color:#1A2233; word-break:keep-all; }
  .nm-mz-fig { display:flex; align-items:center; justify-content:center; }
  .nm-mz-fig svg { width:100%; height:auto; max-height:40mm; }
  .nm-mz-close { flex:0 0 auto; margin-top:4mm; padding:3.5mm 5mm; border-radius:3mm;
    background:#FBF6E8; border:1px solid #E4D9BC; font-size:12px; font-weight:800; color:#0E2C57;
    word-break:keep-all; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mz-src { flex:0 0 auto; margin-top:3mm; font-size:9.5px; line-height:1.6; color:#777;
    word-break:keep-all; }
  /* Added stories use the same A4 skeleton, with a readable editorial hierarchy. */
  .nm-mz-feature .nm-hist-head { display:block; border-color:#245b60; }
  .nm-mz-feature .nm-mz-kicker { display:inline-block; background:#245b60; font-weight:700; }
  .nm-mz-feature .nm-hist-head b { display:block; margin-top:2mm; font-size:26px; line-height:1.3; font-weight:700; color:#1d4a4e; word-break:keep-all; }
  .nm-mz-feature .nm-mz-lede { font-size:14px; font-weight:500; color:#20343b; margin-bottom:2mm; }
  .nm-mz-feature .nm-mz-hero { margin-bottom:2mm; }
  .nm-mz-feature .nm-mz-hero svg { max-height:41mm; }
  .nm-mz-feature .nm-mz-sec { grid-template-columns:minmax(0,1fr) 60mm; gap:5mm; padding-top:3mm; }
  .nm-mz-feature .nm-mz-sec h4 { font-size:16px; color:#245b60; }
  .nm-mz-feature .nm-mz-sec p { font-size:14.5px; line-height:1.7; overflow-wrap:anywhere; }
  .nm-mz-feature .nm-mz-close { font-size:13px; background:#f3f6f6; border-color:#ccd7d9; color:#20343b; font-weight:500; }
  .nm-mz-feature .nm-mz-src { margin-bottom:0; font-size:9px; }
  .nm-mz-src a { color:#245b60; text-decoration:underline; overflow-wrap:anywhere; }
  .nm-story-spark{display:flex;align-items:center;gap:3mm;border-left:2px solid #245b60;padding:2mm 3mm;margin:0 0 2mm;background:#f3f6f6;flex:0 0 auto;color:#20343b}
  .nm-story-spark img{width:11mm;height:14mm;object-fit:contain;flex:none}
  .nm-story-spark b{font-size:11px;font-weight:700;color:#245b60}
  .nm-story-spark p{font-size:12.5px;line-height:1.6;margin:1mm 0 0;word-break:keep-all}
  .nm-mz-feature:has(.nm-story-spark) .nm-mz-hero svg{max-height:31mm}
  .nm-story-challenge>b{font-size:12px;color:#245b60;font-weight:700}
  .nm-story-challenge p{margin:1mm 0 0;line-height:1.6}
  .nm-story-work{display:grid;gap:3mm;margin-top:2mm}
  .nm-story-work i{display:block;height:2mm;border-bottom:1px solid #c9bda2}
  .nm-story-feedback{max-width:720px;margin:18px auto;padding:14px 16px;background:#fff;border:1px solid #ccd7d9;color:#20343b;font-size:15px;line-height:1.7}
  .nm-story-feedback h4{font-size:16px;font-weight:700;margin:0 0 8px}
  .nm-story-feedback summary{cursor:pointer;min-height:44px;display:list-item;padding:10px 4px;font-size:15px;line-height:1.6;overflow-wrap:anywhere}
  .nm-story-feedback summary:focus-visible{outline:3px solid #245b60;outline-offset:2px}
  .nm-story-feedback details+details{border-top:1px solid #ccd7d9}
  .nm-story-feedback p{margin:4px 0 12px}
  .nm-story-feedback,.nm-story-spark>div{min-width:0;overflow-wrap:anywhere}
  .nm-story-feedback p{word-break:normal}
  .nm-inline-math{display:inline-block;white-space:nowrap;padding:0 .08em;line-height:1.3}
  .nm-inline-math .katex{font-size:1em}
  .nm-native-fraction{font-size:1em;math-style:normal;vertical-align:middle}
  @media print{.nm-story-feedback{display:none!important}}
  /* 매거진형 수학 이야기(2026-09-25) — 참고: 원장이 보낸 과학 이야기 지면. 색은 학습지 청록·금색만. */
  .nm-mzs-page { gap:0; }
  /* 머리띠 글자 다듬기(2026-09-28, 원장 "왜 자꾸 텍스트가 마음에 안들지 — 초록색 배너의").
     전에는 띠에 적힌 제목을 아래 큰 제목이 한 번 더 말했고, 오른쪽 이름표는 버튼처럼 테를 둘렀고,
     그 사이 "CONCEPT · 개념 노트" 꼭지가 영문 대문자와 한글을 섞어 세 번째 제목 노릇을 했다.
     이제 띠 = 어느 지면인지(갈래 이름 + 과정 이름), 큰 제목 = 이 장의 내용, 한 번씩만 말한다. */
  .nm-mzs-band { flex:0 0 auto; display:flex; align-items:center; gap:2.6mm; background:#245b60; color:#fff; border-radius:2.5mm 2.5mm 0 0;
    padding:2.2mm 4.5mm; font-size:11px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-band b { font-size:11.5px; font-weight:700; letter-spacing:.02em; }
  .nm-mzs-band span { margin-left:auto; font-size:10px; font-weight:500; color:#d9e7e6; letter-spacing:.01em;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:60%; }
  .nm-mzs-dash { flex:0 0 auto; height:.9mm; background:#C9A063; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-title { flex:0 0 auto; margin:5.5mm 0 1.2mm; font-family:'Gowun Batang','Hahmlet','Noto Serif KR',serif; font-size:28px;
    line-height:1.22; font-weight:700; color:#1d4a4e; letter-spacing:-.01em; word-break:keep-all; text-wrap:balance; }
  .nm-mzs-sub { flex:0 0 auto; margin:0 0 4mm; font-size:12.5px; line-height:1.6; color:#5c6b70; word-break:keep-all; }
  .nm-mzs-sub::before { content:''; display:inline-block; width:5mm; height:.5mm; margin:0 2mm .9mm 0; vertical-align:middle;
    background:#C9A063; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-story { flex:0 0 auto; display:grid; grid-template-columns:84mm 1fr; gap:5mm; align-items:center; border:1.6px solid #8fb3b5;
    background:#f7faf9; border-radius:4mm; padding:3.5mm 5mm; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-story-art { display:grid; grid-template-columns:1fr 1fr; gap:1.5mm; }
  .nm-mzs-story-art svg { width:100%; height:auto; display:block; }
  .nm-mzs-sub,.nm-mzs-strip figcaption{overflow-wrap:anywhere}
  .nm-mzs-strip figure{min-width:0}
  .nm-mzs-story{grid-template-columns:84mm minmax(0,1fr)}
  .nm-mzs-story>div{min-width:0;overflow-wrap:anywhere}
  .nm-mzs-story-art.nm-mzs-hero { display:block; border-radius:2.5mm; overflow:hidden; background:#2a1f18; }
  .nm-mzs-story-art.nm-mzs-hero img { display:block; width:100%; height:auto; aspect-ratio:16/10; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-story-txt h3 { margin:.5mm 0 1.5mm; font-size:14.5px; line-height:1.4; color:#245b60; word-break:keep-all; }
  .nm-mzs-story-txt p { margin:0; font-size:12px; line-height:1.72; color:#20343b; word-break:keep-all; }
  .nm-mzs-mini { font-size:9.5px; font-weight:800; color:#a3521c; letter-spacing:.06em; margin-bottom:1mm; }
  .nm-mzs-sec { flex:0 0 auto; display:flex; gap:3mm; align-items:baseline; margin:5mm 0 2.5mm; padding-bottom:1.2mm;
    border-bottom:1.3px solid #245b60; font-size:14px; font-weight:800; color:#20343b; }
  .nm-mzs-sec span { font-size:10.5px; font-weight:900; color:#a3521c; }
  .nm-mzs-strip { flex:1; min-height:0; display:grid; grid-template-columns:repeat(4,1fr); gap:3.5mm; align-content:start; }
  .nm-mzs-strip figure { margin:0; display:flex; flex-direction:column; gap:2mm; min-width:0; }
  .nm-mzs-strip-art { background:#f3f6f6; border-radius:2.5mm; padding:1.5mm; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-strip-art svg { width:100%; height:auto; display:block; max-height:44mm; }
  .nm-mzs-strip figcaption { font-size:11.5px; line-height:1.65; color:#20343b; word-break:keep-all; }
  .nm-mzs-strip figcaption i { display:inline-grid; place-items:center; width:4.6mm; height:4.6mm; margin-right:1.2mm; border-radius:50%;
    background:#245b60; color:#fff; font-style:normal; font-weight:900; font-size:8.5px; vertical-align:1px;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-play { flex:0 0 auto; margin-top:4mm; border:1.3px solid #cfdcdc; border-radius:3.5mm; padding:2.5mm 4mm; background:#fbfcfc; }
  .nm-mzs-write { flex:0 0 auto; margin-top:4mm; border:1.6px solid #8fb3b5; border-radius:4mm; padding:3mm 5mm 1.5mm; }
  .nm-mzs-write h3 { margin:.5mm 0 1mm; font-size:13.5px; line-height:1.5; color:#20343b; word-break:keep-all; }
  .nm-mzs-lines i { display:block; height:7.5mm; border-bottom:1px solid #d6dfe0; }
  /* 남는 높이는 덩어리 사이에 고르게 — 한곳에 몰린 빈칸이 없게 */
  .nm-mzs-page > .nm-mzs-story, .nm-mzs-page > .nm-mzs-sec, .nm-mzs-page > .nm-mzs-play, .nm-mzs-page > .nm-mzs-write { margin-top:auto; }
  /* 나이대별 글씨(2026-09-30, 원장 "글자 수·크기·간격을 난이도·나이·과정에 따라") — 유아·초1~2는 문제 지면과
     같은 비율로 키우고(문장제 1.15em 과 같은 감각), 이야기 카드를 그림 쪽으로 더 준다. 초5 이상·중·고는 조금 조인다.
     기준은 시트의 .nm-print-age-*(문제의 수 크기로 정한다 — 초1 뺄셈에 173 이 나오면 mid)가 아니라 **과정의 나이대**
     (readingAgeBand → 지면 클래스 .nm-mzs-age-*). */
  .nm-mzs-age-young .nm-mzs-title { font-size:31px; }
  .nm-mzs-age-young .nm-mzs-sub { font-size:13.5px; line-height:1.7; }
  .nm-mzs-age-young .nm-mzs-story { grid-template-columns:80mm 1fr; padding:4mm 5mm; }
  .nm-mzs-age-young .nm-mzs-story-txt h3 { font-size:16px; }
  .nm-mzs-age-young .nm-mzs-story-txt p { font-size:14px; line-height:1.85; }
  .nm-mzs-age-young .nm-mzs-strip figcaption { font-size:13.5px; line-height:1.7; }
  .nm-mzs-age-young .nm-mzs-strip figcaption i { width:5.2mm; height:5.2mm; font-size:9.5px; }
  .nm-mzs-age-young .nm-mzs-write h3 { font-size:15px; line-height:1.6; }
  .nm-mzs-talk { padding-bottom:3mm; background:#f7faf9; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzs-age-senior .nm-mzs-story-txt p { font-size:11.5px; line-height:1.68; }
  .nm-mzs-age-senior .nm-mzs-strip figcaption { font-size:11px; line-height:1.6; }
  /* 언어사고력 지면(data/lang-think.js, 2026-09-30) — 유아·초1~2 주간 학습지의 읽을거리 자리. 글씨는 young 기준. */
  .nm-lt-page { gap:0; }
  .nm-lt-head { flex:0 0 auto; display:flex; align-items:baseline; gap:3mm; margin:5mm 0 1mm; }
  .nm-lt-no { font-size:11px; font-weight:900; letter-spacing:.08em; color:#a3521c; }
  .nm-lt-head h2 { margin:0; font-family:'Gowun Batang','Hahmlet','Noto Serif KR',serif; font-size:30px; line-height:1.2; font-weight:700; color:#1d4a4e; }
  .nm-lt-lede { flex:0 0 auto; margin:0 0 3mm; font-size:13.5px; line-height:1.6; color:#5c6b70; word-break:keep-all; }
  .nm-lt-act { flex:1 1 0; min-height:0; display:flex; flex-direction:column; justify-content:center; margin-top:4mm; border:1.6px solid #8fb3b5; border-radius:4mm; padding:3.5mm 5mm 4mm; background:#fbfdfc;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-lt-act h3 { margin:0 0 3mm; font-size:15px; line-height:1.5; color:#20343b; word-break:keep-all; }
  .nm-lt-cell { margin:0; display:flex; flex-direction:column; align-items:center; gap:1mm; }
  .nm-lt-cell svg { width:20mm; height:20mm; display:block; }
  .nm-lt-cell figcaption { font-size:12.5px; font-weight:700; color:#20343b; }
  .nm-lt-grid8 { display:grid; grid-template-columns:repeat(4,1fr); gap:2mm; padding:2.5mm; border:1.2px solid #cfdcdc; border-radius:3mm; background:#fff; }
  .nm-lt-grid8 .nm-lt-cell svg { width:17mm; height:17mm; }
  .nm-lt-pair { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:3mm; }
  .nm-lt-vs { color:#C9A063; font-size:16px; }
  .nm-lt-side { display:grid; grid-template-columns:auto 1fr; gap:7mm; align-items:center; }
  .nm-lt-side .nm-lt-cell svg { width:28mm; height:28mm; }
  .nm-lt-ox { margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:2mm; }
  .nm-lt-ox li { display:grid; grid-template-columns:1fr auto; align-items:center; gap:3mm; max-width:90mm; font-size:14px; color:#20343b; }
  .nm-lt-ox li i { flex:0 0 auto; width:9mm; height:9mm; border:1.4px solid #20343b; border-radius:2mm; }
  .nm-lt-row3, .nm-lt-row2, .nm-lt-row6, .nm-lt-opts { display:flex; justify-content:center; gap:9mm; }
  .nm-lt-row6 { gap:6mm; }
  .nm-lt-row2 { gap:14mm; }
  .nm-lt-mini { gap:6mm; margin-bottom:3mm; }
  .nm-lt-mini .nm-lt-cell svg { width:13mm; height:13mm; }
  .nm-lt-opts { margin-top:3mm; gap:11mm; }
  .nm-lt-hint { display:grid; grid-template-columns:auto 1fr; gap:2mm 3mm; margin-top:3mm; align-items:end; font-size:12.5px; color:#4a5468; }
  .nm-lt-hint i { display:block; height:7mm; border-bottom:1px solid #b9c6c6; }
  .nm-lt-baskets { display:flex; justify-content:space-around; margin-top:4mm; }
  .nm-lt-basket { min-width:34mm; padding:2.5mm 5mm; border:1.6px solid #245b60; border-radius:0 0 4mm 4mm; border-top-width:3px; text-align:center;
    font-size:13.5px; font-weight:800; color:#245b60; background:#f7faf9; }
  .nm-lt-seq { display:flex; align-items:center; justify-content:center; gap:3mm; }
  .nm-lt-seq .nm-lt-cell svg { width:17mm; height:17mm; }
  .nm-lt-arrow { color:#C9A063; font-size:18px; font-weight:800; }
  .nm-lt-q { width:17mm; height:17mm; border:1.6px dashed #245b60; border-radius:3mm; display:flex; align-items:center; justify-content:center;
    font-size:22px; font-weight:800; color:#245b60; }
  .nm-lt-clues { margin:0 0 3mm; padding-left:6mm; font-size:14px; line-height:1.7; color:#20343b; }
  .nm-lt-analogy { display:flex; justify-content:center; align-items:center; gap:3mm; font-size:18px; color:#20343b; }
  .nm-lt-analogy b { padding:1.5mm 4mm; border:1.4px solid #245b60; border-radius:2.5mm; background:#fff; }
  .nm-lt-analogy span { color:#a3521c; font-weight:800; }
  .nm-lt-analogy i { font-style:normal; width:12mm; padding:1.5mm 0; border:1.6px dashed #245b60; border-radius:2.5mm; text-align:center; font-weight:800; color:#245b60; }
  .nm-lt-words { display:flex; justify-content:center; gap:8mm; margin-top:3.5mm; font-size:15px; font-weight:700; color:#20343b; }
  .nm-lt-words.nm-lt-big { flex-direction:column; gap:2.5mm; margin-top:0; font-size:17px; }
  .nm-lt-train { display:flex; justify-content:center; align-items:center; gap:0; margin-top:1mm; }
  .nm-lt-car { min-width:24mm; padding:3mm 4mm; border:1.6px solid #245b60; border-radius:3mm; background:#fff; text-align:center; font-size:16px; font-weight:800; color:#20343b; }
  .nm-lt-car.nm-lt-q { width:auto; height:auto; min-width:24mm; font-size:20px; }
  .nm-lt-link { width:6mm; height:2px; background:#245b60; }
  .nm-lt-note { margin:3mm 0 0; font-size:11.5px; color:#5c6b70; word-break:keep-all; }
  .nm-lt-cards { display:flex; justify-content:center; gap:6mm; }
  .nm-lt-card { display:flex; align-items:center; gap:3mm; padding:2.5mm 4mm; border:1.6px solid #245b60; border-radius:3mm; background:#fff; font-size:16px; font-weight:800; color:#20343b; }
  .nm-lt-card i { width:8mm; height:8mm; border:1.4px dashed #245b60; border-radius:50%; }
  .nm-lt-answers { flex:0 0 auto; margin:auto 0 0; padding-top:3mm; font-size:9.5px; line-height:1.6; color:#7a8590; word-break:keep-all; }
  .nm-lt-answers b { color:#a3521c; margin-right:1.5mm; }
  .nm-lt-act.nm-lt-talk { flex:0 0 auto; background:#fff; }
  /* 이해편 요소(2026-09-30) */
  .nm-lt-story { display:grid; grid-template-columns:auto 1fr; gap:3mm; align-items:start; margin-bottom:3mm; padding:3mm 4mm; border:1.3px solid #cfdcdc; border-radius:3mm; background:#fff; }
  .nm-lt-story b { font-size:11px; font-weight:800; color:#a3521c; letter-spacing:.06em; padding-top:1mm; }
  .nm-lt-story p { margin:0; font-size:15px; line-height:1.75; color:#20343b; word-break:keep-all; }
  .nm-lt-parts { margin:0; font-size:15px; line-height:1.9; color:#20343b; word-break:keep-all; }
  .nm-lt-parts span { color:#D9534F; font-weight:900; margin:0 1mm; }
  .nm-lt-given { display:grid; grid-template-columns:22mm 1fr; gap:3mm; align-items:start; margin-top:2mm; font-size:14px; color:#20343b; }
  .nm-lt-given b { font-size:11.5px; font-weight:800; color:#245b60; padding-top:1.2mm; }
  .nm-lt-blank { display:inline-block; height:6.5mm; border-bottom:1.4px solid #20343b; vertical-align:-1.5mm; margin:0 1mm; }
  .nm-lt-choice { margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:1.8mm; font-size:14px; color:#20343b; word-break:keep-all; }
  .nm-lt-choice li { display:flex; gap:2.5mm; align-items:flex-start; line-height:1.55; }
  .nm-lt-choice li i { font-style:normal; font-weight:800; color:#245b60; flex:0 0 auto; }
  .nm-lt-choice.nm-lt-long { font-size:13px; }
  .nm-lt-ops b { margin-left:1mm; color:#a3521c; }
  .nm-lt-eq { display:flex; justify-content:center; align-items:center; gap:3mm; font-size:24px; font-weight:800; color:#20343b; }
  .nm-lt-eq i { display:inline-block; font-style:normal; }
  .nm-lt-eq .nm-lt-op { width:11mm; height:11mm; border:1.6px solid #245b60; border-radius:50%; line-height:11mm; text-align:center; font-size:18px; color:#b9c6c6; }
  .nm-lt-eq .nm-lt-num { width:16mm; height:12mm; border:1.6px solid #245b60; border-radius:2.5mm; }
  .nm-lt-eqbig { text-align:center; font-size:26px; font-weight:800; color:#245b60; margin-bottom:3mm; letter-spacing:.05em; }
  .nm-lt-say { margin:0; padding-left:5mm; font-size:15px; line-height:2.1; color:#20343b; }
  .nm-lt-dots { display:block; font-size:19px; letter-spacing:1.2mm; line-height:1.4; color:#20343b; word-break:break-all; }
  .nm-lt-two { display:grid; grid-template-columns:1fr 1fr; gap:4mm; }
  .nm-lt-two > div, .nm-lt-one, .nm-lt-empty { min-height:22mm; padding:2.5mm 3mm; border:1.3px solid #cfdcdc; border-radius:3mm; background:#fff; }
  .nm-lt-two small, .nm-lt-one small, .nm-lt-rows small, .nm-lt-groups + small, .nm-lt-numline + small { display:block; margin-top:1.5mm; font-size:12px; color:#5c6b70; word-break:keep-all; }
  .nm-lt-rows > div { display:grid; grid-template-columns:18mm 1fr; align-items:center; gap:2mm; }
  .nm-lt-rows > div small { margin:0; font-weight:800; color:#245b60; }
  .nm-lt-groups { display:flex; flex-wrap:wrap; gap:3mm; }
  .nm-lt-group { min-width:26mm; min-height:16mm; padding:2mm; border:1.3px dashed #245b60; border-radius:3mm; background:#fff; }
  .nm-lt-numline { display:block; width:100%; max-width:150mm; margin:0 auto; }
  .nm-lt-ans { font-size:18px; font-weight:800; color:#20343b; text-align:center; }
  .nm-lt-wordbank { display:flex; flex-wrap:wrap; gap:2.5mm; margin-bottom:3mm; }
  .nm-lt-wordbank span { padding:1.2mm 3.5mm; border:1.4px solid #C9A063; border-radius:999px; background:#fdf6e3; font-size:13.5px; font-weight:700; color:#20343b; }
  .nm-lt-fill { margin:0; font-size:14.5px; line-height:2.2; color:#20343b; word-break:keep-all; }
  .nm-lt-q1 { margin:0 0 2.5mm; font-size:14px; font-weight:800; color:#245b60; word-break:keep-all; }
  .nm-lt-cards + .nm-lt-q1 { margin-top:4mm; }
  .nm-lt-oblank { width:16mm; }
  .nm-lt-stories { gap:2.5mm; font-size:14.5px; }
  .nm-lt-stories li { line-height:1.7; }
  .nm-lt-stories li span { word-break:keep-all; }
  /* 쓰기 상자·유아 확대(2026-09-30, 원장 "학습지는 쓰기, 유아이니 크게, 나눠서 중요한 것만") */
  .nm-lt-abox { display:inline-block; height:11mm; min-width:18mm; border:1.6px solid #245b60; border-radius:2.5mm; background:#fff; vertical-align:middle; }
  .nm-lt-given { display:flex; flex-wrap:wrap; gap:4mm 10mm; margin-top:3mm; font-size:14.5px; color:#20343b; }
  .nm-lt-given > div { display:flex; align-items:center; gap:2.5mm; }
  .nm-lt-given b { font-weight:800; color:#245b60; }
  .nm-lt-given em { font-style:normal; font-weight:700; }
  .nm-lt-ans { display:flex; align-items:center; justify-content:center; gap:3mm; font-size:18px; font-weight:800; color:#20343b; }
  .nm-lt-ans span { color:#245b60; }
  .nm-lt-ans em { font-style:normal; }
  .nm-lt-lines.nm-lt-big i { height:12mm; }
  .nm-lt-opbig { display:flex; align-items:center; gap:6mm; justify-content:center; margin-top:1mm; }
  .nm-lt-opbig i { width:18mm; height:18mm; border:2px solid #245b60; border-radius:50%; background:#fff; }
  .nm-lt-opbig span { font-size:13px; color:#5c6b70; }
  .nm-lt-check { display:flex; align-items:center; justify-content:center; gap:5mm; }
  .nm-lt-wrong { padding:2.5mm 5mm; border:1.6px solid #D9534F; border-radius:3mm; color:#20343b; font-size:20px; font-weight:800; background:#fff; }
  .nm-lt-check span { font-size:22px; color:#a3521c; font-weight:800; }
  .nm-lt-check .nm-lt-abox { height:13mm; }
  .nm-lt-infant .nm-lt-story p { font-size:18px; line-height:1.85; }
  .nm-lt-infant .nm-lt-act h3 { font-size:17px; }
  .nm-lt-infant .nm-lt-dots { font-size:24px; letter-spacing:1.8mm; }
  .nm-lt-infant .nm-lt-abox { height:14mm; min-width:24mm; }
  .nm-lt-infant .nm-lt-given, .nm-lt-infant .nm-lt-say, .nm-lt-infant .nm-lt-fill { font-size:16.5px; }
  .nm-lt-infant .nm-lt-q1 { font-size:16px; }
  .nm-lt-infant .nm-lt-card { font-size:19px; padding:3.5mm 6mm; }
  .nm-lt-infant .nm-lt-card i { width:10mm; height:10mm; }
  .nm-lt-infant .nm-lt-stories { font-size:16.5px; gap:3.5mm; }
  .nm-lt-infant .nm-lt-oblank { width:20mm; }
  /* 이해편 v2 — 주제 한 쪽 = 이야기 + 물음 사다리 (2026-10-01) */
  .nm-lt-head small { margin-left:auto; font-size:11.5px; color:#5c6b70; font-weight:700; }
  .nm-lt-think { flex:0 0 auto; margin:0 0 3mm; padding:2.5mm 4mm; border:1.4px dashed #C9A063; border-radius:3mm; background:#fdf6e3; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-lt-think b { font-size:12.5px; color:#a3521c; }
  .nm-lt-think ul { margin:1mm 0 0; padding-left:5mm; font-size:13px; line-height:1.6; color:#20343b; word-break:keep-all; }
  .nm-lt-ladder { flex:1 1 auto; margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:4.6mm; min-height:0; justify-content:space-evenly; }
  .nm-lt-ladder.nm-lt-few { justify-content:flex-start; gap:8mm; margin-top:3mm; }
  .nm-lt-qi { display:grid; grid-template-columns:7mm 1fr; gap:2mm; align-items:start; break-inside:avoid; }
  .nm-lt-qn { font-size:15px; font-weight:800; color:#245b60; line-height:1.5; }
  .nm-lt-qt { margin:0 0 1.6mm; font-size:15px; line-height:1.55; color:#20343b; word-break:keep-all; }
  .nm-lt-infant .nm-lt-qt { font-size:17px; }
  .nm-lt-inl { display:inline-flex; align-items:center; gap:2mm; font-size:15px; color:#20343b; }
  .nm-lt-inl em { font-style:normal; font-weight:700; }
  .nm-lt-chs { font-weight:700; color:#245b60; }
  .nm-lt-pic { display:flex; flex-wrap:wrap; gap:2mm 6mm; padding:2mm 3mm; border:1.2px solid #cfdcdc; border-radius:3mm; background:#fff; }
  .nm-lt-pr { display:flex; align-items:center; gap:2.5mm; min-height:8mm; }
  .nm-lt-pr small { font-size:11px; color:#5c6b70; }
  .nm-lt-drawme { flex:1 1 40mm; border:1.2px dashed #245b60; border-radius:2mm; padding:0 2mm; }
  .nm-lt-pick { display:flex; flex-wrap:wrap; gap:1.5mm 7mm; font-size:14.5px; color:#20343b; }
  .nm-lt-pick span { display:inline-flex; align-items:center; gap:1.8mm; word-break:keep-all; }
  .nm-lt-pick i { width:4.5mm; height:4.5mm; border:1.4px solid #245b60; border-radius:50%; flex:0 0 auto; }
  .nm-lt-opl { display:flex; align-items:center; gap:3mm; font-size:19px; font-weight:800; color:#20343b; }
  .nm-lt-opc { width:11mm; height:11mm; border:1.6px solid #245b60; border-radius:50%; background:#fff; }
  .nm-lt-ord { margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:2mm; font-size:14.5px; line-height:1.5; color:#20343b; word-break:keep-all; }
  .nm-lt-ord li b { margin-right:1.5mm; color:#245b60; }
  .nm-lt-par { margin-left:2mm; font-weight:700; color:#245b60; white-space:nowrap; }
  .nm-lt-mini li { padding-bottom:1mm; }
  .nm-lt-opline { margin-top:.5mm; font-size:12px; color:#5c6b70; }
  .nm-lt-solve { display:flex; gap:6mm; margin-top:1mm; font-size:12px; color:#5c6b70; align-items:center; }
  .nm-lt-eqw { display:flex; align-items:center; }
  .nm-lt-pics3 { display:flex; flex-wrap:wrap; gap:2mm 6mm; }
  .nm-lt-pics3 span { display:inline-flex; align-items:center; gap:2mm; padding:1.5mm 3mm; border:1.2px solid #cfdcdc; border-radius:2.5mm; background:#fff; }
  .nm-lt-pics3 .nm-lt-dots { font-size:13px; letter-spacing:.6mm; display:inline; }
  .nm-lt-pairbox { display:flex; flex-direction:column; gap:1.5mm; margin-bottom:1.5mm; font-size:14.5px; line-height:1.55; color:#20343b; word-break:keep-all; }
  .nm-lt-pairbox p { margin:0; padding:1.5mm 3mm; border:1.2px solid #cfdcdc; border-radius:2.5mm; background:#fff; }
  .nm-lt-fillul { margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:2mm; font-size:14.5px; color:#20343b; word-break:keep-all; }
  .nm-lt-match { display:flex; gap:20mm; font-size:13px; color:#20343b; }
  .nm-lt-match > div { display:flex; flex-direction:column; gap:2mm; }
  .nm-lt-match span { padding:1mm 3mm; border:1.2px solid #cfdcdc; border-radius:2mm; background:#fff; }
  .nm-lt-sl span { display:inline; }
  .nm-lt-slash { display:inline-block; width:3mm; height:4.5mm; margin:0 1mm; border-right:1.6px dashed #D9534F; transform:skewX(-18deg); vertical-align:-1mm; }
  .nm-lt-circ { display:inline-block; width:10mm; height:10mm; border:1.6px solid #245b60; border-radius:50%; }
  .nm-lt-drawbox { height:20mm; border:1.3px dashed #245b60; border-radius:3mm; background:#fff; }
  .nm-lt-lines { display:flex; flex-direction:column; gap:1mm; }
  .nm-lt-lines i { display:block; height:7mm; border-bottom:1px solid #b9c6c6; }
  .nm-lt-ladder .nm-lt-abox { height:10mm; }
  .nm-lt-infant .nm-lt-ladder .nm-lt-abox { height:12.5mm; }
  .nm-lt-group { display:inline-block; min-width:14mm; min-height:8mm; margin-right:2mm; padding:1mm 2mm; border:1.2px dashed #245b60; border-radius:2.5mm; background:#fff; }
  .nm-lt-infant .nm-lt-eq { font-size:30px; }
  .nm-lt-infant .nm-lt-eq .nm-lt-num { width:20mm; height:15mm; }
  .nm-lt-infant .nm-lt-eq .nm-lt-op { width:14mm; height:14mm; line-height:14mm; }
  .nm-lt-infant .nm-lt-lines.nm-lt-big i { height:15mm; }
  .nm-lt-infant .nm-lt-numline { max-width:170mm; }
  .nm-lt-infant .nm-lt-note { font-size:12.5px; }
  .nm-lt-tag { display:inline-block; margin-right:2.5mm; padding:.5mm 2.5mm; border-radius:999px; background:#245b60; color:#fff; font-size:10.5px; font-weight:800; letter-spacing:.04em; vertical-align:2px;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-lt-lines i { display:block; height:8mm; border-bottom:1px solid #b9c6c6; }
  .nm-mzs-strip { flex:0 0 auto; }
  .nm-hist-labs { flex:0 0 auto; margin-top:6mm; padding-top:5mm; border-top:1px solid #E4E2DC; }
  .nm-hist-labs-t { font-size:11px; font-weight:800; color:#0E2C57; margin-bottom:4mm; }
  /* 실험실 두 개를 나란히(2026-09-06) — 세로로 쌓으면 오른쪽 90mm가 비었다. 1개·3개여도 grid라 문제없다. */
  .nm-hist-labs-body { display:grid; grid-template-columns:1fr 1fr; gap:6mm; }
  /* .nm-hist-lab 은 <a>다(PDF 에 링크 주석이 실려 휴대폰에서 바로 열린다) — 앵커가 곧 flex 컨테이너라
     안쪽 마크업은 그대로. 색·밑줄은 물려받지 않는다. */
  .nm-hist-lab { display:flex; align-items:center; gap:5mm; padding:2mm 0; color:inherit; text-decoration:none; }
  /* QR 26mm(표지 QR와 같은 크기) — 20mm 였을 때 버전 5 심벌이 모듈당 0.44mm 라 흑백 프린터에서 흐릿했다. */
  .nm-hist-lab-qr { flex:0 0 26mm; }
  .nm-hist-lab-qr svg { width:26mm; height:26mm; display:block; }
  .nm-hist-lab-txt { display:flex; flex-direction:column; gap:1.5mm; min-width:0; }
  .nm-hist-lab-txt b { font-size:12.5px; color:#0E2C57; }
  .nm-hist-lab-txt span { font-size:10.5px; line-height:1.55; color:#5c6a72; }
  .nm-hist-lab-txt i { font-style:normal; font-family:monospace; font-size:9.5px; color:#0E2C57; word-break:break-all; }

  /* 주간 학습지 표지(weeklyCoverHtml) — 학생 이름을 제목으로, 회차 목차 표 */
  .nm-cvw .nm-cvw-hero { position:relative; margin:auto 0 0; text-align:center; }
  .nm-cvw-magazine-c4 .nm-cvw-cover-teaser { position:absolute; left:4mm; top:12mm; width:22mm; padding:2mm 0;
    border-top:3px solid #245b60; text-align:left; color:#245b60; font-size:11px; line-height:1.45; font-weight:800; word-break:keep-all; }
  .nm-cvw-magazine-c4 .nm-cvw-cover-teaser b { display:block; margin-bottom:1mm; color:#a44d2a; font-size:10px; letter-spacing:.08em; }
  .nm-cvw-magazine-c4 .nm-cvw-cover-character { position:absolute; right:2mm; top:2mm; width:30mm; height:38mm; object-fit:contain; }
  .nm-cvw .nm-cvw-title { margin:0; font-family:'Gowun Batang','Pretendard',serif; font-size:44px; line-height:1.2;
    font-weight:700; color:#0E2C57; letter-spacing:1px; }
  .nm-cvw .nm-cvw-title i { font-style:italic; color:var(--cv-accent); font-weight:400; }
  .nm-cvw .nm-cvw-tagline { margin:4mm 0 0; font-size:15px; font-weight:700; letter-spacing:1px; color:#3b4756; word-break:keep-all; }
  .nm-cvw .nm-cvw-course { margin:0 0 7mm; font-size:16px; font-weight:700; color:#3b4756; }
  .nm-cvw .nm-cvw-course b { font-size:22px; font-weight:800; color:#0E2C57; }
  .nm-cvw .nm-cvw-daily { margin:0 auto 2mm; padding:1.5mm 3mm; width:max-content; max-width:90%; border-radius:999px; background:#f2f8f6; color:#245b60; font-size:11px; font-weight:800; text-align:center; }
  .nm-cvw .nm-cvw-toc { position:relative; width:auto; margin:0 auto auto; border-collapse:collapse; font-size:12px; min-width:120mm; }
  .nm-cvw .nm-cvw-toc th { font-size:10px; font-weight:800; letter-spacing:1px; color:#7a8590; text-align:left; padding:0 4mm 2mm; border-bottom:1.5px solid #0E2C57; }
  .nm-cvw .nm-cvw-toc td { padding:3mm 4mm; border-bottom:1px solid #dcd9d1; color:#1A2233; white-space:nowrap; }
  .nm-cvw .nm-cvw-toc td.nm-cvw-no { font-family:monospace; font-weight:700; color:var(--cv-accent); }
  .nm-cvw .nm-cvw-toc td.nm-cvw-name { font-weight:800; min-width:56mm; white-space:normal; }
  .nm-cvw .nm-cvw-toc td.nm-cvw-chk { font-size:16px; text-align:center; color:#0E2C57; }
  .nm-cvw .nm-cvw-day { font-size:11px; font-weight:800; color:#245b60; }
  .nm-cvw .nm-cvw-day-tag { display:inline-block; padding:1mm 2mm; border:1px solid #b7d4cf; border-radius:999px; background:#f2f8f6; }
  .nm-w2-study-day { display:inline-flex; align-items:center; flex:0 0 auto; margin-left:4px; padding:3px 8px; border:1px solid #9abbb7; border-radius:999px; color:#245b60; background:#f2f8f6; font:700 14px/1 Pretendard,'Noto Sans KR',sans-serif; letter-spacing:0; }
  .nm-w2-day-heading,.nm-w2-head-mid .nm-w2-day-heading { display:inline-block; vertical-align:baseline; margin-right:.45em; padding:.08em .35em; border:1px solid #b59961; border-radius:.2em; background:#f7f2e7; color:#2f6b4a; font:700 .82em/1.05 "NM Series Sans",Pretendard,sans-serif; white-space:nowrap; letter-spacing:0; }
  /* 표지가 A4 한 장을 넘치지 않게(2026-09-30, 원장 "QR 칸이 넘친다") — 목차가 10줄이면 QR 칸이 28px,
     발치가 73px 종이 밖으로 나갔고 8줄이어도 코드 줄이 잘렸다(overflow:hidden 이라 조용히).
     ① 영웅부(제목) 여백을 줄이고 ② QR·발치·코드를 한 띠(.nm-cvw-foot)로 합쳐 25mm 를 벌고
     ③ 목차가 9줄 이상이면 .nm-cvw-dense 로 줄 간격을 줄인다. */
  .nm-cvw .nm-cv-kicker { margin-bottom:5mm; }
  .nm-cvw .nm-cv-rule { margin:6mm auto; }
  .nm-cvw .nm-cv-meta { margin-top:6mm; padding:5mm 4mm; }
  .nm-cvw.nm-cvw-dense .nm-cvw-toc td { padding:1mm 3mm; font-size:11px; }
  .nm-cvw.nm-cvw-dense .nm-cvw-toc td.nm-cvw-chk { font-size:14px; }
  .nm-cvw.nm-cvw-dense .nm-cvw-daily { margin-bottom:1mm; padding:1mm 3mm; }
  .nm-cvw.nm-cvw-dense .nm-cvw-course { margin-bottom:3mm; }
  .nm-cvw.nm-cvw-dense .nm-cv-meta { margin-top:3mm; padding:3mm 4mm; }
  .nm-cvw.nm-cvw-dense .nm-cvw-foot { margin-top:3mm; padding-top:3mm; }
  /* 목차가 16줄 이상(총정리 회차 — C25 4회는 24줄)이면 한 단계 더 촘촘하게(2026-11-13: 표가 종이 밖으로 387px 나가
     아래 줄·점수 칸·QR 칸이 통째로 잘렸다). 안내 띠는 빼고 줄 높이를 줄인다. */
  .nm-cvw.nm-cvw-dense2 .nm-cvw-toc td { padding:.35mm 3mm; font-size:10.5px; line-height:1.25; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-toc th { padding-bottom:1mm; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-toc td.nm-cvw-chk { font-size:12px; line-height:1; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-day { font-size:9.5px; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-day { line-height:1.1; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-day-tag { padding:.1mm 1.6mm; line-height:1.15; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-daily { margin-bottom:.5mm; padding:.6mm 3mm; }
  .nm-cvw.nm-cvw-dense2 .nm-cv-meta { margin-top:2mm; padding:2mm 4mm; }
  .nm-cvw.nm-cvw-dense2 .nm-cvw-foot { margin-top:2mm; padding-top:2mm; }
  .nm-series-sheet .nm-series-contents.nm-cvw-dense2 .nm-series-mentor { display:none; }
  .nm-series-sheet .nm-series-contents.nm-cvw-dense2 .nm-cvw-hero { margin:4mm 0 2mm; }
  .nm-cvw .nm-cvw-foot { position:relative; display:flex; align-items:stretch; gap:6mm; margin:6mm 2mm 0; padding-top:5mm;
    border-top:1px solid #c9c6be; }
  .nm-cvw .nm-cvw-foot-r { flex:0 0 auto; display:flex; flex-direction:column; justify-content:center; align-items:flex-end;
    gap:1.6mm; padding-left:6mm; border-left:1px solid #dcd9d1; text-align:right; white-space:nowrap; }
  .nm-cvw .nm-cvw-foot-r b { font-size:11px; font-weight:800; letter-spacing:1px; color:var(--cv-accent); }
  .nm-cvw .nm-cvw-foot-r span { font-size:10px; font-weight:800; letter-spacing:1px; color:#0E2C57; }
  .nm-cvw .nm-cvw-foot-r i { font-style:normal; font-family:monospace; font-size:9px; color:#555; }
  /* .nm-cvw-qr 도 <a>(홈페이지 링크 주석) — 컨테이너 자체가 앵커라 flex 배치는 그대로 */
  .nm-cvw .nm-cvw-qr { position:relative; flex:1 1 auto; min-width:0; display:flex; align-items:center; gap:5mm; margin:0; padding:0;
    color:inherit; text-decoration:none; }
  .nm-cvw .nm-cvw-qr-img { flex:0 0 26mm; width:26mm; height:26mm; }
  .nm-cvw .nm-cvw-qr-img svg { width:26mm; height:26mm; display:block; }
  .nm-cvw .nm-cvw-qr-txt { display:flex; flex-direction:column; gap:1.5mm; min-width:0; }
  .nm-cvw .nm-cvw-qr-txt b { font-size:12px; font-weight:800; color:#0E2C57; word-break:keep-all; }
  .nm-cvw .nm-cvw-qr-txt span { font-size:10.5px; line-height:1.55; color:#5c6a72; word-break:keep-all; }
  .nm-cvw .nm-cvw-qr-txt i { font-style:normal; font-family:monospace; font-size:11px; color:#0E2C57; }

  /* ── 학습지 v2 · 유형별 회차 (학습지-v2-설계.md §2, 2026-09-04) ───────
     A4 고정 높이 페이지(flex column). 머리띠·개념·예시·지시문은 flex:0 0 auto로
     제 높이만 쓰고, 문항 그리드가 flex:1로 남는 높이를 전부 채운다 —
     grid-auto-rows:1fr라 문항 수가 적어도 줄 간격이 균등하게 늘어나고,
     문항 수가 표(§2-5)대로여도 페이지 밖으로 넘치지 않는다(칸이 줄어들 뿐). */
  .nm-w2-page { position:relative; display:flex; flex-direction:column; height:277mm; box-sizing:border-box;
    page-break-before:always; break-before:page; overflow:hidden;
    /* 종이는 흰 종이다 — 미리보기 편집기(화면)에서도 앱 배경이 비치면 안 된다 */
    background:#fff; }
  /* 회차 페이지 워터마크(2026-09-06) — 예전 .nm-print-wm(position:fixed)은 인쇄 시 "모든" 장에
     반복돼 만화 지면에서는 불투명한 칸 사이로 글자 조각만 남고, 정답지에서는 숫자 위를 지났다.
     이제 문항 페이지 안에만 absolute 로 한 장씩 넣는다(만화·정답지·표지엔 없음). 화면(인쇄
     미리보기 편집기)에서는 예전처럼 숨긴다. 모양(6%·46px·-27°)은 원장이 승인한 그대로. */
  .nm-w2-wm { display:none; }
  /* 급별 색(2026-09-18, 참고 학습지) — 시트 클래스 .nm-print-school-* 가 준다. 기본은 네이비. */
  .nm-print-sheet { --w2-accent:#245b60; --w2-accent-fg:#fff; --w2-strong:#20343b; --w2-soft:#f3f6f6;
    font-family:Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif; }
  /* 교재 본문: 흰 종이·먹색·청록 한 색. 금테/칠판/장식 글꼴보다 수식과 도형이 먼저 읽히게. */
  .nm-print-school-elem, .nm-print-school-mid, .nm-print-school-high {
    --w2-accent:#245b60; --w2-accent-fg:#fff; --w2-strong:#20343b; --w2-soft:#f3f6f6; --w2-gold:#ccd7d9; }
  .nm-print-school-elem .nm-w2-page { padding:5mm 6mm 6mm; }
  .nm-w2-head { flex:0 0 auto; padding-bottom:6px; margin-bottom:8px; border-bottom:1.5px solid var(--w2-gold, #C9A063);
    position:relative; }
  .nm-w2-brand-mark { display:block; width:82px; height:28px; }
  /* 로고는 PNG 한 장(assets/gfield-logo.png)을 화면·인쇄 공통으로. 전에는 SVG 가 웹P 를 감싼 파일이라
     Chromium PDF 가 여러 쪽에 반복된 raster-in-SVG 를 일부 누락했고, 그래서 인쇄만 "GFIELD" 글자로
     대신했다(원장: "인쇄하면 로고가 글자로 나온다"). 순수 래스터 <img> 는 누락되지 않는다 —
     scripts/check-print-logo-multipage.js 가 PDF 를 쪽마다 그려 확인한다(2026-09-30). */
  .nm-w2-brand-logo { display:block; width:82px; height:28px; object-fit:contain; object-position:left center; }
  .nm-w2-head-run { display:flex; align-items:center; gap:10px; font-size:10.5px; color:#555; margin-bottom:6px;
    padding-bottom:4px; border-bottom:.6px solid #d9d4c6; }
  /* 이름·날짜·점수 — 러닝헤드 가운데, 손으로 쓸 수 있는 크기(11px, 빈칸 6mm). */
  .nm-w2-head-top { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:10px; font-size:10px; color:#333; }
  .nm-w2-head-top b { color:#0E2C57; }
  /* 칸 하나(「점수: ___ / 18」)가 줄어들며 두 줄로 접혀 첫 장 머리만 키가 커졌다 — 두 쪽 모아 찍으면
     옆 장과 제목 높이가 어긋났다(2026-11-28). 칸은 한 줄로, 머리 줄 높이는 로고 높이로 같게. */
  .nm-w2-head-top { min-width:0; }
  .nm-w2-head-top > span { white-space:nowrap; display:inline-flex; align-items:flex-end; gap:2px; min-width:0; }
  .nm-w2-head-top > span > .nm-w2-blank { flex:0 1 auto; min-width:10mm; }
  .nm-w2-head-run { min-height:28px; }
  .nm-w2-head-no { flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:9.5mm; height:9.5mm;
    border-radius:0; background:none; color:var(--w2-accent); font-family:Pretendard,'Noto Sans KR',sans-serif;
    font-weight:700; font-size:18px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-w2-blank { display:inline-block; height:6mm; vertical-align:bottom; border-bottom:1px solid #000; }
  .nm-w2-head-row { display:flex; align-items:center; gap:8px; }
  /* 학원 칩은 표지의 .nm-cv-brand span 과 같은 골드 소문자 대문자체 — 회색 기본 산세리프였다. */
  .nm-w2-head-brand { display:inline-flex; align-items:center; gap:6px; font-size:10px; font-weight:800;
    letter-spacing:1.6px; color:#4a4a4a; white-space:nowrap; }
  .nm-w2-head-tier { display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px;
    border-radius:0; background:none; border-left:1px solid #ccd7d9; color:#43575c; font-style:normal; font-size:10px;
    font-weight:900; letter-spacing:0; -webkit-print-color-adjust:exact; print-color-adjust:exact; }

  /* 색띠는 인쇄에서 항상 네이비(--w2-accent 를 w2HeadHtml 이 고정) — 스레드별 파랑·빨강·보라
     (THREAD_PREFIX_THEME, 앱 UI용)가 한 묶음 안에서 번갈아 나와 표지의 종이·네이비·골드와 어긋났다. */
  .nm-w2-head-row { display:flex; align-items:center; gap:10px; }
  .nm-w2-head-mid { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; overflow:hidden; color:var(--w2-strong, #0E2C57); }
  .nm-w2-head-mid b { font-size:calc(21px * var(--ws-fs, 1)); line-height:1.15; letter-spacing:-.3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .nm-w2-head-mid b, .nm-print-age-young .nm-w2-head-mid b { font-family:Pretendard,'Noto Sans KR',sans-serif; font-weight:750; letter-spacing:-.5px; }
  .nm-w2-head-mid span { font-size:10px; letter-spacing:1px; color:#6b6250; font-weight:700; }
  .nm-w2-head-code { font-size:10px; font-weight:700; color:#777; white-space:nowrap; letter-spacing:.5px; font-family:monospace; }
  /* 안내문 앞 색 네모(참고 학습지 "■ 덧셈을 하시오.") */
  .nm-w2-sq { display:inline-block; width:.62em; height:.62em; background:var(--w2-strong); border-radius:2px;
    margin-right:6px; vertical-align:baseline; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  /* 저학년 큰 숫자 한 줄식(참고 B03) */
  .nm-w2-grid-big .nm-w2-item.nm-print-item { flex-direction:row; align-items:center; justify-content:flex-start; gap:12px; }
  /* KaTeX 식과 일반식은 같은 수학 서체를 쓴다. Fredoka/Jua는 인쇄 페이지에서
     로드되지 않아 기기별 대체 글꼴이 달랐고, 문제 일부만 둥글고 굵게 보였다. */
  .nm-w2-big { font-family:KaTeX_Main,'Times New Roman',serif; font-weight:400;
    font-size:calc(26px * var(--ws-fs, 1)); letter-spacing:0; color:#111; white-space:nowrap; }
  /* 답 칸을 크게(2026-11-21, 원장 「답 쓰는란이 너무 작은 것 같아」) — 22×15mm, 줄 간격(25mm) 안이다.
     ⚠️ 선택자를 .nm-w2-abox.nm-w2-abox-big 로 — 아래쪽 .nm-w2-abox(14×8mm)가 같은 무게에 더 뒤라
     예전 14×11mm 는 한 번도 먹지 않았고 실제 칸은 14×8mm 였다. */
  .nm-w2-abox.nm-w2-abox-big { width:22mm; height:min(15mm, calc(100% - 1.5mm)); border:1.3px solid #333; border-radius:3px; display:inline-block; vertical-align:middle; margin:0 4px; flex:0 0 auto; }
  /* 저학년(유아·1·2학년) 쓰는 칸은 공책 칸만 하게(2026-11-22, 원장 「한글 노트 정도의 글씨 크기 이상」「1학년도 같이 키워」):
     유아·1학년 과정(C0~C2, 시트 nm-print-write-big) 1학년 16mm 이상, 유아는 c0-paper.js 에서 19mm 이상.
     답 상자·세로셈 답 줄·문장제 답 줄·이해 쪽 답 상자. 다른 저학년 시트는 그대로(첫 장 줄 수 표가 이 과정 유형만 큰 칸으로 잰다) */
  .nm-print-write-big .nm-w2-abox.nm-w2-abox-big { height:min(17mm, calc(100% - 1mm)); }
  .nm-print-write-big .nm-w2-grid-vertical .nm-print-vp:not(.nm-print-vp-2row) .nm-print-vp-bot { min-height:16mm; }
  .nm-print-write-big .nm-w2-page .nm-print-word-blank .nm-w2-blank, .nm-print-write-big .nm-w2-grid-word .nm-w2-blank { height:16mm; }
  .nm-print-write-big .nm-lt-abox { min-height:16mm; }
  /* 여러 수로 가르기 틀(NL54) — 칸이 7.6×6.4mm 였다(2026-11-28 두 자리 셋·넷 가르기에서 찾음). 틀을 넓혀
     칸 중심 사이가 16mm 이상이 되게(무당벌레 넷은 칸을 위아래로 더 벌림 — 엔진 PF) 하고 칸은 16mm. */
  .nm-print-write-big .nm-w2-item .nm-nl-stage:has(> .nm-nl-g1012-pf) { flex:1 1 100%; width:100%; justify-content:center; }
  .nm-print-write-big .nm-w2-item .nm-nl-g1012-pf { width:min(70mm, 100%); --pfw:70mm; }
  .nm-print-write-big .nm-w2-item .nm-nl-g1012-pf-cell .nm-nl-g1012-bx,
  .nm-print-write-big .nm-w2-item .nm-nl-g1012-pf-given { width:16mm; height:16mm; font-size:20px; }
  .nm-print-write-big .nm-w2-item .nm-nl-g1012-pf-whole b { font-size:22px; }
  .nm-lt-infant .nm-lt-abox, .nm-print-c0 .nm-lt-abox { min-height:19mm; }
  /* 줄이 낮은 쪽(첫 장 아래 줄 약 16mm)에서는 칸이 줄 높이를 넘지 않게 — 식 줄을 줄 높이만큼의 flex 로 두어
     칸 높이의 100% 가 줄 높이가 되게 한다. */
  .nm-w2-grid-big .nm-w2-item.nm-print-item > .nm-w2-big { display:flex; align-items:center; height:100%; gap:.28em; }
  /* 세로 나눗셈 상자 */
  .nm-divbox { display:inline-block; font-family:KaTeX_Main,'Times New Roman',serif; font-variant-numeric:tabular-nums; font-size:calc(22px * var(--ws-fs, 1)); line-height:1.3; }
  .nm-dv-q { display:flex; justify-content:flex-start; margin-left:calc(2em + 10px); }
  .nm-dv-cell, .nm-dv-d { display:inline-block; width:1.15em; height:1.5em; margin-right:3px; text-align:center; }
  .nm-dv-cell { border:1px dashed #c3c9d6; border-radius:4px; background:#fbfcfe; }
  .nm-dv-row { display:flex; align-items:stretch; }
  .nm-dv-b { display:inline-block; min-width:1.8em; text-align:right; padding-right:5px; }
  .nm-dv-bracket { border-left:2px solid #111; border-top:2px solid #111; border-top-left-radius:7px; padding:2px 3px 2px 7px; }
  .nm-dv-work { margin-left:calc(2em + 15px); }
  .nm-dv-sub { height:1.5em; }
  .nm-dv-line { border-bottom:1.2px solid #8d93a1; width:3.6em; margin:2px 0 3px 0; }
  .nm-dv-rem { height:1.5em; }
  .nm-w2-item-vis .nm-divbox { margin:4px auto 0; }
  .nm-divbox-dec .nm-dv-b { min-width:2.6em; box-sizing:border-box; }
  .nm-divbox-dec .nm-dv-q { margin-left:calc(2.6em + 14px); }
  .nm-divbox-dec .nm-dv-cell, .nm-divbox-dec .nm-dv-d { margin-right:0; box-sizing:border-box; width:1.15em; border:1px solid transparent; }
  .nm-divbox-dec .nm-dv-cell { border:1px dashed #c3c9d6; }
  .nm-divbox-dec .nm-dv-add { border-color:#9aa3b5; }
  .nm-dv-gap { display:inline-flex; align-items:flex-end; justify-content:center; width:.44em; height:1.3em; font-weight:800; font-size:1.15em; line-height:1; vertical-align:top; }
  .nm-dv-gap-q { color:#1f5fbf; }
  .nm-dv-add { border-color:#9aa3b5; }
  /* N-01: 큰 그림 → 수 이름·숫자 → 따라 쓰기를 한 장에서 연결한다. */
  .nm-n01-note { font-family:"NM Series Sans",Pretendard,sans-serif; }
  .nm-n01-body { flex:1 1 auto; min-height:0; display:flex; flex-direction:column; justify-content:space-evenly; gap:4mm; }
  .nm-n01-section { flex:0 0 auto; border-top:1px solid #c9bda2; padding-top:3mm; }
  .nm-n01-section h3 { font:700 calc(18px * var(--ws-fs,1))/1.4 "NM Series Sans",Pretendard,sans-serif; margin:0 0 2mm; color:#2a241c; }
  .nm-n01-section p,.nm-n01-remember p { font-size:calc(12.5px * var(--ws-fs,1)); line-height:1.6; margin:1mm 0 3mm; word-break:keep-all; }
  .nm-n01-row { display:grid; grid-template-columns:repeat(var(--count-cols),minmax(0,1fr)); gap:4mm; margin:3mm 0; }
  .nm-n01-cell { text-align:center; min-width:0; }
  .nm-n01-cell img { display:block; width:20mm; height:20mm; object-fit:contain; margin:0 auto 1mm; }
  .nm-n01-word { display:block; font:700 calc(24px * var(--ws-fs,1))/1.4 "NM Series Sans",Pretendard,sans-serif; color:var(--count-ink); }
  .nm-n01-row-trace .nm-n01-word { display:none; }
  .nm-n01-digit { display:block; font:600 calc(23px * var(--ws-fs,1))/1.3 "NM Series Sans",Pretendard,sans-serif; color:var(--count-ink); }
  .nm-n01-total { text-align:center; padding:2mm; background:#f7f2e7; border-radius:2mm; }
  .nm-n01-total b { color:#2f6b4a; font-weight:700; }
  .nm-n01-trace { position:relative; height:16mm; border-bottom:1px solid #7a6f5c; margin:1mm 1mm 0; display:flex; align-items:center; justify-content:center; }
  .nm-n01-trace::before { content:''; position:absolute; top:50%; left:0; right:0; border-top:1px dashed #c9bda2; }
  .nm-n01-trace span { position:relative; color:#9b9b9b; font:400 calc(26px * var(--ws-fs,1))/1.2 "NM Series Sans",Pretendard,sans-serif; }
  .nm-n01-remember { border-left:1.2mm solid #2f6b4a; padding:2mm 4mm; background:#e9f0e7; flex:0 0 auto; }
  .nm-n01-remember b { color:#2f6b4a; font-size:calc(16px * var(--ws-fs,1)); font-weight:700; }
  .nm-n01-remember p { margin:1mm 0; }
  .nm-print-fs-l .nm-n01-body,.nm-print-fs-xl .nm-n01-body { gap:2mm; }
  .nm-print-fs-xl .nm-n01-cell img { width:16mm; height:16mm; }
  .nm-preschool-figure{margin:3mm 0;padding:3mm;background:#f7f2e7;text-align:center;break-inside:avoid}
  .nm-preschool-note .nm-mn-plain{font-family:"NM Series Sans",Pretendard,sans-serif}
  .nm-preschool-note .nm-note-balance{display:block;width:95mm;max-width:100%;height:auto;margin:3mm auto 0}
  .nm-note-fig-row{display:flex;align-items:center;justify-content:center;gap:3mm;flex-wrap:wrap;margin:2mm 0}
  .nm-note-fig-row section{display:flex;flex-direction:column;align-items:center;gap:2mm}
  .nm-preschool-figure p,.nm-preschool-figure small{font-size:calc(12px * var(--ws-fs,1));line-height:1.35;margin:1mm 0;color:#2a241c}
  .nm-note-fig-number,.nm-note-fig-sign{font-size:calc(23px * var(--ws-fs,1));line-height:1.25;color:#2f6b4a;font-weight:600}
  .nm-note-fig-cell{display:inline-flex;align-items:center;justify-content:center;min-width:11mm;min-height:11mm;padding:1mm;border:1px solid #2f6b4a;background:#fff;font-size:calc(20px * var(--ws-fs,1));font-weight:600;color:#2f6b4a}
  .nm-note-fig-group{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:1.5mm;font-size:34px;max-width:90mm}
  .nm-note-fig-group>span{position:relative;display:inline-flex}
  .nm-note-fig-group>svg,.nm-note-fig-group>img,.nm-note-fig-group>span>svg{width:1em;height:1em;object-fit:contain}
  .nm-note-fig-person{display:flex;flex-direction:column;align-items:center;gap:2mm;font-size:20px;color:#2f6b4a}
  .nm-note-fig-person .nm-nl-person{height:26mm;width:16mm}
  .nm-note-fig-duo{display:grid;grid-template-columns:1fr 1fr;gap:4mm;align-items:center}
  .nm-note-fig-duo .nm-nl-stage{border:0;background:transparent;min-width:0;padding:0}
  .nm-note-fig-duo .nm-nl-stairs{width:38mm;height:34mm}
  .nm-note-fig-basket{border:1px solid #a87c22;border-radius:0 0 4mm 4mm;padding:3mm}
  .nm-preschool-figure .nm-note-line{display:block;width:125mm;max-width:100%;height:auto;margin:0 auto}
  .nm-preschool-figure .nm-note-tree{width:46mm;height:32mm}
  .nm-preschool-figure .nm-note-star{width:22mm;height:22mm}
  .nm-preschool-figure .nm-note-cross{display:block;width:42mm;height:40mm;margin:0 auto}
  .nm-preschool-figure .nm-nl-tally{height:17mm;max-width:100%;margin:0 auto}
  .nm-preschool-figure .nm-nl-tally line{stroke:#2f6b4a}
  /* N-04: explain every tally instruction with the marks themselves. */
  .nm-n04-note { font-family:"NM Series Sans",Pretendard,sans-serif; }
  .nm-n04-body { flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-evenly; gap:3mm; }
  .nm-n04-section { border-top:1px solid #c9bda2; padding-top:3mm; }
  .nm-n04-section h3 { font:700 calc(17px * var(--ws-fs,1))/1.35 "NM Series Sans",Pretendard,sans-serif; margin:0 0 2mm; color:#2a241c; }
  .nm-n04-section p,.nm-n04-remember { font-size:calc(13px * var(--ws-fs,1)); line-height:1.5; margin:1mm 0; word-break:keep-all; }
  .nm-n04-row { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:4mm; margin-top:3mm; }
  .nm-n04-cell { display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:0; gap:2mm; }
  .nm-n04-digit { font-size:calc(24px * var(--ws-fs,1)); font-weight:600; line-height:1.2; color:#2f6b4a; }
  .nm-n04-note .nm-nl-tally { height:13mm; width:auto; max-width:100%; }
  .nm-n04-note .nm-nl-tally line { stroke:#2f6b4a; }
  .nm-n04-note .nm-nl-tally line:nth-of-type(5n) { stroke:#b4512e; }
  .nm-n04-making { display:flex; justify-content:center; align-items:center; gap:5mm; margin:3mm 0; }
  .nm-n04-making b { font-size:calc(22px * var(--ws-fs,1)); color:#2f6b4a; font-weight:600; }
  .nm-n04-slash { width:10mm; height:13mm; color:#b4512e; }
  .nm-n04-equation { font-size:calc(17px * var(--ws-fs,1)); font-weight:600; line-height:1.4; color:#2f6b4a; white-space:nowrap; }
  .nm-n04-remember { padding:2mm 4mm; background:#e9f0e7; border-left:1mm solid #2f6b4a; }
  .nm-print-fs-xl .nm-n04-body { gap:2mm; }
  .nm-print-fs-xl .nm-n04-section { padding-top:2mm; }
  .nm-print-fs-xl .nm-n04-note .nm-nl-tally { height:11mm; }
  /* NL29 first encounter: a full picture key before symbol-matching practice. */
  .nm-ancient-intro { font-family:"NM Series Sans",Pretendard,sans-serif; }
  .nm-ancient-lesson { flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-evenly; gap:3mm; }
  .nm-ancient-lesson h2 { font-size:calc(26px * var(--ws-fs,1)); line-height:1.3; margin:0 0 2mm; color:#2f6b4a; font-weight:700; }
  .nm-ancient-lesson p { font-size:calc(14px * var(--ws-fs,1)); line-height:1.5; margin:1mm 0; word-break:keep-all; }
  .nm-ancient-key { width:100%; border-collapse:collapse; table-layout:fixed; text-align:center; color:#2a241c; }
  .nm-ancient-key th,.nm-ancient-key td { border-bottom:1px solid #c9bda2; padding:2mm 1mm; vertical-align:middle; }
  .nm-ancient-key thead th { font-size:calc(19px * var(--ws-fs,1)); font-weight:600; background:#f7f2e7; }
  .nm-ancient-key th:first-child { width:29mm; font-size:calc(13px * var(--ws-fs,1)); font-weight:600; }
  .nm-ancient-key tbody th small { display:block; font-size:calc(11px * var(--ws-fs,1)); font-weight:400; margin-top:1mm; }
  .nm-ancient-key .nm-anc { display:block; height:14mm; width:100%; color:#2f6b4a; }
  .nm-ancient-demo { border-top:1px solid #a87c22; padding-top:3mm; }
  .nm-ancient-demo h3 { font-size:calc(17px * var(--ws-fs,1)); font-weight:700; margin:0 0 2mm; }
  .nm-ancient-same { display:flex; align-items:center; justify-content:center; gap:5mm; font-size:calc(27px * var(--ws-fs,1)); font-weight:600; margin:2mm 0; color:#2f6b4a; }
  .nm-ancient-same .nm-anc { width:23mm; height:16mm; }
  .nm-ancient-roman { border-left:1mm solid #2f6b4a; padding:2mm 4mm; background:#e9f0e7; }
  .nm-print-fs-xl .nm-ancient-lesson { gap:2mm; }
  .nm-print-fs-xl .nm-ancient-key th,.nm-print-fs-xl .nm-ancient-key td { padding:1.2mm 1mm; }
  /* 마법 노트 지면 */
  .nm-w2-page-magic { gap:0; }
  /* 매거진형 개념 노트(2026-09-25) */
  .nm-mzc-head { flex:0 0 auto; margin-bottom:2mm; }
  /* 머리 제목 줄("4 개념 익히기 · …")은 매거진 띠·제목과 겹친다 — 이름·날짜 줄만 남긴다. 회차 번호는 띠로 */
  .nm-w2-page-magic .nm-w2-head-row { display:none; }
  .nm-w2-page-magic .nm-w2-head { margin-bottom:3mm; }
  .nm-mzs-no { display:inline-grid; place-items:center; min-width:5.4mm; height:5.4mm; padding:0 1mm; border-radius:99px; background:#C9A063; color:#fff;
    font-style:normal; font-weight:800; font-size:10px; font-variant-numeric:tabular-nums; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mzc-top { display:flex; align-items:flex-end; gap:4mm; }
  .nm-mzc-top > div { flex:1; min-width:0; display:flex; flex-direction:column; }
  .nm-mzc-mascot { flex:0 0 auto; width:22mm; height:auto; margin-bottom:3mm; }
  .nm-w2-page-magic .nm-mzs-title { font-size:calc(26px * var(--ws-fs, 1)); margin-top:4mm; }
  .nm-w2-page-magic .nm-mzs-sub { margin-bottom:2mm; }
  .nm-w2-page-magic .nm-mn-stage { counter-increment:mzc; flex-direction:column; gap:1.5mm; border-top:1.3px solid #245b60; padding:3mm 0 2mm; }
  .nm-magic-c22 .nm-mn-stage { padding:2mm 0 1.5mm; }
  .nm-w2-page-magic .nm-mn-stages { counter-reset:mzc; }
  .nm-w2-page-magic .nm-mn-tag { background:none; color:#a3521c; border-radius:0; padding:0; font-size:calc(11px * var(--ws-fs, 1)); letter-spacing:.04em; }
  .nm-mn-book { margin-top:2mm; background:#f3f6f6; border-left:3px solid #245b60; border-radius:0 2.5mm 2.5mm 0; padding:2mm 3mm;
    font-size:calc(11.5px * var(--ws-fs, 1)); line-height:1.6; color:#20343b; word-break:keep-all; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mn-book > b:first-child { display:block; font-size:calc(9.5px * var(--ws-fs, 1)); color:#245b60; letter-spacing:.06em; margin-bottom:.5mm; }
  .nm-mn-book b { color:#245b60; }
  /* 함수 단원은 식·설명·정확한 좌표 그래프를 같은 개념 흐름으로 읽는다. */
  .nm-math-graph-note .nm-mn-head { font-size:calc(18px * var(--ws-fs, 1)); max-width:100%; overflow-wrap:anywhere; }
  .nm-math-graph-note .nm-mn-desc { font-size:calc(14px * var(--ws-fs, 1)); line-height:1.5; overflow-wrap:anywhere; }
  .nm-math-graph-note .nm-mn-book { font-size:calc(13px * var(--ws-fs, 1)); line-height:1.55; overflow-wrap:anywhere; }
  .nm-math-graph-note .nm-mn-desc .nm-w2-tex,
  .nm-math-graph-note .nm-mn-book .nm-w2-tex,
  .nm-math-graph-note .nm-mn-open-q .nm-w2-tex { display:inline-block; vertical-align:middle; padding:.2em 0; }
  .nm-math-graph-note .nm-mn-body { min-width:0; max-width:100%; }
  .nm-mn-graph { display:flex; align-items:center; flex-direction:column; gap:1.5mm; margin:3mm auto; padding:2mm 4mm;
    border:1px solid #d4dfdb; background:#fbfcfa; max-width:100%; break-inside:avoid; }
  .nm-mn-graph .nm-gp { width:65mm !important; max-width:100%; height:auto; }
  .nm-mn-graph figcaption { font-size:calc(11.5px * var(--ws-fs, 1)); line-height:1.4; color:#245b60; text-align:center; }
  .nm-high-foundation { font-size:calc(16px * var(--ws-fs,1)); line-height:1.65; color:#26362e; min-width:0; }
  .nm-hf-intro:has(.nm-hf-graph) { display:grid; grid-template-columns:minmax(0,1fr) 45mm; gap:5mm; align-items:center; }
  .nm-high-foundation { word-break:keep-all; }
  .nm-w2-function-concept .nm-w2-concept-stage .nm-w2-stage-desc .nm-w2-tex { display:inline-block; font-size:1em; vertical-align:baseline; }
  .nm-high-guided-only > .nm-w2-guide { flex:1 0 auto; display:flex; flex-direction:column; }
  .nm-high-guided-only .nm-w2-guide-item { flex:1 0 auto; }
  .nm-high-graph-example > .nm-w2-concept { margin-block:auto; }
  .nm-high-graph-example > .nm-w2-example { margin-block:auto; }
  .nm-print-fs-m .nm-high-graph-example > :is(.nm-w2-concept,.nm-w2-example) { --ws-fs:1.14; }
  .nm-hf-task { font-weight:600; color:#233c34; }
  .nm-hf-question { border-left:3px solid #497765; padding:.35em .65em; background:#f3f7f4; }
  .nm-high-foundation .nm-hf-caution p { display:inline; margin-left:.6em; }
  .nm-high-foundation-page .nm-hf-steps li { padding:.48em 0; }
  .nm-high-foundation-page .nm-hf-caution { margin-top:.45em; }
  .nm-hf-next { font-weight:700; color:#2f6b4a; padding:2mm 0; border-bottom:1px solid #cbbd9f; }
  .nm-high-days { display:flex; gap:2mm; margin:1mm 0 4mm; }
  .nm-high-days a { flex:1; border-top:2px solid #497765; padding:2mm 0; text-align:center; color:#214d3c; background:#f3f7f4; font:600 14px/1.5 Pretendard,sans-serif; text-decoration:none; }
  .nm-high-days small { display:block; font-weight:500; }
  .nm-cvw-dense .nm-high-days { margin:0 0 1mm; }
  .nm-cvw-dense .nm-high-days a { padding:0; font-size:11px; }
  .nm-cvw-name a { color:inherit; text-decoration:none; word-break:keep-all; }
  .nm-high-return { font:600 12px Pretendard,sans-serif; color:#245b60; }
  @media screen { .nm-cvw-name a { text-decoration:underline; text-underline-offset:3px; text-decoration-color:#aebfb5; } }
  @media print { .nm-high-return { display:none!important; } }
  .nm-high-foundation h3 { margin:0 0 .5em; font:700 1.12em/1.4 Pretendard,sans-serif; color:#2f6b4a; }
  .nm-high-foundation p { margin:.4em 0 .85em; overflow-wrap:anywhere; }
  .nm-hf-principle { border-left:2px solid #a88b50; padding-left:12px; }
  .nm-hf-example { margin-top:1em; border-top:1px solid #d9cfbd; padding-top:1em; }
  .nm-hf-question,.nm-hf-math { display:flex; flex-wrap:wrap; gap:.3em .4em; align-items:center; }
  .nm-hf-question { font-size:1.12em; margin:.6em 0; overflow-wrap:anywhere; }
  .nm-hf-question > span,.nm-hf-math > span { min-width:0; max-width:100%; }
  .nm-hf-steps { list-style:none; padding:0; margin:.6em 0; counter-reset:hfs; }
  .nm-hf-steps li { counter-increment:hfs; display:grid; grid-template-columns:24px minmax(0,1fr); gap:8px; padding:.65em 0; border-bottom:1px solid #e4dfd4; break-inside:avoid; }
  .nm-hf-steps li:before { content:counter(hfs); font:600 14px/1.8 Pretendard,sans-serif; color:#7c6947; }
  .nm-hf-steps p { margin:.35em 0 0; }
  .nm-hf-math { font-size:1.1em; min-width:0; overflow-wrap:anywhere; }
  .nm-hf-caution { margin-top:1em; padding:.65em 0; border-bottom:1px solid #cbbd9f; }
  .nm-hf-caution b { color:#7d4d2c; }
  .nm-hf-graph { margin:.6em auto; text-align:center; }
  .nm-hf-graph .nm-gp { height:52mm; width:auto!important; max-width:100%; }
  .nm-hf-graph figcaption { font-size:.88em; color:#526356; margin-top:5px; }
  .nm-high-foundation-page > .nm-high-foundation { flex:0 0 auto; }
  @media screen {
    .nm-unit-view .nm-high-foundation { font-size:clamp(18px,1.2vw + 14px,22px); margin:24px 0; padding:20px 0; border-block:1px solid #d9cfbd; }
    .nm-unit-view .nm-hf-steps li { grid-template-columns:28px minmax(0,1fr); }
    .nm-unit-view .nm-hf-steps li:before { font-size:18px; }
    .nm-unit-view .nm-hf-graph .nm-gp { height:260px; }
    @media(max-width:700px){.nm-unit-view .nm-hf-intro:has(.nm-hf-graph){display:block}}
  }
  .nm-gp .nm-gp-asymptote { stroke:#b4512e; stroke-width:.65; stroke-dasharray:4 3; }
  .nm-mn-board { flex:0 0 auto; margin-bottom:7px; }
  .nm-mn-kicker { font-size:calc(10px * var(--ws-fs, 1)); color:#245b60; font-weight:800; letter-spacing:1px; margin-bottom:3px; }
  .nm-mn-board .nm-w2-concept-badge { font-size:calc(23px * var(--ws-fs, 1)); }
  .nm-mn-stages { flex:0 0 auto; display:flex; flex-direction:column; gap:7px; }
  .nm-mn-stage { flex:0 0 auto; display:flex; gap:12px; border-top:1px solid #ccd7d9; padding:9px 12px; background:#fff; }
  .nm-mn-tag { flex:0 0 auto; align-self:flex-start; background:var(--w2-accent); color:var(--w2-accent-fg); border-radius:10px; padding:2px 10px;
    font-size:calc(12px * var(--ws-fs, 1)); font-weight:800; white-space:nowrap; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-mn-body { flex:1; min-width:0; }
  .nm-mn-head { font-size:calc(16.5px * var(--ws-fs, 1)); font-weight:900; color:var(--w2-strong, #0E2C57); margin-bottom:4px; letter-spacing:-.3px; line-height:1.3; }
  .nm-mn-desc { margin:0 0 5px; font-size:calc(12.5px * var(--ws-fs, 1)); line-height:1.6; color:#333; }
  .nm-mn-desc b { color:var(--w2-strong, #16417C); font-size:1.1em; font-weight:900; }
  .nm-mn-steps { display:inline-block; background:var(--w2-soft, #F5F3EE); border-left:3px solid var(--w2-gold, #C9A063); border-radius:0 8px 8px 0;
    padding:4px 12px 4px 10px; margin:2px 0 4px; }
  .nm-mn-line { font-size:calc(15px * var(--ws-fs, 1)); line-height:1.5; }
  /* 세로 분수(\\dfrac)가 줄 높이를 넘어 윗줄 분모와 아랫줄 분자가 겹쳤다(C-22 ②, 2026-09-25 A4) — 식 한 줄을 제 높이의 상자로 */
  .nm-mn-line .nm-w2-tex { font-size:calc(15px * var(--ws-fs, 1)); display:inline-block; padding:.32em 0; }
  .nm-mn-plain { font-family:KaTeX_Main,'Times New Roman',serif; letter-spacing:0; color:#1A2233; }
  .nm-mn-result { font-size:calc(13px * var(--ws-fs, 1)); font-weight:900; color:#1F8A5A; }
  .nm-mn-check { flex:0 0 auto; margin-top:8px; border:1.5px solid #d8d3c5; border-radius:10px; padding:6px 12px; background:var(--w2-soft, #fff); }
  .nm-mn-fills { display:flex; flex-wrap:wrap; gap:6px 28px; }
  .nm-mn-fill { display:flex; align-items:center; gap:8px; font-size:calc(15px * var(--ws-fs, 1)); }
  .nm-mn-fill .nm-w2-tex { font-size:calc(16px * var(--ws-fs, 1)); }
  /* 긴 식은 「=」 앞에서만 줄을 바꾼다 — 아무 데서나 꺾여 □ 하나만 다음 줄로 떨어졌다(2026-11-23). */
  /* 줄이 바뀌면 줄 사이를 띄운다(원장 2026-11-23 「식과 식 줄 바뀜 시 간격을 둬」) */
  .nm-tex-chain { display:inline-flex; flex-wrap:wrap; align-items:baseline; column-gap:.3em; row-gap:.45em; min-width:0; max-width:100%; }
  .nm-tex-groups { column-gap:.7em; }
  .nm-tex-chain > .nm-w2-tex { min-width:0; }
  .nm-tex-lines { display:inline-flex; flex-direction:column; align-items:flex-start; row-gap:.45em; min-width:0; max-width:100%; }
  .nm-mn-open { flex:0 0 auto; margin-top:8px; }
  .nm-mn-open-q { margin:0 0 2px; font-size:calc(12px * var(--ws-fs, 1)); line-height:1.55; }
  /* 고등 과정 마법 노트는 내용이 길어 쪽 번호가 8px 잘렸다(C60 1회 14쪽, 2026-11-13) — 쓰는 줄 간격만 조금 줄인다. */
  .nm-series-academic .nm-mn-open .nm-w2-train-dots i { height:5.5mm; }
  /* Training Course(창의 회차) */
  .nm-w2-train-banner { flex:0 0 auto; display:flex; align-items:center; gap:8px; margin:2px 0 6px; }
  .nm-w2-train-banner img { height:15mm; width:auto; }
  .nm-w2-train-banner span { flex:1; color:var(--w2-strong, #0E2C57); font-weight:900; font-size:15px; letter-spacing:2px;
    border-bottom:2px solid var(--w2-gold, #C9A063); padding:2px 0 3px; }
  .nm-w2-item-train.nm-print-item { justify-content:flex-start; padding:2px 6px 4px; }
  .nm-w2-train-expr { font-size:calc(21px * var(--ws-fs, 1)); padding:2px 0 3px; border-bottom:2px solid #C9A063; margin-bottom:2px; }
  .nm-w2-train-step { font-size:calc(17px * var(--ws-fs, 1)); padding:3px 0 2px; border-bottom:1px dotted #C9A063; }
  .nm-w2-train-step .nm-w2-tex { font-size:calc(17px * var(--ws-fs, 1)); }
  .nm-w2-train-dots i { display:block; height:7mm; border-bottom:1px dotted #C9A063; }
  /* 곁 계산 줄(원래 식과 다른 양) — "=" 대신 옅은 화살표 */
  .nm-w2-train-side { color:#A08A5C; font-weight:700; }
  /* 과정 4: 풀이 기호·식·쓰기 줄이 한 행으로 이어져 보이게 한다. */
  .nm-w2-course-c4 .nm-w2-item-train .nm-w2-train-expr .nm-w2-tex { font-size:calc(22px * var(--ws-fs, 1)); }
  .nm-w2-course-c4 .nm-w2-item-train .nm-w2-train-step { display:flex; align-items:center; gap:2mm; min-height:10mm; }
  .nm-w2-course-c4 .nm-w2-item-train .nm-w2-train-step .nm-w2-tex { font-size:calc(20px * var(--ws-fs, 1)); }
  .nm-w2-course-c4 .nm-w2-item-train .nm-w2-train-marker { flex:0 0 5mm; text-align:center; font-size:20px; line-height:1; }
  .nm-w2-course-c4 .nm-w2-grid-train { flex:1 1 auto !important; align-content:space-evenly !important; }
  /* 과정 빈칸 문항(2026-09-26) — 지시 한 줄. 식 줄의 최종 답은 이미 주어졌다 */
  .nm-w2-process-ask { font-size:calc(11.5px * var(--ws-fs, 1)); font-weight:700; color:#5b4a26; margin:0 0 1px; }
  /* 저학년 문장제 카드 — 번호는 빨간 동그라미(STORY), 풀이 점선 */
  .nm-w2-story-work { display:none; }
  .nm-print-age-young .nm-w2-story-work { display:block; width:100%; margin-top:6px; }
  .nm-print-age-young .nm-w2-story-work span { display:inline-block; background:var(--w2-strong); color:#fff; font-size:10px;
    font-weight:800; border-radius:8px; padding:1px 9px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .nm-print-age-young .nm-w2-story-work i { display:block; height:7mm; border-bottom:1px dotted #C9C2B0; }
  .nm-print-age-young .nm-w2-item-word .nm-w2-num { display:inline-flex; align-items:center; justify-content:center;
    width:7mm; height:7mm; border-radius:50%; background:var(--w2-gold, #C9A063); color:#0E2C57; font-size:11px; margin-right:6px;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }

  .nm-w2-instr { flex:0 0 auto; font-weight:800; font-size:calc(13px * var(--ws-fs, 1)); color:var(--w2-strong, #0E2C57); margin-bottom:6px; }

  .nm-w2-grid { flex:1; display:grid; gap:6px 16px; grid-auto-rows:1fr; align-content:stretch;
    min-height:0; }
  .nm-w2-item.nm-print-item { border:0; background:none; padding:2px 4px; min-height:0;
    border-radius:0; display:flex; flex-direction:column; justify-content:center; overflow:hidden; }
  .nm-w2-item .nm-w2-num { font-size:11px; color:var(--w2-strong, #0E2C57); font-weight:800; margin-right:4px; }
  /* 번호 줄 — 번호와 도전 알약을 한 줄(flex row)에 둔다(2026-09-06). 칸이 flex-column 이라
     알약 span 이 flex item 으로 늘어나 40~90mm 빨간 막대가 됐었다. 그림형 칸은 가운데 정렬 유지. */
  .nm-w2-numrow { display:flex; align-items:center; gap:4px; }
  .nm-w2-item-vis .nm-w2-numrow { justify-content:center; }
  /* 도전 알약(§2-6 items 6) — 회차 전체에서 램프(__ramp)가 시작되는 첫 문항
     번호 옆에만 한 번 붙는다(classifyRoundLayout/renderRoundPages의
     rampTagged 플래그). 흑백 레이저에서도 읽히게 네이비 외곽선, 채움 없음. */
  .nm-w2-ramp-pill { display:inline-block; font-size:9px; font-weight:700; color:#0E2C57;
    background:none; border:1px solid #0E2C57; border-radius:7px; padding:0 5px; line-height:1.3;
    white-space:nowrap; }
  /* 분수 빈칸의 순번 ①②③ (2026-09-21) — texDisplay 가 \htmlClass 로 붙인다.
     ::before 라 KaTeX 가 잡아 둔 칸 크기를 건드리지 않는다(절대 위치 + 부모는 inline-block).
     상자 왼쪽 위 모서리에 걸치고, 종이 흰 바탕을 깔아 상자 선과 겹쳐도 읽힌다.
     흑백 레이저에서도 남게 색은 네이비 하나, print-color-adjust:exact. */
  .katex .nm-wb { position:relative; }
  /* 상자 **안쪽** 왼쪽 위에 앉힌다 — 바깥 모서리에 두면 근호(√)의 빗금과 겹치고,
     겹침을 피하려 흰 바탕을 깔면 따라풀기 카드(민트색 배경)에 흰 얼룩으로 찍힌다.
     안쪽이면 바탕도 테두리도 건드리지 않는다. 아이는 상자 가운데에 쓴다. */
  .katex .nm-wb::before { position:absolute; left:.14em; top:.10em; z-index:2;
    font-size:.44em; line-height:1; font-weight:700; color:#0E2C57; pointer-events:none;
    -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .katex .nm-wb1::before { content:'\\2460'; }
  .katex .nm-wb2::before { content:'\\2461'; }
  .katex .nm-wb3::before { content:'\\2462'; }
  .katex .nm-wb4::before { content:'\\2463'; }
  .katex .nm-wb5::before { content:'\\2464'; }
  .katex .nm-wb6::before { content:'\\2465'; }
  .nm-w2-item .nm-w2-tex { font-size:19px; }
  .nm-w2-grid-medium .nm-w2-item .nm-w2-tex { font-size:19px; }
  .nm-w2-grid-long .nm-w2-item .nm-w2-tex { font-size:16px; }
  /* 세로셈(회차 레이아웃 vertical = 초등 덧뺄셈뿐, classifyRoundLayout 이 MD/CH/EL/MX 를 뺀다):
     14px 이던 숫자를 22px 로, 올림/내림을 쓸 줄(.nm-print-vp-carry)을 위에, 답 줄을 1.6em 으로
     (2026-09-06, 1~2학년이 손으로 쓰는 칸). 나이 밴드(.nm-print-age-*)와 무관하게 이 레이아웃만. */
  .nm-w2-grid-vertical .nm-print-vp { font-size:21px; min-width:4.2em; margin:0 auto; }
  /* 섞기(종합) 장 — 나눗셈 상자 옆의 곱셈 세로셈을 같은 크기로(2026-10-05) */
  .nm-print-sheet .nm-w2-grid-visual .nm-print-vp { font-size:calc(21px * var(--ws-fs, 1)); min-width:3.4em; margin:6px auto 0; }
  /* 부분 장(첫 쪽)의 세로셈 칸은 내용이 행보다 8px 높아 문항 번호가 반쯤 잘렸다 —
     칸 안쪽 여백을 걷어 높이를 맞춘다(2026-09-19). */
  .nm-w2-grid-vertical .nm-w2-item.nm-print-item { padding-top:0; padding-bottom:0; }
  .nm-w2-grid-vertical .nm-print-vp-carry { min-height:.8em; font-size:.7em; color:#999;
    border-bottom:1px dotted #bbb; margin-bottom:2px; }
  /* 답 줄을 높게(2026-11-21, 원장 「답 쓰는란이 너무 작은 것 같아」) — 1.3em(6.6mm) → 1.9em(10.5mm), 폭도 3.4em → 4.2em */
  .nm-w2-grid-vertical .nm-print-vp-bot { min-height:1.9em; border-bottom:1px solid #ddd; }
  /* 부분곱 두 줄짜리(곱하는 수가 두 자리) — 줄이 둘 더 붙으므로 줄 높이를 줄인다.
     ⚠️ 선택자에 .nm-print-sheet 를 붙여야 한다 — 아래 전역 크기 절의
     .nm-print-sheet .nm-print-vp (15px * --ws-fs) 가 같은 무게(0,2,0)에 더 뒤라,
     그냥 쓰면 이 규칙이 조용히 덮인다(2026-09-19, 두 번 헛디딤). */
  .nm-print-sheet .nm-w2-grid-vertical .nm-print-vp-2row .nm-print-vp-bot {
    min-height:.95em; line-height:1.15; }
  .nm-w2-item-vis.nm-print-item { align-items:center; text-align:center; }
  /* 그림 옆 식은 한 줄로 — 큰 쓰는 칸(유아·1학년)이 들어가면 칸이 좁아 「6 = 10 −」 / □ 처럼 꺾였다(2026-11-23).
     식은 줄지 않게 두고 그림이 남는 자리에 맞춰 줄어든다. */
  .nm-w2-item-vis:has(> svg.nm-bond) > .nm-w2-tex { white-space:nowrap; flex:0 0 auto; }
  .nm-w2-item-vis > svg.nm-bond { flex:0 1 auto; min-width:0; }
  .nm-w2-item-word.nm-print-item { align-items:flex-start; }
  /* 풀이 점선 칸은 **남는 높이만큼** — 문장이 길면 줄여서 칸 밖으로 밀리지 않게(2026-09-25, MD72 L2·MD87 L4
     문장제 칸 세로 넘침 5px). 문장·질문·답 줄은 줄이지 않는다. */
  .nm-w2-item-word .nm-w2-story-work { flex:0 1 auto; min-height:0; overflow:hidden; }
  .nm-w2-item-word > :not(.nm-w2-story-work) { flex-shrink:0; }
  /* 문장제 답 줄 "식: ______  답: ______ 개"(2026-09-06) — 식을 먼저 쓰는 자리와 단위. */
  .nm-w2-page .nm-print-word-blank { font-size:calc(12px * var(--ws-fs, 1)); margin-top:8px; display:flex; gap:10mm; flex-wrap:wrap; }
  .nm-w2-page .nm-print-word-blank .nm-w2-blank { height:calc(7mm * var(--ws-fs, 1)); }
  /* English choice stories need the same full-height answer box, with less
     repeated vertical spacing between the story, question and answer. */
  .nm-print-sheet[lang="en"]:not(.nm-print-age-young) .nm-w2-grid-word .nm-print-wordask { margin-top:2px; }
  .nm-print-sheet[lang="en"]:not(.nm-print-age-young) .nm-w2-grid-word .nm-print-word-blank { margin-top:4px; }
  .nm-w2-abox { display:inline-block; width:14mm; height:8mm; border:1px solid #000;
    margin-left:8px; vertical-align:middle; }
  .nm-w2-page .nm-print-ask { margin:1px 0 3px; }
  .nm-w2-page .nm-print-steps { margin-top:3px; }
  /* 발치 — 왼쪽 통산 쪽 번호(renderMixedSheet 가 채움, 단일 인쇄엔 없음) · 오른쪽 전체 코드
     (?ws= 되돌리기 키라 페이지마다 한 번은 읽히는 크기여야 한다: 8.5px #555, 2026-09-06). */
  .nm-w2-foot { flex:0 0 auto; margin-top:auto; padding-top:4px; font-size:8.5px; color:#555; font-family:monospace;
    display:flex; justify-content:space-between; }
  .nm-w2-foot > :only-child { margin-left:auto; }
  .nm-w2-pg { color:#8A8F99; }
  /* 정답지 페이지 워터마크 없음 — 숫자 위를 지나면 채점을 방해한다 */
  .nm-print-answer-key .nm-w2-wm { display:none !important; }
  .nm-print-answer-key .nm-w2-head { margin-bottom:10px; }
  .nm-answer-page { width:190mm; max-width:100%; margin-inline:auto; }
  .nm-answer-page > :not(.nm-w2-foot) { flex-shrink:0; }

  .nm-ak-section { margin-bottom:14px; }
  .nm-draw-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); grid-template-rows:repeat(3,minmax(0,1fr)); gap:4mm 8mm; flex:1; min-height:0; }
  .nm-draw-item { display:flex; flex-direction:column; align-items:center; min-width:0; min-height:0; border-bottom:1px solid #d7e1df; }
  .nm-draw-item .nm-draw-title { align-self:stretch; font-size:13px; margin-bottom:2mm; }
  .nm-draw-table { width:100%; border-collapse:collapse; table-layout:fixed; font-size:11px; margin:0 0 2mm; }
  .nm-draw-table th,.nm-draw-table td { border:1px solid #aebcba; text-align:center; height:5mm; padding:0; }
  .nm-draw-table th { width:7mm; background:#f2f6f5; }
  .nm-draw-item .nm-gp { height:54mm!important; width:auto!important; max-width:100%; flex-shrink:0; }
  .nm-draw-lesson { font-size:14px; line-height:1.8; }
  .nm-draw-lesson h3 { margin:5mm 0 2mm; color:#23665c; }
  .nm-draw-lesson ol { padding-left:1.5em; }
  .nm-draw-example { max-width:110mm; margin:5mm auto; text-align:center; }
  .nm-draw-example .nm-gp { height:76mm!important; width:auto!important; }
  .nm-draw-key-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4mm 8mm; }
  .nm-draw-key-item { break-inside:avoid; page-break-inside:avoid; padding:3mm 0; font-size:11px; }
  .nm-draw-key-item .nm-gp { height:48mm!important; width:auto!important; display:block; margin:auto; }
  .nm-draw-answer-page .nm-draw-key-grid { flex:1; min-height:0; grid-template-rows:repeat(3,minmax(0,1fr)); }
  .nm-draw-answer-page .nm-draw-key-item { padding:0; min-height:0; }
  .nm-draw-answer-page .nm-draw-key-item .nm-gp { height:44mm!important; }
  .nm-draw-rubric { margin:2mm 0; line-height:1.5; }
  .nm-ak-subhead { margin:0 0 6px; font-size:13px; color:#0E2C57; border-bottom:1px solid #C9A227; padding-bottom:3px; }
  .nm-ak-subcode { font-family:monospace; font-size:10px; color:#555; margin-left:8px; font-weight:400; overflow-wrap:anywhere; }
  /* 따라 풀기 (가)(나)(다)는 제 줄에 — 번호 답 (1)이 새 줄에서 시작해야 열을 따라 읽힌다 */
  .nm-ak-guide { grid-column:1 / -1; display:flex; gap:14px; flex-wrap:wrap; }
  /* 학습지 쪽마다 정답 격자 하나(renderRoundPages 의 pageSizes) — 정답지가 학습지 쪽 순서를
     그대로 따른다. 10열이라 한 줄 = 짧은식 회차의 왼쪽 열 10문항. */
  .nm-ak-page { margin-bottom:4px; }
  .nm-ak-pg { font-size:9px; color:#8A8F99; font-family:monospace; margin:0 0 2px; }
  .nm-print-answer-key .nm-ak-page .nm-ak-grid { grid-template-columns:repeat(10,minmax(0,1fr)); gap:5px 4px; }
  .nm-print-answer-key .nm-ak-page .nm-ak-grid-middle { grid-template-columns:repeat(5,minmax(0,1fr)); }
  .nm-print-answer-key .nm-ak-page .nm-ak-item { font-size:0.85em; white-space:nowrap; }
  .nm-print-answer-key .nm-ak-grid-middle .nm-ak-item { padding-block:6px; }
  /* 세로로 큰 분수(\dfrac) 답은 KaTeX 가 줄 상자 밖으로 그려 격자가 6px 넘쳤다(C29 CH5 순환소수 → 분수, 2026-09-25).
     분수가 든 답 칸만 위아래 여유를 준다. */
  .nm-print-answer-key .nm-ak-page .nm-ak-item:has(.mfrac) { padding-block:5px; line-height:1.9; }
  .nm-print-answer-key .nm-ak-page .nm-ak-item-w2 { grid-column:span 2; }
  .nm-print-answer-key .nm-ak-page .nm-ak-item-w3 { grid-column:span 3; }
  /* 과정 빈칸 정답(2026-09-26) — 값 + 완성 사슬, 한 줄 전체 */
  .nm-print-answer-key .nm-ak-page .nm-ak-item-chain { grid-column:1 / -1; white-space:normal; }
  .nm-print-answer-key .nm-ak-page .nm-ak-item-long { grid-column:1 / -1; white-space:normal; overflow-wrap:anywhere; }
  .nm-ak-process-chain { display:inline-flex; max-width:100%; flex-wrap:wrap; gap:0 5px; vertical-align:top; }
  .nm-ak-process-step { white-space:nowrap; }
  .nm-ak-process-val { font-weight:900; margin-right:4px; }
  .nm-ak-process-chain { color:#4a4436; }
  .nm-ak-boxplot-title { margin:5mm 0 2mm; font-size:12px; color:#183f42; }
  .nm-ak-boxplot-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:3mm 8mm; }
  .nm-ak-boxplot-item { break-inside:avoid; page-break-inside:avoid; font-size:10px; }
  .nm-ak-boxplot-item .nm-gp-boxplot { width:78mm!important; height:auto!important; margin:1mm auto; }
}
@media print {
  .nm-w2-wm { display:block; position:absolute; top:46%; left:0; right:0; text-align:center;
    transform:rotate(-27deg); font-size:36px; font-weight:900; color:#1A2233; opacity:.06;
    letter-spacing:.12em; pointer-events:none; z-index:0; white-space:nowrap; }
}
@media screen {
  .nm-print-sheet { display: none; }
}
/* 미리보기 편집기는 화면에 시트를 띄운다 — 앱 배경(흐린 사진)이 비치지 않게 흰 바탕 */
.nm-print-sheet { background:#fff; }

/* ============================================================
   글자 크기 · 풀이형 배치 · 공부 전략 띠 · 새 문제 QR (2026-09-16)
   원장 지시: "학습지 폰트 조절하고 이런 느낌 정도 나도록 배치할 수 있어?
   4문제씩이 아니라 좀 개념도 있고 예시 가이드. 그리고 접속 QR 새 문제로 풀기"
   ============================================================ */
/* 크기는 배율 하나(--ws-fs)로만 움직인다 — 규칙을 네 벌 쓰면 한 곳만 고쳐지고
   나머지가 남는다. 실제 크기는 각 규칙이 calc()로 이 배율을 곱해서 낸다. */
.nm-print-sheet { --ws-fs: 1; }
.nm-print-fs-s  { --ws-fs: 0.88; }
.nm-print-fs-m  { --ws-fs: 1; }
.nm-print-fs-l  { --ws-fs: 1.16; }
.nm-print-fs-xl { --ws-fs: 1.34; }
/* 숫자를 쓰기 상자 높이에 맞춰 키웠다(2026-09-18, 원장 "수도 상자 크기와 맞춰") */
.nm-print-sheet .nm-w2-tex      { font-size: calc(19px * var(--ws-fs)); }
.nm-print-sheet .nm-w2-grid-medium .nm-w2-tex { font-size: calc(19px * var(--ws-fs)); }
.nm-print-sheet .nm-w2-grid-long .nm-w2-tex   { font-size: calc(16px * var(--ws-fs)); }
.nm-print-sheet .nm-print-word  { font-size: calc(13px * var(--ws-fs)); }
.nm-print-sheet .nm-print-wordask { font-size: calc(13px * var(--ws-fs)); }
.nm-print-sheet .nm-print-choices { font-size: calc(12.5px * var(--ws-fs)); }
.nm-print-sheet .nm-w2-num      { font-size: calc(10px * var(--ws-fs)); }
.nm-print-sheet .nm-print-vp    { font-size: calc(15px * var(--ws-fs)); }
/* 저학년(초1·2, 미취학) — 원장 "7세·초1이 할 건데 글씨와 이미지가 너무 작고 공부하기 싫을 것 같다"
   (2026-09-17). 사용자가 고른 크기 위에 1.28배를 더 얹는다(작게 1.1 · 보통 1.28 · 크게 1.45 · 아주 크게 1.65).
   본문·그림·머리 글씨가 전부 --ws-fs 하나로 움직이므로 여기만 바꾸면 된다. */
.nm-print-age-young.nm-print-fs-s  { --ws-fs: 1.1; }
.nm-print-age-young.nm-print-fs-m  { --ws-fs: 1.28; }
.nm-print-age-young.nm-print-fs-l  { --ws-fs: 1.45; }
.nm-print-age-young.nm-print-fs-xl { --ws-fs: 1.65; }
/* 저학년 문장제 칸은 카드로 — 하나씩 또렷이, 여백 넉넉히 */
.nm-print-age-young .nm-w2-item-word.nm-print-item { background:#FBFAF5; border:1.5px solid #E8E2D2;
  border-radius:12px; padding:8px 12px 10px; }
.nm-print-age-young .nm-w2-item-word .nm-print-word { line-height:1.75; }
.nm-print-age-young .nm-w2-page .nm-print-word-blank { margin-top:10px; }

/* ── 공부 전략 띠 — 참고 학습지의 맨 윗 띠 ── */
.nm-w2-strategy { flex:0 0 auto; display:flex; gap:7px; align-items:baseline;
  background:#F3EFE4; border-left:3px solid #C9A063; border-radius:3px;
  padding:2.2mm 3.5mm; margin:0 0 2.5mm; line-height:1.55;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-w2-strategy b { flex:0 0 auto; font-size:calc(10.5pt * var(--ws-fs)); font-weight:800; color:#5C4514; white-space:nowrap; }
.nm-w2-strategy span { font-size:calc(10pt * var(--ws-fs)); color:#3a3730; word-break:keep-all; }

/* ── 풀이형 칸 — 문제 아래에 풀이 줄과 답 칸 ── */
.nm-print-solve .nm-w2-grid-solve { grid-auto-flow:row; }
/* ⚠️ 특이도 — 기존 .nm-w2-item.nm-print-item 이 border:0 · justify-content:center 를
   박아 두었다(0,2,0). 칸을 상자로 만들려면 그보다 높아야 한다. */
.nm-print-solve .nm-w2-item.nm-print-item { display:flex; flex-direction:column;
  justify-content:flex-start; min-height:0; overflow:hidden;
  border:1px solid #d9d4c6; border-radius:4px; padding:3mm 3.5mm; box-sizing:border-box; }
.nm-print-solve .nm-w2-item.nm-print-item .nm-w2-numrow { margin-bottom:1mm; }
/* 풀이 줄 — 남는 높이를 전부 받는다(칸이 커지면 줄 간격이 벌어진다) */
.nm-print-solve-work { flex:1; min-height:0; display:flex; flex-direction:column;
  justify-content:flex-end; gap:0; margin-top:2mm; }
.nm-print-solve-t { font-size:calc(9pt * var(--ws-fs)); font-weight:800; color:#8a8172;
  margin-bottom:1.5mm; }
.nm-print-solve-work i { display:block; flex:1; min-height:6mm; border-bottom:1px solid #e3ded0; }
.nm-print-solve-ans { flex:0 0 auto; margin-top:2mm; padding-top:1.5mm;
  border-top:1.5px solid #1A2233; display:flex; align-items:baseline; gap:2mm;
  font-size:calc(10.5pt * var(--ws-fs)); font-weight:800; color:#1A2233; }
.nm-print-solve-line { flex:1; border-bottom:1px solid #9a9486; height:5mm; }
/* 풀이형에서는 문항 사이 여백을 칸 테두리가 대신한다 */
.nm-print-solve .nm-w2-grid { gap:4mm; }

/* ── 새 문제 QR — 회차 마지막 쪽 아래 ── */
.nm-w2-retry { flex:0 0 auto; display:flex; align-items:center; gap:3mm;
  margin-top:auto; padding:1.5mm 0; border-top:1px solid #ccd7d9;
  background:#fff; }
.nm-w2-retry .nm-qr-svg { width:14mm; height:14mm; flex:0 0 auto; }
.nm-w2-retry + .nm-w2-foot { margin-top:0; }
.nm-w2-retry-txt { display:flex; flex-direction:column; gap:0.8mm; min-width:0; }
.nm-w2-retry-txt b { font-size:12px; font-weight:700; color:#20343b; }
.nm-w2-retry-txt small { font-size:10.5px; color:#43575c; line-height:1.5; word-break:keep-all; }

/* ── 정답 및 해설(풀이형) — 번호·답 표 + 해설 카드 ── */
.nm-ak-table { width:100%; border-collapse:collapse; margin:0 0 3mm; table-layout:fixed;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-ak-table th, .nm-ak-table td { border:1px solid #cfc8b6; padding:1.4mm 1mm; text-align:center;
  font-size:calc(9.5pt * var(--ws-fs)); }
.nm-ak-table th { width:13mm; background:#F3EFE4; font-weight:800; color:#5C4514; }
.nm-ak-table .nm-ak-th td { background:#F8F5EC; font-weight:800; }
.nm-ak-key { margin:0 0 3mm; padding:2mm 3mm; border-left:3px solid #C9A063; background:#F8F5EC;
  font-size:calc(9.5pt * var(--ws-fs)); font-weight:700; color:#3a3730; word-break:keep-all;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-ak-sols { display:flex; flex-direction:column; gap:2.5mm; }
.nm-ak-sol { border:1px solid #ddd7c8; border-radius:3px; padding:2mm 3mm;
  break-inside:avoid; page-break-inside:avoid; }
.nm-ak-sol.bare { padding:1.2mm 3mm; }
.nm-ak-sol.bare .nm-ak-sol-head { margin-bottom:0; }
.nm-ak-sol-head { display:flex; align-items:baseline; gap:3mm; margin-bottom:1mm; }
.nm-ak-sol-head b { font-size:calc(10pt * var(--ws-fs)); font-weight:800; color:#1A2233; }
.nm-ak-sol-ans { margin-left:auto; font-size:calc(10pt * var(--ws-fs)); font-weight:800; color:#0E2C57; }
.nm-ak-sol-note { font-size:calc(9pt * var(--ws-fs)); color:#4a4536; margin-bottom:0.8mm; word-break:keep-all; }
.nm-ak-sol-steps { display:flex; flex-direction:column; gap:0.8mm; }
.nm-ak-sol-step { display:flex; align-items:center; gap:2mm; }
.nm-ak-sol-step > span:first-child { flex:0 0 auto; font-size:calc(9pt * var(--ws-fs)); color:#8a8172; font-weight:800; }
.nm-ak-sol-step .nm-w2-tex { font-size:calc(11pt * var(--ws-fs)); }
/* ── 자릿값 색 힌트 범례(2026-09-16) — 앱과 같은 마크업(.nm-pv-legend).
   ⚠️ print-color-adjust:exact 가 없으면 브라우저가 인쇄에서 배경색을 버린다.
   글자색(\color·span color)은 살아남지만 범례의 색 네모가 통째로 사라져
   "무슨 색 얘기인지 알 수 없는 범례"가 된다. 색 네모에만 걸어 둔다. */
.nm-pv-legend { display:flex; align-items:center; justify-content:center; gap:9px;
  flex-wrap:wrap; margin:0 0 2.5mm; padding:1.2mm 3mm; border:1px solid #ddd6c6;
  border-radius:99px; background:#FAF7F0; font-size:9.5pt; font-weight:800; color:#6a6357;
  width:fit-content; flex:0 0 auto;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-pv-legend b { font-weight:800; color:#3a3730; }
.nm-pv-chip { display:inline-flex; align-items:center; gap:3px; white-space:nowrap; }
.nm-pv-chip i { width:8px; height:8px; border-radius:2px; display:inline-block;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
/* 세로셈 숫자에 입힌 자리 색도 인쇄에서 살려 둔다 */
.nm-print-vp-top span, .nm-print-vp-mid span {
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
/* ── 개념 패널·★예시(빨강) — 인쇄와 화면(온라인 회차 탭)이 같은 마크업을
   공유한다(학습지-v2-설계.md §3 "탭마다 개념 패널 + ★예시"). 미디어 쿼리로
   가두지 않고 항상 켜 둔다. */
.nm-w2-concept { flex:0 0 auto; margin-bottom:8px; }
/* 개념은 흰 지면 위 편집형 블록. 마스코트/진한 배경은 문제 지면에서 사용하지 않는다. */
.nm-w2-board { display:flex; gap:8px; background:#fff; border-block:1px solid #ccd7d9;
  padding:8px 12px; color:#20343b; }
.nm-w2-board-mascot { display:none; }
.nm-w2-board-body { flex:1; min-width:0; }
.nm-w2-function-concept .nm-w2-board { padding:4mm 5mm; }
.nm-w2-function-concept .nm-w2-concept-sentence { font-size:calc(17px * var(--ws-fs,1)); line-height:1.55; margin-bottom:3mm; overflow-wrap:anywhere; }
.nm-w2-function-concept .nm-w2-concept-stage { display:grid; grid-template-columns:7mm minmax(0,1fr); gap:2mm;
  margin:2mm 0; padding:2mm 0; border-top:1px solid #e0e8e5; font-size:calc(14px * var(--ws-fs,1)); line-height:1.5; }
.nm-w2-function-concept .nm-w2-concept-stage .nm-w2-tex { display:block; font-size:calc(19px * var(--ws-fs,1)); max-width:100%; }
.nm-w2-function-concept .nm-w2-stage-desc { display:block; margin-top:1.5mm; color:#43575c; overflow-wrap:anywhere; }
.nm-w2-function-concept .nm-w2-stage-mark { color:#a3521c; font-weight:800; }
/* 과정 4 편집형 개념 지면: 수의 역할을 글자와 색으로 함께 구분한다. */
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-lesson-body { flex:1; min-height:0; display:flex; flex-direction:column; gap:3mm; }
.nm-w2-course-c4 .nm-w2-teaching-page:not(.nm-w2-teaching-feature) .nm-w2-lesson-body { justify-content:space-evenly; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-concept { margin:0; }
/* 마법 노트는 큰 글씨로 읽고, 남는 세로 공간을 단계와 생각해 보기 사이에 나눈다. */
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-stages { flex:1 1 auto; justify-content:space-evenly; gap:7mm; }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-head { font-size:calc(20px * var(--ws-fs, 1)); }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-desc { font-size:calc(14.5px * var(--ws-fs, 1)); line-height:1.65; }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-line,
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-line .nm-w2-tex { font-size:calc(18px * var(--ws-fs, 1)); }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-result { font-size:calc(14px * var(--ws-fs, 1)); }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-book { font-size:calc(13.5px * var(--ws-fs, 1)); line-height:1.65; }
.nm-w2-course-c4 .nm-w2-page-magic .nm-mn-open { margin-bottom:6mm; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-board { align-items:center; min-height:25mm; padding:3mm 4mm;
  background:#f4f8f7; border:0; border-left:1.4mm solid #245b60; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-board-mascot { display:block; width:24mm; height:25mm; object-fit:contain; object-position:center bottom; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-mn-kicker { font-size:12px; letter-spacing:.08em; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-concept-sentence { font-size:18px; line-height:1.55; }
.nm-w2-editorial-feature { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(0,1fr); gap:3mm; flex:0 0 auto; }
.nm-w2-editorial-hero { padding:3mm 4mm; background:#f8f5ec; border-top:1.2mm solid #c69a53; }
.nm-w2-editorial-eyebrow { display:block; margin-bottom:1mm; font-size:10px; font-weight:900; letter-spacing:.08em; color:#245b60; }
.nm-w2-editorial-hero h3 { margin:0 0 1mm; color:#172e3a; font-size:18px; line-height:1.25; }
.nm-w2-editorial-hero p { margin:0; color:#3c4b51; font-size:12px; line-height:1.35; }
.nm-w2-pair-visual { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:2mm; margin:2mm 0 1mm; }
.nm-w2-pair-group { display:flex; flex-direction:column; align-items:center; gap:1mm; padding:1.5mm 2mm; border:1px solid #a8c3ba; border-radius:3mm; background:white; }
.nm-w2-pair-dots { display:flex; gap:1mm; }
.nm-w2-pair-dots i { display:block; width:5mm; height:5mm; border-radius:50%; background:#176a60;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-w2-pair-group b, .nm-w2-pair-eq .nm-w2-pair-each { color:#176a60; }
.nm-w2-pair-plus, .nm-w2-pair-equal { color:#314955; font-size:21px; font-weight:800; }
.nm-w2-pair-total, .nm-w2-pair-eq .nm-w2-pair-all { color:#a44d2a; font-weight:900; }
.nm-w2-pair-total { font-size:22px; }
.nm-w2-pair-eq { text-align:center; font-size:18px; font-weight:900; letter-spacing:.01em; }
.nm-w2-pair-eq span { display:inline-block; padding:0 2mm; }
.nm-w2-editorial-side { display:flex; flex-direction:column; gap:2mm; }
.nm-w2-editorial-card { flex:1; padding:2mm 3mm; background:#f4f8f7; border-top:2px solid #245b60; }
.nm-w2-editorial-card.history { background:#fff; border-color:#c69a53; border-bottom:1px solid #dfd8c9; }
.nm-w2-editorial-card strong { display:block; margin:0 0 1mm; color:#172e3a; font-size:13px; line-height:1.3; }
.nm-w2-editorial-card p { margin:0; color:#43575c; font-size:11px; line-height:1.4; word-break:keep-all; }
.nm-w2-editorial-card cite { display:block; margin-top:1mm; font-size:8px; color:#627076; font-style:normal; }
.nm-w2-editorial-study { flex:0 0 auto; display:grid; grid-template-columns:1.5fr 1fr; gap:4mm; }
.nm-w2-editorial-study-main { padding:4mm 5mm; background:#f8f5ec; border-top:1.2mm solid #c69a53; }
.nm-w2-editorial-study-main h3 { margin:0 0 2mm; color:#172e3a; font-size:19px; }
.nm-w2-editorial-study-main p { margin:0; color:#43575c; font-size:12px; line-height:1.5; }
.nm-w2-editorial-study-aside { padding:4mm; border-top:2px solid #245b60; background:#f4f8f7; }
.nm-w2-editorial-study-aside b { display:block; margin-bottom:2mm; color:#172e3a; font-size:14px; }
.nm-w2-editorial-study-aside p { font-size:12px; line-height:1.5; }
.nm-w2-editorial-study-aside cite { display:block; margin-top:2mm; color:#627076; font-size:10px; font-style:normal; }
/* 수직선 개념 뒤의 예시·따라풀기 세 문항이 A4 바닥글 위에서 끝나게 한다. */
.nm-w2-course-c4 .nm-w2-teaching-page:has(.nm-w2-editorial-study) .nm-w2-lesson-body { gap:1mm; }
.nm-w2-course-c4 .nm-w2-teaching-page:has(.nm-jump-nl) .nm-w2-editorial-study-main,
.nm-w2-course-c4 .nm-w2-teaching-page:has(.nm-jump-nl) .nm-w2-editorial-study-aside { padding:2mm 3mm; }
.nm-w2-course-c4 .nm-w2-editorial-study .nm-jump-nl { width:68mm; margin:1mm auto 0; }
.nm-w2-jump-eq { text-align:center; font-size:18px; font-weight:900; color:#176a60; }
.nm-w2-jump-eq strong { color:#a44d2a; }
/* 저학년 풀이 속 한국어는 수식용 로마체 대신 본문과 같은 한글 고딕으로 읽힌다. */
.nm-w2-course-c4 .nm-w2-guide-chain .katex .text,
.nm-w2-course-c4 .nm-w2-example .katex .text,
.nm-w2-course-c4 .nm-ak-sol-step .katex .text {
  font-family:Pretendard,'Noto Sans KR','Malgun Gothic',sans-serif;
  font-style:normal; font-weight:700;
}
.nm-w2-place-big { margin:3mm 0; text-align:center; font-size:26px; font-weight:900; color:#20343b; }
.nm-w2-place-big .tens, .nm-w2-place-row .tens { color:#176a60; }
.nm-w2-place-big .ones, .nm-w2-place-row .ones { color:#a44d2a; }
.nm-w2-place-row { display:flex; justify-content:space-between; gap:2mm; border-top:1px solid #ded9cf; padding:1.5mm 0;
  font-size:15px; font-weight:850; color:#20343b; }
.nm-w2-place-row small { font-size:10px; color:#43575c; font-weight:700; }
.nm-w2-place-row.result { border-top:2px solid #20343b; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-example { margin:0; padding:1mm 5mm; border:0; border-left:1mm solid #b25b3f; background:#fcf8f4; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-guide { margin:0; padding:1.5mm 5mm; border:1px solid #cedbd8; background:#fff; }
.nm-w2-course-c4 .nm-w2-teaching-page .nm-w2-foot { margin-top:3mm; }
.nm-w2-concept-badge { display:block; font-size:calc(18px * var(--ws-fs, 1)); font-weight:750; color:#20343b; letter-spacing:-.2px;
  padding-bottom:4px; margin-bottom:6px; }
.nm-print-age-young .nm-w2-concept-badge { font-family:Pretendard,'Noto Sans KR',sans-serif; font-weight:750; }
.nm-w2-concept-sentence { margin:0 0 6px; font-size:calc(15.5px * var(--ws-fs, 1)); line-height:1.55; color:#20343b; font-weight:700; letter-spacing:-.2px; }
.nm-w2-concept-stage { margin:0 0 3px; font-size:calc(11px * var(--ws-fs, 1)); line-height:1.5; color:#43575c; }
.nm-w2-concept-stage b { color:#245b60; font-size:1.12em; }
.nm-w2-note { display:flex; align-items:flex-start; gap:8px; margin-top:7px; padding:6px 8px 5px 0; border-top:2px solid #E03131; }
.nm-w2-note-bang { flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:22px; height:22px;
  background:#E03131; color:#fff; border-radius:5px; font-style:normal; font-weight:900; font-size:15px;
  -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-w2-note b { display:block; font-size:calc(14px * var(--ws-fs, 1)); color:#B42323; margin-bottom:3px; letter-spacing:.5px; }
.nm-w2-concept-rule { margin:0 0 1px; font-size:calc(13.5px * var(--ws-fs, 1)); line-height:1.5; color:#1A2233; font-weight:700; }
.nm-w2-concept-rule::first-letter { color:#E03131; font-size:1.15em; }
.nm-w2-concept-ramp { margin:4px 0 0; font-size:calc(12px * var(--ws-fs, 1)); font-weight:800; color:#b8321f; }
/* 메모장(참고 학습지 '수연이의 메모장') — 초록 테두리 카드에 머리표 */
.nm-w2-concept-tip { margin:7px 0 0; padding:7px 10px 6px; border-left:2px solid #245b60; background:#f3f6f6; position:relative; }
.nm-w2-concept-tip::before { content:'Tip'; display:inline-block; background:#0E2C57; color:#F5D98B; font-weight:900; font-size:10.5px;
  border-radius:8px; padding:1px 9px; margin-bottom:3px; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.nm-w2-concept-tip p { margin:0 0 2px; font-size:calc(12px * var(--ws-fs, 1)); line-height:1.55; color:#2a2a2a; }
.nm-w2-concept-tip p b { color:#0E2C57; margin-right:6px; font-size:1.08em; }
.nm-w2-concept-tip p { font-size:calc(12.5px * var(--ws-fs, 1)); }
.nm-w2-tip-brief { margin:0 0 6px; background:#F7F6F2; }
.nm-print-sheet .nm-w2-example .nm-explain-how { color:#215c60; font-size:15px; line-height:1.5; word-break:keep-all; }
.nm-mid-concept .nm-mid-worked { list-style:none; margin:3px 0; padding:0; font-family:inherit; }
.nm-mid-concept .nm-mid-worked li { display:grid; grid-template-columns:1.55em minmax(0,44%) minmax(0,1fr); gap:.6em; align-items:center; padding:3px 0; line-height:1.38; border-bottom:1px solid #dce5eb; word-break:keep-all; }
.nm-mid-worked .nm-line-no { text-align:center; font:700 .87em/1.55 system-ui; color:#215687; border:1px solid #93afc6; border-radius:50%; }
.nm-print-sheet.nm-print-fs-xl [data-ws-topic="MD86"] :is(.nm-w2-guide-item,.nm-w2-item) { --ws-fs:1; }
.nm-print-sheet.nm-print-fs-xl :is([data-ws-topic="MD123"],[data-ws-topic="MD127"]) .nm-w2-guide.has-wide-answers .nm-w2-guide-item { --ws-fs:1; }
.nm-print-sheet.nm-print-fs-xl :is([data-ws-topic="MD69"],[data-ws-topic="MD79"],[data-ws-topic="MD87"]) .nm-w2-item-vis { --ws-fs:1; }
.nm-mid-worked .nm-line-math { padding-bottom:3px; color:#194f79; text-align:center; font-size:min(1.07em,17px); }
.nm-print-sheet .nm-mid-worked .nm-w2-tex { display:inline-block; font-size:17px; padding:1px 0; }
.nm-mid-worked li:last-child .nm-line-math { color:#086c69; }
.nm-mid-worked .nm-line-reason { border-left:2px solid #cedde7; padding-left:.7em; }
.nm-mid-concept:has(.nm-mid-worked) .nm-mid-rule { padding:4px; background:#f1f6fa; }
.nm-elem-model { margin:5px 0; color:#223747; font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif; line-height:1.4; }
.nm-place { display:flex; align-items:center; justify-content:space-evenly; gap:10px; text-align:center; font-size:15px; word-break:keep-all; padding:5px 2px; border-block:1px solid #c9dcd6; }
.nm-place > div { min-width:0; }
.nm-place strong { display:block; font-size:23px; letter-spacing:.03em; margin-bottom:3px; }
.nm-place .nm-pv-0 { color:#086c69; }
.nm-place .nm-pv-1 { color:#a34622; }
.nm-place .nm-pv-2 { color:#374c91; }
.nm-row-model { display:flex; align-items:center; justify-content:center; gap:6px; margin:2px 0; }
.nm-exchange { display:inline-flex; border:1px solid #9cb5b3; border-radius:6px; overflow:hidden; }
.nm-exchange > span { min-width:30px; display:grid; line-height:1.28; font-size:20px; }
.nm-exchange > span + span { border-left:1px solid #c9dcd6; }
.nm-exchange small { font-size:14px; background:#edf6f3; border-bottom:1px solid #c9dcd6; }
.nm-dot-set { display:grid; grid-template-columns:repeat(5,13px); gap:4px; padding:6px; border:1.5px solid #a34622; border-radius:9px; }
.nm-dot-set i { position:relative; width:13px; height:13px; border:2px solid #086c69; border-radius:50%; background:#086c69; box-sizing:border-box; print-color-adjust:exact; }
.nm-dot-set.rust i,.nm-dot-set.ten i:nth-child(n+9) { background:white; border-color:#a34622; }
.nm-dot-set.crossed i:after { content:''; position:absolute; width:17px; top:4px; left:-4px; border-top:2px solid #a34622; transform:rotate(-45deg); }
.nm-mid-concept { border-bottom:1px solid #ccd7d9; padding:10px 12px; margin:0 0 10px; background:#fff; color:#20343b; font-size:calc(14px * var(--ws-fs,1)); line-height:1.65; }
.nm-mid-concept h3 { margin:0 0 7px; font-size:1.12em; color:#254c57; }
.nm-mid-concept p { margin:5px 0; overflow-wrap:anywhere; }
.nm-mid-concept ol { margin:7px 0; padding-left:1.5em; }
.nm-mid-concept li { padding:2px 0; }
.nm-mid-rule { padding:8px 4px; border-block:1px solid #d8e1e3; text-align:center; overflow-wrap:anywhere; }
.nm-mid-caution { padding:7px 9px; background:#f3f6f6; border-left:2px solid #7b9196; }
.nm-mid-tip { color:#245b60; }
.nm-mid-focus { border-top:1px solid #d8e1e3; padding-top:7px; }
.nm-teach-graph { display:flex; justify-content:center; margin:6px 0; }
.nm-teach-graph svg { max-width:100%; height:auto; max-height:58mm; }
.nm-w2-guide-item .nm-teach-graph svg { max-height:43mm; }
.nm-w2-example { border-block:1px solid #ccd7d9; padding:7px 12px; margin-bottom:8px; background:#fff; }
.nm-w2-ex-badge { display:block; font-size:calc(10px * var(--ws-fs, 1)); color:var(--w2-strong, #0E2C57); letter-spacing:2px;
  font-weight:900; margin-bottom:4px; }
.nm-w2-ex-steps { display:flex; flex-wrap:wrap; align-items:center; column-gap:5px; row-gap:.45em; color:#c33; font-size:calc(14px * var(--ws-fs, 1)); }
.nm-w2-ex-arrow { color:#c33; }
.nm-w2-ex-line { display:flex; align-items:center; gap:8px; font-size:calc(14px * var(--ws-fs, 1)); flex-wrap:wrap; }
/* 답이 분수면 KaTeX 줄이 위아래로 커져 아랫줄(풀이 사슬)과 겹친다(2026-09-19, 중등 유리수
   예시에서 8/7 의 분모가 아랫줄 분자에 닿았다) — 줄 사이를 열고 행간을 준다. */
  .nm-path-worked{font-family:"NM Series Sans",Pretendard,sans-serif}
  .nm-path-steps{padding-left:7mm;margin:2mm 0;font-size:calc(13px * var(--ws-fs,1));line-height:1.5}
  .nm-path-options{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:3mm 0}
  .nm-path-option{text-align:center;border:1px solid #c9bda2;padding:2mm;background:#f7f2e7}
  .nm-path-option h4{margin:0 0 2mm;font-size:calc(15px * var(--ws-fs,1));color:#2f6b4a}
  .nm-path-option .nm-path-grid{display:block;margin:0 auto;max-height:60mm!important;width:48mm!important;max-width:100%}
  .nm-path-worked p.nm-path-equation{font-size:calc(20px * var(--ws-fs,1));font-weight:600;margin:2mm 0}
  .nm-path-choice{border-top:1px solid #c9bda2;padding-top:2mm;font-size:calc(13px * var(--ws-fs,1));line-height:1.4}
  .nm-path-choice>p:first-of-type{font-size:calc(20px * var(--ws-fs,1));font-weight:600;color:#2f6b4a}
  .nm-path-filled-answer{display:flex;align-items:center;justify-content:center;gap:3mm;margin-top:2mm}
  .nm-path-filled-answer span{display:inline-grid;place-items:center;border:1.5px solid #2f6b4a;min-width:12mm;height:10mm;font-size:calc(20px * var(--ws-fs,1));color:#2f6b4a}
  .nm-paper-worked{font-family:"NM Series Sans",Pretendard,sans-serif;flex:0 0 auto;padding:3mm}
  .nm-pe-ask{font-size:calc(13px * var(--ws-fs,1));line-height:1.5;margin:2mm 0;word-break:keep-all}
  .nm-pe-panels{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:3mm 0}
  .nm-pe-panels>section{min-width:0;border:1px solid #c9bda2;padding:2.5mm;background:#f7f2e7;overflow:visible}
  .nm-paper-worked[data-worked-widget="splitDraw"] .nm-pe-objects{gap:.6mm;margin:1mm 0;flex-wrap:nowrap}
  .nm-paper-worked[data-worked-widget="splitDraw"] .nm-pe-objects>span{font-size:20px;padding:.3mm}
  .nm-paper-worked[data-worked-widget="splitDraw"] .nm-pe-groups{gap:1.5mm}
  .nm-paper-worked[data-worked-widget="splitDraw"] .nm-pe-groups>.nm-pe-objects{padding:1mm}
  .nm-paper-worked[data-worked-widget="splitDraw"] .nm-pe-objects small{display:none}
  .nm-paper-worked[data-worked-widget="g12_gridGroup"] .nm-pe-panels{margin:1.5mm 0}
  .nm-paper-worked[data-worked-widget="g12_gridGroup"] .nm-pe-math p{margin:1mm 0}
  .nm-paper-worked[data-worked-widget="g12_gridGroup"]>ol{margin:1.5mm 0}
  .nm-pe-line{flex-wrap:nowrap;gap:.6mm}
  .nm-pe-line>span{min-width:0;font-size:18px;padding:.6mm}
  .nm-pe-line .nm-nl-person{height:1.7em}
  .nm-pe-sequence{flex-wrap:nowrap}
  .nm-pe-sequence>b{min-width:0;flex:1}
  .nm-pe-panels h4{font-size:calc(15px * var(--ws-fs,1));font-weight:600;color:#2f6b4a;margin:0 0 2mm}
  .nm-pe-panels .nm-nl{max-width:100%;width:100%;font-size:24px}
  .nm-pe-panels .nm-nl-stage{min-width:0;max-width:100%;width:100%;padding:2mm;box-sizing:border-box}
  .nm-pe-panels svg{max-width:100%;max-height:55mm}
  .nm-pe-panels img{max-width:100%;object-fit:contain}
  .nm-paper-worked>ol{font-size:calc(13px * var(--ws-fs,1));line-height:1.5;margin:3mm 0;padding-left:6mm;word-break:keep-all}
  .nm-pe-answer{border-top:1px solid #c9bda2;padding:2mm 0;font-size:calc(15px * var(--ws-fs,1));line-height:1.5;word-break:keep-all}
  .nm-pe-answer>b{color:#2f6b4a;display:block;font-weight:600}
  .nm-pe-objects,.nm-pe-cards{display:flex;justify-content:center;align-items:center;gap:1.5mm;flex-wrap:wrap;margin:2mm 0}
  .nm-pe-objects>span{position:relative;display:inline-flex;flex-direction:column;align-items:center;padding:1mm;font-size:25px;line-height:1.1}
  .nm-pe-objects>span>svg,.nm-pe-objects>span>img{width:1em;height:1em;object-fit:contain}
  .nm-pe-objects small{font-size:12px;color:#2f6b4a;line-height:1.2;min-height:1em}
  .nm-pe-cards>b{border:1px solid #c9bda2;padding:1mm 2mm;min-width:5mm;text-align:center;font-size:calc(16px * var(--ws-fs,1));font-weight:600}
  .nm-pe-ring{outline:2px solid #2f6b4a!important;outline-offset:1px;border-radius:50%;background:#e9f0e7!important}
  .nm-paper-worked .nm-nl .nm-nl-g79-bl.nm-pe-filled{align-items:center;justify-content:center;font-size:inherit;padding:0}
  .nm-pe-filled{color:#2f6b4a!important;font-weight:600;background:#e9f0e7!important}
  .nm-pe-math p{font:600 calc(16px * var(--ws-fs,1))/1.45 "NM Series Sans",Pretendard,sans-serif;text-align:center;margin:2mm 0;word-break:keep-all}
  .nm-pe-table{border-collapse:collapse;margin:2mm auto;font-size:calc(14px * var(--ws-fs,1));line-height:1.3}
  .nm-pe-table td[data-pe-group]{position:relative;padding:2mm}
  .nm-pe-table td[data-pe-group] small{display:block;font-size:12px;color:#2f6b4a}
  .nm-pe-table td{border:1px solid #a87c22;min-width:5mm;padding:1.3mm;text-align:center}
  .nm-pe-groups{display:flex;justify-content:center;align-items:center;gap:3mm}
  /* Keep the chosen type size; reclaim repeated padding around tall picture examples. */
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"]){padding:1mm 2mm;margin:1mm 0}
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"]) .nm-pe-panels{margin:1mm 0}
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"]) .nm-pe-panels>section{padding:1.5mm}
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"]) .nm-pe-panels h4{margin-bottom:1mm}
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"]) .nm-nl-stage{padding:1mm}
  .nm-paper-worked:is([data-worked-widget="numberBond"],[data-worked-widget="g12_gridGroup"])>ol{margin:1mm 0}
  .nm-paper-worked[data-worked-widget="numberBond"]>.nm-pe-answer{padding:1mm 0}
  .nm-pe-groups>section,.nm-pe-groups>.nm-pe-objects{border:1px solid #c9bda2;padding:2mm}
  .nm-pe-crossed:after{content:'';position:absolute;left:0;right:0;top:50%;border-top:2px solid #b4512e;transform:rotate(-35deg)}
  .nm-pe-match{display:grid;grid-template-columns:minmax(0,1fr) 16mm minmax(0,1fr);align-items:stretch}
  .nm-pe-match>div{display:flex;flex-direction:column;justify-content:space-around}
  .nm-pe-match>div>div{height:12mm!important;min-height:12mm!important;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
  .nm-pe-match .tag,.nm-pe-match .nm-nl-tag{display:none}
  .nm-pe-match svg{height:100%;width:100%;max-height:none}
  .nm-pe-match>svg{min-height:36mm}
  .nm-pe-match>div svg{width:10mm;max-height:10mm}
  .nm-neighbor-example { flex:0 0 auto; padding:3mm; }
  .nm-neighbor-example p { margin:1mm 0; font-size:calc(12px * var(--ws-fs,1)); line-height:1.4; }
  .nm-neighbor-example-pair { display:flex; justify-content:center; align-items:center; gap:5mm; margin:2mm 0; }
  .nm-neighbor-pyramid { display:flex; flex-direction:column; align-items:center; gap:1mm; }
  .nm-neighbor-row { display:flex; gap:2mm; }
  .nm-neighbor-stone { display:inline-flex; justify-content:center; align-items:center; min-width:9mm; height:8mm; border:1px solid #a67827; border-radius:2mm; background:#f7f2e7; font:600 calc(17px * var(--ws-fs,1))/1 "NM Series Sans",Pretendard,sans-serif; }
  .nm-neighbor-target { border-style:dashed; }
  .nm-neighbor-solved { border-style:solid; color:#2f6b4a; background:#e9f0e7; border-color:#2f6b4a; }
  .nm-neighbor-arrow { font-size:22px; color:#2f6b4a; }
  .nm-neighbor-sum { text-align:center; font:600 calc(20px * var(--ws-fs,1))/1.3 "NM Series Sans",Pretendard,sans-serif; }
  .nm-neighbor-path { text-align:center; }
  .nm-neighbor-path .nm-nl-dots { width:45mm; height:35mm; }
  .nm-neighbor-sum b { color:#2f6b4a; }
.nm-w2-example > * + * { margin-top:4px; }
.nm-w2-example .nm-w2-ex-line, .nm-w2-example .nm-w2-ex-steps { line-height:1.45; }
/* 예시의 식 줄과 풀이 줄 사이도 띄운다 — 분수 줄끼리 붙어 보였다(2026-11-23) */
.nm-w2-example .nm-w2-ex-line + .nm-w2-ex-steps, .nm-w2-example .nm-w2-ex-steps + .nm-w2-ex-line { margin-top:.75em; }
.nm-w2-ex-ans, .nm-w2-ex-ans-tex { color:#c33; font-weight:700; }
.nm-w2-ex-note { color:#c33; font-size:calc(11.5px * var(--ws-fs, 1)); margin-top:3px; }
.nm-w2-ex-vp { display:inline-flex; flex-direction:column; font-family:monospace; font-size:14px; color:#000; }
/* 나눗셈 뜻 그림(divPictureHtml) — 예시·따라풀기에 붙는 점 그림과 한 줄 설명 */
.nm-divpic-wrap { margin:3px 0 4px; }
.nm-divpic { display:block; height:auto; max-width:100%; }
.nm-divpic rect { stroke-width:1; }
.nm-divpic text { font-family:sans-serif; font-size:9px; font-weight:800; fill:#fff; }
.nm-divpic-cap { font-size:calc(11px * var(--ws-fs, 1)); color:#5a5346; margin-top:3px; }
.nm-w2-ex-story, .nm-w2-guide-story { font-size:calc(12.5px * var(--ws-fs, 1)); line-height:1.55; color:#000; word-break:keep-all; margin-bottom:2px; }
.nm-w2-ex-story b, .nm-w2-guide-story b { color:var(--w2-strong, #0E2C57); font-size:1.06em; }
.nm-w2-guide-story { font-size:calc(12px * var(--ws-fs, 1)); }
.nm-w2-ex-vp-line { border-top:1.5px solid #000; margin:2px 0; }
.nm-w2-ex-vp-ans { text-align:right; color:#c33; font-weight:700; }
/* 따라 풀기(§4 guided items) — 예시 바로 다음, 문항 (1) 앞. 과정은 검정,
   \square는 채우지 않고 그대로 둬(빈칸 글리프) 학생이 직접 쓴다. */
.nm-w2-guide { border-block:1px solid #ccd7d9; padding:7px 12px; margin-bottom:8px; background:#fff; }
.nm-w2-guide-title { font-weight:800; font-size:calc(13px * var(--ws-fs, 1)); color:var(--w2-strong, #0E2C57); margin-bottom:5px; }
.nm-w2-guide-item { padding:4px 0 calc(4px + 6px * var(--ws-fs, 1)); border-top:1px dashed #e3ded0; }
.nm-mid-guide .nm-w2-guide-item { padding-bottom:10px; }
/* Reserve the tall answer boxes without shrinking tangent formulas. */
.nm-w2-tangent-intro .nm-w2-guide-item { padding-bottom:2px; }
/* 중등 문제 지면: 그래프와 문장제도 6문항. 개념/예시는 별도 지면으로 유지한다. */
.nm-mid-six .nm-w2-item .nm-gp { width:auto!important; height:43mm; max-width:100%; }
.nm-mid-six .nm-w2-item .nm-gp-nl { height:20mm; }
.nm-mid-six .nm-w2-item .nm-gp-boxplot { height:27mm; }
.nm-mid-six .nm-w2-item.nm-print-item:has(.nm-gp-nl) { display:grid; grid-template-columns:28px minmax(0,1fr) 260px; align-content:center; gap:6px; }
.nm-mid-six .nm-w2-item:has(.nm-gp-nl) .nm-w2-tex { font-size:17px; }
.nm-mid-six .nm-w2-item:has(.nm-gp-nl) .nm-print-ask { grid-column:1 / -1; }
.nm-mid-six .nm-w2-item-word.nm-print-item { padding:4px 6px; }
.nm-mid-six .nm-print-word, .nm-mid-six .nm-print-wordask { font-size:14px; line-height:1.6; }
.nm-mid-six .nm-w2-story-work i { height:5mm; }
.nm-mid-six .nm-w2-item .nm-w2-story-work { margin-block:3mm; }
.nm-mid-six .nm-print-word-blank { gap:2mm; margin-top:2mm; }
/* MD87 산점도 — 학생용은 표+빈 모눈, 판독형은 완성된 점구름이다. 오래된
   카드 장식 대신 작은 자료표와 같은 모눈 비율만 남긴다. */
.nm-scatter { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2mm; align-items:center; width:100%; min-width:0; }
.nm-scatter-graph { display:flex; flex-direction:column; align-items:center; min-width:0; }
.nm-scatter-graph .nm-gp { max-width:100%; height:auto; }
.nm-scatter-axis-labels { width:100%; display:flex; justify-content:space-between; gap:4px; color:#43575c; font-size:9px; line-height:1.2; }
.nm-w2-item-scatter .nm-scatter-axis-labels { font-size:8px; line-height:1; }
.nm-scatter-table { border-collapse:collapse; table-layout:fixed; font-size:9px; color:#1A2233; }
.nm-scatter-table th,.nm-scatter-table td { border:1px solid #9eaaad; min-width:15px; padding:2px 3px; text-align:center; }
.nm-scatter-table th { background:#f3f6f6; font-weight:800; }
.nm-scatter-ak { margin-top:4mm; padding-top:3mm; border-top:1px solid #ccd7d9; break-before:auto; }
.nm-scatter-ak h4 { margin:0 0 2mm; color:#254c57; font-size:11px; }
.nm-scatter-ak-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:3mm; }
.nm-scatter-ak-item { break-inside:avoid; text-align:center; font-size:9px; }
.nm-scatter-ak-item .nm-scatter { display:block; }
.nm-scatter-ak-item .nm-scatter-table { display:none; }
.nm-scatter-ak-item .nm-gp { width:34mm!important; height:auto; }
.nm-scatter-ak-item .nm-scatter-axis-labels { display:none; }
@media screen and (max-width:520px){ .nm-scatter-ak-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
.nm-w2-guide-item:first-of-type { border-top:0; padding-top:0; }
.nm-w2-guide-q { display:flex; align-items:baseline; gap:8px; font-size:calc(13px * var(--ws-fs, 1)); }
.nm-w2-guide-label { font-weight:800; color:#555; flex:0 0 auto; }
.nm-w2-guide-chain { display:flex; flex-wrap:wrap; align-items:center; column-gap:6px; row-gap:.45em; font-size:calc(12.5px * var(--ws-fs, 1));
  color:#000; margin-top:3px; padding-left:18px; }
.nm-w2-guide-arrow { color:#000; }
.nm-w2-guide-step { display:inline-flex; align-items:center; gap:6px; min-width:0; max-width:100%; }
/* 한 줄 따라 풀기(2026-11-21) — (가) 사슬 → 문제 식을 한 줄에, 칸은 크게(WRITE_BOX_BIG) */
.nm-w2-ex-steps.is-line { color:inherit; column-gap:10px; }
.nm-w2-guide-item.is-line { display:flex; align-items:center; gap:10px; padding-top:6px; padding-bottom:6px; }
.nm-w2-guide-item.is-line:first-of-type { padding-top:2px; }
.nm-w2-guide-item.is-line .nm-w2-guide-q { flex:0 0 auto; align-items:center; }
.nm-w2-guide-item.is-line .nm-w2-guide-chain { flex:1 1 auto; flex-wrap:nowrap; margin-top:0; padding-left:0; gap:10px;
  font-size:calc(13px * var(--ws-fs, 1)); }
.nm-w2-guide-blank { font-weight:700; }
/* 온라인 세션 탭(runSessionTabs) — 기존 화면 클래스(.nm-ws-*, .nm-grid-*)를
   대부분 재사용하고, 세션 전용 몇 개만 여기서 보탠다. */
.nm-grid-meta-row { display:flex; align-items:center; gap:10px; margin:2px 0 10px; }
.nm-grid-attempt { font-size:12px; font-weight:800; color:#5a5a5a; }
.nm-grid-best { font-size:12px; font-weight:800; color:#1a7f4b; }
.nm-grid-lownote { font-size:12.5px; color:#b5462f; font-weight:700; margin-top:4px; }
`;
  document.head.appendChild(s);
  /* 저학년 큰 숫자용 둥근 글꼴 — index.html 은 이미 싣고, ws/print/drill 은 여기서 보탠다(없으면 Pretendard 폴백) */
  try{
    if(!document.querySelector('link[href*="Fredoka"]')){
      const l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Jua&display=swap';
      document.head.appendChild(l);
    }
  }catch(e){}
})();

/* ── 내부 헬퍼 ─────────────────────────────── */
const $ = (sel, ctx) => (ctx || document).querySelector(sel);
const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

/* KaTeX 미로딩(CDN 지연·차단) 시 폴백 — LaTeX 명령어를 사람이 읽는 기호로 치환한다.
   engine/threads/*.js 전수 스캔(2026-08-25)으로 뽑은 실사용 명령어 전부 포함.
   치환표에 없는 명령어가 새로 생기면 마지막 줄에서 백슬래시만 벗겨진 채 이름이
   그대로 남는다(예: "\\foo" → "foo") — 여전히 읽을 수는 있고, 옛 동작과 같다. */
function texToPlain(tex){
  let s = String(tex==null?'':tex);
  /* 학습지 v2 예시(w2ExampleHtml)가 붙이는 \displaystyle·\color{#d33}{…} —
     KaTeX 미로딩 폴백에서도 안쪽 값만 남기고 명령은 지운다(2026-09-04). */
  s = s.replace(/\\htmlClass\{nm-wb[^{}]*\}/g, '');                    /* 빈칸 순번 클래스(2026-09-21) */
  s = s.replace(/\\vphantom\{\\rule\[[^\]]*\]\{0pt\}\{[^}]*\}\}/g, '');  /* 분수 안 빈칸의 자리 확보 */
  s = s.replace(/\\boxed\{\\rule\[[^\]]*\]\{0pt\}\{[^}]*\}(?:\\kern\{[^}]*\})?\\phantom\{00\}(?:\\kern\{[^}]*\})?\}/g, '□');   /* WRITE_BOX */
  /* 분수 안 빈칸은 \htmlClass{…}{{…\boxed{…}}} 라 껍데기 중괄호가 남는다. 그대로 두면
     아래 \dfrac{}{} 치환의 [^{}]* 가 안 맞아 `\dfrac{{□}}{{□}}` 가 "dfrac□□" 로 찍힌다
     (KaTeX 가 안 뜨는 폴백에서만 보이던 자리 — 2026-09-21). 벗겨서 □ 하나로 만든다. */
  /* 한 겹씩만 벗긴다. `\}+` 처럼 한 번에 여러 겹을 먹으면 탐욕 매칭이 \sqrt·\dfrac 의
     괄호까지 가져가 `\dfrac{-7 ± √□{□}` 가 된다(실제로 그렇게 깨졌다). */
  for(let g = 0; g < 4; g++){
    const before = s;
    s = s.replace(/\{\{\s*□\s*\}\}/g, '{□}');
    if(s === before) break;
  }
  s = s.replace(/\\displaystyle\s*/g, '');
  s = s.replace(/\\color\{[^{}]*\}\{([^{}]*)\}/g, '$1');
  /* 행렬(\begin{pmatrix}...\end{pmatrix}, MD30) — 다른 치환보다 먼저 처리해야
     내부의 \square 등이 아래 규칙들로 이어서 정상 변환된다(행 구분자 "&"를
     공백으로, 줄바꿈 "\\\\"를 " / "로 바꿔 괄호 안에 담는다). 2026-08-25
     고등 W11·W12 신규 유형 추가 시 원장 지시로 KaTeX를 로컬 탑재하며 함께 등록. */
  s = s.replace(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, (_, inner) => {
    const rows = inner.split('\\\\').map(r => r.trim().split('&').map(c => c.trim()).join(' '));
    return '(' + rows.join(' / ') + ')';
  });
  /* 구간별 함수(\begin{cases}...\end{cases}, MD59) — 행마다 "값 (조건)"으로
     풀어 세미콜론으로 잇는다. 2026-08-27 심화 유형 2차 신규(MD59). */
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, inner) => {
    const rows = inner.split('\\\\').map(r => r.trim().split('&').map(c => c.trim()).join(' ')).filter(Boolean);
    return '{' + rows.join('; ') + '}';
  });
  s = s.replace(/\\square/g,'□');
  /* \sqrt{}·\overline{}는 자기 괄호를 갖는 "안쪽" 명령이라, 바깥의 \dfrac{}{}·
     \frac{}{}보다 먼저 벗겨내야 한다 — 안 그러면 \dfrac{\square\pm\sqrt{\square}}{r}
     처럼 분자 안에 \sqrt{}가 중첩된 경우 [^{}]*가 그 내부 중괄호에 걸려 바깥
     \dfrac 자체가 매치되지 않고 "dfrac"이라는 글자만 그대로 남는다(근의 공식
     (p±√q)/r 표기에서 실제로 걸렸던 잔여물 — 2026-08-25 고등 W11 검증 중 발견). */
  s = s.replace(/\\sqrt\{([^{}]*)\}/g,'√$1');
  s = s.replace(/\\overline\{([^{}]*)\}/g,'$1');
  s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g,'$1/$2');
  s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'$1/$2');
  s = s.replace(/\\text\{([^{}]*)\}/g,'$1');
  s = s.replace(/\\times/g,'×');
  s = s.replace(/\\div/g,'÷');
  /* \cdots는 \cdot로 시작하는 문자열이라, \cdot을 먼저 치환하면 "\cdot"
     부분만 먼저 먹혀 뒤에 "s"만 남고("×s") \cdots 규칙이 다시는 못
     매치되는 순서 버그였다(2026-08-27, 전 스레드 잔여물 스캔 중 발견 —
     실사용 중인 "…" 표기가 실제로 깨져 있었다). \cdots를 먼저 처리. */
  s = s.replace(/\\cdots/g,'⋯');
  s = s.replace(/\\cdot/g,'×');
  s = s.replace(/\\bigcirc/g,'○');
  s = s.replace(/\\dots/g,'…');
  s = s.replace(/\\Rightarrow/g,'⇒');
  s = s.replace(/\\rightarrow/g,'→');
  s = s.replace(/\\therefore/g,'∴');
  s = s.replace(/\\gcd/g,'gcd');
  /* 부등호·±·항등·그리스문자(2026-08-25, 고등 W11 판별식·근의공식·근과계수·
     이차부등식 신규) — \pm는 근의 공식 (p±√q)/r 표기의 핵심이라 KaTeX
     렌더와 이 인쇄 폴백 양쪽에서 반드시 살아 있어야 한다. */
  s = s.replace(/\\pm/g,'±');
  s = s.replace(/\\mp/g,'∓');
  s = s.replace(/\\le/g,'≤');
  s = s.replace(/\\ge/g,'≥');
  s = s.replace(/\\ne/g,'≠');
  s = s.replace(/\\equiv/g,'≡');
  s = s.replace(/\\alpha/g,'α');
  s = s.replace(/\\beta/g,'β');
  /* 고등 W13·W14(대수·미적분Ⅰ, 2026-08-25) 신규 명령 — \sum·\int는 실제
     기호로, \lim·\log·\sin·\cos·\tan은 그대로 읽는 이름이라 단어로,
     \to는 "다가간다"는 뜻의 화살표로 바꾼다. 순서는 서로 겹치는 부분
     문자열이 없어 무관하다(예: "\to"는 "\tan" 안의 부분열이 아니다). */
  s = s.replace(/\\sum/g,'Σ');
  s = s.replace(/\\int/g,'∫');
  s = s.replace(/\\lim/g,'lim');
  s = s.replace(/\\log/g,'log');
  s = s.replace(/\\sin/g,'sin');
  s = s.replace(/\\cos/g,'cos');
  s = s.replace(/\\tan/g,'tan');
  s = s.replace(/\\to/g,'→');
  /* 고등 심화 2차(2026-08-27, MD54·MD57) 신규 — \pi는 원주율 기호로. */
  s = s.replace(/\\pi/g,'π');
  /* 전 스레드 잔여물 스캔(2026-08-27, 심화 유형 2차 검증 중 발견) —
     \circ(각도 기호, mid6.js MD39 삼각비부터 이미 쓰였고 mid8.js
     MD55·MD56에서 대폭 늘어남)와 \max·\min(mid.js 최대·최소 유닛,
     이 파일과 무관하게 이미 있었음)이 치환표에 없어 "^circ"·"max"
     처럼 백슬래시만 벗겨진 잔여물로 남아 있었다 — 전체 스레드 스캔으로
     찾아 함께 등록. */
  s = s.replace(/\\circ/g,'°');
  s = s.replace(/\\max/g,'max');
  s = s.replace(/\\min/g,'min');
  s = s.replace(/\\qquad/g,'    ');
  s = s.replace(/\\quad/g,'  ');
  s = s.replace(/\\[;,!]/g,' ');
  s = s.replace(/[{}]/g,'');
  s = s.replace(/\\/g,'');
  return s;
}

function renderKaTeX(tex, el){
  /* 표기 다듬기 — texDisplay 를 거치지 않고 바로 그리는 자리(정답지·예시 등)도 있다. */
  const t = (window.NM_TEX && window.NM_TEX.tidy) ? window.NM_TEX.tidy(tex) : tex;
  if(window.katex){
    /* trust — texDisplay 가 빈칸에 붙이는 \htmlClass(순번 ①②③)를 살리기 위한 것이다.
       그리는 tex 는 전부 우리 생성기가 만든 것이고 학생 입력이 들어오는 자리가 아니다. */
    try{ katex.render(t, el, {throwOnError:false, trust:true, strict:false}); return; }catch(_){}
  }
  el.textContent = texToPlain(t);
}

function esc(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
/* 문장제 본문 HTML(2026-09-08, 원장 "분수를 1/2처럼 쓰지 않고 정확히 수학 수식으로").
   프레임은 분수를 평문 `1/3`·`4 1/4`로 넘긴다(세 언어 공통). 여기서 그 토큰만 KaTeX
   span으로 바꿔 위아래로 선 분수로 찍는다 — 호출부의 KaTeX 패스(.nm-w2-tex / .nm-vp-tex)가
   그대로 렌더한다. 소수·정수는 손대지 않는다. cls 는 그 화면의 패스가 찾는 클래스. */
/* WP2 그림으로 나타내기(2026-09-30) — 앱은 wpScene 위젯으로 탭해서 칠하지만, 인쇄·문제은행·온라인 학습지는
   같은 장면을 ○●로 그려 연필로 하게 한다. 위젯과 같은 규칙: 색칠(●=처음, ○=칠할 것과 여분)·×지우기·짝짓기 두 줄·상자.
   답은 어디서나 정수 하나(그림에서 센 수)라 문항이 그대로 성립한다. */
function wpSceneHtml(p, cls){
  const sc = p.scene; if(!sc) return '';
  const dots = (n, ch) => `<span class="nm-wp-dots">${(ch || '○').repeat(n)}</span>`;
  const lab = o => o ? esc(pickL(o)) : '';
  let body;
  if(sc.mode === 'color') body = `<div class="nm-wp-line">${dots(sc.fixed, '●')}${dots(sc.total - sc.fixed, '○')}</div>`;
  else if(sc.mode === 'cross') body = `<div class="nm-wp-line">${dots(sc.total, '○')}</div>`;
  else if(sc.mode === 'pair') body = `<div class="nm-wp-row"><b>${lab(sc.labelA)}</b>${dots(sc.rowA, '○')}</div><div class="nm-wp-row"><b>${lab(sc.labelB)}</b>${dots(sc.rowB, '○')}</div>`;
  else { let g = ''; for(let i = 0; i < sc.groups; i++) g += `<span class="nm-wp-box">${i === 0 ? dots(sc.per, '●') : ''}</span>`; body = `<div class="nm-wp-boxes">${g}</div>`; }
  return `<div class="nm-wp-scene nm-wp-${sc.mode}${cls ? ' ' + cls : ''}">${body}</div>`;
}
/* A completed picture keeps the original spare circles and givens; only the
   requested coloring/crossing/group filling is added in the worked example. */
function wpCompletedSceneHtml(p){
  const sc=p.scene;if(!sc)return '';
  const dots=(n,mark)=>Array.from({length:n},(_,i)=>`<span class="nm-wp-completed-dot" data-wp-mark="${mark(i)}">${sc.mode==='color'&&i>=sc.fixed+sc.need?'○':'●'}</span>`).join('');
  let body='';
  if(sc.mode==='color')body=dots(sc.total,i=>i<sc.fixed?'given':i<sc.fixed+sc.need?'added':'spare');
  else if(sc.mode==='cross')body=dots(sc.total,i=>i<sc.need?'removed':'left');
  else if(sc.mode==='pair')body=`<div class="nm-wp-row"><b>${esc(pickL(sc.labelA)||'')}</b><span>${dots(sc.rowA,i=>i<sc.rowB?'paired':'extra')}</span></div><div class="nm-wp-row"><b>${esc(pickL(sc.labelB)||'')}</b><span>${dots(sc.rowB,()=> 'paired')}</span></div>`;
  else body=`<div class="nm-wp-boxes">${Array.from({length:sc.groups},(_,i)=>`<span class="nm-wp-box">${dots(sc.per,()=>i?'added':'given')}</span>`).join('')}</div>`;
  return `<div class="nm-wp-scene nm-wp-completed" data-wp-mode="${sc.mode}">${body}</div>`;
}
function wordHtml(text, cls){
  const t = esc(text);
  return t.replace(/(?<![\d.])(?:(\d+) )?(\d+)\/(\d+)(?![\d])/g, (m, w, n, d) =>
    `<span class="${cls}" data-tex="${w ? w : ''}\\frac{${n}}{${d}}"></span>`);
}

/* 다칸 답(배열) 표기: [3,5] → "3, 5". 단일 답은 그대로.
   answerShape가 있으면(분수 정답) 이 대신 ansTex()의 \dfrac 수식을 쓴다 — fmtAns는
   answerShape 없는 배열(다칸 답 일반형)에만 쓴다. */
function fmtAns(a){ return Array.isArray(a) ? a.join(', ') : a; }
/* answerShape 정답을 KaTeX tex로: 'fraction'→[n,d]='\dfrac{n}{d}', 'mixed'→[w,n,d]='w\dfrac{n}{d}'.
   answerShape 없으면 null(호출부가 fmtAns로 폴백). */
function ansTex(p){
  if(!p||!p.answerShape||!Array.isArray(p.answer))return null;
  if(p.answerShape==='fraction'){
    const [n,d]=p.answer;
    return `\\dfrac{${n}}{${d}}`;
  }
  /* 2×2 행렬(MD30) — 생성기가 answerShape:'matrix2' 를 다는데 분기가 없어 정답지가
     "9, -2, 13, 7" 로 찍혔다(2026-09-20). 화면 위젯(widgets.js)에는 처리가 있었다. */
  /* 근의 공식(MD28) — 답 [p,q,r] 은 x=(p±√q)/r 이다(2026-09-20 원장 "그렇게 묶어도 되고").
     전에는 정답지가 "5, 69, 2" 라 선생님이 머리로 조립해야 했다. */
  if(p.answerShape==='quadRoot' && p.answer.length===3){
    const [pp,qq,rr]=p.answer;
    return `\\dfrac{${pp} \\pm \\sqrt{${qq}}}{${rr}}`;
  }
  if(p.answerShape==='matrix2' && p.answer.length===4){
    const [a,b,c,d]=p.answer;
    return `\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}`;
  }
  if(p.answerShape==='mixed'){
    const [w,n,d]=p.answer;
    if(n===0)return String(w);
    return `${w===0?'':w}\\dfrac{${n}}{${d}}`;
  }
  /* 분모의 유리화(MD18) — 답은 [근호 안 수, 분모]다. 예전엔 'fraction'으로 표시돼
     있어 정답지가 `71/71`로 찍혔다(실제 답은 √71/71). 71/71은 1로 읽히니
     교사가 채점할 수 없는 정답지였다. 2026-08-29. */
  if(p.answerShape==='radicalFraction'){
    const [rad,d]=p.answer;
    const numerator=rad===0?'0':rad===1?'1':`\\sqrt{${rad}}`;
    return rad===0?'0':d===1?numerator:`\\dfrac{${numerator}}{${d}}`;
  }
  /* 계수√근호(MD39 등) — 답은 [계수, 근호 안 수]. "3, 3"보다 3√3이 읽기 쉽다. */
  if(p.answerShape==='coeffRadical'){
    const [c,rad]=p.answer;
    if(c===0||rad===0)return '0';
    if(rad===1)return String(c);
    return `${c===1?'':c===-1?'-':c}\\sqrt{${rad}}`;
  }
  /* 계수√근호/분모(MD39 fracRoot) — [계수, 근호 안 수, 분모] */
  if(p.answerShape==='coeffRadicalFraction'){
    const [c,rad,d]=p.answer;
    if(c===0||rad===0)return '0';
    const numerator=rad===1?String(c):`${c===1?'':c===-1?'-':c}\\sqrt{${rad}}`;
    return d===1?numerator:`\\dfrac{${numerator}}{${d}}`;
  }
  return null;
}
/* 정답 셀 HTML — answerShape면 KaTeX용 <span data-tex>, 아니면 기존 텍스트.
   호출부는 innerHTML을 채운 뒤 반드시 '.nm-ans-tex'에 renderKaTeX을 돌려야 한다
   (기존 '.nm-vp-tex' 루프와 같은 패턴 — 아래 각 render()에 추가돼 있음). */
function ansHtml(p){
  if(isScatterAnswer(p))return esc(p.scatterPlot.points.map(pt=>`(${pt[0]}, ${pt[1]})`).join(' · '));
  if(p && p.answerRelationTex){
    return `<span>${esc(String(fmtAns(p.answer)))}</span> <span class="nm-ans-tex" data-tex="${esc(p.answerRelationTex.replace(/^\d+\\;\(/,'').replace(/\)$/,''))}"></span>`;
  }
  const tex=ansTex(p);
  if(tex)return `<span class="nm-ans-tex" data-tex="${esc(tex)}"></span>`;
  return esc(String(fmtAns(p.answer)));
}
/* 입력 전체를 검사한다. '3/2', '3abc'를 숫자 3으로 잘라 채점하지 않는다. */
function strictAnswerNumber(raw){
  const value=String(raw==null?'':raw).trim();
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)&&Number.isFinite(Number(value))?Number(value):NaN;
}
function isScatterAnswer(p){return !!(p&&p.scatterPlot&&p.scatterPlot.mode==='plot');}
function answerPresent(raw,p){return raw!=null&&String(raw).trim()!==''&&(!isScatterAnswer(p)||String(raw).trim()!=='[]');}
function matchesAnswer(raw,answer,p){
  if(isScatterAnswer(p))return !!(window.NM_SCATTER_ANSWER&&NM_SCATTER_ANSWER.matches(raw,p));
  if(Array.isArray(answer)){
    const parts=String(raw==null?'':raw).split(',').map(strictAnswerNumber);
    return parts.length===answer.length&&parts.every((v,i)=>v===answer[i]);
  }
  return strictAnswerNumber(raw)===answer;
}
function scatterResponseHtml(p,raw,index){
  return window.NM_SCATTER_ANSWER?NM_SCATTER_ANSWER.html(p,raw,index,(q,pts)=>scatterPlotHtml(q,false,pts)):'';
}
function bindScatterResponses(container,problems,answers,onChange){
  if(window.NM_SCATTER_ANSWER)NM_SCATTER_ANSWER.bind(container,problems,answers,(q,pts)=>scatterPlotHtml(q,false,pts),onChange);
}

/* 온라인 문제 셀(그리드 학습지 채점 화면) — runGridExam(단일 유형)과
   runSessionTabs(세션 유형별 탭, 학습지-v2-설계.md §3)가 함께 쓴다. graded·
   userAnswers를 인자로 받아 채점 상태를 표시하므로 두 호출부가 각자의
   상태(탭마다 따로)를 그대로 넘기면 된다 — 채점 로직을 두 번 베끼지 않는다. */
function gridCellHtml(p, i, mode, graded, userAnswers){
  // mode: 'online' | 'blank' | 'answer'
  const v = p.word ? null : parseVert(p.tex);
  const num = circled(i+1);
  let inner;
  let wide = false;
  if(mode==='online'&&isScatterAnswer(p)){
    wide=true;inner=scatterResponseHtml(p,userAnswers[i],i);
  } else if(p.scatterPlot){
    wide = true;
    const ansRow = mode==='online'
      ? `<input class="nm-vp-inp nm-vp-inp-sm" type="number" inputmode="numeric" data-idx="${i}" autocomplete="off" placeholder="?">`
      : mode==='answer' ? `<span class="nm-vp-ans-val">${ansHtml(p)}</span>` : '';
    inner = `<div class="nm-vp-inline nm-vp-scatter">${scatterPlotHtml(p,mode==='answer')}<div class="nm-vp-tex" data-tex="${esc(p.tex||'')}"></div>${ansRow}</div>`;
  } else if(p.word){
    wide = true;
    let ansRow;
    if(mode==='online'){
      ansRow = Array.isArray(p.answer)
        ? `<input class="nm-vp-inp nm-vp-inp-sm" type="text" inputmode="decimal" data-idx="${i}" autocomplete="off" placeholder="예: 3, 5">`
        : `<input class="nm-vp-inp nm-vp-inp-sm" type="number" inputmode="numeric" data-idx="${i}" autocomplete="off" placeholder="답">`;
    } else if(mode==='answer'){
      ansRow = `<span class="nm-vp-ans-val">${ansHtml(p)}</span>`;
    } else {
      ansRow = `<span class="nm-vp-blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`;
    }
    const wc = pickChoices(p), wAsk = pickL(p.wordAsk);
    inner = `<div class="nm-vp-wordwrap">
  <div class="nm-vp-word">${wordHtml(pickL(p.word), 'nm-vp-tex')}</div>
  ${wAsk ? `<div class="nm-vp-wordask">${esc(wAsk)}</div>` : ''}
  ${wpSceneHtml(p)}
  ${p.wordEqn ? `<div class="nm-vp-word-eq">${esc(pickL(p.wordEqn))}</div>` : ''}
  ${wc ? `<ol class="nm-vp-choices">${wc.map(c => `<li>${esc(c)}</li>`).join('')}</ol>` : ''}
  <div class="nm-vp-word-ans">${ansRow}</div>
</div>`;
  } else if(v){
    let ansRow;
    if(mode==='online'){
      ansRow = `<input class="nm-vp-inp" type="number" inputmode="numeric" data-idx="${i}" autocomplete="off">`;
    } else if(mode==='answer'){
      ansRow = `<span class="nm-vp-ans-val">${ansHtml(p)}</span>`;
    } else {
      ansRow = `<span class="nm-vp-blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`;
    }
    inner = `<div class="nm-vp">
  <div class="nm-vp-row nm-vp-top">${esc(v.a)}</div>
  <div class="nm-vp-row nm-vp-mid"><span class="nm-vp-op">${esc(v.op)}</span><span class="nm-vp-b">${esc(v.b)}</span></div>
  <div class="nm-vp-line"></div>
  <div class="nm-vp-row nm-vp-bot">${ansRow}</div>
</div>`;
  } else {
    /* 세로셈 불가 → 인라인 KaTeX */
    let ansRow;
    const isMulti=Array.isArray(p.answer);
    if(mode==='online'){
      ansRow = isMulti
        ? `<input class="nm-vp-inp nm-vp-inp-sm" type="text" inputmode="decimal" data-idx="${i}" autocomplete="off" placeholder="예: 3, 5">`
        : `<input class="nm-vp-inp nm-vp-inp-sm" type="number" inputmode="numeric" data-idx="${i}" autocomplete="off" placeholder="?">`;
    } else if(mode==='answer'){
      ansRow = `<span class="nm-vp-ans-val">${ansHtml(p)}</span>`;
    } else {
      ansRow = '';
    }
    inner = `<div class="nm-vp-inline">
  <div class="nm-vp-tex" data-tex="${esc(p.tex||'')}"></div>
  ${ansRow}
</div>`;
  }
  const stateClass = graded && mode==='online'
    ? (matchesAnswer(userAnswers[i],p.answer,p) ? ' nm-ws-ok' : (answerPresent(userAnswers[i],p) ? ' nm-ws-err' : ''))
    : '';
  return `<div class="nm-ws-cell${wide?' nm-ws-wide':''}${stateClass}" data-ci="${i}">
  <span class="nm-ws-cnum">${num}</span>
  ${inner}
</div>`;
}

/* ── 온라인 "문제 단계" — 세션의 드릴을 유형별 탭으로 (학습지-v2-설계.md §3) ──
   탭마다 개념 패널 + ★예시(빨강, w2ConceptPanelHtml/w2ExampleHtml을 화면에도
   그대로 재사용) + 문항 N개 + 채점. 문제 셀·채점 로직은 gridCellHtml/
   matchesAnswer를 그대로 쓴다(두 번째 사본을 만들지 않는다). 최상위 함수로
   두는 이유: 이 화면을 여는 NM_EXAM.renderExamSetup(showRoadPick 안의
   doSolveOnline)과, 예전 그리드 학습지를 굴리는 window.examScreen이 서로
   다른 클로저라 컨테이너를 인자로 받아야 둘 다에서 부를 수 있다.
   items: [{thread,level,wordType?,seed}]. meta:{title, count, onBack}. */
function runSessionTabs(container, items, meta){
  const perType = meta.count || 20;
  const evidence=window.NM_STUDY_RECORDS,run=evidence&&evidence.begin(container,'.nm-ws-session');
  function sessionsOf(thread){ return window.NM_STATS ? NM_STATS.sessionsOf(thread) : []; }
  /* 회차 카운터는 §3 "🔁 새 문제로 다시 (n회째)"의 n — 탭을 처음 열 때는
     그동안 채점해 온 세션 수+1에서 시작하고(NM_STATS.sessionsOf), 이번에
     앉은 자리에서 "새 문제로 다시"를 누를 때마다 1씩 올라간다(채점 여부와
     무관하게 항상 보이는 버튼이라, 채점 전에 여러 번 눌러도 자연히 는다). */
  function buildTab(it){
    const cfg = { ...it,thread: it.thread, level: it.level, count: it.count||perType, seed: it.seed, wordType: it.wordType };
    const numericSeed = NM_RNG.hashSeed(cfg.seed);
    const problems = cfg.magicUnit?[]:cfg.kind==='drawing'?NM_GRAPH_DRAWING.makeSet({mode:cfg.mode,variant:cfg.variant,count:cfg.count,seed:cfg.seed}):buildProblems(cfg.thread, cfg.level, cfg.count, numericSeed,null,cfg.threadMix);
    applyWordProblems(problems, cfg.wordType, numericSeed);
    return {
      cfg, problems, userAnswers: new Array(cfg.count).fill(''), graded: false, gradeScore: 0,
      attemptNo: sessionsOf(cfg.thread).length + 1,
      evidenceId:evidence?evidence.id():null
    };
  }
  const tabs = items.map(buildTab);
  let activeTab = 0;

  function bestRateFor(thread){
    const list = sessionsOf(thread);
    return list.length ? Math.max.apply(null, list.map(s => s.rate)) : null;
  }

  function render(){
    const t = tabs[activeTab];
    if(t.cfg.magicUnit||t.cfg.kind==='drawing'){
      const note=t.cfg.magicUnit?renderMagicNotePage(t.cfg,{name:printStudentName()}):renderDrawingRound(t.cfg,{count:t.cfg.count});
      container.innerHTML=`<div class="nm-ws-wrap nm-ws-session"><div class="nm-ws-hd">${esc(meta.title||'')}</div><div class="nm-ws-tabs">${tabs.map((x,i)=>`<button class="nm-ws-tab${i===activeTab?' active':''}" data-tabidx="${i}">${esc(x.cfg.topicName||x.cfg.magicUnit||pickL(((window.NM_THREADS||{})[x.cfg.thread]||{}).name)||x.cfg.thread)}</button>`).join('')}</div>${note?note.html:''}<button id="nm-ws-back" class="nm-ex-btn-ghost">← ${esc(lk('수업 목록으로','Back to lessons','返回课程列表'))}</button></div>`;
      container.querySelectorAll('[data-tabidx]').forEach(b=>b.onclick=()=>{activeTab=+b.dataset.tabidx;render();});
      container.querySelector('#nm-ws-back').onclick=()=>{if(run)run.stop();if(meta.onBack)meta.onBack();};
      container.querySelectorAll('.nm-w2-tex, .nm-cp-tex').forEach(el=>renderKaTeX(el.dataset.tex||'',el));
      return;
    }
    const mode = 'online';
    const attemptNo = t.attemptNo;
    const best = bestRateFor(t.cfg.thread);
    const scoreHtml = t.graded
      ? `<div class="nm-grid-score ${t.gradeScore/t.cfg.count>=0.8?'nm-grid-pass':'nm-grid-fail'}">${t.gradeScore}/${t.cfg.count} (${Math.round(t.gradeScore/t.cfg.count*100)}%)</div>`
      : '';
    const lowNote = (t.graded && t.gradeScore/t.cfg.count < 0.6)
      ? `<div class="nm-grid-lownote">${esc(lk('한 번 더 연습해 볼까요?','Try one more round.','再练一次吧。'))}</div>`
      : '';
    const bestHtml = best!=null
      ? `<span class="nm-grid-best">${esc(lk('최고','Best','最高'))} ${Math.round(best*100)}%</span>` : '';
    const round0Code = NM_EXAM.worksheetCode({thread:t.cfg.thread, level:t.cfg.level, count:t.cfg.count, seed:t.cfg.seed});
    const conceptHtml = t.cfg.noTeach||t.cfg.skipConcept?'':w2ConceptPanelHtml(t.cfg.thread, t.cfg.level,{c0:t.cfg.c0,levelOnly:t.cfg.levelOnly,levelConcept:t.cfg.levelConcept,levelTitle:t.cfg.levelTitle});
    const exampleHtml = t.cfg.noTeach?'':w2ExampleHtml(t.cfg.thread, t.cfg.level, round0Code);
    /* 따라 풀기(§4/§build 7) — 인쇄와 같은 마크업을 화면에도 그대로(읽기 전용,
       탭을 오갈 때마다 같은 시드로 다시 만들므로 매번 같은 3문제). */
    const guidedHtml = t.cfg.noTeach?'':w2GuidedHtml(t.cfg.thread, t.cfg.level, round0Code).html;

    container.innerHTML = `
<div class="nm-ws-wrap nm-ws-session">
  <div class="nm-ws-hd">
    <div class="nm-ws-hd-left"><span class="nm-grid-badge">${esc(meta.title||'')}</span></div>
  </div>
  <div class="nm-ws-tabs nm-ws-session-tabs">
    ${tabs.map((x,idx) => `<button class="nm-ws-tab${idx===activeTab?' active':''}" data-tabidx="${idx}">
      ${x.graded && x.gradeScore/x.cfg.count>=0.8 ? '✅ ' : ''}${esc(x.cfg.magicUnit?x.cfg.topicName:(x.cfg.sessionLabel?x.cfg.sessionLabel+' · ':'')+(pickL(((window.NM_THREADS||{})[x.cfg.thread]||{}).name) || x.cfg.thread))}
    </button>`).join('')}
  </div>
  <div class="nm-grid-meta-row">
    <span class="nm-grid-attempt">${esc(lk(`${attemptNo}회째`,`Attempt ${attemptNo}`,`第${attemptNo}次`))}</span>
    ${bestHtml}
  </div>
  ${conceptHtml}
  ${exampleHtml}
  ${guidedHtml}
  <div class="nm-ws-grid">
    ${t.problems.map((p,i)=>gridCellHtml(p,i,mode,t.graded,t.userAnswers)).join('')}
  </div>
  <div class="nm-ws-foot">
    ${scoreHtml}${lowNote}
    <button id="nm-ws-grade" class="nm-ex-btn-primary">${esc(lk('채점하기 ✓','Grade ✓','批改 ✓'))}</button>
    <button id="nm-ws-reroll" class="nm-ex-btn-secondary">🔁 ${esc(lk(`새 문제로 다시 (${attemptNo}회째)`,`New problems (attempt ${attemptNo})`,`换新题(第${attemptNo}次)`))}</button>
    <button id="nm-ws-back" class="nm-ex-btn-ghost">← ${esc(lk('세션 목록으로','Back to sessions','返回课节列表'))}</button>
  </div>
</div>`;

    container.querySelectorAll('.nm-vp-tex, .nm-w2-tex, .nm-cp-tex, .nm-ans-tex').forEach(el =>
      renderKaTeX(el.dataset.tex||'', el));

    const inps = [...container.querySelectorAll('.nm-vp-inp')];
    inps.forEach(inp => {
      const idx = parseInt(inp.dataset.idx);
      if(t.userAnswers[idx]!=='') inp.value = t.userAnswers[idx];
      inp.addEventListener('input', () => { t.userAnswers[idx]=inp.value; });
      inp.addEventListener('keydown', e => {
        if(e.key==='Enter'){ const nx = inps[inps.indexOf(inp)+1]; if(nx) nx.focus(); }
      });
    });

    bindScatterResponses(container,t.problems,t.userAnswers);
    container.querySelectorAll('[data-tabidx]').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = parseInt(btn.dataset.tabidx,10); render(); });
    });
    container.querySelector('#nm-ws-grade').addEventListener('click', () => {
      const first=!t.graded;
      t.graded = true; t.gradeScore = 0;
      t.problems.forEach((p,i) => { if(matchesAnswer(t.userAnswers[i],p.answer,p)) t.gradeScore++; });
      if(first&&window.NM_STATS) NM_STATS.record(t.cfg.thread, t.cfg.level, t.gradeScore, t.cfg.count, null);
      if(first&&evidence)evidence.attempt({id:t.evidenceId,thread:t.cfg.thread,level:t.cfg.level,correct:t.gradeScore,total:t.cfg.count,
        answered:t.userAnswers.filter((x,i)=>answerPresent(x,t.problems[i])).length,exposed:false,
        course:t.cfg.courseKey||meta.course||null,session:t.cfg.legacySession||meta.session||null},run);
      render();
    });
    container.querySelector('#nm-ws-reroll').addEventListener('click', () => {
      const ns = NM_RNG.newCode();
      const numericSeed = NM_RNG.hashSeed(ns);
      t.cfg = Object.assign({}, t.cfg, { seed: ns });
      t.problems = buildProblems(t.cfg.thread, t.cfg.level, t.cfg.count, numericSeed,null,t.cfg.threadMix);
      applyWordProblems(t.problems, t.cfg.wordType, numericSeed);
      t.userAnswers = new Array(t.cfg.count).fill('');
      t.graded = false; t.gradeScore = 0;
      t.evidenceId=evidence?evidence.id():null;
      t.attemptNo++;
      render();
    });
    container.querySelector('#nm-ws-back').addEventListener('click', () => {
      if(run)run.stop();
      if(meta.onBack) meta.onBack();
    });
  }
  render();
}

/* ── 학습지 ID QR + 개념 연동 (2026-08-25) ──────────────────
   QR에 담는 URL은 불변 규약: https://docssam1.github.io/number_magic/?ws=<학습지ID>
   학습지 ID(=worksheetCode에서 '#'을 뗀 값)는 스레드·레벨·문항수·시드를 그대로 담고 있어서
   나중에 문항을 재생성할 수 있다(과정-로드맵.md §11) — 채점 회수는 Phase 2. */
const WS_BASE_URL = 'https://docssam1.github.io/number_magic/?ws=';
const APP_HOME_URL = 'https://docssam1.github.io/number_magic/'; // 주간 학습지 표지 QR(원장 2026-09-06 "추가 학습은 홈페이지로")
function wsUrlFromCode(code){ return WS_BASE_URL + String(code||'').replace(/^#/,''); }

/* QR을 <img>/canvas가 아니라 인라인 SVG(경로 하나)로 그린다 — 인쇄 시 canvas는
   프린트 다이얼로그가 뜨는 타이밍에 따라 비어 있는 채로 인쇄될 위험이 있어 제외
   (작업 지시 §2 "canvas면 인쇄 누락 위험"). SVG는 일반 DOM이라 항상 같이 인쇄된다. */
function qrSvg(text){
  if(!window.qrcode) return ''; // vendor/qrcode.js 미로딩 — 캡션·코드 텍스트만으로 폴백
  let q;
  try{
    q = window.qrcode(0, 'M'); // typeNumber 0=자동, 오류정정 M(15%) — 학습지 인쇄 잉크 번짐 대비
    q.addData(text);
    q.make();
  }catch(e){ return ''; }
  const n = q.getModuleCount();
  const quiet = 4; // 모듈 단위 여백(표준 권장치) — 폰 카메라 인식률 확보
  const size = n + quiet*2;
  let d = '';
  for(let r=0;r<n;r++){
    for(let c=0;c<n;c++){
      if(q.isDark(r,c)) d += `M${c+quiet} ${r+quiet}h1v1h-1z`;
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="nm-qr-svg" role="img" aria-label="QR code">`
       + `<rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/* ── "새 문제로 풀기" QR (2026-09-16, 원장 "접속 QR 새 문제로 풀기") ──
   같은 스레드·레벨·문항 수에 **다른 시드**를 물린 학습지 코드로 링크를 만든다.
   그 코드를 앱의 ?ws= 도우미가 그대로 읽어 같은 유형의 새 문제를 낸다.
   시드는 원래 코드에서 결정적으로 파생한다 — 같은 종이를 다시 인쇄해도 QR이
   가리키는 문제는 같아야 한다(종이마다 달라지면 채점표를 못 만든다). */
function reseedCode(code){
  const m = /^#?([A-Z0-9]+)-L(\d+)x(\d+)-([a-z0-9]+)/i.exec(String(code||''));
  if(!m) return null;
  const h = NM_RNG.hashSeed('again' + m[4]);
  const fresh = Math.abs(h).toString(36).slice(0, 6) || 'a1b2c3';
  return `${m[1]}-L${m[2]}x${m[3]}-${fresh}`;
}
function retryQrHtml(code){
  const nc = reseedCode(code);
  if(!nc || !window.qrcode) return '';
  return `<div class="nm-w2-retry">
    ${qrSvg(wsUrlFromCode(nc))}
    <span class="nm-w2-retry-txt">
      <b>${esc(lk('새 문제로 한 번 더','Try fresh problems','换新题再做一次'))}</b>
      <small>${esc(lk('QR을 찍으면 같은 유형의 새 문제가 나와요. 화면에서 바로 풀 수 있어요.',
        'Scan for a fresh set of the same type — solve it right on screen.',
        '扫码即可获得同类型的新题，可直接在屏幕上作答。'))}</small>
    </span>
  </div>`;
}

/* 이 유형에 열어 볼 개념 설명이 실제로 있는가 — 없는 유형이 424레벨 중 115개고
   하필 초등 전 범위다(NS·AD·SB·ML·DV·FR·DC·MX). 그런데 인쇄물은 늘 "QR을 찍으면
   개념 설명이 열려요"라고 적어 놓아서, 초등 학습지의 QR은 "준비되지 않았어요"만
   있는 빈 화면으로 이어졌다(2026-08-28 발견). 캡션을 사실에 맞춘다. */
function hasConceptFor(thread, level){
  const info = resolveConceptUnit(thread, level);
  if(!info) return false;
  return !!((info.unit && info.unit.discover) || info.thread.concept);
}

/* 헤더에 들어가는 코드+QR+캡션 블록(문제지·정답지 공용 스타일과 별개로 우측 정렬).
   hasConcept를 넘기지 않으면 개념이 있다고 보지 않고 중립 문구를 쓴다. */
function qrHeaderBlockHtml(code, hasConcept){
  /* 개념이 실제로 있을 때만 "개념 설명이 열려요"라고 적는다 — 없는 유형에서
     그렇게 적어 놓아 QR이 빈 화면으로 이어졌던 결함(위 hasConceptFor 주석).
     세 언어 모두 이 구분을 지킨다. */
  const cap = hasConcept
    ? lk('QR을 찍으면 개념 설명이 열려요',
         'Scan the QR to open the lesson notes',
         '扫描二维码，打开概念讲解')
    : lk('QR을 찍으면 이 학습지를 다시 만들 수 있어요',
         'Scan the QR to make this worksheet again',
         '扫描二维码，可以重新生成这张练习卷');
  return `<div class="nm-print-qr-wrap">
    <span class="nm-print-qr-code">${esc(code)}</span>
    ${qrSvg(wsUrlFromCode(code))}
    <span class="nm-print-qr-cap">${cap}</span>
  </div>`;
}

/* 스레드+레벨 → 관련 유닛 해석. threads.js의 단일 unit 필드로는 표현이 안 되는
   레벨별 유닛(ML12·ML16·ML17처럼 같은 제너레이터를 여러 유닛이 나눠 쓰는 경우)만
   여기서 오버라이드한다 — main.js의 학습지 도우미 화면(?ws=)도 이 함수를 그대로 쓴다. */
const UNIT_LEVEL_OVERRIDE = {
  ML12:{1:'C-02',2:'C-04',3:'C-34'},
  ML16:{1:'C-16',2:'C-28',3:'C-28'},
  ML17:{1:'C-17',2:'C-29'},
};
function resolveConceptUnit(threadId, level){
  const th = (window.NM_THREADS||{})[threadId];
  if(!th) return null;
  const ov = UNIT_LEVEL_OVERRIDE[threadId];
  const uid = (ov && ov[level]) || th.unit || null;
  const u = uid ? (window.NM_UNITS||{})[uid] : null;
  return { threadId, thread:th, unitId:uid, unit:(u && u.discover) ? u : null };
}

/* ── 다국어 ────────────────────────────────────────────────
   2026-08-30까지 이 모듈은 한국어 한 벌만 냈다 — 이름/날짜/점수 라벨, "정답지 /
   Answer Key", QR 캡션, 표지 문구가 전부 하드코딩 한국어였고 문항도 prompt.ko만
   읽었다. 문항이 맨 수식뿐일 때는 그게 거의 드러나지 않았지만, 앱에 언어 토글이
   있고 486레벨의 prompt가 이미 세 벌인 데다 WP 문장제는 통째로 '문장'이다.
   중국어를 골라 둔 사람이 인쇄하면 한국어가 나오는 것은 빠진 기능이 아니라
   틀린 동작이라, 이제 세 언어를 모두 낸다.

   언어를 새로 정하지 않고 앱이 이미 쓰는 값을 그대로 탄다 — main.js의 S.lang이다.
   다만 S를 직접 읽을 수는 없다: main.js는 파일 전체가 IIFE(`(()=>{ … })()`)라
   S가 그 안에 갇혀 있어 다른 스크립트에서 보이지 않는다(확인함 — 브라우저에서
   typeof S가 'undefined'다). 그래서 S가 실려 나가는 곳, 즉 main.js가 save()로
   쓰는 저장 키를 읽는다. cycleLang()이 S.lang을 바꾸고 곧바로 save()한 다음
   render()하므로(셋 다 main.js), 이 값은 언제나 화면에 보이는 그 언어다.

   exam.js는 drill.html에서도 로드되는데 그쪽엔 main.js가 아예 없어 앱 상태도 없다.
   그래서 두 단으로 떨어진다:
     ① 현재 계정의 NM_STATE_KEY lang — 앱 언어; 독립 문제은행은 체험 저장만 읽음
     ② 문서의 lang 속성  — 앱 상태가 없는 페이지(drill.html은 <html lang="ko">)
   둘 다 없으면 한국어. */
const NM_LANG_KEY = window.NM_STATE_KEY || 'nm_preview_state_v1';
function normLang(l){ const v = String(l || '').slice(0, 2); return (v === 'en' || v === 'zh') ? v : 'ko'; }
/* 저장본 문자열이 그대로면 다시 파싱하지 않는다 — 한 장 찍는 동안 수백 번 불린다.
   (S에는 진도까지 들어 있어 매번 JSON.parse하면 인쇄 한 번에 그 비용을 다 문다.) */
let _langMemo = { raw: null, val: null };
let paperToolPreviewLang = null;
function examLang(){
  if(paperToolPreviewLang) return paperToolPreviewLang;
  try{
    const raw = localStorage.getItem(window.NM_STATE_KEY||NM_LANG_KEY);
    if(raw){
      if(raw !== _langMemo.raw){
        const st = JSON.parse(raw);
        _langMemo = { raw, val: (st && st.lang) ? normLang(st.lang) : null };
      }
      if(_langMemo.val) return _langMemo.val;
    }
  }catch(e){}
  try{
    const d = document.documentElement.getAttribute('lang');
    if(d) return normLang(d);
  }catch(e){}
  return 'ko';
}
/* main.js의 lk(ko,en,zh)와 같은 꼴 — 그쪽 관례를 그대로 쓴다(새 관례를 만들지 않음). */
function lk(ko, en, zh){ const l = examLang(); return l === 'en' ? en : l === 'zh' ? zh : ko; }
if(window.NM_TEX) window.NM_TEX.lang = examLang;   /* 식 안 한국어 설명을 학습지 언어로(engine/tex-i18n.js) */

/* 학생 이름(프로필) — 인쇄 워터마크용. 앱 상태가 없는 페이지(drill.html)에서도
   같은 저장본을 읽으므로 로그인해 쓰던 브라우저면 이름이 나온다. 없으면 빈 문자열. */
function printStudentName(){
  if(typeof window.NM_PRINT_NAME==='string') return window.NM_PRINT_NAME.trim(); // ws.html(링크 학습지)이 URL의 이름을 넘긴다
  try{
    const st=JSON.parse(localStorage.getItem(window.NM_STATE_KEY||NM_LANG_KEY)||'null');
    return (st&&typeof st.name==='string')?st.name.trim():'';
  }catch(e){return '';}
}
/* 워터마크 블록 — position:fixed라 인쇄 시 모든 페이지에 반복된다.
   이름이 없으면 앱 이름만으로도 찍는다(학습지 출처 표시). */
function printWatermarkHtml(){
  const nm=printStudentName();
  const text=nm?nm+' · Numbers of Magic':'Numbers of Magic';
  return `<div class="nm-print-wm" aria-hidden="true">${esc(text)}</div>`;
}
/* main.js의 L(obj)와 같은 꼴 — {ko,en,zh} 필드에서 한 벌 고르기. 옛 pickKo를 대신한다.
   문자열이 그대로 오는 경우(호출부가 실어 보낸 topicName 등 한국어 전용 값)도 받는다. */
/* 중·고등 과정 학습지에 초등 단계의 창의 스레드가 실릴 때(C30·C31·C33·C34) 해요체 대신 합니다체.
   concept 에 koMid 가 있으면 그 문장을 쓴다. 급은 renderRoundPagesBody 가 회차 항목에서 정한다. */
let W2_TIER = 'elem';
/* 유아·1학년 과정(C0~C2, item.writeBig) 학습지를 그리는 중인가 — 쓰기 상자를 공책 칸 크기로(texDisplay, 2026-11-22) */
let W2_YOUNG = false;
let W2_C0 = null;
function withC0(profile,render){const old=W2_C0;W2_C0=profile||null;try{return render();}finally{W2_C0=old;}}
function pickConcept(c){ if(c && c.koMid && W2_TIER !== 'elem' && examLang() === 'ko') return c.koMid; return pickL(c); }
// Korean print-only explanations for the preschool vocabulary audit; IDs, audio and generators stay unchanged.
const W2_KID_COPY = {
  "이웃한 두 수를 더하면 그 위의 수가 돼요. 2와 3을 더하면 위에 놓일 수는 5예요.": "여기서 이웃은 바로 옆에 있는 친구라는 뜻이에요. 바로 옆 두 돌의 수를 더해서 위 돌에 써요. 2와 3을 더하면 위 돌의 수는 5예요.",
  "10원짜리는 10, 20, 30…처럼 10씩 뛰어세요. 여덟 닢이면 80원이에요.": "동전 한 개가 10원이면 10, 20, 30처럼 10씩 세어요. 동전이 8개면 모두 80원이에요.",
  "이웃한 두 수를 더해 쓰시오.": "바로 옆 두 돌의 수를 더해 빈 돌에 써 보세요.",
  "이어 세기와 점 매칭": "이어 세기와 점 그림 짝짓기",
  "수-점 매칭": "수와 점 그림 짝짓기",
  "수열 빈칸(쉬움)": "차례로 놓인 수 채우기(쉬움)",
  "수열 빈칸(어려움)": "차례로 놓인 수 채우기(어려움)",
  "수는 정해진 순서대로 나열돼요. 1, 2, 3, 4 다음에는 5가 와요.": "수는 차례대로 놓을 수 있어요. 1, 2, 3, 4 다음에는 5가 와요.",
  "양의 수와 순서수": "몇 개와 몇째",
  "“모두 5명”처럼 몇 개인지 나타내는 수는 양의 수이고, “앞에서 셋째”처럼 몇째인지 나타내는 수는 순서수예요. 같은 줄에서도 두 가지 수가 함께 나와요.": "몇 개는 모두 얼마나 있는지 묻는 말이에요. 몇째는 줄에서 어디에 있는지 묻는 말이에요. 친구가 모두 5명이어도, 맨 앞 친구는 첫째예요.",
  "이야기 셈과 분류": "이야기 셈과 같은 것끼리 나누기",
  "분류하고 세기": "같은 것끼리 나누어 세기",
  "분류하고 세기(쉬움)": "같은 것끼리 나누어 세기(쉬움)",
  "분류하고 세기(어려움)": "같은 것끼리 나누어 세기(어려움)",
  "분류하기": "같은 것끼리 나누기",
  "조사하기와 분류하기": "찾아보고 같은 것끼리 나누기",
  "섞여 있는 것을 종류별로 나눠 담으면 각각 몇 개인지 세거나 어느 쪽이 더 많은지 비교할 수 있어요. 사과 5개와 바나나 3개로 나누면 사과 바구니가 더 많아요.": "사과는 사과끼리, 바나나는 바나나끼리 모아요. 이렇게 같은 것끼리 나누는 것을 분류라고 해요. 따로 세어 보면 어느 쪽이 더 많은지 알 수 있어요.",
  "섞여 있는 것을 종류별로 나눠 담은 뒤, 물어본 종류만 세어요.": "같은 것끼리 따로 모아요. 그런 다음 문제에서 물어본 것만 세어 보세요.",
  "이번엔 규칙이 숨어 있어요. 앞의 예시에서 들어간 수와 나온 수를 견주어 규칙을 먼저 찾아요.": "이번에는 수를 바꾸는 약속이 숨어 있어요. 예시의 수가 어떻게 바뀌었는지 살펴보고, 같은 방법으로 빈칸을 채워요.",
  "숨은 규칙 추리": "숨어 있는 약속 찾기",
  "두 수를 견주어 큰 쪽으로 입을 벌려요. 입이 벌어진 쪽이 더 큰 수예요!": "두 수 중 어느 수가 더 큰지 살펴봐요. 입이 크게 벌어진 쪽이 더 큰 수예요!",
  "조건에 맞는 수를 빠짐없이 모두 눌러요. 눌렀다가 다시 누르면 취소돼요.": "조건에 맞는 수를 빠짐없이 찾아 동그라미 해요.",
  "길을 따라 지나는 칸의 수를 모두 더해요. 눈에 띄는 작은 수만 따라가면 끝에서 큰 수를 만날 수 있어요. 갈 수 있는 길을 모두 더해 보고 가장 작은 합을 골라요.": "화살표 방향으로 길을 이어요. 지나간 동그라미의 수를 모두 더해요. 출발과 도착의 수도 더해요. 길마다 더한 수를 비교해 가장 작은 합을 찾아요.",
  "출발에서 도착까지 지나는 수의 합이 가장 작은 길을 찾으시오.": "출발부터 도착까지 길을 잇고, 가장 작은 합을 써요.",
  "공이든 동물이든, 같은 종류 안에서도 하나만 골라 세어요. 축구공, 야구공, 럭비공이 섞여 있어도 야구공만 짚어 가며 세면 돼요.": "문제에서 묻는 그림만 찾아요. 그 그림을 하나씩 짚으며 세어요. 다른 그림은 세지 않아요.",
  "도형수": "칸의 수 더하기",
  "산가지와 규칙": "묶어 세기와 규칙",
  "빈칸을 거꾸로 계산!": "같은 합이 되도록 빈칸을 찾아요.",
  "별의 수 = 전체": "별에 적힌 수는 모두 있는 수예요.",
  "더하기: 부분 + 부분 = 전체": "두 수를 더해 모두 있는 수를 만들어요.",
  "빼기: 전체 − 한 부분 = 다른 부분": "모두 있는 수에서 한쪽 수를 빼면 다른 쪽 수예요.",
  "별의 수는 전체, 식은 부분을 맞춰 줘요": "별에 적힌 수를 보고 빈칸을 찾아요",
  "기수법 놀이": "여러 방법으로 수 나타내기",
  "생활 서수 문장제": "생활 속 몇째 찾기",
  "생활 속 어디서나 서수를 써요!": "줄서기와 계단에서도 첫째, 둘째, 셋째를 써요!",
  "탤리로 수 만들기": "막대 표시로 수 만들기",
  "탤리 읽기와 규칙": "막대 표시 읽기와 약속 찾기",
  "수-탤리 매칭": "수와 막대 표시 짝짓기",
  "탤리 막대로 수를 만들고, 수와 탤리를 이어요!": "막대를 하나씩 그려 수를 나타내요. 이런 막대 표시를 탤리라고 해요.",
  "숫자 \"5\"와 탤리 막대는 같은 수예요": "숫자 5와 막대 표시 다섯 개는 같은 수예요",
  "막대 4개는 그대로, 5번째는 사선으로 묶어요!": "막대 네 개를 그린 뒤, 다섯 번째 막대는 비스듬히 그어 묶어요.",
  "5번째는 사선으로 묶어요": "다섯 번째 막대는 비스듬히 그어요",
  "4개는 그대로, 5번째는 사선으로 묶어요!": "네 개까지는 하나씩 그려요. 다섯 번째 막대는 비스듬히 그어 묶어요.",
  "탤리를 세어 읽고, 화살표 규칙도 찾아요!": "막대 표시를 세어 읽고, 화살표를 따라 수가 어떻게 바뀌는지 찾아요!",
  "같은 수를 나타내는 숫자와 탤리 그림을 짝지어요. 막대를 세어 보면 어느 숫자와 짝인지 알 수 있어요.": "막대 하나는 1을 나타내요. 막대를 세어 보고 같은 수를 나타내는 숫자와 짝지어요.",
  "화살표를 따라가며 1씩 줄어들어요. 앞 칸의 탤리를 세고 하나를 덜어 내면 다음 칸이 돼요.": "화살표를 따라가며 막대가 하나씩 줄어요. 앞 칸의 막대를 세고 하나를 빼면 다음 칸의 수를 알 수 있어요.",
  "전체 개수를 알면 한쪽을 보고 다른 쪽이 몇 개인지 구할 수 있어요. 점이 7개인데 왼쪽 날개에 3개면 오른쪽 날개는 4개예요.": "점이 모두 몇 개인지 알면 안 보이는 쪽의 점도 찾을 수 있어요. 점이 모두 7개인데 왼쪽 날개에 3개가 있으면, 오른쪽 날개에는 4개가 있어요.",
  "□가 어디에 있어도 전체와 부분의 관계로 찾을 수 있어요.": "모두 몇 개인지와 나누어 놓은 수를 살펴보면, 빈칸에 들어갈 수를 찾을 수 있어요.",
  "전체와 부분으로 □를 찾아요!": "모두 있는 수와 나눈 수를 보고 빈칸을 찾아요!",
  "더하면 전체! 빼면 나머지 부분! □는 전체와 부분으로 찾아요!": "모으면 모두 몇 개인지 알 수 있어요. 몇 개를 덜어 내면 남은 수를 알 수 있어요. 빈칸도 이렇게 찾아요!",
  "격자 길을 잇고, 십자 퍼즐의 빈칸도 추리해요!": "칸을 따라 길을 잇고, 더한 수가 같아지도록 십자 모양의 빈칸도 채워요!",
  "수를 순서대로 이어 세면 다음에 올 수를 알 수 있고, 같은 개수를 나타내는 숫자와 점 그림은 서로 짝이 돼요. 5 다음은 6이고, 숫자 5는 점 5개와 짝이에요.": "하나씩 이어 세어 다음 수를 찾아요. 5 다음은 6이에요. 숫자 5와 점 다섯 개처럼, 같은 수를 나타내는 것끼리 짝지을 수도 있어요.",
  "종류별로 나누어 세어 쓰시오.": "같은 것끼리 모은 뒤 몇 개인지 세어 써 보세요.",
  "무당벌레 점을 좌우로 갈라 쓰시오.": "무당벌레의 왼쪽과 오른쪽 점을 보고 빈칸에 수를 써 보세요.",
  "그림 속 도형과 쌓기나무, 선의 길이도 하나씩 짚어 가며 셀 수 있어요. 눈에 안 보이는 곳은 쌓인 모양을 생각해서 세요.": "동그라미·세모·네모 같은 모양을 도형이라고 해요. 도형과 쌓기나무, 선의 길이도 하나씩 짚어 가며 셀 수 있어요. 가려진 곳은 쌓인 모양을 생각해서 세요.",
  "정해진 규칙대로 수를 넣으면 규칙에 따라 바뀐 수가 나와요. 규칙이 '+2'면 3을 넣었을 때 5가 나와요.": "수 기계에는 수를 바꾸는 약속이 있어요. 약속이 +2이면 넣은 수에 2를 더해요. 3을 넣으면 5가 나와요.",
  "그림 속 칸들은 더하기로 이어져 있어요. 수나무는 부모 = 두 자식의 합, 꼭지점 도형은 변 위의 수 = 양쪽 꼭지점의 합이에요.": "수나무에서는 아래 두 칸의 수를 더해 위 칸에 써요. 도형의 뾰족한 곳을 꼭지점이라고 해요. 선 위의 수는 양 끝 꼭지점의 수를 더한 것이에요.",
  "기차 칸 사이의 동그라미는 이웃한 두 칸의 차예요. 1과 3 사이의 동그라미는 2예요. 동그라미를 보면 빈 칸을, 칸을 보면 빈 동그라미를 찾을 수 있어요.": "바로 옆 두 칸의 수를 살펴봐요. 큰 수에서 작은 수를 뺀 값을 두 수의 차라고 해요. 1과 3이면 3에서 1을 뺀 2를 사이 동그라미에 써요.",
  "길 잇기와 십자 퍼즐": "길 잇기와 더하기 모양 퍼즐",
  "십자 퍼즐(쉬움)": "더하기 모양 퍼즐(쉬움)",
  "십자 퍼즐(어려움)": "더하기 모양 퍼즐(어려움)",
  "독셈 · 이웃 수 더하기": "생각하며 풀어요 · 이웃 수 더하기",
  "적용 · 줄서기와 계단": "이야기로 풀어요 · 줄서기와 계단"
};
function pickL(field){
  if(!field) return '';
  /* 영어·중국어에서 일부러 비운 칸('')은 비운 채로 — 예전엔 한국어로 돌아가 영어 학습지에 「가지」「개」가 찍혔다(2026-11-16). */
  const l=examLang(),value=typeof field==='string'?field:(l!=='ko'&&typeof field[l]==='string'&&field.ko!=null)?field[l]:field[l]||field.ko||field.en||'';
  return l==='ko'&&typeof value==='string'?(W2_KID_COPY[value]||value):value;
}
/* 보기(선택지) 한 벌 고르기 — WP 스레드는 {ko:[],en:[],zh:[]}로 주고, 옛 형태(배열)도
   그대로 받는다. 비었으면 null(호출부가 "보기 없음"으로 다룬다). */
function pickChoices(p){
  const c = p && p.choices;
  if(!c) return null;
  const arr = Array.isArray(c) ? c : (c[examLang()] || c.ko || c.en);
  return (Array.isArray(arr) && arr.length) ? arr : null;
}

/* 개념 페이지의 계단식 수식(mathSteps) — cellHtml과 같은 data-tex 패턴, 호출부가
   렌더 후 '.nm-cp-tex'에 renderKaTeX을 돌려야 한다. */
function mathStepsHtmlPrint(steps){
  if(!steps || !steps.length) return '';
  /* 항목은 문자열(언어 중립) 또는 {ko,en,zh} — main.js mathStepsExpr와 같은 계약 */
  return `<div class="nm-cp-mathsteps">` + steps.map((step,i) => {
    const tex = typeof step === 'string' ? step : pickL(step);
    return (i ? '<div class="nm-cp-arrow">↓</div>' : '') + `<div class="nm-cp-tex" data-tex="${esc(tex)}"></div>`;
  }).join('') + `</div>`;
}

/* 유형 하나(스레드+레벨)의 개념 블록 — 관련 유닛이 있으면 그 유닛의 마법 노트(제목·앞
   1~2단계·규칙)를, 없으면 threads.js의 concept 필드를, 그것도 없으면 이름만. */
function conceptBlockHtml(threadId, level){
  const info = resolveConceptUnit(threadId, level);
  if(!info) return '';
  const nm = pickL(info.thread.name) || threadId;
  if(info.unit){
    const u = info.unit, d = u.discover;
    const title = pickL(u.title) || nm;
    const stages = (d.stages||[]).slice(0,2); // 학습지 한 장 분량으로 축약 — 도입부면 충분
    const stagesHtml = stages.map(s => `<div class="nm-cp-stage">`
        + (s.head ? `<div class="nm-cp-stage-h">${esc(pickL(s.head))}</div>` : '')
        + (s.desc ? `<div class="nm-cp-stage-d">${pickL(s.desc)}</div>` : '') // desc는 <b> 등 자체 저작 HTML 포함(main.js stepDiscover와 동일하게 그대로 삽입)
        + mathStepsHtmlPrint(s.mathSteps)
        + `</div>`).join('');
    const ruleHtml = d.rule ? `<div class="nm-cp-rule"><b>${esc(lk('마법의 규칙','The Magic Rule','魔法规则'))}</b><p>${esc(pickL(d.rule))}</p></div>` : '';
    return `<div class="nm-cp-block">
      <div class="nm-cp-badge">📓 ${esc(nm)}</div>
      <h3 class="nm-cp-title">${esc(title)}</h3>
      ${stagesHtml}${ruleHtml}
    </div>`;
  }
  if(info.thread.concept){
    return `<div class="nm-cp-block">
      <h3 class="nm-cp-title">${esc(nm)}</h3>
      <p class="nm-cp-sentence">${esc(pickL(info.thread.concept))}</p>
    </div>`;
  }
  /* 개념 내용이 아예 없으면 빈 블록을 만들지 않는다 — 예전엔 유형 이름만 적힌
     장이 통째로 인쇄됐다(개념 없는 유형이 115레벨이라 종이 낭비가 컸다).
     블록이 하나도 없으면 conceptPageHtml이 개념 장 자체를 만들지 않는다. */
  return '';
}

/* items: [{thread,level}, ...] — 현재는 학습지 한 장이 스레드 하나뿐이라 늘 1개짜리
   배열이지만, 나중에 혼합 학습지가 생겨도 이 함수는 그대로 여러 유형을 순서대로
   이어붙인다(작업 지시 §5-4, "넘치면 자연 페이지 나눔" — 높이를 고정하지 않는다). */
function conceptPageHtml(items, code){
  const blocks = items.map(it => conceptBlockHtml(it.thread, it.level)).join('');
  if(!blocks) return '';
  return `<div class="nm-print-concept-page">
  <div class="nm-print-header">
    <h2 style="margin:0">Numbers of Magic — ${esc(lk('개념 노트','Lesson Notes','概念笔记'))}</h2>
    <div style="display:flex;gap:24px;margin-top:8px;font-size:0.9em;align-items:flex-start">
      <span>${esc(lk('이름','Name','姓名'))}: <span style="display:inline-block;width:120px;border-bottom:1px solid #000">&nbsp;</span></span>
      ${qrHeaderBlockHtml(code, true)}
    </div>
  </div>
  <div class="nm-cp-body">${blocks}</div>
</div>`;
}

/* "개념 패널 넣기" 토글은 v2.1(원장 "개념이 있어야 한다고 했잖아")부터 폐지 —
   개념 패널은 이제 회차 첫 장에 항상 필수(토글 UI 없음, renderRoundPages가
   무조건 렌더). getConceptPageOn은 옛 편지함 비-혼합 인쇄 경로(현재 실제
   호출부가 전부 opts.mixed를 넘겨 도달하지 않는 죽은 가지, renderPrintMulti의
   conceptPageHtml 분기)만 아직 참조해 남겨 둔다 — 기본값 켬이라 동작은
   그대로다. */
const CONCEPT_TOGGLE_KEY = 'nm_ws_concept_page';
function getConceptPageOn(){ try{ const v = localStorage.getItem(CONCEPT_TOGGLE_KEY); return v===null ? true : v==='1'; }catch(e){ return true; } }

/* ── 표지(Cover) ─────────────────────────────────────────────
   지오메트리 랩 학습지(geometry/worksheet)의 A4 표지와 같은 역할.
   학습지 v2(§2-1, 2026-09-04 원장 지시 "종이가 빈다")부터 기본값을 다시
   끔으로 되돌린다 — 회차 첫 장 자체가 이제 머리띠+개념+예시로 이미 꽉 차
   있어 별도 표지가 없어도 허전하지 않다. 켜면 기존 표지 그대로 나간다. */
const COVER_TOGGLE_KEY = 'nm_ws_cover';
function getCoverOn(){ try{ const v = localStorage.getItem(COVER_TOGGLE_KEY); return v===null ? false : v==='1'; }catch(e){ return false; } }
function setCoverOn(v){ try{ localStorage.setItem(COVER_TOGGLE_KEY, v?'1':'0'); }catch(e){} }
/* ── 인쇄 설정 두 가지 (2026-09-16, 원장 "학습지 폰트 조절하고 … 4문제씩이 아니라") ──
   ① 글자 크기 — 작게/보통/크게/아주 크게. 시트에 클래스를 걸고 CSS 변수 하나로
      문항·식·문장 글자를 함께 키운다. 저학년은 크게, 고학년은 작게 쓰라는 뜻이다.
   ② 풀이형 배치 — 한 쪽에 4문항, 칸마다 풀이 줄과 "▶ 답:"을 준다. 지금까지는
      문항을 촘촘히 채우기만 했고 **푸는 과정을 쓸 자리가 없었다**. 원장이 보여 준
      참고 학습지의 배치가 정확히 이것이다. */
const FONT_SIZE_KEY = 'nm_ws_fontsize', SOLVE_MODE_KEY = 'nm_ws_solve';
const FONT_SIZES = [
  {k:'s',  label:{ko:'작게',en:'Small',zh:'小'}},
  {k:'m',  label:{ko:'보통',en:'Normal',zh:'标准'}},
  {k:'l',  label:{ko:'크게',en:'Large',zh:'大'}},
  {k:'xl', label:{ko:'아주 크게',en:'X-Large',zh:'特大'}}
];
function getFontSize(){
  if(window.NM_WS_FONT) return window.NM_WS_FONT;
  try{ const v = localStorage.getItem(FONT_SIZE_KEY); return FONT_SIZES.some(x=>x.k===v) ? v : 'm'; }
  catch(e){ return 'm'; }
}
function setFontSize(v){ try{ localStorage.setItem(FONT_SIZE_KEY, v); }catch(e){} }
let pacingPrintActive = false;
let compactHighPrintActive = false;
function withCompactHighPrint(active, render){
  const before=compactHighPrintActive;
  compactHighPrintActive=!!active||before;
  try{return render();}finally{compactHighPrintActive=before;}
}
function withPacingPrint(active, render){
  const before=pacingPrintActive;
  pacingPrintActive=!!active||before;
  try{return render();}finally{pacingPrintActive=before;}
}
function getSolveMode(){ if(pacingPrintActive||compactHighPrintActive) return false; if(typeof window.NM_WS_SOLVE==='boolean') return window.NM_WS_SOLVE; try{ return localStorage.getItem(SOLVE_MODE_KEY) === '1'; }catch(e){ return false; } }
function setSolveMode(v){ try{ localStorage.setItem(SOLVE_MODE_KEY, v?'1':'0'); }catch(e){} }
/* ③ 학습량 배수(2026-09-25, 원장 "고정하고 속도 양 조절하기 기능 추가하자 기본값을 두고 1.5배까지").
   기본 1배 = courses.js planCounts 가 정한 문항 수 그대로. 0.7~1.5배는 **교과 칸의 그 주 드릴**만 늘리거나 줄인다
   (복습·창의·적용·그리기는 그대로 — 늘릴 것은 그 주 배우는 계산의 연습량이다). 6의 배수로 올리고,
   데이터 상한(NM_COUNT_CAP, 서로 다른 문항이 적은 레벨)과 36을 넘지 않는다 — 중복으로 채우지 않는다.
   ws.html 은 주소의 amt 로 window.NM_WS_AMOUNT 를 넘기고, 앱은 localStorage 에 둔다.
   진도 보기 인쇄 검사(pacingPrintActive)는 데이터 그대로(1배)를 본다. */
const AMOUNT_KEY = 'nm_ws_amount', AMOUNTS = [0.7, 0.85, 1, 1.25, 1.5];
let amountOverride = null;
function normAmount(v){ v = parseFloat(v); return AMOUNTS.indexOf(v) >= 0 ? v : 1; }
function getAmount(){
  if(pacingPrintActive) return 1;
  if(amountOverride != null) return amountOverride;
  if(window.NM_WS_AMOUNT != null) return normAmount(window.NM_WS_AMOUNT);
  try{ return normAmount(localStorage.getItem(AMOUNT_KEY)); }catch(e){ return 1; }
}
/* 과정 점검 회차도 하루 20문항(2026-11-25, 원장 「하루에 20문항씩은 공부해야지」) — 점검 회차는 3일(10분 × 3)이라 60문항.
   과정이 배운 스레드가 하나뿐이면 점검이 8문항 한 장으로 끝났다(과정 22). 모자라면 그 과정에서 실제로 푼 같은 스레드의
   다른 레벨을 점검에 더하고(배운 것만), 그래도 모자라면 항목마다 2씩 늘린다(항목당 36까지). 앱 안의 과정 점검(pool)은 그대로다. */
const TEST_MIN = 60;
function testPool(course, session){
  const pool = (session.pool || []).map(d => ({...d}));
  const sum = () => pool.reduce((a, d) => a + d.n, 0);
  if(sum() >= TEST_MIN) return pool;
  const threads = new Set(pool.map(d => d.t)), have = new Set(pool.map(d => d.t + '@' + d.lv));
  (course.sessions || []).forEach(s => { if(s.test) return; (s.school || s.drills || []).forEach(d => {
    const k = d.t + '@' + d.lv; if(sum() >= TEST_MIN || d.review || !threads.has(d.t) || have.has(k)) return; have.add(k); pool.push({t:d.t, lv:d.lv, n:8}); }); });
  for(let g = 0; g < 200 && sum() < TEST_MIN; g++){
    const d = pool.slice().sort((a, b) => a.n - b.n).find(x => x.n + 2 <= 36); if(!d) break; d.n += 2; }
  return pool;
}
function withAmount(amount, render){ const before=amountOverride; amountOverride=normAmount(amount); try{return render();}finally{amountOverride=before;} }
function setAmount(v){ try{ localStorage.setItem(AMOUNT_KEY, String(normAmount(v))); }catch(e){} }
function scaleCount(d, count){
  const a = getAmount();
  if(a === 1 || !count) return count;
  /* 줄이기(0.7·0.85배, 원장 "줄이는건 30프로") — 가까운 6의 배수, 최소 6(A4 연습 면 한 쪽 6문항) */
  if(a < 1) return Math.min(count, Math.max(6, Math.round(count * a / 6) * 6));
  const cap = ((window.NM_COUNT_CAP || {})[d.t + '@' + d.lv]) || 36;
  return Math.max(count, Math.min(cap, 36, Math.ceil(count * a / 6) * 6));
}
/* 시트에 붙일 클래스 — 세 렌더 경로(renderMixedSheet·renderPrint·openPrintEditor)가 같이 쓴다 */
function sheetOptClass(){
  return ' nm-print-fs-' + getFontSize() + (getSolveMode() ? ' nm-print-solve' : '');
}
function printOptsRowHtml(){
  return `<div class="nm-ex-road-opt-row">
    <span class="nm-ex-road-opt-label">${esc(lk('글자 크기','Text size','字号'))}</span>
    <div class="nm-ex-road-seg" id="nm-ws-fs">
      ${FONT_SIZES.map(f=>`<button data-fs="${f.k}" class="${getFontSize()===f.k?'sel':''}">${esc(pickL(f.label))}</button>`).join('')}
    </div>
  </div>
  <div class="nm-ex-road-opt-row">
    <span class="nm-ex-road-opt-label">${esc(lk('배치','Layout','排版'))}</span>
    <div class="nm-ex-road-seg" id="nm-ws-solve">
      <button data-sv="0" class="${getSolveMode()?'':'sel'}">${esc(lk('빽빽하게','Compact','紧凑'))}</button>
      <button data-sv="1" class="${getSolveMode()?'sel':''}">${esc(lk('풀이형(쪽당 4문항)','With working space','留解题空间'))}</button>
    </div>
  </div>`;
}
function bindPrintOpts(container, after){
  container.querySelectorAll('#nm-ws-fs button').forEach(b => {
    b.addEventListener('click', () => { setFontSize(b.dataset.fs); if(after) after(); });
  });
  container.querySelectorAll('#nm-ws-solve button').forEach(b => {
    b.addEventListener('click', () => { setSolveMode(b.dataset.sv === '1'); if(after) after(); });
  });
}

function coverToggleRowHtml(){
  return `<label class="nm-ex-concept-toggle">
    <input type="checkbox" id="nm-ex-cover-chk" ${getCoverOn()?'checked':''}>
    <span>📘 ${lk('표지 넣기','Add cover','加封面')}</span>
  </label>`;
}
function bindCoverToggle(container){
  const chk = container.querySelector('#nm-ex-cover-chk');
  if(chk) chk.addEventListener('change', () => setCoverOn(chk.checked));
}

/* 스레드ID 접두어 → 갈래 아이콘·이름·색(drill.html의 TOPICS 색과 맞춤).
   drill.html은 cfg.topicIcon/topicColor/topicLabel/topicSection을 직접 실어
   보내므로 이건 그게 없는 호출(메인 앱 학년별 학습지 화면, 편지함 등)만을
   위한 안전망 — 표지가 색 없이 밋밋하게 나가지 않도록. */
const THREAD_PREFIX_THEME = {
  AD:{icon:'＋',label:{ko:'덧셈',en:'Addition',zh:'加法'},color:'#3b82f6'},
  SB:{icon:'－',label:{ko:'뺄셈',en:'Subtraction',zh:'减法'},color:'#ef4444'},
  ML:{icon:'×',label:{ko:'곱셈',en:'Multiplication',zh:'乘法'},color:'#10b981'},
  DV:{icon:'÷',label:{ko:'나눗셈',en:'Division',zh:'除法'},color:'#f59e0b'},
  NS:{icon:'🧠',label:{ko:'수 감각',en:'Number Sense',zh:'数感'},color:'#8b5cf6'},
  FR:{icon:'🧠',label:{ko:'분수',en:'Fractions',zh:'分数'},color:'#8b5cf6'},
  DC:{icon:'🧠',label:{ko:'소수',en:'Decimals',zh:'小数'},color:'#8b5cf6'},
  MX:{icon:'🧠',label:{ko:'혼합',en:'Mixed Operations',zh:'混合运算'},color:'#8b5cf6'},
  CH:{icon:'🏔️',label:{ko:'경시의 탑',en:'Challenge Tower',zh:'竞赛之塔'},color:'#C9A063'},
  NL:{icon:'🌱',label:{ko:'수의 나라',en:'Number Land',zh:'数字王国'},color:'#2E9E6B'}
};
/* "○○ 학습지" 한 줄 — 언어마다 낱말 순서가 다르고, 중국어는 사이를 띄우지 않는다
   (wp.js가 본문과 물음을 붙여 쓰는 것과 같은 표기 원칙). */
function worksheetTitle(name){
  const l = examLang();
  if(l === 'en') return `${name} Worksheet`;
  if(l === 'zh') return `${name}练习卷`;
  return `${name} 학습지`;
}

function coverTheme(cfg){
  const prefix = String((cfg||{}).thread||'').replace(/[0-9].*$/,'');
  const fb = THREAD_PREFIX_THEME[prefix] || {icon:'✨',label:'Numbers of Magic',color:'#0E2C57'};
  return {
    icon:  (cfg&&cfg.topicIcon)  || fb.icon,
    /* topicLabel은 drill.html이 실어 보내는 한국어 문자열일 수 있다 — pickL이 둘 다 받는다 */
    label: pickL((cfg&&cfg.topicLabel) || fb.label),
    color: (cfg&&cfg.topicColor) || fb.color
  };
}
function coverLevelBadge(items){
  if(items.length !== 1) return lk('혼합','Mixed','混合');
  const it = items[0];
  const th = (window.NM_THREADS||{})[it.thread] || {};
  const lv = (th.levels||[]).find(l => l.id === it.level);
  return (lv && lv.label) ? (pickL(lv.label) || ('Lv.' + (it.level||1))) : ('Lv.' + (it.level||1));
}
/* items: [{thread,level,topicName?,topicIcon?,topicColor?,topicLabel?}], code: 표지 하단 코드,
   totalCount: 표지 발치에 적을 실제 문항 수(합계). */
/* 학원명 한 곳(2026-09-06) — 표지 머리·표지 발치·회차 머리띠가 같은 값을 쓴다. 전에는 머리띠만
   localStorage 를 읽고 표지 발치는 "DOCSSAM'S MATH LAB" 글자가 박혀 있어 한 표지에 발행처가 둘로 보였다. */
function brandName(){
  try{ return localStorage.getItem('nm_brand_name') || 'GFIELD'; }catch(e){ return 'GFIELD'; }
}
// 저장소의 지필드 원본 로고를 그대로 사용한다. 사용자 지정 학원명은 보존한다.
function worksheetBrandHtml(){
  const name = brandName();
  return /^g[·\s-]?field$/i.test(name.trim())
    ? '<span class="nm-w2-brand-mark" role="img" aria-label="GFIELD"><img class="nm-w2-brand-logo" src="assets/gfield-logo.png" alt="" width="82" height="28"></span>'
    : esc(name);
}
/* 표지 발치 왼쪽 — 학원명 + 제품명. 원장 확정(2026-09-07): "그냥 numbers of magic".
   앞서 쓰던 "DOCSSAM 영재 트랙"은 새 이름을 짓는 대신 제품명 하나로 정리했다. */
function coverFooterBrand(){
  return `${esc(brandName())} · Numbers of Magic`;
}
function coverPageHtml(items, code, totalCount){
  const theme = coverTheme(items[0]);
  const names = items.map(it => pickL(it.topicName) ||
    pickL(((window.NM_THREADS||{})[it.thread]||{}).name) || it.thread);
  const more = names.length - 2;
  const title = names.length <= 2 ? names.join(' · ')
    : names.slice(0,2).join(' · ') + lk(` 외 ${more}가지`, ` and ${more} more`, ` 等${more}种`);
  return `<div class="nm-print-cover" style="--cv-accent:${esc(theme.color)}">
  <div class="nm-cv-brand"><span>${worksheetBrandHtml()}</span><strong>NUMBERS <i>of</i> MAGIC</strong></div>
  <div class="nm-cv-copy">
    <p class="nm-cv-kicker">${esc(theme.icon)} ${esc(worksheetTitle(theme.label))}</p>
    <h1 class="nm-cv-title">${esc(title)}</h1>
    <div class="nm-cv-rule"></div>
    <p class="nm-cv-sub">${lk('한 장씩 풀고 날짜를 적어 두면<br>어떤 유형이 아직 어려운지 한눈에 보여요.',
      'Do one page at a time and write the date.<br>You will see at a glance which type is still hard.',
      '一次做一页，把日期写上。<br>哪种题型还不熟练，一看就知道。')}</p>
  </div>
  <div class="nm-cv-marks" aria-hidden="true">${[1,2,4,8,16].map(n=>`<span>${n}</span>`).join('')}</div>
  <div class="nm-cv-meta">
    <div><span>${esc(lk('이름','Name','姓名'))}</span><i></i></div>
    <div><span>${esc(lk('시작한 날','Started','开始日期'))}</span><i></i></div>
    <div><span>${esc(lk('레벨','Level','级别'))}</span><b>${esc(coverLevelBadge(items))}</b></div>
  </div>
  <div class="nm-cv-footer"><span>${coverFooterBrand()}</span><b>${totalCount||''} QUESTIONS</b></div>
  <div class="nm-cv-code">${esc(code||'')}</div>
</div>`;
}

/* ── 수학사 지면 + 실험실 QR (2026-09-06, 원장 "지금 상황에 맞는 수학사를 지면으로, 실험실은 QR로") ──
   회차의 유형(스레드+레벨)이 가리키는 유닛으로 그 자리에 맞는 것만 고른다:
     · 만화 — data/story-comics.js 의 NM_COMICS[유닛id] 4컷(그림 SVG + 3언어 글).
     · 실험실 — data/labs.js 의 NM_LABS.byUnit[유닛id]. 종이에서는 열 수 없으니 QR 로 건다.
   둘 다 없으면 지면을 만들지 않는다(빈 장을 인쇄하지 않기 위해). 만화가 있는 첫 유닛 하나만
   싣는다 — 한 주 학습지에 네 편을 넣으면 문제보다 읽을거리가 많아진다. */
/* 종이 교구 지면(2026-09-08) — 원장 "교구 학습도 있으면 좋겠어" + "쿠팡·네이버 교구는 너무 비싸".
   파는 교구를 링크하는 대신 그 주에 쓸 교구를 **오려 쓰도록 인쇄**한다. 학부모 비용 0원이고,
   매주 인쇄물이 간다는 우리 강점 위에 그대로 얹힌다. 정말 사야 하는 셋(바둑돌·빨대·주사위)만
   맨 아래에 검색 기준으로 적는다 — 상품 번호·가격은 박지 않는다(가격은 매일 바뀐다).
   courseNum 이 없거나 그 과정에 맞는 교구가 없으면 빈 문자열이라 지면이 안 생긴다. */
// Numeric fractions are set vertically in tool instructions as well as diagrams.
// Escape first; only digit/digit tokens become markup, never arbitrary HTML.
function cutoutBackPageHtml(){
  return '<div class="nm-w2-page nm-cutout-back" data-intentional-blank="cutout-reverse" aria-hidden="true"></div>';
}
function paperToolText(text){
  return esc(text).replace(/\b(\d+)\/(\d+)\b/g, (_, n, d) =>
    `<span class="nm-pt-frac" role="math" aria-label="${lk(`${d}분의 ${n}`,`${n} over ${d}`,`${d}分之${n}`)}"><span>${n}</span><span>${d}</span></span>`);
}
function w2PaperToolPageHtml(courseNum, code, selectedTool){
  const pick = window.NM_PAPER_TOOL_OF_COURSE;
  const tool = selectedTool || ((pick && courseNum) ? pick(courseNum) : null);
  if(!tool || typeof tool.build !== 'function') return '';
  let art = '';
  try{ art = tool.build(examLang()); }catch(e){ return ''; }
  if(!art) return '';
  const source = document.querySelector('script[src*="data/paper-tools.js"]');
  const portrait = source && tool.portrait ? new URL('../assets/characters/' + tool.portrait, source.src).href : '';
  const primary = tool.key === 'tenframe' || tool.key === 'place';
  const child = tool.audience !== 'secondary';
  const exampleMath = window.katex ? katex.renderToString(tool.exampleTex || '', {throwOnError:false,output:'htmlAndMathml'}) : '';
  const demo = typeof tool.demo === 'function' ? tool.demo(examLang()) : '';
  const steps = (pickL(tool.steps) || []).map((t, i) =>
    `<li><b>${i + 1}</b>${paperToolText(t)}</li>`).join('');
  /* 둘 중 하나를 고른다(2026-09-08, 원장 "금액은 내지만 구입하는 거 양팔 저울처럼, 아니면
     주변에 있는 것으로 만들기, 둘 중 선택하도록"). 사는 쪽은 네이버 **검색 링크** — 상품 번호와
     가격은 박지 않는다(가격은 매일 바뀌고 링크는 죽는다). */
  const buy = tool.buy, make = tool.make;
  /* 짧은 링크(저장소 루트 /g/) 를 거친다 — 검색 주소를 그대로 QR 에 넣으면 한글 퍼센트 인코딩으로
     90자가 넘어 18~24mm QR 의 모듈이 너무 촘촘해진다. 실측으로 300dpi 인쇄본에서 안 읽혔고
     600dpi 에서만 디코딩됐다. ASCII 40자 안쪽이면 모듈이 굵어져 폰이 읽는다. 목적지가 바뀌어도
     이미 나간 학습지의 QR 이 계속 맞는다는 이점도 있다. */
  const buyUrl = buy && buy.key ? 'https://docssam1.github.io/lete-on/g/?' + buy.key : '';
  const choices = (buy && make) ? `<div class="nm-pt-choose">
    <a class="nm-pt-opt nm-pt-opt-buy" href="${esc(buyUrl)}">
      <div class="nm-pt-qr">${qrSvg(buyUrl)}<span>${esc(lk('QR 찍기','Scan','扫码'))}</span></div>
      <div class="nm-pt-opt-txt">
        <span class="nm-pt-tag">${esc(lk('다른 교구를 쓰려면','Optional alternative','也可选用'))}</span>
        <b>${esc(pickL(buy.name))}</b>
        <p>${paperToolText(pickL(buy.why))}</p>
        <i>${esc(lk('살 때 보는 것','What to check','挑选要点'))} — ${paperToolText(pickL(buy.pick))}</i>
      </div>
    </a>
    <div class="nm-pt-or">${esc(lk('또는','or','或'))}</div>
    <div class="nm-pt-opt nm-pt-opt-make">
      <div class="nm-pt-opt-txt">
        <span class="nm-pt-tag">${esc(lk('집에서 준비하기','Prepare at home','在家准备'))}</span>
        <b>${esc(pickL(make.name))}</b>
        <p>${paperToolText(pickL(make.how))}</p>
        <i>${esc(lk('위 종이 교구를 그대로 사용할 수 있어요.','You can use the paper tools above.','可以直接使用上面的纸教具。'))}</i>
      </div>
    </div>
  </div>` : '';
  return `<div id="nm-paper-tool" class="nm-w2-page nm-pt-page nm-pt-designed${child ? ' nm-pt-child' : ' nm-pt-secondary'}${primary ? ' nm-pt-primary' : ''}" data-tool="${esc(tool.key)}">
  <div class="nm-hist-head">
    <span class="nm-hist-kicker">${esc(lk('오려 쓰는 교구','Cut-out tools','剪纸教具'))}</span>
    <b>${esc(pickL(tool.name))}</b>
  </div>
  <div class="nm-pt-intro">${child && portrait ? `<img src="${esc(portrait)}" alt="" width="54" height="54">` : ''}<p class="nm-pt-why">${paperToolText(pickL(tool.why))}</p></div>
  <div class="nm-pt-legend"><span><i></i>${esc(lk('점선만 오려요','Cut dashed outlines only','只剪虚线'))}</span><span><i class="nm-pt-solid"></i>${esc(lk('실선은 그대로 두어요','Keep solid lines intact','保留实线'))}</span><span class="nm-pt-keep">${esc(lk('오린 교구는 봉투에 모아 두고 다음 주에도 써요','Keep the pieces in an envelope for next week','剪好的教具收进袋子，下周还要用'))}</span></div>
  <div class="nm-pt-art">${art}</div>
  ${tool.embeddedExample ? '' : `<aside class="nm-pt-example"><div><b>${esc(lk('이렇게 만들었어요','Worked example','完成的例子'))}</b><div class="nm-pt-example-math">${exampleMath}</div><p>${paperToolText(pickL(tool.exampleText) || '')}</p></div><div class="nm-pt-demo">${demo}</div></aside>`}
  <div class="nm-pt-play"><b>${esc(lk('이렇게 해 봐요','Try it together','一起试一试'))}</b><ol class="nm-pt-steps">${steps}</ol></div>
  ${choices}
  <div class="nm-w2-foot"><span class="nm-w2-foot-code">${esc(code || '')}</span></div>
</div>`;
}

/* ── 매거진 지면 (2026-09-20) ────────────────────────────────────────────────
   원장: "도형이 여기 있을 리는 없어 — 매거진인 거야."
   「수의 마법」은 연산 앱이라 평균·도형·확률 이야기는 붙일 유닛이 없다. 그래서 그 읽을거리는
   유닛이 아니라 **매거진 기사**로 싣고, 학습지에는 회차 **상황**에 맞는 한 편을 넣는다.

   고르는 순서 — **과정 번호(주차)는 쓰지 않는다**(원장 지시: "주차별 코스보다는 상황에 맞게"):
     ① 그 회차의 스레드·유닛에 fit 이 닿는 기사
     ② 없으면 나이대(age)가 맞는 기사 중에서, **봉투 코드**로 돌린다
   봉투 코드로 돌리는 이유: 같은 학습지를 다시 뽑으면 같은 기사가 나와야 하고(재인쇄),
   다른 학습지끼리는 달라야 한다. 주차를 쓰면 반이 달라도 같은 호가 나간다.

   만화 지면과 함께 실린다 — 만화는 그 유닛의 이야기이고, 매거진은 유닛 밖의 읽을거리다.
   한 학습지에 읽을거리는 이 둘까지다(넷을 넣으면 문제보다 읽을거리가 많아진다). */
/* 봉투 코드 → 고른 수. **31 배수 해시에 %4 를 쓰면 안 된다** — 31 ≡ 3 (mod 4) 라 낮은 두 비트가
   마지막 글자에 끌려간다. 실제로 C13·C30·C36 이 전부 같은 기사를 받았다(코드 끝이 두 자리 숫자).
   FNV-1a 에 섞기 단계를 붙여 낮은 비트까지 고르게 만든다. */
function mzHash(str){
  const t = String(str || '');
  let h = 2166136261 >>> 0;
  for(let i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
/* 읽을거리의 나이대(2026-09-30) — 주간 학습지는 과정의 단계로 정한다: 유아·계산의 새싹(과정 0~10) young ·
   초3~4(11~25) mid · 경시·중·고 senior. 시트의 printAgeBand 는 문제의 수 크기로 정해서 초1 뺄셈에 173 이 나오면
   mid, 중1 정수 단원은 mid 로 잡혔다 — 문제 글씨엔 맞지만 읽을거리·매거진 고르기엔 맞지 않는다. 과정 번호가
   없으면(편지함 단일 인쇄) 종전대로 printAgeBand. */
function readingAgeBand(opts, items, problems){
  const num = opts && opts.cover && opts.cover.courseNum;
  const spec = (num != null) && (window.NM_COURSE_SPEC || []).find(c => c.id === +num);
  if(spec){
    if(/^level[01]$/.test(spec.tier)) return 'young';
    if(/^level[23]$/.test(spec.tier)) return 'mid';
    return 'senior';
  }
  return printAgeBand(items && items[0], problems);
}
function w2MagazinePick(items, band, code){
  const M = window.NM_MAGAZINE;
  const list = (M && M.articles) || [];
  if(!list.length) return null;
  /* ① 상황 — 이 회차가 실제로 건드리는 스레드·유닛 */
  const threads = {}, units = {};
  (items || []).forEach(it => {
    if(it && it.thread) threads[it.thread] = 1;
    const info = resolveConceptUnit(it.thread, it.level);
    if(info && info.unitId) units[info.unitId] = 1;
  });
  const hit = list.filter(a => {
    if(!(a.age || []).includes(band)) return false;
    const f = a.fit || {};
    return (f.threads || []).some(t => threads[t]) || (f.units || []).some(u => units[u]);
  });
  if(hit.length) return hit[mzHash(code) % hit.length];
  /* ② 나이대가 맞는 것 중에서 봉투 코드로 돌린다. **맞는 글이 없으면 지면을 만들지 않는다** —
     전에는 전체 목록으로 물러나서 초1 학습지에 삼각형의 외심(기와 복원) 기사가 실렸고 그 장이
     광고 견본에까지 들어갔다(2026-09-30, 원장 "6살 학습지에 외심에 대한 수학사가 나와").
     읽을거리는 있으면 싣는 것이지 반드시 있어야 하는 것이 아니다. */
  const pool = list.filter(a => (a.age || []).indexOf(band) >= 0);
  if(!pool.length) return null;
  return pool[mzHash(code) % pool.length];
}
/* 매거진 글에는 강조용 <b> 가 들어 있다 — 그대로 esc 하면 태그가 글자로 찍혔다(2026-09-28).
   이스케이프한 뒤 <b>·</b> 만 되살린다(다른 태그는 여전히 글자). */
function escMz(t){ return window.NM_MAGAZINE && typeof NM_MAGAZINE.rich === 'function' ? NM_MAGAZINE.rich(t) : esc(String(t == null ? '' : t)).replace(/&lt;(\/?)b&gt;/g, '<$1b>'); }
function magazineReferences(art){
  return (art.references || []).filter(r => /^https:\/\//.test(r.url || ''))
    .map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r[examLang()]||r.label)}</a>`).join(' · ');
}
function magazineSparkHtml(art){
  if(!art.spark) return '';
  const script=document.querySelector('script[src*="data/magazine.js"]');
  const portrait=script && (art.age || []).includes('mid')
    ? `<img src="${esc(new URL('../assets/characters/docssam.png',script.src).href)}" alt="" loading="lazy">` : '';
  return `<aside class="nm-story-spark">${portrait}<div><b>${lk('먼저 생각해 봐요','Pause and think','先想一想')}</b><p>${escMz(pickL(art.spark))}</p></div></aside>`;
}
function magazineChallengeHtml(art){
  if(!art.challenge) return `<div class="nm-mz-close">${escMz(pickL(art.close) || '')}</div>`;
  return `<section class="nm-mz-close nm-story-challenge"><b>${lk('내 말로 설명해요','Explain it in your own words','用自己的话说明')}</b><p>${escMz(pickL(art.challenge.prompt))}</p><div class="nm-story-work" aria-hidden="true"><i></i><i></i></div></section>`;
}
function magazineFeedbackHtml(art){
  if(!art || !art.challenge) return '';
  return `<section class="nm-story-feedback" id="story-feedback"><h4>${lk('스스로 확인하기','Check your reasoning','自己检查')}</h4><details><summary>${lk('힌트 보기','Show a hint','查看提示')}</summary><p>${escMz(pickL(art.challenge.hint))}</p></details><details data-story-reason><summary>${lk('이유와 함께 확인하기','Check with an explanation','查看推理过程')}</summary><p>${escMz(pickL(art.challenge.reason))}</p></details></section>`;
}
function w2MagazinePageHtml(items, code, band){
  const art = w2MagazinePick(items, band, code);
  return w2MagazineArticleHtml(art, code);
}
function w2MagazineArticleHtml(art, code){
  if(!art) return '';
  const secs = (art.body || []).map(b => `
    <div class="nm-mz-sec">
      <div><h4>${escMz(pickL(b.h) || '')}</h4><p>${escMz(pickL(b.p) || '')}</p></div>
      <div class="nm-mz-fig">${b.art || ''}</div>
    </div>`).join('');
  return `<div class="nm-w2-page nm-mz-page${art.references ? ' nm-mz-feature' : ''}" data-magazine="${esc(art.id)}">
  <div class="nm-hist-head">
    <span class="nm-mz-kicker">${escMz(pickL(art.kicker) || '')}</span>
    <b>${escMz(pickL(art.title) || '')}</b>
  </div>
  <p class="nm-mz-lede">${escMz(pickL(art.lede) || '')}</p>
  <div class="nm-mz-hero">${art.art || ''}</div>
  ${magazineSparkHtml(art)}
  <div class="nm-mz-body">${secs}</div>
  ${magazineChallengeHtml(art)}
  <p class="nm-mz-src">${escMz(pickL(art.source) || '')}${art.references ? '<br>'+magazineReferences(art) : ''}</p>
  <div class="nm-w2-wm" aria-hidden="true">${esc(printStudentName() ? printStudentName() + ' · Numbers of Magic' : '지필드 · Numbers of Magic')}</div>
  <div class="nm-w2-foot"><span class="nm-w2-foot-code">${esc(code || '')}</span></div>
</div>`;
}

/* band(2026-09-30): 나이대별 지면 — young(유아·초1~2)은 글 대신 말로 되짚는 "이야기해 보세요" 칸,
   글씨는 CSS(.nm-mzs-age-young .nm-mzs-*)가 키운다. mid·senior 는 "읽고 적어요" 줄. */
function w2HistoryPageHtml(items, code, fallbackUnits, fallbackTitle, band){
  const young = band === 'young';
  const comics = window.NM_COMICS || {};
  const labData = (window.NM_LABS && window.NM_LABS.byUnit) || {};
  const labList = (window.NM_LABS && window.NM_LABS.list) || [];
  let comic = null, comicUnit = '', comicThread = null;
  const labFiles = [];
  const addLabs = uid => {
    const v = labData[uid];
    (Array.isArray(v) ? v : (v ? [v] : [])).forEach(f => { if(labFiles.indexOf(f) < 0) labFiles.push(f); });
  };
  (items || []).forEach(it => {
    const info = resolveConceptUnit(it.thread, it.level);
    const uid = info && info.unitId;
    if(!uid) return;
    if(!comic && comics[uid] && (comics[uid].panels || []).length){
      comic = comics[uid]; comicUnit = uid; comicThread = info.thread;
    }
    addLabs(uid);
  });
  /* 과정의 마법 유닛으로 되돌아가기(2026-09-06) — 초등 스레드(AD5·SB4·NS1 …)는 threads.js 에
     unit 이 없어 resolveConceptUnit 이 null 이라 C4 는 만화 지면이 통째로 빠졌다. ws.html 이
     그 과정의 세션 magic 유닛 목록을 넘기면, 스레드로 못 찾았을 때만 그 중 만화가 있는 첫
     유닛을 싣는다(편지함 편집기는 이 인자를 안 넘기므로 그쪽 출력은 그대로). */
  if(!comic && Array.isArray(fallbackUnits)){
    for(const uid of fallbackUnits){
      if(comics[uid] && (comics[uid].panels || []).length){ comic = comics[uid]; comicUnit = uid; break; }
    }
    if(comic) addLabs(comicUnit);
  }
  if(!comic && !labFiles.length) return '';

  /* 실험실 블록은 <a>(PDF 링크 주석 — 휴대폰으로 열어 보는 부모가 바로 누른다) + 읽을 수 있는 주소 한 줄.
     이모지 아이콘은 인쇄에서 뺀다(흑백 프린터·글꼴 의존). */
  const labs = labFiles.slice(0, 2).map(f => {
    const meta = labList.find(l => l.file === f) || {};
    const url = APP_HOME_URL + f;
    return `
      <a class="nm-hist-lab" href="${esc(url)}">
        <div class="nm-hist-lab-qr">${qrSvg(url)}</div>
        <div class="nm-hist-lab-txt">
          <b>${esc(pickL(meta.name) || f)}</b>
          <span>${esc(pickL(meta.desc) || '')}</span>
          <i>${esc(url.replace(/^https?:\/\//,''))}</i>
        </div>
      </a>`;
  }).join('');

  /* 제목: 스레드에서 찾은 만화면 그 회차 이름, 과정의 마법 유닛에서 찾은 만화면 과정 제목
     (2026-09-07 — C4 는 스레드 유닛이 없어 제목 칸이 비어 나왔다). */
  const topicName = comicThread ? (pickL(comicThread.name) || '') : (pickL(comic && comic.title) || fallbackTitle || '');
  /* 매거진형 수학 이야기(2026-09-25, 원장 "이런 식으로 매거진 형으로 … 풀고 싶게" · "이렇게 디자인 둘 다").
     네 컷 만화를 그대로 두 컷 크게 보여 주고(이야기 카드), 네 컷은 "한눈에 읽기" 띠로, 유닛의 역사 문단·
     여는 물음·생각해 보기 물음을 한 장에 싣는다. 내용은 전부 유닛·만화 데이터 — 지면에서 새로 지어내지 않는다. */
  const u = comicUnit ? (window.NM_UNITS || {})[comicUnit] : null;
  const story = (u && u.discover && u.discover.story) || {};
  const hook = pickL(story.hook) || '';
  const history = pickL(story.history) || '';
  /* 개념 노트의 "생각해 보기"와 겹치지 않게 — 여기서는 읽은 것을 제 말로 적게 한다 */
  const open = comic ? lk('이 이야기에서 새로 안 것 한 가지를 적어 보세요.', 'Write one thing you learned from this story.', '写下你从这个故事里新知道的一件事。') : '';
  const mzTitle = (u && pickL(u.title)) || topicName;
  /* 3D 대표 그림이 있는 유닛은 두 컷 대신 그 그림(data/hero3d.js, 2026-09-26 원장 "실사 느낌 … 3d로").
     네 컷 띠는 그대로라 만화는 아래에서 읽힌다. */
  const hero = comicUnit && (window.NM_HERO3D || {})[comicUnit];
  const storyArt = hero
    ? `<div class="nm-mzs-story-art nm-mzs-hero"><img src="assets/hero3d/${esc(comicUnit)}.webp" alt="${esc(pickL(hero.alt) || '')}"></div>`
    : `<div class="nm-mzs-story-art">${comic ? comic.panels.slice(0, 2).map(pn => `<div>${pn.art || ''}</div>`).join('') : ''}</div>`;
  const storyCard = comic ? `<div class="nm-mzs-story">
    ${storyArt}
    <div class="nm-mzs-story-txt">
      <div class="nm-mzs-mini">${esc(lk('그때 이야기', 'Back then', '那时的故事'))}</div>
      ${u && u.subtitle ? `<h3>${esc(pickL(u.subtitle))}</h3>` : ''}
      <p>${esc(history || comic.panels.slice(0, 2).map(pn => pickL(pn.text) || '').join(' '))}</p>
    </div>
  </div>` : '';
  const strip = comic ? `<div class="nm-mzs-sec"><span>01—${String(Math.min(4, comic.panels.length)).padStart(2, '0')}</span>${esc(lk('네 컷으로 읽기', 'The story in four frames', '四格读故事'))}</div>
  <div class="nm-mzs-strip">${comic.panels.slice(0, 4).map((pn, i) => `
    <figure><div class="nm-mzs-strip-art">${pn.art || ''}</div><figcaption><i>${i + 1}</i>${esc(pickL(pn.text) || '')}</figcaption></figure>`).join('')}
  </div>` : '';
  const labsHtml = labs ? `<div class="nm-mzs-play">
    <div class="nm-mzs-mini">${esc(lk('PLAY · 손으로 움직여 보기', 'PLAY · Try it with your hands', 'PLAY · 动手试一试'))}</div>
    <div class="nm-hist-labs-body">${labs}</div>
  </div>` : '';
  const writeHtml = !comic ? '' : young ? `<div class="nm-mzs-write nm-mzs-talk">
    <div class="nm-mzs-mini">${esc(lk('이야기해 보세요', 'Tell the story', '说一说'))}</div>
    <h3>${esc(lk('그림을 보고 이야기를 다시 들려주세요. 가장 재미있던 장면은 어디예요?',
      'Look at the pictures and tell the story again. Which part did you like best?',
      '看着图把故事再讲一遍。你最喜欢哪一格？'))}</h3>
  </div>` : `<div class="nm-mzs-write">
    <div class="nm-mzs-mini">${esc(lk('읽고 적어요', 'Read and write', '读一读，写一写'))}</div>
    <h3>${esc(open)}</h3><div class="nm-mzs-lines"><i></i><i></i><i></i></div>
  </div>`;
  return `<div class="nm-w2-page nm-hist-page nm-mzs-page nm-mzs-age-${esc(band || 'mid')}">
  <div class="nm-mzs-band"><b>${esc(lk('수학 이야기', 'Math Story', '数学故事'))}</b><span>${esc(topicName && topicName !== mzTitle ? topicName : 'Numbers of Magic')}</span></div>
  <div class="nm-mzs-dash"></div>
  <h2 class="nm-mzs-title">${esc(mzTitle)}</h2>
  ${hook ? `<p class="nm-mzs-sub">${esc(hook)}</p>` : ''}
  ${storyCard}
  ${strip}
  ${labsHtml}
  ${writeHtml}
  <div class="nm-w2-foot"><span class="nm-w2-foot-code">${esc(code || '')}</span></div>
</div>`;
}

/* 주간 학습지(링크·PDF) 전용 표지 — ws.html 이 opts.cover 로 넘긴다(2026-09-06, 원장: "표지도 제대로").
   cv: {name, weekLabel, courseNum, courseTitle, k, cadence, code}. rounds: renderRoundPages 결과 배열. */
/* 주간 학습지 쪽 수 — 표지 1 + 회차 쪽 + 수학사 지면(있으면 1) + 정답지 1. 표지·발치 통산 번호가
   같은 값을 쓰도록 renderMixedSheet 와 weeklyCoverHtml 이 둘 다 이 함수를 부른다(2026-09-06).
   정답지가 여러 장이면 렌더링 뒤 실제 높이로 나눠 표지·발치의 총 쪽수를 보정한다. */
function w2PagesOf(r){ return (r.html.match(/class="nm-w2-page/g) || []).length; }
function weeklyPageCount(rounds, extra){
  extra = extra || {};
  let page = extra.series ? 2 : 1;
  rounds.forEach(r => { page += w2PagesOf(r); });
  /* history 는 참/거짓 또는 **지면 수**(수학사 + 종이 교구, 2026-09-08). */
  page += Number(extra.history) || 0;
  if(extra.answerKey !== false) page += 1;
  return page;
}
/* 주간 회차를 10분 안팎의 날짜별 묶음으로 안내한다. 페이지를 자르거나 문항을 바꾸지 않고,
   순서가 이어지는 회차 단위로 나누어 표지 목차와 각 문제 쪽에 같은 날짜를 표시한다. */
function assignStudyDays(rounds, requestedDays, countReading=false){
  const practice = rounds.filter(r => (r.problems || []).length > 0);
  if(!practice.length || !(requestedDays > 0)) return 0;
  const dayCount = Math.min(practice.length, Math.max(1, Math.floor(requestedDays)));
  const total = practice.reduce((n, r) => n + r.problems.length, 0);
  if(W2_C0){
    const prefix=[0];practice.forEach(r=>prefix.push(prefix.at(-1)+r.problems.length));
    let best=null;
    const visit=(cuts,start)=>{
      if(cuts.length===dayCount-1){
        const ends=[0,...cuts,practice.length],loads=ends.slice(1).map((end,i)=>prefix[end]-prefix[ends[i]]);
        const score=[Math.max(...loads),Math.max(...loads)-Math.min(...loads),loads.reduce((a,n)=>a+(n-total/dayCount)**2,0)];
        if(!best||score.some((x,i)=>x<best.score[i]&&score.slice(0,i).every((y,j)=>y===best.score[j])))best={cuts:ends,score};return;
      }
      for(let i=start;i<=practice.length-(dayCount-1-cuts.length);i++)visit(cuts.concat(i),i+1);
    };visit([],1);
    let index=0,day=1;
    for(const r of rounds){if(r.problems?.length){while(index>=best.cuts[day])day++;r.studyDays=[day];index++;}else r.studyDays=[Math.min(day,dayCount)];}
    return dayCount;
  }
  // Split only at printed page boundaries, so a question/diagram stays whole.
  const pages=[];
  rounds.forEach(r=>{
    const holder=document.createElement('template');holder.innerHTML=r.html||'';
    r.pageStudyDays=[];
    [...holder.content.querySelectorAll('.nm-w2-page')].forEach((el,i)=>{
      const n=el.querySelectorAll('.nm-w2-item').length;
      pages.push({round:r,index:i,n});
    });
  });
  const units=pages.filter(p=>p.n>0),days=Math.min(units.length,Math.max(1,Math.floor(requestedDays)));
  if(!days)return 0;
  // Allow time for reading and worked examples. Keep each run of teaching
  // pages with its first exercise page. Only the balancing weight changes.
  const prefix=[0];let reading=0;
  pages.forEach(p=>{
    if(!p.n){if(countReading)reading+=2;return;}
    prefix.push(prefix.at(-1)+p.n+reading);reading=0;
  });
  prefix[prefix.length-1]+=reading;
  const target=prefix.at(-1)/days,dp=Array.from({length:days+1},()=>Array(units.length+1).fill(null));
  dp[0][0]={max:0,sq:0,cuts:[]};
  for(let d=1;d<=days;d++)for(let end=d;end<=units.length;end++)for(let from=d-1;from<end;from++){
    const prev=dp[d-1][from];if(!prev)continue;
    const load=prefix[end]-prefix[from],candidate={max:Math.max(prev.max,load),sq:prev.sq+(load-target)**2,cuts:prev.cuts.concat(end)};
    const best=dp[d][end];if(!best||candidate.max<best.max||candidate.max===best.max&&candidate.sq<best.sq)dp[d][end]=candidate;
  }
  const cuts=dp[days][units.length].cuts;let d=1;
  units.forEach((p,i)=>{while(i>=cuts[d-1])d++;p.day=d;});
  // A concept/example page follows the day of its next practice page.
  let nextDay=days;
  for(let i=pages.length-1;i>=0;i--){if(pages[i].day)nextDay=pages[i].day;else pages[i].day=nextDay;}
  for(const p of pages)p.round.pageStudyDays[p.index]=p.day;
  for(const r of rounds)r.studyDays=[...new Set(r.pageStudyDays)].sort((a,b)=>a-b);
  return days;
}
/* extra: {history:bool, answerKey:bool} — 표지 뒤에 실제로 붙는 지면을 표지가 안다(2026-09-06).
   전에는 회차만 세어 "7 PAGES"라 적고 실제 PDF 는 9쪽이었다(수학사·정답지 누락).
   문장제 회차가 빠진 사실은 표지에 적지 않는다(2026-09-07) — 학부모에게 가는 표지에 태그라인의 약속과
   "없어요"가 한 장에 실렸고 '문장으로 바꿀 수 없는 유형'은 내부 용어다. 운영자용 신호는
   renderMixedSheet 의 console.warn + 시트의 data-nm-dropped-word 로 간다. */
function linkHighContents(sheet){
  const toc=sheet.querySelector('.nm-cvw');
  if(!toc)return;
  toc.id='nm-study-contents';
  const days=new Map();
  for(const page of sheet.children){
    const num=parseInt(page.querySelector('.nm-w2-pg')?.textContent,10);
    if(!num)continue;
    page.id='nm-study-page-'+num;
    const blocks=[...page.children].filter(e=>!e.matches('.nm-w2-head,.nm-w2-foot,.nm-w2-wm'));
    if(blocks.length===1&&blocks[0].matches('.nm-w2-guide'))page.classList.add('nm-high-guided-only');
    if(blocks.length===2&&blocks[0].matches('.nm-w2-function-concept')&&blocks[1].matches('.nm-w2-example'))page.classList.add('nm-high-graph-example');
    const day=page.querySelector('.nm-w2-study-day')?.textContent;
    if(!day)continue;
    if(!days.has(day))days.set(day,{from:num,n:0});
    const plan=days.get(day);plan.to=num;plan.n+=page.querySelectorAll('.nm-w2-item').length;
    page.querySelector('.nm-w2-pg').insertAdjacentHTML('afterend','<a class="nm-high-return" href="#nm-study-contents">목차로</a>');
  }
  const guide=toc.querySelector('.nm-series-mentor p');
  if(guide)guide.textContent='개념과 예제를 읽고, 풀이의 빈칸을 채운 뒤 혼자 풀어 보세요.';
  const table=toc.querySelector('.nm-cvw-toc');
  if(days.size)table.insertAdjacentHTML('beforebegin',`<nav class="nm-high-days" aria-label="일차별 시작 쪽">${Array.from(days,([day,{from,to,n}])=>`<a href="#nm-study-page-${from}">${esc(day)}<small>${from}–${to}쪽 · ${n}문항</small></a>`).join('')}</nav>`);
  for(const row of table.tBodies[0].rows){
    const num=parseInt(row.cells[4].textContent,10);
    if(!num||!sheet.querySelector('#nm-study-page-'+num))continue;
    const cell=row.cells[2];
    cell.innerHTML=`<a href="#nm-study-page-${num}">${esc(cell.textContent)}</a>`;
  }
  // The worksheet preview is zoomed; subtract the sticky toolbar in screen pixels.
  sheet.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#nm-study-"]');
    const target=a&&sheet.querySelector(a.getAttribute('href'));
    if(!target)return;
    event.preventDefault();
    target.tabIndex=-1;target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
    const bar=document.querySelector('.ws-bar');
    if(bar)window.scrollBy(0,-bar.getBoundingClientRect().height-4);
  });
}
function studyPlanSummary(cover,totalCount){
  if(cover.studyDays<=1 || !cover.studyDays)return '';
  const days=cover.studyDays;
  let label=lk(`하루 약 ${Math.round(totalCount/days)}문항씩 · ${days}일 학습`,
    `About ${Math.round(totalCount/days)} problems a day · ${days} days`,
    `每天约${Math.round(totalCount/days)}题 · 共${days}天`);
  if(cover.compactHigh){
    label=lk(`${days}일 학습 · 연습 ${totalCount}문항`, `${days} days · ${totalCount} practice problems`, `${days}天 · ${totalCount}道练习题`);
    if(!cover.corePractice && cover.lessonMinutes>0){
      label+=' · '+lk(`예상 ${cover.lessonMinutes}분`, `About ${cover.lessonMinutes} min`, `约${cover.lessonMinutes}分钟`);
    }
  }
  return `<p class="nm-cvw-daily">${esc(label)}</p>`;
}
function weeklyCoverHtml(cv, rounds, totalCount, extra){
  extra = extra || {};
  let page = extra.series ? 3 : 2; // 시리즈 표지 + 주간 학습 안내
  const dayLabel = day => day ? lk(`${day}일차`, `Day ${day}`, `第${day}天`) : '';
  const pTxt = (from, to) => `${from === to ? from : from + '–' + to}${esc(lk('쪽','p.','页'))}`;
  const contents=[];
  rounds.forEach(r=>{
    const previous=contents[contents.length-1];
    const topic=cv.compactHigh && pickL(window.NM_UNITS?.[r.__magic?.item.magicUnit||window.NM_THREADS?.[r.thread]?.unit]?.title);
    if(cv.compactHigh && r.sourceSession && previous && previous.sourceSession===r.sourceSession){
      if(topic&&!previous.topics.includes(topic))previous.topics.push(topic);
      previous.html+=r.html;previous.problems.push(...r.problems);
      previous.studyDays.push(...r.studyDays||[]);
    }else contents.push({...r,topics:topic?[topic]:[],problems:r.problems.slice(),studyDays:(r.studyDays||[]).slice(),
      thName:cv.compactHigh?(r.sessionLabel||r.thName):r.thName});
  });
  /* 종이 교구가 첫 지면이다(2026-11-10) — 회차 쪽 번호는 그 뒤부터 센다. */
  let paperRow = '';
  if(extra.paper){
    page += extra.paperAlign || 0;
    paperRow = `<tr><td class="nm-cvw-day"></td><td class="nm-cvw-no"></td><td class="nm-cvw-name">${esc(lk('먼저, 이번 주 종이 교구','First: this week\'s paper tool','先看本周纸教具'))}</td><td></td><td>${pTxt(page, page)}</td><td></td></tr>`;
    page += 2; // cut-out front and its intentionally blank reverse
  }else if(extra.paperNote){
    paperRow = `<tr><td class="nm-cvw-day"></td><td class="nm-cvw-no"></td><td class="nm-cvw-name">${esc(lk('교구 봉투에서 꺼내요','Take out of your tool envelope','从教具袋里取出'))} · ${esc(extra.paperNote)}</td><td></td><td></td><td></td></tr>`;
  }
  const rows = contents.map((r, i) => {
    if(cv.compactHigh && examLang()==='ko'){
      const check=r.__redo?.item.noTeach && /점검/.test(r.__redo.item.topicName||'');
      if(check)r.thName='과정 점검';
      else if(r.topics.length){
        const count=contents.length<8?2:1;
        r.thName=r.topics.slice(0,count).join(' · ')+(r.topics.length>count?` 외 ${r.topics.length-count}개`:'');
      }else if(/^학습 /.test(r.thName))r.thName=r.__redo?.item.topicName||'복습';
    }
    const n = r.problems.length, from = page, to = page + w2PagesOf(r) - 1; page = to + 1;
    const ds = (r.studyDays || []).filter((d, j, a) => a.indexOf(d) === j);
    const days = ds.length ? (ds.length === 1 ? dayLabel(ds[0]) : `${dayLabel(ds[0])}–${dayLabel(ds[ds.length-1])}`) : '';
    return `<tr><td class="nm-cvw-day">${days ? `<span class="nm-cvw-day-tag">${esc(days)}</span>` : ''}</td><td class="nm-cvw-no">${i+1}</td><td class="nm-cvw-name">${esc(r.thName)}</td>
      <td>${n ? n+esc(lk('문항','','题')) : r.magic ? esc(lk('활동','Activity','活动')) : ''}</td><td>${pTxt(from, to)}</td><td class="nm-cvw-chk">☐</td></tr>`;
  });
  /* 수학사·정답지는 번호·완료 칸 없이 — 푸는 지면이 아니라서 */
  if(extra.history){
    rows.push(`<tr><td class="nm-cvw-day"></td><td class="nm-cvw-no"></td><td class="nm-cvw-name">${esc(extra.historyLabel || lk('수학사 이야기','Math history','数学史小故事'))}</td><td></td><td>${pTxt(page, page)}</td><td></td></tr>`);
    page++;
  }
  if(extra.magazine){
    rows.push(`<tr><td class="nm-cvw-day"></td><td class="nm-cvw-no"></td><td class="nm-cvw-name">${esc(lk('매거진 읽을거리','Magazine read','杂志阅读'))}</td><td></td><td>${pTxt(page, page)}</td><td></td></tr>`);
    page++;
  }
  if(paperRow) rows.unshift(paperRow);
  if(extra.answerKey !== false){
    rows.push(`<tr><td class="nm-cvw-day"></td><td class="nm-cvw-no"></td><td class="nm-cvw-name">${esc(lk('정답지','Answer key','答案'))}</td><td></td><td data-nm-cover-key-pages>${pTxt(page, page)}</td><td></td></tr>`);
    page++;
  }
  const totalPages = page - 1;
  const kTxt = cv.cadence === 'w2' && !cv.highWholeWeek ? lk(` · ${cv.k||1}회차`, ` · session ${cv.k||1}`, ` · 第${cv.k||1}次`) : '';
  const studentTag = cv.name ? ` · ${esc(cv.name)}` : '';
  const magazineC4 = +cv.courseNum === 4 && examLang() === 'ko';
  return `<div class="nm-print-cover nm-cvw${rows.length >= 16 ? ' nm-cvw-dense nm-cvw-dense2' : rows.length >= 9 ? ' nm-cvw-dense' : ''}${magazineC4 ? ' nm-cvw-magazine-c4' : ''}">
  <div class="nm-cv-brand"><span>${worksheetBrandHtml()}</span><strong>NUMBERS <i>of</i> MAGIC${studentTag}</strong></div>
  <div class="nm-cvw-hero">
    ${magazineC4 ? '<div class="nm-cvw-cover-teaser"><b>이번 호의 질문</b>같은 수가 두 묶음이면 어떻게 셀까요?</div><img class="nm-cvw-cover-character" src="assets/characters/docssam.png" alt="">' : ''}
    <p class="nm-cv-kicker">${esc(lk('주간 학습지','WEEKLY WORKSHEET','每周学习单'))} · ${esc(cv.weekLabel||'')}${kTxt}${cv.stage ? ' · ' + esc(cv.stage) : ''}${cv.amount != null && cv.amount !== 1 ? ' · ' + esc(cv.amountLabel || `${cv.amount}×`) : ''}</p>
    <h1 class="nm-cvw-title">Numbers <i>of</i> Magic</h1>
    <p class="nm-cvw-tagline">${esc(cv.middleExtension?lk(
      (cv.extensionGrades||[]).map(g=>'중'+g).join('·')+' 선택 심화 12묶음 · 표준 6주 · 기본 포함 총 16주',
      (cv.extensionGrades||[]).map(g=>'Grade '+(+g+6)).join(' / ')+' optional extension · 12 bundles · 6 standard weeks · 16 weeks including core',
      (cv.extensionGrades||[]).map(g=>'初'+g).join('·')+'选学进阶12组 · 标准6周 · 含基础共16周')
      :cv.compactMiddle?lk('중등 연산 · 같은 20묶음, 주 1회 20주 · 주 2회 10주','Middle school arithmetic · the same 20 bundles, 20 weeks at once a week or 10 at twice','初中运算 · 相同20组，每周一次20周，每周两次10周'):cv.compactHigh?lk('주 2회, 12주에 이어 가는 고등 연산','High school arithmetic over 12 weeks at two lessons a week','每周两课，12周高中运算'):lk('하루 20문항으로 연산 공부','Arithmetic practice, 20 problems a day','每天20题，练习计算'))}</p>
    <div class="nm-cv-rule"></div>
    <p class="nm-cvw-course">${cv.name ? `<b>${esc(cv.name)}</b> · ` : ''}${cv.courseNum ? esc(lk(`과정 ${cv.courseNum}`, `Course ${cv.courseNum}`, `课程 ${cv.courseNum}`)) + ' · ' : ''}${esc(cv.courseTitle||'')}</p>
  </div>
  ${studyPlanSummary(cv,totalCount)}
  <table class="nm-cvw-toc">
    <thead><tr><th>${esc(lk('하루','Day','天'))}</th><th></th><th>${esc(lk('유형','Type','题型'))}</th><th>${esc(lk('문항','Items','题数'))}</th><th>${esc(lk('쪽','Page','页'))}</th><th>${esc(lk('완료','Done','完成'))}</th></tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table>
  <div class="nm-cv-meta">
    <div><span>${esc(lk('푼 날짜','Date','日期'))}</span><i></i></div>
    <div class="nm-cv-meta-total"><span>${esc(lk('점수','Score','得分'))}</span><i></i><b>/ ${totalCount||''}</b></div>
    <div><span>${esc(lk('확인','Checked','确认'))}</span><i></i></div>
  </div>
  <div class="nm-cvw-foot">
    <a class="nm-cvw-qr" href="${esc(APP_HOME_URL)}">
      <div class="nm-cvw-qr-img">${qrSvg(APP_HOME_URL)}</div>
      <div class="nm-cvw-qr-txt">
        <b>${esc(lk('추가 학습을 원하면 언제든 홈페이지에 접속하세요','Want more practice? Visit the site any time','想加练？随时访问主页'))}</b>
        <span>${esc(lk('QR을 찍으면 Numbers of Magic이 열려요 — 화면에서 풀고, 새 학습지를 뽑고, 진도를 볼 수 있어요.',
          'Scan to open Numbers of Magic — solve on screen, print new worksheets, see progress.',
          '扫码打开 Numbers of Magic——在线做题、打印新学习单、查看进度。'))}</span>
        <i>${esc(APP_HOME_URL.replace(/^https?:\/\//,''))}</i>
      </div>
    </a>
    <div class="nm-cvw-foot-r">
      <b data-nm-cover-total>${esc(lk(`문제 ${totalCount||''}문항 · 총 ${totalPages}쪽`, `${totalCount||''} QUESTIONS · ${totalPages} PAGES`, `${totalCount||''}题 · 共${totalPages}页`))}</b>
      <span>${coverFooterBrand()}</span>
      <i>${esc(cv.code||'')}</i>
    </div>
  </div>
</div>`;
}

/* 학습지 머리글의 이름·날짜·점수 칸. 세 곳(단일 인쇄·혼합 인쇄·혼합 표지 다음
   첫 장)이 같은 마크업을 손으로 세 번 적고 있어서, 언어를 넣으며 하나로 묶었다.
   count가 없으면 점수 칸을 뺀다(혼합 학습지의 봉투 머리글이 그렇다). */
function printMetaFieldsHtml(count){
  const line = (label, w) => `<span>${esc(label)}: `
    + `<span style="display:inline-block;width:${w}px;border-bottom:1px solid #000">&nbsp;</span></span>`;
  return line(lk('이름','Name','姓名'), 120)
    + '\n    ' + line(lk('날짜','Date','日期'), 100)
    + (count == null ? '' : '\n    ' + `<span>${esc(lk('점수','Score','得分'))}: `
        + `<span style="display:inline-block;width:60px;border-bottom:1px solid #000">&nbsp;</span> / ${count}</span>`);
}
/* 정답지 제목 — 한국어는 예전 그대로 "정답지 / Answer Key"를 지킨다(인쇄물이 바뀌지
   않아야 한다). 영어는 겹말이 되므로 한 번만, 중국어는 그 나라 말로 적는다. */
function answerKeyTitle(){ return lk('정답지 / Answer Key', 'Answer Key', '答案'); }

/* 원형 번호 ①②③... */
function circled(n){
  if(n>=1&&n<=20) return String.fromCharCode(0x245F+n);
  if(n>=21&&n<=35) return String.fromCharCode(0x3250+n-20);
  return '('+n+')';
}

/* 인쇄용 문제·정답 그리드를 채운다 — renderPrint·renderPrintMulti·(예전엔 따로
   있던) 그리드 학습지 인쇄가 전부 이거 하나만 쓴다(2026-08-28 통합). 세로셈
   가능("34+12=□" 형태, parseVert)이면 세로 알고리즘 박스로, 문장제는 문장+빈칸,
   그 외엔 인라인 수식. 번호는 circled() 원문자로 통일.

   통합 전 두 경로의 실제 차이(재검증으로 확인, 2026-08-28):
   그리드 학습지는 세로셈을 그렸고 그 CSS는 styles.css에 있었다 — "CSS가 없었다"는
   기록은 틀렸다. drill.html이 styles.css를 안 읽어서 거기서만 안 꾸며졌던 것이다.
   진짜 차이는 renderPrint가 세로셈을 아예 몰랐다는 것(늘 인라인 수식)과 열 수(2 vs 4).
   통합 후에는 styles.css의 그 한 벌이 오히려 이름만 겹친 채 살아남아 메인 앱에서
   세로셈을 늘려 놓았으므로 제거했다(styles.css 인쇄 절 주석 참조). */
/* 모으기·가르기(수 묶음, number bond)를 쓰는 스레드.
   NS2=가르기·모으기, NS3=보수 5·10 — 둘 다 교과서가 "전체 하나 · 부분 둘" 그림으로
   가르치는 개념이다. 생성기는 화면용으로 widget:'cubes'를 주지만 인쇄는 tex만 써
   왔고, 그 tex는 `2 + □ = 4` 같은 등식이라 인쇄물이 그냥 한 자리 덧셈뺄셈과
   구별이 안 됐다(2026-08-28 원장 지적). 인쇄에서는 등식 대신 묶음 그림을 그린다.
   ※ cubes.moveTo로 판별하면 안 된다 — 덧셈·뺄셈 생성기도 그 필드를 쓴다. */
const BOND_THREADS = { NS2:1, NS3:1 };

/* 연령대 — 같은 학습지를 6세와 중학생에게 같은 크기로 뽑아 주면 안 된다는
   원장 지시(2026-08-28). 학년 정보가 있으면 그걸 쓰고(메인 앱 학년별 경로),
   없으면(문제은행 등) 수식 길이와 다루는 수의 크기로 추정한다.
   young=초1~2 · mid=초3~4 · senior=초5 이상. 글자 크기와 열 수가 달라진다. */
/* 학교 급(초·중·고) — 머리띠·개념 카드·틀의 색이 급을 따라간다(원장이 준 참고 학습지, 2026-09-18:
   초등 노랑 · 중등 파랑 · 고등 초록). 스레드의 유닛 접두(M-·H-)와 유닛 tier로 정한다. */
const SCHOOL_TIER_OF_COURSE = { middle1:'mid', middle2:'mid', middle3:'mid', algebra:'high', calculus1:'high', highmath1:'high', highmath2:'high' };
function schoolTierOf(threadId){
  /* 회차 항목(item)이 오면 과정이 정한 급을 우선 */
  if(threadId && typeof threadId === 'object'){ if(threadId.schoolTier) return threadId.schoolTier; threadId = threadId.thread; }
  // drill/ws에서는 유닛 카드를 싣지 않는다. 알려진 중등을 유닛 미로딩 때문에 고등으로 바꾸지 않는다.
  if((window.NM_MIDDLE_CONCEPTS || {})[threadId]) return 'mid';
  const th = (window.NM_THREADS||{})[threadId||''] || {};
  const unit = String(th.unit||'');
  if(/^H-/.test(unit)) return 'high';
  if(/^M-/.test(unit)){
    const u = (window.NM_UNITS||{})[unit];
    return /^middle/.test((u && u.tier) || '') ? 'mid' : 'high';
  }
  if(/^MD/.test(threadId||'')) return 'mid';
  return 'elem';
}
function schoolTierClass(threadId){ return ' nm-print-school-' + schoolTierOf(threadId); }
function printAgeBand(config, problems){
  // Fractions keep mathematical typography even for a young accelerated learner.
  if((problems||[]).some(p=>/\\(?:[dt]?frac|sqrt)/.test(p.tex||'')))return 'senior';
  /* 유아·1학년 과정(C0~C2)은 회차마다 글씨 밴드를 따로 고르지 않고 늘 큰 글씨(2026-11-22, 원장 「1학년도 같이 키워」) */
  if(config && config.writeBig) return 'young';
  const g = config && config.grade;
  if(g){
    /* '1'~'12' 또는 '3A' 같은 학기 키 — 앞 숫자를 수로 읽는다('10'을 정규식 /^[12]/ 로 보면
       고1이 저학년이 되던 버그, 2026-09-18) */
    const n = parseInt(String(g), 10);
    if(n <= 2) return 'young';
    if(n <= 4) return 'mid';
    return 'senior';
  }
  let longest = 0, maxNum = 0, anyWord = false;
  (problems||[]).forEach(p => {
    const t = String(p.tex||'');
    if(p.word){
      /* 문장제는 식 길이가 아니라 수의 크기로 본다 — 전엔 문장제면 무조건 senior 가 되어
         초1 나눗셈 이야기가 가장 작은 글씨로 나갔다(2026-09-17). */
      anyWord = true;
      const src = t || (p.word && (p.word.ko || p.word.en) ) || '';
      (String(src).match(/\d+/g)||[]).forEach(d => { maxNum = Math.max(maxNum, +d); });
      return;
    }
    longest = Math.max(longest, t.length);
    (t.match(/\d+/g)||[]).forEach(d => { maxNum = Math.max(maxNum, +d); });
  });
  if(anyWord){
    if(maxNum <= 100)  return 'young';
    if(maxNum <= 1000) return 'mid';
    return 'senior';
  }
  if(longest <= 26 && maxNum <= 20)   return 'young';
  if(longest <= 40 && maxNum <= 1000) return 'mid';
  return 'senior';
}

/* ============================================================
   자릿값 색 힌트 (2026-09-16) — app/place-color.js 의 규칙을 학습지에도
   원장 지시: "어린 아이들은 자릿수의 개념이 없어서 몇 문제는 같은 색으로 힌트를
   주는 거야. 십의 자리끼리는 같은 색을 한다든지 … 그래서 학습지도 이런 스킬이
   들어가야 돼."
   ── 어디에 칠하나 ──
   ① 가로식(tex) — `\color{}`를 tex에 넣는다. KaTeX가 없어도 texToPlain이
      \color를 벗겨 내므로 글자가 깨지지 않는다.
   ② 세로셈(.nm-print-vp) — 여기가 자릿값의 본진이다. 위아래 수가 자리로 줄 맞춰
      서는 자리라 색이 가장 크게 듣는다. tex가 아니라 낱낱의 문자열이므로
      spanDigits()로 <span>을 입힌다.
   ── 얼마나 칠하나 ──
   "몇 문제는"이다. 세 문제에 하나만 — 전부 칠하면 색이 배경이 되어 힌트가 아니다.
   세는 것은 문항 번호가 아니라 **칠할 수 있는 문항**이다(앱과 같은 이유:
   번호로 세면 그 자리가 한 자리 덧셈일 때 힌트가 통째로 날아간다).
   ── 누구에게 ──
   printAgeBand가 young·mid(초1~4)일 때만. senior는 자릿수 개념이 이미 있다.
   ── 흑백 인쇄 ──
   색은 명도까지 다르게 골라 뒀다(place-color.js). 회색으로 바뀌어도 자리마다
   회색 값이 달라 구분이 남는다.
   ============================================================ */
let pvSeen = 0;           /* 회차마다 0으로 — 칠할 수 있는 문항을 센다 */
let pvOnPage = false;     /* 이 쪽에 색을 쓴 문항이 있나(범례를 그릴지) */

/* 힌트를 줄지는 **문제의 난이도가 아니라 아이의 학년**으로 정한다.
   printAgeBand는 문항에서 난이도를 되짚는 값이라 여기 쓰면 두 가지가 어긋난다:
   ① 초1이 쉬운 학습지를 풀면 young이지만 초5가 같은 걸 풀어도 young이 된다
   ② printAgeBand는 회차를 다 만든 뒤에야 나오는데 색은 만들면서 넣어야 한다.
   앱이 저장한 현재 계정의 학령(NM_STATE_KEY.schoolAge.entryYear)을 그대로 읽는다 — 기준은
   앱과 같은 24개월(초3 3월) 미만. 학년을 모르면 켜지 않는다(모르면서 칠하면
   중고등 학습지에 색이 들어간다). ws.html은 window.NM_PV_HINT로 덮어쓸 수 있다. */
function pvGradeWantsHint(){
  if(typeof window.NM_PV_HINT === 'boolean') return window.NM_PV_HINT;
  try{
    const st = JSON.parse(localStorage.getItem(window.NM_STATE_KEY||NM_LANG_KEY) || 'null');
    const ey = st && st.schoolAge && st.schoolAge.entryYear;
    if(!ey) return false;
    const d = new Date();
    const ay = (d.getMonth() + 1) >= 3 ? d.getFullYear() : d.getFullYear() - 1;
    const months = (ay - ey) * 12 + ((d.getMonth() + 1) - 3 + 12) % 12;
    return months < 24;
  }catch(e){ return false; }
}
function pvOn(){
  return !!window.NM_PLACE_COLOR && pvGradeWantsHint();
}
/* 이 문항에 색을 줄 차례인가 — 줄 차례면 true를 돌려주고 카운터를 올린다.
   eligible이 아니면 카운터를 올리지 않는다(세는 대상이 아니다). */
let pvPlaceOnPage = false;
let pvPairOnPage = 0;     /* 이 쪽에 짝 색(창의 회차)을 쓴 쌍의 최대 수 — 범례 "같은 색 = 짝꿍" */
function pvTake(canTint){
  if(!pvOn() || !canTint) return false;
  const take = (pvSeen % 3) === 0;
  pvSeen++;
  if(take) pvOnPage = true;
  return take;
}
/* 세로셈 두 수에 색을 줄 수 있나 — 정수이고 한쪽이라도 두 자리 이상, 네 자리까지 */
function pvVertOk(a, b){
  const A = String(a == null ? '' : a), B = String(b == null ? '' : b);
  if(!/^\d+$/.test(A) || !/^\d+$/.test(B)) return false;
  const m = Math.max(A.length, B.length);
  return m >= 2 && m <= (window.NM_PLACE_COLOR ? window.NM_PLACE_COLOR.MAX_PLACES : 4);
}
/* 범례 — 학습지 쪽에 한 줄. 앱과 같은 마크업(.nm-pv-legend)을 쓴다. */
function pvLegendHtml(places){
  if(!window.NM_PLACE_COLOR) return '';
  return window.NM_PLACE_COLOR.legendHtml(examLang(), places || 2);
}

/* ── 십진블록(base10) · 수직선 점프(numline) 인쇄 도형 ─────────────
   레벨 이름이 "십진블록 읽기"·"십진블록 더하기"·"수직선 점프"인데 인쇄물엔
   `600 + 50 + 3 = □`, `61 + 9 = □` 같은 등식만 찍혀 그림이 통째로 빠져
   있었다(2026-08-28). AD3L4는 특히 AD3L2(그냥 두 자리+한 자리)와 인쇄물이
   구별되지 않았다. 생성기가 이미 base10·numline 페이로드를 주므로 그걸 그린다.
   흑백 프린터를 전제로 색 없이 선만 쓴다. */

/* 백판(10×10) · 십막대(1×10) · 낱개(1×1) — 격자선은 path 하나로 모아 그린다. */
function b10FlatSvg(){
  let d = '';
  for(let i=1;i<=9;i++) d += `M${i} 0V10M0 ${i}H10`;
  return `<svg class="nm-b10-flat" viewBox="0 0 10 10"><rect x="0" y="0" width="10" height="10"/><path d="${d}"/></svg>`;
}
function b10RodSvg(){
  let d = '';
  for(let i=1;i<=9;i++) d += `M0 ${i}H1`;
  return `<svg class="nm-b10-rod" viewBox="0 0 1 10"><rect x="0" y="0" width="1" height="10"/><path d="${d}"/></svg>`;
}
function b10OneSvg(){
  return `<svg class="nm-b10-one" viewBox="0 0 1 1"><rect x="0" y="0" width="1" height="1"/></svg>`;
}
/* 자리별로 묶어 낸다 — 백판 덩어리 · 십막대 덩어리 · 낱개 덩어리.
   묶지 않고 죽 늘어놓으면 십막대가 서로 붙어 백판처럼 보여 개수를 셀 수 없다
   (첫 시안에서 실제로 그랬다). 낱개는 5개씩 줄바꿈해 세기 쉽게 둔다. */
function b10GroupHtml(h, tens, ones){
  const den = (cls, n, svg) => {
    if(!n) return '';
    let s = '';
    for(let i=0;i<n;i++) s += svg();
    return `<span class="nm-b10-den ${cls}">${s}</span>`;
  };
  return `<span class="nm-b10-group">`
    + den('nm-b10-h', h||0, b10FlatSvg)
    + den('nm-b10-t', tens||0, b10RodSvg)
    + den('nm-b10-o', ones||0, b10OneSvg)
    + `</span>`;
}
function base10Html(b){
  if(!b) return '';
  if(b.mode === 'add'){
    return `<div class="nm-b10">${b10GroupHtml(b.a.h, b.a.tens, b.a.ones)}`
      + `<span class="nm-b10-op">+</span>${b10GroupHtml(b.b.h, b.b.tens, b.b.ones)}`
      + `<span class="nm-b10-op">=</span><span class="nm-b10-blank"></span></div>`;
  }
  return `<div class="nm-b10">${b10GroupHtml(b.h, b.tens, b.ones)}`
    + `<span class="nm-b10-op">=</span><span class="nm-b10-blank"></span></div>`;
}
function concreteTeachingHtml(p,solved,threadId){
  const c0Beads=W2_C0&&window.NM_C0_CONCRETE&&NM_C0_CONCRETE.html(p,solved,threadId,examLang());
  if(c0Beads)return c0Beads;
  if(p.base10){
    const key=`<div class="nm-b10-key"><span>${b10OneSvg()} 1</span><span>${b10RodSvg()} 10</span><span>${b10FlatSvg()} 100</span></div>`;
    let h=base10Html(p.base10);
    if(solved)h=h.replace('<span class="nm-b10-blank"></span>',`<span class="nm-b10-blank nm-teach-solved">${esc(p.answer)}</span>`);
    return `<div class="nm-concrete-teach" data-concrete="base10">${key}${h}</div>`;
  }
  if(p.numline)return `<div class="nm-concrete-teach" data-concrete="numline">${numlineSvg(solved?{...p.numline,blank:-1}:p.numline)}</div>`;
  if(BOND_THREADS[threadId]&&p.cubes&&Number.isFinite(p.cubes.moveTo)){
    let svg=bondSvg(p.cubes.moveTo,p.cubes.moveTo-p.answer);
    if(solved)svg=svg.replace('</svg>',`<text x="126" y="88" text-anchor="middle" dominant-baseline="central" fill="#2f6b4a">${esc(p.answer)}</text></svg>`);
    const equation=solved&&threadId==='NS3'&&!W2_C0&&p.tex
      ? `<div class="nm-w2-tex" data-tex="${esc(texDisplay(texSubstituteAnswer(p.tex,p.answer)))}"></div>` : '';
    return `<div class="nm-concrete-teach" data-concrete="bond">${svg}${equation}</div>`;
  }
  return '';
}

/* 수직선 뛰어 세기 — 기준선·방향 화살표·같은 간격의 눈금을 먼저 그리고,
   눈금 사이의 뛰는 자취는 채우지 않은 곡선으로 표시한다. */
function numlineSvg(nl){
  if(!nl || !Array.isArray(nl.seq) || nl.seq.length < 2) return '';
  const n = nl.seq.length;
  const L = 16, R = 244, Y = 62;
  const x = i => L + (R - L) * i / (n - 1);
  let s = `<line class="nm-jump-nl-axis" x1="7" y1="${Y}" x2="253" y2="${Y}"/>`
    + `<path class="nm-jump-nl-tip" d="M253 ${Y}l-7 -4v8z"/>`;
  for(let i=0;i<n;i++){
    const xi = x(i);
    s += `<line class="nm-jump-nl-tick" x1="${xi}" y1="${Y-6}" x2="${xi}" y2="${Y+6}"/>`;
    if(i === nl.blank){
      s += `<rect class="nm-jump-nl-blank" x="${xi-13}" y="${Y+11}" width="26" height="20"/>`;
    } else {
      s += `<text x="${xi}" y="${Y+27}" text-anchor="middle">${esc(String(nl.seq[i]))}</text>`;
    }
    if(i < n-1){
      const xm = (xi + x(i+1)) / 2;
      s += `<path class="nm-jump-nl-hop" d="M${xi} ${Y-8} Q ${xm} ${Y-39} ${x(i+1)} ${Y-8}"/>`;
      if(i === 0){
        s += `<text class="nm-jump-nl-step" x="${xm}" y="${Y-31}" text-anchor="middle">+${esc(String(nl.step))}</text>`;
      }
    }
  }
  return `<svg class="nm-jump-nl" viewBox="0 0 260 98" role="img" aria-label="${esc(lk('수직선에서 뛰어 세기','Hopping on a number line','在数轴上跳着数'))}">${s}</svg>`;
}

/* ── 좌표평면(graph) 인쇄 그림 (2026-09-21) ────────────────────────
   원장 "그래프는 정확히 모눈에 좌표평면 그려줘". 처음 판은 상자 크기를 고정하고 범위를
   거기 욱여넣어서 **한 칸이 정사각형이 아니었다** — 가로 13.2px · 세로 8.5px(1.55:1).
   기울기는 "오른쪽 한 칸에 위로 몇 칸"인데 칸이 옆으로 길쭉하면 그 감각 자체가 어긋난다.
   그래서 이제 **한 칸의 크기를 고정하고 상자가 범위를 따라 자란다**(진짜 모눈종이처럼).
   화면 위젯(widgets.js)도 같은 geometry 를 쓴다 — 함수 하나를 둘이 나눠 쓴다.
   p.graph = {kind, m,b | a,p,q | k, pts, xr, yr} — 생성기가 주는 그대로. */
const GP_CELL_MM = 2.8;     /* 인쇄 한 칸의 실제 크기(mm) — 모눈종이 감각의 기준 */
function graphGeom(g, cell, pad){
  const xr = (g && g.xr) || [-6,6], yr = (g && g.yr) || [-6,6];
  const xs = xr[1]-xr[0], ys = yr[1]-yr[0];
  const W = xs*cell + pad*2, H = ys*cell + pad*2;
  return {
    xr, yr, xs, ys, W, H, pad, cell,
    X: v => (pad + (v-xr[0])*cell).toFixed(1),
    Y: v => (H-pad - (v-yr[0])*cell).toFixed(1)
  };
}
/* 모눈·축·눈금 — 화면과 인쇄가 같은 그림을 그리도록 한 함수에서 낸다.
   shape-rendering:crispEdges — 격자선이 픽셀 경계에 딱 붙어야 '모눈'으로 보인다. */
function graphPaperSvg(gm, cls){
  const { xr, yr, W, H, pad, X, Y } = gm;
  let gd = '';
  for(let v=Math.ceil(xr[0]); v<=xr[1]; v++) gd += `M${X(v)} ${pad}V${H-pad}`;
  for(let v=Math.ceil(yr[0]); v<=yr[1]; v++) gd += `M${pad} ${Y(v)}H${W-pad}`;
  let s = `<rect class="${cls}-frame" x="${pad}" y="${pad}" width="${W-pad*2}" height="${H-pad*2}"/>`;
  s += `<path class="${cls}-grid" shape-rendering="crispEdges" d="${gd}"/>`;
  s += `<line class="${cls}-axis" x1="${pad}" y1="${Y(0)}" x2="${W-pad}" y2="${Y(0)}"/>`;
  s += `<line class="${cls}-axis" x1="${X(0)}" y1="${pad}" x2="${X(0)}" y2="${H-pad}"/>`;
  /* 눈금 숫자는 두 칸마다 — 한 칸마다 적으면 작은 지면에서 숫자끼리 붙는다. */
  for(let v=Math.ceil(xr[0]); v<=xr[1]; v++){
    if(v===0 || v%2) continue;
    s += `<text class="${cls}-tick" x="${X(v)}" y="${(+Y(0)+gm.cell*0.95).toFixed(1)}" text-anchor="middle">${v}</text>`;
  }
  for(let v=Math.ceil(yr[0]); v<=yr[1]; v++){
    if(v===0 || v%2) continue;
    s += `<text class="${cls}-tick" x="${(+X(0)-gm.cell*0.35).toFixed(1)}" y="${(+Y(v)+gm.cell*0.33).toFixed(1)}" text-anchor="end">${v}</text>`;
  }
  s += `<text class="${cls}-ax" x="${W-pad*0.35}" y="${(+Y(0)-gm.cell*0.4).toFixed(1)}" text-anchor="middle">x</text>`;
  s += `<text class="${cls}-ax" x="${(+X(0)+gm.cell*0.5).toFixed(1)}" y="${pad*0.75}" text-anchor="middle">y</text>`;
  s += `<text class="${cls}-tick" x="${(+X(0)-gm.cell*0.4).toFixed(1)}" y="${(+Y(0)+gm.cell*0.95).toFixed(1)}" text-anchor="end">O</text>`;
  return s;
}

/* 곡선 path — **화면 위젯(widgets.js)과 인쇄(graphSvg)가 같이 쓰는 한 벌**.
   kind: 'line'(y=mx+b) · 'parabola'(y=a(x-p)²+q) · 'hyperbola'(y=k/x, 두 가지) ·
   'points'(곡선 없이 점만 — 좌표·사분면 문항) · 'numberline'(1차원, 곡선 없음).
   여기에 두는 이유: drill.html·ws.html 은 widgets.js 를 싣지 않고 exam.js 만 싣는다.
   반대로 두면 학습지에서 곡선이 통째로 빠진다. X·Y 는 좌표→화면 변환 함수. */
function curvePath(g, xr, X, Y){
  if(!g || g.kind === 'points' || g.kind === 'numberline') return '';
  if(g.kind === 'exponential' || g.kind === 'logarithm'){
    const base=Number(g.a), shift=Number(g.p||0), rise=Number(g.q||0), scale=Number(g.k==null?1:g.k);
    if(!(base>0) || base===1) return '';
    const start=g.kind==='logarithm' ? Math.max(xr[0],shift+0.01) : xr[0];
    let d='';
    for(let t=0;t<=180;t++){
      const x=start+(xr[1]-start)*t/180;
      const y=g.kind==='logarithm' ? Math.log(x-shift)/Math.log(base)+rise : scale*Math.pow(base,x-shift)+rise;
      if(!Number.isFinite(y)) continue;
      d+=(d?'L':'M')+X(x)+' '+Y(y);
    }
    return d;
  }
  if(g.kind === 'parabola'){
    let d = '';
    for(let t = 0; t <= 120; t++){
      const x = xr[0] + (xr[1]-xr[0]) * t / 120;
      d += (t ? 'L' : 'M') + X(x) + ' ' + Y(g.a*(x-g.p)*(x-g.p) + g.q);
    }
    return d;
  }
  if(g.kind === 'hyperbola'){
    /* y=k/x 는 x=0 에서 끊긴다 — 두 가지를 따로 그린다(이어 그리면 원점을 가로지르는
       가짜 선이 생긴다). 0 에 너무 붙으면 세로로 치솟아 상자를 벗어나므로
       |x| ≥ |k|/yMax 부터 그린다. */
    const yMax = Math.max(1, Math.abs((g.yr || [-6,6])[1]));
    const lim = Math.max(0.4, Math.abs(g.k) / yMax);
    let d = '';
    [[xr[0], -lim], [lim, xr[1]]].forEach(([x0, x1]) => {
      for(let t = 0; t <= 60; t++){
        const x = x0 + (x1-x0) * t / 60;
        d += (t ? 'L' : 'M') + X(x) + ' ' + Y(g.k / x);
      }
    });
    return d;
  }
  return 'M' + X(xr[0]) + ' ' + Y(g.m*xr[0] + g.b) + 'L' + X(xr[1]) + ' ' + Y(g.m*xr[1] + g.b);
}

/* ── 수직선 위의 위치(kind:'numberline') ──────────────────────────
   원장 "정수 또는 유리수도 위치 찾기 연습도 있어야 하고 절댓값도 위치 찾기가 되어야지".
   g = {kind:'numberline', lo, hi, den(눈금 쪼갬, 1이면 정수 눈금), pts:[{v,label}] }
   den 이 2·4·5 면 칸 사이를 그만큼 잘라 작은 눈금을 그린다 — 유리수의 자리를 보여 준다. */
function numberLineSvg(g, cellMm){
  const lo = g.lo, hi = g.hi, den = g.den || 1;
  const CELL = 22, pad = 16, H = 58;
  const W = (hi-lo)*CELL + pad*2;
  const X = v => (pad + (v-lo)*CELL).toFixed(1);
  const Y = 34;
  let s = `<line class="nm-gp-axis" x1="${pad-8}" y1="${Y}" x2="${W-pad+8}" y2="${Y}"/>`;
  s += `<path class="nm-gp-arrow" d="M${W-pad+8} ${Y}l-6 -3.2v6.4z"/>`;
  s += `<path class="nm-gp-arrow" d="M${pad-8} ${Y}l6 -3.2v6.4z"/>`;
  for(let i=0; i<=(hi-lo)*den; i++){
    const v = lo + i/den;
    const big = Number.isInteger(v);
    s += `<line class="nm-gp-${big?'tickbig':'ticksm'}" x1="${X(v)}" y1="${Y-(big?7:4)}" x2="${X(v)}" y2="${Y+(big?7:4)}"/>`;
    if(big) s += `<text class="nm-gp-tick" x="${X(v)}" y="${Y+19}" text-anchor="middle">${v}</text>`;
  }
  (g.pts||[]).forEach(pt => {
    if(pt.v < lo || pt.v > hi) return;
    s += `<circle class="nm-gp-pt${pt.open===true?' nm-gp-pt-open':''}" data-point-kind="${pt.open===true?'open':'closed'}" cx="${X(pt.v)}" cy="${Y}" r="4"/>`;
    if(pt.label) s += `<text class="nm-gp-ptlabel" x="${X(pt.v)}" y="${Y-13}" text-anchor="middle">${esc(pt.label)}</text>`;
  });
  /* 인쇄 폭 — 정수 한 칸을 **11mm** 로 잡는다(2026-09-21 실측). 처음엔 좌표평면과 같은
     2.8mm 를 썼는데 수직선은 가로로만 길어 전체가 20mm 로 쪼그라들었고, 5등분 눈금이
     붙어 버려 셀 수가 없었다 — 모눈과 달리 수직선은 **한 줄에 넓게** 펴야 한다.
     cellMm 이 없으면(화면) 폭을 CSS 에 맡긴다. */
  const style = cellMm
    ? `width:${((hi-lo) * 11 + 14).toFixed(1)}mm;aspect-ratio:${W}/${H}`
    : `aspect-ratio:${W}/${H}`;
  const cls = cellMm ? 'nm-gp nm-gp-nl' : 'nm-gp-svg nm-gp-nl';
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" style="${style}"
    role="img" aria-label="${esc(lk('수직선','Number line','数轴'))}">${s}</svg>`;
}

function graphSvg(g, widthMm){
  if(!g) return '';
  if(g.kind === 'numberline') return numberLineSvg(g, GP_CELL_MM);
  if(g.kind === 'boxPlot') return boxPlotSvg(g);
  const CELL = 10, pad = 14;
  const gm = graphGeom(g, CELL, pad);
  const { xr, W, H, pad: pd, X, Y } = gm;
  let s = graphPaperSvg(gm, 'nm-gp');
  if(Number.isFinite(g.asymptote)){
    const horizontal=g.kind==='exponential', v=horizontal?Y(g.asymptote):X(g.asymptote);
    s+=horizontal
      ? `<line class="nm-gp-asymptote" x1="${pd}" y1="${v}" x2="${W-pd}" y2="${v}"/>`
      : `<line class="nm-gp-asymptote" x1="${v}" y1="${pd}" x2="${v}" y2="${H-pd}"/>`;
  }
  /* 곡선은 상자 밖으로 나가므로 잘라 낸다. clipPath id 는 한 지면에 여러 개가
     들어가도 안 부딪히게 그래프의 값에서 만든다(난수 금지 — 같은 문항은 같은 그림). */
  const cid = 'pgc' + [g.kind, g.m, g.b, g.a, g.p, g.q, g.k, xr[0], gm.yr[0]].join('_').replace(/[^A-Za-z0-9]/g,'');
  const d = curvePath(g, xr, X, Y);
  s = `<defs><clipPath id="${cid}"><rect x="${pd}" y="${pd}" width="${W-pd*2}" height="${H-pd*2}"/></clipPath></defs>` + s
    + (d ? `<path class="nm-gp-curve" clip-path="url(#${cid})" d="${d}"/>` : '');
  (g.pts||[]).forEach(pt => {
    const x=Array.isArray(pt)?pt[0]:pt.x,y=Array.isArray(pt)?pt[1]:pt.y;
    const open=pt.open===true||(Array.isArray(pt)&&pt[2]?.open===true);
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<xr[0]||x>xr[1]||y<gm.yr[0]||y>gm.yr[1])return;
    // Concept figures have a fixed physical width; keep their dots small in mm.
    const radius=widthMm ? ((open ? 0.5 : 0.35)*W/widthMm).toFixed(2) : (open?1.6:1.1);
    s += `<circle class="nm-gp-pt${open?' nm-gp-pt-open':''}" data-point-kind="${open?'open':'closed'}" cx="${X(x)}" cy="${Y(y)}" r="${radius}"/>`;
  });
  /* 폭을 mm 로 직접 준다 — 한 칸이 늘 같은 크기(GP_CELL_MM)여야 모눈이 모눈으로 보인다.
     높이는 aspect-ratio 가 따라온다(flex 칸 안에서 height:auto 만으로는 눌린다). */
  const wMm = (widthMm || gm.xs * GP_CELL_MM + 2 * pd * GP_CELL_MM / CELL).toFixed(1);
  return `<svg class="nm-gp" viewBox="0 0 ${W} ${H}" style="width:${wMm}mm;aspect-ratio:${W}/${H}"
    role="img" aria-label="${esc(lk('좌표평면 그래프','Graph on a coordinate plane','坐标平面上的图象'))}">${s}</svg>`;
}

/* MD87 산점도. scatterPlot.points는 학생에게 보이는 실제 자료이며, plot 활동은
   학생 지면에서는 빈 모눈으로 두고 정답지에서만 같은 좌표를 완성해 보인다. */
function scatterPlotHtml(p, teacher,drawnPoints){
  const sp=p&&p.scatterPlot;if(!sp||!Array.isArray(sp.points))return '';
  const points=sp.points.map(pt=>[Number(pt[0]),Number(pt[1])]);
  const showPoints=sp.mode!=='plot'||!!teacher;
  const g=Object.assign({},p.graph||{kind:'points',xr:[0,10],yr:[0,10]}, {kind:'points',pts:showPoints?points:(drawnPoints||[])});
  const table=sp.showTable?`<table class="nm-scatter-table" aria-label="${esc(lk('순서쌍 자료표','Ordered-pair table','有序数对表'))}"><tbody>
    <tr><th>x</th>${points.map(pt=>`<td>${esc(String(pt[0]))}</td>`).join('')}</tr>
    <tr><th>y</th>${points.map(pt=>`<td>${esc(String(pt[1]))}</td>`).join('')}</tr>
  </tbody></table>`:'';
  return `<div class="nm-scatter${sp.mode==='plot'?' nm-scatter-plot':''}" data-scatter-mode="${esc(sp.mode||'read')}">${table}<div class="nm-scatter-graph">${graphSvg(g)}<div class="nm-scatter-axis-labels"><span>y · ${esc(scatterAxisLabel(sp.yLabel))}</span><span>x · ${esc(scatterAxisLabel(sp.xLabel))}</span></div></div></div>`;
}

function scatterAnswerKeyHtml(problems){
  const plot=(problems||[]).map((p,i)=>({p,i})).filter(x=>x.p.scatterPlot&&x.p.scatterPlot.mode==='plot');
  if(!plot.length)return '';
  return `<section class="nm-scatter-ak"><h4>${esc(lk('직접 찍기 완성 산점도','Completed plots','完成的散点图'))}</h4><div class="nm-scatter-ak-grid">${plot.map(x=>`<div class="nm-scatter-ak-item"><b>(${x.i+1})</b>${scatterPlotHtml(x.p,true)}</div>`).join('')}</div></section>`;
}

/* 긴 식은 맨 바깥 「=」·「⇒ → ⟺」 앞에서만 줄을 바꾼다 — 칸이 좁으면 아무 데서나 꺾여 □ 하나·분수 반쪽·
   「a =」 뒤의 답만 다음 줄로 떨어졌다(과정 3 개념 익히기 · 18 분수 덧셈 · 20 소수 곱셈 · 중등 예시 줄, 2026-11-23).
   덩어리마다 flex 칸이라 다 들어가면 한 줄, 안 들어가면 「= …」 덩어리째 다음 줄, 덩어리 하나가 칸보다 길 때만
   그 안에서 꺾인다. 맨 바깥 \\(줄 바꿈)는 그 자리에서 새 줄. */
const TEX_CHAIN_ARROWS = new Set(['Rightarrow','rightarrow','to','Leftrightarrow','iff','implies','Longrightarrow','longrightarrow']);
function texChainHtml(tex){
  const src = String(tex || '');
  const one = t => `<span class="nm-w2-tex" data-tex="${esc(t)}"></span>`;
  /* 맨 앞 \displaystyle 같은 크기 명령은 덩어리마다 다시 붙인다 — 빠지면 뒤 덩어리 분수가 작게 찍혔다 */
  const lead = (src.match(/^\s*((?:\\(?:displaystyle|textstyle)\s*)+)/) || ['', ''])[1];
  const s = src.slice(lead ? src.indexOf(lead) + lead.length : 0);
  /* 줄 → 묶음(⇒·→ 또는 「, 」로 나뉜 서로 다른 식) → 덩어리(「=」 앞) 세 단계. 넘치면 먼저 묶음 사이에서,
     묶음 하나가 칸보다 길면 그 안의 「=」 앞에서 바뀐다(원장 2026-11-23 「연계되는 식이 아니면 바꿔도 돼 ·
     등호 기준으로 · 화살표나」). 「1,000」처럼 뒤에 띄어쓰기가 없는 쉼표에서는 나누지 않는다. */
  const lines = [[[]]];
  let depth = 0, from = 0;
  const line = () => lines[lines.length - 1], group = () => line()[line().length - 1];
  const cut = (at, skip) => { const t = s.slice(from, at); if(t.trim()) group().push(t); from = at + (skip || 0); };
  const newGroup = () => { if(group().length) line().push([]); };
  for(let i = 0; i < s.length; i++){
    const ch = s[i];
    if(ch === '\\'){
      if(s[i + 1] === '\\' && depth === 0){ cut(i, 2); lines.push([[]]); i++; continue; }
      const m = /^[A-Za-z]+/.exec(s.slice(i + 1));
      if(m){
        if(depth === 0 && TEX_CHAIN_ARROWS.has(m[0]) && s.slice(from, i).trim()){ cut(i); newGroup(); }
        i += m[0].length;
        /* \begin{cases} … \end{cases}(연립 묶음)는 통째로 한 덩어리 — 안의 「=」·「\\」·「&」에서 나누지 않는다 */
        if(m[0] === 'begin' || m[0] === 'end'){
          depth = m[0] === 'begin' ? depth + 1 : Math.max(0, depth - 1);
          const env = /^\s*\{[^}]*\}/.exec(s.slice(i + 1));
          if(env) i += env[0].length;
          continue;
        }
        /* \left| … \right. 처럼 괄호가 아닌 짝도 한 덩어리로 — 사이에서 나누면 수식이 깨졌다 */
        if(m[0] === 'left' || m[0] === 'right'){
          depth = m[0] === 'left' ? depth + 1 : Math.max(0, depth - 1);
          let k = i + 1;
          while(s[k] === ' ') k++;
          if(s[k] === '\\'){ const d = /^[A-Za-z]+/.exec(s.slice(k + 1)); k += d ? d[0].length : 1; }
          i = k;
        }
      }
      else i++;
      continue;
    }
    if(ch === '&' && depth === 0) return one(src);   /* 맞춤 칸(&)이 맨 바깥에 있으면 그대로 */
    if(ch === '{' || ch === '(' || ch === '[') depth++;
    else if(ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if(ch === '=' && depth === 0 && s.slice(from, i).trim()) cut(i);
    else if(ch === ',' && depth === 0 && /^(?:\s|\\[ ;,:]|\\q?quad(?![A-Za-z]))/.test(s.slice(i + 1)) && s.slice(i + 1).trim()){ cut(i + 1); newGroup(); }
  }
  cut(s.length);
  const filled = lines.map(l => l.filter(g => g.length)).filter(l => l.length);
  if(!filled.length || (filled.length === 1 && filled[0].length === 1 && filled[0][0].length < 2)) return one(src);
  /* 덩어리 끝·앞의 띄우기 명령(\  \; \, \quad)은 뺀다 — 「=4\ 」를 다듬다 「=4\」만 남아 수식이 깨졌다 */
  const SP = /^(?:\s|\\[ ;,:!]|\\q?quad(?![A-Za-z]))+|(?:\s|\\[ ;,:!]|\\q?quad(?![A-Za-z]))+$/g;
  const tidy = t => lead + t.replace(SP, '');
  const grp = parts => parts.length < 2 ? one(tidy(parts[0]))
    : `<span class="nm-tex-chain">${parts.map(t => one(tidy(t))).join('')}</span>`;
  const row = groups => groups.length < 2 ? grp(groups[0])
    : `<span class="nm-tex-chain nm-tex-groups">${groups.map(grp).join('')}</span>`;
  return filled.length === 1 ? row(filled[0]) : `<span class="nm-tex-lines">${filled.map(row).join('')}</span>`;
}

/* 전체(whole)와 아는 부분(known)으로 수 묶음 그림. 빈 동그라미가 답 자리. */
function bondSvg(whole, known, knownSide, labels){
  const right=knownSide==='right';
  const t = (x, y, v) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${esc(String(v))}</text>`;
  return `<svg class="nm-bond" viewBox="0 0 160 ${labels?132:112}" data-known-side="${right?'right':'left'}" role="img" aria-label="${esc(lk('수 가르기','Number bond (split)','数的分解'))} ${esc(String(whole))}">
  <circle cx="80" cy="24" r="21"/>${t(80,24,whole)}
  <line x1="66" y1="40" x2="48" y2="66"/><line x1="94" y1="40" x2="112" y2="66"/>
  <circle cx="34" cy="88" r="21"${right?' class="nm-bond-blank"':''}/>${right?'':t(34,88,known)}
  <circle cx="126" cy="88" r="21"${right?'':' class="nm-bond-blank"'}/>${right?t(126,88,known):''}
  ${labels?`<text x="34" y="124" style="font-size:11px" text-anchor="middle">${esc(lk('왼쪽','left','左'))}</text><text x="126" y="124" style="font-size:11px" text-anchor="middle">${esc(lk('오른쪽','right','右'))}</text>`:''}
</svg>`;
}

/* ── 세로 나눗셈 상자(2026-09-19, 교과서 "(두 자리)÷(한 자리)" 지면) ──
   3)17 꼴로 나누는 수·나누어지는 수를 놓고, 위에 몫 쓸 자리를, 아래에 빼는 줄과 나머지 자리를 둔다.
   학생이 직접 쓰는 자리라 숫자는 넣지 않는다(정답지는 따로 낸다). */
/* 소수 나눗셈 상자(2026-10-05, DC3 L4·L6·L8) — 나누어지는 수의 자리마다 칸 하나, 칸 사이마다 좁은 틈 하나.
   틈은 두 줄(몫·나누어지는 수)에 똑같이 놓여 자리가 위아래로 맞는다. 나누어지는 수 줄의 틈에는 원래 소수점만
   찍고(옮긴 자리는 아이가 화살표로 표시), 몫 줄의 틈에는 몫의 소수점을 찍는다 — 옮긴 소수점 바로 위.
   자연수÷소수처럼 자리가 모자라면 0 을 쓸 빈 칸(점선)을 뒤에 붙인다. */
function divBoxDecHtml(d){
  const x = d.dec;
  const aDigits = String(x.aStr).replace('.', '').split('');
  const p0 = String(x.aStr).indexOf('.') < 0 ? aDigits.length : String(x.aStr).indexOf('.');
  const cols = aDigits.length + (x.zeros || 0);
  const p1 = p0 + x.k;                                   /* 옮긴 소수점 — 열 p1-1 뒤 */
  const qInt = String(x.qInt), qFrac = String(x.qFrac || '');
  const qStart = p1 - qInt.length, qEnd = p1 - 1 + qFrac.length;
  const gap = (txt, cls) => `<span class="nm-dv-gap${cls ? ' ' + cls : ''}">${txt}</span>`;
  let qRow = '', aRow = '';
  for(let i = 0; i < cols; i++){
    qRow += (i < qStart || i > qEnd) ? '<span class="nm-dv-cell" style="visibility:hidden"></span>' : '<span class="nm-dv-cell"></span>';
    aRow += i < aDigits.length ? `<span class="nm-dv-d">${esc(aDigits[i])}</span>` : '<span class="nm-dv-cell nm-dv-add"></span>';
    if(i < cols - 1){
      qRow += gap(qFrac && i === p1 - 1 ? '.' : '', 'nm-dv-gap-q');
      aRow += gap(String(x.aStr).indexOf('.') >= 0 && i === p0 - 1 ? '.' : '');
    }
  }
  const steps = Math.min(4, Math.max(1, (qInt.replace(/^0+/, '') + qFrac).length));
  let body = '';
  for(let i = 0; i < steps; i++) body += '<div class="nm-dv-sub"></div><div class="nm-dv-line"></div>';
  body += '<div class="nm-dv-rem"></div>';
  return `<div class="nm-divbox nm-divbox-dec" role="img" aria-label="${esc(lk('세로 나눗셈','Long division','竖式除法'))} ${esc(String(x.aStr))} ÷ ${esc(String(x.bStr))}">
  <div class="nm-dv-q">${qRow}</div>
  <div class="nm-dv-row"><span class="nm-dv-b">${esc(String(x.bStr))}</span><span class="nm-dv-bracket">${aRow}</span></div>
  <div class="nm-dv-work">${body}</div>
</div>`;
}
function divBoxHtml(d){
  if(d && d.dec) return divBoxDecHtml(d);
  if(!d || !(d.a > 0) || !(d.b > 0)) return '';
  /* 몫 칸은 "몫이 설 수 있는 자리"만 — 35÷3이면 두 칸, 17÷3이면 한 칸.
     나누어지는 수의 자리 수에서 첫 몫이 서기 전 건너뛰는 자리를 뺀다. */
  const digits  = String(d.a).length;
  const qDigits = Math.max(1, String(d.q).length);
  const lead    = Math.max(0, digits - qDigits);         /* 몫이 서지 않는 앞자리 */
  const qCells  = new Array(digits).fill('').map((_, i) =>
    i < lead ? '<span class="nm-dv-cell" style="visibility:hidden"></span>'
             : '<span class="nm-dv-cell"></span>').join('');
  let body = '';
  for(let i = 0; i < qDigits; i++){                      /* 자리마다 곱해 빼는 줄 한 쌍 */
    body += '<div class="nm-dv-sub"></div><div class="nm-dv-line"></div>';
  }
  body += '<div class="nm-dv-rem"></div>';               /* 나머지 쓰는 자리 */
  return `<div class="nm-divbox" role="img" aria-label="${esc(lk('세로 나눗셈','Long division','竖式除法'))} ${esc(String(d.a))} ÷ ${esc(String(d.b))}">
  <div class="nm-dv-q">${qCells}</div>
  <div class="nm-dv-row"><span class="nm-dv-b">${esc(String(d.b))}</span><span class="nm-dv-bracket">${String(d.a).split('').map(c => `<span class="nm-dv-d">${esc(c)}</span>`).join('')}</span></div>
  <div class="nm-dv-work">${body}</div>
</div>`;
}

/* ── 나눗셈 뜻 그림(2026-09-17) — DV12 등분·DV13 포함 ──────────────
   생성기가 주는 p.array{n,rows}·p.meaning만 읽는다(dv.js). 등분은 "사람 수만큼 줄"이라
   b줄×q개, 포함은 "b개씩 묶음"이라 q상자×b개. 예시·따라풀기에 붙어 풀이 사슬
   (b씩 세기 ⇒ 몇 번 → b×□=a → a÷b=□)의 첫 칸을 눈으로 세게 한다 —
   원장 "답만 본다고 알아? 과정을 연결하여 보여 줘야지". */
/* 색 — 앱 배열 위젯(widgets.js ARRAY_COLORS)과 같은 계열을 인쇄용으로 한 톤 눌렀다.
   [면, 테두리]. 줄(등분)·묶음(포함)마다 한 색씩 돌아가며 쓴다. */
const DIVPIC_COLORS = [
  ['#7CB7F5','#3E86D8'], ['#7ED4A6','#2FA86B'], ['#FFB36B','#E0802A'], ['#B9A2F2','#8560DB'],
  ['#F7A0C6','#D9578F'], ['#FFE070','#D9B21C'], ['#8AD8EF','#38A9CC'], ['#B5E38A','#6FB83E'], ['#E7C9A8','#B98A5A']
];
function divPictureHtml(p, opts){
  opts = opts || {};
  if(!p || !p.array || !(p.meaning === 'share' || p.meaning === 'group')) return '';
  const a = +p.array.n, r = +p.array.rows;
  if(!(a > 0 && r > 0) || a % r) return '';
  const share = p.meaning === 'share';
  const b = share ? r : a / r;          // 등분: 줄 수 = 사람 수 / 포함: 한 묶음 크기
  const q = a / b;
  /* 따라풀기(compact)는 작은 그림만 — 8줄짜리를 세 개 붙이면 첫 장의 개념 패널이 눌려 사라진다
     (2026-09-17 첫 시안). 줄이 5를 넘거나 묶음이 두 줄로 넘어가면 그림을 빼고 사슬만 둔다. */
  const perLine = Math.max(1, Math.floor(26 / b));
  if(opts.compact && (share ? b > 5 : Math.ceil(q / perLine) > 1)) return '';
  /* 큐브(둥근 네모)로 그린다 — 앱의 배열 위젯과 같은 모양이라 화면에서 놓던 것이 종이에 그대로
     이어진다. 예전 작은 원은 구슬처럼 보여 소재와 상관없이 촌스러웠다(원장, 2026-09-17). */
  const U = 16, C = 12, RX = 3;          // 칸 간격·큐브 한 변·모서리(viewBox 단위)
  const cube = (x, y, i) => {
    const col = DIVPIC_COLORS[i % DIVPIC_COLORS.length];
    return `<rect x="${x}" y="${y}" width="${C}" height="${C}" rx="${RX}" fill="${col[0]}" stroke="${col[1]}"/>`
         + `<rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${(C - 4) / 2}" rx="${RX - 1}" fill="#fff" opacity="0.32"/>`;
  };
  let body = '', W, H, cap;
  if(share){
    /* 줄마다 옅은 띠 + 왼쪽 번호 칩 — "한 줄 = 한 사람(한 자리)의 몫"이 띠로 보인다 */
    const chip = 14, lab = chip + 8, padY = 2, bandH = U + 2;
    W = lab + q * U + 4; H = b * (bandH + padY) + 2;
    for(let i = 0; i < b; i++){
      const y0 = 1 + i * (bandH + padY), cy = y0 + bandH / 2;
      body += `<rect x="1" y="${y0}" width="${W - 2}" height="${bandH}" rx="6" fill="#F5F3EC"/>`;
      body += `<circle cx="${1 + chip / 2 + 1}" cy="${cy}" r="${chip / 2}" fill="#0E2C57"/>`
            + `<text x="${1 + chip / 2 + 1}" y="${cy}" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
      for(let j = 0; j < q; j++) body += cube(lab + j * U + (U - C) / 2, cy - C / 2, i);
    }
    cap = lk(`${b}명 → ${b}줄 · 한 줄이 한 사람 몫(${q}개)`, `${b} children → ${b} rows · one row = one share (${q})`, `${b}人→${b}行 · 一行是一个人的份（${q}个）`);
  } else {
    /* 묶음마다 둥근 상자 — 상자 수가 곧 답 */
    const bw = b * U + 6, bh = U + 6, gx = 6, gy = 6;
    const lines = Math.ceil(q / perLine), cols = Math.min(q, perLine);
    W = cols * (bw + gx) - gx + 2; H = lines * (bh + gy) - gy + 2;
    for(let g = 0; g < q; g++){
      const x0 = 1 + (g % perLine) * (bw + gx), y0 = 1 + Math.floor(g / perLine) * (bh + gy);
      const col = DIVPIC_COLORS[g % DIVPIC_COLORS.length];
      body += `<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" rx="6" fill="#F5F3EC" stroke="${col[1]}" stroke-opacity="0.55"/>`;
      for(let j = 0; j < b; j++) body += cube(x0 + 3 + j * U + (U - C) / 2, y0 + (bh - C) / 2, g);
    }
    cap = lk(`${b}개씩 묶으면 → ${q}묶음`, `groups of ${b} → ${q} groups`, `每${b}个一组→${q}组`);
  }
  /* 생성기가 틀에 맞는 설명을 줬으면 그것을(필통·명·며칠… 틀마다 다르다) */
  if(p.picCap) cap = pickL(p.picCap) || cap;
  const label = share ? lk('똑같이 나누기','Sharing equally','平均分') : lk('묶어서 나누기','Grouping','分组');
  /* 크기 — 큐브 한 변이 예시 4mm·따라풀기 3.4mm쯤 되게(viewBox 단위 → mm), 너비는 100mm 안쪽.
     줄이 많으면(8명 = 8줄) 높이를 48mm 안쪽으로(따라풀기는 26mm) — 첫 장은 머리만 실으므로 그 안이면 넉넉하다. */
  const capH = opts.compact ? 26 : (opts.young ? 36 : 48);   // 저학년은 배율(1.28)이 곱해지므로 원판을 눌러 둔다
  const scale = Math.max(0.2, Math.min(opts.compact ? 0.28 : 0.34, capH / H));
  return `<div class="nm-divpic-wrap"><svg class="nm-divpic" viewBox="0 0 ${W} ${H}" style="width:calc(${Math.min(100, Math.round(W * scale))}mm * var(--ws-fs, 1))" role="img" aria-label="${esc(label)}">${body}</svg><div class="nm-divpic-cap">${esc(cap)}</div></div>`;
}

/* ── NL(수의 나라, 유아) 인쇄 그림 — 2026-09-19 전면 재작성 ──
   과정 0(수와 문장제와 친해지기)이 학습지 로드맵에 들어오면서 "그림이 곧 문제"인 유아 카드가
   처음으로 종이에 나갔다. 전엔 1.3em 이모지 한 줄이 95×55mm 칸 한가운데 떠 있었고 답 쓸 자리도
   없었으며 위젯 16종 중 절반은 문장만 나갔다. 규칙:
     ① 그림은 무대(.nm-nl-stage) 안에 30px, 한 줄 5개까지 — 유아가 손가락으로 짚으며 셀 크기
     ② 답 쓰는 자리(.nm-nl-ans)를 카드 안에 둔다
     ③ 고르는 문항(몇째·저울·바구니·잇기)은 ○표/선 잇기 — 정답지엔 0/1 인덱스 대신 말(nlAnswerLabel)
     ④ 화면용 문구(톡톡·콕 짚어요)는 인쇄용으로 바꿔 싣는다(nlPrintAsk) — nl.js는 손대지 않는다
   전부 생성기가 이미 돌려주는 필드만 읽는다. 이모지는 창작 콘텐츠(라이선스 없음). */
const ANIMAL_GLYPH = {
  'animal:turtle':'🐢', 'animal:squirrel':'🐿️', 'animal:rabbit':'🐰',
  'animal:bear':'🐻', 'animal:fox':'🦊', 'animal:deer':'🦌', 'animal:duck':'🦆',
  'animal:raccoon':'🦝', 'animal:tiger':'🐯'
};
function nlGlyph(tok){ if(typeof tok==='string' && tok.indexOf('num:')===0) return tok.slice(4); return ANIMAL_GLYPH[tok] || tok || '●'; }
function nlChunk(arr, n){ const out = []; for(let i=0;i<arr.length;i+=n) out.push(arr.slice(i, i+n)); return out; }
function nlStage(inner, extraCls){ return `<div class="nm-nl-stage${extraCls ? ' ' + extraCls : ''}">${inner}</div>`; }
function nlCard(stage, ans){ return `<div class="nm-nl">${stage}${ans || ''}</div>`; }
function nlUnitEa(){ return lk('개', '', '个'); }
function nlAnsBox(unit){
  const u = unit ? `<span class="nm-nl-unit">${esc(unit)}</span>` : '';
  return `<div class="nm-nl-ans"><span class="nm-nl-anslab">${esc(lk('답','Answer','答'))}</span><span class="nm-nl-ansbox"></span>${u}</div>`;
}
/* 이모지 줄 — 한 줄 perRow(기본 5)개씩 끊어 두 줄이면 5+n 으로 읽히게(다섯 묶음 세기). */
/* 한 칸에 그릴 물건 — 젤리 SVG(app/object-art.js)가 있으면 그것, 'num:7' 은 숫자, 없으면 글자 그대로. */
const NL_PEOPLE_ART={'🧒':'ginger-boy-original','👧':'blonde-girl-original','👦':'night-boy-original','🧑':'forest-boy-original','👩':'mint-girl-original','👨':'sunset-girl-original','🧓':'boy-snow','👴':'girl-snow','👵':'forest-boy-snow'};
function nlObjHtml(tok, f){
  if(W2_C0&&/^shape:(circle|square|triangle)$/.test(tok)){
    const body=tok==='shape:circle'?'<circle cx="32" cy="32" r="23" fill="#f8d36a"/>':tok==='shape:square'?'<rect x="9" y="9" width="46" height="46" fill="#f1b39a"/>':'<path d="M32 7L58 55H6Z" fill="#a7cc9e"/>';
    return '<svg class="nm-obj-svg nm-c0-flat-shape" viewBox="0 0 64 64" aria-label="'+esc(tok==='shape:circle'?lk('동그라미','circle','圆形'):tok==='shape:square'?lk('네모','square','正方形'):lk('세모','triangle','三角形'))+'" role="img" xmlns="http://www.w3.org/2000/svg"><g stroke="#3f4638" stroke-width="2">'+body+'</g></svg>';
  }
  if(NL_PEOPLE_ART[tok])return `<img class="nm-nl-person" src="assets/characters/portraits/${NL_PEOPLE_ART[tok]}.png" alt="${esc(lk('친구','friend','朋友'))}">`;
  if(window.NM_OBJECTS && window.NM_OBJECTS.has(tok)) return window.NM_OBJECTS.svg(tok, {f});
  if(typeof tok === 'string' && tok.indexOf('num:') === 0) return esc(tok.slice(4));
  return esc(nlGlyph(tok));
}
function nlGlyphRows(glyphs, perRow, sizePx){
  const st = sizePx ? ` style="font-size:${sizePx}px"` : '';
  return nlChunk(glyphs, perRow || 5).map(r =>
    `<div class="nm-nl-row"${st}>${r.map(g => `<span class="nm-nl-g">${nlObjHtml(g)}</span>`).join('')}</div>`).join('');
}
/* 흩어진 장면(N-01 tapCount) — 화면과 같은 좌표·크기·기울기. 생성기가 좌표를 정하므로 인쇄도 같은 판. */
function nlScatterHtml(items){
  const cells = items.map(it => `<span class="nm-nl-sc" style="left:${it.x}%;top:${it.y}%;transform:translate(-50%,-50%) rotate(${it.r|0}deg) scale(${it.s})">${nlObjHtml(it.e, it.f)}</span>`).join('');
  return `<div class="nm-nl-scatter">${cells}</div>`;
}
/* 빈 판 — 만들기(tapMake)·색칠(gridPaint count)·탤리 그리기: 아이가 직접 그려 넣는 칸. */
function nlBoardHtml(n, perRow){
  const cells = []; for(let i=0;i<n;i++) cells.push('<span class="nm-nl-cell nm-nl-cell-empty"></span>');
  return nlChunk(cells, perRow || 5).map(r => `<div class="nm-nl-row">${r.join('')}</div>`).join('');
}
/* 모으기(join) — bondSvg와 짝. bondSvg는 "전체가 이미 보임" 모양(위 원=값,
   아래 오른쪽=빈칸)이라 가르기(split)에만 맞는다. 모으기는 반대로 아래 두 원이
   보이고 위 원(전체)이 빈칸이라 별도 모양이 필요하다. */
function bondSvgTop(a, b){
  const t = (x, y, v,part) => `<text x="${x}" y="${y}" data-bond-part="${part}" text-anchor="middle" dominant-baseline="central">${esc(String(v))}</text>`;
  return `<svg class="nm-bond" viewBox="0 0 160 112" role="img" aria-label="${esc(lk('수 모으기','Number bond (join)','数的合成'))}">
  <circle cx="80" cy="24" r="21" class="nm-bond-blank"/>
  <line x1="66" y1="40" x2="48" y2="66"/><line x1="94" y1="40" x2="112" y2="66"/>
  <circle cx="34" cy="88" r="21"/>${t(34,88,a,'a')}
  <circle cx="126" cy="88" r="21"/>${t(126,88,b,'b')}
</svg>`;
}
/* Concrete parts stay visible below the matching branch numbers. Only givens
   are pictured; the unknown total stays blank on scored questions. */
function bondJoinObjectsHtml(p){
  const part=(key,n)=>`<div class="nm-bond-objects-part" data-bond-part="${key}" data-bond-count="${n}">${Array.from({length:n},()=>`<span data-bond-object>${nlObjHtml(nlGlyph(p.emoji))}</span>`).join('')}</div>`;
  return `<div class="nm-bond-objects">${part('a',p.a)}${part('b',p.b)}</div>`;
}
function bondSplitObjectsHtml(p,right,ladybug){
  const objects=n=>Array.from({length:n},()=>`<span data-bond-object>${nlObjHtml(nlGlyph(p.emoji))}</span>`).join('');
  const whole=`<div class="nm-bond-whole${ladybug?' nm-bond-whole-ladybug':''}" data-bond-whole="${p.whole}"><small>${esc(lk('모두','In all','一共'))}</small>${objects(p.whole)}</div>`;
  if(ladybug){
    const positions=[[40,42],[29,54],[51,54],[36,67],[48,76],[27,79],[41,89],[54,88],[25,65]];
    const spots=(n,isRight,kind)=>positions.slice(0,n).map(([x,y])=>`<circle data-bond-spot="${kind}" cx="${isRight?120-x:x}" cy="${y}" r="4" fill="#191511"/>`).join('');
    return {whole,parts:`<svg class="nm-bond-ladybug nm-obj-svg" viewBox="0 0 120 120" data-known-side="${right?'right':'left'}" role="img" aria-label="${esc(lk('빈 날개에 점을 그려요','Draw spots on the empty wing','在空翅膀上画点'))}"><path d="M50 22Q40 7 31 17M70 22Q80 7 89 17" fill="none" stroke="#2a241c" stroke-width="2"/><ellipse cx="60" cy="26" rx="17" ry="15" fill="#2a241c"/><path d="M60 30C3 23 4 106 60 106Z" fill="${right?'#fffaf0':'#f4b8a8'}" stroke="#2a241c" stroke-width="2"/><path d="M60 30C117 23 116 106 60 106Z" fill="${right?'#f4b8a8':'#fffaf0'}" stroke="#2a241c" stroke-width="2"/>${spots(p.a,right,'known')}${p.__paperSolvedPart?spots(p.answer,!right,'answer'):''}<text x="32" y="118" text-anchor="middle" font-size="10">${esc(lk('왼쪽','Left','左'))}</text><text x="88" y="118" text-anchor="middle" font-size="10">${esc(lk('오른쪽','Right','右'))}</text></svg>`};
  }
  const plate=key=>{const known=key===(right?'b':'a');return `<div class="nm-bond-objects-part nm-bond-plate" data-bond-part="${key}" ${known?`data-bond-count="${p.a}">${objects(p.a)}`:`data-bond-unknown>${p.__paperSolvedPart?objects(p.answer):''}`}</div>`;};
  return {whole,parts:`<div class="nm-bond-objects">${plate('a')}${plate('b')}</div>`};
}
function nlDrawKeyHtml(tok){return `<div class="nm-draw-key"><span>${nlObjHtml(tok)}</span><b>→</b>○ ${esc(lk('동그라미로 그려도 좋아요.','You may draw circles.','也可以画圆圈。'))}</div>`;}
/* 섞인 장면(세기·분류) — items는 {e,t} 또는 {e,type} 어느 쪽이든 .e만 읽는다. */
function nlSceneHtml(items){
  if(!Array.isArray(items) || !items.length) return '';
  if(items[0].x != null) return nlScatterHtml(items);
  return nlStage(nlGlyphRows(items.map(it => it.e)));
}
function nlSeqStripHtml(seq, blank){
  if(!Array.isArray(seq)) return '';
  const cells = seq.map((v,i) => i===blank
    ? `<span class="nm-nl-cell nm-nl-cell-blank"></span>`
    : `<span class="nm-nl-cell nm-nl-num">${esc(String(v))}</span>`);
  return nlStage(`<div class="nm-nl-row nm-nl-seq">${cells.join('<span class="nm-nl-arrow">→</span>')}</div>`);
}
/* 점 잇기 — nl.js의 좌표는 이미 0~100 뷰박스 기준(오리지널 도형, 라이선스 없음).
   번호를 그대로 찍어 인쇄해도 "점이 모두 몇 개?"(생성기의 실제 답)가 바로 풀린다. */
function nlDotsSvg(pts){
  if(!Array.isArray(pts) || !pts.length) return '';
  const dots = pts.map(([x,y],i) =>
    `<circle cx="${x}" cy="${y}" r="2.4"/><text x="${x}" y="${y-4.5}" text-anchor="middle" font-size="7.5" font-weight="700">${i+1}</text>`
  ).join('');
  return `<svg class="nm-nl-dots" viewBox="-6 -8 112 112" role="img" aria-label="${esc(lk('점 잇기','Connect the dots','连点成图'))}">${nlDotDetailsSvg(pts)}${dots}</svg>`;
}
/* Unnumbered detail lines clarify the wood and graphite without changing the dot count. */
function nlDotDetailsSvg(pts){
  if(JSON.stringify(pts)!=='[[12,88],[20,60],[68,12],[80,12],[88,20],[88,32],[40,80]]')return '';
  return '<path data-dot-detail="wood" d="M20 60L40 80" fill="none" stroke="#7a6f5c" stroke-width="1.1"/><path data-dot-detail="graphite" d="M12 88L15 77.5L22.5 85Z" fill="#2a241c" stroke="none"/>';
}
function nlPyramidHtml(rows){
  if(!Array.isArray(rows)) return '';
  const rowsHtml = rows.map(row => {
    const cells = row.map(v => v===null
      ? `<span class="nm-nl-cell nm-nl-cell-round nm-nl-cell-blank"></span>`
      : `<span class="nm-nl-cell nm-nl-cell-round nm-nl-num">${esc(String(v))}</span>`).join('');
    return `<div class="nm-nl-row">${cells}</div>`;
  }).join('');
  return nlStage(`<div class="nm-nl-pyramid">${rowsHtml}</div>`);
}
/* 몇째 찾기(gridPaint 'single'·storyCard 'lineup') — 줄 양 끝에 왼쪽/오른쪽 표시를 두고
   아이가 ○표 한다. 정답지엔 nlAnswerLabel이 "왼쪽에서 n째"로 적는다(0부터 세는 인덱스 대신). */
function nlOrderStripHtml(total, glyphs){
  if(!total) return '';
  const g = Array.isArray(glyphs) ? glyphs : [];
  const list = []; for(let i=0;i<total;i++) list.push(g[i] || g[0] || '●');
  const size = total > 7 ? 24 : (total > 5 ? 27 : 30);
  return nlStage(
    `<div class="nm-nl-ends"><span>◀ ${esc(lk('왼쪽','left','左'))}</span><span>${esc(lk('오른쪽','right','右'))} ▶</span></div>`
    + nlGlyphRows(list, total, size));
}
/* 계단(storyCard 'stairs') — 아래에서 몇째인지 세어 답한다. 번호를 찍으면 세기가 없어지므로 번호 없이. */
function nlStairsHtml(total, mark, tok){
  if(!total) return '';
  const sw = 14, sh = 9, W = total*sw + 8, H = total*sh + 16;
  let s = '';
  for(let i=0;i<total;i++){
    const x = 4 + i*sw, y = H - 4 - (i+1)*sh;
    s += `<rect x="${x}" y="${y}" width="${sw}" height="${(i+1)*sh}"/>`;
    if(i===mark) s += `<text x="${x + sw/2}" y="${y - 1.5}" text-anchor="middle" font-size="10">${esc(nlGlyph(tok))}</text>`;
  }
  s += `<line x1="0" y1="${H-4}" x2="${W}" y2="${H-4}" stroke-width="1.6"/>`;
  return nlStage(`<svg class="nm-nl-stairs" viewBox="0 0 ${W} ${H}" role="img">${s}</svg>`);
}
/* 양팔저울 — 접시 위에 이모지를 쌓고 접시 아래(받침대 바깥)에 왼쪽·오른쪽을 적는다.
   같은 물건의 수가 다르면 무거운 접시가 아래로 내려간 모습을 정확히 그린다. */
function nlScaleHtml(left, right, emoji){
  const g=nlGlyph(emoji),tilt=left===right?0:left>right?8:-8;
  const pan = (n, cx,dy) => {
    let t = '';
    /* 한 줄 3개까지 — 4개를 넣으면 접시 밖으로 흘러나왔다(2026-09-19 실측). */
    nlChunk(new Array(Math.max(0, n|0)).fill(g), 3).forEach((r, ri) => {
      const y = 56 - ri*8.5;
      r.forEach((e, ci) => { const x = cx + (ci - (r.length-1)/2)*8; t += `<text x="${x}" y="${y}" text-anchor="middle" font-size="7.5">${esc(e)}</text>`; });
    });
    return `<g data-count="${n}" data-pan-y="${59+dy}" transform="translate(0 ${dy})"><line x1="${cx}" y1="20" x2="${cx-19}" y2="59"/><line x1="${cx}" y1="20" x2="${cx+19}" y2="59"/>`
      + `<path d="M${cx-21} 59 L${cx+21} 59 L${cx+15} 68 L${cx-15} 68 Z"/>${t}</g>`;
  };
  return nlStage(`<svg class="nm-nl-scale" viewBox="0 0 176 98" role="img" aria-label="${esc(lk('양팔저울','Balance scale','天平'))}">`
    + `<line x1="46" y1="${20+tilt}" x2="130" y2="${20-tilt}" stroke-width="2.6"/><line x1="88" y1="20" x2="88" y2="80"/>`
    + `<line x1="62" y1="80" x2="114" y2="80" stroke-width="2.6"/><circle cx="88" cy="20" r="2.6"/>`
    + pan(left,46,tilt)+pan(right,130,-tilt)
    + `<text x="46" y="93" text-anchor="middle" font-size="9" font-weight="700">${esc(lk('왼쪽','left','左'))}</text>`
    + `<text x="130" y="93" text-anchor="middle" font-size="9" font-weight="700">${esc(lk('오른쪽','right','右'))}</text></svg>`);
}
/* 수 기계 — 넣는 수 → [규칙] → 나오는 수. guess는 예시 두 줄 + 물음 줄, apply는 규칙이 보이는 한 줄. */
function nlMachineHtml(p){
  const cell = v => `<span class="nm-nl-cell nm-nl-num">${esc(String(v))}</span>`;
  const blank = '<span class="nm-nl-cell nm-nl-cell-blank"></span>';
  const arrow = '<span class="nm-nl-arrow">→</span>';
  const mach = label => `<span class="nm-nl-mach">${esc(label)}</span>`;
  if(p.mmode === 'guess'){
    const rows = (Array.isArray(p.examples) ? p.examples : []).map(ex =>
      `<div class="nm-nl-row nm-nl-mrow">${cell(ex[0])}${arrow}${mach('?')}${arrow}${cell(ex[1])}</div>`).join('');
    return nlStage(rows + `<div class="nm-nl-row nm-nl-mrow">${cell(p.target)}${arrow}${mach('?')}${arrow}${blank}</div>`);
  }
  return nlStage(`<div class="nm-nl-row nm-nl-mrow">${cell(p.input)}${arrow}${mach(p.rule || '')}${arrow}${blank}</div>`);
}
function nlCrossHtml(cells){
  const c = k => (cells[k]===null || cells[k]===undefined)
    ? '<span class="nm-nl-cell nm-nl-cell-blank"></span>'
    : `<span class="nm-nl-cell nm-nl-num">${esc(String(cells[k]))}</span>`;
  return nlStage(`<div class="nm-nl-cross">
    <div class="nm-nl-row">${c('top')}</div>
    <div class="nm-nl-row">${c('left')}<span class="nm-nl-plus">✚</span>${c('right')}</div>
    <div class="nm-nl-row">${c('bottom')}</div>
  </div>`);
}
/* 텐프레임 — 5×2 칸에 n개가 차 있고 나머지는 비어 있다(10의 짝꿍). */
/* 10칸 틀 + 물건(젤리 SVG) — frameRead 는 n개가 놓인 틀, framePaint 는 n=0 빈 틀 */
function nlFrameObjHtml(n, tok){
  const cells = []; for(let i=0;i<10;i++) cells.push(`<span class="nm-nl-tf">${i < n ? `<span class="nm-nl-fchip">${nlObjHtml(tok)}</span>` : ''}</span>`);
  return nlStage(`<div class="nm-nl-tenframe">${cells.join('')}</div>`);
}
function nlTenframeHtml(n){
  const cells = []; for(let i=0;i<10;i++) cells.push(`<span class="nm-nl-tf${i < n ? ' nm-nl-tf-on' : ''}"></span>`);
  return nlStage(`<div class="nm-nl-tenframe">${cells.join('')}</div>`);
}
/* 탤리(산가지) 읽기 — 5개씩 4작대기+대각선 하나로 묶어 그린다(전통 tally 표기). */
function nlTallySvg(n){
  const groups = []; let rem = Math.max(0, n|0);
  while(rem > 0){ const g = Math.min(5, rem); groups.push(g); rem -= g; }
  let x = 2, s = '';
  groups.forEach(g => {
    const strokes = Math.min(g, 4);
    for(let i=0;i<strokes;i++){ s += `<line x1="${x}" y1="2" x2="${x}" y2="16"/>`; x += 4; }
    if(g===5){ s += `<line x1="${x-16}" y1="16" x2="${x-2}" y2="2"/>`; }
    x += 5;
  });
  if(!groups.length) x = 6;
  return `<svg class="nm-nl-tally" viewBox="0 0 ${x+2} 18" role="img" aria-label="${esc(lk('탤리','Tally marks','正字计数'))} ${esc(String(n))}">${s}</svg>`;
}
function nlTallyGroupsHtml(groups){
  const valid=(Array.isArray(groups)?groups:[]).filter(n=>Number.isInteger(n)&&n>0);
  return `<div class="nm-nl-tallygroups">${valid.map(n=>nlTallySvg(n)).join('')}</div>`;
}
/* 점 카드(주사위식) — 수↔점 잇기의 오른쪽 카드. */
function nlDiceHtml(n){ let s = ''; for(let i=0;i<n;i++) s += '<i></i>'; return `<span class="nm-nl-dice">${s}</span>`; }
const NL_CIRC = ['①','②','③','④','⑤','⑥'];
/* 잇기(matchLine) — 왼쪽 수 카드, 오른쪽 점/탤리 카드(①②… 꼬리표). 아이는 선으로 잇고,
   정답지는 nlAnswerLabel이 "3→①"식으로 적는다. */
function nlMatchHtml(p){
  const L = (Array.isArray(p.left) ? p.left : []).map(n => `<div class="nm-nl-mcard nm-nl-num">${esc(String(n))}</div>`).join('');
  const R = (Array.isArray(p.right) ? p.right : []).map((n, i) =>
    `<div class="nm-nl-mcard">${p.rightType === 'tally' ? nlTallySvg(n) : nlDiceHtml(n)}<span class="nm-nl-tag">${NL_CIRC[i] || (i+1)}</span></div>`).join('');
  return nlStage(`<div class="nm-nl-match"><div class="nm-nl-mcol">${L}</div><div class="nm-nl-mgap"></div><div class="nm-nl-mcol">${R}</div></div>`);
}
/* 바구니 두 개 — 세기 모드는 묻는 바구니에만 답 칸, 비교 모드는 ○표(칸 없음). */
function nlBasketsHtml(p){
  const one = (bk, key) => {
    if(!bk) return '';
    const asked = p.askMode !== 'compare' && p.askType === key;
    return `<div class="nm-nl-basket"><span class="nm-nl-bk">🧺</span><span class="nm-nl-bk-tag">${esc(nlGlyph(bk.emoji))}</span>`
      + (asked ? `<span class="nm-nl-ansbox"></span><span class="nm-nl-unit">${esc(nlUnitEa())}</span>` : '') + `</div>`;
  };
  return `<div class="nm-nl-baskets">${one(p.basketA, 'A')}${one(p.basketB, 'B')}</div>`;
}

/* widget별 분기 — nl.js가 실제로 채우는 필드만 읽는다(값 검산·형 확인 없이
   생성기 계약을 그대로 신뢰). 값이 없으면 빈 문자열을 돌려 폴백(ask 텍스트만)한다. */
function nlVisualHtml(p){
  const w = p.widget;
  if(!w) return '';
  const EA = nlUnitEa();
  if(w==='numberBond'){
    const ladybug=/무당벌레/.test(p.prompt?.ko||''),right=/오른쪽 날개에/.test(p.prompt?.ko||'');
    const svg = (p.dir==='join' && typeof p.a==='number' && typeof p.b==='number') ? bondSvgTop(p.a, p.b)
      : (typeof p.whole==='number' && typeof p.a==='number') ? bondSvg(p.whole,p.a,ladybug&&right?'right':'left',ladybug) : '';
    const pictured=p.dir==='join'&&typeof p.a==='number'&&typeof p.b==='number';
    if(p.dir==='split'&&typeof p.whole==='number'&&typeof p.a==='number'){
      const split=bondSplitObjectsHtml(p,ladybug&&right,ladybug);
      return nlCard(nlStage(split.whole+svg+split.parts,'nm-nl-stage-bond nm-nl-stage-bond-objects'));
    }
    return svg ? nlCard(nlStage(svg+(pictured?bondJoinObjectsHtml(p):''), 'nm-nl-stage-bond'+(pictured?' nm-nl-stage-bond-objects':''))) : '';
  }
  if(w==='tapCount'){
    if(!Array.isArray(p.items))return '';
    if(p.step===10){
      const coins=p.items.map(()=>`<span class="nm-coin-given" data-coin-given>${nlObjHtml('🪙')}<small>10${esc(lk('원','','元'))}</small></span>`).join('');
      const extra=p.answer/10===p.items.length+1?`<span class="nm-coin-add" data-coin-add>＋<span class="nm-coin-empty"></span></span>`:'';
      return nlCard(nlStage(`<div class="nm-coin-row">${coins}${extra}</div>`),nlAnsBox(lk('원','','元')));
    }
    return nlCard(nlSceneHtml(p.items),nlAnsBox(EA));
  }
  if(w==='tapMake') return nlCard(nlStage(nlDrawKeyHtml(p.emoji)+nlBoardHtml(10)));
  if(w==='frameRead') return typeof p.n==='number' ? nlCard(nlFrameObjHtml(p.n, p.emoji), nlAnsBox(EA)) : '';
  if(w==='framePaint') return nlCard(nlFrameObjHtml(0, p.emoji));
  if(w==='seqFill') return Array.isArray(p.seq) ? nlCard(nlSeqStripHtml(p.seq, p.blank)) : '';
  if(w==='dotToDot') return Array.isArray(p.pts) ? nlCard(nlStage(nlDotsSvg(p.pts)), nlAnsBox(EA)) : '';
  if(w==='pyramid') return Array.isArray(p.rows) ? nlCard(nlPyramidHtml(p.rows)) : '';
  if(w==='tenframe'){
    const n = (p.cubes && Array.isArray(p.cubes.piles)) ? p.cubes.piles[0] : null;
    return typeof n==='number' ? nlCard(nlTenframeHtml(n), nlAnsBox(EA)) : '';
  }
  if(w==='matchLine') return nlCard(nlMatchHtml(p));
  if(w==='gridPaint') return p.gridMode==='single' ? nlCard(nlOrderStripHtml(p.total, [p.emoji])) : nlCard(nlStage(nlBoardHtml(p.total)));
  if(w==='storyCard'){
    if(p.layout==='stairs') return nlCard(nlStairsHtml(p.total, p.mark, p.emoji), nlAnsBox(lk('째 계단','th step','级')));
    if(p.interaction==='tap') return nlCard(nlOrderStripHtml(p.total, p.chars));
    if(p.layout==='row'&&Number.isFinite(p.total)&&Number.isFinite(p.answer)&&Array.isArray(p.chars)&&p.chars.length&&p.answer!==p.total){
      const change=Math.abs(p.answer-p.total),adding=p.answer>p.total,tok=p.chars[0];
      const canonical=p.prompt?.ko||'',given=canonical.match(/(\d+)개를 (?:더 받았|친구에게 줬)/);
      if(given&&Number(given[1])===change){
        const group=(n,gone)=>`<div class="nm-story-group">${Array.from({length:n},()=>`<span${gone?' class="nm-story-given"':''}>${nlObjHtml(tok)}</span>`).join('')}</div>`;
        const h=adding?`<div class="nm-story-change" data-before="${p.total}" data-change="${change}" data-op="+"><section><small>${esc(lk('처음에','At first','原来'))}</small>${group(p.total,false)}</section><b>+</b><section><small>${esc(lk('더 받았어요','Received','又得到'))}</small>${group(change,false)}</section></div>`:`<div class="nm-story-change" data-before="${p.total}" data-change="${change}" data-op="−"><section><small>${esc(lk('친구에게 준 것에 빗금을 그었어요','Given away: crossed out','送出的画了斜线'))}</small><div class="nm-story-group">${Array.from({length:p.total},(_,i)=>`<span${i>=p.total-change?' class="nm-story-given"':''}>${nlObjHtml(tok)}</span>`).join('')}</div></section></div>`;
        return nlCard(nlStage(h),nlAnsBox(EA));
      }
    }
    return nlCard(nlStage(nlGlyphRows(Array.isArray(p.chars) ? p.chars : [])), nlAnsBox(EA));
  }
  if(w==='balanceScale') return nlCard(nlScaleHtml(p.left, p.right, p.emoji));
  if(w==='numberMachine') return nlCard(nlMachineHtml(p));
  if(w==='crossSum') return p.cells ? nlCard(nlCrossHtml(p.cells)) : '';
  if(w==='sortBasket') return Array.isArray(p.items) ? nlCard(nlStage(nlGlyphRows(p.items.map(it => it.e)) + nlBasketsHtml(p))) : '';
  if(w==='tallyBuild') return p.interaction==='read' && typeof p.target==='number'
    ? nlCard(nlStage(Array.isArray(p.tallyGroups)?nlTallyGroupsHtml(p.tallyGroups):nlTallySvg(p.target)), nlAnsBox(EA))
    : nlCard(nlStage(`<div class="nm-nl-tallyboard">${p.startCount>0?nlTallySvg(p.startCount):''}</div>`));
  /* 확장 위젯의 인쇄 — window.NM_NL_PRINT[이름] = { visual(p,K), label(p,K), ask(p,K) } (app/g1/*.print.js) */
  const ext = window.NM_NL_PRINT && window.NM_NL_PRINT[w];
  if(ext && typeof ext.visual === 'function') return ext.visual(p, nlPrintKit()) || '';
  return '';
}
/* 확장 인쇄 도구 — 확장 파일이 exam.js 내부 헬퍼를 직접 못 보므로 여기서 건네 준다 */
function nlPrintKit(){
  return { nlCard, nlStage, nlAnsBox, nlObjHtml, nlGlyphRows, nlTenframeHtml, nlFrameObjHtml, nlBoardHtml, nlChunk, nlDrawKeyHtml,nlDotDetailsSvg,
    esc, lk, pickL, EA: nlUnitEa(), NL_CIRC: typeof NL_CIRC !== 'undefined' ? NL_CIRC : [] };
}
/* 정답지 표기 — 고르는 문항은 인덱스(0/1) 대신 말로. 없으면 null(숫자 그대로). */
function nlAnswerLabel(p){
  const w = p.widget; if(!w) return null;
  if(p.answerLabel) return String(pickL(p.answerLabel));
  { const ext = window.NM_NL_PRINT && window.NM_NL_PRINT[w];
    if(ext && typeof ext.label === 'function'){ const r = ext.label(p, nlPrintKit()); if(r != null) return r; } }
  /* 우리말 서수는 "2째"가 아니라 "둘째"다 — 문항 문장(nl.js ORDINAL)과 같은 말로 적는다. */
  const ORD_KO = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
  const ord = i => lk(`왼쪽에서 ${ORD_KO[i] || i + '째'}`,
    `${i}${i===1?'st':i===2?'nd':i===3?'rd':'th'} from left`, `从左数第${i}个`);
  if((w==='gridPaint' && p.gridMode==='single') || (w==='storyCard' && p.interaction==='tap'))
    return typeof p.targetIndex==='number' ? ord(p.targetIndex + 1) : null;
  if(w==='balanceScale') return p.answer===0 ? lk('왼쪽','left','左') : lk('오른쪽','right','右');
  if(w==='sortBasket' && p.askMode==='compare'){
    const bk = p.answer===0 ? p.basketA : p.basketB;
    return bk ? `${nlGlyph(bk.emoji)} ${lk('바구니','basket','篮子')}` : null;
  }
  if(w==='matchLine' && Array.isArray(p.left) && Array.isArray(p.right))
    return p.left.map(n => `${n}→${NL_CIRC[p.right.indexOf(n)] || '?'}`).join(' ');
  return null;
}
/* 화면 문구 → 인쇄 문구. 톡톡·콕·골라요(화면 탭 동작)를 세어요·○표·써요로. 세 언어 표를 순서대로
   전부 적용한다(각 언어 문구는 서로 겹치지 않아 안전). */
const NL_PRINT_WORDS = [
  ['만 톡톡 세어 보세요', '만 세어 보세요'], ['톡톡 세어 보세요', '세어 보세요'],
  ['친구를 콕! 짚어요', '친구에게 ○표 하세요'], ['를 콕! 짚어요', '에 ○표 하세요'],
  ['쪽 접시를 콕 짚어요', '쪽 접시에 ○표 하세요'], ['더 많은지 콕 짚어요', '더 많은지 ○표 하세요'],
  ['판을 톡톡 눌러 보세요', '판에 그려 보세요'], ['판을 톡톡 눌러 막대를 더해요', '판에 막대를 그려요'],
  ['칸을 정확히', '칸을 정확히'], ['콕콕 칠해요', '색칠해요'],
  ['빈 칸을 골라요', '빈 칸을 채워요'], ['빈 칸에 올 수를 골라요', '빈 칸에 올 수를 써요'],
  ['빈 돌에 올 수를 골라요', '빈 돌에 올 수를 써요'],
  ['위쪽 원을 톡톡 채워요', '위쪽 원을 채워요'], ['빈 원을 톡톡!', '빈 원을 채워요!'],
  ['빈 칸을 눌러 10을 가득 채워 봐요', '빈 칸을 색칠해 10을 가득 채워요'],
  ['왼쪽 수 톡 → 오른쪽 점 그림 톡!', '선으로 이어요'], ['숫자 톡 → 탤리 그림 톡!', '선으로 이어요'],
  ['숫자로 답해요', '숫자로 써요'], ['톡톡 눌러서 바구니에 담고, ', ''],
  ['뛰어세며 톡톡 — 모두 얼마인지 골라요', '뛰어세어 모두 얼마인지 써요'],
  ['1 큰 수를 골라요', '1 큰 수를 써요'], ['1 작은 수를 골라요', '1 작은 수를 써요'],
  ['Tap and count only the', 'Count only the'], ['Tap the board', 'Draw on the board'],
  ['Tap the board to add strokes', 'Draw strokes on the board'],
  ['Tap to fill the top circle', 'Fill the top circle'], ['Tap the empty circle!', 'Fill the empty circle!'],
  ['Tap the empty squares to fill', 'Color the empty squares to fill'],
  ['Tap a number, then tap its dots!', 'Draw lines to match!'], ['Tap a number, then tap its tally!', 'Draw lines to match!'],
  ['Tap to put them in baskets, then count', 'Count'], ['then tap the one with more!', 'then circle the one with more!'],
  ['Tap the heavier pan', 'Circle the heavier pan'], ['Tap the lighter pan', 'Circle the lighter pan'],
  ['Tap along — 10, 20, 30… then pick the total', 'Skip-count 10, 20, 30… and write the total'],
  ['Tap the', 'Circle the'], ['Pick the', 'Write the'], ['Paint exactly', 'Color exactly'],
  ['只点', '数一数'], ['数一数数一数', '数一数'],
  ['个朋友，点一点！', '个朋友，圈出来！'], ['点一点从左边数', '圈出从左边数'], ['点一点从右边数', '圈出从右边数'],
  ['点一点更重的那边', '圈出更重的那边'], ['点一点更轻的那边', '圈出更轻的那边'], ['点一点数量更多的那个', '圈出数量更多的那个'],
  ['点一点板子加一笔', '在板上画一笔'], ['点一点板子', '在板上画一画'],
  ['点空格把10填满', '涂满空格凑成10'], ['点一点填满上面的圆', '填满上面的圆'], ['点一点空圆', '填上空圆'],
  ['先点左边的数，再点右边的点图！', '用线连一连！'], ['先点数字，再点它的计数符号！', '用线连一连！'],
  ['点一点放进篮子，再', ''], ['跳着数，选出', '跳着数，写出'], ['选出', '写出'], ['点一点，', '']
];
function nlPrintAsk(p){
  if(p.widget==='pyramid'&&examLang()==='ko')return p.dir==='down'?'위에서 나란히 있는 두 돌의 수를 더해 아래 빈 돌에 써 보세요.':'바로 옆 두 돌의 수를 더해 위의 빈 돌에 써 보세요.';
  if(p.widget==='dotToDot'||p.widget==='g13Dots'){
    const order=p.order==='down'?lk('가장 큰 수부터 작은 수 순서대로 점을 이어요.','Join the dots from the largest number down.','从最大的数开始，按从大到小的顺序连点。'):lk('1부터 차례대로 점을 이어요.','Join the dots in order from 1.','从1开始按顺序连点。');
    return order+' '+lk('어떤 그림이 나타날지 상상해 보세요! 점은 모두 몇 개일까요?','Imagine what picture will appear! How many dots are there?','想象会出现什么图画！一共有几个点？');
  }
  { const ext = window.NM_NL_PRINT && p.widget && window.NM_NL_PRINT[p.widget];
    if(ext && typeof ext.ask === 'function'){ const r = ext.ask(p, nlPrintKit()); if(r != null) return r; } }
  let s = String(pickL(p.prompt) || '');
  NL_PRINT_WORDS.forEach(([a, b]) => { if(a && s.indexOf(a) >= 0) s = s.split(a).join(b); });
  /* 영어 지시문은 한국어보다 길어 4줄이 되며 그림 칸을 밀어 넘쳤다(과정 0 10회차, 2026-11-27) — 인쇄에서만 한국어만큼 짧게 */
  if(p.widget==='numberBond'&&p.dir==='split'&&examLang()==='en')
    s=s.replace(/^Split (\d+) (.+?) onto two plates\. One has (\d+) — how many on the other\? (?:Tap|Fill) the empty circle!$/,'$1 $2 on two plates. One has $3. How many on the other?')
      .replace(/ — how many on the (left|right) wing\? (?:Tap|Fill) the empty circle!$/,'. How many on the $1 wing?');
  if(p.widget==='numberBond'&&p.dir==='split')s+=' '+(/무당벌레/.test(p.prompt?.ko||'')?lk('빈 날개에 점도 그려 보세요.','Draw the spots on the empty wing too.','也在空翅膀上画出点。'):lk('빈 접시에 그림도 그려 보세요.','Draw them on the empty plate too.','也在空盘子里画出物品。'));
  if(p.widget==='tapCount'&&p.step===10)s=s.replace('한 닢','한 개');
  /* 점 잇기·길 잇기의 답은 "점이 모두 몇 개"다(생성기 계약) — 화면에선 다 이으면 끝이라 물음이
     프롬프트에 없다. 인쇄물엔 답 칸이 있으니 무엇을 쓰는지 한 줄 덧붙인다(2026-09-19). */
  if(p.widget === 'dotToDot') s += ' ' + lk('점은 모두 몇 개일까요?', 'How many dots are there?', '一共有几个点？');
  return s;
}

/* 인쇄는 tex만 쓰고 prompt는 버린다 — 대부분은 `3 + 1 = □`처럼 tex만으로 문항이
   성립하니 그게 맞다(프롬프트를 다 실으면 "3 더하기 1은 얼마일까요?"가 문항마다
   붙어 지저분해진다). 그런데 질문이 프롬프트에만 있는 유형이 있다:
     DV6 배수판별법  tex="21□"        — 몇의 배수인지가 프롬프트에만 있어 풀 수 없음
     EL3 크기 비교   tex="13-3 ○ 9+11" — ○에 부등호를 넣으란 건지 값을 쓰란 건지 불명
   판별: 빈칸 기호(□·○)가 있는데 관계식 기호가 하나도 없으면 그것만으로는 물음이
   성립하지 않는다. 이때만 프롬프트를 질문 줄로 싣는다. 분수 계산식처럼 빈칸이 없는
   것은 제외된다 — 그쪽 프롬프트는 통분 방법·LCM을 알려 주는 힌트라 실으면 답이 샌다. */
/* 맨 식(관계식도 빈칸도 없는 식)인데 단계 풀이를 갖는 문항 — 인쇄에서 단계를 실어야 한다.
   예: FR4L1 `2/3 + 4/5`는 정답이 "통분한 뒤의 분자"(22)뿐이라, 인쇄물엔 분모가
   어디에도 없어 학생이 22/15를 쓸 수가 없었다. 더 나쁜 것은 FR3L2·FR4L2로,
   정답키가 마지막 단계인 "정수 부분"만이라 `2 1/6 - 1 2/6`의 정답지가 0이었다
   (실제 답은 5/6). 화면은 단계마다 물어보니 성립하는데 인쇄가 그 구조를 버린 탓이다.
   그래서 인쇄도 화면과 같이 단계를 묻는다 — 정답지는 단계별 답을 순서대로 싣는다. */
/* ⚠️ 문장제(p.word)는 여기서 늘 null이 돌아간다 — 아래 fillPrintGrid의 word 분기가
   본문·물음·보기·식 틀을 통째로 그리므로 레이아웃 주인이 하나여야 하기 때문이다.
   그래서 **문장제가 steps에 식을 실으면 인쇄물에서 조용히 사라진다.** 문장제의 식은
   반드시 `p.wordEqn`으로 넘길 것(WP4가 그렇게 한다). */
function printSteps(p){
  const tex = String(p.tex||'');
  if(/\\square|\\bigcirc/.test(tex)) return null;
  if(/=|\\equiv|\\Rightarrow/.test(tex)) return null;
  const st = Array.isArray(p.steps) ? p.steps.filter(s => s && s.tex) : [];
  return st.length ? st : null;
}

// These exact levels keep an essential condition in prompt, outside tex.
// Print only that condition (not the generator's solution hint), in every
// question and teaching example so later practice pages stand on their own.
const W2_LEVEL_PRINT_CONDITIONS = {
  'MD26@3':{ko:'다음 이차방정식이 중근을 갖도록 하는 k의 값을 구하시오.',en:'Find k so that the quadratic equation has a repeated root.',zh:'求使下列一元二次方程有重根的k值。'},
  'MD20@5':{ko:'공통인수를 묶고, 두 괄호의 상수는 작은 수부터 쓰시오.',en:'Factor out the common factor; write the constants in the two brackets in ascending order.',zh:'提取公因数，两个括号中的常数按从小到大填写。'},
  'MD25@3':{ko:'두 빈칸에는 작은 수부터 차례로 쓰시오.',en:'Fill the two blanks in ascending order.',zh:'两个空格按从小到大填写。'},
  'MD93@2':{ko:'P(a)=0을 만족하는 정수 a를 구하시오.',en:'Find the integer a such that P(a)=0.',zh:'求满足P(a)=0的整数a。'},
  'MD93@3':{ko:'α는 주어진 다항식의 정수 근입니다. 빈칸에 알맞은 계수를 쓰시오.',en:'α is the integer root of the given polynomial. Fill in the missing coefficient.',zh:'α是所给多项式的整数根。填写所缺的系数。'}
};
function levelPrintCondition(threadId,level){return pickL(W2_LEVEL_PRINT_CONDITIONS[threadId+'@'+level])||'';}
function printConditionHtml(condition){return condition?`<div class="nm-print-ask nm-print-condition">${esc(condition)}</div>`:'';}

function printAskText(p, threadId){
  /* 문장제(p.word)는 아래 word 분기가 본문·물음·보기를 통째로 그린다. 여기서
     prompt를 또 실으면 같은 문장이 카드에 두 번 찍힌다 — WP 스레드를 붙이며
     실제로 그렇게 나왔다(2026-08-29). */
  if(p.word) return '';
  // These questions keep an essential condition or the requested quantity in
  // prompt. An equation with a box alone is not a complete question.
  if(p.printPrompt) return pickL(p.printPrompt);
  if(threadId==='MD153' && /\\Rightarrow\\\s+d=/.test(p.tex||'')) return lk('모든 자연수 n에서 f(n)을 나누어떨어지게 하는 가장 큰 자연수 d를 구하세요.','Find the greatest positive integer d that divides f(n) for every positive integer n.','求对所有正整数n都整除f(n)的最大正整数d。');
  if(threadId==='MD153' && /n_0/.test(p.tex||'')) return lk('n≥n₀인 모든 자연수 n에서 부등식이 성립하도록 하는 가장 작은 자연수 n₀을 구하세요.','Find the least positive integer n₀ for which the inequality holds for every integer n≥n₀.','求使不等式对所有n≥n₀的正整数n都成立的最小正整数n₀。');
  if(threadId==='MD153' && /k\+1/.test(p.tex||'')) return lk('n=k에서 n=k+1로 넘어갈 때 더하는 항을 정리해 빈칸을 채우세요.','Simplify the added term when passing from n=k to n=k+1, and fill in the box.','整理从n=k到n=k+1时增加的一项，并填空。');
  if(/^(MD34|MD85|MD96|MD98|MD99|MD100|MD101|MD104|MD105|MD107|MD109|MD110|MD111|MD118|MD127|MD147|MD150|MD153|MD156|MD158|MD159)$/.test(threadId||'')) return pickL(p.prompt);
  if(p.numline) return pickL(p.prompt);
  /* 좌표평면 문항(2026-09-21) — 그림이 곧 문제라 물음 줄이 없어도 뜻이 통하고, 개념 패널이
     읽는 법을 이미 말한다. 안 막으면 같은 문장이 한 쪽에 6번 찍힌다(MD67 실측). */
  if(p.graph) return '';
  const tex = String(p.tex||'');
  /* tex가 아예 없는 유형 — nl.js(수의 나라, 유아) 16개 생성기가 이 경우다. 다른
     158개 스레드는 전부 tex를 주므로(가장 짧아도 "3+2=□") 이 분기를 타지 않는다.
     문항 전체가 prompt 문장에만 있으므로 그걸 그대로 질문 줄로 싣는다. */
  if(!tex) return p.widget ? nlPrintAsk(p) : pickL(p.prompt);
  if(!/\\square|\\bigcirc/.test(tex)) return '';
  if(/=|\\equiv|\\Rightarrow|<|>|\\ge|\\le/.test(tex)) return '';
  return pickL(p.prompt);
}

/* 보기(선택지) — 문장제만 쓴다. 답이 보기 번호이므로 번호가 인쇄물에 있어야
   학생이 답을 쓸 수 있다(답 환원 원칙: 답은 정수 또는 보기 번호). */
function wordChoices(p){
  const choices = pickChoices(p);
  if(!choices) return null;
  const ul = document.createElement('ul');
  ul.className = 'nm-print-choices';
  choices.forEach((c, i) => {
    const li = document.createElement('li');
    li.textContent = `${i+1}) ${c}`;
    ul.appendChild(li);
  });
  return ul;
}

function fillPrintGrid(problems, problemGrid, answerGrid, opts){
  opts = opts || {};
  /* numStart — 여러 페이지에 걸쳐 이어 붙일 때(로드맵 세션 20문항/페이지) 번호가
     페이지마다 1로 리셋되면 안 된다. 기본 0(기존 호출부는 그대로 1부터). */
  const numStart = opts.numStart || 0;
  /* 열 수는 내용이 정한다. 통합 전에는 그리드 학습지가 4열, 드릴 인쇄가 2열로 서로
     달랐는데, 한쪽으로 고정하면 어느 한쪽이 반드시 망가진다 — 2열로 고정하면 50문항
     연산지가 두 배로 두꺼워지고, 4열로 고정하면 고등 긴 수식이 칸을 넘친다.
     그래서 문장제가 하나라도 있거나 수식이 길면 2열, 짧은 연산뿐이면 4열로 간다.
     로드맵 세션 인쇄(nm-print-grid-20/-10)는 열 수를 스스로 고정하므로 이 자동
     판정을 건너뛴다(skipGridClass). */
  if(!opts.skipGridClass){
    const longest = problems.reduce((m, p) =>
      /* 십진블록·수직선·NL 그림(prompt-only, 늘 tex 없음)은 넓어서 좁은 칸에 못
         들어간다 — 문장제와 같이 취급 */
      Math.max(m, (p.word || p.base10 || p.numline || p.graph || !p.tex) ? Infinity : String(p.tex||'').length), 0);
    problemGrid.classList.add('nm-print-grid');
    problemGrid.classList.toggle('nm-print-grid-dense', longest <= 26);
  } else {
    problemGrid.classList.add('nm-print-grid');
  }

  const bond = !!opts.bond;

  problems.forEach((p, i) => {
    /* 수 묶음: 전체는 cubes.moveTo, 빈칸은 정답, 아는 부분은 그 나머지.
       opts.bond는 단일 스레드 호출(renderPrint 등)이 쓰는 호출 단위 플래그이고,
       p.__bond는 여러 스레드가 한 페이지에 섞이는 혼합 인쇄(renderMixedSheet)가
       문제 하나하나에 미리 표시해 둔 값이다 — 스레드별로 다를 수 있어 콜 단위
       플래그 하나로는 표현이 안 된다. */
    const bw = (bond || p.__bond) && p.cubes && typeof p.cubes.moveTo === 'number'
      && typeof p.answer === 'number' ? p.cubes.moveTo : null;
    /* nl.js(수의 나라)는 tex를 아예 안 주므로 tex가 없을 때만 계산한다 — 다른
       158개 스레드는 항상 tex가 있어 이 분기를 타지 않는다(위 nlVisualHtml 설명 참조). */
    const nlHtml = (bw === null && !p.tex) ? nlVisualHtml(p) : '';
    const v = (p.word || bw !== null || nlHtml || p.graph) ? null : parseVert(p.tex);
    const card = document.createElement('div');
    card.className = 'nm-print-item'
      + (v ? ' nm-print-item-vp' : '')
      + (bw !== null ? ' nm-print-item-bond' : '')
      /* 문장제 칸 — 장 경계에서 갈라지지 않게 한다(위 CSS). `word`를 내는 생성기는
         문장제(wp.js)뿐이라 이 표시는 다른 스레드에 붙지 않는다. */
      + (p.word ? ' nm-print-item-word' : '')
      + ((p.base10 || p.numline || p.graph || nlHtml) ? ' nm-print-item-vis' : '');
    const numEl = document.createElement('span');
    numEl.className = 'nm-q-num';
    numEl.textContent = circled(numStart+i+1);
    card.appendChild(numEl);

    const ask = printAskText(p);
    if(ask){
      const askEl = document.createElement('div');
      askEl.className = 'nm-print-ask';
      askEl.textContent = ask;
      card.appendChild(askEl);
    }

    if(bw !== null){
      const holder = document.createElement('div');
      holder.innerHTML = bondSvg(bw, bw - p.answer);
      card.appendChild(holder.firstChild);
    } else if(p.scatterPlot){
      const holder = document.createElement('div');
      holder.innerHTML = scatterPlotHtml(p,false);
      if(holder.firstChild) card.appendChild(holder.firstChild);
      const t = document.createElement('div'); t.className = 'nm-q-tex';
      renderKaTeX(p.tex || '', t); card.appendChild(t);
    } else if(p.graph){
      const holder = document.createElement('div');
      holder.innerHTML = graphSvg(p.graph);
      if(holder.firstChild) card.appendChild(holder.firstChild);
      const t = document.createElement('div'); t.className = 'nm-q-tex';
      renderKaTeX(p.tex || '', t); card.appendChild(t);
    } else if(p.base10 || p.numline){
      const holder = document.createElement('div');
      holder.innerHTML = p.base10 ? base10Html(p.base10) : numlineSvg(p.numline);
      if(holder.firstChild) card.appendChild(holder.firstChild);
      else { const t = document.createElement('div'); t.className='nm-q-tex';
             renderKaTeX(p.tex||'', t); card.appendChild(t); }
    } else if(nlHtml){
      const holder = document.createElement('div');
      holder.innerHTML = nlHtml;
      while(holder.firstChild) card.appendChild(holder.firstChild);
    } else if(p.word){
      const texEl = document.createElement('div');
      texEl.className = 'nm-print-word';
      texEl.innerHTML = wordHtml(pickL(p.word), 'nm-w2-tex');
      card.appendChild(texEl);
      /* 물음이 본문과 따로 있는 문장제(WP 스레드) — 본문만 찍으면 무엇을 묻는지
         알 수 없다. 인쇄물만 보고 풀 수 있어야 한다는 원칙 그대로. */
      if(p.wordAsk){
        const askEl = document.createElement('div');
        askEl.className = 'nm-print-wordask';
        askEl.textContent = pickL(p.wordAsk);
        card.appendChild(askEl);
      }
      if(p.scene){ const scn = document.createElement('div'); scn.innerHTML = wpSceneHtml(p); card.appendChild(scn.firstChild); }
      const ch = wordChoices(p);
      if(ch) card.appendChild(ch);
      /* 답이 '식'인 문장제(WP4)는 답 줄 대신 식 틀을 그린다 — 학생이 채우는 자리가
         곧 식이라, 그 아래 "답: ____"을 또 그리면 어디에 쓰라는 건지 흐려진다.
         식은 기호뿐이라 세 언어가 같다(pickL이 문자열도 그대로 돌려준다). */
      if(p.wordEqn){
        card.classList.add('nm-print-item-eq');   /* 장 경계에서 갈라지지 않게(위 CSS) */
        const eq = document.createElement('div');
        eq.className = 'nm-print-word-eq';
        eq.textContent = pickL(p.wordEqn);
        card.appendChild(eq);
      } else {
        const blank = document.createElement('div');
        blank.className = 'nm-print-word-blank';
        blank.textContent = lk('답', 'Answer', '答') + ': __________';
        card.appendChild(blank);
      }
    } else if(v){
      const vp = document.createElement('div');
      vp.className = 'nm-print-vp';
      vp.innerHTML = `<div class="nm-print-vp-top">${esc(v.a)}</div>
<div class="nm-print-vp-mid"><span class="nm-print-vp-op">${esc(v.op)}</span><span>${esc(v.b)}</span></div>
<div class="nm-print-vp-line"></div>
<div class="nm-print-vp-bot">&nbsp;</div>`;
      card.appendChild(vp);
    } else {
      const texEl = document.createElement('div');
      texEl.className = 'nm-q-tex';
      renderKaTeX(p.tex || '', texEl);
      card.appendChild(texEl);
    }

    /* 단계 풀이를 묻는 문항은 단계 줄을 함께 인쇄한다(위 printSteps 설명 참조) */
    const steps = printSteps(p);
    if(steps){
      const box = document.createElement('div');
      box.className = 'nm-print-steps';
      steps.forEach(s => {
        const row = document.createElement('div');
        row.className = 'nm-print-step';
        renderKaTeX(s.tex || '', row);
        box.appendChild(row);
      });
      card.appendChild(box);
    }
    problemGrid.appendChild(card);

    const ak = document.createElement('div');
    ak.className = 'nm-ak-item';
    ak.appendChild(document.createTextNode(`${circled(numStart+i+1)} `));
    if(steps){
      /* 단계별 답을 순서대로 — 인쇄물이 단계를 묻고 있으므로 정답지도 그래야 한다 */
      ak.appendChild(document.createTextNode(steps.map(s => fmtAns(s.blank)).join(' , ')));
    } else {
      const akTex = ansTex(p);
      if(akTex){
        const akSpan = document.createElement('span');
        renderKaTeX(akTex, akSpan);
        ak.appendChild(akSpan);
      } else {
        /* 보기형 문장제는 번호만 찍으면 채점하는 사람이 그 번호가 무엇인지 모른다 */
        const note = pickL(p.answerNote);
        ak.appendChild(document.createTextNode(
          String(fmtAns(p.answer)) + (note ? ` (${note})` : '')));
      }
    }
    answerGrid.appendChild(ak);
  });
}

/* 세로셈 파싱: "a OP b = \square" 형태 */
function parseVert(tex){
  /* ÷ 는 받지 않는다(2026-11-21) — 나눗셈을 덧셈처럼 세로로 쌓으면 없는 꼴이 된다. */
  const m = (tex||'').match(/^([\d.]+)\s*([+\-×]|\\times)\s*([\d.]+)\s*=\s*\\square\s*$/);
  if(!m) return null;
  const opMap={'\\times':'×','-':'−'};
  return {a:m[1], op:opMap[m[2]]||m[2], b:m[3]};
}

/* ── 문장제(Word Problem) 변환 ─────────────────────────
   단순 사칙 "a OP b = □" 문제를 교과서식 문장제로 감싼다.
   시드 rng로 이름·소재를 뽑아 인쇄 재현성 유지. */
/* 이름·사물은 언어마다 그 언어에서 자연스러운 것을 따로 쓴다 —
   engine/threads/wp.js NAMES/OBJECTS와 같은 관례(이름 짝도 그대로). */
const WP_NAMES=[
  {ko:'민수',en:'Emma',pr:'She',zh:'小明'},{ko:'지우',en:'Liam',pr:'He',zh:'小红'},
  {ko:'서연',en:'Olivia',pr:'She',zh:'小刚'},{ko:'하준',en:'Noah',pr:'He',zh:'小美'},
  {ko:'다은',en:'Mia',pr:'She',zh:'小强'},{ko:'시우',en:'Lucas',pr:'He',zh:'小丽'},
  {ko:'유나',en:'Ava',pr:'She',zh:'小龙'},{ko:'도윤',en:'Ethan',pr:'He',zh:'小雨'},
  {ko:'예준',en:'Sophie',pr:'She',zh:'小云'},{ko:'소율',en:'Ben',pr:'He',zh:'小杰'}];
/* ko=[명사,수량사] · en=[단수,복수] · zh=[명사,양사] */
const WP_ITEMS=[
  {ko:['사과','개'],en:['apple','apples'],zh:['苹果','个']},
  {ko:['구슬','개'],en:['marble','marbles'],zh:['珠子','颗']},
  {ko:['색종이','장'],en:['sheet of colored paper','sheets of colored paper'],zh:['彩纸','张']},
  {ko:['스티커','장'],en:['sticker','stickers'],zh:['贴纸','张']},
  {ko:['사탕','개'],en:['candy','candies'],zh:['糖果','颗']},
  {ko:['동화책','권'],en:['storybook','storybooks'],zh:['故事书','本']},
  {ko:['연필','자루'],en:['pencil','pencils'],zh:['铅笔','支']},
  {ko:['쿠키','개'],en:['cookie','cookies'],zh:['饼干','块']},
  {ko:['캐릭터 카드','장'],en:['character card','character cards'],zh:['角色卡片','张']},
  {ko:['블록','개'],en:['block','blocks'],zh:['积木','块']}];
/* n개의 사물 — 단복수 일치 */
function enCount(n,pair){ return n+' '+(n===1?pair[0]:pair[1]); }
function kJosa(word, withBatchim, without){
  if(window.NM_RNG.koJosa)return NM_RNG.koJosa(word,withBatchim,without);
  const code = word.charCodeAt(word.length-1);
  if(code<0xAC00||code>0xD7A3) return word+without;
  return ((code-0xAC00)%28>0) ? word+withBatchim : word+without;
}
/* 회차 안에서 이름·사물이 겹치지 않게(2026-09-06) — used:{names:Set, items:Set}. 뽑은 index 가
   이미 쓰였으면 다음 index 로 돌려 가며 빈 것을 잡는다(10개 안에서 6문항이라 늘 남는다).
   index 순서로만 결정되므로 같은 시드면 같은 배정. */
function pickUnused(list, rng, usedSet){
  const n = list.length;
  let idx = (rng()*n)|0;
  if(usedSet && usedSet.size < n){
    let tries = 0;
    while(usedSet.has(idx) && tries++ < n) idx = (idx + 1) % n;
  }
  if(usedSet) usedSet.add(idx);
  return list[idx];
}
/* 반환 {ko,en,zh, unit:{ko,en,zh}} — unit 은 정답지·답 줄이 단위("80장")를 붙이는 데 쓴다.
   applyWordProblems 가 p.word(세 언어 문장)와 p.wordUnit 으로 나눠 싣는다(pickL 이 p.word 를
   언어 키로 고르므로 문장 객체에 다른 키를 섞지 않는다).
   틀(frame)은 +·− 에 3개씩(2026-09-06) — 여섯 문항이 한 문장 틀에 명사만 바뀌어 나갔었다.
   새 틀은 반드시 세 언어를 함께 갖춘다(pickL 이 화면 언어로 고른다). ×·÷ 는 예전 한 틀 그대로. */
/* ── 분수·소수 문장제 (2026-09-08, 원장 "분수 소수 사용해야지") ──────────
   정수 `a○b=□` 밖의 식은 여기서 서술자(desc)로 풀어 window.NM_WORD_FRAMES 의
   프레임 함수(app/word-frames-fraction.js · word-frames-decimal.js)에 넘긴다.
   프레임은 **문장만** 만든다(ko·en·zh + 단위). 답 표기(정답지)는 엔진이
   rhs 형태와 p.answer 로 계산한다(p.wordAnswerTex) — 프레임이 답을 건드리면
   드릴 채점과 어긋날 수 있어 금지.
   '='가 없는 식(FR4 L1 `1/2 + 3/6` 처럼 빈칸이 통분 분모인 단계 문항)은 빈칸의
   뜻을 모르므로 문장제로 만들지 않는다 — 학습지는 wordAlts 로 다른 드릴을 찾는다. */
const FRAC_RE = /\\d?frac\{(\d+)\}\{(\d+)\}/;
function parseFracTerm(t){
  t = t.trim();
  let m = t.match(/^(\d+)?\s*\\d?frac\{(\d+)\}\{(\d+)\}$/);
  if(m) return { w:+(m[1]||0), n:+m[2], d:+m[3] };
  m = t.match(/^(\d+)$/);
  if(m) return { w:+m[1], n:0, d:1 };
  return null;
}
function fracStr(f){
  if(!f.d || f.d === 1) return String(f.w);
  return (f.w ? f.w + ' ' : '') + f.n + '/' + f.d;
}
function fracVal(f){ return f.w + (f.d ? f.n / f.d : 0); }
function parseFracExpr(tex){
  const t = String(tex||'').replace(/\\dfrac/g,'\\frac').replace(/\s+/g,' ').trim();
  if(!FRAC_RE.test(t)) return null;
  const m = t.match(/^(.+?)\s*(\+|-|−|\\times|\\div)\s*(.+?)\s*=\s*(.+)$/);
  if(!m) return null;
  const a = parseFracTerm(m[1]), b = parseFracTerm(m[3]);
  if(!a || !b) return null;
  const opMap = {'\\times':'×','\\div':'÷','-':'−'};
  const op = opMap[m[2]] || m[2];
  const r = m[4].trim();
  let rhs = null, mm;
  if((mm = r.match(/^\\frac\{\\square\}\{(\d+)\}$/))) rhs = { form:'num', d:+mm[1] };
  else if((mm = r.match(/^\\square\s*\\frac\{(\d+)\}\{(\d+)\}$/))) rhs = { form:'mixed', n:+mm[1], d:+mm[2] };
  else if(/^\\square$/.test(r)) rhs = { form:'plain' };
  if(!rhs) return null;
  if(op === '−' && fracVal(a) < fracVal(b)) return null;
  return { kind:'frac', op, a, b, rhs, aStr:fracStr(a), bStr:fracStr(b),
           sameDen: a.d === b.d, aIsInt: a.d === 1, bIsInt: b.d === 1 };
}
function parseDecExpr(tex){
  const t = String(tex||'').replace(/\\dfrac/g,'\\frac').replace(/\s+/g,' ').trim();
  const m = t.match(/^(\d+(?:\.\d+)?)\s*(\+|-|−|\\times|\\div)\s*(\d+(?:\.\d+)?)\s*=\s*(.+)$/);
  if(!m) return null;
  if(m[1].indexOf('.') < 0 && m[3].indexOf('.') < 0) return null;   /* 정수끼리는 parseVert 몫 */
  const opMap = {'\\times':'×','\\div':'÷','-':'−'};
  const op = opMap[m[2]] || m[2];
  const r = m[4].trim();
  let rhs = null, mm;
  if((mm = r.match(/^\\frac\{\\square\}\{(\d+)\}$/))) rhs = { form:'num', d:+mm[1] };
  else if((mm = r.match(/^(\d+)\.\\square$/))) rhs = { form:'dec', int:mm[1] };
  else if(/^\\square$/.test(r)) rhs = { form:'plain' };
  if(!rhs) return null;
  const aNum = +m[1], bNum = +m[3];
  if(!isFinite(aNum) || !isFinite(bNum) || aNum > 100000 || bNum > 100000) return null;
  if(op === '−' && aNum < bNum) return null;
  const digits = Math.max((m[1].split('.')[1]||'').length, (m[3].split('.')[1]||'').length);
  return { kind:'dec', op, a:m[1], b:m[3], aNum, bNum, rhs, digits,
           aIsInt: m[1].indexOf('.') < 0, bIsInt: m[3].indexOf('.') < 0 };
}
/* 평균 — EL4. "(19 + 9 + 14) \div 3 = \square"(평균 구하기) 와
   "(11 + 18 + 9 + 18 + \square) \div 5 = 16"(평균이 주어지고 빠진 수 찾기) 두 모양.
   빈칸이 괄호 안에 있으면 blankIndex 로 알려 준다(문장이 "어떤 수"를 물어야 하므로). */
function parseAvgExpr(tex){
  const t = String(tex||'').replace(/\s+/g,' ').trim();
  const m = t.match(/^\(([^()]+)\)\s*\\div\s*(\d+)\s*=\s*(\\square|\d+)$/);
  if(!m) return null;
  const parts = m[1].split('+').map(x => x.trim());
  const k = +m[2];
  if(!parts.length || parts.length !== k || k < 2 || k > 8) return null;
  let blankIndex = -1;
  for(let i=0;i<parts.length;i++){
    if(/^\\square$/.test(parts[i])){ if(blankIndex >= 0) return null; blankIndex = i; }
    else if(!/^\d+$/.test(parts[i])) return null;
  }
  const avgGiven = /^\d+$/.test(m[3]) ? +m[3] : null;
  if(blankIndex >= 0 && avgGiven == null) return null;   /* 빈칸 둘 — 문장으로 못 만든다 */
  if(blankIndex < 0 && avgGiven != null) return null;    /* 물을 것이 없다 */
  return { kind:'avg', nums:parts, k, blankIndex, avg:avgGiven, rhs:{form:'plain'} };
}
/* 비와 비율 — MX3 의 "비교하는 양"(□ ÷ 470 = 50%) · "기준량"(235 ÷ □ = 50%) 두 모양만.
   비율→백분율·할푼리·간단한 비(L1~L3)는 변환식이라 문장제로 만들지 않는다. */
function parsePercentExpr(tex){
  const t = String(tex||'').replace(/\s+/g,' ').trim();
  const m = t.match(/^(\\square|\d+)\s*\\div\s*(\\square|\d+)\s*=\s*(\d+)\s*\\,?\s*\\%$/);
  if(!m) return null;
  const partBlank = m[1] === '\\square', baseBlank = m[2] === '\\square';
  if(partBlank === baseBlank) return null;               /* 둘 다이거나 둘 다 아니면 제외 */
  const pct = +m[3];
  if(!(pct > 0) || pct > 1000) return null;
  return { kind:'pct', mode: partBlank ? 'part' : 'base',
           part: partBlank ? null : m[1], base: baseBlank ? null : m[2],
           pct:String(pct), rhs:{form:'plain'} };
}
/* 정답지용 답 표기 — 빈칸(p.answer)을 rhs 형태에 맞춰 온전한 값으로. */
function wordAnswerTex(desc, answer){
  if(answer == null) return null;
  const rhs = desc.rhs;
  if(Array.isArray(answer)){
    if(answer.length === 2) return `\\dfrac{${answer[0]}}{${answer[1]}}`;
    if(answer.length === 3) return `${answer[0]}\\dfrac{${answer[1]}}{${answer[2]}}`;
    return null;
  }
  if(rhs.form === 'num'){
    if(desc.kind === 'dec'){
      const v = answer / rhs.d;
      return String(+v.toFixed(String(rhs.d).length - 1));
    }
    return `\\dfrac{${answer}}{${rhs.d}}`;
  }
  if(rhs.form === 'mixed') return `${answer}\\dfrac{${rhs.n}}{${rhs.d}}`;
  if(rhs.form === 'dec') return `${rhs.int}.${answer}`;
  return String(answer);
}
function wordifyExtended(p, rng, used){
  const REG = window.NM_WORD_FRAMES || {};
  const desc = parseFracExpr(p.tex||'') || parseDecExpr(p.tex||'')
            || parseAvgExpr(p.tex||'') || parsePercentExpr(p.tex||'');
  if(!desc) return null;
  const fn = desc.kind === 'frac' ? REG.fraction
           : desc.kind === 'dec'  ? REG.decimal
           : desc.kind === 'avg'  ? REG.average
           : REG.percent;
  if(typeof fn !== 'function') return null;
  const ctx = { rng, used, names:WP_NAMES, pickUnused, kJosa, enCount };
  let w = null;
  try { w = fn(desc, ctx); } catch(e){ w = null; }
  if(!w || !w.ko || !w.en || !w.zh) return null;
  const tex = wordAnswerTex(desc, p.answer);
  if(tex) w.answerTex = tex;
  return w;
}
function wordifyProblem(p, rng, used){
  const v = parseVert(p.tex||'');
  if(!v) return wordifyExtended(p, rng, used);
  if(v.a.indexOf('.')>=0 || v.b.indexOf('.')>=0) return wordifyExtended(p, rng, used);
  const a=+v.a, b=+v.b;
  if(!isFinite(a)||!isFinite(b)||a>100000||b>100000) return null;
  used = used || {};
  const who = pickUnused(WP_NAMES, rng, used.names);
  const pick = pickUnused(WP_ITEMS, rng, used.items);
  const item=pick.ko[0], unit=pick.ko[1];
  const enPair=pick.en, enMany=pick.en[1], zhN=pick.zh[0], zhU=pick.zh[1];
  const nameJ = kJosa(who.ko,'이는','는');
  const itemJ = kJosa(item,'을','를');
  const bUnitJ = b+kJosa(unit,'을','를');
  const unitObj = {ko:unit, en:enMany, zh:zhU};
  const done = w => { w.unit = unitObj; return w; };
  /* 세 언어를 한 번에 만든다 — 이름·사물은 같은 index라 언어를 바꿔도 같은 상황. */
  switch(v.op){
    case '+': {
      const frame = (rng()*3)|0;
      if(frame === 1){
        /* 두 사람이 각각 — 이름 둘 */
        const who2 = pickUnused(WP_NAMES, rng, used.names);
        const name2J = kJosa(who2.ko,'이는','는');
        return done({
          ko:`${nameJ} ${itemJ} ${a}${unit}, ${name2J} ${b}${unit} 가지고 있어요. 두 사람이 가진 ${kJosa(item,'은','는')} 모두 몇 ${unit}일까요?`,
          en:`${who.en} has ${enCount(a,enPair)} and ${who2.en} has ${b}. How many ${enMany} do they have together?`,
          zh:`${who.zh}有${a}${zhU}${zhN}，${who2.zh}有${b}${zhU}。两人一共有多少${zhU}？`});
      }
      if(frame === 2){
        return done({
          ko:`${nameJ} 어제 ${itemJ} ${a}${unit} 모았고, 오늘 ${b}${unit} 더 모았어요. 이틀 동안 모은 ${kJosa(item,'은','는')} 모두 몇 ${unit}일까요?`,
          en:`${who.en} collected ${enCount(a,enPair)} yesterday and ${b} more today. How many ${enMany} did ${who.pr.toLowerCase()} collect in the two days?`,
          zh:`${who.zh}昨天收集了${a}${zhU}${zhN}，今天又收集了${b}${zhU}。两天一共收集了多少${zhU}？`});
      }
      return done({
        ko:`${nameJ} ${itemJ} ${a}${unit} 가지고 있어요. ${bUnitJ} 더 받으면 모두 몇 ${unit}일까요?`,
        en:`${who.en} has ${enCount(a,enPair)}. ${who.pr} gets ${b} more. How many ${enMany} are there in all?`,
        zh:`${who.zh}有${a}${zhU}${zhN}。再得到${b}${zhU}，一共有多少${zhU}？`});
    }
    case '−': case '-': {
      if(a<b) return null;
      const frame = (rng()*3)|0;
      if(frame === 1){
        /* 두 사람 비교 — 이름 둘 */
        const who2 = pickUnused(WP_NAMES, rng, used.names);
        const name2J = kJosa(who2.ko,'이는','는');
        return done({
          ko:`${nameJ} ${itemJ} ${a}${unit}, ${name2J} ${b}${unit} 가지고 있어요. ${kJosa(who.ko,'이가','가')} 몇 ${unit} 더 많을까요?`,
          en:`${who.en} has ${enCount(a,enPair)} and ${who2.en} has ${b}. How many more ${enMany} does ${who.en} have?`,
          zh:`${who.zh}有${a}${zhU}${zhN}，${who2.zh}有${b}${zhU}。${who.zh}比${who2.zh}多多少${zhU}？`});
      }
      if(frame === 2){
        return done({
          ko:`상자에 ${kJosa(item,'이','가')} ${a}${unit} 들어 있었어요. 그중 ${bUnitJ} 꺼내 썼어요. 상자에 남은 ${kJosa(item,'은','는')} 몇 ${unit}일까요?`,
          en:`A box held ${enCount(a,enPair)}. ${b} of them were taken out and used. How many ${enMany} are left in the box?`,
          zh:`盒子里原来有${a}${zhU}${zhN}，拿出用掉了${b}${zhU}。盒子里还剩多少${zhU}？`});
      }
      return done({
        ko:`${nameJ} ${itemJ} ${a}${unit} 가지고 있었는데 ${bUnitJ} 친구에게 주었어요. 남은 ${kJosa(item,'은','는')} 몇 ${unit}일까요?`,
        en:`${who.en} had ${enCount(a,enPair)} and gave ${b} to a friend. How many ${enMany} are left?`,
        zh:`${who.zh}原来有${a}${zhU}${zhN}，送给朋友${b}${zhU}。还剩多少${zhU}？`});
    }
    case '×':
      return done({
        ko:`${item} 한 묶음에 ${a}${unit}씩 들어 있어요. ${b}묶음에는 ${kJosa(item,'이','가')} 모두 몇 ${unit} 있을까요?`,
        en:`Each pack holds ${enCount(a,enPair)}. How many ${enMany} are in ${b} ${b===1?'pack':'packs'}?`,
        zh:`每包有${a}${zhU}${zhN}。${b}包一共有多少${zhU}？`});
    case '÷':
      if(b===0 || b===1 || a%b!==0) return null; /* 나머지 있거나 ÷1이면 문장제 제외(상황이 안 만들어짐) */
      return done({
        ko:`${nameJ} ${itemJ} ${a}${unit} 가지고 있어요. ${b}명이 똑같이 나누어 가지면 한 명이 몇 ${unit}씩 가질까요?`,
        en:`${who.en} has ${enCount(a,enPair)}. If ${b} children share them equally, how many does each child get?`,
        zh:`${who.zh}有${a}${zhU}${zhN}。${b}个小朋友平分，每人分到多少${zhU}？`});
  }
  return null;
}
/* wordType: 'none' | 'mix'(약 1/3) | 'all'
   rng 는 문항마다 따로(numericSeed ^ index, 2026-09-06) — 한 흐름을 이어 쓰면 편집기에서 문항 하나를
   바꿨을 때 뒤 문항의 이름·틀이 전부 밀린다("그 문항만 바뀐다"는 편집기의 전제, §overrides).
   이름·사물 중복 방지 집합은 index 순서로 채운다. */
function applyWordProblems(problems, wordType, numericSeed){
  if(!wordType || wordType==='none') return problems;
  const used = { names: new Set(), items: new Set() };
  problems.forEach((p,i)=>{
    /* 생성기가 직접 이야기를 실은 문항(DV12~14)은 건드리지 않는다 — 여기서 일반 문장으로
       덮어쓰면 "3개씩 묶으면"이 "3명이 똑같이"로 바뀌어 뜻이 사라진다(2026-09-17). */
    if(p.word) return;
    if(wordType==='mix' && i%3!==1) return;
    const rng = NM_RNG.mulberry32((((numericSeed>>>0) ^ 0x5f3759df) ^ Math.imul(i + 1, 0x9e3779b1))>>>0);
    const w = wordifyProblem(p, rng, used);
    /* wordifyProblem이 ko·en·zh 세 벌을 함께 만든다(2026-09-01 한영 확장) —
       pickL이 화면 언어에 맞는 벌을 고른다. WP 스레드는 원래부터 3언어. */
    if(w){
      const unit = w.unit; delete w.unit;
      const aTex = w.answerTex; delete w.answerTex;
      p.word = w;
      if(unit) p.wordUnit = unit;
      if(aTex) p.wordAnswerTex = aTex;
    }
  });
  return problems;
}

/* ═══════════════════════════════════════════════════════════════
   ── 학습지 v2 · 유형별 회차 ──  (2026-09-04, 원장 지시)
   학습지-v2-설계.md §2 구현. 세션(과정 N · S k)의 드릴 하나 = 회차 하나.
   [첫 장] 머리띠 | 개념 패널 | ★예시(빨강, 과정) | ■ 지시문 | 문항 (1)~
   [둘째 장~] 머리띠 | 문항 이어서(연속 번호)
   박스 없음, A4 고정 높이 페이지(flex column) + grid-auto-rows:1fr로
   문항이 적어도 줄 간격이 균등하게 늘어난다 — 페이지 넘침이 나지 않는다.
   ═══════════════════════════════════════════════════════════════ */

/* 회차 안 문항 전체를 보고 레이아웃을 한 번만 정한다(문항마다 바뀌지 않음).
   §2-5 표 그대로: 세로셈→4×5(가로) · 짧은식→2×10(세로, column-major) ·
   중간식→2×8(세로) · 긴식→1×8 · 문장제→1×6 · 그림형→2×4(가로).
   flow:'col'은 CSS grid-auto-flow:column으로 열 우선 번호(1~10 왼쪽·11~20
   오른쪽)를 만든다 — DOM 순서를 바꿀 필요가 없다(브라우저가 배치한다). */
/* tex의 "눈에 보이는" 길이 — LaTeX 명령을 실제로 찍히는 기호로 바꿔서 잰다.
   \frac{a}{b}처럼 명령 자체는 4글자가 아니라 "a/b" 3글자로 읽힌다. 이걸
   문자 그대로(raw tex.length)로 재면 분수·거듭제곱 문항이 실제보다 훨씬
   길어 보여 다 "긴 식"으로 밀려나 버린다(2026-09-04 재작업 지시). */
function texVisibleLength(tex){
  let s = String(tex||'');
  for(let i=0;i<3;i++){
    s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2');
  }
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√$1');
  s = s.replace(/\\times|\\div|\\cdot|\\pm/g, '×');
  s = s.replace(/\\square/g, '□');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\[,;]/g, '');
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1');
  s = s.replace(/[{}]/g, '');
  return s.length;
}

/* 수식 안 한글은 KaTeX 수식 모드에서 낱글자로 흩어져 사이 공백이 사라진다
   ("105에서 십의 자리"가 "105에서십의자리"로 붙어 버림, 2026-09-04 발견).
   이미 \text{}로 감싼 부분은 건드리지 않고, 감싸지 않은 한글 덩어리(중간
   공백 포함)만 \text{}로 새로 감싼다. */
function wrapHangul(tex){
  const t = String(tex||'');
  return t.replace(/\\text\{[^}]*\}|([가-힣][가-힣\s]*[가-힣]|[가-힣])/g,
    (m, g) => g ? '\\text{' + g + '}' : m);
}

/* 분수·근호·거듭제곱은 인라인이면 콩알만 해진다 — KaTeX \displaystyle로
   키운다(2026-09-04 재작업 지시). 한글 보정도 여기서 항상 같이 한다(호출부
   전부—문항 tex·단계·예시—가 이 함수 하나만 거치면 되게). */
/* 답을 손으로 쓸 수 있는 크기의 빈칸(2026-09-18, 원장 "□에 답을 쓸 수 있을 정도로 커야지") —
   KaTeX 의 \square 는 글자 한 자 크기라 쓸 자리가 없다. 인쇄에서는 \square 를 두 자리 수가 들어가는
   높은 상자로 바꾼다. em 단위라 저학년 배율(--ws-fs)을 그대로 따라간다. 정답지는 답이 대입된 뒤라
   \square 가 남지 않는다. */
const WRITE_BOX = '\\boxed{\\rule[-0.45em]{0pt}{1.5em}\\kern{0.4em}\\phantom{00}\\kern{0.4em}}';
/* 따라 풀기 한 줄 칸(2026-11-21, 원장 「한 줄로 놓고 네모칸을 더 키워야 … 답 쓰는란이 너무 작은 것 같아」) —
   줄이 하나로 줄어든 만큼 칸을 키운다(높이 1.5em → 2em, 폭도 넓게). 한 줄 따라 풀기에서만 쓴다. */
const WRITE_BOX_BIG = '\\boxed{\\rule[-0.7em]{0pt}{2em}\\kern{0.7em}\\phantom{00}\\kern{0.7em}}';
/* 저학년 쓰기 칸(2026-11-22, 원장 「유아 단계에서는 한글 노트 정도의 글씨 크기 이상」 → 「고쳐 1학년도 같이 키워」) —
   유아·1학년 과정(C0~C2, item.writeBig) 학습지의 □는 공책 칸만 하게: 높이 2.5em·폭 넓게 → 본문 글씨(19~24px)에서 16~20mm.
   한 줄 따라 풀기의 큰 칸(WRITE_BOX_BIG)보다도 크므로 이 과정에서는 둘 다 이것을 쓴다.
   다른 저학년(young) 학습지는 그대로 — 첫 장 줄 수 표(data/print-head.js)가 이 과정 유형만 큰 칸으로 잰다. */
const WRITE_BOX_YOUNG = '\\boxed{\\rule[-0.85em]{0pt}{2.5em}\\kern{0.8em}\\phantom{00}\\kern{0.8em}}';
/* 풀이 과정의 한 줄 식은 큰 네모가 글줄을 자르므로 같은 자리에 쓰기 밑줄을 둔다.
   분수 속 빈칸은 위치 구별이 중요해 기존 번호 상자를 유지한다. */
const TRAIN_WRITE_LINE = '\\underline{\\phantom{0000}}';
function trainTexDisplay(tex, bigBox, problem){
  const rendered = texDisplay(tex, bigBox, problem);
  return /\\[dt]?frac/.test(String(tex)) ? rendered : rendered.replace(/\\boxed\{\\rule\[[^\]]*\]\{0pt\}\{[^}]*\}(?:\\kern\{[^}]*\})?\\phantom\{00\}(?:\\kern\{[^}]*\})?\}/g, () => TRAIN_WRITE_LINE);
}
/* ── 분수 안의 빈칸 (2026-09-21, 원장 "단 분수인 경우 정확히 어디부터 쓰는지 가이드 선이
   있어야 돼 해당 박스를 표시하던지") ──
   근의 공식 `x = (−b ± √□)/□` 을 인쇄해 보니 **상자가 분수선에 닿아** 있었다. 위 상자의
   아래 변과 아래 상자의 위 변이 분수선과 붙어 세 줄이 한 덩어리로 보이니, 어느 칸이
   분자이고 어느 칸이 분모인지 종이만 보고는 알 수 없다. 원인은 WRITE_BOX 가 \boxed 라
   글자보다 높은데 \dfrac 의 분자·분모 간격은 보통 글자 기준으로 잡히기 때문이다.
   고치는 법 두 가지를 같이 쓴다:
     ① \vphantom 으로 상자 위아래에 자리를 더 잡아 **분수선(= 가이드 선)이 드러나게** 한다.
     ② 상자마다 ①②③ 순번을 붙여 **어느 칸부터 쓰는지**를 못 박는다. 순번은 tex 의
        \square 순서 = 생성기의 answer 배열 순서이므로, 앱 숫자판 입력 순서와 늘 같다.
   ②를 DOM 위치로 매기지 않는 이유: KaTeX 는 분수를 **분모 먼저** 내보내고, 인쇄 시트는
   화면에서 display:none 이라 getBoundingClientRect 가 전부 0 이다. 둘 다 순서를 못 준다.
   그래서 순번을 tex 에 직접 실어 보낸다(\htmlClass — renderKaTeX 의 trust:true 필요.
   우리가 만든 tex 만 그리므로 안전하고, trust 가 없으면 클래스만 조용히 빠진다). */
const WRITE_BOX_EXP = '\\kern{0.12em}\\boxed{\\rule[-0.3em]{0pt}{1.3em}\\kern{0.25em}\\phantom{0}\\kern{0.25em}}';
const WRITE_BOX_ROOM = '{\\vphantom{\\rule[-0.9em]{0pt}{2.9em}}' + WRITE_BOX + '}';
function handwritingLength(answer){
  const text = String(answer ?? '');
  return /^-?\d+(?:\.\d+)?$/.test(text) ? Math.min(text.length, 10) : 1;
}
function blankWidths(tex, problem){
  const count = (tex.match(/\\square\b/g) || []).length;
  if(!count || !problem || window.NM_ORIGINAL_ANSWER_BOXES) return [];
  const {answer, sameBlank, answerShape} = problem;
  if(Array.isArray(answer)){
    if(answer.length === count || (answerShape === 'mixed' && count === 2 && answer.length === 3)){
      return answer.slice(0, count).map(handwritingLength);
    }
    if(count === 1 && answerShape) return [Math.max(...answer.map(handwritingLength))];
    return [];
  }
  return count === 1 || sameBlank ? Array(count).fill(handwritingLength(answer)) : [];
}
function writingBox(base, length){
  // Keep the height and make room for each extra handwritten character.
  return length > 1 ? base.replace(/\\kern\{([\d.]+)em\}/g,
    (_, padding) => '\\kern{' + (Number(padding) + (length - 1) * 0.30).toFixed(2) + 'em}') : base;
}
const WB_ORDER = ['①','②','③','④','⑤','⑥'];   /* 이 글자는 CSS(.nm-wb*::before)에도 같은 순서로 있다 */
function writeBoxFrac(i, length){
  const room = WRITE_BOX_ROOM.replace(WRITE_BOX, () => writingBox(WRITE_BOX, length));
  return i < WB_ORDER.length ? '\\htmlClass{nm-wb nm-wb' + (i + 1) + '}{' + room + '}' : room;
}
/* 이 문항의 빈칸에 순번이 붙는가 — texDisplay 와 정답지가 **같은 판정**을 써야 둘이 어긋나지
   않는다. 조건: 분수이고 빈칸이 둘 이상(가로로 늘어선 빈칸은 읽는 순서가 이미 분명하다). */
function hasNumberedBlanks(p){
  const tx = String((p && p.tex) || '');
  return /\\[dt]?frac/.test(tx) && (tx.match(/\\square/g) || []).length >= 2;
}
/* A single answer inside a fraction also needs clearance; numbering is a
   separate decision. Read balanced arguments so nested radicals are covered. */
function fractionContainsBlank(tex){
  const re=/\\[dt]?frac/g;let m;
  while((m=re.exec(tex))){let at=re.lastIndex;
    for(let arg=0;arg<2;arg++){while(/\s/.test(tex[at]||'')&&at<tex.length)at++;if(tex[at]!=='{')break;
      const start=at;let depth=0;do{if(tex[at]==='{')depth++;else if(tex[at]==='}')depth--;at++;}while(depth&&at<tex.length);
      if(/\\square/.test(tex.slice(start,at)))return true;
    }
  }
  return false;
}
function texDisplay(tex, bigBox, problem){
  // 이미 기약분수이면 약분 단계가 없다. 예시의 중복 등호는 빼고 연습용 빈칸은 보존한다.
  if(typeof tex==='string' && tex.includes('\\text{약분}')){
    tex=tex.replace(/\\frac\{(\d+)\}\{(\d+)\}\s*=\s*(\\frac\{(?:\\color\{#d33\}\{(\d+)\}|\\square)\}\{\2\})\s*\\quad\s*\(\\text\{약분\}\)/g,
      (all,n,d,rhs,filled)=>filled===n ? rhs+' \\quad (\\text{기약분수})'
        : filled==null ? all.replace('약분','기약분수') : all);
  }
  /* 표기 다듬기(2026-09-20) — `1x`·`+ 0x^2`·`x--59` 를 그리기 직전에 정리한다.
     생성기 191개를 따로 고치는 대신 여기 한 곳에서(engine/tex-tidy.js 주석 참조). */
  const tidy = (window.NM_TEX && window.NM_TEX.tidy) ? window.NM_TEX.tidy(tex) : tex;
  const src = wrapHangul(tidy);
  /* 분수이면서 빈칸이 둘 이상일 때만 손댄다 — 가로로 늘어선 빈칸은 읽는 순서가
     이미 분명하고, 상자를 키우면 줄 높이만 늘어 인쇄 배치가 흔들린다. */
  const isFrac = hasNumberedBlanks({ tex: src }),innerBlank=fractionContainsBlank(src);
  let k = 0;
  /* 지수 자리의 빈칸(2^□)은 작은 칸(2026-11-25) — 큰 쓰기 칸을 위첨자에 넣으면 칸이 줄 위로 솟고 앞의 「= 7」이 아래로 밀렸다
     (DV8 L5 거듭제곱 · 소인수분해 거듭제곱 꼴). 위첨자 안이라 KaTeX가 0.7배로 줄인 위에서도 손글씨 한 자는 들어간다. */
  const lengths = blankWidths(src, problem);
  const box = W2_YOUNG ? WRITE_BOX_YOUNG : bigBox === true ? WRITE_BOX_BIG : WRITE_BOX;
  if(window.NM_ORIGINAL_ANSWER_BOXES){
    const legacy = src.replace(/\^\{\s*\\square\s*\}/g, '^{' + WRITE_BOX_EXP + '}')
      .replace(/\\square/g, () => isFrac ? writeBoxFrac(k++) : innerBlank ? WRITE_BOX_ROOM : box);
    return /\\frac|\\sqrt|\^|_/.test(legacy) ? '\\displaystyle ' + legacy : legacy;
  }
  const t = src.replace(/\^\{\s*\\square\s*\}|\\square\b/g, token => {
    const index = k++;
    const length = lengths[index];
    if(token[0] === '^') return '^{' + writingBox(WRITE_BOX_EXP, length) + '}';
    if(isFrac) return writeBoxFrac(index, length);
    if(innerBlank) return WRITE_BOX_ROOM.replace(WRITE_BOX, () => writingBox(WRITE_BOX, length));
    return writingBox(box, length);
  });
  return /\\frac|\\sqrt|\^|_/.test(t) ? '\\displaystyle ' + t : t;
}

/* firstRows: 첫 장(머리띠+개념+예시+따라풀기 아래)에 들어가는 행 수 — 판정별 고정표(2026-09-06).
   전에는 일괄 ceil(rows/2)라 20문항 회차가 늘 10/10 으로 갈려 둘째 장의 절반~3/4이 비었다.
   기준 C34·C4 실측: 개념~따라풀기 묶음이 약 100~130mm 로 거의 일정 → 남는 140~170mm.
     짧은식 10행×~14mm(20문항 전부 첫 장) · 중간식 6행 · 긴식 4행 · 세로셈 4행(16, 칸 ~36mm) ·
     문장제 3행 · 그림형 2행. 문항이 한 장에 다 안 들어가면 둘째 장은 perPage 그대로.
   pitch: 부분 페이지에서 행 하나의 높이(mm) — 전체 장과 같은 간격으로 위에서부터 채우고 남는
   아래는 별도의 메모 상자를 붙이지 않고 자연스러운 여백으로 둔다. */
/* 네 번째 회차의 이름(2026-09-19) — 초등은 '독셈', 중·고는 '적용'이다.
   중·고에 독셈이라는 범주가 없어서다(암산법·풀풀·엑스맨은 초등 연산 교재의 갈래).
   그렇다고 그 자리를 비우면 학습지 모양이 중등부터 달라져 한 진도로 안 읽히므로,
   그 과정의 마무리 개념을 최고 레벨로 한 벌 더 싣고 이름만 바꾼다(courses.js 주석 참조). */
const ELEM_TIERS = { level0:1, level1:1, level2:1, level3:1, challenge:1 };
/* 회차의 세 층을 인쇄 항목으로 — 주간 봉투와 🖨 회차 인쇄가 같이 쓴다(2026-09-25).
   courses.js 의 annotateRoles 가 만든 school·strategy·application·stretch 를 읽고, 옛 캐시처럼
   그게 없으면 예전 drills·creative 그대로(창의 칸 = creTag)로 돌아간다.
   seed(prefix, i): 교과는 ('', drills 자리), 창의 칸 출신은 ('cr', creative 자리). */
function printLevelName(threadId,level){
  const th=(window.NM_THREADS||{})[threadId]||{},lv=(th.levels||[]).find(l=>l.id===level);
  const label=pickL(lv&&(lv.title||lv.label));
  // The source session number may differ from the bundled worksheet number.
  if(['WP13','WP14','WP15'].includes(threadId)&&label)return label.replace(/ · [0-9]+과정 [0-9]+회$/,'');
  return label&&!/^(?:기본|연습|실전|심화|basic|practice|main|基本|练习|实战)$/i.test(label.trim())?label:(pickL(th.name)||threadId);
}
function sessionRoleItems(course, session, seed, legacyMiddleStrategy){
  if(session.c0?.incomplete)throw Error('C0 activity metadata is incomplete; load all numberland thread files.');
  /* 2026-09-25 정본: 각 칸의 문항 수는 courses.js planCounts 가 정한 count(30분 분량·난이도별)를 그대로 쓴다.
     적용 칸의 그래프 직접 그리기(kind 'drawing')는 renderDrawingRound 로 간다. */
  const thNm = (t,lv) => printLevelName(t,lv);
  const drills = session.drills || [], cre = session.creative || [];
  const finish=R=>{
    // Take the capstone from the scaled work, keeping review and strategy intact.
    if(session.capstone){
      const target=R.school.find((it,i)=>!session.school[i].review && !session.school[i].highStrategy && it.count>4);
      if(target){
        const count=Math.min(4,target.count-1);
        target.beforeTransfer=target.count;
        target.count-=count;
        R.application.push({...creItem({...session.capstone,count,n:count},lk('활용 · ','Application · ','应用 · ')),role:'application',seed:seed('cap',0)});
      }
    }
    if(session.c0)Object.values(R).flat().forEach(it=>{it.c0=session.c0;const copy=window.NM_C0?.copy(it.thread,it.level);if(copy){it.topicName=pickL(copy.title);it.levelOnly=true;it.levelTitle=copy.title;it.levelConcept=copy.concept;}});return R;};
  const at = (arr, d) => arr.indexOf(d) >= 0 ? arr.indexOf(d) : arr.findIndex(x => x.t === d.t && x.lv === d.lv);
  const drillItem = (d, tag) => ({ thread:d.t, level:d.lv, n:d.n, count:d.count || undefined, seed:seed('', at(drills, d)),
    topicName:d.optionalChallenge ? (d.optionalChallenge.kind==='competition'
      ?lk('경시 도전 · ','Contest challenge · ','竞赛挑战 · '):lk('선택 심화 · ','Optional extension · ','选学进阶 · '))+pickL(d.optionalChallenge.label)
      :d.highStrategy ? lk('풀이 전략 · ', 'Strategy · ', '解题策略 · ')+thNm(d.t,d.lv)
      : tag ? tag + thNm(d.t,d.lv) : undefined,
    ...(d.optionalChallenge ? {levelOnly:true,levelTitle:d.optionalChallenge.label,levelConcept:d.optionalChallenge.concept}
      :d.highStrategy ? {levelOnly:true} : {}) });
  const creItem = (d, tag) => ({ thread:d.t, level:d.lv, n:d.n || 4, count:d.count || d.n || 4, creative:true,
    topicName:tag + thNm(d.t,d.lv), seed:seed('cr', Math.max(0, at(cre, d))) });
  if(!session.school){
    return finish({ school:drills.map(d => drillItem(d)), strategy:cre.filter(d => (window.NM_THREADS||{})[d.t]).map(d => creItem(d, creTag(course.tier))),
      application:[], stretch:[] });
  }
  const appTag = lk('적용 · ', 'Applying · ', '应用 · ');
  const reviewTag = lk('복습 · ', 'Review · ', '复习 · ');
  const strategy = session.strategy;
  const practice = (legacyMiddleStrategy ? strategy?.previousPractice || strategy?.practice : strategy?.practice) || [];
  return finish({
    school: session.school.map(d => { const it = drillItem(d, d.review ? reviewTag : null);
      if(!d.review && it.count) it.count = scaleCount(d, it.count); return it; }),
    strategy: practice.map(d => {
      const item = Object.assign(creItem(d, lk('독셈 · ', 'Doc-T Math · ', '巧算 · ')), {role:'strategy'});
      if(d.curriculumStrategy){
        item.levelOnly = true;
        if(typeof d.curriculumStrategy === 'string'){
          const thread = window.NM_THREADS[d.t];
          const level = thread.levels.find(l => l.id === d.lv);
          item.levelConcept = {...(level.concept || thread.concept),ko:d.curriculumStrategy,koMid:d.curriculumStrategy};
        }
      }
      return item;
    }),
    application: (session.application || []).filter(a => a.from !== 'school').map((a, ai) => {
      if(a.kind === 'drawing') return { kind:'drawing', mode:a.mode, thread:a.t, level:a.lv, count:a.count || 6, n:a.count || 6,
        topicName:(a.title && (a.title.ko || a.title)) || thNm(a.t,a.lv), seed:seed('dr', ai) };
      /* role 'application' — 적용 칸은 Training Course 모양을 빌려 쓰지만 창의 회차가 아니다(과정 빈칸·색 힌트 없음) */
      return a.from === 'creative' ? Object.assign(creItem(a, appTag), { role:'application' }) : drillItem(a, appTag);
    }),
    stretch: (session.stretch || []).map(d => creItem(d, lk('심화 · ', 'Stretch · ', '拓展 · ')))
  });
}
function creTag(tier){
  return ELEM_TIERS[tier]
    ? lk('독셈 · ', 'Doc-T Math · ', '巧算 · ')
    : lk('적용 · ', 'Applying · ', '应用 · ');
}
function classifyRoundLayout(problems, threadId, young, creative){
  if(!problems || !problems.length) return {type:'short', cols:2, rows:10, perPage:20, flow:'col', firstRows:10, pitch:14};
  /* 창의 회차(2026-09-18, 참고 학습지 'Training Course') — 식 한 줄 + 주황 밑줄 + 단계마다 빈칸 상자 +
     점선 풀이 줄. 한 쪽 3문항, 첫 장은 개념 아래 1문항. */
  /* 그림이 곧 문제인 유아 창의 회차(NL9·13·15)는 Training Course 식 줄이 아니라 그림형 칸으로 —
     식(tex)이 없어 "= □"만 찍혔다(2026-09-19, 과정 0 p08). */
  const pictureOnly = problems.every(p => !p.tex && !p.word);
  /* 말이 곧 문제인 창의 회차(WP1·3·4·5 문장제)도 Training Course 식 줄로 보내면 안 된다
     (2026-09-20). train 칸은 `p.tex` 만 그리므로 문장이 통째로 빠지고 `(1) = □` 만
     찍혔다 — 읽을 글이 없는 문장제가 나갔다. 문장제는 아래 word 배치가 문장·보기·답 칸을
     제대로 그린다. */
  const wordRound = problems.every(p => p.word);
  /* 그림이 곧 문제인 또 하나 — 좌표평면(2026-09-21, 원장 "일차함수 그래프는").
     train 칸도, 아래의 식 길이 판정도 `p.tex` 만 보므로 `y = □x + □` 가 **짧은 식**으로
     분류돼 한 줄짜리 큰 글씨 칸(nm-w2-grid-big, 칸 높이 16px)에 들어갔다 — 그래프가
     통째로 잘렸다(실측). 그래프는 칸이 커야 하므로 여기서 먼저 빼낸다. */
  const graphRound = problems.some(p => p.graph);
  if(creative && !getSolveMode() && !pictureOnly && !wordRound && !graphRound) return {type:'train', cols:1, rows:3, perPage:3, flow:'row', firstRows:1, pitch:78};
  /* 수직선은 **한 열**로 — 가로로 길고 세로로 납작해서, 2열에 넣으면 폭이 반으로 줄어
     작은 눈금이 붙어 버린다(2026-09-21 실측). 칸 높이는 낮아도 된다. */
  const nlRound = problems.some(p => p.graph && p.graph.kind === 'numberline');
  if(nlRound) return {type:'visual', cols:1, rows:3, perPage:3, flow:'row', firstRows:2, pitch:70};
  /* 좌표평면은 한 쪽에 **넷**(2026-09-21) — 모눈을 제대로 그리자 상자가 커져 여섯이면
     답 칸이 잘렸다(실측). 그래프 문항은 세는 데 시간이 걸리므로 넷이 분량으로도 맞다. */
  if(graphRound) return {type:'visual', cols:2, rows:2, perPage:4, flow:'row', firstRows:2, pitch:88};
  /* 풀이형(2026-09-16) — 판정보다 먼저다. 켜져 있으면 문항 종류와 상관없이 한 쪽에
     4문항(2열×2행), 칸마다 풀이 줄과 "▶ 답:"을 준다. 첫 장은 개념·예시가 위에
     들어가므로 2문항만(firstRows:1). */
  if(getSolveMode()) return {type:'solve', cols:2, rows:2, perPage:4, flow:'row', firstRows:1, pitch:120};
  const nonWord = problems.filter(p => !p.word);
  /* 저학년(young)은 글씨가 1.28배라 6문항이면 줄이 겹친다 — 4문항/쪽(2026-09-17) */
  if(!nonWord.length && young) return {type:'word', cols:1, rows:4, perPage:4, flow:'row', firstRows:2, pitch:62};
  if(!nonWord.length) return {type:'word', cols:1, rows:6, perPage:6, flow:'row', firstRows:3, pitch:42};
  /* 세로 나눗셈 상자는 칸이 크다. 두 자리 몫은 빼는 줄이 두 쌍이라 주간 학습지의
     머리·재도전 띠까지 함께 놓으면 3열×4행에서 칸을 넘는다(DV5 L2 실측, 2026-09-26).
     글씨를 줄이지 않고 한 쪽 최소 6문항을 지키도록 2열×3행으로 둔다. */
  if(problems.some(p => p.divBox)){
    /* 소수점 이동 칸까지 있는 소수 나눗셈은 세 열에 넣으면 오른쪽 칸이 잘린다. */
    if(problems.some(p=>p.divBox&&(p.divBox.dec||String(p.divBox.a).length>=4))||['l','xl'].includes(getFontSize()))
      return {type:'visual', cols:2, rows:3, perPage:6, flow:'row', firstRows:1, pitch:76};
    /* 필산 줄은 몫의 자릿수만큼 는다 — 상자 키에 맞춰 한 쪽에 담는 수를 줄인다(2026-09-19) */
    let qd = 1;
    problems.forEach(p => { if(p.divBox) qd = Math.max(qd, String(p.divBox.q).length); });
    if(qd >= 3) return {type:'visual', cols:3, rows:3, perPage:9,  flow:'row', firstRows:1, pitch:76};
    if(qd === 2) return {type:'visual', cols:2, rows:3, perPage:6, flow:'row', firstRows:2, pitch:76};
    return              {type:'visual', cols:3, rows:5, perPage:15, flow:'row', firstRows:2, pitch:46};
  }
  const withTex = nonWord.filter(p => p.tex);
  if(withTex.some(p=>/^[\d,]+에서 .+의 자리 숫자 = \\square$/.test(p.tex)))
    return {type:'long', cols:2, rows:6, perPage:12, flow:'row', firstRows:2, pitch:40};
  if(nonWord.length === problems.length && !withTex.length){
    /* 그림형(유아 NL) — 머리에 예시·따라풀기가 없어(pictureOnly) 첫 장에 3행이 들어간다.
       2행이던 때는 첫 장 아래 60mm가 통째로 비었다(2026-09-19 실측). */
    return {type:'visual', cols:2, rows:4, perPage:8, flow:'row', firstRows:3, pitch:60};
  }
  /* 세로셈 판정은 회차 전체를 보고 "한 번만" — 칸마다 다시 parseVert를 걸면
     우연히 둘 다 양수인 문항(예: MD4가 부호 없는 5×2를 낼 때)만 세로 박스로
     튀어 다른 칸과 형식이 갈린다(2026-09-04 버그). 조건: 전부 세로셈
     가능 + 스레드가 MD/CH/EL/MX(부호·경시·검산·혼합)로 시작하지 않음.
     음수 피연산자 검사는 parseVert 가 이미 한다(`^[\d.]+ op [\d.]+ = \square$`만 받으므로
     음수·괄호가 있으면 애초에 통과 못 함). 전에 따로 두었던 /-\s*[\d(]/ 검사는 "58 - 57"의
     뺄셈 기호 자체에 걸려 뺄셈 회차가 한 번도 세로셈이 되지 못했다(2026-09-06 제거). */
  /* noVertical(threads.js) — 뜻을 묻는 나눗셈(DV12~15)은 `12 ÷ 3 = □`라도 세로셈 상자로
     찍으면 필산 문항이 된다(2026-09-17). 스레드가 스스로 빼 달라고 표시한다. */
  const thDef = (window.NM_THREADS||{})[threadId||''];
  const excludedPrefix = /^(MD|CH|EL|MX)/.test(threadId||'') || !!(thDef && thDef.noVertical);
  /* 곱하는 수가 두 자리인 세로셈은 부분곱이 두 줄이라 칸이 더 높다(2026-09-19, ML8·ML9).
     5행 52mm 에 그대로 두면 칸마다 10px 씩 넘쳤다 — 4행 64mm 로 낮춘다. */
  const twoRowVert = p => { const v = parseVert(p.tex); return !!v && v.op === '×' && String(v.b).replace(/\D/g,'').replace(/^0+/,'').length >= 2; };
  const vertLayout = () => withTex.length && withTex.every(twoRowVert)
    ? {type:'vertical', cols:4, rows:4, perPage:16, flow:'row', firstRows:2, pitch:64}
    : {type:'vertical', cols:4, rows:5, perPage:20, flow:'row', firstRows:3, pitch:52};
  /* 레벨이 정한 가로·세로가 판정보다 앞선다(2026-09-19) */
  const orient = problems[0] && problems[0].orient;
  /* 나눗셈은 덧셈처럼 세로로 쌓지 않는다(2026-11-21) — `74 ÷ 2`가 「74 / ÷ 2 / ―」 꼴로 찍혔다
     (ML1 L2~L4·DV2, 과정 4·6·7·8·10·11·13). 나눗셈 필산은 나눗셈 상자(divBox)가 따로 있고,
     그 밖의 나눗셈 식은 가로 식 + 답 칸으로 둔다. parseVert 가 ÷ 를 받지 않는다. */
  if(orient === 'v' && withTex.every(p => parseVert(p.tex))) return vertLayout();
  if(orient !== 'h' && withTex.length && !excludedPrefix && withTex.every(p => parseVert(p.tex))) return vertLayout();
  if(nonWord.length < problems.length){
    /* 섞인 경우(문장제 일부 + 숫자식 일부, wordType='mix') — 문장제가 있으면
       칸을 넓게 줘야 하므로 "긴 식"과 같은 1열로 간다. */
    return {type:'long', cols:1, rows:8, perPage:8, flow:'row', firstRows:4, pitch:30};
  }
  /* §2-5 판정은 "보이는" 길이로만 한다 — steps 단계 수로 강제로 "긴 식"으로
     미는 규칙은 폐기(2026-09-04, MD4·MD21·FR1이 전부 잘못 판정되던 원인). */
  let maxLen = 0, maxBlanks = 0;
  withTex.forEach(p => {
    maxLen = Math.max(maxLen, texVisibleLength(p.tex));
    maxBlanks = Math.max(maxBlanks, (String(p.tex).match(/\\square/g) || []).length);
  });
  /* 쓰기 상자가 다섯 개를 넘으면 2열 칸에서 줄을 넘어간다(2026-09-19, 약수·배수 나열
     문항). texVisibleLength는 □를 한 글자로 세기 때문에 길이만으로는 못 잡는다. */
  if(maxBlanks >= 5) return {type:'long', cols:1, rows:9, perPage:9, flow:'row', firstRows:4, pitch:26};
  /* 저학년 계산은 한 줄에 하나, 큰 숫자(참고 학습지 B03: 19 + 2 =). 첫 문항엔 답 상자를 보여 준다. */
  if(young && maxLen <= 16) return {type:'big', cols:1, rows:10, perPage:10, flow:'row', firstRows:5, pitch:25};
  /* pitch(부분 장의 행 높이)는 쓰기 상자(1.5em)와 큰 숫자가 들어간 뒤 넓혔다(2026-09-19, 원장 "너무 붙어 있어") */
  if(maxLen <= 16) return {type:'short', cols:2, rows:10, perPage:20, flow:'col', firstRows:10, pitch:23};
  if(maxLen <= 44) return {type:'medium', cols:2, rows:8, perPage:16, flow:'col', firstRows:6, pitch:26};
  return {type:'long', cols:1, rows:8, perPage:8, flow:'row', firstRows:4, pitch:30};
}

/* 난이도 정렬: 피연산자 자릿수 합. 같은 자릿수 안에서는 시드로 만든 순서를 보존한다. 문장제·그림형은
   원래 순서 그대로(정렬하지 않는다). */
function sortRoundProblems(problems, type){
  if(type === 'word' || type === 'visual' || type === 'solve' || type === 'train') return problems;
  function score(p){
    const nums = String(p.tex||'').match(/\d+(\.\d+)?/g) || [];
    const digitSum = nums.reduce((s,n) => s + n.replace('.','').length, 0);
    return [digitSum];
  }
  /* 램프 문항(__ramp)은 뒤에 모아 둔다 — 쉬운→어려운 정렬은 그룹 안에서만 */
  return problems
    .map((p,i) => ({p, i, r: p.__ramp ? 1 : 0, s: score(p)}))
    .sort((a,b) => a.r-b.r || a.s[0]-b.s[0] || a.i-b.i)
    .map(x => x.p);
}

/* 문항 한 칸 — 박스 없음. 기존 렌더러(bondSvg·base10Html·numlineSvg·
   nlVisualHtml·wordChoices·printAskText·printSteps)를 그대로 재사용한다.
   check-print.js가 찾는 클래스(.nm-print-item·.nm-print-ask·.nm-print-steps·
   .nm-bond·.nm-b10·.nm-nl·.nm-print-word-blank·.nm-print-word-eq·.nm-print-vp)를
   그대로 달아 두고, 박스 자체는 CSS에서 `.nm-w2-item.nm-print-item`으로
   덮어써 없앤다(선택자 검사기를 새로 손대지 않기 위함). */
/* Training Course 칸의 풀이 줄 — 위젯용 steps, 없으면 예시용 solution(2026-09-26, 창의수연 감사 §3).
   solution 만 내는 스레드(FR9·CH3·DV12 등 17개)는 전에는 "식 = □" 한 줄만 찍혀 푸는 과정이 없었다. */
function trainStepsOf(p){
  if(Array.isArray(p.steps) && p.steps.length) return p.steps.filter(x => x && x.tex);
  return trainSolution(p).steps;
}
/* solution 은 예시·해설용이라 학생 칸에 그대로 쓰면 안 되는 줄이 섞여 있다(2026-09-26 17개 스레드 전수 확인,
   2026-09-26 밤 독립 검수 반영):
   ① 문제 식을 그대로 되풀이하는 줄(AD9·ML25·DV12·13·17·18·CH5 끝줄) → 뺀다
   ② 풀이를 말로 적은 줄(\text)이 **하나라도** 있으면 풀이 줄을 통째로 쓰지 않고 "식 = □" 로 둔다 —
      말 줄만 빼면 핵심 단계가 빠진 사슬이 나가고(CH5·MD11), 한국어만 있어 en/zh 학습지에 그대로 찍힌다
   ③ 줄 첫머리의 "=" · "⇒" 는 뗀다 — 칸이 "=" 를 따로 붙이므로 "= =" 가 찍혔다(MD19·25·27·30)
   ④ 빈칸 없이 계산 결과를 드러낸 줄(FR11 `3/5×2/3 = 6/15`) → 결과 숫자를 □ 로 바꾸고(지수는 그대로),
      다음 줄이 그 결과로 시작하면 앞부분을 떼어 잇는다. 앞 줄 빈칸의 값(두 자리 이상·음수·소수)이 뒤 줄에
      글자로 나오면 그 자리도 □ 로(MD3 `-32/56`, AD9 `23 + 1`)
   ⑤ 그래도 답의 수(음수는 절댓값)가 글자로 남은 줄은 뺀다 — MD83·MD23·MD29·MD33 에서 답이 통째로 보였다
   마지막 줄의 빈칸이 곧 답이면 따로 "= □" 답 줄을 두지 않는다(noAns).
   orig = 가리기 전 줄(□ 는 blank 로 채워 계산할 수 있다) — 사슬 판정(trainCellPlan)이 쓴다. */
const trainAnsLits = p => [].concat(p.answer == null ? [] : p.answer).filter(v => v !== '' && Number.isFinite(+v))
  .map(v => String(fmtAns(Math.abs(+v))));
function trainLitCount(tex, lit){
  const s = String(tex).replace(/\\square/g, ' ');
  const re = /\d+(?:\.\d+)?/g; let m, n = 0;
  while((m = re.exec(s))){ if(m[0] === lit && s[m.index - 1] !== '.') n++; }
  return n;
}
function trainHasLit(tex, lit){ return trainLitCount(tex, lit) > 0; }
/* solution 줄이 답을 드러내는가 — 답의 수가 **모두** 글자로 있거나(MD23 `15(x−10)+10(x−15)`, MD33 `1y = −10x + 5`),
   답의 수 하나라도 문제 식보다 더 많이 나오면(MD83 `√39+√21`, MD29 `4(x+9)(x+1)`) 드러낸 것이다.
   문제 식에 이미 있는 만큼(FR11 `3/4 × 2/3` 의 4)은 새로 드러낸 것이 아니다. */
function trainRevealsAnswer(p, tex, lits){
  if(!lits.length) return false;
  if(lits.every(l => trainHasLit(tex, l))) return true;
  return lits.some(l => trainLitCount(tex, l) > trainLitCount(p.tex, l));
}
/* 글자 lit(수)를 □ 로 — 더 긴 수의 일부·소수·지수(^2, ^{2})·첨자는 건드리지 않는다 */
function trainMaskLit(tex, lit){
  const s = String(tex); let out = '', i = 0;
  while(i < s.length){
    const k = s.indexOf(lit, i);
    if(k < 0){ out += s.slice(i); break; }
    const before = s[k - 1] || '', after = s[k + lit.length] || '', before2 = s.slice(Math.max(0, k - 2), k);
    const exp = before === '^' || before === '_' || before2 === '^{' || before2 === '_{';
    if(/[\d.]/.test(before) || /[\d.]/.test(after) || exp){ out += s.slice(i, k + 1); i = k + 1; continue; }
    out += s.slice(i, k) + '\\square'; i = k + lit.length;
  }
  return out;
}
function trainSolution(p){
  const norm = t => String(t).replace(/\\(?:quad|qquad|;|,|:| )|\s+/g, '');
  const sol = (Array.isArray(p.solution) ? p.solution : []).filter(x => x && x.tex);
  if(sol.some(x => /\\text/.test(x.tex))) return { steps: [], noAns: false, plain: true };
  const q = norm(p.tex), out = [], lits = trainAnsLits(p);
  const seenVals = [];
  let revealed = null;
  for(const x of sol){
    if(norm(x.tex) === q) continue;
    let tex = String(x.tex).trim().replace(/^(?:=|\\Rightarrow)(?:\\[;,:! ]|\s)*/, '');
    if(!tex) continue;
    if(revealed){
      const i = tex.indexOf('=');
      if(i > 0 && norm(tex.slice(0, i)) === revealed) tex = tex.slice(i + 1).trim();
    }
    revealed = null;
    const orig = tex;
    const j = tex.lastIndexOf('=');
    if(j > 0 && !/\\square/.test(tex)){
      const rhs = tex.slice(j + 1);
      if(!/\\times|\\div|\\cdots|\\Rightarrow|[+\-<>]/.test(rhs) && /\d/.test(rhs)){
        revealed = norm(rhs);
        tex = tex.slice(0, j + 1) + rhs.replace(/(\^\{?)?(\d+(?:\.\d+)?)/g, (m, pw) => pw ? m : '\\square');
      }
    }
    /* 앞 줄 빈칸 값이 이 줄에 글자로 — 그 자리를 □ 로 */
    seenVals.forEach(v => { tex = trainMaskLit(tex, String(fmtAns(v))); });
    if(trainRevealsAnswer(p, tex, lits)) {
      [].concat(x.blank == null ? [] : x.blank).forEach(v => { if(Number.isFinite(+v)) seenVals.push(+v); });
      continue;
    }
    out.push(Object.assign({}, x, { tex, orig }));
    [].concat(x.blank == null ? [] : x.blank).forEach(v => {
      const n = +v;
      if(Number.isFinite(n) && (Math.abs(n) >= 10 || n < 0 || !Number.isInteger(n))) seenVals.push(n);
    });
  }
  const last = out[out.length - 1];
  const noAns = !!(last && /\\square/.test(last.tex) && 'blank' in last && JSON.stringify(last.blank) === JSON.stringify(p.answer));
  return { steps: out, noAns };
}
/* 원래 식의 값 — 풀이 줄이 "= …" 로 이어져도 되는지(같은 값인지) 판정하는 기준. 모르면 NaN */
function trainChainValue(p){
  const tex = String(p.tex || '');
  if(/,/.test(tex)) return NaN;                                /* 식이 둘 이상(AD9 `13 + 10 = □,\ 13 + 11 = □`) */
  const nSq = (tex.match(/\\square/g) || []).length;
  if(typeof p.answer === 'number' && nSq === 1 && /=\s*\\square\s*$/.test(tex)) return p.answer;
  const at = ansTex(p);
  if(at && nSq >= 1 && /=\s*\\square\s*$/.test(tex)) return cpEval(at);
  const lhs = tex.split('=')[0];
  return /\\square/.test(lhs) ? NaN : cpEval(lhs);
}
/* 풀이 줄 하나가 원래 식과 같은 값인가(= 로 이어도 되는가).
   계산되는 줄: 모든 변이 원래 식의 값과 같을 때만 true(다른 양을 구하는 곁 계산 `69 + 1 = □` 은 false).
   계산이 안 되는 줄: 식 하나(기호식 이어 쓰기)면 true, 등식이면 false(= 를 붙이면 "= y = 5x" 가 된다). */
function trainStepChains(x, V){
  const src = x.orig != null ? x.orig : x.tex;
  const full = cpFill(src, x.blank);
  const txt = full == null ? String(x.tex) : full;
  const segs = txt.split('=');
  const vals = segs.map(cpEval);
  if(full != null && vals.every(Number.isFinite)) return Number.isFinite(V) && vals.every(v => cpNear(v, V));
  return segs.length < 2 && !/<|>|\\le|\\ge|\\Rightarrow|\\therefore/.test(txt);
}
/* Training Course 칸 한 개의 짜임 — 칸(w2CellHtml)과 칸 높이 추정(estMm)과 검사기(check-train-steps)가 같이 쓴다.
   steps[i].eq: "=" 로 이을 줄인가(false 면 곁 계산 → 화살표). ans: 끝에 "= [상자]" 답 줄을 둘까. */
/* 생성기 풀이 줄(p.steps)을 칸에 싣기 전에 — 두 가지만 손본다(수를 지어내지 않는다).
   ① 어림 몫 줄 `4633 ÷ 100 = □`(46) 은 등식으로 읽으면 거짓이다(4633 ÷ 100 = 46.33). 몫 ⋯ 나머지 꼴로
      `= □ ⋯ 33` — 나머지는 그 줄의 두 수와 몫에서 바로 나온다(CH6).
   ② 답을 그대로 되풀이하는 줄(`⇒ 220 = □` · `810 + 0 = □` · `49 × 10⁰ = □`)은 뺀다 — 답이 글자로 보인다.
      답과 우연히 같은 수가 **다른 값을 구하는 줄의 재료**로 나오는 것(SB8 `61 − 30`, 답 30)은 그대로 둔다. */
function trainTidySteps(p, src){
  const ans = typeof p.answer === 'number' ? p.answer : NaN;
  const lits = trainAnsLits(p);
  return src.map(x => {
    /* 줄 첫머리 "=" · "⇒" 는 뗀다 — 칸이 "=" 를 따로 붙여 "= =" 가 찍혔다(FR7) */
    const t = String(x.tex).trim().replace(/^(?:=|\\Rightarrow)(?:\\[;,:! ]|\s)*/, ''), q = x.blank;
    const m = /(\d+)\s*\\div\s*(\d+)\s*=\s*\\square(?!\s*\\cdots)/.exec(t);
    if(m && (t.match(/\\square/g) || []).length === 1 && typeof q === 'number' && Number.isInteger(q)){
      const A = +m[1], B = +m[2];
      if(B > 0 && A % B !== 0 && q === Math.floor(A / B)){
        const at = m.index + m[0].length;
        return Object.assign({}, x, { tex: t.slice(0, at) + ' \\cdots ' + (A - B * q) + t.slice(at) });
      }
    }
    return t === x.tex ? x : Object.assign({}, x, { tex:t });
  }).filter(x => {
    /* 계산해 보면 거짓인 줄은 싣지 않는다(FR4 받아올림 `4/6 + 2/6 = 0/6` — 뜻은 "분수 부분"이지만 등식으로는 틀렸다) */
    const f = cpFill(x.tex, x.blank);
    if(f != null && /=/.test(f)){ const v = f.split('=').map(cpEval); if(v.every(Number.isFinite) && !v.every(y => cpNear(y, v[0]))) return false; }
    return true;
  }).filter(x => {
    if(!lits.length) return true;
    const t = String(x.tex);
    const bare = sg => String(sg).replace(/\((?:[^()]*?)\\text\{[^}]*\}[^()]*\)/g, '').replace(/\\text\{[^}]*\}/g, '')
      .replace(/\\(?:quad|qquad|;|,|!|:| )|\\Rightarrow|\\therefore|\s+/g, '');
    if(t.split('=').some(sg => lits.indexOf(bare(sg)) >= 0)) return false;
    if(!Number.isFinite(ans) || !lits.some(l => trainHasLit(t, l))) return true;
    const f = cpFill(t, x.blank); if(f == null) return true;
    const sg = f.split('='), v = cpEval(sg[sg.length - 1]);
    return !cpNear(v, ans);
  });
}
function trainCellPlan(p, idx, n){
  const raw = String(p.tex || '').replace(/=\s*\\square\s*$/, '').trim();
  const bare = trainIsBare(p, idx, n);
  const fromSteps = Array.isArray(p.steps) && p.steps.length > 0;
  const src0 = bare ? [] : trainStepsOf(p);
  const src = fromSteps ? trainTidySteps(p, src0) : src0;
  const V = trainChainValue(p);
  const steps = src.map(x => ({ tex:String(x.tex), blank:x.blank, eq:trainStepChains(x, V),
    fill:cpFill(x.orig != null ? x.orig : x.tex, x.blank) }));
  let ans = true;
  const last = src[src.length - 1];
  /* 문제 식 안에 이미 답 칸(몫 ⋯ 나머지·AD9 두 식·0.3 + 0.□ = 1) — 단계 없는 칸(bare)도 같다(2026-11-18, 홀로 선 「= □」 줄을 뺌) */
  if(/\\square/.test(raw)) ans = false;
  else if(last && /\\square/.test(last.tex) && 'blank' in last
    && (JSON.stringify(last.blank) === JSON.stringify(p.answer) || (!Array.isArray(last.blank) && typeof p.answer === 'number' && cpNear(+last.blank, p.answer)))) ans = false;
  return { raw, bare, steps, ans, value:V, from: fromSteps ? 'steps' : 'solution' };
}
/* 곁 계산 줄 머리(원래 식과 다른 양) — "=" 대신 */
const TRAIN_SIDE = '<span class="nm-w2-train-marker nm-w2-train-side" aria-hidden="true">→</span>';
const TRAIN_EQUAL = '<span class="nm-w2-train-marker" aria-hidden="true">=</span>';
/* 칸 높이 추정용 — 빈칸이 든 세로 분수 줄은 상자 두 개가 쌓여 보통 줄보다 약 16mm 높다(C21 FR11 실측) */
const trainTallLine = t => /\\dfrac\{[^}]*\\square/.test(String(t));
/* 창의 회차 ★줄의 곱나눗 강조(2026-09-26) — 식 줄에 없던 수(바꾼 수) 하나, 없으면 식 줄의 강조 수 */
function keyStepTint(stepTex, exprTex){
  const PV = window.NM_PLACE_COLOR; if(!PV) return stepTex;
  const s = String(stepTex), eq = s.indexOf('='), lhs = eq >= 0 ? s.slice(0, eq) : s, rest = eq >= 0 ? s.slice(eq) : '';
  const orig = new Set((String(exprTex).match(/\d+/g) || []));
  const toks = lhs.match(/\d+/g) || [];
  const pick = toks.find(t => !orig.has(t)) || PV.keyOperand(exprTex);
  if(pick == null || toks.indexOf(String(pick)) < 0) return stepTex;
  let done = false;
  return lhs.replace(/(^|[^\d.])(\d+)(?![\d.])/g, (m, pre, n) => {
    if(done || n !== String(pick)) return m;
    done = true; return pre + '{\\color{' + (PV.COLORS ? PV.COLORS[0] : '#C62828') + '}{' + n + '}}';
  }) + rest;
}
function w2CellHtml(p, num, threadId, isVerticalRound, isFirstRamp, layoutType, cellIdx, cellTotal, inlineTrainBlank, condition, work){
  let cls = 'nm-w2-item nm-print-item';
  let inner;
  /* Training Course(창의 회차, 2026-09-18) — 식 · 주황 밑줄 · "= …" 단계 줄(빈칸은 상자) · 점선 풀이 줄.
     뒤 1/4 문항은 단계 없이 점선만 — 앞에서 따라 한 것을 스스로 해 보는 자리(참고 학습지의 배치).
     ⚠ 그림이 곧 문제인 유형(p.graph)은 이 배치를 타면 안 된다(2026-09-21) — train 은 p.tex 만
     쓰므로 좌표평면이 통째로 빠지고 `y = □x + □` 만 남아 **종이로는 풀 수가 없다**.
     적용(창의) 회차에도 MD65@5 같은 그래프 레벨이 실리므로 여기서 먼저 걸러 낸다. */
  if(layoutType === 'train' && !p.graph){
    const box = '\\square';   /* texDisplay 가 쓰기 상자(WRITE_BOX)로 바꾼다 */
    const trainDisplay = inlineTrainBlank ? trainTexDisplay : texDisplay;
    const slotAttrP = (p.__slot != null) ? ` data-slot="${esc(String(p.__slot))}"` : '';
    /* 과정 빈칸 문항(2026-09-26, applyProcessBlank) — 식과 최종 답을 주고, 풀이 줄은 채운 채 ★자리 수 하나만 □ */
    if(p.__process){
      const P = p.__process, CP = window.NM_CREATIVE_PROCESS || {};
      const askObj = (CP.ask || {})[P.form === 'B' ? (P.fam === 'F4' ? 'reverseSame' : 'reverse') : 'key'];
      const askP = askObj ? pickL(askObj) : '';
      /* 원래 식과 같은 값인 줄만 "=" 로 잇는다 — 곁 계산은 화살표(trainStepChains, 채운 줄로 판정) */
      const Vp = cpEval(String(P.expr).split('=').pop());
      /* 원래 식을 그대로 되풀이하는 줄(「= 0.2 + 0.8 = 1」)은 뺀다(2026-11-18, 원장 「어색한 식」) — 빈칸이 든 줄은 늘 남긴다 */
      const sameAsExpr = li => !/\\square/.test(String(P.lines[li])) && cpSameTex(P.chain[li], P.expr);
      const lines = P.lines.map((t, li) => sameAsExpr(li) ? '' :
        `<div class="nm-w2-train-step">${trainStepChains({ tex:P.chain[li] }, Vp) ? TRAIN_EQUAL : TRAIN_SIDE}<span class="nm-w2-tex" data-tex="${esc(trainDisplay(String(t), false, p))}"></span></div>`).join('');
      return `<div class="${cls} nm-w2-item-train nm-w2-item-process" data-process="${P.form}"${slotAttrP}${work ? ' data-nm-work="guided"' : ''}><span class="nm-w2-numrow"><span class="nm-w2-num">(${num})</span></span>${askP ? `<div class="nm-print-ask nm-w2-process-ask">${esc(askP)}</div>` : ''}
  <div class="nm-w2-train-expr"><span class="nm-w2-tex" data-tex="${esc(trainDisplay(P.expr, false, p))}"></span></div>
  ${lines}<div class="nm-w2-train-dots"><i></i></div></div>`;
    }
    /* 칸의 짜임(식·풀이 줄·"=" 로 이을지·답 줄)은 trainCellPlan 한 곳에서 — 높이 추정·검사기와 같은 판정 */
    const plan = trainCellPlan(p, cellIdx, cellTotal);
    let raw = plan.raw;
    const bare = plan.bare;
    const st = plan.steps;
    /* 창의 회차 색 힌트(2026-09-26, applyTrainColor) — 식 줄과 ★마법 자리 줄 두 줄에만 */
    const T = p.__cpTint, PVt = window.NM_PLACE_COLOR;
    let tintStep = null;
    if(T && PVt){
      if(T.kind === 'pair'){
        raw = PVt.pairTint(raw, T.pairs);
        tintStep = s => PVt.pairTintValues(s, T.pairs);
        pvPairOnPage = Math.max(pvPairOnPage, T.pairs.length);
      } else {
        /* {\color{c}{x}} 로 가둔다 — 그대로면 KaTeX \color 가 뒤따르는 "= □" 까지 물들인다 */
        const fence = t => String(t).replace(/\\color\{([^}]*)\}\{([^{}]*)\}/g, '{\\color{$1}{$2}}');
        const rawPlain = raw;
        raw = fence(PVt.tint(raw));
        /* 곱나눗(key)의 ★줄은 그 줄에 새로 들어온 수(딱 떨어지는 수 10·100, 쪼갠 조각)를 빨강 — 없으면 식 줄에서 칠한 수 */
        tintStep = T.kind === 'key' ? s => keyStepTint(s, rawPlain) : s => fence(PVt.tint(s));
        if(T.kind === 'place') pvPlaceOnPage = true;
      }
      pvOnPage = true;
    }
    /* 원래 식과 같은 값인 줄만 "= …" 로 잇는다(2026-09-26 밤, 원장 검수 C6 SB12 — "26 − 19" 아래 "= 19 + 1 = □" 가
       거짓 등식으로 읽혔다). 다른 양을 구하는 곁 계산은 화살표로 */
    const stepLines = st.map((x, si) => {
      let t = String(x.tex).replace(/\\square/g, box);
      if(tintStep && si === (T.key || 0)) t = tintStep(t);
      return `<div class="nm-w2-train-step${x.eq ? '' : ' nm-w2-train-sidestep'}">${x.eq ? TRAIN_EQUAL : TRAIN_SIDE}<span class="nm-w2-tex" data-tex="${esc(trainDisplay(t, false, {answer:x.blank}))}"></span></div>`;
    }).join('');
    /* 답 줄 — 마지막 줄의 빈칸이 곧 답이거나 문제 식 안에 답 칸이 있으면 두지 않는다. 둘 때는 진짜 쓰기 상자로
       (전엔 \square 를 texDisplay 없이 넘겨 상자 없는 작은 "= □" 글자가 찍혔다) */
    const ansLine = !plan.ans ? '' : `<div class="nm-w2-train-step nm-w2-train-ans"${work ? ' data-pen-answer-area=""' : ''}>${TRAIN_EQUAL}<span class="nm-w2-tex" data-tex="${esc(trainDisplay(box, false, p))}"></span></div>`;
    const dots = bare ? '<i></i><i></i><i></i>' : '<i></i>';
    const askHtmlT = condition ? printConditionHtml(condition) : printAskText(p,threadId) ? `<div class="nm-print-ask">${esc(printAskText(p,threadId))}</div>` : '';
    const slotAttrT = slotAttrP + (T && PVt ? ` data-cptint="${T.kind}"` : '');
    return `<div class="${cls} nm-w2-item-train"${slotAttrT}${work ? ' data-nm-work="guided"' : ''}><span class="nm-w2-numrow"><span class="nm-w2-num">(${num})</span></span>${askHtmlT}
  <div class="nm-w2-train-expr"><span class="nm-w2-tex" data-tex="${esc(trainDisplay(raw, false, p))}"></span></div>
  ${stepLines}${ansLine}<div class="nm-w2-train-dots">${dots}</div></div>`;
  }
  const ask = printAskText(p,threadId);
  const askHtml = condition ? printConditionHtml(condition) : ask ? `<div class="nm-print-ask">${esc(ask)}</div>` : '';
  if(p.divBox){
    cls += ' nm-w2-item-vis';
    inner = divBoxHtml(p.divBox);
  } else if(p.__bond && p.cubes && typeof p.cubes.moveTo === 'number' && typeof p.answer === 'number'){
    cls += ' nm-w2-item-vis';
    inner = bondSvg(p.cubes.moveTo, p.cubes.moveTo - p.answer);
    // Show each equation variant: a different hidden tex alone is not a new visible question.
    if(threadId==='NS3'&&!W2_C0&&p.tex)inner+=`<div class="nm-w2-tex" data-tex="${esc(texDisplay(p.tex))}"></div>`;
  } else if(p.scatterPlot){
    cls += ' nm-w2-item-vis nm-w2-item-scatter';
    /* 산점도 아래 식도 그래프 문항처럼 texChainHtml — 「⇒ □」가 다음 줄로 내려갈 수 있게(2026-11-26, 과정 37 영어·중국어판 칸 가로 넘침) */
    inner = scatterPlotHtml(p,false) + `<div class="nm-w2-graph-tex">${texChainHtml(texDisplay(String(p.tex||''), false, p))}</div>`;
  } else if(p.graph){
    cls += ' nm-w2-item-vis';
    inner = graphSvg(p.graph) + `<div class="nm-w2-graph-tex">${texChainHtml(texDisplay(String(p.tex||''), false, p))}</div>`;
  } else if(p.base10 || p.numline){
    cls += ' nm-w2-item-vis';
    inner = p.base10 ? base10Html(p.base10) : numlineSvg(p.numline);
    if(p.numline && p.numline.blank < 0)
      inner += `<div class="nm-w2-tex" data-tex="${esc(texDisplay('\\text{'+lk('뛴 횟수','Hops','跳跃次数')+'} = \\square'))}"></div>`;
  } else if(!p.tex && !p.word){
    cls += ' nm-w2-item-vis';
    inner = nlVisualHtml(p) || '';
  } else if(p.word){
    cls += ' nm-w2-item-word';
    const wc = wordChoices(p);
    /* 답 줄(2026-09-06): 보기·식 틀이 없는 문장제는 "식: ____  답: ____ 단위" — 말에서 식으로
       가는 자리를 먼저 주고, 단위(p.wordUnit, wordifyProblem)가 있으면 답 뒤에 붙인다.
       클래스 .nm-print-word-blank 는 check-print.js 가 "풀 수 있는 문장제" 판정에 쓰므로 유지. */
    const unit = p.wordUnit ? pickL(p.wordUnit) : '';
    /* 보기 고르기 문항(WP1 등)은 식을 세우는 문제가 아니다 — "식:" 칸을 빼고 답 칸만(2026-09-17) */
    const answerLength = handwritingLength(p.wordAnswerTex ?? p.answer);
    const wordWidth = window.NM_ORIGINAL_ANSWER_BOXES ? 22 : 22 + Math.max(0, answerLength - 3) * 3.5;
    const blankLine = getSolveMode() ? '' : `<div class="nm-print-word-blank"${work ? ' data-pen-answer-area=""' : ''}>`
      + (wc ? '' : `<span>${esc(lk('식','Equation','算式'))}: <span class="nm-w2-blank" style="width:42mm"></span></span>`)
      + `<span>${esc(lk('답','Answer','答'))}: <span class="nm-w2-blank" style="width:${wordWidth}mm"></span>${unit ? ' ' + esc(unit) : ''}</span>`
      + `</div>`;
    inner = `<div class="nm-print-word">${wordHtml(pickL(p.word), 'nm-w2-tex')}</div>`
      + (p.wordAsk ? `<div class="nm-print-wordask">${esc(pickL(p.wordAsk))}</div>` : '')
      + wpSceneHtml(p)
      + (wc ? wc.outerHTML : '')
      + (work
        ? `<div class="nm-w2-story-work" data-middle-lines="${work === 'long' ? 3 : work === 'steps' ? 2 : 0}" aria-hidden="true">${'<i></i>'.repeat(work === 'long' ? 3 : work === 'steps' ? 2 : 0)}</div>`
        : `<div class="nm-w2-story-work"><span>${esc(lk('풀이','Work','解答'))}</span><i></i><i></i></div>`)
      + (p.wordEqn
          ? `<div class="nm-print-word-eq">${esc(pickL(p.wordEqn))}</div>`
          : blankLine);
  } else {
    /* 세로셈 마크업은 회차 전체가 vertical로 판정됐을 때만 — 칸마다
       parseVert를 다시 걸면 우연히 부호 없는 문항 하나만 다른 칸과 형식이
       갈린다(2026-09-04 버그, classifyRoundLayout 주석 참조). 그 외
       레이아웃에서는 tex를 있는 그대로 인라인으로 찍는다. */
    /* 섞기(종합) 레벨의 곱셈 문항은 나눗셈 상자와 같은 장에 놓인다 — 가로식이면 계산할 자리가 없다. 세로셈 틀로(2026-10-05, DV5 L8) */
    const mixVert = !isVerticalRound && p.mixedFrom && layoutType === 'visual' && (parseVert(p.tex) || {}).op === '×';
    const v = (isVerticalRound || mixVert) ? parseVert(p.tex) : null;
    if(v){
      cls += ' nm-w2-item-vp';
      /* .nm-print-vp-carry — 올림/내림 숫자를 적는 빈 줄(w2 세로셈 전용, 2026-09-06). 편집기의
         옛 vp 마크업(~1697)은 그대로. check-print.js 는 .nm-print-vp 만 찾는다. */
      /* 세로셈은 자릿값의 본진 — 위아래가 자리로 줄 맞춰 서는 자리다(2026-09-16) */
      const vTint = pvTake(pvVertOk(v.a, v.b));
      const vA = vTint ? window.NM_PLACE_COLOR.spanDigits(v.a) : esc(v.a);
      const vB = vTint ? window.NM_PLACE_COLOR.spanDigits(v.b) : esc(v.b);
      /* 곱하는 수가 두 자리면 부분곱이 두 줄이다 — 줄이 하나뿐이면 답만 겨우 쓰고
         부분곱은 여백에 흘려 쓰게 된다(ML8·ML9 학습지에서 실제로 그랬다, 2026-09-19).
         두 줄 + 합 줄을 그려 세로셈의 모양 그대로 쓰게 한다. */
      const twoRow = v.op === '×' && String(v.b).replace(/\D/g,'').replace(/^0+/,'').length >= 2;   /* 0.4 는 한 줄 */
      const rows = twoRow
        ? `<div class="nm-print-vp-bot">&nbsp;</div>
  <div class="nm-print-vp-bot">&nbsp;</div>
  <div class="nm-print-vp-line"></div>
  <div class="nm-print-vp-bot">&nbsp;</div>`
        : `<div class="nm-print-vp-bot">&nbsp;</div>`;
      inner = `<div class="nm-print-vp${twoRow ? ' nm-print-vp-2row' : ''}">
  ${twoRow ? '' : '<div class="nm-print-vp-carry">&nbsp;</div>'}
  <div class="nm-print-vp-top">${vA}</div>
  <div class="nm-print-vp-mid"><span class="nm-print-vp-op">${esc(v.op)}</span><span>${vB}</span></div>
  <div class="nm-print-vp-line"></div>
  ${rows}
</div>`;
    } else {
      const raw = String(p.tex||'');
      /* 끝이 "= \square"면 \square만 지우고 "=" 뒤 여백으로 둔다. \square가
         식 안(계수 빈칸·분자 빈칸)에 있으면 그게 곧 채울 자리라 그대로 둔다
         (2026-09-04 재작업 지시 §2). */
      /* 끝의 "= □"도 상자로 남긴다(2026-09-18, 원장 "뒤에도 넣고") — 전엔 □만 지우고 "=" 뒤 여백이었다.
         texDisplay 가 모든 \square 를 쓰기 상자로 바꾼다. */
      const texStr = work && threadId === 'MD9' && p.answerShape === 'fraction'
        ? raw.replace(/\\square\s*$/, () => '\\dfrac{\\square}{\\square}') : raw;
      /* NL(수의 나라, 유아) 스레드는 □ 없이 "= "로 끝나는 식이 있어 작은 네모 칸을 따로 붙인다. */
      const abox = (/^NL/i.test(threadId||'') && !/\\square/.test(raw)) ? '<span class="nm-w2-abox"></span>' : '';
      /* 자릿값 색 힌트 — 칠할 수 있는 식이고 차례가 되면(2026-09-16) */
      const PVm = window.NM_PLACE_COLOR;
      const pvKind = PVm ? PVm.kind(texStr) : null;
      const wantTint = pvTake(!!pvKind);
      /* 범례("같은 자리는 같은 색")는 자리 색을 쓴 쪽에만 — 곱셈·나눗셈의 빨간 강조엔 범례가 없다 */
      if(wantTint && pvKind === 'place') pvPlaceOnPage = true;
      const placeQuestion = raw.match(/^([\d,]+)에서 (.+)의 자리 숫자 = \\square$/);
      const digitQuestion = raw.match(/^\\text\{(\d+)÷(\d+)의 소수점 아래 (\d+)번째 자리 숫자\}\s*=\s*\\square$/);
      if(placeQuestion){
        inner = `<div class="nm-print-word">${esc(pickL(p.prompt)||`${placeQuestion[1]}에서 ${placeQuestion[2]}의 자리 숫자`)}</div>`
          + `<span class="nm-w2-tex" data-tex="${esc(texDisplay('= \\square'))}"></span>`;
      } else if(digitQuestion){
        /* 소수점 아래 몇째 자리 숫자(CH5 L2·L3, 2026-11-22) — 물음 한 줄을 통째로 수식 글자(\text, 19px)로 찍어
           2열 칸 오른쪽이 6~34px 잘렸고(과정 27 6·8회차 「… 자리 숫자 =」의 = 가 안 보임), 영어·중국어판에도
           한국어가 찍혔다. 물음은 본문 글자로(칸 안에서 줄이 바뀜), 답 칸은 그 아래 「= □」. */
        const dq = examLang() === 'ko' ? `${digitQuestion[1]} ÷ ${digitQuestion[2]}의 소수점 아래 ${digitQuestion[3]}번째 자리 숫자` : (pickL(p.prompt) || '');
        /* 「43 ÷ / 55?」처럼 나눗셈 식 가운데에서 줄이 바뀌지 않게 */
        inner = `<div class="nm-print-word">${esc(dq.replace(/(\d+) ÷ (\d+)/, '$1\u00a0÷\u00a0$2'))}</div>`
          + `<span class="nm-w2-tex" data-tex="${esc(texDisplay(examLang() === 'ko' ? '= \\square' : '\\square'))}"></span>`;
      } else if(layoutType === 'big' && !/^MD/.test(threadId || '')){
        /* 저학년 큰 숫자(참고 학습지 B03) — KaTeX 대신 둥근 글꼴(Fredoka)의 글자로, 첫 문항엔 답 상자 */
        const plain = texToPlain(texStr).replace(/\s+/g, ' ').trim();
        const seg2 = seg => !wantTint ? esc(seg)
          : pvKind === 'key' ? PVm.spanKey(esc(seg), texStr)
          : seg.split(/(\d+)/).map(x => /^\d+$/.test(x) ? PVm.spanDigits(x) : esc(x)).join('');
        /* □ 자리마다 큰 답 상자(끝이든 가운데든) */
        const lengths = blankWidths(texStr, p);
        const bigHtml = plain.split('□').map((seg, i) => {
          if(!i) return seg2(seg);
          const length = lengths[i-1];
          const width = length > 1 ? ' style="width:' + (22 + (length - 1) * 3.8) + 'mm"' : '';
          return '<span class="nm-w2-abox nm-w2-abox-big"' + width + '></span>' + seg2(seg);
        }).join('');
        inner = `<span class="nm-w2-big">${bigHtml}</span>`;
      } else {
        const tinted = wantTint ? PVm.tint(texStr) : texStr;
        inner = texChainHtml(texDisplay(tinted, false, p)) + abox;
      }
    }
  }
  const steps = printSteps(p);
  const stepsHtml = steps
    ? `<div class="nm-print-steps">${steps.map(s =>
        `<div class="nm-print-step"><span class="nm-w2-tex" data-tex="${esc(texDisplay(s.tex||'', false, {answer:s.blank}))}"></span></div>`).join('')}</div>`
    : '';
  /* 알약은 램프 첫 문항 하나(§build 6). 문구는 "여기부터 도전" — 개념 패널의 "뒤 N문항"과
     맞아떨어지게(한 문항만 어렵다고 읽히지 않도록, 2026-09-06). */
  const rampPill = isFirstRamp ? `<span class="nm-w2-ramp-pill">${esc(lk('여기부터 도전','Challenge from here','从这里开始挑战'))}</span>` : '';
  /* data-slot — buildProblems가 매긴 원래(정렬 전) 자리(§overrides). 실제 인쇄에는
     아무 영향 없는 순수 데이터 속성이고, 인쇄 미리보기 편집기가 이 칸을 다시
     지정할 때만 읽는다. */
  const slotAttr = (p.__slot != null) ? ` data-slot="${esc(String(p.__slot))}"` : '';
  /* 풀이형 — 칸 아래에 풀이 줄과 답 칸(2026-09-16). 문장제 칸이 이미 갖고 있던
     "식: __ 답: __" 한 줄(blankLine)은 자리가 겹치므로 풀이형에서는 그리지 않는다
     (아래 solveTail이 그 자리를 대신한다). */
  const solveTail = getSolveMode()
    ? `<div class="nm-print-solve-work"><span class="nm-print-solve-t">${esc(lk('풀이','Working','解答'))}</span>`
      + '<i></i><i></i><i></i><i></i><i></i><i></i>'
      + `</div><div class="nm-print-solve-ans">▶ ${esc(lk('답','Answer','答'))}: <span class="nm-print-solve-line"></span></div>`
    : '';
  if(getSolveMode()) cls += ' nm-print-item-solve';
  const workAttr = work ? ` data-nm-work="${work}"` : '';
  const workLines = work === 'steps' && !p.word
    ? '<div class="nm-middle-working" aria-hidden="true"><i></i><i></i></div>' : '';
  return `<div class="${cls}"${slotAttr}${workAttr}><span class="nm-w2-numrow"><span class="nm-w2-num">(${num})</span>${rampPill}</span>${askHtml}${inner}${stepsHtml}${solveTail}${workLines}</div>`;
}

/* 정답 한 개의 표시 HTML(2026-09-06, 번호 답·따라풀기 답 공용).
   · answerShape 있으면 ansTex(분수·유리화 등).
   · 답이 [계수, 근호 안]인데 answerShape 가 없는 경우(MD16 등, tex 가 `\square\sqrt{\square}` 꼴) —
     fmtAns 로 "3, 2"라고 찍히던 것을 3√2 로(정답지에서만 처리, 생성기·앱 채점은 그대로).
   · 문장제(p.wordUnit)는 단위를 붙인다("80장"). answerNote 가 있는 WP 스레드는 원래대로. */
/* 태블릿 펜 채점(2026-11-16, 원장 「태블릿에서 펜으로 풀고 바로 채점」 → 「주간 학습지 그대로」).
   글씨를 읽어 채점할 수 있는 문항만 정답을 칸에 실어 둔다 — 답이 정수(또는 빈칸마다 정수)인 문항.
   분수·식·그림·고르기·문장 답은 싣지 않는다(학습지 펜 화면에서 정답을 보여 주고 O/X로 스스로 표시).
   이 학습지의 맨 뒤에 이미 정답지가 인쇄되므로 정답을 칸에 싣는 것은 새로 드러내는 것이 아니다.
   읽는 쪽: app/pen-sheet.js. 인쇄·PDF에는 아무 영향이 없는 데이터 속성이다. */
function penAnswerSpec(p, layoutType, middle, thread){
  if(!p || p.drawing || p.answerRelationTex || (!middle && (p.graph || p.__process || layoutType === 'train'))) return null;
  if(p.answerShape && !(middle && thread === 'MD9' && p.answerShape === 'fraction' &&
       /^-?\d+$/.test(p.answer[0]) && /^\d+$/.test(p.answer[1]))) return null;
  const ints = v => Array.isArray(v) ? (v.length && v.every(x => Number.isInteger(x)) ? v : null) : (Number.isInteger(v) ? [v] : null);
  if(p.word){
    const t = p.wordAnswerTex != null ? String(p.wordAnswerTex).trim() : null;
    if(t != null) return /^-?\d+$/.test(t) ? {a:[Number(t)], w:1} : null;
    const a = ints(p.answer); return a && a.length === 1 ? {a, w:1} : null;
  }
  if(p.choices || p.options || /paint|match|dotToDot|split|group|tapMake|Rep$|compare|choice|order|partsFill/i.test(p.widget || '')) return null;
  const a = ints(p.answer);
  return a && a.length <= 4 ? {a} : null;
}
function penAnswerAttr(h, p, layoutType, middle, thread){
  let spec = null; try{ spec = penAnswerSpec(p, layoutType, middle, thread); }catch(e){}
  const self = esc(JSON.stringify(spec || {self:1})).replace(/"/g, "&quot;");
  return h.replace(/^(\s*<div\b)/, `$1 data-pen-ans="${self}"`);
}
function w2AnswerValueHtml(p){
  const rem=p.meaning==='repsub' && String(p.tex).match(/\\cdots\s*(\d+)/);
  if(rem) return esc(p.answer+lk('번, 나머지 ',' times, remainder ','次，余 ')+rem[1]);
  /* 분수·소수 문장제(2026-09-08): 빈칸 값(분자 2)이 아니라 온전한 값(2/3 · 1.2)을 적는다 —
     문장제 답은 "몇 m"이지 "빈칸에 들어갈 수"가 아니다. */
  if(p.word && p.wordAnswerTex){
    const unit = p.wordUnit ? pickL(p.wordUnit) : '';
    return /\\/.test(p.wordAnswerTex)
      ? `<span class="nm-w2-tex" data-tex="${esc(p.wordAnswerTex)}"></span>${unit ? esc(' ' + unit) : ''}`
      : esc(p.wordAnswerTex + (unit ? ' ' + unit : ''));
  }
  /* MD15 대소 비교는 선택 번호만 적으면 교사가 실제 관계를 다시 계산해야 한다.
     번호와 생성기가 정확 판정한 부등식/등식을 한 칸에 함께 표시한다. */
  if(p.answerRelationTex)
    return `<span class="nm-w2-tex" data-tex="${esc(p.answerRelationTex)}"></span>`;
  const akTex = ansTex(p);
  if(akTex) return `<span class="nm-w2-tex" data-tex="${esc(akTex)}"></span>`;
  if(Array.isArray(p.answer) && p.answer.length === 2 && /\\square\\sqrt\{\\square\}/.test(String(p.tex||''))){
    const [c, r] = p.answer;
    return `<span class="nm-w2-tex" data-tex="${esc(`${c === 1 ? '' : c}\\sqrt{${r}}`)}"></span>`;
  }
  /* 분수 빈칸에 순번을 붙인 문항(2026-09-21)은 정답지도 같은 말을 해야 한다 — 학습지에
     ①② 가 찍혀 있는데 정답지가 "61, 6" 이면 어느 쪽이 분모인지 채점하는 사람이 다시
     맞춰 봐야 한다. answerShape 가 있는 것은 이미 √71/71 처럼 조립돼 나오므로 건드리지
     않는다(순번이 필요한 것은 그냥 나열되는 이 경우뿐 — FR5L2·MD55L2·MD66L4). */
  if(!p.answerShape && Array.isArray(p.answer) && p.answer.length >= 2 && hasNumberedBlanks(p))
    return esc(p.answer.map((v, i) => (WB_ORDER[i] || `(${i + 1})`) + String(v)).join(' '));
  const nlLab = nlAnswerLabel(p);
  if(nlLab) return esc(nlLab);
  const note = pickL(p.answerNote);
  const unit = (!note && p.word && p.wordUnit) ? pickL(p.wordUnit) : '';
  return esc(String(fmtAns(p.answer)) + (unit ? unit : '') + (note ? ` (${note})` : ''));
}
/* 정답지 항목 — 문항 번호와 같은 "(n)" 표기(§6 "정답지 번호가 문항 번호와 일치").
   numStart: 학습지 쪽별 격자로 나눠 부를 때의 시작 번호(0-base, 기본 0). */
function w2AnswerKeyItemsHtml(problems, numStart){
  const base = numStart || 0;
  /* 답이 여러 개인 문항(약수·배수 나열)은 10열 한 칸에 안 들어간다 — nowrap 이라
     그대로 종이 밖으로 나갔다(2026-09-19). 긴 답은 여러 칸을 쓰게 한다. */
    function cell(n, inner, len){
      // ①②③·한글은 ASCII 숫자보다 넓다. 글자 수만 세면 유리화 답안이
      // 10열 밖으로 넘쳐 브라우저가 PDF 전체를 축소한다.
      len=Math.max(len,String(inner).replace(/<[^>]+>/g,'').replace(/[^\x00-\xff]/g,'xx').length);
      const wide = len > 30 ? ' nm-ak-item-long' : len > 16 ? ' nm-ak-item-w3' : (len > 5 ? ' nm-ak-item-w2' : '');
    return `<div class="nm-ak-item${wide}">(${n}) ${inner}</div>`;
  }
  return problems.map((p,i) => {
    /* 과정 빈칸 문항(2026-09-26, §3-6) — 빈칸 값을 먼저 굵게, 그 뒤 완성 사슬(식 = 최종 답 → 풀이 줄들).
       사슬은 길어 한 줄을 통째로 쓴다(.nm-ak-item-chain). 클래스는 그대로 .nm-ak-item — 문항 수 = 정답 수 검사 유지. */
    if(p.__process){
      const P = p.__process;
      /* 학습지에서 뺀 줄(맨 위 식을 그대로 되풀이하는 줄)은 정답지에서도 뺀다(2026-11-18, C16 독셈) */
      const chainParts = [P.expr].concat(P.chain.map((l, li) => li === P.line
        ? P.lines[li].replace(/\\square/, `\\mathbf{${fmtAns(P.value)}}`) : l)
        .filter((l, li) => li === P.line || /\\square/.test(String(P.lines[li])) || !cpSameTex(P.chain[li], P.expr)));
      return `<div class="nm-ak-item nm-ak-item-chain" data-process="${P.form}">(${base+i+1}) <b class="nm-ak-process-val">${esc(String(fmtAns(P.value)))}</b>`
        + ` <span class="nm-ak-process-chain">${chainParts.map(tex=>`<span class="nm-ak-process-step"><span class="nm-w2-tex" data-tex="${esc(texDisplay(tex))}"></span></span>`).join('<span>⇒</span>')}</span></div>`;
    }
    const steps = printSteps(p);
    if(steps){
      const txt = steps.map(s => fmtAns(s.blank)).join(' , ');
      return cell(base+i+1, esc(txt), txt.length);
    }
    const html = w2AnswerValueHtml(p);
    /* 대소 비교 답은 data-tex 속성 안에 실제 부등식이 있어 태그 제거 길이가 0으로
       계산된다. 최소 두 칸을 배정해 근호·분수가 한 칸 밖으로 넘치지 않게 한다. */
    const displayLen = p.answerRelationTex ? 12 : String(html).replace(/<[^>]+>/g,'').length;
    return cell(base+i+1, html, displayLen);
  }).join('');
}

/* ── MD86 상자그림(kind:'boxPlot') ──────────────────────────────
   g={lo,hi,tickStep,blank,min,q1,median,q3,max}. 학생용 blank에는 값이
   새지 않는 눈금과 그리기 영역만, 완성본에는 다섯 수의 위치를 정확히 그린다. */
function boxPlotSvg(g){
  const lo=Number(g.lo),hi=Number(g.hi),step=Math.max(.25,Number(g.tickStep)||1);
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo) return '';
  const W=360,H=104,pad=24,axisY=80,boxY=24,boxH=34;
  const X=v=>(pad+(Number(v)-lo)*(W-pad*2)/(hi-lo)).toFixed(1);
  let body=`<rect class="nm-bp-work" x="${pad}" y="${boxY-8}" width="${W-pad*2}" height="${boxH+16}" rx="4"/>`;
  let tickCount=0;
  for(let v=lo;v<=hi+step/10&&tickCount<240;v+=step,tickCount++){
    const vv=+v.toFixed(8),x=X(vv),major=tickCount%2===0||vv===lo||Math.abs(vv-hi)<step/10;
    body+=`<line class="nm-bp-grid" x1="${x}" y1="${boxY-8}" x2="${x}" y2="${axisY}"/>`;
    body+=`<line class="nm-bp-tick" x1="${x}" y1="${axisY-4}" x2="${x}" y2="${axisY+4}"/>`;
    if(major)body+=`<text class="nm-bp-label" x="${x}" y="${axisY+17}" text-anchor="middle">${vv}</text>`;
  }
  body+=`<line class="nm-bp-axis" x1="${pad}" y1="${axisY}" x2="${W-pad}" y2="${axisY}"/>`;
  if(!g.blank){
    const vals=['min','q1','median','q3','max'].map(k=>Number(g[k]));
    if(vals.every(Number.isFinite)&&vals[0]<=vals[1]&&vals[1]<=vals[2]&&vals[2]<=vals[3]&&vals[3]<=vals[4]){
      const y=boxY+boxH/2;
      body+=`<line class="nm-bp-whisker" x1="${X(vals[0])}" y1="${y}" x2="${X(vals[1])}" y2="${y}"/>`;
      body+=`<line class="nm-bp-whisker" x1="${X(vals[3])}" y1="${y}" x2="${X(vals[4])}" y2="${y}"/>`;
      body+=`<line class="nm-bp-cap" x1="${X(vals[0])}" y1="${boxY+5}" x2="${X(vals[0])}" y2="${boxY+boxH-5}"/>`;
      body+=`<line class="nm-bp-cap" x1="${X(vals[4])}" y1="${boxY+5}" x2="${X(vals[4])}" y2="${boxY+boxH-5}"/>`;
      body+=`<rect class="nm-bp-box" x="${X(vals[1])}" y="${boxY}" width="${(+X(vals[3])-+X(vals[1])).toFixed(1)}" height="${boxH}"/>`;
      body+=`<line class="nm-bp-median" x1="${X(vals[2])}" y1="${boxY}" x2="${X(vals[2])}" y2="${boxY+boxH}"/>`;
    }
  }
  const label=g.blank?lk('다섯 수를 표시해 상자그림을 그릴 빈 눈금','Blank scale for drawing a box plot','用于绘制箱形图的空刻度'):lk('완성된 상자그림','Completed box plot','完整箱形图');
  return `<svg class="nm-gp nm-gp-boxplot${g.blank?' nm-bp-blank':''}" viewBox="0 0 ${W} ${H}" style="width:78mm;aspect-ratio:${W}/${H}" role="img" aria-label="${esc(label)}">${body}</svg>`;
}
/* ── 정답 및 해설 (풀이형, 2026-09-16) ──
   원장이 준 참고 학습지 둘째 장의 구성: ①번호·답 표 ②문항마다 해설 카드.
   ★ 해설을 **지어내지 않는다.** 카드에 들어가는 것은 전부 이미 있는 데이터다:
     · 답        — 그 문항의 answer
     · 풀이 단계 — 생성기가 낸 p.steps(빈칸을 채운 식). 없으면 단계 줄을 안 그린다.
     · 식        — 문장제의 answerNote(생성기가 채점용으로 만든 식)
     · 핵심      — 그 회차의 공부 전략 한 줄(문항마다 다른 핵심은 데이터가 없다)
   참고 학습지의 "확인:" 줄은 우리 데이터에 없으므로 만들지 않는다. */
function w2AnswerTableHtml(problems, perRow){
  const n = perRow || 10;
  let out = '';
  for(let i = 0; i < problems.length; i += n){
    const slice = problems.slice(i, i + n);
    out += `<table class="nm-ak-table"><tbody>`
      + `<tr class="nm-ak-th"><th>${esc(lk('번호','No.','题号'))}</th>`
      + slice.map((_, j) => `<td>${i + j + 1}</td>`).join('') + `</tr>`
      + `<tr><th>${esc(lk('답','Answer','答'))}</th>`
      + slice.map(p => `<td>${w2AnswerValueHtml(p)}</td>`).join('') + `</tr>`
      + `</tbody></table>`;
  }
  return out;
}
/* 한 문항의 풀이 단계 — steps의 \square를 그 단계의 답으로 채워 순서대로. */
/* 해설에 쓸 단계 — 위젯용 steps가 없으면 예시용 solution(2026-09-17, DV12·13 풀이 사슬). */
function solutionStepsOf(p){
  const src = (Array.isArray(p.steps) && p.steps.length) ? p.steps : (Array.isArray(p.solution) ? p.solution : []);
  return src.filter(x => x && x.tex);
}
function w2SolutionStepsHtml(p){
  const st = solutionStepsOf(p);
  if(!st.length) return '';
  const marks = ['①','②','③','④','⑤','⑥'];
  return `<div class="nm-ak-sol-steps">` + st.map((x, i) => {
    /* blank가 배열이면 \square 차례로, 아니면 전부 같은 값으로(빈칸 없는 줄은 그대로) */
    const bl = ('blank' in x) ? x.blank : null;
    let k = 0;
    const filled = bl == null ? String(x.tex)
      : String(x.tex).replace(/\\square/g, () => String(fmtAns(Array.isArray(bl) ? bl[k++] : bl)));
    return `<div class="nm-ak-sol-step"><span>${marks[i] || (i + 1) + '.'}</span>`
      + `<span class="nm-w2-tex" data-tex="${esc(texDisplay(filled))}"></span></div>`;
  }).join('') + `</div>`;
}
function w2SolutionCardsHtml(round){
  /* ⚠️ 여러 스레드를 섞은 회차(단계 점검)는 "핵심" 한 줄을 쓸 수 없다 — 첫 스레드의
     전략을 적으면 나머지 문항에는 틀린 말이 된다(실제로 점검 회차에 곱셈 전략이
     붙어 나왔다). 섞인 회차는 표와 카드만 낸다. */
  const mixed = !!(round.threadMix && round.threadMix.length);
  const key = mixed ? '' : w2StrategyLine(round.thread, round.level != null ? round.level : (round.cfg && round.cfg.level));
  const head = key ? `<div class="nm-ak-key">${esc(lk('핵심','Key idea','要点'))}: ${esc(key)}</div>` : '';
  /* 단계가 하나도 없는 회차는 카드 자체를 안 만든다(표가 이미 답을 다 보여 준다).
     하지만 한 문항이라도 단계가 있으면 **전부** 카드를 만든다 — 빈 문항을 건너뛰면
     1·2·4처럼 번호가 비어 채점하는 사람이 빠진 줄로 읽는다. */
  const anySteps = round.problems.some(p => solutionStepsOf(p).length);
  const anyNote = round.problems.some(p => p.answerNote || p.wordEqn);
  if(!anySteps && !anyNote) return head;
  const cards = round.problems.map((p, i) => {
    const steps = w2SolutionStepsHtml(p);
    const note = p.answerNote ? `<div class="nm-ak-sol-note">${esc(pickL(p.answerNote))}</div>` : '';
    const eqn = p.wordEqn ? `<div class="nm-ak-sol-note">${esc(pickL(p.wordEqn))}</div>` : '';
    const body = eqn + note + steps;
    return `<div class="nm-ak-sol${body ? '' : ' bare'}">
      <div class="nm-ak-sol-head"><b>${i + 1}.</b><span class="nm-ak-sol-ans">${esc(lk('답','Answer','答'))}: ${w2AnswerValueHtml(p)}</span></div>
      ${body}
    </div>`;
  }).join('');
  return head + `<div class="nm-ak-sols">${cards}</div>`;
}

/* MD86 그리기 문항은 학생 지면에는 빈 눈금만 보인다. 정답지에는 같은 눈금의
   완성된 상자·중앙선·수염을 번호와 함께 싣는다. 일반 숫자 정답 격자는 유지해
   기존 문항 수/정답 수 검사 계약을 깨지 않는다. */
function boxPlotSolutionsHtml(round){
  const plots=[];
  (round.problems||[]).forEach((p,i)=>{
    if(p.solutionGraph&&p.solutionGraph.kind==='boxPlot')plots.push({n:i+1,g:p.solutionGraph});
  });
  if(!plots.length)return '';
  return `<h4 class="nm-ak-boxplot-title">${esc(lk('완성된 상자그림','Completed box plots','完整箱形图'))}</h4><div class="nm-ak-boxplot-grid">${plots.map(x=>`<div class="nm-ak-boxplot-item"><b>(${x.n})</b>${graphSvg(x.g)}</div>`).join('')}</div>`;
}

/* 회차 정답 블록(2026-09-06) — 따라풀기 (가)(나)(다)는 제 줄(.nm-ak-guide), 번호 답은 학습지 쪽마다
   격자 하나(.nm-ak-page, pageSizes = renderRoundPages 가 나눈 쪽별 문항 수)로 학습지 쪽 순서를 그대로
   따른다. 전에는 (가)(나)(다)와 (1)(2)…가 한 격자에 흘러 (1)(6)(11)이 열을 못 맞췄다.
   .nm-ak-item 수 = 문항 수(check-print.js 회귀 검사)는 그대로다. */
function w2AnswerKeySectionHtml(round){
  if(round.drawing) return drawingAnswerKeyHtml(round);
  const guide = w2GuidedAnswerKeyHtml(round.guidedProblems);
  const boxPlots = boxPlotSolutionsHtml(round);
  const scatterAnswers = scatterAnswerKeyHtml(round.problems);
  const sizes = (Array.isArray(round.pageSizes) && round.pageSizes.length) ? round.pageSizes : [round.problems.length];
  let start = 0;
  const pages = sizes.map((n, pi) => {
    const slice = round.problems.slice(start, start + n);
    const middleClass = (window.NM_MIDDLE_CONCEPTS || {})[round.thread] ? ' nm-ak-grid-middle' : '';
    const html = `<div class="nm-ak-page">${sizes.length > 1 ? `<div class="nm-ak-pg">${pi+1}/${sizes.length}</div>` : ''}<div class="nm-ak-grid${middleClass}">${w2AnswerKeyItemsHtml(slice, start)}</div></div>`;
    start += n;
    return html;
  }).join('');
  /* 채점하는 자리에서 팁을 한 번 더(2026-09-08). 틀린 문항을 짚는 순간이 "조심"이 가장
     잘 박히는 때다 — 여기서는 '왜'를 빼고 기억 고리와 조심만(brief). */
  const tip = mathTipHtml(round.thread || (round.cfg && round.cfg.thread), 'brief', round.level ?? round.cfg?.level);
  /* 풀이형이면 참고 학습지 둘째 장의 구성으로 — 번호·답 표 + 해설 카드.
     빽빽하게 모드는 예전 그대로(쪽마다 번호 답 격자). */
  if(getSolveMode()){
    return `${tip}${guide ? `<div class="nm-ak-guide">${guide}</div>` : ''}`
      + w2AnswerTableHtml(round.problems, 10)
      + w2SolutionCardsHtml(round)
      + boxPlots
      + scatterAnswers
      + `<div class="nm-ak-page" hidden><div class="nm-ak-grid">${w2AnswerKeyItemsHtml(round.problems, 0)}</div></div>`;
  }
  return `${tip}${guide ? `<div class="nm-ak-guide">${guide}</div>` : ''}${pages}${boxPlots}${scatterAnswers}`;
}
/* 정답지 머리띠(2026-09-06) — 회차 머리띠(.nm-w2-head)와 같은 짜임(학원 칩 · 네이비 띠 · 코드)으로
   정답지도 같은 묶음의 지면으로 보이게. 고정 높이 페이지에 넣지 않는다(정답지는 흐름 조판). */
function w2AnswerKeyHeadHtml(code){
  return `<div class="nm-w2-head">
  <div class="nm-w2-head-row">
    <span class="nm-w2-head-brand">${worksheetBrandHtml()}</span>
    <span class="nm-w2-head-mid"><b>${esc(answerKeyTitle())}</b></span>
    <span class="nm-w2-head-code">${esc(code || '')}</span>
  </div>
</div>`;
}

/* 개념 패널의 단계 요약 줄용 — desc는 자체 저작 HTML(<b> 등)을 담고 있어서
   (conceptBlockHtml과 같은 데이터), 한 줄 요약에는 태그를 벗겨 순수 텍스트로
   합친다. 90자 넘으면 잘라 "…"만 붙인다(§2-3 "~90자로 줄여"). */
/* 산문 필드에 들어간 인라인 SVG(그림)는 통째로 걷어낸다 — 태그만 벗기면 그림 속 글자가
   남아 문장 앞에 "93" 같은 부스러기가 붙는다(2026-09-20, M-15 나무 그림). */
function stripInlineSvg(s){ return String(s||'').replace(/<svg[\s\S]*?<\/svg>/gi, ''); }
function stripConceptTags(s){ return stripInlineSvg(s).replace(/<\/?(?:b|u|span|br|i|em|strong|small|sup|sub|p|div)\b[^>]*>/gi,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'); }
function splitRuleLines(rule){
  const text=String(rule||''),marks='①②③④⑤⑥⑦',cuts=[];let next=0;
  for(let i=0;i<text.length;i++)if(text[i]===marks[next]&&(i===0||/\s/.test(text[i-1]))){cuts.push(i);next++;}
  return cuts.length?cuts.map((start,i)=>text.slice(start,cuts[i+1]??text.length).trim()):[text.trim()].filter(Boolean);
}
function truncateConceptLine(s, max){
  const t = String(s||'').trim();
  if(t.length<=max)return t;
  const sentences=t.match(/.*?[.!?。](?=\s|$)|.+$/g)||[t];
  let out='';for(const sentence of sentences){if(out&&(out+' '+sentence).length>max)break;out+=(out?' ':'')+sentence.trim();}
  return out;
}
const CONCEPT_STAGE_MARKS = ['①','②'];
/* 개념 패널(§2-3, v2.1 세분화) — 첫 장 필수(토글 없음). concept 문장 다음에
   관련 유닛이 있으면 그 discover.stages 앞 1~2단계를 한 줄씩(제목+본문 요약,
   90자 트림, ①②) 얹고, 그 다음 "마법의 규칙" 한 줄, 마지막에 램프 안내.
   stages 전체를 붓지 않는다(conceptBlockHtml처럼 단 단위 노트로 되돌아가지
   않기 위함) — 옛 conceptBlockHtml의 "앞 1~2단계만" 추출을 그대로 따르되
   한 단계 = 한 줄로 더 압축한다. */
/* 레벨별 개념 문장(2026-09-06) — 스레드 하나의 concept 이 레벨마다 다른 기술을 설명 못 하던 곳:
   SB4 L1(내림 없음인데 내림 설명) · MX2 L2(홀·짝 합인데 1~n 공식) · MD15 L1(완전제곱수뿐인데 세 모드).
   판독 순서는 levels[].concept(threads.js) → 이 표 → thread.concept. 데이터가 threads.js 로
   옮겨 가면 이 표는 지워도 된다(렌더러는 levels[].concept 을 먼저 본다). */
const W2_LEVEL_CONCEPTS = {
  'SB4:1': {ko:'자리를 맞춰 일의 자리부터 빼요. 이번 회차는 대부분 내림 없이 풀고, 뒤 6문항만 모자라면 윗자리에서 10을 빌려요(63−28: 13−8=5, 5−2=3 → 35).',
            en:'Line up the places and subtract from the ones. Most of this round needs no borrowing; only the last 6 borrow 10 from the tens (63−28: 13−8=5, 5−2=3 → 35).',
            zh:'对齐数位，从个位开始减。本轮大多不需要退位，只有最后6题要向十位借10（63−28：13−8=5，5−2=3 → 35）。'},
  'MX2:2': {ko:'짝수의 합 2+4+…+2n은 n×(n+1), 홀수의 합 1+3+…+(2n−1)은 n²예요. 먼저 몇 개를 더했는지(n)부터 세요 — 2+4+6+8은 4개라 4×5=20.',
            en:'Even sums 2+4+…+2n equal n×(n+1); odd sums 1+3+…+(2n−1) equal n². Count how many terms (n) first — 2+4+6+8 has 4 terms, so 4×5=20.',
            zh:'偶数和2+4+…+2n等于n×(n+1)，奇数和1+3+…+(2n−1)等于n²。先数一共加了几个数(n)——2+4+6+8有4项，所以4×5=20。'},
  'MD15:1': {ko:'완전제곱수의 제곱근은 정수예요. 어떤 수를 두 번 곱해 그 수가 되는지 찾으면 돼요 — 10000=100×100이라 √10000=100.',
             en:'The square root of a perfect square is an integer: find the number that multiplies by itself to give it — 10000=100×100, so √10000=100.',
             zh:'完全平方数的平方根是整数：找出哪个数自己乘自己得到它——10000=100×100，所以√10000=100。'}
};
/* 지시문(2026-09-06) — "계산을 하시오."가 안 맞는 유형. 없으면 renderRoundPages 가 기본 문구. */
const W2_INSTR = {
  NS1: {ko:'□ 안에 알맞은 숫자를 쓰시오.', en:'Write the correct digit in each box.', zh:'在□里填上正确的数字。'},
  NS3: {ko:'□ 안에 알맞은 수를 쓰세요.',en:'Fill each box with the correct number.',zh:'在□里填上合适的数。'},
  NS4: {ko:'□ 안에 알맞은 수를 쓰세요.',en:'Fill each box with the correct number.',zh:'在□里填上合适的数。'},
  MD16: {ko:'근호 안을 가장 간단히 하시오.', en:'Simplify each radical.', zh:'把根号化到最简。'},
  MD86: {ko:'값을 계산하거나, 주어진 다섯 수를 눈금에 표시해 상자그림을 완성하시오.', en:'Calculate the value, or plot the given five numbers and complete the box plot.', zh:'计算数值，或把给出的五个数标在刻度上完成箱形图。'}
};
function w2LevelInstruction(threadId,level){
  const th=(window.NM_THREADS||{})[threadId]||{};
  const lv=(th.levels||[]).find(l=>l.id===level)||{},mode=(lv.params||{}).mode||'';
  if(threadId==='MD15'&&/^compare/.test(mode))return lk('두 수의 크기를 비교하여 ① 왼쪽이 큼, ② 같음, ③ 오른쪽이 큼 중 알맞은 번호를 쓰세요.','Compare the numbers: write 1 if the left is greater, 2 if equal, or 3 if the right is greater.','比较两数大小：左边大填1，相等填2，右边大填3。');
  if(threadId==='MD85'&&mode==='compare')return lk('두 자료를 비교하여 문제에서 정한 번호로 답하세요.','Compare the two data sets and answer with the number specified in the question.','比较两组数据，按题目指定的编号回答。');
  if(threadId==='MD86')return mode==='boxDraw'
    ? lk('주어진 다섯 수를 눈금에 표시하고 상자그림을 완성하세요.','Mark the five values and complete the box plot.','标出给定的五个数，完成箱形图。')
    : lk('자료를 보고 □ 안에 알맞은 값을 쓰세요.','Use the data to fill each box with the correct value.','根据数据，在□里填上合适的值。');
  if(threadId==='MD87'){
    if(mode==='plot')return lk('표의 순서쌍을 모두 모눈에 찍고, 찍은 점의 수를 쓰세요.','Plot every ordered pair in the table, then write the number of points.','把表中的有序数对都描在方格中，再写出点的个数。');
    if(mode==='read')return lk('산점도에서 주어진 조건에 맞는 점의 수를 쓰세요.','Count the plotted points that satisfy the condition.','数出散点图中符合条件的点。');
    return lk('산점도의 상관관계를 보고 보기에서 알맞은 번호를 쓰세요.','Choose the option that describes the scatter plot’s correlation.','观察散点图的相关关系，填写合适的选项编号。');
  }
  return pickL(th.instr||W2_INSTR[threadId])||'';
}
/* 수학 팁(기억 고리, data/math-tips.js) — 원장 2026-09-08 "잘 기억하고 이해할 수 있는 스킬이나 팁".
   한 번 찍고 마는 상자가 아니라 그 유형을 다시 만나는 자리마다 같이 나온다(원장 "팁이 잘
   녹아들어갈 수 있도록"): 회차 첫 장 개념 아래 · 정답지 머리 아래(채점하며 다시 읽는 자리) ·
   학습지 QR 도우미 화면. 없는 스레드는 빈 문자열이라 호출부가 그냥 붙여도 안전하다.
   mode 'full' 기억고리·왜·조심 / 'brief' 기억고리·조심(채점 자리에선 '왜'가 길다).
   평문만 오므로 esc 로 충분하다(math-tips.js 가 백슬래시를 막는다). */
function mathTipHtml(threadId, mode, level){
  // The owner's divisor-count tip follows factorisation; it is not a first definition.
  if(threadId==='DV8'&&(!Number.isFinite(+level)||+level<3))return '';
  const tip = (window.NM_MATH_TIPS || {})[threadId];
  if(!tip) return '';
  const hook = pickL(tip.hook) || '', why = pickL(tip.why) || '', mistake = pickL(tip.mistake) || '';
  if(!hook && !why && !mistake) return '';
  const brief = mode === 'brief';
  return `<div class="nm-w2-concept-tip${brief ? ' nm-w2-tip-brief' : ''}">
    ${hook ? `<p><b>💡 ${esc(lk('기억해요','Remember','记住'))}</b> ${esc(hook)}</p>` : ''}
    ${(!brief && why) ? `<p><b>${esc(lk('왜','Why','为什么'))}</b> ${esc(why)}</p>` : ''}
    ${mistake ? `<p><b>${esc(lk('조심','Watch out','小心'))}</b> ${esc(mistake)}</p>` : ''}
  </div>`;
}

/* ── 공부 전략 띠 (2026-09-16, 원장이 보여 준 참고 학습지의 맨 윗 띠) ──
   개념 패널이 "무엇을 배우는가"라면 이 띠는 "이 유형을 어떻게 푸는가" 한 줄이다.
   지어내지 않는다 — 그 레벨/스레드가 이미 가지고 있는 풀이 안내(instr)와 개념
   첫 문장에서 만든다. 둘 다 없으면 띠 자체를 그리지 않는다. */
function w2StrategyLine(threadId, level){
  const th = (window.NM_THREADS||{})[threadId];
  if(!th) return '';
  const lvObj = (th.levels || []).find(l => l.id === level);
  const sentence = pickConcept((lvObj && lvObj.concept) || W2_LEVEL_CONCEPTS[threadId + ':' + level] || th.concept) || '';
  const line = truncateConceptLine(stripConceptTags(sentence), 150);
  return line || pickL(th.instr || W2_INSTR[threadId]) || '';
}
function w2StrategyBandHtml(threadId, level){
  const line = w2StrategyLine(threadId, level);
  if(!line) return '';
  return `<div class="nm-w2-strategy">
    <b>◆ ${esc(lk('공부 전략','How to work','解题策略'))}</b>
    <span>${escEmph(line)}</span>
  </div>`;
}

/* 개념 문장의 **강조** — 데이터가 마크다운 굵게 표기를 쓰는데 인쇄는 esc() 만 해서
   별표 두 개가 그대로 찍히고 있었다(2026-09-21, 학습지 렌더로 발견 — MD69 "x와 y를
   **곱하면**"). 스레드 데이터 수십 곳이 이 표기를 쓰므로 데이터가 아니라 여기서 푼다.
   esc() 로 먼저 막은 뒤 별표만 태그로 바꾼다 — 그래야 데이터의 <b> 가 살아나지 않는다. */
/* Keep prose in its reading font; use the same math layout for Unicode and TeX scripts. */
const NOTE_SUPERS='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿˣᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷʸᶻ';
const NOTE_SUBS='₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ꜀';
const NOTE_SUPER_MAP=Object.fromEntries([...NOTE_SUPERS].map((c,i)=>[c,[...'0123456789+-=()nxabcdefghijklmoprstuvwyz'][i]]));
const NOTE_SUB_MAP=Object.fromEntries([...NOTE_SUBS].map((c,i)=>[c,[...'0123456789+-=()aehijklmnoprstuvxc'][i]]));
const NOTE_GROUP='\\((?:[^()\\n]|\\([^()\\n]*\\))*\\)';
const NOTE_SCRIPT_CHARS=NOTE_SUPERS+NOTE_SUBS;
const NOTE_SCRIPT_SEQ='['+NOTE_SCRIPT_CHARS+']+(?:…['+NOTE_SUPERS+']+)*';
const NOTE_PROSE_BASE='(?:[A-Za-z0-9α-ωΑ-Ω]+|[가-힣一-鿿]+(?=['+NOTE_SUPERS+']|\\^)|[★∫∑]|\\|[^|\\n]+\\||（[^（）\\n]+）|'+NOTE_GROUP+')';
const NOTE_OPERATORS='log|ln|sin|cos|tan|cot|sec|csc';
const NOTE_PROSE_MATH_RE=new RegExp([
  '['+NOTE_SUBS+']+[CP]['+NOTE_SUBS+']+',
  '['+NOTE_SUPERS+']+√'+NOTE_GROUP,
  '(?:'+NOTE_OPERATORS+')['+NOTE_SCRIPT_CHARS+']+(?:[A-Za-zα-ωΑ-Ω](?![A-Za-z])|[0-9]+)?['+NOTE_SCRIPT_CHARS+']*',
  NOTE_PROSE_BASE+'(?:'+NOTE_SCRIPT_SEQ+')',
  'log_\\(\\d+\\/\\d+\\)[A-Za-z]?',
  'log_[A-Za-z0-9]+\\s+[A-Za-z][A-Za-z0-9]*',
  NOTE_PROSE_BASE+'(?:[_^](?:\\{[^{}\\n]+\\}|'+NOTE_GROUP+'|[−-]?(?:[A-Za-z]|[0-9]+)))+',
  '(?:√\\d+|\\b\\d+)\\/(?:√\\d+|\\d+)\\b'
].join('|'),'g');
function prosePowersHtml(raw,escapeText){
  const input=String(raw==null?'':raw), encode=escapeText||esc,re=NOTE_PROSE_MATH_RE;
  let out='',last=0,m;re.lastIndex=0;
  while((m=re.exec(input))){
    out+=encode(input.slice(last,m.index));
    let tex=m[0].replace(/\^\(([^()]+)\)/g,'^{$1}').replace(/[（）]/g,c=>c==='（'?'(':')');
    const root=tex.match(new RegExp('^(['+NOTE_SUPERS+']+)√('+NOTE_GROUP+')$'));
    if(root)tex='\\sqrt['+[...root[1]].map(c=>NOTE_SUPER_MAP[c]).join('')+']{'+root[2].slice(1,-1)+'}';
    tex=tex.replace(new RegExp('['+NOTE_SUPERS+']+(?:…['+NOTE_SUPERS+']+)*','g'),s=>'^{'+[...s].map(c=>c==='…'?'\\cdots ':NOTE_SUPER_MAP[c]).join('')+'}')
      .replace(new RegExp('['+NOTE_SUBS+']+','g'),s=>'_{'+[...s].map(c=>NOTE_SUB_MAP[c]).join('')+'}')
      .replace(/^(_\{[^{}]+\})/,'{}$1')
      .replace(new RegExp('(^|[0-9])('+NOTE_OPERATORS+')(?=[_^])','g'),'$1\\$2')
      .replace(/[가-힣一-鿿]+|★/g,s=>'\\text{'+s+'}').replace(/∫/g,'\\int').replace(/∑/g,'\\sum');
    // A multi-character exponent/index needs braces; a following baseline −1 stays outside.
    tex=tex.replace(/([_^])([−-](?:[A-Za-z]|[0-9]+)|[0-9]{2,})/g,'$1{$2}');
    tex=tex.replace(/(√?\d+)\/(√?\d+)/g,(_,n,d)=>'\\dfrac{'+n.replace(/√(\d+)/g,'\\sqrt{$1}')+'}{'+d.replace(/√(\d+)/g,'\\sqrt{$1}')+'}');
    tex=tex.replace(/\\log_\((\\dfrac\{\d+\}\{\d+\})\)/,'\\log_{$1}');
    out+=`<span class="nm-w2-tex" data-tex="${esc(tex)}"></span>`;
    last=m.index+m[0].length;
  }
  return out+encode(input.slice(last));
}
function escEmph(t){
  return prosePowersHtml(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

function w2ConceptPanelHtml(threadId, level, extra){
  extra = extra || {};
  const info = resolveConceptUnit(threadId, level);
  if(!info) return '';
  const nm = printLevelName(threadId,level);
  const lvObj = (info.thread.levels || []).find(l => l.id === level);
  if(extra.levelOnly){
    const sentence=pickConcept(extra.levelConcept||(lvObj&&lvObj.concept))||'';
    return `<section class="nm-w2-concept nm-level-only-concept" data-level-only="${esc(threadId+'@'+level)}"><h3>${esc(pickL(extra.levelTitle)||pickL(lvObj&&lvObj.label)||nm)}</h3><p>${escEmph(sentence)}</p></section>`;
  }
  const existing = window.NM_CONCEPT_VISUALS?.html(threadId, level, examLang()) || '';
  const model = !existing && !extra.c0 && examLang()==='ko' &&
    (window.NM_PLACE_MODEL?.(threadId,level)||window.NM_ELEM_MODELS?.html(threadId,level));
  const visual = existing || (model ? `<div class="nm-elem-model" data-model="${esc(threadId+'@'+level)}">${model}</div>` : '');
  let middle = examLang() === 'ko' && (window.NM_MIDDLE_CONCEPTS || {})[threadId];
  if(middle){
    if(middle.levelExamples?.[level])middle={...middle,...middle.levelExamples[level]};
    // 레벨의 목표를 공통 개념으로 덮어쓰지 않는다. 원본 재구성 설명은 한국어만 제공한다.
    const focus = middle.focus || pickConcept((lvObj && lvObj.concept) || W2_LEVEL_CONCEPTS[threadId + ':' + level] || info.thread.concept) || '';
    return `<section class="nm-w2-concept nm-mid-concept" aria-label="개념 이해" data-middle-concept="${esc(threadId)}">
      <h3>${esc(nm)}</h3>
      <p><b>왜 이렇게 할까요?</b> ${escEmph(middle.why)}</p>
      <div class="nm-mid-rule"><span class="nm-w2-tex" data-tex="${esc(middle.rule)}"></span></div>
      ${middle.worked ? `<ol class="nm-mid-worked" aria-label="풀이와 이유">${middle.worked.map(([expr,reason],i)=>`<li><span class="nm-line-no">${i+1}</span><span class="nm-line-math"><span class="nm-w2-tex" data-tex="${esc(expr.replace(/\\frac/g,'\\dfrac'))}"></span></span><span class="nm-line-reason">${escEmph(reason)}</span></li>`).join('')}</ol>` :
        `<ol>${middle.steps.map(s => `<li>${escEmph(s)}</li>`).join('')}</ol>`}
      ${middle.tip ? `<p class="nm-mid-tip"><b>풀이 팁</b> ${escEmph(middle.tip)}</p>` : ''}
      <p class="nm-mid-caution"><b>헷갈리지 않기</b> ${escEmph(middle.caution)}</p>
      ${focus ? `<p class="nm-mid-focus"><b>이번 단계에서는</b> ${escEmph(focus)}</p>` : ''}
      ${visual}
      ${extra.rampN ? `<p>마지막 ${extra.rampN}문항은 한 단계 높은 문제입니다. 배운 원리를 연결해 보세요.</p>` : ''}
    </section>`;
  }
  /* extra.skipSentence — 공부 전략 띠가 이미 같은 문장을 썼을 때(풀이형). 한 쪽에
     같은 문장이 두 번 찍히면 읽는 사람이 둘 중 하나를 못 읽은 것으로 여긴다. */
  const sentence = extra.skipSentence ? '' : model && window.NM_PLACE_INTRO?.(threadId,level)
    ? NM_PLACE_INTRO(threadId,level) : pickConcept((lvObj && lvObj.concept) || W2_LEVEL_CONCEPTS[threadId + ':' + level] || info.thread.concept) || '';
  const stages = !(lvObj&&lvObj.concept) && (info.unit && info.unit.discover && Array.isArray(info.unit.discover.stages))
    ? info.unit.discover.stages.slice(0, 2) : [];
  const stageLines = stages.map((s, i) => {
    const headRaw = pickL(s.head) || '';
    /* head가 수식(백슬래시 포함, 예: M-21 나눗셈 조립제법)이면 main.js
       stepDiscover와 같은 규칙으로 KaTeX로 — 그냥 esc()하면 "\div"가 날것
       그대로 찍힌다(2026-09-05 발견, C36 개념 패널). */
    const headHtml = !headRaw ? ''
      : /\\|[A-Za-z0-9})]\s*[_^]/.test(headRaw) ? `<span class="nm-w2-tex" data-tex="${esc(texDisplay(headRaw))}"></span>`
      : `<b>${noteTextHtml(headRaw)}</b>`;
    const descTrunc = truncateConceptLine(stripConceptTags(pickL(s.desc) || ''), 90);
    if(!headRaw && !descTrunc) return '';
    if(/^MD13[6-9]$/.test(threadId)){
      return `<div class="nm-w2-concept-stage"><b class="nm-w2-stage-mark">${esc(CONCEPT_STAGE_MARKS[i])}</b><div>${headHtml}${descTrunc ? `<span class="nm-w2-stage-desc">${escEmph(descTrunc)}</span>` : ''}</div></div>`;
    }
    return `<p class="nm-w2-concept-stage">${esc(CONCEPT_STAGE_MARKS[i])} ${headHtml}${headRaw && descTrunc ? ' — ' : ''}${escEmph(descTrunc)}</p>`;
  }).join('');
  const rule = lvObj&&lvObj.rule ? pickL(lvObj.rule) : lvObj&&lvObj.concept ? '' : (info.unit && info.unit.discover && info.unit.discover.rule)
    ? pickL(info.unit.discover.rule) : '';
  const tipHtml = mathTipHtml(threadId, undefined, level);
  if(!sentence && !stageLines && !rule && !tipHtml && !visual) return '';
  /* 칠판(참고 학습지 '창의수연', 2026-09-18) — 제목·개념 문장·단계는 초록 칠판에 흰 글씨, 왼쪽에 마스코트.
     '마법의 규칙'은 칠판 아래 "!" 쪽지로(①②③를 줄로 나눠), 팁은 초록 메모장으로. */
  const ruleLines = splitRuleLines(rule);
  return `<div class="nm-w2-concept${/^MD13[6-9]$/.test(threadId)?' nm-w2-function-concept':''}">
  <div class="nm-w2-board">
    <img class="nm-w2-board-mascot" src="assets/characters/docssam.png" alt="">
    <div class="nm-w2-board-body">
      <div class="nm-mn-kicker"><span class="nm-mission">${examLang()==='ko'?'오늘 배울 내용':'Today’s Mission'}</span> · ${esc(nm)}</div>
      ${sentence ? `<p class="nm-w2-concept-sentence">${extra.strategyLabel?`<b>${esc(lk('풀이 전략','Strategy','解题策略'))}</b> `:''}${escEmph(sentence)}</p>` : ''}
      ${visual ? '' : stageLines}
    </div>
  </div>
  ${visual}
  ${ruleLines.length ? `<div class="nm-w2-note"><i class="nm-w2-note-bang">!</i><div><b>${esc(lk('마법의 규칙','The Magic Rule','魔法规则'))}</b>${ruleLines.map(t => `<p class="nm-w2-concept-rule">${escEmph(t)}</p>`).join('')}</div></div>` : ''}
  ${tipHtml}
  ${extra.rampN ? `<p class="nm-w2-concept-ramp">${esc(lk(`뒤 ${extra.rampN}문항은 한 단계 어려운 문제예요 — 예시처럼 풀어 보세요.`,`The last ${extra.rampN} are one step harder — solve them like the example.`,`最后${extra.rampN}题难度高一级——照例题的方法做。`))}</p>` : ''}
</div>`;
}

/* 과정 4의 첫 개념 지면. 같은 3은 같은 청록색, 전체 6은 갈색으로 일관되게
   표시하고, 색을 구별하기 어려워도 '한 묶음/전체' 글자로 뜻을 읽을 수 있게 한다.
   역사: MacTutor, Earliest Uses of Symbols of Operation (1618·1631 구분).
   교과: 2022 개정 초등 1~2학년군 성취기준 [2수01-11]. */
function w2C4EditorialFeatureHtml(){
  if(examLang() !== 'ko') return '';
  const dots = '<span class="nm-w2-pair-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
  return `<section class="nm-w2-editorial-feature" aria-label="배와 반 개념·교과·수학사">
    <div class="nm-w2-editorial-hero">
      <span class="nm-w2-editorial-eyebrow">그림으로 보는 오늘의 개념</span>
      <h3>같은 수 두 묶음이 모이면?</h3>
      <p>한 묶음에 3개씩, 똑같은 묶음이 두 개예요.</p>
      <div class="nm-w2-pair-visual" role="img" aria-label="3개 한 묶음과 3개 한 묶음을 합하면 모두 6개">
        <span class="nm-w2-pair-group">${dots}<b>한 묶음 3</b></span>
        <span class="nm-w2-pair-plus" aria-hidden="true">+</span>
        <span class="nm-w2-pair-group">${dots}<b>한 묶음 3</b></span>
        <span class="nm-w2-pair-equal" aria-hidden="true">=</span>
        <span class="nm-w2-pair-total">전체 6</span>
      </div>
      <div class="nm-w2-pair-eq"><span class="nm-w2-pair-each">3 + 3</span> = <span class="nm-w2-pair-all">6</span><br><span class="nm-w2-pair-all">6</span> ÷ 2 = <span class="nm-w2-pair-each">3</span></div>
    </div>
    <div class="nm-w2-editorial-side">
      <aside class="nm-w2-editorial-card">
        <span class="nm-w2-editorial-eyebrow">학교 수학과 이어 보기</span>
        <strong>초등 1~2학년군 · 곱셈구구</strong>
        <p>같은 수를 여러 번 더하는 모습을 그려 보면, 곱셈식의 뜻도 쉽게 보여요. 배우는 시기는 아이마다 달라도 괜찮아요.</p>
        <cite>2022 개정 수학 성취기준 [2수01-11]</cite>
      </aside>
      <aside class="nm-w2-editorial-card history">
        <span class="nm-w2-editorial-eyebrow">수학사의 한 장면</span>
        <strong>× 기호도 역사가 있어요</strong>
        <p>1631년에 나온 오트레드의 수학책에도 곱하기 기호 ×가 등장해요. 앞의 같은 묶음을 짧게 쓰는 기호이지요.</p>
        <cite>MacTutor, Earliest Uses of Symbols of Operation</cite>
      </aside>
    </div>
  </section>`;
}

function w2C4StudyFeatureHtml(threadId, level){
  if(examLang() !== 'ko') return '';
  if(threadId === 'ML25' && level === 1) return `<section class="nm-w2-editorial-study" aria-label="수직선 뛰어 세기 그림과 학교 연결">
    <div class="nm-w2-editorial-study-main">
      <span class="nm-w2-editorial-eyebrow">눈으로 따라가는 수직선</span>
      <h3>2씩 세 번 뛰어 보세요</h3>
      ${numlineSvg({seq:[0,2,4,6],step:2,blank:-1})}
      <div class="nm-w2-jump-eq">2 + 2 + 2 = <strong>6</strong></div>
    </div>
    <aside class="nm-w2-editorial-study-aside">
      <span class="nm-w2-editorial-eyebrow">독쌤의 설명</span>
      <b>몇 번 뛰었나요?</b>
      <p>한 번에 2씩, 모두 세 번 뛰었어요. 아래 예시도 한 번에 뛰는 수와 뛴 횟수를 살펴보세요.</p>
      <cite>학교 연결 · 초등 1~2학년군 곱셈구구</cite>
    </aside>
  </section>`;
  if(threadId === 'AD13' && level === 2) return `<section class="nm-w2-editorial-study" aria-label="십의 자리와 일의 자리끼리 더하는 그림">
    <div class="nm-w2-editorial-study-main">
      <span class="nm-w2-editorial-eyebrow">숫자의 자리별로 보기</span>
      <h3>같은 자리끼리 모아요</h3>
      <div class="nm-w2-place-big" role="img" aria-label="34 더하기 25 더하기 47. 십의 자리는 초록색, 일의 자리는 갈색">
        <span class="tens">3</span><span class="ones">4</span> + <span class="tens">2</span><span class="ones">5</span> + <span class="tens">4</span><span class="ones">7</span>
      </div>
      <div class="nm-w2-place-row"><small>십의 자리끼리</small><span class="tens">30 + 20 + 40 = 90</span></div>
      <div class="nm-w2-place-row"><small>일의 자리끼리</small><span class="ones">4 + 5 + 7 = 16</span></div>
      <div class="nm-w2-place-row result"><small>두 결과를 합치면</small><span><span class="tens">90</span> + <span class="ones">16</span> = 106</span></div>
    </div>
    <aside class="nm-w2-editorial-study-aside">
      <span class="nm-w2-editorial-eyebrow">학교 수학과 이어 보기</span>
      <b>두 자리 덧셈의 원리를 넓혀요</b>
      <p>학교에서 배우는 자리값과 두 자리 덧셈을, 세 수를 더할 때에도 이용해 보세요.</p>
      <cite>2022 개정 수학 성취기준 [2수01-06]</cite>
    </aside>
  </section>`;
  return '';
}

/* 문항 tex의 \square를 답으로 채워 넣어 "완성된 식"을 만든다 — 채운 자리만
   \color{#d33}{…}로 빨갛게 감싼다(2026-09-04 재작업 지시 §3).
     · \square가 없으면 " = 색값"을 그대로 덧붙인다(예: 세로셈 아닌 맨 답 문항).
     · 배열 답이고 \square 개수가 답 개수와 같으면(계수 빈칸 등) 순서대로 대입.
     · 단일 답이고 \square가 하나면 그 자리에 대입.
     · 그 외(개수가 안 맞는 예외)엔 마지막 \square만 채우고 나머지는 그대로 둔다
       — 깨진 표시보다는 절반만 맞는 표시가 낫다. */
/* shaped(선택) — answerShape 로 정해진 답의 tex 표기(ansTex). 빈칸이 하나인데 답이
   [분자, 분모] 같은 배열이면 예시 줄이 "= 29, 18" 로 찍혔다(2026-09-19, 중등 유리수
   회차에서 발견). 정답지는 ansTex 를 쓰므로 8/7 로 맞게 나가는데 예시만 어긋나 있었다. */
function texSubstituteAnswer(tex, answer, fillAll, shaped){
  /* 반환값은 아직 "tex 문자열"이다 — HTML 이스케이프는 호출부가 data-tex
     속성에 넣을 때 한 번만 한다(여기서 하면 이중 이스케이프가 된다). */
  const raw = String(tex||'');
  const squareCount = (raw.match(/\\square/g) || []).length;
  const ansStr = shaped || String(fmtAns(answer));
  // A shaped answer is a complete expression. Replace its whole final template,
  // so a zero whole part or sqrt(1) does not survive in a solved example.
  if(shaped&&Array.isArray(answer)){
    const rhsTemplate=/\\square\s*\\(?:d?frac)\{\\square\}\{[^{}]+\}\s*$|\\square\s*\\sqrt\{\\square\}\s*$|\\(?:d?frac)\{(?:\\square)?\\sqrt\{\\square\}\}\{\\square\}\s*$/;
    const match=raw.match(rhsTemplate);
    if(match)return raw.slice(0,match.index)+'\\color{#d33}{'+shaped+'}';
  }

  if(!squareCount) return raw + ' = \\color{#d33}{' + ansStr + '}';
  /* 대분수 답 [자연수, 분자, 분모] 인데 빈칸은 둘(자연수·분자) — 분모는 식에 이미 찍혀 있다.
     이 경우 앞의 두 값만 차례로 채운다(2026-09-20). 안 그러면 마지막 칸에 `0\dfrac{0}{4}` 가
     통째로 들어가고 앞 칸은 빈 상자로 남았다. */
  if(Array.isArray(answer) && answer.length === 3 && squareCount === 2 && fillAll !== true && shaped && /dfrac/.test(String(shaped))){
    let j = 0;
    return raw.replace(/\\square/g, () => '\\color{#d33}{' + String(answer[j++]) + '}');
  }
  if(Array.isArray(answer) && answer.length === squareCount){
    let i = 0;
    return raw.replace(/\\square/g, () => '\\color{#d33}{' + String(answer[i++]) + '}');
  }
  if(!Array.isArray(answer) && (squareCount === 1 || fillAll)){
    /* fillAll — 빈칸 여럿이 같은 수인 문항(DV17 `a×□=c ⇔ c÷a=□`). 아니면 하나짜리만. */
    return raw.replace(/\\square/g, '\\color{#d33}{' + String(answer) + '}');
  }
  let seen = 0;
  return raw.replace(/\\square/g, () =>
    (++seen === squareCount) ? ('\\color{#d33}{' + ansStr + '}') : '\\square');
}

/* "+ \color{#d33}{-11}" 같은 이중 부호 정리 — 대입한 값이 음수면 앞의 +/-를
   뒤집어 "− \color{#d33}{11}"로 만든다(2026-09-04, C36 "+ −63" 버그).
   \color{}{} 안쪽 값만 보고 부호를 판정하므로 다른 곳의 +/-는 안 건드린다. */
function fixNegSigns(tex){
  let s = String(tex||'');
  s = s.replace(/\+\s*\\color\{#d33\}\{(-\d+(?:\.\d+)?)\}/g,
    (_, n) => '-\\color{#d33}{' + n.slice(1) + '}');
  s = s.replace(/-\s*\\color\{#d33\}\{(-\d+(?:\.\d+)?)\}/g,
    (_, n) => '+\\color{#d33}{' + n.slice(1) + '}');
  return s;
}

/* ★예시 문항(§2-4) — 시드 고정(hashSeed('ex'+code))으로 생성기를 한 번 돌려
   검은 식 + 빨간 풀이를 보여준다. 우선순위: ①모으기·가르기(BOND_THREADS)는
   격자 칸과 같은 그림 ②steps 있으면 "완성된 식"(전체 대입, 빨강) 아래에
   단계별 대입을 이어서 ③세로셈이면 세로 배치+빨간 답 ④그 외엔 "완성된 식"
   한 줄 — steps가 없을 때만 개념 문장 중 숫자가 든 첫 문장을 덧붙인다. */
/* 문항 중복 키(2026-09-06) — tex(공백 제거) + 답. 그림형·모으기 문항은 tex 가 같아도 답이 다를 수
   있어 답까지 본다. buildProblems 의 중복 제거와 예시·따라풀기의 회피가 같은 키를 쓴다. */
function stableProblemData(value){
  if(Array.isArray(value)) return value.map(stableProblemData);
  if(value && typeof value === 'object') return Object.keys(value).sort().reduce((out,key)=>{
    out[key]=stableProblemData(value[key]); return out;
  },{});
  return typeof value === 'string' ? value.replace(/\s+/g,'').normalize('NFC') : value;
}
function problemKey(p){
  if(!p) return 'null';
  if(p.__uniqueKey) return p.__uniqueKey;
  // A seed, slot or answer is not a new variant. Include the actual given
  // diagram/story for problems whose formula alone does not identify the task.
  const data={tex:p.tex||''};
  for(const key of ['graph','solutionGraph','scatterPlot','cubes','pts','items','beads','numline','clock','fraction','word','wordAsk','choices','prompt',
    'dir','a','b','whole','seq','blank','rows','left','right','rightType','gridMode','total','emoji','layout','mark','chars',
    'interaction','mmode','examples','target','startCount','tallyGroups','input','rule','cells','askMode','askType','basketA','basketB',
    'wordEqn','base10','array','meaning','picCap','scene']
    .concat(Array.isArray(p.keyFields) ? p.keyFields : [])){   /* 확장 위젯 문항이 문제를 가르는 필드를 스스로 선언 */
    if(p[key]!=null && (key!=='prompt'||!p.tex||(!p.word&&!p.graph&&/\\square|\\bigcirc/.test(p.tex)&&!/=|\\equiv|\\Rightarrow|<|>|\\ge|\\le/.test(p.tex)))) data[key]=p[key];
  }
  const steps=printSteps(p);if(steps) data.steps=steps.map(s=>s.tex);
  if(!p.tex && !p.word) data.widget=p.widget;
  return JSON.stringify(stableProblemData(data));
}
function uniquePoolError(threadId, level){
  const err=new RangeError(lk(
    `${threadId} · Lv.${level}: 중복 없는 새 문항을 확보하지 못했습니다. 문항 수를 줄이거나 다른 유형을 선택해 주세요.`,
    `${threadId} · Lv.${level}: No unused problem could be found. Reduce the count or choose another type.`,
    `${threadId} · Lv.${level}：未能找到不重复的题目。请减少题量或选择其他类型。`));
  err.code='NM_UNIQUE_POOL_EXHAUSTED'; err.thread=threadId; err.level=level;
  return err;
}
const MAX_UNIQUE_SKIP=1023;
/* Bounded search, fail closed. A retry limit must NEVER authorize a duplicate. */
function drawUnique(threadId, level, rng, exclude, maxTries, exactSkip){
  if(exactSkip!=null && (!Number.isInteger(exactSkip)||exactSkip<0||exactSkip>MAX_UNIQUE_SKIP)){
    const err=new RangeError('Invalid worksheet replay skip.');
    err.code='NM_INVALID_WORKSHEET_CODE';
    throw err;
  }
  if(Number.isInteger(exactSkip)){
    let p;
    for(let i=0;i<=exactSkip;i++) p=generateProblem(threadId,level,rng);
    if(exclude&&exclude.has(problemKey(p))) throw uniquePoolError(threadId,level);
    Object.defineProperty(p,'__uniqueSkip',{value:exactSkip});
    return p;
  }
  for(let tries=0;tries<Math.max(1024,maxTries||0);tries++){
    const p=generateProblem(threadId,level,rng);
    if(!exclude || !exclude.has(problemKey(p))){
      Object.defineProperty(p,'__uniqueSkip',{value:tries});
      return p;
    }
  }
  throw uniquePoolError(threadId,level);
}
/* exclude(선택, Set of problemKey) — 회차의 채점 문항과 같은 문제가 예시로 나오지 않게(2026-09-06). */
function w2PaperExampleKit(){return {...nlPrintKit(),nlGlyph,visual:nlVisualHtml,ask:nlPrintAsk,answer:p=>nlAnswerLabel(p)??String(p.answer)};}
function hasPaperPictureExample(thread){return /^NL\d+$/.test(thread);}
function w2NeighborExampleHtml(p){
  if(p.widget==='pathSum')return window.NM_NL_PRINT.pathSum.worked(p,nlPrintKit());
  if(p.widget==='pyramid'&&Array.isArray(p.rows)){
    const rows=p.rows.map(r=>r.slice()),missing=[];
    rows.forEach((r,ri)=>r.forEach((v,ci)=>{if(v===null)missing.push([ri,ci]);}));
    if(missing.length!==1)throw new Error('Invalid neighboring-sum example');
    const [r,c]=missing[0],down=p.dir==='down',children=rows[down?r-1:r+1],ci=down?c-1:c;
    if(!children||!Number.isFinite(children[ci])||!Number.isFinite(children[ci+1])||children[ci]+children[ci+1]!==p.answer)throw new Error('Neighboring-sum example answer mismatch');
    const solved=rows.map(v=>v.slice());solved[r][c]=p.answer;
    const tree=(data,answer)=>`<div class="nm-neighbor-pyramid">${data.map((row,ri)=>`<div class="nm-neighbor-row">${row.map((v,ci)=>`<span class="nm-neighbor-stone${ri===r&&ci===c?' nm-neighbor-target':''}${answer&&ri===r&&ci===c?' nm-neighbor-solved':''}">${v===null?'□':esc(v)}</span>`).join('')}</div>`).join('')}</div>`;
    return `<div class="nm-w2-example nm-neighbor-example" data-worked-widget="pyramid"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span><p>${esc(lk(down?'위에서 나란히 있는 두 돌의 수를 더해 아래 빈 돌에 써요.':'바로 옆 두 돌을 먼저 찾아요. 두 수를 더한 뒤 위의 빈 돌에 써요.',down?'Add the two neighboring stones above and write the sum in the empty stone below.':'Find the two stones side by side. Add them and write the sum in the empty stone above.',down?'把上面相邻两块石头的数相加，写在下面的空石头里。':'先找并排的两块石头，相加后写在上面的空石头里。'))}</p><div class="nm-neighbor-example-pair">${tree(rows,false)}<span class="nm-neighbor-arrow" aria-hidden="true">→</span>${tree(solved,true)}</div><div class="nm-neighbor-sum"><span>${children[ci]}</span> + <span>${children[ci+1]}</span> = <b>${p.answer}</b></div><p>${esc(lk(`빈 돌에 쓰는 수는 ${p.answer}!`,`Write ${p.answer} in the empty stone.`,`在空石头里写${p.answer}。`))}</p></div>`;
  }
  if(p.widget==='numberMachine'){
    const delta=p.mmode==='guess'?p.examples[0][1]-p.examples[0][0]:Number(p.rule),input=p.mmode==='guess'?p.target:p.input;
    if(!Number.isFinite(delta)||input+delta!==p.answer||(p.examples||[]).some(([a,b])=>b-a!==delta))throw new Error('Number-machine example mismatch');
    const tex=`${input} ${delta<0?'-':'+'} ${Math.abs(delta)} = ${p.answer}`;
    return `<div class="nm-w2-example nm-neighbor-example" data-worked-widget="numberMachine"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span>${nlVisualHtml(p)}<p>${esc(lk(delta>0?'더하는 약속을 따라 수를 바꿔요.':'빼는 약속을 따라 수를 바꿔요.',delta>0?'Add by the rule.':'Subtract by the rule.',delta>0?'按规则加一加。':'按规则减一减。'))}</p><div class="nm-neighbor-sum">${esc(tex)}</div></div>`;
  }
  if(p.widget==='crossSum'){
    const cells={...p.cells,[p.askKey]:p.answer};
    if(cells.top+cells.bottom!==cells.left+cells.right)throw new Error('Cross-sum example mismatch');
    return `<div class="nm-w2-example nm-neighbor-example" data-worked-widget="crossSum"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span><p>${esc(lk('위와 아래를 더한 수, 왼쪽과 오른쪽을 더한 수가 같아야 해요.','The top and bottom must add to the same total as the left and right.','上和下相加，要与左和右相加的结果一样。'))}</p><div class="nm-neighbor-example-pair">${nlCrossHtml(p.cells)}<span class="nm-neighbor-arrow">→</span>${nlCrossHtml(cells)}</div><div class="nm-neighbor-sum">${cells.top} + ${cells.bottom} = ${cells.left} + ${cells.right}</div><p>${esc(lk(`빈칸에 쓰는 수는 ${p.answer}!`,`Write ${p.answer} in the blank.`,`空格里写${p.answer}。`))}</p></div>`;
  }
  if(p.widget==='dotToDot'){
    if(p.answer!==p.pts.length)throw new Error('Path-count example mismatch');
    const route=p.close?p.pts.concat([p.pts[0]]):p.pts;
    const svg=nlDotsSvg(p.pts).replace('</svg>',`<polyline data-pe-route="dots" points="${route.map(pt=>pt.join(',')).join(' ')}" fill="none" stroke="#2f6b4a" stroke-width="1.1"/></svg>`);
    return `<div class="nm-w2-example nm-neighbor-example" data-worked-widget="dotToDot"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span><p>${esc(lk('1부터 차례대로 점을 이은 다음, 점이 모두 몇 개인지 세어요.','Join the dots in order from 1, then count them all.','从1开始按顺序连点，再数一数点一共有几个。'))}</p><div class="nm-neighbor-path">${svg}</div><div class="nm-neighbor-sum">${esc(lk(`점은 모두 ${p.answer}개예요.`,`${p.answer} dots in all.`,`一共有${p.answer}个点。`))}</div></div>`;
  }
  if(p.widget==='tapCount'&&p.step===10){
    const n=p.answer/10;if(!Number.isInteger(n)||![0,1].includes(n-p.items.length))throw new Error('Coin-count example mismatch');
    const items=Array.from({length:n},()=>({e:'🪙',t:true}));
    return `<div class="nm-w2-example nm-neighbor-example" data-worked-widget="coins"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span><p>${esc(n>p.items.length?lk('동전을 한 개 더 놓은 뒤, 10원씩 세어요.','Add one coin, then count by 10.','再放一枚硬币，按10数。'):lk('동전 한 개는 10원이에요. 10원씩 세어요.','Each coin is 10. Count by 10.','一枚硬币是10，按10数。'))}</p>${nlSceneHtml(items)}<div class="nm-neighbor-sum">${Array.from({length:n},(_,i)=>(i+1)*10).join(' → ')}</div><p>${esc(lk(`모두 ${p.answer}원이에요.`,`${p.answer} won in all.`,`一共${p.answer}元。`))}</p></div>`;
  }
  // Extra, manually selected NL levels keep their existing paper path until their widget has a reviewed example.
  return window.NM_PAPER_EXAMPLES.supports(p)?window.NM_PAPER_EXAMPLES.html(p,w2PaperExampleKit()):'';
}
/* 풀이 줄 가운데 맨 위 식을 그대로 되풀이하는 줄(2026-11-18) — 나머지 나눗셈 따라 풀기가
   `386 ÷ 4 = □ ⋯ 2` → `386 = 4 × □ + 2` → `386 ÷ 4 = □ ⋯ 2`로 같은 몫을 세 번 쓰게 했다(C16 3일차).
   맨 위 식이 이미 있으니 그 줄은 뺀다. 다 빠지면(풀이가 그 줄 하나) 그대로 둔다. */
function w2DropHeadRepeat(steps, headTex){
  if(!Array.isArray(steps) || !String(headTex || '').trim()) return steps || [];
  const kept = steps.filter(s => !cpSameTex(String(s && s.tex || ''), headTex));
  return kept.length ? kept : steps;
}
/* 풀이 사슬이 문제 식으로 끝나면 한 줄로(2026-11-21, 원장 「한 줄로 놓고 네모칸을 더 키워야」) —
   `80 ÷ 2 = □` 아래에 `80 = □ + □`를 따로 두던 것을 `80 = □ + □ → 80 ÷ 2 = □` 한 줄로 놓는다
   (문제 식이 사슬의 마지막 칸이 된다). 짧고 쉬운 식일 때만: 줄 2~3개, 분수·근호·지수·글자 없음,
   빈칸 4개까지, 한 줄에 들어갈 길이. 아니면 null 을 돌려 예전 두 줄 배치 그대로. */
function w2OneLineChain(p, steps, headTex, forWriting){
  if(!p || p.word || p.graph || p.scatterPlot || p.base10 || p.numline || p.divBox) return null;
  if(!Array.isArray(steps) || steps.length < 2 || steps.length > 3) return null;
  const head = String(headTex || '');
  if(!head.trim() || !cpSameTex(String(steps[steps.length - 1].tex || ''), head)) return null;
  if(steps.slice(0, -1).some(st => cpSameTex(String(st.tex || ''), head))) return null;
  let units = 0, blanks = 0;
  for(const st of steps){
    const t = String(st.tex || '');
    if(/\\d?frac|\\sqrt|\\text|\\boxed|[\^_{}]|[가-힣a-zA-Z]/.test(t.replace(/\\(square|times|div|cdots|to|rightarrow)\b/g, ''))) return null;
    const n = (t.match(/\\square/g) || []).length; blanks += n;
    /* 폭 어림(em) — 칸 하나 3.3, 글자·기호 하나 0.62, 사슬 화살표 1.6 */
    if(forWriting) units += blankWidths(t, {answer:st.blank}).reduce((sum, length) => sum + .60 * (length - 1), 0);
    units += n * 3.3 + t.replace(/\\[a-zA-Z]+/g, 'x').replace(/\s+/g, '').length * 0.62;
  }
  units += (steps.length - 1) * 1.6;
  if(blanks > 4 || units > 22) return null;
  return steps;
}
/* A worked example must explain its own numbers. Never insert an unrelated
   numerical sentence pulled from a thread, or change the draw/exclusion set. */
function arithmeticReason(p,threadId){
  if(examLang()!=='ko')return '';
  const t=String(p.tex||'').trim(),v=parseVert(t);
  if(threadId==='NS3'&&typeof p.answer==='number'&&/\b10\b/.test(t)&&p.answer>=0&&p.answer<=10)
    return '빈칸에 들어갈 수를 10에서 찾아요. 10 − '+(10-p.answer)+' = '+p.answer+'. 두 수를 더해 10이 되는지 확인해요.';
  if(!v||typeof p.answer!=='number')return '';
  const a=+v.a,b=+v.b;
  if(v.op==='×' && /^(ML|DC)/.test(threadId)){
    if(!Number.isInteger(a)||!Number.isInteger(b)){
      const digits=x=>(x.split('.')[1]||'').length;
      const n=digits(v.a)+digits(v.b);
      const x=Number(v.a.replace('.','')),y=Number(v.b.replace('.',''));
      return x+' × '+y+' = '+(x*y)+'. 소수점 아래 자릿수의 합이 '+n+'자리이므로 곱에서 오른쪽부터 '+n+'자리 앞에 소수점을 찍어요.';
    }
    if(a<10&&b<10){
      if(b<2)return b?'한 묶음에 '+a+'개 있어요. 한 묶음이니 그대로 '+a+'개예요.':'묶음이 0개이므로 전체도 0개예요.';
      const k=b>5?5:b-1;
      return a+'개씩 '+k+'묶음과 '+(b-k)+'묶음으로 나눠 세어요. '+(a*k)+' + '+(a*(b-k))+' = '+(a*b);
    }
    const split=b>=10?b:a, other=b>=10?a:b;
    const terms=String(split).split('').map((d,i)=>Number(d)*10**(String(split).length-1-i)).filter(Boolean);
    if(terms.length===1){
      const z=String(split).length-1;
      return other+' × '+split/10**z+' = '+(other*split/10**z)+'. 여기에 '+(10**z)+'을 곱해요.';
    }
    return split+' = '+terms.join(' + ')+'. 각 수에 '+other+([2,4,5,9].includes(other%10)?'를':'을')+' 곱한 뒤 더해요. '+terms.map(x=>x*other).join(' + ')+' = '+a*b;
  }
  if(!/^(AD|SB|EL2)/.test(threadId)||!Number.isInteger(a)||!Number.isInteger(b)||!['+','−'].includes(v.op))return '';
  const sub=v.op==='−';
  if(a<10&&b<10){
    if(!sub&&a+b>=10)return b+' = '+(10-a)+' + '+(a+b-10)+'. 먼저 '+a+' + '+(10-a)+' = 10을 만들어요. 10 + '+(a+b-10)+' = '+(a+b);
    return a+'에서 '+b+'만큼 '+(sub?'거꾸로':'이어서')+' 세어 봐요.';
  }
  // Count in units of the current place, including any previous exchange.
  let carry=0;
  const steps=[];
  for(let i=0;i<String(Math.max(a,b)).length;i++){
    const x=Math.floor(a/10**i)%10,y=Math.floor(b/10**i)%10;
    if(i>4)return '';
    const value=sub?x-carry-y:x+y+carry,borrow=value<0;
    const left=sub?String(x-carry+(borrow?10:0))+'−'+y:x+'+'+y+(carry?'+1':'');
    steps.push(['일','십','백','천','만'][i]+' '+left+'='+(borrow?value+10:value));
    carry=+(borrow||value>=10);
  }
  return '일의 자리부터 계산해요. '+steps.join(' → ');
}

function w2ExampleHtml(threadId, level, code, exclude, young, exactSkip, meta){
  const rng = NM_RNG.mulberry32(NM_RNG.hashSeed('ex' + code));
  const p = drawUnique(threadId, level, rng, exclude, 12, exactSkip);
  if(meta){meta.skip=p.__uniqueSkip||0;meta.key=problemKey(p);}
  if(exclude) exclude.add(problemKey(p));
  // FR2 mixes both directions. Explain both before any randomly drawn practice.
  if(threadId==='FR2')return fractionConversionExampleHtml(p);
  return w2ExampleBodyHtml(p, threadId, young, levelPrintCondition(threadId,level) || printAskText(p,threadId));
}
function fractionConversionExampleHtml(p){
  const raw=String(p.tex||''),mixed=raw.match(/^(\d+)\\frac\{(\d+)\}\{(\d+)\}/),improper=raw.match(/^\\frac\{(\d+)\}\{(\d+)\}/);
  const d=+(mixed?mixed[3]:improper?.[2]),n=mixed?+mixed[1]*d+ +mixed[2]:+improper?.[1];
  const w=Math.floor(n/d),r=n%d;
  if(!Number.isInteger(d)||d<2||!Number.isInteger(n)||r<1)throw Error('Invalid fraction-conversion example');
  const math=tex=>`<span class="nm-w2-tex" data-tex="${esc(tex)}"></span>`;
  const frac=`\\dfrac{${n}}{${d}}`,mix=`${w}\\dfrac{${r}}{${d}}`;
  const bars=Array.from({length:w+1},(_,i)=>`<div class="nm-convert-whole"><div class="nm-fraction-strip" style="--fraction-den:${d}" data-denominator="${d}" data-numerator="${i<w?d:r}">${Array.from({length:d},(_,j)=>`<span class="nm-fraction-cell${i<w||j<r?' is-shaded':''}"></span>`).join('')}</div><span>${math(i<w?'1':`\\dfrac{${r}}{${d}}`)}</span></div>`).join('');
  return `<div class="nm-w2-example nm-conversion-lesson" data-worked-widget="fraction-conversion" data-example-numerator="${n}" data-example-denominator="${d}">
    <h3>${esc(lk('같은 양을 두 가지 분수로 나타내요','Two ways to write the same amount','同一个量，两种分数写法'))}</h3>
    <p>${noteTextHtml(lk(`막대 한 개가 1이에요. 한 막대를 똑같이 ${d}부분으로 나누었어요. 색칠한 부분은 모두 ${n}개예요.`,`Each bar is one whole, split into ${d} equal parts. There are ${n} shaded parts in all.`,`每根长条表示1，平均分成${d}份。一共有${n}份涂色。`))}</p>
    <figure class="nm-convert-bars">${bars}<figcaption>${math(`${mix}=${frac}`)}</figcaption></figure>
    <section data-conversion-direction="mixed-to-improper"><h4>${esc(lk('① 대분수를 가분수로 나타내기','1. Mixed number → improper fraction','① 带分数化为假分数'))}</h4>
      <p>${esc(lk(`자연수 ${w}는 ${d}부분짜리 막대 ${w}개예요. ${w}×${d}=${w*d}부분에 남은 ${r}부분을 더하면 모두 ${n}부분이에요. 분모는 ${d} 그대로예요.`,`${w} wholes contain ${w}×${d}=${w*d} parts. Add the remaining ${r} parts to get ${n}. Keep the denominator ${d}.`,`${w}个整体包含${w}×${d}=${w*d}份，再加上剩下的${r}份，共${n}份。分母${d}不变。`))}</p>
      <div class="nm-convert-equation">${math(`${mix}=\\dfrac{${w}\\times${d}+${r}}{${d}}=${frac}`)}</div></section>
    <section data-conversion-direction="improper-to-mixed"><h4>${esc(lk('② 가분수를 대분수로 나타내기','2. Improper fraction → mixed number','② 假分数化为带分数'))}</h4>
      <p>${esc(lk(`${n}부분을 ${d}부분씩 묶으면 막대 ${w}개가 되고 ${r}부분이 남아요. 몫 ${w}는 자연수 부분, 나머지 ${r}은 분자가 돼요. 분모는 ${d} 그대로예요.`,`Group ${n} parts in sets of ${d}: ${w} whole bars and ${r} parts remain. The quotient ${w} is the whole-number part; the remainder ${r} is the numerator. Keep the denominator ${d}.`,`${n}份每${d}份组成一根完整长条，得到${w}根，还剩${r}份。商${w}是整数部分，余数${r}是分子，分母${d}不变。`))}</p>
      <div class="nm-convert-equation">${math(`${n}\\div${d}=${w}\\cdots${r}`)}<span>→</span>${math(`${frac}=${mix}`)}</div></section>
  </div>`;
}
/* 예시 본체 — 문항 하나를 "완성된 식 + 풀이 사슬"로. 이야기(p.word)가 있으면 이야기를
   먼저, 나눗셈 뜻 그림(divPictureHtml)이 있으면 사슬 앞에 붙인다(2026-09-17). 문장제만인
   회차(w2WordExampleHtml)도 생성기 자체 이야기가 있으면 이 본체를 그대로 쓴다. */
function w2ExampleBodyHtml(p, threadId, young, condition){
  if(['WP13','WP14','WP15'].includes(threadId)&&p.word&&p.answerNote){
    return `<div class="nm-w2-example" data-worked-word="application">
      <span class="nm-w2-ex-badge">${esc(lk('예시','Example','示例'))}</span>
      <div class="nm-w2-ex-story">${wordHtml(pickL(p.word),'nm-w2-tex')}</div>
      <div class="nm-w2-ex-line nm-w2-ex-ans">${wordHtml(pickL(p.answerNote),'nm-w2-tex')}</div></div>`;
  }
  if(hasPaperPictureExample(threadId)&&p.widget&&!p.tex&&!p.word)return w2NeighborExampleHtml(p);
  if(p.word&&p.wordEqn&&!p.tex&&p.wp){
    const values=Array.isArray(p.answer)?p.answer:[p.answer],template=String(pickL(p.wordEqn)||'');
    if((template.match(/□/g)||[]).length!==values.length)throw new Error('Story equation blank/answer mismatch');
    let i=0;const filled=template.replace(/○/g,p.wp.op).replace(/□/g,()=>String(values[i++]));
    return `<div class="nm-w2-example" data-worked-word="equation"><span class="nm-w2-ex-badge">${esc(lk('예시','Example','示例'))}</span><div class="nm-w2-ex-story">${wordHtml(pickL(p.word),'nm-w2-tex')} <b>${esc(pickL(p.wordAsk)||'')}</b></div><div class="nm-w2-ex-line" data-word-template>${esc(template)}</div><div class="nm-w2-ex-line nm-w2-ex-ans" data-word-filled>${esc(filled)}</div></div>`;
  }
  if(p.word&&p.scene&&p.wp){
    const equation=`${p.wp.n1} ${p.wp.op} ${p.wp.n2} = ${p.answer}`;
    return `<div class="nm-w2-example nm-paper-worked" data-worked-widget="wpScene"><span class="nm-w2-ex-badge">${esc(lk('예시 · 먼저 함께 풀어요','Example · Let’s solve one','示例·一起做一题'))}</span><div class="nm-w2-ex-story">${wordHtml(pickL(p.word),'nm-w2-tex')} <b>${esc(pickL(p.wordAsk)||'')}</b></div><div class="nm-pe-panels"><section><h4>${esc(lk('문제를 봐요','Look at the problem','看题目'))}</h4>${wpSceneHtml(p)}</section><section><h4>${esc(lk('이렇게 풀어요','Work it out','这样解答'))}</h4>${wpCompletedSceneHtml(p)}</section></div><div class="nm-w2-ex-line nm-w2-ex-ans" data-word-filled>${esc(equation)}</div></div>`;
  }
  /* 보기 고르기 문항(WP1처럼 식이 없는 것) — 이야기·보기·답 번호와 그 문장.
     식 자리에 " = 2"가 찍히는 것을 막는다(2026-09-17). */
  if(p.word && p.choices && !p.tex){
    const ch = pickChoices(p) || [];
    const note = p.answerNote ? pickL(p.answerNote) : '';
    return `<div class="nm-w2-example">
  <span class="nm-w2-ex-badge">${esc(lk('예시','Example','示例'))}</span>
  <div class="nm-w2-ex-story">${wordHtml(pickL(p.word),'nm-w2-tex')}${p.wordAsk ? ' <b>' + esc(pickL(p.wordAsk)) + '</b>' : ''}</div>
  <ul class="nm-print-choices">${ch.map((c, i) => `<li>${i + 1}) ${esc(c)}</li>`).join('')}</ul>
  <div class="nm-w2-ex-line"><span>${esc(lk('답','Answer','答'))}: <span class="nm-w2-ex-ans">${esc(String(p.answer))}${note ? ') ' + esc(note) : ''}</span></span></div>
</div>`;
  }
  /* steps(드릴 위젯용) 또는 solution(예시 전용 풀이 — 중·고등 생성기가 2026-09-04부터 제공,
     위젯·인쇄 채점에는 쓰이지 않는다) 둘 중 있는 것을 풀이 줄로 쓴다. */
  let stepSrc = (Array.isArray(p.steps) && p.steps.length) ? p.steps : (Array.isArray(p.solution) ? p.solution : null);
  if(threadId==='ML19' && stepSrc?.length===4){
    const [one,cross,ten]=stepSrc.map(s=>s.blank);
    stepSrc=stepSrc.slice(0,3).concat({tex:ten+'\\times100+'+cross+'\\times10+'+one+'=\\square',blank:p.answer});
  }
  const hasSteps = !!(stepSrc && stepSrc.length);
  let bodyHtml;
  const c0Beads=W2_C0&&window.NM_C0_CONCRETE&&NM_C0_CONCRETE.html(p,true,threadId,examLang());
  /* 그림 문항(모으기·가르기 등 BOND_THREADS)은 격자 칸과 같은 그림으로 보여준다 —
     여기서 parseVert로 먼저 걸러지면 격자와 다른(세로셈) 모양이 나가 버린다. */
  if(c0Beads){
    bodyHtml=c0Beads;
  } else if(BOND_THREADS[threadId] && p.cubes && typeof p.cubes.moveTo === 'number' && typeof p.answer === 'number'){
    bodyHtml = concreteTeachingHtml(p,true,threadId);
  } else if(hasSteps){
    /* 빈칸이 없는 맨 식은 뒤에 "= 답"을 붙이지 않는다(2026-09-20 점검).
       답이 값의 일부만 가리키는 유형(FR4 L1 은 통분한 뒤의 분자, EL3 은 두 식 중 큰 값)에서
       `1/5 − 1/6 = 1` 같은 **틀린 등식**이 예시 줄에 찍혔다. 그런 문항은 아래 풀이 사슬이
       과정을 그대로 보여 주므로 완성식 줄만 생략한다. */
    const bare = !/\\square|\\bigcirc/.test(String(p.tex || ''));
    const completedTex = p.completedTex || (bare ? String(p.tex || '')
      : fixNegSigns(texSubstituteAnswer(p.tex, p.answer, p.sameBlank, ansTex(p))));
    const completedHtml = String(completedTex).trim() ? `<div class="nm-w2-ex-line">${texChainHtml(texDisplay(completedTex))}</div>` : "";
    /* 따라 풀기가 한 줄(사슬 → 문제 식)로 나가는 문항은 예시도 같은 차례 한 줄로 */
    const exLine = (!W2_C0 && !p.completedTex && !bare && !divPictureHtml(p, {young: !!young}) && !concreteTeachingHtml(p,true,threadId)) ? w2OneLineChain(p, stepSrc, p.tex) : null;
    const stepParts = (exLine || w2DropHeadRepeat(stepSrc.filter(s=>!W2_C0||!['AD1','SB1'].includes(threadId)||String(s.tex||'').trim()!==String(p.tex||'').trim()), p.tex)).map(s => {
      /* blank가 없는 줄은 그대로(변형만 보여주는 줄), 배열 blank는 \square 개수만큼 차례로 채운다 */
      const t = ('blank' in s && /\\square/.test(String(s.tex||''))) ? fixNegSigns(texSubstituteAnswer(String(s.tex||''), s.blank)) : String(s.tex||'');
      return texChainHtml(texDisplay(t));
    });
    /* 이야기가 있는 문항은 답에 단위를 붙여 한 번 더(식만 보면 "8"이 무엇의 8인지 모른다) */
    const unitAns = (p.word && p.wordUnit)
      /* wordAnswerTex(3√2 같은 온전한 값)가 있으면 정답지와 같은 함수로 — 없으면 "3, 2cm"로 찍혔다(2026-09-25) */
      ? `<div class="nm-w2-ex-line"><span>${esc(lk('답','Answer','答'))}: <span class="nm-w2-ex-ans">${(p.wordAnswerTex || p.meaning==='repsub') ? w2AnswerValueHtml(p) : esc(String(fmtAns(p.answer)) + (pickL(p.wordUnit) || ''))}</span></span></div>`
      : '';
    bodyHtml = (exLine ? '' : completedHtml)
      + `<div class="nm-w2-ex-steps${exLine ? ' is-line' : ''}">${stepParts.join('<span class="nm-w2-ex-arrow">→</span>')}</div>` + unitAns;
  } else {
    const v = !p.word && parseVert(p.tex);
    if(v){
      bodyHtml = `<div class="nm-w2-ex-vp">
  <div>${esc(v.a)}</div>
  <div><span>${esc(v.op)}</span><span>${esc(v.b)}</span></div>
  <div class="nm-w2-ex-vp-line"></div>
  <div class="nm-w2-ex-vp-ans">${esc(String(fmtAns(p.answer)))}</div>
</div>`;
    } else {
      const completedTex = fixNegSigns(texSubstituteAnswer(p.tex, p.answer, p.sameBlank, ansTex(p)));
      bodyHtml = p.word&&!p.tex?`<div class="nm-w2-ex-line">${esc(lk('답','Answer','答'))}: <span class="nm-w2-ex-ans">${esc(p.answerNote?pickL(p.answerNote):fmtAns(p.answer))}</span></div>`:`<div class="nm-w2-ex-line">${texChainHtml(texDisplay(completedTex))}</div>`;
    }
    /* steps가 없을 때만 — concept "예)" 문장은 이미 있는 단계별 대입을
       대신할 필요가 없으니 그때만 덧붙인다(2026-09-04 재작업 지시). */
    const th = (window.NM_THREADS||{})[threadId] || {};
    const sentence = th.concept ? pickL(th.concept) : '';
    const digitSentence = sentence.split(/(?:[.!?](?=\s|$))|\n/).map(s=>s.trim()).find(s => /\d/.test(s));
    const how=!W2_C0&&!p.word&&arithmeticReason(p,threadId);
    if(how)bodyHtml+=`<div class="nm-w2-ex-note nm-explain-how">${esc(how)}</div>`;
    else if(digitSentence&&!p.word) bodyHtml += `<div class="nm-w2-ex-note">${esc(digitSentence)}</div>`;
  }
  const storyHtml = p.word
    ? `<div class="nm-w2-ex-story">${wordHtml(pickL(p.word),'nm-w2-tex')}${p.wordAsk ? ' <b>' + esc(pickL(p.wordAsk)) + '</b>' : ''}</div>${wpSceneHtml(p)}`
    : '';
  return `<div class="nm-w2-example">
  <span class="nm-w2-ex-badge">${esc(lk('예시','Example','示例'))}</span>
  ${printConditionHtml(condition)}${storyHtml}${p.scatterPlot ? `<div class="nm-teach-graph">${scatterPlotHtml(p,true)}</div>` : p.graph ? `<div class="nm-teach-graph">${graphSvg(p.graph.kind==='boxPlot'&&p.solutionGraph?p.solutionGraph:p.graph)}</div>` : ''}${p.base10||p.numline?concreteTeachingHtml(p,true,threadId):''}${divPictureHtml(p, {young: !!young})}${bodyHtml}
</div>`;
}

/* 따라 풀기(§4 guided items, v2.1) — ★예시 바로 다음, 문항 (1) 앞. 회차의
   N문항과 무관한 3문제를 시드 고정(hashSeed('guide'+code+i), 문항마다 새
   rng — 회차 rng는 안 건드린다)으로 만든다. 과정(steps/solution)이 있으면
   \square를 채우지 않고 그대로 남겨(검정) "빈칸 글리프"로 두고, 없으면
   식만 "= ____"로 보여준다. 정답은 과정 없이 최종 답만 정답지 맨 앞에
   (가)(나)(다)로 싣는다(w2GuidedAnswerKeyHtml). */
const GUIDE_LABELS = { ko:['가','나','다'], en:['a','b','c'], zh:['甲','乙','丙'] };
function guideLabels(){ return GUIDE_LABELS[examLang()] || GUIDE_LABELS.ko; }
/* exclude(선택) — 회차 채점 문항·예시와 겹치지 않게 다시 뽑고, 뽑은 것은 집합에 더해 (가)(나)(다)끼리도
   안 겹치게(2026-09-06). levels(선택, [lv,lv,lv]) — 램프가 있으면 (다)만 램프 레벨로 뽑아 예시가
   보여 준 기술(받아내림 등)을 따라 풀 문항이 하나는 있게 한다. */
function w2GuidedHtml(threadId, level, code, guideSeedOverride, exclude, levels, young, exactSkips){
  const labs = guideLabels();
  const problems = [];
  const seedBase = guideSeedOverride || ('guide' + code);
  const itemPairs = [0, 1, 2].map(i => {
    const rng = NM_RNG.mulberry32(NM_RNG.hashSeed(seedBase + i));
    const lv = (Array.isArray(levels) && levels[i]) || level;
    const exact=Array.isArray(exactSkips)?exactSkips[i]:undefined;
    const p = drawUnique(threadId, lv, rng, exclude, 12, exact);
    if(exclude) exclude.add(problemKey(p));
    problems.push(p);
    const stepSrc = p.independentGuide ? null : (Array.isArray(p.steps) && p.steps.length) ? p.steps : (Array.isArray(p.solution) ? p.solution : null);
    const raw = String(p.tex || '');
    const c0Beads=W2_C0&&window.NM_C0_CONCRETE&&NM_C0_CONCRETE.html(p,false,threadId,examLang());
    const qTex = c0Beads?'':raw;   /* 그림의 답칸과 같은 식을 반복하지 않는다. */
    const qHtml = qTex.trim() ? texChainHtml(texDisplay(qTex, false, p)) : '';
    const condHtml = printConditionHtml(levelPrintCondition(threadId,lv) || printAskText(p,threadId));
    const picHtml = `${p.scatterPlot ? `<div class="nm-teach-graph">${scatterPlotHtml(p,false)}</div>` : p.graph ? `<div class="nm-teach-graph">${graphSvg(p.graph)}</div>` : ''}${concreteTeachingHtml(p,false,threadId)}${(i === 0 && !young) ? divPictureHtml(p, {compact:true}) : ''}`;
    /* 사슬이 문제 식으로 끝나고 그림·조건 글이 없으면 한 줄(큰 칸) — w2OneLineChain */
    const oneLine = (!c0Beads && !W2_C0 && !condHtml && !picHtml.trim()) ? w2OneLineChain(p, stepSrc, raw, true) : null;
    const lineHtml = oneLine ? `<div class="nm-w2-guide-item is-line">
  <div class="nm-w2-guide-q"><span class="nm-w2-guide-label">(${esc(labs[i])})</span></div>
  <div class="nm-w2-guide-chain">${oneLine.map(s => `<span class="nm-w2-tex" data-tex="${esc(texDisplay(String(s.tex || ''), true, {answer:s.blank}))}"></span>`).join('<span class="nm-w2-guide-arrow">→</span>')}</div>
</div>` : '';
    const teachingSteps=w2DropHeadRepeat((stepSrc||[]).filter(s=>!W2_C0||!['AD1','SB1'].includes(threadId)||String(s.tex||'').trim()!==raw.trim()), raw);
    const chainHtml = c0Beads || p.independentGuide && /\\square/.test(raw) ? '' : (teachingSteps.length)
      ? teachingSteps.map((s, j) => {
          const math = texChainHtml(texDisplay(String(s.tex || ''), false, {answer:s.blank}));
          const arrow = j ? '<span class="nm-w2-guide-arrow">→</span>' : '';
          return window.NM_ORIGINAL_ANSWER_BOXES ? arrow + math : '<span class="nm-w2-guide-step">' + arrow + math + '</span>';
        }).join('')
      : W2_C0&&['AD1','SB1'].includes(threadId)?'':(p.word && p.choices && !p.tex)
      ? `<ul class="nm-print-choices" style="flex-basis:100%;margin:0">${(pickChoices(p) || []).map((c, j) => `<li>${j + 1}) ${esc(c)}</li>`).join('')}</ul><span class="nm-w2-guide-blank">${esc(lk('답','Answer','答'))}: ____</span>`
      : `<span class="nm-w2-guide-blank">${esc(lk('답','Answer','答'))}: ____</span>`;
    /* 이야기가 있는 문항(DV12·13 등)은 식 앞에 이야기, 사슬 앞에 뜻 그림(2026-09-17) */
    const storyHtml = p.word
      ? `<div class="nm-w2-guide-story">${wordHtml(pickL(p.word),'nm-w2-tex')}${p.wordAsk ? ' <b>' + esc(pickL(p.wordAsk)) + '</b>' : ''}</div>${wpSceneHtml(p)}`
      : '';
    return { line: lineHtml, html: `<div class="nm-w2-guide-item">
  <div class="nm-w2-guide-q"><span class="nm-w2-guide-label">(${esc(labs[i])})</span><span>${condHtml}${storyHtml}${qHtml}</span></div>
  ${picHtml}<div class="nm-w2-guide-chain">${chainHtml}</div>
</div>` };
  });
  /* 한 줄 배치는 세 문제가 모두 될 때만 — 하나만 한 줄이면 (가)(나)(다)의 모양이 갈린다(ML3 L2 실측). */
  const allLine = itemPairs.every(x => x.line);
  const itemHtmls = itemPairs.map(x => allLine ? x.line : x.html);
  const wrap = items => `<div class="nm-w2-guide${window.NM_ORIGINAL_ANSWER_BOXES ? '' : ' has-wide-answers'}${(window.NM_MIDDLE_CONCEPTS || {})[threadId] ? ' nm-mid-guide' : ''}">
    <div class="nm-w2-guide-title"><i class="nm-w2-sq"></i>${esc(lk('따라 풀어 보세요.','Try it the same way.','照着做一做。'))}</div>
    ${items.join('')}</div>`;
  const c0Beads=!!(W2_C0&&threadId==='AD1'&&window.NM_C0_CONCRETE);
  const leadConcrete=(c0Beads||BOND_THREADS[threadId]||problems.some(p=>p.base10))&&['s','m'].includes(getFontSize());
  return {
    html: wrap(itemHtmls),
    leadHtml: leadConcrete?wrap(itemHtmls.slice(0,1)):'',
    // 모눈과 중간식을 축소하지 않는다. 그래프형 세 문제는 두 쪽에 나누어 쓴다.
    /* MD30@3(행렬 곱셈) — 문제 행렬 + 성분 네 줄 + 답 행렬이라 세 문제가 한 쪽을 471px 넘쳤다(2026-09-29, C48 둘째 장). */
    /* 2026-10-05 — 2+1 로 나눠도 첫 쪽(두 문제 987px)이 52px 넘쳤다(C49·C51 둘째 장 복습). 행렬 곱셈은 한 쪽에 하나. */
    pages: c0Beads?(leadConcrete?[wrap(itemHtmls.slice(1))]:[wrap(itemHtmls.slice(0,2)),wrap(itemHtmls.slice(2))]):leadConcrete?[wrap(itemHtmls.slice(1))]:((threadId==='MD30' && level===3)||(['MD83','MD65'].includes(threadId)&&level===5&&getFontSize()==='xl')) ? itemHtmls.map(h => wrap([h]))
      : (problems.some(p=>p.graph||p.base10||p.numline)||BOND_THREADS[threadId] || (threadId==='MD66' && (level===4 || level===8)) || (threadId==='MD58' && level===2) || (threadId==='MD83' && level===5) || (['CH6','MD21'].includes(threadId)&&['l','xl'].includes(getFontSize()))) ? [wrap(itemHtmls.slice(0,2)),wrap(itemHtmls.slice(2))] : [wrap(itemHtmls)],
    problems,
    skips:problems.map(p=>p.__uniqueSkip||0)
  };
}
/* 따라 풀기 정답지 항목 — 과정 없이 최종 답만, (가)(나)(다) 라벨(w2AnswerKeyItemsHtml의
   숫자 (n) 대신). 문항 번호((1)…)보다 먼저 나온다(§4 "add them to the answer key"). */
function w2GuidedAnswerKeyHtml(problems){
  if(!problems || !problems.length) return '';
  const labs = guideLabels();
  /* 클래스는 일부러 .nm-ak-item이 아니라 .nm-ak-guide-item — scripts/check-print.js가
     `.nm-ak-item` 개수를 문항 수(COUNT)와 정확히 맞춰 비교한다(회귀 검사). 따라풀기
     3개는 회차 N문항과 별개(§4)라 그 카운트에 안 들어가야 같은 검사가 계속 통과한다.
     스타일은 아래 CSS에서 .nm-ak-item과 동일하게 맞춘다. */
  return problems.map((p, i) =>
    `<div class="nm-ak-guide-item">(${esc(labs[i])}) ${w2AnswerValueHtml(p)}</div>`).join('');
}

/* 머리띠(§2-2) — 좌:학원명 · 중:색띠(유형 이름+부제) · 우:코드+페이지 번호.
   맨 위 작은 줄에 이름/날짜/점수. */
/* 이름·날짜·점수 줄(2026-09-06, 주간 학습지). 이름이 있으면(표지의 학생) 빈칸 대신 이름을 찍고,
   날짜·점수는 회차 첫 장에만(둘째 장에도 점수 칸이 또 있어 한 회차에 점수 칸이 둘이었다).
   라벨은 표지와 같은 "푼 날짜". 옛 printMetaFieldsHtml 은 다른 두 헤더(레거시 인쇄)가 계속 쓴다. */
function w2MetaFieldsHtml(count, o){
  o = o || {};
  const blank = w => `<span class="nm-w2-blank" style="width:${w}mm"></span>`;
  const parts = [`<span>${esc(lk('이름','Name','姓名'))}: ${o.name ? `<b>${esc(o.name)}</b>` : blank(40)}</span>`];
  if(o.first !== false){
    parts.push(`<span>${esc(lk('푼 날짜','Date','日期'))}: ${blank(30)}</span>`);
    if(count != null) parts.push(`<span>${esc(lk('점수','Score','得分'))}: ${blank(18)} / ${count}</span>`);
  }
  return parts.join('\n    ');
}
/* opts: {roundNo, name, first} — 회차 번호(표지 목차와 같은 번호, 이모지 대신) · 학생 이름 · 첫 장 여부.
   색띠는 인쇄 팔레트의 네이비로 고정(THREAD_PREFIX_THEME 색은 앱 UI 용). 오른쪽은 짧은 코드
   "MD15-L1 · 1/2"(§2-7) — 전체 코드는 발치에 한 번. */
function w2HeadHtml(item, code, pageLabel, count, opts){
  opts = opts || {};
  const th = (window.NM_THREADS||{})[item.thread] || {};
  const thName = pickL(item.topicName) || (item.c0&&window.NM_C0?pickL(NM_C0.copy(item.thread,item.level).title):printLevelName(item.thread,item.level)) || item.thread;
  const shortCode = item.codeLabel || `${item.thread}-L${item.level}`;
  const tier = schoolTierOf(item);
  const tierMark = tier === 'elem' ? lk('초','E','小') : tier === 'mid' ? lk('중','M','初') : lk('고','H','高');
  /* 색은 시트의 급 클래스(.nm-print-school-*)가 --w2-accent 로 준다 — 여기서 고정하지 않는다(2026-09-18) */
  /* 출판식 장 머리(2026-09-18, 원장 "상단 파란 박스 마음에 안 들어 — 출판 쪽 디자인") —
     ① 러닝헤드 한 줄(급 배지·학원 · 이름/날짜/점수 · 코드) ② 번호 배지 + 큰 제목 + 작은 부제
     ③ 얇은 골드 괘선. 색 면은 번호 배지 하나뿐, 나머지는 글자 크기·굵기로 위계를 만든다. */
  return `<div class="nm-w2-head">
  <div class="nm-w2-head-run">
    <span class="nm-w2-head-brand">${worksheetBrandHtml()}<i class="nm-w2-head-tier">${esc(tierMark)}</i></span>
    <span class="nm-w2-head-top">${w2MetaFieldsHtml(count, {name: opts.name, first: opts.first})}</span>
    <span class="nm-w2-head-code">${esc(shortCode)} · ${esc(pageLabel)}</span>
  </div>
  <div class="nm-w2-head-row">
    ${opts.roundNo ? `<span class="nm-w2-head-no">${esc(String(opts.roundNo))}</span>` : ''}
    <span class="nm-w2-head-mid"><b>${esc(thName)}</b>${item.subLabel ? `<span>${esc(item.subLabel)}</span>` : ''}</span>
  </div>
</div>`;
}

/* 회차 한 벌(§2-1) — item:{thread,level,wordType?,seed,topicName?}, opts:{count,conceptOn}.
   반환: {html(페이지들 이어붙인 문자열), problems(정렬된 순서, 정답지가 이 순서를
   그대로 쓴다), code, thName}. */
/* 문장제 회차의 첫 장 머리(2026-09-06) — 드릴 회차의 개념·예시·따라풀기(자릿값 단계)를 그대로
   되풀이하는 대신, 말에서 식으로 가는 것을 보여 주는 예시 하나: 문장 → 식 → 답(단위).
   예시 문항은 시드 고정('ex'+code)으로 뽑아 문장으로 바꾼다. 못 바꾸면 빈 문자열. */
function w2WordExampleHtml(threadId, level, code, exclude, young, exactSkip, meta){
  const rng = NM_RNG.mulberry32(NM_RNG.hashSeed('ex' + code));
  const p = drawUnique(threadId, level, rng, exclude, 12, exactSkip);
  if(meta) meta.skip=p.__uniqueSkip||0;
  if(exclude) exclude.add(problemKey(p));
  /* 생성기가 이야기를 직접 낸 문항(DV12·13)은 새로 문장을 입히지 않는다 — 원래 이야기와
     뜻 그림·풀이 사슬이 그대로 예시가 된다(2026-09-17). */
  if(p.word) return w2ExampleBodyHtml(p, threadId, young);
  const wrng = NM_RNG.mulberry32(NM_RNG.hashSeed('exw' + code));
  const w = wordifyProblem(p, wrng, {names:new Set(),items:new Set()});
  const v = parseVert(p.tex || '');
  if(w?.answerTex){
    const d=parseFracExpr(p.tex)||parseDecExpr(p.tex)||parseAvgExpr(p.tex)||parsePercentExpr(p.tex);
    if(d){
      const reason=d.kind==='avg'?(d.blankIndex<0?'자료의 값을 모두 더한 뒤 자료의 개수로 나누어요.':'평균과 자료의 개수를 곱하면 전체 합이에요. 여기서 알고 있는 값들의 합을 빼요.')
        :d.kind==='pct'?(d.mode==='base'?'비교하는 양을 비율로 나누면 기준량이에요.':'기준량에 비율을 곱하면 비교하는 양이에요.')
        :d.kind==='frac'?({'+':'같은 크기의 조각끼리 더해요. 자연수 부분이 있으면 따로 더해요.','−':'조각의 크기를 같게 맞춘 뒤 조각 수를 빼요.','×':'자연수는 분모가 1인 분수로 나타낼 수 있어요. 분자끼리, 분모끼리 곱하고 약분해요.','÷':'나누는 분수의 분자와 분모를 바꾸어 곱해요.'})[d.op]
        :d.op==='×'?arithmeticReason(p,threadId):d.op==='÷'?'나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨요.':'소수점을 맞추면 같은 자리끼리 계산할 수 있어요.';
      const extended={...p,word:w,wordUnit:w.unit,wordAnswerTex:w.answerTex};
      const body=w2ExampleBodyHtml(extended,threadId,young);
      const answer=!(p.steps?.length||p.solution?.length)?`<div class="nm-w2-ex-line nm-w2-ex-ans">${w2AnswerValueHtml(extended)}</div>`:'';
      return body.replace(/<\/div>$/,()=>`${examLang()==='ko'&&reason?`<div class="nm-w2-ex-note nm-explain-how">${esc(reason)}</div>`:''}${answer}</div>`);
    }
  }
  if(!w || !v) return '';
  const unit = pickL(w.unit) || '';
  const eq = `${v.a} ${v.op} ${v.b} = ${fmtAns(p.answer)}`;
  const hint = v.op === '+'
    ? lk('"더 받으면", "모두 몇"은 더하기예요 — 식을 먼저 쓰고 계산해요.', '"gets more" and "in all" mean addition — write the equation first, then solve.', '"再得到""一共"是加法——先列式，再计算。')
    : v.op === '−'
    ? lk('"주었어요", "남은", "더 많을까요"는 빼기예요 — 식을 먼저 쓰고 계산해요.', '"gave away", "left" and "how many more" mean subtraction — write the equation first, then solve.', '"送给""还剩""多多少"是减法——先列式，再计算。')
    : lk('문장에서 수와 낱말을 찾아 식을 먼저 쓰고 계산해요.', 'Find the numbers and key words, write the equation first, then solve.', '从句子里找出数和关键词，先列式，再计算。');
  return `<div class="nm-w2-example">
  <span class="nm-w2-ex-badge">${esc(lk('예시','Example','示例'))}</span>
  <div class="nm-print-word" style="font-size:12.5px">${esc(pickL(w))}</div>
  <div class="nm-w2-ex-line"><span>${esc(lk('식','Equation','算式'))}: <span class="nm-w2-ex-ans">${esc(eq)}</span></span>
    <span>${esc(lk('답','Answer','答'))}: <span class="nm-w2-ex-ans">${(p.wordAnswerTex || p.meaning==='repsub') ? w2AnswerValueHtml(p) : esc(String(fmtAns(p.answer)) + unit)}</span></span></div>
  <div class="nm-w2-ex-note">${esc(hint)}</div>
</div>`;
}

/* ── 마법 노트 지면(2026-09-18) ──
   세션의 마법 유닛(data/units/*.js) 하나를 한 장으로: 네이비 판(제목·부제) → 단계 카드(①②③: 머리·설명·
   수식 줄·결과) → "!" 마법의 규칙 → 핵심 체크(빈칸 식, 답은 정답지에) → 생각해 보기(점선).
   앱의 stepDiscover 와 같은 데이터(mathSteps 문자열=수식, {ko,en,zh}=주석 줄)를 읽는다. */
function magicStepHtml(step){
  const t = typeof step === 'string' ? step : (pickL(step) || '');
  if(!t) return '';
  /* 백슬래시가 있으면 KaTeX, 아니면 글자 그대로(한글 주석·"= 33" 같은 줄) — 앱 kid 노트와 같은 규칙 */
  return /\\|[A-Za-z0-9})]\s*[_^]/.test(t)
    ? `<div class="nm-mn-line"><span class="nm-w2-tex" data-tex="${esc(texDisplay(t))}"></span></div>`
    : `<div class="nm-mn-line nm-mn-plain">${noteTextHtml(t)}</div>`;
}
/* 유닛 문장 → 종이용 HTML. <b> 만 남기고 알려진 꾸밈 태그는 떼고, 남은 < 는 글자로 바꾼다(2026-09-25).
   전에는 "<로 시작해 >까지"를 태그로 보고 지워서, 부등식 문장("2<x<5 …")이 <x …> 요소로 읽혀
   장의 구조가 깨졌다(M-29 개념 노트가 두 장 모두 넘침). */
function noteTextHtml(raw){
  return stripInlineSvg(String(raw || ''))
    .replace(/<sup\b[^>]*>([^<>]*)<\/sup>/gi,'^{$1}')
    .replace(/<sub\b[^>]*>([^<>]*)<\/sub>/gi,'_{$1}')
    .replace(/<b>\s*([+−-])\s*<\/b>/g,'\\mathbf{$1}')
    .replace(/<\/?(?:u|span|br|i|em|strong|small|sup|sub|p|div)\b[^>]*>/gi, '')
    .replace(/<(?!\/?b>)/g, '&lt;')
    .split(/(<\/?b>)/).map(part=>/^<\/?b>$/.test(part)?part:prosePowersHtml(part,t=>t)).join('');
}
/* Exact teaching models: every cell represents an equal part of the same whole.
   HTML/CSS bars remain sharp in print; they are not decorative illustrations. */
function noteModelFigure(model){
  if(!model)return '';
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const caption=pickL(model.caption)||'';
  let body='';
  if(model.kind==='fractionBars'){
    if(!integer(model.den,1,24)||!Array.isArray(model.rows)||!model.rows.length)throw Error('Invalid fraction-bar model');
    body=model.rows.map(row=>{
      const den=row.den||model.den,n=row.parts;
      if(!integer(den,1,24)||!integer(n,0,den))throw Error('Invalid equal-part count');
      const segments=row.segments||[n];
      if(segments.some(x=>!integer(x,0,den))||segments.reduce((a,b)=>a+b,0)!==n)throw Error('Invalid fraction-bar segments');
      return `<div class="nm-fraction-row"><div class="nm-fraction-label">${noteTextHtml(row.label||`${n}/${den}`)}</div><div class="nm-fraction-strip" style="--fraction-den:${den}" data-denominator="${den}" data-numerator="${n}">${Array.from({length:den},(_,i)=>`<span class="nm-fraction-cell${i<n?' is-shaded'+(row.tone==='gold'||segments.length>1&&i>=segments[0]?' is-gold':''):''}" aria-hidden="true"></span>`).join('')}</div></div>`;
    }).join('');
  }else if(model.kind==='fractionArea'){
    const c=model.cols,r=model.rows,a=model.selectedCols,b=model.selectedRows;
    if(!integer(c,1,12)||!integer(r,1,12)||!integer(a,0,c)||!integer(b,0,r))throw Error('Invalid fraction-area model');
    body=`<div class="nm-fraction-area" style="--fraction-cols:${c}" data-area-whole="${c*r}" data-area-overlap="${a*b}">${Array.from({length:c*r},(_,i)=>{const col=i%c,row=Math.floor(i/c);return `<span class="nm-fraction-cell${col<a?' is-column':''}${row<b?' is-row':''}${col<a&&row<b?' is-overlap':''}" aria-hidden="true"></span>`;}).join('')}</div><div class="nm-fraction-legend"><span>${noteTextHtml(`${a}/${c}`)}</span><span>×</span><span>${noteTextHtml(`${b}/${r}`)}</span><span>=</span><span>${noteTextHtml(`${a*b}/${c*r}`)}</span></div>`;
  }else if(model.kind==='productTransfer'){
    const rows=model.rows,product=rows?.[0]?.[0]*rows?.[0]?.[1];
    if(!Array.isArray(rows)||!rows.length||!Number.isFinite(product)||rows.some(r=>!Array.isArray(r)||!r.every(Number.isFinite)||r[0]*r[1]!==product))throw Error('Invalid equivalent products');
    body=rows.map(([a,b],i)=>`<div class="nm-transfer-row" data-equivalent-product="${product}"><span>${a}</span><i>×</i><span>${b}</span><i>=</i><b>${product}</b></div>`+(i<rows.length-1?`<div class="nm-transfer-change"><span>× ${rows[i+1][0]/a}</span><span>÷ ${b/rows[i+1][1]}</span></div>`:'')).join('');
  }else throw Error('Unknown note model: '+model.kind);
  return `<figure class="nm-note-model" data-note-model="${model.kind}">${body}${caption?`<figcaption>${noteTextHtml(caption)}</figcaption>`:''}</figure>`;
}

/* Concrete pictures for preschool notes, drawn from the note's existing examples.
   These are teaching illustrations, never new scored questions or audio sources. */
function preschoolNoteFigure(id,stage){
  const row=h=>`<div class="nm-note-fig-row">${h}</div>`,num=n=>`<b class="nm-note-fig-number">${n}</b>`;
  const group=(n,tok)=>`<span class="nm-note-fig-group" data-count="${n}">${Array.from({length:n},()=>nlObjHtml(tok||'🍎')).join('')}${n===0?'<b>0</b>':''}</span>`;
  const strip=ns=>row(ns.map(n=>`<b class="nm-note-fig-cell">${n}</b>`).join('<span>→</span>'));
  const children=()=>`<div class="nm-note-fig-row">${['🧒','👧','👦'].map((c,i)=>`<span class="nm-note-fig-person">${nlObjHtml(c)}<b>${i+1}</b></span>`).join('')}</div>`;
  const tree=(whole,a,b)=>`<svg class="nm-obj-svg nm-note-tree" viewBox="0 0 180 115" role="img" aria-label="${a}+${b}=${whole}"><path d="M90 25L40 85M90 25L140 85" fill="none" stroke="#2f6b4a" stroke-width="2"/>${[[90,25,whole],[40,85,a],[140,85,b]].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="22" fill="#fff" stroke="#2f6b4a" stroke-width="2"/><text x="${x}" y="${y+7}" text-anchor="middle" style="font-size:22px;fill:#2f6b4a">${n}</text>`).join('')}</svg>`;
  const line=(from,to,step)=>{
    const x=n=>20+n*36;let h=`<line x1="12" y1="75" x2="390" y2="75" stroke="#2a241c" stroke-width="2"/>`;
    for(let n=0;n<=10;n++)h+=`<line x1="${x(n)}" y1="70" x2="${x(n)}" y2="80" stroke="#2a241c"/><text x="${x(n)}" y="99" text-anchor="middle" style="font-size:17px;fill:#2a241c">${n}</text>`;
    const dir=to>from?1:-1,color=dir>0?'#2f6b4a':'#b4512e';
    for(let n=from;dir>0?n<to:n>to;n+=dir*step){const a=x(n),b=x(n+dir*step),mid=(a+b)/2;h+=`<path d="M${a} 70Q${mid} 10 ${b} 70" fill="none" stroke="${color}" stroke-width="2.5"/><path d="M${b-dir*7} 57L${b} 70L${b+dir*1} 54" fill="none" stroke="${color}" stroke-width="2"/><text x="${mid}" y="30" text-anchor="middle" style="font-size:17px;fill:${color}">${dir>0?'+':'−'}${step}</text>`;}
    return `<svg class="nm-obj-svg nm-note-line" viewBox="0 0 405 108" role="img" aria-label="${from} → ${to}">${h}</svg>`;
  };
  let h='';
  switch(id){
    case 'N-02':h=strip([1,2,3,4,5])+strip([5,4,3,2,1])+line(2,10,2);break;
    case 'N-03':h=stage===0?`<p>${esc(lk('왼쪽에서부터 세어요.','Count from the left.','从左边开始数。'))} →</p>${children()}`:row(group(8)+'<b class="nm-note-fig-sign">&gt;</b>'+group(3))+row(num(8)+'<b>&gt;</b>'+num(3));break;
    case 'N-05':h=`<div class="nm-note-fig-duo"><section><p>${esc(lk('왼쪽에서 둘째는 2','Second from the left: 2','从左数第二个：2'))}</p>${children()}</section><section><p>${esc(lk('아래에서 셋째 계단은 3','Third step from the bottom: 3','从下面数第三级：3'))}</p>${nlStairsHtml(3,2,'🐰')}</section></div>`;break;
    case 'N-06':h=row(group(5,'🍬'))+row(num(5)+' = '+num(1)+' + '+num(4))+row(group(1,'🍬')+'<b>+</b>'+group(4,'🍬'))+row(num(5)+' = '+num(2)+' + '+num(3))+row(group(2,'🍬')+'<b>+</b>'+group(3,'🍬'));break;
    case 'N-07':h=line(4,7,1)+row(num(4)+' + '+num(3)+' = '+num(7))+line(7,4,1)+row(num(7)+' − '+num(3)+' = '+num(4));break;
    case 'N-08':h=row(`<section><small>${esc(lk('넣은 수','Input','放入的数'))}</small><b class="nm-note-fig-cell">5</b></section><b>→</b><section><small>${esc(lk('약속','Rule','约定'))}</small><b class="nm-note-fig-cell">+2</b></section><b>→</b><section><small>${esc(lk('나온 수','Output','出来的数'))}</small><b class="nm-note-fig-cell">7</b></section>`);break;
    case 'N-09':h=row(tree(5,2,3)+tree(6,5,1));break;
    case 'N-10':h=row(group(1,'🐶')+group(1,'🐱')+group(1,'🐶')+group(1,'🐱'))+'<p>↓</p>'+row(`<section class="nm-note-fig-basket">${group(2,'🐶')}<small>${esc(lk('같은 것끼리','Same kind','同一类'))}</small></section><section class="nm-note-fig-basket">${group(2,'🐱')}<small>${esc(lk('같은 것끼리','Same kind','同一类'))}</small></section>`);break;
    case 'N-11':h=row(`<svg class="nm-obj-svg nm-note-star" viewBox="0 0 100 100" aria-label="5"><polygon points="50,3 62,35 97,35 70,57 81,92 50,71 19,92 30,57 3,35 38,35" fill="#f5d77e" stroke="#a87c22" stroke-width="2"/><text x="50" y="60" text-anchor="middle" style="font-size:30px;fill:#2a241c">5</text></svg>`)+row(group(2)+'<b>+</b>'+group(3))+row(num(2)+' + '+num(3)+' = '+num(5))+row(num(5)+' − '+num(2)+' = '+num(3));break;
    case 'N-12':h=row(num(6)+' = '+group(1,'⚫')+' + '+group(2,'⚫')+' + '+group(3,'⚫'))+`<p>${esc(lk('양쪽을 더한 수가 같으면 저울이 나란해요.','Equal totals keep the balance level.','两边的和相等，天平就平衡。'))}</p><svg class="nm-obj-svg nm-note-balance" viewBox="0 0 360 125" role="img" aria-label="3+2=4+1"><path d="M180 30V112M140 112H220M48 30H312M66 30L30 85H132L96 30M264 30L228 85H330L294 30" fill="none" stroke="#2f6b4a" stroke-width="3"/><text x="81" y="75" text-anchor="middle" style="font-size:24px;fill:#2f6b4a">3 + 2</text><text x="279" y="75" text-anchor="middle" style="font-size:24px;fill:#2f6b4a">4 + 1</text></svg>`+row(num(3)+' + '+num(2)+' = '+num(4)+' + '+num(1));break;
    case 'N-13':h=`<svg class="nm-obj-svg nm-note-cross" viewBox="0 0 180 170" role="img" aria-label="2+3=1+4">${[[90,25,2],[90,145,3],[30,85,1],[150,85,4]].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="22" fill="#fff" stroke="#2f6b4a" stroke-width="2"/><text x="${x}" y="${y+7}" text-anchor="middle" style="font-size:23px;fill:#2f6b4a">${n}</text>`).join('')}<text x="90" y="93" text-anchor="middle" style="font-size:30px;fill:#2f6b4a">+</text></svg>`+row(num(2)+' + '+num(3)+' = '+num(1)+' + '+num(4));break;
    case 'N-14':h=nlTallySvg(8)+row(num(5)+' + '+num(3)+' = '+num(8))+strip([1,2,3,4,5]);break;
    case 'N-15':h=`<p>${esc(lk('더 받았어요','Received more','又得到了'))}</p>`+row(group(3)+'<b>+</b>'+group(2)+'<b>= 5</b>')+`<p>${esc(lk('두 개를 나누어 줬어요','Gave away two','送出了两个'))}</p>`+row(`<span class="nm-note-fig-group">${Array.from({length:5},(_,i)=>`<span${i>=3?' class="nm-story-given"':''}>${nlObjHtml('🍎')}</span>`).join('')}</span><b>→ 3</b>`);break;
  }
  return h?`<figure class="nm-preschool-figure" data-note-figure="${id}">${h}</figure>`:'';
}
function renderMagicNotePage(item, opts){
  opts = opts || {};
  const oldYoung = W2_YOUNG; W2_YOUNG = !!item.writeBig;
  try{ return renderMagicNotePageBody(item, opts); } finally { W2_YOUNG = oldYoung; }
}
function highFoundationQuestionHtml(tex){
  return String(tex||'').split(/(\\text\{[^{}]*\})/g).map((s,i)=>{
    if(i%2)return `<span>${esc(s.slice(6,-1))}</span>`;
    const math=s.replace(/^(?:\s|\\[ ,;:!]|\\q?quad\b)+|(?:\s|\\[ ,;:!]|\\q?quad\b)+$/g,'');
    return math?`<span>${texChainHtml(math.replace(/\\frac\b/g,'\\dfrac').replace(/\\lim\b/g,'\\displaystyle\\lim'))}</span>`:'';
  }).join('');
}
function highFoundationHtml(id,part){
  const lesson=examLang()==='ko'&&window.NM_HIGH_FOUNDATIONS?.get(id);
  if(!lesson)return '';
  const intro=part!=='example',example=part!=='intro';
  return `<section class="nm-high-foundation" data-high-foundation="${esc(id)}">
    ${intro?`<div class="nm-hf-intro"><div><h3>먼저 알아둘 뜻</h3><p>${noteTextHtml(lesson.meaning)}</p>
      <div class="nm-hf-principle"><h3>이렇게 푸는 까닭</h3><p>${noteTextHtml(lesson.why)}</p></div></div>
      ${lesson.graph?`<figure class="nm-hf-graph">${graphSvg(lesson.graph)}<figcaption>${noteTextHtml(lesson.graphLabel||'')}</figcaption></figure>`:''}</div>`:''}
    ${example?`<div class="nm-hf-example"><h3>예제 · 한 줄씩 이해하기</h3>
      <div class="nm-hf-task">${noteTextHtml(lesson.task||'')}</div>
      <div class="nm-hf-question">${highFoundationQuestionHtml(lesson.question)}</div>
      <ol class="nm-hf-steps">${lesson.steps.map(s=>`<li><div><div class="nm-hf-math">${highFoundationQuestionHtml(s.tex)}</div><p>${noteTextHtml(s.note)}</p></div></li>`).join('')}</ol>
      <aside class="nm-hf-caution"><b>헷갈리지 않기</b><p>${noteTextHtml(lesson.caution)}</p></aside></div>`:''}
  </section>`;
}
function renderMagicNotePageBody(item, opts){
  const u = (window.NM_UNITS || {})[item.magicUnit];
  if(!u || !u.discover) return null;
  const d = u.discover;
  const title = pickL(u.title) || item.magicUnit;
  const sub = pickL(u.subtitle) || '';
  const noteTitle = pickL(d.title) || lk('개념 익히기',"Learn the Concept",'概念学习');
  const stages = (d.stages || []).slice(0, 3);
  const stageHtml = stages.map((st, i) => {
    const tag = pickL(st.tag) || '';
    const headRaw = pickL(st.head) || '';
    const headHtml = /\\|[A-Za-z0-9})]\s*[_^]/.test(headRaw) ? `<span class="nm-w2-tex" data-tex="${esc(texDisplay(headRaw))}"></span>` : noteTextHtml(headRaw);
    /* <b>만 남기고 다른 태그는 뗀다. SVG 는 stripInlineSvg 가 먼저 통째로 걷어낸다. */
    const descHtml = noteTextHtml(pickL(st.desc) || '');
    const figure=preschoolNoteFigure(item.magicUnit,i)+noteModelFigure(st.figure);
    const steps = ['productTransfer','fractionArea'].includes(st.figure?.kind)?'':figure&&['N-05','N-06','N-07','N-09','N-11','N-12','N-14'].includes(item.magicUnit)?'':Array.isArray(st.mathSteps) ? st.mathSteps.map(magicStepHtml).join('') : '';
    const result = st.figure?.caption?'':pickL(st.result) || '';
    /* 교과서 말(유닛 stage.book) — 앱의 개념 노트에는 있었는데 종이에는 빠져 있었다(2026-09-25 매거진형) */
    const book = noteTextHtml(pickL(st.book) || '');
    const graph=st.graph ? `<figure class="nm-mn-graph">${graphSvg(st.graph,65)}<figcaption>${escEmph(pickL(st.graphLabel)||'')}</figcaption></figure>` : '';
    return `<div class="nm-mn-stage">
  <div class="nm-mn-tag">${noteTextHtml(tag)}</div>
  <div class="nm-mn-body">
    ${headRaw ? `<div class="nm-mn-head">${headHtml}</div>` : ''}
    ${descHtml ? `<p class="nm-mn-desc">${descHtml}</p>` : ''}
    ${figure}
    ${steps ? `<div class="nm-mn-steps">${steps}</div>` : ''}
    ${graph}
    ${result ? `<div class="nm-mn-result">✓ ${escEmph(result)}</div>` : ''}
    ${book ? `<div class="nm-mn-book"><b>${esc(lk('원리 확인','Check the idea','原理确认'))}</b>${book}</div>` : ''}
  </div>
</div>`;
  });
  const rule = d.rule ? pickL(d.rule) : '';
  const ruleLines = splitRuleLines(rule);
  const ruleHtml = ruleLines.length
    ? `<div class="nm-w2-note"><i class="nm-w2-note-bang">!</i><div><b>${esc(lk('마법의 규칙','The Magic Rule','魔法规则'))}</b>${ruleLines.map(t => `<p class="nm-w2-concept-rule">${escEmph(t)}</p>`).join('')}</div></div>`
    : '';
  const labs = guideLabels();
  const fills = (u.check && Array.isArray(u.check.fills)) ? u.check.fills.slice(0, 3) : [];
  const fillsHtmlFor = indices => indices.length ? `<div class="nm-mn-check" data-learning-step="check">
  <div class="nm-w2-guide-title"><i class="nm-w2-sq"></i>${esc(lk('직접 확인 · 빈칸을 채워 보세요.','Try it · fill the blanks.','自己试一试·填空。'))}</div>
  <div class="nm-mn-fills">${indices.map(i=>{
    const f=fills[i],tex=typeof f.tex==='string'?f.tex:pickL(f.tex)||'';
    return `<div class="nm-mn-fill" data-check-index="${i}"${f.prompt?' style="flex-wrap:wrap;width:100%"':''}><span class="nm-w2-guide-label">(${esc(labs[i]||(i+1))})</span>${f.prompt?`<span style="flex-basis:90%">${escEmph(pickL(f.prompt))}</span>`:''}${texChainHtml(texDisplay(tex))}</div>`;
  }).join('')}</div></div>`:'';
  const fillsHtml=fillsHtmlFor(fills.map((_,i)=>i));
  const inlineChecks=d.printLayout==='illustrated'&&Array.isArray(d.checkAfterStage)&&d.checkAfterStage.length===fills.length&&d.checkAfterStage.every(i=>Number.isInteger(i)&&i>=0&&i<stageHtml.length);
  const open = (u.check && u.check.open) ? pickL(u.check.open) : '';
  const openHtml = open ? `<div class="nm-mn-open"><div class="nm-w2-guide-title"><i class="nm-w2-sq"></i>${esc(lk('생각해 보기','Think about it','想一想'))}</div>
  <p class="nm-mn-open-q">${escEmph(open)}</p><div class="nm-w2-train-dots"><i></i><i></i></div></div>` : '';
  const code = 'MAGIC-' + item.magicUnit;
  const headItem = Object.assign({}, item, { topicName: lk('개념 익히기 · ','Learn the Concept · ','概念学习 · ') + title, codeLabel: item.magicUnit });
  const wm = `<div class="nm-w2-wm" aria-hidden="true">${esc(printStudentName() ? printStudentName() + ' · Numbers of Magic' : 'Numbers of Magic')}</div>`;
  /* 매거진형 개념 노트(2026-09-25, 원장 "이렇게 디자인 둘 다") — 띠·금색 점선·키커·큰 제목, 단계는 번호 붙은 절. */
  const boardHtml = `<div class="nm-mzc-head">
    <div class="nm-mzs-band">${opts.roundNo ? `<i class="nm-mzs-no">${esc(String(opts.roundNo))}</i>` : ''}<b>${esc(noteTitle)}</b><span>Numbers of Magic</span></div>
    <div class="nm-mzs-dash"></div>
    <div class="nm-mzc-top">
      <div>
        <h2 class="nm-mzs-title">${noteTextHtml(title)}</h2>
        ${sub ? `<p class="nm-mzs-sub">${noteTextHtml(sub)}</p>` : ''}
      </div>
      <img class="nm-mzc-mascot" src="assets/characters/docssam.png" alt="">
    </div>
  </div>`;
  const foot = `<div class="nm-w2-foot"><span class="nm-w2-foot-code">${esc(code)}</span></div>`;
  // N-01 is an introductory guided activity, not a short rule on an otherwise empty sheet.
  // Keep one dedicated page; generic NM_PRINT_MAGIC measurements do not apply to this layout.
  if(item.magicUnit === 'N-01'){
    const words=lk(['하나','둘','셋','넷'],['one','two','three','four'],['一','二','三','四']);
    const inks=['#b4512e','#a66c20','#2f6b4a','#65508a'];
    const row=(n,trace)=>`<div class="nm-n01-row${trace?' nm-n01-row-trace':''}" style="--count-cols:${n}">${words.slice(0,n).map((word,i)=>`<div class="nm-n01-cell" style="--count-ink:${inks[i]}"><img src="assets/images/real/chick.png" alt="${esc(lk('병아리','chick','小鸡'))}"><span class="nm-n01-word">${esc(word)}</span>${trace?`<div class="nm-n01-trace"><span>${esc(word)}</span></div>`:`<span class="nm-n01-digit">${i+1}</span>`}</div>`).join('')}</div>`;
    const html=`<div id="nm-counting-note" class="nm-w2-page nm-w2-page-magic nm-n01-note">${wm}
      ${w2HeadHtml(headItem,code,'1/1',null,{roundNo:opts.roundNo,name:opts.name,first:true})}${boardHtml}
      <div class="nm-n01-body">
        <section class="nm-n01-section"><h3>${esc(lk('① 하나씩 짚으며 읽어요','1. Point and count','① 点一点，数一数'))}</h3><p>${esc(lk('한 마리씩 짚으며 수 이름을 말해 보세요.','Touch each chick and count aloud.','点一只小鸡，说一个数。'))}</p>${row(3,false)}<p class="nm-n01-total">${lk('마지막에 말한 <b>셋</b>! 병아리는 모두 <b>3마리</b>예요.','The last word is <b>three</b>. There are <b>3 chicks</b> in all.','最后说的是<b>三</b>！一共有<b>3只</b>小鸡。')}</p></section>
        <section class="nm-n01-section"><h3>${esc(lk('② 세어 보고 따라 써요','2. Count and trace','② 数一数，描一描'))}</h3><p>${esc(lk('그림 아래의 수 이름을 따라 써 보세요.','Count, then trace the number words.','数一数，再描一描下面的数名。'))}</p>${row(4,true)}<p>${esc(lk('넷! 병아리는 모두 4마리예요.','Four! There are 4 chicks in all.','四！一共有4只小鸡。'))}</p></section>
        <aside class="nm-n01-remember"><b>${esc(lk('기억해요','Remember','记住'))}</b><p>${esc(lk('한 마리씩 한 번만 짚어요.','Touch each chick once.','每只只点一次。'))}</p><p>${esc(lk('마지막에 말한 수가 모두 몇 마리인지 알려 줘요.','The last number tells how many chicks there are in all.','最后说的数，告诉我们一共有几只小鸡。'))}</p></aside>
      </div>${foot}</div>`;
    return {html,problems:[],thName:lk('개념 익히기 · ','Learn the Concept · ','概念学习 · ')+title,code,thread:null,level:null,magic:true,akHtml:'',guidedProblems:[],pageSizes:[]};
  }
  if(item.magicUnit === 'N-04'){
    const row=(ns,eq)=>`<div class="nm-n04-row">${ns.map(n=>`<div class="nm-n04-cell"><span class="nm-n04-digit">${n}</span>${nlTallySvg(n)}${eq?`<span class="nm-n04-equation">5 + ${n-5} = ${n}</span>`:''}</div>`).join('')}</div>`;
    const slash=`<svg class="nm-n04-slash" viewBox="0 0 14 18" role="img" aria-label="${esc(lk('다섯 번째 막대','The fifth stroke','第五笔'))}"><line x1="1" y1="16" x2="13" y2="2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    const html=`<div id="nm-tally-note" class="nm-w2-page nm-w2-page-magic nm-n04-note">${wm}${w2HeadHtml(headItem,code,'1/1',null,{roundNo:opts.roundNo,name:opts.name,first:true})}${boardHtml}<div class="nm-n04-body">
      <section class="nm-n04-section"><h3>${esc(lk('① 하나씩 늘려 그려요','1. Draw one more each time','① 每次数多一笔'))}</h3><p>${esc(lk('1은 막대 한 개, 2는 두 개예요. 4까지는 하나씩 더 그려요.','One stroke means 1. Draw one more for each number, up to 4.','一笔表示1。到4为止，每次多画一笔。'))}</p>${row([1,2,3,4],false)}</section>
      <section class="nm-n04-section"><h3>${esc(lk('② 다섯 번째 막대로 묶어요','2. The fifth stroke makes a group','② 第五笔把它们捆起来'))}</h3><p>${esc(lk('네 막대 위에 막대를 비스듬히 하나 더 그어요. 모두 다섯 개예요.','Draw one slanting stroke across the four. Now there are five strokes.','在四根竖线上斜着加一笔。一共有五笔。'))}</p><div class="nm-n04-making">${nlTallySvg(4)}<b>+</b>${slash}<b>→</b>${nlTallySvg(5)}<span class="nm-n04-equation">4 + 1 = 5</span></div><p>${esc(lk('비스듬한 막대도 하나로 세어요.','The slanting stroke counts as one, too.','斜着的一笔也算一笔。'))}</p></section>
      <section class="nm-n04-section"><h3>${esc(lk('③ 다섯 개 옆에 더 그려요','3. Add strokes beside the group of five','③ 在五笔一组的旁边接着画'))}</h3><p>${esc(lk('다섯 개를 묶은 그림 옆에, 막대를 하나씩 더 그려요.','Keep the group of five, then draw extra strokes beside it.','保留五笔的一组，在旁边一笔一笔地加。'))}</p>${row([6,7,8,9],true)}</section>
      <aside class="nm-n04-remember">${esc(lk('막대를 하나씩 짚으며 세어 보세요. 숫자와 막대 그림은 같은 수를 나타내요.','Point to each stroke and count. The numeral and the marks show the same number.','一笔一笔点着数。数字和记号表示相同的数量。'))}</aside>
    </div>${foot}</div>`;
    return {html,problems:[],thName:lk('개념 익히기 · ','Learn the Concept · ','概念学习 · ')+title,code,thread:null,level:null,magic:true,akHtml:'',guidedProblems:[],pageSizes:[]};
  }
  /* 단계가 셋이면 두 장(①②는 판과 함께, ③은 규칙·체크와 함께) — 한 장에 다 넣으면 ②가 잘렸다(측정). */
  const stageParts = stageHtml.map((html,i)=>html+(inlineChecks?fillsHtmlFor(d.checkAfterStage.flatMap((stage,j)=>stage===i?[j]:[])):''));
  const tailHtml = ruleHtml + (inlineChecks?'':fillsHtml) + openHtml;
  /* 장 나누기 — 잰 높이가 있으면(data/print-head.js 의 NM_PRINT_MAGIC, scripts/build-print-head.js) 그것으로 채운다.
     매거진형(교과서 말 상자·큰 제목)은 저학년 큰 글씨에서 두 단계도 첫 장에 들지 않았다(C20 C-22 ①② 226mm,
     주간 학습지 +102px). 잰 값: 밴드별 [판 높이, [단계 높이…], 규칙·체크 높이, 첫 장 쓸 높이, 다음 장 쓸 높이] mm.
     없으면 예전 규칙: 두 단계 이상이면 두 장(셋이면 ①②|③, 둘이면 ①|②) — 226개 중 49개가 한 장에 넘쳤다. */
  const measured = /^N-(?:0[2-9]|1[0-5])$/.test(item.magicUnit)?null:((window.NM_PRINT_MAGIC || {})[item.magicUnit] || [])[{ young:0, mid:1, senior:2 }[opts.band || 'mid']];
  let groups;
  if(measured && measured[1] && measured[1].length === stageParts.length){
    const fsR = ({ s:0.88, m:1, l:1.16, xl:1.34 })[getFontSize()] || 1;
    const [boardH, stageHs, tailH, firstMeasured, nextMeasured] = measured;
    const editorialReserve=opts.editorialC4?15:0;
    const availFirst=firstMeasured-editorialReserve,availNext=nextMeasured-editorialReserve;
    groups = [[]]; let used = boardH * fsR, cap = availFirst;
    stageHs.forEach((h, i) => {
      if(groups[groups.length-1].length && used + h * fsR > cap - 3){ groups.push([]); used = 0; cap = availNext; }
      groups[groups.length-1].push(i); used += h * fsR;
    });
    /* 규칙·체크·생각해 보기가 남은 자리에 안 들면 제 장으로 */
    groups.tail = used + tailH * fsR > cap - 3 ? groups.length : groups.length - 1;
    if(groups.tail === groups.length){
      /* 규칙·체크만 있는 장은 3분의 2가 빈다 — 앞 장의 마지막 단계가 함께 들어가면 그 장으로 옮긴다(단계 둘 이상인 장에서만) */
      const prev = groups[groups.length-1], k = prev[prev.length-1];
      groups.push(prev.length > 1 && (stageHs[k] + tailH) * fsR <= availNext - 3 ? [prev.pop()] : []);
    }
  } else {
    const n = stageParts.length, split = n >= 3 ? 2 : 1;
    groups = n >= 2 ? [[...Array(split).keys()], [...Array(n - split).keys()].map(i => i + split)] : [[...Array(n).keys()]];
    groups.tail = groups.length - 1;
  }
  if(d.printLayout==='illustrated'){
    groups=stageParts.map((_,i)=>[i]);
    groups.tail=groups.length-1;
  }
  // The graph fills the first teaching page; moving stage ② below it clips its text in A4.
  // At larger type sizes, give each stage a page so its graph and recap stay legible.
  if(/^M-13[6-9]$/.test(item.magicUnit) && stageParts.length===3){
    groups=['l','xl'].includes(getFontSize())?[[0],[1],[2]]:[[0],[1,2]];
    groups.tail=groups.length-1;
  }
  const foundation=examLang()==='ko'&&window.NM_HIGH_FOUNDATIONS?.get(item.magicUnit);
  const foundationParts=foundation?((getFontSize()==='xl'||foundation.graph&&getFontSize()==='l')?['intro','example']:['all']):[];
  const totalNotePages=foundationParts.length+groups.length;
  const foundationHtml=foundationParts.map((part,i)=>`<div class="nm-w2-page nm-w2-page-magic nm-high-foundation-page">${wm}
    ${w2HeadHtml(headItem,code,(i+1)+'/'+totalNotePages,null,{roundNo:opts.roundNo,name:opts.name,first:i===0})}
    ${i===0?boardHtml:`<div class="nm-hf-next">${noteTextHtml(title)} · 예제</div>`}${highFoundationHtml(item.magicUnit,part)}${foot}</div>`).join('');
  const html = foundationHtml+groups.map((g, pi) => `<div class="nm-w2-page nm-w2-page-magic${/^N-(?:0[2-9]|1[0-5])$/.test(item.magicUnit)?' nm-preschool-note':''}${/^M-13[6-9]$/.test(item.magicUnit)?' nm-math-graph-note':''}${d.printLayout==='illustrated'?' nm-illustrated-note':''}${item.magicUnit==='C-22'?' nm-magic-c22':''}">
  ${wm}
  ${w2HeadHtml(headItem, code, (foundationParts.length+pi+1) + '/' + totalNotePages, null, {roundNo: opts.roundNo, name: opts.name, first: pi === 0&&foundationParts.length===0})}
  ${foundation ? `<div class="nm-hf-next">${noteTextHtml(title)} · ${pi===groups.tail?'핵심 확인':'유형별 풀이'}</div>` : pi === 0 ? boardHtml : ''}
  ${d.printLayout==='illustrated'?`<div class="nm-note-route" aria-label="${esc(lk('공부 순서','Learning sequence','学习顺序'))}"><span${pi===0?' class="is-current"':''}>1 ${esc(lk('개념 이해','Understand','理解概念'))}</span><i>→</i><span${pi>0?' class="is-current"':''}>2 ${esc(lk('예시로 확인','See the example','看例子'))}</span><i>→</i><span${(pi===groups.tail||inlineChecks&&g.some(i=>d.checkAfterStage.includes(i)))?' class="is-current"':''}>3 ${esc(lk('직접 확인','Try it','自己试一试'))}</span></div>`:''}
  ${g.length ? `<div class="nm-mn-stages"${g[0] ? ` style="counter-reset:mzc ${g[0]}"` : ''}>${g.map(i => stageParts[i]).join('')}</div>` : ''}
  ${pi === groups.tail ? tailHtml : ''}
  ${foot}
</div>`).join('');
  /* 정답지: 핵심 체크의 답만 (가)(나)(다)로 */
  /* 핵심 체크 정답지(2026-09-20) — 전에는 무조건 answer.join(', ') 이라 분수 답이
     "1, 2", 근호 답이 "3, 2" 로 찍혔다(정답 1/2 · 3√2). 문항 식의 빈칸 모양을 보고
     사람이 읽는 꼴로 적는다. 유닛 fills 에는 answerShape 필드가 없어 식으로 가른다. */
  const fillAnsText = f => {
    const a = f.answer;
    if(!Array.isArray(a)) return String(fmtAns(a));
    const t = String(f.tex || '');
    if(a.length === 2){
      if(/\\(?:d?frac)\{\\square\}\{\\square\}/.test(t))      return `${a[0]}/${a[1]}`;
      if(/\\square\\sqrt\{\\square\}/.test(t))                   return `${a[0]}√${a[1]}`;
      if(/\\(?:d?frac)\{\\sqrt\{\\square\}\}\{\\square\}/.test(t)) return `√${a[0]}/${a[1]}`;
      if(/\\cdots/.test(t))                                       return `${a[0]} … ${a[1]}`;
    }
    return a.join(', ');
  };
  const akHtml = fills.length ? `
<div class="nm-ak-section">
  <h4 class="nm-ak-subhead">${esc(lk('개념 익히기 · ','Learn the Concept · ','概念学习 · ') + title)} <span class="nm-ak-subcode">${esc(code)}</span></h4>
  <div class="nm-ak-guide">${fills.map((f, i) => `<div class="nm-ak-guide-item">(${esc(labs[i] || (i+1))}) ${escEmph(fillAnsText(f))}</div>`).join('')}</div>
</div>` : '';
  return { html, problems: [], thName: lk('개념 익히기 · ','Learn the Concept · ','概念学习 · ') + title, code, thread: null, level: null,
    magic: true, akHtml, guidedProblems: [], pageSizes: [] };
}

/* 부분 빈칸(2026-09-18, 원장 "일부는 빈칸 넣기도 부분부분") — 계산 회차의 네 문항에 하나꼴(3·7·11…번째)을
   `a ○ b = □` 대신 `a ○ □ = c` 로 바꾼다. 답은 가려진 b. 뺄셈·나눗셈도 b 가 답이라 항상 정수.
   세로셈 회차·문장제·창의(Training Course)·풀이형·점검 회차는 건드리지 않는다. 단계(steps)는
   원래 식의 풀이라 지운다(정답지·따라풀기 카드가 틀린 단계를 싣지 않게). 처음 두 문항은 제 꼴로. */
function applyPartialBlanks(problems, layoutType, item){
  if(!problems || !problems.length) return;
  if(layoutType === 'vertical' || layoutType === 'word' || layoutType === 'train' || layoutType === 'solve' || layoutType === 'visual') return;
  if(item && (item.creative || item.noTeach || item.wordType === 'all')) return;
  problems.forEach((p, i) => {
    if(i < 2 || (i % 4) !== 2) return;
    if(p.word || p.__ramp || Array.isArray(p.answer) || typeof p.answer !== 'number') return;
    if(p.base10 || p.numline || p.graph || p.divBox || p.widget && p.widget !== 'numpad') return;
    const v = parseVert(p.tex || '');
    if(!v) return;
    const a = v.a, b = v.b, c = fmtAns(p.answer);
    if(!/^\d+$/.test(b) || String(c).indexOf('.') >= 0) return;
    const opTex = v.op === '×' ? '\\times' : v.op === '÷' ? '\\div' : v.op === '−' ? '-' : '+';
    p.tex = `${a} ${opTex} \\square = ${c}`;
    p.answer = +b;
    delete p.steps; delete p.solution; delete p.answerNote;
    p.__missing = true;
  });
}

/* ============================================================
   독셈 과정 빈칸 (2026-09-26) — 설계 docs/creative-stages-design-2026-09-26.md §3-3
   원장 "독셈 때 한 문제는 빈칸 넣기도 있어야". applyPartialBlanks 의 짝이지만 빈칸을
   답이 아니라 **풀이 과정 안에** 둔다: 식과 최종 답을 주고, 생성기가 낸 풀이 줄 가운데
   ★마법 자리 줄의 수 하나를 가린다(꼴 A). 보정·불변 기법(F2·F4)은 "바꾼 만큼 되돌린 수 /
   양쪽에 똑같이 바꾼 수"를 가린다(꼴 B 거꾸로). 표는 data/creative-process.js.
   ── 지어내지 않는다 ──
   가리는 수는 이미 있는 줄(p.steps, 없으면 p.solution)의 수다. 그 줄을 다시 계산해
   (tex 산술 → cpEval) □ 가 **정수 하나로만** 풀릴 때만 쓴다. 안 되면 그 회차의 다른 문항을
   찾고, 회차 전체에 쓸 줄이 없으면 손대지 않고 NM_PROCESS_LOG 에 남긴다(가짜 빈칸 금지).
   Training Course(layout.type === 'train')에서만 부른다.
   ============================================================ */
/* 두 식이 글자로 같은지(띄어쓰기·\displaystyle 무시) */
function cpSameTex(a, b){ const n = t => String(t || '').replace(/\\displaystyle|\s+/g, ''); return n(a) === n(b); }
function cpCfg(){ return (window.NM_CREATIVE_PROCESS && window.NM_CREATIVE_PROCESS.cfg) || null; }
function cpOf(threadId, level){
  return window.NM_CREATIVE_PROCESS ? window.NM_CREATIVE_PROCESS.of(threadId, level)
    : { fam:null, key:0, blank:'key', mapped:false };
}
/* Training Course 의 "스스로 풀기"(점선만) 구간 — 뒤 1/4. 과정 빈칸 문항은 점선 문항이 되지 않는다. */
function trainBareStart(n){ return n > 1 ? Math.ceil(n * 0.75) : n; }
function trainIsBare(p, idx, n){ return !(p && p.__process) && n > 1 && idx >= trainBareStart(n); }
/* 과정 빈칸 자리 — 6문항이면 (4), 12문항이면 (4)(8) (cfg 로 바꾼다) */
function processBlankIndexes(n){
  const c = cpCfg(); if(!c || !(n > c.blankOffset)) return [];
  const bare = c.blankKeepBare ? trainBareStart(n) : n, out = [];
  for(let i = 0; i < n; i++) if(i % c.blankEvery === c.blankOffset && i < bare) out.push(i);
  if(!out.length && c.blankAtLeastOne) out.push(c.blankOffset);
  return out;
}
/* tex 산술 한 줄 → 수(못 읽으면 NaN). + − × ÷ · 괄호 · 거듭제곱 · \dfrac 만. 설명 글(\text)·기호는 지운다. */
function cpEval(tex){
  /* 설명 글: 괄호로 묶은 것(`(\text{어림 몫})`)과 맨 끝에 붙은 것만 지운다. 수 사이에 낀 말(`\text{홀수 }22\text{개의 합}`)이
     남으면 그 변은 수식이 아니다 — NaN */
  let s = String(tex)
    .replace(/\((?:[^()]*?)\\text\{[^}]*\}[^()]*\)/g, '').replace(/(?:\\[;,:! ]|\s)*\\text\{[^}]*\}\s*$/, '');
  if(/\\text/.test(s)) return NaN;
  s = s
    .replace(/\\left|\\right|\\displaystyle/g, '')
    .replace(/\\(?:quad|qquad|;|,|!|:| )/g, '').replace(/\s+/g, '');
  for(let g = 0; g < 6 && /\\d?frac\{/.test(s); g++) s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\\times|\\cdot/g, '*').replace(/\\div/g, '/').replace(/−/g, '-');
  if(!/^[\d.+\-*/()^]+$/.test(s)) return NaN;
  let i = 0;
  const peek = () => s[i];
  function num(){ const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if(!m) throw 0; i += m[0].length; return +m[0]; }
  function atom(){
    if(peek() === '('){ i++; const v = expr(); if(peek() !== ')') throw 0; i++; return v; }
    if(peek() === '-'){ i++; return -pow(); }
    return num();
  }
  function pow(){ const b = atom(); if(peek() === '^'){ i++; return Math.pow(b, pow()); } return b; }
  function term(){ let v = pow(); while(peek() === '*' || peek() === '/'){ const o = s[i++]; const r = pow(); v = o === '*' ? v * r : v / r; } return v; }
  function expr(){ let v = term(); while(peek() === '+' || peek() === '-'){ const o = s[i++]; const r = term(); v = o === '+' ? v + r : v - r; } return v; }
  try { const v = expr(); return i === s.length ? v : NaN; } catch(e){ return NaN; }
}
const cpNear = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/* 한 줄(□ 하나)이 x 에서 참인가 — 등호가 있으면 모든 변이 같아야, 없으면 사슬의 값(최종 답)과 같아야 */
function cpHolds(line, x, chainValue){
  const t = String(line).replace(/\\square/g, '(' + x + ')');
  const segs = t.split('=');
  if(segs.length < 2) return cpNear(cpEval(t), chainValue);
  const vals = segs.map(cpEval);
  return vals.every(v => cpNear(v, vals[0]));
}
/* 학습지에 찍히는 풀이 줄과 같은 줄(trainStepsOf 의 원천)을 값까지 채운 채로 */
function cpSourceLines(p){
  /* 칸에 찍히는 것과 같은 줄 — 어림 몫은 몫 ⋯ 나머지, 답 되풀이 줄은 뺀 것(trainTidySteps) */
  if(Array.isArray(p.steps) && p.steps.length) return trainTidySteps(p, p.steps.filter(x => x && x.tex));
  const norm = t => String(t).replace(/\\(?:quad|qquad|;|,|:| )|\s+/g, '');
  const q = norm(p.tex);
  /* 줄 첫머리 "=" · "⇒" 는 뗀다(칸이 "=" 를 따로 붙인다 — trainSolution 과 같은 규칙) */
  return (Array.isArray(p.solution) ? p.solution : []).filter(x => x && x.tex && !/\\text/.test(x.tex) && norm(x.tex) !== q)
    .map(x => Object.assign({}, x, { tex:String(x.tex).trim().replace(/^(?:=|\\Rightarrow)(?:\\[;,:! ]|\s)*/, '') }))
    .filter(x => x.tex && norm(x.tex) !== q);
}
function cpFill(tex, blank){
  if(!/\\square/.test(tex)) return String(tex);
  if(blank == null) return null;
  let k = 0, bad = false;
  const out = String(tex).replace(/\\square/g, () => {
    const v = Array.isArray(blank) ? blank[k++] : blank;
    if(v == null || typeof v === 'object' || !Number.isFinite(+v)) { bad = true; return ''; }
    return String(fmtAns(+v));
  });
  return bad ? null : out;
}
/* 줄 안의 정수 토큰(가릴 수 있는 수) — 소수의 일부·지수·첨자·\text·\overline 안은 뺀다.
   수 하나만 있는 변(계산 결과 `= 510`)의 수도 뺀다: 결과는 다음 줄에 다시 나와 빈칸이 보이게 된다.
   skipSeg(변 문자열) 이 참인 변(식 줄을 되풀이하는 변)의 수도 뺀다. */
function cpTokens(line, skipSeg){
  const s = String(line), out = [];
  const bounds = []; let from = 0;
  s.split('=').forEach(sg => { bounds.push([from, from + sg.length, sg]); from += sg.length + 1; });
  const lone = sg => /^\d+$/.test(String(sg).replace(/\((?:[^()]*?)\\text\{[^}]*\}[^()]*\)/g, '').replace(/\\text\{[^}]*\}/g, '')
    .replace(/\\(?:quad|qquad|;|,|!|:| )|\s+/g, ''));
  const re = /\d+(?:\.\d+)?/g; let m;
  while((m = re.exec(s))){
    const st = m.index, tok = m[0], en = st + tok.length;
    if(tok.indexOf('.') >= 0 || s[st-1] === '.' || s[en] === '.') continue;
    const pre = s.slice(Math.max(0, st - 2), st);
    if(/[\^_#]$/.test(pre) || pre === '^{' || pre === '_{') continue;
    const tx = s.lastIndexOf('\\text{', st); if(tx >= 0 && s.indexOf('}', tx) > st) continue;
    const ov = s.lastIndexOf('\\overline{', st); if(ov >= 0 && s.indexOf('}', ov) > st) continue;
    const seg = bounds.find(b => st >= b[0] && st < b[1]);
    if(!seg || lone(seg[2]) || (skipSeg && skipSeg(seg[2]))) continue;
    out.push({ st, en, v:+tok });
  }
  return out;
}
const NM_PROCESS_LOG = (window.NM_PROCESS_LOG = window.NM_PROCESS_LOG || []);
/* 식 줄에 찍을 것 — 원식(첫 변) = 최종 답. 답이 식 한가운데 □ 로 들어 있는 문항(ML25 `5+5+5 = 5×□ = 15`)은
   가운데 변을 빼고 첫 변 = 끝 변만 준다(가운데 변을 채워 찍으면 과정 빈칸의 답이 식 줄에 그대로 보인다).
   □ 가 첫 변에 있으면(DC6 `0.4 + 0.□ = 1`) 그 자리를 답으로 채운다. 분수 모양 답은 ansTex. */
function cpExprLine(p){
  const tex = String(p.tex || '');
  const segs = tex.split('=');
  const nSq = (tex.match(/\\square/g) || []).length;
  const nAns = Array.isArray(p.answer) ? p.answer.length : 1;
  /* 식이 둘 이상 나란한 문항(AD9 `13 + 10 = □,\ 13 + 11 = □`)은 빈칸을 모두 답으로 채운다 */
  if(/,/.test(tex)) return (nSq === nAns || !Array.isArray(p.answer)) ? cpFill(tex, p.answer) : null;
  if(segs.length >= 2 && !/\\square/.test(segs[0])){
    const last = segs[segs.length - 1];
    if(/^\s*\\square\s*$/.test(last)){
      /* 끝 변만 □. 식이 ⇒ 로 이어진 문항(DV15 `3 × 2 = 6 ⇒ 6 ÷ 2 = □`)은 그 앞이 전부 식이다.
         그냥 등호로 이어진 문항(ML25 `5+5+5 = 5×3 = □`)은 가운데 변이 풀이(힌트)라 첫 변만 준다. */
      const head = /\\Rightarrow|\\Leftrightarrow|;/.test(tex) ? tex.slice(0, tex.lastIndexOf('=')).trim() : segs[0].trim();
      if(/\\square/.test(head)) return null;
      const at = ansTex(p);
      if(at) return head + ' = ' + at;
      if(nAns !== 1) return null;
      return head + ' = ' + fmtAns(p.answer);
    }
    if(/\\square/.test(last)){ if(nSq !== nAns) return null; const f = cpFill(last, p.answer); return f == null ? null : segs[0].trim() + ' = ' + f.trim(); }
    return segs[0].trim() + ' = ' + last.trim();
  }
  if(nSq !== nAns && Array.isArray(p.answer)) return null;
  return cpFill(tex, p.answer);
}
/* 같은 말을 되풀이하는 줄인가 — 줄의 모든 변이 식 줄의 어느 변과 같으면(곱·합은 순서 무시) 그 줄은 과정이 아니다 */
function cpSig(seg){
  const t = String(seg).replace(/\\(?:quad|qquad|;|,|:|!| )|\s+|\\left|\\right/g, '');
  if(/^\(?[\d]+(?:\\times[\d]+)+\)?$/.test(t)) return 'x:' + t.replace(/[()]/g, '').split('\\times').sort().join(',');
  if(/^\(?[\d]+(?:\+[\d]+)+\)?$/.test(t)) return '+:' + t.replace(/[()]/g, '').split('+').sort().join(',');
  return t;
}
function cpRestates(line, expr){
  const es = new Set(String(expr).split('=').map(cpSig));
  return String(line).split('=').every(sg => es.has(cpSig(sg)));
}
/* 한 문항에서 과정 빈칸을 만든다 — 못 만들면 null(문항은 그대로) */
function cpBuild(p, conf){
  if(!p || p.word || p.graph || p.__ramp || p.__process || !p.tex) return null;
  const src = cpSourceLines(p);
  if(!src.length) return null;
  const lines = src.map(x => cpFill(x.tex, x.blank));
  if(lines.some(l => l == null)) return null;
  const expr = cpExprLine(p);
  if(expr == null) return null;
  const eSegs = expr.split('=');
  const finalShown = cpEval(eSegs[eSegs.length - 1]);     /* 사슬의 값 — 등호 없는 줄은 이 값과 같아야 한다 */
  const origNums = new Set((String(p.tex).match(/\d+/g) || []).map(Number));
  const chainBefore = li => { const set = new Set();
    src.slice(0, li).forEach(x => [].concat(x.blank == null ? [] : x.blank).forEach(v => { if(Number.isFinite(+v)) set.add(+v); })); return set; };
  const form = conf.blank === 'reverse' ? 'B' : 'A';
  const key = Math.min(conf.key || 0, lines.length - 1);
  const first = form === 'B' && conf.at != null && conf.at < lines.length ? conf.at : key;
  const order = [first, key].concat(lines.map((_, i) => i)).filter((v, i, a) => a.indexOf(v) === i);
  /* 꼴 B 불변(F4, at 없음)은 "양쪽에 똑같이 바꾼 수"(식에 없던 수)를 먼저 모든 줄에서 찾는다 — 마법 자리 줄의 그 수가
     다음 줄에 다시 나오면(SB12 `27 + 3`, `36 + 3`) 둘째 줄에서 가린다. 없을 때만 원래 순서로. */
  const passes = (form === 'B' && conf.at == null) ? ['intro', 'all'] : ['all'];
  for(const pass of passes)
  for(const li of order){
    if(cpRestates(lines[li], expr)) continue;
    const eSig = new Set(eSegs.map(cpSig));
    const toks = cpTokens(lines[li], sg => eSig.has(cpSig(sg))).reverse();   /* 뒤쪽 수부터 — 바꾼 수·돌려받는 수는 대개 뒤에 온다 */
    const chain = chainBefore(li);
    const intro = toks.filter(t => !origNums.has(t.v) && !chain.has(t.v));
    const free = toks.filter(t => !chain.has(t.v));
    const groups = pass === 'intro' ? [intro] : (form === 'B' && li === conf.at) ? [free, toks] : [intro, free, toks];
    const seen = new Set();
    for(const g of groups) for(const t of g){
      if(seen.has(t.st)) continue; seen.add(t.st);
      const v = t.v;
      if(!Number.isInteger(v) || v < 1 || cpNear(v, finalShown)) continue;
      /* 뒤 줄에 같은 수가 다시 나오면(`6/□` 다음 줄 `6/12`) 빈칸이 그대로 보인다 */
      if(lines.slice(li + 1).some(l => (String(l).match(/\d+(?:\.\d+)?/g) || []).some(x => +x === v))) continue;
      const cand = lines[li].slice(0, t.st) + '\\square' + lines[li].slice(t.en);
      /* 한 변이 □ 하나뿐이면(`□ = 1×5² + …`) 식 줄의 수를 옮겨 쓰는 것뿐이다 */
      if(cand.split('=').some(sg => /^\s*\\square\s*$/.test(sg))) continue;
      if(!cpHolds(cand, v, finalShown)) continue;
      /* 정수 하나로만 풀리는가 — 작은 수 몇 개와 v 둘레·몇 배 자리를 대 본다. □ 가 줄에 한 번만 나오고
         연산이 + − × ÷ · 거듭제곱뿐이라 0 이상에서 값이 한 방향으로만 변한다(곱하기 0 만 예외 — 그땐 v±1 에서도 참이라 걸린다).
         검사기(scripts/check-creative-process.js)는 0~400 전부와 v±50 을 따로 다시 대 본다. */
      const probe = [0, 1, 2, 3, 5, 10, 100, v * 2, Math.floor(v / 2), v * 10];
      [1, 2, 3, 10].forEach(d => probe.push(v - d, v + d));
      if(probe.some(x => x >= 0 && x !== v && cpHolds(cand, x, finalShown))) continue;
      return { form, value:v, line:li, expr, chain:lines.slice(), lines:lines.map((l, i) => i === li ? cand : l) };
    }
  }
  return null;
}
function applyProcessBlank(problems, item){
  if(!problems || !problems.length || !item || !item.creative || item.noTeach || item.role === 'application') return;
  const n = problems.length, want = processBlankIndexes(n);
  if(!want.length) return;
  const conf = cpOf(item.thread, item.level);
  const taken = new Set();
  want.forEach(w => {
    /* 정한 자리부터, 안 되면 가까운 자리(점선 문항·이미 쓴 자리 제외)로 — 회차의 빈칸 수는 줄이지 않는다 */
    /* 스스로 풀기(점선) 문항은 맨 나중 — 그것밖에 없으면 그 문항을 쓴다(빈칸 하나가 원장 요청이라 먼저다) */
    const near = [w];
    for(let d = 1; d < n; d++){ near.push(w - d, w + d); }
    const ok = i => i >= 0 && i < n && !taken.has(i) && !(want.indexOf(i) >= 0 && i !== w);
    const tryAt = near.filter(i => ok(i) && (i === w || !trainIsBare(problems[i], i, n)))
      .concat(near.filter(i => ok(i) && i !== w && trainIsBare(problems[i], i, n)));
    for(const i of tryAt){
      const p = problems[i], r = cpBuild(p, conf);
      if(!r) continue;
      p.__process = Object.assign({ fam:conf.fam, origAnswer:p.answer, origShape:p.answerShape || null, at:i, want:w }, r);
      p.answer = r.value;
      delete p.answerShape; delete p.answerNote;
      taken.add(i);
      return;
    }
    NM_PROCESS_LOG.push({ thread:item.thread, level:item.level, seed:item.seed, index:w, reason:'no usable magic step' });
    if(typeof console !== 'undefined') console.warn(`[exam] 과정 빈칸을 만들 줄이 없다: ${item.thread}@${item.level} (${w + 1})`);
  });
}
/* 창의 회차 색 힌트(§3-4) — (2)(5)…, 과정 빈칸 문항 제외, 초등 학교 급·어린 학년만, 분수·소수·수의 성질·기준수 가족 제외.
   덧뺄 place · 곱나눗 key · 짝 만들기/무지개 덧셈은 pair(짝 색). 결과는 p.__cpTint 에 남겨 w2CellHtml 이 칠한다. */
function applyTrainColor(problems, item){
  const c = cpCfg(), PV = window.NM_PLACE_COLOR;
  if(!c || !PV || !problems || !item || !item.creative || item.role === 'application' || !pvOn()) return;
  if(c.colorSchoolTiers && c.colorSchoolTiers.indexOf(item.schoolTier || 'elem') < 0) return;
  if((window.NM_MIDDLE_CONCEPTS || {})[item.thread]) return;
  const conf = cpOf(item.thread, item.level);
  if(conf.fam && c.noColorFamilies.indexOf(conf.fam) >= 0) return;
  problems.forEach((p, i) => {
    if(i % c.colorEvery !== c.colorOffset || p.__process || p.word || p.graph || !p.tex) return;
    const raw = String(p.tex).replace(/=\s*\\square\s*$/, '').trim();
    if(conf.fam && c.pairFamilies.indexOf(conf.fam) >= 0){
      const pairs = PV.pairsOf(raw, conf.fam === 'F7' ? 'ends' : 'sum', c.maxPairs);
      if(pairs.length){ p.__cpTint = { kind:'pair', pairs, key:conf.key || 0 }; return; }
    }
    const k = PV.kind(raw);
    if(k) p.__cpTint = { kind:k, key:conf.key || 0 };
  });
}

/* 산점도 축 이름(생성기 engine/threads/mid15.js 는 한국어 글로 준다) — 영어·중국어 판에서 옮긴다. */
const SCATTER_AXIS_L={'x 자료':['x data','x数据'],'y 자료':['y data','y数据'],'첫째 변량':['first variable','第一个变量'],'둘째 변량':['second variable','第二个变量']};
function scatterAxisLabel(t){ const v=SCATTER_AXIS_L[t]; return v?lk(t,v[0],v[1]):String(t||''); }
function drawingTableHtml(problem, solved){
  return `<table class="nm-draw-table"><tbody><tr><th>x</th>${problem.xValues.map(x=>`<td>${esc(String(x))}</td>`).join('')}</tr><tr><th>y</th>${problem.yValues.map(y=>`<td>${solved?esc(String(y)):'&nbsp;'}</td>`).join('')}</tr></tbody></table>`;
}
/* 그래프 그리기 쪽의 영어·중국어 글(data/graph-drawing.js text) — 한국어면 null(원래 한국어 자료를 그대로 쓴다). */
function drawingText(mode, variant){
  const l=examLang(),api=window.NM_GRAPH_DRAWING;
  return l==='ko'||!api||typeof api.text!=='function'?null:api.text(mode,variant,l);
}
function drawingAnswerKeyHtml(round){
  const pages=[];
  for(let start=0;start<round.problems.length;start+=6){
    const group=round.problems.slice(start,start+6);
    const tr=drawingText(group[0].mode,group[0].variant);
    pages.push(`<div class="nm-w2-page nm-draw-answer-page">${w2AnswerKeyHeadHtml(round.code)}<h4>${esc(round.thName)} · ${esc(lk('완성 그림과 비교','compare with the finished graph','与完成图对比'))}</h4><div class="nm-draw-rubric">${(tr?tr.rubric:group[0].rubric).map(x=>esc(x)).join('<br>')}</div><div class="nm-draw-key-grid">${group.map((p,i)=>`<div class="nm-draw-key-item"><div><b>${start+i+1}.</b> <span class="nm-w2-tex" data-tex="${esc(p.tex)}"></span></div>${drawingTableHtml(p,true)}${graphSvg(p.solutionGraph)}</div>`).join('')}</div><div class="nm-w2-foot"><span>${esc(lk('직접 그리기 · 표의 수와 점의 위치, 그래프 모양을 비교해요.','Draw it yourself · Compare the table values, the point positions and the shape of the graph.','动手画 · 对比表中的数、点的位置和图像的形状。'))}</span></div></div>`);
  }
  return pages.join('');
}
function renderDrawingRound(item, opts){
  const api=window.NM_GRAPH_DRAWING;
  if(!api) throw new Error('그래프 그리기 자료를 불러오지 못했습니다.');
  const count=item.count||opts.count||6;
  const problems=api.makeSet({mode:item.mode,variant:item.variant,count,seed:item.seed,exclude:opts.exclude});
  const tr=drawingText(item.mode,item.variant);
  const lesson=tr?Object.assign({},api.lesson(item.mode,item.variant),tr):api.lesson(item.mode,item.variant);
  const exampleKey=api.getProblemKey(lesson.example);
  const showLesson=!item.noTeach&&(!opts.exclude||!opts.exclude.has(exampleKey));
  if(showLesson&&opts.exclude) opts.exclude.add(exampleKey);
  const code=`DRAW-${item.mode}-${item.variant||'basic'}-${count}-${item.seed}`;
  const headItem=Object.assign({},item,{topicName:(tr?tr.title:item.topicName)||lesson.title,codeLabel:lk('직접 그리기','Draw it yourself','动手画'),subLabel:lk('연필·자 준비 · 표 → 점 → 그래프 · 완성 그림과 비교','Pencil and ruler · table → points → graph · compare with the finished graph','准备铅笔和尺子 · 表 → 点 → 图像 · 与完成图对比')});
  const pages=[];
  if(showLesson){
    pages.push(`<div class="nm-w2-page nm-draw-teaching">${w2HeadHtml(headItem,code,lk('개념','Concept','概念'),null,opts)}<div class="nm-draw-lesson"><h3>${esc(lk('왜 이렇게 그릴까요?','Why do we draw it this way?','为什么这样画？'))}</h3><p>${esc(lesson.why)}</p><ol>${lesson.steps.map(s=>`<li>${escEmph(s)}</li>`).join('')}</ol><p><b>${esc(lk('기억할 팁','Tip','记住'))}</b> ${esc(lesson.tip)}</p><p><b>${esc(lk('주의','Watch out','注意'))}</b> ${esc(lesson.caution)}</p><div class="nm-draw-example"><b>${esc(lk('방법을 보는 예시','Worked example','示范例题'))}</b><div class="nm-w2-tex" data-tex="${esc(lesson.example.tex)}"></div>${drawingTableHtml(lesson.example,true)}${graphSvg(lesson.example.solutionGraph)}</div></div><div class="nm-w2-foot"><span>${esc(code)} · ${esc(lk('예시를 본 뒤 다음 장은 스스로 그립니다.','After the example, draw the next page on your own.','看完例题后，下一页自己画。'))}</span></div></div>`);
  }
  const perPage=opts.middlePaper && ['l','xl'].includes(getFontSize()) ? 4 : 6;
  for(let start=0;start<problems.length;start+=perPage){
    pages.push(`<div class="nm-w2-page nm-draw-practice"${perPage === 4 ? ' data-middle-graph-rows="2"' : ''}>${w2HeadHtml(headItem,code,`${start/perPage+1}/${Math.ceil(count/perPage)}`,null,opts)}<div class="nm-w2-instr">${esc(lk('y값을 표에 쓰고 점을 찍은 뒤 그래프를 그리세요. 모눈 한 칸은 1입니다.','Write the y-values in the table, plot the points, then draw the graph. One grid square is 1.','把y值填进表格，标出各点后画出图像。每一小格是1。'))}</div><div class="nm-draw-grid">${problems.slice(start,start+perPage).map((p,i)=>`<div class="nm-w2-item nm-draw-item"${opts.middlePaper ? ` data-pen-ans='{"self":1}' data-nm-work="diagram"` : ''}><div class="nm-draw-title"><b${opts.middlePaper ? ' class="nm-w2-num"' : ''}>${start+i+1}.</b> <span class="nm-w2-tex" data-tex="${esc(p.tex)}"></span></div>${drawingTableHtml(p,false)}${graphSvg(p.graph)}</div>`).join('')}</div><div class="nm-w2-foot"><span>${esc(code)} · ${esc(lk('직접 그리기 / 완성 그림과 비교','Draw it yourself / compare with the finished graph','动手画 / 与完成图对比'))}</span></div></div>`);
  }
  return {html:pages.join(''),problems,code,thName:headItem.topicName,thread:item.thread,level:item.level,drawing:true,guidedProblems:[],pageSizes:[...(showLesson?[0]:[]),...Array.from({length:Math.ceil(count/perPage)},(_,i)=>Math.min(perPage,count-i*perPage))]};
}
/* Use the same SVG source as the questions: no platform-dependent numeral glyphs. */
function ancientNumberIntroHtml(item,code,opts){
  const art=window.NM_ANCIENT;
  const systems=[['maya',lk('마야','Maya','玛雅'),lk('점과 막대','Dots and bars','点和横线')],['egypt',lk('이집트','Egypt','埃及'),lk('막대','Strokes','竖线')],['mesopotamia',lk('메소포타미아','Mesopotamia','美索不达米亚'),lk('못 모양','Wedge shapes','楔形')],['roman',lk('로마','Rome','罗马'),lk('I와 V','I and V','I和V')]];
  const table=`<table class="nm-ancient-key"><thead><tr><th scope="col">${esc(lk('지금 쓰는 숫자','Our numerals','现在的数字'))}</th>${[1,2,3,4,5].map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${systems.map(([sys,name,kind])=>`<tr><th scope="row">${esc(name)}<small>${esc(kind)}</small></th>${[1,2,3,4,5].map(n=>`<td>${art.glyph(sys,n)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const head={...item,topicName:lk('고대의 숫자 · 읽는 방법','Ancient numbers · How to read','古代数字·读法')};
  return `<div id="nm-ancient-intro-${opts.roundNo||1}" class="nm-w2-page nm-ancient-intro">${w2HeadHtml(head,code,lk('먼저 읽어요','Read first','先读一读'),null,{roundNo:opts.roundNo,name:opts.name,first:true})}<div class="nm-ancient-lesson"><header><h2>${esc(lk('옛날 숫자를 읽어 봐요','Let’s read ancient numbers','读一读古代数字'))}</h2><p>${esc(lk('우리가 3이라고 쓰는 수를, 옛날에는 이런 모양으로도 나타냈어요.','People also used shapes like these for the numbers we write today.','我们现在写的数字，古人也用这些形状来表示。'))}</p></header>${table}<section class="nm-ancient-demo"><h3>${esc(lk('① 모양이 달라도 같은 수예요','1. Different shapes, the same number','① 样子不同，数量一样'))}</h3><div class="nm-ancient-same">${art.glyph('maya',3)}<span>=</span><b>3</b><span>=</span>${art.glyph('egypt',3)}</div><p>${esc(lk('점 세 개도, 막대 세 개도 3이에요. 표에서 같은 수를 찾아 선으로 이어요.','Three dots and three strokes both mean 3. Use the table to match equal numbers.','三个点、三根竖线都表示3。看表，把相同的数连起来。'))}</p></section><aside class="nm-ancient-roman"><p>${lk('로마 숫자 <b>I는 1</b>, <b>V는 5</b>예요. <b>IV는 4</b>예요.','In Roman numerals, <b>I is 1</b>, <b>V is 5</b>, and <b>IV is 4</b>.','罗马数字中，<b>I是1</b>，<b>V是5</b>，<b>IV是4</b>。')}</p><p>${esc(lk('I가 V 앞에 오면, 5보다 1 작은 수를 나타내요.','I before V means one less than five.','I在V前面，表示比5少1。'))}</p></aside><p>${esc(lk('처음에는 1부터 5까지 살펴봐요. 표를 보면서 풀어도 좋아요.','Start with 1 to 5. You may look at this table while you work.','先认识1到5。做题时也可以看这张表。'))}</p></div><div class="nm-w2-foot"><span class="nm-w2-foot-code">NOTE-NL29</span></div></div>`;
}
function renderRoundPages(item, opts){
  opts=opts||{};
  const local=Object.assign({},opts,{exclude:new Set(opts.exclude||[])});
  const oldYoung=W2_YOUNG;let result;
  try{result=withC0(item.c0,()=>withCompactHighPrint(item.compactHigh,()=>withPacingPrint(item.pacing,()=>renderRoundPagesBody(item,local))));}finally{W2_YOUNG=oldYoung;}
  result.uniqueKeys=Array.from(local.exclude);
  if(opts.exclude) result.uniqueKeys.forEach(key=>opts.exclude.add(key));
  return result;
}
function renderRoundPagesBody(item, opts){
  W2_TIER = schoolTierOf(item);
  opts = opts || {};
  if(item.kind==='drawing') return renderDrawingRound(item,opts);
  /* 풀이형은 한 문항이 한 쪽의 1/4을 먹는다 — 요청한 문항 수를 그대로 쓰면
     한 회차가 다섯 쪽이 되고 주간 학습지가 스물아홉 쪽이 된다(첫 시안이 그랬다).
     선택한 문항 수를 3으로 나눠(최소 3) 회차당 두 쪽 안쪽으로 맞춘다. */
  const rawCount = opts.count || 20;
  const count = getSolveMode() && !item.pacing ? Math.max(3, Math.round(rawCount / 3)) : rawCount;
  const numericSeed = NM_RNG.hashSeed(item.seed);
  let problems = buildProblems(item.thread, item.level, count, numericSeed, item.overrides, item.threadMix, opts.exclude);
  item.overrides=problems.resolvedOverrides;
  applyWordProblems(problems, item.wordType, numericSeed);
  if(BOND_THREADS[item.thread]) problems.forEach(p => { p.__bond = true; });
  /* 예시·따라풀기가 피할 채점 문항 키는 "기본" 문항(덮어쓰기 전)에서 만든다(2026-09-06) — 편집기에서
     문항 하나를 바꿔도 예시·따라풀기가 따라 바뀌지 않아야 한다("그 문항만 바뀐다", 2026-09-05). */
  const baseProblems = item.overrides ? buildProblems(item.thread, item.level, count, numericSeed, null, item.threadMix) : problems;
  const exclude = new Set([...(opts.exclude||[]),...baseProblems.map(problemKey),...problems.map(problemKey)]);
  const teachingStart=new Set(exclude);
  /* baseCode(문항 덮어쓰기 반영 전)는 ★예시·따라풀기(기본 시드)의 씨앗으로만 쓴다 —
     한 문항을 편집기에서 바꿔도 code가 바뀌어 예시·따라풀기까지 같이 바뀌면
     "그 문항만 바뀐다"는 편집기의 전제가 깨진다(2026-09-05). 실제 회차 코드
     (헤더·정답지·?ws= 되돌리기용)는 overrides/guideSeed까지 실은 code다. */
  const baseCode = NM_EXAM.worksheetCode({thread:item.thread, level:item.level, count, seed:item.seed});
  /* 묶음 학습지는 장 전체의 밴드로 다시 짤 수 있게 opts.band 를 받는다(renderMixedSheetBody) */
  const band = opts.band || printAgeBand(item, problems);
  const young = band === 'young';
  W2_YOUNG = !!item.writeBig;
  // EP1 asks for a single value. Keep the worked method with the example,
  // and render the learner's own box through the numeric grading path.
  const layout = classifyRoundLayout(problems, item.thread, young, !!item.creative && item.thread!=='EP1');
  // 약수·배수 문장제는 맥락 두 줄과 풀이칸이 필요하다. 첫 쪽의 예시·따라 풀기 아래에는 두 문항만 둔다.
  if(['WP11','WP12','WP13','WP14','WP15'].includes(item.thread))Object.assign(layout,{cols:1,rows:4,perPage:4,firstRows:2,pitch:62});
  if(['EP1','HP1'].includes(item.thread) && !['solve','train','visual','word'].includes(layout.type)){
    const wide=['l','xl'].includes(getFontSize()) && [48,70].includes(item.level);
    const rows=[48,70].includes(item.level) ? 4 : 5;
    const cols=wide ? 1 : 2;
    Object.assign(layout,{type:'long',cols,rows,perPage:rows*cols,firstRows:1,pitch:rows===4?53:42});
  }
  if(item.thread==='NS3'&&!item.c0)Object.assign(layout,{cols:2,rows:3,perPage:6,firstRows:0,pitch:74});
  if(problems.some(p=>p.numline))Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:1,pitch:100});
  // Each path needs room for explicit endpoint words, arrows and a written total.
  if(item.thread==='NL59'||item.thread==='DC3')Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:0,pitch:100});
  const wideDecimal=problems.some(p=>p.divBox&&p.divBox.dec&&String(p.divBox.dec.aStr).replace('.','').length+(p.divBox.dec.zeros||0)>=6);
  if(item.thread==='DC3'&&(wideDecimal||['l','xl'].includes(getFontSize())))Object.assign(layout,{cols:1,rows:3,perPage:3,firstRows:0,pitch:74});
  if(item.thread==='DC3'&&wideDecimal)Object.assign(layout,{cols:1,rows:2,perPage:2,firstRows:0,pitch:110});
  // Joining concrete groups needs room for both the pictures and the number model.
  if(problems.some(p=>p.widget==='numberBond'&&p.dir==='join'))Object.assign(layout,{cols:2,rows:3,perPage:6,firstRows:0,pitch:74});
  if(problems.some(p=>p.widget==='numberBond'&&p.dir==='split'))Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:0,pitch:100});
  if(item.c0&&problems.some(p=>/g13Count|mysteryBox|storyFill|pairUp|bondNum|overlapSum|gridSum|crossPlace|pyramid|treeFill|vertexSum|shapeEq|ruleTable|numberBond|tapMake|Paint|paint|split|Split|Group|group|match|Match|Rep|dotToDot/.test(p.widget||''))){
    Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:0,pitch:100});
  }
  if(item.c0&&item.thread==='NS2')Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:0,pitch:100});
  // Six large answer slots and multi-row candle plates need the full writing width.
  if(item.c0&&problems.some(p=>(p.widget==='g13Order'||p.widget==='numberTrain')))Object.assign(layout,{cols:1,rows:3,perPage:3,firstRows:0,pitch:74});
  // 유아 G1-10~12호(NL47~NL56)는 쓰는 칸이 19mm라(2026-11-22) 한 쪽 세 줄이면 칸을 넘친다 — 두 줄로
  if(item.c0&&/^NL(4[7-9]|5[0-6])$/.test(item.thread)&&layout.type==='visual'&&layout.rows>2)Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:Math.min(layout.firstRows||0,1),pitch:100});
  if(item.c0&&problems.some(p=>p.widget==='gridSum'||p.widget==='splitDraw'&&p.skin==='cake'||p.widget==='numberBond'&&/무당벌레/.test(p.prompt?.ko||'')))Object.assign(layout,{cols:1,rows:2,perPage:2,firstRows:0,pitch:110});
  const middleSix = !!(window.NM_MIDDLE_CONCEPTS || {})[item.thread] && ['visual','word'].includes(layout.type);
  if(middleSix || (item.pacing && ['visual','word'].includes(layout.type))){
    // 원문/정답/모눈 비율은 유지하고, 그래프·문장제의 연습 지면은 2열×3행으로.
    Object.assign(layout,{cols:2,rows:3,perPage:6,firstRows:3,pitch:74});
    if(problems.some(p=>p.graph?.kind==='numberline'))Object.assign(layout,{cols:1,rows:6,perPage:6,pitch:37});
  }
  if(['middle-4','middle-5'].includes(opts.middlePaper) && item.thread==='MD75' && item.level===2 && layout.type==='visual' && getFontSize()==='xl'){
    Object.assign(layout,{cols:2,rows:2,perPage:4,firstRows:1,pitch:100});
  }
  // 간격만 넓힌다. 기존 판정 type은 정렬/부분 빈칸/그림 표시의 계약이므로 바꾸지 않는다.
  if(((window.NM_MIDDLE_CONCEPTS || {})[item.thread] || item.pacing) && !['solve','train','visual'].includes(layout.type)){
    Object.assign(layout,layout.type==='word'
      ? {cols:2,rows:3,perPage:6,pitch:74}
      : {cols:2,rows:5,perPage:10,pitch:42});
  }
  // 대표값·사분위수 자료열은 여러 두 자리 수와 질문을 한 수식으로 읽는다. 일반 중등식의
  // 2열 칸(약 351px)에 넣고 글자만 줄이면 자료 순서와 빈칸이 흐려지므로 MD84·MD86의
  // 비도표 계산 문항은 온전한 글자 크기의 1열×6행으로 둔다. 한 쪽 최소 6문항도 지킨다.
  if((['MD84','MD86'].includes(item.thread)||(item.compactHigh&&item.thread==='MD78'))&&!['solve','train','visual','word'].includes(layout.type)){
    Object.assign(layout,{cols:1,rows:6,perPage:6,firstRows:3,pitch:39});
  }
  // Wide choices and prime-factor answer boxes need a wider/taller writing grid.
  if(!['solve','train','word'].includes(layout.type)){
    const xl=getFontSize()==='xl';
    if((item.thread==='DV8'&&item.level===4)||((xl || !window.NM_ORIGINAL_ANSWER_BOXES)&&item.thread==='MD78'&&item.level===4))
      Object.assign(layout,{cols:1,rows:6,perPage:6,firstRows:2,pitch:39});
    if(item.thread==='DV8'&&[6,7].includes(item.level))
      Object.assign(layout,{cols:2,rows:4,perPage:8,firstRows:1,pitch:55});
    if(xl && !window.NM_ORIGINAL_ANSWER_BOXES && item.thread==='MD124' && item.level===3)
      Object.assign(layout,{cols:1,rows:4,perPage:4,firstRows:1,pitch:53});
    if(xl&&item.thread==='MD85'&&item.level===3)
      Object.assign(layout,{cols:2,rows:3,perPage:6,firstRows:0,pitch:74});
  }
  // 유리화는 분자/분모 쓰기 상자가 두 층이다. 짧은 문자열 길이만으로 높이를 판정하지 않는다.
  if(item.thread==='MD83'&&item.level===5&&!['solve','train','word'].includes(layout.type)){
    Object.assign(layout,getFontSize()==='xl'?{cols:2,rows:2,perPage:4,pitch:100}:{cols:2,rows:5,perPage:10,pitch:40});
  }
  // MD58 L3은 분자·분모 쓰기 상자가 두 층인 유리화 극한이다. 문자열 길이 판정으로
  // 7행을 잡으면 일부 시드가 칸보다 5px 높다. 최대 6행으로 두되 2열을 유지해
  // 한 쪽 12문항과 최소 6문항 규칙을 함께 지킨다(18·24문항 실측, 2026-09-26).
  if(item.thread==='MD58'&&item.level===3&&!['solve','train','word','visual'].includes(layout.type)){
    Object.assign(layout,{cols:2,rows:6,perPage:12,firstRows:3,pitch:42});
  }
  // MD156 L2 (monotonicity) and MD159 L2 (integral limits) combine a
  // multiline condition with tall math. Eight rows overlap in C72/C73.
  if(['MD156','MD159'].includes(item.thread)&&item.level===2&&layout.type==='long'){
    Object.assign(layout,{cols:1,rows:6,perPage:6,firstRows:3,pitch:39});
  }
  /* 장마다 줄 수를 **잰 높이**로 줄인다(2026-09-25, data/print-head.js — scripts/build-print-head.js).
     판정별 고정표의 줄 수가 그 레벨 문항의 실제 높이보다 많으면 1fr 로 나눈 줄이 내용보다 낮아져
     문항이 겹쳐 찍혔다(가득 찬 장: ML2·ML8·MD25 등). 한 줄 높이는 글자 크기만큼 커진다고 본다. */
  const measuredLevel = item.thread==='MD66' && item.level===8 ? 4 : item.level;
  const headRow = (window.NM_PRINT_HEAD || {})[item.thread + '@' + measuredLevel];
  /* 여러 회차를 묶는 학습지(주간 봉투·편집기)는 글씨 크기 밴드를 장 전체(첫 항목 + 모든 문항)로 정한다 —
     회차 하나로 고른 밴드와 다를 수 있어(C4: 회차는 mid, 장은 young 큰 글씨) 세 밴드 중 가장 좁은 값을 쓴다. */
  const worstBand = row => { const v = (row || []).filter(Boolean); if(!v.length) return null;
    const lo = i => { const a = v.map(x => x[i]).filter(x => x != null); return a.length ? Math.min(...a) : null; };
    const hi = i => { const a = v.map(x => x[i]).filter(x => x != null); return a.length ? Math.max(...a) : null; };
    return [lo(0), hi(1), hi(2), lo(3), lo(4), hi(5), lo(6), hi(7), hi(8), lo(9)]; };
  const headBand = headRow && (opts.mixed && !opts.band ? worstBand(headRow)
    : (headRow[{ young:0, mid:1, senior:2 }[band]] || headRow.find(Boolean)));
  const fsR = ({ s:0.88, m:1, l:1.16, xl:1.34 })[getFontSize()] || 1;
  /* 잰 값은 한 시드의 최댓값 — 다른 시드의 더 긴 문항을 위해 3mm 여유 */
  /* 여러 유형을 섞은 회차(단계 점검 threadMix)는 칸 높이를 섞인 유형 중 가장 큰 것으로 — 첫 유형 값만 쓰면
     더 긴 유형의 문항이 칸을 넘었다(C21 DV20 점검 +10mm, C3 NS1 점검 +4mm). */
  const mixNeed = Math.max(0, ...(item.threadMix || []).map(m => {
    const row = (window.NM_PRINT_HEAD || {})[m.t + '@' + (m.lv || 1)]; if(!row) return 0;
    const b = row[{ young:0, mid:1, senior:2 }[band]] || worstBand(row);
    return b && b[2] || 0; }));
  /* 문장제가 섞인 회차는 문장 카드 높이(NM_PRINT_WORD — 같은 유형의 wordType 'all' 을 잰 값)도 본다.
     식 한 줄 높이로 칸을 짜면 카드가 칸을 넘었다(1.5배 학습량 C2 NS5 L1 young: 식 12.7mm, 카드 37mm). */
  const wordRow = problems.some(p => p.word) ? (window.NM_PRINT_WORD || {})[item.thread + '@' + item.level] : null;
  const wordNeed = wordRow ? (wordRow[{ young:0, mid:1, senior:2 }[band]] || (opts.mixed && !opts.band ? Math.max(...wordRow.filter(x => x != null)) : 0) || 0) : 0;
  const middle = opts.middlePaper && window.NM_MIDDLE_PAPER;
  const work = middle ? new Map(problems.map(p => [p,middle.work(p,layout.type,pickL(p.word) || '')])) : null;
  const profiles = work ? [...work.values()] : [];
  const writeRows = profiles.includes('long') ? 3 : profiles.includes('steps') ? 2 : 0;
  const compactWork = profiles.length > 0 && profiles.every(p => p === 'short') &&
    layout.cols === 2 && ['short','medium'].includes(layout.type);
  if(compactWork){
    const rows = layout.type === 'short' ? 8 : 6;
    Object.assign(layout,{rows,perPage:rows*2,pitch:layout.type === 'short' ? 23 : 28});
  }
  if(writeRows && layout.type === 'word'){
    const rows = writeRows === 3 || ['l','xl'].includes(getFontSize()) ? 2 : 3;
    Object.assign(layout,{rows,perPage:rows*layout.cols,firstRows:Math.min(layout.firstRows,rows),pitch:rows === 2 ? 100 : 74});
  }
  // Two stacked integer boxes take more height than the old single fraction box.
  // A one-column data exercise also needs its full two writing lines.
  if(writeRows && (item.thread === 'MD9' || layout.cols === 1) &&
       !['train','solve','visual','word'].includes(layout.type)){
    const large = ['l','xl'].includes(getFontSize());
    const tallArray = large && problems.some(p => String(p.tex || '').includes('\\begin{array}'));
    const maxRows = tallArray ? 3 : item.thread === 'MD9' ? (large ? 3 : 4) : (large ? 4 : 5);
    layout.rows = Math.min(layout.rows,maxRows);
    layout.perPage = layout.rows * layout.cols;
    layout.firstRows = Math.min(layout.firstRows,layout.rows);
  }
  const minBody = Math.max(headBand?.[2] || 0, mixNeed, wordNeed);
  const rowNeed = writeRows ? (minBody || (layout.type === 'word' ? 42 : 20)) * fsR + 7 + writeRows * 7
    : headBand && minBody ? minBody * fsR + 3 : 0;
  const midPage = !!(window.NM_MIDDLE_CONCEPTS || {})[item.thread] || !!item.pacing;
  /* A new level can initially put every practice item on the first page, so the
     measuring pass has no later full-page grid and [3] is null. Still cap rows
     by the A4 body; do not skip the height limit in that bootstrap state. */
  const fullPageAvail = headBand && headBand[3] != null ? headBand[3] : 235;
  if(rowNeed && layout.type !== 'train'){
    const fit = Math.max(1, Math.floor(fullPageAvail / rowNeed));
    /* 중등 연습 면은 한 쪽 6문항 이상(GPT 지면 규칙, 중등 검사기들이 본다) — 그 밑으로는 줄이지 않는다.
       초등 문장제 카드(WP)는 원래 한 쪽 4~6장으로 설계됐고, 6장을 억지로 넣으면 글이 잘린다 — 잰 높이를 따른다. */
    const minRows = midPage && !writeRows ? Math.ceil(Math.min(6, layout.perPage) / layout.cols) : 1;
    if(fit < layout.rows){ layout.rows = Math.max(fit, minRows); layout.perPage = layout.rows * layout.cols; }
  }
  problems = sortRoundProblems(problems, layout.type);
  applyPartialBlanks(problems, layout.type, item);
  /* 독셈(Training Course)만 — 과정 빈칸 한 문항 + 색 힌트(2026-09-26, data/creative-process.js) */
  if(layout.type === 'train' && !getSolveMode()){
    applyProcessBlank(problems, item);
    applyTrainColor(problems, item);
  }

  /* 램프가 있으면 예시는 한 단계 위 레벨로 — 개념 문장이 설명하는 기술(받아내림 등)을
     예시가 실제로 보여 주도록. */
  const rampN = problems.filter(p => p.__ramp).length;
  const exLevel = rampN ? (rampLevelFor(item.thread, item.level) || item.level) : item.level;
  /* 문장제만인 회차(wordType 'all', 2026-09-06)는 드릴 회차의 개념·예시·따라풀기(같은 세션 첫 회차에
     이미 찍힌 자릿값 단계)를 되풀이하지 않고, 말→식→답을 보여 주는 예시 하나만 싣는다.
     따라풀기가 없으니 정답지의 (가)(나)(다)도 없다(w2GuidedAnswerKeyHtml 이 빈 배열을 받는다). */
  const wordOnly = item.wordType === 'all' && layout.type === 'word';
  /* 점검 회차는 가르치지 않는다(2026-09-16) — 개념 설명·★예시·따라풀기를 얹으면
     푸는 법을 옆에 펴 놓고 실력을 재는 꼴이 된다. 문항만 낸다. */
  const noTeach = !!item.noTeach;
  const ancientLesson = !noTeach && !item.skipConcept && item.thread==='NL29' && item.level<=2 && !!window.NM_ANCIENT;
  /* 그림·조작 문항만인 회차(수의 나라 NL — tex도 이야기도 없다)는 예시·따라풀기를 뺀다(2026-09-19).
     두 틀은 "완성된 식 + 풀이 사슬"을 전제해서, 식이 없으면 예시가 " = 4", 따라풀기가
     "(가) = ____"로 빈 채 찍혔다(과정 0 첫 학습지에서 발견). 개념 패널은 그대로 둔다. */
  const pictureOnly = !noTeach && problems.length > 0 && problems.every(p => !p.tex && !p.word);
  /* 그래프 예시와 따라풀기에도 실제 문항의 p.graph를 보존한다.
     풀이를 새로 그려 정답을 노출하는 것이 아니라 문제의 주어진 그림을 재사용한다. */
  const graphRound = !noTeach && problems.length > 0 && problems.some(p => p.graph);
  /* 개념·예시·따라풀기는 첫 장 필수(토글 없음, v2.1 build 1). exclude 집합: 채점 문항 → 예시 → (가)(나)(다)
     순으로 더해 가며 서로 겹치지 않게. 램프가 있으면 (다)만 램프 레벨로(예시와 같은 기술). */
  /* 풀이형에서는 참고 학습지처럼 맨 위에 한 줄짜리 공부 전략 띠를 올린다.
     그 띠가 개념 문장을 쓰면 개념 패널에서는 그 문장을 뺀다(중복 방지). */
  const middleLesson = examLang() === 'ko' && !!(window.NM_MIDDLE_CONCEPTS || {})[item.thread];
  const strategyHtml = !noTeach && !middleLesson && !(item.role==='strategy'&&item.levelOnly) && getSolveMode()
    ? w2StrategyBandHtml(item.thread, item.level) : '';
  const conceptHtml = (wordOnly || noTeach || item.skipConcept || ancientLesson) ? ''
    : w2ConceptPanelHtml(item.thread, item.level, {c0:item.c0,rampN:/^NL\d+$/.test(item.thread)?0:rampN, skipSentence: !!strategyHtml,levelOnly:item.levelOnly,levelConcept:item.levelConcept,levelTitle:item.levelTitle,strategyLabel:item.strategyLabel});
  const exampleMeta={};
  const pictureWorked = pictureOnly && !opts.suppressPictureWorked && hasPaperPictureExample(item.thread);
  const exampleExclude=pictureWorked?new Set([...(opts.pictureTeachingKeys||[]),...exclude]):exclude;
  const exampleHtml = (noTeach || (pictureOnly&&!pictureWorked)) ? ''
    : wordOnly ? w2WordExampleHtml(item.thread, item.level, baseCode, exclude, young, item.exampleSkip, exampleMeta)
    : w2ExampleHtml(item.thread, item.thread==='NL59'?1:exLevel, baseCode, exampleExclude, young, item.exampleSkip, exampleMeta);
  if(pictureWorked&&exampleMeta.key&&opts.pictureTeachingKeys)opts.pictureTeachingKeys.add(exampleMeta.key);
  const guided = (wordOnly || noTeach || pictureOnly || item.pacing) ? {html:'', problems:[]}
    : w2GuidedHtml(item.thread, item.level, baseCode, item.guideSeed, exclude,
        rampN ? [item.level, item.level, exLevel] : null, young, item.guideSkips);
  item.exampleSkip=exampleHtml?(exampleMeta.skip||0):null;
  item.guideSkips=guided.problems&&guided.problems.length?guided.skips:null;
  const code = NM_EXAM.worksheetCode({thread:item.thread, level:item.level, count, seed:item.seed,
    overrides:item.overrides, guideSeed:item.guideSeed,exampleSkip:item.exampleSkip,guideSkips:item.guideSkips});
  /* 잰 머리(개념·예시·따라 풀기) 높이가 한 장을 넘으면 따라 풀기를 제 장으로 뗀다(2026-09-25) — 저학년 큰 글씨·
     고등 긴 개념에서 문항 없는 첫 장이 종이보다 길었다(MD19 L6 473mm, 주간 학습지 36쪽). */
  // Head measurements predate the illustrated strips and the paired reasoning rows.
  const teachingExtraMm = conceptHtml.includes('class="nm-elem-model"') ? 29 :
    conceptHtml.includes('class="nm-mid-worked"') ? 12 : 0;
  const headTooTall = !!(headBand && headBand[1] != null && headBand[1] * fsR + teachingExtraMm > 250);
  const editorialExamplePage=opts.editorialC4&&examLang()==='ko'&&item.thread==='ML1'&&item.level===1&&['l','xl'].includes(getFontSize());
  let separateGuide = (item.thread==='FR2' || (item.c0&&item.thread==='AD1') || middleLesson || (!!(window.NM_MIDDLE_CONCEPTS||{})[item.thread]&&getFontSize()==='xl') || (item.thread==='ML9'&&getFontSize()==='xl') || editorialExamplePage || graphRound || problems.some(p=>p.base10||p.numline)||BOND_THREADS[item.thread]||problems.some(p=>p.scene)&&['l','xl'].includes(getFontSize()) || headTooTall || (item.thread==='MD83' && item.level===5)) && !!guided.html;
  const otherGuideSplit = (item.thread==='FR2' || (item.c0&&item.thread==='AD1') || (!!(window.NM_MIDDLE_CONCEPTS||{})[item.thread]&&getFontSize()==='xl') || (item.thread==='ML9'&&getFontSize()==='xl') || editorialExamplePage || graphRound || problems.some(p=>p.base10||p.numline)||BOND_THREADS[item.thread]||problems.some(p=>p.scene)&&['l','xl'].includes(getFontSize()) || (headTooTall && !middleLesson) || (item.thread==='MD83' && item.level===5));
  const separateExample=(editorialExamplePage||(['MD15','MD65'].includes(item.thread)&&item.level===5&&getFontSize()==='xl'))&&separateGuide;
  let guidePages = separateGuide ? (guided.pages || [guided.html]).slice() : [];
  if(separateExample)guidePages[0]=exampleHtml+guidePages[0];

  /* 첫 장 용량(2026-09-06) — 판정별 고정표 layout.firstRows(classifyRoundLayout 주석). 개념 패널이
     유난히 길면(글자 수로만 본다 — 문자열 렌더러라 실측이 없다) 예전 규칙 ceil(rows/2)로 물러선다.
     문장제만인 회차는 머리 묶음이 예시 하나뿐이라 한 장 용량 그대로(6문항이 한 장에). */
  const conceptLen = stripConceptTags(conceptHtml).replace(/\s+/g,'').length;
  /* 이야기·뜻 그림이 붙는 머리(DV12·13: 예시와 따라풀기에 이야기 한 줄과 점 그림)는 한 줄 더 먹는다
     — 그대로 두면 첫 장이 넘쳐 개념 패널이 눌린다(2026-09-17). */
  const tallHead = !(wordOnly || noTeach) && problems.some(p => p.word && p.array && p.meaning);
  /* 긴 개념 패널의 옛 규칙(ceil(rows/2))이 판정별 firstRows보다 커지면 안 된다 — 5행 배치에서
     3행이 되어 첫 장이 넘쳤다(2026-09-17). 둘 중 작은 쪽. */
  const baseFirst = (conceptLen > 330) ? Math.max(1, Math.min(layout.firstRows || layout.rows, Math.ceil(layout.rows / 2)))
    : Math.max(1, Math.min(layout.rows, layout.firstRows || Math.ceil(layout.rows / 2)));
  /* 그림 머리는 첫 장을 통째로 쓴다(firstRows 0) — 한 줄만 남겨도 칸이 눌려 답 줄이 잘렸다(측정). */
  /* 중등 개념 지면(2026-09-25, GPT 검수 "개념 전용 페이지의 큰 공백을 없애고 같은 페이지에 연습 6문항") —
     개념·예시 아래가 A4 의 절반 넘게(중앙값 130mm) 비었다. 식 문항은 그 자리에 연습 6문항을 싣는다
     (남은 높이를 1fr 로 나눠 쓴다). 문장제·그래프(visual/word)는 한 줄에 75mm 안팎이 필요해 6문항이
     들어가지 않으므로 전처럼 다음 장부터 — 억지로 넣으면 칸이 잘린다. 따라풀기 장은 그 뒤에 온다. */
  const midFirstSix = (middleLesson || item.pacing) && !noTeach && !wordOnly
    && !['word','visual','solve','train'].includes(layout.type) && problems.length >= 6
    /* 한 열 배치(MD84·MD86 자료열 1열×6행)는 6문항이면 6행이라 첫 장 남은 높이에 들어가지 않는다 */
    && layout.cols >= 2
    /* 여러 줄로 세운 식(\\ 줄바꿈 둘 이상 — MD85·MD86 자료 비교 등)은 한 칸에 30mm 넘게 필요하다 */
    && !problems.some(p => (String(p.tex || '').match(/\\\\/g) || []).length >= 2);
  let firstRows = (wordOnly || noTeach) ? layout.rows
    : midFirstSix ? Math.ceil(6 / layout.cols)
    : item.pacing ? 0
    : (tallHead || separateGuide) ? 0
    : problems.some(p=>/^[\d,]+에서 .+의 자리 숫자 = \\square$/.test(p.tex||'')) ? 0
    // 저학년 세로셈은 개념·예시·쓰기 상자까지 한 장에 넣으면 연습 답 칸이 잘린다.
    // 설명을 한 장에 완결하고 채점 문항은 다음 장의 넉넉한 필산 격자에서 시작한다.
    : (young && layout.type === 'vertical') ? 0
    // 소수의 짝꿍: 따라풀기의 세로 분수/쓰기 상자가 높다. 뒤 문항을 다음 장으로
    // 넘겨 손으로 쓰는 높이를 지킨다(10/20/30문항 모두 같은 분할 규칙).
    : item.thread === 'DC6' ? Math.min(baseFirst, 2)
    : item.thread === 'MD83' ? Math.min(baseFirst, 4)
    // 합성함수 L3: 따라풀기(주기 찾기 표)가 길어 첫 장 셋째 줄이 4px 모자랐다(C57 복습, 2026-10-05). 첫 장은 두 줄.
    : (item.thread === 'MD128' && item.level === 3) ? Math.min(baseFirst, 2) : baseFirst;
  /* 첫 장 줄 수를 **잰 높이**로 한 번 더 줄인다(2026-09-25). 판정별 고정표는 머리(개념·기억 고리·예시·
     따라 풀기) 높이를 모른다 — 머리가 긴 레벨은 남은 높이를 1fr 로 나눠 받은 줄이 내용보다 낮아져
     문항이 겹쳐 찍혔다(main 20문항 기준 312개 레벨, C29 DV8 L1 A4 에서 눈으로 확인).
     data/print-head.js(scripts/build-print-head.js 가 잰 값) = 밴드별 [쓸 수 있는 높이, 머리 높이] mm.
     글자 크기를 키우면 머리도 그만큼 커진다고 보고, 첫 장이 마지막 장이면 재도전 QR 높이를 뺀다.
     한 줄 높이는 잰 값(rowNeed), 없으면 부분 장이 쓰는 layout.pitch(mm). */
  /* 가르치지 않는 회차(점검)·문장제만인 회차는 첫 장 머리가 잰 드릴 머리와 다르다 — 점검은 머리가 없고(가득 찬 장과 같다),
     문장제만인 회차는 말→식→답 예시 하나(실측 71mm + 지시문 6mm, C8 DV12 L1 senior). 잰 첫 장 값이 없을 때
     그대로 두면 판정표 줄 수가 그대로 나가 카드가 칸을 넘었다(C8 DV12 6장 +2mm). */
  /* 문장제만인 회차는 잰 드릴 머리(개념·예시·따라 풀기)가 있어도 그 값을 쓰지 않는다(2026-11-18) — 머리가 예시 하나뿐이거나
     예시조차 없는데 드릴 머리 높이로 재서 첫 장에 문항이 0줄로 잡혔다(과정 16 문장제: 이름 칸만 있는 빈 장). */
  const plainFirst = (noTeach || wordOnly) && headBand && headBand[3]
    ? headBand[3] - (wordOnly && exampleHtml ? 80 * fsR * (young ? 1.28 : 1) : 0) : null;
  if(plainFirst != null && firstRows > 0){
    let avail = plainFirst;
    if(problems.length <= firstRows * layout.cols) avail -= (window.NM_PRINT_HEAD_QR || 0);
    const fitRows = Math.floor(avail / (rowNeed || layout.pitch || 20));
    /* 중등 연습 면은 한 쪽 6문항 이상(가득 찬 장의 minRows 와 같은 규칙) — 점검 6문항을 4+2 로 쪼개지 않는다 */
    const minFirst = midPage && !writeRows ? Math.ceil(Math.min(6, problems.length) / layout.cols) : 1;
    firstRows = Math.max(minFirst, Math.min(firstRows, fitRows));
    if(middle)firstRows=Math.min(layout.rows,firstRows);
  } else if(headBand && headBand[0] != null && firstRows > 0){
    let avail = headBand[0] - headBand[1] * (fsR - 1) - teachingExtraMm;
    if(problems.length <= firstRows * layout.cols && !item.pacing) avail -= (window.NM_PRINT_HEAD_QR || 0);
    /* Training Course(독셈)는 잰 한 줄 높이가 드릴 칸 기준이라 맞지 않는다 — 제 줄 간격(pitch)으로 */
    const fitRows = Math.floor(avail / (layout.type === 'train' ? (layout.pitch || 78) : (rowNeed || layout.pitch || 20)));
    /* 한 줄만 들어가는 자리는 비워 둔다 — 머리 높이는 시드마다 달라(MD39 L1 은 69mm 차) 그 한 줄이 가장 잘 겹친다 */
    firstRows = Math.max(0, Math.min(firstRows, fitRows <= 1 && layout.rows > 2 ? 0 : fitRows));
    /* 중등 A4 연습 면은 마지막 장이 아니면 한 쪽 6문항 이상(GPT 지면 규칙) — 첫 장에 6문항이 안 들어가면
       첫 장은 개념·예시만 싣고 문항은 다음 장부터(전부 들어가는 경우는 예외) */
    const cap1 = firstRows * layout.cols;
    if(midPage && cap1 > 0 && cap1 < Math.min(6, problems.length)) firstRows = 0;
  }
  /* DC3·MD118은 따라 풀기가 높아 첫 장에 문항을 싣지 않는다 — 문장제만인 회차는 따라 풀기가 없어 빈 장이 됐다(C23 DC3, 2026-11-18) */
  if(middle && writeRows && !noTeach && !wordOnly) firstRows=0;
  if((pictureWorked&&exampleHtml)||(['DC3','MD118'].includes(item.thread)&&!noTeach&&!wordOnly))firstRows=0;
  // The wider ML7 guide wraps above the vertical work. Give that work its full writing height.
  // Leave the worked story and all three guided answers together. Old QR pages keep their breaks.
  if(guided.html && !window.NM_ARCHIVED_APPLICATIONS && /^WP1[2-5]$/.test(item.thread))firstRows=0;
  if(!window.NM_ORIGINAL_ANSWER_BOXES && guided.html && item.thread==='ML7' && item.level===1 && layout.type==='vertical') firstRows=0;
  /* 합칠지는 이 회차 글씨 밴드의 잰 값으로 본다 — 여러 회차를 묶은 학습지의 「세 밴드 중 가장 좁은 값」(worstBand)은
     중등 회차에도 유아 큰 글씨 값을 써서 아무것도 합치지 못했다. 혹시 넘치면 fitOverflowingPages 가 받는다. */
  const midGuideBand = headRow && (headRow[{ young:0, mid:1, senior:2 }[band]] || headBand);
  /* 중등 개념 쪽은 따라 풀기를 늘 다음 장으로 뗐다(middleLesson) — 개념·예시가 반쪽, 따라 풀기가 반쪽인 장 둘이
     생겼다(원장 2026-11-23 「한 페이지 맞추기로 했잖아」, C37 MD78: 53% + 41%). 첫 장에 문항이 없고(firstRows 0),
     따라 풀기가 한 장뿐이며, 잰 높이(data/print-head.js [7] 따라 풀기 · [8] 개념·예시 · [9] 종이 바닥)로 둘이 한 장에
     들어가면 한 장에 싣는다. 다른 까닭(그래프·큰 글씨·너무 긴 머리 등)으로 떼는 것은 그대로. */
  if(separateGuide && middleLesson && !(item.thread==="MD7" && item.level===5) && !otherGuideSplit && !separateExample && firstRows === 0 && guidePages.length === 1
    && midGuideBand && midGuideBand[7] != null && midGuideBand[8] != null && midGuideBand[9] != null
    /* 여유 8mm — 3mm로는 인쇄할 때 두 쪽(C37 MD78 L2·C36 MD19 L8)이 넘쳐 96%로 줄었다 */
    && (midGuideBand[8] + midGuideBand[7]) * fsR + teachingExtraMm + 8 <= midGuideBand[9]){
    separateGuide = false;
    guidePages = [];
  }
  const firstCap = firstRows * layout.cols;
  const pages = [];
  /* 중등 개념 쪽에 연습 6문항을 실은 경우(midFirstSix), 따라 풀기 한 장은 **다음 연습 6문항과 같은 장**에 —
     따라 풀기만 있는 장은 A4 의 3분의 2가 비었다(2026-09-25 PDF 확인). 그 장은 남은 높이를 1fr 로 나눈다. */
  const evenPages = [];   /* 고르게 나눈 장 — 부분 장이어도 고정 줄 높이 대신 남은 높이(1fr)를 쓴다 */
  const guideWithPractice = midFirstSix && firstCap > 0 && guidePages.length === 1 && problems.length > firstCap
    /* 따라 풀기가 길면(MD83 L5 두 층 상자 — 214mm) 연습 6문항이 들어가지 않는다: 잰 높이로 판단 */
    && !(headBand && headBand[4] != null && rowNeed && headBand[4] < Math.ceil(6 / layout.cols) * rowNeed);
  /* Training Course(독셈)는 칸 높이가 문항마다 다르다 — 풀이 줄 수로 거의 정확히 정해진다
     (실측: 식 8mm + 줄마다 12.8mm + 점선 7mm, 2026-09-25). 한 장 3문항 고정이면 다섯 줄 문항 셋(248mm)이
     종이(약 235mm)를 넘었다(C37 CH9 L3). 첫 장은 잰 남은 높이, 다음 장은 가득 찬 장 높이까지 채운다. */
  if(layout.type === 'train' && problems.length && !getSolveMode()){
    const nT = problems.length;
    const estMm = (p, idx) => {
      const plan = p.__process ? null : trainCellPlan(p, idx, nT);
      const bare = plan ? plan.bare : false;
      /* 과정 빈칸 문항은 풀이 줄을 다 찍고 답 줄이 없으며 지시 한 줄(약 6mm)이 붙는다 */
      const stT = p.__process ? p.__process.lines.map(tex => ({ tex })) : plan.steps;
      const nSteps = stT.length + stT.filter(x => trainTallLine(x.tex)).length * 1.5;
      const ansN = p.__process ? 0 : (plan.ans ? 1 : 0);
      /* 저학년 장은 글씨 배율이 1.28배(.nm-print-age-young --ws-fs) */
      const est = (14 + 12.8 * (nSteps + ansN) + 7 * (bare ? 3 : 1) + (p.__process ? 6 : 0)) * fsR * (young ? 1.28 : 1);
      return trainMax ? Math.max(est, trainMax) : est;
    };
    /* 가득 찬 장 높이는 드릴 장에서 잰 값 — 독셈 장은 그 위에 "Training Course" 띠(15mm + 틈)가 더 붙는다
       (C20 FR10 L1: 112mm 칸 둘이 띠 때문에 종이 아래로 40px 넘쳤다) */
    const gapMm = 7, fullH = ((headBand && headBand[3]) || 235) - 17 * fsR;
    /* 잰 값이 있으면(scripts/build-print-head.js 가 독셈 모양으로 따로 잰 [5]=가장 큰 칸, [6]=첫 장 문항 칸 높이) 그것을.
       없으면 추정: 첫 장에 "Training Course" 띠(약 24mm)가 붙고, 따라 풀기가 드릴보다 약 60mm 길다(C36 CH7 L1: 86mm). */
    const trainMax = headBand && headBand[5] ? headBand[5] * fsR : 0;
    const firstH = item.thread==='CH3'&&!noTeach ? 0 : headBand && headBand[6] != null ? headBand[6] - (headBand[1] || 0) * (fsR - 1)
      : headBand && headBand[0] != null ? headBand[0] - headBand[1] * (fsR - 1) - 24 - (guided.html ? 60 : 0) : null;
    let at = 0;
    /* 창의 회차 색 힌트가 있으면 그 쪽에 범례 한 줄(약 9mm)이 붙는다(2026-09-26) */
    const legendMm = problems.some(p => p.__cpTint) ? 9 : 0;
    const pack = cap => { const pg = []; let h = 0; const capL = cap - legendMm;
      while(at < nT){ const e = estMm(problems[at], at); if(pg.length && h + gapMm + e > capL - 3) break; if(!pg.length && e > capL - 3 && cap !== fullH) break;
        h += (pg.length ? gapMm : 0) + e; pg.push(problems[at]); at++; }
      return pg; };
    pages.push(firstH != null ? pack(firstH) : problems.slice(0, firstCap)); if(firstH == null) at = firstCap;
    guidePages.forEach(()=>pages.push([]));
    while(at < nT){ const pg = pack(fullH); if(!pg.length){ pages.push([problems[at]]); at++; } else pages.push(pg); }
  } else if(problems.length){
    pages.push(problems.slice(0, firstCap));
    let from = firstCap;
    if(guideWithPractice){ pages.push(problems.slice(from, from + 6)); from += 6; }
    else guidePages.forEach(()=>pages.push([])); // 개념·예시 → 따라풀기 → 채점 문항.
    /* 중등은 남은 문항을 장마다 고르게 나눈다 — 줄 수를 잰 높이로 줄이면 18문항이 8+8+2 처럼 끝에 한두 문항만
       남는 장이 생겨 "한 쪽 6문항" 규칙을 어겼다(C30-S06). 장 수는 그대로, 고르게: 18 → 6+6+6. */
    const rest = problems.length - from;
    const nEven = Math.ceil(rest / layout.perPage);
    /* 다른 연령도 꼬리 장의 1~3문항을 앞 장과 나눈다. 그림·긴 문장처럼 한 장 용량이 6보다 작은
       유형은 그 용량의 절반을 기준으로 삼고, 중등은 기존 6문항 기준을 지킨다. 잰 용량은 늘리지 않는다. */
    const minPractice = midPage ? 6 : Math.min(6, Math.ceil(layout.perPage / 2));
    if(rest > layout.perPage && rest >= minPractice * nEven){
      const n = nEven;
      for(let j = 0, at = from; j < n; j++){ const size = Math.ceil((problems.length - at) / (n - j)); pages.push(problems.slice(at, at + size)); evenPages.push(pages.length - 1); at += size; }
    } else {
      for(let i = from; i < problems.length; i += layout.perPage) pages.push(problems.slice(i, i + layout.perPage));
    }
  } else {
    pages.push([]);
  }
  // 마지막 장이 작으면 직전 장(개념 아래의 첫 연습 포함)과 재배분한다.
  // 각 장의 잰 용량·교수 순서·문항 순서·답·총 문항 수는 그대로다. 독셈은 문항별 높이 패커를 유지한다.
  const balancedPracticePages = new Set();
  if(guideWithPractice) balancedPracticePages.add(1);
  evenPages.forEach(i => balancedPracticePages.add(i));
  if(layout.type !== 'train' && pages.length >= 2){
    const tail = pages[pages.length-1], prev = pages[pages.length-2];
    const prevCap = pages.length === 2 ? firstCap : guideWithPractice && pages.length === 3 ? 6 : layout.perPage;
    const minPractice = midPage ? 6 : Math.min(6, Math.ceil(layout.perPage / 2));
    const joined = prev.concat(tail), size = Math.ceil(joined.length / 2), lastSize = joined.length - size;
    if(tail.length > 0 && tail.length < minPractice && prev.length > 0 && lastSize >= Math.min(minPractice, size)
      && size <= prevCap && lastSize <= layout.perPage){
      pages.splice(pages.length-2, 2, joined.slice(0,size), joined.slice(size));
      balancedPracticePages.add(pages.length-2); balancedPracticePages.add(pages.length-1);
    }
  }
  const totalPages = pages.length;

  /* 행 수를 항상 명시한다(2026-09-06). 전에는 행 흐름(세로셈 등)에서 grid-auto-rows:1fr 만 있어
     둘째 장에 8문항이 남으면 2행이 페이지 전체로 늘어나 문항 사이가 텅 비어 보였다(원장: "문항 배치도 잘").
     가득 찬 장은 1fr(남는 높이를 고루), 부분 장은 layout.pitch(mm) 고정 행 + 위 정렬(align-content:start)
     으로 전체 장과 같은 간격을 쓴다. 남은 지면을 무의미한 풀이·검산 상자로 채우지 않는다. */
  function gridStyleFor(rowsCount, partial, first, balanced, extraMm){
    /* Training Course 는 위에서부터 차곡차곡(남는 높이를 칸에 나눠 주면 문항 하나가 장 가운데 떠 버린다) */
    if(layout.type === 'train') return 'grid-template-columns:1fr;grid-template-rows:none;grid-auto-rows:max-content;align-content:start;gap:7mm 0;flex:0 0 auto;';
    // 첫 장은 개념/따라풀기 뒤의 실제 남은 높이를 쓴다. 고정 pitch는 문항을 종이 밖으로 밀었다.
    const fixedPitch = (partial && !first && !balanced) || (compactWork && !first);
    /* 부분 장의 고정 줄 높이 — 잰 한 줄 높이보다 낮지 않게, 그러나 가득 찬 장 높이를 줄 수로 나눈 값을 넘지 않게
       (줄 간격 pitch × 줄 수가 종이보다 길어 아래 줄이 종이 밖으로 나갔다 — AD1 L1 18문항) */
    const fullH = headBand && headBand[3];
    const pitchMm = Math.max(layout.pitch || 20, Math.ceil(rowNeed));
    /* 마지막 장의 재도전 QR·첫 연습 장의 지시문 줄이 차지하는 높이(extraMm)를 뺀다(C4 AD5 L1 마지막 장 17mm 넘침) */
    const pitchCap = fullH ? Math.floor((fullH - (extraMm || 0)) / rowsCount - 2) : Infinity;
    const pitchUse = Math.min(pitchMm, pitchCap);
    /* 여유는 상한까지 남은 만큼만 — 줄이 상한에 닿은 장은 장 전체가 종이보다 길어졌다(C25 +7px · C68 +4px) */
    const slack = Math.max(0, Math.min(1.5, pitchCap - 1 - pitchUse));
    /* 부분 장 칸은 pitch + 1.5mm 가 **최소**이고 내용이 더 높으면 그만큼 늘어난다(2026-10-05). 칸 높이는 레벨마다 시드 둘로 잰
       값이라 더 높은 문항(√·분수 두 층)의 글리프가 1mm쯤 칸 밖으로 나가는 일이 복습 장에서 되풀이됐다(C57 MD128 · C59 MD133 +4px).
       글리프 넘침은 auto 가 못 잡아 여유(slack)를 준다 — 상한까지 남은 만큼만. */
    const rows = fixedPitch ? `repeat(${rowsCount},minmax(${pitchUse + slack}mm,auto))` : `repeat(${rowsCount},minmax(0,1fr))`;
    const flowCol = layout.flow === 'col' ? 'grid-auto-flow:column;' : '';
    const grow = fixedPitch ? 'flex:0 0 auto;align-content:start;'
      : balanced ? 'flex:1 1 auto;align-content:stretch;' : '';
    return `grid-template-columns:repeat(${layout.cols},1fr);grid-template-rows:${rows};${flowCol}${grow}`;
  }

  let num = 1;
  let rampTagged = false; // 도전 알약은 회차 전체에서 첫 램프 문항 하나에만(§build 6)
  pvSeen = 0;             // 자릿값 색 힌트는 회차마다 다시 센다(세 문항에 하나)
  const th = (window.NM_THREADS||{})[item.thread] || {};
  const instrText = item.c0&&window.NM_C0 ? pickL(NM_C0.copy(item.thread,item.level).instr) : item.instr ? pickL(item.instr)
    : middle && item.thread === 'MD9' && problems.every(p => p.answerShape === 'fraction')
    ? lk('순환소수를 기약분수로 나타내세요.','Write each repeating decimal as a fraction in lowest terms.','将循环小数化为最简分数。')
    : layout.type === 'word'
    ? lk('다음 물음에 답하시오.','Answer each question.','请回答下列各题。')
    : pickL(((th.levels || []).find(l => l.id === item.level) || {}).instr) || w2LevelInstruction(item.thread,item.level) || lk('계산을 하시오.','Solve each problem.','请计算下列各题。');
  const html = pages.map((pageItems, pi) => {
    const first = pi === 0;
    const cap = first ? firstCap : layout.perPage;
    /* 부분 장 = 그 장의 용량보다 문항이 적은 장(첫 장·마지막 장 모두 해당) */
    const partial = pageItems.length < cap;
    const rowsCount = partial ? Math.max(1, Math.ceil(pageItems.length / layout.cols)) : (first ? firstRows : layout.rows);
    /* 머리만 있는 첫 장(문항 0개, tallHead) — 안내문·격자 없이 풀이 여백만. 안내문은 문항이 처음
       나오는 장(둘째 장)에 붙는다. */
    const headOnly = pageItems.length === 0;
    const instrPage = !headOnly && !pages.slice(0,pi).some(p=>p.length);
    const instrHtml = !instrPage ? ''
      : layout.type === 'train'
      ? `<div class="nm-w2-train-banner"><img src="assets/characters/momo-8-happy.png" alt=""><span>${middle ? esc(item.role === 'strategy' ? lk('독셈','Mental strategies','巧算') : lk('적용 연습','Practice applying the skill','应用练习')) : 'Training Course'}</span></div>`
      : `<div class="nm-w2-instr"><i class="nm-w2-sq"></i>${esc(instrText)}</div>`;
    /* 열 흐름(짧은식·중간식) 부분 페이지: grid-auto-flow:column 이면 남은 10문항이 왼쪽 한 열에만
       세로로 늘어선다(2026-09-06 확인). 열 수만큼 나눠 위에서부터 채우도록 자리를 직접 지정한다. */
    const partialCol = partial && layout.flow === 'col';
    const rowsPerCol = partialCol ? rowsCount : 0;
    pvOnPage = false; pvPlaceOnPage = false; pvPairOnPage = 0;   /* 이 쪽에 자리 색을 쓴 문항이 있으면 아래에서 범례를 붙인다 */
    const cellsHtml = pageItems.map((p, i) => {
      const isFirstRamp = !!p.__ramp && !rampTagged;
      if(isFirstRamp) rampTagged = true;
      let h = w2CellHtml(p, num, item.thread, layout.type === 'vertical', isFirstRamp, layout.type, num - 1, problems.length,
        !!(opts.editorialC4 && examLang() === 'ko'),levelPrintCondition(item.thread,item.level),work?.get(p)); num++;
      h = penAnswerAttr(h, p, layout.type, middle, item.thread);
      if(item.c0&&/g13Count|mysteryBox|storyFill|pairUp|bondNum|overlapSum|gridSum|crossPlace|pyramid|treeFill|vertexSum|shapeEq|ruleTable|numberBond|tapMake|Paint|paint|split|Split|Group|group|match|Match|Rep|dotToDot/.test(p.widget||''))h=h.replace('class="nm-w2-item','class="nm-w2-item nm-c0-draw');
      if(item.c0&&(p.widget==='numberTrain'||p.widget==='g13Order'||p.widget==='gridSum'||p.widget==='splitDraw'&&p.skin==='cake'||p.widget==='numberBond'&&/무당벌레/.test(p.prompt?.ko||'')))h=h.replace('class="nm-w2-item','class="nm-w2-item nm-c0-wide');
      if(partialCol){
        const r = (i % rowsPerCol) + 1, c = Math.floor(i / rowsPerCol) + 1;
        h = h.replace(/^(\s*<div\b)/, `$1 style="grid-row:${r};grid-column:${c}"`);
      }
      return h;
    }).join('');
    /* 범례는 색을 실제로 쓴 쪽에만 — 안 쓴 쪽에 붙으면 무슨 색 얘긴지 알 수 없다.
       쪽에 나온 가장 큰 자리 수까지만 그린다(두 자리 문제에 '천의 자리'를 설명하지 않는다). */
    let pvPlaces = 0;
    if(pvPlaceOnPage && window.NM_PLACE_COLOR){
      pageItems.forEach(p => {
        pvPlaces = Math.max(pvPlaces, window.NM_PLACE_COLOR.placesUsed(String(p.tex||'')));
      });
    }
    const pvLegend = (pvPlaceOnPage ? pvLegendHtml(pvPlaces || 2) : '')
      + (pvPairOnPage && window.NM_PLACE_COLOR && window.NM_PLACE_COLOR.pairLegendHtml
        ? window.NM_PLACE_COLOR.pairLegendHtml(examLang(), pickL((window.NM_CREATIVE_PROCESS || {}).pairLegend) || '같은 색 = 짝꿍', pvPairOnPage) : '');
    /* 워터마크는 문항 페이지 안에 한 장씩(.nm-w2-wm, 화면에선 숨김) — 시트 전체 fixed 오버레이 대신 */
    /* data-cre — 창의 칸(strategy)과 적용 칸(application)을 검사기가 가를 수 있게(인쇄에는 영향 없음) */
    const editorialC4 = !!(first && headOnly && opts.editorialC4 && conceptHtml && examLang() === 'ko');
    const editorialFeature = editorialC4 && item.thread === 'ML1' && item.level === 1;
    const editorialStudy = editorialC4 && !editorialFeature ? w2C4StudyFeatureHtml(item.thread, item.level) : '';
    return `<div class="nm-w2-page${first && item.thread === 'MD119' ? ' nm-w2-tangent-intro' : ''}${middleSix ? ' nm-mid-six' : ''}${editorialC4 ? ' nm-w2-teaching-page' : ''}${editorialFeature || editorialStudy ? ' nm-w2-teaching-feature' : ''}" data-ws-topic="${esc(item.thread)}"${item.creative ? ` data-cre="${esc(item.role || 'creative')}"` : ''}>
  <div class="nm-w2-wm" aria-hidden="true">${esc(printStudentName() ? printStudentName() + ' · Numbers of Magic' : 'Numbers of Magic')}</div>
  ${w2HeadHtml(item, code, `${pi+1}/${totalPages}`, count, {roundNo: opts.roundNo, name: opts.name, first})}
  ${editorialC4 ? `<div class="nm-w2-lesson-body">${strategyHtml}${conceptHtml}${editorialFeature ? w2C4EditorialFeatureHtml() : editorialStudy}${separateExample?'':exampleHtml}${separateGuide ? '' : guided.html}</div>`
    : `${first ? strategyHtml : ''}${first ? conceptHtml : ''}${first&&!separateExample ? exampleHtml : ''}${first&&separateGuide?guided.leadHtml||'':''}${separateGuide ? (guidePages[pi-1] || '') : (first ? guided.html : '')}`}${instrHtml}${pvLegend}
  ${headOnly ? '' : `<div class="nm-w2-grid nm-w2-grid-${layout.type}" style="${gridStyleFor(rowsCount, partial, first, balancedPracticePages.has(pi), ((pi === totalPages - 1 && !item.pacing) ? (window.NM_PRINT_HEAD_QR || 0) : 0) + (instrPage && !first ? 8 : 0))}">${cellsHtml}</div>`}
  ${(pi === totalPages - 1 && !item.pacing) ? retryQrHtml(code) : ''}
  <div class="nm-w2-foot"><span class="nm-w2-foot-code">${esc(code)}</span></div>
</div>`;
  }).join('');

  const thName = pickL(item.topicName) || printLevelName(item.thread,item.level) || item.thread;
  if(opts.exclude) exclude.forEach(key=>{if(!teachingStart.has(key))opts.exclude.add(key);});
  /* pageSizes: 쪽별 문항 수 — 정답지가 학습지 쪽 순서대로 격자를 나누는 데 쓴다(w2AnswerKeySectionHtml). */
  /* thread: 정답지가 그 회차의 수학 팁을 찾는 데 쓴다(w2AnswerKeySectionHtml, 2026-09-08). */
  /* level — 정답지의 해설이 그 회차의 공부 전략 한 줄을 다시 찾을 때 쓴다(2026-09-16).
     전에는 round에 레벨이 없어 해설의 "핵심" 줄이 늘 레벨 미상으로 나갔다. */
  return { html:(ancientLesson?ancientNumberIntroHtml(item,code,opts):'')+html, problems, code, thName, thread: item.thread, level: item.level, band,
    threadMix: item.threadMix || null,
    guidedProblems: guided.problems, pageSizes: pages.map(pg => pg.length),pictureExampleKey:pictureWorked?exampleMeta.key:null };
}

/* ── 로드맵 세션 학습지: 20문항/페이지 혼합 인쇄 (원장 지시 2026-09-04) ──
   세션의 드릴(예: n:6/n:4)을 한 장짜리 학습지로 합친다. 각 드릴의 문항 수는
   원래 n(가중치)에 비례해 목표 총량(roadCountMode: 10/20/40)에 맞춰 다시
   나눈다 — "최대잉여법"(largest remainder method): 몫만큼 먼저 배정하고
   남는 문항을 나머지가 큰 순서로 하나씩 더 준다. 그러면 합이 정확히
   total이 되면서도 원래 가중치 비율에 가장 가깝다. */

/* weights: 드릴별 가중치(보통 세션의 n) 배열. total: 목표 총 문항 수.
   반환: weights와 같은 길이의 정수 배열(합계 = min(total, ...) 참조).
   - total >= weights.length: 모든 드릴이 최소 1문항은 받는다(원장 지시
     "every drill gets ≥ 1"). 최대잉여법으로 남는 만큼 배분.
   - total < weights.length(드릴이 목표 총량보다 많은 극단): 앞에서부터
     1문항씩만 준다 — 지어낼 수 없는 경우라 있는 그대로 자른다. */
function proportionalSplit(weights, total){
  const n = weights.length;
  if(n === 0) return [];
  total = Math.max(0, Math.round(total));
  if(total <= n){
    return weights.map((_, i) => i < total ? 1 : 0);
  }
  const sumW = weights.reduce((a, b) => a + (b > 0 ? b : 0), 0) || n;
  const raw = weights.map(w => total * ((w > 0 ? w : 1) / sumW));
  const base = raw.map(r => Math.floor(r));
  let assigned = base.reduce((a, b) => a + b, 0);
  let remainder = total - assigned;
  if(remainder > 0){
    const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) }))
      .sort((a, b) => b.frac - a.frac || a.i - b.i);
    for(let k = 0; k < remainder; k++) base[order[k % n].i]++;
  }
  /* 최소 1문항 보장 — 가중치가 아주 작은 드릴은 최대잉여법으로도 0을 받을 수
     있다. 가장 많이 받은 드릴에서 1씩 옮겨 채운다(합계는 그대로 total). */
  for(let i = 0; i < n; i++){
    if(base[i] > 0) continue;
    let maxIdx = 0;
    for(let k = 1; k < n; k++) if(base[k] > base[maxIdx]) maxIdx = k;
    if(base[maxIdx] > 1){ base[maxIdx]--; base[i] = 1; }
    else base[i] = 1; /* 더 옮길 여유가 없으면(모두 1) 그대로 둔다 — total을 넘겨도
                          drills.length가 total을 넘는 극단 케이스뿐이라 위 total<=n
                          분기가 이미 처리한다. */
  }
  return base;
}

/* 중복 거르기 묶음(2026-11-15) — 고등 과정 한 주 학습지는 여러 학습 묶음(세션)을 합친 것이라,
   세션마다 따로 거르면 같은 문제가 같은 주의 다른 날에 다시 나왔다(C59 2회 로그 문제가 세 번).
   합친 주간 학습지(compactHigh)는 과정 전체를 한 묶음으로 거른다. 어느 유형이든 풀이 모자라면(C37 1회 MD78)
   그 학습지 전체를 예전처럼 세션 안에서만 거르는 방식으로 처음부터 다시 만든다(renderMixedSheet·편집기 mountRounds). */
let DEDUPE_SESSION_ONLY=false;
function dedupeGroupKey(x){return !DEDUPE_SESSION_ONLY&&x&&x.compactHigh&&x.courseKey?'course:'+x.courseKey:(x&&x.sourceSession)||'';}

/* 세션(또는 편지함 봉투)의 드릴 목록을 목표 총 문항 수로 나눠 문제를 만든다.
   items: [{thread, level, wordType?, seed, n?|count?|weight?}] — 순서 그대로
   유지(드릴A 문항이 먼저, 그다음 드릴B …). 반환 built[i] = {item, count, problems, code}
   와 이어붙인 flat(전체 문제 배열, 드릴 순서·문항 순서 그대로). */
function buildMixedProblemSet(items, total){
  const seen=new Set();
  const weights = items.map(it => {
    const w = (it.n != null) ? it.n : (it.count != null) ? it.count : (it.weight != null) ? it.weight : 1;
    return (typeof w === 'number' && w > 0) ? w : 1;
  });
  const counts = proportionalSplit(weights, total);
  const built = items.map((it, idx) => {
    const count = counts[idx];
    if(count <= 0) return { item: it, count: 0, problems: [], code: null };
    const numericSeed = NM_RNG.hashSeed(it.seed);
    const problems = buildProblems(it.thread, it.level, count, numericSeed, it.overrides, it.threadMix, seen);
    applyWordProblems(problems, it.wordType, numericSeed);
    if(BOND_THREADS[it.thread]) problems.forEach(p => { p.__bond = true; });
    const code = NM_EXAM.worksheetCode({ thread: it.thread, level: it.level, count, seed: it.seed, overrides:problems.resolvedOverrides });
    return { item: it, count, problems, code };
  });
  const flat = [];
  built.forEach(b => flat.push.apply(flat, b.problems));
  return { built, flat };
}

/* 페이지당 문항 수 — 문장제만(roadWordType==='all')은 칸이 넓어야 하므로 10
   (2열×5행), 그 외(연산만·섞기)는 20(4열×5행). 섞기 모드의 문장제 문항은
   grid-column:span 2로 두 칸을 쓴다(CSS, .nm-print-grid-20 .nm-print-item-word). */
function pageCapacityFor(items){
  const allWords = !!(items && items.length) && items.every(it => it.wordType === 'all');
  return allWords ? 10 : 20;
}

/* 혼합 학습지(로드맵 세션 · 편지함 봉투 동일 경로) 렌더러 — 학습지 v2.
   items: [{thread,level,wordType?,seed,topicName?}, ...] 드릴 목록, 순서 그대로
   드릴별 회차를 이어 붙인다(§2 "세션 인쇄 = 드릴 순서대로 회차를 이어 붙인 것").
   opts.mixed: 유형당 문항 수(10/20/40 — 이제 세션 총량이 아니라 드릴 하나하나의
   문항 수다, §2-1). 예전의 최대잉여법 비례 배분(proportionalSplit/
   buildMixedProblemSet)은 이 경로에서 더는 쓰지 않는다 — 함수 자체는 다른
   호출부(있다면)를 위해 그대로 둔다. */
/* 쪽 맞춤(2026-11-16) — 영어·중국어 글이 한국어보다 길어 A4 아래로 넘치는 쪽만, 머리·바닥은 두고
   본문을 조금씩(96%→80%) 줄여 한 쪽에 들어가게 한다. 넘치지 않는 쪽은 손대지 않는다. 답 쪽은 따로 나눈다. */
function fitOverflowingPages(sheet){
  [...sheet.children].forEach(page=>{
    if(page.classList.contains('nm-answer-page')||page.classList.contains('nm-answer-continuation'))return;
    const parts=[...page.children].filter(el=>!el.matches('.nm-w2-head,.nm-w2-foot'));
    if(!parts.length)return;
    parts.forEach(el=>{el.style.zoom='';});
    if(page.scrollHeight<=page.clientHeight+2)return;
    for(const z of [.96,.92,.88,.84,.8]){
      parts.forEach(el=>{el.style.zoom=z;});
      if(page.scrollHeight<=page.clientHeight+2)break;
    }
  });
}
function renderMixedSheet(items, envelopeCode, opts){
  const run=list=>withC0(list.find(it=>it.c0)?.c0,()=>withCompactHighPrint(opts.compactHigh || list.some(it=>it.compactHigh),()=>withPacingPrint(opts.pacing,()=>renderMixedSheetBody(list,envelopeCode,opts))));
  if(DEDUPE_SESSION_ONLY||!items.some(it=>it.compactHigh&&it.courseKey)) return run(items);
  /* 먼저 한 주 전체로 거르는 판을 복사본으로 만들어 본다 — 그리기가 항목에 재현 기록(덮어쓰기·건너뛰기)을 남기므로
     실패한 판의 기록이 원본에 묻지 않게. 되면 그 기록을 원본에 옮기고, 막히면 원본으로 예전 방식 그대로 만든다. */
  const trial=JSON.parse(JSON.stringify(items));
  try{ const out=run(trial); trial.forEach((t,i)=>Object.assign(items[i],t)); return out; }
  catch(e){
    if(!(e&&e.code==='NM_UNIQUE_POOL_EXHAUSTED')) throw e;
    DEDUPE_SESSION_ONLY=true;
    try{ return run(items); } finally{ DEDUPE_SESSION_ONLY=false; }
  }
}
function renderMixedSheetBody(items, envelopeCode, opts){
  // Freeze the old practice/teaching pool first. New pictured examples may not
  // replace a later practice question or an existing arithmetic example.
  if(!opts.collectPictureBase&&!opts.pictureTeachingKeys&&items.some(it=>!it.noTeach&&hasPaperPictureExample(it.thread))){
    const original=renderMixedSheetBody(JSON.parse(JSON.stringify(items)),envelopeCode,{...opts,collectPictureBase:true,suppressPictureWorked:true});
    opts={...opts,pictureTeachingKeys:original};
  }
  const perTypeCount = opts.mixed || 20;

  /* 항목별 count 가 있으면 그것(문장제 회차 6문항 등). optionalWord 회차는 문장제로 못 바꾼
     생성기(소수·분수 등)면 통째로 뺀다 — 숫자식만 6개 더 붙는 것을 막는다(2026-09-06). */
  /* roundNo: 표지 목차와 같은 회차 번호(머리띠 "1. 제곱근의 값"), name: 표지의 학생 이름(머리 이름 칸).
     optionalWord 회차가 빠지면 번호가 비지 않도록 남은 회차로 다시 매긴다. */
  const studentName = opts.cover && opts.cover.name;
  const editorialC4 = !!(opts.cover && +opts.cover.courseNum === 4);
  const rounds = [];
  const seenGroups=new Map();
  let droppedWord = false;
  items.forEach(it => {
    if(it.magicUnit){
      const mg = renderMagicNotePage(it, { name: studentName, roundNo: rounds.length + 1, editorialC4 });
      if(mg){ mg.__magic = { item:it, roundNo:rounds.length + 1 };mg.sourceSession=it.sourceSession;mg.sessionLabel=it.sessionLabel;rounds.push(mg); }
      return;
    }
    const source=it.sourceSession||'',week=dedupeGroupKey(it);
    if(!seenGroups.has(source))seenGroups.set(source,new Set());
    if(!seenGroups.has(week))seenGroups.set(week,new Set());
    const seenSession=seenGroups.get(source),seenWeek=seenGroups.get(week);
    const seen=seenWeek;
    let candidateSeen=new Set(seen);
    const seenBefore=new Set(seen);
    let r = null, initialExhausted = null, usedItem = it;
    const renderFirst=()=>renderRoundPages(it, { count: it.count || perTypeCount, name: studentName, roundNo: rounds.length + 1, exclude:candidateSeen, mixed:true, editorialC4,middlePaper:opts.middlePaper,suppressPictureWorked:opts.suppressPictureWorked,pictureTeachingKeys:opts.pictureTeachingKeys });
    try {
      r = renderFirst();
    } catch(e) {
      /* 선택 문장제의 첫 유형이 앞 교과 회차와 풀을 나눠 쓰다 모자라면
         아래의 명시된 대체 유형을 계속 시도한다. 일반 회차의 고갈은 그대로 실패한다. */
      if(it.optionalWord && e && e.code === 'NM_UNIQUE_POOL_EXHAUSTED') initialExhausted = e;
      else throw e;
    }
    /* 문장제 회차가 비면 같은 회차의 **다른 유형**으로 다시 시도한다(2026-09-07).
       전에는 세션의 첫 드릴 하나만 보고 그것이 문장으로 안 바뀌면 회차를 통째로 뺐다 —
       45개 과정 중 12개에만 문장제가 붙어 있었던 원인이다(실측). 곱셈·나눗셈 드릴이
       두 번째·세 번째 자리에 있는 과정이 많다. */
    if(it.optionalWord && (!r || !r.problems.some(p => p.word)) && (it.wordAlts || []).length){
      let exhausted = initialExhausted;
      for(const alt of it.wordAlts){
        /* 앞 후보를 그리는 동안 붙은 재현 상태는 그 스레드 전용이다.
           다음 유형에 넘기면 충분한 풀도 예전 exactSkip/override 자리에서 충돌해
           거짓 고갈로 멈춘다. 대체 유형은 자기 시드로 처음부터 독립 생성한다. */
        const cand = Object.assign({}, it, alt, {
          overrides:null, guideSeed:null, exampleSkip:null, guideSkips:null
        });
        const altSeen=new Set(seen);
        let rr;
        try {
          rr = renderRoundPages(cand, { count: cand.count || perTypeCount, name: studentName, roundNo: rounds.length + 1, exclude:altSeen, mixed:true, editorialC4,middlePaper:opts.middlePaper,suppressPictureWorked:opts.suppressPictureWorked,pictureTeachingKeys:opts.pictureTeachingKeys });
        } catch(e) {
          if(e && e.code === 'NM_UNIQUE_POOL_EXHAUSTED'){ exhausted = exhausted || e; continue; }
          throw e;
        }
        if(rr.problems.some(p => p.word)){ r = rr;candidateSeen=altSeen; usedItem = cand; break; }
      }
      /* 후보가 실제로 고갈됐다면 문장제 회차를 조용히 지우지 않는다.
         모든 허용 후보를 다 써 본 뒤에도 못 만들 때만 명시적으로 실패한다. */
      if((!r || !r.problems.some(p => p.word)) && exhausted) throw exhausted;
    }
    if(it.optionalWord && (!r || !r.problems.some(p => p.word))){ droppedWord = true; return; }
    candidateSeen.forEach(key=>{seenSession.add(key);seenWeek.add(key);});
    r.sourceSession=it.sourceSession;r.courseKey=it.courseKey;r.compactHigh=it.compactHigh;r.sessionLabel=it.sessionLabel;
    r.__redo = { item:usedItem, count:usedItem.count || perTypeCount, roundNo:rounds.length + 1, seenBefore };
    rounds.push(r);
  });
  const allProblems = [];
  rounds.forEach(r => allProblems.push.apply(allProblems, r.problems));
  /* 장 전체의 글씨 밴드(아래 sheet 클래스)와 회차가 제 문항으로 고른 밴드가 다르면 그 회차를 장 밴드로 다시 짠다
     (2026-09-25) — C4: 두 자리 덧셈 회차는 mid 로 칸을 짰는데 장은 young 큰 글씨라 세로셈 칸이 눌렸다.
     같은 시드·같은 제외 집합으로 다시 만들므로 문항은 그대로다(다르면 원래 것을 둔다). */
  const sheetBand = printAgeBand(items[0], allProblems);
  rounds.forEach((r, i) => {
    /* 마법 노트도 장 밴드의 잰 높이로 장을 나눈다 */
    if(r.__magic){ const mg = renderMagicNotePage(r.__magic.item, { name:studentName, roundNo:r.__magic.roundNo, band:sheetBand, editorialC4 });
      if(mg){ mg.__magic = r.__magic;mg.sourceSession=r.sourceSession;mg.sessionLabel=r.sessionLabel;rounds[i] = mg; } return; }
    if(!r.__redo || !r.band || r.band === sheetBand) return;
    try {
      const rr = renderRoundPages(r.__redo.item, { count:r.__redo.count, name:studentName, roundNo:r.__redo.roundNo,
        exclude:new Set(r.__redo.seenBefore), mixed:true, band:sheetBand, editorialC4,middlePaper:opts.middlePaper,suppressPictureWorked:opts.suppressPictureWorked,pictureTeachingKeys:opts.pictureTeachingKeys?new Set([...opts.pictureTeachingKeys].filter(k=>k!==r.pictureExampleKey)):null });
      const same = rr.problems.length === r.problems.length && rr.problems.every((p, k) => problemKey(p) === problemKey(r.problems[k]));
      if(same) rounds[i] = Object.assign(rr,{sourceSession:r.sourceSession,sessionLabel:r.sessionLabel});
    } catch(e){ /* 다시 짜지 못하면 처음 것을 둔다 */ }
  });

  if(opts.collectPictureBase)return new Set(rounds.flatMap(r=>[...(r.uniqueKeys||[]),...r.problems.map(problemKey)]));
  const sheet = document.createElement('div');
  // Small numbers in statistics exercises do not make this a primary worksheet.
  // Older printed editions still replay with the typography they were graded on.
  const middleStandard = opts.middlePaper && [window.NM_MIDDLE_PAPER?.VERSION,'middle-3'].includes(opts.middlePaper) && opts.cover?.compactMiddle;
  const ageBand = middleStandard ? 'senior' : printAgeBand(items[0], allProblems);
  sheet.className = 'nm-print-sheet nm-print-age-' + ageBand + sheetOptClass() + schoolTierClass(items[0]) + (editorialC4 ? ' nm-w2-course-c4' : '') + (items.some(it => it && it.writeBig) ? ' nm-print-write-big' : '');
  if(opts.middlePaper)sheet.classList.add('nm-middle-paper');
  if(opts.middlePaper && opts.middlePaper !== 'middle-1')sheet.classList.add('nm-middle-type');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.setAttribute('lang', examLang());
  /* 문장제 회차가 빠졌다는 사실은 운영자에게만(2026-09-07) — 표지에 적지 않는다.
     ws.html·스크립트가 data 속성으로 읽고, 콘솔에도 남긴다. */
  if(droppedWord){
    sheet.setAttribute('data-nm-dropped-word', '1');
    const wi = items.find(it => it.optionalWord);
    console.warn('[NM] 문장제 회차 제외: ' + (wi ? wi.thread + '-L' + wi.level : '?') + ' — 문장으로 바꿀 수 없는 유형 (' + (envelopeCode||'') + ')');
  }

  /* 수학사 지면은 문제 뒤·정답지 앞. 해당하는 만화도 실험실도 없으면 빈 문자열이라 지면이 안 생긴다.
     표지보다 먼저 만든다 — 표지의 쪽 수·목차가 이 지면의 유무를 알아야 한다(2026-09-06).
     opts.units: 과정의 마법 유닛 목록(ws.html) — 스레드로 만화를 못 찾을 때의 대안. */
  /* 읽을거리 나이대 — 유아·초1~2(young)는 수학 이야기 대신 **언어사고력** 지면(data/lang-think.js, 2026-09-30,
     원장 "수학 이야기 밀고 우리 언어사고력 넣자 A-1부터 6까지. 유아는 처음에는 없다가 유아 연산 중반 정도부터").
     · 과정 0(유아): 회차 10부터(19회차의 중반) — 그 전엔 읽을거리 없음. 회차를 모르면(링크에 s 없음) 없음.
     · 과정 1~10(초1~2): 늘. 주제는 회차 번호로 돌고(EA-1~6), 회차를 모르면 봉투 코드로 돈다. */
  const rBand = readingAgeBand(opts, items, allProblems);
  const highCompact=opts.compactHigh||(opts.cover&&opts.cover.compactHigh)||items.some(it=>it.compactHigh);
  const cv = opts.cover || {};
  const sIdx = (cv.sessionIdx != null && isFinite(+cv.sessionIdx)) ? +cv.sessionIdx : null;
  let langHtml = '', langAnswerHtml = '';
  if(!opts.pacing && !highCompact && opts.cover && rBand === 'young' && window.NM_LANG_THINK){
    const isInfant = +cv.courseNum === 0;
    const half = isInfant ? Math.ceil(((opts.courseSessions || 19) - 1) / 2) : 0;   // 19회차 → 9(열 번째 회차)부터
    const on = isInfant ? (sIdx != null && sIdx >= half) : true;
    if(on){
      const args=[sIdx != null ? sIdx : mzHash(envelopeCode), envelopeCode, examLang(), cv.courseTitle, envelopeCode, isInfant];
      langHtml = NM_LANG_THINK.pageHtml(...args);
      langAnswerHtml = NM_LANG_THINK.pageHtml(...args,true);
    }
  }
  /* 수학사 「네 컷으로 읽기」 지면은 싣지 않는다(원장 2026-11-10 「쓸데없는 말이 안 되는 그림 없애고」).
     그림이 숫자·화살표 조각이라 뜻이 통하지 않았고, 두 주 연속 같은 지면이 나왔으며,
     과정 수준과 맞지 않는 이야기(로그표·구거법)가 섞여 있었다. w2HistoryPageHtml 은 남겨 둔다. */
  const historyHtml = '';
  /* 종이 교구 지면 — 수학사 지면 다음, 정답지 앞(2026-09-08). */
  /* 같은 교구 지면을 매주 다시 싣지 않는다(2026-11-10). 과정의 첫 주에 첫 교구, 둘째 주에 둘째 교구(있으면)를
     한 번씩만 싣고, 그 뒤 주에는 표지 목차에 「교구 봉투에서 꺼내요」 한 줄만 적는다. 회차를 모르면 첫 주로 본다. */
  let paperHtml = '', paperNote = '';
  if(!(opts.pacing || highCompact) && opts.cover && window.NM_PAPER_TOOLS_OF_COURSE){
    const toolList = NM_PAPER_TOOLS_OF_COURSE(cv.courseNum);
    const toolWeek = sIdx != null ? Math.floor(sIdx / (cv.cadence === 'w2' ? 2 : 1)) : (cv.k >= 1 ? cv.k - 1 : 0);
    if(toolList[toolWeek]) paperHtml = w2PaperToolPageHtml(cv.courseNum, envelopeCode, toolList[toolWeek]);
    else if(toolList.length) paperNote = toolList.map(t => pickL(t.name)).join(' · ');
  }
  /* 매거진 지면 — 만화 다음, 종이 교구 앞(2026-09-20). 회차 상황과 나이대로 고르고 봉투 코드로
     돌린다(과정 번호는 안 쓴다). 주간 학습지(표지가 있는 것)에만 싣는다 — 편지함 편집기가 한 회차만
     뽑을 때까지 읽을거리를 딸려 보내면 문제보다 읽을거리가 많아진다. */
  const magazineHtml = opts.cover && !opts.pacing && rBand !== 'young'
    ? w2MagazinePageHtml(items, envelopeCode, readingAgeBand(opts, items, allProblems)) : '';
  const series=opts.cover&&window.NM_WORKSHEET_SERIES;
  const paperAlign = paperHtml && !series ? 1 : 0;
  const extraPages = (historyHtml ? 1 : 0) + (langHtml ? 1 : 0) + (magazineHtml ? 1 : 0) + (paperHtml ? 2 + paperAlign : 0);
  const totalPages = weeklyPageCount(rounds, { history: extraPages, answerKey: true,series:!!series });
  const studyDays = opts.cover ? assignStudyDays(rounds, opts.cover.studyDays, !!opts.cover.compactHigh) : 0;
  if(opts.cover && studyDays) opts.cover.studyDays = studyDays;
  const coverHtml = opts.cover ? (series?series.front(opts.cover,series.model(opts.cover,examLang())):'')+weeklyCoverHtml(opts.cover, rounds, allProblems.length, { history: !!(historyHtml || langHtml), historyLabel: langHtml ? lk('언어사고력','Language & Thinking','语言思考力') : '', magazine: !!magazineHtml, paper: !!paperHtml, paperAlign, paperNote, answerKey: true,series:!!series })
    : (getCoverOn() ? coverPageHtml(items, envelopeCode, allProblems.length) : '');
  /* 통산 쪽 번호(2026-09-06) — 회차 발치 왼쪽에 "n / 총". 회차 안 "1/2"는 머리띠에 그대로(편지함 편집기가
     회차 단위로 쓰는 표시). 문자열 후처리라 renderRoundPages 는 모른다. */
  let pg = coverHtml ? series?3:2 : 1;
  const stampPg = html => html.replace(/<div class="nm-w2-foot">/g, () => `<div class="nm-w2-foot"><span class="nm-w2-pg">${opts.pacing?'학습 '+pg+++'쪽':pg+++' / '+totalPages}</span>`);
  const finalRound = opts.middlePaper && rounds.findLast(r => r.problems.length);
  if(studyDays || finalRound){
    rounds.forEach(r => {
      const holder=document.createElement('template');holder.innerHTML=r.html;
      [...holder.content.querySelectorAll('.nm-w2-page')].forEach((page,i)=>{
        const day=r.pageStudyDays?.[i]||r.studyDays?.[0];if(!day)return;
        const label=lk(`${day}일차`,`Day ${day}`,`第${day}天`);
        const code=page.querySelector('.nm-w2-head-code');
        if(code){const mark=document.createElement('span');mark.className='nm-w2-study-day';mark.textContent=label;code.after(mark);}
        const title=page.querySelector('.nm-w2-head-mid b,.nm-mzs-title');
        if(title){const heading=document.createElement('span');heading.className='nm-w2-day-heading';heading.textContent=label;title.prepend(heading);}
      });
      if(r === finalRound)window.NM_MIDDLE_PAPER.markFinal(holder.content,lk('파이널 체크','Final Check','最终检查'));
      r.html=holder.innerHTML;
    });
  }
  /* 종이 교구는 표지 바로 다음, 문제보다 먼저(원장 2026-11-10 「교구부터」). 쪽 번호도 이 순서로 찍는다. */
  if(paperAlign)pg++;
  const paperStamped = paperHtml ? (paperAlign ? cutoutBackPageHtml() : '') + stampPg(paperHtml) + cutoutBackPageHtml() : '';
  if(paperHtml)pg++; // physical page count includes the unnumbered reverse
  const roundsHtml = stampPg(rounds.map(r => r.html).join(''));
  const historyStamped = historyHtml ? stampPg(historyHtml) : '';
  const langStamped = langHtml ? stampPg(langHtml) : '';
  const magazineStamped = magazineHtml ? stampPg(magazineHtml) : '';

  const akSections = rounds.filter(r=>!r.drawing).map(r => r.magic ? (r.akHtml || '') : `
<div class="nm-ak-section">
  <h4 class="nm-ak-subhead">${esc(r.thName)} <span class="nm-ak-subcode">${esc(r.code)}</span></h4>
  ${w2AnswerKeySectionHtml(r)}
</div>`).join('');

  /* 시트 전체 워터마크(printWatermarkHtml, fixed)는 더 이상 안 붙인다 — 회차 페이지가 저마다 갖는다. */
  sheet.innerHTML = `
${coverHtml}
${paperStamped}
${roundsHtml}
${historyStamped}
${langStamped}
${magazineStamped}
<div class="nm-print-answer-key">
  ${w2AnswerKeyHeadHtml(envelopeCode)}
  ${akSections}
  ${langAnswerHtml}
  <div class="nm-w2-foot"><span class="nm-w2-pg">${opts.pacing?'정답·교사 확인':pg+' / '+totalPages}</span><span class="nm-w2-foot-code">${esc(envelopeCode || '')}</span></div>
</div>
${rounds.filter(r=>r.drawing).map(r=>`<div class="nm-print-answer-key nm-draw-answer-key">${drawingAnswerKeyHtml(r)}</div>`).join('')}`;

  if(series)series.decorate(sheet,opts.cover);
  if(opts.cover?.compactHigh && examLang()==='ko'&&!opts.pacing)linkHighContents(sheet);
  if(W2_C0&&window.NM_C0_PAPER)NM_C0_PAPER.decorate(sheet,W2_C0,examLang());
  document.body.appendChild(sheet);
  sheet.querySelectorAll('.nm-w2-tex, .nm-cp-tex').forEach(el => renderKaTeX(el.dataset.tex || '', el));
  if(opts.middlePaper)window.NM_MIDDLE_PAPER.verifyAnswerAreas(sheet);
  // 정답지를 A4 높이로 나눈다. 흐름 조판은 발치만 다음 장으로 밀려날 수 있다.
  const answerRoot=sheet.querySelector('.nm-print-answer-key:not(.nm-draw-answer-key)');
  const answerHead=answerRoot.querySelector('.nm-w2-head');
  const answerFoot=answerRoot.querySelector('.nm-w2-foot');
  const rawAnswerSections=[...answerRoot.children].filter(el=>el!==answerHead&&el!==answerFoot);
  // 중등 묶음의 상자그림·산점도 해답은 회차 하나만으로도 A4를 넘을 수 있다.
  // 번호 답 격자와 그림의 행을 독립된 조각으로 나누고 같은 유형 머리말을 붙인다.
  const answerSections=opts.cover&&opts.cover.compactMiddle?rawAnswerSections.flatMap(section=>{
    if(!section.classList.contains('nm-ak-section'))return [section];
    const head=section.querySelector('.nm-ak-subhead'),parts=[];
    [...section.children].filter(el=>el!==head).forEach(part=>{
      if(part.classList.contains('nm-ak-boxplot-grid')){
        const cells=[...part.children];
        for(let i=0;i<cells.length;i+=2){const grid=part.cloneNode(false);cells.slice(i,i+2).forEach(cell=>grid.append(cell));parts.push(grid);}
      }else if(part.classList.contains('nm-scatter-ak')){
        const grid=part.querySelector('.nm-scatter-ak-grid'),cells=grid?[...grid.children]:[];
        if(!cells.length){parts.push(part);return;}
        for(let i=0;i<cells.length;i+=2){const copy=part.cloneNode(false),title=part.querySelector('h4'),row=grid.cloneNode(false);if(title)copy.append(title.cloneNode(true));cells.slice(i,i+2).forEach(cell=>row.append(cell));copy.append(row);parts.push(copy);}
      }else parts.push(part);
    });
    return parts.map(part=>{const copy=section.cloneNode(false);if(head)copy.append(head.cloneNode(true));copy.append(part);return copy;});
  }):rawAnswerSections;
  function paginateAnswers(){
    sheet.querySelectorAll('.nm-answer-continuation').forEach(el=>el.remove());
    answerRoot.classList.add('nm-w2-page','nm-answer-page');
    answerRoot.replaceChildren(answerHead,answerFoot);
    // 글자 수로는 분수·근호·서술형 답의 실제 폭을 알 수 없다.
    // 현재 글꼴로 측정해 필요한 열을 확보한 뒤 페이지 높이를 계산한다.
    answerSections.forEach(section=>{
      answerRoot.insertBefore(section,answerFoot);
      section.querySelectorAll('.nm-ak-grid').forEach(grid=>{
        const style=getComputedStyle(grid),columns=style.gridTemplateColumns.split(' ').length;
        const gap=parseFloat(style.columnGap)||0,unit=(grid.clientWidth+gap)/columns;
        [...grid.children].filter(el=>el.classList.contains('nm-ak-item')&&!el.classList.contains('nm-ak-item-chain')).forEach(el=>{
          const required=el.scrollWidth;
          if(required>el.clientWidth+1&&unit>0)el.style.gridColumn='span '+Math.min(columns,Math.ceil((required+gap+2)/unit));
        });
      });
      section.remove();
    });
    let current=answerRoot,sectionCount=0;
    const pages=[answerRoot];
    const over=()=>current.scrollHeight>current.clientHeight+1;
    const newPage=()=>{
      const next=answerRoot.cloneNode(false);
      next.removeAttribute('id');
      next.classList.add('nm-answer-continuation');
      next.append(answerHead.cloneNode(true),answerFoot.cloneNode(true));
      current.after(next);current=next;pages.push(next);sectionCount=0;
    };
    /* 한 유형의 답이 한 쪽보다 길면(2026-11-25 하루 20문항으로 한 유형이 36문항까지 늘었다) 그 유형의 마지막 답 격자를
       뒤에서부터 덜어 다음 쪽에 같은 머리말로 잇는다 — 예전에는 그 쪽이 아래로 넘쳤다. */
    const splitSection=section=>{
      const head=section.querySelector(':scope > .nm-ak-subhead'),rest=section.cloneNode(false);
      if(head)rest.append(head.cloneNode(true));
      /* 답 줄이 섹션 바로 아래 조각(.nm-ak-page 등)으로 놓인 꼴은 그 조각을, 아니면 마지막 답 격자의 칸을 덜어낸다 */
      const parts=[...section.children].filter(el=>el!==head);
      if(parts.length>=2){
        const moved=[];
        while(over()&&parts.length-moved.length>1){const el=parts[parts.length-1-moved.length];moved.unshift(el);el.remove();}
        moved.forEach(el=>rest.append(el));
        if(moved.length)return rest;
      }
      const grids=section.querySelectorAll('.nm-ak-grid'),grid=grids[grids.length-1];
      if(!grid||grid.children.length<2)return null;
      const tail=grid.cloneNode(false);rest.append(tail);
      while(over()&&grid.children.length>1)tail.prepend(grid.lastElementChild);
      return tail.children.length?rest:null;
    };
    const place=section=>{
      current.insertBefore(section,current.lastElementChild);
      if(over()&&sectionCount){newPage();current.insertBefore(section,current.lastElementChild);}
      sectionCount++;
      if(over()){
        // Fonts and print media trigger further pagination. Splitting an
        // original section loses its continuation on the next pass.
        const copy=section.cloneNode(true);
        section.replaceWith(copy);
        const rest=splitSection(copy);
        if(rest){newPage();place(rest);}
      }
    };
    answerSections.forEach(place);
    if(!opts.pacing){
      const count=totalPages+pages.length-1;
      sheet.querySelectorAll('.nm-w2-pg').forEach(el=>{el.textContent=el.textContent.replace(/\/\s*\d+$/, '/ '+count);});
      pages.forEach((page,i)=>{page.querySelector('.nm-w2-pg').textContent=(pg+i)+' / '+count;});
      const coverCount=sheet.querySelector('[data-nm-cover-total]');
      if(coverCount)coverCount.textContent=lk(`문제 ${allProblems.length}문항 · 총 ${count}쪽`,`${allProblems.length} QUESTIONS · ${count} PAGES`,`${allProblems.length}题 · 共${count}页`);
      const keyPages=sheet.querySelector('[data-nm-cover-key-pages]');
      if(keyPages)keyPages.textContent=pg+(pages.length>1?'–'+(pg+pages.length-1):'')+lk('쪽','p.','页');
    }
  }
  paginateAnswers();
  // Print media can change available width and line wrapping after screen layout.
  // Re-measure the existing answer blocks rather than clipping the last line.
  const printMedia=window.matchMedia('print');
  const repaginateForPrint=()=>{
    if(!sheet.isConnected){printMedia.removeEventListener('change',repaginateForPrint);return;}
    if(printMedia.matches)requestAnimationFrame(paginateAnswers);
  };
  printMedia.addEventListener('change',repaginateForPrint);
  const fontsReady=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
  // A print sheet includes off-screen pages. Lazy images otherwise keep decode()
  // pending until a scroll that never happens before automatic printing.
  const printImages=[...sheet.querySelectorAll('img')];
  printImages.forEach(img=>{img.loading='eager';});
  const ready=Promise.all([fontsReady,...printImages.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve())]);
  window.NM_LAST_PRINT_READY=ready;
  fitOverflowingPages(sheet);
  const refit=()=>{if(sheet.isConnected&&printMedia.matches)requestAnimationFrame(()=>fitOverflowingPages(sheet));};
  printMedia.addEventListener('change',refit);
  ready.then(()=>{
    fitOverflowingPages(sheet);
    paginateAnswers();
    if(!window.NM_NO_AUTOPRINT)setTimeout(()=>window.print(),350);
  });
}

/* 스레드 레벨 params 가져오기 */
function getLevelParams(threadId, lv){
  const th = (window.NM_THREADS || {})[threadId];
  if(!th) return {};
  const lvObj = (th.levels || []).find(l => l.id === lv);
  const params=lvObj ? lvObj.params : {};
  return W2_C0?{...params,c0:W2_C0}:params;
}

/* 생성기 호출: NM_TGEN[genKey](params, rng) → problem */
/* 가로셈·세로셈 나누기(2026-09-19, 원장 "덧셈뺄셈과 세로 가로 세분화해야 돼") —
   레벨 params 의 orient('h'|'v')를 문항에 실어 배치를 고정한다. 'v' 면 회차 전체가 세로셈 칸으로,
   'h' 면 같은 식이라도 가로로 인쇄된다(전에는 판정이 자동이라 학생이 고를 수 없었다). */
function applyOrient(p, params){
  const o = params && params.orient;
  if(!p || !o) return p;
  p.orient = o;
  if(o === 'v' && !p.widget) p.widget = 'vertical';
  return p;
}
function generateProblem(threadId, lv, rng){
  const th = (window.NM_THREADS || {})[threadId];
  if(!th){ return {tex:`[${threadId} ?]`, answer:0, prompt:{ko:'',en:'',zh:''}}; }
  const genKey = th.gen;
  const params = getLevelParams(threadId, lv);
  const gen = (window.NM_TGEN || {})[genKey];
  if(gen){ return applyOrient(window.NM_C0?NM_C0.generate(threadId,lv,params,rng,gen):gen(params,rng),params); }
  /* 생성기가 없을 때 — 눈에 보이게 실패한다(2026-09-23).
     전에는 여기서 "두 자리 + 한 자리 덧셈"을 대신 만들어 돌려줬다. 그래서 ws.html 이
     mid9·mid10 을 안 싣고 있던 동안 중2·중3 주간 학습지가 개념 문장은 「함수와 함숫값」인데
     문제는 88+8= 로 찍혀 학부모에게 나갔고, 오류가 하나도 안 떠서 아무도 몰랐다.
     바로 위 "스레드가 없을 때"처럼 표시를 남긴다 — 틀린 문제보다 빈 칸이 낫다. */
  if(typeof console !== 'undefined') console.error(`[exam] 생성기 없음: ${threadId} → ${genKey} — 이 페이지가 engine/threads 파일을 빠뜨렸다`);
  return { tex:`\\text{[${threadId} 생성기 없음]}`, answer:0, missingGen:true, prompt:{ko:'',en:'',zh:''} };
}

/* 문제 배열 생성 (시드 재현 가능) */
/* ── 회차 안 난이도 램프(2026-09-05, 원장 "개념은 받아내림인데 연습문제엔 하나도 없다") ──
   스레드의 다음 레벨이 '같은 연산의 한 단계 위'(params 키가 같고 mode/level 키가
   없음 — SB4 borrow:false→true, AD5 carries:1→2, ML8 easy:true→false)이면 회차의
   뒤 30%를 그 레벨에서 뽑는다. 다음 레벨이 다른 연산(MD4 mul2→div2)이면 안 한다.
   8문항 미만(드릴 미니세트·편지함 4문항)은 램프 없음. 같은 rng 흐름에서 이어 뽑으므로
   코드(시드)만으로 인쇄물·정답지·?ws= 도우미가 같은 문항을 다시 만든다. */
function rampLevelFor(threadId, lv){
  const th = window.NM_THREADS && NM_THREADS[threadId];
  if(!th || !Array.isArray(th.levels)) return null;
  const base = th.levels.find(l => l.id === lv), next = th.levels.find(l => l.id === lv + 1);
  if(!base || !next) return null;
  if(base.offLadder || next.offLadder) return null;
  // A fixed whole (5/10/100) or a tens-to-ones step is a new bond lesson,
  // not an unannounced difficulty increase within this lesson.
  if(['NS3','NS4'].includes(threadId)&&['target','step'].some(k=>(base.params||{})[k] !== (next.params||{})[k]))return null;
  const bk = Object.keys(base.params || {}).sort(), nk = Object.keys(next.params || {}).sort();
  if(!bk.length || bk.join() !== nk.join()) return null;
  if(bk.some(k => k === 'mode' || k === 'level' || k === 'digits')) return null;
  /* 연산 자체가 바뀌면 램프가 아니다(2026-09-19, 원장 "34도 두 자리 가르기에서 연습한 거지?") —
     ML1 은 L1 ×2 · L2 ÷2 라 키 이름이 같아 램프로 통과했고, ×2 회차 끝에 `34 ÷ 2` 가 "여기부터
     도전"으로 붙었다. ÷2 는 아직 배우지 않은 과정이었다(반으로 나누기 = B-02, 과정 5 4회차).
     AD7 `+`→`±`(뺄셈 섞임)·CH3 진법 변환 방향도 같은 부류. 난이도 값(자릿수 b·범위 range)은 그대로 램프. */
  const OP_KEYS = ['op', 'dir', 'kind', 'type', 'orient'];   /* orient: 가로↔세로는 난이도가 아니다(2026-09-19) */
  if(OP_KEYS.some(k => k in (base.params||{}) && String(base.params[k]) !== String(next.params[k]))) return null;
  return next.id;
}
function rampCount(threadId, lv, count){
  if(W2_C0)return 0;
  return (count >= 8 && rampLevelFor(threadId, lv)) ? Math.round(count * 0.3) : 0;
}
/* overrides(§인쇄 미리보기 편집기, 2026-09-05) — {slotIndex: seedString}. slotIndex는
   이 함수가 만드는 순서 그대로(정렬 전, 0-base) — renderRoundPages가 나중에
   sortRoundProblems로 순서를 바꾸므로, 화면에 보이는 위치와 다를 수 있다. 그래서
   각 문항에 원래 자리를 __slot으로 남겨 둔다(정렬을 거쳐도 값은 그대로 딸려간다) —
   편집기가 렌더된 칸의 data-slot을 읽어 그 자리를 다시 지정할 수 있게. 덮어쓴
   문항은 그 자리가 원래 base였는지 ramp(램프 30%)였는지 그대로 유지한다(레벨이
   갑자기 바뀌어 보이지 않도록). */
/* 중복은 재시도 한도에 도달해도 허용하지 않는다. 여러 회차의 exclude를 공유하고,
   충돌을 피한 선택은 resolvedOverrides에 구체적인 시드로 남겨 단독 코드로도 재현한다.
   후보 확보 실패 시 일부 문항이나 공유 예약을 반환하지 않고 명시적으로 중단한다. */
/* mix — [{t,lv}, ...]가 오면 한 회차 안에서 여러 스레드를 번갈아 낸다(2026-09-16).
   단계 점검 회차가 쓴다: 과정 세 개를 한 회차로 묶어야 점검이 세 쪽으로 흩어지지
   않는다. 섞인 회차에는 램프(뒤쪽 난이도 상승)를 걸지 않는다 — 점검은 실력을
   재는 자리지 한 단계 올려 보는 자리가 아니고, 섞인 상태에서 '뒤 N문항'이라는
   말 자체가 성립하지 않는다. */
/* 눈에 보이는 모양의 열쇠 — 데이터 열쇠(problemKey)는 다르지만 아이 눈에는 같은 문항을 가린다. null이면 따로 보지 않는다. */
function visibleKey(p){
  if(!p) return null;
  if(p.widget==='rodNumeral') return 'rod:'+JSON.stringify(p.expr)+':'+(p.level||'');
  /* C0는 블록 식을 가르기 그림(위 = 전체, 아래 = 아는 수 + 빈칸)으로 인쇄한다 — 4−□=1과 4=□+1이 같은 그림이 된다. */
  if(W2_C0&&p.widget==='cubes'&&p.cubes&&Number.isFinite(p.cubes.moveTo)&&Number.isFinite(p.answer)){
    const whole=p.cubes.moveTo;
    return p.answer===whole?'bondw:'+(p.cubes.piles||[]).join(','):'bond:'+whole+':'+(whole-p.answer);
  }
  if(W2_C0&&p.widget==='g13OrdPaint'&&Array.isArray(p.rows)) return 'ord:'+p.total+':'+p.rows.map(r=>r.kind+r.n+r.from).sort().join('|');
  return null;
}
/* 눈에 보이는 모양이 다 나온 뒤 이어 낼 다음 단계(2026-11-16) — 막대 기호 읽기는 1~9 아홉 가지뿐이라
   C0 7주차 12문항에서 세 개가 되풀이됐다. 주마다 60문항 약속(데이터 v1은 얼려 둠)은 지키고, 남는 자리는
   같은 유형의 다음 단계(막대 기호 덧셈, 합 9 이하)로 채운다. */
const VISIBLE_NEXT_LEVEL={'NL61@6':7};
function buildProblems(threadId, lv, count, seed, overrides, mix, exclude){
  const rng = NM_RNG.mulberry32(seed);
  const problems = [];
  const seen = new Set();
  const useMix = !!(mix && mix.length);
  const nRamp = useMix ? 0 : rampCount(threadId, lv, count);
  const rampLv = nRamp ? rampLevelFor(threadId, lv) : null;
  for(let i=0;i<count;i++){
    const useRamp = nRamp && i >= count - nRamp;
    const src = useMix ? mix[i % mix.length] : null;
    const p = drawUnique(src ? src.t : threadId,
                         src ? src.lv : (useRamp ? rampLv : lv), rng, seen, 40);
    seen.add(problemKey(p));
    if(useRamp) p.__ramp = true;
    p.__slot = i;
    problems.push(p);
  }
  const resolvedOverrides=Object.assign({},overrides||{});
  for(let idx=0;idx<problems.length;idx++){
    const wasRamp=!!problems[idx].__ramp;
    const src=useMix?mix[idx%mix.length]:{t:threadId,lv:wasRamp?rampLv:lv};
    // Include the replaced question, so a swap cannot select its old variant.
    const others=new Set(problems.map(problemKey));
    let np=problems[idx];
    if(resolvedOverrides[idx]){
      /* 끝의 _L7 = 다음 단계로 바꿔 낸 자리(VISIBLE_NEXT_LEVEL) — 시드는 그 앞부분만 쓴다. */
      const ov=String(resolvedOverrides[idx]),olv=/_L(\d+)$/.exec(ov);
      const orng=NM_RNG.mulberry32(NM_RNG.hashSeed(ov.replace(/_L\d+$/,'')+'#'+idx));
      np=drawUnique(src.t,olv?+olv[1]:src.lv,orng,others);
    }
    if(exclude && exclude.has(problemKey(np))){
      const unavailable=new Set([...others,...exclude]);
      let found=false;
      for(let attempt=0;attempt<1024;attempt++){
        const replacement=NM_RNG.hashSeed(seed+'#unique#'+idx+'#'+attempt).toString(36);
        const candidate=generateProblem(src.t,src.lv,NM_RNG.mulberry32(NM_RNG.hashSeed(replacement+'#'+idx)));
        if(unavailable.has(problemKey(candidate))) continue;
        np=candidate;resolvedOverrides[idx]=replacement;found=true;break;
      }
      if(!found) throw uniquePoolError(src.t,src.lv);
    }
    if(wasRamp) np.__ramp=true;
    np.__slot=idx;
    np.__uniqueKey=problemKey(np);
    problems[idx]=np;
  }
  /* 보이는 모양이 같은 문항(2026-11-15) — 데이터는 달라도 종이·화면에서 똑같이 보이는 문항(막대 기호 보기 순서,
     C0의 블록·몇째 칠하기)이 한 회차에 겹치지 않게, 아직 안 나온 모양이 있으면 그것으로 바꾼다.
     모양 수보다 문항이 많으면(막대 기호 9개·12문항) 모든 모양이 한 번씩 나온 뒤에만 겹친다. 시드에서 정해져 다시 만들어도 같다. */
  const visSeen=new Set();
  for(let idx=0;idx<problems.length;idx++){
    const v=visibleKey(problems[idx]);
    if(!v) continue;
    if(visSeen.has(v)){
      const wasRamp=!!problems[idx].__ramp;
      const src=useMix?mix[idx%mix.length]:{t:threadId,lv:wasRamp?rampLv:lv};
      const unavailable=new Set([...problems.map(problemKey),...(exclude||[])]);
      for(let attempt=0;attempt<96;attempt++){
        const replacement=NM_RNG.hashSeed(seed+'#vis#'+idx+'#'+attempt).toString(36);
        const nextLv=attempt>=48&&!useMix?VISIBLE_NEXT_LEVEL[src.t+'@'+src.lv]:null;
        const cand=generateProblem(src.t,nextLv||src.lv,NM_RNG.mulberry32(NM_RNG.hashSeed(replacement+'#'+idx)));
        const cv=visibleKey(cand);
        if(!cv||visSeen.has(cv)||unavailable.has(problemKey(cand))) continue;
        if(wasRamp) cand.__ramp=true;
        cand.__slot=idx;cand.__uniqueKey=problemKey(cand);
        problems[idx]=cand;resolvedOverrides[idx]=nextLv?replacement+'_L'+nextLv:replacement;break;
      }
    }
    visSeen.add(visibleKey(problems[idx]));
  }
  // Commit the shared reservation only after the entire round succeeded.
  if(exclude) problems.forEach(p=>exclude.add(problemKey(p)));
  Object.defineProperty(problems,'resolvedOverrides',{value:resolvedOverrides});
  return problems;
}

/* 학습지 코드 → 설정 파싱. 기본형 뒤에 `~` 구간이 붙을 수 있다(인쇄 미리보기
   편집기, 2026-09-05) — `~3.k9f2`(슬롯 3번 문항을 시드 k9f2로 다시 만듦),
   `~g.zz12`(따라 풀기 3문항을 시드 zz12로 다시 만듦). 순서·개수 상관없음. */
function parseWorksheetCode(code){
  const parts = String(code||'').split('~');
  const m = parts[0].match(/^#?([A-Z0-9]+)-L(\d+)x(\d+)-([a-z0-9]+)$/i);
  if(!m) return null;
  const result = { thread:m[1], level:parseInt(m[2]), count:parseInt(m[3]), seed:m[4] };
  const overrides = {};
  let guideSeed = null, exampleSkip=null;
  const guideSkips=[];
  for(let i=1;i<parts.length;i++){
    const seg = parts[i];
    const gm = seg.match(/^g\.([a-z0-9]+)$/i);
    if(gm){ guideSeed = gm[1]; continue; }
    const em = seg.match(/^e\.(\d+)$/i);
    if(em){
      const skip=parseInt(em[1],10);
      if(skip>MAX_UNIQUE_SKIP) return null;
      exampleSkip=skip;continue;
    }
    const gsm = seg.match(/^gs([0-2])\.(\d+)$/i);
    if(gsm){
      const skip=parseInt(gsm[2],10);
      if(skip>MAX_UNIQUE_SKIP) return null;
      guideSkips[parseInt(gsm[1],10)]=skip;continue;
    }
    const om = seg.match(/^(\d+)\.([a-z0-9]+(?:_L\d+)?)$/i);
    if(om) overrides[parseInt(om[1],10)] = om[2];
  }
  if(Object.keys(overrides).length) result.overrides = overrides;
  if(guideSeed) result.guideSeed = guideSeed;
  if(exampleSkip!=null) result.exampleSkip=exampleSkip;
  if(guideSkips.length) result.guideSkips=guideSkips.map(n=>Number.isInteger(n)?n:0);
  return result;
}

/* ────────────────────────────────────────────────────────
   공개 API
   ──────────────────────────────────────────────────────── */
/* ── 단계 점검 회차 (2026-09-16) ──
   원장 지시 "학습지 모드에도 단계마다 넣어". 앱의 연산 점검과 같은 자리 —
   과정 3개마다 한 번(과정 3·6·9…) — 에 학습지에도 점검 회차를 얹는다.
   ★ 세 과정을 **한 회차**로 묶는다(threadMix). 과정마다 회차를 따로 만들면 점검이
     세 쪽으로 흩어져 주간 학습지가 세 장 두꺼워진다.
   ★ 가르치지 않는다(noTeach) — 개념 설명·★예시·따라풀기를 얹으면 푸는 법을 옆에
     펴 놓고 실력을 재는 꼴이다.
   그 세 과정이 실제로 쓴 드릴 재료만 쓴다(새 재료를 지어내지 않는다). */
function stageCheckItem(course, courseKey, seedBase){
  const C = window.NM_COURSES || {};
  const n = course && course.order;
  if(!n || n % 3 !== 0) return null;
  const mix = [];
  for(let k = n - 2; k <= n; k++){
    const c = C['C' + k]; if(!c) continue;
    const pool = [];
    (c.sessions||[]).forEach(ss => (ss.drills||[]).forEach(d => {
      if(!(window.NM_THREADS||{})[d.t]) return;
      if(pool.some(x => x.t === d.t)) return;
      pool.push({ t:d.t, lv:d.lv });
    }));
    if(!pool.length) continue;
    /* 과정마다 넷 — 재료 전체에 고루 퍼지게(앞에서부터 집으면 뒤 재료를 영영 안 묻는다) */
    for(let i = 0; i < 4; i++){
      pool.length && mix.push(pool[Math.min(pool.length - 1, Math.floor(i * pool.length / 4))]);
    }
  }
  if(!mix.length) return null;
  return {
    thread: mix[0].t, level: mix[0].lv, threadMix: mix, noTeach: true,
    n: mix.length, count: mix.length,
    topicName: lk('단계 점검 · 과정 ','Stage check · Courses ','阶段检查 · 课程 ') + (n - 2) + '~' + n,
    instr: { ko:'지금까지 배운 것을 모아서 풀어 보세요. 새로 배우는 것은 없어요.',
             en:'A round-up of everything so far. Nothing new here.',
             zh:'把学过的内容集中做一遍，没有新内容。' },
    seed: seedBase + 'stagechk'
  };
}

/* 중·고등 수업 묶음은 정규 회차의 참조다. 원본 회차·진도 번호는 바꾸지 않는다. */
function highLessons(course){ return course && course.studyPlan && course.studyPlan.lessons || null; }
/* A high-school source session may introduce several topics. Its matching notes
   can be several sessions (even a whole printed lesson) later. Place each note
   once, directly before its first drill. Keep the canonical sessions, drill
   order and generator seeds intact for printed, personal and scheduled sets. */
function highSchoolItems(course,sessionNo,school,makeNote){
  const threads=window.NM_THREADS||{},first=new Map(),before=new Map();
  course.sessions.forEach((s,i)=>{
    if(s.test)return;
    (s.school||s.drills||[]).forEach((d,j)=>{
      const id=threads[d.t]?.unit;
      if(id&&!first.has(id))first.set(id,{session:i+1,index:j});
    });
  });
  course.sessions.forEach((s,i)=>{
    if(s.test)return;
    (s.magic||[]).forEach((uid,mi)=>{
      // A standalone concept without a matching drill stays in its own session.
      const slot=first.get(uid)||{session:i+1,index:0};
      if(slot.session!==sessionNo)return;
      const note=makeNote(uid,mi,i+1);
      if(!note)return;
      if(!before.has(slot.index))before.set(slot.index,[]);
      before.get(slot.index).push(note);
    });
  });
  if(!school.length)return before.get(0)||[];
  return school.flatMap((item,j)=>[...(before.get(j)||[]),item]);
}
function compactHighEnvelope(course, courseKey, weekKey, opts){
  const pacing=window.NM_HIGH_PACING, lessons=highLessons(course);
  if(!pacing || !lessons || !opts.compactHigh || opts.legacySession)return null;
  const lesson=pacing.select(course,{k:opts.k||1,startSession:opts.startSession,lesson:opts.lesson});
  if(!lesson)return null;
  const sourceIndices=lesson.sourceIndices, items=[], units=[];
  const k=opts.k===2?2:1;
  const middle=/^middle[123]$/.test(course.tier),cadence=opts.cad==='w2'||k===2?'w2':'w1';
  const amount=opts.amount==null?getAmount():normAmount(opts.amount);
  const sk=opts.standard?'S':weekKey;   // 표준 학습지: 수업(lesson)·회차로만 정한다
  let first=null;
  sourceIndices.forEach(index=>{
    const source=course.sessions[index];
    const child=NM_EXAM.weeklyEnvelope(course,courseKey,weekKey,{...opts,compactHigh:false,legacySession:true,highConceptFirst:true,
      legacyOuterCurriculum:!!opts.legacyOuterCurriculum,k:1,
      startSession:index+1,sessionIdx:index,seedScope:'h'+lesson.index+'k'+k+'s'+index});
    if(!child)return;
    if(!first)first=child;
    const sourceItems=source.test?(source.pool||[]).map((d,i)=>({thread:d.t,level:d.lv,n:d.n,count:d.n,threadMix:[{t:d.t,lv:d.lv}],noTeach:true,
      seed:(sk+courseKey+'h'+lesson.index+(opts.standard?'':'k'+k)+'s'+index+'test'+i).toLowerCase().replace(/[^a-z0-9]/g,''),
      topicName:lk('과정 점검 · ','Course check · ','课程检查 · ')+(pickL(((window.NM_THREADS||{})[d.t]||{}).name)||d.t)}))
      :child.items.filter(it=>!String(it.seed||'').endsWith('stagechk'));
    sourceItems.forEach(it=>items.push({...it,sourceSession:courseKey+'-S'+(index+1),courseKey,legacySession:index+1,
      compactHigh:true,sessionLabel:lk('학습 '+(index+1),'Study '+(index+1),'学习 '+(index+1))}));
    child.units.forEach(id=>{if(!units.includes(id))units.push(id);});
  });
  if(!first || !items.length)return null;
  (lesson.extraPractice||[]).forEach((d,i)=>{
    const th=(window.NM_THREADS||{})[d.t],level=(th&&th.levels||[]).find(l=>l.id===d.lv);
    const levelConcept=d.t==='MD25'&&d.lv===1?{
      ko:'세제곱의 합은 x³+a³=(x+a)(x²−ax+a²)입니다. 첫 괄호는 더하기, 두 번째 괄호의 가운데 항은 빼기입니다.',
      en:'A sum of cubes factors as x³+a³=(x+a)(x²−ax+a²). The first bracket has a plus; the middle term of the second has a minus.',
      zh:'立方和分解为x³+a³=(x+a)(x²−ax+a²)，前括号是加号，后括号中间项是减号。'
    }:d.t==='MD25'&&d.lv===2?{
      ko:'세제곱의 차는 x³−a³=(x−a)(x²+ax+a²)입니다. 첫 괄호는 빼기, 두 번째 괄호의 항은 모두 더하기입니다.',
      en:'A difference of cubes factors as x³−a³=(x−a)(x²+ax+a²). The first bracket has a minus; the second has plus signs.',
      zh:'立方差分解为x³−a³=(x−a)(x²+ax+a²)，前括号是减号，后括号都是加号。'
    }:level&&level.concept;
    const levelTitle=d.t==='MD25'?d.lv===1?{ko:'세제곱의 합 인수분해',en:'Factoring a sum of cubes',zh:'立方和的因式分解'}
      :{ko:'세제곱의 차 인수분해',en:'Factoring a difference of cubes',zh:'立方差的因式分解'}:level&&level.label;
    const count=withAmount(amount,()=>scaleCount(d,d.n));
    items.push({thread:d.t,level:d.lv,n:d.n,count,levelOnly:true,levelConcept,levelTitle,
      seed:(sk+courseKey+'b'+lesson.index+'extra'+i).toLowerCase().replace(/[^a-z0-9]/g,''),
      topicName:pickL(levelTitle)||d.t,sourceSession:courseKey+'-extra',courseKey,compactHigh:true,
      sessionLabel:lk('인수분해 연결 연습','Factoring practice','因式分解练习')});
  });
  const concepts=new Set();
  items.forEach(it=>{
    if(!it.thread||it.noTeach||(it.role==='strategy'&&it.levelOnly))return;
    const key=it.thread+'@'+it.level;
    if(concepts.has(key))it.skipConcept=true;
    else concepts.add(key);
  });
  if(sourceIndices.includes(course.sessions.length-1)){
    const check=stageCheckItem(course,courseKey,(sk+courseKey+'h'+lesson.index).toLowerCase().replace(/[^a-z0-9]/g,''));
    if(check)items.push({...check,sourceSession:courseKey+'-checkpoint',courseKey,compactHigh:true});
  }
  const pair=Math.floor(lesson.index/2)*2;
  const weeklyMinutes=middle&&cadence==='w1'?(lesson.estimatedMinutes??lesson.minutes):lessons.slice(pair,pair+2).reduce((n,l)=>n+(l.estimatedMinutes??l.minutes),0);
  const wsId=(opts.standard?'S-':'W'+weekKey+'-')+courseKey+'-'+(middle?'M':'H')+(lesson.index+1)+(opts.standard&&amount!==1?'-x'+amount:'');
  const cover={...first.cover,k,cadence,code:wsId,compactHigh:true,compactMiddle:middle,
    weekLabel:first.cover.weekLabel.replace(/-1주차$/,'-'+k+'주차'),
    studyDays:middle&&cadence==='w1'?5:lesson.index%2===1?2:3,lessonMinutes:Math.round(lesson.estimatedMinutes??lesson.minutes),weeklyMinutes,amount,
    lessonIndex:lesson.index,sourceSessions:sourceIndices.map(i=>i+1),
    sessionIdx:sourceIndices[0],courseTitle:first.title+' · '+lk('수업 '+(lesson.index+1),'Lesson '+(lesson.index+1),'第'+(lesson.index+1)+'课')};
  const grade=opts.grade!=null?opts.grade:(window.NM_PRINT_GRADE?window.NM_PRINT_GRADE():undefined);
  items.forEach(it=>{it.schoolTier=SCHOOL_TIER_OF_COURSE[course.tier]||'elem';if(grade!=null)it.grade=grade;});
  return {...first,wsId,items,units,cover,k,cad:cover.cadence,lesson,sourceSessions:sourceIndices.map(i=>i+1),
    compactHigh:true,courseSessions:course.sessions.filter(s=>!s.test).length};
}
function coreHighWorksheet(envelope){
  const seenTypes=new Set();
  const items=[];
  for(const item of envelope.items){
    if(item.magicUnit || item.noTeach || item.kind==='drawing' || !item.thread){
      items.push(item);
      continue;
    }
    const type=JSON.stringify([item.thread,item.wordType,item.role,item.kind,item.threadMix]);
    if(seenTypes.has(type))continue;
    seenTypes.add(type);
    // Start with the first level assigned to each skill. Later levels are in the full edition.
    const count=Math.min(6,item.beforeTransfer || item.count || item.n || 6);
    if(item.thread==='WP15'){
      let rest=count;
      for(const source of items.slice().reverse()){
        if(source.noTeach||!source.thread||source.thread==='WP15'||source.count<=2)continue;
        const take=Math.min(rest,source.count-2);
        source.count-=take;
        rest-=take;
        if(!rest)break;
      }
      if(rest===count)continue;
      items.push({...item,count:count-rest});
      continue;
    }
    items.push({...item,count});
  }
  const wsId=envelope.wsId+'-core';
  return {...envelope,items,wsId,cover:{...envelope.cover,code:wsId,corePractice:true}};
}
/* 시작일 이후의 예정 회차만 배정한다. 달력은 실제 학습 완료 기록을 바꾸지 않는다. */
function scheduledHighEnvelope(course, courseKey, weekKey, opts){
  const pacing=window.NM_HIGH_PACING, courses=window.NM_COURSES||{};
  if(!pacing || !pacing.assignment)return null;
  const speed=Number(opts.highSpeed)>0&&Number(opts.highSpeed)<=1.5?Number(opts.highSpeed):1;
  const k=Number(opts.k)===2?2:1,cadence=opts.cad==='w2'||k===2?'w2':'w1';
  const assignment=pacing.assignment(courses,{courseKey,startSession:opts.startSession||1,
    startDate:opts.highStartDate,weekKey,cadence,speed,k});
  if(!assignment || !assignment.lessons || !assignment.lessons.length)return null;
  const selectedRefs=opts.highWholeWeek?assignment.weekLessons:assignment.lessons;
  const children=selectedRefs.map(ref=>{
    const selected=courses[ref.courseKey];
    return selected&&compactHighEnvelope(selected,ref.courseKey,weekKey,{...opts,k:1,
      highStartDate:null,startSession:ref.startSession,lesson:ref.lessonIndex});
  });
  if(children.some(child=>!child))return null;
  const items=children.flatMap(child=>child.items),units=[...new Set(children.flatMap(child=>child.units))];
  const courseKeys=[...new Set(selectedRefs.map(ref=>ref.courseKey))];
  if(courseKeys.length>1)items.forEach(it=>{it.sessionLabel=it.courseKey+' · '+(it.sessionLabel||it.topicName||'');});
  const concepts=new Set();
  items.forEach(it=>{
    if(!it.thread||it.noTeach)return;
    const key=it.thread+'@'+it.level;
    if(concepts.has(key))it.skipConcept=true;
    else concepts.add(key);
  });
  const title=courseKeys.map(key=>key+' · '+pickL(courses[key].title)).join(' / ');
  const wsId='W'+weekKey+'-'+courseKey+'-P'+(opts.highWholeWeek?'W':k)+'-V'+String(speed).replace('.','');
  const estimatedMinutes=Number(opts.highWholeWeek?assignment.weeklyMinutes:assignment.estimatedMinutes)||children.reduce((n,child)=>n+child.cover.lessonMinutes,0);
  const cover={...children[0].cover,code:wsId,k,cadence,
    weekLabel:children[0].cover.weekLabel.replace(/-[12]주차$/,'-'+k+'주차'),
    courseTitle:title+' · '+lk('수업 묶음','Lesson bundle','课程组合'),
    lessonMinutes:Math.round(estimatedMinutes),weeklyMinutes:assignment.weeklyMinutes,
    studyDays:opts.highWholeWeek||cadence==='w1'?5:k===2?2:3,assignedCourseKeys:courseKeys,highWholeWeek:!!opts.highWholeWeek,
    highPlanVersion:course.studyPlan.version};
  return {...children[0],wsId,items,units,cover,k,cad:cadence,title,
    assignment:{...assignment,lessons:selectedRefs,estimatedMinutes},
    lessons:selectedRefs,assignedCourseKeys:courseKeys,
    sourceSessions:children.flatMap(child=>child.sourceSessions),
    courseSessions:courseKeys.reduce((n,key)=>n+courses[key].sessions.filter(s=>!s.test).length,0)};
}

/* A manual plan already owns its canonical weekly references. Print those exact
   lessons together without re-running a calendar assignment or changing sources.
   startSession/sessionIndex are 1-based; lessonIndex/sourceIndices are 0-based. */
function plannedEnvelope(refs, weekKey, opts){
  opts=opts||{};
  const courses=window.NM_COURSES||{};
  if(!Array.isArray(refs)||!refs.length)return null;
  const amount=opts.amount==null?getAmount():normAmount(opts.amount),cadence=opts.cad==='w2'?'w2':'w1';
  const children=[],selectedRefs=[];
  for(let i=0;i<refs.length;i++){
    const ref=refs[i],extension=ref?.kind==='middle-extension'?window.NM_MIDDLE_EXTENSION:null;
    const canonical=extension?.reference(ref.grade,ref.extensionIndex);
    if(ref?.kind==='middle-extension'&&(!canonical||ref.extensionId!==canonical.extensionId||ref.courseKey!==canonical.courseKey
      ||ref.lessonIndex!==canonical.lessonIndex||!Array.isArray(ref.sourceIndices)||ref.sourceIndices.length))return null;
    const course=canonical?extension.course(canonical.grade,opts.legacyMiddleCurriculum):ref&&courses[ref.courseKey];
    if(!course||!Array.isArray(course.sessions))return null;
    const high=!!highLessons(course);
    let start=canonical?canonical.extensionIndex+1:ref.startSession!=null?Number(ref.startSession):ref.sessionIndex!=null?Number(ref.sessionIndex):null;
    const lesson=ref.lessonIndex!=null?Number(ref.lessonIndex):null;
    if(lesson!==null&&(!Number.isInteger(lesson)||lesson<0))return null;
    if(start===null){
      if(lesson===null)return null;
      start=high?course.studyPlan.lessons[lesson]?.startSession:lesson+1;
    }
    if(!Number.isInteger(start)||start<1||start>course.sessions.length)return null;
    const child=NM_EXAM.weeklyEnvelope(course,ref.courseKey,weekKey,{...opts,
      amount,cad:cadence,k:1,compactHigh:high,legacySession:!!canonical,highStartDate:null,
      highWholeWeek:false,startSession:start,sessionIdx:start-1,lesson:high?lesson:undefined,
      seedScope:canonical?'extension'+canonical.grade+'e'+canonical.extensionIndex+'p'+i:'plan'+i+'s'+(start-1),
      standardScope:canonical?'extension'+canonical.grade:''});
    if(!child)return null;
    if(canonical)child.compactHigh=true;
    const indices=canonical?[]:high?child.sourceSessions.map(n=>n-1):[start-1];
    // Canonical refs may include these fields as evidence. Never expand a
    // trimmed/invalid ref into an entire neighbouring lesson silently.
    if(ref.sourceIndices!=null&&(!Array.isArray(ref.sourceIndices)||JSON.stringify(ref.sourceIndices)!==JSON.stringify(indices)))return null;
    const extra=high?child.lesson.extraPractice||[]:[];
    if(ref.extraPractice!=null&&JSON.stringify(ref.extraPractice)!==JSON.stringify(extra))return null;
    child.items=child.items.map(it=>({...it,
      courseKey:ref.courseKey,sourceSession:canonical?canonical.extensionId:it.sourceSession||ref.courseKey+'-S'+start,
      ...(canonical?{compactHigh:true,middleExtension:true,extensionId:canonical.extensionId,extensionGrade:canonical.grade,extensionIndex:canonical.extensionIndex}:{legacySession:it.legacySession||start}),
      sessionLabel:canonical?lk('중'+canonical.grade+' 심화 '+start,'Grade '+(canonical.grade+6)+' extension '+start,'初'+canonical.grade+'进阶'+start)+' · '+pickL(course.sessions[start-1].title)
        :ref.courseKey+' · '+(it.sessionLabel||lk('학습 '+start,'Study '+start,'学习 '+start))}));
    children.push(child);
    selectedRefs.push({...ref,...(canonical||{}),...(canonical?{}:{startSession:start}),lessonIndex:high?child.lesson.index:start-1,
      sourceIndices:indices.slice(),...(extra.length?{extraPractice:extra.map(d=>({...d}))}:{})});
  }
  const items=children.flatMap(child=>child.items),units=[...new Set(children.flatMap(child=>child.units))];
  const courseKeys=[...new Set(selectedRefs.map(ref=>ref.courseKey))],concepts=new Set();
  items.forEach(it=>{
    if(!it.thread||it.noTeach)return;
    const key=it.thread+'@'+it.level;
    if(concepts.has(key))it.skipConcept=true;
    else concepts.add(key);
  });
  const first=children[0],compactHigh=children.every(child=>child.compactHigh);
  const estimatedMinutes=children.reduce((sum,child,i)=>{
    const minutes=Number(selectedRefs[i].estimatedMinutes??child.cover.lessonMinutes??child.session?.minutes);
    return sum+(Number.isFinite(minutes)&&minutes>0?minutes:0);
  },0);
  const extensionIds=selectedRefs.filter(ref=>ref.kind==='middle-extension').map(ref=>ref.extensionId);
  const title=extensionIds.length?[...new Set(selectedRefs.map(ref=>ref.kind==='middle-extension'?pickL(window.NM_MIDDLE_EXTENSION.course(ref.grade).title)
    :ref.courseKey+' · '+pickL(courses[ref.courseKey].title)))].join(' / '):courseKeys.map(key=>key+' · '+pickL(courses[key].title)).join(' / ');
  const identity=JSON.stringify(selectedRefs.map(ref=>extensionIds.length?[ref.kind||'core',ref.extensionId,ref.courseKey,ref.lessonIndex,ref.startSession,ref.sourceIndices]
    :[ref.courseKey,ref.lessonIndex,ref.startSession,ref.sourceIndices]));
  const wsId='W'+weekKey+'-P'+NM_RNG.hashSeed(identity+'@'+amount).toString(36);
  const cover={...first.cover,code:wsId,k:1,cadence,name:opts.name||first.cover.name||'',amount,
    weekLabel:first.cover.weekLabel.replace(/-[12]주차$/,'주차'),
    courseTitle:title+' · '+lk('이번 주 학습','This week’s learning','本周学习'),
    compactHigh,compactMiddle:compactHigh&&courseKeys.every(key=>/^middle[123]$/.test(courses[key].tier)),
    lessonMinutes:Math.round(estimatedMinutes),weeklyMinutes:estimatedMinutes,studyDays:5,
    assignedCourseKeys:courseKeys,...(extensionIds.length?{assignedExtensionIds:extensionIds,middleExtension:true,extensionGrades:[...new Set(selectedRefs.filter(ref=>ref.kind==='middle-extension').map(ref=>ref.grade))],extensionVersion:window.NM_MIDDLE_EXTENSION.version}:{}),highWholeWeek:compactHigh,planned:true};
  const groups=[...new Set(selectedRefs.map(ref=>ref.kind==='middle-extension'?'E'+ref.grade:ref.courseKey))];
  return {...first,wsId,items,units,cover,k:1,cad:cadence,title,compactHigh,planned:true,
    lessons:selectedRefs,assignedCourseKeys:courseKeys,...(extensionIds.length?{assignedExtensionIds:extensionIds}:{}),
    sourceSessions:selectedRefs.flatMap(ref=>ref.sourceIndices.map(i=>i+1)),
    courseSessions:groups.reduce((sum,key)=>sum+(key[0]==='E'?window.NM_MIDDLE_EXTENSION.course(+key.slice(1)):courses[key]).sessions.filter(s=>!s.test).length,0)};
}

const NM_EXAM = {
  matchesAnswer, scatterResponseHtml, bindScatterResponses,
  getAmount, setAmount, amounts:AMOUNTS.slice(),
  plannedEnvelope,
  // Reuse the actual print article in the story preview; no separate preview copy.
  magazineArticle(id){
    return w2MagazineArticleHtml(((window.NM_MAGAZINE || {}).articles || []).find(a => a.id === id), '');
  },
  magazineSpark(id){ return magazineSparkHtml(((window.NM_MAGAZINE || {}).articles || []).find(a => a.id === id) || {}); },
  magazineChallenge(id){ return magazineChallengeHtml(((window.NM_MAGAZINE || {}).articles || []).find(a => a.id === id) || {}); },
  magazineFeedback(id){ return magazineFeedbackHtml(((window.NM_MAGAZINE || {}).articles || []).find(a => a.id === id)); },

  /* LaTeX→평문 치환(KaTeX 미로딩 폴백). drill.html 등 다른 스코프도 이걸 재사용한다. */
  texToPlain,
  /* answerShape 정답 → \dfrac tex(테스트/검증용 노출). */
  ansTex,

  /* 좌표평면 — app/widgets.js(화면 위젯)가 렌더 시점에 불러 쓴다.
     모눈·축·곡선을 두 벌로 두면 언젠가 한쪽만 고쳐져 학습지와 화면이 갈린다. */
  curvePath, graphGeom, graphPaperSvg, numberLineSvg,

  /* 학습지 코드 생성 */
  worksheetCode(config){
    const { thread, level, count, seed, overrides, guideSeed, exampleSkip, guideSkips } = config;
    let code = `#${thread}-L${level}x${count}-${seed}`;
    if(overrides){
      Object.keys(overrides).map(k => parseInt(k,10)).filter(k => Number.isInteger(k) && overrides[k])
        .sort((a,b) => a-b)
        .forEach(k => { code += `~${k}.${overrides[k]}`; });
    }
    if(guideSeed) code += `~g.${guideSeed}`;
    if(exampleSkip!=null && (!Number.isInteger(exampleSkip)||exampleSkip<0||exampleSkip>MAX_UNIQUE_SKIP)){
      throw new RangeError('Invalid worksheet replay skip.');
    }
    if(Number.isInteger(exampleSkip)&&exampleSkip>0) code += `~e.${exampleSkip}`;
    if(Array.isArray(guideSkips)) guideSkips.forEach((skip,i)=>{
      if(skip!=null && (!Number.isInteger(skip)||skip<0||skip>MAX_UNIQUE_SKIP)){
        throw new RangeError('Invalid worksheet replay skip.');
      }
      if(Number.isInteger(skip)&&skip>0) code += `~gs${i}.${skip}`;
    });
    return code;
  },

  /* 학습지 코드 → 설정 파싱 (main.js의 ?ws= 도우미 화면이 사용). 실패 시 null. */
  parseWorksheetCode,

  /* 학습지 ID(코드) → 개념 화면 QR URL. main.js도 같은 규약을 써야 하면 이걸 재사용할 것. */
  worksheetUrl: wsUrlFromCode,

  /* QR 인라인 SVG 문자열(모듈 격자 그대로, 폰트/이미지 의존 없음). */
  qrSvg,

  /* 스레드+레벨 → 관련 유닛 해석({threadId, thread, unitId, unit}) — 학습지 도우미
     화면(main.js)과 인쇄 개념 페이지가 같은 매핑을 쓴다. */
  resolveConceptUnit,

  /* 문제 배열 생성(시드 재현 가능) — 이미 내부에 있던 함수를 노출만 한다.
     drill.html의 서랍장 미리보기가 재사용(2026-08-28, 리디자인). 생성 로직은 그대로. */
  buildProblems,
  problemKey,
  /* 독셈 과정 빈칸(2026-09-26) — scripts/check-creative-process.js 가 같은 함수로 확인한다 */
  applyProcessBlank, processBlankIndexes, trainIsBare,
  /* Training Course 칸 짜임(풀이 줄 · "=" 로 이을지 · 답 줄) — scripts/check-train-steps.js */
  trainCellPlan,
  processInternals: { cpBuild, cpExprLine, cpSourceLines, cpOf, cpEval, applyTrainColor },

  /* 문장제 변환 노출 — drill.html 미리보기가 유형(숫자/문장제) 선택을 그대로 비추는 데 쓴다. */
  applyWordProblems,

  /* 최대잉여법 비례 배분 — 검증 하네스 노출용(로드맵 세션 20문항/페이지, 2026-09-04).
     순수 함수라 브라우저 없이도 Node에서 그대로 돌릴 수 있다. */
  proportionalSplit,

  /* items(드릴 목록, 가중치=n|count|weight)를 목표 총 문항 수로 나눠 문제를 만든다 —
     renderMixedSheet가 쓰는 그 로직 그대로. 검증 하네스가 실제 화면을 열지 않고도
     세션당 20문항 분배·결정성(같은 시드→같은 결과)을 확인하는 데 쓴다. */
  buildMixedProblemSet,

  /* ── 1. 시험 설정 화면 ── */
  renderExamSetup(container, onStart, opts){
    opts = opts || {};
    /* 2026-07-13: 디딤돌 연산 실제 목차(사용자 캡처, ebook.didimdol.co.kr) 기준 교과 순서 +
       docssam만의 2단 구성 — 각 학기는 두 층으로 이뤄진다:
       ① 교과 핵심: 실제 디딤돌 책의 학습 진행 순서 그대로 (학년 배치·순서 검증됨)
       ② ✨연산 마법(magic:true): 그 학기 내용과 맞물리는 "계산이 빨라지는 전략" 스킬 —
          보수·두배수·짝묶기·더 빼고 돌려받기·식의 변형·몇십곱·19단/99단/기준곱·가우스 합·
          제곱수·배수판별 등 수의 마법 고유 스레드를 학년 난이도에 맞춰 배치.
          단순 반복 드릴이 아니라 "원리로 빨라지는" 경험이 이 앱의 정체성. */
    const GRADES = {
      '1A':{label:'1학년 1학기',emoji:'🌱',subs:[
        {label:'모으기 · 가르기',thread:'NS2',level:2,desc:'9까지',
          concept:'두 수를 모으거나, 하나의 수를 둘로 가를 수 있어요.\n예) 3과 4를 모으면 7 / 7을 가르면 3과 4'},
        {label:'합이 9까지인 덧셈',thread:'AD1',level:1,desc:'한 자리 덧셈',
          concept:'두 수를 더해요(+). 합이 9를 넘지 않아요.\n예) 3 + 2 = 5'},
        {label:'한 자리 수의 뺄셈',thread:'SB1',level:1,desc:'9까지',
          concept:'큰 수에서 작은 수를 빼요(−).\n예) 7 − 3 = 4'},
        {label:'10 가르기 · 모으기',thread:'NS3',level:2,desc:'보수 10',
          concept:'더하면 10이 되는 두 수를 찾아요.\n예) 3 + □ = 10  →  □ = 7'},
        {label:'보수 5 마법',thread:'NS3',level:1,desc:'더해서 5',magic:true,
          concept:'더해서 5가 되는 짝(1·4, 2·3)을 외워두면\n손가락을 안 세도 셈이 빨라져요!'},
        {label:'두 배 수 마법',thread:'NS5',level:1,desc:'1~10 두 배',magic:true,
          concept:'1+1=2, 2+2=4, 3+3=6 … 두 배 수는 눈 감고도!\n4+5는 "4+4보다 1 큰 수"로 바로 나와요.'},
      ]},
      '1B':{label:'1학년 2학기',emoji:'🌿',subs:[
        {label:'세 수의 덧셈',thread:'AD2',level:2,desc:'10 만들어 더하기',
          concept:'세 수를 더할 때 합이 10이 되는 두 수를 먼저 찾아 묶어요.\n예) 3 + 7 + 5 = 10 + 5 = 15'},
        {label:'받아올림 있는 덧셈',thread:'AD2',level:1,desc:'몇+몇',
          concept:'한 자리 수끼리 더해서 10이 넘으면 받아올림해요.\n예) 8 + 5 = 13'},
        {label:'두 자리 + 한 자리',thread:'AD3',level:1,desc:'올림 없음',
          concept:'두 자리 수에 한 자리 수를 더해요. 일의 자리 합이 9 이하예요.\n예) 32 + 5 = 37'},
        {label:'두 자리 − 한 자리',thread:'SB3',level:1,desc:'내림 없음',
          concept:'두 자리 수에서 한 자리 수를 빼요. 일의 자리가 충분해요.\n예) 47 − 3 = 44'},
        {label:'몇십 덧뺄 마법',thread:'AD4',level:1,desc:'10·20·30…',magic:true,
          concept:'몇십끼리는 십 묶음으로 세면 한 번에!\n예) 20+30 → 2묶음+3묶음 = 5묶음 = 50'},
        {label:'몇십−몇 마법',thread:'SB2',level:1,desc:'30−7 같은 꼴',magic:true,
          concept:'몇십에서 한 자리를 뺄 때는 10에서 먼저 빼요.\n예) 30−7 → 10−7=3 → 20+3=23'},
      ]},
      '2A':{label:'2학년 1학기',emoji:'🌷',subs:[
        {label:'(두)+(한) 받아올림',thread:'AD3',level:2,desc:'몇십몇+몇',
          concept:'일의 자리 합이 10 이상이면 십의 자리로 올려요.\n예) 37 + 5 = 42  (7+5=12, 1 올림)'},
        {label:'(두)+(두) 올림 없음',thread:'AD5',level:1,desc:'몇십몇+몇십몇',
          concept:'자리끼리 그냥 더하면 끝이에요. 윗자리로 보낼 것이 없어요.\n예) 23 + 45 = 68'},
        {label:'(두)+(두) 올림 1회',thread:'AD5',level:2,desc:'일의 자리 올림',
          concept:'일의 자리 합이 10을 넘으면 10을 묶어 십의 자리로 1을 올려요.\n예) 47 + 38 = 85  (7+8=15, 1 올림)'},
        {label:'(두)+(두) 올림 두 번',thread:'AD5',level:4,desc:'연속 올림',
          concept:'올린 1을 더한 십의 자리가 또 10을 넘어요.\n예) 47 + 68 = 115  (두 번 올림)'},
        {label:'(두)−(한) 받아내림',thread:'SB3',level:2,desc:'몇십몇−몇',
          concept:'일의 자리가 모자라면 십의 자리에서 10을 빌려요.\n예) 43 − 7 = 36'},
        {label:'(두)−(두) 받아내림',thread:'SB4',level:2,desc:'몇십몇−몇십몇',
          concept:'두 자리 수끼리 빼요. 받아내림에 주의해요.\n예) 73 − 48 = 25'},
        {label:'더 빼고 돌려받기',thread:'SB5',level:1,desc:'−9는 −10+1',magic:true,
          concept:'7, 8, 9를 뺄 때는 10을 빼고 돌려받아요!\n예) 45−9 = 45−10+1 = 36\n받아내림 없이도 답이 나오는 마법!'},
        {label:'100−수 마법',thread:'SB2',level:2,desc:'100에서 빼기',magic:true,
          concept:'100에서 뺄 때는 몇십을 먼저, 몇을 나중에.\n예) 100−36 → 100−30=70 → 70−6=64'},
      ]},
      '2B':{label:'2학년 2학기',emoji:'🌻',subs:[
        {label:'2 · 5단 곱셈구구',thread:'ML2',level:4,desc:'2단, 5단',
          concept:'같은 수를 여러 번 더하는 것이 곱셈이에요.\n2단: 2×1=2, 2×2=4 …\n5단은 끝자리가 항상 0 또는 5!'},
        {label:'3 · 6단 곱셈구구',thread:'ML2',level:5,desc:'3단, 6단',
          concept:'3단: 3×1=3, 3×2=6, 3×3=9 …\n6단은 3단의 두 배예요: 6×n = 3×n×2'},
        {label:'4 · 8단 곱셈구구',thread:'ML3',level:4,desc:'4단, 8단',
          concept:'4단: 4×1=4, 4×2=8 …\n8단은 4단의 두 배예요: 8×n = 4×n×2'},
        {label:'7 · 9단 곱셈구구',thread:'ML3',level:5,desc:'7단, 9단',
          concept:'9단 팁: 십의 자리는 1씩 늘고, 일의 자리는 1씩 줄어요.\n예) 9×1=09, 9×2=18, 9×3=27 …'},
        {label:'곱셈구구 종합',thread:'ML4',level:1,desc:'2~9단 혼합',
          concept:'2단부터 9단까지 모두 섞어서 연습해요.\n팁: a×b = b×a (순서를 바꿔도 같아요!)'},
        {label:'배와 반 마법',thread:'ML1',level:1,desc:'×2 감각',magic:true,
          concept:'두 배에 익숙해지면 구구단이 반으로 줄어요!\n4단 = 2단의 두 배, 8단 = 4단의 두 배, 6단 = 3단의 두 배'},
        {label:'거꾸로 구구단',thread:'ML4',level:2,desc:'□×n = 답',magic:true,
          concept:'곱셈식의 빈칸을 구구단으로 거꾸로 찾아요.\n예) 3×□=18 → 3단에서 18 찾기 → □=6\n3학년 나눗셈을 미리 준비하는 마법!'},
      ]},
      '3A':{label:'3학년 1학기',emoji:'🌼',subs:[
        {label:'세 자리 덧셈(올림 없음)',thread:'AD6',level:3,desc:'3자리+3자리',
          concept:'일→십→백 순서로 더해요. 올릴 것이 없으면 자리마다 따로 더하면 끝이에요.\n예) 324 + 153 = 477'},
        {label:'세 자리 덧셈(연속 올림)',thread:'AD6',level:5,desc:'올림이 연달아',
          concept:'일의 자리에서 올리고 십의 자리에서 또 올려요.\n예) 478 + 365 = 843'},
        {label:'세 자리 뺄셈(내림 없음)',thread:'SB6',level:1,desc:'3자리−3자리',
          concept:'윗수의 각 자리가 더 크면 그냥 빼면 돼요.\n예) 768 − 342 = 426'},
        {label:'세 자리 뺄셈(연속 내림)',thread:'SB6',level:3,desc:'빌리고 또 빌리기',
          concept:'빌린 자리가 또 모자라면 그 윗자리에서 다시 빌려요.\n예) 723 − 489 = 234'},
        {label:'0에서 빌리기',thread:'SB6',level:4,desc:'302−147 꼴',magic:true,
          concept:'빌리려는 자리가 0이면 그 윗자리에서 먼저 빌려 와야 해요.\n예) 302 − 147 → 십의 자리 0이 백에서 빌려 10이 된 뒤 일의 자리에 빌려 줘요 = 155'},
        {label:'나눗셈의 기초',thread:'DV2',level:1,desc:'구구단 안에서',
          concept:'같은 수씩 나누는 것이 나눗셈이에요.\n예) 12 ÷ 4 = 3  →  4씩 3묶음\n곱셈의 반대로 생각해요: 4 × □ = 12'},
        {label:'(두)×(한) 올림 없음',thread:'ML6',level:1,desc:'두 자리 곱셈',
          concept:'두 자리 수 × 한 자리 수. 자리를 나눠 곱한 뒤 더해요.\n예) 23 × 3 = (20×3) + (3×3) = 60 + 9 = 69'},
        {label:'(두)×(한) 올림',thread:'ML6',level:5,desc:'올림 두 번',
          concept:'일의 자리에서 올린 수를 십의 자리 곱에 더해요.\n예) 45 × 3 → 5×3=15(1 올림), 4×3=12에 1을 더해 13 → 135'},
        {label:'짝 묶기 마법',thread:'AD8',level:1,desc:'합10 짝 먼저',magic:true,
          concept:'여러 수를 더할 땐 합이 10이 되는 짝부터!\n예) 3+7+5+5 = (3+7)+(5+5) = 10+10 = 20'},
        {label:'식 변형 마법',thread:'SB7',level:1,desc:'끼리끼리 묶기',magic:true,
          concept:'순서를 바꿔 계산하기 쉬운 짝을 만들어요.\n예) 23+15+7+5 = (23+7)+(15+5) = 30+20 = 50'},
      ]},
      '3B':{label:'3학년 2학기',emoji:'🍀',subs:[
        {label:'(세)×(한) 올림 없음',thread:'ML7',level:1,desc:'세 자리 곱셈',
          concept:'백·십·일을 따로 곱한 뒤 더해요.\n예) 123 × 3 = 900 + 60 + 9 = 369'},
        {label:'(세)×(한) 세로셈',thread:'ML7',level:5,desc:'올림 섞기',
          concept:'세 자리 수 × 한 자리 수를 세로셈으로 계산해요.\n예) 234 × 3 = 702'},
        {label:'(두)×(몇십)',thread:'ML8',level:1,desc:'몇십 곱하기',
          concept:'몇십을 곱할 땐 십의 자리만 곱하고 끝에 0을 하나 붙여요.\n예) 24 × 30 = (24×3) 뒤에 0 → 720'},
        {label:'(두)×(두) 올림 없음',thread:'ML8',level:2,desc:'두 자리×두 자리',
          concept:'두 자리 수끼리 곱해요. 분배법칙으로 나눠 계산해요.\n예) 12 × 34 = (12×30) + (12×4) = 360 + 48 = 408'},
        {label:'나머지 있는 나눗셈',thread:'DV3',level:1,desc:'두 자리÷한 자리',
          concept:'나눠도 남는 수가 나머지예요. 나머지 < 나누는 수!\n예) 17 ÷ 5 = 3 … 2  (5×3=15, 17−15=2)'},
        {label:'(세)÷(한) 나머지없음',thread:'DV4',level:1,desc:'몫이 딱 떨어짐',
          concept:'세 자리 수를 한 자리 수로 나눠요. 몫이 딱 떨어져요.\n예) 132 ÷ 4 = 33'},
        {label:'(세)÷(한) 나머지있음',thread:'DV4',level:2,desc:'나머지 있음',
          concept:'나눠도 남는 수(나머지)가 생겨요.\n예) 137 ÷ 4 = 34 … 1  (확인: 4×34+1=137)'},
        {label:'몇십 곱 마법',thread:'ML5',level:2,desc:'20×30 한 번에',magic:true,
          concept:'몇십×몇십은 앞자리끼리 곱하고 0을 붙여요.\n예) 20×30 → 2×3=6 → 600\n큰 곱셈의 어림값도 이걸로 빨라져요!'},
        {label:'크게 빼고 돌려받기',thread:'SB5',level:2,desc:'−98은 −100+2',magic:true,
          concept:'끝이 7·8·9인 수를 뺄 때는 몇십·몇백으로 올려 빼고 돌려받아요.\n예) 234−98 = 234−100+2 = 136'},
      ]},
      '4A':{label:'4학년 1학기',emoji:'🌺',subs:[
        {label:'(세)×(몇십)',thread:'ML9',level:1,desc:'몇십 곱하기',
          concept:'몇십을 곱할 땐 십의 자리만 곱하고 끝에 0을 하나 붙여요.\n예) 164 × 50 = (164×5) 뒤에 0 → 8200'},
        {label:'(세)×(두)',thread:'ML9',level:4,desc:'세 자리×두 자리',
          concept:'세 자리 수와 두 자리 수의 곱셈이에요. 두 줄로 나눠 곱한 뒤 더해요.\n예) 234 × 56 = (234×6) + (234×50) = 1404 + 11700 = 13104'},
        {label:'(두)÷(두)',thread:'DV5',level:1,desc:'두 자리로 나누기',
          concept:'두 자리 수로 나누는 나눗셈이에요. 몫을 어림해서 찾아요.\n예) 78 ÷ 13 = 6'},
        {label:'(세)÷(두)',thread:'DV5',level:2,desc:'세 자리÷두 자리',
          concept:'앞의 두 자리를 나누는 수와 견줘 몫이 몇 자리인지 먼저 정해요.\n예) 441 ÷ 21 → 44 > 21 이니 몫은 두 자리 → 21'},
        {label:'(세)÷(두) 나머지',thread:'DV5',level:3,desc:'나머지가 있는 나눗셈',
          concept:'남은 수가 나머지예요. 나머지는 나누는 수보다 항상 작아요.\n예) 472 ÷ 22 = 21 … 10  (10 < 22)'},
        {label:'19단 마법',thread:'ML10',level:1,desc:'11~19단 암산',magic:true,
          concept:'교차 계산법으로 19단도 암산!\n예) 13×12 = (13+2)×10 + 3×2 = 150+6 = 156'},
        {label:'큰 수 ×2 · ÷2',thread:'ML1',level:3,desc:'네 자리 감각',magic:true,
          concept:'교과서 "큰 수" 단원과 짝꿍!\n큰 수도 두 배·반으로 다루면 수 감각이 자라요.\n예) 2400의 반 = 1200 / 3200의 두 배 = 6400'},
      ]},
      '4B':{label:'4학년 2학기',emoji:'🍁',subs:[
        {label:'가분수 ↔ 대분수',thread:'FR2',level:1,desc:'서로 바꾸기',
          concept:'가분수는 나눗셈으로 대분수로!\n예) 7/3 = 2와1/3 (7÷3 = 2 … 1)'},
        {label:'분모가 같은 분수 덧·뺄',thread:'FR1',level:1,desc:'진분수',
          concept:'분모가 같으면 분자끼리만 더하거나 빼요. 분모는 그대로!\n예) 3/7 + 2/7 = 5/7'},
        {label:'대분수의 덧셈',thread:'FR3',level:1,desc:'분모가 같음, 올림 없음',
          concept:'정수끼리, 분수끼리 따로 더해요!\n예) 1과2/6 + 2와3/6 = 3과5/6'},
        {label:'대분수의 뺄셈',thread:'FR3',level:2,desc:'분모가 같음, 받아내림',
          concept:'분수 부분이 부족하면 정수에서 1을 빌려요!\n예) 3과1/4 − 1과3/4 = 1과2/4'},
        {label:'소수 덧·뺄',thread:'DC1',level:1,desc:'소수 한 자리',
          concept:'소수점 아래 한 자리 수의 덧뺄셈.\n소수점끼리 자리를 맞춰 계산해요.\n예) 2.5 + 1.3 = 3.8'},
        {label:'99단 마법',thread:'ML10',level:2,desc:'99×n = 100n−n',magic:true,
          concept:'99를 곱할 땐 100을 곱하고 한 번 빼요.\n예) 99×23 = 2300−23 = 2277'},
        {label:'여러 수 한 번에',thread:'AD8',level:3,desc:'두 자리 섞인 덧셈',magic:true,
          concept:'수가 많아도 짝을 찾으면 무섭지 않아요!\n예) 14+6+8+2+5 = 20+10+5 = 35'},
      ]},
      '5A':{label:'5학년 1학기',emoji:'⭐',subs:[
        {label:'사칙 혼합계산',thread:'MX1',level:1,desc:'괄호 없음',
          concept:'괄호가 없으면 곱셈·나눗셈을 먼저 계산해요.\n예) 3 + 2 × 5 = 3 + 10 = 13'},
        {label:'괄호 혼합계산',thread:'MX1',level:2,desc:'소괄호',
          concept:'괄호 안을 가장 먼저 계산해요.\n예) (3+2) × 5 = 5 × 5 = 25'},
        {label:'최대공약수',thread:'DV7',level:2,desc:'두 수를 함께 나누는 가장 큰 수',
          concept:'두 수의 공통 약수 중 가장 큰 수예요.\n예) 12와 18의 최대공약수 = 6'},
        {label:'최소공배수',thread:'DV7',level:3,desc:'두 수의 공통 배수 중 가장 작은 수',
          concept:'두 수의 공통 배수 중 가장 작은 수예요.\n예) 4와 6의 최소공배수 = 12'},
        {label:'약분',thread:'FR5',level:1,desc:'기약분수',
          concept:'분자와 분모를 공약수로 나눠 더 간단한 분수로 만들어요.\n예) 6/8 = 3/4 (2로 약분)'},
        {label:'분모가 다른 분수 덧·뺄',thread:'FR4',level:1,desc:'통분',
          concept:'분모가 다르면 통분(공통분모 만들기)을 먼저 해요.\n예) 1/2 + 1/3 = 3/6 + 2/6 = 5/6'},
        {label:'배수 판별 마법',thread:'DV6',level:2,desc:'3·6·9 배수 찾기',magic:true,
          concept:'자릿수의 합이 3의 배수면 그 수도 3의 배수!\n예) 234 → 2+3+4=9 → 3의 배수\n약분할 공약수가 눈에 보이는 마법이에요.'},
        {label:'가우스의 합 마법',thread:'MX2',level:1,desc:'1~n 한 번에',magic:true,
          concept:'1부터 n까지의 합 = n×(n+1)÷2\n예) 1+2+…+10 = 10×11÷2 = 55\n수학자 가우스가 초등학생 때 쓴 방법!'},
      ]},
      '5B':{label:'5학년 2학기',emoji:'🌙',subs:[
        {label:'분수와 자연수의 곱셈',thread:'FR6',level:2,desc:'대분수 포함',
          concept:'자연수를 분자에 곱해요.\n예) 3 × 2/5 = 6/5 = 1과1/5'},
        {label:'진분수의 곱셈',thread:'FR6',level:1,desc:'진분수×진분수',
          concept:'분자끼리, 분모끼리 곱해요!\n예) 2/3 × 3/4 = 6/12 = 1/2'},
        {label:'분수와 소수',thread:'FR8',level:1,desc:'서로 변환',
          concept:'분수를 소수로, 소수를 분수로 바꿔요.\n예) 1/4 = 0.25'},
        {label:'소수의 곱셈',thread:'DC2',level:1,desc:'자연수·소수',
          concept:'정수처럼 곱한 뒤 소수점을 옮겨요.\n예) 0.3 × 0.2 = 0.06'},
        {label:'세 분수 곱 마법',thread:'FR6',level:3,desc:'약분 먼저!',magic:true,
          concept:'곱하기 전에 약분부터 하면 계산이 훨씬 작아져요.\n분자 셋·분모 셋을 한꺼번에 곱해요!'},
        {label:'25×4 기준곱 마법',thread:'ML10',level:3,desc:'25×4=100 활용',magic:true,
          concept:'25×4=100, 125×8=1000을 알면 큰 곱셈이 순식간에!\n예) 25×16 = 25×4×4 = 100×4 = 400'},
      ]},
      '6A':{label:'6학년 1학기',emoji:'🏆',subs:[
        {label:'분수·자연수 곱나눗셈',thread:'FR6',level:2,desc:'분수의 나눗셈 준비',
          concept:'분수와 자연수를 곱하는 연습으로 나눗셈의 기초를 다져요.\n예) 4/5 × 3 = 12/5 = 2와2/5'},
        {label:'소수 나눗셈',thread:'DC3',level:1,desc:'소수÷자연수',
          concept:'소수를 10배 해서 정수로 계산한 뒤 다시 나눠요.\n예) 3.6 ÷ 4 = 0.9'},
        {label:'비와 비율',thread:'MX3',level:1,desc:'백분율',
          concept:'비율에 100을 곱하면 백분율(%)이에요.\n예) 3/4 = 0.75 = 75%'},
        {label:'제곱수 마법',thread:'ML11',level:1,desc:'11²~20² 암기',magic:true,
          concept:'11²=121, 12²=144 … 20²=400\n제곱수를 외워두면 중학교 제곱근이 쉬워져요!'},
        {label:'홀짝 수열의 합',thread:'MX2',level:2,desc:'홀수 합 = n²',magic:true,
          concept:'1+3+5+…+(2n−1) = n² (홀수 n개의 합)\n2+4+6+…+2n = n×(n+1)\n규칙을 알면 더하지 않고도 답이 보여요!'},
      ]},
      '6B':{label:'6학년 2학기',emoji:'🎓',subs:[
        {label:'분수의 나눗셈',thread:'FR7',level:1,desc:'분수÷분수',
          concept:'나누기는 역수의 곱셈! ÷를 ×로 바꾸고 뒤 분수를 뒤집어 곱해요.\n예) 1/2 ÷ 1/4 = 1/2 × 4/1 = 2'},
        {label:'소수의 나눗셈',thread:'DC3',level:1,desc:'나누어떨어짐',
          concept:'소수 나눗셈 총정리.\n예) 4.8 ÷ 6 = 0.8'},
        {label:'(소수)÷(소수) 가로셈',thread:'DC3',level:5,desc:'소수점 똑같이 옮기기',
          concept:'나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨요.\n예) 6.72 ÷ 0.4 = 67.2 ÷ 4 = 16.8'},
        {label:'(소수)÷(소수) 세로셈',thread:'DC3',level:6,desc:'몫의 소수점 위치',
          concept:'세로셈에서도 소수점을 옮기고, 몫의 소수점은 옮긴 소수점 바로 위에 찍어요.\n예) 0.4)6.72 → 4)67.2 → 16.8'},
        {label:'비와 비율 종합',thread:'MX3',level:2,desc:'할·푼·리',
          concept:'우리나라식 소수 비율 표현이에요.\n예) 0.354 → 3할 5푼 4리'},
        {label:'혼합계산 끝판왕',thread:'MX1',level:3,desc:'중괄호까지',magic:true,
          concept:'소괄호→중괄호→곱나눗셈→덧뺄셈 순서로!\n예) {(3+5)×4−2} = {32−2} = 30\n초등 연산 6년의 총결산이에요.'},
        {label:'분수·소수 총정리',thread:'MX5',level:1,desc:'졸업 기념 마법',magic:true,
          concept:'분수와 소수를 자유자재로 넘나들며 총정리해요.\n약분·통분·변환까지 한 판에!'},
      ]},
      /* 2026-07-13: 예비 중등은 사용자 지시로 "중1 교육과정 순서"를 따른다:
         ① 소인수분해(자연수의 성질) → ② 정수와 유리수 → ③ 문자와 식·방정식 → ④ 정비례와 반비례.
         참고: 디딤돌 Pre중등 책(Drive OCR 확인)은 비례→방정식→정수 순이지만, 중1 진도 순서로 재배열함.
         ①은 기존 생성기(DV8/DV7/ML11)가 있어 바로 풀 수 있고, ②~④는 표 완성·등식의 성질형
         문제라 대응 생성기가 없어 comingSoon(개념 카드만) — 억지 매핑 대신 준비중으로 명시. */
      'PRE':{label:'예비 중등',emoji:'🚀',subs:[
        {label:'소수(素數) 판별',thread:'DV8',level:1,desc:'소수 찾기',
          concept:'약수가 1과 자기 자신뿐인 수가 소수예요.\n예) 2, 3, 5, 7, 11, 13 …\n주의: 1은 소수가 아니에요!\n중1 첫 단원 "소인수분해"의 출발점.'},
        {label:'소인수분해',thread:'DV8',level:2,desc:'소수의 곱으로',
          concept:'수를 소수의 곱으로 나타내요.\n예) 12 = 2 × 2 × 3 = 2² × 3\n작은 소수(2, 3, 5…)부터 차례로 나눠 봐요.'},
        {label:'거듭제곱',thread:'ML11',level:3,desc:'2ⁿ·3ⁿ·5ⁿ',
          concept:'같은 수를 여러 번 곱하면 거듭제곱!\n예) 2×2×2 = 2³ = 8\n소인수분해 결과를 지수로 표현할 때 꼭 필요해요.'},
        {label:'최대공약수·최소공배수',thread:'DV7',level:2,desc:'소인수분해로',
          concept:'중1에서는 소인수분해를 이용해 최대공약수를 구해요.\n예) 12=2²×3, 18=2×3² → 공통 소인수 2×3 = 6'},
        {label:'약수의 개수',thread:'DV8',level:3,desc:'(지수+1) 곱',
          concept:'소인수분해하면 약수의 개수를 세지 않고도 알 수 있어요!\n예) 12 = 2²×3 → (2+1)×(1+1) = 6개'},
        {label:'정수와 유리수',desc:'음수·수직선',comingSoon:true,
          concept:'0보다 작은 수(음수)를 포함한 정수·유리수를 수직선 위에서 비교해요.\n절댓값: 수직선에서 0으로부터 떨어진 거리.\n예) -3의 절댓값은 3'},
        {label:'덧셈·뺄셈 방정식',desc:'등식의 성질',comingSoon:true,
          concept:'모르는 수 x가 있는 등식을 방정식이라 해요.\n등식의 양쪽에 같은 수를 더하거나 빼도 등식은 그대로 성립해요.\n예) x − 9 = 12 → 양쪽에 9를 더하면 x = 21'},
        {label:'곱셈·나눗셈 방정식',desc:'등식의 성질',comingSoon:true,
          concept:'등식의 양쪽에 같은 수를 곱하거나(0이 아닌 수로) 나누어도 등식은 그대로 성립해요.\n예) x ÷ 5 = 20 → 양쪽에 5를 곱하면 x = 100'},
        {label:'혼합 방정식',desc:'×,+,− / ÷,+,−',comingSoon:true,
          concept:'x×(수)나 x÷(수)를 한 덩어리로 먼저 구한 다음 x를 구해요.\n예) x×4+5=17 → x×4=12 → x=3'},
        {label:'정비례와 반비례',desc:'대응 관계 표',comingSoon:true,
          concept:'두 수 x, y가 있을 때\n· 정비례: x가 2배, 3배… 되면 y도 2배, 3배… 돼요. (y = 정해진 수 × x)\n· 반비례: x가 2배, 3배… 되면 y는 반으로, 1/3로… 줄어요. (x × y = 정해진 수)\n예) 세발자전거 수와 전체 바퀴 수 → 정비례 / 넓이가 일정한 직사각형의 가로·세로 → 반비례'},
        {label:'제곱근 마법',thread:'MX4',level:1,desc:'√121~√400',magic:true,
          concept:'제곱해서 그 수가 되는 수를 찾아요.\n예) √144 = 12 (12×12=144)\n중3 내용을 살짝 맛보는 보너스 마법!'},
      ]},
    };
    const GRADE_ORDER = ['1A','1B','2A','2B','3A','3B','4A','4B','5A','5B','6A','6B','PRE'];
    const threads = window.NM_THREADS || {};
    const COUNT_OPTS = [10, 20, 30, 50];

    function showSectionPick(){
      container.innerHTML = `
<div class="nm-ex-sec-wrap">
  <h2 class="nm-ex-sec-title">📝 ${esc(lk('학습지 / Exam','Worksheet / Exam','学习单 / Exam'))}</h2>
  <p class="nm-ex-sec-sub">${esc(lk('어떤 방식으로 공부할까요?','How would you like to study?','想用哪种方式学习？'))}</p>
  <div class="nm-ex-sec-row">
    <button class="nm-ex-sec-card" data-sec="grade">
      <div class="nm-ex-sec-emo">📚</div>
      <div class="nm-ex-sec-name">${esc(lk('교과 연산 연습','Curriculum Practice','教材运算练习'))}</div>
      <div class="nm-ex-sec-desc">${esc(lk('1A ~ 6B 학기별 주제 선택','Pick a topic from grades 1A–6B','按1A~6B学期选择主题'))}</div>
    </button>
    <button class="nm-ex-sec-card" data-sec="magic">
      <div class="nm-ex-sec-emo">✨</div>
      <div class="nm-ex-sec-name">${esc(lk('수의 마법 탐험','Number Magic Explorer','数字魔法探险'))}</div>
      <div class="nm-ex-sec-desc">${esc(lk('학습 유형 직접 선택','Pick a skill thread directly','直接选择技能线'))}</div>
    </button>
    <button class="nm-ex-sec-card" data-sec="road">
      <div class="nm-ex-sec-emo">🛤️</div>
      <div class="nm-ex-sec-name">${esc(lk('연산 로드맵','Course Road','运算路线图'))}</div>
      <div class="nm-ex-sec-desc">${esc(lk('과정 순서 그대로 뽑기','Print along the course path','按课程路线打印'))}</div>
    </button>
  </div>
</div>`;
      container.querySelector('[data-sec="grade"]').addEventListener('click', showGradePick);
      container.querySelector('[data-sec="magic"]').addEventListener('click', showMagicForm);
      container.querySelector('[data-sec="road"]').addEventListener('click', showRoadPick);
    }

    /* ── 연산 로드맵(과정 1~N) 피커 ──────────────────────────────
       data/courses.js의 NM_COURSES(과정 → 세션 → 드릴/마법)를 티어별로
       펼쳐 보여주고, 세션 하나를 그대로 학습지로 인쇄한다(NM_EXAM.renderPrintMulti
       재사용 — 편지함 봉투 인쇄와 같은 경로). opts.currentCourse/opts.tiers는
       main.js screenExam()이 넘겨준다(없어도 동작: 폴백 라벨·자동오픈 없음). */
    function showRoadPick(){
      const NM_COURSES = window.NM_COURSES || {};
      const list = Object.keys(NM_COURSES)
        .map(key => ({ key, c: NM_COURSES[key] }))
        .sort((a,b) => (a.c.order||0) - (b.c.order||0));

      let openCourse = (opts.currentCourse && NM_COURSES[opts.currentCourse]) ? opts.currentCourse : null;
      let scrolledOnce = false;
      /* 인쇄 옵션 — 교과/마법 흐름과 같은 4종(문항수·문장제 유형·개념·표지).
         countMode = 세션 전체를 한 장에 담을 목표 문항 수(2026-09-04 원장 지시
         "한 페이지에 20문제씩" — 드릴마다 따로 세지 않고 세션 전체 총량이다).
         10|20|40만 허용(40=20문항짜리 두 장) — renderPrintMulti의 opts.mixed로 그대로
         넘어간다. */
      let roadWordType = 'none';     // 'none'|'mix'|'all'
      let roadCountMode = 20;        // 10|20|40
      /* 주기(주 1회/주 2회) — 연산 로드맵 화면과 같은 S.roadCadence를 공유
         (opts.cadence로 받고, 바꾸면 opts.onCadence로 저장을 부탁한다). */
      let roadCadence = (opts.cadence==='w2') ? 'w2' : 'w1';
      function roadEntries(course){
        const lessons=highLessons(course);
        return lessons?lessons.map(lesson=>({lesson,sourceIndices:lesson.sourceIndices,
          magic:[...new Set(lesson.sourceIndices.flatMap(i=>course.sessions[i].magic||[]))],
          drills:lesson.sourceIndices.flatMap(i=>{const s=course.sessions[i];return s.test?s.pool||[]:s.drills||[];})}))
          :course.sessions||[];
      }

      /* ── 개인별 주차 라벨 ─────────────────────────────────
         "현재 과정의 첫 세션 = 이번 주"를 닻으로, 이후 세션에 달력 주차를
         붙인다. 주 1회면 세션마다 1주(9월 1주차, 9월 2주차…), 주 2회면
         두 세션이 한 주(9월 1-1주차, 9월 1-2주차…). 몇째 주는 그 주
         월요일이 그 달에서 몇 번째 7일 구간에 있는지로 센다. */
      function mondayOfThisWeek(){
        const d=new Date(); d.setHours(0,0,0,0);
        const day=(d.getDay()+6)%7; // 월=0
        d.setDate(d.getDate()-day);
        return d;
      }
      const EN_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const entryTicks = entry => Math.round(Number(entry.lesson && entry.lesson.scheduleUnits || 1) * 5);
      let calendarCache=null;
      function calendarPositions(){
        if(calendarCache && calendarCache.cadence===roadCadence) return calendarCache.positions;
        const perWeek=roadCadence==='w2'?2:1, positions=new Map(), counts=new Map();
        let started=false, ticks=0;
        for(const x of list){
          if(x.key===opts.currentCourse) started=true;
          if(!started) continue;
          for(const entry of roadEntries(x.c)){
            ticks+=entryTicks(entry);
            const weekOff=Math.ceil(ticks/(perWeek*5))-1;
            const kth=(counts.get(weekOff)||0)+1;
            counts.set(weekOff,kth);positions.set(ticks,{weekOff,kth});
          }
        }
        calendarCache={cadence:roadCadence,positions};return positions;
      }
      function calLabelFor(offset, units=1){ // offset/units are weighted schedule units, never source indices.
        const perWeek = roadCadence==='w2' ? 2 : 1;
        const endTicks=Math.round((offset+units)*5);
        const position=calendarPositions().get(endTicks);
        const weekOff=position?position.weekOff:Math.ceil(endTicks/(perWeek*5))-1;
        const kth=position?position.kth:1;
        const mon = mondayOfThisWeek();
        mon.setDate(mon.getDate()+weekOff*7);
        const m = mon.getMonth()+1;
        const nth = Math.floor((mon.getDate()-1)/7)+1;
        if(perWeek===1) return lk(`${m}월 ${nth}주차`, `${EN_MON[m-1]} W${nth}`, `${m}月第${nth}周`);
        return lk(`${m}월 ${nth}-${kth}주차`, `${EN_MON[m-1]} W${nth}-${kth}`, `${m}月第${nth}周·第${kth}次`);
      }
      /* 과정키 → 그 과정 첫 세션의 전역 offset (현재 과정 첫 세션=0).
         현재 과정 이전은 지난 과정이라 라벨을 붙이지 않는다(null). */
      function courseStartOffset(courseKey){
        let acc=0, curSeen=false;
        for(const x of list){
          if(x.key===opts.currentCourse) curSeen=true;
          if(x.key===courseKey) return curSeen ? acc/5 : null;
          if(curSeen) acc += roadEntries(x.c).reduce((ticks,entry)=>ticks+entryTicks(entry),0);
        }
        return null;
      }
      function sessionStartOffset(courseKey,index){
        const off=courseStartOffset(courseKey);
        if(off==null) return null;
        return off+roadEntries(NM_COURSES[courseKey]).slice(0,index)
          .reduce((ticks,entry)=>ticks+entryTicks(entry),0)/5;
      }

      /* ── 개인 로드맵 한 장 인쇄 — 다음 12세션을 주차·과정·구성으로 표에 ──
         roadmap demo(진단 리포트)의 "○○○ 학생의 현재 로드맵" 표와 같은 정신:
         추천 계획일 뿐 순서는 자유(잠금 없음)라는 문구를 함께 찍는다. */
      function printPersonalPlan(){
        const rows=[];
        let started=false, offsetTicks=0;
        outer:
        for(const x of list){
          if(x.key===opts.currentCourse) started=true;
          if(!started) continue;
          const sess=roadEntries(x.c);
          for(let i=0;i<sess.length;i++){
            const s=sess[i];
            const items=s.test?(s.pool||[]):(s.drills||[]);
            rows.push({
              cal:calLabelFor(offsetTicks/5,entryTicks(s)/5),
              /* 단계(2026-09-08) — 표가 과정 번호만 나열해 "지금 어느 단계인지"가 없었다.
                 단계가 바뀌는 행 앞에 구분 줄을 넣는다. stages.js 가 없으면 조용히 생략. */
              stage:(window.NM_STAGE_OF_COURSE&&window.NM_STAGE_OF_COURSE(x.c.order))||null,
              course:`${x.c.order}. ${pickL(x.c.title)||x.key}`,
              sess:s.lesson?lk(`수업 ${i+1} · 학습 ${s.lesson.startSession}~${s.lesson.endSession}`,`Lesson ${i+1} · studies ${s.lesson.startSession}–${s.lesson.endSession}`,`第${i+1}课 · 学习${s.lesson.startSession}~${s.lesson.endSession}`):s.test?lk('과정 시험','Course Test','课程测验'):`${lk('세션','Session','课节')} ${i+1}`,
              magic:(!s.test&&s.magic&&s.magic.length)?s.magic.map(magicLabel).join(' · '):'',
              drills:items.map(d=>`${threadLabel(d.t)}×${d.n}`).join(' · ')
            });
            offsetTicks+=entryTicks(s);
            if(rows.length>=12) break outer;
          }
        }
        if(!rows.length) return;
        const old=document.querySelector('.nm-print-sheet');
        if(old) old.remove();
        const sheet=document.createElement('div');
        sheet.className='nm-print-sheet';
        sheet.setAttribute('aria-hidden','true');
        sheet.setAttribute('lang',examLang());
        const nm=printStudentName();
        const cadTxt=roadCadence==='w2'?lk('주 2회','Twice a week','每周2次'):lk('주 1회','Once a week','每周1次');
        const today=new Date();
        sheet.innerHTML=`
${printWatermarkHtml()}
<div class="nm-print-header">
  <h2 style="margin:0">Numbers of Magic — 🗓 ${esc(nm?nm+lk('의 로드맵',"'s Roadmap",'的路线图'):lk('개인 로드맵','My Roadmap','个人路线图'))}</h2>
  <div style="margin-top:6px;font-size:0.9em">${esc(lk('기준','Pace','频率'))}: ${esc(cadTxt)} · ${today.getFullYear()}.${today.getMonth()+1}.${today.getDate()}</div>
</div>
<table class="nm-print-plan">
  <thead><tr>
    <th>${esc(lk('주차','Week','周次'))}</th><th>${esc(lk('과정','Course','课程'))}</th>
    <th>${esc(lk('세션','Session','课节'))}</th><th>${esc(lk('구성','Contents','内容'))}</th>
  </tr></thead>
  <tbody>
    ${(function(){ let last=null; return rows.map(r=>{
      let head='';
      if(r.stage&&r.stage.key!==last){ last=r.stage.key;
        head=`<tr class="nm-pp-stage"><td colspan="4">${esc(r.stage.icon||'')} ${esc((pickL(r.stage.name)||'').split(' — ')[0])} <span>${esc(pickL(r.stage.band))}</span></td></tr>`;
      }
      return head+`<tr>
      <td class="nm-pp-cal">${esc(r.cal)}</td>
      <td>${esc(r.course)}</td>
      <td>${esc(r.sess)}</td>
      <td>${r.magic?`<span class="nm-pp-magic">✨ ${esc(r.magic)}</span><br>`:''}${esc(r.drills)}</td>
    </tr>`; }).join(''); })()}
  </tbody>
</table>
<p class="nm-pp-note">${esc(lk('이 표는 추천 계획이에요. 순서는 언제든 자유롭게 바꿔도 좋아요.','This is a suggested plan — feel free to change the order any time.','这是推荐计划，顺序可以随时自由调整。'))}</p>`;
        document.body.appendChild(sheet);
        if(!window.NM_NO_AUTOPRINT) setTimeout(()=>{window.print();},250);
      }

      function tierInfo(tierKey){
        const found = (opts.tiers || []).find(x => x.key === tierKey);
        if(found) return found;
        return { key: tierKey, name: { ko: tierKey, en: tierKey, zh: tierKey }, band: { ko:'', en:'', zh:'' } };
      }
      /* 마법 슬롯 id는 유닛(N-06 등)이거나, 유닛이 아니라 스레드 자체가 마법인
         경우(ML10 등)가 있다(courses.js 주석 참조) — 둘 다 받는다. */
      function magicLabel(id){
        const u = (window.NM_UNITS || {})[id];
        if(u && u.title) return pickL(u.title) || id;
        const th = (window.NM_THREADS || {})[id];
        return th ? (pickL(th.name) || id) : id;
      }
      function threadLabel(t){
        const th = (window.NM_THREADS || {})[t];
        return th ? (pickL(th.name) || t) : t;
      }

      function sessionChipsHtml(s){
        const items = s.test ? (s.pool||[]) : (s.drills||[]);
        return items.map(d => `<span class="nm-ex-road-chip">${esc(threadLabel(d.t))} × ${d.n}</span>`).join('');
      }

      /* 인쇄 회수 — S.roadPrints(main.js가 opts.roadPrints로 그대로 넘긴 참조 객체)에
         courseKey+'-'+sessionIdx 키로 누적된다. opts.onPrinted(key)가 그 저장을
         맡는다(main.js screenExam()의 onCadence와 같은 콜백 패턴). */
      function printKey(courseKey, i){ return courseKey + '-' + i; }
      function printCountFor(courseKey, i){
        return (opts.roadPrints && opts.roadPrints[printKey(courseKey, i)]) || 0;
      }

      function sessionRowHtml(s, i, courseKey){
        const isMagic = !s.test && s.magic && s.magic.length;
        const startOff = sessionStartOffset(courseKey,i);
        const calHtml = (startOff===null) ? ''
          : `<span class="nm-ex-road-cal">🗓 ${esc(calLabelFor(startOff,entryTicks(s)/5))}</span>`;
        const nameHtml = (s.lesson?lk(`수업 ${i+1} · 학습 ${s.lesson.startSession}~${s.lesson.endSession}`,`Lesson ${i+1} · studies ${s.lesson.startSession}–${s.lesson.endSession}`,`第${i+1}课 · 学习${s.lesson.startSession}~${s.lesson.endSession}`):s.test
          ? `${esc(lk('세션','Session','课节'))} ${i+1} · ${esc(lk('과정 시험','Course Test','课程测验'))}`
          : `${esc(lk('세션','Session','课节'))} ${i+1}`) + calHtml;
        const magicHtml = isMagic
          ? `<span class="nm-ex-road-magic">✨ ${s.magic.map(magicLabel).map(esc).join(' · ')}</span>` : '';
        const printed = s.lesson?Math.min(...s.sourceIndices.map(index=>printCountFor(courseKey,index))):printCountFor(courseKey, i);
        /* 첫 인쇄 전에는 "🎲 새 문제로 한 장 더" 버튼을 보여줄 이유가 없다(같은
           일을 하는 버튼이 둘이 되므로) — 인쇄한 적이 있을 때만 나타난다. */
        const reprintHtml = printed > 0 ? `<div class="nm-ex-road-printed">
            <span class="nm-ex-road-printed-count">🖨 ${esc(lk(`인쇄 ${printed}장`,`Printed ${printed}`,`已打印${printed}张`))}</span>
            <button class="nm-ex-road-reprint-btn" data-course="${esc(courseKey)}" data-session="${i}">
              🎲 ${esc(lk('새 문제로 한 장 더','One more (new problems)','再来一张(新题)'))}
            </button>
          </div>` : '';
        return `<div class="nm-ex-road-session">
          <div class="nm-ex-road-session-head">
            <span class="nm-ex-road-session-name">${nameHtml}</span>
          </div>
          ${magicHtml}
          <div class="nm-ex-road-chips">${sessionChipsHtml(s)}</div>
          <div class="nm-ex-road-btn-row">
            <button class="nm-ex-road-print-btn" data-course="${esc(courseKey)}" data-session="${i}">
              🖨 ${esc(lk('학습지','Worksheet','学习单'))}
            </button>
            <button class="nm-ex-road-online-btn" data-course="${esc(courseKey)}" data-session="${i}">
              💻 ${esc(lk('화면으로 풀기','Solve on screen','在线做题'))}
            </button>
          </div>
          ${reprintHtml}
        </div>`;
      }

      function courseRowHtml(x){
        const c = x.c;
        const isOpen = openCourse === x.key;
        const isCurrent = opts.currentCourse === x.key;
        const soon = !!c.comingSoon;
        const sessCount = roadEntries(c).length;
        return `<div class="nm-ex-road-course${isOpen?' open':''}${soon?' soon':''}" data-course-wrap="${esc(x.key)}">
          <button class="nm-ex-road-course-row" data-course-toggle="${esc(x.key)}" ${soon?'disabled':''}>
            <span class="nm-ex-road-course-num">${c.order}</span>
            <span class="nm-ex-road-course-body">
              <b>${esc(pickL(c.title))}${c.boss?' 👑':''}</b>
              <span class="nm-ex-road-course-meta">${sessCount} ${esc(highLessons(c)?lk('수업','lessons','课'):lk('세션','sessions','节'))}${highLessons(c)?' · '+(c.sessions||[]).length+' '+esc(lk('학습 회차','study sessions','学习课次')):''}</span>
            </span>
            ${isCurrent ? `<span class="nm-ex-road-here">📍 ${esc(lk('지금 여기','You are here','当前位置'))}</span>` : ''}
            ${soon ? `<span class="nm-ex-road-soon">🚧 ${esc(lk('준비 중','Coming soon','准备中'))}</span>` : ''}
            ${soon ? '' : `<span class="nm-ex-road-caret">${isOpen?'▲':'▼'}</span>`}
          </button>
          ${(isOpen && !soon) ? `<div class="nm-ex-road-sessions">
            ${roadEntries(c).map((s,i) => sessionRowHtml(s,i,x.key)).join('')}
          </div>` : ''}
        </div>`;
      }

      function render(){
        let prevTier = null;
        const seenTier = {};
        let body = '';
        list.forEach(x => {
          if(x.c.tier !== prevTier){
            const info = tierInfo(x.c.tier);
            /* 대수·미적분Ⅰ처럼 과정 번호가 순서상 흩어져 같은 티어가 두 번
               서는 경우(story-mode 로드맵의 "이어서"와 같은 자리, main.js
               nm-cr-station 참조) — 두 번째부터는 밴드(학년대) 설명을 생략하고
               "이어서"만 붙인다. 티어를 합치지 않는 이유: 과정 번호 순서를
               흐트러뜨리면 안 되기 때문(연속 구간으로만 끊는다). */
            const again = !!seenTier[x.c.tier];
            seenTier[x.c.tier] = true;
            body += `<div class="nm-ex-road-tier">
              <div class="nm-ex-road-tier-head">
                <span class="nm-ex-road-tier-name">${esc(pickL(info.name))}${again ? ` <em class="nm-ex-road-tier-again">${esc(lk('이어서','continued','续'))}</em>` : ''}</span>
                ${(!again && pickL(info.band)) ? `<span class="nm-ex-road-tier-band">${esc(pickL(info.band))}</span>` : ''}
              </div>
              <div class="nm-ex-road-course-list">`;
            prevTier = x.c.tier;
          }
          body += courseRowHtml(x);
          const isLastOfTier = (list.indexOf(x) === list.length-1) || list[list.indexOf(x)+1].c.tier !== x.c.tier;
          if(isLastOfTier) body += `</div></div>`;
        });

        container.innerHTML = `
<div class="nm-ex-form-wrap nm-ex-road-wrap">
  <div class="nm-ex-form-head">
    <button class="nm-ex-back-btn" id="nm-ex-back-road">← ${esc(lk('뒤로','Back','返回'))}</button>
    <span class="nm-ex-form-title">🛤️ ${esc(lk('연산 로드맵','Course Road','运算路线图'))}</span>
  </div>
  <div class="nm-ex-road-opts">
    ${(opts.currentCourse && NM_COURSES[opts.currentCourse] && (NM_COURSES[opts.currentCourse].sessions||[]).length) ? `
    <div class="nm-ex-road-opt-row nm-ex-road-thisweek-row">
      <button class="nm-ex-road-thisweek-btn" id="nm-road-thisweek">🖨️ ${esc(lk('이번 주 학습지 한 장 더','One more sheet for this week','再打印一张本周学习单'))}</button>
    </div>` : ''}
    <div class="nm-ex-road-opt-row">
      <span class="nm-ex-road-opt-label">${esc(lk('유형','Style','题型'))}</span>
      <div class="nm-ex-road-seg" id="nm-road-word">
        <button data-w="none" class="${roadWordType==='none'?'sel':''}">${esc(lk('숫자 연산','Numbers','数字运算'))}</button>
        <button data-w="mix" class="${roadWordType==='mix'?'sel':''}">${esc(lk('문장제 섞기','Mix word','混合应用题'))}</button>
        <button data-w="all" class="${roadWordType==='all'?'sel':''}">${esc(lk('문장제만','All word','全部应用题'))}</button>
      </div>
    </div>
    <div class="nm-ex-road-opt-row">
      <span class="nm-ex-road-opt-label">${esc(lk('문항 수','Count','题量'))}</span>
      <div class="nm-ex-road-seg" id="nm-road-count">
        <button data-c="10" class="${roadCountMode===10?'sel':''}">${esc(lk('유형당 10문항','10 per type','每类10题'))}</button>
        <button data-c="20" class="${roadCountMode===20?'sel':''}">${esc(lk('유형당 20문항(기본)','20 per type (default)','每类20题(默认)'))}</button>
        <button data-c="40" class="${roadCountMode===40?'sel':''}">${esc(lk('유형당 40문항','40 per type','每类40题'))}</button>
      </div>
    </div>
    <div class="nm-ex-road-opt-row">
      <span class="nm-ex-road-opt-label">${esc(lk('주기','Pace','频率'))}</span>
      <div class="nm-ex-road-seg" id="nm-road-cad">
        <button data-cad="w1" class="${roadCadence==='w1'?'sel':''}">${esc(lk('주 1회','1×/week','每周1次'))}</button>
        <button data-cad="w2" class="${roadCadence==='w2'?'sel':''}">${esc(lk('주 2회','2×/week','每周2次'))}</button>
      </div>
      <button class="nm-ex-road-plan-btn" id="nm-road-plan">🗓 ${esc(lk('개인 로드맵 인쇄','Print my roadmap','打印个人路线图'))}</button>
    </div>
    ${printOptsRowHtml()}
    <div class="nm-ex-road-opt-row">
      ${coverToggleRowHtml()}
    </div>
  </div>
  <div class="nm-ex-form-body nm-ex-road-body">
    ${body || `<p class="nm-ex-label">${esc(lk('로드맵 데이터를 불러오지 못했어요.','Course data failed to load.','课程数据加载失败。'))}</p>`}
  </div>
</div>`;

        container.querySelector('#nm-ex-back-road').addEventListener('click', showSectionPick);

        container.querySelectorAll('[data-course-toggle]').forEach(btn => {
          btn.addEventListener('click', () => {
            const k = btn.dataset.courseToggle;
            openCourse = (openCourse === k) ? null : k;
            render();
          });
        });

        bindCoverToggle(container);
        /* 옵션 클릭 재렌더 — 스크롤 위치 보존(펼쳐 둔 과정이 도로 위로 튀지 않게) */
        function rerenderKeepScroll(){
          const sc = container.closest('.nm-step-body') || container;
          const top = sc.scrollTop;
          render();
          sc.scrollTop = top;
        }
        bindPrintOpts(container, rerenderKeepScroll);
        container.querySelectorAll('#nm-road-word button').forEach(b => {
          b.addEventListener('click', () => { roadWordType = b.dataset.w; rerenderKeepScroll(); });
        });
        container.querySelectorAll('#nm-road-count button').forEach(b => {
          b.addEventListener('click', () => {
            roadCountMode = parseInt(b.dataset.c,10) || 20;
            rerenderKeepScroll();
          });
        });
        container.querySelectorAll('#nm-road-cad button').forEach(b => {
          b.addEventListener('click', () => {
            const nextCadence=b.dataset.cad;
            if(opts.onCadence&&opts.onCadence(nextCadence)===false)return;
            roadCadence=nextCadence;
            rerenderKeepScroll();
          });
        });
        const planBtn = container.querySelector('#nm-road-plan');
        if(planBtn) planBtn.addEventListener('click', printPersonalPlan);

        /* 세션 하나를 20(또는 10/40)문항 한 장 학습지로 인쇄한다 — 드릴별 가중치(n)에
           비례해 나눈다(buildMixedProblemSet, renderPrintMulti의 opts.mixed 경로).
           매번 새 시드라 "🖨 학습지"·"🎲 새 문제로 한 장 더" 둘 다 이 함수 하나로
           충분하다(2026-09-04 원장 지시 "웹페이지 들어가면 추가로 계속 인쇄"). */
        function doPrintSession(courseKey, sessionIdx){
          const course = NM_COURSES[courseKey];
          if(highLessons(course)){
            const wk=NM_EXAM.weeklyEnvelope(course,courseKey,'road',{compactHigh:true,lesson:sessionIdx,cad:roadCadence});
            if(!wk)return;
            const off=sessionStartOffset(courseKey,sessionIdx),cal=off==null?'':calLabelFor(off,entryTicks(roadEntries(course)[sessionIdx])/5)+' · ';
            NM_EXAM.openPrintEditor(wk.items,`${cal}${courseKey} · ${lk('수업','Lesson','课')} ${sessionIdx+1}`,{
              mixed:20,cover:wk.cover,units:wk.units,courseKey,compactHigh:true,
              onPrint:()=>{if(opts.onPrinted)wk.lesson.sourceIndices.forEach(i=>opts.onPrinted(printKey(courseKey,i)));rerenderKeepScroll();}});
            return;
          }
          const session = course && course.sessions && course.sessions[sessionIdx];
          if(!session) return;
          /* 시험 회차는 풀 그대로. 나머지는 주간 봉투와 같은 세 층 순서(2026-09-25) —
             교과 → 창의 전략 → 적용 → 심화. 창의 칸은 주간 봉투(weeklyEnvelope)에는 있었는데
             이 길에는 빠져 있던 것을 2026-09-16 에 넣었다(원장 "독셈은 같이 점검 안 해?"). */
          let items;
          if(session.test){
            items = (session.pool||[]).map(d => ({ thread:d.t, level:d.lv, n:d.n, wordType:roadWordType, seed:NM_RNG.newCode() }));
          } else {
            const R = sessionRoleItems(course, session, () => NM_RNG.newCode());
            R.school.forEach(it => { it.wordType = roadWordType; });
            items = [...R.school, ...R.strategy, ...R.application, ...R.stretch];
          }
          /* 단계 점검 — 과정 3개마다, 그 과정의 **마지막 세션**에만. 매 세션마다
             붙이면 한 과정에서 점검이 다섯 번 나온다. */
          if(sessionIdx === (course.sessions || []).length - 1){
            const chk = stageCheckItem(course, courseKey, NM_RNG.newCode());
            if(chk) items.push(chk);
          }
          if(!items.length) return;
          const off = sessionStartOffset(courseKey,sessionIdx);
          const cal = (off===null) ? '' : calLabelFor(off)+' · ';
          /* "발송 말고 고를 때는 제너레이터로"(2026-09-05) — 여기서는 더 이상
             바로 인쇄하지 않는다. 편집기를 열고, 실제 인쇄 횟수 갱신은 편집기의
             🖨 인쇄 버튼을 눌렀을 때(opts.onPrint)만 센다. */
          NM_EXAM.openPrintEditor(items, `${cal}${courseKey}-S${sessionIdx+1}`, {
            mixed: roadCountMode, courseKey,
            onPrint: () => { if(opts.onPrinted) opts.onPrinted(printKey(courseKey, sessionIdx)); rerenderKeepScroll(); },
          });
        }

        container.querySelectorAll('.nm-ex-road-print-btn, .nm-ex-road-reprint-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            doPrintSession(btn.dataset.course, parseInt(btn.dataset.session, 10));
          });
        });

        /* 화면으로 풀기(학습지-v2-설계.md §3) — 세션의 드릴을 유형별 탭으로 열고,
           탭마다 채점 뒤에도 "새 문제로 다시"가 항상 보인다. 뒤로 가면 이 화면
           (세션 목록)으로 돌아온다. */
        function doSolveOnline(courseKey, sessionIdx){
          const course = NM_COURSES[courseKey];
          if(highLessons(course)){
            const wk=NM_EXAM.weeklyEnvelope(course,courseKey,'road',{compactHigh:true,lesson:sessionIdx,cad:roadCadence});
            if(!wk)return;
            runSessionTabs(container,wk.items,{title:`${courseKey} · ${lk('수업','Lesson','课')} ${sessionIdx+1}`,
              course:courseKey,count:20,onBack:()=>render()});
            return;
          }
          const session = course && course.sessions && course.sessions[sessionIdx];
          if(!session) return;
          const raw = session.test ? (session.pool||[]) : (session.drills||[]);
          const items = raw.map(d => ({
            thread: d.t, level: d.lv,
            wordType: roadWordType,
            seed: NM_RNG.newCode(),
          }));
          if(!items.length) return;
          runSessionTabs(container, items, {
            title: `${courseKey} · S${sessionIdx+1}`,
            course:courseKey,session:sessionIdx+1,
            count: roadCountMode,
            onBack: () => { render(); }
          });
        }
        container.querySelectorAll('.nm-ex-road-online-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            doSolveOnline(btn.dataset.course, parseInt(btn.dataset.session, 10));
          });
        });

        const thisWeekBtn = container.querySelector('#nm-road-thisweek');
        if(thisWeekBtn) thisWeekBtn.addEventListener('click', () => {
          if(!opts.currentCourse) return;
          doPrintSession(opts.currentCourse, 0);
        });

        if(!scrolledOnce && opts.currentCourse){
          scrolledOnce = true;
          const cur = container.querySelector(`[data-course-wrap="${opts.currentCourse}"]`);
          if(cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
        }
      }
      render();
    }

    /* ── 과정(영역)별 코스 구성: GRADES에서 스레드 접두사로 묶어 파생 ── */
    const COURSE_DEFS = [
      {key:'AD', emoji:'➕', label:'덧셈',        desc:'한 자리부터 네 자리까지'},
      {key:'SB', emoji:'➖', label:'뺄셈',        desc:'받아내림·빼기 전략'},
      {key:'ML', emoji:'✖️', label:'곱셈',        desc:'구구단부터 거듭제곱까지'},
      {key:'DV', emoji:'➗', label:'나눗셈',      desc:'나머지·약수·소인수분해'},
      {key:'FR', emoji:'🍕', label:'분수',        desc:'분모가 같은 분수부터 곱나눗셈까지'},
      {key:'DC', emoji:'🔢', label:'소수',        desc:'덧뺄셈·곱나눗셈'},
      {key:'NS', emoji:'🎲', label:'수 감각',     desc:'모으기·가르기·보수'},
      {key:'MX', emoji:'🧩', label:'혼합·중등 준비', desc:'혼합계산·제곱근·비율'},
    ];
    function buildCourse(prefix){
      const items = [], seen = {};
      GRADE_ORDER.forEach(gk => {
        GRADES[gk].subs.forEach(s => {
          if(!s.thread || !s.thread.startsWith(prefix)) return;
          const id = s.thread + '-L' + s.level;
          if(seen[id]) return;
          seen[id] = true;
          items.push(Object.assign({}, s, {grade:gk}));
        });
      });
      return items;
    }

    let pickMode = 'grade'; // 'grade' | 'course'

    function showGradePick(){
      const isGrade = pickMode==='grade';
      container.innerHTML = `
<div class="nm-ex-form-wrap">
  <div class="nm-ex-form-head">
    <button class="nm-ex-back-btn" id="nm-ex-back-grade">← 뒤로</button>
    <span class="nm-ex-form-title">교과 연산 연습</span>
    <div class="nm-ws-tabs nm-ex-mode-tabs">
      <button class="nm-ws-tab${isGrade?' active':''}" data-mode="grade">학년·학기별</button>
      <button class="nm-ws-tab${!isGrade?' active':''}" data-mode="course">과정별</button>
    </div>
  </div>
  <div class="nm-ex-form-body">
    ${isGrade ? `
    <div class="nm-ex-grade-grid">
      ${GRADE_ORDER.map(g => `
      <button class="nm-ex-grade-btn${g==='PRE'?' nm-ex-grade-pre':''}" data-grade="${g}">
        <span class="nm-ex-grade-key">${GRADES[g].emoji} ${g==='PRE'?'Pre':g}</span>
        <span class="nm-ex-grade-sub">${GRADES[g].label}</span>
      </button>`).join('')}
    </div>` : `
    <div class="nm-ex-grade-grid nm-ex-course-grid">
      ${COURSE_DEFS.map(c => `
      <button class="nm-ex-grade-btn" data-course="${c.key}">
        <span class="nm-ex-grade-key">${c.emoji} ${c.label}</span>
        <span class="nm-ex-grade-sub">${c.desc}</span>
      </button>`).join('')}
    </div>`}
  </div>
</div>`;
      container.querySelector('#nm-ex-back-grade').addEventListener('click', showSectionPick);
      container.querySelectorAll('.nm-ex-mode-tabs .nm-ws-tab').forEach(btn => {
        btn.addEventListener('click', () => { pickMode = btn.dataset.mode; showGradePick(); });
      });
      container.querySelectorAll('[data-grade]').forEach(btn => {
        btn.addEventListener('click', () => {
          const g = GRADES[btn.dataset.grade];
          showTopics({
            title: `${g.emoji} ${btn.dataset.grade==='PRE'?'':btn.dataset.grade+' — '}${g.label}`,
            subs: g.subs,
            gradeKey: btn.dataset.grade,   /* 인쇄 조판을 연령에 맞추려고 넘긴다 */
          });
        });
      });
      container.querySelectorAll('[data-course]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = COURSE_DEFS.find(x => x.key===btn.dataset.course);
          showTopics({
            title: `${c.emoji} ${c.label} 과정`,
            subs: buildCourse(c.key),
            showGrade: true,
          });
        });
      });
    }

    /* ── 주제 선택 화면 (학년별·과정별 공용) ──
       문항 수 + 유형(숫자/문장제) + 하단 실시간 미리보기 */
    const WORD_OPTS = [
      {key:'none', label:'숫자 연산'},
      {key:'mix',  label:'문장제 섞기'},
      {key:'all',  label:'문장제만'},
    ];
    function showTopics(opts){
      const subs = opts.subs;
      let selIdx = 0;
      let chosenCount = 20;
      let wordType = 'none';
      let previewSeed = NM_RNG.newCode();

      function makeConfig(){
        const sub = subs[selIdx];
        return {
          thread:   sub.thread,
          level:    sub.level,
          count:    chosenCount,
          timer:    0,
          seed:     NM_RNG.newCode(),
          layout:   'grid',
          label:    sub.label,
          concept:  sub.concept || '',
          wordType: wordType,
          /* 과정별 목록은 항목마다 grade를 갖고, 학년별 목록은 화면 전체가 한 학년이다 */
          grade:    sub.grade || opts.gradeKey || null,
        };
      }

      function previewCells(){
        const sub = subs[selIdx];
        const nSeed = NM_RNG.hashSeed(previewSeed);
        const probs = buildProblems(sub.thread, sub.level, 4, nSeed);
        applyWordProblems(probs, wordType, nSeed);
        return probs.map((p,i) => {
          let inner;
          if(p.word){
            const pvAsk = pickL(p.wordAsk);
            inner = `<div class="nm-vp-word nm-vp-word-sm">${wordHtml(pickL(p.word), 'nm-vp-tex')}${pvAsk ? ' ' + esc(pvAsk) : ''}</div>`;
          } else {
            const v = parseVert(p.tex);
            inner = v
              ? `<div class="nm-vp nm-vp-sm">
                   <div class="nm-vp-row nm-vp-top">${esc(v.a)}</div>
                   <div class="nm-vp-row nm-vp-mid"><span class="nm-vp-op">${esc(v.op)}</span><span class="nm-vp-b">${esc(v.b)}</span></div>
                   <div class="nm-vp-line"></div>
                   <div class="nm-vp-row nm-vp-bot">&nbsp;</div>
                 </div>`
              : `<div class="nm-vp-tex" data-tex="${esc(p.tex||'')}"></div>`;
          }
          return `<div class="nm-ws-cell nm-ws-cell-sm${p.word?' nm-ws-wide':''}">
            <span class="nm-ws-cnum">${circled(i+1)}</span>${inner}
          </div>`;
        }).join('');
      }

      function render(){
        const sub = subs[selIdx];
        const isComingSoon = !!sub.comingSoon;
        const bodyHtml = isComingSoon ? `
    <div class="nm-ex-comingsoon">
      <div class="nm-ex-comingsoon-badge">🚧 문제 생성기 준비 중</div>
      <p class="nm-ex-comingsoon-desc">실제 교재 목차를 확인해 주제명은 정확하지만,
        이 단원은 아직 문제를 자동으로 만드는 생성기가 없어서 온라인/인쇄 문제를 낼 수 없어요.
        아래는 이 단원에서 배우는 내용이에요.</p>
      <div class="nm-grid-concept-body nm-ex-comingsoon-concept">${esc(sub.concept||'').replace(/\n/g,'<br>')}</div>
    </div>` : `
    <p class="nm-ex-label" style="margin-top:18px">문항 수</p>
    <div class="nm-ex-count-btns">
      ${COUNT_OPTS.map(n => `<button class="nm-ex-cnt-btn${n===chosenCount?' sel':''}" data-n="${n}">${n}문항</button>`).join('')}
    </div>
    <p class="nm-ex-label" style="margin-top:18px">문제 유형</p>
    <div class="nm-ex-count-btns">
      ${WORD_OPTS.map(w => `<button class="nm-ex-cnt-btn${w.key===wordType?' sel':''}" data-w="${w.key}">${w.label}</button>`).join('')}
    </div>
    ${coverToggleRowHtml()}
    <div class="nm-ex-actions" style="margin-top:10px">
      <button id="nm-ex-grid-start" class="nm-ex-btn-primary">▶ 온라인으로 풀기</button>
      <button id="nm-ex-print-start" class="nm-ex-btn-secondary">🖨️ 인쇄하여 풀기</button>
    </div>
    <div class="nm-ex-preview">
      <div class="nm-ex-preview-hd">
        <span class="nm-ex-label" style="margin:0">👀 미리보기</span>
        <button id="nm-ex-preview-dice" class="nm-ex-btn-ghost">🎲 다른 문제</button>
      </div>
      <div class="nm-ws-grid nm-ws-grid-preview">${previewCells()}</div>
    </div>`;

        container.innerHTML = `
<div class="nm-ex-form-wrap">
  <div class="nm-ex-form-head">
    <button class="nm-ex-back-btn" id="nm-ex-back-topics">← 뒤로</button>
    <span class="nm-ex-form-title">${opts.title}</span>
  </div>
  <div class="nm-ex-form-body">
    <p class="nm-ex-label">주제 선택</p>
    <div class="nm-ex-grade-topics">
      ${(() => {
        const chip = (s,i) => `
      <button class="nm-ex-topic-chip${i===selIdx?' nm-ex-topic-sel':''}${s.comingSoon?' nm-ex-topic-soon':''}${s.magic?' nm-ex-topic-magic':''}" data-idx="${i}">
        ${opts.showGrade && s.grade ? `<span class="nm-ex-tchip-grade">${s.grade==='PRE'?'Pre':s.grade}</span>` : ''}
        <span class="nm-ex-tchip-name">${s.magic?'✨ ':''}${esc(s.label)}</span>
        <span class="nm-ex-tchip-desc">${s.comingSoon?'🚧 준비중':esc(s.desc)}</span>
      </button>`;
        const core  = subs.map((s,i)=>({s,i})).filter(x=>!x.s.magic);
        const magic = subs.map((s,i)=>({s,i})).filter(x=>x.s.magic);
        return core.map(x=>chip(x.s,x.i)).join('')
          + (magic.length ? `<div class="nm-ex-topics-label">✨ 연산 마법 — 계산이 빨라지는 전략</div>`
              + magic.map(x=>chip(x.s,x.i)).join('') : '');
      })()}
    </div>
    ${bodyHtml}
  </div>
</div>`;

        container.querySelectorAll('.nm-vp-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));

        container.querySelector('#nm-ex-back-topics').addEventListener('click', showGradePick);

        container.querySelectorAll('.nm-ex-topic-chip').forEach(chip => {
          chip.addEventListener('click', () => { selIdx = parseInt(chip.dataset.idx); render(); });
        });

        if(isComingSoon) return;

        container.querySelectorAll('[data-n]').forEach(btn => {
          btn.addEventListener('click', () => { chosenCount = parseInt(btn.dataset.n); render(); });
        });
        container.querySelectorAll('[data-w]').forEach(btn => {
          btn.addEventListener('click', () => { wordType = btn.dataset.w; render(); });
        });
        container.querySelector('#nm-ex-preview-dice').addEventListener('click', () => {
          previewSeed = NM_RNG.newCode(); render();
        });
        bindCoverToggle(container);

        container.querySelector('#nm-ex-grid-start').addEventListener('click', () => {
          onStart && onStart(makeConfig());
        });
        container.querySelector('#nm-ex-print-start').addEventListener('click', () => {
          const cfg = makeConfig();
          NM_EXAM.openPrintEditor([{ thread: cfg.thread, level: cfg.level, wordType: cfg.wordType,
            seed: cfg.seed, topicName: cfg.topicName, grade: cfg.grade }], cfg.label, { count: cfg.count });
        });
      }
      render();
    }

    function showMagicForm(){
      const threadKeys = Object.keys(threads);
      let currentSeed = NM_RNG.newCode();

      function refreshLevels(){
        const t = threads[threadSel.value] || {};
        levelSel.innerHTML = (t.levels || [{id:1,label:{ko:'기본'}}]).map(l =>
          `<option value="${l.id}">${l.id} — ${esc((l.label||{}).ko||'')}</option>`
        ).join('');
        refreshCode();
      }
      function refreshCode(){
        codePreview.textContent = NM_EXAM.worksheetCode({
          thread: threadSel.value,
          level:  parseInt(levelSel.value)||1,
          count:  parseInt(container.querySelector('#nm-ex-count').value)||20,
          seed:   currentSeed,
        });
      }
      function getConfig(){
        return {
          thread: threadSel.value,
          level:  parseInt(levelSel.value)||1,
          count:  parseInt(container.querySelector('#nm-ex-count').value)||20,
          timer:  0,
          seed:   currentSeed,
          layout: 'grid',
          label:  threadSel.value,
        };
      }

      container.innerHTML = `
<div class="nm-ex-form-wrap">
  <div class="nm-ex-form-head">
    <button class="nm-ex-back-btn" id="nm-ex-back-magic">← 뒤로</button>
    <span class="nm-ex-form-title">✨ 수의 마법 탐험</span>
  </div>
  <div class="nm-ex-form-body">
    <div class="nm-ex-form-row">
      <label class="nm-ex-label">학습 유형</label>
      <select class="nm-ex-select" id="nm-ex-thread">
        ${threadKeys.map(k=>`<option value="${k}">${k} — ${esc((threads[k].name||{}).ko||k)}</option>`).join('')}
      </select>
    </div>
    <div class="nm-ex-form-row">
      <label class="nm-ex-label">레벨</label>
      <select class="nm-ex-select" id="nm-ex-level"></select>
    </div>
    <div class="nm-ex-form-row">
      <label class="nm-ex-label">문항 수</label>
      <select class="nm-ex-select" id="nm-ex-count">
        ${[10,15,20,25,30,40,50].map(n=>`<option value="${n}"${n===20?' selected':''}>${n}</option>`).join('')}
      </select>
    </div>
    <div class="nm-ex-code-row">
      코드: <code id="nm-ex-code-preview"></code>
      <button id="nm-ex-new-seed" class="nm-ex-btn-ghost">🎲 새 코드</button>
    </div>
    ${coverToggleRowHtml()}
    <div class="nm-ex-actions">
      <button id="nm-ex-start" class="nm-ex-btn-primary">▶ 학습지 시작</button>
      <button id="nm-ex-print" class="nm-ex-btn-secondary">🖨️ 인쇄</button>
    </div>
  </div>
</div>`;

      const threadSel   = container.querySelector('#nm-ex-thread');
      const levelSel    = container.querySelector('#nm-ex-level');
      const codePreview = container.querySelector('#nm-ex-code-preview');

      container.querySelector('#nm-ex-back-magic').addEventListener('click', showSectionPick);
      threadSel.addEventListener('change', refreshLevels);
      levelSel.addEventListener('change', refreshCode);
      container.querySelector('#nm-ex-count').addEventListener('change', refreshCode);
      container.querySelector('#nm-ex-new-seed').addEventListener('click', () => {
        currentSeed = NM_RNG.newCode(); refreshCode();
      });
      bindCoverToggle(container);
      container.querySelector('#nm-ex-start').addEventListener('click', () => {
        onStart && onStart(getConfig());
      });
      container.querySelector('#nm-ex-print').addEventListener('click', () => {
        const cfg = getConfig();
        NM_EXAM.openPrintEditor([{ thread: cfg.thread, level: cfg.level, seed: cfg.seed }],
          cfg.label, { count: cfg.count });
      });

      refreshLevels();
    }

    showSectionPick();
  },

  /* ── 2. 시험 실행 (순차) ── */
  runExam(config, container, onDone){
    const { thread, level, count, timer, seed, wordType, overrides } = config;
    const numericSeed = NM_RNG.hashSeed(seed);
    const problems = buildProblems(thread, level, count, numericSeed, overrides);
    /* 문장제 유형 — 인쇄(renderPrint)만 적용되고 화면 풀이는 빠져 있던 것을 통일
       (2026-08-31, 문제은행에서 문장제 선택 지원). 렌더는 아래 p.word 분기가 이미 처리. */
    applyWordProblems(problems, wordType, numericSeed);
    const answers  = new Array(count).fill(null);
    let current    = 0;
    let startTime  = Date.now();
    let timerInterval = null;
    let timeLeft   = timer > 0 ? timer : Infinity;
    const evidence=window.NM_STUDY_RECORDS,run=evidence&&evidence.begin(container,'.nm-exam-run');
    const evidenceId=evidence?evidence.id():null;let finished=false;

    function render(){
      const p = problems[current];
      const pct = Math.round(((current)/count)*100);
      /* 답이 여러 칸인 유형(분수 [분자,분모], 단항식 [계수,지수] 등)은 "8, 9"처럼
         쉼표로 받는다 — 그런데 입력칸이 type=number라 쉼표를 아예 칠 수가 없어서
         화면으로는 영원히 못 맞히는 상태였다(2026-08-28 발견, 99개 레벨).
         인쇄용 그리드 학습지는 이미 이렇게 처리하고 있어 같은 방식을 맞춘다. */
      const isMulti = Array.isArray(p.answer),isPlot=isScatterAnswer(p);
      /* type=number를 쓰지 않는 이유: 소수점을 찍는 순간 "3."이 잘못된 수라
         브라우저가 값을 통째로 비워 버려 숫자패드의 소수점 키가 동작하지 않는다.
         text + inputmode=decimal이면 모바일 숫자 자판은 그대로 뜨고 값도 남는다.
         비교는 matchesAnswer가 입력 전체를 검사한다. */
      container.innerHTML = `
<div class="nm-exam-run">
  <div class="nm-exam-header">
    <div class="nm-exam-progress">
      <div class="nm-progress-bar" style="width:${pct}%"></div>
    </div>
    <div class="nm-exam-info">
      <span class="nm-q-counter">${current+1} / ${count}</span>
      ${timer>0?`<span class="nm-timer" id="nm-ex-timer-disp">⏱ ${fmtTime(timeLeft)}</span>`:''}
    </div>
  </div>
  <div class="nm-exam-question">
    ${isPlot?scatterResponseHtml(p,answers[current],current):p.word ? `<div class="nm-ex-word">${esc(pickL(p.word))}</div>
    ${pickL(p.wordAsk) ? `<div class="nm-ex-wordask">${esc(pickL(p.wordAsk))}</div>` : ''}
    ${wpSceneHtml(p)}
    ${p.wordEqn ? `<div class="nm-ex-word-eq">${esc(pickL(p.wordEqn))}</div>` : ''}
    ${pickChoices(p)
      ? `<ol class="nm-ex-choices">${pickChoices(p).map(c => `<li>${esc(c)}</li>`).join('')}</ol>` : ''}`
    : `<div class="nm-q-tex" id="nm-ex-qtex"></div>
    ${pickL(p.prompt) ? `<p class="nm-q-hint">${esc(pickL(p.prompt))}</p>` : ''}`}
  </div>
  <div class="nm-exam-input">
    <input id="nm-ex-ans" ${isPlot?'hidden':''} type="text" inputmode="decimal"
           placeholder="${isMulti ? lk('예: 3, 5','e.g. 3, 5','例：3, 5')
              : (pickChoices(p) ? lk('보기 번호','Choice number','选项序号') : lk('답 / Answer','Answer','答案'))}" autocomplete="off">
    <button id="nm-ex-submit" class="nm-btn nm-btn-primary">${lk('확인 ✓','OK ✓','确定 ✓')}</button>
  </div>
  <div class="nm-exam-nav">
    <button id="nm-ex-prev" class="nm-btn nm-btn-small" ${current===0?'disabled':''}>${lk('← 이전','← Back','← 上一题')}</button>
    <button id="nm-ex-skip" class="nm-btn nm-btn-small">${lk('건너뛰기 →','Skip →','跳过 →')}</button>
  </div>
</div>`;

      /* 문장제는 tex가 없다 — 위에서 문장을 직접 그렸으므로 수식 칸도 없다 */
      if(!p.word&&!isPlot) renderKaTeX((p.tex||''), $('#nm-ex-qtex', container));
      bindScatterResponses(container,problems,answers);

      const input = $('#nm-ex-ans', container);
      if(answers[current] !== null){ input.value = answers[current]; }
      if(!isPlot)input.focus();

      $('#nm-ex-submit', container).addEventListener('click', submitAnswer);
      input.addEventListener('keydown', e => { if(e.key==='Enter') submitAnswer(); });
      $('#nm-ex-prev',   container).addEventListener('click', () => { current--; render(); });
      $('#nm-ex-skip',   container).addEventListener('click', () => { current++; if(current>=count) finish(); else render(); });
    }

    function submitAnswer(){
      if(!isScatterAnswer(problems[current])){
        const raw=$('#nm-ex-ans',container).value;
        answers[current]=raw.trim()===''?null:raw;
      }
      current++;
      if(current >= count){ finish(); }
      else { render(); }
    }

    function finish(){
      if(finished)return;finished=true;
      clearInterval(timerInterval);
      const elapsed = Math.round((Date.now()-startTime)/1000);
      let score = 0;
      problems.forEach((p,i)=>{ if(matchesAnswer(answers[i],p.answer,p)) score++; });
      if(evidence)evidence.attempt({id:evidenceId,thread,level,correct:score,total:count,
        answered:answers.filter((x,i)=>answerPresent(x,problems[i])).length,exposed:false,course:null,session:null},run);
      if(run)run.stop();
      onDone && onDone({ score, total:count, time:elapsed, problems, answers, seed, thread, level });
    }

    function fmtTime(s){
      if(!isFinite(s)) return '';
      const m=Math.floor(s/60), sec=s%60;
      return `${m}:${String(sec).padStart(2,'0')}`;
    }

    if(timer > 0){
      timerInterval = setInterval(()=>{
        timeLeft--;
        const el = document.getElementById('nm-ex-timer-disp');
        if(el) el.textContent = `⏱ ${fmtTime(timeLeft)}`;
        if(timeLeft <= 0){ clearInterval(timerInterval); finish(); }
      }, 1000);
    }

    render();
  },

  /* ── 3. 결과 화면 ── */
  renderResult(result, container, onReplay){
    const { score, total, time, problems, answers, seed, thread, level } = result;
    const pct = Math.round(score/total*100);
    const passed = pct >= 80;
    const m = Math.floor(time/60), sec = time%60;

    const wrongs = problems.map((p,i)=>({p,i,myAns:answers[i]}))
                           .filter(x=>!matchesAnswer(x.myAns,x.p.answer,x.p));

    container.innerHTML = `
<div class="nm-exam-result">
  <div class="nm-result-score ${passed?'nm-pass':'nm-fail'}">
    <div class="nm-score-num">${score} / ${total}</div>
    <div class="nm-score-pct">${pct}%</div>
    <div class="nm-score-label">${passed?'✅ 통과! Pass!':'❌ 재시험 Retry'}</div>
    <div class="nm-score-time">⏱ ${m}:${String(sec).padStart(2,'0')}</div>
  </div>
  ${wrongs.length===0 ? '<p class="nm-result-perfect">🎉 전부 맞혔어요! Perfect score!</p>' : `
  <div class="nm-result-wrongs">
    <h3>오답 목록 / Wrong Answers</h3>
    <table class="nm-result-table">
      <thead><tr><th>#</th><th>문제</th><th>내 답</th><th>정답</th></tr></thead>
      <tbody>
        ${wrongs.map(w=>`<tr>
          <td>${w.i+1}</td>
          <td class="nm-rtex" data-tex="${esc(w.p.tex||'')}"></td>
          <td class="nm-wrong-ans">${esc(String(w.myAns??'—'))}</td>
          <td class="nm-correct-ans">${ansHtml(w.p)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`}
  <div class="nm-result-actions">
    <button id="nm-res-retry-wrong" class="nm-btn nm-btn-primary" ${wrongs.length===0?'disabled':''}>
      📖 오답만 다시
    </button>
    <button id="nm-res-new" class="nm-btn nm-btn-secondary">🎲 새 시험</button>
    <button id="nm-res-print" class="nm-btn nm-btn-secondary">🖨️ 학습지 인쇄</button>
  </div>
  <div class="nm-result-code">학습지 코드: <code>${NM_EXAM.worksheetCode({thread,level,count:total,seed})}</code></div>
</div>`;

    $$('.nm-rtex', container).forEach(el => {
      renderKaTeX(el.dataset.tex || '', el);
    });
    $$('.nm-ans-tex', container).forEach(el => {
      renderKaTeX(el.dataset.tex || '', el);
    });

    $('#nm-res-new', container).addEventListener('click', () => {
      onReplay && onReplay({mode:'new', thread, level, count:total});
    });

    $('#nm-res-print', container).addEventListener('click', () => {
      // 결과 화면의 🖨도 바로 인쇄하지 않고 편집기를 거친다(원장 지시 2026-09-05: 고를 때는 제너레이터로).
      NM_EXAM.openPrintEditor([{ thread, level, seed }], `${thread}-L${level}`, { count: total });
    });

    $('#nm-res-retry-wrong', container).addEventListener('click', () => {
      if(wrongs.length===0) return;
      onReplay && onReplay({mode:'wrongs', wrongs, thread, level});
    });
  },

  /* ── 4. 인쇄 학습지 ── */
  /* 학습지 v2 — 단일 유형(교과/마법 흐름)도 회차 렌더러 하나로 나간다(§5
     "renderPrint는 같은 회차 렌더러를 쓰되 옵션이 바뀌지 않는다"). */
  renderPrint(config){
    const { thread, level, count, seed, wordType } = config;
    const item = { thread, level, wordType, seed, topicName: config.topicName, grade: config.grade, noTeach:config.noTeach, creative:!!config.creative, writeBig:!!config.writeBig };
    const round = renderRoundPages(item, { count });

    const old = document.querySelector('.nm-print-sheet');
    if(old) old.remove();

    const sheet = document.createElement('div');
    sheet.className = 'nm-print-sheet nm-print-age-' + printAgeBand(config, round.problems) + sheetOptClass() + schoolTierClass(config) + (config.writeBig ? ' nm-print-write-big' : '');
    sheet.setAttribute('aria-hidden', 'true');
    /* 줄바꿈 규칙이 언어마다 다르다(인쇄 CSS의 [lang=] 절 참조) — 시트에 박아 둔다 */
    sheet.setAttribute('lang', examLang());

    const coverHtml = getCoverOn() ? coverPageHtml([config], round.code, count) : '';

    /* 워터마크는 회차 페이지 안에 한 장씩(renderRoundPages) — 시트 전체 fixed 는 정답지까지 덮었다(2026-09-06).
       정답지 짜임(따라풀기 줄 + 쪽별 격자 + 머리띠)은 주간 학습지(renderMixedSheet)와 같은 함수. */
    sheet.innerHTML = `
${coverHtml}
${round.html}
<div class="nm-print-answer-key">
  ${w2AnswerKeyHeadHtml(round.code)}
  ${w2AnswerKeySectionHtml(round)}
</div>`;

    document.body.appendChild(sheet);

    sheet.querySelectorAll('.nm-w2-tex, .nm-cp-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));

    if(!window.NM_NO_AUTOPRINT) setTimeout(() => { window.print(); }, 350);
  },

  /* ── 4b. 혼합 학습지 인쇄(편지함 봉투용) ──────────────────────
     items: [{thread,level,count,seed,label?}] — 한 봉투에 담긴 여러 드릴을
     한 번의 인쇄로 이어붙인다(과정-로드맵.md §12 "혼합 학습지"). 문항 생성·
     정답 렌더링은 renderPrint의 단일 항목 로직을 그대로 재사용하고, 항목별로
     자기 학습지 코드(#THREAD-Lx-COUNTxSEED)를 그대로 갖는다 — 기존 ?ws=
     도우미 화면이 그 코드를 이미 그대로 이해하므로 새 규약이 필요 없다.
     envelopeCode는 표지에만 쓰는 표시용 라벨(예: W2026-W35-C4).

     opts.mixed(양수) — 로드맵 세션 인쇄(2026-09-04 원장 지시 "한 페이지에 20문제씩")가
     쓰는 새 경로. 드릴별 문항 수(count)를 그대로 쓰지 않고 items의 가중치(n·count·
     weight 중 있는 값)에 비례해 목표 총량(10/20/40)으로 다시 나눈 뒤, 한 세션을
     페이지당 20문항(문장제만이면 10문항) 그리드 한 장으로 합쳐 찍는다 — 예전처럼
     드릴마다 새 페이지가 시작되지 않는다. 편지함 봉투 인쇄도 같은 함수를 타므로
     opts.mixed를 넘기면 그대로 이 경로를 쓴다(넘기지 않으면 아래의 예전 방식 그대로). */
  /* ── 4a. 주간 봉투 구성(2026-09-08) ──────────────────────────
     ws.html(링크·PDF)과 main.js 편지함 인쇄가 **같은 학습지**를 내도록 구성 규칙을 한 곳에 둔다.
     전에는 ws.html 에만 창의 회차·문장제·표지가 있었고 편지함은 필산 드릴만 편집기에 넘겨
     같은 주 학습지가 두 모양으로 나갔다.
     opts: {k:1|2, name, cad:'w1'|'w2'}. 반환 {wsId, session, items, cover, units}.
     세션 선택·항목 시드 규칙은 main.js primarySessionOf/envItemSeed 와 같아야 한다(바꾸면 양쪽). */
  weeklyEnvelope(course, courseKey, weekKey, opts){
    opts = opts || {};
    if(!course || !course.sessions) return null;
    if(opts.legacyMiddleCurriculum && course.previousMiddle)course={...course,sessions:course.previousMiddle};
    const oldOuter = opts.legacyOuterCurriculum ?? !!opts.legacySession;
    if(oldOuter && course.previousOuter)course={...course,sessions:course.previousOuter};
    if(opts.compactHigh && !opts.legacySession && highLessons(course))return opts.highStartDate
      ?scheduledHighEnvelope(course,courseKey,weekKey,opts):compactHighEnvelope(course,courseKey,weekKey,opts);
    const c = courseKey, w = weekKey;
    const k = Math.max(1, Math.min(2, opts.k || 1));
    const cad = (opts.cad === 'w2' || k === 2) ? 'w2' : 'w1';
    const name = opts.name || '';
    const amount = opts.amount == null ? getAmount() : normAmount(opts.amount);
    const grade = opts.grade != null ? opts.grade : (window.NM_PRINT_GRADE ? window.NM_PRINT_GRADE() : undefined);
    /* 표준 학습지(2026-10-28, 원장 「같은 과정 같은 회차는 표준 시험지 — 날짜는 문자로만」): opts.standard 면
       문항이 주차가 아니라 「과정 + 회차(세션 번호)」로만 정해진다. 언제·누가 열어도 같은 회차는 같은 문항.
       seedScope(묶음 안 자리·k)도 쓰지 않는다 — 같은 회차가 어느 묶음에 들어가도 같게. standardScope 만 따로 붙는다. */
    const scope = opts.standard ? (opts.standardScope||'') : (opts.seedScope||'');
    const seedOf = (wk, i) => (wk + c + scope + 'i' + i).toLowerCase().replace(/[^a-z0-9]/g, '');
    let session = course.sessions.find(s => !s.test && s.magic && s.magic.length) || course.sessions.find(s => !s.test) || null;
    let sessionNo = session ? course.sessions.indexOf(session) + 1 : 0;
    const exact = Number(opts.startSession);
    if(Number.isInteger(exact)&&exact>=1&&exact<=course.sessions.length){
      const selected=course.sessions[exact-1];
      session=selected.test?{...selected,drills:selected.pool||[],school:selected.pool||[],magic:[],creative:[],application:[],stretch:[]}:selected;
      sessionNo=exact;
    }else if(k === 2 && session){
      const list = course.sessions.filter(s => !s.test);
      const idx = list.indexOf(session);
      if(list.length > 1) session = list[(idx + 1) % list.length];
      sessionNo = course.sessions.indexOf(session) + 1;
    }
    if(!session || !(session.drills||[]).length) return null;
    const seedWeek = opts.standard ? ('S' + sessionNo) : k === 2 ? (w + '-2') : w;
    const thName = (t,lv) => printLevelName(t,lv);
    /* 세 층 순서(2026-09-25): 교과 → 마법 노트 → 창의 전략 → 적용·문장제 → 심화.
       시드는 예전처럼 drills·creative 배열의 원래 자리 번호로 만든다 — 층을 나눠도 같은 주의
       같은 칸은 같은 문항이 나온다(이미 받은 학습지 링크와 PDF 가 달라지지 않게). */
    const R = session.test ? {school:testPool(course,session).map((d,i)=>({thread:d.t,level:d.lv,n:d.n,count:d.n,threadMix:[{t:d.t,lv:d.lv}],noTeach:true,seed:seedOf(seedWeek,i),topicName:lk('과정 점검 · ','Course check · ','课程检查 · ')+thName(d.t,d.lv)})),strategy:[],application:[],stretch:[]}
      : withAmount(amount, () => sessionRoleItems(course, session, (p, i) => seedOf(seedWeek + p, i), opts.legacyMiddleStrategy));
    /* 마법 노트(2026-09-18, 원장 "교과 연산 사이에 매직 오브 넘버스 개념 넣었어?") — 그 세션의 마법 유닛
       (개념 익히기 단계·규칙·핵심 체크)을 교과 회차 다음, 창의 회차(Training Course) 앞에 한 장씩.
       전엔 드릴 스레드에 unit 이 걸린 회차(DV12→B-24 등)만 개념 카드에 실려 대부분의 세션에서
       마법 유닛이 종이에 나오지 않았다. */
    const makeNote=(uid,mi,sourceNo=sessionNo)=>{
      const u = (window.NM_UNITS || {})[uid];
      if(!u || !u.discover || !Array.isArray(u.discover.stages) || !u.discover.stages.length) return;
      const wk=opts.standard?'S'+sourceNo:seedWeek+(sourceNo===sessionNo?'':'s'+sourceNo);
      return { c0:session.c0, magicUnit:uid, thread:null, level:null, n:0, count:0,
        topicName:(u.title && (u.title.ko || u.title)) || uid, seed:seedOf(wk + 'mg', mi) };
    };
    const conceptFirst=opts.highConceptFirst&&!session.test&&SCHOOL_TIER_OF_COURSE[course.tier]==='high';
    if(!oldOuter && !session.test && SCHOOL_TIER_OF_COURSE[course.tier]==='high'){
      R.school.forEach(it=>{if(!it.topicName)it.strategyLabel=true;});
    }
    const items=conceptFirst?highSchoolItems(course,sessionNo,R.school,makeNote):R.school.slice();
    if(!conceptFirst)(session.worksheetNotes || session.magic || []).forEach((uid, mi) => {
      const note=makeNote(uid,mi);
      if(!note)return;
      // Counting starts with the concrete example before the practice; source seeds stay unchanged.
      if(c==='C0')items.unshift(note);else items.push(note);
    });
    items.push(...R.strategy, ...R.application);
    /* 문장제 회차는 초등 구간(레벨 1~3·경시의 탑)에만(2026-09-08, 원장 "중등·고등은 문장제보다는
       적용이지"). 중고등의 적용은 위 R.application(활용 스레드)이 맡는다.
       2026-09-25 부터 이 회차도 courses.js 의 session.application(kind:'word', from:'school')에
       데이터로 적혀 있다. 여기서는 그 항목이 있을 때만 싣고, 못 바꾸는 식이면 다른 드릴로 대신한다. */
    const wordItem = (session.application || []).find(a => a.kind === 'word' && a.from === 'school');
    if(wordItem){
      const d0 = { t:wordItem.t, lv:wordItem.lv };
      const seen = {}; seen[d0.t] = true; const alts = [];
      const push = d => { if(seen[d.t]) return; seen[d.t] = true;
        alts.push({ thread:d.t, level:d.lv, topicName:lk('문장제','Word problems','应用题') + ' · ' + thName(d.t,d.lv) }); };
      session.drills.slice(1).forEach(push);
      course.sessions.forEach(s => { if(s !== session && !s.test) (s.drills||[]).forEach(push); });
      items.push({ thread:d0.t, level:d0.lv, n:wordItem.count || 6, count:wordItem.count || 6, wordType:'all', optionalWord:true,
        seed:seedOf(seedWeek + 'wp', 0), topicName:lk('문장제','Word problems','应用题') + ' · ' + thName(d0.t,d0.lv), wordAlts:alts });
    }
    items.push(...R.stretch);
    /* 단계 점검 — 과정 3개마다(2026-09-16, 원장 "학습지 모드에도 단계마다 넣어").
       문장제 회차 뒤, 회차 목록의 맨 끝에 온다 — 그 주에 배운 것 다음이 순서다. */
    const chk = session.test ? stageCheckItem(course, c, seedOf(seedWeek, 900)) : null;
    if(chk) items.push(chk);
    const wsId = opts.standard ? ('S-' + c + '-' + sessionNo + (amount !== 1 ? '-x' + amount : ''))
      : 'W' + w + '-' + c + (k === 2 ? '-2' : '');
    const title = (course.title && (pickL(course.title) || course.title.ko || course.title)) || c;
    const weekLabel = (() => {
      const m = /^(\d{4})-W(\d{2})$/.exec(w); if(!m) return w;
      const jan4 = new Date(Date.UTC(+m[1], 0, 4)); const day = (jan4.getUTCDay() + 6) % 7;
      const mon = new Date(jan4.getTime() - day * 86400000 + (+m[2] - 1) * 7 * 86400000);
      const mo = mon.getUTCMonth() + 1, nth = Math.floor((mon.getUTCDate() - 1) / 7) + 1;
      return cad === 'w2' ? (mo + '월 ' + nth + '-' + k + '주차') : (mo + '월 ' + nth + '주차');
    })();
    const stage = (window.NM_STAGE_OF_COURSE && NM_STAGE_OF_COURSE(course.order)) || null;
    /* sessionIdx(2026-09-30): 이 학생이 이 과정에서 몇 번째 회차인가(0부터). 링크 학습지는 주소의 s, 앱 편지함은
       연 봉투 수로 넘긴다. 읽을거리(언어사고력) 주제 순환과 유아 "중반부터" 판정에만 쓴다 — 문항은 그대로 주차 시드. */
    const amountLabel = amount < 1 ? lk(`적은 연습량 ${amount}배`, `Lighter practice · ${amount}×`, `少量练习 ${amount}倍`)
      : amount > 1 ? lk(`많은 연습량 ${amount}배`, `More practice · ${amount}×`, `加量练习 ${amount}倍`) : '';
    const cover = { name, weekLabel, courseNum: course.order, courseTitle: title, k, cadence: cad, code: wsId, amount, amountLabel,
      stage: stage ? (stage.name.ko || '') : '',
      studyDays: c==='C0'?3:session.studyDays||Math.max(1, Math.ceil((session.minutes || 30) / 10)),
      sessionIdx: (opts.sessionIdx != null && isFinite(+opts.sessionIdx)) ? Math.max(0, Math.floor(+opts.sessionIdx)) : null };
    const units = [].concat.apply([], (session.magic || []))
      .concat([].concat.apply([], course.sessions.filter(s => !s.test).map(s => [].concat.apply([], s.magic || []))))
      .filter((u, i, a) => u && a.indexOf(u) === i);
    /* 나이 밴드(printAgeBand)는 첫 항목의 grade를 본다 — 앱이 아는 학년을 모든 항목에 싣는다(2026-09-17,
       원장 "7세·초1이 할 건데 글씨와 이미지가 너무 작다"). */
    if(grade != null) items.forEach(it => { if(it.grade == null) it.grade = grade; });
    /* 학교 급(색)은 과정이 정한다 — 중등 과정의 복습 회차(초등 스레드)까지 같은 파란 띠(2026-09-18) */
    const schoolTier = SCHOOL_TIER_OF_COURSE[course.tier] || 'elem';
    items.forEach(it => { if(!it.schoolTier) it.schoolTier = schoolTier; });
    /* 유아·1학년 과정(C0~C2)은 글씨 밴드가 mid 로 잡힌 회차도 쓰는 칸을 공책 칸만 하게(2026-11-22, 원장 「1학년도 같이 키워」) */
    if(/^C[012]$/.test(c)) items.forEach(it => { it.writeBig = true; });
    return { wsId, session, items, cover, units, k, cad, title, courseSessions: course.sessions.filter(x => !x.test).length };
  },

  renderPaperTool(key, lang){
    const catalog=window.NM_PAPER_TOOLS || [];
    const tools=key==='all'?catalog.slice():catalog.filter(t=>t.key===key);
    if(!tools.length) return false;
    const priorLang=paperToolPreviewLang;paperToolPreviewLang=normLang(lang || document.documentElement.lang);
    try{
    const old=document.querySelector('.nm-print-sheet');if(old)old.remove();
    const sheet=document.createElement('div');
    sheet.className='nm-print-sheet nm-print-school-elem';sheet.lang=examLang();
    sheet.innerHTML=tools.map(t=>w2PaperToolPageHtml(null,'TOOL-'+t.key,t)+cutoutBackPageHtml()).join('');
    [...sheet.querySelectorAll('.nm-pt-page')].forEach((page,i)=>{
      if(tools.length>1)page.id='nm-paper-tool-'+tools[i].key;
      page.querySelector('.nm-w2-foot').insertAdjacentHTML('afterbegin','<span>'+(i*2+1)+' / '+(tools.length*2)+'</span>');
    });
    document.body.appendChild(sheet);
    window.NM_LAST_PRINT_READY=Promise.all([document.fonts.ready,...[...sheet.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))]);
    return true;
    }finally{paperToolPreviewLang=priorLang;}
  },

  // The lesson and printed note use identical mathematical models and prose tokens.
  noteProseHtml(raw){ return noteTextHtml(raw); },
  coreHighWorksheet,
  highFoundationHtml(id,lang){
    const prior=paperToolPreviewLang;paperToolPreviewLang=normLang(lang||document.documentElement.lang);
    try{return highFoundationHtml(id,'all');}finally{paperToolPreviewLang=prior;}
  },
  noteModelHtml(model,lang){
    const prior=paperToolPreviewLang;paperToolPreviewLang=normLang(lang||document.documentElement.lang);
    try{return noteModelFigure(model);}finally{paperToolPreviewLang=prior;}
  },
  /* 수학 팁 HTML — 학습지 QR 도우미 화면(main.js)이 같은 팁을 같은 모양으로 쓴다. */
  mathTipHtml(threadId, mode, level){ return mathTipHtml(threadId, mode, level); },

  renderPrintMulti(items, envelopeCode, opts){
    if(!items || !items.length) return;
    const old = document.querySelector('.nm-print-sheet');
    if(old) old.remove();

    if(opts && opts.mixed){
      renderMixedSheet(items, envelopeCode, opts);
      return;
    }

    const seen=new Set();
    const built = items.map(cfg => {
      const numericSeed = NM_RNG.hashSeed(cfg.seed);
      const problems = buildProblems(cfg.thread, cfg.level, cfg.count, numericSeed, cfg.overrides, cfg.threadMix, seen);
      cfg.overrides=problems.resolvedOverrides;
      applyWordProblems(problems, cfg.wordType, numericSeed);
      const code = NM_EXAM.worksheetCode(cfg);
      const th = (window.NM_THREADS || {})[cfg.thread] || {};
      return { cfg, problems, code, thName: pickL(cfg.topicName) || pickL(th.name) || cfg.thread };
    });

    const sheet = document.createElement('div');
    sheet.className = 'nm-print-sheet nm-print-age-'
      + printAgeBand(items[0], built[0] && built[0].problems) + sheetOptClass() + schoolTierClass(items[0]);
    sheet.setAttribute('aria-hidden', 'true');
    sheet.setAttribute('lang', examLang());

    const coverHtml = getCoverOn() ? coverPageHtml(items, envelopeCode,
      items.reduce((sum,it) => sum + (it.count||0), 0)) : '';
    const conceptHtml = getConceptPageOn()
      ? conceptPageHtml(items.map(it => ({thread:it.thread, level:it.level})), envelopeCode)
      : '';

    const sectionsHtml = built.map((b,i) => `
<div class="nm-print-header"${i>0 ? ' style="page-break-before:always"' : ''}>
  <h2 style="margin:0">Numbers of Magic — ${esc(worksheetTitle(b.thName))}</h2>
  <div style="display:flex;gap:24px;margin-top:8px;font-size:0.9em">
    ${printMetaFieldsHtml(b.cfg.count)}
    ${qrHeaderBlockHtml(b.code, hasConceptFor(b.cfg.thread, b.cfg.level))}
  </div>
</div>
<div class="nm-print-grid" id="nm-print-problems-${i}"></div>`).join('');

    const answerSectionsHtml = built.map((b,i) => `
<div class="nm-print-answer-key">
  <h3 style="margin:0 0 8px 0">${esc(answerKeyTitle())} — ${esc(b.thName)} <span style="font-family:monospace;font-size:0.85em">${esc(b.code)}</span></h3>
  <div class="nm-ak-grid" id="nm-print-answers-${i}"></div>
</div>`).join('');

    sheet.innerHTML = `
${printWatermarkHtml()}
${coverHtml}
${conceptHtml}
<div class="nm-print-header">
  <h2 style="margin:0">Numbers of Magic — 📬 ${esc(envelopeCode||'')}</h2>
  <div style="display:flex;gap:24px;margin-top:8px;font-size:0.9em">
    ${printMetaFieldsHtml(null)}
  </div>
</div>
${sectionsHtml}
${answerSectionsHtml}`;

    document.body.appendChild(sheet);
    sheet.querySelectorAll('.nm-cp-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));

    built.forEach((b,i) => {
      const problemGrid = sheet.querySelector(`#nm-print-problems-${i}`);
      const answerGrid  = sheet.querySelector(`#nm-print-answers-${i}`);
      fillPrintGrid(b.problems, problemGrid, answerGrid, { bond: !!BOND_THREADS[b.cfg.thread] });
    });

    if(!window.NM_NO_AUTOPRINT) setTimeout(() => { window.print(); }, 350);
  },

  /* ── 5. 인쇄 미리보기 편집기 ──────────────────────────────────
     "발송 말고 고를 때는 제너레이터로 바뀌도록"(원장 지시 2026-09-05) — 학습지의
     모든 인쇄 진입점은 이제 여기를 거친다. 실제 window.print()는 이 화면의
     🖨 인쇄 버튼(아래 #nm-pe-print)에서만 일어난다. 문항은 이미 있는 생성기
     (buildProblems)가 그대로 만들고, 이 화면은 그 결과를 보여주며 슬롯 하나(🔄)·
     회차 하나(🎲/유형 바꾸기)·전체(🎲 전체 새 문제)를 다시 만들 수 있게 한다.
     items: [{thread, level, wordType?, seed, topicName?, overrides?, guideSeed?}, ...]
     label: 표지·머리띠에 쓰이는 라벨(예: "AD5-S1", "9월 2주차 · C4-S1").
     opts: {mixed?:10|20|40(유형당 문항 수) · count?:같은 뜻(단일 유형 흐름) ·
            courseKey?:그룹 드롭다운 ①에 쓸 과정 키 · onPrint?:🖨 인쇄를 실제로
            눌렀을 때 호출(인쇄 횟수 갱신 등, 인자 없음)}. */
  middlePacingEnvelope(grade,sessionId,seed){
    const session=window.NM_MIDDLE_PACING&&NM_MIDDLE_PACING.getSession(grade,sessionId);
    if(!session||!session.bundle)return null;
    let cad='w1';try{cad=JSON.parse(localStorage.getItem(window.NM_STATE_KEY||'nm_preview_state_v1')||'{}').roadCadence==='w2'?'w2':'w1';}catch(e){}
    const e=this.weeklyEnvelope((window.NM_COURSES||{})[session.course],session.course,seed||NM_RNG.newCode(),{
      compactHigh:true,lesson:session.lessonIndex,cad,grade:String(Number(grade)+6)});
    if(e)e.cover.weekLabel=cad==='w2'?`${session.week}주 ${session.day}회`:`${session.standardWeek}주`;
    return e;
  },
  middlePacingItems(grade, sessionId, seed){
    const plan=window.NM_MIDDLE_PACING;
    const session=plan && plan.getSession(grade,sessionId);
    if(!session) throw new Error('중등 권장 진도를 찾을 수 없습니다.');
    if(session.bundle)return this.middlePacingEnvelope(grade,sessionId,seed).items;
    const seedBase=seed||NM_RNG.newCode();
    return session.blocks.map((b,i)=>({
      thread:b.t || ({direct:'MD51',inverse:'MD69',linear:'MD74',quadratic:'MD78'})[b.mode],
      level:b.lv||1,kind:b.kind,mode:b.mode,variant:b.variant,
      count:b.n,seed:`${NM_RNG.hashSeed(seedBase).toString(36)}p${i}`,grade:String(Number(grade)+6),schoolTier:'mid',pacing:true,
      noTeach:!!session.checkpoint||b.role==='review'||b.role==='check',
      topicName:b.title,wordType:'none',sessionLabel:`${sessionId} · ${session.week}주 ${session.day}회`,
      subLabel:`${session.week}주 ${session.day}회 · ${b.n}문항 · ${b.role==='review'?'복습':'핵심 연산'}`
    }));
  },
  openMiddlePacing(grade, sessionId){
    const session=window.NM_MIDDLE_PACING && window.NM_MIDDLE_PACING.getSession(grade,sessionId);
    if(!session) return;
    if(session.bundle){
      const e=this.middlePacingEnvelope(grade,sessionId);
      this.openPrintEditor(e.items,`중${grade} · ${e.cover.weekLabel} · ${session.title}`,{
        mixed:20,compactHigh:true,cover:e.cover,units:e.units,courseKey:session.course});
      return;
    }
    const items=this.middlePacingItems(grade,sessionId);
    this.openPrintEditor(items,`중${grade} ${session.week}주 ${session.day}회 · ${session.title}`,{pacing:true,count:12});
  },
  openPrintEditor(items, label, opts){
    opts = opts || {};
    const old = document.getElementById('nm-pe-overlay');
    if(old) old.remove();
    if(!items || !items.length) return;

    let rounds = items.map(it => ({
      thread: it.thread, level: it.level, wordType: it.wordType || 'none',
      seed: it.seed || NM_RNG.newCode(),
      topicName: it.topicName, grade: it.grade, schoolTier:it.schoolTier,
      kind:it.kind,mode:it.mode,variant:it.variant,pacing:it.pacing,noTeach:it.noTeach,
      magicUnit:it.magicUnit,sourceSession:it.sourceSession,courseKey:it.courseKey,compactHigh:it.compactHigh,legacySession:it.legacySession,
      compactHigh:it.compactHigh,skipConcept:it.skipConcept,levelOnly:it.levelOnly,levelConcept:it.levelConcept,levelTitle:it.levelTitle,strategyLabel:it.strategyLabel,
      creative:it.creative,role:it.role,threadMix:it.threadMix,subLabel:it.subLabel,sessionLabel:it.sessionLabel,
      overrides: Object.assign({}, it.overrides || {}),
      guideSeed: it.guideSeed || null,
      exampleSkip:Number.isInteger(it.exampleSkip)?it.exampleSkip:null,
      guideSkips:Array.isArray(it.guideSkips)?it.guideSkips.slice():null,
      /* 주간 봉투의 문장제(6)·독셈(4) 회차는 유형당 문항 수(10/20/40)를 따르지 않는다 —
         renderMixedSheet 와 같은 규칙(it.count 우선). optionalWord·wordAlts 도 그대로 넘겨
         편집기에서 인쇄해도 링크 학습지와 같은 결과가 나온다(2026-09-08 편지함 파리티). */
      count: it.count || null, optionalWord: !!it.optionalWord, wordAlts: it.wordAlts || null,
    }));

    /* 편집기 툴바는 유형당 문항 수를 10/20/40 세 개로만 제공한다(§build 3). 그 밖의
       값(예: 교과 흐름의 15/25/30/50)이 넘어오면 가장 가까운 값으로 맞춘다 —
       조용히 20으로 되돌리면 사용자가 고른 값과 너무 멀어질 수 있다. */
    const rawCount = ([10,12,20,40].indexOf(opts.mixed) >= 0) ? opts.mixed
      : (typeof opts.count === 'number') ? opts.count : 20;
    let perTypeCount = [10,12,20,40].reduce((best, n) =>
      Math.abs(n - rawCount) < Math.abs(best - rawCount) ? n : best, 20);
    let coverOn = getCoverOn();

    /* 그룹 드롭다운(①이 과정의 유형 ②복습 — 이전 과정 유형 ③전체) — courses.js·
       threads.js를 전역에서 직접 읽는다(showRoadPick 클로저 밖에서도 호출될 수
       있으므로 opts.courseKey 문자열만 받는다). */
    function threadName(t){ return pickL(((window.NM_THREADS||{})[t]||{}).name) || t; }
    function levelLabelOf(t, lv){
      const th = (window.NM_THREADS||{})[t] || {};
      const l = (th.levels||[]).find(x => x.id === lv);
      return (l && l.label) ? (pickL(l.label) || ('Lv.'+lv)) : ('Lv.'+lv);
    }
    function defaultLevelOf(t){
      const th = (window.NM_THREADS||{})[t] || {};
      return (th.levels && th.levels[0]) ? th.levels[0].id : 1;
    }
    function courseDrillList(courseKey){
      const c = (window.NM_COURSES||{})[courseKey]; if(!c) return [];
      const seen = {}, out = [];
      (c.sessions||[]).forEach(s => {
        /* 독셈 회차(2026-09-08)도 그 과정의 재료다 — 유형 고르기 목록에 함께 싣는다. */
        (s.test ? (s.pool||[]) : (s.drills||[]).concat(s.creative||[])).forEach(d => {
          const key = d.t+'-L'+d.lv;
          if(seen[key]) return; seen[key] = true;
          out.push({t:d.t, lv:d.lv});
        });
      });
      return out;
    }
    function reviewDrillList(courseKey){
      const COURSES = window.NM_COURSES || {};
      const cur = COURSES[courseKey]; if(!cur) return [];
      const seen = {}, out = [];
      Object.keys(COURSES).forEach(k => {
        const c = COURSES[k];
        if(!c || (c.order||0) >= (cur.order||0)) return;
        (c.sessions||[]).forEach(s => {
          (s.test ? (s.pool||[]) : (s.drills||[]).concat(s.creative||[])).forEach(d => {
            const key = d.t+'-L'+d.lv;
            if(seen[key]) return; seen[key] = true;
            out.push({t:d.t, lv:d.lv});
          });
        });
      });
      return out;
    }
    const PE_GROUPS = [
      {prefixes:['NS','AD'], label:{ko:'수와 덧셈',en:'Number & Addition',zh:'数与加法'}},
      {prefixes:['SB'],      label:{ko:'뺄셈',en:'Subtraction',zh:'减法'}},
      {prefixes:['ML'],      label:{ko:'곱셈',en:'Multiplication',zh:'乘法'}},
      {prefixes:['DV'],      label:{ko:'나눗셈',en:'Division',zh:'除法'}},
      {prefixes:['FR'],      label:{ko:'분수',en:'Fractions',zh:'分数'}},
      {prefixes:['DC'],      label:{ko:'소수',en:'Decimals',zh:'小数'}},
      {prefixes:['MX','EL'], label:{ko:'혼합·응용',en:'Mixed & Applied',zh:'混合与应用'}},
      {prefixes:['CH'],      label:{ko:'경시',en:'Challenge',zh:'竞赛'}},
      {prefixes:['MD'],      label:{ko:'중·고등',en:'Middle & High',zh:'初高中'}},
      {prefixes:['NL'],      label:{ko:'수의 나라',en:'Number Land',zh:'数字王国'}},
      {prefixes:['WP'],      label:{ko:'문장제',en:'Word Problems',zh:'应用题'}},
    ];
    function allThreadsGrouped(){
      const TH = window.NM_THREADS || {};
      const groups = PE_GROUPS.map(g => ({label:g.label, items:[]}));
      const other = [];
      Object.keys(TH).forEach(t => {
        const prefix = t.replace(/[0-9].*$/, '');
        const gi = PE_GROUPS.findIndex(g => g.prefixes.indexOf(prefix) >= 0);
        const entry = {t, lv: defaultLevelOf(t)};
        if(gi >= 0) groups[gi].items.push(entry); else other.push(entry);
      });
      if(other.length) groups.push({label:{ko:'기타',en:'Other',zh:'其他'}, items:other});
      return groups.filter(g => g.items.length);
    }

    const overlay = document.createElement('div');
    overlay.className = 'nm-pe-overlay';
    overlay.id = 'nm-pe-overlay';
    document.body.appendChild(overlay);
    /* 전체 화면 모달이 열린 동안 뒤쪽 페이지의 고정 폭 카드가 모바일 문서 폭을
       계속 밀지 않게 한다. 닫힐 때 MutationObserver에서 반드시 되돌린다. */
    document.body.classList.add('nm-pe-modal-open');

    let pickTarget = null; // number(round idx) | 'add' | null

    function closePicker(){
      pickTarget = null;
      const bd = overlay.querySelector('.nm-pe-pick-backdrop');
      if(bd) bd.remove();
    }
    function openPicker(anchorBtn, target){
      closePicker();
      pickTarget = target;
      const courseItems = opts.courseKey ? courseDrillList(opts.courseKey) : [];
      const reviewItems = opts.courseKey ? reviewDrillList(opts.courseKey) : [];
      const groups = allThreadsGrouped();
      const alreadyUsed = (t,lv) => rounds.some((round,i)=>round.thread===t&&round.level===lv
        && (target==='add'||i!==target));
      const rowBtn = (t, lv) => {
        const used=alreadyUsed(t,lv);
        return `<button class="nm-pe-pick-item" data-t="${esc(t)}" data-lv="${lv}"${used?` disabled aria-disabled="true" title="${esc(lk('이미 선택한 유형','Type already selected','已选择此类型'))}"`:''}>
        <b>${esc(t)}</b><span>${esc(threadName(t))} · ${esc(levelLabelOf(t,lv))}</span></button>`;
      };
      let html = '';
      if(courseItems.length) html += `<div class="nm-pe-pick-sec"><div class="nm-pe-pick-sec-h">① ${esc(lk('이 과정의 유형','This course','本课程'))}</div>${courseItems.map(d=>rowBtn(d.t,d.lv)).join('')}</div>`;
      if(reviewItems.length) html += `<div class="nm-pe-pick-sec"><div class="nm-pe-pick-sec-h">② ${esc(lk('복습 — 이전 과정 유형','Review — earlier courses','复习——之前课程'))}</div>${reviewItems.map(d=>rowBtn(d.t,d.lv)).join('')}</div>`;
      html += `<div class="nm-pe-pick-sec"><div class="nm-pe-pick-sec-h">③ ${esc(lk('전체','All types','全部'))}</div>`
        + (groups.length ? groups.map(g => `<div class="nm-pe-pick-group-h">${esc(pickL(g.label))}</div>${g.items.map(d=>rowBtn(d.t,d.lv)).join('')}`).join('')
          : `<div class="nm-pe-pick-empty">${esc(lk('유형 데이터를 불러오지 못했어요.','No thread data.','没有可用的类型数据。'))}</div>`)
        + `</div>`;
      const backdrop = document.createElement('div');
      backdrop.className = 'nm-pe-pick-backdrop';
      const panel = document.createElement('div');
      panel.className = 'nm-pe-pick-panel';
      panel.innerHTML = html;
      backdrop.appendChild(panel);
      overlay.appendChild(backdrop);
      const r = anchorBtn.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      panel.style.top = (r.bottom + 4) + 'px';
      panel.style.left = r.left + 'px';
      /* 화면 밖으로 나가면 안쪽으로 당긴다(패널 크기는 삽입 후에만 잴 수 있다) */
      requestAnimationFrame(() => {
        const pr = panel.getBoundingClientRect();
        if(pr.right > vw - 8) panel.style.left = Math.max(8, vw - pr.width - 8) + 'px';
        if(pr.bottom > vh - 8) panel.style.top = Math.max(8, r.top - pr.height - 4) + 'px';
      });
      backdrop.addEventListener('click', (e) => { if(e.target === backdrop) closePicker(); });
      panel.querySelectorAll('.nm-pe-pick-item').forEach(btn => {
        btn.addEventListener('click', () => {
          if(btn.disabled) return;
          const t = btn.dataset.t, lv = parseInt(btn.dataset.lv, 10) || 1;
          const tgt = pickTarget;
          closePicker();
          if(tgt === 'add'){
            rounds.push({ thread:t, level:lv, wordType:'none', seed:NM_RNG.newCode(),
              overrides:{}, guideSeed:null,exampleSkip:null,guideSkips:null });
            renderAll();
          } else if(typeof tgt === 'number'){
            rounds[tgt] = Object.assign({}, rounds[tgt], { thread:t, level:lv,
              seed:NM_RNG.newCode(), overrides:{}, guideSeed:null,exampleSkip:null,guideSkips:null });
            mountRound(tgt);
            updateCodeLine();
            applyScale();
          }
        });
      });
    }

    function compositeCode(){
      return rounds.map(r => r.__code || '').filter(Boolean).join(' + ');
    }
    function updateCodeLine(){
      const el = overlay.querySelector('#nm-pe-code-text');
      if(el) el.textContent = compositeCode();
    }

    function attachCellSwap(roundEl, idx){
      roundEl.querySelectorAll('.nm-w2-item[data-slot]').forEach(cell => {
        cell.style.position = 'relative';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nm-pe-cell-swap';
        btn.title = lk('새 문제','New problem','换一题');
        btn.textContent = '🔄';
        btn.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          const slot = cell.getAttribute('data-slot');
          const r=rounds[idx],slotIndex=Number(slot);
          const baseline=buildProblems(r.thread,r.level,r.__problems.length,NM_RNG.hashSeed(r.seed),null,r.threadMix);
          const unavailable=new Set([
            ...baseline.map(problemKey),
            ...rounds.filter(x=>!dedupeGroupKey(r)||dedupeGroupKey(x)===dedupeGroupKey(r)).flatMap(x=>x.__uniqueKeys||((x.__problems||[]).map(problemKey)))
          ]);
          const src=r.threadMix&&r.threadMix.length?r.threadMix[slotIndex%r.threadMix.length]
            :{t:r.thread,lv:baseline[slotIndex].__ramp?rampLevelFor(r.thread,r.level):r.level};
          let replacement=null;
          const start=NM_RNG.newCode();
          for(let attempt=0;attempt<1024;attempt++){
            const candidateSeed=NM_RNG.hashSeed(start+'#'+attempt).toString(36);
            const candidate=generateProblem(src.t,src.lv,NM_RNG.mulberry32(NM_RNG.hashSeed(candidateSeed+'#'+slot)));
            if(!unavailable.has(problemKey(candidate))){replacement=candidateSeed;break;}
          }
          if(!replacement){
            let notice=roundEl.querySelector('[data-nm-swap-error]');
            if(!notice){notice=document.createElement('div');notice.setAttribute('role','status');notice.setAttribute('data-nm-swap-error','');roundEl.prepend(notice);}
            notice.textContent=lk('바꿀 수 있는 미사용 문항을 찾지 못했습니다. 현재 문항을 유지합니다.','No unused replacement found. The current problem is unchanged.','没有可替换的不重复题目，保留当前题目。');
            return;
          }
          rounds[idx].overrides[slot] = replacement;
          mountRound(idx);
          updateCodeLine();
          applyScale();
        });
        cell.appendChild(btn);
      });
    }
    function attachGuideReroll(roundEl, idx){
      const title = roundEl.querySelector('.nm-w2-guide-title');
      if(!title) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nm-pe-guide-reroll';
      btn.textContent = '🔄 ' + lk('따라 풀기 새로','New guide set','换一组示范题');
      btn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        rounds[idx].guideSeed = NM_RNG.newCode();
        rounds[idx].guideSkips = null;
        mountRound(idx);
        updateCodeLine();
        applyScale();
      });
      title.appendChild(btn);
    }

    function roundHeadHtml(idx){
      const r = rounds[idx];
      if(r.magicUnit)return `<div class="nm-pe-round-head"><span class="nm-pe-round-name">${esc(r.sessionLabel||'')} · ${esc(r.topicName||r.magicUnit)}</span></div>`;
      const th = (window.NM_THREADS||{})[r.thread] || {};
      const levels = th.levels || [{id:r.level}];
      if(opts.pacing || r.kind==='drawing') return `<div class="nm-pe-round-head"><span class="nm-pe-round-name">${esc(r.topicName||threadName(r.thread))} · ${r.kind==='drawing'?'직접 그리기 / 교사 확인':esc(levelLabelOf(r.thread,r.level))} · ${r.count}문항${r.noTeach?' · 복습/점검':''}</span><div class="nm-pe-round-actions"><button class="nm-pe-mini-btn" data-reroll-btn="${idx}">새 문제</button></div></div>`;
      return `<div class="nm-pe-round-head">
        <span class="nm-pe-round-name">${esc(pickL(r.topicName) || threadName(r.thread))} · ${esc(levelLabelOf(r.thread, r.level))}</span>
        <div class="nm-pe-round-actions">
          <select class="nm-pe-lvl-sel" data-lvl-sel="${idx}">
            ${levels.map(l => `<option value="${l.id}"${l.id===r.level?' selected':''}>${esc(pickL(l.label)||('Lv.'+l.id))}</option>`).join('')}
          </select>
          <button class="nm-pe-mini-btn" data-type-btn="${idx}">${esc(lk('유형 바꾸기 ▾','Change type ▾','换类型 ▾'))}</button>
          <button class="nm-pe-mini-btn" data-reroll-btn="${idx}">🎲 ${esc(lk('이 유형 새 문제','New problems','换一批题'))}</button>
          <button class="nm-pe-remove-btn" data-remove-btn="${idx}" ${rounds.length<=1?'disabled':''} title="${esc(lk('이 유형 지우기','Remove','删除'))}">×</button>
        </div>
      </div>`;
    }

    function mountRound(idx){
      return mountRounds();
    }
    function mountRounds(){
      /* 인쇄(renderMixedSheet)와 같은 규칙: 주 전체로 거르다 막히면 세션 안에서만 거르는 방식으로 다시 */
      const failed=mountRoundsOnce();
      if(failed&&!DEDUPE_SESSION_ONLY&&rounds.some(r=>r.compactHigh&&r.courseKey)){
        DEDUPE_SESSION_ONLY=true;
        try{ finishMount(mountRoundsOnce()); } finally{ DEDUPE_SESSION_ONLY=false; }
      } else finishMount(failed);
    }
    function finishMount(failed){
      const print=overlay.querySelector('#nm-pe-print'),copy=overlay.querySelector('#nm-pe-copy');
      if(print) print.disabled=failed;
      if(copy) copy.disabled=failed;
      updateCodeLine();
    }
    function mountRoundsOnce(){
      const groups=new Map();
      let failed=false;
      rounds.forEach((r,idx)=>{
        const key=dedupeGroupKey(r);if(!groups.has(key))groups.set(key,new Set());
        try{ mountRoundWithExclusions(idx,groups.get(key)); }
        catch(error){
          if(error.code!=='NM_UNIQUE_POOL_EXHAUSTED') throw error;
          failed=true;r.__code='';
          const roundEl=overlay.querySelector(`.nm-pe-round[data-round="${idx}"]`);
          roundEl.innerHTML=roundHeadHtml(idx)+`<div role="alert" data-nm-unique-error style="padding:20px;color:#993b22;line-height:1.7">${esc(lk('중복 없이 구성할 수 없습니다. 문항 수를 줄이거나 다른 유형을 선택해 주세요.','Cannot build this set without duplicates. Reduce the count or choose another type.','无法生成不重复的题目，请减少题量或选择其他类型。'))}<br>${esc(error.message)}</div>`;
          roundEl.removeAttribute('data-code');bindRoundHeadControls(idx);
        }
      });
      return failed;
    }
    function mountRoundWithExclusions(idx,seen){
      const roundEl = overlay.querySelector(`.nm-pe-round[data-round="${idx}"]`);
      if(!roundEl) return;
      const r = rounds[idx];
      if(r.magicUnit){
        const built=renderMagicNotePage(r,{name:opts.cover&&opts.cover.name,roundNo:idx+1});
        r.__problems=[];r.__uniqueKeys=[];r.__code='';
        roundEl.innerHTML=roundHeadHtml(idx)+(built?built.html:'');
        roundEl.querySelectorAll('.nm-w2-tex, .nm-cp-tex').forEach(el=>renderKaTeX(el.dataset.tex||'',el));
        return;
      }
      const built = renderRoundPages(r, { count: r.count || perTypeCount, exclude:seen });
      r.__problems=built.problems;
      r.__uniqueKeys=built.uniqueKeys||built.problems.map(problemKey);
      r.__code = built.code;
      roundEl.setAttribute('data-code', built.code);
      roundEl.innerHTML = roundHeadHtml(idx) + built.html;
      roundEl.querySelectorAll('.nm-w2-tex, .nm-cp-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));
      attachCellSwap(roundEl, idx);
      attachGuideReroll(roundEl, idx);
      bindRoundHeadControls(idx);
    }

    function bindRoundHeadControls(idx){
      const roundEl = overlay.querySelector(`.nm-pe-round[data-round="${idx}"]`);
      if(!roundEl) return;
      const lvlSel = roundEl.querySelector(`[data-lvl-sel="${idx}"]`);
      if(lvlSel) lvlSel.addEventListener('change', () => {
        rounds[idx].level = parseInt(lvlSel.value, 10) || rounds[idx].level;
        rounds[idx].overrides = {}; rounds[idx].guideSeed = null; rounds[idx].exampleSkip=null; rounds[idx].guideSkips=null;
        mountRound(idx); updateCodeLine(); applyScale();
      });
      const typeBtn = roundEl.querySelector(`[data-type-btn="${idx}"]`);
      if(typeBtn) typeBtn.addEventListener('click', () => openPicker(typeBtn, idx));
      const rerollBtn = roundEl.querySelector(`[data-reroll-btn="${idx}"]`);
      if(rerollBtn) rerollBtn.addEventListener('click', () => {
        rounds[idx].seed = NM_RNG.newCode();
        rounds[idx].overrides = {}; rounds[idx].guideSeed = null; rounds[idx].exampleSkip=null; rounds[idx].guideSkips=null;
        mountRound(idx); updateCodeLine(); applyScale();
      });
      const removeBtn = roundEl.querySelector(`[data-remove-btn="${idx}"]`);
      if(removeBtn) removeBtn.addEventListener('click', () => {
        if(rounds.length <= 1) return;
        rounds.splice(idx, 1);
        renderAll();
      });
    }

    function applyScale(){
      const outer = overlay.querySelector('.nm-pe-scale-outer');
      const wrap = overlay.querySelector('.nm-pe-scale-wrap');
      const sheet = overlay.querySelector('.nm-pe-sheet');
      if(!outer || !wrap || !sheet) return;
      const availW = outer.clientWidth - 16;
      const sheetW = sheet.offsetWidth || 1;
      let scale = Math.min(1, availW / sheetW);
      const narrow = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
      /* 좁은 화면에서 A4 전체를 한 번에 맞추면 본문이 6px 안팎까지 작아진다.
         모바일은 읽을 수 있는 배율을 지키고 종이 영역 안에서만 좌우로 이동한다. */
      if(narrow && scale < 0.78) scale = 0.78;
      else if(scale < 0.28) scale = 0.28;
      /* transform은 보이기만 줄이고 210mm 레이아웃 폭을 남겨 모바일 문서 폭을
         밀어낸다. Chromium의 zoom은 레이아웃 자체도 함께 축소하므로 미리보기
         종이의 실제 점유 폭과 보이는 폭을 일치시킨다. */
      wrap.style.transform = 'none';
      wrap.style.zoom = String(scale);
      wrap.style.width = sheetW + 'px';
      wrap.style.height = sheet.offsetHeight + 'px';
    }

    function toolbarHtml(){
      return `<div class="nm-pe-toolbar">
        <div class="nm-pe-toolbar-row">
          <span class="nm-pe-title">🖨 ${esc(lk('학습지 미리보기','Worksheet preview','学习单预览'))} — ${esc(label||'')}</span>
          <button class="nm-pe-close" id="nm-pe-close">${esc(lk('닫기 ✕','Close ✕','关闭 ✕'))}</button>
        </div>
        <div class="nm-pe-toolbar-row">
          ${opts.pacing||opts.compactHigh||rounds.some(r=>r.compactHigh)?`<span class="nm-pe-opt-label">${esc(lk('설계 분량','Planned practice','计划题量'))} ${rounds.reduce((n,r)=>n+(r.count||0),0)}${esc(lk('문항',' items','题'))}</span>`:`<span class="nm-pe-opt-label">${esc(lk('문항 수','Count','题量'))}</span><div class="nm-pe-seg" id="nm-pe-count-seg">${[10,12,20,40].map(n => `<button data-n="${n}" class="${perTypeCount===n?'sel':''}">${n}</button>`).join('')}</div>`}
          <label class="nm-ex-concept-toggle" style="margin-left:4px">
            <input type="checkbox" id="nm-pe-cover-chk" ${coverOn?'checked':''}>
            <span>📘 ${esc(lk('표지','Cover','封面'))}</span>
          </label>
          <button class="nm-pe-btn nm-pe-btn-ghost" id="nm-pe-reroll-all">🎲 ${esc(lk('전체 새 문제','New problems (all)','全部换题'))}</button>
          <button class="nm-pe-btn nm-pe-btn-primary" id="nm-pe-print" style="margin-left:auto">🖨 ${esc(lk('인쇄','Print','打印'))}</button>
        </div>
        <div class="nm-pe-code-row">
          <span>${esc(lk('코드','Code','代码'))}:</span>
          <code id="nm-pe-code-text"></code>
          <button class="nm-pe-copy-btn" id="nm-pe-copy">${esc(lk('복사','Copy','复制'))}</button>
        </div>
      </div>`;
    }

    function renderAll(){
      closePicker();
      overlay.innerHTML = toolbarHtml() + `
        <div class="nm-pe-body">
          <div class="nm-pe-scale-outer">
            <div class="nm-pe-scale-wrap">
              <div class="nm-pe-sheet${opts.pacing?' nm-print-school-mid nm-print-age-senior':''}" id="nm-pe-sheet">
                ${rounds.map((r, i) => `<div class="nm-pe-round" data-round="${i}"></div>`).join('')}
                ${opts.pacing?'':`<div class="nm-pe-add-row"><button class="nm-pe-add-btn" id="nm-pe-add">+ ${esc(lk('유형 추가','Add type','添加类型'))}</button></div>`}
              </div>
            </div>
          </div>
        </div>`;

      overlay.querySelector('#nm-pe-close').addEventListener('click', () => overlay.remove());
      overlay.querySelectorAll('#nm-pe-count-seg button').forEach(b => {
        b.addEventListener('click', () => {
          perTypeCount = parseInt(b.dataset.n, 10) || 20;
          /* The teaching replay offsets were selected against the old practice count.
             Re-select them after a count change so a valid alternative is not rejected
             merely because the old exact example now collides with the new practice set. */
          rounds.forEach(r => { r.exampleSkip=null; r.guideSkips=null; });
          renderAll();
        });
      });
      const coverChk = overlay.querySelector('#nm-pe-cover-chk');
      if(coverChk) coverChk.addEventListener('change', () => {
        coverOn = coverChk.checked; setCoverOn(coverOn);
      });
      overlay.querySelector('#nm-pe-reroll-all').addEventListener('click', () => {
        rounds.forEach(r => { r.seed = NM_RNG.newCode(); r.overrides = {}; r.guideSeed = null;r.exampleSkip=null;r.guideSkips=null; });
        mountRounds();
        updateCodeLine();
        applyScale();
      });
      const addBtn=overlay.querySelector('#nm-pe-add');
      if(addBtn) addBtn.addEventListener('click', (e) => openPicker(e.currentTarget, 'add'));
      overlay.querySelector('#nm-pe-copy').addEventListener('click', () => {
        const text = compositeCode();
        try{ navigator.clipboard && navigator.clipboard.writeText(text); }catch(err){}
      });
      overlay.querySelector('#nm-pe-print').addEventListener('click', () => {
        /* 한 장에 한 쪽 / 두 쪽(2026-11-28, app/print-nup.js) — 문자 링크 학습지(ws.html)와 같은 창. 시트를 다 그려
           쪽 수를 안 뒤 창을 띄우고, 「인쇄」에서만 인쇄한다(그동안 renderPrintMulti 의 자동 인쇄는 잠깐 끈다) */
        const nup = window.NM_PRINT_NUP;
        const prevNoAuto = window.NM_NO_AUTOPRINT;
        if(nup) window.NM_NO_AUTOPRINT = true;
        try{
          NM_EXAM.renderPrintMulti(rounds, label, { mixed: perTypeCount, cover: opts.cover || null, units: opts.units || null, pacing:!!opts.pacing,compactHigh:opts.compactHigh||rounds.some(r=>r.compactHigh) });
        }catch(err){ if(nup) window.NM_NO_AUTOPRINT = prevNoAuto; throw err; }
        if(typeof opts.onPrint === 'function') opts.onPrint();
        if(nup) Promise.resolve(window.NM_LAST_PRINT_READY).then(() => setTimeout(() => {
          window.NM_NO_AUTOPRINT = prevNoAuto;
          nup.ask({ pages: nup.pageCount() });
        }, 120));
      });

      mountRounds();
      updateCodeLine();
      applyScale();
    }

    renderAll();
    window.addEventListener('resize', applyScale);
    /* overlay가 사라지면 리사이즈 리스너도 정리한다 — 안 그러면 편집기를 여러 번
       열었다 닫을 때마다 죽은 리스너가 쌓인다. */
    const mo = new MutationObserver(() => {
      if(!document.body.contains(overlay)){
        window.removeEventListener('resize', applyScale);
        document.body.classList.remove('nm-pe-modal-open');
        mo.disconnect();
      }
    });
    mo.observe(document.body, { childList: true });
  },

}; // end NM_EXAM

window.NM_EXAM = NM_EXAM;

/* ── 전역 진입 함수 (main.js에서 호출) ── */
window.examScreen = function(container, opts){
  if(!container){ container = document.getElementById('nm-main') || document.body; }
  container.innerHTML = '';

  function showSetup(){
    container.innerHTML = '';
    NM_EXAM.renderExamSetup(container, cfg => showExam(cfg), opts);
  }

  /* ── 그리드 학습지 (11math 스타일) ── */
  function runGridExam(cfg){
    const { thread, level, count, seed, label, concept, wordType, grade } = cfg;
    const numericSeed = NM_RNG.hashSeed(seed);
    const problems = buildProblems(thread, level, count, numericSeed);
    applyWordProblems(problems, wordType, numericSeed);
    const code = NM_EXAM.worksheetCode(cfg);
    const userAnswers = new Array(count).fill('');
    let activeTab = 'problems'; // 'problems' | 'answers'
    let graded = false;
    let gradeScore = 0;
    const evidence=window.NM_STUDY_RECORDS,run=evidence&&evidence.begin(container,'.nm-ws-wrap');
    const evidenceId=evidence?evidence.id():null;let exposed=false;

    function render(){
      const mode = activeTab==='answers' ? 'answer' : 'online';
      const conceptHtml = (concept && activeTab==='problems')
        ? `<details class="nm-grid-concept">
             <summary class="nm-grid-concept-sum">📖 개념 보기</summary>
             <div class="nm-grid-concept-body">${esc(concept).replace(/\n/g,'<br>')}</div>
           </details>`
        : '';
      const scoreHtml = graded && activeTab==='problems'
        ? `<div class="nm-grid-score ${gradeScore/count>=0.8?'nm-grid-pass':'nm-grid-fail'}">${gradeScore}/${count} (${Math.round(gradeScore/count*100)}%)</div>`
        : '';

      container.innerHTML = `
<div class="nm-ws-wrap">
  <div class="nm-ws-hd">
    <div class="nm-ws-hd-left">
      <span class="nm-grid-badge">${esc(label||thread)}</span>
      <span class="nm-grid-code">${esc(code)}</span>
    </div>
    <div class="nm-ws-tabs">
      <button class="nm-ws-tab${activeTab==='problems'?' active':''}" data-tab="problems">문제지</button>
      <button class="nm-ws-tab${activeTab==='answers'?' active':''}" data-tab="answers">정답지</button>
    </div>
  </div>
  ${conceptHtml}
  <div class="nm-ws-grid">
    ${problems.map((p,i)=>gridCellHtml(p,i,mode,graded,userAnswers)).join('')}
  </div>
  <div class="nm-ws-foot">
    ${scoreHtml}
    ${activeTab==='problems'&&!graded ? '<button id="nm-ws-grade" class="nm-ex-btn-primary">채점하기 ✓</button>' : ''}
    ${activeTab==='problems'&&graded ? '<button id="nm-ws-again" class="nm-ex-btn-primary">계속 연습 🔄</button>' : ''}
    <button id="nm-ws-print" class="nm-ex-btn-secondary">🖨️ 출력하기</button>
    <button id="nm-ws-new" class="nm-ex-btn-secondary">다른 문제지</button>
    <button id="nm-ws-back" class="nm-ex-btn-ghost">← 주제 바꾸기</button>
  </div>
</div>`;

      /* KaTeX 인라인 렌더 */
      container.querySelectorAll('.nm-vp-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));
      container.querySelectorAll('.nm-ans-tex').forEach(el => renderKaTeX(el.dataset.tex||'', el));

      /* 입력값 복원 + Enter 이동 */
      const inps = [...container.querySelectorAll('.nm-vp-inp')];
      inps.forEach((inp,idx_) => {
        const idx = parseInt(inp.dataset.idx);
        if(userAnswers[idx]!=='') inp.value = userAnswers[idx];
        inp.addEventListener('input', ()=>{ userAnswers[idx]=inp.value; });
        inp.addEventListener('keydown', e=>{
          if(e.key==='Enter'){ const nx=inps[inps.indexOf(inp)+1]; if(nx) nx.focus(); }
        });
      });

      bindScatterResponses(container,problems,userAnswers);

      /* 탭 전환 */
      container.querySelectorAll('.nm-ws-tab').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          activeTab = btn.dataset.tab;
          if(activeTab==='answers')exposed=true;
          render();
        });
      });

      /* 채점 */
      const gradeBtn = container.querySelector('#nm-ws-grade');
      if(gradeBtn) gradeBtn.addEventListener('click', ()=>{
        graded = true; gradeScore = 0;
        problems.forEach((p,i)=>{ if(matchesAnswer(userAnswers[i],p.answer,p)) gradeScore++; });
        /* 유형별 정답률 추적(과정-로드맵.md §2-4) — 이 스레드+레벨을 한 세트
           풀고 채점한 "세션 1회"로 기록한다. NM_STATS 미로딩 시(스크립트
           누락 등) 조용히 건너뛴다 — 채점 자체는 그 어떤 경우에도 막지 않음. */
        if(window.NM_STATS) NM_STATS.record(thread, level, gradeScore, count, cfg.boost ? {boost:true} : null);
        if(evidence)evidence.attempt({id:evidenceId,thread,level,correct:gradeScore,total:count,
          answered:userAnswers.filter((x,i)=>answerPresent(x,problems[i])).length,exposed,course:null,session:null},run);
        render();
      });

      /* 계속 연습 */
      const againBtn = container.querySelector('#nm-ws-again');
      if(againBtn) againBtn.addEventListener('click', ()=>runGridExam({...cfg, seed:NM_RNG.newCode()}));

      /* 출력 */
      container.querySelector('#nm-ws-print').addEventListener('click', ()=>printWorksheet());

      /* 다른 문제지 */
      container.querySelector('#nm-ws-new').addEventListener('click', ()=>runGridExam({...cfg, seed:NM_RNG.newCode()}));

      /* 주제 바꾸기 */
      container.querySelector('#nm-ws-back').addEventListener('click', showSetup);
    }

    /* 예전엔 여기서 표지·개념 페이지·문제 그리드를 통째로 다시 만들었다
       (NM_EXAM.renderPrint와 거의 같은 일을 따로). 두 번째 사본이라 표지가
       빠져 있었고, 세로셈 서식용 CSS도 이쪽에만 없어 실제 인쇄물이 안 꾸며진
       채 나가고 있었다(2026-08-28, 표지 작업 중 발견). renderPrint 쪽을
       세로셈까지 지원하도록 올리고(fillPrintGrid) 이 함수는 그걸 그대로
       호출하도록 합쳤다 — 표지·개념 페이지·QR 전부 자동으로 따라온다. */
    function printWorksheet(){
      // 온라인 문제지의 인쇄도 편집기를 거친다 — 같은 시드로 열리므로 화면과 같은 문항에서 시작.
      NM_EXAM.openPrintEditor([{ thread, level, seed, wordType, topicName: label, grade }],
        label || `${thread}-L${level}`, { count });
    }

    render();
  }

  function showExam(cfg){
    container.innerHTML = '';
    if(cfg.layout === 'grid'){ runGridExam(cfg); }
    else { NM_EXAM.runExam(cfg, container, result => showResult(result)); }
  }

  function showResult(result){
    container.innerHTML = '';
    NM_EXAM.renderResult(result, container, opts => {
      if(opts.mode === 'new'){
        const newSeed = NM_RNG.newCode();
        showExam({...opts, seed:newSeed});
      } else if(opts.mode === 'wrongs'){
        const wrongProblems = opts.wrongs.map(w => w.p);
        const cfg2 = {
          thread: opts.thread, level: opts.level,
          count: wrongProblems.length, timer:0, seed: NM_RNG.newCode()
        };
        runWrongsExam(wrongProblems, cfg2, container);
      }
    });
  }

  function runWrongsExam(wrongProblems, cfg, cnt){
    cnt.innerHTML = '';
    const answers = new Array(wrongProblems.length).fill(null);
    let current = 0;

    function render(){
      const p = wrongProblems[current];
      cnt.innerHTML = `
<div class="nm-exam-run">
  <h3>오답 재시험 (${current+1}/${wrongProblems.length})</h3>
  ${isScatterAnswer(p)?scatterResponseHtml(p,answers[current],current):'<div class="nm-q-tex" id="nm-ex-qtex2"></div>'}
  <input id="nm-ex-ans2" ${isScatterAnswer(p)?'hidden':''} type="text" inputmode="decimal" placeholder="${Array.isArray(p.answer)?'예: 3, 5':'답'}" style="font-size:1.4em;width:120px;text-align:center;padding:8px">
  <button id="nm-ex-sub2" class="nm-btn nm-btn-primary" style="margin-left:8px">확인</button>
</div>`;
      if(!isScatterAnswer(p))renderKaTeX(p.tex||'', document.getElementById('nm-ex-qtex2'));
      bindScatterResponses(cnt,wrongProblems,answers);
      const inp = document.getElementById('nm-ex-ans2');
      if(answers[current]!==null) inp.value = answers[current];
      if(!isScatterAnswer(p))inp.focus();
      document.getElementById('nm-ex-sub2').addEventListener('click', () => {
        if(!isScatterAnswer(p))answers[current]=inp.value.trim()===''?null:inp.value;
        current++;
        if(current >= wrongProblems.length){
          const score = wrongProblems.filter((p,i)=>matchesAnswer(answers[i],p.answer,p)).length;
          cnt.innerHTML = `<div class="nm-exam-result">
            <div class="nm-result-score">오답 재시험: ${score}/${wrongProblems.length} 맞혔어요!</div>
            <button id="nm-ex-back" class="nm-btn nm-btn-primary">메뉴로 돌아가기</button>
          </div>`;
          document.getElementById('nm-ex-back').addEventListener('click', showSetup);
        } else { render(); }
      });
      inp.addEventListener('keydown', e => { if(e.key==='Enter') document.getElementById('nm-ex-sub2').click(); });
    }
    render();
  }

  showSetup();
};

if(typeof module!=='undefined'&&module.exports)module.exports=window.NM_EXAM;
})();
