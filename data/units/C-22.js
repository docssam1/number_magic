/* Numbers of Magic — 유닛 C-22: 분수 덧뺄셈 · 다른 분모 (중급 E 챕터5) */
(function(){
'use strict';
window.NM_UNITS = window.NM_UNITS || {};

window.NM_UNITS['C-22'] = {
  id:'C-22', tier:'intermediate', level:'C', order:22,
  generator:'ml_frac_diff',
  title:{ ko:'분모가 다른 분수의 덧셈과 뺄셈', en:'Fractions: Different Denominators', zh:'分数加减法(异分母)' },
  subtitle:{ ko:'1/2 + 1/3: 조각 크기를 6등분으로 맞춘 뒤 더해요!', en:'1/2 + 1/3: match the sizes as sixths, then add!', zh:'1/2 + 1/3：先统一成6等分再相加！' },
  icon:'🧮',

  practice:{
    generator:'ml_frac_diff', level:'practice', count:5,
    params:{ op:'add' },
    intro:{
      ko:'분모가 다르면 바로 더할 수 없어. 먼저 조각 크기를 똑같이 맞추는 통분을 하고 나서 분자끼리 더하는 거야! 준비됐지?',
      en:"Different denominators can't be added directly. First make the piece sizes equal (common denominator), then add the numerators! Ready?",
      zh:'分母不同不能直接加。先通分把块的大小统一，再加分子！准备好了吗？'
    }
  },

  discover: {
    "story": {
      "hook": {
        "ko": "옛 수학자의 묘비에 나이 대신 이런 글이 있었대요. 일생의 1/6은 소년, 1/12은 청년, 1/7이 더 지나 결혼, 5년 뒤 아들이 태어나 아버지 삶의 절반을 살고 떠났으며, 4년 뒤 그도 세상을 떠났다. 몇 살까지 살았을까요?",
        "en": "An old mathematician had no age on his tomb, only this: one sixth of his life was boyhood, a twelfth more youth, a seventh more before marriage, a son born five years later lived half his fathers years, and he died four years after his son. How long did he live?",
        "zh": "一位古代数学家的墓碑上没有年龄，只有这段话：一生的1/6是童年，再1/12是青年，又过1/7后结婚，5年后儿子出生，儿子活了父亲寿命的一半，儿子去世4年后他也走了。他活了多少岁？"
      },
      "history": {
        "ko": "84살이에요. 1/6 + 1/12 + 1/7 + 1/2을 더하려면 분모를 84로 맞춰야 해요 — 14/84 + 7/84 + 12/84 + 42/84 = 75/84. 남은 9/84가 5년 + 4년 = 9년이니 전체는 84년이죠. 분모만 맞추면 묘비도 풀립니다.",
        "en": "Eighty-four. To add 1/6 + 1/12 + 1/7 + 1/2 you line the denominators up at 84: 14/84 + 7/84 + 12/84 + 42/84 = 75/84. The leftover 9/84 equals 5 + 4 = 9 years, so the whole life was 84. Match the denominators and even a tombstone gives up its answer.",
        "zh": "84岁。要把1/6 + 1/12 + 1/7 + 1/2相加，得把分母统一成84：14/84 + 7/84 + 12/84 + 42/84 = 75/84。剩下的9/84正好是5+4=9年，所以一生是84年。只要对齐分母，连墓碑也能解开。"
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
          "ko": "① 같은 크기의 조각으로 맞춰요",
          "en": "1) Match the size of the parts",
          "zh": "① 统一每份的大小"
        },
        "head": {
          "ko": "1/2 + 1/3: 같은 크기로 맞추려면?",
          "en": "1/2 + 1/3: how can the parts match?",
          "zh": "1/2 + 1/3：怎样统一每份的大小？"
        },
        "desc": {
          "ko": "1/2과 1/3은 같은 전체를 서로 다르게 나눈 수예요. 한 조각의 크기가 다르므로 분자끼리 바로 더하면 안 돼요. 같은 크기의 조각으로 바꾼 뒤 더합니다.",
          "en": "One half and one third divide the same whole differently. Their parts have different sizes, so we cannot simply add the numerators. Convert them to the same-sized parts first.",
          "zh": "1/2和1/3是把同样的整体用不同方式平均分成的部分。每份大小不同，不能直接把分子相加。先统一每份的大小，再相加。"
        },
        "mathSteps": [
          "\\dfrac{1}{2} + \\dfrac{1}{3} \\neq \\dfrac{2}{5}!",
          {
            "ko": "\\text{조각 크기가 다르다}",
            "en": "\\text{the pieces are different sizes}",
            "zh": "\\text{每块大小不一样}"
          },
          {
            "ko": "\\text{→ 크기를 맞춰야 함}",
            "en": "\\text{→ make the sizes match}",
            "zh": "\\text{→ 要把大小对齐}"
          }
        ],
        "result": {
          "ko": "분모가 다르면 먼저 크기 맞추기 — 이것이 통분이에요!",
          "en": "Different denominators need size-matching first — that's finding a common denominator!",
          "zh": "分母不同先统一大小——这就是通分！"
        },
        "book": {
          "ko": "1/2+1/3은 1/2보다 커요. 그런데 2/5는 1/2보다 작으므로 2/5는 이 덧셈의 합이 될 수 없어요.",
          "en": "The sum 1/2+1/3 is greater than 1/2. But 2/5 is less than 1/2, so it cannot be this sum.",
          "zh": "1/2+1/3的和大于1/2，而2/5小于1/2，所以2/5不可能是这个和。"
        },
        "figure": {
          "kind": "fractionBars",
          "den": 6,
          "rows": [
            {
              "den": 2,
              "parts": 1,
              "label": "1/2"
            },
            {
              "den": 3,
              "parts": 1,
              "tone": "gold",
              "label": "1/3"
            }
          ],
          "caption": {
            "ko": "전체의 크기는 같지만, 한 조각의 크기는 달라요.",
            "en": "The wholes have equal lengths, but their pieces have different sizes.",
            "zh": "整体长度相同，但每一份的大小不同。"
          }
        }
      },
      {
        "tag": {
          "ko": "② 통분: 공통 조각 찾기",
          "en": "2) Finding the common piece",
          "zh": "② 通分：找公共块"
        },
        "head": {
          "ko": "2등분과 3등분의 공통 크기 = 6등분!",
          "en": "The common size for halves and thirds: sixths!",
          "zh": "2等分和3等分的公共大小=6等分！"
        },
        "desc": {
          "ko": "반쪽도, 3분의 1쪽도 <b>6등분 조각으로 다시 자를 수 있어요</b>: 1/2 = 3/6 (반쪽 = 6등분 3개), 1/3 = 2/6 (3분의 1 = 6등분 2개). 이제 크기가 같으니 개수만 더해요: 3/6+2/6 = <b>5/6</b>! 공통 분모는 보통 <b>두 분모의 곱(2×3=6)</b>이나 최소공배수로 찾아요.",
          "en": "Both a half and a third can be <b>re-cut into sixths</b>: 1/2 = 3/6 (a half is three sixths), 1/3 = 2/6 (a third is two sixths). Sizes now match, so add counts: 3/6+2/6 = <b>5/6</b>! Find the common denominator as <b>the product of denominators (2×3=6)</b> or their least common multiple.",
          "zh": "半块和三分之一块都能<b>再切成6等分</b>：1/2 = 3/6(半块=3个六分之一)，1/3 = 2/6(三分之一=2个六分之一)。大小一致了，只加个数：3/6+2/6 = <b>5/6</b>！公分母一般用<b>分母的乘积(2×3=6)</b>或最小公倍数。"
        },
        "mathSteps": [
          "\\dfrac{1}{2} = \\dfrac{3}{6}",
          "\\dfrac{1}{3} = \\dfrac{2}{6}",
          "\\dfrac{3}{6} + \\dfrac{2}{6} = \\dfrac{5}{6}"
        ],
        "result": {
          "ko": "1/2+1/3=5/6! 6등분으로 맞추면 개수 덧셈이 돼요.",
          "en": "1/2+1/3=5/6! Match as sixths and it becomes count-adding.",
          "zh": "1/2+1/3=5/6！统一成6等分就变成数个数。"
        },
        "book": {
          "ko": "분자·분모에 같은 수를 곱해도 분수의 크기는 그대로예요(1/2=2/4=3/6). 약분 나눗셈의 \"양쪽 똑같이\" 규칙이 분수에도!",
          "en": "Multiplying top and bottom by the same number keeps a fraction's value (1/2=2/4=3/6) — the \"both sides equally\" rule from C-19 again!",
          "zh": "分子分母同乘一个数，分数大小不变(1/2=2/4=3/6)——又是C-19的\"两边同样\"规则！"
        },
        "figure": {
          "kind": "fractionBars",
          "den": 6,
          "rows": [
            {
              "parts": 3,
              "label": "1/2 = 3/6"
            },
            {
              "parts": 2,
              "tone": "gold",
              "label": "1/3 = 2/6"
            },
            {
              "parts": 5,
              "segments": [
                3,
                2
              ],
              "label": "= 5/6"
            }
          ],
          "caption": {
            "ko": "같은 크기의 6등분 조각으로 바꾸어 더해요.",
            "en": "Convert to equal sixths, then add.",
            "zh": "统一成同样大小的六分之一，再相加。"
          }
        }
      },
      {
        "tag": {
          "ko": "③ 통분 3단계 완성",
          "en": "3) The three-step routine",
          "zh": "③ 通分三步曲"
        },
        "head": {
          "ko": "맞추고 → 바꾸고 → 더하고!",
          "en": "Match → convert → add!",
          "zh": "统一→转换→相加！"
        },
        "desc": {
          "ko": "분모가 다른 어떤 분수도 3단계로: ①<b>공통 분모 정하기</b>(분모끼리 곱하면 항상 성공) ②<b>각 분수 바꾸기</b> — 분모에 곱한 수를 분자에도 똑같이 ③<b>분자끼리 더하기</b>. 예: 2/3+1/4 → 공통분모 12 → 8/12+3/12 = <b>11/12</b>. 뺄셈도 같은 3단계예요!",
          "en": "Any unlike-denominator pair takes three steps: ①<b>Pick the common denominator</b> (the product always works) ②<b>Convert each fraction</b> — whatever multiplies the bottom multiplies the top ③<b>Add the numerators</b>. E.g. 2/3+1/4 → common 12 → 8/12+3/12 = <b>11/12</b>. Subtraction uses the same three steps!",
          "zh": "任何异分母分数都是三步：①<b>定公分母</b>(分母相乘一定行) ②<b>转换每个分数</b>——分母乘几分子也乘几 ③<b>分子相加</b>。例：2/3+1/4→公分母12→8/12+3/12 = <b>11/12</b>。减法也是同样三步！"
        },
        "mathSteps": [
          {
            "ko": "\\dfrac{2}{3} + \\dfrac{1}{4} \\;(\\text{공통분모 12})",
            "en": "\\dfrac{2}{3} + \\dfrac{1}{4} \\;(\\text{common denominator 12})",
            "zh": "\\dfrac{2}{3} + \\dfrac{1}{4} \\;(\\text{公分母12})"
          },
          "\\dfrac{2}{3}=\\dfrac{8}{12},\\; \\dfrac{1}{4}=\\dfrac{3}{12}",
          "\\dfrac{8}{12} + \\dfrac{3}{12} = \\dfrac{11}{12}"
        ],
        "result": {
          "ko": "2/3+1/4=11/12! 맞추고, 바꾸고, 더하면 끝.",
          "en": "2/3+1/4=11/12! Match, convert, add — done.",
          "zh": "2/3+1/4=11/12！统一、转换、相加，完成。"
        },
        "book": null
      }
    ],
    "rule": {
      "ko": "① 분모가 다르면 바로 못 더함  ② 공통 분모(분모의 곱)로 통분  ③ 분모에 곱한 수를 분자에도 똑같이",
      "en": "① Unlike denominators can't add directly  ② Convert to a common denominator (the product works)  ③ Whatever multiplies the bottom multiplies the top",
      "zh": "① 分母不同不能直接加  ② 用公分母(分母之积)通分  ③ 分母乘几分子也乘几"
    },
    "printLayout": "illustrated",
    "checkAfterStage": [
      1,
      2
    ]
  },

  check:{
    fills:[
      { tex:'\\dfrac{1}{2} + \\dfrac{1}{4} = \\dfrac{\\square}{4}', answer:3,
        hint:{ ko:'1/2=2/4, 2/4+1/4=?', en:'1/2=2/4, then 2/4+1/4=?', zh:'1/2=2/4，2/4+1/4=？' } },
      { tex:'\\dfrac{2}{3} - \\dfrac{1}{2} = \\dfrac{\\square}{6}', answer:1,
        hint:{ ko:'2/3=4/6, 1/2=3/6, 4/6−3/6=?', en:'2/3=4/6, 1/2=3/6, 4/6−3/6=?', zh:'2/3=4/6，1/2=3/6，4/6−3/6=？' } }
    ],
    open:{ ko:'1/2 + 1/3이 2/5가 아닌 이유를 분수 막대 그림으로 설명하고 진짜 답을 구해 봐요.',
      en:'Using fraction-bar pictures, explain why 1/2 + 1/3 isn\'t 2/5, and find the real answer.',
      zh:'用分数条图解释为什么1/2 + 1/3不是2/5，并求出真正的答案。' },
    openHint:{ ko:'예) 반쪽과 3분의 1쪽은 크기가 달라 개수로 못 더해요. 둘 다 6등분으로 자르면 3조각+2조각=5조각 → 5/6. 참고로 2/5(=0.4)는 1/2(=0.5)보다도 작아서 말이 안 돼요!',
      en:'e.g. A half and a third are different sizes. Re-cut both into sixths: 3+2=5 sixths → 5/6. Note 2/5 (=0.4) is even smaller than 1/2 (=0.5) alone — impossible!',
      zh:'例）半块和三分之一块大小不同不能直接数。都切成6等分：3块+2块=5块→5/6。而且2/5(=0.4)比单独的1/2(=0.5)还小——不可能！' }
  },

  lab:{
    generator:'ml_frac_diff', level:'main', count:4,
    params:{ op:'add' },
    intro:{
      ko:'통분 마법! 조각 크기를 맞추고 더해봐.',
      en:'Common-denominator magic! Match the sizes, then add.',
      zh:'通分魔法！统一大小再相加。'
    }
  },

  arena:{
    generator:'ml_frac_diff', level:'main', count:8, timeLimit:360,
    params:{ op:'add' },
    rule:{ ko:'6분 안에 통분 문제를 모두 풀어요!', en:'Solve all common-denominator problems in 6 minutes!', zh:'6分钟内解答所有通分题！' }
  },

  stamp:{ label:{ ko:'통분 마법사', en:'Common-Denominator Wizard', zh:'通分魔法师' }, coins:30 },

  voice:{
    correct:[ {ko:'정답이야! ✨',en:'Correct!',zh:'答对了！'}, {ko:'크기를 딱 맞췄어! 🧮',en:'Sizes matched!',zh:'大小统一了！'}, {ko:'대단해! 🌟',en:'Amazing!',zh:'太棒了！'} ],
    wrong:[ {ko:'먼저 분모를 맞춰야 해!',en:'Match the denominators first!',zh:'先统一分母！'}, {ko:'분모에 곱한 수를 분자에도!',en:'Multiply the top by the same number!',zh:'分母乘几分子也乘几！'} ],
    finish:{ ko:'완벽해! 통분 마법사! 🧮✨', en:'Perfect! Common-Denominator Wizard!', zh:'完美！通分魔法师！' }
  }
};

if(typeof module!=='undefined'&&module.exports)module.exports=window.NM_UNITS;
})();
