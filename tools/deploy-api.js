/* ==========================================================================
   导数工坊 · 用 GitHub REST API 部署（不需要 github.com 能连上）
   --------------------------------------------------------------------------
   为什么不用 git push：本机 DNS 被污染，github.com 解析到不可用 IP，
   而 api.github.com 正常。所以改走 Git Data API 建提交，再开 Pages。

   用法：
     $env:GH_TOKEN = (Get-Content "$env:USERPROFILE\Desktop\gh-token.txt" -Raw).Trim()
     node tools/deploy-api.js

   需要的 token 权限（classic）：repo
   ========================================================================== */

'use strict';

var fs = require('fs');
var path = require('path');
var https = require('https');

var OWNER = process.env.GH_OWNER || 'sqqya251';
var REPO = process.env.GH_REPO || 'derivative-workshop';
var ROOT = path.join(__dirname, '..');

var TOKEN = (function () {
  if (process.env.GH_TOKEN && process.env.GH_TOKEN.trim()) return process.env.GH_TOKEN.trim();
  var p = process.env.GH_TOKEN_FILE || path.join(process.env.USERPROFILE || '', 'Desktop', 'gh-token.txt');
  if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
  throw new Error('没有拿到 token：请设置 GH_TOKEN，或把 token 存到 ' + p);
})();

function api(method, urlPath, body) {
  return new Promise(function (resolve, reject) {
    var data = body ? JSON.stringify(body) : null;
    var headers = {
      'User-Agent': 'derivative-workshop-deploy',
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + TOKEN,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (data) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(data);
    }
    var req = https.request({
      hostname: 'api.github.com',
      path: urlPath,
      method: method,
      headers: headers,
      timeout: 60000
    }, function (res) {
      var buf = '';
      res.setEncoding('utf8');
      res.on('data', function (c) { buf += c; });
      res.on('end', function () {
        var json = null;
        try { json = buf ? JSON.parse(buf) : null; } catch (e) { json = { raw: buf }; }
        resolve({ status: res.statusCode, json: json });
      });
    });
    req.on('timeout', function () { req.destroy(new Error('请求超时')); });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function collect(dir, base, out) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name === '.git' || name === 'node_modules') return;
    var full = path.join(dir, name);
    var rel = base ? base + '/' + name : name;
    var st = fs.statSync(full);
    if (st.isDirectory()) collect(full, rel, out);
    else if (st.isFile()) out.push({ rel: rel, full: full, size: st.size });
  });
  return out;
}

var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

async function main() {
  console.log('· 目标仓库 ' + OWNER + '/' + REPO);

  /* 1. 仓库：不存在就建（public） */
  var info = await api('GET', '/repos/' + OWNER + '/' + REPO);
  var branch = 'main';

  if (info.status === 404) {
    console.log('· 仓库不存在，创建中…');
    var created = await api('POST', '/user/repos', {
      name: REPO,
      private: false,
      description: '导数工坊 · 导数的运算｜AI＋高数 闯关小游戏'
    });
    if (created.status !== 201) {
      throw new Error('创建仓库失败（' + created.status + '）：' + JSON.stringify(created.json) +
        '\n  如果用的是细粒度 token，请先在网页上手动新建 public 仓库 ' + REPO);
    }
    if (created.json.owner.login.toLowerCase() !== OWNER.toLowerCase()) {
      throw new Error('token 属于 ' + created.json.owner.login + '，不是 ' + OWNER);
    }
    branch = created.json.default_branch || branch;
    console.log('  ✓ 已创建 ' + created.json.html_url);
  } else if (info.status === 200) {
    branch = info.json.default_branch || branch;
    console.log('  ✓ 仓库已存在 ' + info.json.html_url);
  } else {
    throw new Error('查询仓库失败：' + info.status + ' ' + JSON.stringify(info.json));
  }

  if (process.env.GH_BRANCH) branch = process.env.GH_BRANCH;
  console.log('· 分支 ' + branch);

  /* 2. 空仓库上传 blob 会 409，先用 Contents API 打一个初始提交 */
  var ref = await api('GET', '/repos/' + OWNER + '/' + REPO + '/git/ref/heads/' + branch);
  var refExists = ref.status === 200;
  var parents = [];

  if (refExists) {
    parents = [ref.json.object.sha];
  } else {
    console.log('· 仓库还是空的，先写一个初始文件…');
    var init = await api('PUT', '/repos/' + OWNER + '/' + REPO + '/contents/README.md', {
      message: 'chore: 初始化仓库',
      content: Buffer.from('# 导数工坊\n\n部署进行中…\n', 'utf8').toString('base64')
    });
    if (init.status !== 201 && init.status !== 200) {
      throw new Error('初始化仓库失败：' + init.status + ' ' + JSON.stringify(init.json));
    }
    parents = [init.json.commit.sha];
    refExists = true;
    console.log('  ✓ 初始提交 ' + parents[0].slice(0, 7));
  }

  /* 3. 收集文件 */
  var files = collect(ROOT, '', []);
  files.push({ rel: '.nojekyll', full: null, size: 0 });   // 关掉 Jekyll，省一次构建
  console.log('· 准备上传 ' + files.length + ' 个文件');

  /* 4. 上传 blob */
  var tree = [];
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    var buf = f.full ? fs.readFileSync(f.full) : Buffer.from('');
    var r = await api('POST', '/repos/' + OWNER + '/' + REPO + '/git/blobs', {
      content: buf.toString('base64'),
      encoding: 'base64'
    });
    if (r.status !== 201) {
      throw new Error('上传失败 ' + f.rel + '：' + r.status + ' ' + JSON.stringify(r.json));
    }
    tree.push({ path: f.rel, mode: '100644', type: 'blob', sha: r.json.sha });
    process.stdout.write('  ✓ ' + f.rel + '  (' + (f.size / 1024).toFixed(1) + ' KB)\n');
  }

  /* 5. 建 tree */
  var treeRes = await api('POST', '/repos/' + OWNER + '/' + REPO + '/git/trees', { tree: tree });
  if (treeRes.status !== 201) throw new Error('建 tree 失败：' + treeRes.status + ' ' + JSON.stringify(treeRes.json));

  /* 6. 建 commit */
  var commit = await api('POST', '/repos/' + OWNER + '/' + REPO + '/git/commits', {
    message: 'feat: 导数工坊 · 导数的运算（五关闯关 + 站点）',
    tree: treeRes.json.sha,
    parents: parents
  });
  if (commit.status !== 201) throw new Error('建 commit 失败：' + commit.status + ' ' + JSON.stringify(commit.json));

  /* 7. 更新分支 */
  if (refExists) {
    var upd = await api('PATCH', '/repos/' + OWNER + '/' + REPO + '/git/refs/heads/' + branch, {
      sha: commit.json.sha, force: true
    });
    if (upd.status !== 200) throw new Error('更新分支失败：' + upd.status + ' ' + JSON.stringify(upd.json));
  } else {
    var mk = await api('POST', '/repos/' + OWNER + '/' + REPO + '/git/refs', {
      ref: 'refs/heads/' + branch, sha: commit.json.sha
    });
    if (mk.status !== 201) throw new Error('创建分支失败：' + mk.status + ' ' + JSON.stringify(mk.json));
  }
  console.log('  ✓ 已提交 ' + commit.json.sha.slice(0, 7) + ' → ' + branch);

  /* 8. 打开 Pages */
  var pages = await api('POST', '/repos/' + OWNER + '/' + REPO + '/pages', {
    source: { branch: branch, path: '/' }
  });
  if (pages.status === 201) {
    console.log('  ✓ Pages 已开启');
  } else if (pages.status === 409) {
    console.log('  · Pages 已经开着，等待重新构建');
  } else {
    throw new Error('开启 Pages 失败：' + pages.status + ' ' + JSON.stringify(pages.json));
  }

  /* 9. 等构建完成 */
  var url = 'https://' + OWNER.toLowerCase() + '.github.io/' + REPO + '/';
  console.log('· 等待 Pages 构建（最多 3 分钟）…');
  for (var k = 0; k < 18; k++) {
    await sleep(10000);
    var st = await api('GET', '/repos/' + OWNER + '/' + REPO + '/pages');
    var status = st.status === 200 && st.json.status ? st.json.status : 'unknown';
    process.stdout.write('  … ' + status + '\n');
    if (status === 'built') break;
    if (status === 'errored') throw new Error('Pages 构建报错，请看仓库 Actions / Pages 设置');
  }

  console.log('\n✓ 部署完成：' + url);
}

main().catch(function (err) {
  console.error('\n✗ ' + err.message);
  process.exit(1);
});
