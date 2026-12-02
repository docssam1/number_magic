/* Numbers of Magic — 유닛 C-21: 분수 덧뺄셈 · 동분모 (중급 E 챕터4) */
(function(){
'use strict';
window.NM_UNITS = window.NM_UNITS || {};

window.NM_UNITS['C-21'] = {
  id:'C-21', tier:'intermediate', level:'C', order:21,
  generator:'ml_frac_same',
  title:{ ko:'분모가 같은 분수의 덧셈과 뺄셈', en:'Fractions: Same Denominator', zh:'分数加减法(同分母)' },
  subtitle:{ ko:'분모가 같으면 분자끼리만! 2/7 + 3/7 = 5/7', en:'Same denominator? Just add the numerators! 2/7 + 3/7 = 5/7', zh:'分母相同就只加分子！2/7 + 3/7 = 5/7' },
  icon:'📏',

  practice:{
    generator:'ml_frac_same', level:'practice', count:5,
    params:{ op:'add' },
    intro:{
      ko:'분모가 같은 분수의 덧셈이야. 같은 전체를 똑같이 나눈 조각을 더해 보자. 분자끼리 더하고 분모는 그대로 두면 돼.',
      en:"Adding fractions with the same denominator. Add the numerators and keep the denominator. The equal parts come from the same whole.",
      zh:'同分母分数加法。分子相加，分母不变。'
    }
  },

  discover: {
    "story": {
      "hook": {
        "ko": "어제 3타수 2안타, 오늘 4타수 3안타. 이틀 평균 타율은 2/3 + 3/4을 반으로 나눈 값일까요?",
        "en": "Two hits in three at-bats yesterday, three in four today. Is the two-day average just half of 2/3 + 3/4?",
        "zh": "昨天3打数2安打，今天4打数3安打。两天的平均打击率是2/3 + 3/4的一半吗？"
      },
      "history": {
        "ko": "아니에요. 이틀 동안 타석은 3+4=7번, 안타는 2+3=5개니까 5/7예요. 분수를 더할 때 분모끼리 분자끼리 더하면 안 되지만, 타율은 원래 그렇게 세는 수라서 다르게 계산해야 해요. 분수는 무엇을 몇 등분한 것인지 먼저 확인하는 게 언제나 첫걸음이에요.",
        "en": "No. Over the two days there were 3+4 = 7 at-bats and 2+3 = 5 hits, so the average is 5/7. You never add fractions by adding tops and bottoms — but a batting average counts that way by definition, so it needs its own arithmetic. Always start by asking what is being divided into how many parts.",
        "zh": "不是。两天一共3+4=7次打数、2+3=5次安打，所以是5/7。加分数时绝不能分子加分子、分母加分母——但打击率本来就是那样统计的，所以要另外算。先弄清楚是把什么分成了几份，永远是第一步。"
      }
    },
    "title": {
      "ko": "누미의 마법 노트",
      "en": "Numi's Magic Note",
      "zh": "努米的魔法笔记"
    },
    "stages": [
      {
        "tag": {
          "ko": "① 분모와 분자를 알아봐요",
          "en": "1) Denominator and numerator",
          "zh": "① 认识分母和分子"
        },
        "head": {
          "ko": "2/7은 7등분한 것 중 2부분이에요",
          "en": "2/7 means 2 of 7 equal parts",
          "zh": "2/7表示7等份中的2份"
        },
        "desc": {
          "ko": "전체를 똑같이 <b>7부분</b>으로 나누고 그중 <b>2부분</b>을 색칠했어요. 이를 2/7라고 쓰고, 7분의 2라고 읽어요. 분모 7은 전체를 똑같이 나눈 부분의 수이고, 분자 2는 그중 나타낸 부분의 수예요.",
          "en": "Divide one whole into <b>7 equal parts</b> and shade <b>2</b>. This is 2/7, read two sevenths. The denominator 7 tells how many equal parts make the whole; the numerator 2 tells how many are represented.",
          "zh": "把一个整体平均分成<b>7份</b>，涂出其中<b>2份</b>，写作2/7，读作七分之二。分母7表示平均分的份数，分子2表示其中表示的份数。"
        },
        "mathSteps": [],
        "result": null,
        "book": {
          "ko": "전체의 크기가 같다면, 똑같이 나눈 부분이 많을수록 한 부분의 크기는 작아져요.",
          "en": "For wholes of the same size, dividing into more equal parts makes each part smaller.",
          "zh": "同样大小的整体，平均分成的份数越多，每一份就越小。"
        },
        "figure": {
          "kind": "fractionBars",
          "den": 7,
          "rows": [
            {
              "parts": 2,
              "label": "2/7"
            },
            {
              "den": 4,
              "parts": 1,
              "label": "1/4",
              "tone": "gold"
            },
            {
              "den": 7,
              "parts": 1,
              "label": "1/7",
              "tone": "gold"
            }
          ],
          "caption": {
            "ko": "맨 위 막대는 7부분 중 2부분을 색칠했어요. 아래 두 막대의 전체 길이도 같아요. 4등분한 한 부분과 7등분한 한 부분의 크기를 비교해 보세요.",
            "en": "The top bar shows 2 of 7 equal parts. The two bars below have the same whole length, too. Compare one quarter with one seventh.",
            "zh": "最上面的长条涂出7等份中的2份。下面两根长条的整体长度也相同。比较四分之一和七分之一的大小。"
          }
        }
      },
      {
        "tag": {
          "ko": "② 같은 크기면 개수만 더해요",
          "en": "2) Same size → just add counts",
          "zh": "② 大小相同→只加个数"
        },
        "head": {
          "ko": "\\dfrac27+\\dfrac37=\\dfrac57",
          "en": "\\dfrac27+\\dfrac37=\\dfrac57",
          "zh": "\\dfrac27+\\dfrac37=\\dfrac57"
        },
        "desc": {
          "ko": "같은 전체를 7등분한 조각은 크기가 같아요. 2부분과 3부분을 모으면 5부분이므로 2/7+3/7=5/7이에요. 전체를 나눈 방법은 바뀌지 않았으므로 분모 7은 그대로 두어요.",
          "en": "Parts from the same whole divided into sevenths have the same size. Joining 2 and 3 parts gives 5: 2/7+3/7=5/7. The partition stays the same, so the denominator remains 7.",
          "zh": "同样的整体分成七等份，每份大小相同。2份加3份是5份，所以2/7+3/7=5/7。分法没有改变，分母仍是7。"
        },
        "mathSteps": [
          "\\dfrac{2}{7} + \\dfrac{3}{7}",
          "= \\dfrac{2+3}{7}",
          "= \\dfrac{5}{7}"
        ],
        "result": {
          "ko": "분자는 더하고 분모는 그대로 두어요.",
          "en": "Add the numerators; keep the denominator.",
          "zh": "分子相加，分母不变。"
        },
        "book": {
          "ko": "같은 분모의 분수를 더할 때는 분자끼리 더하고 분모는 그대로 둡니다. 합이 가분수이면 대분수로 나타낼 수도 있어요.",
          "en": "For fractions with the same denominator, add the numerators and keep the denominator. An improper result can also be written as a mixed number.",
          "zh": "同分母分数相加，分子相加，分母不变。结果是假分数时，也可以写成带分数。"
        },
        "figure": {
          "kind": "fractionBars",
          "den": 7,
          "rows": [
            {
              "parts": 2,
              "label": "2/7"
            },
            {
              "parts": 3,
              "tone": "gold",
              "label": "+ 3/7"
            },
            {
              "parts": 5,
              "segments": [
                2,
                3
              ],
              "label": "= 5/7"
            }
          ],
          "caption": {
            "ko": "같은 크기의 전체를 7등분했어요. 2부분과 3부분을 모으면 5부분이에요.",
            "en": "All bars represent the same whole in sevenths. Join 2 and 3 parts to get 5.",
            "zh": "每条都表示同样大小的整体，分成7等份。2份加3份是5份。"
          }
        }
      },
      {
        "tag": {
          "ko": "③ 뺄셈도 똑같아요",
          "en": "3) Subtraction works the same",
          "zh": "③ 减法也一样"
        },
        "head": {
          "ko": "\\dfrac58-\\dfrac28=\\dfrac38",
          "en": "\\dfrac58-\\dfrac28=\\dfrac38",
          "zh": "\\dfrac58-\\dfrac28=\\dfrac38"
        },
        "desc": {
          "ko": "빼기도 마찬가지! 5조각에서 2조각을 덜어 내면 3조각 남아요: 5/8−2/8 = <b>3/8</b>. 규칙은 하나 — <b>분모가 같을 때는 분자끼리만 계산</b>. 덧셈이든 뺄셈이든 조각의 크기는 변하지 않으니까요.",
          "en": "Subtracting is the same! Take 2 of your 5 pieces away and 3 remain: 5/8−2/8 = <b>3/8</b>. One rule — <b>with equal denominators, operate on numerators only</b>. Adding or subtracting, the slice size never changes.",
          "zh": "减法也一样！5块拿走2块剩3块：5/8−2/8 = <b>3/8</b>。规则只有一条——<b>分母相同时只算分子</b>。不管加还是减，块的大小都不变。"
        },
        "mathSteps": [
          "\\dfrac{5}{8} - \\dfrac{2}{8}",
          "= \\dfrac{5-2}{8}",
          "= \\dfrac{3}{8}"
        ],
        "result": {
          "ko": "5/8−2/8=3/8! 빼기도 분자끼리만.",
          "en": "5/8−2/8=3/8! Subtract numerators only.",
          "zh": "5/8−2/8=3/8！减法也只算分子。"
        },
        "book": null,
        "figure": {
          "kind": "fractionBars",
          "den": 8,
          "rows": [
            {
              "parts": 5,
              "label": "5/8"
            },
            {
              "parts": 2,
              "tone": "gold",
              "label": "− 2/8"
            },
            {
              "parts": 3,
              "label": "= 3/8"
            }
          ],
          "caption": {
            "ko": "5부분에서 2부분을 덜면 3부분이 남아요.",
            "en": "Taking 2 of the 5 parts away leaves 3.",
            "zh": "从5份中去掉2份，还剩3份。"
          }
        }
      }
    ],
    "rule": {
      "ko": "분모가 같은 분수끼리 더하거나 뺄 때에는 분모는 그대로 두고 분자끼리 계산해요.",
      "en": "For fractions with the same denominator, keep that denominator and add or subtract the numerators.",
      "zh": "同分母分数相加减，分母不变，分子相加减。"
    },
    "printLayout": "illustrated",
    "checkAfterStage": [
      1,
      2
    ]
  },

  check:{
    fills:[
      { tex:'\\dfrac{3}{9} + \\dfrac{4}{9} = \\dfrac{\\square}{9}', answer:7,
        hint:{ ko:'분자만: 3+4=?', en:'Numerators only: 3+4=?', zh:'只算分子：3+4=？' } },
      { tex:'\\dfrac{7}{10} - \\dfrac{3}{10} = \\dfrac{\\square}{10}', answer:4,
        hint:{ ko:'분자만: 7−3=?', en:'Numerators only: 7−3=?', zh:'只算分子：7−3=？' } }
    ],
    open:{ ko:'친구가 1/4 + 2/4 = 3/8이라고 답했어요. 분수 막대 그림으로 왜 틀렸는지 설명해 봐요.',
      en:'A friend claims 1/4 + 2/4 = 3/8. Use a fraction-bar picture to explain the mistake.',
      zh:'朋友说1/4 + 2/4 = 3/8。用分数条图解释为什么错了。' },
    openHint:{ ko:'예) 4등분 막대에서 1조각+2조각=3조각, 즉 3/4. 조각을 모아도 막대가 8등분으로 변하지 않아요. 분모를 더한 3/8은 실제(3/4)의 절반밖에 안 돼요!',
      en:'e.g. On a bar cut in 4: 1 piece + 2 pieces = 3 pieces = 3/4. Combining pieces doesn\'t re-cut the bar into 8. The "3/8" answer is only half the true amount (3/4)!',
      zh:'例）分成4块的分数条：1块+2块=3块，即3/4。合并块不会把分数条变成8等分。加了分母的3/8只有真实量(3/4)的一半！' }
  },

  lab:{
    generator:'ml_frac_same', level:'main', count:4,
    params:{ op:'sub' },
    intro:{
      ko:'이번엔 분수 뺄셈! 분자끼리만 빼봐.',
      en:'Now fraction subtraction! Subtract the numerators only.',
      zh:'现在是分数减法！只减分子。'
    }
  },

  arena:{
    generator:'ml_frac_same', level:'main', count:8, timeLimit:300,
    params:{ op:'add' },
    rule:{ ko:'5분 안에 분수 덧뺄셈 문제를 모두 풀어요!', en:'Solve all fraction problems in 5 minutes!', zh:'5分钟内解答所有分数题！' }
  },

  stamp:{ label:{ ko:'분수 견습생', en:'Fraction Apprentice', zh:'分数学徒' }, coins:30 },

  voice:{
    correct:[ {ko:'정답이야! ✨',en:'Correct!',zh:'答对了！'}, {ko:'조각을 잘 셌어! 👏',en:'Counted the pieces!',zh:'块数得好！'}, {ko:'대단해! 🌟',en:'Amazing!',zh:'太棒了！'} ],
    wrong:[ {ko:'분모는 그대로야!',en:'The denominator stays!',zh:'分母不变！'}, {ko:'분자끼리만 계산해봐!',en:'Operate on numerators only!',zh:'只算分子！'} ],
    finish:{ ko:'완벽해! 분수 견습생 합격! 🍕✨', en:'Perfect! Fraction Apprentice!', zh:'完美！分数学徒过关！' }
  }
};

if(typeof module!=='undefined'&&module.exports)module.exports=window.NM_UNITS;
})();
