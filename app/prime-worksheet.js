/* C29 first common worksheet. The full practice and assigned worksheets use exam.js. */
(function(){
  'use strict';
  let archivedInk = false;

  function isLegacy(q){
    return archivedInk || (q.get('view') === 'prime' && q.get('pf') !== '2' &&
      (q.has('ck') || q.get('pf') === '1'));
  }

  function available(q){
    if(q.get('c')?.trim() !== 'C29' || ['en','zh'].includes(q.get('l'))) return false;
    if(['dp','dv','refs','hs','hv','highPlanVersion','tool'].some(key => q.has(key))) return false;
    if(![null,'1'].includes(q.get('k')) || ![null,'w1'].includes(q.get('cad')) ||
       ![null,'1'].includes(q.get('amt')) || q.get('boxes') === 'original') return false;
    if(q.get('hp') === '1') return q.get('p') === '1' && q.get('s') === '1' && !q.has('r');
    return q.get('r') === '1';
  }

  function use(q){
    return available(q) && (q.get('view') === 'prime' ||
      (!q.has('view') && !q.has('ck') && q.get('marks') !== '1'));
  }

  function storageParams(q, saved){
    if(!available(q)) return;
    if(use(q)){
      saved.set('view', 'prime');
      if(q.get('pf')==='2'){
        archivedInk=false;
        saved.set('pf','2');
        return;
      }
      if(isLegacy(q))return;
      const previous = new URLSearchParams(saved);
      previous.delete('pf');
      const key = previous.toString();
      try{
        archivedInk = ['nm_pen_v1:','nm_pen_v2:'].some(prefix => {
          const data = JSON.parse(localStorage.getItem(prefix + key) || 'null');
          return !!data && (Object.values(data.pages || {}).some(strokes => strokes && strokes.length) ||
            Object.keys(data.fix || {}).length > 0 || Object.keys(data.self || {}).length > 0);
        });
      }catch(e){ archivedInk = false; }
      if(archivedInk)saved.delete('pf');
      else saved.set('pf','2');
    }
    else if(q.get('view') === 'full') saved.delete('view');
  }

  const short = [
    ['13은 어떤 수인가요?', [1], '소수'],
    ['27은 어떤 수인가요?', [2], '합성수'],
    ['<b class="pf-math">2 × 2 × 2 = 2<sup>?</sup></b>의 지수', [3]],
    ['<b class="pf-math">3<sup>2</sup> × 5</b>의 값', [45]],
    ['<b class="pf-math">30 = 2 × 3 × 5</b><br>30의 소인수를 모두 쓰세요.', [2,3,5]],
    ['<b class="pf-math">48 = 2<sup>4</sup> × 3</b><br>48의 소인수를 모두 쓰세요.', [2,3]],
    ['<b class="pf-math">28 = 2<sup>2</sup> × 7</b><br>소인수분해를 끝냈나요?', [1], '예'],
    ['<b class="pf-math">45 = 5 × 9</b><br>소인수분해를 끝냈나요?', [2], '아니요. 9는 합성수예요.']
  ];
  const practice = [
    [18, [2,1,3,2]], [28, [2,2,7,1]], [45, [3,2,5,1]],
    [56, [2,3,7,1]], [90, [2,1,3,2,5,1]], [100, [2,2,5,2]]
  ];
  const last = [2,1,3,2,7,1];
  const smallFirst = '작은 소수부터 차례로 쓰고, 지수는 오른쪽 위에 쓰세요. 지수가 1인 경우도 1을 쓰세요.';
  const number = n => '<span class="pf-num nm-w2-num">' + String(n).padStart(2, '0') + '</span>';
  const math = s => '<b class="pf-math">' + s + '</b>';
  const blank = (size = '') => '<span aria-label="답칸" class="pf-box fbox ' + size + '"></span>';
  const lines = count => '<div class="pf-lines" aria-hidden="true">' + '<i></i>'.repeat(count) + '</div>';
  const attrs = (id, values) => 'data-prime-item="' + id + '" data-pen-ans=\'' + JSON.stringify(values ? {a:values} : {self:1}) + '\'';
  const label = (badge,title) => '<div class="pf-sectionhead"><span>' + badge + '</span><h2>' + title + '</h2></div>';
  const power = (base,exp) => base + (exp === 1 ? '' : '<sup>' + exp + '</sup>');

  function factors(values, withBoxes){
    const pairs = [];
    for(let i=0;i<values.length;i+=2){
      pairs.push(withBoxes ? '<span class="pf-power">' + blank() + blank('pf-exp') + '</span>'
        : power(values[i],values[i+1]));
    }
    return pairs.join(' × ');
  }

  function page(n, day, topic, title, intro, content){
    return `<section class="nm-w2-page pf-page${n >= 7 ? ' nm-print-answer-key' : ''}" id="nm-study-page-${n}">
      <header class="nm-w2-head pf-mast"><b>수의 마법</b><span>중1 · 수와 연산 · 1회차</span></header>
      <div class="pf-title">
        ${day ? '<div class="pf-topic">' + day + '일차 · ' + topic + '</div>' : ''}
        <h1>${title}</h1>
        ${intro ? '<p>' + intro + '</p>' : ''}
      </div>
      ${content}
      <footer class="nm-w2-foot pf-footer"><span>수의 마법 · 소인수분해</span>
        <span class="nm-w2-foot-code" hidden>C29-PF03-${n}</span>
        <span class="nm-w2-pg">${n} / 8</span>
      </footer>
    </section>`;
  }

  function render(name, legacy = isLegacy(new URLSearchParams(location.search))){
    const root = document.createElement('div');
    root.className = 'nm-print-sheet nm-prime-paper';
    root.innerHTML =
      page(1,1,'개념과 예제','소인수분해','합성수를 소수의 곱으로 나타내고, 같은 소인수는 거듭제곱으로 묶어요.',`
      <div class="pf-rule">
        <h3>소수와 합성수</h3>
        <p>소수는 약수가 <b>1과 자기 자신뿐인 1보다 큰 자연수</b>예요. 2, 3, 5, 7이 그 예예요.</p>
        <p>합성수는 1과 자기 자신 외에도 약수가 있는 1보다 큰 자연수예요. 예를 들어 6의 약수는 1, 2, 3, 6이에요.</p>
        <p>어떤 자연수의 약수 중에서 소수인 수를 <b>소인수</b>라고 해요. <b>소인수분해</b>는 1보다 큰 자연수를 소인수의 곱으로 나타내는 것이에요.</p>
      </div>
      <section class="pf-section">${label('예','60을 두 가지 방법으로 소인수분해하기')}
        <div class="pf-two">
          <article class="pf-card"><h3>곱으로 쪼개기</h3><p>6과 10을 다시 소수의 곱으로 나타내요.</p>
            <div class="pf-factorrows pf-math">
              <div><span>60</span><b>= 6 × 10</b></div>
              <div><span></span><b>= (<mark>2</mark> × 3) × (<mark>2</mark> × 5)</b></div>
              <div><span></span><b>= <mark>2 × 2</mark> × 3 × 5</b></div>
            </div>
          </article>
          <article class="pf-card"><h3>소수로 차례로 나누기</h3><p>짝수는 2로 먼저 나누고, 몫이 1이 될 때까지 소수로 나눠요.</p>
            <div class="pf-ladder">
              <table class="pf-math" aria-label="60을 2, 2, 3, 5로 나누면 차례로 몫이 30, 15, 5, 1이다."><tbody>
                <tr><td><mark>2</mark></td><td>60</td></tr><tr><td><mark>2</mark></td><td>30</td></tr>
                <tr><td>3</td><td>15</td></tr><tr><td>5</td><td>5</td></tr><tr><td></td><td>1</td></tr>
              </tbody></table><p>왼쪽의 소수<br><b class="pf-math"><mark>2</mark>, <mark>2</mark>, 3, 5</b>를<br>모두 곱해요.</p>
            </div>
          </article>
        </div>
        <div class="pf-result">${math('60 = <mark>2<sup>2</sup></mark> × 3 × 5')}<small>2가 두 번 곱해져서 2²로 써요.</small></div>
        <p class="pf-tip"><strong>여기서 멈춰도 될까요?</strong> 60 = 4 × 15에서 4와 15는 더 쪼개야 해요. 1은 소수도 합성수도 아니므로 소인수에 포함하지 않아요.</p>
      </section>
      <section class="pf-section">${label('연','따라 풀기 · 36을 소인수분해하세요')}
        <div class="pf-card pf-guided nm-w2-item" ${attrs('guided',[2,3,2,2,3,2])}>
          <p>4와 9를 소수의 곱으로 나타낸 다음, 같은 소수끼리 묶으세요.</p>
          <div class="pf-math">36 = 4 × 9 = (2 × ${blank()}) × (3 × ${blank()})</div>
          <div class="pf-math">36 = ${factors([2,2,3,2],true)}</div>
          <p>쓴 거듭제곱을 곱하면 다시 36이 되는지 확인하세요.</p>${lines(1)}
        </div>
      </section>`) +
      page(2,1,'혼자 풀어 보기','소인수분해 연습','예제를 덮고 작은 소수부터 나누어 보세요. 마지막에 곱해서 처음 수가 되는지 확인해요.',`
      <div class="pf-rule"><h3>풀 때 기억할 순서</h3><p>① 작은 소수부터 나눠요. ② 몫이 1이 될 때까지 계속 나눠요. ③ 같은 소수를 거듭제곱으로 묶어요.</p></div>
      <div class="pf-practice pf-two">
        ${[[42,[2,1,3,1,7,1]],[56,[2,3,7,1]],[75,[3,1,5,2]],[98,[2,1,7,2]]].map(([v,a],i)=>`
          <article class="pf-card nm-w2-item" ${attrs('d1-'+(i+1),a)}><div class="pf-problem">${number(i+1)}${math(v)}</div>${lines(3)}
            <div class="pf-answer">답 <span class="pf-math">${factors(a,true)}</span></div></article>`).join('')}
      </div>
      <section class="pf-section">${label('확','끝까지 쪼갰는지 확인해요')}
        <div class="pf-two"><article class="pf-card nm-w2-item" ${attrs('d1-check-72',[2,3,3,2])}><h3>72</h3><p>소인수분해하고, 소인수의 곱으로 72가 되는지 확인하세요.</p>${lines(legacy?3:1)}
            ${legacy?'':'<div class="pf-answer">답 <span class="pf-math">'+factors([2,3,3,2],true)+'</span></div>'}</article>
          <article class="pf-card nm-w2-item" ${attrs('d1-check-108',[2,2,3,3])}><h3>108</h3><p>소인수분해하고, 소인수의 곱으로 108이 되는지 확인하세요.</p>${lines(legacy?3:1)}
            ${legacy?'':'<div class="pf-answer">답 <span class="pf-math">'+factors([2,2,3,3],true)+'</span></div>'}</article></div>
      </section>`) +
      page(3,2,'필산과 개념 확인','소인수 확인과 연습','',`
      ${label('A','짧게 확인 · 8문항')}
      <p class="pf-desc">1~2번은 소수면 1, 합성수면 2를 쓰세요. 7~8번은 예면 1, 아니요면 2를 쓰세요.</p>
      <p class="pf-desc">소인수를 여러 개 쓸 때는 작은 수부터 한 칸에 하나씩 쓰세요.</p>
      <div class="pf-short">${short.map(([prompt, values],i) => `
        <div class="pf-short-item nm-w2-item" ${attrs(i+1,values)}>
          ${number(i+1)}<div>${prompt}</div>
          <div class="pf-short-boxes">${values.map(value => blank(value >= 10 ? 'pf-two-digit' : '')).join('')}</div>
        </div>`).join('')}</div>
      <section class="pf-section">${label('B','직접 소인수분해 · 6문항')}
        <p class="pf-desc">곱으로 쪼개거나 소수로 나누세요. ${smallFirst}</p>
        <div class="pf-practice pf-two">${practice.map(([value,values],i) => `
          <article class="pf-card nm-w2-item" ${attrs(i+9,values)}>
            <div class="pf-problem">${number(i+9)}${math(value)}</div>
            ${lines(2)}<div class="pf-answer">답 <span class="pf-math">${factors(values,true)}</span></div>
          </article>`).join('')}</div>
      </section>`) +
      page(4,2,'직접 소인수분해','곱으로 나타내고 확인하기','소인수분해한 뒤 거듭제곱으로 간단히 써요.',`
      ${label('연','직접 소인수분해 · 6문항')}<p class="pf-desc">소수로 나누거나 곱으로 쪼개세요. ${smallFirst}</p>
      <div class="pf-practice pf-two">${[[64,[2,6]],[72,[2,3,3,2]],[84,[2,2,3,1,7,1]],[120,[2,3,3,1,5,1]],[150,[2,1,3,1,5,2]],[180,[2,2,3,2,5,1]]].map(([v,a],i)=>`
        <article class="pf-card nm-w2-item" ${attrs('d2-'+(i+1),a)}><div class="pf-problem">${number(i+1)}${math(v)}</div>${lines(3)}
          <div class="pf-answer">답 <span class="pf-math">${factors(a,true)}</span></div></article>`).join('')}</div>
      <p class="pf-tip"><strong>마지막 확인</strong> 소인수에 합성수가 남아 있지 않은지 보고, 곱하면 처음 수가 되는지 확인하세요.</p>`) +
      page(5,3,'풀이 점검과 교과 활용','소인수분해의 활용','소인수분해를 이용해 약수와 최대공약수·최소공배수를 구해요.',`
      <article class="pf-card pf-apply nm-w2-item" ${attrs(15)}>
        <h2>${number(15)} 곱으로 쪼개는 두 방법</h2>
        <p>72를 ${math('8 × 9')}와 ${math('6 × 12')}에서 각각 출발해 소인수분해하세요. 두 식에 나오는 소인수와 지수가 같은지 확인하세요.</p>
        ${lines(3)}
      </article>
      <article class="pf-card pf-apply nm-w2-item" ${attrs(16)}>
        <h2>${number(16)} 어디까지 쪼개야 할까요?</h2>
        <p>민서는 ${math('108 = 2<sup>2</sup> × 27')}에서 멈췄어요. 어느 수를 더 쪼개야 하는지 쓰고, 소인수분해를 완성하세요.</p>
        ${lines(3)}
      </article>
      <article class="pf-card pf-apply nm-w2-item" ${attrs(17,[42])}>
        <h2>${number(17)} 가장 큰 정사각형 타일</h2>
        <p>가로 84 cm, 세로 126 cm인 직사각형 판을 빈틈이나 겹침 없이 같은 크기의 가장 큰 정사각형 타일로 덮으려고 해요. 한 타일의 한 변은 몇 cm인가요?</p>
        <p class="pf-desc">84와 126을 소인수분해해 공통인수의 가장 큰 곱을 구하세요.</p>
        ${lines(2)}<div class="pf-answer">답 ${blank('pf-two-digit')} cm</div>
      </article>
      <article class="pf-exit nm-w2-item" ${attrs(18,last.concat(126))}>
        <h2>${number(18)} 파이널 체크</h2>
        <p>126을 소인수분해하고, 소인수의 곱을 계산해 다시 126이 되는지 확인하세요.</p>
        <p class="pf-desc">${smallFirst}</p>
        ${lines(2)}
        <div class="pf-answer">답 <span class="pf-math">${factors(last,true)}</span>
          <span class="pf-verify">곱을 계산한 값 ${blank('pf-three-digit')}</span>
        </div>
      </article>`) +
      page(6,3,'약수와 배수에 활용','최대공약수와 최소공배수','소인수분해에서 공통인수의 작은 지수와 모든 인수의 큰 지수를 찾아요.',`
      <div class="pf-rule"><h3>두 수의 최대공약수와 최소공배수</h3>
        <p>${math('24 = 2<sup>3</sup> × 3')}, ${math('36 = 2<sup>2</sup> × 3<sup>2</sup>')}예요.</p>
        <p>공통 소인수의 작은 지수를 골라 ${math('최대공약수 = 2<sup>2</sup> × 3 = 12')}예요.</p>
        <p>모든 소인수의 큰 지수를 골라 ${math('최소공배수 = 2<sup>3</sup> × 3<sup>2</sup> = 72')}예요.</p></div>
      ${label('연','소인수분해로 구해요')}
      <div class="pf-practice pf-two">${[[18,30,6,90],[28,42,14,84],[48,60,12,240]].map(([a,b,g,l],i)=>`
        <article class="pf-card nm-w2-item" ${attrs('d3-gcd-'+(i+1),[g,l])}><div class="pf-problem">${number(i+1)} ${math(a+' 과 '+b)}</div>
          <p>두 수를 소인수분해한 뒤 최대공약수와 최소공배수를 구하세요.</p>${lines(2)}
          <div class="pf-answer">최대공약수 ${blank('pf-two-digit')}　최소공배수 ${blank('pf-three-digit')}</div></article>`).join('')}</div>
      <article class="pf-exit nm-w2-item" ${attrs('d3-final',legacy?[2,4,3,1,5,1,12,240]:[18,108])}><h2>${number(4)} 파이널 체크</h2>
        <p>${legacy?'48과 60':'36과 54'}를 소인수분해하고, 최대공약수와 최소공배수를 구하세요.</p>${lines(3)}
        <div class="pf-answer">최대공약수 ${blank('pf-two-digit')}　최소공배수 ${blank('pf-three-digit')}</div></article>`) +
      page(7,0,'정답과 풀이','정답','소인수분해한 수를 곱해 처음 수가 되는지도 확인하세요.',`
      <p class="pf-tip"><strong>따라 풀기</strong> ${math('36 = (2 × 2) × (3 × 3) = 2<sup>2</sup> × 3<sup>2</sup>')}</p>
      <section class="pf-section">${label('A','짧게 확인')}
        <div class="pf-key pf-two">${short.map(([,values,answer],i) => `
          <div>${number(i+1)} ${answer ? values[0] + ' (' + answer + ')' : values.join(', ')}</div>`).join('')}</div>
      </section>
      <section class="pf-section">${label('B','직접 소인수분해')}
        <div class="pf-key pf-two">${practice.map(([,values],i) => `
          <div>${number(i+9)} ${math(factors(values,false))}</div>`).join('')}</div>
      </section>
      </section>`) +
      page(8,0,'풀이','적용 문제 풀이','',`
      <section class="pf-section pf-explanations">
        <h2>적용 문제</h2>
        <section class="pf-section">${label('C','1·2일차 연습 정답')}
          <div class="pf-key pf-two"><div>1일차 01　42 = 2 × 3 × 7</div><div>1일차 02　56 = 2<sup>3</sup> × 7</div>
            <div>1일차 03　75 = 3 × 5<sup>2</sup></div><div>1일차 04　98 = 2 × 7<sup>2</sup></div>
            <div>${legacy?'72 = 2<sup>3</sup> × 3<sup>2</sup>':'1일차 확인 72　72 = 2<sup>3</sup> × 3<sup>2</sup>'}</div><div>${legacy?'108 = 2<sup>2</sup> × 3<sup>3</sup>':'1일차 확인 108　108 = 2<sup>2</sup> × 3<sup>3</sup>'}</div>
            <div>2일차 01　64 = 2<sup>6</sup></div><div>2일차 02　72 = 2<sup>3</sup> × 3<sup>2</sup></div>
            <div>2일차 03　84 = 2<sup>2</sup> × 3 × 7</div><div>2일차 04　120 = 2<sup>3</sup> × 3 × 5</div>
            <div>2일차 05　150 = 2 × 3 × 5<sup>2</sup></div><div>2일차 06　180 = 2<sup>2</sup> × 3<sup>2</sup> × 5</div></div>
        </section>
        <article><h3>${number(15)} 두 방법의 결과는 같아요</h3>
          <p>${math('8 × 9 = 2<sup>3</sup> × 3<sup>2</sup>')}이에요. ${math('6 × 12 = (2 × 3) × (2<sup>2</sup> × 3) = 2<sup>3</sup> × 3<sup>2</sup>')}로 나타낼 수도 있어요.</p>
        </article>
        <article><h3>${number(16)} 27을 더 쪼개요</h3>
          <p>${math('27 = 3 × 3 × 3')}이므로 ${math('108 = 2<sup>2</sup> × 3<sup>3</sup>')}이에요.</p>
        </article>
        <article><h3>${number(17)} 타일 한 변은 42 cm</h3>
          <p>${math('84 = 2<sup>2</sup> × 3 × 7')}, ${math('126 = 2 × 3<sup>2</sup> × 7')}이에요.</p>
          <p>공통인수의 작은 지수를 골라 ${math('최대공약수 = 2 × 3 × 7 = 42')}예요. 따라서 가장 큰 타일의 한 변은 42 cm예요.</p>
        </article>
        <article><h3>${number(18)} 파이널 체크</h3>
          <p>${math('126 = ' + factors(last,false))}이에요. ${math('2 × 9 × 7 = 126')}임을 확인할 수 있어요.</p>
        </article>
        <article><h3>3일차 · 최대공약수와 최소공배수</h3>
          <p>18과 30은 ${math('2 × 3<sup>2</sup>')}, ${math('2 × 3 × 5')}예요. 최대공약수는 6, 최소공배수는 90이에요.</p>
          <p>28과 42는 ${math('2<sup>2</sup> × 7')}, ${math('2 × 3 × 7')}이므로 최대공약수 14, 최소공배수 84예요.</p>
          <p>48과 60은 ${math('2<sup>4</sup> × 3')}, ${math('2<sup>2</sup> × 3 × 5')}이므로 최대공약수 12, 최소공배수 240이에요.</p>
          ${legacy?'':'<p>파이널 체크: '+math('36 = 2<sup>2</sup> × 3<sup>2</sup>')+', '+math('54 = 2 × 3<sup>3</sup>')+'예요. 최대공약수는 '+math('2 × 3<sup>2</sup> = 18')+', 최소공배수는 '+math('2<sup>2</sup> × 3<sup>3</sup> = 108')+'예요.</p>'}
        </article>
      </section>`);
    const nameLabel = document.createElement('div');
    nameLabel.className = 'pf-name';
    const nameLine = document.createElement('span');
    nameLine.textContent = name;
    nameLabel.append('이름 ',nameLine);
    root.querySelector('.pf-title').appendChild(nameLabel);
    document.body.appendChild(root);
  }

  window.NM_PRIME_WORKSHEET = {available,use,isLegacy,storageParams,render};
})();
