/* ==========================================================================
   导数工坊 · 页面交互与游戏渲染
   依赖：assets/levels.js（LEVELS、RULES）、assets/core.js（Workshop）
   ========================================================================== */

(function () {
  'use strict';

  var KEY = 'dw_progress_v1';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var state = {
    progress: null,
    game: null,
    sessionStart: 0,
    pick: null,
    builds: [],
    timer: 0
  };

  /* ------------------------------------------------------------ 存档 */
  function blankProgress() {
    return { lv: {} };
  }

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return blankProgress();
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return blankProgress();
      if (!data.lv || typeof data.lv !== 'object') data.lv = {};
      return data;
    } catch (err) {
      return blankProgress();
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state.progress));
    } catch (err) {
      /* 隐私模式下存不了，忽略即可，不影响游玩 */
    }
  }

  function recOf(level) {
    return state.progress.lv[level.id] || { stars: 0, best: 0, miss: 0 };
  }

  function totalStars() {
    var sum = 0;
    LEVELS.forEach(function (lv) { sum += recOf(lv).stars; });
    return sum;
  }

  /* 已解锁关数：通关一关解锁下一关 */
  function unlockedCount() {
    var n = 1;
    for (var i = 0; i < LEVELS.length; i++) {
      if (recOf(LEVELS[i]).stars > 0 && i === n - 1) n = i + 2;
    }
    return Math.min(n, LEVELS.length);
  }

  /* ------------------------------------------------------------ 首页渲染 */
  function starMarkup(n, cls) {
    var html = '';
    for (var i = 0; i < 3; i++) {
      html += '<span class="' + (i < n ? 'on' : '') + '">★</span>';
    }
    return html;
  }

  function renderRules() {
    var grid = $('#ruleGrid');
    if (!grid) return;
    grid.innerHTML = RULES.map(function (r) {
      return '' +
        '<article class="rule">' +
          '<p class="rule-no">法则 ' + r.no + '</p>' +
          '<h3>' + r.name + '</h3>' +
          '<p class="rule-formula">' + r.formula + '</p>' +
          '<p class="rule-ex">例：' + r.example + '</p>' +
          '<p class="rule-note">' + r.note + '</p>' +
        '</article>';
    }).join('');
  }

  function renderLevels() {
    var grid = $('#levelGrid');
    if (!grid) return;

    var unlocked = unlockedCount();
    grid.innerHTML = LEVELS.map(function (lv, i) {
      var rec = recOf(lv);
      var locked = i >= unlocked;
      var cls = 'lv';
      if (rec.stars > 0) cls += ' is-done';
      if (locked) cls += ' is-locked';
      if (!locked && rec.stars === 0) cls += ' is-current';

      var btn = locked ? '通关上一关解锁' : (rec.stars > 0 ? '再练一次' : '开工');
      return '' +
        '<li class="' + cls + '">' +
          '<p class="lv-no">' + lv.no + '</p>' +
          '<h3 class="lv-name">' + lv.name + '</h3>' +
          '<span class="lv-chip">' + lv.chip + ' · ' + lv.short + '</span>' +
          '<p class="lv-goal">' + lv.goal + '</p>' +
          '<p class="lv-stars" aria-label="' + rec.stars + ' 星">' + starMarkup(rec.stars) + '</p>' +
          '<button class="lv-btn" type="button" data-level="' + i + '"' + (locked ? ' disabled' : '') + '>' + btn + '</button>' +
        '</li>';
    }).join('');

    var stars = totalStars();
    $('#mapStars').textContent = stars;
    $('#mapBar').style.width = (stars / (LEVELS.length * 3) * 100) + '%';

    $$('#levelGrid .lv-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        openGame(parseInt(btn.getAttribute('data-level'), 10));
      });
    });
  }

  function refreshHome() {
    renderLevels();
  }

  /* ------------------------------------------------------------ 游戏壳 */
  function openGame(index) {
    if (index < 0 || index >= LEVELS.length) index = 0;
    if (!state.sessionStart) state.sessionStart = Date.now();

    state.game = new Workshop(LEVELS);
    state.game.open(index);
    state.game.score = 0;

    document.body.classList.add('no-scroll');
    $('#game').hidden = false;
    $('#game').scrollTop = 0;

    $('#gNo').textContent = LEVELS[index].no;
    $('#gName').textContent = LEVELS[index].name;
    $('#gChip').textContent = LEVELS[index].chip;

    showPanel('pIntro');
    renderIntro();
    updateHud(true);
    $('#iStart').focus({ preventScroll: true });
  }

  function closeGame() {
    $('#game').hidden = true;
    document.body.classList.remove('no-scroll');
    state.game = null;
    refreshHome();
    var startBtn = $('.hero-cta [data-start]');
    if (startBtn) startBtn.focus({ preventScroll: true });
  }

  function showPanel(id) {
    ['pIntro', 'pPlay', 'pDone', 'pFinal'].forEach(function (p) {
      var el = document.getElementById(p);
      if (el) el.hidden = p !== id;
    });
    var g = $('#game');
    if (g) g.scrollTop = 0;
  }

  function renderIntro() {
    var lv = state.game.level;
    $('#iKicker').textContent = '工序 ' + lv.no;
    $('#iTitle').textContent = lv.name;
    $('#iGoal').innerHTML = lv.goal;
    $('#iBrief').innerHTML = lv.brief;
    $('#iMission').textContent = lv.mission;
    $('#iStart').textContent = '开工';
  }

  function updateHud(atStart) {
    var g = state.game;
    if (!g) return;
    var p;
    if (g.level.type === 'match') {
      p = { done: atStart ? 0 : g.matchedCount, total: g.total };
    } else {
      p = { done: atStart ? 0 : Math.min(g.step + 1, g.total), total: g.total };
    }
    $('#gProg').textContent = p.done + '/' + p.total;
    $('#gScore').textContent = g.score;
    var mult = 1 + Math.min(g.combo, 4) * 0.2;
    $('#gCombo').textContent = '×' + mult.toFixed(1);
    $('#gBarFill').style.width = (p.done / p.total * 100) + '%';
  }

  /* ------------------------------------------------------------ 答题：选择题 */
  function startLevel() {
    var g = state.game;
    state.builds = [];
    showPanel('pPlay');
    renderStep();
  }

  function renderStep() {
    var g = state.game;
    var lv = g.level;

    $('#feedback').hidden = true;
    $('#feedback').className = 'feedback';

    if (lv.type === 'match') {
      $('#options').hidden = true;
      $('#match').hidden = false;
      $('#build').hidden = true;
      $('#qTag').textContent = '配对 · 共 ' + lv.pairs.length + ' 对';
      $('#qBody').innerHTML = '左边是函数，右边是它的导数。' +
        '<span class="q-note">先点一张左牌，再点一张右牌；配对了就会变绿。</span>';
      renderMatch();
    } else {
      var s = g.current();
      $('#match').hidden = true;
      $('#options').hidden = false;
      $('#qTag').textContent = s.tag;
      $('#qBody').innerHTML = s.q;

      $('#build').hidden = state.builds.length === 0;
      renderBuild();

      var box = $('#options');
      box.innerHTML = s.options.map(function (opt, i) {
        return '<button class="opt" type="button" data-opt="' + i + '">' +
          '<span class="opt-key">' + 'ABCD'[i] + '</span>' +
          '<span class="opt-txt">' + opt + '</span>' +
          '</button>';
      }).join('');

      $$('#options .opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          answer(parseInt(btn.getAttribute('data-opt'), 10));
        });
      });
    }
    updateHud();
  }

  function renderBuild() {
    var list = $('#buildList');
    if (!list) return;
    list.innerHTML = state.builds.map(function (b, i) {
      return '<li class="' + (b.isSum ? 'is-sum' : '') + '">' +
        '<span class="b-no">' + ['①', '②', '③', '④', '⑤', '⑥'][i] + '</span>' + b.text +
        '</li>';
    }).join('');
  }

  function answer(choice) {
    var g = state.game;
    if (!g || g.locked || g.level.type !== 'steps') return;

    var res = g.submitChoice(choice);
    if (!res) return;

    var stepObj = g.current();
    $$('#options .opt').forEach(function (btn, i) {
      btn.disabled = true;
      if (i === res.correctIndex) btn.classList.add('is-correct');
      else if (i === choice) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    if (res.ok && stepObj.build) {
      state.builds.push({ text: stepObj.build, isSum: !!stepObj.isSum });
      $('#build').hidden = false;
      renderBuild();
    }

    showFeedback(res);
    updateHud();
  }

  function showFeedback(res) {
    var g = state.game;
    var fb = $('#feedback');
    fb.hidden = false;
    fb.className = 'feedback ' + (res.ok ? 'is-ok' : 'is-no');
    $('#fbTitle').textContent = res.ok
      ? '对了' + (res.gain ? '　+' + res.gain + ' 分' : '')
      : '差一点　正确答案是 ' + 'ABCD'[res.correctIndex];
    $('#fbWhy').innerHTML = res.why;

    var isLast = g.step >= g.level.steps.length - 1;
    $('#fbNext').textContent = isLast ? '看看工序卡' : '继续';
  }

  function nextStep() {
    var g = state.game;
    if (!g) return;
    $('#feedback').hidden = true;
    var r = g.advance();
    if (r.done) {
      finishLevel();
      return;
    }
    renderStep();
  }

  /* ------------------------------------------------------------ 答题：配对 */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function renderMatch() {
    var lv = state.game.level;
    state.pick = null;

    var left = $('#matchLeft');
    var right = $('#matchRight');
    left.innerHTML = lv.pairs.map(function (p) {
      return '<button class="mcard" type="button" data-side="l" data-id="' + p.id + '">' + p.left + '</button>';
    }).join('');

    var rightOrder = shuffle(lv.pairs);
    right.innerHTML = rightOrder.map(function (p) {
      return '<button class="mcard" type="button" data-side="r" data-id="' + p.id + '">' + p.right + '</button>';
    }).join('');

    $('#matchMsg').hidden = true;
    $('#matchMsg').className = 'match-msg';

    $$('.mcard', $('#match')).forEach(function (card) {
      card.addEventListener('click', function () {
        onMatchClick(card);
      });
    });
  }

  function onMatchClick(card) {
    var g = state.game;
    if (!g || g.level.type !== 'match') return;
    if (card.classList.contains('is-done')) return;

    var side = card.getAttribute('data-side');
    var id = card.getAttribute('data-id');

    if (side === 'l') {
      $$('#matchLeft .mcard').forEach(function (c) { c.classList.remove('is-pick'); });
      card.classList.add('is-pick');
      state.pick = id;
      msg('已选中左边的 ' + card.textContent.trim() + '，现在点右边对应的导数。', '');
      return;
    }

    if (!state.pick) {
      msg('先点左边的一张函数卡，再来配右边。', 'no');
      return;
    }

    var res = g.submitPair(state.pick, id);
    var pickCard = $('#matchLeft .mcard[data-id="' + state.pick + '"]');

    if (res.ok) {
      if (pickCard) { pickCard.classList.remove('is-pick'); pickCard.classList.add('is-done'); }
      card.classList.add('is-done');
      state.pick = null;
      msg('配对成功：' + (res.pair ? res.pair.rule : '') + (res.gain ? '　+' + res.gain + ' 分' : ''), 'ok');
      updateHud();
      if (res.done) {
        clearTimeout(state.timer);
        state.timer = setTimeout(finishLevel, 950);
      }
      return;
    }

    // 配错
    card.classList.add('is-bad');
    if (pickCard) pickCard.classList.add('is-bad');
    setTimeout(function () {
      card.classList.remove('is-bad');
      if (pickCard) pickCard.classList.remove('is-bad');
    }, 360);
    if (pickCard) pickCard.classList.remove('is-pick');
    state.pick = null;
    msg('这一对不匹配。想一想：这个函数求导之后，会得到右边哪一个？', 'no');
    updateHud();
  }

  function msg(text, kind) {
    var el = $('#matchMsg');
    el.hidden = false;
    el.className = 'match-msg' + (kind === 'ok' ? ' is-ok' : kind === 'no' ? ' is-no' : '');
    el.textContent = text;
  }

  /* ------------------------------------------------------------ 结算 */
  function finishLevel() {
    clearTimeout(state.timer);
    var g = state.game;
    if (!g) return;
    var res = g.finish();
    var lv = g.level;

    var rec = recOf(lv);
    rec.stars = Math.max(rec.stars, res.stars);
    rec.best = Math.max(rec.best, res.score);
    rec.miss = res.mistakes;
    state.progress.lv[lv.id] = rec;
    saveProgress();

    $('#dKicker').textContent = '工序 ' + lv.no + ' 完成';
    $('#dTitle').textContent = lv.name + ' · 完成';
    $('#dStars').innerHTML = starMarkup(res.stars);
    $('#dScore').textContent = res.score;
    $('#dMiss').textContent = res.mistakes;
    $('#dTotalStars').textContent = totalStars() + ' / ' + (LEVELS.length * 3);

    $('#dCardTitle').textContent = lv.card.title;
    $('#dCardItems').innerHTML = lv.card.items.map(function (it) { return '<li>' + it + '</li>'; }).join('');
    $('#dCardTip').textContent = lv.card.tip;

    var isLast = state.game.index >= LEVELS.length - 1;
    var unlockedNext = LEVELS[state.game.index + 1];
    $('#dNext').textContent = isLast
      ? '查看通关成绩'
      : '下一道工序：' + unlockedNext.name;

    showPanel('pDone');
    $('#dNext').focus({ preventScroll: true });
    refreshHome();
  }

  function fmtTime(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m > 0 ? m + '′' + (r < 10 ? '0' : '') + r + '″' : r + '″';
  }

  function renderFinal() {
    var stars = totalStars();
    var rank = DW.rankFor(stars);
    var score = 0, miss = 0;

    LEVELS.forEach(function (lv) {
      var rec = recOf(lv);
      score += rec.best;
      miss += rec.miss;
    });

    $('#fRank').textContent = rank.title;
    $('#fNote').textContent = rank.note;
    $('#fStars').textContent = stars + ' / ' + (LEVELS.length * 3);
    $('#fScore').textContent = score;
    $('#fMiss').textContent = miss;
    $('#fTime').textContent = fmtTime(Date.now() - (state.sessionStart || Date.now()));

    $('#fLevels').innerHTML = LEVELS.map(function (lv) {
      var rec = recOf(lv);
      return '<div class="f-lv">' +
        '<b>' + lv.no + ' ' + lv.name + '</b>' +
        '<span>' + starMarkup(rec.stars) + '</span>' +
        '<em>' + (rec.best || 0) + ' 分</em>' +
        '</div>';
    }).join('');

    showPanel('pFinal');
    refreshHome();
  }

  /* ------------------------------------------------------------ 事件绑定 */
  function bind() {
    $$('[data-start]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openGame(firstUnfinished());
      });
    });

    $$('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm('确定要清空全部闯关进度和星级吗？')) return;
        state.progress = blankProgress();
        saveProgress();
        refreshHome();
      });
    });

    $('#gExit').addEventListener('click', closeGame);
    $('#iStart').addEventListener('click', startLevel);
    $('#fbNext').addEventListener('click', nextStep);
    $('#fBack').addEventListener('click', closeGame);
    $('#fAgain').addEventListener('click', function () {
      openGame(0);
    });

    $('#dNext').addEventListener('click', function () {
      var g = state.game;
      if (!g) return;
      if (g.index >= LEVELS.length - 1) {
        renderFinal();
        return;
      }
      openGame(g.index + 1);
    });

    /* 键盘：1–4 选答案，回车继续，Esc 退出 */
    document.addEventListener('keydown', function (e) {
      if ($('#game').hidden) return;

      if (e.key === 'Escape') {
        closeGame();
        return;
      }

      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      var playVisible = !$('#pPlay').hidden;
      var fbVisible = !$('#feedback').hidden;

      if (playVisible) {
        var g = state.game;
        if (g && g.level.type === 'steps' && !g.locked) {
          var n = parseInt(e.key, 10);
          if (n >= 1 && n <= 4) {
            var opt = $('#options .opt[data-opt="' + (n - 1) + '"]');
            if (opt) { e.preventDefault(); answer(n - 1); }
            return;
          }
        }
        if (fbVisible && (e.key === 'Enter' || e.key === ' ')) {
          if (tag === 'BUTTON') return;      // 让按钮自己处理回车
          e.preventDefault();
          nextStep();
        }
      }
    });
  }

  function firstUnfinished() {
    for (var i = 0; i < LEVELS.length; i++) {
      if (recOf(LEVELS[i]).stars === 0) return i;
    }
    return 0;
  }

  /* ------------------------------------------------------------ 启动 */
  function boot() {
    state.progress = loadProgress();
    renderRules();
    refreshHome();
    bind();

    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    /* 课堂跳关：?level=3 */
    var m = /[?&]level=(\d+)/.exec(window.location.search);
    if (m) {
      var idx = parseInt(m[1], 10) - 1;
      if (idx >= 0 && idx < LEVELS.length) openGame(idx);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
