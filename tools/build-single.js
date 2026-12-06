/* ==========================================================================
   导数工坊 · 打包成单个 HTML
   用法：node tools/build-single.js
   产物：dist/导数工坊.html（把 CSS 与三个 JS 内联，双击即可离线运行）
   ========================================================================== */

'use strict';

var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');
var read = function (p) { return fs.readFileSync(path.join(root, p), 'utf8'); };

var html = read('index.html');
var css = read('assets/style.css');
var levels = read('assets/levels.js');
var core = read('assets/core.js');
var game = read('assets/game.js');

/* 内联样式表 */
html = html.replace(
  /<link rel="stylesheet" href="assets\/style\.css">/,
  function () { return '<style>\n' + css + '\n</style>'; }
);

/* 内联三支脚本 */
var tag = '<script src="assets/levels.js"></script>\n' +
          '<script src="assets/core.js"></script>\n' +
          '<script src="assets/game.js"></script>';

if (html.indexOf(tag) === -1) {
  console.error('✗ 没找到脚本引用，index.html 结构可能改过');
  process.exit(1);
}

html = html.replace(tag, function () {
  return '<script>\n/* ---------- levels ---------- */\n' + levels +
         '\n/* ---------- core ---------- */\n' + core +
         '\n/* ---------- game ---------- */\n' + game + '\n</script>';
});

if (/src="assets\/|href="assets\//.test(html)) {
  console.error('✗ 仍有未内联的 assets 引用');
  process.exit(1);
}

var outDir = path.join(root, 'dist');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
var outFile = path.join(outDir, '导数工坊.html');
fs.writeFileSync(outFile, html, 'utf8');

var kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log('✓ 已生成 dist/导数工坊.html（' + kb + ' KB）');
