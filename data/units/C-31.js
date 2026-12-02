/* Numbers of Magic — 유닛 C-31: 분수의 곱셈과 나눗셈 (중급 창의전략 8단계) */
(function(){
'use strict';
window.NM_UNITS = window.NM_UNITS || {};

window.NM_UNITS['C-31'] = {
  id:'C-31', tier:'intermediate', level:'C', order:31,
  generator:'ml_frac_muldiv',
  title:{ ko:'분수의 곱셈과 나눗셈', en:'Fraction × and ÷', zh:'分数乘除法' },
  subtitle:{ ko:'곱셈은 분자·분모끼리, 나눗셈은 뒤집어서 곱해요', en:'Multiply straight across; for division, flip and multiply', zh:'乘法直接对乘，除法翻转再乘' },
  icon:'🔀',

  practice:{
    generator:'ml_frac_muldiv', level:'practice', count:5,
    params:{ level:'practice', op:'mul' },
    intro:{
      ko:'분수를 곱할 때는 분자는 분자끼리, 분모는 분모끼리 곱하면 돼. 통분도 필요 없어! 준비됐지?',
      en:"To multiply fractions, multiply the numerators together and the denominators together — no common denominator needed! Ready?",
      zh:'分数相乘时，分子乘分子，分母乘分母就行——不用通分！准备好了吗？'
    }
  },

  discover: {
    "story": {
      "hook": {
        "ko": "낙타 17마리를 첫째 1/2, 둘째 1/3, 막내 1/9로 나누라는 유언. 이웃이 자기 낙타 한 마리를 보태 18마리로 만들자 9+6+2=17마리, 남은 한 마리는 돌려받았대요. 유언대로 나눈 게 맞을까요?",
        "en": "A will says: split 17 camels — half to the eldest, a third to the second, a ninth to the youngest. A neighbor lends one to make 18, giving 9+6+2=17, and takes their camel back. Was the will actually followed?",
        "zh": "遗嘱说：17头骆驼，老大1/2、老二1/3、老幺1/9。邻居借出一头凑成18头，分成9+6+2=17头，再把自己的牵回去。这真的照遗嘱分了吗？"
      },
      "history": {
        "ko": "아니에요. 1/2+1/3+1/9 = 17/18이라 애초에 1이 안 돼요. 처음부터 다 나눠지지 않는 유언이었고, 18로 계산하면 세 사람 모두 원래 몫보다 조금씩 더 받아요. 분수로 무언가를 나눠 가질 때는 먼저 다 더해서 1이 되는지 확인하세요.",
        "en": "No. 1/2+1/3+1/9 = 17/18, which never reaches 1 — the will could not be carried out as written. Computing with 18 quietly gives all three a little more than their true share. Whenever fractions divide something up, add them first and check they make 1.",
        "zh": "不是。1/2+1/3+1/9 = 17/18，本来就凑不满1——这份遗嘱从一开始就分不完。用18来算，三个人都悄悄多拿了一点。用分数分东西时，先把它们加起来看看是不是1。"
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
          "ko": "① 분자는 분자끼리, 분모는 분모끼리",
          "en": "1) Straight across",
          "zh": "① 分子乘分子，分母乘分母"
        },
        "head": {
          "ko": "\\dfrac23\\times\\dfrac45=\\dfrac8{15}",
          "en": "\\dfrac23\\times\\dfrac45=\\dfrac8{15}",
          "zh": "\\dfrac23\\times\\dfrac45=\\dfrac8{15}"
        },
        "desc": {
          "ko": "2/3의 4/5만큼을 구해 보아요. 전체를 가로 3칸, 세로 5칸으로 똑같이 나누면 15칸이 돼요. 2부분과 4부분이 겹친 곳은 8칸이므로 2/3×4/5=8/15예요.",
          "en": "Find four fifths of two thirds. Divide a whole into 3 columns and 5 rows: 15 equal cells. The 2 selected columns and 4 selected rows overlap in 8 cells, so 2/3×4/5=8/15.",
          "zh": "求2/3的4/5。把整体分成3列、5行，共15个相等的小格。选中的2列与4行重叠8格，所以2/3×4/5=8/15。"
        },
        "mathSteps": [
          "2 \\times 4 = 8",
          "3 \\times 5 = 15",
          "\\dfrac{2}{3} \\times \\dfrac{4}{5} = \\dfrac{8}{15}"
        ],
        "result": {
          "ko": "전체 15칸 중 겹친 8칸은 8/15이에요.",
          "en": "The overlap is 8 of 15 equal cells: 8/15.",
          "zh": "15个相等小格中重叠8格，表示8/15。"
        },
        "book": {
          "ko": "분수의 곱셈은 전체의 일부분에서 다시 일부분을 구하는 것으로 이해할 수 있어요. 분자끼리, 분모끼리 곱한 뒤 약분할 수 있으면 약분합니다.",
          "en": "Fraction multiplication can mean taking a part of a part. Multiply numerators and denominators, then simplify if possible.",
          "zh": "分数乘法可以理解为求一部分的一部分。分子相乘、分母相乘，能约分时要约分。"
        },
        "figure": {
          "kind": "fractionArea",
          "cols": 3,
          "rows": 5,
          "selectedCols": 2,
          "selectedRows": 4,
          "caption": {
            "ko": "15칸 중 두 색이 겹친 8칸이 8/15이에요.",
            "en": "The two selections overlap in 8 of 15 equal cells: 8/15.",
            "zh": "15个相等小格中，两种颜色重叠8格，表示8/15。"
          }
        }
      },
      {
        "tag": {
          "ko": "② 같은 크기로 나누어 비교해요",
          "en": "2) Compare equal-sized parts",
          "zh": "② 用同样大小的份比较"
        },
        "head": {
          "ko": "\\dfrac23\\div\\dfrac34=\\dfrac89",
          "en": "\\dfrac23\\div\\dfrac34=\\dfrac89",
          "zh": "\\dfrac23\\div\\dfrac34=\\dfrac89"
        },
        "desc": {
          "ko": "2/3 안에 3/4이 몇 번 들어가는지 알아보아요. 같은 전체를 12등분하면 2/3은 8칸, 3/4은 9칸이에요. 8칸은 9칸짜리 한 묶음의 8/9만큼이므로 2/3÷3/4=8/9예요.",
          "en": "How many three-quarter groups fit in two thirds? Split the same whole into twelfths: 2/3 is 8 cells and 3/4 is 9. Eight cells are 8/9 of one nine-cell group, so 2/3÷3/4=8/9.",
          "zh": "2/3里有多少个3/4？把同样的整体分成12份，2/3占8格，3/4占9格。8格是9格一组的8/9，所以2/3÷3/4=8/9。"
        },
        "mathSteps": [
          "\\dfrac{2}{3}=\\dfrac{8}{12},\\quad\\dfrac{3}{4}=\\dfrac{9}{12}",
          "\\dfrac{8}{12}\\div\\dfrac{9}{12}=8\\div9=\\dfrac89",
          "\\dfrac23\\times\\dfrac43=\\dfrac89"
        ],
        "result": {
          "ko": "8칸은 9칸짜리 한 묶음의 8/9이에요.",
          "en": "Eight cells are 8/9 of one nine-cell group.",
          "zh": "8格是9格一组的8/9。"
        },
        "book": {
          "ko": "0이 아닌 수로 나누는 것은 그 수의 역수를 곱하는 것과 같습니다. 그림으로 구한 몫과 역수를 곱해 구한 값이 같은지 확인해요.",
          "en": "Dividing by a nonzero number is equivalent to multiplying by its reciprocal. Check that this gives the same quotient as the picture.",
          "zh": "除以一个不为0的数，等于乘这个数的倒数。检查图中求出的商与乘倒数得到的结果是否相同。"
        },
        "figure": {
          "kind": "fractionBars",
          "den": 12,
          "rows": [
            {
              "parts": 8,
              "label": "2/3 = 8/12"
            },
            {
              "parts": 9,
              "tone": "gold",
              "label": "3/4 = 9/12"
            }
          ],
          "caption": {
            "ko": "같은 전체의 12등분 조각이에요. 9칸을 한 묶음으로 보면 8칸은 8/9묶음이에요.",
            "en": "These are twelfths of the same whole. Taking 9 cells as one group, 8 cells make 8/9 of that group.",
            "zh": "都是同一个整体的十二分之一。把9格看作一组，8格就是这一组的8/9。"
          }
        }
      },
      {
        "tag": {
          "ko": "③ 왜 뒤집으면 나누기가 될까",
          "en": "3) Why flipping equals dividing",
          "zh": "③ 为什么翻转就是除法"
        },
        "head": {
          "ko": "1\\div\\dfrac12=2",
          "en": "1\\div\\dfrac12=2",
          "zh": "1\\div\\dfrac12=2"
        },
        "desc": {
          "ko": "1 안에 1/2이 몇 번 들어가는지 그림에서 세어 보세요. 반쪽 두 개가 전체 1이 되므로 몫은 2예요. 식으로 나타내면 1÷1/2=1×2=2입니다.",
          "en": "Count how many halves fit in one whole. Two halves make one, so the quotient is 2. In symbols: 1÷1/2=1×2=2.",
          "zh": "在图中数一数，1里面有几个1/2。两个一半组成1，所以商是2。用算式表示：1÷1/2=1×2=2。"
        },
        "mathSteps": [
          "1 \\div \\dfrac{1}{2}",
          "= 1 \\times \\dfrac{2}{1}",
          "= 2"
        ],
        "result": {
          "ko": "1÷1/2=2! 나누는 분수가 1보다 작으면 답이 더 커져요.",
          "en": "1÷1/2=2! Dividing by a fraction under 1 makes it bigger.",
          "zh": "1÷1/2=2！除以小于1的分数会变大。"
        },
        "book": null,
        "figure": {
          "kind": "fractionBars",
          "den": 2,
          "rows": [
            {
              "parts": 2,
              "segments": [
                1,
                1
              ],
              "label": "1"
            }
          ],
          "caption": {
            "ko": "전체 1에는 1/2이 두 번 들어가요.",
            "en": "One whole contains two halves.",
            "zh": "一个整体1里面有两个1/2。"
          }
        }
      }
    ],
    "rule": {
      "ko": "① 분수를 곱할 때는 분자끼리, 분모끼리 곱합니다. ② 0이 아닌 분수로 나눌 때는 나누는 분수의 역수를 곱합니다. ③ 같은 단위의 양으로 나타내어 몫을 확인해요.",
      "en": "① Multiply numerators and denominators. ② To divide by a nonzero fraction, multiply by its reciprocal. ③ Check the quotient by comparing quantities in the same unit.",
      "zh": "① 分子相乘，分母相乘。② 除以一个不为0的分数，等于乘这个分数的倒数。③ 用相同单位的量比较，确认商。"
    },
    "printLayout": "illustrated",
    "checkAfterStage": [
      0,
      1
    ]
  },

  check: {
    "fills": [
      {
        "tex": "\\dfrac{2}{5} \\times \\dfrac{3}{4} = \\dfrac{\\square}{20}",
        "answer": 6,
        "hint": {
          "ko": "분자끼리: 2×3=?",
          "en": "Numerators: 2×3=?",
          "zh": "分子相乘：2×3=？"
        }
      },
      {
        "tex": "\\dfrac{3}{4} \\div \\dfrac{2}{5} = \\dfrac{\\square}{8}",
        "answer": 15,
        "hint": {
          "ko": "2/5를 뒤집으면 5/2, 3×5=?",
          "en": "Flip 2/5 to 5/2, then 3×5=?",
          "zh": "2/5翻转成5/2，3×5=？"
        }
      }
    ],
    "open": {
      "ko": "분수 나눗셈에서 뒤집어 곱하면 왜 원래 나눗셈과 같은 답이 나오는지 설명해 봐요.",
      "en": "Explain why flipping and multiplying gives the same answer as the original fraction division.",
      "zh": "解释为什么翻转再乘的结果和原来的分数除法答案相同。"
    },
    "openHint": {
      "ko": "0이 아닌 분수와 그 역수를 곱하면 1이 됩니다. 예를 들어 3/4×4/3=1이므로, 나누어지는 수와 나누는 수에 모두 4/3을 곱하면 나누는 수가 1이 됩니다.",
      "en": "A nonzero fraction times its reciprocal is 1. Since 3/4×4/3=1, multiplying both dividend and divisor by 4/3 makes the divisor 1.",
      "zh": "一个不为0的分数乘它的倒数等于1。例如3/4×4/3=1，把被除数和除数同时乘4/3，就把除数变成1。"
    }
  },

  lab:{
    generator:'ml_frac_muldiv', level:'main', count:4,
    params:{ level:'main', op:'div' },
    intro:{
      ko:'이번엔 분수 나눗셈! 뒤의 분수를 뒤집고 곱해봐.',
      en:'Now fraction division! Flip the second fraction and multiply.',
      zh:'现在是分数除法！把第二个分数翻转再乘。'
    }
  },

  arena:{
    generator:'ml_frac_muldiv', level:'main', count:8, timeLimit:300,
    params:{ level:'main', op:'mul' },
    rule:{ ko:'5분 안에 분수 곱셈·나눗셈 문제를 모두 풀어요!', en:'Solve all fraction × ÷ problems in 5 minutes!', zh:'5分钟内解答所有分数乘除题！' }
  },

  stamp:{ label:{ ko:'분수 변신술사', en:'Fraction Flipper', zh:'分数翻转师' }, coins:30 },

  voice:{
    correct:[ {ko:'정답이야! ✨',en:'Correct!',zh:'答对了！'}, {ko:'멋진 변신! 🔀',en:'Nice flip!',zh:'翻得漂亮！'}, {ko:'대단해! 🌟',en:'Amazing!',zh:'太棒了！'} ],
    wrong:[ {ko:'분자는 분자끼리, 분모는 분모끼리!',en:'Numerator×numerator, denominator×denominator!',zh:'分子乘分子，分母乘分母！'}, {ko:'나눗셈은 뒤집어서 곱해봐!',en:'For division, flip and multiply!',zh:'除法要翻转再乘！'} ],
    finish:{ ko:'완벽해! 분수 변신술사! 🔀✨', en:'Perfect! Fraction Flipper!', zh:'完美！分数翻转师！' }
  }
};

if(typeof module!=='undefined'&&module.exports)module.exports=window.NM_UNITS;
})();
