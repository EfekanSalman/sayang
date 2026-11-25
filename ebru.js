/*
  ebru.js — Ebru (Türk su üstü resim sanatı) oyuncağı
  Dokun: boya damlası bırak (eski damlaları iter). Sürükle: boyayı karıştır.
  Algoritma: damla = çokgen; yeni damla her noktayı merkezden uzağa iter,
  sürükleme Gauss ağırlıklı bir kaydırma uygular.
*/
(function () {
  'use strict';

  var cv = document.getElementById('ebru-canvas');
  if (!cv) return;
  var g = cv.getContext('2d');
  var W = 720, H = 480;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var t = window.istT;

  var COLORS = ['#d6335a', '#1fa59a', '#e8a93a', '#2b2f77', '#f08aa3', '#f7f1e3', '#7a2a4a'];
  var PAPER = '#f6ecd6';
  var N = 72;
  var drops = [];
  var color = COLORS[0];
  var radius = 34;
  var raf = null;
  var mode = 'drop';

  function circle(cx, cy, r, c) {
    var p = new Float32Array(N * 2);
    for (var i = 0; i < N; i++) {
      var a = 2 * Math.PI * i / N;
      p[i * 2] = cx + r * Math.cos(a);
      p[i * 2 + 1] = cy + r * Math.sin(a);
    }
    return { c: c, p: p };
  }

  function addDrop(cx, cy, r, c) {
    var r2 = r * r;
    for (var k = 0; k < drops.length; k++) {
      var p = drops[k].p;
      for (var i = 0; i < p.length; i += 2) {
        var dx = p[i] - cx, dy = p[i + 1] - cy;
        var q = dx * dx + dy * dy || 0.0001;
        var f = Math.sqrt(1 + r2 / q);
        p[i] = cx + dx * f;
        p[i + 1] = cy + dy * f;
      }
    }
    drops.push(circle(cx, cy, r, c));
    if (drops.length > 150) drops.shift();
  }

  function refine(d, seg) {
    var p = d.p, n = p.length / 2, out = [];
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n;
      var x1 = p[i * 2], y1 = p[i * 2 + 1], x2 = p[j * 2], y2 = p[j * 2 + 1];
      out.push(x1, y1);
      var len = Math.hypot(x2 - x1, y2 - y1);
      if (len > seg && out.length < 2600) out.push((x1 + x2) / 2, (y1 + y2) / 2);
    }
    if (out.length !== p.length) d.p = new Float32Array(out);
  }

  function smear(x, y, dx, dy, sigma) {
    var s2 = 2 * sigma * sigma, lim = (sigma * 3) * (sigma * 3);
    for (var k = 0; k < drops.length; k++) {
      var p = drops[k].p, touched = false;
      for (var i = 0; i < p.length; i += 2) {
        var ax = p[i] - x, ay = p[i + 1] - y, d2 = ax * ax + ay * ay;
        if (d2 < lim) {
          var w = Math.exp(-d2 / s2);
          p[i] += dx * w;
          p[i + 1] += dy * w;
          touched = true;
        }
      }
      if (touched) refine(drops[k], Math.max(4, Math.min(14, sigma * 0.8)));
    }
  }

  /* ───── doku: kâğıt lifi + hafif benek (bir kez üretilir) ───── */
  function makeGrain() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d'), img = x.createImageData(256, 256), d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = 200 + Math.random() * 55;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    // kâğıt lifleri
    x.strokeStyle = 'rgba(120,90,60,.10)'; x.lineWidth = 1;
    for (var k = 0; k < 90; k++) {
      var px = Math.random() * 256, py = Math.random() * 256, a = Math.random() * 6.28, l = 6 + Math.random() * 18;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + 3, py + Math.sin(a) * l * 0.5 - 3, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    return c;
  }
  var grain = makeGrain(), grainPat = null;

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(v + amt))); }
    return 'rgb(' + f(r) + ',' + f(gg) + ',' + f(b) + ')';
  }

  function render(target) {
    var c = target || g;
    if (!grainPat) grainPat = c.createPattern(grain, 'repeat');
    c.save();
    // kâğıt
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    // boyalar
    for (var k = 0; k < drops.length; k++) {
      var d = drops[k], p = d.p;
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.closePath();
      c.fillStyle = d.c;
      c.globalAlpha = 0.96;
      c.fill();
      // pigment kenarı: biraz koyu, ince
      c.globalAlpha = 0.55;
      c.lineWidth = 1.1; c.lineJoin = 'round';
      c.strokeStyle = shade(d.c, -48);
      c.stroke();
      // kenarın iç tarafında yumuşak aydınlık: pigment ince, su ışığı geçirir
      c.globalAlpha = 0.22;
      c.lineWidth = 3;
      c.strokeStyle = shade(d.c, 55);
      c.save(); c.clip(); c.stroke(); c.restore();
    }
    c.globalAlpha = 1;
    // kâğıt dokusu boyanın üstüne çarpılır: lif ve benek görünür
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.55;
    c.fillStyle = grainPat; c.fillRect(0, 0, W, H);
    // hafif su parlaması
    c.globalCompositeOperation = 'soft-light';
    c.globalAlpha = 0.35;
    var gl = c.createLinearGradient(0, 0, W, H);
    gl.addColorStop(0, 'rgba(255,255,255,.9)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.6)');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    // kenarlarda hafif kararma (küvet/kâğıt kıvrımı)
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.5;
    var v = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.65);
    v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(190,170,140,1)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.restore();
  }

  // sürükleme hareketleri kare başına bir kez uygulanır; hızlı sürüklemede boşluk kalmasın diye ara adımlarla
  var pend = null;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      if (pend) {
        var m = pend; pend = null;
        var len = Math.hypot(m.dx, m.dy) || 1;
        var sigma = mode === 'comb' ? 7 : mode === 'stylus' ? 11 : Math.max(22, radius * 0.9);
        var n = Math.min(mode === 'comb' ? 4 : 6, Math.max(1, Math.ceil(len / (sigma * 0.5))));
        var nx = -m.dy / len, ny = m.dx / len;               // hareketin dikeyi: tarak dişleri buraya dizilir
        var teeth = mode === 'comb' ? [-3, -2, -1, 0, 1, 2, 3] : [0], gap = 20;
        for (var j = 1; j <= n; j++) {
          for (var ti = 0; ti < teeth.length; ti++) {
            var off = teeth[ti] * gap;
            smear(m.x - m.dx * (1 - j / n) + nx * off, m.y - m.dy * (1 - j / n) + ny * off, m.dx / n, m.dy / n, sigma);
          }
        }
      }
      render();
    });
  }

  function seed() {
    drops = [];
    // yüzeyi damlalarla doldur: kaydırılmış ızgara, rastgele sırayla
    var cols = 8, rows = 5, cells = [];
    for (var cy = 0; cy < rows; cy++) {
      for (var cx = 0; cx < cols; cx++) {
        cells.push([(cx + 0.5) * W / cols + (Math.random() - 0.5) * 40, (cy + 0.5) * H / rows + (Math.random() - 0.5) * 40]);
      }
    }
    for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = cells[i]; cells[i] = cells[j]; cells[j] = tmp; }
    cells.forEach(function (c, k) {
      var r0 = 40 + Math.random() * 16, base = (k * 3) % COLORS.length;
      addDrop(c[0], c[1], r0, COLORS[base]);
      // gerçek ebruda damlanın içine daha küçük, farklı renkli damla bırakılır
      if (Math.random() < 0.7) addDrop(c[0], c[1], r0 * 0.5, COLORS[(base + 2 + (k % 3)) % COLORS.length]);
    });
    // üstüne küçük, iç içe halkalar
    [[W * 0.3, H * 0.4], [W * 0.7, H * 0.62]].forEach(function (c, ci) {
      [5, 0, 2, 1, 6].forEach(function (k, i) { addDrop(c[0], c[1], 14 + i * 1.5, COLORS[(k + ci) % COLORS.length]); });
    });
    // hafif tarak: zıt yönlü kısa dikey geçişler
    for (var col = 0; col < 11; col++) {
      var x = 30 + col * 62, dir = col % 2 ? 1 : -1;
      var y0 = dir > 0 ? 30 : H - 30, steps = 22;
      for (var s = 0; s < steps; s++) smear(x, y0 + dir * s * 8, 0, dir * 6, 16);
    }
    render();
  }

  /* ───── girişler ───── */
  var down = false, moved = false, sx = 0, sy = 0, lx = 0, ly = 0;

  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  }

  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var p = pos(e);
    down = true; moved = false;
    sx = lx = p[0]; sy = ly = p[1];
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sessiz */ }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!down) return;
    var p = pos(e);
    if (!moved && Math.hypot(p[0] - sx, p[1] - sy) > 6) moved = true;
    if (moved) {
      var ddx = (p[0] - lx) * 0.9, ddy = (p[1] - ly) * 0.9;
      if (pend) { pend.x = p[0]; pend.y = p[1]; pend.dx += ddx; pend.dy += ddy; }
      else pend = { x: p[0], y: p[1], dx: ddx, dy: ddy };
      schedule();
    }
    lx = p[0]; ly = p[1];
  });
  function up() {
    if (!down) return;
    down = false;
    if (!moved && mode === 'drop') {
      addDrop(sx, sy, radius + Math.random() * 6, color);
      schedule();
    }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', function () { down = false; });
  cv.addEventListener('lostpointercapture', function () { down = false; });

  /* ───── kontroller ───── */
  var sw = document.getElementById('ebru-colors');
  COLORS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ebru-color' + (i === 0 ? ' active' : '');
    b.style.background = c;
    b.setAttribute('aria-label', 'Color ' + (i + 1));
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () {
      color = c;
      [].forEach.call(sw.children, function (x) { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    sw.appendChild(b);
  });

  var MODES = {
    tr: { drop: 'Damla', stylus: 'İğne', comb: 'Tarak' },
    id: { drop: 'Tetes', stylus: 'Jarum', comb: 'Sisir' },
    en: { drop: 'Drop', stylus: 'Stylus', comb: 'Comb' }
  };
  var tools = document.querySelector('.ebru-tools'), modeBox = document.createElement('div');
  modeBox.className = 'ebru-modes'; tools.insertBefore(modeBox, tools.firstChild);
  var modeBtns = {};
  function modeLabel(m) { var l = localStorage.getItem('lang') || 'id'; return (MODES[l] || MODES.id)[m]; }
  ['drop', 'stylus', 'comb'].forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-ghost sm ebru-mode' + (m === mode ? ' active' : '');
    b.setAttribute('aria-pressed', m === mode ? 'true' : 'false');
    b.textContent = modeLabel(m);
    b.addEventListener('click', function () {
      mode = m;
      Object.keys(modeBtns).forEach(function (k) { modeBtns[k].classList.toggle('active', k === m); modeBtns[k].setAttribute('aria-pressed', k === m ? 'true' : 'false'); });
    });
    modeBtns[m] = b; modeBox.appendChild(b);
  });
  document.addEventListener('langchange', function () { Object.keys(modeBtns).forEach(function (k) { modeBtns[k].textContent = modeLabel(k); }); });

  var size = document.getElementById('ebru-size');
  size.addEventListener('input', function () { radius = parseInt(size.value, 10); });

  document.getElementById('ebru-clear').addEventListener('click', function () {
    drops = []; pend = null;
    render();
  });

  document.getElementById('ebru-save').addEventListener('click', function () {
    var off = document.createElement('canvas');
    off.width = W * 2; off.height = (H + 56) * 2;
    var c = off.getContext('2d');
    c.scale(2, 2);
    render(c);
    // render, tuvale tüm alanı doldurdu; alt şeridi ayrıca çiz
    c.fillStyle = '#fbf1de';
    c.fillRect(0, H, W, 56);
    c.fillStyle = '#7a2a4a';
    c.font = '600 28px "Caveat", cursive';
    c.textBaseline = 'middle';
    c.fillText('Untukmu ♥ ' + t('ist.play.ebru.caption'), 20, H + 30);
    off.toBlob(function (blob) {
      if (!blob) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ebru-untukmu.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      if (window.istToast) window.istToast(t('ist.play.ebru.saved'));
    }, 'image/png');
  });

  seed();
})();
