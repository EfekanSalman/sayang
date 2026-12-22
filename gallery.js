/*
  gallery.js — "Panayır Poligonu": hareketli lunapark, üç silah, güçlendirmeler, kombo, kırılan hedefler, iki boss. 60 saniye.
*/
(function () {
  'use strict';
  var cv = document.getElementById('gl-canvas');
  if (!cv) return;
  var g = cv.getContext('2d'), W = 800, H = 500, TAU = Math.PI * 2;

  var TXT = {
    tr: { title: 'Panayır Poligonu', sub: 'Vur, kır, parçala! Üç silah var (alttan ya da 1-2-3). Parlayan kutular güçlendirme verir. Kediye ateş etme.', start: 'Başla', again: 'Tekrar',
      score: 'Puan', time: 'Süre', best: 'Rekor', combo: 'Kombo', reload: 'Doluyor…', acc: 'İsabet', over: 'Süre doldu!', pause: 'Duraklatıldı', go: 'Devam', cat: 'Kediye değil!', gold: 'ALTIN!',
      w: ['Tabanca', 'Saçma', 'Tarak'], pw: { time: '+8 saniye', x2: 'Çift puan', slow: 'Ağır çekim', boom: 'BÜYÜK PATLAMA', ammo: 'Sınırsız mermi' }, boss: 'Dev palyaço balonu!', down: 'Patladı!',
      prize: ['Bir simit kazandın', 'Bir çay kazandın', 'Peluş ayıcık kazandın', 'Dev peluş ayı kazandın', 'Poligonun kraliçesi! Büyük ödül'] },
    id: { title: 'Arena Tembak Pasar Malam', sub: 'Tembak, pecahkan, hancurkan! Ada tiga senjata (di bawah atau 1-2-3). Kotak bercahaya memberi kekuatan. Jangan tembak kucing.', start: 'Mulai', again: 'Ulangi',
      score: 'Skor', time: 'Waktu', best: 'Rekor', combo: 'Kombo', reload: 'Mengisi…', acc: 'Akurasi', over: 'Waktu habis!', pause: 'Dijeda', go: 'Lanjut', cat: 'Jangan kucingnya!', gold: 'EMAS!',
      w: ['Pistol', 'Sebar', 'Otomatis'], pw: { time: '+8 detik', x2: 'Skor ganda', slow: 'Gerak lambat', boom: 'LEDAKAN BESAR', ammo: 'Peluru tak habis' }, boss: 'Balon badut raksasa!', down: 'Meletus!',
      prize: ['Kamu dapat simit', 'Kamu dapat teh', 'Kamu dapat boneka beruang', 'Kamu dapat beruang raksasa', 'Ratu arena! Hadiah utama'] },
    en: { title: 'Fairground Shooting Gallery', sub: 'Shoot, smash, shatter! Three weapons (tap below or keys 1-2-3). Glowing crates give power-ups. Do not shoot the cat.', start: 'Start', again: 'Again',
      score: 'Score', time: 'Time', best: 'Best', combo: 'Combo', reload: 'Reloading…', acc: 'Accuracy', over: 'Time is up!', pause: 'Paused', go: 'Resume', cat: 'Not the cat!', gold: 'GOLD!',
      w: ['Pistol', 'Shotgun', 'Rifle'], pw: { time: '+8 seconds', x2: 'Double score', slow: 'Slow motion', boom: 'BIG BOOM', ammo: 'Unlimited ammo' }, boss: 'Giant jester balloon!', down: 'Popped!',
      prize: ['You won a simit', 'You won a tea', 'You won a teddy bear', 'You won a giant bear', 'Gallery queen! Grand prize'] }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }
  function $(id) { return document.getElementById(id); }
  var overlay = $('gl-overlay'), ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn'), soundBtn = $('gl-sound');
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var ac = null, muted = !!store('ist_gl_muted', false);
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
  function paintSound() { soundBtn.innerHTML = window.istSoundIcon ? window.istSoundIcon(muted) : (muted ? 'off' : 'on'); soundBtn.setAttribute('aria-pressed', String(!muted)); }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_gl_muted', muted); paintSound(); });
  paintSound();

  var GUNS = [
    { mag: 8, rate: 0.16, reload: 0.7, rad: 8, dmg: 1, auto: false, kick: 1, snd: function () { beep(190, 0.11, 'sawtooth', 0.06, 0.3); } },
    { mag: 4, rate: 0.45, reload: 1.0, rad: 56, dmg: 2, auto: false, kick: 2.2, snd: function () { beep(110, 0.25, 'sawtooth', 0.09, 0.3); } },
    { mag: 30, rate: 0.095, reload: 1.2, rad: 10, dmg: 1, auto: true, kick: 0.6, snd: function () { beep(240, 0.06, 'square', 0.035, 0.4); } }
  ];
  var KINDS = {
    plate: { r: 27, pts: 10, spd: 1, col: '#f4efe6' }, bottle: { r: 24, pts: 15, spd: 0.9, col: '#6fd8a8' }, balloon: { r: 25, pts: 10, spd: 1.2, col: '#ff6f9d' },
    duck: { r: 26, pts: 20, spd: 1.5, col: '#ffd24a' }, gold: { r: 21, pts: 60, spd: 2.1, col: '#ffe27a' }, cat: { r: 28, pts: -30, spd: 0.85, col: '#ff8a8a' }, power: { r: 27, pts: 5, spd: 1.25, col: '#8fd8ff' }
  };
  var PW = ['time', 'x2', 'slow', 'boom', 'ammo'];

  var st = 'idle', raf = null, last = 0, tm = 0;
  var targets, parts, pops, holes, gun, ammo, reloadT, cool, score, combo, comboT, timeLeft, shots, hits, spawnT, recoil, flash, shake, x2, slow, inf, boss, bossDone, banner, bannerT, held = false, mouse = { x: 400, y: 250 };
  var best = store('ist_best_gallery', 0); $('gl-best').textContent = best;

  function rowY(i) { return H * (0.29 + i * 0.205); }
  function rowDir(i) { return i === 1 ? -1 : 1; }
  function size() {
    var narrow = window.innerWidth < 600, dpr = Math.min(2, window.devicePixelRatio || 1);
    W = narrow ? 500 : 800; H = narrow ? 660 : 500; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); mouse = { x: W / 2, y: H / 2 };
  }
  function reset() {
    targets = []; parts = []; pops = []; holes = []; gun = 0; ammo = [8, 4, 30]; reloadT = 0; cool = 0; score = 0; combo = 0; comboT = 0; timeLeft = 60; shots = 0; hits = 0; spawnT = 0.3;
    recoil = 0; flash = 0; shake = 0; x2 = 0; slow = 0; inf = 0; boss = null; bossDone = [false, false]; bannerT = 0; held = false;
    for (var i = 0; i < 3; i++) for (var k = 0; k < 3; k++) spawn(i, k * W / 3 + rnd(0, 60));
    paintHud();
  }
  function pickKind() {
    var r = Math.random();
    return r < 0.04 ? 'gold' : r < 0.12 ? 'cat' : r < 0.19 ? 'power' : r < 0.42 ? 'plate' : r < 0.6 ? 'bottle' : r < 0.8 ? 'balloon' : 'duck';
  }
  function spawn(row, off) {
    var kind = pickKind(), K = KINDS[kind], dir = rowDir(row), x = dir > 0 ? -40 + (off || 0) : W + 40 - (off || 0);
    targets.push({ kind: kind, x: x, y: rowY(row), row: row, vx: dir * (75 + row * 22) * K.spd, r: K.r, t: rnd(0, 6), pw: PW[Math.floor(rnd(0, PW.length))] });
  }
  function paintHud() {
    $('gl-score').textContent = score; $('gl-time').textContent = Math.ceil(Math.max(0, timeLeft)); $('gl-combo').textContent = combo > 1 ? '×' + combo : '–';
  }
  function show(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.textContent = c; }
  function say(s) { banner = s; bannerT = 1.3; }
  function burst(x, y, c, n, sp) { for (var i = 0; i < n && parts.length < 360; i++) { var a = rnd(0, TAU), v = rnd(60, sp || 260); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: rnd(0.3, 0.75), c: c, s: rnd(3, 8), a: rnd(0, TAU), va: rnd(-12, 12) }); } }
  function pop(x, y, s, c) { pops.push({ x: x, y: y, s: s, c: c, life: 0.95 }); }
  function addScore(x, y, base, c) {
    var mult = (1 + Math.floor(combo / 5) * 0.5) * (x2 > 0 ? 2 : 1), gain = Math.round(base * mult); score += gain; pop(x, y, '+' + gain, c || '#fff');
  }

  function shatter(t) {
    var K = KINDS[t.kind], i = targets.indexOf(t); if (i < 0) return; targets.splice(i, 1);
    burst(t.x, t.y, K.col, t.kind === 'plate' || t.kind === 'bottle' ? 20 : 14);
    if (t.kind === 'cat') { score = Math.max(0, score + K.pts); combo = 0; beep(150, 0.3, 'sawtooth', 0.06, 0.5); pop(t.x, t.y, T().cat + ' ' + K.pts, '#ff8a8a'); paintHud(); return; }
    hits++; combo++; comboT = 2.8;
    beep(t.kind === 'plate' || t.kind === 'bottle' ? 1500 : 620, 0.09, t.kind === 'balloon' ? 'square' : 'triangle', 0.05, t.kind === 'plate' || t.kind === 'bottle' ? 0.5 : 1.8);
    addScore(t.x, t.y, K.pts, t.kind === 'gold' ? '#ffd54a' : '#fff');
    if (t.kind === 'gold') { say(T().gold); burst(t.x, t.y, '#ffd54a', 34, 380); beep(880, 0.35, 'triangle', 0.06, 2); }
    if (t.kind === 'power') {
      say(T().pw[t.pw]); beep(400, 0.35, 'triangle', 0.07, 2.5);
      if (t.pw === 'time') timeLeft = Math.min(75, timeLeft + 8);
      if (t.pw === 'x2') x2 = 8;
      if (t.pw === 'slow') slow = 6;
      if (t.pw === 'ammo') { inf = 6; reloadT = 0; ammo = [8, 4, 30]; }
      if (t.pw === 'boom') {
        shake = 0.7; flash = 0.12; beep(80, 0.6, 'sawtooth', 0.1, 0.3);
        targets.slice().forEach(function (o) { if (o.kind !== 'cat' && o.kind !== 'power') { targets.splice(targets.indexOf(o), 1); burst(o.x, o.y, KINDS[o.kind].col, 14); addScore(o.x, o.y, KINDS[o.kind].pts); hits++; } });
        if (boss) hitBoss(8);
      }
    }
    paintHud();
  }
  function hitBoss(d) {
    boss.hp -= d; boss.flash = 0.1; shake = Math.max(shake, 0.2); burst(boss.x + rnd(-30, 30), boss.y + rnd(-30, 30), '#ff8f7d', 6); beep(300, 0.07, 'square', 0.045, 0.7);
    if (boss.hp <= 0) {
      burst(boss.x, boss.y, '#ff6f9d', 60, 480); burst(boss.x, boss.y, '#ffd54a', 50, 380); addScore(boss.x, boss.y, 200, '#ffd54a'); say(T().down); shake = 0.8; beep(70, 0.7, 'sawtooth', 0.1, 0.3); boss = null; timeLeft = Math.min(75, timeLeft + 4);
    }
    paintHud();
  }

  var BTN = { w: 108, h: 36 };
  function btnRect(i) { var w = Math.min(BTN.w, (W - 40) / 3 - 8); return { x: W / 2 - (w * 3 + 16) / 2 + i * (w + 8), y: H - 46, w: w, h: BTN.h }; }
  function pickGun(i) { if (gun === i) return; gun = i; reloadT = 0; if (ammo[i] <= 0) reload(); beep(500, 0.06, 'square', 0.03, 1.4); }
  function reload() { var G = GUNS[gun]; if (reloadT > 0 || ammo[gun] >= G.mag) return; reloadT = G.reload; beep(300, 0.1, 'square', 0.03, 1.5); }
  function shoot(px, py) {
    if (st !== 'play' || cool > 0 || reloadT > 0) return;
    var G = GUNS[gun]; if (ammo[gun] <= 0) { reload(); return; }
    if (inf <= 0) ammo[gun]--;
    cool = G.rate; shots++; recoil = G.kick; flash = Math.max(flash, 0.04); G.snd(); if (gun === 1) shake = Math.max(shake, 0.22);
    var found = [];
    targets.forEach(function (t) { if (Math.hypot(px - t.x, py - t.y) < t.r + G.rad && !(gun === 1 && t.kind === 'cat' && Math.hypot(px - t.x, py - t.y) > t.r)) found.push(t); });
    if (gun !== 1 && found.length > 1) found = [found.sort(function (a, b) { return Math.hypot(px - a.x, py - a.y) - Math.hypot(px - b.x, py - b.y); })[0]];
    if (gun === 1) for (var i = 0; i < 9; i++) holes.push({ x: px + rnd(-40, 40), y: py + rnd(-40, 40), life: 2.5 }); else holes.push({ x: px, y: py, life: 4 });
    var onBoss = boss && Math.hypot(px - boss.x, py - boss.y) < 62 + G.rad / 2;
    if (onBoss) { hits++; hitBoss(G.dmg); }
    found.forEach(shatter);
    if (!found.length && !onBoss && gun !== 2) { combo = 0; paintHud(); }
    if (ammo[gun] <= 0) reload();
  }

  function end() {
    st = 'over'; held = false; cancelAnimationFrame(raf);
    var isBest = score > best; if (isBest) { best = score; save('ist_best_gallery', best); $('gl-best').textContent = best; }
    var acc = shots ? Math.min(100, Math.round(hits / shots * 100)) : 0, pi = score >= 2200 ? 4 : score >= 1500 ? 3 : score >= 900 ? 2 : score >= 400 ? 1 : 0;
    show(T().over, T().prize[pi] + ' · ' + T().score + ': ' + score + ' · ' + T().acc + ': ' + acc + '%' + (isBest ? ' · ' + T().best + '!' : ''), T().again);
  }
  function update(dt) {
    tm += dt; timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; paintHud(); end(); return; }
    var k = slow > 0 ? 0.4 : 1, d = dt * k;
    if (x2 > 0) x2 -= dt; if (slow > 0) slow -= dt; if (inf > 0) inf -= dt; if (cool > 0) cool -= dt; if (shake > 0) shake -= dt; if (flash > 0) flash -= dt; if (bannerT > 0) bannerT -= dt;
    if (recoil > 0) recoil = Math.max(0, recoil - dt * 8);
    if (reloadT > 0) { reloadT -= dt; if (reloadT <= 0) { reloadT = 0; ammo[gun] = GUNS[gun].mag; } }
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
    if (held && GUNS[gun].auto) shoot(mouse.x, mouse.y);
    [42, 17].forEach(function (at, i) { if (!bossDone[i] && timeLeft <= at && !boss) { bossDone[i] = true; boss = { hp: 14 + i * 8, max: 14 + i * 8, x: -70, y: rowY(1), t: 0, flash: 0 }; say(T().boss); beep(120, 0.6, 'sawtooth', 0.07, 1.8); } });
    if (boss) { boss.t += d; if (boss.flash > 0) boss.flash -= dt; var tx = W / 2 + Math.sin(boss.t * 1.2) * W * 0.34; boss.x += (tx - boss.x) * Math.min(1, dt * 3); boss.y = rowY(1) + Math.sin(boss.t * 2.3) * 60; }
    spawnT -= d; if (spawnT <= 0) { spawn(Math.floor(rnd(0, 3))); spawnT = rnd(0.28, 0.6); }
    targets = targets.filter(function (t) {
      t.x += t.vx * d; t.t += d;
      if (t.kind === 'balloon' || t.kind === 'gold') t.y = rowY(t.row) + Math.sin(t.t * 3) * 16;
      return t.x > -90 && t.x < W + 90;
    });
    parts = parts.filter(function (p) { p.vy += 520 * d; p.x += p.vx * d; p.y += p.vy * d; p.a += p.va * d; p.life -= d; return p.life > 0; });
    holes = holes.filter(function (h) { h.life -= dt; return h.life > 0; });
    pops = pops.filter(function (p) { p.y -= 42 * dt; p.life -= dt; return p.life > 0; });
    paintHud();
  }

  function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function star(r, c) { g.fillStyle = c; g.beginPath(); for (var i = 0; i < 10; i++) { var a = i / 10 * TAU - Math.PI / 2, s = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.fill(); }
  function drawTarget(t) {
    var r = t.r; g.save(); g.translate(t.x, t.y);
    if (t.kind !== 'balloon' && t.kind !== 'gold' && t.kind !== 'power') { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, r * 0.7); g.lineTo(0, 46); g.stroke(); }
    if (t.kind === 'plate') { disc(0, 0, r, '#f4efe6'); g.lineWidth = 4; g.strokeStyle = '#2f62c9'; g.beginPath(); g.arc(0, 0, r - 6, 0, TAU); g.stroke(); disc(0, 0, r * 0.32, '#e0415a'); disc(0, 0, r * 0.12, '#fff'); }
    else if (t.kind === 'bottle') { var gr = g.createLinearGradient(-14, 0, 14, 0); gr.addColorStop(0, '#2a8a68'); gr.addColorStop(0.5, '#8ff0c4'); gr.addColorStop(1, '#1d6a50'); g.fillStyle = gr; g.beginPath(); g.moveTo(-5, -28); g.lineTo(5, -28); g.lineTo(5, -13); g.quadraticCurveTo(14, -7, 14, 3); g.lineTo(14, 27); g.lineTo(-14, 27); g.lineTo(-14, 3); g.quadraticCurveTo(-14, -7, -5, -13); g.closePath(); g.fill(); g.fillStyle = '#ffd2a8'; g.fillRect(-14, 6, 28, 11); }
    else if (t.kind === 'balloon') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, r); g.quadraticCurveTo(8 * Math.sin(t.t * 4), r + 14, 0, r + 28); g.stroke(); var b = g.createRadialGradient(-8, -10, 2, 0, 0, r + 4); b.addColorStop(0, '#ffc0d6'); b.addColorStop(1, '#d9246a'); g.fillStyle = b; g.beginPath(); g.ellipse(0, 0, r * 0.86, r, 0, 0, TAU); g.fill(); }
    else if (t.kind === 'duck') { if (t.vx < 0) g.scale(-1, 1); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(-4, 8, r, r * 0.66, 0, 0, TAU); g.fill(); disc(13, -11, r * 0.48, '#ffd24a'); g.fillStyle = '#ff7a2a'; g.beginPath(); g.moveTo(22, -12); g.lineTo(37, -7); g.lineTo(22, -3); g.fill(); disc(16, -15, 2.8, '#20102a'); g.fillStyle = '#f0b01e'; g.beginPath(); g.ellipse(-8, 8, r * 0.45, r * 0.26, -0.3, 0, TAU); g.fill(); }
    else if (t.kind === 'gold') { g.shadowColor = '#ffd54a'; g.shadowBlur = 22; g.rotate(t.t * 2); star(r + 3, '#ffd54a'); }
    else if (t.kind === 'cat') { g.fillStyle = '#2b2440'; g.beginPath(); g.moveTo(-r * 0.75, -r * 0.3); g.lineTo(-r * 0.62, -r * 1.05); g.lineTo(-r * 0.12, -r * 0.62); g.lineTo(r * 0.12, -r * 0.62); g.lineTo(r * 0.62, -r * 1.05); g.lineTo(r * 0.75, -r * 0.3); g.fill(); disc(0, 0, r * 0.82, '#2b2440'); g.strokeStyle = '#ff8a8a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 4, 0, TAU); g.stroke(); disc(-8, -5, 4.5, '#b8ff8a'); disc(8, -5, 4.5, '#b8ff8a'); disc(0, 6, 3, '#ff8aa8'); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, 9); g.lineTo(-24, 6); g.moveTo(-5, 12); g.lineTo(-22, 16); g.moveTo(5, 9); g.lineTo(24, 6); g.moveTo(5, 12); g.lineTo(22, 16); g.stroke(); }
    else {
      g.shadowColor = '#8fd8ff'; g.shadowBlur = 20 + Math.sin(t.t * 8) * 8; g.rotate(Math.sin(t.t * 3) * 0.18);
      g.fillStyle = '#17305c'; g.fillRect(-r, -r, r * 2, r * 2); g.shadowBlur = 0; g.strokeStyle = '#8fd8ff'; g.lineWidth = 3; g.strokeRect(-r + 2, -r + 2, r * 2 - 4, r * 2 - 4);
      g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (t.pw === 'time') { g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.moveTo(0, -9); g.lineTo(0, 0); g.lineTo(7, 4); g.stroke(); }
      else if (t.pw === 'x2') { g.font = '800 22px Manrope, sans-serif'; g.fillText('×2', 0, 1); }
      else if (t.pw === 'slow') { g.beginPath(); g.moveTo(-10, -13); g.lineTo(10, -13); g.lineTo(-10, 13); g.lineTo(10, 13); g.closePath(); g.stroke(); }
      else if (t.pw === 'boom') { star(17, '#ffb347'); }
      else { for (var i = -1; i <= 1; i++) g.fillRect(i * 9 - 3, -10, 6, 20); }
    }
    g.restore();
  }
  function scene() {
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b0a22'); bg.addColorStop(0.55, '#2c1650'); bg.addColorStop(1, '#7a2f56'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // dönme dolap
    var cx = W * 0.78, cy = H * 0.4, R = H * 0.27, i, a;
    g.strokeStyle = 'rgba(255,210,168,.18)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(cx - R * 0.6, H); g.lineTo(cx, cy); g.lineTo(cx + R * 0.6, H); g.stroke();
    for (i = 0; i < 10; i++) { a = tm * 0.25 + i * TAU / 10; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); g.globalAlpha = 0.5; disc(cx + Math.cos(a) * R, cy + Math.sin(a) * R + 7, 9, ['#ffab76', '#ff6f9d', '#8fd8ff'][i % 3]); g.globalAlpha = 1; }
    // çadırlar
    for (i = 0; i < 4; i++) { var tx = W * (0.08 + i * 0.19), ty = H * 0.72; g.fillStyle = i % 2 ? 'rgba(120,36,74,.75)' : 'rgba(72,38,110,.75)'; g.beginPath(); g.moveTo(tx - 70, ty); g.lineTo(tx, ty - 74); g.lineTo(tx + 70, ty); g.lineTo(tx + 58, H); g.lineTo(tx - 58, H); g.fill(); }
    // tente ve ampuller
    for (i = 0; i < W / 50; i++) { g.fillStyle = i % 2 ? '#f3e9dc' : '#c93a58'; g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50 + 50, 0); g.lineTo(i * 50 + 50, 34); g.arc(i * 50 + 25, 34, 25, 0, Math.PI); g.fill(); }
    for (i = 0; i <= W / 34; i++) { var on = Math.floor(tm * 4 + i) % 3; g.globalAlpha = on ? 0.55 : 1; disc(i * 34 + 8, 72 + Math.sin(i * 0.8 + tm) * 5, 4, '#ffd58a'); }
    g.globalAlpha = 1;
    for (i = 0; i < 3; i++) { var y = rowY(i) + 46; g.fillStyle = '#4b2044'; g.fillRect(0, y, W, 9); g.fillStyle = 'rgba(255,210,168,.5)'; var off = ((tm * 60 * rowDir(i) * (slow > 0 ? 0.4 : 1)) % 40 + 40) % 40; for (var x = off - 40; x < W; x += 40) g.fillRect(x, y + 3, 16, 3); }
    g.fillStyle = '#1c0b24'; g.fillRect(0, H - 58, W, 58); g.fillStyle = '#8a3c5c'; g.fillRect(0, H - 58, W, 5);
  }
  function draw() {
    g.save(); if (shake > 0) g.translate(rnd(-1, 1) * shake * 16, rnd(-1, 1) * shake * 16);
    scene();
    targets.forEach(drawTarget);
    if (boss) {
      g.save(); g.translate(boss.x, boss.y); g.shadowColor = '#ff6f9d'; g.shadowBlur = 30; disc(0, 0, 58, boss.flash > 0 ? '#fff' : '#e0415a'); g.shadowBlur = 0;
      g.fillStyle = '#ffab76'; g.beginPath(); g.moveTo(-50, -30); g.lineTo(-64, -80); g.lineTo(-18, -52); g.lineTo(0, -92); g.lineTo(18, -52); g.lineTo(64, -80); g.lineTo(50, -30); g.fill();
      disc(-19, -10, 11, '#fff'); disc(19, -10, 11, '#fff'); disc(-19, -8, 5, '#20102a'); disc(19, -8, 5, '#20102a'); disc(0, 8, 10, '#ffd54a');
      g.strokeStyle = '#3a0c1c'; g.lineWidth = 5; g.beginPath(); g.arc(0, 14, 28, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-55, 68, 110, 9); g.fillStyle = '#ffd54a'; g.fillRect(-55, 68, 110 * boss.hp / boss.max, 9); g.restore();
    }
    holes.forEach(function (h) { g.globalAlpha = Math.min(1, h.life); disc(h.x, h.y, 2.6, '#0a0612'); });
    g.globalAlpha = 1;
    parts.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 2); g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.s, -p.s * 0.6); g.lineTo(p.s, -p.s * 0.2); g.lineTo(0, p.s); g.fill(); g.restore(); });
    g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 18px Manrope, sans-serif';
    pops.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 1.6); g.fillStyle = p.c; g.fillText(p.s, p.x, p.y); });
    g.globalAlpha = 1;
    if (bannerT > 0) { g.globalAlpha = Math.min(1, bannerT * 2); g.font = 'italic 600 ' + (W < 600 ? 36 : 50) + 'px Fraunces, serif'; g.lineWidth = 6; g.strokeStyle = '#20102a'; g.strokeText(banner, W / 2, H * 0.47); g.fillStyle = '#ffd2a8'; g.fillText(banner, W / 2, H * 0.47); g.globalAlpha = 1; }
    g.restore();
    // güçlendirme göstergeleri
    var chips = []; if (x2 > 0) chips.push(T().pw.x2 + ' ' + Math.ceil(x2)); if (slow > 0) chips.push(T().pw.slow + ' ' + Math.ceil(slow)); if (inf > 0) chips.push(T().pw.ammo + ' ' + Math.ceil(inf));
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '700 13px Manrope, sans-serif';
    chips.forEach(function (c, i) { g.fillStyle = 'rgba(10,8,30,.75)'; g.fillRect(10, 90 + i * 26, g.measureText(c).width + 18, 22); g.fillStyle = '#8fd8ff'; g.fillText(c, 19, 101 + i * 26); });
    // mermi ve silahlar
    var mag = GUNS[gun].mag, bw = Math.min(12, (W - 160) / mag);
    for (var a = 0; a < mag; a++) { g.fillStyle = a < ammo[gun] ? '#ffd58a' : 'rgba(255,255,255,.18)'; g.fillRect(W / 2 - mag * bw / 2 + a * bw, H - 72, bw - 3, 10); }
    if (reloadT > 0) { g.textAlign = 'center'; g.fillStyle = '#8fd8ff'; g.fillText(T().reload, W / 2, H - 86); }
    g.textAlign = 'center';
    for (var i = 0; i < 3; i++) { var q = btnRect(i); g.fillStyle = i === gun ? '#f3e9dc' : 'rgba(243,233,220,.1)'; g.fillRect(q.x, q.y, q.w, q.h); g.strokeStyle = 'rgba(243,233,220,.35)'; g.lineWidth = 1; g.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1); g.fillStyle = i === gun ? '#14070d' : '#f3e9dc'; g.fillText((i + 1) + ' · ' + T().w[i], q.x + q.w / 2, q.y + q.h / 2 + 1); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, H - 5, W, 5); g.fillStyle = timeLeft < 10 ? '#ff6f6f' : '#8fd8ff'; g.fillRect(0, H - 5, W * Math.min(1, timeLeft / 60), 5);
    if (st === 'play') {
      var mx = mouse.x, my = mouse.y - recoil * 6, rr = (gun === 1 ? GUNS[1].rad : 19) + recoil * 6;
      g.strokeStyle = reloadT > 0 ? '#8fd8ff' : '#ff4d79'; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, rr, 0, TAU); g.moveTo(mx - rr - 8, my); g.lineTo(mx - 6, my); g.moveTo(mx + 6, my); g.lineTo(mx + rr + 8, my); g.moveTo(mx, my - rr - 8); g.lineTo(mx, my - 6); g.moveTo(mx, my + 6); g.lineTo(mx, my + rr + 8); g.stroke();
      disc(mx, my, 2, '#ff4d79');
    }
    if (flash > 0) { g.fillStyle = 'rgba(255,240,200,' + Math.min(0.5, flash * 4) + ')'; g.fillRect(0, 0, W, H); }
  }
  function loop(ts) {
    if (st !== 'play') return;
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    update(dt); draw();
    if (st === 'play') raf = requestAnimationFrame(loop);
  }
  function run() { st = 'play'; overlay.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function pause() { held = false; if (st !== 'play') return; st = 'paused'; cancelAnimationFrame(raf); show(T().pause, '', T().go); }
  ovB.addEventListener('click', function () { if (st !== 'paused') { size(); reset(); } run(); });

  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  cv.addEventListener('pointermove', function (e) { mouse = pos(e); });
  cv.addEventListener('pointerdown', function (e) {
    if (e.button === 2 || st !== 'play') return;
    var p = pos(e);
    for (var i = 0; i < 3; i++) { var q = btnRect(i); if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y - 6 && p.y <= q.y + q.h + 6) { pickGun(i); return; } }
    mouse = p; held = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} shoot(p.x, p.y);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function () { held = false; }); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (!$('pl-gallery').classList.contains('active') || st !== 'play') return;
    if (e.key === '1' || e.key === '2' || e.key === '3') pickGun(+e.key - 1);
    else if (e.key === 'r' || e.key === 'R') reload();
    else if (e.key === 'p' || e.key === 'Escape') pause();
    else if (e.key === ' ') { shoot(mouse.x, mouse.y); e.preventDefault(); }
  });
  function labels() {
    var t = T();
    $('gl-lbl-score').textContent = t.score; $('gl-lbl-time').textContent = t.time; $('gl-lbl-best').textContent = t.best; $('gl-lbl-combo').textContent = t.combo;
    if (st === 'idle') show(t.title, t.sub, t.start); else if (st === 'paused') show(t.pause, '', t.go);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istGalleryPause = pause;
  size(); reset(); labels(); draw();
})();
