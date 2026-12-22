/*
  garden.js — a generative night garden.
  Level 0-10, one watering a day. Storage keys: garden_level, garden_last_watered.
*/
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TXT = {
    tr: { level: 'Seviye', water: 'Sula', opening: 'Notu aç', ready: 'Bahçe seni bekliyor. Bir damla su ver.', pouring: 'Su toprağa iniyor…', tomorrow: 'Bugünlük yeter. Yarın yine gel.', next: 'Sonraki sulamaya', bloom: 'Çiçek tamamen açtı.',
      stages: ['Tohum', 'Filiz', 'İlk yaprak', 'Fidan', 'Dallanıyor', 'Gürleşiyor', 'İlk tomurcuk', 'Tomurcuklar', 'Aralanıyor', 'Açıyor', 'Tam açmış'] },
    id: { level: 'Level', water: 'Siram', opening: 'Buka catatan', ready: 'Taman menunggumu. Beri setetes air.', pouring: 'Air meresap ke tanah…', tomorrow: 'Cukup untuk hari ini. Kembali besok.', next: 'Siraman berikutnya', bloom: 'Bunganya mekar sepenuhnya.',
      stages: ['Benih', 'Tunas', 'Daun pertama', 'Bibit', 'Bercabang', 'Makin rimbun', 'Kuncup pertama', 'Berkuncup', 'Merekah', 'Mekar', 'Mekar penuh'] },
    en: { level: 'Level', water: 'Water', opening: 'Open the note', ready: 'The garden is waiting. Give it a little water.', pouring: 'The water is sinking in…', tomorrow: 'Enough for today. Come back tomorrow.', next: 'Next watering in', bloom: 'The flower is in full bloom.',
      stages: ['Seed', 'Sprout', 'First leaf', 'Sapling', 'Branching', 'Growing lush', 'First bud', 'Budding', 'Unfolding', 'Blooming', 'Full bloom'] }
  };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }
  function T() { return TXT[get('lang')] || TXT.id; }
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  var level = clamp(parseInt(get('garden_level'), 10) || 0, 0, 10);
  var lastWatered = get('garden_last_watered') || '';
  var shown = level, growFrom = level, growStart = -10;
  var pouring = -1;

  var canvas = $('garden-canvas'), ctx = canvas.getContext('2d');
  var W = 0, H = 0, ground = 0, dpr = 1, raf = null, visible = true, now = 0;
  var stars = [], grass = [], flies = [], buddies = [], drops = [], rings = [], petals = [];

  /* fixed seed: the same garden every visit */
  function seedScene() {
    var r = rng(77), i;
    stars = []; grass = []; flies = []; buddies = [];
    for (i = 0; i < W / 7; i++) stars.push({ x: r() * W, y: r() * H * 0.62, s: r() * 1.5 + 0.3, p: r() * TAU });
    for (i = 0; i < W / 4.5; i++) grass.push({ x: r() * W, y: ground + r() * (H - ground) * 0.55, h: 10 + r() * 46, p: r() * TAU, lean: (r() - 0.5) * 18, c: r() });
    for (i = 0; i < 34; i++) flies.push({ x: r() * W, y: H * 0.3 + r() * H * 0.55, p: r() * TAU, s: 0.3 + r() * 0.7, vx: 0, vy: 0 });
    /* companion plants: two appear with every level */
    for (i = 0; i < 20; i++) {
      var side = i % 2 ? 1 : -1;
      var far = 0.14 + r() * 0.34;
      buddies.push({ x: W / 2 + side * far * W, h: (38 + r() * 92) * clamp(H / 760, 0.7, 1.15), born: Math.floor(i / 2), lean: (r() - 0.5) * 30, p: r() * TAU, kind: Math.floor(r() * 3), hue: r() });
    }
  }

  function resize() {
    var box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = box.width; H = box.height; ground = H * 0.82;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedScene();
    paint();
  }

  function sway(p, amp) { return reduce ? 0 : Math.sin(now * 0.9 + p) * amp + Math.sin(now * 2.1 + p * 3) * amp * 0.25; }

  function quad(a, c, b, t) {
    var u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  }
  /* tapered partial curve */
  function limb(a, c, b, grow, w0, w1, color) {
    var n = 22, prev = a;
    ctx.strokeStyle = color; ctx.lineCap = 'round';
    for (var i = 1; i <= n; i++) {
      var k = i / n, p = quad(a, c, b, k * grow);
      ctx.lineWidth = Math.max(0.6, w0 + (w1 - w0) * k);
      ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      prev = p;
    }
    return prev;
  }
  function leaf(x, y, angle, len, grow) {
    if (grow <= 0) return;
    var l = len * ease(grow);
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle + sway(x * 0.05, 0.07));
    var g = ctx.createLinearGradient(0, 0, l, 0);
    g.addColorStop(0, '#14534a'); g.addColorStop(1, '#6fd1ad');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l * 0.45, -l * 0.38, l, 0);
    ctx.quadraticCurveTo(l * 0.45, l * 0.38, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(214,255,236,.35)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.5, -l * 0.04, l * 0.88, 0); ctx.stroke();
    ctx.restore();
  }
  function glow(x, y, r, rgb, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function petal(angle, len, wide, fill) {
    ctx.save(); ctx.rotate(angle); ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(wide, -len * 0.25, wide * 0.8, -len * 0.95, 0, -len);
    ctx.bezierCurveTo(-wide * 0.8, -len * 0.95, -wide, -len * 0.25, 0, 0);
    ctx.fill(); ctx.restore();
  }
  /* open: 0 = closed bud, 1 = fully open */
  function bloom(x, y, size, open, seed) {
    if (size <= 0) return;
    if (open > 0.05) glow(x, y, size * 3.2, '255,150,140', 0.28 * open);
    ctx.save(); ctx.translate(x, y);
    var layers = [
      { n: 7, len: 1.25, fill: ['#8e2a55', '#e2557a'], spread: 1.0 },
      { n: 6, len: 1.0, fill: ['#c8446a', '#ff8f8a'], spread: 0.82 },
      { n: 5, len: 0.72, fill: ['#ff7f7a', '#ffd2a8'], spread: 0.6 }
    ];
    for (var l = 0; l < layers.length; l++) {
      var L = layers[l], len = size * L.len * (1.1 - 0.2 * open);
      var g = ctx.createLinearGradient(0, 0, 0, -len);
      g.addColorStop(0, L.fill[0]); g.addColorStop(1, L.fill[1]);
      for (var i = 0; i < L.n; i++) {
        var f = i / (L.n - 1) - 0.5;
        var closed = f * 0.55;
        var full = (i / L.n) * TAU + l * 0.45 + seed;
        var a = closed * (1 - open) + (full > Math.PI ? full - TAU : full) * open * L.spread;
        petal(a, len, len * (0.34 + 0.1 * open), g);
      }
    }
    if (open > 0.35) {
      ctx.globalAlpha = clamp((open - 0.35) * 2, 0, 1);
      glow(0, 0, size * 0.55, '255,236,180', 0.95);
      ctx.fillStyle = '#ffe9b8';
      for (var s = 0; s < 9; s++) {
        var sa = s / 9 * TAU + now * 0.15;
        ctx.beginPath(); ctx.arc(Math.cos(sa) * size * 0.22, Math.sin(sa) * size * 0.22, size * 0.045, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  var topPoint = { x: 0, y: 0 };
  function mainPlant(g) {
    var cx = W / 2, unit = clamp(Math.min(H / 760, W / 620), 0.5, 1.15);
    var height = H * 0.54;
    var stemGrow = 0.07 + 0.93 * ease(clamp(g / 8, 0, 1));
    var a = { x: cx, y: ground + 8 };
    var c = { x: cx - 42 * unit + sway(1, 5), y: ground - height * 0.55 };
    var b = { x: cx + 12 * unit + sway(2, 12), y: ground - height };
    var thick = (3 + g * 1.2) * unit;

    /* side branches, one per level from 2 */
    var r = rng(19), i;
    for (i = 0; i < 8; i++) {
      var born = 1.4 + i * 0.75;
      var at = 0.2 + i * 0.092;
      var len = (185 - i * 11) * unit * (0.85 + r() * 0.3);
      var lift = 0.35 + r() * 0.45;
      var grow = ease(clamp(g - born, 0, 1));
      if (grow <= 0 || at > stemGrow) continue;
      var side = i % 2 ? 1 : -1;
      var p = quad(a, c, b, at);
      var end = { x: p.x + side * len * (1 - lift * 0.35) + sway(i, 7), y: p.y - len * lift + sway(i + 4, 4) };
      var mid = { x: p.x + side * len * 0.55, y: p.y - len * 0.04 };
      var tip = limb(p, mid, end, grow, thick * 0.5, 1.2, '#2f8068');
      for (var k = 1; k <= 3; k++) {
        var lk = k * 0.27;
        if (lk > grow) break;
        var lp = quad(p, mid, end, lk);
        var lg = clamp((g - born - 0.25 * k) * 1.2, 0, 1);
        var dir = side > 0 ? 0 : Math.PI;
        leaf(lp.x, lp.y, dir - side * (1.15 - k * 0.1), (44 - k * 6) * unit, lg);
        leaf(lp.x, lp.y, dir + side * 0.55, (34 - k * 5) * unit, lg * 0.9);
      }
      /* bud on the tip, opens in the last three levels */
      var bud = clamp(g - Math.max(born + 1, 5.5 + i * 0.12), 0, 1);
      if (bud > 0 && grow > 0.95) bloom(tip.x, tip.y, (11 + (i % 3) * 3) * unit * bud, clamp((g - 8 - (i % 4) * 0.2) / 1.6, 0, 1), i);
      else if (grow > 0.2) leaf(tip.x, tip.y, side > 0 ? -0.5 : Math.PI + 0.5, 24 * unit, grow);
    }

    var top = limb(a, c, b, stemGrow, thick, thick * 0.38, '#3b9a7a');
    topPoint = top;
    /* seed leaves */
    leaf(a.x - 2, ground - 4, Math.PI + 0.35, (24 + g * 3.5) * unit, clamp(g + 0.45, 0, 1));
    leaf(a.x + 2, ground - 4, -0.35, (20 + g * 3.2) * unit, clamp(g - 0.2, 0, 1));
    leaf(top.x, top.y, -2.4, 30 * unit, clamp(g, 0, 1) * clamp(3.5 - g, 0, 1));
    leaf(top.x, top.y, -0.7, 30 * unit, clamp(g, 0, 1) * clamp(3.5 - g, 0, 1));

    if (g >= 2.5) {
      var size = (10 + clamp((g - 3) / 7, 0, 1) * 70) * unit * clamp((g - 2.5) / 0.8, 0, 1);
      bloom(top.x, top.y, size, ease(clamp((g - 6.8) / 3.2, 0, 1)), sway(5, 0.04));
    }
  }

  function companions(g) {
    for (var i = 0; i < buddies.length; i++) {
      var d = buddies[i];
      var grow = ease(clamp(g - d.born + 0.15, 0, 1));
      if (d.born === 0 && g <= 0) grow = 0.25;
      if (grow <= 0) continue;
      var a = { x: d.x, y: ground + 14 };
      var b = { x: d.x + d.lean + sway(d.p, 6), y: ground + 14 - d.h };
      var c = { x: d.x - d.lean * 0.4, y: ground - d.h * 0.5 };
      var tip = limb(a, c, b, grow, 3, 1.2, '#1f5c4e');
      leaf(d.x, ground + 8, -Math.PI / 2 - 0.7, d.h * 0.42, grow);
      leaf(d.x, ground + 8, -Math.PI / 2 + 0.7, d.h * 0.34, grow);
      if (d.kind === 0) {
        ctx.save(); ctx.translate(tip.x, tip.y);
        var col = d.hue > 0.5 ? '#e05578' : '#ffab76';
        petal(-0.38, 22 * grow, 8 * grow, col); petal(0.38, 22 * grow, 8 * grow, col); petal(0, 25 * grow, 9 * grow, d.hue > 0.5 ? '#ff7f8d' : '#ffd2a8');
        ctx.restore();
      } else if (d.kind === 1) {
        bloom(tip.x, tip.y, 10 * grow, clamp((g - d.born - 1) / 2, 0, 1), d.p);
      } else {
        for (var s = 0; s < 6; s++) {
          var px = tip.x + Math.cos(s * 2.4) * 9, py = tip.y + s * 6;
          glow(px, py, 7 * grow, '159,190,255', 0.5);
          ctx.fillStyle = '#cfe0ff'; ctx.beginPath(); ctx.arc(px, py, 2 * grow, 0, TAU); ctx.fill();
        }
      }
    }
  }

  function backdrop(g) {
    var dawn = clamp(g / 10, 0, 1);
    var sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#05071a');
    sky.addColorStop(0.55, '#111544');
    sky.addColorStop(0.85, 'rgb(' + Math.round(46 + 70 * dawn) + ',' + Math.round(34 + 20 * dawn) + ',86)');
    sky.addColorStop(1, 'rgb(' + Math.round(92 + 110 * dawn) + ',' + Math.round(56 + 40 * dawn) + ',106)');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var i, s;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      ctx.globalAlpha = reduce ? 0.6 : 0.35 + 0.5 * Math.abs(Math.sin(now * 0.6 + s.p));
      ctx.fillStyle = '#fff6e8'; ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;
    var mx = W * 0.8, my = H * 0.19, mr = clamp(W * 0.05, 26, 54);
    glow(mx, my, mr * 5, '255,224,190', 0.22);
    var moon = ctx.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
    moon.addColorStop(0, '#fff8ea'); moon.addColorStop(1, '#f3c9a0');
    ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(190,140,120,.18)';
    [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.27], [-0.1, 0.45, 0.12]].forEach(function (k) {
      ctx.beginPath(); ctx.arc(mx + k[0] * mr, my + k[1] * mr, k[2] * mr, 0, TAU); ctx.fill();
    });
    /* hills */
    [['#171a44', 70, 0.006, 1], ['#10122f', 38, 0.011, 4]].forEach(function (h) {
      ctx.fillStyle = h[0]; ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W + 16; x += 16) ctx.lineTo(x, ground - h[1] - Math.sin(x * h[2] + h[3]) * h[1] * 0.45);
      ctx.lineTo(W, H); ctx.fill();
    });
    var soil = ctx.createLinearGradient(0, ground, 0, H);
    soil.addColorStop(0, '#0d1a24'); soil.addColorStop(1, '#04060c');
    ctx.fillStyle = soil; ctx.beginPath(); ctx.moveTo(0, ground + 18);
    ctx.quadraticCurveTo(W / 2, ground - 16, W, ground + 18);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    glow(W / 2, ground + 6, Math.min(W * 0.34, 280), '120,190,200', 0.1);
  }

  function meadow() {
    ctx.lineCap = 'round';
    for (var i = 0; i < grass.length; i++) {
      var b = grass[i];
      ctx.strokeStyle = b.c > 0.5 ? 'rgba(46,112,96,.75)' : 'rgba(28,76,78,.8)';
      ctx.lineWidth = 1 + b.c * 1.4;
      ctx.beginPath(); ctx.moveTo(b.x, b.y + 8);
      ctx.quadraticCurveTo(b.x + b.lean * 0.3, b.y - b.h * 0.5, b.x + b.lean + sway(b.p + b.x * 0.01, 4), b.y - b.h);
      ctx.stroke();
    }
  }

  /* brass watering pot, drawn while pouring */
  function pot(t) {
    var k = clamp(t / 0.6, 0, 1) * clamp((2.9 - t) / 0.6, 0, 1);
    if (k <= 0) return null;
    var x = W / 2 + Math.min(W * 0.2, 150), y = Math.max(H * 0.14, ground - H * 0.68) + (1 - ease(k)) * -40;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.rotate(-0.55 * ease(k));
    var metal = ctx.createLinearGradient(-30, -30, 30, 34);
    metal.addColorStop(0, '#ffe2b4'); metal.addColorStop(0.5, '#d98f5a'); metal.addColorStop(1, '#7a4630');
    ctx.fillStyle = metal; ctx.strokeStyle = metal; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -18); ctx.quadraticCurveTo(0, -30, 20, -18); ctx.lineTo(28, 26); ctx.quadraticCurveTo(0, 36, -28, 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, 12); ctx.quadraticCurveTo(-48, 6, -62, -20); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(26, 0, 17, -1.3, 1.5); ctx.stroke();
    ctx.restore();
    var a = -0.55 * ease(k);
    return { x: x + Math.cos(a) * -62 - Math.sin(a) * -20, y: y + Math.sin(a) * -62 + Math.cos(a) * -20 };
  }

  function water(dt) {
    var i, d;
    if (pouring >= 0) {
      var t = now - pouring;
      var mouth = pot(t);
      if (mouth && t > 0.5 && t < 2.3) {
        var fall = ground - mouth.y, flight = Math.sqrt(2 * fall / 900);
        for (i = 0; i < 3; i++) drops.push({ x: mouth.x, y: mouth.y, vx: (W / 2 - mouth.x) / flight + (Math.random() - 0.5) * 50, vy: Math.random() * 30 });
      }
    }
    for (i = drops.length - 1; i >= 0; i--) {
      d = drops[i];
      d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y > ground - Math.random() * 6) {
        if (rings.length < 14 && Math.random() < 0.18) rings.push({ x: d.x, a: 0 });
        drops.splice(i, 1); continue;
      }
      ctx.strokeStyle = 'rgba(170,220,255,.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.vx * 0.014, d.y - d.vy * 0.014); ctx.stroke();
    }
    for (i = rings.length - 1; i >= 0; i--) {
      var r = rings[i];
      r.a += dt;
      if (r.a > 1) { rings.splice(i, 1); continue; }
      ctx.strokeStyle = 'rgba(170,220,255,' + (1 - r.a) * 0.55 + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(r.x, ground + 4, 4 + r.a * 38, 1.5 + r.a * 9, 0, 0, TAU); ctx.stroke();
    }
  }

  function air(dt, g) {
    var i, f;
    var count = Math.min(flies.length, 8 + Math.round(g * 2.6));
    for (i = 0; i < count; i++) {
      f = flies[i];
      f.vx *= 0.96; f.vy *= 0.96;
      f.x += (f.vx + (reduce ? 0 : Math.cos(now * 0.5 * f.s + f.p) * 14)) * dt;
      f.y += (f.vy + (reduce ? 0 : Math.sin(now * 0.7 * f.s + f.p * 2) * 10)) * dt;
      var a = reduce ? 0.7 : Math.max(0, Math.sin(now * 1.6 * f.s + f.p));
      glow(f.x, f.y, 11, '255,224,140', 0.55 * a);
      ctx.fillStyle = 'rgba(255,240,190,' + a + ')'; ctx.fillRect(f.x - 1, f.y - 1, 2, 2);
    }
    if (g >= 10 && !reduce && petals.length < 26 && Math.random() < dt * 4) petals.push({ x: topPoint.x + (Math.random() - 0.5) * 90, y: topPoint.y, p: Math.random() * TAU, v: 18 + Math.random() * 22 });
    for (i = petals.length - 1; i >= 0; i--) {
      var p = petals[i];
      p.y += p.v * dt; p.x += Math.sin(now + p.p) * 24 * dt;
      if (p.y > ground + 30) { petals.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); petal(now + p.p, 11, 5, 'rgba(255,160,150,.8)'); ctx.restore();
    }
  }

  var lastT = 0;
  function paint() {
    if (!W) return;
    var dt = Math.min(0.05, Math.max(0, now - lastT)); lastT = now;
    var k = clamp((now - growStart) / 2.6, 0, 1);
    shown = growFrom + (level - growFrom) * ease(k);
    backdrop(shown);
    companions(shown);
    mainPlant(shown);
    meadow();
    water(dt);
    air(dt, shown);
  }
  function frame(t) {
    raf = null;
    now = t / 1000;
    paint();
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ── state and texts ── */
  function wateredToday() { return lastWatered === new Date().toDateString(); }
  function untilTomorrow() {
    var n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
    var s = Math.max(0, Math.floor((m - n) / 1000));
    function p(v) { return (v < 10 ? '0' : '') + v; }
    return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60);
  }
  var btn = $('water-btn'), status = $('status-msg');
  function ui() {
    var t = T(), busy = pouring >= 0, locked = level < 10 && wateredToday();
    $('level-label').textContent = t.level;
    $('level-num').textContent = level;
    $('level-name').textContent = t.stages[level];
    var dots = $('level-dots').children;
    for (var i = 0; i < dots.length; i++) dots[i].className = i < level ? 'on' : '';
    btn.textContent = level >= 10 ? t.opening : t.water;
    btn.disabled = busy || locked;
    status.textContent = busy ? t.pouring : level >= 10 ? t.bloom : locked ? t.tomorrow : t.ready;
    if (locked && !busy) {
      var s = document.createElement('small');
      s.textContent = t.next + ' ' + untilTomorrow();
      status.appendChild(s);
    }
    canvas.setAttribute('aria-label', t.level + ' ' + level + '/10 · ' + t.stages[level]);
  }

  var note = $('final-note-modal'), lastFocus = null;
  function openNote() { lastFocus = document.activeElement; note.hidden = false; $('note-close').focus(); }
  function closeNote() { note.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $('note-close').addEventListener('click', closeNote);
  note.addEventListener('click', function (e) { if (e.target === note) closeNote(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !note.hidden) closeNote(); });

  function finishWater(demo) {
    pouring = -1;
    if (level < 10) {
      growFrom = level; level++;
      growStart = reduce ? -10 : now;
      if (!demo) { lastWatered = new Date().toDateString(); set('garden_last_watered', lastWatered); }
      set('garden_level', level);
    }
    ui(); run();
    if (level === 10) setTimeout(openNote, reduce ? 0 : 3200);
  }

  function waterPlant(demo) {
    if (pouring >= 0) return;
    if (level >= 10) { openNote(); return; }
    if (!demo && wateredToday()) return;
    now = performance.now() / 1000;
    pouring = now;
    ui(); run();
    setTimeout(function () { finishWater(demo); }, reduce ? 0 : 2900);
  }

  btn.addEventListener('click', function () { waterPlant(false); });
  canvas.addEventListener('pointerdown', function (e) {
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    flies.forEach(function (f) {
      var dx = f.x - x, dy = f.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 180 && d > 0) { f.vx += dx / d * (180 - d); f.vy += dy / d * (180 - d); }
    });
    run();
  });

  var demoBox = $('demo-box');
  if (/[?&]demo\b/.test(location.search)) demoBox.hidden = false;
  $('demo-btn').addEventListener('click', function () {
    if (level >= 10) { level = 0; growFrom = 0; petals = []; set('garden_level', 0); }
    var id = setInterval(function () {
      if (level < 10) waterPlant(true);
      else clearInterval(id);
    }, 3400);
    ui(); run();
  });

  setInterval(function () { if (level < 10 && pouring < 0 && wateredToday()) ui(); else if (btn.disabled && pouring < 0) ui(); }, 1000);
  document.addEventListener('langchange', ui);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) run(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) run(); }).observe(canvas);
  window.addEventListener('resize', function () { resize(); run(); });

  ui();
  resize();
  run();
})();
