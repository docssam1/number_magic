/* C29 first common worksheet. The full practice and assigned worksheets use exam.js. */
(function(){
  'use strict';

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
    if(use(q)) saved.set('view', 'prime');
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

  function page(n, topic, title, intro, content){
    return `<section class="nm-w2-page pf-page${n === 4 ? ' nm-print-answer-key' : ''}" id="nm-study-page-${n}">
      <header class="nm-w2-head pf-mast"><b>수의 마법</b><span>중1 · 수와 연산 · 1회차</span></header>
      <div class="pf-title">
        ${n < 4 ? '<div class="pf-topic">' + n + '일차 · ' + topic + '</div>' : ''}
        <h1>${title}</h1>
        ${intro ? '<p>' + intro + '</p>' : ''}
      </div>
      ${content}
      <footer class="nm-w2-foot pf-footer"><span>수의 마법 · 소인수분해</span>
        <span class="nm-w2-foot-code" hidden>C29-PF01-v1-${n}</span>
        <span class="nm-w2-pg">${n} / 4</span>
      </footer>
    </section>`;
  }

  function render(name){
    const root = document.createElement('div');
    root.className = 'nm-print-sheet nm-prime-paper';
    root.innerHTML =
      page(1,'개념과 예제','소인수분해','합성수를 소수의 곱으로 나타내고, 같은 소인수는 거듭제곱으로 묶어요.',`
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
      page(2,'필산과 개념 확인','소인수 확인과 연습','',`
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
      page(3,'창의연산과 문장제','소인수분해의 활용','두 방법의 결과를 비교하고, 소인수분해를 이용해 묶음 수를 구해요.',`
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
      <article class="pf-card pf-apply nm-w2-item" ${attrs(17,[14])}>
        <h2>${number(17)} 문장제 · 스티커를 묶어요</h2>
        <p>스티커 84장을 한 봉지에 6장씩 넣어요. ${math('84 = 2<sup>2</sup> × 3 × 7')}에서 ${math('6 = 2 × 3')}으로 묶이는 부분을 찾아, 필요한 봉지 수를 구하세요.</p>
        ${lines(2)}<div class="pf-answer">답 ${blank('pf-two-digit')} 개</div>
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
      page(4,'정답과 풀이','정답과 풀이','소인수분해에서 각 소인수가 나오는 횟수를 비교하세요.',`
      <p class="pf-tip"><strong>따라 풀기</strong> ${math('36 = (2 × 2) × (3 × 3) = 2<sup>2</sup> × 3<sup>2</sup>')}</p>
      <section class="pf-section">${label('A','짧게 확인')}
        <div class="pf-key pf-two">${short.map(([,values,answer],i) => `
          <div>${number(i+1)} ${answer ? values[0] + ' (' + answer + ')' : values.join(', ')}</div>`).join('')}</div>
      </section>
      <section class="pf-section">${label('B','직접 소인수분해')}
        <div class="pf-key pf-two">${practice.map(([,values],i) => `
          <div>${number(i+9)} ${math(factors(values,false))}</div>`).join('')}</div>
      </section>
      <section class="pf-section pf-explanations">
        <h2>창의연산과 문장제</h2>
        <article><h3>${number(15)} 두 방법의 결과는 같아요</h3>
          <p>${math('8 × 9 = 2<sup>3</sup> × 3<sup>2</sup>')}이에요. ${math('6 × 12 = (2 × 3) × (2<sup>2</sup> × 3) = 2<sup>3</sup> × 3<sup>2</sup>')}로 나타낼 수도 있어요.</p>
        </article>
        <article><h3>${number(16)} 27을 더 쪼개요</h3>
          <p>${math('27 = 3 × 3 × 3')}이므로 ${math('108 = 2<sup>2</sup> × 3<sup>3</sup>')}이에요.</p>
        </article>
        <article><h3>${number(17)} 봉지 14개</h3>
          <p>${math('84 = (2 × 3) × (2 × 7) = 6 × 14')}이므로 ${math('84 ÷ 6 = 14')}예요.</p>
        </article>
        <article><h3>${number(18)} 파이널 체크</h3>
          <p>${math('126 = ' + factors(last,false))}이에요. ${math('2 × 9 × 7 = 126')}임을 확인할 수 있어요.</p>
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

  window.NM_PRIME_WORKSHEET = {available,use,storageParams,render};
})();
