/* ==========================================================================
   导数工坊 · 核心状态机（不依赖 DOM，可在 Node 中完整跑通）
   --------------------------------------------------------------------------
   用法：
     var game = new Workshop(LEVELS);
     game.open(0);
     game.submitChoice(0);      // -> { ok, correctIndex, why, gain }
     game.advance();            // -> { done }
   ========================================================================== */

(function (root) {
  'use strict';

  var BASE = 100;        // 每题基础分
  var COMBO_STEP = 20;   // 每连击加 20，最多加 4 次
  var COMBO_MAX = 4;

  function starsFor(mistakes) {
    if (mistakes <= 0) return 3;
    if (mistakes === 1) return 2;
    return 1;
  }

  function rankFor(stars) {
    if (stars >= 15) return { title: '总工程师', note: '五道工序全满星，公式、乘积、商、链式、切线一条龙。' };
    if (stars >= 13) return { title: '高级技师', note: '只差一点点，回炉补一关就是满分。' };
    if (stars >= 10) return { title: '熟练工', note: '大部分法则已经稳了，重点补一下错得多的工序。' };
    if (stars >= 6) return { title: '学徒', note: '基本公式开始上手，多做两遍会快很多。' };
    return { title: '见习生', note: '先把第一关的六个公式背熟，后面会顺很多。' };
  }

  function Workshop(levels) {
    this.levels = levels || [];
    this.index = 0;
    this.score = 0;
    this.combo = 0;
    this.results = [];          // [{ stars, score, mistakes }]
    this.open(0);
  }

  /* 打开某一关：重置本关全部临时状态 */
  Workshop.prototype.open = function (i) {
    if (i < 0 || i >= this.levels.length) return false;
    this.index = i;
    this.level = this.levels[i];
    this.step = 0;
    this.mistakes = 0;
    this.combo = 0;
    this.levelScore = 0;
    this.locked = false;
    this.matched = {};
    this.matchedCount = 0;
    this.total = this.level.type === 'match' ? this.level.pairs.length : this.level.steps.length;
    return true;
  };

  Workshop.prototype.current = function () {
    if (this.level.type === 'match') return null;
    return this.level.steps[this.step] || null;
  };

  Workshop.prototype.progress = function () {
    var done = this.level.type === 'match' ? this.matchedCount : this.step;
    return { done: done, total: this.total };
  };

  /* 答对时加分：连击越高，单题收益越高 */
  Workshop.prototype.award = function () {
    var gain = BASE + Math.min(this.combo, COMBO_MAX) * COMBO_STEP;
    this.combo += 1;
    this.score += gain;
    this.levelScore += gain;
    return gain;
  };

  /* 选择题作答 */
  Workshop.prototype.submitChoice = function (choice) {
    if (this.locked || this.level.type !== 'steps') return null;
    var s = this.current();
    if (!s) return null;

    if (choice === s.correct) {
      var gain = this.award();
      this.locked = true;
      return { ok: true, correctIndex: s.correct, why: s.why, gain: gain };
    }

    this.combo = 0;
    this.mistakes += 1;
    this.locked = true;
    return { ok: false, correctIndex: s.correct, why: s.why, gain: 0 };
  };

  /* 配对作答：任意一对牌 */
  Workshop.prototype.submitPair = function (leftId, rightId) {
    if (this.level.type !== 'match') return null;
    if (leftId === rightId) {
      // 配对成功
      if (this.matched[leftId]) return { ok: true, already: true, pair: null };
      this.matched[leftId] = true;
      this.matchedCount += 1;
      var gain = this.award();
      var pair = null;
      for (var i = 0; i < this.level.pairs.length; i++) {
        if (this.level.pairs[i].id === leftId) { pair = this.level.pairs[i]; break; }
      }
      return { ok: true, pair: pair, gain: gain, done: this.matchedCount === this.total };
    }
    this.combo = 0;
    this.mistakes += 1;
    return { ok: false, pair: null };
  };

  /* 进入下一题 / 结束本关 */
  Workshop.prototype.advance = function () {
    if (this.level.type !== 'steps') return { done: this.matchedCount === this.total };
    if (this.step >= this.level.steps.length - 1) return { done: true };
    this.step += 1;
    this.locked = false;
    return { done: false };
  };

  Workshop.prototype.finish = function () {
    var stars = starsFor(this.mistakes);
    var result = {
      level: this.level.id,
      stars: stars,
      score: this.levelScore,
      mistakes: this.mistakes
    };
    this.results[this.index] = result;
    return result;
  };

  Workshop.prototype.totalStars = function () {
    var n = 0;
    for (var i = 0; i < this.results.length; i++) {
      if (this.results[i]) n += this.results[i].stars;
    }
    return n;
  };

  var api = {
    Workshop: Workshop,
    starsFor: starsFor,
    rankFor: rankFor,
    BASE: BASE,
    COMBO_STEP: COMBO_STEP
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Workshop = Workshop;
  root.DW = api;
})(typeof window !== 'undefined' ? window : globalThis);
