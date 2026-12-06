/* ==========================================================================
   导数工坊 · 关卡数据
   知识点：导数的运算（单一知识点）
   五道工序：基本公式 → 线性运算 → 乘积/商 → 链式法则 → 切线应用
   所有答案均可在 tools/check.js 中自动校验。
   ========================================================================== */

var LEVELS = [
  /* ------------------------------------------------------------------ 01 */
  {
    id: 1,
    no: '01',
    name: '公式墙',
    type: 'match',
    chip: '配对',
    short: '六张基本牌',
    goal: '认熟 6 个基本初等函数的导数',
    brief: '左边是函数，右边是它的导数。点一张左牌、再点一张右牌，把 6 对全部配齐。',
    mission: '工厂的第一道工序是认料。求导也一样——先认得出每个基本函数的导数，后面才有得谈。',
    pairs: [
      {
        id: 'p1',
        left: 'x<sup>5</sup>',
        right: '5x<sup>4</sup>',
        rule: '幂函数：指数搬到前面，再减 1 → (x<sup>n</sup>)′ = n·x<sup>n−1</sup>'
      },
      {
        id: 'p2',
        left: '&radic;x',
        right: '1 / (2&radic;x)',
        rule: '&radic;x 就是 x<sup>1/2</sup>，代幂函数公式得 (1/2)x<sup>−1/2</sup>'
      },
      {
        id: 'p3',
        left: 'e<sup>x</sup>',
        right: 'e<sup>x</sup>',
        rule: '以 e 为底的指数函数，求导后还是自己：唯一不动的函数'
      },
      {
        id: 'p4',
        left: 'ln x',
        right: '1 / x',
        rule: '(ln x)′ = 1/x，注意定义域是 x &gt; 0'
      },
      {
        id: 'p5',
        left: 'sin x',
        right: 'cos x',
        rule: '(sin x)′ = cos x；顺便记住 (cos x)′ = −sin x'
      },
      {
        id: 'p6',
        left: 'x<sup>&minus;1</sup>',
        right: '&minus;1 / x<sup>2</sup>',
        rule: 'x<sup>−1</sup> 就是 1/x，代幂函数公式得 −x<sup>−2</sup> = −1/x<sup>2</sup>'
      }
    ],
    card: {
      title: '六个必须背下来的基本公式',
      items: [
        '(C)′ = 0　（常数的导数是 0）',
        '(x<sup>n</sup>)′ = n·x<sup>n−1</sup>',
        '(&radic;x)′ = 1/(2&radic;x)　　(1/x)′ = −1/x<sup>2</sup>',
        '(e<sup>x</sup>)′ = e<sup>x</sup>　　(ln x)′ = 1/x',
        '(sin x)′ = cos x　　(cos x)′ = −sin x'
      ],
      tip: '幂函数只做两件事：指数搬到系数前面，指数本身减 1。'
    }
  },

  /* ------------------------------------------------------------------ 02 */
  {
    id: 2,
    no: '02',
    name: '流水线',
    type: 'steps',
    chip: '逐项',
    short: '一项一项来',
    goal: '用线性法则给多项式逐项求导',
    brief: 'f(x) = 3x<sup>3</sup> − 2x<sup>2</sup> + 5x − 7。按顺序处理每一项，右边会一段一段地拼出 f′(x)。',
    mission: '多项式求导不是整体推导，而是四项分别加工再相加。每一项都只考一个动作：系数乘指数、指数减一。',
    steps: [
      {
        tag: '① 三次项',
        q: '(3x<sup>3</sup>)′ = ?',
        options: ['9x<sup>2</sup>', '3x<sup>2</sup>', '9x<sup>3</sup>', 'x<sup>2</sup>'],
        correct: 0,
        build: '9x<sup>2</sup>',
        why: '系数 3 乘指数 3 得 9，指数从 3 减到 2：9x<sup>2</sup>。'
      },
      {
        tag: '② 二次项',
        q: '(−2x<sup>2</sup>)′ = ?',
        options: ['−4x', '−2x', '4x', '−4x<sup>2</sup>'],
        correct: 0,
        build: '− 4x',
        why: '系数 −2 乘指数 2 得 −4，指数从 2 减到 1：−4x。'
      },
      {
        tag: '③ 一次项',
        q: '(5x)′ = ?',
        options: ['5', '5x', '0', 'x'],
        correct: 0,
        build: '+ 5',
        why: '5x 是 x 的 5 倍，x′ = 1，所以 (5x)′ = 5。一次项求导剩常数。'
      },
      {
        tag: '④ 常数项',
        q: '(−7)′ = ?',
        options: ['0', '−7', '7', '−7x'],
        correct: 0,
        build: '+ 0',
        why: '常数的导数是 0。所以那一项 −7 在求导后直接消失，不是变成 −7。'
      },
      {
        tag: '⑤ 合并',
        isSum: true,
        q: '把四项加起来，f′(x) = ?',
        options: [
          '9x<sup>2</sup> − 4x + 5',
          '9x<sup>2</sup> − 4x − 7',
          '9x<sup>2</sup> − 2x + 5',
          '3x<sup>2</sup> − 4x + 5'
        ],
        correct: 0,
        build: '= 9x<sup>2</sup> − 4x + 5',
        why: '9x<sup>2</sup> + (−4x) + 5 + 0 = 9x<sup>2</sup> − 4x + 5。常数项归零，所以 −7 没了。'
      }
    ],
    card: {
      title: '线性法则：加减和数乘可以直接拆',
      items: [
        '(u ± v)′ = u′ ± v′',
        '(C·u)′ = C·u′',
        '多项式求导 = 逐项求导，再把结果相加',
        '常数项 (C)′ = 0，求导后消失'
      ],
      tip: '遇到一长串加减，先别想整体，一项一项拆开加工就行。'
    }
  },

  /* ------------------------------------------------------------------ 03 */
  {
    id: 3,
    no: '03',
    name: '积商台',
    type: 'steps',
    chip: '选择',
    short: '别写成 u′v′',
    goal: '分清乘积法则与商法则，避开三个高频坑',
    brief: '三台机器：一台处理乘积，一台处理商，还有一台是指数乘幂函数。每台都有一个最容易掉进去的坑。',
    mission: '乘积和商的导数是最容易想当然的地方。这一关专门把“想当然”的三种写法摆出来，让你亲手排除掉。',
    steps: [
      {
        tag: '① 乘积法则',
        q: 'y = (x<sup>2</sup> + 1)(x − 2)，求 y′',
        options: [
          '3x<sup>2</sup> − 4x + 1',
          '2x',
          '2x(x − 2)',
          '3x<sup>2</sup> − 4x − 1'
        ],
        correct: 0,
        why: '(uv)′ = u′v + uv′，取 u = x<sup>2</sup>+1、v = x−2：2x(x−2) + (x<sup>2</sup>+1) = 3x<sup>2</sup> − 4x + 1。把 (uv)′ 直接当成 u′v′（也就是 2x）是这里最常见的错。'
      },
      {
        tag: '② 商法则',
        q: 'y = (x + 1)/(x − 1)，求 y′',
        options: [
          '−2 / (x − 1)<sup>2</sup>',
          '2 / (x − 1)<sup>2</sup>',
          '1 / (x − 1)<sup>2</sup>',
          '−2 / (x − 1)'
        ],
        correct: 0,
        why: '(u/v)′ = (u′v − uv′)/v<sup>2</sup>。分子 = 1·(x−1) − (x+1)·1 = −2，分母 (x−1)<sup>2</sup>，所以是 −2/(x−1)<sup>2</sup>。分母忘记平方是最常见的失分点。'
      },
      {
        tag: '③ 乘积 + 指数',
        q: 'y = x<sup>2</sup>e<sup>x</sup>，求 y′',
        options: [
          'e<sup>x</sup>(x<sup>2</sup> + 2x)',
          '2xe<sup>x</sup>',
          'e<sup>x</sup>(x<sup>2</sup> + 2)',
          'x<sup>2</sup>e<sup>x</sup>'
        ],
        correct: 0,
        why: 'u = x<sup>2</sup>、v = e<sup>x</sup>：u′v + uv′ = 2x·e<sup>x</sup> + x<sup>2</sup>·e<sup>x</sup> = e<sup>x</sup>(x<sup>2</sup> + 2x)。提出 e<sup>x</sup> 只是整理，不能只留一项。'
      }
    ],
    card: {
      title: '乘积法则与商法则',
      items: [
        '(uv)′ = u′v + uv′　　（两项，别漏）',
        '(u/v)′ = (u′v − uv′)/v<sup>2</sup>　（分子有顺序，分母要平方）',
        '先分清谁是 u、谁是 v，再套公式',
        '能展开的先展开，也是一种合法解法'
      ],
      tip: '(uv)′ ≠ u′v′，(u/v)′ ≠ u′/v′——这两条是把公式记混的重灾区。'
    }
  },

  /* ------------------------------------------------------------------ 04 */
  {
    id: 4,
    no: '04',
    name: '套娃间',
    type: 'steps',
    chip: '分步',
    short: '由外向内',
    goal: '用链式法则拆开复合函数',
    brief: 'y = sin(3x<sup>2</sup> + 1) 像一只套娃：外层是 sin，内层是 3x<sup>2</sup> + 1。先拆内层，再求外层，最后相乘。',
    mission: '复合函数不能一步到位。这一关把链式法则拆成三个明确的动作：内层求导、外层求导、两者相乘。',
    steps: [
      {
        tag: '① 拆内层',
        q: '令 u = 3x<sup>2</sup> + 1，那么 u′ = ?',
        options: ['6x', '3x', '6x<sup>2</sup>', '2x'],
        correct: 0,
        build: '内层 u′ = 6x',
        why: '(3x<sup>2</sup> + 1)′ = 6x。内层就是那个“套在里面”的函数。'
      },
      {
        tag: '② 求外层',
        q: '外层 y = sin u，那么 y 对 u 的导数 y′<sub>u</sub> = ?',
        options: ['cos u', '−sin u', 'sin u', '−cos u'],
        correct: 0,
        build: '外层 y′<sub>u</sub> = cos u',
        why: '(sin u)′ = cos u，先把 u 当成一个整体，不要急着展开。'
      },
      {
        tag: '③ 相乘',
        isSum: true,
        q: '按链式法则，y′ = y′<sub>u</sub> · u′ = ?',
        options: [
          '6x·cos(3x<sup>2</sup> + 1)',
          'cos(3x<sup>2</sup> + 1)',
          '−6x·sin(3x<sup>2</sup> + 1)',
          '6x·sin(3x<sup>2</sup> + 1)'
        ],
        correct: 0,
        build: 'y′ = 6x·cos(3x<sup>2</sup> + 1)',
        why: '把 u 换回 3x<sup>2</sup> + 1：y′ = cos(3x<sup>2</sup>+1) · 6x。漏掉那个 6x，就是漏乘内层导数——链式法则最典型的错。'
      },
      {
        tag: '④ 换一个试试',
        q: 'y = ln(x<sup>2</sup> + 1)，求 y′',
        options: [
          '2x / (x<sup>2</sup> + 1)',
          '1 / (x<sup>2</sup> + 1)',
          '2x',
          '2x·ln(x<sup>2</sup> + 1)'
        ],
        correct: 0,
        why: '外层 ln u 的导数是 1/u，内层 (x<sup>2</sup>+1)′ = 2x，相乘得 (1/(x<sup>2</sup>+1))·2x = 2x/(x<sup>2</sup>+1)。'
      }
    ],
    card: {
      title: '链式法则：由外向内，层层相乘',
      items: [
        'y = f(u)，u = u(x) ⟹ y′<sub>x</sub> = f′(u) · u′(x)',
        '第一步：找出“外层”和“内层”',
        '第二步：外层对 u 求导，先不动内层',
        '第三步：乘上内层的导数',
        '例：(sin(3x<sup>2</sup>+1))′ = cos(3x<sup>2</sup>+1)·6x'
      ],
      tip: '拆开之后一定要把 u 换回 x，并且别忘乘内层的导数。'
    }
  },

  /* ------------------------------------------------------------------ 05 */
  {
    id: 5,
    no: '05',
    name: '切线门',
    type: 'steps',
    chip: '综合',
    short: '求导 → 代点 → 方程',
    goal: '把导数运算用到切线方程上',
    brief: 'f(x) = x<sup>3</sup> − 3x，求它在 x = 2 处的切线方程。四步：先求导，再算斜率，找到切点，写方程。',
    mission: '导数的运算最终要落到“用”上。这一关把前面几关的法则串起来，走完一条从函数到切线的完整链路。',
    steps: [
      {
        tag: '① 先求导',
        q: 'f(x) = x<sup>3</sup> − 3x，则 f′(x) = ?',
        options: ['3x<sup>2</sup> − 3', '3x<sup>2</sup>', 'x<sup>2</sup> − 3', '3x<sup>2</sup> − 3x'],
        correct: 0,
        build: 'f′(x) = 3x<sup>2</sup> − 3',
        why: '(x<sup>3</sup>)′ = 3x<sup>2</sup>，(−3x)′ = −3，所以 f′(x) = 3x<sup>2</sup> − 3。'
      },
      {
        tag: '② 算斜率',
        q: '切线斜率 k = f′(2) = ?',
        options: ['9', '3', '12', '6'],
        correct: 0,
        build: 'k = f′(2) = 9',
        why: '把 x = 2 代进导数：f′(2) = 3×4 − 3 = 9。注意代进的是 f′，不是 f。'
      },
      {
        tag: '③ 找切点',
        q: '切点的纵坐标 f(2) = ?',
        options: ['2', '8', '−4', '6'],
        correct: 0,
        build: '切点 (2, 2)',
        why: 'f(2) = 8 − 6 = 2，所以切点是 (2, 2)。切点用原函数算，斜率用导数算，这一步最容易串。'
      },
      {
        tag: '④ 写方程',
        isSum: true,
        q: '用点斜式写出的切线方程是？',
        options: ['y = 9x − 16', 'y = 9x + 16', 'y = 9x − 2', 'y = 9x + 2'],
        correct: 0,
        build: 'y − 2 = 9(x − 2)，即 y = 9x − 16',
        why: 'y − f(2) = f′(2)(x − 2) → y − 2 = 9(x − 2) → y = 9x − 16。'
      }
    ],
    card: {
      title: '切线方程：三步不能跳',
      items: [
        'k = f′(x<sub>0</sub>)　（斜率来自导数）',
        '切点 = (x<sub>0</sub>, f(x<sub>0</sub>))　（纵坐标来自原函数）',
        'y − f(x<sub>0</sub>) = f′(x<sub>0</sub>)(x − x<sub>0</sub>)',
        '例：f(x)=x<sup>3</sup>−3x 在 x=2 处：y = 9x − 16'
      ],
      tip: '求导 → 代点 → 点斜式。顺序反过来，答案一定错。'
    }
  }
];

/* ------------------------------------------------------------------ 知识点卡片 */
var RULES = [
  {
    no: '01',
    name: '基本公式',
    formula: '(x<sup>n</sup>)′ = n·x<sup>n−1</sup>',
    example: '(x<sup>5</sup>)′ = 5x<sup>4</sup>',
    note: '以及 e<sup>x</sup>、ln x、sin x、cos x 等基本函数的导数，是所有运算的原料。'
  },
  {
    no: '02',
    name: '线性法则',
    formula: '(u ± v)′ = u′ ± v′',
    example: '(3x<sup>2</sup> − 2x)′ = 6x − 2',
    note: '加减可以拆开，常数可以提出来：多项式求导就是逐项加工再相加。'
  },
  {
    no: '03',
    name: '乘积法则',
    formula: '(uv)′ = u′v + uv′',
    example: '(x<sup>2</sup>e<sup>x</sup>)′ = e<sup>x</sup>(x<sup>2</sup> + 2x)',
    note: '两项都要算，不能只算一半，更不能写成 u′v′。'
  },
  {
    no: '04',
    name: '商法则',
    formula: '(u/v)′ = (u′v − uv′)/v<sup>2</sup>',
    example: '((x+1)/(x−1))′ = −2/(x−1)<sup>2</sup>',
    note: '分子有顺序，分母要平方——这是最容易记混的一条。'
  },
  {
    no: '05',
    name: '链式法则',
    formula: 'y′<sub>x</sub> = f′(u)·u′(x)',
    example: '(sin(3x<sup>2</sup>+1))′ = 6x·cos(3x<sup>2</sup>+1)',
    note: '复合函数由外向内拆，外层求导之后乘上内层的导数。'
  }
];

/* 供 Node 自测使用 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LEVELS: LEVELS, RULES: RULES };
}
