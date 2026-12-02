/* Numbers of Magic — 유닛 A-36: 소수를 더하기 (초급 I 챕터2) */
(function(){
'use strict';
window.NM_UNITS = window.NM_UNITS || {};
window.NM_UNITS['A-36'] = {
  id:'A-36', tier:'beginner', level:'A', order:36,
  generator:'addDecimal',
  title:{ ko:'소수를 더하기', en:'Adding Decimals', zh:'小数相加' },
  subtitle:{ ko:'소수점을 맞추고 자리별로 더해요', en:'Align decimal points and add digit by digit', zh:'对齐小数点，按位相加' },
  icon:'🔵',

  practice:{
    generator:'addDecimal', level:'practice', count:5,
    intro:{ ko:'소수점 아래 숫자끼리 더하는 연습이에요!', en:'Practice adding the decimal digits!', zh:'练习小数点后的数字相加！' }
  },

  discover: {
    "title": {
      "ko": "누미의 마법 노트",
      "en": "Numi's Magic Note",
      "zh": "努米的魔法笔记"
    },
    "stages": [
      {
        "tag": {
          "ko": "① 같은 자리끼리 더해요",
          "en": "1) Add digits in the same place",
          "zh": "① 相同数位相加"
        },
        "head": {
          "ko": "소수점을 맞추면 같은 자리가 나란해요",
          "en": "Align decimal points to align place values",
          "zh": "对齐小数点，就能对齐数位"
        },
        "desc": {
          "ko": "2.3+1.4에서 소수 첫째 자리의 숫자는 3과 4예요. 0.3+0.4=0.7이고, 일의 자리끼리 더하면 2+1=3이에요. 따라서 2.3+1.4=3.7이에요.",
          "en": "In 2.3+1.4, the tenths digits are 3 and 4. The tenths give 0.3+0.4=0.7; the ones give 2+1=3. Together, 2.3+1.4=3.7.",
          "zh": "2.3+1.4中，十分位数字是3和4。0.3+0.4=0.7，个位相加得2+1=3，所以2.3+1.4=3.7。"
        },
        "mathSteps": [
          "2.3 + 1.4 = □",
          {
            "ko": "소수: 0.3 + 0.4 = 0.7",
            "en": "\\text{decimal parts: } 0.3 + 0.4 = 0.7",
            "zh": "小数部分：0.3 + 0.4 = 0.7"
          },
          {
            "ko": "자연수: 2 + 1 = 3",
            "en": "\\text{whole parts: } 2 + 1 = 3",
            "zh": "整数部分：2 + 1 = 3"
          },
          "3 + 0.7 = 3.7"
        ],
        "result": {
          "ko": "2.3+1.4=3.7 ✓",
          "en": "2.3+1.4=3.7 ✓",
          "zh": "2.3+1.4=3.7 ✓"
        },
        "book": {
          "ko": "소수점을 맞추고 같은 자리끼리 더합니다. 자리의 숫자 3과 그 숫자가 나타내는 양 0.3을 구별해요.",
          "en": "Align decimal points and add like place values. Distinguish the digit 3 from the value 0.3 it represents.",
          "zh": "对齐小数点，相同数位相加。要区分数字3与它表示的数值0.3。"
        }
      },
      {
        "tag": {
          "ko": "② 올림(받아올림)이 있을 때",
          "en": "2) When there's carrying",
          "zh": "② 有进位时"
        },
        "head": {
          "ko": "소수 첫째 자리의 숫자의 합이 10 이상이면 받아올려요",
          "en": "Carry when the sum of tenths digits is at least 10",
          "zh": "十分位数字的和满10，要向个位进1"
        },
        "desc": {
          "ko": "1.7+2.5에서 소수 첫째 자리의 숫자를 더하면 7+5=12예요. 0.1이 10개 모이면 1이 되므로, 일의 자리로 1을 받아올리고 소수 첫째 자리에는 2를 써요. 일의 자리는 1+2+1=4이므로 합은 4.2예요.",
          "en": "For 1.7+2.5, the tenths digits give 7+5=12. Ten tenths make one whole, so carry 1 to the ones and write 2 in the tenths place. The ones give 1+2+1=4; the sum is 4.2.",
          "zh": "1.7+2.5中，十分位数字相加得7+5=12。10个0.1是1，所以向个位进1，十分位写2。个位得1+2+1=4，和是4.2。"
        },
        "mathSteps": [
          "1.7 + 2.5 = □",
          {
            "ko": "소수: 0.7 + 0.5 = 1.2",
            "en": "\\text{decimal parts: } 0.7 + 0.5 = 1.2",
            "zh": "小数部分：0.7 + 0.5 = 1.2"
          },
          {
            "ko": "올림 1 → 자연수: 1+2+1=4",
            "en": "\\text{carry 1 → wholes: } 1+2+1=4",
            "zh": "进1 → 整数部分：1+2+1=4"
          },
          "4 + 0.2 = 4.2"
        ],
        "result": {
          "ko": "1.7+2.5=4.2 ✓",
          "en": "1.7+2.5=4.2 ✓",
          "zh": "1.7+2.5=4.2 ✓"
        },
        "book": null
      }
    ],
    "rule": {
      "ko": "① 소수점을 맞추고 같은 자리끼리 더합니다. ② 소수 첫째 자리의 숫자의 합이 10 이상이면 일의 자리로 1을 받아올립니다. ③ 일의 자리의 숫자와 받아올림한 수를 더합니다.",
      "en": "① Align decimal points and add like place values. ② When the tenths digits sum to 10 or more, carry 1 to the ones. ③ Add the ones digits and the carry.",
      "zh": "① 对齐小数点，相同数位相加。② 十分位数字的和满10，向个位进1。③ 个位数字相加时要加上进位的1。"
    }
  },

  check:{
    fills:[
      { tex:'2.3+1.4: 0.3+0.4=\\square', answer:0.7,
        hint:{ ko:'3+4=7이라서 0.3+0.4=0.7', en:'3+4=7 so 0.3+0.4=0.7', zh:'3+4=7，所以0.3+0.4=0.7' } },
      { tex:'3+0.7=\\square', answer:3.7, hint:{ ko:'3에 0.7을 더해요', en:'3 plus 0.7', zh:'3加0.7' } }
    ],
    open:{ ko:'소수 덧셈에서 소수점 자리를 맞춰야 하는 이유를 설명해봐요.', en:'Explain why you must align decimal points when adding decimals.', zh:'说说小数加法中为什么要对齐小数点。' },
    openHint:{ ko:'소수점 자리를 맞추지 않으면 소수 첫째 자리와 일의 자리를 헷갈려서 틀린 답이 나와요.', en:'Without alignment, you\'d add tenths to ones, giving the wrong answer.', zh:'不对齐小数点，十分位和个位就会混淆，得到错误答案。' }
  },

  lab:{ generator:'addDecimal', level:'main', count:4,
    intro:{ ko:'소수점 맞추고 더해요!', en:'Align the decimal point and add!', zh:'对齐小数点再相加！' } },

  arena:{ generator:'addDecimal', level:'main', count:8, timeLimit:300,
    rule:{ ko:'5분 안에 최대한! 소수 덧셈!', en:'As many as you can! Decimal addition!', zh:'5分钟内尽量多做！小数加法！' } },

  stamp:{ label:{ ko:'소수 덧셈 마법사', en:'Decimal Adder', zh:'小数加法魔法师' }, coins:20 },

  voice:{
    correct:[ {ko:'소수 덧셈 성공! 🔵✨',en:'Decimal addition!',zh:'小数加法成功！✨'}, {ko:'소수점 딱 맞췄어!',en:'Decimal aligned!',zh:'小数点对准了！'} ],
    wrong:[ {ko:'소수 부분끼리, 자연수 부분끼리 더해봐!',en:'Add decimals with decimals, integers with integers!',zh:'小数加小数，整数加整数！'}, {ko:'소수점 자리를 맞춰야 해!',en:'Align the decimal points!',zh:'要对齐小数点！'} ],
    finish:{ ko:'완벽해! 소수 덧셈 마법사야! 🔵✨', en:"Perfect! You're a decimal adder!", zh:'完美！你是小数加法魔法师！' }
  }
};
if(typeof module!=='undefined'&&module.exports)module.exports=window.NM_UNITS;
})();
