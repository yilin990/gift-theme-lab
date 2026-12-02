#!/usr/bin/env node
// 一条命令把主题换成客户的：换照片 + 换名字 + 换日期
// 用法:
//   node import-photos.mjs --theme birthday --photos ./myphotos --name 小满 --age 25 --date "2026年12月1日"
//
// 照片按文件名自然排序 -> assets/photos/s01.jpg, s02.jpg ...
// index.html 里硬编码的照片引用会按出现顺序映射到新照片
// PHOTOS 数组的 src 同步重排，cat/short/text 文案保留（名字会被替换）

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      a[k] = v;
    }
  }
  return a;
}

const args = parseArgs(process.argv);
if (!args.theme) {
  console.error('缺少 --theme');
  process.exit(1);
}

const themeDir = path.join(ROOT, 'themes', args.theme);
if (!fs.existsSync(themeDir)) {
  console.error('找不到主题目录:', themeDir);
  process.exit(1);
}

const photosDir = args.photos ? path.resolve(args.photos) : null;
const photoDir = path.join(themeDir, 'assets', 'photos');
fs.mkdirSync(photoDir, { recursive: true });

const htmlPath = path.join(themeDir, 'index.html');
const appPath = path.join(themeDir, 'assets', 'js', 'app.js');

// ---- 1. 收集 index.html 里引用了哪些照片（保序去重） ----
let html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
const refNames = [];
for (const m of html.matchAll(/assets\/photos\/(s\d+)\.[a-z0-9]+/gi)) {
  if (!refNames.includes(m[1])) refNames.push(m[1]);
}

// ---- 2. 复制新照片 ----
let newList = [];
if (photosDir && fs.existsSync(photosDir)) {
  const files = fs.readdirSync(photosDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  const nat = (s) => s.replace(/\d+/g, m => m.padStart(6, '0'));
  files.sort((a, b) => nat(a).localeCompare(nat(b)));

  for (const f of fs.readdirSync(photoDir)) {
    if (/^s\d+\.(jpe?g|png|webp)$/i.test(f)) fs.unlinkSync(path.join(photoDir, f));
  }

  files.forEach((f, i) => {
    const ext = (path.extname(f) || '.jpg').toLowerCase();
    const dest = 's' + String(i + 1).padStart(2, '0') + ext;
    fs.copyFileSync(path.join(photosDir, f), path.join(photoDir, dest));
    newList.push(dest);
  });
  console.log('复制照片 ' + files.length + ' 张 ->', newList.join(', '));
} else {
  newList = fs.readdirSync(photoDir).filter(f => /^s\d+\./i.test(f)).sort();
  console.log('未指定 --photos，保留原有', newList.length, '张照片');
}

if (!newList.length) {
  console.error('没有可用照片，中止');
  process.exit(1);
}

// ---- 3. 建立 旧引用 -> 新文件 的映射 ----
const map = new Map();
refNames.forEach((old, i) => {
  map.set(old, newList[i % newList.length]);
});
if (refNames.length > newList.length) {
  console.log('注意：HTML 引用 ' + refNames.length + ' 张照片，实际提供 ' + newList.length + ' 张，多的会循环复用');
}

// ---- 4. 重写 index.html 里的引用 ----
if (html) {
  let out = html;
  for (const [old, neu] of map) {
    out = out.replace(new RegExp('assets/photos/' + old + '\\.[a-z0-9]+', 'gi'), 'assets/photos/' + neu);
  }
  fs.writeFileSync(htmlPath, out);
  console.log('index.html 照片引用已映射 (' + map.size + ' 处)');
}

// ---- 5. 重排 app.js 里的 PHOTOS ----
if (fs.existsSync(appPath)) {
  let js = fs.readFileSync(appPath, 'utf8');
  const m = js.match(/var PHOTOS = (\[[\s\S]*?\]);/);
  if (m) {
    let arr = JSON.parse(m[1]);
    const byBase = new Map(arr.map(p => [p.src.replace(/\.[^.]+$/, ''), p]));
    arr = newList.map((src) => {
      const base = byBase.get(src.replace(/\.[^.]+$/, ''));
      return {
        src,
        cat: base?.cat ?? '日常',
        short: base?.short ?? '',
        text: base?.text ?? '',
      };
    });
    js = js.replace(/var PHOTOS = \[[\s\S]*?\];/, 'var PHOTOS = ' + JSON.stringify(arr) + ';');
    fs.writeFileSync(appPath, js);
    console.log('PHOTOS 已重排为', arr.length, '项');
  }
}

// ---- 6. 文本替换 ----
const OLD_NAMES = ['小满', '赵奕霖'];
const NEW_NAME = args.name || null;

function replaceText(s) {
  let out = s;
  if (NEW_NAME) {
    for (const old of OLD_NAMES) out = out.split(old).join(NEW_NAME);
  }
  if (args.age) out = out.replace(/(\d+)\s*岁/g, args.age + ' 岁');
  if (args.date) out = out.replace(/\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日/g, args.date);
  return out;
}

for (const rel of ['index.html', 'assets/js/app.js', 'assets/css/style.css']) {
  const p = path.join(themeDir, rel);
  if (!fs.existsSync(p)) continue;
  const before = fs.readFileSync(p, 'utf8');
  const after = replaceText(before);
  if (before !== after) {
    fs.writeFileSync(p, after);
    console.log('已替换文本:', rel);
  }
}

// ---- 7. 自检：还有没有指向不存在文件的引用 ----
const finalHtml = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
const missing = new Set();
for (const m of finalHtml.matchAll(/assets\/photos\/([^"'\s)]+)/gi)) {
  if (!fs.existsSync(path.join(photoDir, m[1]))) missing.add(m[1]);
}
if (missing.size) {
  console.log('⚠ 仍缺文件:', [...missing].join(', '));
} else {
  console.log('✓ 自检通过：HTML 引用的照片都存在');
}

console.log('\n完成。下一步：本地预览 -> 手机自检 -> 部署到 GitHub Pages -> 生成二维码海报');
