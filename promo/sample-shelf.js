/* Shared public samples. Fixed course + lesson, no profile, week or print-on-open. */
function renderSampleShelf(language) {
  const index = ['ko','en','zh'].indexOf(language);
  const i = index < 0 ? 0 : index;
  const lang = ['ko','en','zh'][i];
  const title = ['학습지 한 권을 펼쳐 보세요','Open a sample workbook','翻开一本学习单'][i];
  const intro = [
    '표지를 누르면 첫 회차가 열립니다. 개념 설명과 예제, 연습 문제와 정답지까지 가입 없이 보고 인쇄할 수 있어요.',
    'Choose a cover to read and print the first lesson without signing up. Covers shown here are in Korean. Some explanations are available only in Korean.',
    '点击封面即可阅读并打印第一课，无需注册。这里展示的是韩文封面，部分讲解仅提供韩文。'
  ][i];
  const stages = [['유아','초등','중등','고등'],['Preschool','Primary','Middle','High'],['幼儿','小学','初中','高中']][i];
  const titles = [['수 세기','곱셈구구','소인수분해','지수함수와 로그함수'],['Counting','Times tables','Prime factorization','Exponential and logarithmic functions'],['数数','乘法口诀','分解质因数','指数函数与对数函数']][i];
  const next = [
    '우리 아이의 시작점은 어디일까요? 진단을 마치고 ‘추천 보기’를 누르면 시작 과정과 월별 계획을 확인할 수 있어요.',
    'After the placement test, view your recommended starting course and monthly plan.',
    '完成诊断后，即可查看建议的起始课程与每月计划。'
  ][i];
  const books = [0,4,29,60].map((c,j) => `
    <a class="sample-volume" href="ws.html?c=C${c}&amp;r=1&amp;auto=0&amp;l=${lang}">
      <img loading="lazy" width="447" height="650" src="promo/course-${c}.webp" alt="">
      <span>${stages[j]} · ${['과정','Course','课程'][i]} ${c}</span>
      <b>${titles[j]} <i aria-hidden="true">→</i></b>
    </a>`).join('');
  document.getElementById('workbooks').innerHTML = `
    <div class="sample-inner">
      <h2 id="sample-title">${title}</h2><p>${intro}</p>
      <div class="sample-books">${books}</div>
      <div class="sample-next"><p>${next}</p>
        <a href="access.html?lang=${lang}">${['체험 · 로그인','Try it or sign in','体验或登录'][i]} →</a>
      </div>
    </div>`;
}
