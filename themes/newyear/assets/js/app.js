/* =====================================================
   小满 · 跨年回忆录
   ===================================================== */
(function () {
'use strict';

var $ = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

/* ---------- 照片数据 ---------- */
var PHOTOS = [{"src": "s04.jpg", "cat": "夜色", "short": "城市的夜，替她亮过一次灯", "text": "有些夜晚亮得刚刚好，\n像有人在远处等她。"}, {"src": "s02.jpg", "cat": "灯火", "short": "灯牌亮起的那一刻，她在发光", "text": "她奔赴的每一场光，\n都是她爱过的证据。"}, {"src": "s09.jpg", "cat": "灯火", "short": "冬天的树会发光，她也是", "text": "哪怕是萧瑟的季节，\n她也能把自己照亮。"}, {"src": "s07.jpg", "cat": "吃喝", "short": "跨年的第一顿，是热的", "text": "热的东西下肚，\n人就先活过来一半。"}, {"src": "s01.jpg", "cat": "远行", "short": "春天她也会准时出现在花下", "text": "去年今日，\n她也是这样站着。"}, {"src": "s03.jpg", "cat": "日常", "short": "咖啡续命中", "text": "这一年她喝掉的咖啡，\n大概够开一家店。"}, {"src": "s08.jpg", "cat": "日常", "short": "抱着熊猫的那天", "text": "幼稚一点没关系，\n反正没人看见。"}, {"src": "s06.jpg", "cat": "日常", "short": "以及抱着兔子睡觉", "text": "有些快乐很小，\n但她都记得。"}];
var SUBJECT = "小满";
var MOTION = "fireworks";
var BACKGROUNDS = [{"src": "assets/bg/newyear-1.jpg", "label": "星夜烟花"}, {"src": "assets/bg/newyear-2.jpg", "label": "金色流光"}];
var FEATURE_TYPE = "countdown";
var FEATURE_DONE = "新的一岁，开始了 ✦";

var TOTAL = PHOTOS.length;

/* ---------- 背景粒子 ---------- */
(function particles () {
  var cv = $('#bgCanvas'), ctx = cv.getContext('2d');
  var parts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var COLORS = (function () {
    if (MOTION === 'fireworks') return ['#F5C86A', '#FFE0A3', '#C9903A', '#8E7BE8', '#6FD3C4'];
    if (MOTION === 'snow') return ['#FFFFFF', '#F6DCCB', '#E4553F', '#F3D9A4', '#CDE3D2'];
    if (MOTION === 'hearts') return ['#E85D8A', '#FBD5E1', '#D9A7E8', '#F6C9A0', '#BFE3DA'];
    return ['#FF9BB3', '#FFC978', '#B9A2F0', '#8ED9C4', '#FFB6C9'];
  })();

  function resize () {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  }
  function make (y) {
    return {
      x: Math.random() * W,
      y: y === undefined ? H + 30 * dpr : y,
      r: (3 + Math.random() * 5) * dpr,
      s: (0.18 + Math.random() * 0.45) * dpr,
      a: 0.16 + Math.random() * 0.4,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      t: Math.random() * Math.PI * 2,
      k: (Math.random() * 3) | 0
    };
  }
  function heart (ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, -s * 0.2, -s, -s * 0.2, -s, s * 0.25);
    ctx.bezierCurveTo(-s, s * 0.75, 0, s * 1.1, 0, s * 1.35);
    ctx.bezierCurveTo(0, s * 1.1, s, s * 0.75, s, s * 0.25);
    ctx.bezierCurveTo(s, -s * 0.2, 0, -s * 0.2, 0, s * 0.3);
    ctx.fill();
  }
  function star (ctx, s) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = (Math.PI / 5) * i - Math.PI / 2;
      var rr = i % 2 ? s * 0.45 : s;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  function tick () {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.s; p.t += 0.014; p.x += Math.sin(p.t) * 0.4 * dpr;
      if (p.y < -40 * dpr) { parts[i] = make(); continue; }
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 0.5);
      if (p.k === 0) heart(ctx, p.r);
      else if (p.k === 1) star(ctx, p.r);
      else { ctx.beginPath(); ctx.arc(0, 0, p.r * 0.6, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  resize(); addEventListener('resize', resize);
  var n = innerWidth < 500 ? 20 : 34;
  for (var i = 0; i < n; i++) parts.push(make(Math.random() * H));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tick();
})();

/* ---------- 进度条 / 顶栏 / 底导航 ---------- */
var bar = $('#progressBar'), topbar = $('.topbar');
var navLinks = $$('.bottom-nav a');
var sections = ['top', 'letter', 'album', 'world', 'wish', 'message'].map(function (id) {
  return document.getElementById(id);
}).filter(Boolean);

function onScroll () {
  var h = document.documentElement.scrollHeight - innerHeight;
  var p = h > 0 ? (scrollY / h) * 100 : 0;
  bar.style.width = p + '%';
  topbar.classList.toggle('show', scrollY > innerHeight * 0.55);
  var cur = 'top';
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top <= innerHeight * 0.42) cur = sections[i].id;
  }
  navLinks.forEach(function (a) {
    a.classList.toggle('on', a.getAttribute('data-nav') === cur);
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- 进场动画 ---------- */
var io = new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(function (el) { io.observe(el); });

/* ---------- 信件逐行浮现 ---------- */
var lines = $$('#letterBody .l-line');
var lineIO = new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (!e.isIntersecting) return;
    var items = lines.slice();
    items.forEach(function (l, i) { setTimeout(function () { l.classList.add('on'); }, i * 260); });
    lineIO.disconnect();
  });
}, { threshold: 0.25 });
if (lines.length) lineIO.observe($('#letterBody'));

/* ---------- 翻页相册 ---------- */
var deck = $('#deck'), deckCount = $('#deckCount'), deckDots = $('#deckDots');
var idx = 0, items = [];

PHOTOS.forEach(function (p, i) {
  var item = document.createElement('div');
  item.className = 'deck-item';
  item.innerHTML =
    '<div class="photo-card">' +
      '<div class="face face-front"><img src="assets/photos/' + p.src + '" alt="' + (p.alt || SUBJECT + '照片') + ' ' + (i + 1) + '" loading="lazy" draggable="false"></div>' +
      '<div class="face face-back">' +
        '<span class="back-no">' + String(i + 1).padStart(2, '0') + ' / ' + TOTAL + '</span>' +
        '<p class="back-quote">' + p.text.replace(/\n/g, '<br>') + '</p>' +
        '<span class="back-tap">点一下翻回正面</span>' +
      '</div>' +
    '</div>';
  deck.appendChild(item);
  items.push(item);

  var dot = document.createElement('i');
  dot.addEventListener('click', function () { go(i); });
  deckDots.appendChild(dot);
});

function layout () {
  items.forEach(function (it, i) {
    var o = i - idx, st, op, z;
    if (o === 0) { st = 'translateX(0) scale(1)'; op = 1; z = 20; }
    else if (o > 0 && o <= 3) {
      var s = 1 - o * 0.055;
      st = 'translateX(' + (o * 24) + 'px) translateY(' + (o * 9) + 'px) scale(' + s + ') rotate(' + (o * 1.8) + 'deg)';
      op = 1 - o * 0.2; z = 20 - o;
    } else { st = 'translateX(70px) scale(.86)'; op = 0; z = 0; }
    it.style.setProperty('--stack', st);
    it.style.opacity = op;
    it.style.zIndex = z;
    it.style.pointerEvents = o === 0 ? 'auto' : 'none';
  });
  $$('i', deckDots).forEach(function (d, i) { d.classList.toggle('on', i === idx); });
  deckCount.textContent = String(idx + 1).padStart(2, '0') + ' / ' + TOTAL;
}

function go (n) {
  idx = Math.max(0, Math.min(TOTAL - 1, n));
  var card = $('.photo-card', items[idx]);
  card.style.setProperty('--flip', '0deg');
  layout();
}

$('#prevBtn').addEventListener('click', function () { go(idx - 1); });
$('#nextBtn').addEventListener('click', function () { go(idx + 1); });

/* 拖拽 + 点击翻面 */
(function deckGesture () {
  var startX = 0, startY = 0, dx = 0, moved = false, t0 = 0, active = false;
  var card = null;

  deck.addEventListener('pointerdown', function (e) {
    active = true; moved = false;
    startX = e.clientX; startY = e.clientY; dx = 0; t0 = Date.now();
    card = $('.photo-card', items[idx]);
    deck.setPointerCapture && deck.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', function (e) {
    if (!active) return;
    dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      moved = true;
      items[idx].classList.add('dragging');
      card.style.setProperty('--dragx', dx + 'px');
      card.style.setProperty('--dragr', (dx / 22) + 'deg');
    }
    if (moved) e.preventDefault();
  });
  function end (e) {
    if (!active) return;
    active = false;
    items[idx].classList.remove('dragging');
    card.style.setProperty('--dragx', '0px');
    card.style.setProperty('--dragr', '0deg');
    if (moved && Math.abs(dx) > 55) {
      go(dx < 0 ? idx + 1 : idx - 1);
    } else if (!moved && Date.now() - t0 < 600) {
      var cur = items[idx].querySelector('.photo-card');
      var flipped = cur.style.getPropertyValue('--flip') === '180deg';
      cur.style.setProperty('--flip', flipped ? '0deg' : '180deg');
    }
  }
  deck.addEventListener('pointerup', end);
  deck.addEventListener('pointercancel', end);
  deck.addEventListener('pointerleave', function (e) { if (active && !moved) end(e); });
})();

addEventListener('keydown', function (e) {
  if (e.key === 'ArrowLeft') go(idx - 1);
  if (e.key === 'ArrowRight') go(idx + 1);
});

layout();

/* ---------- 她的世界（分类 + 灯箱） ---------- */
var CATS = { hanfu: '古装', light: '追光', travel: '旅行', soft: '软乎', food: '吃喝' };
var grid = $('#worldGrid');

function renderGrid (cat) {
  grid.innerHTML = '';
  PHOTOS.forEach(function (p, i) {
    if (cat !== 'all' && p.cat !== cat) return;
    var d = document.createElement('div');
    d.className = 'grid-item' + (i % 5 === 0 ? ' tall' : '');
    d.style.animationDelay = (i * 40) + 'ms';
    d.innerHTML = '<img src="assets/photos/' + p.src + '" alt="' + (p.alt || SUBJECT) + '" loading="lazy">' +
      '<div class="grid-cap">' + p.short + '</div>';
    d.addEventListener('click', function () { openLight(p); });
    grid.appendChild(d);
  });
}
renderGrid('all');

$$('#chips .chip').forEach(function (c) {
  c.addEventListener('click', function () {
    $$('#chips .chip').forEach(function (x) { x.classList.remove('on'); });
    c.classList.add('on');
    renderGrid(c.getAttribute('data-cat'));
  });
});

/* 灯箱 */
var lb = document.createElement('div');
lb.className = 'lightbox';
lb.innerHTML = '<div class="lb-inner"><img alt=""><p class="lb-text"></p><button class="lb-close" aria-label="关闭">×</button></div>';
document.body.appendChild(lb);
function openLight (p) {
  $('img', lb).src = 'assets/photos/' + p.src;
  $('.lb-text', lb).innerHTML = p.text.replace(/\n/g, '<br>');
  lb.classList.add('on');
}
lb.addEventListener('click', function (e) {
  if (e.target === lb || e.target.classList.contains('lb-close')) lb.classList.remove('on');
});

/* ---------- 许愿墙 / 留言（本地保存） ---------- */
var WISH_KEY = 'pg_w_tpl-newyear', MSG_KEY = 'pg_m_tpl-newyear';

var SEED_WISH = [{"text": "新的一年，先去看一次海。", "name": "朋友"}, {"text": "涨薪成功，去更远的地方。", "name": ""}, {"text": "少熬夜，少内耗。", "name": "朋友"}, {"text": "把想去的地方，一年内走完一半。", "name": ""}, {"text": "愿你所求皆如愿，所行化坦途。", "name": "朋友"}];
var SEED_MSG = [{"text": "小满，新年快乐。\n这一年从头到尾我都看着呢，你做得已经很好了。", "name": "朋友"}];

function load (key, seed) {
  try {
    var raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return seed.slice();
}
function save (key, arr) {
  try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {}
}

var wishes = load(WISH_KEY, SEED_WISH);
var msgs = load(MSG_KEY, SEED_MSG);

function stamp () {
  var d = new Date();
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
function renderWishes () {
  var wall = $('#wishWall');
  if (!wishes.length) { wall.innerHTML = '<p class="empty">' + "还没有人许愿。<br>第一个，写下新一年你想先实现的事吧。" + '</p>'; return; }
  wall.innerHTML = '';
  wishes.forEach(function (w, i) {
    var d = document.createElement('div');
    d.className = 'wish-card';
    d.style.animationDelay = (i * 60) + 'ms';
    d.innerHTML = '<button class="del" aria-label="删除">×</button><p></p><div class="who"></div>';
    $('p', d).textContent = w.text;
    $('.who', d).textContent = (w.name ? w.name + ' · ' : '') + (w.date || stamp());
    $('.del', d).addEventListener('click', function () {
      wishes.splice(i, 1); save(WISH_KEY, wishes); renderWishes();
    });
    wall.appendChild(d);
  });
}
function renderMsgs () {
  var wall = $('#msgWall');
  if (!msgs.length) { wall.innerHTML = '<p class="empty">' + "信箱还空着。" + '</p>'; return; }
  wall.innerHTML = '';
  msgs.forEach(function (m, i) {
    var d = document.createElement('div');
    d.className = 'msg-card';
    d.style.animationDelay = (i * 60) + 'ms';
    d.innerHTML = '<button class="del" aria-label="删除">×</button><p></p><div class="who"></div>';
    $('p', d).textContent = m.text;
    $('.who', d).textContent = (m.name ? m.name + ' · ' : '') + (m.date || stamp());
    $('.del', d).addEventListener('click', function () {
      msgs.splice(i, 1); save(MSG_KEY, msgs); renderMsgs();
    });
    wall.appendChild(d);
  });
}
renderWishes(); renderMsgs();

$('#wishBtn').addEventListener('click', function () {
  var t = $('#wishInput').value.trim();
  if (!t) { $('#wishInput').focus(); return; }
  wishes.unshift({ text: t, name: $('#wishName').value.trim(), date: stamp() });
  save(WISH_KEY, wishes); renderWishes();
  $('#wishInput').value = ''; $('#wishName').value = '';
  burst();
});
$('#msgBtn').addEventListener('click', function () {
  var t = $('#msgInput').value.trim();
  if (!t) { $('#msgInput').focus(); return; }
  msgs.unshift({ text: t, name: '', date: stamp() });
  save(MSG_KEY, msgs); renderMsgs();
  $('#msgInput').value = '';
  burst();
});
$('#copyBtn').addEventListener('click', function () {
  var t = $('#msgInput').value.trim();
  if (!t) { $('#msgInput').focus(); return; }
  var btn = this;
  var done = function () {
    btn.textContent = '已复制 ✓';
    setTimeout(function () { btn.textContent = '复制这段话'; }, 1800);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(done, done);
  } else {
    var ta = $('#msgInput'); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    done();
  }
});
$$('#wishInput,#wishName,#msgInput').forEach(function (el) {
  el.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && el.tagName === 'INPUT') e.preventDefault();
  });
});

/* ---------- 礼花 ---------- */
var COLORS_C = ['#FF7C9C', '#FFD79A', '#C3AEF5', '#9ED9C4', '#FFB6C9', '#FFFFFF'];
function burst (n) {
  var layer = $('#confettiLayer');
  n = n || 42;
  var w = layer.offsetWidth || innerWidth;
  for (var i = 0; i < n; i++) {
    var c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + '%';
    c.style.top = (Math.random() * 40) + '%';
    c.style.background = COLORS_C[(Math.random() * COLORS_C.length) | 0];
    c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
    c.style.animationDelay = (Math.random() * 0.5) + 's';
    if (Math.random() > 0.55) c.style.borderRadius = '50%';
    layer.appendChild(c);
    (function (el) { setTimeout(function () { el.remove(); }, 4200); })(c);
  }
}

/* ---------- 吹蜡烛 ---------- */
var candle = $('#heroCandle'), blew = false;
if (candle) candle.addEventListener('click', function () {
  if (blew) return;
  blew = true;
  candle.classList.add('out');
  $('#cakeTip').textContent = FEATURE_DONE;
  $('#cakeTip').style.animation = 'none';
  burst(60);
  setTimeout(function () { burst(30); }, 500);
  if (FEATURE_TYPE === 'countdown') startCd();
});

function startCd () {
  var el = $('#cdNum'); if (!el) return;
  var n = 3;
  el.textContent = String(n);
  var t = setInterval(function () {
    n--;
    if (n > 0) { el.textContent = String(n); }
    else { clearInterval(t); el.textContent = '🎆'; burst(90); }
  }, 900);
}

/* ---------- 结尾按钮 ---------- */
$('#replayBtn').addEventListener('click', function () {
  burst(70);
  scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(function () { go(0); }, 700);
});

/* ---------- 主题切换 ---------- */
var THEMES = ['cream', 'mint', 'night'];
var tIdx = 0;
try {
  var saved = localStorage.getItem('pg_theme_tpl-newyear');
  if (saved) tIdx = Math.max(0, THEMES.indexOf(saved));
} catch (e) {}
function applyTheme () {
  document.body.setAttribute('data-theme', THEMES[tIdx]);
  try { localStorage.setItem('pg_theme_tpl-newyear', THEMES[tIdx]); } catch (e) {}
}
applyTheme();
$('#themeBtn').addEventListener('click', function () {
  tIdx = (tIdx + 1) % THEMES.length;
  applyTheme();
});

/* ---------- 生日歌（WebAudio 合成） ---------- */
var audioCtx = null, playing = false, musicBtn = $('#musicBtn');
var MELODY = [
  ['G4', .5], ['G4', .5], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
  ['G4', .5], ['G4', .5], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', .5], ['G4', .5], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 2],
  ['F5', .5], ['F5', .5], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]
];
var FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
  B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
};
function note (freq, when, dur) {
  var o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.26, when + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, when + dur * 0.92);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(when); o.stop(when + dur);
}
function playSong () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  var beat = 0.42, t = audioCtx.currentTime + 0.1;
  for (var i = 0; i < MELODY.length; i++) {
    var n = MELODY[i][0], b = MELODY[i][1];
    note(FREQ[n], t, b * beat);
    t += b * beat;
  }
}
musicBtn.addEventListener('click', function () {
  if (playing) { playing = false; musicBtn.classList.remove('on'); musicBtn.textContent = '🎵'; return; }
  playing = true;
  musicBtn.classList.add('on'); musicBtn.textContent = '🎶';
  playSong();
  setTimeout(function () {
    if (playing) { playing = false; musicBtn.classList.remove('on'); musicBtn.textContent = '🎵'; }
  }, MELODY.reduce(function (a, x) { return a + x[1]; }, 0) * 420 + 800);
});

/* ---------- 结尾进场放礼花 ---------- */
var endIO = new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { burst(34); endIO.disconnect(); } });
}, { threshold: 0.5 });
endIO.observe($('#end'));

/* ---------- 背景替换（模板的核心可玩点） ---------- */
(function bgSwitch () {
  var layer = $('#bgLayer'), btn = $('#bgBtn'), panel = $('#skinPanel'), wrap = $('#skinBgs');
  if (!layer) return;
  var list = BACKGROUNDS || [];
  if (typeof list === 'string') { try { list = JSON.parse(list); } catch (e) { list = []; } }  /* BACKGROUNDS 曾被写成字符串，list.forEach 直接抛错，背景切换整个是死的 */
  var idx = 0;
  try { var s = localStorage.getItem('pg_bg_tpl-newyear'); if (s !== null) idx = s | 0; } catch (e) {}
  if (!list.length) { if (btn) btn.style.display = 'none'; return; }

  function apply (i) {
    idx = ((i % list.length) + list.length) % list.length;
    layer.style.backgroundImage = "url('" + list[idx].src + "')";
    layer.classList.add('on');   /* 不加 on，背景层永远透明 —— 换了等于没换 */
    layer.classList.add('on');   /* 真凶：不加 on，背景层永远透明 —— 换了等于没换 */
    document.body.setAttribute('data-bg', idx);
    try { localStorage.setItem('pg_bg_tpl-newyear', idx); } catch (e) {}
    if (wrap) {
      $$('.bg-chip', wrap).forEach(function (el, k) { el.classList.toggle('on', k === idx); });
    }
  }

  if (wrap) {
    list.forEach(function (b, i) {
      var c = document.createElement('button');
      c.className = 'bg-chip' + (i === idx ? ' on' : '');
      c.innerHTML = '<span class="bg-thumb" style="background-image:url(\'' + b.src + '\')"></span>' +
                    '<span class="bg-chip-label">' + (b.label || ('背景 ' + (i + 1))) + '</span>';
      c.addEventListener('click', function () { apply(i); });
      wrap.appendChild(c);
    });
  }
  apply(idx);

  /* ---------- 用自己的照片当背景（真·可替换） ---------- */
  var BGKEY = 'pg_bg_tpl-newyear';
  function setCustomBg (dataUrl) {
    layer.style.backgroundImage = "url('" + dataUrl + "')";
    layer.classList.add('on');
    document.body.setAttribute('data-bg', 'custom');
    $$('.bg-chip', wrap).forEach(function (el) { el.classList.remove('on'); });
    var up = wrap.querySelector('.bg-chip-up'); if (up) up.classList.add('on');
  }
  function pushCustomChip () {
    var up = document.createElement('button');
    up.className = 'bg-chip bg-chip-up' + (document.body.getAttribute('data-bg') === 'custom' ? ' on' : '');
    up.innerHTML = '<span class="bg-thumb bg-thumb-up">＋</span>' +
                  '<span class="bg-chip-label">用我自己的照片</span>';
    up.addEventListener('click', function () {
      var f = document.createElement('input');
      f.type = 'file'; f.accept = 'image/*';
      f.onchange = function () {
        var file = f.files && f.files[0]; if (!file) return;
        var fr = new FileReader();
        fr.onload = function () {
          var img = new Image();
          img.onload = function () {
            var W = 1080, H = 1920;
            var c = document.createElement('canvas');
            var s = Math.max(W / img.width, H / img.height);
            c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
            var g = c.getContext('2d');
            g.fillStyle = '#f6efe9'; g.fillRect(0, 0, c.width, c.height);
            g.drawImage(img, (c.width - W) / 2, (c.height - H) / 2, W, H);
            var data = '';
            try { data = c.toDataURL('image/jpeg', 0.82); } catch (e) { return; }
            try { localStorage.setItem('pg_bgup_' + BGKEY, data); } catch (e) {}
            setCustomBg(data);
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(file);
      };
      f.click();
    });
    wrap.appendChild(up);
  }
  if (wrap) pushCustomChip();
  try {
    var savedUp = localStorage.getItem('pg_bgup_' + BGKEY);
    if (savedUp) setCustomBg(savedUp);
  } catch (e) {}

  if (btn && panel) {
    btn.addEventListener('click', function () { panel.hidden = !panel.hidden; });
  }
  var close = $('#skinClose');
  if (close && panel) close.addEventListener('click', function () { panel.hidden = true; });
})();

})();
