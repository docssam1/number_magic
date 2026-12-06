/* ============================================================
   Numbers of Magic — DV 나눗셈 스레드 생성기 (DV1~DV8)
   계약: NM_TGEN[genKey] = function(params, rng) { return problem; }
   절대 Math.random() 사용 금지 — R(rng,a,b) / pick(rng,arr) / shuffle(rng,arr) 만 사용
   ============================================================ */
(function () {
  'use strict';

  const { R, pick, shuffle } = NM_RNG;

  /* ── 내부 헬퍼 ───────────────────────────────────────────── */

  function gcdCalc(a, b) { while (b) { const t = b; b = a % b; a = t; } return a; }
  function lcmCalc(a, b) { return (a / gcdCalc(a, b)) * b; }

  /** n의 모든 약수를 오름차순으로 반환 */
  function allFactors(n) {
    const fs = [];
    for (let i = 1; i * i <= n; i++) {
      if (n % i === 0) { fs.push(i); if (i !== n / i) fs.push(n / i); }
    }
    return fs.sort((a, b) => a - b);
  }

  /** n의 소인수를 중복 포함해 오름차순 배열로 반환. e.g. 12 → [2,2,3] */
  function primeFactorArr(n) {
    const pf = [];
    for (let d = 2; d * d <= n; d++) {
      while (n % d === 0) { pf.push(d); n = Math.floor(n / d); }
    }
    if (n > 1) pf.push(n);
    return pf;
  }

  /** n의 가장 작은 소인수 반환 (n이 소수면 n 자신) */
  function smallestPF(n) {
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
    return n;
  }

  /* ── DV1 — 반으로 나누기(÷2) ─────────────────────────────── */
  NM_TGEN['dv1_half'] = function (params, rng) {
    const odd = params && params.odd;

    if (!odd) {
      /* 짝수 ÷ 2 — 대상 수 범위를 두 자리 후반까지 확대(array 위젯이 n칸을
         그리므로 시각적으로 과하지 않게 60까지만) */
      const half   = R(rng, 2, 60);
      const n      = half * 2;
      /* 2026-11-21 원장 「곱셈구구에 80/2가 있어」: 분수를 배우기 전인데 나눗셈을 분수 모양(80 위에 2)으로
         내고 있었다 → ÷ 식 하나로만 낸다. 뽑기 한 번은 그대로 둔다(뒤 문항의 수가 바뀌지 않게). */
      pick(rng, [0, 1]);
      const tex = `${n} \\div 2 = \\square`;
      return {
        prompt: {
          ko: `${n}의 절반은?`,
          en: `What is half of ${n}?`,
          zh: `${n}的一半是多少？`
        },
        tex,
        answer:     half,
        answerType: 'number',
        widget:     'array',
        array:      { n, rows: 2 },
        /* 2026-09-20: 첫 줄이 `48 = 24 + 24` 라 답이 이미 적혀 있었다 — 아이는 베껴 썼다.
           같은 관계를 빈칸으로 물으면 "똑같이 둘로 가르기"가 실제 할 일이 된다. */
        solution: [
          { tex: `${n} = \\square + \\square`, blank: [half, half] },
          { tex: `${n} \\div 2 = \\square`, blank: half }
        ]
      };
    }

    /* 홀수 ÷ 2 (나머지 1, 몫만 답) — 대상 수 범위 확대 */
    const k   = R(rng, 1, 74);
    const n   = k * 2 + 1;                 // 홀수 3~149
    const ans = Math.floor(n / 2);
    return {
      prompt: {
        ko: `${n}을 둘로 나누면 몇씩이고 남는 수는?`,
        en: `Divide ${n} by 2 — what is the quotient (enter the whole part)?`,
        zh: `${n}除以2，商几（只填整数部分）？`
      },
      tex:        `${n} \\div 2 = \\square \\cdots 1`,
      answer:     ans,
      answerType: 'number',
      widget:     'array',
      array:      { n, rows: 2 },
      solution: [
        { tex: `${n} = ${ans * 2} + 1` },
        { tex: `${n} \\div 2 = \\square \\cdots 1`, blank: ans }
      ]
    };
  };

  /* ── DV2 — 두 자리÷한 자리(나머지×) ─────────────────────── */
  NM_TGEN['dv2_div2d1d'] = function (params, rng) {
    /* ── (몇십)÷(몇) · (몇백몇십)÷(몇) (mode:'tens') — 2026-09-29 신규 ──
       기적의 계산법 54단계 자리. 60÷3·480÷4 처럼 0 으로 끝나는 수를 한 자리 수로 나눈다.
       0 을 떼고 구구단(또는 두 자리÷한 자리)으로 나눈 뒤 0 을 다시 붙이는 것이 핵심이고,
       70÷5=14 처럼 0 을 떼면 안 나누어지는 몇십은 50+20 으로 갈라 나눈다. 늘 나누어떨어진다.
       문제는 새로 지었다. */
    if (params && params.mode === 'tens') {
      let a, b, m;
      if (pick(rng, [0, 1])) {
        /* (몇십)÷(몇) — 몫이 2 이상 */
        do { m = R(rng, 2, 9); b = R(rng, 2, 9); } while ((10 * m) % b !== 0 || 10 * m / b < 2);
      } else {
        /* (몇백몇십)÷(몇) — 백·십의 자리 모두 0 이 아니고 0 을 뗀 수가 나누어떨어진다 */
        do { m = R(rng, 11, 99); b = R(rng, 2, 9); } while (m % 10 === 0 || m % b !== 0);
      }
      a = 10 * m;
      const q = a / b;
      let steps;
      if (m % b === 0) {
        steps = [ { tex: `${m} \\div ${b} = \\square`, blank: m / b },
                  { tex: `${a} \\div ${b} = \\square`, blank: q } ];
      } else if (q >= 10) {
        const hi = b * 10 * Math.floor(q / 10), lo = a - hi;
        steps = [ { tex: `${hi} \\div ${b} = \\square`, blank: hi / b },
                  { tex: `${lo} \\div ${b} = \\square`, blank: lo / b },
                  { tex: `${hi / b} + ${lo / b} = \\square`, blank: q } ];
      } else {
        steps = [ { tex: `${b} \\times \\square = ${a}`, blank: q },
                  { tex: `${a} \\div ${b} = \\square`, blank: q } ];
      }
      const zeroTrick = m % b === 0;
      return {
        prompt: zeroTrick ? {
          ko: `${a} ÷ ${b}를 계산해요 — 0을 떼고 나눈 뒤 0을 붙여 봐요`,
          en: `Work out ${a} ÷ ${b} — drop the zero, divide, then put the zero back`,
          zh: `计算${a}÷${b}——先去掉0再除，最后把0补回来`
        } : {
          ko: `${a} ÷ ${b}를 계산해요 — 나누기 쉬운 두 수로 갈라서 나눠 봐요`,
          en: `Work out ${a} ÷ ${b} — split it into two easy parts and divide each`,
          zh: `计算${a}÷${b}——拆成两个好除的数分别去除`
        },
        tex: `${a} \\div ${b} = \\square`,
        answer: q, answerType: 'steps', widget: 'steps', steps, solution: steps
      };
    }
    const lv       = (params && params.level) || 'main';
    const b        = R(rng, 2, lv === 'practice' ? 5 : 9);
    const q        = R(rng, 2, lv === 'practice' ? 9 : 10);
    const dividend = b * q;

    return {
      prompt: {
        ko: `${dividend}를 ${b}개씩 나누면 몇 묶음?`,
        en: `${dividend} ÷ ${b} = ?`,
        zh: `${dividend}÷${b}=？`
      },
      tex:        `${dividend} \\div ${b} = \\square`,
      answer:     q,
      answerType: 'number',
      widget:     'array',
      array:      { n: dividend, rows: b },
      solution: [
        { tex: `${b} \\times \\square = ${dividend}`, blank: q },
        { tex: `${dividend} \\div ${b} = \\square`,   blank: q }
      ]
    };
  };

  /* ── DV3 — 나머지 있는 나눗셈 ────────────────────────────── */
  NM_TGEN['dv3_divRem'] = function (params, rng) {
    const lv       = (params && params.level) || 'main';
    const b        = R(rng, lv === 'practice' ? 3 : 2, lv === 'practice' ? 5 : 9);
    const q        = R(rng, 2, lv === 'practice' ? 9 : 10);
    const r        = R(rng, 1, b - 1);     // 1 ≤ r ≤ b-1 (나머지 조건)
    const dividend = b * q + r;

    return {
      prompt: {
        ko: `${dividend} ÷ ${b}: 몫과 나머지를 구해요`,
        en: `${dividend} ÷ ${b} — find the quotient and remainder`,
        zh: `${dividend}÷${b}，求商和余数`
      },
      tex:        `${dividend} \\div ${b} = \\square \\cdots ${r}`,
      answer:     q,
      answerType: 'steps',
      widget:     'steps',
      steps: [
        { tex: `${dividend} = ${b} \\times \\square + ${r}`,        blank: q },
        { tex: `${dividend} \\div ${b} = \\square \\cdots ${r}`,    blank: q }
      ],
      array: { n: b * q, rows: b }   /* 몫 부분만 배열로 시각화 */
    };
  };

  /* ── DV4 — 세 자리÷한 자리 ───────────────────────────────── */
  NM_TGEN['dv4_div3d1d'] = function (params, rng) {
    const rem = params && params.rem;
    const b   = R(rng, 2, 9);

    /* q 범위: b*q ∈ [100, 999] 이면서 나머지 추가 후에도 ≤ 999 */
    const qMin = Math.ceil(100 / b);
    const qMax = Math.min(111, Math.floor((999 - (rem ? b - 1 : 0)) / b));
    const q    = R(rng, qMin, qMax);
    const r    = rem ? R(rng, 1, b - 1) : 0;
    const dv   = b * q + r;                // 피제수
    const qTens = Math.floor(q / 10), qOnes = q % 10;

    if (!rem) {
      return {
        prompt: {
          ko: `${dv} ÷ ${b} = ?`,
          en: `${dv} ÷ ${b} = ?`,
          zh: `${dv}÷${b}=？`
        },
        tex:        `${dv} \\div ${b} = \\square`,
        answer:     q,
        answerType: 'steps',
        widget:     'steps',
        /* 나누어떨어지는 쪽은 풀이가 문항식 한 줄 복사였다 — 발판이 없었다(2026-09-20).
           몫을 십의 자리와 일의 자리로 갈라 나눈다(교재의 (세)÷(한) 자리별 셈).
           몫이 10의 배수여서 가를 것이 없으면 곱셈으로 되돌려 확인한다. */
        steps: qOnes
          ? [ { tex: `${b * qTens * 10} \\div ${b} = \\square`, blank: qTens * 10 },
              { tex: `${b * qOnes} \\div ${b} = \\square`,      blank: qOnes },
              { tex: `${qTens * 10} + ${qOnes} = \\square`,      blank: q } ]
          : [ { tex: `${b} \\times \\square = ${dv}`, blank: q },
              { tex: `${dv} \\div ${b} = \\square`,   blank: q } ],
        solution: qOnes
          ? [ { tex: `${b * qTens * 10} \\div ${b} = \\square`, blank: qTens * 10 },
              { tex: `${b * qOnes} \\div ${b} = \\square`,      blank: qOnes },
              { tex: `${qTens * 10} + ${qOnes} = \\square`,      blank: q } ]
          : [ { tex: `${b} \\times \\square = ${dv}`, blank: q },
              { tex: `${dv} \\div ${b} = \\square`,   blank: q } ]
      };
    }

    return {
      prompt: {
        ko: `${dv}÷${b}의 몫과 나머지는?`,
        en: `${dv} ÷ ${b} — quotient and remainder?`,
        zh: `${dv}÷${b}，商几余几？`
      },
      tex:        `${dv} \\div ${b} = \\square \\cdots ${r}`,
      answer:     q,
      answerType: 'steps',
      widget:     'steps',
      steps: [
        { tex: `${dv} = ${b} \\times \\square + ${r}`,       blank: q },
        { tex: `${dv} \\div ${b} = \\square \\cdots ${r}`,   blank: q }
      ],
      solution: [
        { tex: `${b} \\times ${q} = ${b * q}` },
        { tex: `${dv} - ${b * q} = \\square`, blank: r },
        { tex: `${dv} \\div ${b} = \\square \\cdots ${r}`, blank: q }
      ]
    };
  };

  /* ── DV5 — 두 자리로 나누기 (÷2d) ───────────────────────── */
  /* 교재 D12(나머지 없는 (세)÷(두)) · D13(나머지 있는 (세)÷(두)) · D14·D15(네 자리)가
     이 자리다(2026-09-20). 고치기 전 두 가지가 어긋나 있었다:
       ① **나머지를 문항에 미리 적어 줬다** — `856 ÷ 17 = □ ⋯ 5` 꼴이라 몫만 물었다.
          나머지를 알면 856−5를 17로 나누면 끝이라 "나머지가 나누는 수보다 작아야 한다"는
          이 단원의 핵심이 사라진다. 이제 DV19와 같이 `= □ ⋯ □`(answer [q, r])로 묻는다.
       ② **나누는 수가 11~19뿐이었다** — 두 자리로 나누는 단원인데 20~99가 한 번도 안 나왔다.
          교재 예시가 21·22·23인 이유는 "앞 두 자리와 견줘 몫을 어림"하는 연습이라, 나누는
          수가 십몇이면 어림할 것이 없다.
     자릿수만 늘어나는 D14·D15는 한 레벨로 합쳤다(C10 네 자리 곱셈을 뺀 것과 같은 기준). */
  NM_TGEN['dv5_div2d'] = function (params, rng) {
    /* ── 몇십으로 나누기 (mode:'byTens' · 'byTens3') — 2026-09-29 신규 ──
       기적의 계산법 64·65단계 자리. 나누는 수가 20·30·…·90 이다.
         byTens  — 나누어지는 수도 0 으로 끝난다(240÷30, 250÷30). 0 을 하나씩 지우면 24÷3,
                   25÷3 이 되어 몫은 같지만 **나머지는 지운 0 만큼 다시 10배**다(250÷30 = 8…10).
         byTens3 — 나누어지는 수가 아무 세 자리 수(257÷30 = 8…17, 750÷30 = 25).
       몫·나머지 관례는 레벨 2~4와 같다: 나누어떨어지면 `= □`, 아니면 `= □ ⋯ □`([몫, 나머지]).
       문제는 새로 지었다. */
    const pm = params && params.mode;
    if (pm === 'byTens' || pm === 'byTens3') {
      const t = R(rng, 2, 9), b = 10 * t;
      let q, r, dv;
      const wantRem = pick(rng, [true, false]);
      if (pm === 'byTens') {
        do {
          q = R(rng, 2, 9);
          r = wantRem ? 10 * R(rng, 1, t - 1) : 0;
          dv = b * q + r;
        } while (dv > 990);
      } else {
        do {
          dv = R(rng, 100, 999);
          q = Math.floor(dv / b); r = dv % b;
        } while (q < 2 || (wantRem ? r === 0 : r !== 0));
      }
      const hasR = r > 0;
      const final = hasR ? `${dv} \\div ${b} = \\square \\cdots \\square` : `${dv} \\div ${b} = \\square`;
      const steps = [];
      if (pm === 'byTens' && !hasR) steps.push({ tex: `${dv / 10} \\div ${t} = \\square`, blank: q });
      else steps.push({ tex: `${b} \\times \\square = ${b * q}`, blank: q });
      if (hasR) steps.push({ tex: `${dv} - ${b * q} = \\square`, blank: r });
      steps.push({ tex: final, blank: hasR ? [q, r] : q });
      return {
        prompt: {
          ko: hasR ? `${dv} ÷ ${b}의 몫과 나머지를 구해요` : `${dv} ÷ ${b}을 계산해요`,
          en: hasR ? `Find the quotient and remainder: ${dv} ÷ ${b}` : `Work out ${dv} ÷ ${b}`,
          zh: hasR ? `求${dv}÷${b}的商和余数` : `计算${dv}÷${b}`
        },
        tex: final,
        answer: hasR ? [q, r] : q,
        answerType: 'steps',
        widget: 'steps',
        divBox: { a: dv, b, q, r },
        steps,
        solution: steps
      };
    }
    const d    = (params && params.d) || 3;        /* 나누어지는 수의 자릿수 */
    const rem  = params && params.rem;             /* true=나머지 있음 · false=없음 · undefined=섞기 */
    let b, q, r, dv, tries = 0;
    do {
      /* 나누는 수: 두 자리 전체. 몫 어림이 되도록 L1(두 자리÷두 자리)만 11~49로 둔다. */
      b = d === 2 ? R(rng, 11, 49) : R(rng, 11, 99);
      const lo = Math.pow(10, d - 1);
      const hi = Math.pow(10, d) - 1;      /* d = 2~5 (5 는 심화 레벨 7, 2026-10-01) */
      const qMin = Math.max(2, Math.ceil((lo + 1) / b));
      const qMax = Math.floor(hi / b);
      if (qMax < qMin) continue;
      q = R(rng, qMin, qMax);
      const want = (rem === undefined) ? pick(rng, [true, false]) : rem;
      r = want ? R(rng, 1, b - 1) : 0;
      dv = b * q + r;
    } while ((dv > Math.pow(10, d) - 1 || dv < Math.pow(10, d - 1)) && tries++ < 200);
    if (tries >= 200) { b = 21; q = 12; r = 5; dv = 257; }

    const hasR = r > 0;
    /* 몫을 어림하는 자리 — 교재의 "앞에서 두 자리만큼 견줘 몫의 자릿수를 예상한다".
       앞 두 자리가 나누는 수보다 작으면 세 자리를 봐야 한다는 것 자체가 이 단원의 내용이다. */
    const head2 = +String(dv).slice(0, 2);
    const digits = String(q).length;
    const steps = [
      { tex: `${head2} \\div ${b} \\;\\Rightarrow\\; \\text{몫은 } \\square \\text{자리}`, blank: digits },
      { tex: `${b} \\times \\square = ${dv - r}`, blank: q }
    ];
    if (hasR) steps.push({ tex: `${dv} - ${dv - r} = \\square`, blank: r });
    steps.push({ tex: hasR ? `${dv} \\div ${b} = \\square \\cdots \\square` : `${dv} \\div ${b} = \\square`,
                 blank: hasR ? [q, r] : q });

    return {
      prompt: {
        ko: hasR ? `${dv} ÷ ${b}의 몫과 나머지를 구해요` : `${dv} ÷ ${b}을 계산해요`,
        en: hasR ? `Find the quotient and remainder: ${dv} ÷ ${b}` : `Work out ${dv} ÷ ${b}`,
        zh: hasR ? `求${dv}÷${b}的商和余数` : `计算${dv}÷${b}`
      },
      tex:        hasR ? `${dv} \\div ${b} = \\square \\cdots \\square` : `${dv} \\div ${b} = \\square`,
      answer:     hasR ? [q, r] : q,
      answerType: 'steps',
      widget:     'steps',
      divBox:     { a: dv, b, q, r },     /* 인쇄용 세로 나눗셈 상자 — DV19와 같은 계약 */
      steps,
      solution:   steps
    };
  };

  /* ── DV6 — 배수판별법 ────────────────────────────────────── */
  NM_TGEN['dv6_divisibility'] = function (params, rng) {
    const mode = (params && params.mode) || 'missing';

    /* ---- 자릿수 합 (3·9 배수 판정) ---- */
    if (mode === 'digitSum') {
      const n    = R(rng, 100, 999);
      const digs = String(n).split('').map(Number);
      const dsum = digs.reduce((a, b) => a + b, 0);
      return {
        prompt: {
          ko: `${n}의 각 자리 숫자를 더해요 — 3의 배수인지 확인해 봐요!`,
          en: `Add the digits of ${n} — check if it's a multiple of 3!`,
          zh: `把${n}各位数字相加——判断是不是3的倍数！`
        },
        tex:        `${digs.join('+')} = \\square`,
        answer:     dsum,
        answerType: 'number',
        widget:     'numpad',
        solution: [
          { tex: `${n} \\Rightarrow ${digs.join(',\\,')}` },
          { tex: `${digs.join('+')} = \\square`, blank: dsum }
        ]
      };
    }

    /* ---- 7의 배수 판정: 뒷자리를 떼고 그 2배를 남은 수에서 뺀다 ----
       10a + b 가 7의 배수 ⟺ a − 2b 가 7의 배수.
       (10a+b) − 7b = 10a − 6b = 2(5a − 3b) 이고 7과 2는 서로소이므로
       5a−3b, 즉 −2(a−2b)+7a 의 배수 여부가 a−2b로 판정된다.
       인쇄물은 tex 한 줄만 나가므로 원래 수 n까지 tex에 실어 자족하게 만든다
       (HANDOFF "tex 하나로 문항이 성립하는가" 규칙). 초등 대상이라 음수가
       나오지 않는 조합만 쓴다. */
    if (mode === 'rule7') {
      let n = 0, a = 0, b = 0, red = -1;
      const wantMultiple = R(rng, 0, 1) === 1;
      for (let t = 0; t < 120; t++) {
        n = R(rng, 100, 999);
        a = Math.floor(n / 10);
        b = n % 10;
        red = a - 2 * b;
        if (red >= 0 && (n % 7 === 0) === wantMultiple) break;
      }
      if (red < 0 || (n % 7 === 0) !== wantMultiple) {
        n = wantMultiple ? 203 : 983;
        a = Math.floor(n / 10); b = n % 10; red = a - 2 * b;
      }
      const verdict = red % 7 === 0 ? 1 : 2;
      return {
        prompt: {
          ko: `${n}이 7의 배수인지 판단해요. 차를 구한 뒤 맞으면 1, 아니면 2를 쓰세요.`,
          en: `Is ${n} divisible by 7? Find the difference, then write 1 for yes or 2 for no.`,
          zh: `判断${n}是不是7的倍数。先求差，再填写1（是）或2（否）。`
        },
        tex:        `${n} \\rightarrow ${a}-2\\times${b}=\\square\\quad 7\\text{의 배수? }(1:\\circ,\\ 2:\\times)\\ \\square`,
        answer:     [red, verdict],
        answerType: 'steps',
        widget:     'steps',
        steps: [
          { tex: `${a}-2\\times${b}=\\square`, blank:red },
          { tex: `7\\text{의 배수? }(1:\\circ,\\ 2:\\times)\\ \\square`, blank:verdict }
        ],
        solution: [
          { tex: `${a}-2\\times${b}=\\square`, blank:red },
          { tex: `${red}\\text{${NM_RNG.koJosa(red,'은','는').slice(String(red).length)} 7의 배수${verdict===1?'':'가 아님'}}\\Rightarrow\\square`, blank:verdict }
        ]
      };
    }

    /* ---- 11의 배수 판정: 홀수번째 자리 합 − 짝수번째 자리 합 ----
       10 ≡ −1 (mod 11) 이므로 자리마다 부호가 번갈아 붙는다. 그 교대합이
       11의 배수(0 포함)면 원래 수도 11의 배수다. 여기서도 초등 대상이라
       차가 음수가 되지 않는 네 자리 수만 고른다. */
    if (mode === 'rule11') {
      let n = 0, d = [0, 0, 0, 0], odd = 0, even = 0, diff = -1;
      const wantMultiple = R(rng, 0, 1) === 1;
      for (let t = 0; t < 120; t++) {
        n = R(rng, 1000, 9999);
        d = String(n).split('').map(Number);
        odd  = d[0] + d[2];   /* 첫째·셋째 자리 */
        even = d[1] + d[3];   /* 둘째·넷째 자리 */
        diff = odd - even;
        if (diff >= 0 && (n % 11 === 0) === wantMultiple) break;
      }
      if (diff < 0 || (n % 11 === 0) !== wantMultiple) {
        n = wantMultiple ? 8195 : 9843;
        d = String(n).split('').map(Number);
        odd = d[0] + d[2]; even = d[1] + d[3]; diff = odd - even;
      }
      const verdict = diff % 11 === 0 ? 1 : 2;
      return {
        prompt: {
          ko: `${n}이 11의 배수인지 판단해요. 차를 구한 뒤 맞으면 1, 아니면 2를 쓰세요.`,
          en: `Is ${n} divisible by 11? Find the alternating digit sum, then write 1 for yes or 2 for no.`,
          zh: `判断${n}是不是11的倍数。先求奇偶位数字和之差，再填写1（是）或2（否）。`
        },
        tex:        `${n} \\rightarrow (${d[0]}+${d[2]})-(${d[1]}+${d[3]})=\\square\\quad 11\\text{의 배수? }(1:\\circ,\\ 2:\\times)\\ \\square`,
        answer:     [diff, verdict],
        answerType: 'steps',
        widget:     'steps',
        steps: [
          { tex: `(${d[0]}+${d[2]})-(${d[1]}+${d[3]})=\\square`, blank:diff },
          { tex: `11\\text{의 배수? }(1:\\circ,\\ 2:\\times)\\ \\square`, blank:verdict }
        ],
        solution: [
          { tex: `(${d[0]}+${d[2]})-(${d[1]}+${d[3]})=\\square`, blank:diff },
          { tex: `${diff}\\text{${NM_RNG.koJosa(diff,'은','는').slice(String(diff).length)} 11의 배수${verdict===1?'':'가 아님'}}\\Rightarrow\\square`, blank:verdict }
        ]
      };
    }

    const rules = (params && params.rules) || [2, 5, 10];
    const r     = pick(rng, rules);

    /*
     * 3자리 수 prefix■ (ones 자리가 □) 에서 □를 구한다.
     * prefix = R(10,99) → prefix*10+□ 가 r의 배수가 되는 □ 중 하나를 고른다.
     * rules [2,5,10]: 끝자리 규칙이므로 반드시 해법 존재.
     * rules [3,6,9]  : 자릿수 합 규칙 — 0~9 중 항상 1개 이상 존재.
     *
     * ★ 이 문항은 원래 유일해가 없었다(2026-08-28 인쇄 점검에서 발견).
     *   `66□`가 2의 배수가 되는 □는 0·2·4·6·8 다섯 개인데 정답키는 하나뿐이라,
     *   맞게 쓴 학생이 틀린 것으로 채점됐다. 게다가 0부터 훑어 "가장 작은" 것을
     *   집었던 탓에 2·5·10 레벨은 정답이 400문항 전부 0이었다 — 0만 스무 번
     *   쓰면 만점이었다.
     *   그래서 묻는 것을 "가장 큰 숫자"로 바꿨다. 후보가 여럿이어도 최댓값은
     *   하나뿐이라 유일해가 되고(채점이 공정해지고), 끝자리·자릿수 합 규칙을
     *   쓰는 학습 목표도 그대로다. r=10만은 후보가 0뿐이라 답이 0이다.
     */
    let prefix = 10, d = 0;
    let found  = false;
    for (let attempt = 0; attempt < 30 && !found; attempt++) {
      prefix = R(rng, 10, 99);
      const cands = [];
      for (let i = 0; i <= 9; i++) {
        if ((prefix * 10 + i) % r === 0) cands.push(i);
      }
      if (cands.length) { d = Math.max.apply(null, cands); found = true; }
    }
    /* 절대 폴백 (이론상 발생 안 함) */
    if (!found) { prefix = 10; d = 0; }

    /* 풀이용: 이 prefix에서 실제로 r의 배수를 만드는 자리 숫자 후보 전부 재계산
       (rng 미사용, prefix·r만으로 결정적) — 2·5·10은 끝자리 규칙, 3·6·9는
       자릿수 합 규칙이라 방법을 갈라 보여 준다. */
    const cands = [];
    for (let i = 0; i <= 9; i++) if ((prefix * 10 + i) % r === 0) cands.push(i);
    let solution;
    if (r === 2 || r === 5 || r === 10) {
      solution = [
        /* 집합 기호(∈)는 초등 교과에 없다(2026-09-25) — "끝자리가 0 또는 5" */
        { tex: `${r}\\text{의 배수} \\Rightarrow \\text{끝자리가 } ${cands.join(',\\,')}\\text{ 중 하나}` },
        { tex: `\\text{가장 큰 숫자} = \\square`, blank: d }
      ];
    } else {
      const psum = String(prefix).split('').reduce((s, ch) => s + Number(ch), 0);
      solution = [
        { tex: `${psum} + \\text{끝자리가 } ${r}\\text{의 배수} \\Rightarrow \\{${cands.join(',\\,')}\\}` },
        { tex: `\\text{가장 큰 숫자} = \\square`, blank: d }
      ];
    }

    return {
      prompt: {
        ko: `${r}의 배수가 되도록 □에 넣을 수 있는 가장 큰 숫자는?`,
        en: `What is the largest digit for □ that makes this a multiple of ${r}?`,
        zh: `要使这个数是${r}的倍数，□里能填的最大数字是几？`
      },
      tex:        `${prefix}\\square`,
      answer:     d,
      answerType: 'number',
      widget:     'missing',
      solution
    };
  };


  /* ── 중1-1 소인수분해·최대공약수 세분화용 공용 도구(2026-11-25, 원장 「시중 교재와 너무 차이」 — 디딤돌 개념연산 중1-1A 유형 대조) ── */
  /* 소인수분해를 거듭제곱 꼴 묶음으로: 60 → [{p:2,e:2},{p:3,e:1},{p:5,e:1}] */
  function powerParts(n) {
    const out = [];
    primeFactorArr(n).forEach(p => { const last = out[out.length - 1]; if (last && last.p === p) last.e++; else out.push({ p, e: 1 }); });
    return out;
  }
  /* 2^{2} \times 3 \times 5 — 지수 1은 쓰지 않는다(교과서 표기) */
  function powTex(parts) { return parts.map(({ p, e }) => e > 1 ? `${p}^{${e}}` : String(p)).join(' \\times '); }
  /* 같은 모양의 빈칸: □^□ × □ … 와 그 답 */
  function powBlankTex(parts) { return parts.map(({ e }) => e > 1 ? '\\square^{\\square}' : '\\square').join(' \\times '); }
  function powBlankAns(parts) { return [].concat(...parts.map(({ p, e }) => e > 1 ? [p, e] : [p])); }
  /* 짧은 나눗셈(거꾸로 나눗셈) 표 — rows: [[나눈 수, 수1, 수2…]…], last: 남은 몫들. blanks: 칸 → '\\square' 로 바꿀지 */
  function ladderTex(rows, last, blank) {
    const cols = rows[0].length - 1;
    const cell = (v, r, c) => blank && blank(r, c) ? '\\square' : String(v);
    const body = rows.map((row, r) => `${cell(row[0], r, 0)} & ${row.slice(1).map((v, c) => cell(v, r, c + 1)).join(' & ')}`)
      .concat([` & ${last.map((v, c) => cell(v, rows.length, c + 1)).join(' & ')}`]);
    return `\\begin{array}{r|${'r'.repeat(cols)}} ${body.join(' \\\\ \\hline ')} \\end{array}`;
  }
  /* 여러 수를 공통 소인수로 나누는 사다리 — 모두 나누는 소수가 없을 때까지(최대공약수용).
     lcm=true 면 두 수 이상을 나누는 소수로 계속(나누어떨어지지 않는 수는 그대로 내려온다, 최소공배수용). */
  function commonLadder(nums, lcm) {
    const rows = []; let cur = nums.slice();
    for (let guard = 0; guard < 12; guard++) {
      const p = [2, 3, 5, 7, 11, 13].find(q => lcm ? cur.filter(v => v % q === 0).length >= 2 : cur.every(v => v % q === 0));
      if (!p) break;
      rows.push([p].concat(cur));
      cur = cur.map(v => v % p === 0 ? v / p : v);
    }
    return { rows, last: cur };
  }

  /* ── DV7 — 약수·배수·최대공약수·최소공배수 ─────────────── */
  NM_TGEN['dv7_gcdLcm'] = function (params, rng) {
    const mode = (params && params.mode) || 'factors';

    const L3 = (ko, en, zh) => ({ ko, en, zh });
    /* 소인수의 거듭제곱 꼴로 뽑은 2~3개 수 — 공통 소인수가 꼭 하나 이상 */
    const pickPowerSet = (k) => {
      for (let t = 0; t < 200; t++) {
        const primes = shuffle(rng, [2, 3, 5, 7]).slice(0, R(rng, 2, 3)).sort((a, b) => a - b);
        const sets = [];
        for (let i = 0; i < k; i++) {
          const parts = primes.map(p => ({ p, e: R(rng, 0, p <= 3 ? 3 : 2) })).filter(x => x.e > 0);
          sets.push(parts);
        }
        const common = primes.filter(p => sets.every(ps => ps.some(x => x.p === p)));
        const distinct = new Set(sets.map(ps => powTex(ps))).size === k;
        if (common.length && distinct && sets.every(ps => ps.length >= 2)) return sets;
      }
      return k === 3 ? [[{p:2,e:3},{p:3,e:1}],[{p:2,e:2},{p:3,e:2}],[{p:2,e:1},{p:3,e:1},{p:5,e:1}]]
                     : [[{p:2,e:3},{p:3,e:2},{p:5,e:1}],[{p:2,e:2},{p:3,e:3},{p:7,e:1}]];
    };
    const valOf = parts => parts.reduce((a, { p, e }) => a * Math.pow(p, e), 1);

    /* ---- 소인수분해를 이용한 최대공약수·최소공배수 (거듭제곱 꼴) ----
       공통인 소인수에서 지수가 작은 쪽(최대공약수) · 모든 소인수에서 지수가 큰 쪽(최소공배수). 셋에 한 번은 세 수. */
    if (mode === 'gcdPow' || mode === 'lcmPow') {
      const isG = mode === 'gcdPow', k = R(rng, 1, 3) === 3 ? 3 : 2;
      const sets = pickPowerSet(k);
      const primes = [...new Set([].concat(...sets.map(ps => ps.map(x => x.p))))].sort((a, b) => a - b);
      const ans = primes.map(p => {
        const es = sets.map(ps => (ps.find(x => x.p === p) || { e: 0 }).e);
        return { p, e: isG ? Math.min(...es) : Math.max(...es) };
      }).filter(x => x.e > 0);
      const name = isG ? '최대공약수' : '최소공배수';
      const given = sets.map(ps => powTex(ps)).join(',\\;\\; ');
      return {
        prompt: isG ? L3('소인수분해를 이용해 최대공약수를 거듭제곱으로 나타내요 — 공통인 소인수에서 지수가 작은 것을 곱합니다',
                         'Use the prime factorizations to write the GCD with powers — take each common prime with its smaller exponent.',
                         '利用质因数分解，用乘方表示最大公因数——取公共质因数中指数较小的相乘。')
                    : L3('소인수분해를 이용해 최소공배수를 거듭제곱으로 나타내요 — 모든 소인수에서 지수가 큰 것을 곱합니다',
                         'Use the prime factorizations to write the LCM with powers — take every prime with its larger exponent.',
                         '利用质因数分解，用乘方表示最小公倍数——取所有质因数中指数较大的相乘。'),
        tex: `${given} \\;\\Rightarrow\\; \\text{${name}} = ${powBlankTex(ans)}`,
        answer: powBlankAns(ans), answerType: 'number', widget: 'numpad',
        solution: [
          { tex: isG ? `\\text{공통인 소인수}: ${ans.map(x => x.p).join(',\\,')}` : `\\text{모든 소인수}: ${ans.map(x => x.p).join(',\\,')}` },
          { tex: `\\text{${name}} = ${powTex(ans)} = ${valOf(ans)}` }
        ]
      };
    }

    /* ---- 나눗셈(짧은 나눗셈)을 이용한 최대공약수·최소공배수 ----
       위쪽 줄은 다 보여 주고 마지막 몫 줄과 결과를 쓴다. 칸은 4개까지(펜·사진 채점 한도). */
    if (mode === 'gcdLadder' || mode === 'lcmLadder') {
      const isG = mode === 'gcdLadder', k = R(rng, 1, 3) === 3 ? 3 : 2;
      let nums, lad, res;
      for (let t = 0; t < 300; t++) {
        if (isG) {
          const g = pick(rng, k === 3 ? [6, 8, 9, 10, 12, 14, 15, 18] : [6, 8, 9, 10, 12, 14, 15, 18, 20, 24, 28, 30, 36]);
          const cof = shuffle(rng, [2, 3, 4, 5, 7, 9, 11]).slice(0, k);
          nums = cof.map(c => g * c);
          if (nums.some(v => v > 200)) continue;
          lad = commonLadder(nums, false);
          if (lad.rows.length < 2) continue;
          res = lad.rows.reduce((a, r) => a * r[0], 1);
        } else {
          nums = Array.from({ length: k }, () => R(rng, 6, k === 3 ? 30 : 48));
          if (new Set(nums).size < k) continue;
          lad = commonLadder(nums, true);
          if (lad.rows.length < 2) continue;
          res = lad.rows.reduce((a, r) => a * r[0], 1) * lad.last.reduce((a, v) => a * v, 1);
          if (res > 600) continue;
        }
        nums.sort((a, b) => a - b);
        lad = commonLadder(nums, !isG);
        break;
      }
      const name = isG ? '최대공약수' : '최소공배수';
      const divs = lad.rows.map(r => r[0]);
      return {
        prompt: isG ? L3('공통인 소수로 계속 나누어 최대공약수를 구해요 — 왼쪽에 나눈 수를 모두 곱합니다',
                         'Keep dividing by a prime that divides every number; the GCD is the product of the divisors on the left.',
                         '用公共质数连续去除，左边除数的乘积就是最大公因数。')
                    : L3('두 수 이상을 나누는 소수로 계속 나누어 최소공배수를 구해요 — 왼쪽 수와 마지막 몫을 모두 곱합니다',
                         'Keep dividing by a prime that divides at least two numbers; the LCM is the product of the divisors and the last row.',
                         '用能整除至少两个数的质数连续去除，左边除数与最后一行的乘积就是最小公倍数。'),
        tex: `${ladderTex(lad.rows, lad.last, (r) => r === lad.rows.length)} \\;\\Rightarrow\\; \\text{${name}} = \\square`,
        answer: lad.last.concat([res]), answerType: 'number', widget: 'numpad',
        solution: [
          { tex: `\\text{마지막 몫}: ${lad.last.join(',\\,')}` },
          { tex: `\\text{${name}} = ${(isG ? divs : divs.concat(lad.last)).join(' \\times ')} = \\square`, blank: res }
        ]
      };
    }

    /* ---- 최대공약수와 최소공배수의 관계: A × B = (최대공약수) × (최소공배수) ---- */
    if (mode === 'gcdLcmRelation') {
      let G, a, b;
      do { G = R(rng, 2, 12); a = R(rng, 2, 7); b = R(rng, 3, 9); } while (a >= b || gcdCalc(a, b) !== 1 || G * a * b > 400);
      const A = G * a, B = G * b, L = G * a * b, ask = pick(rng, ['B', 'L', 'G']);
      const gT = '\\text{최대공약수}', lT = '\\text{최소공배수}';
      const parts = { B: [`A=${A}`, `${gT}=${G}`, `${lT}=${L}`, 'B=\\square'],
                      L: [`A=${A}`, `B=${B}`, `${gT}=${G}`, `${lT}=\\square`],
                      G: [`A=${A}`, `B=${B}`, `${lT}=${L}`, `${gT}=\\square`] }[ask];
      const answer = { B, L, G }[ask];
      const sol = { B: `B = ${G}\\times${L}\\div${A} = \\square`, L: `${lT} = ${A}\\times${B}\\div${G} = \\square`, G: `${gT} = ${A}\\times${B}\\div${L} = \\square` }[ask];
      return {
        prompt: L3('두 자연수의 곱은 최대공약수와 최소공배수의 곱과 같아요 — A × B = (최대공약수) × (최소공배수)',
                   'The product of two numbers equals GCD × LCM: A × B = GCD × LCM.',
                   '两个自然数的积等于最大公因数与最小公倍数的积：A × B = 最大公因数 × 最小公倍数。'),
        tex: `${parts.slice(0, 3).join(',\\;\\; ')} \\;\\Rightarrow\\; ${parts[3]}`,
        answer, answerType: 'number', widget: 'numpad',
        solution: [{ tex: `A\\times B = ${gT}\\times${lT}` }, { tex: sol, blank: answer }]
      };
    }

    /* ---- 최대공약수·최소공배수의 활용(문장제) ---- 답을 먼저 고르고 이야기의 수를 거꾸로 만든다. */
    if (mode === 'gcdApply' || mode === 'lcmApply') {
      const word = (story, ask, unit, answer, sol) => {
        const prompt = {}; ['ko', 'en', 'zh'].forEach(l => { prompt[l] = story[l] + (l === 'zh' ? '' : ' ') + ask[l]; });
        return { prompt, word: story, wordAsk: ask, wordUnit: unit, answer, answerType: 'number', widget: 'numpad', solution: sol };
      };
      if (mode === 'gcdApply') {
        let g, a, b;
        do { g = R(rng, 3, 15); a = R(rng, 2, 8); b = R(rng, 3, 9); } while (a >= b || gcdCalc(a, b) !== 1);
        const x = g * a, y = g * b, kind = pick(rng, ['share', 'square', 'pack']);
        const sol = [{ tex: `${x},\\,${y}\\text{의 최대공약수} = \\square`, blank: g }];
        if (kind === 'share') return word(
          L3(`사탕 ${x}개와 초콜릿 ${y}개를 될 수 있는 대로 많은 학생에게 남김없이 똑같이 나누어 주려고 합니다.`,
             `You want to share ${x} candies and ${y} chocolates equally among as many students as possible, with none left over.`,
             `要把${x}颗糖和${y}块巧克力平均分给尽可能多的学生，没有剩余。`),
          L3('몇 명에게 나누어 줄 수 있습니까?', 'How many students can get them?', '最多能分给几名学生？'), L3('명', 'students', '名'), g, sol);
        if (kind === 'square') return word(
          L3(`가로 ${y}cm, 세로 ${x}cm인 직사각형 종이를 남는 부분 없이 똑같은 크기의 가장 큰 정사각형으로 자르려고 합니다.`,
             `A rectangle of paper ${y} cm by ${x} cm is cut, with nothing left over, into equal squares that are as large as possible.`,
             `把长${y}cm、宽${x}cm的长方形纸无剩余地剪成同样大小、尽可能大的正方形。`),
          L3('정사각형의 한 변은 몇 cm입니까?', 'How long is a side of each square, in cm?', '正方形的边长是多少cm？'), L3('cm', 'cm', 'cm'), g, sol);
        return word(
          L3(`연필 ${x}자루와 지우개 ${y}개를 같은 개수씩 남김없이 봉투에 나누어 담으려고 합니다. 봉투는 될 수 있는 대로 많이 씁니다.`,
             `${x} pencils and ${y} erasers are packed into envelopes, the same number of each per envelope with none left, using as many envelopes as possible.`,
             `把${x}支铅笔和${y}块橡皮平均装进信封，没有剩余，信封要尽可能多。`),
          L3('봉투는 몇 개 필요합니까?', 'How many envelopes are needed?', '需要几个信封？'), L3('개', 'envelopes', '个'), g, sol);
      }
      let x, y, L;
      do { x = R(rng, 4, 20); y = R(rng, 5, 24); L = lcmCalc(x, y); } while (x >= y || gcdCalc(x, y) < 2 || L === y || L > 180);
      const kind = pick(rng, ['bus', 'tile', 'gear']);
      const sol = [{ tex: `${x},\\,${y}\\text{의 최소공배수} = \\square`, blank: L }];
      if (kind === 'bus') return word(
        L3(`버스 두 대가 각각 ${x}분, ${y}분마다 출발합니다. 오전 9시에 두 버스가 함께 출발했습니다.`,
           `Two buses leave every ${x} minutes and every ${y} minutes. They both left at 9 a.m.`,
           `两辆公交车分别每${x}分钟、每${y}分钟发车一次。上午9点两车同时发车。`),
        L3('다음에 처음으로 함께 출발하는 것은 몇 분 뒤입니까?', 'How many minutes later do they next leave together?', '下一次同时发车是在几分钟后？'), L3('분', 'minutes', '分钟'), L, sol);
      if (kind === 'tile') return word(
        L3(`가로 ${y}cm, 세로 ${x}cm인 직사각형 카드를 같은 방향으로 빈틈없이 늘어놓아 될 수 있는 대로 작은 정사각형을 만들려고 합니다.`,
           `Rectangular cards ${y} cm by ${x} cm are laid side by side, all the same way with no gaps, to make the smallest possible square.`,
           `把长${y}cm、宽${x}cm的长方形卡片朝同一方向无空隙地排列，拼成尽可能小的正方形。`),
        L3('정사각형의 한 변은 몇 cm입니까?', 'How long is a side of the square, in cm?', '正方形的边长是多少cm？'), L3('cm', 'cm', 'cm'), L, sol);
      return word(
        L3(`톱니가 ${x}개인 톱니바퀴 A와 ${y}개인 톱니바퀴 B가 맞물려 돌고 있습니다.`,
           `Gear A with ${x} teeth meshes with gear B with ${y} teeth.`,
           `齿数为${x}的齿轮A与齿数为${y}的齿轮B互相啮合转动。`),
        L3('처음에 맞물렸던 톱니가 다시 처음으로 맞물리는 것은 A가 몇 바퀴 돈 뒤입니까?', 'After how many turns of A do the starting teeth meet again for the first time?', '最初啮合的齿第一次再次啮合时，A转了几圈？'),
        L3('바퀴', 'turns', '圈'), L / x,
        [{ tex: `${x},\\,${y}\\text{의 최소공배수} = ${L}` }, { tex: `${L}\\div ${x} = \\square`, blank: L / x }]);
    }

    /* ---- 약수 찾기 ---- */
    if (mode === 'factors') {
      const lv = (params && params.level) || 'main';
      const n  = R(rng, 10, lv === 'practice' ? 40 : 120);
      const fs = allFactors(n);
      return {
        prompt: {
          ko: `${n}의 약수는 모두 몇 개?`,
          en: `How many factors does ${n} have in total?`,
          zh: `${n}共有几个因数？`
        },
        tex:        `${n}\\text{의 약수 개수} = \\square`,
        answer:     fs.length,
        answerType: 'number',
        widget:     'numpad',
        solution: [
          { tex: `${n}\\text{의 약수}: ${fs.join(',\\,')}` },
          { tex: `\\text{개수} = \\square`, blank: fs.length }
        ]
      };
    }

    /* ---- 최대공약수 — 유클리드 호제법 스텝 ----
       한국어 화면·인쇄물에 GCD·LCM 약어를 쓰지 않는다(2026-09-19 원장 "최소공배수가 맞지") —
       초·중 교과는 최대공약수·최소공배수로 부른다. 영어 지문(en)만 GCD/LCM 을 쓴다. ----
       고정 목록 대신 a,b를 직접 뽑아 유클리드 호제법을 돌려 본다.
       g<2(재미없는 서로소)나 단계가 너무 많은(3단계 초과) 조합은 다시 뽑아,
       "2~3단계로 끝나는 쌍"이라는 원래 설계 의도는 유지하면서 조합 수를 크게 늘린다. */
    if (mode === 'gcd') {
      let a, b, g = 0, steps = null;
      let tries = 0;
      do {
        a = R(rng, 12, 90);
        b = R(rng, 6, 72);
        if (a === b) { tries++; continue; }
        if (a < b) { const t = a; a = b; b = t; }
        steps = [];
        let x = a, y = b;
        while (y > 0) {
          const quo = Math.floor(x / y);
          const rem = x % y;
          steps.push({ tex: `${x} = ${y} \\times ${quo} + \\square`, blank: rem });
          x = y; y = rem;
        }
        g = x;
        tries++;
      } while ((!steps || g < 2 || steps.length > 3) && tries < 100);

      if (!steps || g < 2 || steps.length > 3) {
        /* 극히 드문 폴백 */
        a = 18; b = 12; g = 6;
        steps = [
          { tex: `18 = 12 \\times 1 + \\square`, blank: 6 },
          { tex: `12 = 6 \\times 2 + \\square`,  blank: 0 }
        ];
      }
      steps.push({ tex: `${a},\\,${b}\\text{의 최대공약수} = \\square`, blank: g });

      return {
        prompt: {
          ko: `${a}와 ${b}의 최대공약수를 구해요`,
          en: `Find the GCD of ${a} and ${b}`,
          zh: `求${a}和${b}的最大公因数`
        },
        tex:        `${a},\\,${b}\\text{의 최대공약수} = \\square`,
        answer:     g,
        answerType: 'steps',
        widget:     'steps',
        steps,
        solution: steps.slice()
      };
    }

    /* ---- 최소공배수 — 최대공약수 → 공식 ---- */
    /* mode === 'lcm' */
    let a, b, g, l;
    let tries = 0;
    do {
      a = R(rng, 4, 20);
      b = R(rng, 4, 20);
      g = gcdCalc(a, b);
      l = lcmCalc(a, b);
      tries++;
    } while ((a === b || l > 200 || g < 2) && tries < 60);
    /* 안전 폴백 */
    if (a === b || l > 200 || g < 2) { a = 12; b = 8; g = 4; l = 24; }

    return {
      prompt: {
        ko: `${a}와 ${b}의 최소공배수를 구해요`,
        en: `Find the LCM of ${a} and ${b}`,
        zh: `求${a}和${b}的最小公倍数`
      },
      tex:        `${a},\\,${b}\\text{의 최소공배수} = \\square`,
      answer:     l,
      answerType: 'steps',
      widget:     'steps',
      steps: [
        { tex: `${a},\\,${b}\\text{의 최대공약수} = \\square`,                              blank: g },
        { tex: `\\text{최소공배수} = ${a} \\times ${b} \\div ${g} = \\square`,      blank: l }
      ],
      solution: [
        { tex: `${a},\\,${b}\\text{의 최대공약수} = \\square`,                              blank: g },
        { tex: `\\text{최소공배수} = ${a} \\times ${b} \\div ${g} = \\square`,      blank: l }
      ]
    };
  };

  /* ── DV8 — 소인수분해·약수의 개수 ──────────────────────── */
  NM_TGEN['dv8_primeFact'] = function (params, rng) {
    const mode = (params && params.mode) || 'isPrime';

    /* Middle-school introduction: distinguish the ideas before calculating a
       factorization.  The three branches have independently checkable answers. */
    if (mode === 'primeComposite') {
      const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
      const composites=[4,6,8,9,10,12,14,15,16,18,20,21,22,24,25,26,27,28,30,32,33,34,35,36,38,39,40,42,44,45];
      const choice=R(rng,0,9), n=choice===0?1:pick(rng,choice<5?primes:composites);
      const prime=n>1&&smallestPF(n)===n, answer=n===1?3:prime?1:2;
      return {
        prompt:{ko:`${NM_RNG.koJosa(n,'은','는')} 소수인가요, 합성수인가요? 소수 1, 합성수 2, 둘 다 아니면 3을 쓰세요.`,
          en:`Classify ${n}: write 1 for prime, 2 for composite, or 3 for neither.`,
          zh:`判断${n}：质数填1，合数填2，都不是填3。`},
        tex:`${n}\\;\\text{→ 소수 1, 합성수 2, 둘 다 아님 3: }\\square`,
        answer,answerType:'number',widget:'numpad',
        solution:[{tex:n===1?'1\\text{은 소수도 합성수도 아님}'
          :prime?`${n}\\text{의 약수는 1과 ${n}뿐 → 소수}`
          :`${n}\\div ${smallestPF(n)}=${n/smallestPF(n)}\\text{ → 합성수}`,
          blank:answer}]
      };
    }
    if (mode === 'powerNotation') {
      /* 네 꼴(2026-11-25, 디딤돌 중1-1A 「거듭제곱」 대조): 지수만 · 밑과 지수 · 두 밑 · 분수 밑 */
      const v = R(rng, 0, 3);
      if (v === 1) {
        const base = R(rng, 2, 9), e = R(rng, 2, 5);
        return { prompt:{ko:'같은 수를 거듭 곱한 것을 거듭제곱으로 나타내요. 밑과 지수를 쓰세요.',en:'Write the repeated product as a power: base and exponent.',zh:'把相同数的连乘写成乘方：写出底数和指数。'},
          tex:`${Array(e).fill(base).join(' \\times ')}=\\square^{\\square}`, answer:[base,e], answerType:'number', widget:'numpad',
          solution:[{tex:`${Array(e).fill(base).join(' \\times ')}=${base}^{${e}}`}] };
      }
      if (v === 2) {
        const [p1, p2] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2).sort((x, y) => x - y), e1 = R(rng, 2, 4), e2 = R(rng, 1, 3) + 1;
        const prod = Array(e1).fill(p1).concat(Array(e2).fill(p2)).join(' \\times ');
        return { prompt:{ko:'같은 수끼리 묶어 거듭제곱으로 나타내요.',en:'Group equal factors and write them as powers.',zh:'把相同的因数合在一起写成乘方。'},
          tex:`${prod}=${p1}^{\\square}\\times ${p2}^{\\square}`, answer:[e1,e2], answerType:'number', widget:'numpad',
          solution:[{tex:`${prod}=${p1}^{${e1}}\\times ${p2}^{${e2}}`}] };
      }
      if (v === 3) {
        const d = R(rng, 2, 9), e = R(rng, 2, 5), f = `\\dfrac{1}{${d}}`;
        return { prompt:{ko:'분수를 거듭 곱한 것도 괄호로 묶어 거듭제곱으로 나타내요. 지수를 쓰세요.',en:'A repeated fraction is written as a power in brackets. Write the exponent.',zh:'分数的连乘也用括号写成乘方，填写指数。'},
          tex:`${Array(e).fill(f).join(' \\times ')}=\\left(${f}\\right)^{\\square}`, answer:e, answerType:'number', widget:'numpad',
          solution:[{tex:`${Array(e).fill(f).join(' \\times ')}=\\left(${f}\\right)^{${e}}`}] };
      }
      const base=R(rng,2,12), exponent=R(rng,2,6);
      return {
        prompt:{ko:`${NM_RNG.koJosa(base,'을','를')} ${exponent}번 곱했어요. 거듭제곱의 지수를 쓰세요.`,
          en:`Multiply ${base} by itself ${exponent} times. Write the exponent.`,
          zh:`${base}连乘${exponent}次，填写指数。`},
        tex:`${Array(exponent).fill(base).join(' \\times ')}=${base}^{\\square}`,
        answer:exponent,answerType:'number',widget:'numpad',
        solution:[{tex:`${Array(exponent).fill(base).join(' \\times ')}=${base}^{${exponent}}`,blank:exponent}]
      };
    }
    if (mode === 'primeFactorMeaning') {
      /* 반은 「소인수를 모두 쓰기」(2026-11-25, 디딤돌 중1-1A 「인수와 소인수」 대조) */
      if (R(rng, 0, 1) === 1) {
        const n = pick(rng, [12,18,20,24,28,30,36,40,42,44,45,48,50,52,54,56,60,63,66,70,72,75,78,84,90,98,100,105,126,132,140,150]);
        const ps = [...new Set(primeFactorArr(n))];
        return { prompt:{ko:`${n}의 소인수를 작은 것부터 모두 쓰세요.`,en:`Write all the prime factors of ${n}, smallest first.`,zh:`从小到大写出${n}的所有质因数。`},
          tex:`${n}=${powTex(powerParts(n))}\\;\\Rightarrow\\;\\text{소인수}: ${ps.map(() => '\\square').join(',\\,')}`,
          answer:ps, answerType:'number', widget:'numpad',
          solution:[{tex:`\\text{소인수}: ${ps.join(',\\,')}`}] };
      }
      const n=pick(rng,[12,18,20,24,28,30,36,40,42,48,54,60,72,84]);
      const factors=allFactors(n), primeFactors=[...new Set(primeFactorArr(n))];
      const otherFactors=factors.filter(v=>v===1||(v>1&&smallestPF(v)!==v));
      const yes=R(rng,0,1)===1, factor=pick(rng,yes?primeFactors:otherFactors);
      return {
        prompt:{ko:`${NM_RNG.koJosa(factor,'은','는')} ${n}의 인수예요. 소인수이기도 한가요? 맞으면 1, 아니면 2를 쓰세요.`,
          en:`${factor} is a factor of ${n}. Is it also a prime factor? Write 1 for yes or 2 for no.`,
          zh:`${factor}是${n}的因数，也是质因数吗？是填1，否填2。`},
        tex:`${n}\\div ${factor}=${n/factor}\\;\\Rightarrow\\;${factor}\\text{${NM_RNG.koJosa(factor,'은','는').slice(String(factor).length)} 소인수? }\\square`,
        answer:yes?1:2,answerType:'number',widget:'numpad',
        solution:[{tex:yes?`${factor}\\text{${NM_RNG.koJosa(factor,'은','는').slice(String(factor).length)} 소수이므로 소인수}`
          :`${factor}\\text{${NM_RNG.koJosa(factor,'은','는').slice(String(factor).length)} 소수가 아니므로 소인수가 아님}`,blank:yes?1:2}]
      };
    }

    /* ---- 나눗셈(짧은 나눗셈)으로 소인수분해 (2026-11-25, 디딤돌 중1-1A 「소인수분해하는 방법」) ----
       반은 몫을, 반은 나눈 소수를 쓴다. 칸은 4개까지. */
    if (mode === 'ladder') {
      let n, pf;
      do { n = R(rng, 24, 300); pf = primeFactorArr(n); } while (pf.length < 3 || pf.length > 5 || pf[pf.length - 1] > 13);
      const rows = []; let cur = n;
      pf.slice(0, -1).forEach(p => { rows.push([p, cur]); cur /= p; });
      const askDiv = R(rng, 0, 1) === 1;
      const blank = askDiv ? ((r, c) => c === 0 && r < rows.length) : ((r, c) => c === 1 && r > 0);
      let ans = askDiv ? rows.map(r => r[0]) : rows.slice(1).map(r => r[1]).concat([cur]);
      let tex = ladderTex(rows, [cur], blank);
      if (ans.length > 4) {   /* 칸이 넘치면 앞 줄을 보여 준다 */
        const keep = ans.length - 4;
        const b2 = askDiv ? ((r, c) => c === 0 && r >= keep && r < rows.length) : ((r, c) => c === 1 && r > keep);
        tex = ladderTex(rows, [cur], b2); ans = ans.slice(keep);
      }
      return {
        prompt: askDiv ? {ko:'나누어떨어지는 가장 작은 소수로 차례로 나누어요. 나눈 소수를 쓰세요.',en:'Divide by the smallest prime that works, again and again. Write the primes you divided by.',zh:'依次用能整除的最小质数去除，写出所用的质数。'}
                       : {ko:'나누어떨어지는 가장 작은 소수로 차례로 나누어요. 몫을 쓰세요.',en:'Divide by the smallest prime that works, again and again. Write each quotient.',zh:'依次用能整除的最小质数去除，写出每次的商。'},
        tex, answer: ans, answerType: 'number', widget: 'numpad',
        solution: [{ tex: ladderTex(rows, [cur]) }, { tex: `${n}=${powTex(powerParts(n))}` }]
      };
    }

    /* ---- 제곱인 수 만들기 (2026-11-25, 디딤돌 중1-1A 「제곱인 수」) ----
       지수가 홀수인 소인수를 곱하면(나누면) 모든 지수가 짝수가 된다. 답 = [곱할(나눌) 가장 작은 수, 그때의 제곱근]. */
    if (mode === 'squareMake') {
      let parts, n, k;
      for (let t = 0; t < 200; t++) {
        const primes = shuffle(rng, [2, 3, 5, 7]).slice(0, R(rng, 2, 3)).sort((a, b) => a - b);
        parts = primes.map(p => ({ p, e: R(rng, 1, p <= 3 ? 4 : 2) }));
        n = parts.reduce((a, { p, e }) => a * Math.pow(p, e), 1);
        k = parts.filter(x => x.e % 2).reduce((a, x) => a * x.p, 1);
        if (k > 1 && n <= 1000 && n / k > 1) break;
      }
      const mul = R(rng, 0, 1) === 1;
      const sq = mul ? n * k : n / k, root = Math.round(Math.sqrt(sq));
      return {
        prompt: mul ? {ko:`${n}에 가장 작은 자연수를 곱하여 어떤 자연수의 제곱이 되게 해요.`,en:`Multiply ${n} by the smallest natural number that makes a perfect square.`,zh:`给${n}乘上一个最小的自然数，使它成为某个自然数的平方。`}
                    : {ko:`${NM_RNG.koJosa(n,'을','를')} 가장 작은 자연수로 나누어 어떤 자연수의 제곱이 되게 해요.`,en:`Divide ${n} by the smallest natural number that makes a perfect square.`,zh:`用一个最小的自然数去除${n}，使商成为某个自然数的平方。`},
        tex: `${n}${mul ? '\\times' : '\\div'}\\square=\\square^{2}`,
        answer: [k, root], answerType: 'number', widget: 'numpad',
        solution: [{ tex: `${n}=${powTex(parts)}` },
                   { tex: `${n}${mul ? '\\times' : '\\div'}${k}=${sq}=${root}^{2}` }]
      };
    }

    /* ---- 소수 판별: 합성수의 최소 소인수 구하기 ---- */
    if (mode === 'isPrime') {
      const COMPOSITES = [
        12,14,15,16,18,20,21,22,24,25,26,27,28,30,32,33,34,35,36,38,
        39,40,42,44,45,48,49,50,51,52,54,55,56,57,58,60,62,63,64,65,
        66,68,69,70,72,74,75,76,77,78,80,81,82,84,85,86,87,88,90,91,
        92,93,94,95,96,98,99,100
      ];
      const n   = pick(rng, COMPOSITES);
      const spf = smallestPF(n);
      return {
        prompt: {
          ko: `${n}의 가장 작은 소인수는?`,
          en: `What is the smallest prime factor of ${n}?`,
          zh: `${n}最小的质因数是几？`
        },
        tex:        `${n}\\text{의 최소 소인수} = \\square`,
        answer:     spf,
        answerType: 'number',
        widget:     'numpad',
        solution: [
          { tex: `${n} \\div ${spf} = \\square`, blank: n / spf },
          { tex: `\\text{최소 소인수} = \\square`, blank: spf }
        ]
      };
    }

    /* ---- 소인수분해: 나눗셈 체인 단계 ----
       고정 목록 대신 대상 수 범위를 넓혀 직접 뽑는다. 소인수가 1개뿐인
       소수는 "분해"가 의미 없으므로 제외(소인수 개수 ≥ 2, 중복 포함). */
    if (mode === 'factorize') {
      const lv = (params && params.level) || 'main';
      const hi = lv === 'practice' ? 60 : 200;
      let n;
      do { n = R(rng, 10, hi); } while (primeFactorArr(n).length < 2);
      const pf = primeFactorArr(n);          // e.g. 60 → [2,2,3,5]

      /* 나눗셈 체인 스텝: n÷p0=□, □÷p1=□, ..., 마지막 소수 확인 */
      const steps = [];
      let cur = n;
      for (let i = 0; i < pf.length - 1; i++) {
        const next = cur / pf[i];
        steps.push({ tex: `${cur} \\div ${pf[i]} = \\square`, blank: next });
        cur = next;
      }
      /* 마지막 남은 수 = 소수 */
      steps.push({ tex: `${cur}\\text{ 은 소수} \\Rightarrow \\square`, blank: cur });

      /* 답은 거듭제곱 꼴(2026-11-25, 원장 「소인수분해는 거듭제곱으로 써야지」) — 60 = 2²×3×5.
         같은 소인수는 밑 하나와 지수로 묶고, 지수가 1인 소인수는 밑만 쓴다(교과서 표기). 칸은 작은 소인수부터. */
      const powers = [];
      pf.forEach(p => { const last = powers[powers.length - 1]; if(last && last.p === p) last.e++; else powers.push({ p, e:1 }); });
      const powTex = powers.map(({ e }) => e > 1 ? '\\square^{\\square}' : '\\square').join(' \\times ');
      const powAns = [].concat(...powers.map(({ p, e }) => e > 1 ? [p, e] : [p]));
      /* 화면 풀이(steps 위젯)도 마지막에 같은 소인수를 거듭제곱으로 묶는다 — 2×2×2 = 2^□ */
      powers.filter(x => x.e > 1).forEach(({ p, e }) => steps.push({ tex: `${Array(e).fill(p).join(' \\times ')} = ${p}^{\\square}`, blank: e }));

      const largestPrime = pf[pf.length - 1];
      return {
        prompt: {
          ko: `${NM_RNG.koJosa(n,'을','를')} 소인수분해하여 거듭제곱으로 나타내요`,
          en: `Prime-factorize ${n} using powers`,
          zh: `把${n}分解质因数，用乘方表示`
        },
        /* 전에는 `112 = 2×2×2×2×7` 을 그대로 찍고 답이 "가장 큰 소인수" 하나였다 —
           **문제에 답이 이미 다 적혀 있고 쓸 칸이 없었다**(2026-09-20 점검).
           이제 소인수 자리를 빈칸으로 두고 소인수 전부를 답으로 받는다. */
        tex:        `${n} = ${powTex}`,
        answer:     powAns,
        answerType: 'steps',
        widget:     'steps',
        steps,
        solution: steps.slice()
      };
    }

    /* ---- 약수의 개수: 소인수분해 → (지수+1) 곱 공식 ---- */
    /* mode === 'count' */
    /*
     * 고정 목록 대신 n = p^a × q^b 형태를 직접 조합해 (a+1)(b+1) 공식을
     * 연습한다. n이 너무 커지지 않도록(≤1000) 지수를 제한한다.
     */
    /* 반은 거듭제곱 꼴을 바로 주고(세 소인수까지) 약수의 개수 (2026-11-25, 디딤돌 중1-1A 「소인수분해와 약수」) */
    if (R(rng, 0, 1) === 1) {
      const primes = shuffle(rng, [2, 3, 5, 7, 11]).slice(0, R(rng, 2, 3)).sort((x, y) => x - y);
      const parts = primes.map(pp => ({ p: pp, e: R(rng, 1, 4) }));
      const cnt = parts.reduce((acc, x) => acc * (x.e + 1), 1);
      return { prompt:{ko:'소인수분해한 꼴을 보고 약수의 개수를 구해요 — (지수 + 1)을 모두 곱합니다',en:'Count the factors from the prime factorization: multiply (exponent + 1) for every prime.',zh:'根据质因数分解求因数个数：把每个(指数+1)相乘。'},
        tex:`${powTex(parts)}\\text{의 약수의 개수}=\\square`,
        answer:cnt, answerType:'number', widget:'numpad',
        solution:[{tex:`${parts.map(x => `(${x.e}+1)`).join(' \\times ')}=\\square`, blank:cnt}] };
    }
    const PRIMES = [2, 3, 5, 7, 11];
    let n, p, a, q, b;
    let tries = 0;
    do {
      const two = shuffle(rng, PRIMES).slice(0, 2);
      p = two[0]; q = two[1];
      a = R(rng, 1, 5);
      b = R(rng, 1, 4);
      n = Math.pow(p, a) * Math.pow(q, b);
      tries++;
    } while (n > 1000 && tries < 60);
    if (n > 1000) { n = 12; p = 2; a = 2; q = 3; b = 1; }
    const count = (a + 1) * (b + 1);

    return {
      prompt: {
        ko: `${n}의 약수의 개수를 소인수분해로 구해요`,
        en: `Use prime factorization to count the divisors of ${n}`,
        zh: `用质因数分解求${n}的因数个数`
      },
      tex: `${n} = ${powTex([{ p, e: a }, { p: q, e: b }].sort((x, y) => x.p - y.p))} \\Rightarrow \\text{약수의 개수} = \\square`,
      answer:     count,
      answerType: 'steps',
      widget:     'steps',
      steps: [
        {
          tex:   `(${a}+1) \\times (${b}+1) = \\square`,
          blank: count
        }
      ],
      solution: [
        {
          tex:   `(${a}+1) \\times (${b}+1) = \\square`,
          blank: count
        }
      ]
    };
  };

  /* ══════════════════════════════════════════════════════════════
     DV12~DV15 — 나눗셈의 뜻 (2026-09-17, 원장 지시)
     "나누기 전략이 직접 나누기가 있고, 같은 수를 빼서 나누기가 있고, 묶어서
      나누기도 있잖아. 양이 적고 너무 단순해. 좀 제대로 생각을 할 수 있도록."
     ── 왜 따로 만드는가 ──
     기존 DV1(÷2)·DV2(2d÷1d)는 `12 ÷ 3 = □` 한 줄을 배열로 보여 주고 답만 받는다.
     교과서(3-1)가 나눗셈을 도입하는 세 가지 뜻 — 똑같이 나누기(등분) · 묶어 세기
     (포함) · 같은 수를 빼기(반복 뺄셈) — 는 어디에도 없었다. 스토리 브리지 유닛
     T-DV1의 노트에는 세 얼굴이 적혀 있었지만 연습은 여전히 DV2였다.
     ── 설계 ──
     · DV12 등분: "12개를 3명이 똑같이" → 배열 위젯의 줄 수를 **사람 수**로 맞춰야 한다.
     · DV13 포함: "12개를 3개씩 묶으면" → 줄 수를 **묶음 수**로. 같은 12÷3인데 줄 수가
       다르다 — 문장을 읽어야 맞는다. level mix는 두 뜻을 섞어 낸다.
     · DV14 반복 뺄셈: 12−3=9, 9−3=6, 6−3=3, 3−3=0 을 단계 위젯으로 **직접 빼 가며**
       몇 번 뺐는지 센다. 나머지 레벨은 더 못 빼는 데서 멈추고 남는 수를 본다.
     · DV15 곱셈↔나눗셈: a×b=c에서 나눗셈 둘, 그리고 □÷b=q(나누어지는 수를 찾기),
       c÷□=q(나누는 수를 찾기) — 역연산으로 생각하게 한다.
     · 이야기가 있는 셋은 p.word/wordAsk/wordUnit을 함께 내서 인쇄(exam.js 문장제
       분기)에서도 이야기가 찍힌다. tex만 찍히면 뜻이 사라지고 DV2와 같아진다.
     ══════════════════════════════════════════════════════════════ */
  /* ══ 문장제 소재(2026-09-17, 원장 "문장제 소재를 다양히 하라는 거지") ══
     같은 a÷b라도 사탕·봉지 이야기만 나오면 아이는 숫자만 뽑아 나눈다. 소재가 바뀌어야
     "무엇을 몇 개씩, 무엇이 몇 개"를 문장에서 다시 읽는다. 소재마다 그것을 담는 자리(holder)가
     다르다 — 봉지·접시·상자·필통(담다), 꽃병(꽂다), 줄(놓다), 모둠(나누다), 버스(타다).
       unit   물건 단위(개·장·자루·권·송이·명)
       food   먹는 틀(똑같이 나누어 먹기 · 하루에 b개씩이면 며칠)을 쓸 수 있는가
       person 사람(학생)이라 "친구에게 나눠 주기" 틀은 안 쓰고 모둠·버스 틀만
       holders 담는 자리 목록 — {type, ko, en(복수), enOne, zh}. type은 HOLDER_FRAMES의 키 */
  const DV_ITEMS = [
    { ko:'사탕',   unit:'개',  en:'candies',  zh:'糖',   zhU:'颗', food:true,
      holders:[{ type:'box', ko:'봉지', en:'bags', enOne:'bag', zh:'袋子' }] },
    { ko:'쿠키',   unit:'개',  en:'cookies',  zh:'饼干', zhU:'块', food:true,
      holders:[{ type:'box', ko:'접시', en:'plates', enOne:'plate', zh:'盘子' }] },
    { ko:'사과',   unit:'개',  en:'apples',   zh:'苹果', zhU:'个', food:true,
      holders:[{ type:'box', ko:'바구니', en:'baskets', enOne:'basket', zh:'篮子' }] },
    { ko:'귤',     unit:'개',  en:'tangerines', zh:'橘子', zhU:'个', food:true,
      holders:[{ type:'box', ko:'상자', en:'boxes', enOne:'box', zh:'盒子' }] },
    { ko:'딸기',   unit:'개',  en:'strawberries', zh:'草莓', zhU:'个', food:true,
      holders:[{ type:'box', ko:'접시', en:'plates', enOne:'plate', zh:'盘子' }] },
    { ko:'초콜릿', unit:'개',  en:'chocolates', zh:'巧克力', zhU:'块', food:true,
      holders:[{ type:'box', ko:'상자', en:'boxes', enOne:'box', zh:'盒子' }] },
    { ko:'구슬',   unit:'개',  en:'marbles',  zh:'弹珠', zhU:'颗',
      holders:[{ type:'box', ko:'주머니', en:'pouches', enOne:'pouch', zh:'袋子' }] },
    { ko:'풍선',   unit:'개',  en:'balloons', zh:'气球', zhU:'个',
      holders:[{ type:'box', ko:'봉지', en:'bags', enOne:'bag', zh:'袋子' }] },
    { ko:'색종이', unit:'장',  en:'sheets of paper', zh:'彩纸', zhU:'张',
      holders:[{ type:'box', ko:'상자', en:'boxes', enOne:'box', zh:'盒子' }] },
    { ko:'스티커', unit:'장',  en:'stickers', zh:'贴纸', zhU:'张',
      holders:[{ type:'box', ko:'봉투', en:'envelopes', enOne:'envelope', zh:'信封' }] },
    { ko:'연필',   unit:'자루', en:'pencils', zh:'铅笔', zhU:'支',
      holders:[{ type:'box', ko:'필통', en:'pencil cases', enOne:'pencil case', zh:'文具盒' }] },
    { ko:'공책',   unit:'권',  en:'notebooks', zh:'本子', zhU:'本',
      holders:[{ type:'box', ko:'상자', en:'boxes', enOne:'box', zh:'盒子' }] },
    { ko:'꽃',     unit:'송이', en:'flowers', zh:'花',   zhU:'朵',
      holders:[{ type:'vase', ko:'꽃병', en:'vases', enOne:'vase', zh:'花瓶' }] },
    { ko:'의자',   unit:'개',  en:'chairs',   zh:'椅子', zhU:'把', noGive:true,
      holders:[{ type:'row', ko:'줄', en:'rows', enOne:'row', zh:'排' }] },
    { ko:'학생',   unit:'명',  en:'students', zh:'学生', zhU:'名', person:true,
      holders:[{ type:'team', ko:'모둠', en:'teams', enOne:'team', zh:'小组' },
               { type:'bus',  ko:'버스', en:'buses', enOne:'bus', zh:'公交车' }] }
  ];
  const DV_NAMES = [
    { ko:'지우', en:'Jiwoo',  zh:'智友' }, { ko:'하준', en:'Hajun',  zh:'河俊' },
    { ko:'소율', en:'Soyul',  zh:'素律' }, { ko:'도윤', en:'Doyun',  zh:'道允' },
    { ko:'서연', en:'Seoyeon',zh:'瑞妍' }, { ko:'유나', en:'Yuna',   zh:'由娜' }
  ];
  /* 받침 유무로 조사 고르기 — "개를"·"장을"·"자루를" */
  function dvBatchim(w){ const c = w.charCodeAt(w.length-1); return c >= 0xAC00 && c <= 0xD7A3 && ((c - 0xAC00) % 28) !== 0; }
  function dvJosa(w, withB, noB){ return w + (dvBatchim(w) ? withB : noB); }
  /* 숫자 읽기의 받침: 2·4·5·9 → 받침 없음(를), 3·6·7·8·10 → 있음(을) */
  /* 수를 읽을 때의 받침 — 1·3·6·7·8·0·10 계열은 받침 있음(과), 2·4·5·9 는 없음(와) */
  function dvNumWa(n){ const d = n % 10; return [2,4,5,9].indexOf(d) >= 0 && d !== 0 ? '와' : '과'; }
  function dvNumJosa(n, withB, noB){ return String(n) + ([2,4,5,9].indexOf(n % 10) >= 0 && n % 10 !== 0 ? noB : withB); }

  /* 풀이 사슬(인쇄 예시·따라풀기·정답지 해설용) — 답만 보여 주지 않는다(2026-09-17,
     원장 "아이들이 답만 본다고 알아? 과정을 연결하여 보여 줘야지").
       ① b씩 세기: 3, 6, 9, 12 ⇒ □(몇 번?)  — 등분이면 "한 바퀴 돌 때마다 b개",
                                             포함이면 "묶음마다 b개". 그림(array)과 짝.
       ② b × □ = a                            — 센 횟수를 곱셈으로 확인
       ③ a ÷ b = □                            — 나눗셈 식으로 마무리
     ①의 답이 곧 몫이라 세 단계의 빈칸이 모두 같은 수로 이어진다 — 그래서 '연결'이다. */
  function dvSolutionChain(a, b, q){
    const skip = [];
    for (let i = 1; i <= q; i++) skip.push(String(i * b));
    return [
      { tex: `${skip.join(',\\;')} \\Rightarrow \\square`, blank: q },
      { tex: `${b} \\times \\square = ${a}`, blank: q },
      { tex: `${a} \\div ${b} = \\square`,   blank: q }
    ];
  }

  /* ══ 문장 틀 ══ 등분(share)은 "한 명(한 자리)의 몫", 포함(group)은 "몇 명·몇 자리·며칠".
     같은 소재라도 틀이 바뀌고, 같은 틀이라도 소재가 바뀐다 — 아이가 문장을 다시 읽게.
       share 틀 → {word, ask, rowLabel(줄이 뜻하는 것: "3명"·"필통 3개"·"3줄")}
       group 틀 → {word, ask, unit(답 단위: 묶음·명·개·일·줄·모둠·대)}
     사람 틀(give·eat·friends·each·days)은 물건에만, holder 틀은 소재의 담는 자리에 맞춰. */
  const PEOPLE_SHARE = [
    { id:'give', build:(a,b,q,it,who)=>({
        word:{ ko:`${dvJosa(who.ko,'은','는')} ${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${b}명이 똑같이 나누어 가지도록 나눠 줘요.`,
               en:`${who.en} shares ${a} ${it.en} equally among ${b} children.`,
               zh:`${who.zh}把${a}${it.zhU}${it.zh}平均分给${b}个小朋友。` },
        ask:{ ko:`한 명이 몇 ${it.unit}씩 가질까요?`, en:`How many does each child get?`, zh:`每人分到几${it.zhU}？` },
        rowLabel:{ ko:`${b}명`, en:`${b} children`, zh:`${b}人` } }) },
    { id:'eat', food:true, build:(a,b,q,it,who)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${b}명이 똑같이 나누어 먹으려고 해요.`,
               en:`${b} children want to share ${a} ${it.en} equally.`,
               zh:`${b}个小朋友想把${a}${it.zhU}${it.zh}平均分着吃。` },
        ask:{ ko:`몇 ${it.unit}씩 먹어야 ${b}명이 똑같이 다 먹을 수 있을까요?`,
              en:`How many should each one eat so that all ${b} get the same?`,
              zh:`每人吃几${it.zhU}，${b}个人才能正好分完？` },
        rowLabel:{ ko:`${b}명`, en:`${b} children`, zh:`${b}人` } }) },
    { id:'friends', build:(a,b,q,it,who)=>({
        word:{ ko:`${dvJosa(who.ko,'은','는')} ${it.ko} ${a}${dvJosa(it.unit,'을','를')} 친구 ${b}명에게 똑같이 나누어 주었어요.`,
               en:`${who.en} gave ${a} ${it.en} equally to ${b} friends.`,
               zh:`${who.zh}把${a}${it.zhU}${it.zh}平均送给了${b}个朋友。` },
        ask:{ ko:`친구 한 명이 받은 ${dvJosa(it.ko,'은','는')} 몇 ${it.unit}일까요?`,
              en:`How many did each friend get?`,
              zh:`每个朋友得到几${it.zhU}？` },
        rowLabel:{ ko:`친구 ${b}명`, en:`${b} friends`, zh:`${b}个朋友` } }) }
  ];
  const PEOPLE_GROUP = [
    { id:'bundle', build:(a,b,q,it,who)=>({
        word:{ ko:`${dvJosa(who.ko,'은','는')} ${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${b}${it.unit}씩 한 묶음으로 묶어요.`,
               en:`${who.en} bundles ${a} ${it.en} into groups of ${b}.`,
               zh:`${who.zh}把${a}${it.zhU}${it.zh}每${b}${it.zhU}捆成一组。` },
        ask:{ ko:`몇 묶음이 될까요?`, en:`How many groups are there?`, zh:`能分成几组？` },
        unit:{ ko:'묶음', en:'groups', zh:'组' } }) },
    { id:'each', build:(a,b,q,it,who)=>({
        word:{ ko:`${dvJosa(who.ko,'은','는')} ${it.ko} ${a}${dvJosa(it.unit,'을','를')} 한 명에게 ${b}${it.unit}씩 나누어 주려고 해요.`,
               en:`${who.en} wants to give ${b} ${it.en} to each child, using ${a} ${it.en}.`,
               zh:`${who.zh}要把${a}${it.zhU}${it.zh}每人分${b}${it.zhU}。` },
        ask:{ ko:`몇 명에게 줄 수 있을까요?`, en:`How many children can get some?`, zh:`可以分给几个人？` },
        unit:{ ko:'명', en:'children', zh:'人' } }) },
    { id:'days', food:true, build:(a,b,q,it,who)=>({
        word:{ ko:`${dvJosa(who.ko,'은','는')} ${it.ko} ${a}${dvJosa(it.unit,'을','를')} 하루에 ${b}${it.unit}씩 먹어요.`,
               en:`${who.en} eats ${b} ${it.en} a day and has ${a} ${it.en}.`,
               zh:`${who.zh}有${a}${it.zhU}${it.zh}，每天吃${b}${it.zhU}。` },
        ask:{ ko:`며칠 동안 먹을 수 있을까요?`, en:`How many days will they last?`, zh:`可以吃几天？` },
        unit:{ ko:'일', en:'days', zh:'天' } }) }
  ];
  /* 담는 자리 틀 — type마다 동사가 다르다(담다·꽂다·놓다·나누다·타다). h = holder */
  const HOLDER_FRAMES = {
    box: {
      share:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'이','가')} ${h.ko} ${b}개에 똑같이 들어 있어요.`,
               en:`${a} ${it.en} are packed equally into ${b} ${h.en}.`,
               zh:`${a}${it.zhU}${it.zh}平均装在${b}个${h.zh}里。` },
        ask:{ ko:`${h.ko} 한 개에는 몇 ${it.unit}씩 들어 있을까요?`, en:`How many are in each ${h.enOne}?`, zh:`每个${h.zh}里有几${it.zhU}？` },
        rowLabel:{ ko:`${h.ko} ${b}개`, en:`${b} ${h.en}`, zh:`${b}个${h.zh}` } }),
      group:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${h.ko} 한 개에 ${b}${it.unit}씩 담으려고 해요.`,
               en:`We pack ${a} ${it.en}, ${b} to a ${h.enOne}.`,
               zh:`把${a}${it.zhU}${it.zh}每${b}${it.zhU}装一个${h.zh}。` },
        ask:{ ko:`${dvJosa(h.ko,'은','는')} 몇 개 필요할까요?`, en:`How many ${h.en} do we need?`, zh:`需要几个${h.zh}？` },
        unit:{ ko:'개', en:h.en, zh:'个' } })
    },
    vase: {
      share:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${h.ko} ${b}개에 똑같이 나누어 꽂아요.`,
               en:`${a} ${it.en} are put equally into ${b} ${h.en}.`,
               zh:`把${a}${it.zhU}${it.zh}平均插在${b}个${h.zh}里。` },
        ask:{ ko:`${h.ko} 한 개에 몇 ${it.unit}씩 꽂을까요?`, en:`How many go in each ${h.enOne}?`, zh:`每个${h.zh}插几${it.zhU}？` },
        rowLabel:{ ko:`${h.ko} ${b}개`, en:`${b} ${h.en}`, zh:`${b}个${h.zh}` } }),
      group:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${h.ko} 한 개에 ${b}${it.unit}씩 꽂으려고 해요.`,
               en:`We put ${b} ${it.en} in each ${h.enOne}, using ${a} ${it.en}.`,
               zh:`把${a}${it.zhU}${it.zh}每${b}${it.zhU}插一个${h.zh}。` },
        ask:{ ko:`${dvJosa(h.ko,'은','는')} 몇 개 필요할까요?`, en:`How many ${h.en} do we need?`, zh:`需要几个${h.zh}？` },
        unit:{ ko:'개', en:h.en, zh:'个' } })
    },
    row: {
      share:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} ${b}줄로 똑같이 놓으려고 해요.`,
               en:`${a} ${it.en} are set out in ${b} equal rows.`,
               zh:`把${a}${it.zhU}${it.zh}平均摆成${b}排。` },
        ask:{ ko:`한 줄에 몇 ${it.unit}씩 놓을까요?`, en:`How many are in each row?`, zh:`每排摆几${it.zhU}？` },
        rowLabel:{ ko:`${b}줄`, en:`${b} rows`, zh:`${b}排` } }),
      group:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}${dvJosa(it.unit,'을','를')} 한 줄에 ${b}${it.unit}씩 놓으려고 해요.`,
               en:`${a} ${it.en} are set out with ${b} in each row.`,
               zh:`把${a}${it.zhU}${it.zh}每排摆${b}${it.zhU}。` },
        ask:{ ko:`몇 줄이 될까요?`, en:`How many rows are there?`, zh:`能摆几排？` },
        unit:{ ko:'줄', en:'rows', zh:'排' } })
    },
    team: {
      share:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}명을 ${b}모둠으로 똑같이 나누려고 해요.`,
               en:`${a} ${it.en} are divided equally into ${b} teams.`,
               zh:`把${a}名${it.zh}平均分成${b}个小组。` },
        ask:{ ko:`한 모둠은 몇 명일까요?`, en:`How many are in each team?`, zh:`每个小组有几名？` },
        rowLabel:{ ko:`${b}모둠`, en:`${b} teams`, zh:`${b}个小组` } }),
      group:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}명을 ${b}명씩 한 모둠으로 만들려고 해요.`,
               en:`${a} ${it.en} are put into teams of ${b}.`,
               zh:`把${a}名${it.zh}每${b}名分成一个小组。` },
        ask:{ ko:`모둠이 몇 개 될까요?`, en:`How many teams are there?`, zh:`能分成几个小组？` },
        unit:{ ko:'모둠', en:'teams', zh:'个小组' } })
    },
    bus: {
      share:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}명이 버스 ${b}대에 똑같이 나누어 타요.`,
               en:`${a} ${it.en} ride in ${b} buses, the same number in each.`,
               zh:`${a}名${it.zh}平均坐${b}辆公交车。` },
        ask:{ ko:`버스 한 대에 몇 명씩 탈까요?`, en:`How many ride in each bus?`, zh:`每辆车坐几名？` },
        rowLabel:{ ko:`버스 ${b}대`, en:`${b} buses`, zh:`${b}辆车` } }),
      group:(a,b,q,it,h)=>({
        word:{ ko:`${it.ko} ${a}명이 버스 한 대에 ${b}명씩 타려고 해요.`,
               en:`${a} ${it.en} ride buses, ${b} to a bus.`,
               zh:`${a}名${it.zh}每${b}名坐一辆公交车。` },
        ask:{ ko:`버스는 몇 대 필요할까요?`, en:`How many buses are needed?`, zh:`需要几辆车？` },
        unit:{ ko:'대', en:'buses', zh:'辆' } })
    }
  };
  /* 틀 고르기 — 사람 틀(물건만, 먹는 틀은 food만)과 담는 자리 틀을 한 통에 넣고 하나를 뽑는다.
     학생(person)은 담는 자리 틀만, 의자(noGive)는 나눠 주기·묶기 틀을 뺀다(의자를 묶지는 않는다). */
  function dvBuild(rng, kind, a, b, q, it, who){
    const cands = [];
    const people = kind === 'share' ? PEOPLE_SHARE : PEOPLE_GROUP;
    if(!it.person) people.forEach(f => { if((!f.food || it.food) && !(it.noGive && (f.id==='give'||f.id==='friends'||f.id==='each'||f.id==='bundle'))) cands.push(() => f.build(a, b, q, it, who)); });
    (it.holders || []).forEach(h => { const fr = HOLDER_FRAMES[h.type]; if(fr) cands.push(() => fr[kind](a, b, q, it, h)); });
    return pick(rng, cands)();
  }
  function dvPrompt(word, ask){
    return { ko: word.ko + ' ' + ask.ko, en: word.en + ' ' + ask.en, zh: word.zh + ask.zh };
  }

  /* ── DV12 — 똑같이 나누기(등분) ──────────────────────────── */
  function dvShareProblem(rng, b, q, item, who){
    const a = b * q;
    const f = dvBuild(rng, 'share', a, b, q, item, who);
    return {
      prompt: dvPrompt(f.word, f.ask),
      word: f.word, wordAsk: f.ask,
      wordUnit: { ko: item.unit, en: item.en, zh: item.zhU },
      tex: `${a} \\div ${b} = \\square`,
      answer: q, answerType: 'number',
      widget: 'array', array: { n: a, rows: b },   /* b명(b개 자리) = b줄 → 한 줄이 한 몫 */
      meaning: 'share',
      picCap: { ko: `${f.rowLabel.ko} → ${b}줄 · 한 줄이 한 몫(${q}${item.unit})`,
                en: `${f.rowLabel.en} → ${b} rows · one row = one share (${q})`,
                zh: `${f.rowLabel.zh}→${b}行 · 一行是一份（${q}${item.zhU}）` },
      solution: dvSolutionChain(a, b, q)
    };
  }
  NM_TGEN['dv12_share'] = function (params, rng) {
    const hi  = !!(params && params.hi);
    const big = !!(params && params.big);
    const item = pick(rng, DV_ITEMS), who = pick(rng, DV_NAMES);
    if (big) {                       /* 몫이 두 자리 — 배열 위젯이 60칸까지라 b·q ≤ 60 */
      const b = R(rng, 2, 4), q = R(rng, 10, 15);
      return dvShareProblem(rng, b, q, item, who);
    }
    const b = R(rng, 2, hi ? 9 : 5), q = R(rng, 2, 9);
    return dvShareProblem(rng, b, q, item, who);
  };

  /* ── DV13 — 묶어서 나누기(포함) ──────────────────────────── */
  function dvGroupProblem(rng, b, q, item, who){
    const a = b * q;
    const f = dvBuild(rng, 'group', a, b, q, item, who);
    return {
      prompt: dvPrompt(f.word, f.ask),
      word: f.word, wordAsk: f.ask,
      wordUnit: f.unit,
      tex: `${a} \\div ${b} = \\square`,
      answer: q, answerType: 'number',
      widget: 'array', array: { n: a, rows: q },   /* q줄 = q묶음 → 한 줄이 한 묶음(b개) */
      meaning: 'group',
      picCap: { ko: `${b}${item.unit}씩 → ${q}${f.unit.ko}`,
                en: `groups of ${b} → ${q} ${f.unit.en}`,
                zh: `每${b}${item.zhU}一组→${q}${f.unit.zh}` },
      solution: dvSolutionChain(a, b, q)
    };
  }
  NM_TGEN['dv13_group'] = function (params, rng) {
    const hi  = !!(params && params.hi);
    const mix = !!(params && params.mix);
    const item = pick(rng, DV_ITEMS), who = pick(rng, DV_NAMES);
    const b = R(rng, 2, (hi || mix) ? 9 : 5), q = R(rng, 2, 9);
    /* mix — 같은 a÷b인데 어떤 때는 "몇 명에게 몇 개씩"이고 어떤 때는 "몇 개씩 몇 묶음"이다.
       배열의 줄 수(사람 수 vs 묶음 수)가 달라지므로 문장을 읽지 않으면 틀린다. */
    if (mix && R(rng, 0, 1) === 0) return dvShareProblem(rng, b, q, item, who);
    return dvGroupProblem(rng, b, q, item, who);
  };

  /* ── DV17 — 곱셈식에서 나눗셈의 몫 찾기(2026-09-19, 원장이 준 교과서 지면) ──
     `2 × □ = 10 ⇔ 10 ÷ 2 = □`(곱하는 수 찾기) · `□ × 5 = 15 ⇔ 15 ÷ 5 = □`(곱해지는 수 찾기).
     같은 답을 두 식으로 보여 주는 것이 문항의 전부라, 두 식을 나란히 쓰고 빈칸은 하나로 잇는다. */
  NM_TGEN['dv17_quotFromMul'] = function (params, rng) {
    const mode = (params && params.mode) || 'times';      /* times = 곱하는 수, timesed = 곱해지는 수 */
    const hi   = !!(params && params.hi);
    const a = R(rng, 2, hi ? 9 : 5), q = R(rng, 2, 9), c = a * q;
    const mulTex = mode === 'times' ? `${a} \\times \\square = ${c}` : `\\square \\times ${a} = ${c}`;
    const divTex = `${c} \\div ${a} = \\square`;
    const what = mode === 'times'
      ? { ko: '곱하는 수', en: 'the number being multiplied by', zh: '乘数' }
      : { ko: '곱해지는 수', en: 'the number being multiplied', zh: '被乘数' };
    return {
      prompt: {
        ko: `곱셈식에서 ${what.ko}를 찾아 나눗셈의 몫을 구해요. ${mode === 'times' ? `${a} × □ = ${c}` : `□ × ${a} = ${c}`}`,
        en: `Find ${what.en} in the multiplication, and you have the quotient. ${mode === 'times' ? `${a} × □ = ${c}` : `□ × ${a} = ${c}`}`,
        zh: `在乘法算式里找${what.zh}，就是除法的商。${mode === 'times' ? `${a}×□=${c}` : `□×${a}=${c}`}`
      },
      tex: `${mulTex} \\;\\Leftrightarrow\\; ${divTex}`,
      answer: q, answerType: 'number', widget: 'numpad',
      sameBlank: true,              /* 두 식의 빈칸이 같은 수 — 예시에서 둘 다 채운다 */
      solution: [
        { tex: mulTex, blank: q },
        { tex: divTex, blank: q }
      ]
    };
  };

  /* ── DV18 — 나머지가 있는 나눗셈, 나머지 크기별(교과서 "나머지가 1인/3인/2인 나눗셈") ──
     묶음 그림(배열)으로 "11개를 2개씩 묶으면 5묶음 1개가 남아요"를 눈으로 보게 하고,
     답은 몫과 나머지 두 칸. r 값을 고정해 한 회차가 한 가지 나머지만 다루게 한다. */
  NM_TGEN['dv18_remFixed'] = function (params, rng) {
    const want = (params && params.r) || 0;               /* 0 = 아무 나머지 */
    const twoDigitQ = !!(params && params.q2);            /* 몫이 두 자리 */
    let b, q, r;
    if (want) {
      b = R(rng, want + 1, 9);                            /* 나머지는 나누는 수보다 작아야 한다 */
      r = want;
    } else {
      b = R(rng, 2, 9);
      r = R(rng, 1, b - 1);
    }
    q = twoDigitQ ? R(rng, 10, 19) : R(rng, 2, 9);
    if (!twoDigitQ && b * q + r > 60) q = Math.max(2, Math.floor((60 - r) / b));   /* 그림으로 보여 줄 만한 크기로 */
    const a = b * q + r;
    const item = pick(rng, DV_ITEMS.filter(function(it){ return !it.person; }));   /* 사람을 "묶지"는 않는다 */
    const word = {
      ko: `${item.ko} ${a}${dvJosa(item.unit,'을','를')} ${b}${item.unit}씩 묶어요.`,
      en: `We bundle ${a} ${item.en} into groups of ${b}.`,
      zh: `把${a}${item.zhU}${item.zh}每${b}${item.zhU}分成一组。`
    };
    const ask = {
      ko: `몇 묶음이 되고 몇 ${dvJosa(item.unit,'이','가')} 남을까요?`,
      en: `How many groups, and how many are left over?`,
      zh: `能分成几组？还剩几${item.zhU}？`
    };
    return {
      prompt: { ko: word.ko + ' ' + ask.ko, en: word.en + ' ' + ask.en, zh: word.zh + ask.zh },
      word, wordAsk: ask,
      tex: `${a} \\div ${b} = \\square \\cdots \\square`,
      answer: [q, r], answerType: 'number',
      /* 배열 위젯은 60칸까지 — 그보다 크면(몫이 두 자리) 숫자판으로 */
      widget: a <= 60 ? 'array' : 'numpad',
      array: a <= 60 ? { n: a, rows: q } : undefined,
      answerNote: { ko: `몫 ${q}, 나머지 ${r}`, en: `quotient ${q}, remainder ${r}`, zh: `商${q}，余${r}` },
      solution: [
        { tex: `${b} \\times \\square = ${b * q}`, blank: q },
        { tex: `${a} - ${b * q} = \\square`, blank: r },
        { tex: `${a} \\div ${b} = \\square \\cdots \\square`, blank: [q, r] }
      ]
    };
  };

  /* ── DV19 — 세로 나눗셈(2026-09-19, 교과서 "몫이 한/두 자리, 나머지가 2인 (두 자리)÷(한 자리)") ──
     3)17 처럼 나눗셈 상자를 그리고, 몫을 자리에 맞춰 쓰게 한다. 렌더는 exam.js divBoxHtml. */
  NM_TGEN['dv19_longDiv'] = function (params, rng) {
    const rem   = !!(params && params.rem);
    const q2    = !!(params && params.q2);      /* 몫이 두 자리 */
    const d3    = !!(params && params.d3);      /* 세 자리 ÷ 한 자리 */
    /* 레벨이 겹치지 않게 — L3·L4(몫 두 자리)는 나누어지는 수가 두 자리,
       세 자리는 L5 전용이다(2026-09-19). 나누는 수가 크면 두 자리 몫의 폭이
       좁아지므로(9면 10~11뿐) q2 레벨은 2~7에서 고른다. */
    const b = d3 ? R(rng, 2, 9) : (q2 ? R(rng, 2, 7) : R(rng, 2, 9));
    const r = rem ? R(rng, 1, b - 1) : 0;
    const q = d3 ? R(rng, 100, 999 / b | 0)
                 : (q2 ? R(rng, 10, ((99 - r) / b) | 0) : R(rng, 2, 9));
    const a = b * q + r;
    /* 자리별 계산 — 나누어지는 수의 자리를 왼쪽부터 내려 가며(몫의 자리가 서는 곳만 단계로 남긴다) */
    const as = String(a);
    const steps = [];
    let cur = 0;
    for (let i = 0; i < as.length; i++) {
      cur = cur * 10 + +as[i];
      if (cur < b && steps.length === 0) continue;     /* 아직 몫이 서지 않는 자리는 건너뛴다 */
      const qi = Math.floor(cur / b);
      /* 자리별 단계는 "몫을 몇 세우나"를 묻는 것이지 나눗셈의 답이 아니다 — 전에는
         `9 \div 6 = \square`(답 1) 이라 **등식으로 읽으면 거짓**이었다(2026-09-20 점검).
         나머지를 함께 적어 참인 식으로 만든다: `9 \div 6 = 1 \cdots 3`. */
      const ri = cur - qi * b;
      steps.push({ tex: ri ? `${cur} \\div ${b} = \\square \\cdots ${ri}`
                           : `${cur} \\div ${b} = \\square`, blank: qi });
      cur = ri;
    }
    /* 몫이 한 자리면 자리별 단계가 하나뿐이라 마지막 줄과 똑같아진다(2026-09-19) —
       그 자리는 "몇 배 하면 되는가"를 묻는 곱셈 줄로 바꿔 준다. */
    if (steps.length <= 1) {
      steps.length = 0;
      steps.push({ tex: `${b} \\times \\square = ${a - r}`, blank: q });
    }
    steps.push({ tex: rem ? `${a} \\div ${b} = \\square \\cdots \\square` : `${a} \\div ${b} = \\square`,
                 blank: rem ? [q, r] : q });
    return {
      prompt: {
        ko: `${a} ÷ ${b}을 세로셈으로 계산해요. 몫은 자리에 맞춰 쓰고${rem ? ', 나머지도 써요' : ''}.`,
        en: `Work out ${a} ÷ ${b} in the long-division box. Line the quotient up by place${rem ? ', and write the remainder' : ''}.`,
        zh: `用竖式计算${a}÷${b}。商要对齐数位${rem ? '，并写出余数' : ''}。`
      },
      tex: rem ? `${a} \\div ${b} = \\square \\cdots \\square` : `${a} \\div ${b} = \\square`,
      answer: rem ? [q, r] : q,
      answerType: 'steps', widget: 'steps', steps,
      divBox: { a, b, q, r },        /* 인쇄용 세로 나눗셈 상자 */
      solution: steps
    };
  };

  /* ── DV20 — 약수와 배수(2026-09-19, 원장 "약수, 배수 이런 것들도 세분화") ──
     한 덩어리였던 DV7(약수 개수·최대공약수·최소공배수)을 아이가 밟는 순서대로 쪼갠다:
     약수 모두 쓰기 → 배수 차례로 쓰기 → 공약수 → 최대공약수 → 공배수 → 최소공배수.
     답이 여러 개인 레벨은 쉼표로 받는다(answer 배열). */
  function dvFactorsOf(n){ const f=[]; for(let i=1;i<=n;i++) if(n%i===0) f.push(i); return f; }
  function dvGcd(x,y){ while(y){ const t=x%y; x=y; y=t; } return x; }
  NM_TGEN['dv20_factorMultiple'] = function (params, rng) {
    const mode = (params && params.mode) || 'factors';
    if (mode === 'factors') {                       /* 한 수의 약수 모두 */
      /* 약수가 일곱 개 이상인 수(24·30·36·40·48…)는 인쇄 칸에서 줄을 넘어간다 —
         여섯 개 이하만 쓰고, 대신 수를 넉넉히 둬 스무 문항이 겹치지 않게 한다. */
      const n = pick(rng, [10,12,14,15,16,18,20,21,22,25,26,27,28,32,33,34,35,38,39,
                           44,45,46,49,50,51,52,55,57,58,62,63,65,68,69,75,76,77,82,
                           85,86,87,91,92,93,94,95,98,99]);
      const f = dvFactorsOf(n);
      return {
        prompt: { ko: `${n}의 약수를 모두 쓰세요.`, en: `Write every factor of ${n}.`, zh: `写出${n}的所有因数。` },
        tex: `${n}\\text{의 약수} = ${f.map(function(){ return '\\square'; }).join(',\\,')}`,
        answer: f, answerType: 'number', widget: 'numpad',
        /* 2026-09-20: 마지막 줄이 `1,\,3,\,5,\,15` 처럼 답을 그냥 늘어놓고 blank 가 없었다.
           다칸 넘패드로 받는 답과 모양이 어긋나고, 해설로서도 답을 보여 주기만 했다.
           문항식과 같은 빈칸 모양으로 되돌려 놓는다. */
        solution: [{ tex: `1 \\times ${n} = ${n}${f.length>2?',\\;'+f[1]+' \\times '+(n/f[1])+' = '+n:''}` },
                   { tex: `${n}\\text{의 약수} = ${f.map(function(){ return '\\square'; }).join(',\\,')}`, blank: f }]
      };
    }
    if (mode === 'multiples') {                      /* 배수를 차례로 */
      /* 2~25의 배수를 4~6개. 같은 수의 배수는 칸 수만 달라도 아이에게 같은 문제로 보여(C17 2주차 「5의 배수」 두 번)
         수(n)로만 겹침을 가린다 — 그래서 수를 2~25로 넓혀 스무 문항이 겹치지 않게 한다(2026-11-16). */
      const n = R(rng, 2, 25), k = R(rng, 4, 6);
      const ms = []; for (let i=1;i<=k;i++) ms.push(n*i);
      return {
        prompt: { ko: `${n}의 배수를 작은 것부터 ${k}개 쓰세요.`, en: `Write the first ${k} multiples of ${n}.`, zh: `从小到大写出${n}的前${k}个倍数。` },
        tex: `${n}\\text{의 배수} = ${ms.map(function(){ return '\\square'; }).join(',\\,')}`,
        answer: ms, answerType: 'number', widget: 'numpad', __uniqueKey: 'dv20-multiples:' + n,
        solution: [{ tex: `${n} \\times 1,\\, ${n} \\times 2,\\, \\ldots` },
                   { tex: `${n}\\text{의 배수} = ${ms.map(function(){ return '\\square'; }).join(',\\,')}`, blank: ms }]
      };
    }
    /* 공약수·최대공약수·공배수·최소공배수 */
    /* 서로소(공약수가 1뿐)·너무 큰 최소공배수는 다시 뽑는다 — 보여 줄 것이 없거나 아이에게 버겁다 */
    let a, b, g, l, tries = 0;
    do {
      a = R(rng, 4, 24); b = R(rng, 4, 24);
      g = dvGcd(a, b); l = a * b / g;
    } while (tries++ < 40 && (a === b || (/^(common|gcd)$/.test(mode) && g < 2) || (/Mul|lcm/.test(mode) && l > 60)));
    if (mode === 'common') {                         /* 공약수 모두 */
      const cf = dvFactorsOf(g);
      return {
        prompt: { ko: `${a}${dvNumWa(a)} ${b}의 공약수를 모두 쓰세요.`, en: `Write every common factor of ${a} and ${b}.`, zh: `写出${a}和${b}的所有公因数。` },
        tex: `${a},\\, ${b}\\text{의 공약수} = ${cf.map(function(){ return '\\square'; }).join(',\\,')}`,
        answer: cf, answerType: 'number', widget: 'numpad',
        solution: [{ tex: `${a}: ${dvFactorsOf(a).join(',\\,')}` },
                   { tex: `${b}: ${dvFactorsOf(b).join(',\\,')}` },
                   { tex: `\\text{공약수} = ${cf.map(function(){ return '\\square'; }).join(',\\,')}`, blank: cf }]
      };
    }
    if (mode === 'gcd') {
      return {
        prompt: { ko: `${a}${dvNumWa(a)} ${b}의 최대공약수는?`, en: `What is the greatest common factor of ${a} and ${b}?`, zh: `${a}和${b}的最大公因数是多少？` },
        tex: `${a},\\, ${b}\\text{의 최대공약수} = \\square`,
        answer: g, answerType: 'number', widget: 'numpad',
        solution: [{ tex: `${a}: ${dvFactorsOf(a).join(',\\,')}` },
                   { tex: `${b}: ${dvFactorsOf(b).join(',\\,')}` },
                   { tex: `\\text{가장 큰 공약수} = \\square`, blank: g }]
      };
    }
    if (mode === 'commonMul') {                      /* 공배수 3개 */
      const cm = [l, l*2, l*3];
      return {
        prompt: { ko: `${a}${dvNumWa(a)} ${b}의 공배수를 작은 것부터 3개 쓰세요.`, en: `Write the first three common multiples of ${a} and ${b}.`, zh: `从小到大写出${a}和${b}的前三个公倍数。` },
        /* 두 수는 문제에 이미 표시되어 있어 답 줄에서 반복하지 않는다. 세 칸이 한 줄에 안정적으로 놓이도록 짧게 쓴다. */
        tex: `\\text{공배수} = ${cm.map(function(){ return '\\square'; }).join(',\\,')}`,
        answer: cm, answerType: 'number', widget: 'numpad',
        /* 화면에 보이는 두 수의 순서를 바꿔도 같은 공배수 문제이므로 정렬한 쌍으로 중복을 판별한다. */
        __uniqueKey: `dv20-commonMul:${Math.min(a,b)}:${Math.max(a,b)}`,
        solution: [{ tex: `\\text{최소공배수} = ${l}` },
                   { tex: `\\text{공배수} = ${cm.map(function(){ return '\\square'; }).join(',\\,')}`, blank: cm }]
      };
    }
    return {                                          /* lcm */
      prompt: { ko: `${a}${dvNumWa(a)} ${b}의 최소공배수는?`, en: `What is the least common multiple of ${a} and ${b}?`, zh: `${a}和${b}的最小公倍数是多少？` },
      tex: `${a},\\, ${b}\\text{의 최소공배수} = \\square`,
      answer: l, answerType: 'number', widget: 'numpad',
      solution: [{ tex: `${a},\\,${b}\\text{의 최대공약수} = ${g}` },
                 { tex: `${a} \\times ${b} \\div ${g} = \\square`, blank: l }]
    };
  };

  /* ── DV14 — 같은 수를 빼서 나누기(반복 뺄셈) ─────────────── */
  NM_TGEN['dv14_repsub'] = function (params, rng) {
    const rem = !!(params && params.rem);
    const b = R(rng, 2, 9);
    const q = R(rng, 2, 5);                 /* 단계가 여섯을 넘지 않게 */
    const r = rem ? R(rng, 1, b - 1) : 0;
    const a = b * q + r;
    const steps = [];
    let cur = a;
    for (let i = 0; i < q; i++) { steps.push({ tex: `${cur} - ${b} = \\square`, blank: cur - b }); cur -= b; }
    steps.push({ tex: rem ? `${a} \\div ${b} = \\square \\cdots ${r}` : `${a} \\div ${b} = \\square`, blank: q });
    const word = {
      ko: rem ? `${a}에서 ${dvNumJosa(b,'을','를')} 계속 빼요. 더 뺄 수 없을 때까지 빼요.`
              : `${a}에서 ${dvNumJosa(b,'을','를')} 0이 될 때까지 계속 빼요.`,
      en: rem ? `Keep subtracting ${b} from ${a} until you can't subtract any more.`
              : `Keep subtracting ${b} from ${a} until you reach 0.`,
      zh: rem ? `从${a}里一直减${b}，减到不能再减为止。` : `从${a}里一直减${b}，直到变成0。`
    };
    const ask = {
      ko: rem ? `몇 번 뺄 수 있고, 몇이 남을까요? 뺄셈을 차례로 써 보세요.`
              : `몇 번 빼면 0이 될까요? 뺄셈을 차례로 써 보세요.`,
      en: rem ? `How many times can you subtract, and what is left? Write each subtraction.`
              : `How many times until 0? Write each subtraction.`,
      zh: rem ? `能减几次？还剩几？把每一步减法写出来。` : `减几次会变成0？把每一步减法写出来。`
    };
    return {
      prompt: { ko: word.ko + ' ' + ask.ko, en: word.en + ' ' + ask.en, zh: word.zh + ask.zh },
      word, wordAsk: ask,
      wordUnit: { ko: '번', en: 'times', zh: '次' },
      tex: rem ? `${a} \\div ${b} = \\square \\cdots ${r}` : `${a} \\div ${b} = \\square`,
      answer: q, answerType: 'steps',
      widget: 'steps', steps,
      meaning: 'repsub'
    };
  };

  /* ── DV15 — 곱셈으로 나눗셈(곱셈↔나눗셈의 관계) ──────────── */
  NM_TGEN['dv15_family'] = function (params, rng) {
    const mode = (params && params.mode) || 'facts';
    const a = R(rng, 2, 9), b = R(rng, 2, 9), c = a * b;
    if (mode === 'dividend') {
      /* □ ÷ b = a — 나누어지는 수를 찾는다: b×a로 되돌린다 */
      return {
        prompt: { ko: `□ ÷ ${b} = ${a}의 □는 얼마일까요? 곱셈으로 되돌려 봐요.`,
                  en: `□ ÷ ${b} = ${a}. Find □ by multiplying back.`,
                  zh: `□÷${b}=${a}，□是几？用乘法倒推。` },
        tex: `\\square \\div ${b} = ${a}`,
        answer: c, answerType: 'steps', widget: 'steps',
        steps: [ { tex: `${b} \\times ${a} = \\square`, blank: c } ],
        solution: [ { tex: `${b} \\times ${a} = \\square`, blank: c } ]
      };
    }
    if (mode === 'divisor') {
      return {
        prompt: { ko: `${c} ÷ □ = ${a}의 □는 얼마일까요? □×${a}=${c}로 생각해요.`,
                  en: `${c} ÷ □ = ${a}. Think □ × ${a} = ${c}.`,
                  zh: `${c}÷□=${a}，□是几？想成□×${a}=${c}。` },
        tex: `${c} \\div \\square = ${a}`,
        answer: b, answerType: 'steps', widget: 'steps',
        steps: [ { tex: `\\square \\times ${a} = ${c}`, blank: b } ],
        solution: [ { tex: `\\square \\times ${a} = ${c}`, blank: b } ]
      };
    }
    /* facts — 곱셈 하나에서 나눗셈 두 개 */
    return {
      prompt: { ko: `${a} × ${b} = ${c}에서 나눗셈 식 두 개를 만들어요.`,
                en: `From ${a} × ${b} = ${c}, write the two division facts.`,
                zh: `由${a}×${b}=${c}写出两个除法算式。` },
      tex: `${a} \\times ${b} = ${c} \\;\\Rightarrow\\; ${c} \\div ${b} = \\square`,
      answer: a, answerType: 'steps', widget: 'steps',
      steps: [
        { tex: `${c} \\div ${a} = \\square`, blank: b },
        { tex: `${c} \\div ${b} = \\square`, blank: a }
      ],
      solution: [
        { tex: `${c} \\div ${a} = \\square`, blank: b },
        { tex: `${c} \\div ${b} = \\square`, blank: a }
      ]
    };
  };

})();

/* ── DV5 종합 레벨 — 곱셈·나눗셈 섞기(2026-10-05, 기적 69단계 "곱셈과 나눗셈 종합") ──
   params.mixFrom = [['AD1',1],['SB1',1]] 처럼 적으면 문항마다 그중 하나의 생성기(그 레벨의 params)를 부른다.
   새 계산을 만들지 않고 이미 검증된 생성기를 섞는다 — 기적의 계산법 "종합" 단계는 **연산을 보고 고르는** 연습이다. */
(function(){
  const base = window.NM_TGEN['dv5_div2d'];
  window.NM_TGEN['dv5_div2d'] = function(params, rng){
    const from = params && params.mixFrom;
    if(!from || !from.length) return base(params, rng);
    const [t, lv] = from[Math.floor(rng() * from.length)];
    const th = (window.NM_THREADS || {})[t];
    const L = th && (th.levels || []).find(l => l.id === lv);
    if(!th || !L || !window.NM_TGEN[th.gen]) return base({}, rng);
    const p = window.NM_TGEN[th.gen](L.params || {}, rng);
    p.mixedFrom = t + '@' + lv;
    return p;
  };
})();
