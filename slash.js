/*
  slash.js — "Mesafe Kesen": parmağını / fareyi sürükleyip uçan şeyleri kes. Her kesik aradaki kilometreyi azaltır.
  10.421 km → 0. Yolda üç fırtına bulutu (boss). Çalar saati (saat farkı) kesme.
*/
(function () {
  'use strict';
  var cv = document.getElementById('sl-canvas');
  if (!cv) return;
  var g = cv.getContext('2d');
  var W = 800, H = 500, TOTAL = 10421, TAU = Math.PI * 2;
  var BOSSES = [{ at: 7800, hp: 12 }, { at: 5200, hp: 16 }, { at: 2600, hp: 20 }];
  var TXT = {
    tr: { title: 'Mesafe Kesen', sub: 'Sürükle ve kes! Her kesik aramızdaki yolu kısaltır. Çalar saati kesme. Yolda fırtına bulutları var: defalarca kes.', start: 'Kılıcı al', again: 'Devam et', replay: 'Baştan oyna',
      km: 'Kalan km', combo: 'Kombo', hp: 'Can', best: 'En yakın', over: 'Az kaldı!', overSub: 'km kaldı. Son bulutu geçtiğin yerden devam edebilirsin.', win: 'Makassar\'a vardın', winSub: 'Aradaki mesafe: 0 km.', storm: 'Fırtına bulutu!', frenzy: 'Coşku!', slow: 'Ağır çekim', pause: 'Duraklatıldı', go: 'Devam' },
    id: { title: 'Pemotong Jarak', sub: 'Geser dan potong! Setiap tebasan memendekkan jarak kita. Jangan potong jam weker. Ada awan badai di jalan: tebas berkali-kali.', start: 'Ambil pedang', again: 'Lanjutkan', replay: 'Main dari awal',
      km: 'Sisa km', combo: 'Kombo', hp: 'Nyawa', best: 'Terdekat', over: 'Sedikit lagi!', overSub: 'km lagi. Kamu bisa lanjut dari awan terakhir.', win: 'Kamu sampai di Makassar', winSub: 'Jarak di antara kita: 0 km.', storm: 'Awan badai!', frenzy: 'Mengamuk!', slow: 'Gerak lambat', pause: 'Dijeda', go: 'Lanjut' },
    en: { title: 'Distance Slicer', sub: 'Swipe and slice! Every cut shortens the road between us. Do not slice the alarm clock. Storm clouds block the way: slash them again and again.', start: 'Take the blade', again: 'Continue', replay: 'Start over',
      km: 'Km left', combo: 'Combo', hp: 'Lives', best: 'Closest', over: 'So close!', overSub: 'km to go. You can continue from the last cloud.', win: 'You reached Makassar', winSub: 'Distance between us: 0 km.', storm: 'Storm cloud!', frenzy: 'Frenzy!', slow: 'Slow motion', pause: 'Paused', go: 'Resume' }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }
  function $(id) { return document.getElementById(id); }
  var overlay = $('sl-overlay'), ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn');
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var ac = null, muted = !!store('ist_sl_muted', false);
  function beep(f, d, type, vol, slide) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), n = ac.createGain();
      o.type = type; o.frequency.value = f;
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), ac.currentTime + d);
      n.gain.value = vol; n.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.connect(n); n.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) {}
  }
  var soundBtn = $('sl-sound');
  function paintSound() { soundBtn.innerHTML = window.istSoundIcon ? window.istSoundIcon(muted) : (muted ? 'off' : 'on'); soundBtn.setAttribute('aria-pressed', String(!muted)); }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_sl_muted', muted); paintSound(); });
  paintSound();

  /* ── çizimler: her nesne bir kez önbelleğe ── */
  var KINDS = { simit: { r: 36, juice: '#e8a457' }, tea: { r: 34, juice: '#c8461f' }, nar: { r: 36, juice: '#e0294a' }, coco: { r: 38, juice: '#f4efe2' }, durian: { r: 42, juice: '#d8d34a' }, mango: { r: 34, juice: '#ffb02e' },
    clock: { r: 34, juice: '#ff4d4d' }, star: { r: 30, juice: '#ffe27a' }, glass: { r: 30, juice: '#8fd8ff' } };
  var FOOD = ['simit', 'tea', 'nar', 'coco', 'durian', 'mango'];
  function disc(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function sphere(c, r, a, b) { var gr = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); gr.addColorStop(0, a); gr.addColorStop(1, b); disc(c, 0, 0, r, gr); }
  function paintKind(c, k, r) {
    var i, a;
    if (k === 'simit') {
      c.lineWidth = r * 0.56; c.strokeStyle = '#b4671f'; c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke();
      c.lineWidth = r * 0.34; c.strokeStyle = '#d98e38'; c.stroke();
      c.fillStyle = '#ffe9bd'; for (i = 0; i < 34; i++) { a = i * 2.4; var rr = r * (0.55 + (i % 5) * 0.075); c.save(); c.translate(Math.cos(a) * rr, Math.sin(a) * rr); c.rotate(a); c.fillRect(-2.4, -1.2, 4.8, 2.4); c.restore(); }
    } else if (k === 'tea') {
      c.beginPath(); c.moveTo(-r * 0.55, -r * 0.8); c.bezierCurveTo(-r * 0.6, -r * 0.2, -r * 0.2, -r * 0.1, -r * 0.45, r * 0.7); c.lineTo(r * 0.45, r * 0.7); c.bezierCurveTo(r * 0.2, -r * 0.1, r * 0.6, -r * 0.2, r * 0.55, -r * 0.8); c.closePath();
      var gr = c.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#e8742c'); gr.addColorStop(1, '#8f1f12'); c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
      c.fillStyle = '#f3e9dc'; c.fillRect(-r * 0.8, r * 0.72, r * 1.6, r * 0.18); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-r * 0.32, -r * 0.62, r * 0.12, r * 1.1);
    } else if (k === 'nar') {
      sphere(c, r * 0.92, '#ff6a6a', '#8d0f30'); c.fillStyle = '#8d0f30'; c.beginPath(); c.moveTo(-r * 0.25, -r * 0.8); c.lineTo(-r * 0.3, -r * 1.12); c.lineTo(-r * 0.08, -r * 0.95); c.lineTo(0, -r * 1.16); c.lineTo(r * 0.1, -r * 0.95); c.lineTo(r * 0.3, -r * 1.12); c.lineTo(r * 0.25, -r * 0.8); c.fill();
    } else if (k === 'coco') {
      sphere(c, r * 0.95, '#a06a3c', '#3d2314'); c.strokeStyle = 'rgba(230,200,150,.35)'; c.lineWidth = 1.4; for (i = 0; i < 26; i++) { a = i * 0.9; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.2, Math.sin(a * 1.7) * r * 0.7); c.lineTo(Math.cos(a) * r * 0.7, Math.sin(a * 1.7) * r * 0.5); c.stroke(); }
      for (i = 0; i < 3; i++) disc(c, Math.cos(i * 2.1 - 1.6) * r * 0.22, -r * 0.45 + Math.sin(i * 2.1) * r * 0.14, r * 0.09, '#1d0f08');
    } else if (k === 'durian') {
      c.fillStyle = '#8b8a22'; c.beginPath(); for (i = 0; i <= 40; i++) { a = i / 40 * TAU; var q = i % 2 ? r * 0.82 : r * 1.04; if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(q, 0); } c.fill();
      sphere(c, r * 0.8, '#d6d45a', '#77761c'); c.fillStyle = '#5f5e12'; for (i = 0; i < 22; i++) { a = i * 2.4; var d = Math.sqrt(i / 22) * r * 0.68; c.beginPath(); c.moveTo(Math.cos(a) * d - 4, Math.sin(a) * d + 3); c.lineTo(Math.cos(a) * d, Math.sin(a) * d - 5); c.lineTo(Math.cos(a) * d + 4, Math.sin(a) * d + 3); c.fill(); }
    } else if (k === 'mango') {
      c.save(); c.rotate(-0.5); c.scale(1.05, 0.82); sphere(c, r, '#ffd84a', '#e0571c'); c.restore(); c.fillStyle = '#4e8f3a'; c.beginPath(); c.ellipse(r * 0.45, -r * 0.82, r * 0.34, r * 0.15, -0.5, 0, TAU); c.fill();
    } else if (k === 'clock') {
      disc(c, -r * 0.55, -r * 0.68, r * 0.27, '#d62f45'); disc(c, r * 0.55, -r * 0.68, r * 0.27, '#d62f45'); disc(c, 0, 0, r * 0.86, '#d62f45'); disc(c, 0, 0, r * 0.66, '#fff6e8');
      c.strokeStyle = '#2a0c14'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r * 0.45); c.lineTo(0, 0); c.lineTo(r * 0.3, r * 0.14); c.stroke();
    } else if (k === 'star' || k === 'glass') {
      if (k === 'star') { c.fillStyle = '#ffd54a'; c.beginPath(); for (i = 0; i < 10; i++) { a = i / 10 * TAU - Math.PI / 2; var s = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * s, Math.sin(a) * s); } c.fill(); disc(c, 0, 0, r * 0.22, '#fff6c8'); }
      else { c.strokeStyle = '#cdefff'; c.lineWidth = 4; c.fillStyle = 'rgba(143,216,255,.35)'; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.85); c.lineTo(r * 0.6, -r * 0.85); c.lineTo(-r * 0.6, r * 0.85); c.lineTo(r * 0.6, r * 0.85); c.closePath(); c.fill(); c.stroke(); }
    }
  }
  var SPR = {};
  Object.keys(KINDS).forEach(function (k) {
    var r = KINDS[k].r, s = Math.ceil(r * 2.6), c = document.createElement('canvas'); c.width = c.height = s * 2;
    var x = c.getContext('2d'); x.scale(2, 2); x.translate(s / 2, s / 2); paintKind(x, k, r); SPR[k] = { c: c, s: s };
  });

  var st = 'idle', raf = null, last = 0, tm = 0;
  var items, halves, parts, splats, pops, trail, boss, km, lives, combo, comboT, spawnT, frenzy, slow, shake, bossIdx, down = false, lp = null, best = store('ist_best_slash', TOTAL), banner, bannerT, hurt;

  function size() {
    var narrow = window.innerWidth < 600, w = narrow ? 500 : 800, h = narrow ? 700 : 500, dpr = Math.min(2, window.devicePixelRatio || 1);
    W = w; H = h; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function reset(fromBoss) {
    bossIdx = fromBoss || 0; km = bossIdx ? BOSSES[bossIdx - 1].at - 600 : TOTAL;
    items = []; halves = []; parts = []; splats = []; pops = []; trail = []; boss = null; lives = 4; combo = 0; comboT = 0; spawnT = 0.5; frenzy = 0; slow = 0; shake = 0; bannerT = 0; hurt = 0;
    paintHud();
  }
  function paintHud() {
    $('sl-km').textContent = Math.max(0, Math.round(km)).toLocaleString('tr-TR');
    $('sl-combo').textContent = combo > 1 ? '×' + combo : '–';
    var h = ''; for (var i = 0; i < 4; i++) h += '<i class="pip' + (i < lives ? ' on' : '') + '"></i>';
    $('sl-lives').innerHTML = h;
    $('sl-best').textContent = best.toLocaleString('tr-TR') + ' km';
  }
  function show(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.textContent = c; }
  function say(s) { banner = s; bannerT = 1.4; }

  function spawn(kind) {
    var r = Math.random();
    if (!kind) kind = !frenzy && r < 0.11 ? 'clock' : r > 0.965 ? 'star' : r > 0.945 ? 'glass' : FOOD[Math.floor(rnd(0, FOOD.length))];
    var x = rnd(W * 0.12, W * 0.88), grav = H * 1.1, peak = rnd(H * 0.55, H * 0.82);
    items.push({ kind: kind, x: x, y: H + 45, vx: (W / 2 - x) * rnd(0.1, 0.55), vy: -Math.sqrt(2 * grav * peak), rot: rnd(0, TAU), vr: rnd(-2.5, 2.5) });
  }
  function juice(x, y, c, n, sp) { for (var i = 0; i < n && parts.length < 320; i++) { var a = rnd(0, TAU), v = rnd(40, sp || 300); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: rnd(0.3, 0.8), c: c, s: rnd(2, 6) }); } }
  function pop(x, y, s, c) { pops.push({ x: x, y: y, s: s, c: c, life: 0.9 }); }
  function advance(d) {
    var prev = km; km = Math.max(0, km - d);
    var b = BOSSES[bossIdx];
    if (b && !boss && prev > b.at && km <= b.at) { km = b.at; items = items.filter(function (i) { return i.kind !== 'clock'; }); boss = { hp: b.hp, max: b.hp, x: W / 2, y: -90, t: 0, inside: false, flash: 0 }; say(T().storm); beep(90, 0.7, 'sawtooth', 0.08, 0.5); }
    if (km <= 0) win();
    if (Math.round(km) < best) { best = Math.round(km); save('ist_best_slash', best); }
  }
  function slice(it, ang) {
    var K = KINDS[it.kind];
    halves.push({ kind: it.kind, side: -1, a: ang - it.rot, x: it.x, y: it.y, vx: it.vx - Math.sin(ang) * -110, vy: Math.min(it.vy, 0) * 0.4 - Math.cos(ang) * 90, rot: it.rot, vr: -3, life: 1.6 });
    halves.push({ kind: it.kind, side: 1, a: ang - it.rot, x: it.x, y: it.y, vx: it.vx + Math.sin(ang) * -110, vy: Math.min(it.vy, 0) * 0.4 + Math.cos(ang) * 90, rot: it.rot, vr: 3, life: 1.6 });
    juice(it.x, it.y, K.juice, 18);
    if (it.kind === 'clock') {
      lives--; combo = 0; shake = 0.6; hurt = 0.5; beep(120, 0.45, 'sawtooth', 0.09, 0.4); juice(it.x, it.y, '#ffb347', 30, 420);
      paintHud(); if (lives <= 0) lose(); return;
    }
    splats.push({ x: it.x, y: it.y, c: K.juice, r: rnd(24, 44), a: rnd(0, TAU), life: 3 });
    combo++; comboT = 1.3;
    var d = 80 + Math.min(combo, 8) * 8; shake = Math.max(shake, 0.12); beep(420 + Math.min(combo, 12) * 45, 0.09, 'triangle', 0.05, 1.7);
    if (it.kind === 'star') { frenzy = 5; say(T().frenzy); beep(880, 0.4, 'triangle', 0.06, 2); }
    if (it.kind === 'glass') { slow = 5; say(T().slow); }
    pop(it.x, it.y - 20, '−' + d + ' km', '#ffd2a8');
    if (!boss) advance(d);
    paintHud();
  }
  function slashBoss() {
    boss.hp--; boss.flash = 0.12; shake = 0.25; combo++; comboT = 1.3; beep(260, 0.1, 'square', 0.05, 0.6); juice(boss.x + rnd(-50, 50), boss.y + rnd(-25, 25), '#c9b8ff', 14);
    if (boss.hp <= 0) {
      juice(boss.x, boss.y, '#ffd54a', 80, 500); juice(boss.x, boss.y, '#c9b8ff', 60, 380); pop(boss.x, boss.y, '−600 km', '#ffd54a'); shake = 0.7; beep(80, 0.6, 'sawtooth', 0.09, 0.3);
      boss = null; bossIdx++; if (lives < 4) lives++; spawnT = 1; advance(600);
    }
    paintHud();
  }
  function segHit(ax, ay, bx, by, cx, cy, r) {
    var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l)) : 0;
    return Math.hypot(ax + dx * t - cx, ay + dy * t - cy) <= r;
  }
  function cut(a, b) {
    if (st !== 'play') return;
    var ang = Math.atan2(b.y - a.y, b.x - a.x);
    for (var i = items.length - 1; i >= 0 && st === 'play'; i--) {
      var it = items[i], extra = it.kind === 'clock' ? -6 : 10;   // yiyecek cömert, saat dar
      if (it && segHit(a.x, a.y, b.x, b.y, it.x, it.y, KINDS[it.kind].r + extra)) { items.splice(i, 1); slice(it, ang); }
    }
    if (boss && st === 'play') {
      var hit = segHit(a.x, a.y, b.x, b.y, boss.x, boss.y, 78);
      var inside = Math.hypot(b.x - boss.x, b.y - boss.y) <= 78;
      if (hit && !boss.inside) { boss.inside = inside; slashBoss(); } else if (boss) boss.inside = inside;
    }
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  cv.addEventListener('pointerdown', function (e) { down = true; lp = pos(e); if (boss) boss.inside = false; try { cv.setPointerCapture(e.pointerId); } catch (x) {} trail.push({ x: lp.x, y: lp.y, life: 0.18 }); cut(lp, { x: lp.x + 0.1, y: lp.y }); });
  cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); trail.push({ x: p.x, y: p.y, life: 0.18 }); if (Math.hypot(p.x - lp.x, p.y - lp.y) > 3) { cut(lp, p); lp = p; } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function () { down = false; }); });

  var after = 'start';
  function lose() { st = 'over'; after = 'continue'; show(T().over, Math.round(km).toLocaleString('tr-TR') + ' ' + T().overSub, T().again); }
  function win() { st = 'over'; after = 'start'; best = 0; save('ist_best_slash', 0); save('ist_slash_won', true); beep(520, 0.8, 'triangle', 0.07, 2); for (var i = 0; i < 6; i++) juice(rnd(0, W), rnd(0, H * 0.6), ['#ffd54a', '#ff6f9d', '#8fd8ff'][i % 3], 40, 360); paintHud(); show(T().win, T().winSub, T().replay); }

  function update(dt) {
    tm += dt; var k = slow > 0 ? 0.45 : 1, d = dt * k, grav = H * 1.1;
    if (slow > 0) slow -= dt; if (frenzy > 0) frenzy -= dt; if (shake > 0) shake -= dt; if (bannerT > 0) bannerT -= dt; if (hurt > 0) hurt -= dt;
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) { combo = 0; paintHud(); } }
    if (st === 'play') {
      spawnT -= d;
      if (spawnT <= 0) {
        if (boss) { spawn(FOOD[Math.floor(rnd(0, FOOD.length))]); spawnT = 1.6; }
        else { var n = frenzy > 0 ? 2 : 1 + Math.floor(rnd(0, 1.6 + bossIdx * 0.35)); for (var i = 0; i < n; i++) spawn(); spawnT = frenzy > 0 ? 0.28 : rnd(0.85, 1.35) - bossIdx * 0.08; }
      }
    }
    if (boss) { boss.t += d; boss.y += (H * 0.34 - boss.y) * Math.min(1, dt * 3); boss.x = W / 2 + Math.sin(boss.t * 1.1) * W * 0.28; if (boss.flash > 0) boss.flash -= dt; }
    items = items.filter(function (it) { it.vy += grav * d; it.x += it.vx * d; it.y += it.vy * d; it.rot += it.vr * d; return it.y < H + 80; });
    halves = halves.filter(function (h) { h.vy += grav * d; h.x += h.vx * d; h.y += h.vy * d; h.rot += h.vr * d; h.life -= d; return h.life > 0; });
    parts = parts.filter(function (p) { p.vy += 500 * d; p.x += p.vx * d; p.y += p.vy * d; p.life -= d; return p.life > 0; });
    splats = splats.filter(function (s) { s.life -= dt; return s.life > 0; });
    pops = pops.filter(function (p) { p.y -= 45 * dt; p.life -= dt; return p.life > 0; });
    trail = trail.filter(function (p) { p.life -= dt; return p.life > 0; });
  }

  var stars = []; for (var s = 0; s < 60; s++) stars.push([Math.random(), Math.random() * 0.7, rnd(0.5, 1.8)]);
  function draw() {
    var p = 1 - km / TOTAL;
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#080a1c'); bg.addColorStop(0.65, '#27184a'); bg.addColorStop(1, p > 0.6 ? '#c75c5a' : '#5a2a5e');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save(); if (shake > 0) g.translate(rnd(-1, 1) * shake * 16, rnd(-1, 1) * shake * 16);
    stars.forEach(function (q, i) { g.globalAlpha = 0.45 + Math.sin(tm * 2 + i) * 0.35; disc(g, q[0] * W, q[1] * H, q[2], '#fff'); });
    g.globalAlpha = 1; disc(g, W * 0.84, H * 0.16, 30, '#fde9c4'); disc(g, W * 0.84 + 12, H * 0.16 - 6, 27, '#16112e');
    // yol haritası: İstanbul → Makassar
    var x0 = 30, x1 = W - 30, yy = 34, qx = x0 + (x1 - x0) * p;
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.setLineDash([3, 7]); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ffab76'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, yy); g.lineTo(qx, yy); g.stroke(); disc(g, x0, yy, 4, '#ffd2a8'); disc(g, x1, yy, 6, '#ff6f7d'); disc(g, qx, yy, 7, '#fff');
    BOSSES.forEach(function (b, i) { disc(g, x0 + (x1 - x0) * (1 - b.at / TOTAL), yy, 4, i < bossIdx ? '#ffab76' : '#8a80b8'); });
    g.font = '600 12px Manrope, sans-serif'; g.fillStyle = 'rgba(243,233,220,.75)'; g.textAlign = 'left'; g.fillText('İstanbul', x0 - 6, yy + 20); g.textAlign = 'right'; g.fillText('Makassar', x1 + 6, yy + 20);
    splats.forEach(function (s2) { g.globalAlpha = Math.min(0.32, s2.life / 8); disc(g, s2.x, s2.y, s2.r, s2.c); for (var i = 0; i < 6; i++) disc(g, s2.x + Math.cos(s2.a + i) * s2.r * 1.4, s2.y + Math.sin(s2.a + i * 1.7) * s2.r * 1.3, s2.r * 0.18, s2.c); });
    g.globalAlpha = 1;
    if (boss) {
      g.save(); g.translate(boss.x, boss.y); g.shadowColor = '#9d7bff'; g.shadowBlur = 35;
      var col = boss.flash > 0 ? '#fff' : '#554a86';
      [[-48, 12, 34], [-18, -14, 44], [26, -10, 40], [52, 14, 30], [0, 18, 46]].forEach(function (c) { disc(g, c[0], c[1] + Math.sin(tm * 4 + c[0]) * 3, c[2], col); });
      g.shadowBlur = 0; g.strokeStyle = '#ff8f7d'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-34, -12); g.lineTo(-12, -2); g.moveTo(34, -12); g.lineTo(12, -2); g.moveTo(-18, 28); g.quadraticCurveTo(0, 14, 18, 28); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-60, 72, 120, 8); g.fillStyle = '#ff6f7d'; g.fillRect(-60, 72, 120 * boss.hp / boss.max, 8);
      g.restore();
    }
    items.forEach(function (it) { var S = SPR[it.kind]; g.save(); g.translate(it.x, it.y); g.rotate(it.rot); if (it.kind === 'clock' || it.kind === 'star') { g.shadowColor = KINDS[it.kind].juice; g.shadowBlur = 22; } g.drawImage(S.c, -S.s / 2, -S.s / 2, S.s, S.s); g.restore(); });
    halves.forEach(function (h) {
      var S = SPR[h.kind]; g.save(); g.globalAlpha = Math.min(1, h.life); g.translate(h.x, h.y); g.rotate(h.rot); g.rotate(h.a);
      g.beginPath(); g.rect(-S.s, h.side < 0 ? -S.s : 0, S.s * 2, S.s); g.clip(); g.rotate(-h.a); g.drawImage(S.c, -S.s / 2, -S.s / 2, S.s, S.s); g.restore();
    });
    parts.forEach(function (q) { g.globalAlpha = Math.min(1, q.life * 2); disc(g, q.x, q.y, q.s / 1.6, q.c); });
    g.globalAlpha = 1; g.textAlign = 'center'; g.font = '800 18px Manrope, sans-serif';
    pops.forEach(function (q) { g.globalAlpha = Math.min(1, q.life * 2); g.fillStyle = q.c; g.fillText(q.s, q.x, q.y); });
    g.globalAlpha = 1;
    if (trail.length > 1) {
      g.lineCap = 'round'; g.shadowColor = '#ffd2a8'; g.shadowBlur = 16;
      for (var i = 1; i < trail.length; i++) { g.strokeStyle = 'rgba(255,246,232,' + Math.min(1, trail[i].life * 6) + ')'; g.lineWidth = 1 + 11 * i / trail.length; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); }
      g.shadowBlur = 0;
    }
    if (bannerT > 0) { g.globalAlpha = Math.min(1, bannerT * 2); g.fillStyle = '#ffd2a8'; g.font = 'italic 600 ' + (W < 600 ? 40 : 52) + 'px Fraunces, serif'; g.fillText(banner, W / 2, H * 0.62); g.globalAlpha = 1; }
    g.restore();
    if (slow > 0) { g.fillStyle = 'rgba(120,190,255,.1)'; g.fillRect(0, 0, W, H); }
    if (hurt > 0) { g.fillStyle = 'rgba(255,50,70,' + hurt * 0.6 + ')'; g.fillRect(0, 0, W, H); }
  }

  function loop(ts) {
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    update(dt); draw();
    if (st === 'play' || (st === 'over' && (parts.length || halves.length))) raf = requestAnimationFrame(loop);
  }
  function run() { st = 'play'; overlay.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function pause() { cancelAnimationFrame(raf); down = false; if (st === 'play') { st = 'paused'; show(T().pause, '', T().go); } }
  ovB.addEventListener('click', function () {
    if (st === 'paused') { run(); return; }
    size(); reset(st === 'over' && after === 'continue' ? bossIdx : 0); run();
  });
  function labels() {
    var t = T();
    $('sl-lbl-km').textContent = t.km; $('sl-lbl-combo').textContent = t.combo; $('sl-lbl-best').textContent = t.best;
    if (st === 'idle') show(t.title, t.sub, t.start); else if (st === 'paused') show(t.pause, '', t.go);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.addEventListener('keydown', function (e) { if ($('pl-slash').classList.contains('active') && (e.key === 'p' || e.key === 'Escape')) pause(); });
  window.istSlashPause = pause;
  size(); reset(0); labels(); draw();
})();
