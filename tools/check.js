/* ==========================================================================
   导数工坊 · 交付前自测
   1. 数据结构校验（题量、选项、答案下标、解析是否齐全）
   2. 正确答案文本逐题核对（把 HTML 还原成纯文本后比对）
   3. 用核心状态机把五关完整跑一遍（全对 / 全错 两条路径）
   运行：node tools/check.js
   ========================================================================== */

'use strict';

var path = require('path');
var L = require(path.join(__dirname, '..', 'assets', 'levels.js'));
var C = require(path.join(__dirname, '..', 'assets', 'core.js'));

var LEVELS = L.LEVELS;
var RULES = L.RULES;
var Workshop = C.Workshop;

var pass = 0;
var fail = 0;

function ok(cond, label) {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.log('  ✗ ' + label);
  }
}

function eq(actual, expected, label) {
  if (actual === expected) {
    pass++;
  } else {
    fail++;
    console.log('  ✗ ' + label);
    console.log('      期望：' + expected);
    console.log('      实际：' + actual);
  }
}

function text(html) {
  return String(html)
    .replace(/<sup>/g, '').replace(/<\/sup>/g, '')
    .replace(/<sub>/g, '').replace(/<\/sub>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&minus;/g, '−')
    .replace(/&radic;/g, '√')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ------------------------------------------------------------ 1. 结构 */
console.log('\n[1] 数据结构');
eq(LEVELS.length, 5, '关卡数量应为 5');
eq(RULES.length, 5, '法则卡片数量应为 5');

LEVELS.forEach(function (lv, i) {
  eq(lv.id, i + 1, '第 ' + (i + 1) + ' 关 id 连续');
  ok(!!lv.name && !!lv.goal && !!lv.brief && !!lv.mission, lv.name + '：说明文字齐全');
  ok(!!lv.card && !!lv.card.title && lv.card.items.length > 0, lv.name + '：工序卡齐全');

  if (lv.type === 'match') {
    ok(lv.pairs.length >= 4, lv.name + '：配对数量不少于 4');
    var ids = {};
    lv.pairs.forEach(function (p) {
      ok(!!p.id && !!p.left && !!p.right && !!p.rule, lv.name + '：配对字段齐全');
      ok(!ids[p.id], lv.name + '：配对 id 不重复');
      ids[p.id] = true;
    });
  } else {
    eq(lv.type, 'steps', lv.name + '：type 合法');
    ok(lv.steps.length >= 3, lv.name + '：题目数量不少于 3');
    lv.steps.forEach(function (s, j) {
      var tag = lv.name + ' 第 ' + (j + 1) + ' 题';
      eq(s.options.length, 4, tag + '：四个选项');
      ok(s.correct >= 0 && s.correct < s.options.length, tag + '：答案下标合法');
      ok(!!s.why && s.why.length > 10, tag + '：解析不小于 10 字');
      ok(!!s.tag, tag + '：有工序小标签');

      var set = {};
      s.options.forEach(function (o) {
        var t = text(o);
        ok(t.length > 0, tag + '：选项非空');
        ok(!set[t], tag + '：选项不重复（' + t + '）');
        set[t] = true;
      });
    });
  }
});

/* ------------------------------------------------------------ 2. 答案文本 */
console.log('\n[2] 正确答案核对');

var EXPECT = {
  2: ['9x2', '−4x', '5', '0', '9x2 − 4x + 5'],
  3: ['3x2 − 4x + 1', '−2 / (x − 1)2', 'ex(x2 + 2x)'],
  4: ['6x', 'cos u', '6x·cos(3x2 + 1)', '2x / (x2 + 1)'],
  5: ['3x2 − 3', '9', '2', 'y = 9x − 16']
};

Object.keys(EXPECT).forEach(function (id) {
  var lv = LEVELS.filter(function (x) { return x.id === Number(id); })[0];
  EXPECT[id].forEach(function (want, j) {
    var s = lv.steps[j];
    eq(text(s.options[s.correct]), want, lv.name + ' 第 ' + (j + 1) + ' 题答案');
  });
});

/* 第一关：逐个核对配对关系 */
var L1 = LEVELS[0];
var PAIRS = {
  'x5': '5x4',
  '√x': '1 / (2√x)',
  'ex': 'ex',
  'ln x': '1 / x',
  'sin x': 'cos x',
  'x−1': '−1 / x2'
};
L1.pairs.forEach(function (p) {
  var lt = text(p.left);
  ok(PAIRS[lt] !== undefined, '配对左项在预期表内：' + lt);
  eq(text(p.right), PAIRS[lt], '配对 ' + lt + ' 的导数');
});

/* ------------------------------------------------------------ 3. 全流程 */
console.log('\n[3] 全流程模拟');

function playAllCorrect() {
  var g = new Workshop(LEVELS);
  LEVELS.forEach(function (lv, i) {
    g.open(i);
    var guard = 0;
    while (guard++ < 50) {
      if (lv.type === 'match') {
        lv.pairs.forEach(function (p) { g.submitPair(p.id, p.id); });
        break;
      }
      var s = g.current();
      g.submitChoice(s.correct);
      var r = g.advance();
      if (r.done) break;
    }
    var res = g.finish();
    eq(res.stars, 3, lv.name + '：全对应得 3 星');
    eq(res.mistakes, 0, lv.name + '：全对无失误');
  });
  return g;
}

var game = playAllCorrect();
eq(game.totalStars(), 15, '总星级 15');
eq(C.rankFor(game.totalStars()).title, '总工程师', '满星称号为总工程师');
ok(game.score > 0, '总分大于 0');

/* 答错路径：第 3 关第一题答错，其余全对 → 2 星 */
var g2 = new Workshop(LEVELS);
g2.open(2);
var wrongIndex = (g2.current().correct + 1) % 4;
var r1 = g2.submitChoice(wrongIndex);
ok(r1 && r1.ok === false, '答错时返回 ok=false');
eq(g2.combo, 0, '答错后连击清零');
eq(g2.mistakes, 1, '答错计数为 1');
g2.advance();
while (true) {
  var s2 = g2.current();
  g2.submitChoice(s2.correct);
  if (g2.advance().done) break;
}
eq(g2.finish().stars, 2, '错 1 题得 2 星');

/* 连击加分：连对 5 题，得分应高于 5×100 */
var g3 = new Workshop(LEVELS);
g3.open(1);
var before = g3.score;
for (var i = 0; i < 3; i++) {
  g3.submitChoice(g3.current().correct);
  g3.advance();
}
ok(g3.score > before + 300 - 1, '连击有额外加分（得分 ' + g3.score + '）');

/* 配对：配错不计数满，配全才算完成 */
var g4 = new Workshop(LEVELS);
g4.open(0);
var pairList = LEVELS[0].pairs;
var bad = g4.submitPair(pairList[0].id, pairList[1].id);
ok(bad && bad.ok === false, '配对错误返回 ok=false');
eq(g4.mistakes, 1, '配对错误计入失误');
pairList.forEach(function (p) { g4.submitPair(p.id, p.id); });
eq(g4.matchedCount, pairList.length, '全部配对完成后计数正确');

/* 星级函数边界 */
eq(C.starsFor(0), 3, '0 失误 → 3 星');
eq(C.starsFor(1), 2, '1 失误 → 2 星');
eq(C.starsFor(7), 1, '多次失误 → 1 星');

/* ------------------------------------------------------------ 结果 */
console.log('\n----------------------------------------');
console.log('通过 ' + pass + ' 项，失败 ' + fail + ' 项');
console.log('----------------------------------------\n');
process.exit(fail ? 1 : 0);
