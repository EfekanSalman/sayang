/*
  kazi.js — Kazı Kazan sürprizleri
  Altın folyoyu kazıyınca altındaki not görünür. Açılanlar cihazda saklanır.
*/
(function () {
  'use strict';

  var t = window.istT;
  var grid = document.getElementById('scratch-grid');
  if (!grid) return;

  var NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  var TOTAL = NUMERALS.length;
  var WORD = { tr: 'kazı', id: 'gosok', en: 'scratch' };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lang() { try { return localStorage.getItem('lang') || 'id'; } catch (e) { return 'id'; } }

  /* ───── gold dust and celebration (one overlay canvas) ───── */
  var fx = null, fg = null, bits = [], raf = null;
  function ensureFx() {
    if (fx) return;
    fx = document.createElement('canvas');
    fx.className = 'kz-fx';
    fx.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fx);
    fg = fx.getContext('2d');
  }
  function add(x, y, vx, vy, size, life, color) {
    if (bits.length > 500) return;
    bits.push({ x: x, y: y, vx: vx, vy: vy, s: size, life: life, age: 0, rot: Math.random() * 6, c: color });
  }
  var GOLD = ['#fff1d0', '#ffd27a', '#e9a84e', '#ff9d86', '#c9953f'];
  function gold() { return GOLD[Math.floor(Math.random() * GOLD.length)]; }
  function run() {
    if (raf) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = window.innerWidth, h = window.innerHeight;
    fx.width = w * dpr; fx.height = h * dpr;
    var last = performance.now();
    (function step(now) {
      var dt = Math.min(0.04, (now - last) / 1000); last = now;
      fg.setTransform(dpr, 0, 0, dpr, 0, 0);
      fg.clearRect(0, 0, w, h);
      bits = bits.filter(function (b) {
        b.age += dt;
        if (b.age < 0) return true;
        b.vy += 420 * dt; b.vx *= 0.985; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 7;
        if (b.age > b.life || b.y > h + 20) return false;
        fg.globalAlpha = Math.min(1, (b.life - b.age) * 2);
        fg.fillStyle = b.c;
        fg.save(); fg.translate(b.x, b.y); fg.rotate(b.rot);
        fg.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.abs(Math.cos(b.rot)) + 1);
        fg.restore();
        return true;
      });
      raf = bits.length ? requestAnimationFrame(step) : null;
    })(last);
  }
  function dust(x, y) {
    if (reduce) return;
    ensureFx();
    for (var i = 0; i < 2; i++) add(x, y, (Math.random() - 0.5) * 140, -20 - Math.random() * 90, 2 + Math.random() * 3.500, 0.7 + Math.random() * 0.6, gold());
    run();
  }
  var revealedSet = (function () { try { return JSON.parse(localStorage.getItem('ist_scratch')) || []; } catch (e) { return []; } })();
  var cards = [];

  function persist() { try { localStorage.setItem('ist_scratch', JSON.stringify(revealedSet)); } catch (e) { /* sessiz */ } }

  function counter() {
    var el = document.getElementById('scratch-count');
    el.textContent = revealedSet.length >= TOTAL ? t('ist.scratch.allDone') : t('ist.scratch.done', { n: revealedSet.length, total: TOTAL });
    var dots = document.querySelector('.kz-dots');
    if (!dots) {
      dots = document.createElement('span');
      dots.className = 'kz-dots';
      dots.setAttribute('aria-hidden', 'true');
      el.parentNode.insertBefore(dots, el);
      dots.innerHTML = new Array(TOTAL + 1).join('<i></i>');
    }
    for (var i = 0; i < TOTAL; i++) dots.children[i].className = i < revealedSet.length ? 'on' : '';
  }

  function paintFoil(c, index) {
    var w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true });
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    var gr = g.createLinearGradient(0, 0, w, h);
    [[0, '#8a5a24'], [0.16, '#d9a452'], [0.3, '#fbe6ae'], [0.42, '#c98f40'], [0.58, '#f3d28a'], [0.7, '#fff0c8'], [0.82, '#c58a3c'], [1, '#7d4f20']]
      .forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    /* brushed metal and grain */
    var i, x, y;
    for (i = 0; i < h; i += 2) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,248,220,' + Math.random() * 0.13 + ')' : 'rgba(90,50,10,' + Math.random() * 0.11 + ')';
      g.fillRect(0, i, w, 1);
    }
    for (i = 0; i < w * h / 260; i++) {
      x = Math.random() * w; y = Math.random() * h;
      g.fillStyle = Math.random() < 0.6 ? 'rgba(255,252,235,.55)' : 'rgba(95,55,15,.35)';
      g.fillRect(x, y, 1.500, 1.500);
    }
    /* engraved rosette */
    var cx = w / 2, cy = h * 0.43, r = w * 0.3;
    g.lineWidth = Math.max(1, w / 300);
    [['rgba(255,248,220,.7)', 1.500], ['rgba(105,62,18,.55)', 0]].forEach(function (pass) {
      g.strokeStyle = pass[0];
      g.save(); g.translate(cx, cy + pass[1]);
      for (var k = 0; k < 16; k++) {
        g.rotate(Math.PI / 8);
        g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.2, r * 0.55, 0, 0, Math.PI * 2); g.stroke();
      }
      g.beginPath(); g.arc(0, 0, r * 1.2, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(0, 0, r * 1.28, 0, Math.PI * 2); g.stroke();
      g.restore();
    });
    /* frame, numeral and word */
    var m = w * 0.055;
    g.strokeStyle = 'rgba(105,62,18,.55)';
    g.strokeRect(m, m, w - m * 2, h - m * 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(85,48,10,.8)';
    g.font = 'italic 300 ' + Math.round(w * 0.085) + 'px Fraunces, Georgia, serif';
    g.fillText(NUMERALS[index], cx, m + w * 0.09);
    g.font = 'italic 300 ' + Math.round(w * 0.17) + 'px Fraunces, Georgia, serif';
    g.fillText(WORD[lang()] || WORD.id, cx, h - m - w * 0.14);
  }

  function build() {
    grid.innerHTML = '';
    cards = [];
    for (var i = 0; i < TOTAL; i++) {
      var id = 'c' + (i + 1);
      var el = document.createElement('div');
      el.className = 'scratch-card' + (revealedSet.indexOf(id) > -1 ? ' revealed' : '');
      el.style.setProperty('--i', i);
      el.innerHTML = '<div class="sc-under"><span class="sc-num" aria-hidden="true">' + NUMERALS[i] + '</span>' +
        '<p data-i18n="ist.scratch.' + id + '"></p></div>' +
        '<canvas class="sc-foil" tabindex="0" role="button" aria-label="' + (i + 1) + ' / ' + TOTAL + '"></canvas>';
      grid.appendChild(el);
      cards.push({ id: id, index: i, el: el, canvas: el.querySelector('canvas'), done: revealedSet.indexOf(id) > -1, touched: false });
    }
    if (typeof updateContent === 'function') updateContent();
    cards.forEach(setup);
    counter();
  }

  function setup(card) {
    var c = card.canvas;
    var cssW = 0, cssH = 0;
    function size(force) {
      /* offset sizes ignore transforms (hover lift, entrance animation) */
      var w = card.el.offsetWidth, h = card.el.offsetHeight;
      // mobilde adres çubuğu kayarken "resize" tetiklenir; boyut aynıysa kazılmış folyoyu silme
      if (force !== true && Math.abs(w - cssW) < 2 && Math.abs(h - cssH) < 2) return;
      if (w < 1 || h < 1) return;
      cssW = w; cssH = h;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
      if (!card.done) paintFoil(c, card.index);
    }
    size(true);
    card.resize = size;
    card.repaint = function () { if (!card.done && !card.touched) paintFoil(c, card.index); };

    var drawing = false, lx = 0, ly = 0, moves = 0;
    function pt(e) {
      var r = c.getBoundingClientRect();
      return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height];
    }
    function stroke(x, y) {
      var g = c.getContext('2d', { willReadFrequently: true });
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = Math.max(26, c.width / 6);
      g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y); g.stroke();
      lx = x; ly = y;
    }
    c.addEventListener('pointerdown', function (e) {
      if (card.done) return;
      e.preventDefault();
      drawing = true;
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* sessiz */ }
      card.touched = true;
      card.el.classList.add('touched');
      var p = pt(e); lx = p[0]; ly = p[1];
      dust(e.clientX, e.clientY);
      stroke(lx + 0.01, ly);
    });
    c.addEventListener('pointermove', function (e) {
      if (!drawing || card.done) return;
      var p = pt(e);
      stroke(p[0], p[1]);
      dust(e.clientX, e.clientY);
      if (++moves % 10 === 0) check();
    });
    function end() { if (drawing) { drawing = false; check(); } }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('lostpointercapture', end);
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(card); }
    });

    function check() {
      if (card.done) return;
      var g = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height;
      var data = g.getImageData(0, 0, w, h).data, total = 0, clear = 0;
      for (var y = 0; y < h; y += 8) {
        for (var x = 0; x < w; x += 8) { total++; if (data[(y * w + x) * 4 + 3] < 40) clear++; }
      }
      if (clear / total > 0.42) reveal(card);
    }
  }

  function reveal(card) {
    if (card.done && card.el.classList.contains('revealed')) return;
    card.done = true;
    card.el.classList.add('revealed');
    if (revealedSet.indexOf(card.id) === -1) { revealedSet.push(card.id); persist(); }
    counter();
    burst(card.el);
  }

  function burst(el) {
    if (reduce) return;
    el.classList.add('just');
    ensureFx();
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, i;
    for (i = 0; i < 90; i++) {
      var a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 320;
      add(cx, cy, Math.cos(a) * v, Math.sin(a) * v - 180, 4 + Math.random() * 6, 0.9 + Math.random() * 0.9, gold());
    }
    if (revealedSet.length >= TOTAL) {                 // the last one: gold rain
      for (i = 0; i < 320; i++) {
        add(Math.random() * window.innerWidth, -20, (Math.random() - 0.5) * 80, 20 + Math.random() * 120, 4 + Math.random() * 7, 4, gold());
        bits[bits.length - 1] && (bits[bits.length - 1].age = -Math.random() * 1.500);
      }
    }
    run();
  }

  document.getElementById('scratch-reset').addEventListener('click', function () {
    revealedSet = [];
    persist();
    build();
  });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { cards.forEach(function (c) { if (!c.done && c.resize) c.resize(); }); }, 200);
  });
  document.addEventListener('langchange', function () {
    counter();
    cards.forEach(function (c) { c.repaint(); });
  });

  build();
  if (document.fonts && document.fonts.load) {
    document.fonts.load('italic 300 40px Fraunces').then(function () { cards.forEach(function (c) { c.repaint(); }); }, function () {});
  }
})();
