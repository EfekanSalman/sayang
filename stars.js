/*
  stars.js — Yıldızları Birleştir
  Parlayan sıradaki yıldıza dokunarak takımyıldızı tamamlarsın; her şeklin içinde bir mesaj saklı.
*/
(function () {
  'use strict';

  var cv = document.getElementById('stars-canvas');
  if (!cv) return;
  var g = cv.getContext('2d');
  var W = 800, H = 520;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  cv.tabIndex = 0;
  var t = window.istT;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function L() { return (typeof currentLang !== 'undefined') ? currentLang : (localStorage.getItem('lang') || 'id'); }
  function X(tr, id, en) { return { tr: tr, id: id, en: en }; }
  function pick(o) { return o[L()] || o.id; }

  function heart() {
    var pts = [], n = 12;
    for (var i = 0; i < n; i++) {
      var a = Math.PI - 2 * Math.PI * i / n;
      var x = 16 * Math.pow(Math.sin(a), 3);
      var y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      pts.push([0.5 + x / 16 * 0.24, 0.5 - y / 17 * 0.3]);
    }
    return pts;
  }

  var SETS = [
    { id: 'heart', closed: true, name: X('Kalp', 'Hati', 'Heart'), pts: heart(),
      msg: X('Gökyüzünün en parlak yıldızları bile senin gülüşünün yanında sönük kalır.',
        'Bintang paling terang pun redup di samping senyummu.',
        'Even the brightest stars grow dim beside your smile.') },
    { id: 'galata', closed: false, name: X('Galata Kulesi', 'Menara Galata', 'Galata Tower'),
      pts: [[0.40, 0.90], [0.43, 0.48], [0.36, 0.46], [0.36, 0.40], [0.40, 0.38], [0.50, 0.12], [0.60, 0.38], [0.64, 0.40], [0.64, 0.46], [0.57, 0.48], [0.60, 0.90]],
      msg: X('Bir gün bu kulenin tepesinden birlikte gün batımını izleyeceğiz.',
        'Suatu hari kita akan menonton senja bersama dari puncak menara ini.',
        'One day we\'ll watch the sunset together from the top of this tower.') },
    { id: 'tulip', closed: false, name: X('Lale', 'Tulip', 'Tulip'),
      pts: [[0.50, 0.90], [0.50, 0.58], [0.36, 0.52], [0.33, 0.34], [0.42, 0.42], [0.50, 0.24], [0.58, 0.42], [0.67, 0.34], [0.64, 0.52]],
      msg: X('Her bahar bir lale açar; her açışında sana ait bir yanım yeniden çiçek verir.',
        'Setiap musim semi tulip mekar; setiap kali mekar, bagian dariku yang milikmu ikut berbunga.',
        'Every spring a tulip blooms, and each time it does, a part of me that belongs to you blooms again.') },
    { id: 'ferry', closed: true, name: X('Vapur', 'Feri', 'Ferry'),
      pts: [[0.18, 0.60], [0.28, 0.76], [0.72, 0.76], [0.82, 0.60], [0.68, 0.60], [0.64, 0.48], [0.54, 0.48], [0.54, 0.34], [0.46, 0.34], [0.46, 0.48], [0.36, 0.48], [0.32, 0.60]],
      msg: X('Seninle hiçbir yere varmasam da olur; yeter ki aynı vapurda olalım.',
        'Aku tak perlu sampai ke mana pun, asal kita ada di feri yang sama.',
        'I don\'t need to arrive anywhere, as long as we\'re on the same ferry.') },
    { id: 'two', closed: false, name: X('İki Yıldız', 'Dua Bintang', 'Two Stars'), labels: true,
      pts: [[0.86, 0.66], [0.74, 0.46], [0.60, 0.34], [0.46, 0.30], [0.31, 0.34], [0.14, 0.44]],
      msg: X('Makassar\'da bir yıldız, İstanbul\'da bir yıldız. Aralarındaki çizgiye "biz" diyorum.',
        'Satu bintang di Makassar, satu bintang di Istanbul. Garis di antara keduanya kunamai "kita".',
        'One star in Makassar, one in Istanbul. I call the line between them "us".') }
  ];

  var done = (function () { try { return JSON.parse(localStorage.getItem('ist_stars_done')) || []; } catch (e) { return []; } })();
  var cur = 0, step = 1;          // step: bağlanmış yıldız sayısı (ilk yıldız zaten seçili)
  var shake = null, burst = [], bg = [], raf = null, tm = 0, visible = true;

  var r = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; })(11);
  for (var i = 0; i < 90; i++) bg.push([r() * W, r() * H, r() * 1.4 + 0.4, r() * 6]);

  var tabsEl = document.getElementById('stars-tabs');
  var msgEl = document.getElementById('stars-msg');
  var progEl = document.getElementById('stars-progress');

  function save() { try { localStorage.setItem('ist_stars_done', JSON.stringify(done)); } catch (e) { /* sessiz */ } }

  function renderTabs() {
    tabsEl.innerHTML = '';
    SETS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'star-chip' + (i === cur ? ' active' : '') + (done.indexOf(s.id) > -1 ? ' done' : '');
      b.textContent = (done.indexOf(s.id) > -1 ? '✦ ' : '') + pick(s.name);
      b.addEventListener('click', function () { select(i); });
      tabsEl.appendChild(b);
    });
    progEl.textContent = t('ist.play.stars.progress', { n: done.length, total: SETS.length });
  }

  function select(i) {
    cur = i;
    var s = SETS[i];
    step = done.indexOf(s.id) > -1 ? s.pts.length : 1;
    burst = [];
    renderMsg();
    renderTabs();
  }

  function renderMsg() {
    var s = SETS[cur];
    var complete = step >= s.pts.length;
    msgEl.textContent = complete ? pick(s.msg) : t('ist.play.stars.hint');
    cv.setAttribute('aria-label', pick(s.name));
    msgEl.classList.toggle('done', complete);
  }

  function P(s, i) { return [s.pts[i][0] * W, s.pts[i][1] * H]; }

  function complete() {
    var s = SETS[cur];
    if (done.indexOf(s.id) === -1) { done.push(s.id); save(); }
    if (!reduce) {
      for (var k = 0; k < 28; k++) {
        var p = P(s, Math.floor(Math.random() * s.pts.length));
        burst.push({ x: p[0], y: p[1], vx: (Math.random() - 0.5) * 2.2, vy: -Math.random() * 2 - 0.4, life: 1, e: ['💗', '✦', '✨'][k % 3] });
      }
    }
    renderMsg();
    renderTabs();
  }

  function pointer(e) {
    var rect = cv.getBoundingClientRect();
    return [(e.clientX - rect.left) * W / rect.width, (e.clientY - rect.top) * H / rect.height];
  }

  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var s = SETS[cur];
    if (step >= s.pts.length) { replay(); return; }
    // küçük ekranda tuval küçüldüğü için dokunma payını ekran pikseline göre büyüt
    var scale = W / cv.getBoundingClientRect().width;
    var p = pointer(e), hit = -1, best = Math.max(34, 26 * scale);
    s.pts.forEach(function (q, i) {
      var d = Math.hypot(q[0] * W - p[0], q[1] * H - p[1]);
      if (d < best) { best = d; hit = i; }
    });
    if (hit === step) {
      step++;
      if (step >= s.pts.length) complete(); else renderMsg();
    } else if (hit > -1 && hit >= step) {
      shake = { i: hit, t: 0.35 };
    }
  });

  function advance() {
    var s = SETS[cur];
    if (step >= s.pts.length) { replay(); return; }
    step++;
    if (step >= s.pts.length) complete(); else renderMsg();
  }

  function replay() {
    step = 1; burst = []; renderMsg();
  }

  // klavye: Enter / Boşluk sıradaki yıldızı bağlar
  cv.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
  });

  function draw(dt) {
    tm += dt;
    var s = SETS[cur];
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#07041a'); sky.addColorStop(0.6, '#1a0f3d'); sky.addColorStop(1, '#43195c');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);

    bg.forEach(function (b) {
      g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(tm * 0.9 + b[3]));
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(b[0], b[1], b[2], 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1;

    var isDone = step >= s.pts.length;

    // çizgiler
    if (step > 1) {
      g.save();
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = isDone ? 'rgba(255,214,140,.95)' : 'rgba(255,214,140,.7)';
      g.shadowColor = '#f6c177'; g.shadowBlur = isDone ? 20 : 10;
      g.lineWidth = isDone ? 3 : 2.2;
      g.beginPath();
      for (var i = 0; i < step; i++) { var p = P(s, i); if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); }
      if (isDone && s.closed) {
        g.closePath();
        g.fillStyle = 'rgba(255,143,163,.14)';
        g.fill();
      }
      g.stroke();
      g.restore();
    }

    // yıldızlar
    s.pts.forEach(function (q, i) {
      var x = q[0] * W, y = q[1] * H;
      var connected = i < step;
      var isNext = i === step && !isDone;
      if (shake && shake.i === i) x += Math.sin(tm * 60) * 4;
      var pulse = isNext ? 1 + 0.35 * Math.sin(tm * 5) : 1;
      var rad = (connected ? 6 : 4.5) * pulse;

      g.save();
      g.shadowColor = connected ? '#ffd68c' : (isNext ? '#ff8fa3' : '#9aa3ff');
      g.shadowBlur = connected ? 18 : (isNext ? 22 : 8);
      g.fillStyle = connected ? '#fff3d0' : (isNext ? '#ffb3c1' : '#cfd6ff');
      g.beginPath();
      // dört köşeli parıltı
      for (var k = 0; k < 8; k++) {
        var rr = k % 2 === 0 ? rad * 1.9 : rad * 0.6;
        var a = Math.PI / 4 * k - Math.PI / 2;
        var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
      g.restore();

      if (isNext) {
        g.strokeStyle = 'rgba(255,179,193,' + (0.5 + 0.4 * Math.sin(tm * 5)) + ')';
        g.lineWidth = 1.5;
        g.beginPath(); g.arc(x, y, 18 + 4 * Math.sin(tm * 5), 0, Math.PI * 2); g.stroke();
      }
    });

    // iki yıldız etiketleri
    if (s.labels) {
      g.font = '800 15px Nunito, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,230,190,.9)';
      var a0 = P(s, 0), a1 = P(s, s.pts.length - 1);
      g.fillText(t('ist.play.stars.palu'), a0[0], a0[1] + 34);
      g.fillText(t('ist.play.stars.istanbul'), a1[0], a1[1] + 34);
    }

    // parçacıklar
    g.font = '18px sans-serif'; g.textAlign = 'center';
    burst.forEach(function (b) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.01; b.life -= dt * 0.55;
      g.globalAlpha = Math.max(0, b.life);
      g.fillText(b.e, b.x, b.y);
    });
    g.globalAlpha = 1;
    burst = burst.filter(function (b) { return b.life > 0; });

    if (shake) { shake.t -= dt; if (shake.t <= 0) shake = null; }
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // gizliyken (başka sekme) çizme
    if (cv.offsetParent !== null) draw(dt);
    raf = requestAnimationFrame(loop);
  }

  document.getElementById('stars-reset').addEventListener('click', function () {
    done = []; save(); select(0);
  });
  document.addEventListener('langchange', function () { renderMsg(); renderTabs(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
    else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  });

  // ilk tamamlanmamış takımyıldızdan başla
  var first = 0;
  for (var q = 0; q < SETS.length; q++) { if (done.indexOf(SETS[q].id) === -1) { first = q; break; } }
  select(first);
  raf = requestAnimationFrame(loop);
})();
