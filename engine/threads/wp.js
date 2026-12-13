/* ============================================================
   Numbers of Magic — WP 문장제 스레드 (문장제-설계.md 구현)
   계약: NM_TGEN[genKey] = function(params, rng) { return problem; }
   절대 Math.random() 사용 금지 — R(rng,a,b) / pick(rng,arr) / shuffle(rng,arr) 만.

   ── 이 파일의 핵심: 상황(situation) 하나에서 여러 스레드가 파생된다 ──
   문장제-설계.md §1이 말하는 그대로다. 상황은 데이터고, 문장은 그 데이터에서
   조립된다. 그래서 "이 문제는 더하기인가 빼기인가"의 정답이 사람이 쓴 문자열이
   아니라 데이터(`kind`)에서 나온다 — 채점 근거가 생긴다.

     situation = { 주체, 대상, n1, n2, 연산, 의미유형, 단위 }

   의미 유형(§3-2)은 네 가지 + 곱셈 + (레벨 B) 나눗셈:
     합병(+) 둘을 합친다     · 첨가(+) 더 받는다
     구잔(−) 먹고/주고 남은 것 · 구차(−) ~보다 몇 개 더 많은가
     배수(×) 몇씩 몇 묶음     · 등분(÷) 똑같이 나누어 갖기 · 포함(÷) 몇씩 담기

   ⚠️ 구차가 이 파일에서 가장 중요한 자리다. "몇 개 더 많은가"는 빼는 상황인데
   문장에 '주었다·먹었다·남은'이 하나도 없고 오히려 **'더'가 들어간다** — 신호어만
   외운 아이가 반드시 +를 고른다. 그래서 첨가('더 받았어요' → +)와 구차('더
   많을까요' → −)가 같은 낱말 '더'를 쓰도록 일부러 붙여 놓았다. '더'만 보고 고르면
   반은 틀린다. WP3의 오답과 kind 가중치가 전부 여기에 걸려 있다.

   ⚠️ 문장은 번역이 아니다(§5-4). 언어마다 이름·조사·수량사가 다르므로 ko/en/zh를
   각각 그 언어로 자연스럽게 쓴다 — 한국어 수량사(마리·송이·자루·장·권)와 중국어
   양사(只·朵·支·张·本)는 대상마다 따로 못 박아 두었다.

   ⚠️ 창작 콘텐츠다. 「언어사고력 프로그램」 이해편의 지문·상황을 옮기지 않는다
   (§0). 우리는 제너레이터라 상황을 매번 새로 만든다.
   ============================================================ */
(function () {
  'use strict';

  const { R, pick, shuffle } = NM_RNG;

  /* ── 한국어 조사 ─────────────────────────────────────────
     받침이 있으면 은/이/을/과, 없으면 는/가/를/와. 대상 낱말이 데이터라
     문장을 조립할 때마다 이걸 태워야 "꽃를 3송이"가 안 나온다. */
  function hasBatchim(w) {
    const c = w.charCodeAt(w.length - 1);
    return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0;
  }
  const EUN = w => w + (hasBatchim(w) ? '은' : '는');
  const IGA = w => w + (hasBatchim(w) ? '이' : '가');
  const EUL = w => w + (hasBatchim(w) ? '을' : '를');
  /* 사람 이름은 받침이 있으면 '이'를 끼운다 — 하준이는·서연이가.
     '하준은·서연가'로 쓰면 어린이 교재 말투가 아니다(app/exam.js kJosa와 같은 관례). */
  const NEUN = w => w + (hasBatchim(w) ? '이는' : '는');
  const NGA  = w => w + (hasBatchim(w) ? '이가' : '가');
  const NUI  = w => w + (hasBatchim(w) ? '이의' : '의');
  const NBODA= w => w + (hasBatchim(w) ? '이보다' : '보다');
  const WA   = w => w + (hasBatchim(w) ? '과' : '와');

  /* ── 사람 이름 — 언어마다 그 언어에서 자연스러운 이름을 따로 쓴다 ── */
  const NAMES = [
    { ko: '민수', en: 'Emma',   zh: '小明' },
    { ko: '지우', en: 'Liam',   zh: '小红' },
    { ko: '서연', en: 'Olivia', zh: '小刚' },
    { ko: '하준', en: 'Noah',   zh: '小美' },
    { ko: '다은', en: 'Mia',    zh: '小强' },
    { ko: '시우', en: 'Lucas',  zh: '小丽' },
    { ko: '유나', en: 'Ava',    zh: '小龙' },
    { ko: '도윤', en: 'Ethan',  zh: '小雨' },
    { ko: '예린', en: 'Sophie', zh: '小云' },
    { ko: '재호', en: 'Ben',    zh: '小杰' }
  ];

  /* ── 대상(사물) ────────────────────────────────────────────
     ko.u = 한국어 수량사 · zh.u = 중국어 양사 · en.n = 복수형 명사구.
     kinds = 그 사물이 자연스럽게 들어갈 수 있는 의미 유형.
       동물은 합병·구차(세고 비교하기)에만 쓴다 — "병아리 3마리를 먹었어요"나
       "병아리를 봉지에 담아요"가 되면 한국어가 통째로 망가진다.
     away = 줄어드는 방식(구잔): eat 먹다 · give 주다 · use 쓰다.
     groups = 묶음 단위(배수·포함)로 쓸 수 있는 그릇. */
  const ALL = ['합병', '첨가', '구잔', '구차', '배수', '등분', '포함'];
  const OBJECTS = [
    { id:'apple',   kinds:ALL, away:'eat',  groups:['box','bag'],
      ko:{n:'사과', u:'개'},   en:{n:'apples'},               zh:{n:'苹果', u:'个'} },
    { id:'tangerine', kinds:ALL, away:'eat', groups:['box','bag'],
      ko:{n:'귤', u:'개'},     en:{n:'tangerines'},           zh:{n:'橘子', u:'个'} },
    { id:'cookie',  kinds:ALL, away:'eat',  groups:['box','bag'],
      ko:{n:'쿠키', u:'개'},   en:{n:'cookies'},              zh:{n:'饼干', u:'块'} },
    { id:'candy',   kinds:ALL, away:'eat',  groups:['bag','box'],
      ko:{n:'사탕', u:'개'},   en:{n:'candies'},              zh:{n:'糖果', u:'颗'} },
    { id:'block',   kinds:ALL, away:'give', groups:['box','row'],
      ko:{n:'블록', u:'개'},   en:{n:'blocks'},               zh:{n:'积木', u:'块'} },
    { id:'paper',   kinds:ALL, away:'use',  groups:['bundle','bag'],
      ko:{n:'색종이', u:'장'}, en:{n:'sheets of colored paper'}, zh:{n:'彩纸', u:'张'} },
    { id:'sticker', kinds:ALL, away:'use',  groups:['bundle','bag'],
      ko:{n:'스티커', u:'장'}, en:{n:'stickers'},             zh:{n:'贴纸', u:'张'} },
    /* 딱지는 요즘 아이가 모르는 말이라 카드로 바꿨다(원장 지적, 2026-08-30).
       단위(장)·away·groups가 같아 그대로 대체된다. 소재를 새로 넣을 때도
       "지금 아이가 실제로 아는 물건인가"를 먼저 볼 것. */
    { id:'card',    kinds:ALL, away:'give', groups:['bundle','box'],
      ko:{n:'캐릭터 카드', u:'장'}, en:{n:'character cards'},  zh:{n:'角色卡片', u:'张'} },
    { id:'jelly',   kinds:ALL, away:'eat',  groups:['bag','box'],
      ko:{n:'젤리', u:'개'},   en:{n:'gummies'},              zh:{n:'软糖', u:'颗'} },
    { id:'doll',    kinds:ALL, away:'give', groups:['box'],
      ko:{n:'인형', u:'개'},   en:{n:'dolls'},                zh:{n:'玩偶', u:'个'} },
    { id:'pencil',  kinds:ALL, away:'give', groups:['bundle','box'],
      ko:{n:'연필', u:'자루'}, en:{n:'pencils'},              zh:{n:'铅笔', u:'支'} },
    { id:'note',    kinds:ALL, away:'give', groups:['box','bundle'],
      ko:{n:'공책', u:'권'},   en:{n:'notebooks'},            zh:{n:'笔记本', u:'本'} },
    { id:'storybook', kinds:['합병','첨가','구잔','구차','배수'], away:'give', groups:['box'],
      ko:{n:'동화책', u:'권'}, en:{n:'storybooks'},           zh:{n:'故事书', u:'本'} },
    { id:'rose',    kinds:['합병','첨가','구잔','구차','배수','등분'], away:'give', groups:['bundle'],
      ko:{n:'장미', u:'송이'}, en:{n:'roses'},                zh:{n:'玫瑰', u:'朵'} },
    { id:'chick',   kinds:['합병','구차'], away:null, groups:[],
      ko:{n:'병아리', u:'마리'}, en:{n:'chicks'},             zh:{n:'小鸡', u:'只'} },
    { id:'goldfish', kinds:['합병','구차'], away:null, groups:[],
      ko:{n:'금붕어', u:'마리'}, en:{n:'goldfish'},           zh:{n:'金鱼', u:'条'} },
    { id:'rabbit',  kinds:['합병','구차'], away:null, groups:[],
      ko:{n:'토끼', u:'마리'}, en:{n:'rabbits'},              zh:{n:'兔子', u:'只'} }
  ];

  /* 묶음 그릇 — 한국어는 그릇 이름이 곧 수량사다(4상자·4봉지·4줄·4묶음). */
  const GROUPS = {
    box:    { ko:{ n:'상자', u:'상자' }, en:{ one:'box',    many:'boxes'   }, zh:{ n:'盒子', u:'盒' } },
    bag:    { ko:{ n:'봉지', u:'봉지' }, en:{ one:'bag',    many:'bags'    }, zh:{ n:'袋子', u:'袋' } },
    row:    { ko:{ n:'줄',   u:'줄'   }, en:{ one:'row',    many:'rows'    }, zh:{ n:'排',   u:'排' } },
    bundle: { ko:{ n:'묶음', u:'묶음' }, en:{ one:'bundle', many:'bundles' }, zh:{ n:'捆',   u:'捆' } }
  };

  const GIVERS = [
    { ko:'삼촌', en:'an uncle',  zh:'叔叔' },
    { ko:'이모', en:'an aunt',   zh:'阿姨' },
    { ko:'선생님', en:'a teacher', zh:'老师' },
    { ko:'친구', en:'a friend',  zh:'朋友' }
  ];
  const TAKERS = [
    { ko:'동생', en:'a younger brother', zh:'弟弟' },
    { ko:'친구', en:'a friend',          zh:'朋友' },
    { ko:'짝꿍', en:'a classmate',       zh:'同桌' }
  ];

  /* ── 레벨 C: 분수·소수의 덧뺄. 재는 것이라 대상이 다르다 ──────
     cat = length(m·길이) · volume(L·양) · weight(kg·무게)
     표기는 나라별 초등 관례를 따른다 — 한국은 "1.4 m", 중국은 "1.4米",
     영어는 "1.4 meters". 분수는 세 언어 모두 3/5 꼴로 쓴다.
     vessel = 그것을 담는 그릇(병·물통·봉지). 큰/작은 두 개로 두 값을 가른다.
     ※ 길이는 그릇이 없어 빨강/파랑 두 개로 가른다. */
  const MEASURES = [
    { id:'ribbon', cat:'length', ko:{ n:'리본' }, en:{ n:'ribbon' }, zh:{ n:'丝带', mw:'条' } },
    { id:'string', cat:'length', ko:{ n:'끈' },   en:{ n:'string' }, zh:{ n:'绳子', mw:'条' } },
    { id:'wire',   cat:'length', ko:{ n:'철사' }, en:{ n:'wire' },   zh:{ n:'铁丝', mw:'根' } },
    { id:'juice',  cat:'volume', ko:{ n:'주스', v:'병' }, en:{ n:'juice', v:'bottle' }, zh:{ n:'果汁', v:'瓶' } },
    { id:'milk',   cat:'volume', ko:{ n:'우유', v:'병' }, en:{ n:'milk',  v:'bottle' }, zh:{ n:'牛奶', v:'瓶' } },
    { id:'water',  cat:'volume', ko:{ n:'물',   v:'물통' }, en:{ n:'water', v:'jug' },  zh:{ n:'水',   v:'水桶' } },
    { id:'flour',  cat:'weight', ko:{ n:'밀가루', v:'봉지' }, en:{ n:'flour', v:'bag' }, zh:{ n:'面粉', v:'袋' } },
    { id:'sugar',  cat:'weight', ko:{ n:'설탕', v:'봉지' }, en:{ n:'sugar', v:'bag' },  zh:{ n:'白糖', v:'袋' } }
  ];
  /* 재는 것의 단위·비교말·양 이름. 단위 뒤 조사는 한국어로 읽었을 때를 따른다
     — m·L은 '미터를·리터를'이라 를, kg는 '킬로그램을'이라 을. */
  const CAT = {
    length: { unit:{ ko:'m', en:'meters', zh:'米' }, unitEul:'를',
              qty: { ko:'길이', en:'length', zh:'长度' },
              moreQ:{ ko:'더 길까요', en:'longer', zh:'长' },
              addV:{ ko:'더 이어 붙였어요', en:'joined to it', zh:'又接上了' },
              cutV:{ ko:'잘라 썼어요', en:'cut off', zh:'剪掉了' },
              cutN:{ ko:'잘라 쓴', en:'cut off', zh:'剪掉的' } },
    volume: { unit:{ ko:'L', en:'liters', zh:'升' }, unitEul:'를',
              qty: { ko:'양', en:'amount', zh:'量' },
              moreQ:{ ko:'더 많을까요', en:'more', zh:'多' },
              addV:{ ko:'더 부었어요', en:'poured in', zh:'又倒进去了' },
              cutV:{ ko:'마셨어요', en:'drunk', zh:'喝掉了' },
              cutN:{ ko:'마신', en:'drunk', zh:'喝掉的' } },
    weight: { unit:{ ko:'kg', en:'kilograms', zh:'千克' }, unitEul:'을',
              qty: { ko:'무게', en:'weight', zh:'重量' },
              moreQ:{ ko:'더 무거울까요', en:'heavier', zh:'重' },
              addV:{ ko:'더 넣었어요', en:'added', zh:'又加进去了' },
              cutV:{ ko:'썼어요', en:'used', zh:'用掉了' },
              cutN:{ ko:'쓴', en:'used', zh:'用掉的' } }
  };

  /* ── 문제 푸는 데 필요 없는 수(WP1 need 모드) ────────────────
     "도움이 되는 내용 찾기"(§2 Ⅰ)를 기계로 옮긴 것. 값은 늘 정수라
     레벨 C(분수·소수)에서도 답이 정수로 남는다. */
  const EN_ORD = { 2:'2nd', 3:'3rd', 4:'4th', 5:'5th' };
  const NOISES = [
    { v:(rng)=>R(rng,6,11), ko:(A,v)=>`${NEUN(A)} ${v}살이에요.`,
      en:(A,v)=>`${A} is ${v} years old.`, zh:(A,v)=>`${A}今年${v}岁。` },
    { v:(rng)=>R(rng,2,5),  ko:(A,v)=>`교실은 ${v}층에 있어요.`,
      en:(A,v)=>`The classroom is on the ${EN_ORD[v]} floor.`, zh:(A,v)=>`教室在${v}楼。` },
    { v:(rng)=>R(rng,2,9),  ko:(A,v)=>`${NEUN(A)} ${v}번 버스를 타고 학교에 가요.`,
      en:(A,v)=>`${A} takes bus number ${v} to school.`, zh:(A,v)=>`${A}坐${v}路公交车上学。` }
  ];

  /* ── 수량 표기 ──────────────────────────────────────────── */
  const koQ = (o, n) => `${n}${o.ko.u}`;                 /* 5개 · 3송이 */
  const enQ = (o, n) => `${n} ${o.en.n}`;                /* 5 apples */
  const zhQ = (o, n) => `${n}${o.zh.u}${o.zh.n}`;        /* 5个苹果 */

  const OPS = { 합병:'+', 첨가:'+', 구잔:'−', 구차:'−', 배수:'×', 등분:'÷', 포함:'÷' };

  /* ============================================================
     상황 생성 — 이 함수 하나가 WP1·WP3의 공용 원천이다.
     반환값의 story/compact가 곧 문장이고, kind/op/n1/n2가 곧 채점 근거다.
     ============================================================ */
  function makeSituation(rng, opt) {
    const range = opt.range;                    /* 'A' | 'B' | 'C' */
    const kind  = opt.kind;
    if (range === 'C') return measureSituation(rng, kind, opt);
    return countSituation(rng, kind, range, opt);
  }

  /* ── 자연수 상황 (레벨 A·B) ───────────────────────────────── */
  function countSituation(rng, kind, range, opt) {
    const big = range === 'B';
    const objPool = OBJECTS.filter(o => o.kinds.indexOf(kind) >= 0);
    const o = pick(rng, objPool);
    const nameIdx = shuffle(rng, NAMES.map((_, i) => i)).slice(0, 2);
    const A = NAMES[nameIdx[0]], B = NAMES[nameIdx[1]];

    let n1, n2, gid = null, g = null;
    if (kind === '배수') {
      const pool = o.groups.length ? o.groups : ['box'];
      gid = pick(rng, pool); g = GROUPS[gid];
      n1 = big ? R(rng, 3, 12) : R(rng, 2, 9);
      n2 = big ? R(rng, 3, 9)  : R(rng, 2, 6);
      if (n2 === n1) n2 = n1 > 4 ? n1 - 1 : n1 + 1;   /* 두 수가 같으면 주어진 것이 흐려진다 */
    } else if (kind === '등분') {
      n2 = R(rng, 2, big ? 8 : 5);
      n1 = n2 * R(rng, 2, big ? 9 : 6);
    } else if (kind === '포함') {
      const pool = o.groups.filter(x => x === 'box' || x === 'bag');
      gid = pool.length ? pick(rng, pool) : 'bag'; g = GROUPS[gid];
      n2 = R(rng, 2, big ? 8 : 5);
      n1 = n2 * R(rng, 2, big ? 9 : 6);
    } else if (kind === '합병' || kind === '첨가') {
      n1 = big ? R(rng, 12, 60) : R(rng, 3, 12);
      n2 = big ? R(rng, 8, 40)  : R(rng, 2, 9);
      if (n2 === n1) n2 = n1 > 4 ? n1 - 1 : n1 + 1;
    } else {                                     /* 구잔 · 구차 — n1 > n2 */
      n1 = big ? R(rng, 25, 90) : R(rng, 6, 20);
      n2 = big ? R(rng, 6, n1 - 5) : R(rng, 2, n1 - 2);
    }

    const giver = pick(rng, GIVERS), taker = pick(rng, TAKERS);
    const s = { range, kind, op: OPS[kind], n1, n2, o, A, B, gid, g, giver, taker,
                unitKo: o.ko.u, qty: { ko:'수', en:'number', zh:'数量' } };

    /* 줄어드는 방식에 맞는 서술 — 먹다/주다/쓰다 */
    const away = o.away || 'give';
    const awayKo =
      away === 'eat' ? `그중 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} 먹었어요.`
      : away === 'use' ? `그중 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} 썼어요.`
      : `그중 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} ${taker.ko}에게 주었어요.`;
    const awayEn =
      away === 'eat' ? `${A.en} ate ${n2} of them.`
      : away === 'use' ? `${A.en} used ${n2} of them.`
      : `${A.en} gave ${n2} of them to ${taker.en}.`;
    const awayZh =
      away === 'eat' ? `吃掉了${n2}${o.zh.u}。`
      : away === 'use' ? `用掉了${n2}${o.zh.u}。`
      : `送给${taker.zh}${n2}${o.zh.u}。`;
    s.awayKind = away;

    if (kind === '합병') {
      s.story = {
        ko: { sents: [`${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)}, ${NEUN(B.ko)} ${koQ(o, n2)} 가지고 있어요.`],
              q: `두 사람이 가진 ${EUN(o.ko.n)} 모두 몇 ${o.ko.u}일까요?` },
        en: { sents: [`${A.en} has ${enQ(o, n1)} and ${B.en} has ${enQ(o, n2)}.`],
              q: `How many ${o.en.n} do they have altogether?` },
        zh: { sents: [`${A.zh}有${zhQ(o, n1)}，${B.zh}有${zhQ(o, n2)}。`],
              q: `两个人一共有几${o.zh.u}${o.zh.n}？` }
      };
      s.compact = {
        ko: `${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)}, ${NEUN(B.ko)} ${koQ(o, n2)} 가지고 있어요. 모두 몇 ${o.ko.u}일까요?`,
        en: `${A.en} has ${enQ(o, n1)} and ${B.en} has ${enQ(o, n2)}. How many in all?`,
        zh: `${A.zh}有${zhQ(o, n1)}，${B.zh}有${zhQ(o, n2)}。一共有几${o.zh.u}？`
      };
      s.targets = {
        ko: [`두 사람이 가진 ${o.ko.n}의 수`, `${NGA(A.ko)} 가진 ${o.ko.n}의 수`, `${NGA(B.ko)} 가진 ${o.ko.n}의 수`],
        en: [`the number of ${o.en.n} they have altogether`, `the number of ${o.en.n} ${A.en} has`, `the number of ${o.en.n} ${B.en} has`],
        zh: [`两个人一共有的${o.zh.n}数`, `${A.zh}有的${o.zh.n}数`, `${B.zh}有的${o.zh.n}数`]
      };
      s.givens = [
        { v: n1, ko:`${NGA(A.ko)} 가진 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} does ${A.en} have?`, zh:`${A.zh}有几${o.zh.u}${o.zh.n}？` },
        { v: n2, ko:`${NGA(B.ko)} 가진 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} does ${B.en} have?`, zh:`${B.zh}有几${o.zh.u}${o.zh.n}？` }
      ];
    } else if (kind === '첨가') {
      s.story = {
        ko: { sents: [`${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)} 가지고 있었어요.`,
                      `${giver.ko}에게 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} 더 받았어요.`],
              q: `${NUI(A.ko)} ${EUN(o.ko.n)} 모두 몇 ${o.ko.u}일까요?` },
        en: { sents: [`${A.en} had ${enQ(o, n1)}.`,
                      `${A.en} got ${n2} more ${o.en.n} from ${giver.en}.`],
              q: `How many ${o.en.n} does ${A.en} have now?` },
        zh: { sents: [`${A.zh}原来有${zhQ(o, n1)}。`,
                      `${giver.zh}又给了${A.zh}${n2}${o.zh.u}。`],
              q: `${A.zh}现在一共有几${o.zh.u}${o.zh.n}？` }
      };
      s.compact = {
        ko: `${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)} 가지고 있었는데 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} 더 받았어요. 모두 몇 ${o.ko.u}일까요?`,
        en: `${A.en} had ${enQ(o, n1)} and got ${n2} more. How many in all?`,
        zh: `${A.zh}原来有${zhQ(o, n1)}，又得到了${n2}${o.zh.u}。一共有几${o.zh.u}？`
      };
      s.targets = {
        ko: [`${NGA(A.ko)} 지금 가진 ${o.ko.n}의 수`, `${NGA(A.ko)} 처음에 가지고 있던 ${o.ko.n}의 수`, `${NGA(A.ko)} 더 받은 ${o.ko.n}의 수`],
        en: [`the number of ${o.en.n} ${A.en} has now`, `the number of ${o.en.n} ${A.en} had at first`, `the number of ${o.en.n} ${A.en} got`],
        zh: [`${A.zh}现在有的${o.zh.n}数`, `${A.zh}原来有的${o.zh.n}数`, `${A.zh}又得到的${o.zh.n}数`]
      };
      s.givens = [
        { v: n1, ko:`${NGA(A.ko)} 처음에 가지고 있던 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} did ${A.en} have at first?`, zh:`${A.zh}原来有几${o.zh.u}${o.zh.n}？` },
        { v: n2, ko:`${NGA(A.ko)} 더 받은 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many more ${o.en.n} did ${A.en} get?`, zh:`${A.zh}又得到了几${o.zh.u}${o.zh.n}？` }
      ];
    } else if (kind === '구잔') {
      const awayNounKo = away === 'eat' ? '먹은' : away === 'use' ? '쓴' : `${taker.ko}에게 준`;
      const awayNounEn = away === 'eat' ? 'ate' : away === 'use' ? 'used' : 'gave away';
      /* did 뒤에는 원형이 와야 한다 — "did Ethan gave away"는 비문이다.
         과거형(awayNounEn)은 평서문에, 원형(awayVerbEn)은 의문문에 쓴다. */
      const awayVerbEn = away === 'eat' ? 'eat' : away === 'use' ? 'use' : 'give away';
      const awayNounZh = away === 'eat' ? '吃掉的' : away === 'use' ? '用掉的' : '送出的';
      s.story = {
        ko: { sents: [`${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)} 가지고 있었어요.`, awayKo],
              q: `남은 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?` },
        en: { sents: [`${A.en} had ${enQ(o, n1)}.`, awayEn],
              q: `How many ${o.en.n} are left?` },
        zh: { sents: [`${A.zh}原来有${zhQ(o, n1)}。`, awayZh],
              q: `还剩几${o.zh.u}${o.zh.n}？` }
      };
      s.compact = {
        ko: `${o.ko.n} ${koQ(o, n1)} 중에서 ${koQ(o, n2)}${hasBatchim(o.ko.u) ? '을' : '를'} ${away === 'eat' ? '먹었어요' : away === 'use' ? '썼어요' : taker.ko + '에게 주었어요'}. 남은 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`,
        en: `${A.en} had ${enQ(o, n1)} and ${awayNounEn} ${n2}. How many are left?`,
        zh: `原来有${zhQ(o, n1)}，${away === 'eat' ? '吃掉' : away === 'use' ? '用掉' : '送出'}了${n2}${o.zh.u}。还剩几${o.zh.u}？`
      };
      s.targets = {
        ko: [`남은 ${o.ko.n}의 수`, `${NGA(A.ko)} 처음에 가지고 있던 ${o.ko.n}의 수`, `${NGA(A.ko)} ${awayNounKo} ${o.ko.n}의 수`],
        en: [`the number of ${o.en.n} that are left`, `the number of ${o.en.n} ${A.en} had at first`, `the number of ${o.en.n} ${A.en} ${awayNounEn}`],
        zh: [`剩下的${o.zh.n}数`, `${A.zh}原来有的${o.zh.n}数`, `${awayNounZh}${o.zh.n}数`]
      };
      s.givens = [
        { v: n1, ko:`${NGA(A.ko)} 처음에 가지고 있던 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} did ${A.en} have at first?`, zh:`${A.zh}原来有几${o.zh.u}${o.zh.n}？` },
        { v: n2, ko:`${NGA(A.ko)} ${awayNounKo} ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} did ${A.en} ${awayVerbEn}?`, zh:`${awayNounZh}${o.zh.n}有几${o.zh.u}？` }
      ];
    } else if (kind === '구차') {
      s.story = {
        ko: { sents: [`${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)}, ${NEUN(B.ko)} ${koQ(o, n2)} 가지고 있어요.`],
              q: `${NEUN(A.ko)} ${NBODA(B.ko)} ${EUL(o.ko.n)} 몇 ${o.ko.u} 더 많이 가지고 있을까요?` },
        en: { sents: [`${A.en} has ${enQ(o, n1)} and ${B.en} has ${enQ(o, n2)}.`],
              q: `How many more ${o.en.n} does ${A.en} have than ${B.en}?` },
        zh: { sents: [`${A.zh}有${zhQ(o, n1)}，${B.zh}有${zhQ(o, n2)}。`],
              q: `${A.zh}比${B.zh}多几${o.zh.u}${o.zh.n}？` }
      };
      s.compact = {
        ko: `${NEUN(A.ko)} ${EUL(o.ko.n)} ${koQ(o, n1)}, ${NEUN(B.ko)} ${koQ(o, n2)} 가지고 있어요. ${NEUN(A.ko)} ${NBODA(B.ko)} 몇 ${o.ko.u} 더 많을까요?`,
        en: `${A.en} has ${enQ(o, n1)} and ${B.en} has ${enQ(o, n2)}. How many more does ${A.en} have?`,
        zh: `${A.zh}有${zhQ(o, n1)}，${B.zh}有${zhQ(o, n2)}。${A.zh}比${B.zh}多几${o.zh.u}？`
      };
      s.targets = {
        ko: [`${NGA(A.ko)} ${NBODA(B.ko)} 더 많이 가진 ${o.ko.n}의 수`, `${NGA(A.ko)} 가진 ${o.ko.n}의 수`, `${NGA(B.ko)} 가진 ${o.ko.n}의 수`],
        en: [`how many more ${o.en.n} ${A.en} has than ${B.en}`, `the number of ${o.en.n} ${A.en} has`, `the number of ${o.en.n} ${B.en} has`],
        zh: [`${A.zh}比${B.zh}多的${o.zh.n}数`, `${A.zh}有的${o.zh.n}数`, `${B.zh}有的${o.zh.n}数`]
      };
      s.givens = [
        { v: n1, ko:`${NGA(A.ko)} 가진 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} does ${A.en} have?`, zh:`${A.zh}有几${o.zh.u}${o.zh.n}？` },
        { v: n2, ko:`${NGA(B.ko)} 가진 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} does ${B.en} have?`, zh:`${B.zh}有几${o.zh.u}${o.zh.n}？` }
      ];
    } else if (kind === '배수') {
      const gk = g.ko.n, gu = g.ko.u;
      const inKo = gid === 'row'
        ? `${EUL(o.ko.n)} 한 줄에 ${koQ(o, n1)}씩 ${n2}줄로 놓았어요.`
        /* 묶음은 "들어 있다"가 아니라 "묶여 있다" — 그릇마다 서술이 다르다 */
        : `한 ${gk}에 ${IGA(o.ko.n)} ${koQ(o, n1)}씩 ${gid === 'bundle' ? '묶여' : '들어'} 있어요. 이런 ${IGA(gk)} ${n2}${gu} 있어요.`;
      const inEn = gid === 'row'
        ? `${enQ(o, n1)} are placed in each row, and there are ${n2} ${g.en.many}.`
        : `Each ${g.en.one} holds ${enQ(o, n1)}, and there are ${n2} ${g.en.many}.`;
      const inZh = gid === 'row'
        ? `每排摆${zhQ(o, n1)}，一共有${n2}${g.zh.u}。`
        : `每${g.zh.u}装${zhQ(o, n1)}，一共有${n2}${g.zh.u}。`;
      s.story = {
        ko: { sents: [inKo], q: `${EUN(o.ko.n)} 모두 몇 ${o.ko.u}일까요?` },
        en: { sents: [inEn], q: `How many ${o.en.n} are there in all?` },
        zh: { sents: [inZh], q: `${o.zh.n}一共有几${o.zh.u}？` }
      };
      s.compact = {
        ko: `${inKo} ${EUN(o.ko.n)} 모두 몇 ${o.ko.u}일까요?`,
        en: `${inEn} How many ${o.en.n} in all?`,
        zh: `${inZh}${o.zh.n}一共有几${o.zh.u}？`
      };
      s.targets = {
        ko: [`${gk} 전체에 있는 ${o.ko.n}의 수`, `한 ${gk}에 ${gid === 'bundle' ? '묶인' : '든'} ${o.ko.n}의 수`, `${gk}의 수`],
        en: [`the total number of ${o.en.n}`, `the number of ${o.en.n} in one ${g.en.one}`, `the number of ${g.en.many}`],
        zh: [`${o.zh.n}的总数`, `每${g.zh.u}里的${o.zh.n}数`, `${g.zh.n}的数量`]
      };
      s.givens = [
        { v: n1, ko:`한 ${gk}에 ${gid === 'bundle' ? '묶인' : '든'} ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} are in one ${g.en.one}?`, zh:`每${g.zh.u}里有几${o.zh.u}${o.zh.n}？` },
        { v: n2, ko:`${EUN(gk)} 몇 ${gu} 있을까요?`, en:`How many ${g.en.many} are there?`, zh:`一共有几${g.zh.u}？` }
      ];
    } else if (kind === '등분') {
      s.story = {
        ko: { sents: [`${o.ko.n} ${koQ(o, n1)}${hasBatchim(o.ko.u) ? '을' : '를'} ${n2}명이 똑같이 나누어 가져요.`],
              q: `한 명이 몇 ${o.ko.u}씩 가지게 될까요?` },
        en: { sents: [`${enQ(o, n1)} are shared equally among ${n2} children.`],
              q: `How many ${o.en.n} does each child get?` },
        zh: { sents: [`把${zhQ(o, n1)}平均分给${n2}个小朋友。`],
              q: `每人分到几${o.zh.u}${o.zh.n}？` }
      };
      s.compact = {
        ko: `${o.ko.n} ${koQ(o, n1)}${hasBatchim(o.ko.u) ? '을' : '를'} ${n2}명이 똑같이 나누어 가져요. 한 명이 몇 ${o.ko.u}씩일까요?`,
        en: `${enQ(o, n1)} are shared equally among ${n2} children. How many does each get?`,
        zh: `把${zhQ(o, n1)}平均分给${n2}个小朋友。每人分到几${o.zh.u}？`
      };
      s.targets = {
        ko: [`한 명이 가지게 되는 ${o.ko.n}의 수`, `전체 ${o.ko.n}의 수`, `나누어 가지는 사람의 수`],
        en: [`the number of ${o.en.n} each child gets`, `the total number of ${o.en.n}`, `the number of children`],
        zh: [`每人分到的${o.zh.n}数`, `${o.zh.n}的总数`, `分的人数`]
      };
      s.givens = [
        { v: n1, ko:`전체 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} are there in all?`, zh:`${o.zh.n}一共有几${o.zh.u}？` },
        { v: n2, ko:`나누어 가지는 사람은 몇 명일까요?`, en:`How many children share them?`, zh:`有几个小朋友一起分？` }
      ];
    } else {                                    /* 포함 */
      const gk = g.ko.n, gu = g.ko.u;
      s.story = {
        ko: { sents: [`${o.ko.n} ${koQ(o, n1)}${hasBatchim(o.ko.u) ? '을' : '를'} 한 ${gk}에 ${koQ(o, n2)}씩 담아요.`],
              q: `${IGA(gk)} 몇 ${gu} 필요할까요?` },
        en: { sents: [`${enQ(o, n1)} are packed ${n2} to a ${g.en.one}.`],
              q: `How many ${g.en.many} are needed?` },
        zh: { sents: [`把${zhQ(o, n1)}每${n2}${o.zh.u}装一${g.zh.u}。`],
              q: `需要几${g.zh.u}？` }
      };
      s.compact = {
        ko: `${o.ko.n} ${koQ(o, n1)}${hasBatchim(o.ko.u) ? '을' : '를'} 한 ${gk}에 ${koQ(o, n2)}씩 담아요. ${IGA(gk)} 몇 ${gu} 필요할까요?`,
        en: `${enQ(o, n1)} are packed ${n2} to a ${g.en.one}. How many ${g.en.many} are needed?`,
        zh: `把${zhQ(o, n1)}每${n2}${o.zh.u}装一${g.zh.u}。需要几${g.zh.u}？`
      };
      s.targets = {
        ko: [`필요한 ${gk}의 수`, `전체 ${o.ko.n}의 수`, `한 ${gk}에 담는 ${o.ko.n}의 수`],
        en: [`the number of ${g.en.many} needed`, `the total number of ${o.en.n}`, `the number of ${o.en.n} in one ${g.en.one}`],
        zh: [`需要的${g.zh.n}数`, `${o.zh.n}的总数`, `每${g.zh.u}装的${o.zh.n}数`]
      };
      s.givens = [
        { v: n1, ko:`전체 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} are there in all?`, zh:`${o.zh.n}一共有几${o.zh.u}？` },
        { v: n2, ko:`한 ${gk}에 담는 ${EUN(o.ko.n)} 몇 ${o.ko.u}일까요?`, en:`How many ${o.en.n} go into one ${g.en.one}?`, zh:`每${g.zh.u}装几${o.zh.u}${o.zh.n}？` }
      ];
    }
    return s;
  }

  /* ── 분수·소수 상황 (레벨 C) ───────────────────────────────
     계산은 일부러 쉽게 둔다 — 여기서 재는 것은 계산력이 아니라 이해력이다
     (같은 분모의 진분수, 또는 소수 첫째 자리까지).
     ⚠️ 이야기에 사람이 반드시 나와야 한다. WP1 need 모드가 "민수는 8살이에요"
     같은 잡음 문장을 이야기 중간에 끼워 넣기 때문에, 주인공 없는 문장 사이에
     넣으면 글이 통째로 어색해진다.
     ⚠️ 답이 정수여야 하므로 C에는 givens(주어진 값 찾아 쓰기)를 두지 않는다 —
     주어진 값이 분수·소수라 숫자패드로 받을 수 없다. */
  function measureSituation(rng, kind, opt) {
    const m = pick(rng, MEASURES);
    const c = CAT[m.cat];
    const isLen = m.cat === 'length';
    const frac = opt.numeric === 'fraction' || (opt.numeric === 'mix' && rng() < 0.4);
    let n1, n2, t1, t2, den = 0;   /* den — 분모. 답을 3/5처럼 **표기**로 되돌릴 때 필요하다.
                                      0.6에서 분모를 되짚을 수는 없고, t1을 파싱하면
                                      표기가 바뀔 때 조용히 깨진다(WP5 참조). */
    if (frac) {
      const d = pick(rng, [4, 5, 6, 8, 10]);
      den = d;
      if (kind === '합병' || kind === '첨가') {
        let a = R(rng, 1, d - 2), b = R(rng, 1, d - 1 - a);
        /* 두 분자가 같으면 WP3 expr의 보기 `t1 − t2`와 `t2 − t1`이 같은 글자가 되어
           정답이 둘이 된다 — 검사기가 잡아 준 자리다(2026-08-29). */
        if (a === b) b = (b > 1) ? b - 1 : 2;
        n1 = a / d; n2 = b / d; t1 = a + '/' + d; t2 = b + '/' + d;
      } else {                                   /* 구잔·구차 — n1 > n2 */
        const a = R(rng, 2, d - 1), b = R(rng, 1, a - 1);
        n1 = a / d; n2 = b / d; t1 = a + '/' + d; t2 = b + '/' + d;
      }
    } else {
      if (kind === '합병' || kind === '첨가') {
        n1 = R(rng, 11, 45) / 10; n2 = R(rng, 2, 9) / 10;
      } else {
        n1 = R(rng, 15, 48) / 10;
        n2 = R(rng, 2, Math.max(3, Math.round(n1 * 10) - 4)) / 10;
      }
      n1 = Math.round(n1 * 10) / 10; n2 = Math.round(n2 * 10) / 10;
      /* 소수 첫째 자리가 0이면 "1 kg"으로 찍혀 소수 문제로 안 보인다 */
      if (Math.round(n1 * 10) % 10 === 0) n1 = Math.round(n1 * 10 - 1) / 10;
      if (Math.round(n2 * 10) % 10 === 0) n2 = Math.round(n2 * 10 + 1) / 10;
      if (kind !== '합병' && kind !== '첨가' && n2 >= n1) n2 = Math.round(n1 * 10 - 3) / 10;
      t1 = String(n1); t2 = String(n2);
    }

    /* 합병은 두 그릇을 '큰 그릇 / 작은 그릇'으로 부른다(아래 labA·labB). 그런데
       분수 갈래는 두 분자를 따로 뽑기 때문에 **큰 그릇이 작은 그릇보다 적게 든**
       이야기가 나온다(큰 병 3/10 L · 작은 병 5/10 L). 그림으로 헤아린 아이가
       바르게 생각하고도 틀리는 자리라 이름과 양을 맞춘다 — 큰 쪽에 큰 수를 준다.
       ⚠️ rng를 쓰지 않는다(자리만 바꾼다) — 같은 학습지의 다른 문항이 밀리지 않는다.
       합은 그대로라 **정답은 바뀌지 않는다**(레벨 C의 답은 보기 번호이거나 잡음 수다).
       길이는 이름표가 빨강·파랑이라 크기를 말하지 않으므로 건드리지 않는다.
       구차도 같은 이름표를 쓰지만 위에서 이미 n1 > n2를 못 박아 둔다. */
    if (kind === '합병' && !isLen && n2 > n1) {
      const nx = n1; n1 = n2; n2 = nx;
      const tx = t1; t1 = t2; t2 = tx;
    }

    const A = pick(rng, NAMES);
    const u = c.unit, n = m.ko.n, uE = c.unitEul;
    const s = { range:'C', kind, op: OPS[kind], n1, n2, t1, t2, o: m, cat: m.cat, A, B: null,
                unitKo: u.ko, frac, den, qty: c.qty, givens: null };

    /* 두 값을 가르는 이름표 — 길이는 빨강/파랑, 나머지는 큰 그릇/작은 그릇 */
    const labA = isLen
      ? { ko:`빨간 ${n}`, en:`the red ${m.en.n}`, zh:`红色的${m.zh.n}` }
      : { ko:`큰 ${m.ko.v}에 든 ${n}`, en:`the ${m.en.n} in the big ${m.en.v}`, zh:`大${m.zh.v}里的${m.zh.n}` };
    const labB = isLen
      ? { ko:`파란 ${n}`, en:`the blue ${m.en.n}`, zh:`蓝色的${m.zh.n}` }
      : { ko:`작은 ${m.ko.v}에 든 ${n}`, en:`the ${m.en.n} in the small ${m.en.v}`, zh:`小${m.zh.v}里的${m.zh.n}` };
    /* 영어에서 "the ~ of" 뒤에 붙일 꼴. labA를 그대로 넣으면 관사가 겹친다
       ("the amount of the milk in the big bottle"). */
    const ofA = isLen ? `the red ${m.en.n}` : `${m.en.n} in the big ${m.en.v}`;
    const ofB = isLen ? `the blue ${m.en.n}` : `${m.en.n} in the small ${m.en.v}`;

    const pairKo = isLen
      ? `${NEUN(A.ko)} 빨간 ${n} ${t1} ${u.ko}와 파란 ${n} ${t2} ${u.ko}를 가지고 있어요.`
      : `${NUI(A.ko)} 큰 ${m.ko.v}에는 ${IGA(n)} ${t1} ${u.ko}, 작은 ${m.ko.v}에는 ${t2} ${u.ko} 들어 있어요.`;
    const pairEn = isLen
      ? `${A.en} has a red ${m.en.n} ${t1} ${u.en} long and a blue ${m.en.n} ${t2} ${u.en} long.`
      : `${A.en}'s big ${m.en.v} holds ${t1} ${u.en} of ${m.en.n}, and the small ${m.en.v} holds ${t2} ${u.en}.`;
    const pairZh = isLen
      ? `${A.zh}有一${m.zh.mw}长${t1}${u.zh}的红色${m.zh.n}和一${m.zh.mw}长${t2}${u.zh}的蓝色${m.zh.n}。`
      : `${A.zh}的大${m.zh.v}里有${t1}${u.zh}${m.zh.n}，小${m.zh.v}里有${t2}${u.zh}。`;

    /* 한 덩이짜리 첫 문장(첨가·구잔) */
    const oneKo = isLen
      ? `${NEUN(A.ko)} 길이가 ${t1} ${u.ko}인 ${EUL(n)} 가지고 있었어요.`
      : `${NUI(A.ko)} ${m.ko.v}에 ${IGA(n)} ${t1} ${u.ko} 있었어요.`;
    const oneEn = isLen
      ? `${A.en} had a ${m.en.n} ${t1} ${u.en} long.`
      : `${A.en}'s ${m.en.v} held ${t1} ${u.en} of ${m.en.n}.`;
    const oneZh = isLen
      ? `${A.zh}有一${m.zh.mw}长${t1}${u.zh}的${m.zh.n}。`
      : `${A.zh}的${m.zh.v}里有${t1}${u.zh}${m.zh.n}。`;

    if (kind === '합병') {
      s.story = {
        ko: { sents:[pairKo], q: isLen ? `두 ${EUL(n)} 이으면 모두 몇 ${u.ko}일까요?` : `${EUN(n)} 모두 몇 ${u.ko}일까요?` },
        en: { sents:[pairEn], q: isLen ? `How long are the two ${m.en.n}s together?` : `How much ${m.en.n} is there altogether?` },
        zh: { sents:[pairZh], q: isLen ? `两${m.zh.mw}${m.zh.n}接起来一共有多长？` : `${m.zh.n}一共有多少${u.zh}？` }
      };
      s.targets = {
        ko: [ isLen ? `두 ${EUL(n)} 합한 ${c.qty.ko}` : `두 ${m.ko.v}에 든 ${EUL(n)} 합한 ${c.qty.ko}`,
              `${labA.ko}의 ${c.qty.ko}`, `${labB.ko}의 ${c.qty.ko}` ],
        en: [ `the total ${c.qty.en} of both`, `the ${c.qty.en} of ${ofA}`, `the ${c.qty.en} of ${ofB}` ],
        zh: [ `两者合起来的${c.qty.zh}`, `${labA.zh}的${c.qty.zh}`, `${labB.zh}的${c.qty.zh}` ]
      };
    } else if (kind === '구차') {
      s.story = {
        ko: { sents:[pairKo], q:`${EUN(labA.ko)} ${labB.ko}보다 몇 ${u.ko} ${c.moreQ.ko}?` },
        en: { sents:[pairEn], q:`How much ${c.moreQ.en} is ${labA.en} than ${labB.en}?` },
        zh: { sents:[pairZh], q:`${labA.zh}比${labB.zh}${c.moreQ.zh}多少${u.zh}？` }
      };
      s.targets = {
        /* "더 무거운 무게"처럼 겹말이 되지 않게 '차이'로 쓴다 */
        ko: [ `${WA(labA.ko)} ${labB.ko}의 ${c.qty.ko} 차이`, `${labA.ko}의 ${c.qty.ko}`, `${labB.ko}의 ${c.qty.ko}` ],
        en: [ isLen ? `how much ${c.moreQ.en} the red ${m.en.n} is`
                    : `how much ${c.moreQ.en} ${m.en.n} is in the big ${m.en.v}`,
              `the ${c.qty.en} of ${ofA}`, `the ${c.qty.en} of ${ofB}` ],
        zh: [ `${labA.zh}比${labB.zh}${c.moreQ.zh}出的部分`, `${labA.zh}的${c.qty.zh}`, `${labB.zh}的${c.qty.zh}` ]
      };
    } else if (kind === '첨가') {
      s.story = {
        ko: { sents:[oneKo, `여기에 ${t2} ${u.ko}${uE} ${c.addV.ko}.`],
              q: isLen ? `${EUN(n)} 모두 몇 ${u.ko}가 되었을까요?` : `${m.ko.v}의 ${EUN(n)} 모두 몇 ${u.ko}일까요?` },
        en: { sents:[oneEn, `${t2} ${u.en} more was ${c.addV.en}.`],
              q: isLen ? `How long is the ${m.en.n} now?` : `How much ${m.en.n} is in the ${m.en.v} now?` },
        zh: { sents:[oneZh, `${c.addV.zh}${t2}${u.zh}。`],
              q: isLen ? `现在${m.zh.n}一共有多长？` : `现在${m.zh.v}里一共有多少${u.zh}？` }
      };
      s.targets = {
        ko: [ `더한 뒤의 전체 ${c.qty.ko}`, `처음에 있던 ${c.qty.ko}`, `나중에 더한 ${c.qty.ko}` ],
        en: [ `the total ${c.qty.en} after adding`, `the ${c.qty.en} at first`, `the ${c.qty.en} that was added` ],
        zh: [ `加进去以后的总${c.qty.zh}`, `原来的${c.qty.zh}`, `后来加进去的${c.qty.zh}` ]
      };
    } else {                                     /* 구잔 */
      s.story = {
        ko: { sents:[oneKo, `그중 ${t2} ${u.ko}${uE} ${c.cutV.ko}.`], q:`남은 ${EUN(n)} 몇 ${u.ko}일까요?` },
        en: { sents:[oneEn, `${t2} ${u.en} of it was ${c.cutV.en}.`],
              q: isLen ? `How long is the ${m.en.n} that is left?` : `How much ${m.en.n} is left?` },
        zh: { sents:[oneZh, `${c.cutV.zh}${t2}${u.zh}。`],
              q: isLen ? `剩下的${m.zh.n}有多长？` : `还剩多少${u.zh}？` }
      };
      s.targets = {
        ko: [ `남은 ${c.qty.ko}`, `처음에 있던 ${c.qty.ko}`, `${c.cutN.ko} ${c.qty.ko}` ],
        en: [ `the ${c.qty.en} that is left`, `the ${c.qty.en} at first`, `the ${c.qty.en} that was ${c.cutN.en}` ],
        zh: [ `剩下的${c.qty.zh}`, `原来的${c.qty.zh}`, `${c.cutN.zh}${c.qty.zh}` ]
      };
    }
    /* WP3 same 모드의 보기로 쓰는 짧은 꼴 — C는 문장이 원래 짧아 그대로 쓴다 */
    s.compact = {
      ko: s.story.ko.sents.join(' ') + ' ' + s.story.ko.q,
      en: s.story.en.sents.join(' ') + ' ' + s.story.en.q,
      zh: s.story.zh.sents.join('') + s.story.zh.q
    };
    return s;
  }

  /* ── 문장 조립 ──────────────────────────────────────────── */
  function storyText(s, lang, noise) {
    const st = s.story[lang];
    const sents = st.sents.slice();
    if (noise) sents.splice(Math.min(noise.pos, sents.length), 0, noise.text[lang]);
    /* 중국어는 문장 사이에 빈칸을 두지 않는다 — 한국어·영어와 같이 join하면
       "小明有5个苹果。 小红有3个。"처럼 어색해진다. */
    const sep = lang === 'zh' ? '' : ' ';
    return sents.join(sep) + sep + st.q;
  }
  function numStr(s, which) {                    /* 식에 쓸 수 표기 */
    return s.range === 'C' ? (which === 1 ? s.t1 : s.t2) : String(which === 1 ? s.n1 : s.n2);
  }

  /* 의미 유형 뽑기 — 구차에 가중치를 준다(§3-2의 함정 자리) */
  function pickKind(rng, range, weights) {
    const bag = [];
    Object.keys(weights).forEach(k => { for (let i = 0; i < weights[k]; i++) bag.push(k); });
    return pick(rng, bag);
  }
  /* params.kinds — 의미 유형을 좁히는 선택적 허용 목록 (2026-09-16).
     원장 지시 "문장제도 과정마다 다르게 나오게 해 줘": 곱셈을 배우는 과정에서
     덧셈 문장제가 나오면 그 과정을 점검하는 게 아니다. 부르는 쪽이 그 과정이
     실제로 연습하는 연산에 맞는 유형만 넘긴다.
     허용 목록에 이 range가 쓸 수 있는 유형이 하나도 없으면 원래 표를 그대로 쓴다 —
     좁히려다 아무것도 못 고르는 상황을 만들지 않는다. */
  function weightsFor(range, allow) {
    const base = KIND_W[range] || KIND_W.A;
    if (!allow || !allow.length) return base;
    const w = {};
    allow.forEach(k => { if (base[k] != null) w[k] = base[k]; });
    return Object.keys(w).length ? w : base;
  }
  /* 고정 표(INFO_KINDS·BOX_KINDS)를 허용 목록과 교집합 — 그 문제 형식이 원래
     쓸 수 있는 유형 밖으로 나가지 않으면서 과정에 맞게 좁힌다. 교집합이 비면
     원래 표 그대로(형식이 성립하지 않는 좁히기는 무시한다). */
  function narrow(table, allow) {
    if (!allow || !allow.length) return table;
    const w = {};
    allow.forEach(k => { if (table[k] != null) w[k] = table[k]; });
    return Object.keys(w).length ? w : table;
  }
  const KIND_W = {
    A: { 합병:2, 첨가:2, 구잔:2, 구차:3, 배수:2 },
    B: { 합병:2, 첨가:2, 구잔:2, 구차:3, 배수:2, 등분:2, 포함:2 },
    C: { 합병:2, 첨가:2, 구잔:2, 구차:3 }
  };

  /* 보기 묶음 만들기 — 정답 위치를 매번 섞어 답이 한쪽으로 쏠리지 않게 한다 */
  function buildChoices(rng, langsArr, correctIdx) {
    const order = shuffle(rng, langsArr[0].map((_, i) => i));
    const out = { ko:[], en:[], zh:[] }, keys = ['ko', 'en', 'zh'];
    order.forEach(src => keys.forEach((k, ki) => out[k].push(langsArr[ki][src])));
    return { choices: out, answer: order.indexOf(correctIdx) + 1 };
  }

  /* 문항 조립 — 화면(prompt 3개 언어)과 인쇄(word·wordAsk·choices)를 같이 낸다.
     word 계열은 예전엔 한국어 문자열이었다. 인쇄가 한국어 한 벌만 찍었기 때문인데
     (app/exam.js), 그 전제가 2026-08-30에 없어졌다 — 인쇄도 세 언어를 찍는다.
     그렇다고 같은 문장을 또 만들지는 않는다: prompt를 조립할 때 이미 쓴 story·ask·
     choices 세 벌을 그대로 넘겨, 인쇄·화면이 그때그때 한 벌을 고른다.
     ⚠️ 이 셋은 {ko,en,zh} 객체다 — 읽는 쪽은 exam.js의 pickL/pickChoices를 쓸 것. */
  function assemble(s, ask, choices, answer, meta) {
    const pr = {};
    ['ko', 'en', 'zh'].forEach(lang => {
      /* 보기는 목록이라 어느 언어든 사이를 띄우지만, 본문과 물음 사이는
         중국어에서 붙여 쓴다(문장 사이에 빈칸을 두지 않는 표기). */
      const opts = choices ? ' ' + choices[lang].map((c, i) => `${i + 1}) ${c}`).join('  ') : '';
      const sep = lang === 'zh' ? '' : ' ';
      /* 식 틀(WP4 fill)은 기호뿐이라 번역이 없다. 어느 언어에서나 빈칸 앞뒤를
         띄운다 — 중국어도 수식 둘레는 띄우는 것이 읽기 쉽다. */
      pr[lang] = meta.story[lang] + sep + ask[lang] + opts + (meta.eqn ? ' ' + meta.eqn : '');
    });
    const p = {
      prompt: pr,
      word: meta.story,
      wordAsk: ask,
      answer: answer,
      answerType: 'number',
      widget: 'numpad',
      wp: {
        kind: s.kind, op: s.op, range: s.range, mode: meta.mode,
        n1: s.n1, n2: s.n2, unitKo: s.unitKo,
        /* 식에 찍히는 표기 — C는 3/5·1.4처럼 값과 표기가 다르다 */
        t1: s.t1 != null ? s.t1 : String(s.n1), t2: s.t2 != null ? s.t2 : String(s.n2),
        objKo: s.o.ko.n, actorA: s.A ? s.A.ko : null, actorB: s.B ? s.B.ko : null,
        noise: meta.noiseValue == null ? null : meta.noiseValue,
        correct: meta.correctText || null, correctKind:meta.correctKind||null
      }
    };
    /* 정답지에 붙는 짧은 설명. 보기 문장이 긴 모드(same)는 연산 이름만 싣는다 —
       한 문항이 정답지에서 세 줄을 먹으면 채점표로 못 쓴다. */
    /* 정답 메모도 언어를 따라간다 — 채점하는 사람이 읽는 줄이라 정답지에 그대로
       찍힌다. 보기 번호만으로는 그 번호가 무엇인지 알 수 없다(exam.js 정답지 참조). */
    /* 식 틀 — 인쇄·화면의 문장제 분기가 본문·물음 아래에 그대로 그린다.
       기호만 있어 세 언어가 같으므로 문자열 하나로 둔다(exam.js pickL이 받는다). */
    if (meta.eqn) p.wordEqn = meta.eqn;
    if (choices) {
      p.choices = choices;
      p.answerNote = meta.note ||
        { ko: choices.ko[answer - 1], en: choices.en[answer - 1], zh: choices.zh[answer - 1] };
    } else if (meta.note) {
      /* 보기가 없어도 정답지에 식을 실어 준다 — "20, 8, 12"만 찍히면 채점하는
         사람이 그 세 수가 어떤 식이었는지 알 수 없다(WP4 fill). */
      p.answerNote = meta.note;
    }
    return p;
  }

  /* ============================================================
     WP1 — 문제 이해 (주어진 것과 구하고자 하는 것)
       target : 이 문제가 구하려는 것은?      (보기 번호)
       given  : 문제에 주어진 값 하나 찾아 쓰기 (정수)
       need   : 문제를 푸는 데 필요 없는 수는? (정수)
     레벨 C는 주어진 값이 분수·소수라 given을 뺀다 — 답 환원 원칙(정수/보기 번호)을
     지키기 위해서다. C의 need는 넣은 잡음 수가 늘 정수라 그대로 성립한다.
     ============================================================ */
  NM_TGEN['wp1_understand'] = function (params, rng) {
    const range = (params && params.range) || 'A';
    const modes = range === 'C' ? ['target', 'need', 'target'] : ['target', 'given', 'need'];
    const mode  = pick(rng, modes);
    const ACTOR_KINDS = { 합병:1, 첨가:1, 구잔:1, 구차:1 };
    let kind = pickKind(rng, range, weightsFor(range, params && params.kinds));
    if (mode === 'need' && !ACTOR_KINDS[kind]) {
      const base = weightsFor(range, params && params.kinds);
      const w = {}; Object.keys(base).forEach(k => { if (ACTOR_KINDS[k]) w[k] = base[k]; });
      kind = pickKind(rng, range, Object.keys(w).length ? w : base);
    }
    /* need는 소수로만 낸다 — 분수를 쓰면 분모(3/8의 8)까지 "필요 없는 수" 후보로
       읽혀 유일해가 깨진다. 정수 잡음 하나만 맨 수로 남아야 한다. */
    const numeric = mode === 'need' ? 'decimal' : ((params && params.numeric) || 'mix');
    const s = makeSituation(rng, { range, kind, numeric });

    if (mode === 'need') {
      /* ⚠️ 잡음 문장("민수는 8살이에요")은 주인공을 부른다. 배수·등분·포함은
         이야기에 사람이 안 나오므로 그 문장을 끼우면 누구 얘긴지 알 수 없는 글이
         된다 — need는 사람이 나오는 네 가지 의미 유형에서만 낸다. */
      const nz = pick(rng, NOISES);
      let v = nz.v(rng), guard = 0;
      /* 잡음 수가 문제에 실제로 쓰이는 수와 같으면 "필요 없는 수"가 흐려진다 */
      while (guard++ < 20 && (v === s.n1 || v === s.n2)) v = nz.v(rng);
      if (v === s.n1 || v === s.n2) v = (s.n1 > 11 ? 5 : 13);
      const actor = s.A;
      const noise = { pos: 1, text: { ko: nz.ko(actor.ko, v), en: nz.en(actor.en, v), zh: nz.zh(actor.zh, v) } };
      const story = { ko: storyText(s, 'ko', noise), en: storyText(s, 'en', noise), zh: storyText(s, 'zh', noise) };
      const ask = { ko:'이 문제를 푸는 데 필요 없는 수는 얼마일까요?',
                    en:'Which number is NOT needed to solve this problem?',
                    zh:'解这道题时用不到的数是几？' };
      return assemble(s, ask, null, v, { story, mode, noiseValue: v });
    }

    const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };

    if (mode === 'given' && s.givens) {
      const gv = pick(rng, s.givens);
      const ask = { ko:`${gv.ko} 문제에서 찾아 쓰세요.`, en:`${gv.en} Find it in the problem.`, zh:`${gv.zh}请从题目中找出来。` };
      return assemble(s, ask, null, gv.v, { story, mode: 'given', correctText: String(gv.v) });
    }

    /* target — 오답은 전부 '문제에 이미 주어진 것'이다. 구하는 것과 주어진 것을
       가르는 훈련이므로 오답이 엉뚱한 소리면 훈련이 안 된다. */
    const t = s.targets;
    const { choices, answer } = buildChoices(rng, [t.ko, t.en, t.zh], 0);
    const ask = { ko:'이 문제에서 구하려고 하는 것은 무엇일까요? 알맞은 번호를 쓰세요.',
                  en:'What does this problem ask you to find? Write the number.',
                  zh:'这道题要求的是什么？请写出序号。' };
    return assemble(s, ask, choices, answer, { story, mode: 'target', correctText: t.ko[0] });
  };

  /* ============================================================
     WP3 — 연산 찾기 (더할까 뺄까 곱할까)
       op   : 어떤 계산을 해야 하나       (보기 번호)
       expr : 알맞은 식은                 (보기 번호)
       same : 같은 계산을 하는 문제는     (보기 번호)
     ⚠️ 세 모드 전부 구차가 함정이다. '더 많은가'는 신호어 표(§3-1)에서 +로 분류되는
     '더'를 쓰지만 실제로는 −다. same 모드의 오답에는 반드시 '더 받았다'(첨가, +)를
     하나 섞어 넣어, 낱말만 맞춰 고르면 틀리게 만든다.
     ============================================================ */
  const OPNAME = {
    '+': { ko:'더하기', en:'addition', zh:'加法' },
    '−': { ko:'빼기',   en:'subtraction', zh:'减法' },
    '×': { ko:'곱하기', en:'multiplication', zh:'乘法' },
    '÷': { ko:'나누기', en:'division', zh:'除法' }
  };

  /* 그 레벨 안에 '연산은 같고 의미 유형은 다른' 짝이 있는가 */
  function hasPartner(range, kind) {
    return Object.keys(KIND_W[range]).some(k => k !== kind && OPS[k] === OPS[kind]);
  }

  NM_TGEN['wp3_operation'] = function (params, rng) {
    const range = (params && params.range) || 'A';
    const mode  = pick(rng, ['op', 'expr', 'same']);
    let kind = pickKind(rng, range, weightsFor(range, params && params.kinds));
    /* same 모드의 문두는 '같은 연산을 쓰는 다른 의미 유형'이 있는 유형에서만 뽑는다.
       배수는 ×를 쓰는 유일한 유형이라 정답 보기가 문두와 판박이가 되어, 구조가 아니라
       겉모습만 맞춰도 풀려 버린다(실제 인쇄물에서 그렇게 나왔다). */
    if (mode === 'same' && !hasPartner(range, kind)) {
      const base = weightsFor(range, params && params.kinds);
      const w = {};
      Object.keys(base).forEach(k => { if (hasPartner(range, k)) w[k] = base[k]; });
      kind = pickKind(rng, range, Object.keys(w).length ? w : base);
    }
    const s = makeSituation(rng, { range, kind, numeric: (params && params.numeric) || 'mix' });
    const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
    /* 보기로 내놓는 연산 목록 — 정답이 나올 수 있는 범위보다 넓게 둔다.
       레벨 C는 +와 −만 쓰지만 ×를 보기에 남겨 찍기 확률을 1/3로 낮춘다. */
    const opSet = range === 'B' ? ['+', '−', '×', '÷'] : ['+', '−', '×'];

    if (mode === 'op') {
      const ko = opSet.map(x => OPNAME[x].ko), en = opSet.map(x => OPNAME[x].en), zh = opSet.map(x => OPNAME[x].zh);
      const ci = opSet.indexOf(s.op);
      const { choices, answer } = buildChoices(rng, [ko, en, zh], ci);
      const ask = { ko:'이 문제는 어떤 계산을 해야 할까요? 알맞은 번호를 쓰세요.',
                    en:'Which operation should you use? Write the number.',
                    zh:'这道题应该用哪种运算？请写出序号。' };
      return assemble(s, ask, choices, answer, { story, mode:'op', correctText: OPNAME[s.op].ko });
    }

    if (mode === 'expr') {
      const a = numStr(s, 1), b = numStr(s, 2);
      let texts;
      if (range === 'C') {
        /* +·− 두 가지뿐이라 세 번째 보기는 '거꾸로 뺀 식'으로 채운다 */
        texts = [`${a} ${s.op} ${b}`, `${a} ${s.op === '+' ? '−' : '+'} ${b}`, `${b} − ${a}`];
      } else {
        const others = opSet.filter(x => x !== s.op);
        texts = [`${a} ${s.op} ${b}`, `${a} ${others[0]} ${b}`, `${a} ${others[1]} ${b}`];
      }
      const { choices, answer } = buildChoices(rng, [texts, texts.slice(), texts.slice()], 0);
      const ask = { ko:'이 문제에 알맞은 식은 무엇일까요? 알맞은 번호를 쓰세요.',
                    en:'Which number sentence fits this problem? Write the number.',
                    zh:'哪个算式适合这道题？请写出序号。' };
      return assemble(s, ask, choices, answer, { story, mode:'expr', correctText: texts[0] });
    }

    /* same — 같은 연산을 하는 상황 고르기.
       정답은 '연산은 같고 의미 유형은 다른' 상황이라 낱말이 아니라 구조를 봐야 한다. */
    const sameKinds = Object.keys(OPS).filter(k => OPS[k] === s.op && k !== s.kind && KIND_W[range][k]);
    const otherKinds = Object.keys(OPS).filter(k => OPS[k] !== s.op && KIND_W[range][k]);
    const okKind = sameKinds.length ? pick(rng, sameKinds) : s.kind;
    /* 오답 두 개 — 하나는 반드시 '더'가 들어가는 유형(첨가·구차)을 우선한다 */
    const lure = otherKinds.filter(k => k === '첨가' || k === '구차');
    const restKinds = shuffle(rng, otherKinds.filter(k => lure.indexOf(k) < 0));
    const wrongKinds = [];
    if (lure.length) wrongKinds.push(pick(rng, lure));
    while (wrongKinds.length < 2 && restKinds.length) wrongKinds.push(restKinds.pop());
    while (wrongKinds.length < 2) wrongKinds.push(pick(rng, otherKinds));

    const opts = [okKind].concat(wrongKinds).map(k =>
      makeSituation(rng, { range, kind: k, numeric: (params && params.numeric) || 'mix' }).compact);
    const { choices, answer } = buildChoices(rng, [opts.map(x => x.ko), opts.map(x => x.en), opts.map(x => x.zh)], 0);
    const ask = { ko:'위 문제와 같은 계산을 해야 하는 문제는 무엇일까요? 알맞은 번호를 쓰세요.',
                  en:'Which problem needs the same operation as the one above? Write the number.',
                  zh:'下面哪道题和上面用同样的运算？请写出序号。' };
    return assemble(s, ask, choices, answer,
      { story, mode:'same', correctText: opts[0].ko, correctKind:okKind,
        note: { ko: OPNAME[s.op].ko,
                en: OPNAME[s.op].en,
                zh: OPNAME[s.op].zh } });
  };


  /* ============================================================
     WP4 — 식으로 나타내어라 (계획 수립, §2 Ⅳ)
       fill : □ ○ □ = □ 를 채워 식을 완성       (정수 세 칸)  — 말→식 · 곱셈식
       info : 필요한 수만 골라 만든 식은        (보기 번호)  — 적절한 정보를 찾아 식으로
       box  : □가 있는 덧셈식·곱셈식으로 쓰면   (보기 번호)  — 그림→□식 · 수직선→□식

     ⚠️ 이 스레드의 가장 큰 함정은 문제가 아니라 **정답 키**에 있다. `□ + □ = □`을
     그대로 물으면 합병 상황에서 `4 + 7`과 `7 + 4`가 둘 다 맞는 식이 되어 유일해가
     깨진다(교환법칙). 이 저장소는 예전에 DV6에서 유일해 없는 키를 낸 적이 있다.
     그래서 두 갈래로 갈랐다:
       · fill — **문제에 나온 차례**로 못 박는다. 물음에 그렇게 적혀 있고, 상황
         생성기가 늘 n1을 먼저 말하므로(합병 "A는 n1, B는 n2" · 배수 "한 상자에 n1씩
         n2상자" …) 차례가 데이터로 정해져 있다. n1 ≠ n2도 생성기가 이미 보장한다.
       · info · box — 아예 **보기 번호**로 받는다. 식을 글자로 비교하지 않으니
         교환법칙이 끼어들 자리가 없다. 레벨 C는 수가 분수·소수라 빈칸으로 받을 수
         없으므로(답 환원 원칙: 정수 또는 보기 번호) 이 두 모드만 쓴다.

     ⚠️ 구차는 여기서도 함정이다(§3-2). info의 오답에는 반드시 `t1 + t2`를,
     box의 오답에는 `t1 + t2 = □`를 넣는다 — '몇 개 더 많은가'를 '더'만 보고
     덧셈으로 옮기는 아이가 정확히 그 보기를 고른다. fill은 연산 기호 자리를 ○로
     비워 두고 답에 **계산 결과까지** 넣어, 더하기로 옮긴 아이는 셋째 칸에서 걸린다.

     ⚠️ 식이 인쇄물에 닿는 길은 `steps`가 아니라 `wordEqn`이다. exam.js의
     printSteps()는 p.word가 있으면 ''을 돌려준다 — 문장제 레이아웃의 주인이 word
     분기 하나여야 하기 때문이다. steps에 식을 실으면 화면엔 나오고 **인쇄물에서만
     조용히 사라진다**. 그래서 word 분기가 식 틀도 직접 그린다(exam.js).
     ============================================================ */
  function resultOf(s) {
    return s.op === '+' ? s.n1 + s.n2
         : s.op === '−' ? s.n1 - s.n2
         : s.op === '×' ? s.n1 * s.n2
         : s.n1 / s.n2;
  }
  /* 식 채우기의 유일해 확인 — 후보를 **전부** 훑는다.
     학생이 틀에 채울 수 있는 수는 본문에 나온 두 수뿐이므로, (앞 수, 뒤 수, 기호)
     조합 4×4가지를 모두 계산해 결과가 답과 같아지는 것이 정확히 하나인지 센다.
     교환되는 연산은 첫 수가 이미 찍혀 있으므로 앞 수가 n1로 고정된 경우만 센다.
     ⚠️ 이 함수는 생성기와 검사기(scripts/check-wp4-unique.js) 양쪽이 같은 뜻으로
     쓰지만, 검사기는 이 함수를 부르지 않고 따로 다시 짠다 — 여기가 틀리면 검사기도
     같이 틀리는 것을 막기 위해서다. */
  function uniqueFill(s, r) {
    const pinned = s.op === '+' || s.op === '×';
    const ev = (x, o, y) => o === '+' ? x + y : o === '−' ? x - y : o === '×' ? x * y : x / y;
    const nums = [s.n1, s.n2];
    let hits = 0;
    nums.forEach(x => {
      if (pinned && x !== s.n1) return;              /* 첫 수는 인쇄물에 이미 찍혀 있다 */
      nums.forEach(y => {
        ['+', '−', '×', '÷'].forEach(o => { if (ev(x, o, y) === r) hits++; });
      });
    });
    return hits === 1;
  }

  /* 오답으로 붙일 '반대쪽' 연산 — 구차(−)에는 반드시 +가 붙는다 */
  const LURE_OP = { '+':'−', '−':'+', '×':'+', '÷':'−' };
  /* 뺄셈은 덧셈으로, 나눗셈은 곱셈으로 되짚는다(□가 있는 식) */
  const INV_OP  = { '−':'+', '÷':'×' };
  /* box는 되짚을 수 있는 유형에서만 낸다 — 덧셈 상황은 구하는 것이 이미 합이라
     □를 앞에 둘 자리가 없다(`n1 + n2 = □`가 되어 되짚기가 아니다). */
  const BOX_KINDS = { A:{ 구잔:3, 구차:3 }, B:{ 구잔:2, 구차:3, 등분:2, 포함:2 }, C:{ 구잔:3, 구차:3 } };
  /* info는 잡음 문장이 주인공을 부르므로 사람이 나오는 네 유형에서만 낸다
     (WP1 need와 같은 이유 — 배수·등분·포함 이야기엔 사람이 없다). */
  const INFO_KINDS = { 합병:2, 첨가:2, 구잔:2, 구차:3 };

  NM_TGEN['wp4_equation'] = function (params, rng) {
    const range   = (params && params.range) || 'A';
    const numeric = (params && params.numeric) || 'mix';
    /* C는 수가 분수·소수라 빈칸(정수)으로 받을 수 없다 — fill을 뺀다 */
    let modes = range === 'C' ? ['info', 'box'] : ['fill', 'info', 'box'];
    /* 과정에 맞는 유형만 쓰라고 했는데(params.kinds) 그 유형을 표현할 수 없는
       문제 형식이 있다 — info·box는 배수(×)나 등분·포함(÷)을 아예 못 쓴다.
       그런 형식은 폴백으로 딴 유형을 내는 대신 **그 형식 자체를 뺀다.**
       예: 곱셈 과정 → fill만 남아 전부 "□ ○ □ = □" 식 세우기가 된다. */
    if (params && params.kinds && params.kinds.length) {
      const can = { fill: weightsFor(range, params.kinds) !== (KIND_W[range] || KIND_W.A)
                          || params.kinds.some(k => (KIND_W[range] || KIND_W.A)[k] != null),
                    info: params.kinds.some(k => INFO_KINDS[k] != null),
                    box:  params.kinds.some(k => (BOX_KINDS[range] || BOX_KINDS.A)[k] != null) };
      const kept = modes.filter(m => can[m]);
      if (kept.length) modes = kept;
    }
    const mode = pick(rng, modes);

    if (mode === 'fill') {
      /* ── 유일해를 지시문이 아니라 **산술**로 만든다 ──────────────────
         처음에는 `□ ○ □ = □`을 통째로 비우고 "문제에 나온 차례대로 쓰세요"로
         차례를 못 박았다. 그걸 기계로 세어 보니 못 박은 것이 아니었다:
           · 합병 4와 7 → `4 + 7 = 11`도 `7 + 4 = 11`도 틀 안에서 참이다.
             13,384개 중 **6,266개(47%)**가 이 경우였다. 7+4로 쓴 아이를 정답
             키가 오답 처리한다 — DV6에서 겪은 것과 똑같은 자리다.
           · 게다가 같은 수를 두 번 써서 맞는 것도 801개 있었다
             (합병 3·6이면 `3 × 3 = 9`가 틀 안에서 참이고 결과도 9다).
         그래서 **교환되는 연산(+·×)은 첫 수를 미리 찍어 준다**:
             `6 ○ □ = □`  → 남은 자유도는 (두 번째 수, 결과)뿐
         −·÷는 차례가 산술로 이미 정해져 있으므로(4−7·7÷56은 답이 안 된다)
         세 칸을 다 비운다. 어느 쪽이든 아래 uniqueFill()이 **후보를 전부 훑어**
         정답이 하나뿐임을 확인한 상황만 내보낸다.

         ⚠️ 연산 기호 자리(○)는 비워 둔다. 채점은 수로만 하지만, 더하기로 잘못
         옮긴 아이는 마지막 칸(결과)에서 반드시 걸린다 — 구차 함정이 여기 있다. */
      let s = null, r = 0, ok = false;
      for (let tryN = 0; tryN < 30 && !ok; tryN++) {
        const kind = pickKind(rng, range, weightsFor(range, params && params.kinds));
        s = makeSituation(rng, { range, kind, numeric });
        r = resultOf(s);
        ok = uniqueFill(s, r);
      }
      const pinned = s.op === '+' || s.op === '×';     /* 교환되는 연산만 첫 수를 찍어 준다 */
      const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
      const shown = `${numStr(s, 1)} ${s.op} ${numStr(s, 2)} = ${r}`;
      const ask = pinned ? {
        ko: '○에는 알맞은 계산 기호를, □에는 알맞은 수를 넣어 식을 완성하세요. □에 들어갈 두 수를 차례대로 쓰세요.',
        en: 'Put the right sign in the circle and the right numbers in the boxes to finish the number sentence. Then write the two box numbers in order.',
        zh: '在○里填上合适的运算符号，在方框里填上合适的数，完成算式。再按顺序写出两个方框里的数。'
      } : {
        ko: '○에는 알맞은 계산 기호를, □에는 알맞은 수를 넣어 식을 완성하세요. □에 들어갈 세 수를 차례대로 쓰세요.',
        en: 'Put the right sign in the circle and the right numbers in the boxes to finish the number sentence. Then write the three box numbers in order.',
        zh: '在○里填上合适的运算符号，在方框里填上合适的数，完成算式。再按顺序写出三个方框里的数。'
      };
      /* 식 틀은 어느 언어에서나 같은 기호다 — 번역하지 않는다(언어 혼입도 없다) */
      return assemble(s, ask, null, pinned ? [s.n2, r] : [s.n1, s.n2, r],
        { story, mode: 'fill',
          eqn: pinned ? `${numStr(s, 1)} ○ □ = □` : '□ ○ □ = □',
          correctText: shown, note: { ko: shown, en: shown, zh: shown } });
    }

    if (mode === 'info') {
      const kind = pickKind(rng, range, narrow(INFO_KINDS, params && params.kinds));
      const s = makeSituation(rng, { range, kind, numeric });
      /* 문제를 푸는 데 필요 없는 수를 하나 끼운다 — 그 수를 쓴 식이 오답이 된다 */
      const nz = pick(rng, NOISES);
      let v = nz.v(rng), guard = 0;
      while (guard++ < 20 && (v === s.n1 || v === s.n2)) v = nz.v(rng);
      if (v === s.n1 || v === s.n2) v = (s.n1 > 11 ? 5 : 13);
      /* 잡음은 본문 **끝**(물음 바로 앞)에 넣는다. WP1 need처럼 첫 문장 뒤에 끼우면
         구잔 이야기가 "…가지고 있었어요. 3번 버스를 타요. 그중 5개를 먹었어요."가 되어
         '그중'이 가리킬 것을 잃는다 — 잡음은 글을 흐트러뜨리되 비문을 만들면 안 된다. */
      const noise = { pos: s.story.ko.sents.length,
                      text: { ko: nz.ko(s.A.ko, v), en: nz.en(s.A.en, v), zh: nz.zh(s.A.zh, v) } };
      const story = { ko: storyText(s, 'ko', noise), en: storyText(s, 'en', noise), zh: storyText(s, 'zh', noise) };
      const a = numStr(s, 1), b = numStr(s, 2);
      /* 오답 둘 — ①필요 없는 수를 쓴 식 ②연산을 반대로 고른 식(구차엔 덧셈) */
      const texts = [`${a} ${s.op} ${b}`, `${a} ${s.op} ${v}`, `${a} ${LURE_OP[s.op]} ${b}`];
      const { choices, answer } = buildChoices(rng, [texts, texts.slice(), texts.slice()], 0);
      /* 물음을 "필요한 수만 쓴 식은?"으로 적으면 안 된다 — 연산만 틀린 오답(`a − b`)도
         '필요한 수만' 쓴 식이라 정답이 둘이 된다. 묻는 것은 어디까지나 '문제를 푸는 식'이고,
         쓰지 않는 수가 하나 있다는 사실만 알려 준다(적절한 정보를 찾아 식으로, §2 Ⅳ). */
      const ask = { ko:'이 문제를 푸는 데 알맞은 식은 무엇일까요? 문제에는 쓰지 않는 수도 하나 들어 있어요. 알맞은 번호를 쓰세요.',
                    en:'Which number sentence solves this problem? One number in the story is not used. Write the number.',
                    zh:'哪个算式能解这道题？题目里有一个数是用不到的。请写出序号。' };
      return assemble(s, ask, choices, answer,
        { story, mode: 'info', noiseValue: v, correctText: texts[0] });
    }

    /* box — 뺄셈 상황을 덧셈식으로, 나눗셈 상황을 곱셈식으로 되짚어 쓴다.
       구잔 "먹은 것 + 남은 것 = 처음 것" · 구차 "적은 쪽 + 차이 = 많은 쪽"
       등분 "사람 수 × 한 명 몫 = 전체" · 포함 "한 상자 몫 × 상자 수 = 전체" */
    const kind = pickKind(rng, range, narrow(BOX_KINDS[range] || BOX_KINDS.A, params && params.kinds));
    const s = makeSituation(rng, { range, kind, numeric });
    const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
    const a = numStr(s, 1), b = numStr(s, 2), iv = INV_OP[s.op];
    /* 오답 둘 — ①두 수를 뒤바꾼 식 ②되짚지 않고 그냥 두 수를 계산한 식(구차 함정) */
    const texts = [`${b} ${iv} □ = ${a}`, `${a} ${iv} □ = ${b}`, `${a} ${iv} ${b} = □`];
    const { choices, answer } = buildChoices(rng, [texts, texts.slice(), texts.slice()], 0);
    const isAdd = iv === '+';
    const ask = {
      ko: `이 문제를 □가 있는 ${isAdd ? '덧셈식' : '곱셈식'}으로 나타내면 무엇일까요? 알맞은 번호를 쓰세요.`,
      en: `Which ${isAdd ? 'addition' : 'multiplication'} sentence with a box fits this problem? Write the number.`,
      zh: `哪个带□的${isAdd ? '加法' : '乘法'}算式适合这道题？请写出序号。`
    };
    return assemble(s, ask, choices, answer,
      { story, mode: 'box', correctText: texts[0] });
  };

  /* ============================================================
     WP5 — 점검하기 (푼 다음에 다시 보기)
       spot     : 바르게 푼 것 고르기      (보기 번호)
       mean     : 이 답이 나타내는 것은?   (보기 번호)
       estimate : 계산하기 전에 어림하기   (보기 번호)

     문장제-설계.md §2 Ⅵ. 앞의 네 스레드가 "어떻게 푸는가"라면 이것은 **푼 것을
     의심하는 훈련**이다. 아이들이 문장제에서 가장 자주 하는 두 실수가 여기 다 있다:
     연산을 잘못 고르고도 계산이 맞아 넘어가는 것과, 답이 나온 뒤 그 수가 무엇을
     가리키는지 모르는 것.

     ⚠️ spot의 오답은 **한쪽씩만 틀리게** 만든다.
        ② 연산은 맞는데 계산이 틀림   (계산만 확인하는 아이가 걸린다)
        ③ 계산은 맞는데 연산이 틀림   (연산만 확인하는 아이가 걸린다 — 구차 함정)
     둘 다 확인해야 정답이 하나로 남는다. 오답을 아무 데나 틀리게 만들면 훈련이 안 된다.

     ⚠️ estimate는 **계산하지 않고** 답하게 하는 자리다. 그래서 묻는 것을 결과의
     크기가 아니라 방향으로 잡았다 — 더하면 처음보다 커지고 빼면 작아진다는 구조다.
     ×·÷에서 두 번째 수가 1이면 결과가 처음과 같아져 방향이 사라지므로 다시 뽑는다.

     ⚠️ 레벨 C의 답은 분수·소수라 화면에 **표기**로 찍어야 한다(0.6이 아니라 3/5).
     그래서 상황이 분모(`den`)를 들고 다닌다 — t1을 파싱해서 되짚지 않는다.
     ============================================================ */
  /* 답을 그 레벨의 표기로 되돌린다. A·B는 정수, C는 분수 또는 소수 한 자리. */
  function resultText(s, r) {
    if (s.range !== 'C') return String(r);
    if (s.frac && s.den) return `${Math.round(r * s.den)}/${s.den}`;
    return String(Math.round(r * 10) / 10);
  }
  /* 계산만 틀린 답 — 정답에서 한 눈금 어긋나게 한다(정수는 1, 분수는 분자 1,
     소수는 0.1). 0 이하로 내려가지 않게 하고, 세 보기가 겹치지 않는지는 부르는
     쪽에서 확인한다. */
  function nearMiss(s, r, rng) {
    const up = rng() < 0.5;
    if (s.range !== 'C') { const v = up ? r + 1 : r - 1; return v > 0 ? v : r + 1; }
    if (s.frac && s.den) {
      const num = Math.round(r * s.den);
      const v = up ? num + 1 : num - 1;
      return (v > 0 ? v : num + 1) / s.den;
    }
    const t = Math.round(r * 10);
    const v = up ? t + 1 : t - 1;
    return (v > 0 ? v : t + 1) / 10;
  }

  NM_TGEN['wp5_check'] = function (params, rng) {
    const range   = (params && params.range) || 'A';
    const numeric = (params && params.numeric) || 'mix';
    const mode = pick(rng, ['spot', 'mean', 'estimate']);

    if (mode === 'estimate') {
      /* ×·÷에서 두 번째 수가 1이면 결과가 처음 수와 같아 '크다/작다'가 사라진다 */
      let s = null;
      for (let tryN = 0; tryN < 20; tryN++) {
        s = makeSituation(rng, { range, kind: pickKind(rng, range, weightsFor(range, params && params.kinds)), numeric });
        if (!((s.op === '×' || s.op === '÷') && s.n2 === 1)) break;
      }
      const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
      const base = numStr(s, 1);
      const grows = s.op === '+' || s.op === '×';
      const texts = {
        /* 3번에 `${base}과 같습니다`라고 쓰면 안 된다 — 수 뒤의 와/과는 읽는
           소리를 따라가서 5는 '오와', 1.6은 '육과'가 된다. 조사를 없앤다. */
        ko: [`${base}보다 큽니다`, `${base}보다 작습니다`, '똑같습니다'],
        en: [`greater than ${base}`, `less than ${base}`, `the same as ${base}`],
        zh: [`比${base}大`, `比${base}小`, `和${base}一样`]
      };
      const { choices, answer } = buildChoices(rng, [texts.ko, texts.en, texts.zh], grows ? 0 : 1);
      const ask = {
        ko: `계산하지 말고 어림해 보세요. 이 문제의 답은 ${base}보다 클까요, 작을까요? 알맞은 번호를 쓰세요.`,
        en: `Do not calculate. Estimate: is the answer greater or less than ${base}? Write the number.`,
        zh: `先不要计算，估一估：这道题的答案比${base}大还是小？请写出序号。`
      };
      const note = { ko: texts.ko[grows ? 0 : 1], en: texts.en[grows ? 0 : 1], zh: texts.zh[grows ? 0 : 1] };
      return assemble(s, ask, choices, answer,
        { story, mode: 'estimate', correctText: note.ko, note });
    }

    if (mode === 'mean') {
      const s = makeSituation(rng, { range, kind: pickKind(rng, range, weightsFor(range, params && params.kinds)), numeric });
      const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
      const rt = resultText(s, resultOf(s));
      const t = s.targets;
      const { choices, answer } = buildChoices(rng, [t.ko, t.en, t.zh], 0);
      /* 한국어에서 수 뒤의 조사는 읽는 소리를 따라간다(7은 '칠은', 5는 '오는').
         그래서 조사를 붙이지 않는 '입니다' 꼴로 적는다 — 어떤 수가 와도 맞는다. */
      const ask = {
        ko: `계산한 답은 ${rt}입니다. 이 답이 나타내는 것은 무엇일까요? 알맞은 번호를 쓰세요.`,
        en: `The answer is ${rt}. What does this answer tell you? Write the number.`,
        zh: `算出的答案是${rt}。这个答案表示的是什么？请写出序号。`
      };
      return assemble(s, ask, choices, answer, { story, mode: 'mean', correctText: t.ko[0] });
    }

    /* spot — 바르게 푼 것 고르기 */
    const s = makeSituation(rng, { range, kind: pickKind(rng, range, weightsFor(range, params && params.kinds)), numeric });
    const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
    const a = numStr(s, 1), b = numStr(s, 2);
    const r = resultOf(s);
    /* ③ 계산은 맞고 연산만 틀린 식. 덧셈 상황에 −를 붙이면 음수가 나올 수 있으므로
       (합병은 두 사람이라 n1 < n2도 된다) 큰 쪽에서 작은 쪽을 뺀 꼴로 적는다.
       ÷ 상황도 n1 ≤ n2면 뺄셈이 음수가 되므로 그때만 +로 바꾼다. */
    let lop, la, lb, lr;
    if (s.op === '+') {
      lop = '−';
      const big = s.n1 >= s.n2, ta = big ? a : b, tb = big ? b : a;
      la = ta; lb = tb; lr = Math.abs(s.n1 - s.n2);
    } else if (s.op === '−') {
      lop = '+'; la = a; lb = b; lr = s.n1 + s.n2;
    } else if (s.op === '×') {
      lop = '+'; la = a; lb = b; lr = s.n1 + s.n2;
    } else {
      if (s.n1 > s.n2) { lop = '−'; la = a; lb = b; lr = s.n1 - s.n2; }
      else { lop = '+'; la = a; lb = b; lr = s.n1 + s.n2; }
    }
    const miss = nearMiss(s, r, rng);
    const right = `${a} ${s.op} ${b} = ${resultText(s, r)}`;
    const badCalc = `${a} ${s.op} ${b} = ${resultText(s, miss)}`;
    const badOp   = `${la} ${lop} ${lb} = ${resultText(s, lr)}`;
    /* 세 보기가 겹치면 정답이 둘이 되거나 보기가 두 개인 문항이 된다 */
    if (badOp === right || badCalc === right || badOp === badCalc) {
      return NM_TGEN['wp5_check']({ range, numeric }, rng);
    }
    const texts = [right, badCalc, badOp];
    const { choices, answer } = buildChoices(rng, [texts, texts.slice(), texts.slice()], 0);
    const ask = {
      ko: '이 문제를 바르게 푼 것은 어느 것일까요? 연산과 계산을 모두 확인하세요. 알맞은 번호를 쓰세요.',
      en: 'Which one solves this problem correctly? Check both the operation and the arithmetic. Write the number.',
      zh: '哪一个把这道题做对了？运算和计算都要检查。请写出序号。'
    };
    return assemble(s, ask, choices, answer, { story, mode: 'spot', correctText: right });
  };

  /* ============================================================
     WP2 — 그림으로 나타내기 (이해편 Ⅱ "문제의 상황을 우뇌로 그려라")  2026-09-30
     원장: "그림으로 표상하는 거니까 어차피 자동차나 물체들을 여러 개 놓고 선택하게 하면
            되지. 그리고 색깔 바꾸기 해도 되고."
     화면은 wpScene 위젯(app/widgets.js) — 사물을 판에 늘어놓고 아이가 **탭해서 색을 바꾸거나
     지운다**. 답은 언제나 정수 하나(그림에서 센 결과)라 스레드 계약이 그대로다.
       합병·첨가  처음 것(n1)은 파란색으로 이미 칠해져 있고, 더하는 만큼(n2) 회색 사물을 탭해
                 빨간색으로 — 판에는 여분이 몇 개 더 있어 정확히 n2개를 골라야 한다. 답 = 전체.
       구잔       n1개가 놓여 있고, 없어진 만큼 탭해 ×로 지운다. 답 = 남은 수.
       구차       두 줄로 놓고(A는 n1, B는 n2), 짝이 없는 것을 탭해 표시한다. 답 = 차.
       배수       상자 n2개, 첫 상자만 n1개가 들어 있다. 빈 상자를 탭해 채운다. 답 = 전체.
     인쇄·문제은행(위젯 없음)에서는 같은 물음이 "○로 그려 보고 수를 쓰세요"로 읽혀 숫자로 답한다.
     레벨은 A(자연수 + − ×) 하나 — 판에 놓을 수 있는 수만(배수는 5×5 이하로 다시 뽑는다).
     ============================================================ */
  const EMOJI = { apple:'🍎', tangerine:'🍊', cookie:'🍪', candy:'🍬', block:'🧱', paper:'📄', sticker:'⭐',
    card:'🃏', jelly:'🍇', doll:'🧸', pencil:'✏️', note:'📓', storybook:'📚', rose:'🌹', chick:'🐤',
    goldfish:'🐟', rabbit:'🐰' };
  NM_TGEN['wp2_picture'] = function (params, rng) {
    const range = 'A';
    let s, guard = 0;
    do {
      const kind = pickKind(rng, range, weightsFor(range, params && params.kinds));
      s = makeSituation(rng, { range, kind, numeric: 'decimal' });
    } while (guard++ < 30 && ((s.kind === '배수' && (s.n1 > 5 || s.n2 > 5))
                              || ((s.kind === '구잔' || s.kind === '구차') && s.n1 > 12)));   /* 판에 놓을 수 있는 수만 — 구차는 한 줄에 12개까지 */
    const story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
    const r = resultOf(s);
    const A = s.A, B = s.B, o = s.o;
    let ask, scene;
    if (s.kind === '합병' || s.kind === '첨가') {
      const extra = R(rng, 2, 4);
      /* 물음은 화면(탭해서 색이 바뀜)과 종이(연필로 칠함) 어디서나 같은 뜻이어야 한다 — "탭"·"파란색" 같은 화면 말은 위젯이 따로 보여 준다 */
      ask = s.kind === '합병'
        ? { ko: `${NUI(A.ko)} ${EUN(o.ko.n)} 이미 칠해져 있어요. ${NUI(B.ko)} ${o.ko.n}만큼 더 칠하고, 모두 몇 ${o.ko.u}인지 쓰세요.`,
            en: `${A.en}'s ${o.en.n} are already colored. Color as many as ${B.en} has, then write how many there are altogether.`,
            zh: `${A.zh}的${o.zh.n}已经涂好了。再涂上${B.zh}的那么多，然后写出一共有几${o.zh.u}。` }
        : { ko: `처음 ${EUN(o.ko.n)} 이미 칠해져 있어요. 더 받은 만큼 더 칠하고, 모두 몇 ${o.ko.u}인지 쓰세요.`,
            en: `The ${o.en.n} from the start are already colored. Color as many as were added, then write how many there are altogether.`,
            zh: `一开始的${o.zh.n}已经涂好了。再涂上又得到的那么多，然后写出一共有几${o.zh.u}。` };
      /* 범례 이름표는 합병(두 사람)에만 — 첨가는 '처음/더 받은 것'(위젯 기본값). B는 이야기에 없는 사람이라 이름을 주면 틀린 범례가 된다(검수 2026-09-30) */
      scene = { mode: 'color', fixed: s.n1, need: s.n2, total: s.n1 + s.n2 + extra,
                labelA: s.kind === '합병' ? { ko: A.ko, en: A.en, zh: A.zh } : null,
                labelB: s.kind === '합병' ? { ko: B.ko, en: B.en, zh: B.zh } : null };
    } else if (s.kind === '구잔') {
      ask = { ko: `없어진 만큼 ${EUL(o.ko.n)} ×로 지우고, 남은 ${EUN(o.ko.n)} 몇 ${o.ko.u}인지 쓰세요.`,
              en: `Cross out the ${o.en.n} that are gone, then write how many are left.`,
              zh: `把减少的${o.zh.n}用×划掉，再写出还剩几${o.zh.u}。` };
      scene = { mode: 'cross', total: s.n1, need: s.n2 };
    } else if (s.kind === '구차') {
      ask = { ko: `${NUI(A.ko)} 것과 ${NUI(B.ko)} 것을 위아래로 짝지어요. 짝이 없는 ${EUL(o.ko.n)} 표시하고, 몇 ${o.ko.u} 더 많은지 쓰세요.`,
              en: `Pair ${A.en}'s and ${B.en}'s ${o.en.n} top to bottom. Mark the ones without a partner, then write how many more there are.`,
              zh: `把${A.zh}和${B.zh}的${o.zh.n}上下配对。把没有配对的做上记号，再写出多几${o.zh.u}。` };
      scene = { mode: 'pair', rowA: s.n1, rowB: s.n2, need: s.n1 - s.n2,
                labelA: { ko: A.ko, en: A.en, zh: A.zh }, labelB: { ko: B.ko, en: B.en, zh: B.zh } };
    } else {
      const g = s.g;
      ask = { ko: `첫 ${g.ko.n}만 채워져 있어요. 나머지 ${g.ko.n}도 똑같이 채우고, 모두 몇 ${o.ko.u}인지 쓰세요.`,
              en: `Only the first ${g.en.one} is filled. Fill the other ${g.en.many} the same way, then write how many there are altogether.`,
              zh: `只有第一个${g.zh.n}装好了。把其他${g.zh.n}也装成一样，再写出一共有几${o.zh.u}。` };
      scene = { mode: 'groups', per: s.n1, groups: s.n2 };
    }
    const p = assemble(s, ask, null, r, { story, mode: 'picture', correctText: String(r) });
    p.widget = 'wpScene';
    p.emoji = EMOJI[o.id] || '🚗';
    p.scene = scene;
    return p;
  };

  /* ============================================================
     WP6 — 문제 만들기 (이해편 Ⅵ "문제를 만들어라")  2026-09-30
     원장: "문제 만들기는 영어처럼 고르기 하자. '무엇으로 만들래?' 이렇게."
     식 하나(n1 op n2)와 사물 하나를 주고, 그 식에 맞는 이야기를 보기 셋에서 고른다.
     오답 둘은 **계산 기호가 다른 유형**의 이야기다(구잔·구차는 둘 다 빼기라 서로 오답이 못 된다).
     학습지(data/lang-think.js A-6)는 같은 틀에 "무엇으로 만들래?"(사물 고르기)를 한 단계 더 둔다.
     레벨 A = + − × · 레벨 B = ÷(등분·포함)까지. C(분수·소수)는 두지 않는다 — 재는 상황의 이야기 틀이
     따로 필요해 다음 차례.
     ============================================================ */
  function makeStory(kind, s, lang) {
    const o = s.o, n1 = s.n1, n2 = s.n2, A = s.A[lang], B = s.B[lang];
    const u = o.ko.u, zu = o.zh.u, on = o[lang].n;
    const g = (s.g || GROUPS.box);
    const T = {
      합병: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u}, ${NEUN(B)} ${n2}${u} 가지고 있어요. 모두 몇 ${u}일까요?`,
             en: `${A} has ${n1} ${on} and ${B} has ${n2}. How many altogether?`,
             zh: `${A}有${n1}${zu}${on}，${B}有${n2}${zu}。一共有几${zu}？` },
      /* 첨가·구잔도 사람을 세운다 — "3송이를 더 받았어요"만 있으면 누가 받았는지 없어 어색하다(검수 2026-09-30) */
      첨가: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u} 가지고 있었어요. ${EUL(n2 + u)} 더 받았어요. 모두 몇 ${u}일까요?`,
             en: `${A} had ${n1} ${on}. Then ${A} got ${n2} more. How many now?`,
             zh: `${A}有${n1}${zu}${on}，又得到了${n2}${zu}。现在有几${zu}？` },
      구잔: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u} 가지고 있었어요. 그중 ${EUL(n2 + u)} 주었어요. 남은 것은 몇 ${u}일까요?`,
             en: `${A} had ${n1} ${on}. ${A} gave ${n2} away. How many are left?`,
             zh: `${A}有${n1}${zu}${on}，送掉了${n2}${zu}。还剩几${zu}？` },
      구차: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u}, ${NEUN(B)} ${n2}${u} 가지고 있어요. 누가 몇 ${u} 더 많을까요?`,
             en: `${A} has ${n1} ${on} and ${B} has ${n2}. Who has more, and how many more?`,
             zh: `${A}有${n1}${zu}${on}，${B}有${n2}${zu}。谁多，多几${zu}？` },
      배수: { ko: `${IGA(on)} 한 ${g.ko.n}에 ${n1}${u}씩 ${n2}${g.ko.u} 있어요. 모두 몇 ${u}일까요?`,
             en: `There are ${n1} ${on} in each ${g.en.one}, and ${n2} ${g.en.many}. How many altogether?`,
             zh: `每${g.zh.u}有${n1}${zu}${on}，有${n2}${g.zh.u}。一共有几${zu}？` },
      등분: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u} 가지고 있어요. ${n2}명이 똑같이 나누어 가지면 한 명이 몇 ${u}씩 가질까요?`,
             en: `${A} has ${n1} ${on}. ${n2} children share them equally. How many does each child get?`,
             zh: `${A}有${n1}${zu}${on}，${n2}个小朋友平均分。每人分到几${zu}？` },
      포함: { ko: `${NEUN(A)} ${EUL(on)} ${n1}${u} 가지고 있어요. 한 ${g.ko.n}에 ${n2}${u}씩 담으면 몇 ${g.ko.u}가 될까요?`,
             en: `${A} has ${n1} ${on}. If ${n2} go in each ${g.en.one}, how many ${g.en.many} are there?`,
             zh: `${A}有${n1}${zu}${on}，每${g.zh.u}装${n2}${zu}。能装几${g.zh.u}？` }
    };
    return T[kind][lang];
  }
  /* 레벨 C(분수·소수) 이야기 — measureSituation 의 문장 규칙을 그대로 따라 **같은 재는 것·같은 두 값**으로
     네 유형을 다시 쓴다(길이는 빨간·파란 두 개, 들이·무게는 큰 그릇·작은 그릇). 식에는 값(0.6)이 아니라 표기(3/5·0.6). */
  function measureStory(kind, s, lang) {
    const m = s.o, c = CAT[m.cat], isLen = m.cat === 'length', u = c.unit, n = m.ko.n, uE = c.unitEul, A = s.A, t1 = s.t1, t2 = s.t2;
    const labA = isLen ? { ko:`빨간 ${n}`, en:`the red ${m.en.n}`, zh:`红色的${m.zh.n}` }
                       : { ko:`큰 ${m.ko.v}에 든 ${n}`, en:`the ${m.en.n} in the big ${m.en.v}`, zh:`大${m.zh.v}里的${m.zh.n}` };
    const labB = isLen ? { ko:`파란 ${n}`, en:`the blue ${m.en.n}`, zh:`蓝色的${m.zh.n}` }
                       : { ko:`작은 ${m.ko.v}에 든 ${n}`, en:`the ${m.en.n} in the small ${m.en.v}`, zh:`小${m.zh.v}里的${m.zh.n}` };
    const pair = {
      ko: isLen ? `${NEUN(A.ko)} 빨간 ${n} ${t1} ${u.ko}와 파란 ${n} ${t2} ${u.ko}를 가지고 있어요.`
                : `${NUI(A.ko)} 큰 ${m.ko.v}에는 ${IGA(n)} ${t1} ${u.ko}, 작은 ${m.ko.v}에는 ${t2} ${u.ko} 들어 있어요.`,
      en: isLen ? `${A.en} has a red ${m.en.n} ${t1} ${u.en} long and a blue ${m.en.n} ${t2} ${u.en} long.`
                : `${A.en}'s big ${m.en.v} holds ${t1} ${u.en} of ${m.en.n}, and the small ${m.en.v} holds ${t2} ${u.en}.`,
      zh: isLen ? `${A.zh}有一${m.zh.mw}长${t1}${u.zh}的红色${m.zh.n}和一${m.zh.mw}长${t2}${u.zh}的蓝色${m.zh.n}。`
                : `${A.zh}的大${m.zh.v}里有${t1}${u.zh}${m.zh.n}，小${m.zh.v}里有${t2}${u.zh}。`
    };
    const one = {
      ko: isLen ? `${NEUN(A.ko)} 길이가 ${t1} ${u.ko}인 ${EUL(n)} 가지고 있었어요.` : `${NUI(A.ko)} ${m.ko.v}에 ${IGA(n)} ${t1} ${u.ko} 있었어요.`,
      en: isLen ? `${A.en} had a ${m.en.n} ${t1} ${u.en} long.` : `${A.en}'s ${m.en.v} held ${t1} ${u.en} of ${m.en.n}.`,
      zh: isLen ? `${A.zh}有一${m.zh.mw}长${t1}${u.zh}的${m.zh.n}。` : `${A.zh}的${m.zh.v}里有${t1}${u.zh}${m.zh.n}。`
    };
    const sep = lang === 'zh' ? '' : ' ';
    const T = {
      합병: { ko: [pair.ko, isLen ? `두 ${EUL(n)} 이으면 모두 몇 ${u.ko}일까요?` : `${EUN(n)} 모두 몇 ${u.ko}일까요?`],
             en: [pair.en, isLen ? `How long are the two ${m.en.n}s together?` : `How much ${m.en.n} is there altogether?`],
             zh: [pair.zh, isLen ? `两${m.zh.mw}${m.zh.n}接起来一共有多长？` : `${m.zh.n}一共有多少${u.zh}？`] },
      구차: { ko: [pair.ko, `${EUN(labA.ko)} ${labB.ko}보다 몇 ${u.ko} ${c.moreQ.ko}?`],
             en: [pair.en, `How much ${c.moreQ.en} is ${labA.en} than ${labB.en}?`],
             zh: [pair.zh, `${labA.zh}比${labB.zh}${c.moreQ.zh}多少${u.zh}？`] },
      첨가: { ko: [one.ko, `여기에 ${t2} ${u.ko}${uE} ${c.addV.ko}.`, isLen ? `${EUN(n)} 모두 몇 ${u.ko}가 되었을까요?` : `${m.ko.v}의 ${EUN(n)} 모두 몇 ${u.ko}일까요?`],
             en: [one.en, `${t2} ${u.en} more was ${c.addV.en}.`, isLen ? `How long is the ${m.en.n} now?` : `How much ${m.en.n} is in the ${m.en.v} now?`],
             zh: [one.zh, `${c.addV.zh}${t2}${u.zh}。`, isLen ? `现在${m.zh.n}一共有多长？` : `现在${m.zh.v}里一共有多少${u.zh}？`] },
      구잔: { ko: [one.ko, `그중 ${t2} ${u.ko}${uE} ${c.cutV.ko}.`, `남은 ${EUN(n)} 몇 ${u.ko}일까요?`],
             en: [one.en, `${t2} ${u.en} of it was ${c.cutV.en}.`, isLen ? `How long is the ${m.en.n} that is left?` : `How much ${m.en.n} is left?`],
             zh: [one.zh, `${c.cutV.zh}${t2}${u.zh}。`, isLen ? `剩下的${m.zh.n}有多长？` : `还剩多少${u.zh}？`] }
    };
    return T[kind][lang].join(sep);
  }
  NM_TGEN['wp6_make'] = function (params, rng) {
    const range = ['A', 'B', 'C'].indexOf((params && params.range) || 'A') >= 0 ? params.range || 'A' : 'A';
    const kind = pickKind(rng, range, weightsFor(range, params && params.kinds));
    const s = makeSituation(rng, { range, kind, numeric: range === 'C' ? ((params && params.numeric) || 'mix') : 'decimal' });
    const t1 = s.t1 != null ? s.t1 : String(s.n1), t2 = s.t2 != null ? s.t2 : String(s.n2);
    const eq = `${t1} ${s.op} ${t2}`;
    const o = s.o;
    const storyOf = range === 'C' ? measureStory : makeStory;
    /* 오답 둘 — 기호가 다른 유형에서. 등분·포함 이야기는 n1이 n2의 배수일 때만 자연스럽다(나눗셈 상황이 아니면 안 씀). */
    const pool = Object.keys(OPS).filter(k => OPS[k] !== s.op && KIND_W[range][k] && (range === 'C' || o.kinds.indexOf(k) >= 0)
      && ((k !== '등분' && k !== '포함') || s.n1 % s.n2 === 0));
    const wrongKinds = shuffle(rng, pool).slice(0, 2);
    if (wrongKinds.length < 2) return NM_TGEN['wp6_make'](params, rng);
    const kinds = [s.kind].concat(wrongKinds);
    const { choices, answer } = buildChoices(rng, [kinds.map(k => storyOf(k, s, 'ko')), kinds.map(k => storyOf(k, s, 'en')), kinds.map(k => storyOf(k, s, 'zh'))], 0);
    const story = { ko: `${EUL(o.ko.n)} 가지고 ${eq} 문제를 만들어요.`,
                    en: `Make a problem for ${eq} with ${o.en.n}.`,
                    zh: `用${o.zh.n}编一道 ${eq} 的题。` };
    const ask = { ko: `어떤 이야기가 ${eq} 식에 맞을까요? 알맞은 번호를 쓰세요.`,
                  en: `Which story fits ${eq}? Write the number.`,
                  zh: `哪个故事和 ${eq} 相符？请写出序号。` };
    const p = assemble(s, ask, choices, answer, { story, mode: 'make', correctText: storyOf(s.kind, s, 'ko') });
    /* 검사기용 — 보기 순서대로의 의미 유형(정답 보기만 s.op 와 같은 기호여야 한다) */
    const koTexts = kinds.map(k => storyOf(k, s, 'ko'));
    p.wp.choiceKinds = choices.ko.map(c => kinds[koTexts.indexOf(c)]);
    return p;
  };

  /* ============================================================
     WP7 — □ 옮기기 (모르는 수의 자리가 바뀐다)  2026-09-30
     원장: "문장제는 너무 약하다 — 그냥 연산을 이야기로 넣은 것뿐이라."
     지금까지는 늘 '결과'가 모르는 수였다 → 낱말("받았다=+")만 찍어도 맞는다. 여기서는 모르는 수가
     변화량·처음 수·비교 대상으로 옮겨 가서, **이야기의 낱말과 식의 기호가 어긋난다**:
       "몇 개를 더 받아 13개가 됐다" (받았다인데 13 − 8, 빼기) ·
       "몇 개 있었는데 5개를 주고 3개 남았다" (주었다인데 3 + 5, 더하기) ·
       "A는 B보다 3개 더 많다. B는 8개, A는?" (더 많다인데 8 + 3, 더하기)
     답은 여전히 정수 하나(모르는 수). 레벨 1 = 자연수(작은 수) · 레벨 2 = 큰 수.
     pos: part(합병 한 쪽) · change(변화량) · start(처음) · hi(큰 쪽이 알려짐→작은 쪽) · lo(작은 쪽이 알려짐→큰 쪽)
     ============================================================ */
  NM_TGEN['wp7_unknown'] = function (params, rng) {
    const range = (params && params.range) === 'B' ? 'B' : 'A';
    const kind = pick(rng, ['합병', '첨가', '첨가', '구잔', '구잔', '구차', '구차']);
    const s = makeSituation(rng, { range, kind, numeric: 'decimal' });
    const { n1, n2, o } = s, A = s.A, B = s.B, r = resultOf(s);
    const away = o.away || 'give';
    const V = { eat: { ko: '먹었', koN: '먹은', en: 'ate', zh: '吃掉' }, use: { ko: '썼', koN: '쓴', en: 'used', zh: '用掉' },
                give: { ko: '주었', koN: '준', en: 'gave away', zh: '送掉' } }[away];
    const u = o.ko.u, on = o.ko.n, en = o.en.n, zn = o.zh.n, zu = o.zh.u;
    const num = (n, unit) => `${n}${unit}`;
    let pos, answer, story, ask;
    if (kind === '합병') {
      pos = 'part'; answer = n2;
      story = {
        ko: `${NUI(A.ko)} 것과 ${NUI(B.ko)} 것을 합한 ${EUN(on)} 모두 ${r}${u}${hasBatchim(u) ? '이에요' : '예요'}. ${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있어요.`,
        en: `${A.en} and ${B.en} have ${r} ${en} altogether. ${A.en} has ${n1}.`,
        zh: `${A.zh}和${B.zh}一共有${r}${zu}${zn}。${A.zh}有${n1}${zu}。` };
      ask = { ko: `${NEUN(B.ko)} ${EUL(on)} 몇 ${u} 가지고 있을까요?`, en: `How many ${en} does ${B.en} have?`, zh: `${B.zh}有几${zu}${zn}？` };
    } else if (kind === '첨가') {
      pos = pick(rng, ['change', 'start']);
      if (pos === 'change') {
        answer = n2;
        story = {
          ko: `${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있었어요. 몇 ${EUL(u)} 더 받았더니 모두 ${r}${u}${hasBatchim(u) ? '이' : '가'} 되었어요.`,
          en: `${A.en} had ${n1} ${en}. ${A.en} got some more and now has ${r}.`,
          zh: `${A.zh}有${n1}${zu}${zn}，又得到了一些，现在一共有${r}${zu}。` };
        ask = { ko: `더 받은 ${EUN(on)} 몇 ${u}일까요?`, en: `How many did ${A.en} get?`, zh: `又得到了几${zu}？` };
      } else {
        answer = n1;
        story = {
          ko: `${NEUN(A.ko)} ${EUL(on)} 몇 ${u} 가지고 있었어요. ${EUL(n2 + u)} 더 받았더니 모두 ${r}${u}${hasBatchim(u) ? '이' : '가'} 되었어요.`,
          en: `${A.en} had some ${en}. ${A.en} got ${n2} more and now has ${r}.`,
          zh: `${A.zh}有一些${zn}，又得到了${n2}${zu}，现在一共有${r}${zu}。` };
        ask = { ko: `처음에 가지고 있던 ${EUN(on)} 몇 ${u}일까요?`, en: `How many did ${A.en} have at first?`, zh: `原来有几${zu}？` };
      }
    } else if (kind === '구잔') {
      pos = pick(rng, ['change', 'start']);
      if (pos === 'change') {
        answer = n2;
        story = {
          ko: `${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있었어요. 몇 ${EUL(u)} ${V.ko}더니 ${r}${u}${hasBatchim(u) ? '이' : '가'} 남았어요.`,
          en: `${A.en} had ${n1} ${en}. ${A.en} ${V.en} some and has ${r} left.`,
          zh: `${A.zh}有${n1}${zu}${zn}，${V.zh}了一些，还剩${r}${zu}。` };
        ask = { ko: `${V.koN} ${EUN(on)} 몇 ${u}일까요?`, en: `How many did ${A.en} ${away === 'give' ? 'give away' : V.en === 'ate' ? 'eat' : 'use'}?`, zh: `${V.zh}了几${zu}？` };
      } else {
        answer = n1;
        story = {
          ko: `${NEUN(A.ko)} ${EUL(on)} 몇 ${u} 가지고 있었어요. 그중 ${EUL(n2 + u)} ${V.ko}더니 ${r}${u}${hasBatchim(u) ? '이' : '가'} 남았어요.`,
          en: `${A.en} had some ${en}. ${A.en} ${V.en} ${n2} of them and has ${r} left.`,
          zh: `${A.zh}有一些${zn}，${V.zh}了${n2}${zu}，还剩${r}${zu}。` };
        ask = { ko: `처음에 가지고 있던 ${EUN(on)} 몇 ${u}일까요?`, en: `How many did ${A.en} have at first?`, zh: `原来有几${zu}？` };
      }
    } else {                                            /* 구차 — 더 많다인데 더하기가 되는 자리 */
      pos = pick(rng, ['hi', 'lo']);
      if (pos === 'hi') {
        answer = n2;
        story = {
          ko: `${NEUN(A.ko)} ${NBODA(B.ko)} ${EUL(on)} ${r}${u} 더 많이 가지고 있어요. ${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있어요.`,
          en: `${A.en} has ${r} more ${en} than ${B.en}. ${A.en} has ${n1}.`,
          zh: `${A.zh}比${B.zh}多${r}${zu}${zn}。${A.zh}有${n1}${zu}。` };
        ask = { ko: `${NEUN(B.ko)} ${EUL(on)} 몇 ${u} 가지고 있을까요?`, en: `How many ${en} does ${B.en} have?`, zh: `${B.zh}有几${zu}${zn}？` };
      } else {
        answer = n1;
        story = {
          ko: `${NEUN(B.ko)} ${EUL(on)} ${n2}${u} 가지고 있어요. ${NEUN(A.ko)} ${NBODA(B.ko)} ${EUL(on)} ${r}${u} 더 많이 가지고 있어요.`,
          en: `${B.en} has ${n2} ${en}. ${A.en} has ${r} more than ${B.en}.`,
          zh: `${B.zh}有${n2}${zu}${zn}，${A.zh}比${B.zh}多${r}${zu}。` };
        ask = { ko: `${NEUN(A.ko)} ${EUL(on)} 몇 ${u} 가지고 있을까요?`, en: `How many ${en} does ${A.en} have?`, zh: `${A.zh}有几${zu}${zn}？` };
      }
    }
    const p = assemble(s, ask, null, answer, { story, mode: 'unknown', correctText: String(answer) });
    p.wp.pos = pos;
    p.wp.result = r;
    return p;
  };

  /* ============================================================
     WP8 — 두 단계 문장제  2026-09-30
     계산이 **둘** 이어진다: 중간값을 먼저 구해야 마지막 답이 나온다. 답은 정수 두 칸 [중간값, 마지막 답] —
     "① □  ② □" 틀에 차례로 쓴다(WP4 fill 이 쓰는 배열 답과 같은 계약). 중간값 칸이 있어야 어디서 틀렸는지 보인다.
       1 합병→구잔  아침·오후에 받은 것을 합하고 그중 일부를 씀     (x+y, −z)
       2 배수→합병  묶음 수를 구하고 낱개를 더함                      (a×b, +c)
       3 배수→구잔  묶음 수를 구하고 일부를 씀                        (a×b, −c)
       4 첨가→구차  더 받은 뒤의 수를 구해 다른 사람과 견줌          (x+y, −z)
       5 구잔→첨가  쓰고 남은 것에 다시 더 받음                       (x−y, +z)
     레벨 1 = 작은 수(중간값 이름을 알려 줌) · 레벨 2 = 큰 수(중간값 이름 없이 "중간에 구한 수").
     ============================================================ */
  NM_TGEN['wp8_twostep'] = function (params, rng) {
    const range = (params && params.range) === 'B' ? 'B' : 'A';
    const hint = !params || params.hint !== false;
    const big = range === 'B';
    const chain = pick(rng, [1, 2, 3, 4, 5]);
    const kindOf = { 1: '구잔', 2: '합병', 3: '구잔', 4: '구차', 5: '첨가' }[chain];
    const base = makeSituation(rng, { range: 'A', kind: '합병', numeric: 'decimal' });
    let o = base.o;
    if ((chain === 2 || chain === 3) && !(o.groups && o.groups.length)) o = pick(rng, OBJECTS.filter(x => x.groups && x.groups.length));
    const A = base.A, B = base.B, gid = o.groups && o.groups.length ? pick(rng, o.groups) : 'box', g = GROUPS[gid];
    const away = o.away || 'give';
    const V = { eat: { ko: '먹었', koN: '먹은', en: 'ate', zh: '吃掉' }, use: { ko: '썼', koN: '쓴', en: 'used', zh: '用掉' },
                give: { ko: '주었', koN: '준', en: 'gave away', zh: '送掉' } }[away];
    const u = o.ko.u, on = o.ko.n, en = o.en.n, zn = o.zh.n, zu = o.zh.u;
    let vals, mid, fin;
    if (chain === 1) { const x = big ? R(rng, 12, 40) : R(rng, 2, 9), y = big ? R(rng, 12, 40) : R(rng, 2, 9); mid = x + y; const z = R(rng, 1, big ? mid - 5 : mid - 1); vals = [x, y, z]; fin = mid - z; }
    else if (chain === 2) { const a = big ? R(rng, 3, 9) : R(rng, 2, 5), b = big ? R(rng, 3, 9) : R(rng, 2, 4), c = big ? R(rng, 5, 30) : R(rng, 1, 9); vals = [a, b, c]; mid = a * b; fin = mid + c; }
    else if (chain === 3) { const a = big ? R(rng, 3, 9) : R(rng, 2, 5), b = big ? R(rng, 3, 9) : R(rng, 2, 4); mid = a * b; const c = R(rng, 1, big ? mid - 5 : mid - 1); vals = [a, b, c]; fin = mid - c; }
    else if (chain === 4) { const x = big ? R(rng, 12, 40) : R(rng, 3, 9), y = big ? R(rng, 10, 40) : R(rng, 2, 9); mid = x + y; const z = R(rng, 1, mid - 1); vals = [x, y, z]; fin = mid - z; }
    else { const x = big ? R(rng, 30, 90) : R(rng, 4, 12), y = R(rng, 1, big ? x - 10 : x - 1); mid = x - y; const z = big ? R(rng, 5, 40) : R(rng, 1, 9); vals = [x, y, z]; fin = mid + z; }
    const [v1, v2, v3] = vals;
    const T = {
      1: { ko: `${NEUN(A.ko)} ${EUL(on)} 아침에 ${v1}${u}, 오후에 ${v2}${u} 받았어요. 그중 ${EUL(v3 + u)} ${V.ko}어요. 남은 ${EUN(on)} 몇 ${u}일까요?`,
           en: `${A.en} got ${v1} ${en} in the morning and ${v2} in the afternoon. ${A.en} ${V.en} ${v3} of them. How many are left?`,
           zh: `${A.zh}上午得到${v1}${zu}${zn}，下午得到${v2}${zu}。其中${V.zh}了${v3}${zu}。还剩几${zu}？` },
      2: { ko: `${NEUN(A.ko)} ${EUL(on)} 한 ${g.ko.n}에 ${v1}${u}씩 ${v2}${g.ko.u} 가지고 있어요. 따로 ${v3}${u}도 있어요. 모두 몇 ${u}일까요?`,
           en: `${A.en} has ${v1} ${en} in each ${g.en.one}, and ${v2} ${g.en.many}. ${A.en} also has ${v3} more that are not in a ${g.en.one}. How many ${en} altogether?`,
           zh: `${A.zh}有${v2}${g.zh.u}，每${g.zh.u}装${v1}${zu}${zn}。另外还有${v3}${zu}不在${g.zh.u}里。一共有几${zu}？` },
      3: { ko: `${NEUN(A.ko)} ${EUL(on)} 한 ${g.ko.n}에 ${v1}${u}씩 ${v2}${g.ko.u} 가지고 있어요. 그중 ${EUL(v3 + u)} ${V.ko}어요. 남은 ${EUN(on)} 몇 ${u}일까요?`,
           en: `${A.en} has ${v1} ${en} in each ${g.en.one}, and ${v2} ${g.en.many}. ${A.en} ${V.en} ${v3} of them. How many are left?`,
           zh: `${A.zh}有${v2}${g.zh.u}，每${g.zh.u}装${v1}${zu}${zn}。其中${V.zh}了${v3}${zu}。还剩几${zu}？` },
      4: { ko: `${NEUN(A.ko)} ${EUL(on)} ${v1}${u} 가지고 있었는데 ${EUL(v2 + u)} 더 받았어요. ${NEUN(B.ko)} ${EUL(on)} ${v3}${u} 가지고 있어요. ${NEUN(A.ko)} ${NBODA(B.ko)} ${EUL(on)} 몇 ${u} 더 많이 가지고 있을까요?`,
           en: `${A.en} had ${v1} ${en} and got ${v2} more. ${B.en} has ${v3}. How many more ${en} does ${A.en} have than ${B.en} now?`,
           zh: `${A.zh}有${v1}${zu}${zn}，又得到了${v2}${zu}。${B.zh}有${v3}${zu}。${A.zh}现在比${B.zh}多几${zu}？` },
      5: { ko: `${NEUN(A.ko)} ${EUL(on)} ${v1}${u} 가지고 있었어요. ${EUL(v2 + u)} ${V.ko}어요. 그 뒤에 ${EUL(v3 + u)} 더 받았어요. 지금 가진 ${EUN(on)} 몇 ${u}일까요?`,
           en: `${A.en} had ${v1} ${en}. ${A.en} ${V.en} ${v2} of them. Then ${A.en} got ${v3} more. How many does ${A.en} have now?`,
           zh: `${A.zh}有${v1}${zu}${zn}，${V.zh}了${v2}${zu}，后来又得到了${v3}${zu}。现在有几${zu}？` }
    }[chain];
    const D = {
      1: { ko: '모두 받은 수', en: 'the total received', zh: '一共得到的数量' },
      2: { ko: `${g.ko.n}에 든 전체 수`, en: `the total in the ${g.en.many}`, zh: `${g.zh.n}里的总数` },
      3: { ko: `${g.ko.n}에 든 전체 수`, en: `the total in the ${g.en.many}`, zh: `${g.zh.n}里的总数` },
      4: { ko: '더 받은 뒤에 가진 수', en: 'the number after getting more', zh: '得到之后的数量' },
      5: { ko: `${V.koN} 뒤에 남은 수`, en: 'the number left after that', zh: '之后剩下的数量' }
    }[chain];
    const ask = hint ? {
      ko: `두 단계로 풀어요. ① ${D.ko}, ② 마지막 답을 차례대로 쓰세요.`,
      en: `Solve it in two steps. Write ① ${D.en} and ② the final answer, in order.`,
      zh: `分两步解答。按顺序写出 ① ${D.zh} 和 ② 最后的答案。`
    } : {
      ko: '두 단계로 풀어요. ①에는 중간에 구한 수, ②에는 마지막 답을 차례대로 쓰세요.',
      en: 'Solve it in two steps. Write the number you find along the way as ①, then the final answer as ②, in order.',
      zh: '分两步解答。按顺序写出 ① 中间求出的数 和 ② 最后的答案。'
    };
    const s2 = Object.assign({}, base, { o, unitKo: o.ko.u, kind: kindOf, op: OPS[kindOf], range, n1: mid, n2: chain === 1 || chain === 3 || chain === 4 ? vals[2] : (chain === 2 ? vals[2] : vals[2]), g });
    const p = assemble(s2, ask, null, [mid, fin], { story: T, mode: 'two', eqn: '① □   ② □', correctText: `${mid}, ${fin}` });
    p.wp.chain = chain; p.wp.vals = vals;
    return p;
  };

  /* ============================================================
     WP9 — 정보 판단  2026-09-30
     문제를 풀기 전에 **필요한 정보가 다 있는가**를 본다. 지금까지 문장제는 늘 필요한 수가 다 주어졌다.
       judge   이 문제는 풀 수 있을까요?  1 바로 풀 수 있다 / 2 정보가 모자라 못 푼다 / 3 필요 없는 수가 있지만 풀 수 있다
       missing 풀려면 무엇을 더 알아야 할까요?  정답 = 모르는 수 하나, 오답 둘 = 문제와 상관없는 정보(나이·층·버스 번호·가게 이름)
     보기는 언제나 3개. 본문의 수 개수로 세 경우를 가른다(judge: 완전 2개 · 모자람 1개 · 잡음 포함 3개).
     ============================================================ */
  /* Course 17 application: the story must actually use factors or multiples.
     Generic information-judgment stories are addition/subtraction and do not
     test this course, even if their numbers are made larger. */
  NM_TGEN['wp11_factorMultiple'] = function (params, rng) {
    const pair = pick(rng, [[2,3],[3,4],[2,5],[4,5],[3,5],[5,7]]);
    const common = R(rng, 2, 7);
    const a = common * pair[0], b = common * pair[1];
    const cut = pick(rng, [true, false]);
    const answer = cut ? common : common * pair[0] * pair[1];
    const word = cut ? {
      ko:a + ' cm와 ' + b + ' cm 리본을 남김없이 같은 길이로 잘라요.',
      en:'Cut ' + a + ' cm and ' + b + ' cm ribbons into equal lengths with none left over.',
      zh:'把' + a + '厘米和' + b + '厘米的丝带剪成等长的小段，不留剩余。'
    } : {
      ko:'수아는 ' + a + '일마다, 지우는 ' + b + '일마다 도서관에 가요.',
      en:'Sua visits every ' + a + ' days and Jiu every ' + b + ' days. Both came today.',
      zh:'秀雅每隔' + a + '天、智友每隔' + b + '天来一次图书馆，今天两人一起来了。'
    };
    const wordAsk = cut ? {
      ko:'가장 긴 조각은 몇 cm일까요?',
      en:'What is the longest possible piece in cm?',
      zh:'每小段最长是几厘米？'
    } : {
      ko:'오늘 함께 갔다면 다시 함께 가는 날은 며칠 뒤일까요?',
      en:'In how many days will they come together again?',
      zh:'再过几天两人会一起再来？'
    };
    const prompt = {};
    ['ko','en','zh'].forEach(lang => { prompt[lang] = word[lang] + ' ' + wordAsk[lang]; });
    return {
      prompt, word, wordAsk, answer, answerType:'number', widget:'numpad',
      tex:String(a) + ',\\; ' + b + '\\quad\\longrightarrow\\quad\\square',
      solution:[{tex:String(a) + ',\\; ' + b + '\\quad\\longrightarrow\\quad\\square',blank:answer}],
      answerNote:{ko:(cut?'최대공약수':'최소공배수')+' = '+answer,
        en:(cut?'GCF':'LCM')+' = '+answer,zh:(cut?'最大公因数':'最小公倍数')+' = '+answer},
      wp:{kind:cut?'factor':'multiple',mode:cut?'gcd':'lcm',n1:a,n2:b,range:'factors',correct:answer}
    };
  };
  /* Course 21 application: use square arrays, square area, and nested equal
     groups so every story requires a square or a power, with integer answers. */
  NM_TGEN['wp12_squarePower'] = function (params, rng) {
    const mode = pick(rng, ['array','area','nested']);
    let story, ask, equation, equationText, answer, unit, unitEn, unitZh;
    if(mode==='array'){
      const side=R(rng,3,32), material=pick(rng,[
        {ko:'타일',koObj:'타일을',koTopic:'타일은',en:'tiles',zh:'瓷砖',zhUnit:'块'},
        {ko:'스티커',koObj:'스티커를',koTopic:'스티커는',en:'stickers',zh:'贴纸',zhUnit:'张'},
        {ko:'블록',koObj:'블록을',koTopic:'블록은',en:'blocks',zh:'积木',zhUnit:'块'}
      ]); answer=side*side;
      story={ko:`${material.koObj} 정사각형 모양으로 가로 ${side}개씩 ${side}줄 놓았어요.`,
        en:`${material.en[0].toUpperCase()+material.en.slice(1)} are arranged in a square, with ${side} in each of ${side} rows.`,
        zh:`把${material.zh}排成正方形，每行${side}${material.zhUnit}，共${side}行。`};
      ask={ko:`${material.koTopic} 모두 몇 개일까요?`,en:`How many ${material.en} are there altogether?`,zh:`一共有多少${material.zhUnit}${material.zh}？`};
      equation=`${side}\\times${side}`; equationText=`${side} × ${side}`; unit='개'; unitEn=material.en; unitZh=`${material.zhUnit}${material.zh}`;
    }else if(mode==='area'){
      const side=R(rng,3,32), material=pick(rng,[
        {ko:'색종이',koSubject:'색종이가',en:'sheet of colored paper',zh:'彩纸',zhMeasure:'张'},
        {ko:'손수건',koSubject:'손수건이',en:'handkerchief',zh:'手帕',zhMeasure:'块'},
        {ko:'바닥 타일',koSubject:'바닥 타일이',en:'floor tile',zh:'地砖',zhMeasure:'块'}
      ]); answer=side*side;
      story={ko:`한 변의 길이가 ${side} cm인 정사각형 ${material.koSubject} 있어요.`,
        en:`A square ${material.en} has a side length of ${side} cm.`,
        zh:`一${material.zhMeasure}正方形${material.zh}的边长是${side}厘米。`};
      ask={ko:`정사각형 ${material.ko}의 넓이는 몇 cm²일까요?`,en:`What is the area of the square ${material.en} in cm²?`,zh:`这${material.zhMeasure}正方形${material.zh}的面积是多少平方厘米？`};
      equation=`${side}\\times${side}`; equationText=`${side} × ${side}`; unit='cm²'; unitEn='cm²'; unitZh='平方厘米';
    }else{
      const each=R(rng,2,9), material=pick(rng,[
        {ko:'씨앗',koObj:'씨앗을',koTopic:'씨앗은',en:'seeds',zh:'种子',zhUnit:'粒'},
        {ko:'구슬',koObj:'구슬을',koTopic:'구슬은',en:'beads',zh:'珠子',zhUnit:'颗'},
        {ko:'단추',koObj:'단추를',koTopic:'단추는',en:'buttons',zh:'纽扣',zhUnit:'颗'}
      ]); answer=each*each*each;
      story={ko:`${material.koObj} 작은 봉지에 ${each}개씩 담아요. 상자마다 봉지를 ${each}개씩 넣고, 선반 한 칸에 상자를 ${each}개씩 놓아요.`,
        en:`Put ${each} ${material.en} in each small bag, ${each} bags in each box, and ${each} boxes on one shelf.`,
        zh:`每个小袋装${each}${material.zhUnit}${material.zh}，每个箱子放${each}袋，一个架子上放${each}个箱子。`};
      ask={ko:`선반 한 칸에 ${material.koTopic} 모두 몇 개일까요?`,en:`How many ${material.en} are on one shelf?`,zh:`一层架子上共有多少${material.zhUnit}${material.zh}？`};
      equation=`${each}\\times${each}\\times${each}`; equationText=`${each} × ${each} × ${each}`; unit='개'; unitEn=material.en; unitZh=`${material.zhUnit}${material.zh}`;
    }
    const prompt={}; ['ko','en','zh'].forEach(lang=>{prompt[lang]=story[lang]+' '+ask[lang];});
    const answerNote={ko:`${equationText} = ${unit==='개'?answer+unit:answer+' '+unit}`,
      en:`${equationText} = ${answer} ${unitEn}`,
      zh:`${equationText.split(' × ').join('×')}=${answer}${unitZh}`};
    return {prompt,word:story,wordAsk:ask,answer,answerType:'number',widget:'numpad',
      tex:equation+'\\quad=\\quad\\square',
      solution:[{tex:equation+'\\quad=\\quad\\square',blank:answer}],answerNote,
      wp:{kind:'square-power',mode,correct:answer}};
  };
  function lackStory(kind, s, lang, V) {
    const { n1, n2, o, A, B } = s, u = o.ko.u, on = o.ko.n, en = o.en.n, zn = o.zh.n, zu = o.zh.u;
    if (kind === '합병') return {
      story: { ko: `${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있고, ${B.ko}도 ${EUL(on)} 가지고 있어요.`,
               en: `${A.en} has ${n1} ${en}, and ${B.en} has some too.`, zh: `${A.zh}有${n1}${zu}${zn}，${B.zh}也有一些。` }[lang],
      q: { ko: `두 사람이 가진 ${EUN(on)} 모두 몇 ${u}일까요?`, en: `How many ${en} do they have altogether?`, zh: `两个人一共有几${zu}${zn}？` }[lang],
      need: { ko: `${NUI(B.ko)} ${on} 수`, en: `how many ${en} ${B.en} has`, zh: `${B.zh}有几${zu}${zn}` }[lang] };
    if (kind === '첨가') return {
      story: { ko: `${NEUN(A.ko)} ${EUL(on)} 가지고 있었는데 ${EUL(n2 + u)} 더 받았어요.`,
               en: `${A.en} had some ${en} and got ${n2} more.`, zh: `${A.zh}有一些${zn}，又得到了${n2}${zu}。` }[lang],
      q: { ko: `모두 몇 ${u}일까요?`, en: `How many are there now?`, zh: `现在一共有几${zu}？` }[lang],
      need: { ko: `처음에 가지고 있던 ${on}의 수`, en: `how many ${en} ${A.en} had at first`, zh: `原来有几${zu}${zn}` }[lang] };
    if (kind === '구잔') return {
      story: { ko: `${NEUN(A.ko)} ${EUL(on)} 가지고 있었는데 ${EUL(n2 + u)} ${V.ko}어요.`,
               en: `${A.en} had some ${en} and ${V.en} ${n2}.`, zh: `${A.zh}有一些${zn}，${V.zh}了${n2}${zu}。` }[lang],
      q: { ko: `남은 ${EUN(on)} 몇 ${u}일까요?`, en: `How many are left?`, zh: `还剩几${zu}？` }[lang],
      need: { ko: `처음에 가지고 있던 ${on}의 수`, en: `how many ${en} ${A.en} had at first`, zh: `原来有几${zu}${zn}` }[lang] };
    return {                                             /* 구차 */
      story: { ko: `${NEUN(A.ko)} ${EUL(on)} ${n1}${u} 가지고 있고, ${B.ko}도 ${EUL(on)} 가지고 있어요.`,
               en: `${A.en} has ${n1} ${en}, and ${B.en} has some too.`, zh: `${A.zh}有${n1}${zu}${zn}，${B.zh}也有一些。` }[lang],
      q: { ko: `${NEUN(A.ko)} ${NBODA(B.ko)} ${EUL(on)} 몇 ${u} 더 많이 가지고 있을까요?`, en: `How many more ${en} does ${A.en} have than ${B.en}?`, zh: `${A.zh}比${B.zh}多几${zu}？` }[lang],
      need: { ko: `${NUI(B.ko)} ${on} 수`, en: `how many ${en} ${B.en} has`, zh: `${B.zh}有几${zu}${zn}` }[lang] };
  }
  NM_TGEN['wp9_info'] = function (params, rng) {
    const range = (params && params.range) === 'B' ? 'B' : 'A';
    const mode = pick(rng, ['judge', 'missing']);
    let kind = pick(rng, ['합병', '첨가', '구잔', '구차']);
    const s = makeSituation(rng, { range, kind, numeric: 'decimal' });
    const away = s.o.away || 'give';
    const V = { eat: { ko: '먹었', en: 'ate', zh: '吃掉' }, use: { ko: '썼', en: 'used', zh: '用掉' }, give: { ko: '주었', en: 'gave away', zh: '送掉' } }[away];
    const langs = ['ko', 'en', 'zh'];
    const lack = {}; langs.forEach(l => { lack[l] = lackStory(kind, s, l, V); });
    const DIST = [
      { ko: a => `${NUI(a.ko)} 나이`, en: a => `how old ${a.en} is`, zh: a => `${a.zh}几岁` },
      { ko: () => '교실이 있는 층', en: () => 'which floor the classroom is on', zh: () => '教室在几楼' },
      { ko: () => '학교에 가는 버스 번호', en: () => 'the number of the school bus', zh: () => '上学坐几路车' },
      { ko: () => '물건을 산 가게의 이름', en: () => 'the name of the shop', zh: () => '买东西的商店叫什么' }
    ];
    if (mode === 'missing') {
      const wrong = shuffle(rng, DIST).slice(0, 2);
      const opts = { ko: [lack.ko.need].concat(wrong.map(d => d.ko(s.A))), en: [lack.en.need].concat(wrong.map(d => d.en(s.A))), zh: [lack.zh.need].concat(wrong.map(d => d.zh(s.A))) };
      const { choices, answer } = buildChoices(rng, [opts.ko, opts.en, opts.zh], 0);
      const story = { ko: `${lack.ko.story} ${lack.ko.q}`, en: `${lack.en.story} ${lack.en.q}`, zh: `${lack.zh.story}${lack.zh.q}` };
      const ask = { ko: '이 문제를 풀려면 무엇을 더 알아야 할까요? 알맞은 번호를 쓰세요.',
                    en: 'What else do you need to know to solve this problem? Write the number.',
                    zh: '要解这道题，还需要知道什么？请写出序号。' };
      const p = assemble(s, ask, choices, answer, { story, mode: 'info-missing', correctText: lack.ko.need });
      p.wp.needed = lack.ko.need;
      return p;
    }
    /* judge — 세 경우를 한 문항이 골고루 낸다 */
    const which = pick(rng, ['ok', 'lack', 'noise']);
    let story;
    if (which === 'lack') story = { ko: `${lack.ko.story} ${lack.ko.q}`, en: `${lack.en.story} ${lack.en.q}`, zh: `${lack.zh.story}${lack.zh.q}` };
    else if (which === 'ok') story = { ko: storyText(s, 'ko'), en: storyText(s, 'en'), zh: storyText(s, 'zh') };
    else {
      const nz = pick(rng, NOISES); let v = nz.v(rng), guard = 0;
      while (guard++ < 20 && (v === s.n1 || v === s.n2)) v = nz.v(rng);
      if (v === s.n1 || v === s.n2) v = (s.n1 > 11 ? 5 : 13);
      const noise = { pos: 1, text: { ko: nz.ko(s.A.ko, v), en: nz.en(s.A.en, v), zh: nz.zh(s.A.zh, v) } };
      story = { ko: storyText(s, 'ko', noise), en: storyText(s, 'en', noise), zh: storyText(s, 'zh', noise) };
    }
    const texts = {
      ko: ['바로 풀 수 있어요.', '정보가 모자라서 풀 수 없어요.', '필요 없는 수가 들어 있지만 풀 수 있어요.'],
      en: ['I can solve it right away.', 'I cannot solve it because some information is missing.', 'It has a number I do not need, but I can solve it.'],
      zh: ['可以直接解答。', '信息不够，解不出来。', '有用不到的数，但是可以解答。'] };
    const idx = { ok: 0, lack: 1, noise: 2 }[which];
    const { choices, answer } = buildChoices(rng, [texts.ko, texts.en, texts.zh], idx);
    const ask = { ko: '이 문제를 풀 수 있을까요? 알맞은 번호를 쓰세요.', en: 'Can you solve this problem? Write the number.', zh: '这道题能解吗？请写出序号。' };
    const p = assemble(s, ask, choices, answer, { story, mode: 'info-judge', correctText: texts.ko[idx] });
    p.wp.judge = which;
    return p;
  };

  /* ============================================================
     WP10 — 생활 문제  2026-09-30
     계산 하나로 끝나지 않고 **답을 해석**해야 하는 문제.
       ceil   나머지가 있으면 하나 더 필요하다(올림): "한 보트에 4명씩, 10명이 타려면 보트가 몇 척?"  → 3, 나눗셈 몫이 아니라 몫 + 1
       twoans 몫과 나머지 둘 다: "끈 47 cm를 6 cm씩 자르면 몇 도막, 몇 cm가 남나?" → [7, 5]
       unit   단위를 맞춰 합한다: 2 m 35 cm = 235 cm · 1시간 20분 = 80분 · 1000원 2장과 100원 3개 = 2300원
       table  글로 준 표에서 필요한 수만 골라 계산한다(요일별 판매 수: 두 날의 합 / 가장 많은 날과 가장 적은 날의 차)
     ============================================================ */
  const DAYS = { ko: ['월요일', '화요일', '수요일', '목요일', '금요일'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], zh: ['星期一', '星期二', '星期三', '星期四', '星期五'] };
  const VEHICLES = [
    { ko: '보트', ku: '척', en: 'boat', ens: 'boats', zh: '小船', zu: '艘', kv: '탈 수 있어요', ev: 'can carry', zv: '可以坐' },
    { ko: '승합차', ku: '대', en: 'van', ens: 'vans', zh: '面包车', zu: '辆', kv: '탈 수 있어요', ev: 'can carry', zv: '可以坐' }
  ];
  NM_TGEN['wp10_life'] = function (params, rng) {
    const range = (params && params.range) === 'B' ? 'B' : 'A';
    const big = range === 'B';
    const modes = big ? ['ceil', 'twoans', 'unit', 'table'] : ['ceil', 'unit', 'table'];
    const mode = pick(rng, modes);
    const base = makeSituation(rng, { range: 'A', kind: '합병', numeric: 'decimal' });
    const A = base.A;
    let answer, story, ask, meta = { mode: 'life-' + mode }, vals;
    const fakeO = (ko, en, zh, ku, zu) => ({ id: 'life', kinds: ALL, away: null, groups: [], ko: { n: ko, u: ku }, en: { n: en }, zh: { n: zh, u: zu } });
    let o = fakeO('생활', 'life', '生活', '개', '个');
    if (mode === 'ceil') {
      const v = pick(rng, VEHICLES);
      const per = big ? R(rng, 6, 12) : R(rng, 3, 6);
      let total = big ? R(rng, 20, 90) : R(rng, 7, 22);
      if (total % per === 0) total += 1;
      vals = [per, total]; answer = Math.ceil(total / per);
      story = { ko: `한 ${v.ko}에 ${per}명씩 ${v.kv}. ${total}명이 모두 타려면 ${v.ko}가 몇 ${v.ku} 필요할까요?`,
                en: `Each ${v.en} ${v.ev} ${per} people. How many ${v.ens} are needed for ${total} people to ride?`,
                zh: `每${v.zu}${v.zv}${per}个人。${total}个人都要坐，需要几${v.zu}${v.zh}？` };
      ask = { ko: '남는 사람도 타야 해요. 필요한 수를 쓰세요.', en: 'The people left over must ride too. Write how many are needed.', zh: '剩下的人也要坐。请写出需要的数量。' };
      o = fakeO(v.ko, v.en, v.zh, v.ku, v.zu);
    } else if (mode === 'twoans') {
      const per = R(rng, 4, 9);
      let total = R(rng, 30, 95);
      if (total % per === 0) total += 1;
      vals = [per, total]; answer = [Math.floor(total / per), total % per];
      story = { ko: `끈이 ${total} cm 있어요. ${per} cm씩 자르면 몇 도막이 되고, 몇 cm가 남을까요?`,
                en: `A string is ${total} cm long. If you cut it into pieces of ${per} cm, how many pieces do you get and how many cm are left?`,
                zh: `一根绳子长${total}厘米。每${per}厘米剪一段，能剪几段，还剩几厘米？` };
      ask = { ko: '① 몇 도막, ② 남는 길이 cm를 차례대로 쓰세요.', en: 'Write ① the number of pieces and ② the length left over (cm), in order.', zh: '按顺序写出 ① 段数 和 ② 剩下的长度（厘米）。' };
      meta.eqn = '① □   ② □';
    } else if (mode === 'unit') {
      const cat = pick(rng, ['length', 'time', 'money']);
      if (cat === 'length') {
        const a = R(rng, 1, big ? 9 : 4), b = R(rng, 1, big ? 19 : 9) * 5;
        vals = [cat, a, b]; answer = a * 100 + b;
        story = { ko: `${NEUN(A.ko)} 길이가 ${a} m ${b} cm인 끈을 가지고 있어요.`, en: `${A.en} has a string that is ${a} m ${b} cm long.`, zh: `${A.zh}有一根长${a}米${b}厘米的绳子。` };
        ask = { ko: '이 끈의 길이는 모두 몇 cm일까요?', en: 'How many cm long is the string in all?', zh: '这根绳子一共长多少厘米？' };
      } else if (cat === 'time') {
        const a = R(rng, 1, big ? 5 : 3), b = R(rng, 1, 11) * 5;
        vals = [cat, a, b]; answer = a * 60 + b;
        story = { ko: `${NEUN(A.ko)} 책을 ${a}시간 ${b}분 동안 읽었어요.`, en: `${A.en} read a book for ${a} hour${a > 1 ? 's' : ''} and ${b} minutes.`, zh: `${A.zh}看了${a}小时${b}分钟的书。` };
        ask = { ko: '책을 읽은 시간은 모두 몇 분일까요?', en: 'How many minutes did the reading take in all?', zh: '一共看了多少分钟？' };
      } else {
        const a = R(rng, 1, big ? 9 : 4), b = R(rng, 1, 9);
        vals = [cat, a, b]; answer = a * 1000 + b * 100;
        story = { ko: `${NEUN(A.ko)} 1000원짜리 지폐 ${a}장과 100원짜리 동전 ${b}개를 가지고 있어요.`, en: `${A.en} has ${a} bills of 1000 won and ${b} coins of 100 won.`, zh: `${A.zh}有${a}张1000元的纸币和${b}枚100元的硬币。` };
        ask = { ko: '모두 얼마일까요? 원 단위로 쓰세요.', en: 'How much money is it in all? Write it in won.', zh: '一共多少钱？请用元来写。' };
      }
    } else {                                          /* table */
      const n = 3;
      const days = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, n).sort((x, y) => x - y);
      const cnt = []; while (cnt.length < n) { const c = R(rng, big ? 12 : 3, big ? 60 : 12); if (cnt.indexOf(c) < 0) cnt.push(c); }
      const item = pick(rng, [{ ko: '빵', en: 'loaves of bread', zh: '面包', ku: '개', zu: '个' }, { ko: '사과', en: 'apples', zh: '苹果', ku: '개', zu: '个' }, { ko: '꽃', en: 'flowers', zh: '花', ku: '송이', zu: '朵' }]);
      const listKo = days.map((d, i) => `${DAYS.ko[d]}에 ${cnt[i]}${item.ku}`).join(', ');
      const listEn = days.map((d, i) => `${cnt[i]} on ${DAYS.en[d]}`).join(', ');
      const listZh = days.map((d, i) => `${DAYS.zh[d]}${cnt[i]}${item.zu}`).join('，');
      const variant = big ? pick(rng, ['sum2', 'range']) : 'sum2';
      if (variant === 'sum2') {
        const pair = shuffle(rng, [0, 1, 2]).slice(0, 2).sort();
        vals = ['sum2', cnt.slice(), pair]; answer = cnt[pair[0]] + cnt[pair[1]];
        story = { ko: `가게에서 ${EUL(item.ko)} ${listKo} 팔았어요.`, en: `A shop sold ${item.en}: ${listEn}.`, zh: `商店卖出${item.zh}：${listZh}。` };
        ask = { ko: `${DAYS.ko[days[pair[0]]]}과 ${DAYS.ko[days[pair[1]]]}에 판 ${EUN(item.ko)} 모두 몇 ${item.ku}일까요?`,
                en: `How many ${item.en} were sold on ${DAYS.en[days[pair[0]]]} and ${DAYS.en[days[pair[1]]]} altogether?`,
                zh: `${DAYS.zh[days[pair[0]]]}和${DAYS.zh[days[pair[1]]]}一共卖出多少${item.zu}${item.zh}？` };
      } else {
        vals = ['range', cnt.slice()]; answer = Math.max(...cnt) - Math.min(...cnt);
        story = { ko: `가게에서 ${EUL(item.ko)} ${listKo} 팔았어요.`, en: `A shop sold ${item.en}: ${listEn}.`, zh: `商店卖出${item.zh}：${listZh}。` };
        ask = { ko: `가장 많이 판 날은 가장 적게 판 날보다 몇 ${item.ku} 더 많이 팔았을까요?`, en: 'On the best day the shop sold how many more than on the worst day?', zh: '卖得最多的一天比卖得最少的一天多卖了多少？' };
      }
      o = fakeO(item.ko, item.en, item.zh, item.ku, item.zu);
    }
    const s2 = Object.assign({}, base, { o, unitKo: o.ko.u, kind: '합병', op: '+', range, n1: 1, n2: 1 });
    const p = assemble(s2, ask, null, answer, Object.assign(meta, { story, correctText: String(answer) }));
    p.wp.vals = vals; p.wp.lifeMode = mode;
    return p;
  };

  /* ── 이해편 지면(data/lang-think.js, 2026-09-30)이 같은 상황 생성기를 쓴다 ──
     원장 "언어사고력 이해편 A-1~6" — 여섯 단계가 상황 하나에서 파생된다(문장제-설계.md §1).
     여기 내보내는 것은 읽기 전용 도우미뿐이고, 스레드 계약(NM_TGEN)은 그대로다. */
  window.NM_WP = { makeSituation, storyText, resultOf, koQ, enQ, zhQ, OPS, NAMES, OBJECTS };

})();
(function(){
const {R,pick}=window.NM_RNG;
window.NM_TGEN.ap_school=function({course:c,round:r},rng){
 const wider=[18,22,28,31,32,36,37].includes(c);
 const a=R(rng,3,wider?39:c===30?19:9), b=R(rng,2,8), k=R(rng,11,c===36?99:68), p=R(rng,11,19), m=R(rng,2,4), t=a*b;
 function Q(ko,en,zh,answer,expr){
   ko=ko.replace(/(\d+(?:\/\d+)?)(을|를|과|와|이|가)(?= |$)/g,(_,v,j)=>window.NM_RNG.koJosa(v,...('을를'.includes(j)?['을','를']:'과와'.includes(j)?['과','와']:['이','가'])));
   const prompt={ko,en,zh},tex='\\square',note=expr+' = '+answer;
   return {prompt,word:prompt,answer,answerType:'number',widget:'numpad',tex,solution:[{tex,blank:answer}],answerNote:{ko:note,en:note,zh:note},wp:{kind:'school-'+c+'-'+r,correct:answer}};
 }
 const gcd=(x,y)=>y?gcd(y,x%y):x;
 const div=(u,v)=>Q(`구슬 ${u}개를 한 봉지에 ${v}개씩 담으면 몇 봉지를 가득 채울 수 있을까요?`,`Pack ${u} beads in bags of ${v}. How many full bags?`,`${u} 颗珠子每袋装 ${v} 颗，能装满几袋？`,Math.floor(u/v),`${u} ÷ ${v} ⇒ 몫`);
 const cnt=x=>{let n=0;for(let i=1;i<=x;i++)if(x%i===0)n++;return n;};
 const factors=x=>Q(`타일 ${x}개를 직사각형으로 놓아요. 한 줄의 타일 수로 가능한 자연수는 모두 몇 개일까요?`,`Arrange ${x} tiles in equal rows. How many possible row lengths?`,`${x} 块砖排成矩形，每排块数有几种？`,cnt(x),`${x}의 약수의 개수`);
 const lcm=()=>{const a=R(rng,2,42),x=a*2,y=a*3;return Q(`두 버스가 ${x}분, ${y}분 간격으로 출발해요. 지금 함께 출발했다면 몇 분 뒤에 처음 다시 함께 출발할까요?`,`Buses run every ${x} and ${y} minutes. Minutes until the next joint departure?`,`两车每 ${x}、${y} 分钟发车，刚同时出发，几分钟后再次同时出发？`,6*a,`${x} × 3`);};
 switch(c){
 case 29:{
 if(r===1){
 const x=k*2;
 return Q(`번호가 ${x}부터 ${x+9}까지인 카드 중 소수가 적힌 카드는 몇 장인가요?`,`Count prime numbers from ${x} to ${x+9}.`,`从 ${x} 到 ${x+9} 有几个质数？`,
 Array.from({length:10},(_,i)=>x+i).filter(v=>cnt(v)===2).length,`${x}~${x+9} 중 약수가 두 개인 수의 개수`);}
 if(r===2){const a=R(rng,2,6),b=R(rng,1,3),m=pick(rng,[1,5,7]),x=2**a*3**b*m;return Q(`${x}을 소인수분해할 때 소인수 2의 지수를 구하세요.`,`Find the exponent of 2 in the prime factorization of ${x}.`,`求 ${x} 的质因数 2 的指数。`,a,`${x}÷${3**b*m} = ${2**a} ⇒ 2의 지수`);}
 if(r===3)return factors(k*2);
 if(r===4)return Q(`가로 ${2*k} cm, 세로 ${3*k} cm인 판을 같은 크기의 정사각형으로 남김없이 자릅니다. 가능한 가장 긴 한 변은 몇 cm인가요?`,`Largest square tile side for ${2*k} by ${3*k} cm?`,`${2*k} 厘米乘 ${3*k} 厘米的长方形分成相同正方形，最大边长是多少？`,k,`gcd(${2*k}, ${3*k})`);
 if(r===5)return lcm();
 if(r<=8)return Q(`수직선에서 관측소는 −${a}, 대피소는 ＋${k}에 있습니다. 두 지점 사이의 거리를 구하세요.`,`Distance between −${a} and +${k} on a number line?`,`数轴上 −${a} 与 +${k} 的距离是多少？`,a+k,`${k}−(−${a})`);
 const x=r>=10&&r<=12?0.5:0;
 return Q(`아침 기온은 영하 ${a+x} ℃였고 낮에 ${k+x} ℃ 올랐습니다. 낮 기온은 몇 ℃인가요?`,`Temperature rises ${k+x}°C from −${a+x}°C. Final temperature?`,`气温从 −${a+x}℃ 上升 ${k+x}℃，现为几度？`,k-a,`−${a+x}＋${k+x}`);}
 case 30:{
 if(r<=3)return Q(`한 문제를 맞히면 ${a}점, 틀리면 −${b}점입니다. ${k}문제를 맞히고 ${m}문제를 틀리면 몇 점인가요?`,`Score +${a} per hit and −${b} per miss. Total for ${k} hits and ${m} misses?`,`答对得 ${a} 分，答错扣 ${b} 分。对 ${k} 题错 ${m} 题共几分？`,k*a-m*b,`${a}×${k}＋(−${b})×${m}`);
 if(r===4)return Q(`첫 신호의 값은 ${k}입니다. 신호가 장치를 지날 때마다 −${b}배가 됩니다. 두 번 통과한 값은 얼마인가요?`,`Multiply signal ${k} by −${b} twice. Final value?`,`信号 ${k} 连续两次乘 −${b}，结果是多少？`,k*b*b,`${k}×(−${b})²`);
 return Q(`수면에서 출발한 잠수정의 높이가 1분마다 −${a}.5 m씩 변합니다. ${2*b}분 후 수면을 기준으로 한 높이는 몇 m인가요?`,`From sea level change by −${a}.5 m per minute for ${2*b} minutes. Final signed height?`,`从水面开始每分钟高度变化 −${a}.5 米，${2*b} 分钟后高度是多少米？`,-(2*a+1)*b,`(−${a}.5)×${2*b}`);}
 case 31:{
 if(r===2)return Q(`수첩 한 권이 ${k}원이고 연필 한 자루가 ${b}원입니다. 수첩 x권과 연필 두 자루의 값은 ${k}x＋${2*b}원입니다. x＝${a}일 때 얼마인가요?`,`Evaluate ${k}x+${2*b} for x=${a}.`,`x=${a} 时求 ${k}x+${2*b}。`,k*a+2*b,`${k}×${a}＋${2*b}`);
 if(r<=3)return Q(`직사각형의 가로는 x＋${a}, 세로는 x＋${b}입니다. 둘레를 4x＋k로 나타낼 때 k는 얼마인가요?`,`Sides x+${a} and x+${b} give perimeter 4x+k. Find k.`,`边长 x+${a}、x+${b}，周长为 4x+k，求 k。`,2*(a+b),`2×(${a}＋${b})`);
 if(r===4)return Q(`기본료 ${k}원에 한 장당 ${b}원씩 내고 복사했더니 ${k+t}원이 들었습니다. 몇 장을 복사했나요?`,`Base ${k}, per copy ${b}, total ${k+t}. How many copies?`,`基本费 ${k}，每张 ${b}，共 ${k+t}，几张？`,a,`(${k+t}−${k})÷${b}`);
 if(r===6)return Q(`지도에서 (−${a}, ${b})를 y축에 대하여 대칭이동한 점의 x좌표는 얼마인가요?`,`Reflect (−${a}, ${b}) across the y-axis. Find x.`,`点 (−${a}, ${b}) 关于 y 轴对称后横坐标是多少？`,a,`−(−${a})`);
 if(r<9)return Q(`일정한 거리를 시속 ${k} km로 ${a}시간 달렸습니다. 시속 ${a} km로 같은 거리를 가면 몇 시간 걸리나요?`,`A trip takes ${a} h at ${k} km/h. Hours at ${a} km/h?`,`时速 ${k} 千米行驶 ${a} 小时，同程时速 ${a} 千米需几小时？`,k,`${k}×${a}÷${a}`);
 return Q(`세 경기의 평균 득점은 ${k}점이고 두 경기에서 ${k-b}점과 ${k}점을 받았습니다. 남은 경기의 득점은 얼마인가요?`,`Mean of three scores is ${k}. Two are ${k-b} and ${k}. Find the third.`,`三场平均 ${k} 分，两场 ${k-b} 和 ${k}，第三场几分？`,k+b,`3×${k}−${k-b}−${k}`);}
 case 32:{
 if(r===1)return Q(`분수 ${k*b}/${k*10}을 소수로 나타내면 소수점 아래 첫째 자리 숫자는 무엇인가요?`,`Tenths digit of ${k*b}/${k*10}?`,`${k*b}/${k*10} 的十分位数字是多少？`,b,`0.${b} ⇒ 숫자`);
 if(r<=2){const x=R(rng,10,99);return Q(`0.${x}${x}${x}…을 기약분수로 나타낼 때 분자를 구하세요. 소수점 아래에서는 ${x} 두 자리가 반복됩니다.`,`Find the reduced numerator for 0.${String(x%100).padStart(2,"0")}… repeating that pair.`,`循环节为 ${String(x%100).padStart(2,"0")}，整数部分为零，求最简分数分子。`,(x%100)/gcd(x%100,99),`${x%100}÷${gcd(x%100,99)}`);}
 if(r<=5)return Q(`직사각형의 두 변이 x의 ${a}제곱과 x의 ${b}제곱입니다. 넓이를 x의 몇 제곱으로 나타낼 수 있나요?`,`Sides are x to powers ${a} and ${b}. Exponent of x in area?`,`边长为 x 的 ${a} 次方和 ${b} 次方，面积中 x 的指数是多少？`,a+b,`${a}＋${b}`);
 return r<=7?Q(`길이가 각각 ${a}x＋${k}, ${b}x＋1인 두 막대의 길이를 더한 식에서 x의 계수는 얼마인가요?`,`Find the x coefficient of (${a}x+${k})+(${b}x+1).`,`求 (${a}x+${k})+(${b}x+1) 中 x 的系数。`,a+b,`${a}＋${b}`):Q(`가로가 ${a}x, 세로가 ${b}x＋${k}인 직사각형의 넓이를 전개하면 x의 계수는 얼마인가요?`,`Find the x coefficient in ${a}x(${b}x+${k}).`,`求 ${a}x(${b}x+${k}) 中 x 的系数。`,a*k,`${a}×${k}`);}
 case 33:return Q(`예산이 ${k*a+b}원입니다. 배송비 ${b}원을 내고 한 개에 ${a}원인 부품을 최대 몇 개 살 수 있나요?`,`Budget ${k*a+b}, delivery ${b}, ${a} per part. Maximum quantity?`,`预算 ${k*a+b}，运费 ${b}，每件 ${a}，最多买几件？`,k,`(${k*a+b}−${b})÷${a}`);
 case 34:return r===8?Q(`서로 다른 모자 ${a}개, 상의 ${b}벌, 바지 ${m}벌 중 하나씩 고르는 방법은 몇 가지인가요?`,`Choose one each of ${a} hats, ${b} tops and ${m} pants. How many outfits?`,`${a} 顶帽子、${b} 件上衣、${m} 条裤子各选一件，有几种？`,t*m,`${a}×${b}×${m}`):Q(`물탱크의 물이 ${k} L에서 매분 ${a} L씩 늘어납니다. ${b}분 후 몇 L인가요?`,`Start with ${k} L and add ${a} L/min for ${b} minutes. Final liters?`,`原有 ${k} 升，每分钟加 ${a} 升，${b} 分钟后共几升？`,k+t,`${k}＋${a}×${b}`);
 case 35:return r===3?Q(`넓이가 ${2*k*k} cm²인 정사각형의 한 변을 a√2 cm로 나타내면 a는 얼마인가요?`,`A square of area ${2*k*k} has side a√2. Find a.`,`正方形面积 ${2*k*k}，边长 a√2，求 a。`,k,`√${2*k*k} = ${k}√2 ⇒ a`):Q(`길이가 ${a}√2 cm와 ${k}√2 cm인 끈을 이으면 x√2 cm입니다. x는 얼마인가요?`,`${a}√2 + ${k}√2 = x√2. Find x.`,`${a}√2 + ${k}√2 = x√2，求 x。`,a+k,`${a}＋${k}`);
 case 36:if(r<=3)return Q(`한 변이 x＋${k}인 정사각형의 넓이를 전개할 때 x의 계수를 구하세요.`,`Find the x coefficient in (x+${k})².`,`求 (x+${k})² 中 x 的系数。`,2*k,`2×${k}`);
 if(r<=5)return Q(`직사각형의 넓이는 x²−${k*k}, 가로는 x−${k}입니다. 세로를 x＋a로 나타낼 때 a를 구하세요.`,`Area x²−${k*k}, width x−${k}, length x+a. Find a.`,`面积 x²−${k*k}，宽 x−${k}，长 x+a，求 a。`,k,`x²−${k*k} = (x−${k})(x＋${k}) ⇒ a`);
 return Q(`직사각형의 가로가 세로보다 ${b} cm 길고 넓이는 ${k*(k+b)} cm²입니다. 세로는 몇 cm인가요?`,`Width exceeds height by ${b} cm, area ${k*(k+b)} cm². Find height.`,`长比宽多 ${b} 厘米，面积 ${k*(k+b)} 平方厘米，求宽。`,k,`x(x＋${b}) = ${k*(k+b)} ⇒ x`);
 case 37:{
 if(r===1)return Q(`속력 x와 제동 거리 y 사이의 관계는 y＝${a}x²입니다. x＝${b}일 때 y는 얼마인가요?`,`For y=${a}x² find y at x=${b}.`,`y=${a}x²，x=${b} 时求 y。`,a*b*b,`${a}×${b}²`);
 if(r===7)return Q(`포물선 y＝ax²이 점 (${b}, ${a*b*b})을 지납니다. a의 값을 구하세요.`,`Find a if y=ax² passes through (${b}, ${a*b*b}).`,`y=ax² 过 (${b}, ${a*b*b})，求 a。`,a,`${a*b*b}÷${b}²`);
 if(r<=7)return Q(`아치의 높이가 y＝−(x−${a})²＋${k}입니다. 높이가 가장 클 때의 x좌표를 구하세요.`,`Where does y=−(x−${a})²+${k} reach its maximum?`,`y=−(x−${a})²+${k} 最大时求 x。`,a,`x−${a} = 0 ⇒ x`);
 if(r<11){const data=Array.from({length:8},(_,i)=>a+i*b).join(', ');return Q(`배달 시간(분)이 ${data}입니다. 사분위범위는 몇 분인가요?`,`Find the IQR of ${data}.`,`求 ${data} 的四分位距。`,4*b,`${a+5.5*b}−${a+1.5*b}`);}
 const positive=a%2,ys=[0,1,2,3].map(i=>k+(positive?1:-1)*i*b);
 return Q(`x가 1, 2, 3, 4일 때 y는 차례로 ${ys.join(", ")}입니다. 양의 상관관계이면 1, 음의 상관관계이면 2를 쓰세요.`,`For x=1,2,3,4 and y=${ys.join(", ")}, enter 1 for positive or 2 for negative correlation.`,`x=1,2,3,4，y=${ys.join(", ")}，正相关填 1，负相关填 2。`,positive?1:2,`${ys[3]}−${ys[0]} = ${ys[3]-k} ⇒ 선택`);}
 case 1:return Q(`열 자루씩 묶은 연필이 ${a}묶음, 낱개가 ${b}자루예요. 모두 몇 자루일까요?`,`${a} tens and ${b} single pencils. How many pencils?`,`${a} 捆铅笔每捆十支，另有 ${b} 支，共几支？`,10*a+b,`${a*10}＋${b}`);
 case 2:return r===4?Q(`네 접시에 딸기가 각각 ${a}, ${b}, 1, 2개 있어요. 모두 몇 개일까요?`,`Four plates hold ${a}, ${b}, 1 and 2 berries. Find the total.`,`四盘各有 ${a}、${b}、1、2 颗草莓，共几颗？`,a+b+3,`${a}＋${b}＋1＋2`):Q(`구슬을 ${a}개 더 받으니 ${a+b}개가 됐어요. 처음에는 몇 개였을까요?`,`After adding ${a} beads there are ${a+b}. How many before?`,`加 ${a} 颗后有 ${a+b} 颗，原来几颗？`,b,`${a+b}−${a}`);
 case 3:case 6:case 7:{
  if(c===6&&r===6)return Q(`수직선에서 ${k*10}부터 오른쪽으로 ${a*10}씩 ${b}번 움직여요. 어느 수에 도착할까요?`,`Move ${b} jumps of ${a*10} right from ${k*10}. Where do you land?`,`从 ${k*10} 向右跳 ${b} 次，每次 ${a*10}，到几？`,k*10+t*10,`${k*10}＋${a*10}×${b}`);
  if(c===7){const x=r===1?k*100+2*b:2*k;return Q(`색종이 ${x}장을 두 사람에게 똑같이 나누면 한 사람당 몇 장일까요?`,`Share ${x} sheets equally between two. How many each?`,`${x} 张纸平分给两人，每人几张？`,x/2,`${x}÷2`);}
  const x=c===3?a*10:r===1?a*100:a*100+k,y=c===3?b*10:r===1?b*100:100-k;
  return Q(`도서관에 책이 ${x}권 있었어요. ${y}권이 더 들어왔어요. 이제 몇 권일까요?`,`Add ${y} books to ${x}. How many now?`,`原有 ${x} 本书，又来 ${y} 本，共几本？`,x+y,`${x}＋${y}`);
 }
 case 9:return div(2*k+(r===7?1:0),2);
 case 10:return div((a+3)*b+(r===1?0:1),b);
 case 11:if(r===3)return div((k+40)*b,b);if(r===4){const k=R(rng,50,118);return Q(`사탕 ${k*b+m%(b-1)+1}개를 ${b}개씩 봉지에 담으면 몇 개가 남을까요?`,`Pack ${k*b+m%(b-1)+1} candies in groups of ${b}. How many remain?`,`${k*b+m%(b-1)+1} 颗糖每 ${b} 颗一袋，剩几颗？`,m%(b-1)+1,`${k*b+m%(b-1)+1}−${k}×${b}`);}return div(k*b,k);
 case 12:if(r===4)return div(k*p,p);return r===3?div(10*t,10*b):div(k*p+a,p);
 case 13:if(r===1)return div((k+10)*p*50,p);{const x=r===2?10000+k*100:k*10000000;return Q(`두 지역의 인구가 각각 ${x}명, ${x+a*1000}명입니다. 몇 명 차이일까요?`,`Populations are ${x} and ${x+a*1000}. Find the difference.`,`两市人口 ${x} 和 ${x+a*1000}，相差多少？`,a*1000,`${x+a*1000}−${x}`);}
 case 14:return Q(`길이가 ${a} 3/5 m와 ${b} 2/5 m인 끈을 겹치지 않게 이어요. 모두 몇 m일까요?`,`Join cords of ${a} 3/5 m and ${b} 2/5 m. How many meters?`,`${a} 3/5 米与 ${b} 2/5 米的绳子相接，共几米？`,a+b+1,`${a}＋${b}＋1`);
 case 16:{const x=k*100+a*10,y=b*100+p,plus=r===3;
 return Q(`길이가 ${x/100} m와 ${y/100} m인 두 끈의 길이${plus?"의 합":" 차"}는 몇 cm일까요?`,`Find the ${plus?"sum":"difference"} in cm of ${x/100} m and ${y/100} m.`,`${x/100} 米和 ${y/100} 米的${plus?"和":"差"}是多少厘米？`,plus?x+y:x-y,`${x}${plus?"＋":"−"}${y}`);}
 case 17:{
 if(r===1||r===8)return factors(r===1?t:6*k);
 if(r===2)return Q(`의자를 한 줄에 ${a}개씩 놓아요. ${k}줄에 모두 몇 개가 필요할까요?`,`${k} rows of ${a} seats. How many seats?`,`${k} 排，每排 ${a} 把椅子，共几把？`,k*a,`${a}×${k}`);
 if(r===3)return Q(`사과 ${2*k}개와 배 ${3*k}개를 남김없이 똑같이 나누려고 해요. 한 명에게 모두 주는 경우를 포함해 가능한 인원수는 몇 가지인가요?`,`How many group sizes divide both ${2*k} and ${3*k}, including 1?`,`${2*k} 与 ${3*k} 有几个公因数？`,cnt(k),`${k}의 약수의 개수`);
 if(r===4)return Q(`사과 ${2*k}개와 배 ${3*k}개를 남김없이 나누어 각 꾸러미에 사과도 배도 같은 수씩 넣어요. 꾸러미를 최대 몇 개 만들 수 있을까요?`,`Split ${2*k} apples and ${3*k} pears into identical packs. Maximum number of packs?`,`${2*k} 个苹果和 ${3*k} 个梨最多分成几份相同的礼包？`,k,`${2*k}÷2`);
 if(r===5||r===6)return lcm();
 const i=a%5+1,j=b%3+1,m=pick(rng,[1,5,7]),x=2**i*3**j*m;return Q(`${x}을 소인수분해할 때 2를 몇 번 곱해야 할까요?`,`How many factors of 2 are in ${x}?`,`分解 ${x} 时因数 2 出现几次？`,i,`${x}÷${3**j*m} = ${2**i} ⇒ 2의 지수`);}
 case 18:{
 if(r===1)return Q(`구슬 ${k*(a+1)}개 중 ${k*a}개가 빨간색이에요. 빨간 구슬의 비율을 기약분수로 나타낼 때 분모는 얼마일까요?`,`Reduce ${k*a}/${k*(a+1)}. Find its denominator.`,`${k*a}/${k*(a+1)} 约分后的分母是多少？`,a+1,`${k*(a+1)}÷${k}`);
 if(r===2)return Q(`1/${2*a}과 1/${3*a}을 통분할 때 가장 작은 공통분모를 구하세요.`,`Least common denominator for 1/${2*a} and 1/${3*a}?`,`1/${2*a} 和 1/${3*a} 的最小公分母？`,6*a,`${2*a}×3`);
 if(r===4)return Q(`1/${a}에서 1/${a*(a+1)}과 1/${(a+1)*(a+2)}을 차례로 뺀 뒤 기약분수로 나타내세요. 분모는 얼마인가요?`,`Solve 1/${a*(a+1)} + 1/${(a+1)*(a+2)} = 1/${a} − the reciprocal of □.`,`1/${a*(a+1)}＋1/${(a+1)*(a+2)}＝1/${a}−□的倒数，求 □。`,a+2,`${a}＋2`);
 return Q(`물 ${a} 1/2 L와 ${b} 1/4 L를 합하면 몇 mL일까요?`,`Combine ${a} 1/2 L and ${b} 1/4 L. How many mL?`,`${a} 1/2 升和 ${b} 1/4 升合计多少毫升？`,(a+b)*1000+750,`${a*1000+500}＋${b*1000+250}`);}
 case 15:return div(k*p,p);
 case 19:return Q(`한 상자에 ${k}자루씩 든 연필 ${a}상자에서 ${b}자루씩 ${m}명에게 주면 몇 자루가 남을까요?`,`From ${a} boxes of ${k} pencils give ${m} people ${b} each. How many are left?`,`${a} 盒每盒 ${k} 支笔，${m} 人每人拿 ${b} 支，还剩几支？`,k*a-b*m,`${k}×${a}−${b}×${m}`);
 case 20:{
 const x=r===4?k:k/10,y=r===3?b:b/10;
 return Q(`가로 ${x} m, 세로 ${y} m인 직사각형 화단의 넓이는 몇 cm²일까요?`,`Area in cm² of a ${x} m by ${y} m garden?`,`长 ${x} 米、宽 ${y} 米，面积为多少平方厘米？`,Math.round(x*y*10000),`${x}×${y}×10000`);}
 case 22:return r===1?Q(`물 ${a}/${a+1} L를 ${a}명이 똑같이 나누어 마셔요. 한 사람이 마시는 양을 기약분수로 나타낼 때 분모는 얼마인가요?`,`Share ${a}/${a+1} L among ${a}. Denominator of each reduced share?`,`${a}/${a+1} 升平均分给 ${a} 人，每份最简分数的分母是多少？`,a+1,`1 ÷ (1 ÷ ${a+1})`):Q(`주스 ${a} 1/2 L를 한 컵에 1/4 L씩 따르면 몇 컵일까요?`,`How many 1/4 L cups from ${a} 1/2 L?`,`${a} 1/2 升果汁可装几杯 1/4 升？`,4*a+2,`${a}×4＋2`);
 case 23:if(r===2)return Q(`끈 ${2*k+1} m를 반으로 나누면 한 도막은 몇 cm일까요?`,`Halve ${2*k+1} m. Length in cm?`,`${2*k+1} 米对半分，每段几厘米？`,100*k+50,`${2*k+1}÷2×100`);
 if(r!==6){const unit=r===5?0.5:r===4?0.25:b/10,num=r===5?2*k:r===4?4*k+2:k;
 return Q(`물 ${Number((unit*num).toFixed(2))} L를 ${unit} L씩 담으면 몇 병일까요?`,`How many ${unit} L bottles fit ${Number((unit*num).toFixed(2))} L?`,`${Number((unit*num).toFixed(2))} 升分装成每瓶 ${unit} 升，共几瓶？`,num,`${Number((unit*num).toFixed(2))}÷${unit}`);}
 // Mixed decimal and fraction operations.
 case 25:{const l=k+0.5;
 return Q(`끈 ${l} m에서 ${a} 1/4 m를 잘라 냈어요. 남은 끈을 1/4 m씩 자르면 몇 도막일까요?`,`Remove ${a} 1/4 m from ${l} m. How many 1/4 m lengths remain?`,`${l} 米剪去 ${a} 1/4 米，还可剪几段 1/4 米？`,4*(k-a)+1,`(${l}−${a}.25)×4`);}
 case 24:return Q(`빨간 구슬과 파란 구슬의 수의 비는 ${a} 대 ${b}입니다. ${r===4?"빨간 구슬이 "+a*k+"개":"구슬이 모두 "+(a+b)*k+"개"}라면 파란 구슬은 몇 개일까요?`,`Red to blue is ${a}:${b}. Given ${r===4?a*k+" red":(a+b)*k+" total"}, find blue.`,`红蓝比 ${a}:${b}，${r===4?"红珠"+a*k:"共有"+(a+b)*k} 颗，蓝珠几颗？`,b*k,`${k}×${b}`);
 case 27:{
 if(r===1)return lcm();
 if(r===2){const x=a*100+b*10;return Q(`세 자리 번호 ${x}부터 ${x+9}까지 중 11의 배수는 몇 개인가요?`,`Count multiples of 11 from ${x} to ${x+9}.`,`${x} 到 ${x+9} 中有几个 11 的倍数？`,Math.floor((x+9)/11)-Math.floor((x-1)/11),`${x}…${x+9} ⇒ 개수`);}
 if(r===3||r===7){const base=r===7?16:b+1,u=r===7?a:1+a%(base-1),v=r===7?b+7:k%base;
 return Q(`${base}진법으로 쓴 ${u}${v.toString(base).toUpperCase()}을 십진법으로 나타내세요.`,`Convert ${u}${v.toString(base).toUpperCase()} from base ${base} to decimal.`,`把 ${base} 进制的 ${u}${v.toString(base).toUpperCase()} 转成十进制。`,u*base+v,`${u}×${base}＋${v}`);}
 if(r===5)return Q(`십진법의 ${k}을 이진법으로 나타낼 때 1은 몇 번 나올까요?`,`Count ones in the binary form of ${k}.`,`${k} 的二进制表示有几个 1？`,k.toString(2).split('1').length-1,`${k.toString(2)} ⇒ 1의 개수`);
 if(r===10){const u=R(rng,10,98);return Q(`소수점 아래 두 자리가 ${u}, ${u}, …로 반복되는 순환소수를 기약분수로 나타내세요. 분자는 얼마인가요?`,`Reduced numerator of 0.${u}${u}${u}… with ${u} repeating?`,`0.${u}${u}${u}…（${u} 循环）的最简分数分子是多少？`,u/gcd(u,99),`${u}÷${gcd(u,99)}`);}
 return Q(`소수점 아래 두 자리가 ${k}, ${k}, …로 계속 반복돼요. 소수점 아래 ${a*b+1}번째 숫자는 무엇일까요?`,`Block ${k} repeats after the decimal point. Find digit ${a*b+1}.`,`小数部分循环节为 ${k}，第 ${a*b+1} 位是什么？`,String(k).charAt(a*b%2)*1,`${k}${k}… ⇒ ${a*b+1}번째 숫자`);}
 case 28:{const x=r===2?k:r===8?100-a:r===9?100+k:r===10?1000+k:1000-k;
 return r===2?Q(`정사각형으로 타일 ${x*x}장을 놓으면 한 줄에 몇 장일까요?`,`Arrange ${x*x} tiles in a square. Tiles per row?`,`${x*x} 块砖排成正方形，每排几块？`,x,`√${x*x}`):Q(`정사각형 전광판에 한 줄에 ${x}개씩 ${x}줄의 전구가 있습니다. 모두 몇 개인가요?`,`Count bulbs in ${x} rows of ${x}.`,`每排 ${x} 盏灯，共 ${x} 排，一共几盏？`,x*x,`${x}²`);}
 }
 throw Error('Unknown application '+c+'-'+r);
};
})();

(function(){
 const {R}=window.NM_RNG;
 window.NM_TGEN.ap_high=function({course},rng){
  const sup=x=>String(x).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const a=R(rng,3,[46,47,54,64,68,72].includes(course)?48:12), b=R(rng,2,8), n=R(rng,3,7), d=a+b;
  const make=(ko,en,zh,answer,why)=>{
    ko=ko.replace(/(\d+(?:\/\d+)?)(을|를|과|와|이|가)(?= |$)/g,(_,v,j)=>window.NM_RNG.koJosa(v,...('을를'.includes(j)?['을','를']:'과와'.includes(j)?['과','와']:['이','가'])));
   const prompt={ko,en,zh},tex='\\square',note=why+' = '+answer;
    return {prompt,word:prompt,wordAsk:{ko:'',en:'',zh:''},tex,answer,answerType:'number',widget:'numpad',
      solution:[{tex,blank:answer}],answerNote:{ko:note,en:note,zh:note},wp:{kind:'high-'+course,correct:answer}};
  };
  switch(course){
   case 38:return make(`직사각형의 가로는 x＋${a}, 세로는 x＋${b}입니다. 넓이를 전개했을 때 x의 계수를 구하세요.`,`Sides are x+${a} and x+${b}. Find the coefficient of x in the area.`,`长方形两边为 x+${a} 和 x+${b}，求面积中 x 的系数。`,d,`${a}＋${b}`);
   case 39:return make(`x²＋${a}x＋${b}를 x−${n}으로 나눈 나머지를 구하세요.`,`Find the remainder of (x²+${a}x+${b}) divided by x−${n}.`,`求 x²+${a}x+${b} 除以 x−${n} 的余数。`,n*n+a*n+b,`P(${n}) = ${n}²＋${a}×${n}＋${b}`);
   case 40:return make(`복소수 ${a}＋${b}i와 그 켤레복소수의 곱은 얼마인가요?`,`Multiply ${a}+${b}i by its conjugate.`,`求 ${a}+${b}i 与其共轭复数的积。`,a*a+b*b,`${a}²＋${b}²`);
   case 41:return make(`방정식 x²−${d}x＋${a*b}=0의 두 근의 제곱의 합을 구하세요.`,`Sum the squares of the roots of x²−${d}x+${a*b}=0.`,`求方程 x²−${d}x+${a*b}=0 的两根平方和。`,a*a+b*b,`${d}²−2×${a*b}`);
   case 42:return make(`공을 던진 지 t초 후 높이는 −t²＋${2*a}t＋${b} m입니다. 최고 높이는 몇 m인가요?`,`Height is −t²+${2*a}t+${b} m after t seconds. Find the maximum in m.`,`t 秒后高度为 −t²+${2*a}t+${b} 米。最高几米？`,a*a+b,`t = ${a} ⇒ ${a}²＋${b}`);
   case 43:return make(`세 변이 x, x, x＋${b}인 직육면체의 부피가 ${a*a*d}입니다. x를 구하세요.`,`A box with sides x, x, x+${b} has volume ${a*a*d}. Find x.`,`长方体三边为 x、x、x+${b}，体积为 ${a*a*d}。求 x。`,a,`x²(x＋${b}) = ${a*a*d} ⇒ x`);
   case 44:return make(`두 양수의 합은 ${d}, 제곱의 합은 ${a*a+b*b}입니다. 두 수의 곱은 얼마인가요?`,`Two positive numbers sum to ${d}. Their squares sum to ${a*a+b*b}. Find their product.`,`两正数和为 ${d}，平方和为 ${a*a+b*b}。求积。`,a*b,`(${d}²−${a*a+b*b})÷2`);
   case 45:return make(`x²−${a+d}x＋${a*d}≤0을 만족하는 정수 x는 몇 개인가요?`,`Count integers satisfying x²−${a+d}x+${a*d}≤0.`,`求 x²−${a+d}x+${a*d}≤0 的整数解个数。`,b+1,`${a}≤x≤${d} ⇒ ${d}−${a}＋1`);
   case 46:return make(`${d}명 중 회장과 부회장을 한 명씩 뽑는 방법은 몇 가지인가요? 겸임할 수 없습니다.`,`Choose distinct chair and deputy from ${d} people. How many ways?`,`${d} 人选正副班长各一人，有几种选法？`,d*(d-1),`${d}×${d-1}`);
   case 47:return make(`${d}명 중 대표 두 명을 뽑는 방법은 몇 가지인가요?`,`Choose two representatives from ${d} people. How many pairs?`,`${d} 人选两名代表，有几种选法？`,d*(d-1)/2,`${d}×${d-1}÷2`);
   case 48:return make(`판매량을 나타내는 행렬 [${a}  ${b}]에 단가를 나타내는 열행렬을 곱합니다. 단가가 차례로 ${n}원, 10원일 때 매출은 몇 원인가요?`,`Multiply sales row [${a}  ${b}] by a price column with entries ${n}, 10. Find revenue.`,`销量行矩阵 [${a}  ${b}] 乘单价列矩阵（依次为 ${n}、10）。求收入。`,a*n+10*b,`${a}×${n}＋${b}×10`);
   case 49:return make(`두 지점 (${a}, 0), (${a+3*b}, ${4*b}) 사이의 직선거리를 구하세요.`,`Find the distance from (${a}, 0) to (${a+3*b}, ${4*b}).`,`求 (${a}, 0) 与 (${a+3*b}, ${4*b}) 的距离。`,5*b,`√(${3*b}²＋${4*b}²)`);
   case 50:return make(`기울기가 ${b}이고 (${a}, ${a*b+n})을 지나는 직선의 y절편을 구하세요.`,`A line of slope ${b} passes through (${a}, ${a*b+n}). Find its y-intercept.`,`斜率 ${b} 的直线过 (${a}, ${a*b+n})，求纵截距。`,n,`${a*b+n}−${a}×${b}`);
   case 51:return make(`원 (x−${a})²＋(y−${b})²＝${d*d} 위에서 x좌표가 가장 큰 점의 x좌표를 구하세요.`,`Largest x on (x−${a})²+(y−${b})²=${d*d}?`,`求圆 (x−${a})²+(y−${b})²=${d*d} 上最大的 x。`,a+d,`${a}＋√${d*d}`);
   case 52:return make(`점 (${a}, ${b})를 직선 y＝x에 대하여 대칭이동한 뒤 x축 방향으로 ${n}만큼 평행이동합니다. 새 x좌표는 얼마인가요?`,`Reflect (${a}, ${b}) in y=x then move ${n} right. Find x.`,`点 (${a}, ${b}) 关于 y=x 对称后向右移 ${n}，求横坐标。`,b+n,`(${b}, ${a}) ⇒ ${b}＋${n}`);
   case 53:return make(`두 동아리 회원이 각각 ${d}명, ${b+n}명이고 두 곳에 모두 가입한 학생은 ${b}명입니다. 하나 이상 가입한 학생은 몇 명인가요?`,`Clubs have ${d} and ${b+n} members with ${b} in both. Find the union size.`,`两社团各有 ${d}、${b+n} 人，${b} 人都参加。求并集人数。`,d+n,`${d}＋${b+n}−${b}`);
   case 54:return make(`양수 x, y의 곱이 ${d*d}일 때 x＋y의 최솟값은 얼마인가요?`,`For positive x,y with xy=${d*d}, minimize x+y.`,`正数 x、y 的积为 ${d*d}，求和的最小值。`,2*d,`x = y = ${d} ⇒ 2×${d}`);
   case 55:return make(`f(x)＝${a}x＋${b}, g(x)＝x²일 때 f(g(${n}))을 구하세요.`,`For f(x)=${a}x+${b}, g(x)=x² find f(g(${n})).`,`已知 f(x)=${a}x+${b}，g(x)=x²，求 f(g(${n}))。`,a*n*n+b,`${a}×${n}²＋${b}`);
   case 56:return make(`총비용이 x개 생산할 때 ${a}x＋${n*b}원입니다. 개당 평균 비용이 ${d}원일 때 생산량은 몇 개인가요?`,`Total cost is ${a}x+${n*b}. At average cost ${d}, find x.`,`总成本为 ${a}x+${n*b}，平均成本为 ${d}，求 x。`,n,`${n*b}÷(${d}−${a})`);
   case 57:return make(`제동 거리 x m와 속력 v 사이에 v＝${b}√x의 관계가 있습니다. v＝${a*b}일 때 x를 구하세요.`,`For v=${b}√x and v=${a*b}, find braking distance x.`,`刹车距离满足 v=${b}√x，v=${a*b} 时求 x。`,a*a,`(${a*b}÷${b})²`);
   case 58:return make(`한 번 접을 때마다 종이의 층수가 두 배가 됩니다. ${a}장을 포개어 ${n}번 접으면 몇 층인가요?`,`Fold ${a} sheets together ${n} times, doubling layers each time. How many layers?`,`${a} 张纸叠在一起对折 ${n} 次，共几层？`,a*2**n,`${a}×2${sup(n)}`);
   case 59:return make(`N＝${a+10}×10${sup(d)}일 때 상용로그 log N의 정수 부분을 구하세요.`,`Find the integer part of log₁₀(${a+10}×10${sup(d)}).`,`求 log₁₀(${a+10}×10${sup(d)}) 的整数部分。`,d+1,`1 < log₁₀(${a+10}) < 2 ⇒ ${d}＋1`);
   case 60:return make(`함수 y＝2ˣ⁻${sup(a)}＋${b}의 그래프에서 x＝${a+n}인 점의 y좌표는 얼마인가요?`,`Find y at x=${a+n} on y=2ˣ⁻${sup(a)}+${b}.`,`在 y=2ˣ⁻${sup(a)}+${b} 上，x=${a+n} 时求 y。`,2**n+b,`2${sup(n)}＋${b}`);
   case 61:return make(`처음 ${a}개인 세포가 한 시간마다 두 배가 됩니다. 처음으로 ${a*2**n-1}개 이상이 되는 것은 몇 시간 후인가요?`,`${a} cells double hourly. After how many whole hours are there at least ${a*2**n-1}?`,`${a} 个细胞每小时翻倍。至少几小时后达到 ${a*2**n-1} 个？`,n,`${a*2**(n-1)} < ${a*2**n-1} ≤ ${a}×2${sup(n)} ⇒ t`);
   case 62:{const b=R(rng,1,6);return make(`반지름이 ${a} cm이고 중심각이 ${b} 라디안인 부채꼴의 호의 길이는 몇 cm인가요?`,`Radius ${a} cm, angle ${b} radians. Find arc length in cm.`,`半径 ${a} 厘米，圆心角 ${b} 弧度，求弧长。`,a*b,`${a}×${b}`);
   }case 63:return make(`조수의 높이가 ${a} sin(${n}t)＋${d} m입니다. 최고 수위와 최저 수위의 차는 몇 m인가요?`,`Tide height is ${a} sin(${n}t)+${d} m. Find its range in m.`,`潮水高度为 ${a} sin(${n}t)+${d} 米，求最高与最低水位差。`,2*a,`(${d}＋${a})−(${d}−${a})`);
   case 64:return make(`0≤x<${2*d}π에서 sin x＝0을 만족하는 x는 몇 개인가요?`,`Count zeros of sin x for 0≤x<${2*d}π.`,`在 0≤x<${2*d}π 内 sin x 有几个零点？`,2*d,`0, π, …, ${2*d-1}π ⇒ ${2*d-1}＋1`);
   case 65:return make(`두 갈래 길이 60°로 갈라집니다. 갈림길에서 각각 ${a} m와 ${b} m 떨어진 두 지점 사이의 거리의 제곱은 얼마인가요?`,`Two paths diverge at 60°. Find the squared distance between points ${a} and ${b} m along them.`,`两路夹角 60°，各走 ${a} 米和 ${b} 米，求两点距离的平方。`,a*a+b*b-a*b,`${a}²＋${b}²−${a}×${b}`);
   case 66:return make(`첫 줄에 ${a}석이 있고 다음 줄마다 ${b}석씩 늘어납니다. ${n}번째 줄은 몇 석인가요?`,`Row 1 has ${a} seats, increasing by ${b} per row. Seats in row ${n}?`,`首排 ${a} 座，每排增加 ${b} 座，第 ${n} 排几座？`,a+b*(n-1),`${a}＋${n-1}×${b}`);
   case 67:return make(`첫 단계에 삼각형이 ${a}개입니다. 한 단계마다 각 삼각형을 세 개로 나눕니다. ${n}단계의 삼각형은 모두 몇 개인가요?`,`Stage 1 has ${a} triangles. Split each into three per stage. Count at stage ${n}.`,`第一阶段 ${a} 个三角形，每次一分为三。第 ${n} 阶段几个？`,a*3**(n-1),`${a}×3${sup(n-1)}`);
   case 68:return make(`k층에 블록을 k²개씩 놓습니다. 1층부터 ${d}층까지 모두 몇 개인가요?`,`Layer k has k² blocks. Find the total through layer ${d}.`,`第 k 层有 k² 块，前 ${d} 层共几块？`,d*(d+1)*(2*d+1)/6,`${d}×${d+1}×${2*d+1}÷6`);
   case 69:return make(`첫날 ${a}점을 받고 매일 전날 받은 점수의 두 배보다 ${b}점 더 받습니다. 셋째 날 받는 점수는 얼마인가요?`,`Day one pays ${a} points. Each day pays twice the previous award plus ${b}. Find day three.`,`首日 ${a} 分，以后每天为前一天的两倍再加 ${b}。求第三天得分。`,4*a+3*b,`2×(2×${a}＋${b})＋${b}`);
   case 70:return make(`x＜${a}일 때 f(x)＝${b}x, x≥${a}일 때 f(x)＝x＋k입니다. 연속이 되도록 k를 정하세요.`,`f(x)=${b}x for x<${a} and x+k otherwise. Find k for continuity.`,`x<${a} 时 f(x)=${b}x，否则为 x+k。求使函数连续的 k。`,a*b-a,`${a*b} = ${a}＋k ⇒ k`);
   case 71:return make(`t초 후 위치가 ${a}t²＋${b}t m입니다. ${n}초일 때 속도는 초속 몇 m인가요?`,`Position is ${a}t²+${b}t m. Find velocity at ${n} s in m/s.`,`位置为 ${a}t²+${b}t 米，求 ${n} 秒时的速度。`,2*a*n+b,`${2*a}×${n}＋${b}`);
   case 72:return make(`시간 t≥0에서 수익은 −t³＋${3*d}t²입니다. 수익이 최대가 되는 t를 구하세요.`,`Maximize −t³+${3*d}t² over t≥0. Find t.`,`t≥0 时 −t³+${3*d}t² 最大，求 t。`,2*d,`3t(${2*d}−t) = 0 ⇒ t > 0 ⇒ t`);
   case 73:return make(`t초일 때 속도가 초속 (${2*a}t＋${b}) m입니다. 처음 ${n}초 동안 이동한 거리는 몇 m인가요?`,`Velocity is ${2*a}t+${b} m/s. Find distance over the first ${n} seconds.`,`速度为 ${2*a}t+${b} 米每秒，求前 ${n} 秒路程。`,a*n*n+b*n,`${a}×${n}²＋${b}×${n}`);
   default:throw Error('Unknown application '+course);
  }
 };
})();
