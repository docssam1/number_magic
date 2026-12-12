/* Presentation rules for the middle-school edition of linked worksheets. */
(function(){
  'use strict';
  const VERSION = 'middle-4';
  const ARCHIVED = ['middle-3','middle-2','middle-1'];
  const OUTER_VERSION = 'course-1';
  const C21_OUTER_VERSION = 'course-2';

  function outerEligible(q){
    const c = q.get('c')?.trim() || '';
    if (!/^C\d+$/.test(c) || q.has('tool')) return false;
    const n = Number(c.slice(1));
    return n>=1 && n<=73 && (n<29 || n>37);
  }
  function outerEdition(q){
    if(!outerEligible(q))return null;
    const layout = q.get('layout');
    if(layout===OUTER_VERSION)return OUTER_VERSION;
    if(q.get('c')==='C21' && layout===C21_OUTER_VERSION)return C21_OUTER_VERSION;
    return !layout && !q.has('ck') && q.get('marks')!=='1' && q.get('boxes')!=='original'
      ? (q.get('c')==='C21' ? C21_OUTER_VERSION : OUTER_VERSION) : null;
  }

  function eligible(q){
    return /^C(?:29|3[0-7])$/.test(q.get('c')?.trim() || '') && !q.has('tool') &&
      !window.NM_PRIME_WORKSHEET?.use(q);
  }
  function edition(q){
    if(!eligible(q) || q.get('boxes') === 'original')return null;
    const requested = q.get('layout');
    if([VERSION,...ARCHIVED].includes(requested))return requested;
    return !requested && !q.has('ck') && q.get('marks') !== '1' ? VERSION : null;
  }
  function storageParams(q,saved){
    if(outerEligible(q)){
      if(window.NM_PEN_ARCHIVED_OUTER)saved.delete('layout');
      else if(outerEdition(q))saved.set('layout',outerEdition(q));
      else if(q.get('layout')==='legacy')saved.delete('layout');
      return;
    }
    if(!eligible(q))return;
    const current = edition(q);
    if(current)saved.set('layout',current);
    else if([VERSION,...ARCHIVED,'legacy'].includes(q.get('layout')))saved.delete('layout');
  }

  /* Both graders must follow the printed labels even when KaTeX emits a fraction
     denominator before its numerator. An unnumbered line reads left to right. */
  function answerBoxes(item){
    const anchor = item.closest('.nm-middle-paper') && item.querySelector('[data-pen-answer-area]');
    const boxes = [...(anchor || item).querySelectorAll('.fbox,.nm-w2-abox-big')];
    const number = box => Number(box.closest('.nm-wb')?.className.match(/\bnm-wb(\d+)\b/)?.[1]);
    if(item.closest('.nm-middle-paper') && boxes.length > 1 && boxes.every(number))
      boxes.sort((a,b) => number(a) - number(b));
    return boxes;
  }

  function work(p, layout, prompt){
    if(p.graph || p.scatterPlot || p.drawing || p.base10 || p.numline || p.divBox ||
       layout === 'visual' || layout === 'vertical') return 'diagram';
    if(p.word) return p.choices || p.options || p.wordEqn ? 'short' : prompt.length > 80 ? 'long' : 'steps';
    if(layout === 'train' || layout === 'solve') return 'guided';
    if(p.choices || p.options || p.answerRelationTex || /compare|choice|order/i.test(p.widget || '')) return 'short';
    const tex = String(p.tex || '');
    const operations = tex.match(/\\times|\\div|[+−]|\s-\s/g)?.length || 0;
    if(p.answerShape || /\\d?frac|\\sqrt/.test(tex) || operations >= 2 ||
       tex.includes('\\left') && /=.*\\square/.test(tex) || /(?:\\square.*){3}/.test(tex)) return 'steps';
    return 'short';
  }

  /* Mark the actual last question page. A reading page or answer key never
     becomes the check, and questions keep their numbering and answer key. */
  function markFinal(holder,label){
    const page = [...holder.querySelectorAll('.nm-w2-page')].reverse()
      .find(el => el.querySelector('.nm-w2-grid .nm-w2-item,.nm-draw-grid .nm-w2-item'));
    const row = page?.querySelector('.nm-w2-head-row');
    if(!row)return;
    page.classList.add('nm-middle-final');
    const badge = document.createElement('span');
    badge.className = 'nm-middle-final-badge';
    badge.textContent = label;
    row.insertBefore(badge,row.querySelector('.nm-w2-head-mid'));
  }

  // Only grade the marked answer area. Equation/diagram strokes stay available
  // for self-check when there isn't an unambiguous integer answer region.
  function verifyAnswerAreas(sheet){
    sheet.querySelectorAll('.nm-w2-item[data-pen-ans]').forEach(item=>{
      const spec = JSON.parse(item.dataset.penAns);
      if(!spec.a)return;
      const boxes = answerBoxes(item);
      const line = item.querySelector('.nm-print-word-blank .nm-w2-blank,.nm-print-solve-line,.nm-print-vp-bot');
      if(boxes.length ? boxes.length !== spec.a.length : !line || spec.a.length !== 1)
        item.dataset.penAns = '{"self":1}';
    });
  }

  window.NM_MIDDLE_PAPER = {VERSION,ARCHIVED,OUTER_VERSION,C21_OUTER_VERSION,outerEligible,outerEdition,edition,storageParams,answerBoxes,work,markFinal,verifyAnswerAreas};
})();
