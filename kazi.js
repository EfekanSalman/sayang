/*
  kazi.js — Kazı Kazan sürprizleri
  Altın folyoyu kazıyınca altındaki not görünür. Açılanlar cihazda saklanır.
*/
(function () {
  'use strict';

  var t = window.istT;
  var grid = document.getElementById('scratch-grid');
  if (!grid) return;

  var ICONS = ['🤗', '🌇', '🥯', '🍦', '🎵', '🤝', '☕', '🌷'];
  var TOTAL = ICONS.length;
  var revealedSet = (function () { try { return JSON.parse(localStorage.getItem('ist_scratch')) || []; } catch (e) { return []; } })();
  var cards = [];

  function persist() { try { localStorage.setItem('ist_scratch', JSON.stringify(revealedSet)); } catch (e) { /* sessiz */ } }

  function counter() {
    var el = document.getElementById('scratch-count');
    el.textContent = revealedSet.length >= TOTAL ? t('ist.scratch.allDone') : t('ist.scratch.done', { n: revealedSet.length, total: TOTAL });
  }

  function paintFoil(c) {
    var w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true });
    g.globalCompositeOperation = 'source-over';
    var gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#c9953f'); gr.addColorStop(0.35, '#f6dca0'); gr.addColorStop(0.6, '#e2b45e'); gr.addColorStop(1, '#b9822f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // ince çizgi dokusu
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1;
    for (var x = -h; x < w; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
    // İznik yıldızı
    g.strokeStyle = 'rgba(120,70,20,.32)'; g.lineWidth = 1.5;
    var cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.2;
    g.save(); g.translate(cx, cy);
    for (var k = 0; k < 2; k++) { g.rotate(Math.PI / 4); g.strokeRect(-r, -r, r * 2, r * 2); }
    g.beginPath(); g.arc(0, 0, r * 0.35, 0, Math.PI * 2); g.stroke();
    g.restore();
    g.fillStyle = 'rgba(90,50,10,.75)';
    g.font = '800 ' + Math.max(12, Math.round(w / 15)) + 'px Nunito, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('✦  ?  ✦', cx, h - Math.max(18, h * 0.14));
  }

  function build() {
    grid.innerHTML = '';
    cards = [];
    for (var i = 0; i < TOTAL; i++) {
      var id = 'c' + (i + 1);
      var el = document.createElement('div');
      el.className = 'scratch-card' + (revealedSet.indexOf(id) > -1 ? ' revealed' : '');
      el.innerHTML = '<div class="sc-under"><span class="sc-ico">' + ICONS[i] + '</span>' +
        '<p data-i18n="ist.scratch.' + id + '"></p></div>' +
        '<canvas class="sc-foil" tabindex="0" role="button" aria-label="' + (i + 1) + ' / ' + TOTAL + '"></canvas>';
      grid.appendChild(el);
      cards.push({ id: id, el: el, canvas: el.querySelector('canvas'), done: revealedSet.indexOf(id) > -1 });
    }
    if (typeof updateContent === 'function') updateContent();
    cards.forEach(setup);
    counter();
  }

  function setup(card) {
    var c = card.canvas;
    var cssW = 0, cssH = 0;
    function size(force) {
      var r = card.el.getBoundingClientRect();
      // mobilde adres çubuğu kayarken "resize" tetiklenir; boyut aynıysa kazılmış folyoyu silme
      if (force !== true && Math.abs(r.width - cssW) < 2 && Math.abs(r.height - cssH) < 2) return;
      if (r.width < 1 || r.height < 1) return;
      cssW = r.width; cssH = r.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
      if (!card.done) paintFoil(c);
    }
    size(true);
    card.resize = size;

    var drawing = false, lx = 0, ly = 0, moves = 0;
    function pt(e) {
      var r = c.getBoundingClientRect();
      return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height];
    }
    function stroke(x, y) {
      var g = c.getContext('2d', { willReadFrequently: true });
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = Math.max(26, c.width / 7);
      g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y); g.stroke();
      lx = x; ly = y;
    }
    c.addEventListener('pointerdown', function (e) {
      if (card.done) return;
      e.preventDefault();
      drawing = true;
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* sessiz */ }
      var p = pt(e); lx = p[0]; ly = p[1];
      stroke(lx + 0.01, ly);
    });
    c.addEventListener('pointermove', function (e) {
      if (!drawing || card.done) return;
      var p = pt(e);
      stroke(p[0], p[1]);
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
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !el.animate) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 9; i++) {
      var h = document.createElement('span');
      h.textContent = ['💗', '🌷', '✨', '💕'][i % 4];
      h.style.cssText = 'position:fixed;left:' + cx + 'px;top:' + cy + 'px;z-index:300;pointer-events:none;font-size:' + (14 + Math.random() * 12) + 'px';
      document.body.appendChild(h);
      var dx = (Math.random() - 0.5) * 220, dy = -50 - Math.random() * 130;
      h.animate(
        [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
         { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.5)', opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }
      ).onfinish = (function (n) { return function () { n.remove(); }; })(h);
    }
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
  document.addEventListener('langchange', counter);

  build();
})();
