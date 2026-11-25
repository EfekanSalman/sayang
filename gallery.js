/*
  gallery.js — "Panayır Poligonu": nişan al, tıkla/dokun, vur.
  Üç sıra hareketli hedef, 6 mermilik şarjör, kombo, altın hedef, vurmaman gereken kedi, 60 saniyelik tur ve ödüller.
*/
(function () {
  'use strict';
  var cv = document.getElementById('gl-canvas');
  if (!cv) return;

  var W = 800, H = 500;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  var g = cv.getContext('2d'); g.scale(dpr, dpr);

  var TXT = {
    tr: { title: 'Panayır Poligonu', sub: 'Hedefleri vur! 60 saniyen var. Altın yıldız bonus, kediye ateş etme. Şarjör 6 mermi: boşalınca otomatik dolar.', start: 'Başla', again: 'Tekrar',
      score: 'Puan', time: 'Süre', best: 'Rekor', ammo: 'Mermi', reload: 'Doluyor…', combo: 'Kombo', acc: 'İsabet', hits: 'vuruş', over: 'Süre doldu!', pause: 'Duraklatıldı', go: 'Devam',
      cat: 'Kediye değil!', gold: 'ALTIN!', prize: ['Bir simit kazandın 🥯', 'Bir çay kazandın ☕', 'Peluş ayıcık kazandın 🧸', 'Dev peluş ayı kazandın 🐻', 'Poligonun kraliçesi! Büyük ödül 👑'] },
    id: { title: 'Arena Tembak Pasar Malam', sub: 'Tembak semua target! Waktumu 60 detik. Bintang emas bonus, jangan tembak kucing. Magasin 6 peluru, isi ulang otomatis.', start: 'Mulai', again: 'Ulangi',
      score: 'Skor', time: 'Waktu', best: 'Rekor', ammo: 'Peluru', reload: 'Mengisi…', combo: 'Kombo', acc: 'Akurasi', hits: 'kena', over: 'Waktu habis!', pause: 'Dijeda', go: 'Lanjut',
      cat: 'Jangan kucingnya!', gold: 'EMAS!', prize: ['Kamu dapat simit 🥯', 'Kamu dapat teh ☕', 'Kamu dapat boneka beruang 🧸', 'Kamu dapat beruang raksasa 🐻', 'Ratu arena! Hadiah utama 👑'] },
    en: { title: 'Fairground Shooting Gallery', sub: 'Shoot the targets! You have 60 seconds. Golden star is a bonus, don\'t shoot the cat. 6-round clip, auto-reload.', start: 'Start', again: 'Again',
      score: 'Score', time: 'Time', best: 'Best', ammo: 'Ammo', reload: 'Reloading…', combo: 'Combo', acc: 'Accuracy', hits: 'hits', over: 'Time\'s up!', pause: 'Paused', go: 'Resume',
      cat: 'Not the cat!', gold: 'GOLD!', prize: ['You won a simit 🥯', 'You won a tea ☕', 'You won a teddy bear 🧸', 'You won a giant bear 🐻', 'Gallery queen! Grand prize 👑'] }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }

  var overlay = document.getElementById('gl-overlay');
  var ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn');
  var soundBtn = document.getElementById('gl-sound');
  var elBest = document.getElementById('gl-best');

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var ac = null, muted = !!store('ist_gl_muted', false);
  function beep(f, d, type, vol, slide) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), gn = ac.createGain();
      o.type = type || 'square'; o.frequency.value = f;
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), ac.currentTime + d);
      gn.gain.value = vol || 0.04; gn.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.connect(gn); gn.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) {}
  }
  var SFX = {
    shot: function () { beep(180, 0.12, 'sawtooth', 0.06, 0.3); },
    hit: function () { beep(660, 0.1, 'triangle', 0.05, 1.6); },
    gold: function () { beep(880, 0.3, 'triangle', 0.06, 2); },
    bad: function () { beep(150, 0.3, 'sawtooth', 0.06, 0.5); },
    click: function () { beep(90, 0.05, 'square', 0.03); },
    reload: function () { beep(300, 0.1, 'square', 0.03, 1.5); }
  };
  function paintSound() { soundBtn.textContent = muted ? '🔇' : '🔊'; }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_gl_muted', muted); paintSound(); });
  paintSound();

  /* hedef türleri: ico, r (yarıçap), puan, hız çarpanı */
  var KINDS = {
    balloon: { ico: '🎈', r: 24, pts: 10, spd: 1.25 },
    simit:   { ico: '🥯', r: 28, pts: 15, spd: 1.0 },
    gull:    { ico: '🕊️', r: 24, pts: 20, spd: 1.7 },
    gold:    { ico: '⭐', r: 20, pts: 50, spd: 2.0 },
    heart:   { ico: '💗', r: 22, pts: 10, spd: 1.3 },
    cat:     { ico: '🐈', r: 30, pts: -30, spd: 0.9 }
  };
  var ROWS = [{ y: 150, dir: 1, base: 90 }, { y: 265, dir: -1, base: 120 }, { y: 380, dir: 1, base: 150 }];

  var st = 'idle', raf = null, last = 0, tm = 0;
  var targets, holes, parts, pops, ammo, reloadT, score, combo, comboT, timeLeft, shots, hits, spawnT, recoil, flash, mouse, best = store('ist_best_gallery', 0), bannerT, bannerTxt;
  elBest.textContent = best;
  mouse = { x: W / 2, y: H / 2 };

  function reset() {
    targets = []; holes = []; parts = []; pops = []; ammo = 6; reloadT = 0; score = 0; combo = 0; comboT = 0;
    timeLeft = 60; shots = 0; hits = 0; spawnT = 0.2; recoil = 0; flash = 0; bannerT = 0; bannerTxt = '';
    ROWS.forEach(function (row, i) { for (var k = 0; k < 3; k++) spawn(i, k * 260 + rnd(0, 80)); });
    paintHud();
  }

  function pickKind() {
    var r = Math.random();
    if (r < 0.04) return 'gold';
    if (r < 0.14) return 'cat';
    if (r < 0.22) return 'heart';
    if (r < 0.5) return 'balloon';
    if (r < 0.8) return 'simit';
    return 'gull';
  }
  function spawn(rowIdx, xOff) {
    var row = ROWS[rowIdx], kind = pickKind(), K = KINDS[kind];
    var x = row.dir > 0 ? -40 + (xOff || 0) : W + 40 - (xOff || 0);
    var sp = row.base * K.spd * (1 + (60 - Math.max(timeLeft, 0)) / 150);
    targets.push({ kind: kind, x: x, y: row.y, vx: row.dir * sp, r: K.r, t: rnd(0, 6), row: rowIdx, down: 0, dead: false });
  }

  function paintHud() {
    document.getElementById('gl-score').textContent = score;
    document.getElementById('gl-time').textContent = Math.ceil(Math.max(0, timeLeft));
    document.getElementById('gl-combo').textContent = combo > 1 ? '×' + combo : '–';
  }
  function showOverlay(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.textContent = c; }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(60, 260); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(0.3, 0.7), max: 0.7, c: color, s: rnd(2, 5) }); }
  }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c, life: 0.9 }); }

  function shoot(px, py) {
    if (st !== 'play') return;
    if (reloadT > 0) return;
    if (ammo <= 0) { SFX.click(); return; }
    ammo--; shots++; recoil = 1; flash = 0.08; SFX.shot();
    holes.push({ x: px, y: py, life: 6 });
    var hit = null, bestD = 1e9;
    targets.forEach(function (t) {
      if (t.dead) return;
      var d = Math.hypot(px - t.x, py - t.y);
      if (d < t.r + 4 && d < bestD) { hit = t; bestD = d; }
    });
    if (hit) {
      var K = KINDS[hit.kind]; hit.dead = true; hit.down = 0.35;
      if (hit.kind === 'cat') {
        score = Math.max(0, score + K.pts); combo = 0; SFX.bad(); pop(hit.x, hit.y, T().cat + ' ' + K.pts, '#ff8a8a'); burst(hit.x, hit.y, '#ff8a8a', 12);
      } else {
        hits++; combo++; comboT = 2.5;
        var mult = 1 + Math.floor(combo / 5) * 0.5, bull = bestD < hit.r * 0.35 ? 5 : 0;
        var gain = Math.round(K.pts * mult) + bull;
        score += gain;
        if (hit.kind === 'heart') { ammo = 6; timeLeft = Math.min(75, timeLeft + 3); pop(hit.x, hit.y - 24, '+3 ' + T().time, '#8fe3ff'); }
        if (hit.kind === 'gold') { SFX.gold(); bannerT = 1.2; bannerTxt = T().gold; burst(hit.x, hit.y, '#ffd54a', 30); } else SFX.hit();
        pop(hit.x, hit.y, '+' + gain + (bull ? ' ◎' : ''), hit.kind === 'gold' ? '#ffd54a' : '#fff');
        burst(hit.x, hit.y, hit.kind === 'balloon' ? '#ff7e9d' : '#ffd58a', 12);
      }
      paintHud();
    } else if (combo > 0) { combo = 0; paintHud(); }
    if (ammo <= 0) startReload();
  }
  function startReload() { if (reloadT > 0) return; reloadT = 0.9; SFX.reload(); }

  function endRound() {
    st = 'over'; cancelAnimationFrame(raf);
    var isBest = score > best; if (isBest) { best = score; save('ist_best_gallery', best); elBest.textContent = best; }
    var acc = shots ? Math.round(hits / shots * 100) : 0;
    var pi = score >= 900 ? 4 : score >= 650 ? 3 : score >= 400 ? 2 : score >= 200 ? 1 : 0;
    showOverlay(T().over + ' ' + T().prize[pi], T().score + ': ' + score + ' · ' + T().acc + ': ' + acc + '% (' + hits + ' ' + T().hits + ')' + (isBest ? ' · 🏆' : ''), T().again);
  }

  function update(dt) {
    tm += dt;
    timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; paintHud(); endRound(); return; }
    if (reloadT > 0) { reloadT -= dt; if (reloadT <= 0) { reloadT = 0; ammo = 6; } }
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) { combo = 0; } }
    if (recoil > 0) recoil = Math.max(0, recoil - dt * 6);
    if (flash > 0) flash -= dt;
    if (bannerT > 0) bannerT -= dt;

    spawnT -= dt;
    if (spawnT <= 0) { spawn(Math.floor(Math.random() * 3)); spawnT = rnd(0.5, 1.1); }
    targets = targets.filter(function (t) {
      if (t.dead) { t.down -= dt; return t.down > 0; }
      t.x += t.vx * dt; t.t += dt;
      if (t.kind === 'balloon') t.y = ROWS[t.row].y + Math.sin(t.t * 3) * 10;
      if (t.kind === 'gull') t.y = ROWS[t.row].y + Math.sin(t.t * 5) * 14;
      return t.x > -80 && t.x < W + 80;
    });
    holes = holes.filter(function (h) { h.life -= dt; return h.life > 0; });
    parts = parts.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; return p.life > 0; });
    pops = pops.filter(function (p) { p.y -= 40 * dt; p.life -= dt; return p.life > 0; });
    paintHud();
  }

  function draw() {
    // arka plan: gece panayırı
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1a0f3a'); bg.addColorStop(0.55, '#3a1859'); bg.addColorStop(1, '#5b2a52');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // ışık dizisi
    for (var i = 0; i < 20; i++) {
      var lx = 20 + i * 40, on = Math.floor(tm * 2 + i) % 3;
      g.fillStyle = on === 0 ? '#ffd58a' : on === 1 ? '#ff8aa8' : '#8fe3ff';
      g.globalAlpha = 0.85; g.beginPath(); g.arc(lx, 14 + Math.sin(i) * 3, 4, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
    // raylar
    ROWS.forEach(function (row) {
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, row.y + 34, W, 6);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, row.y + 40, W, 3);
    });
    // tezgâh
    g.fillStyle = '#2b1238'; g.fillRect(0, H - 56, W, 56);
    g.fillStyle = '#6b3a62'; g.fillRect(0, H - 56, W, 6);

    // hedefler
    g.textAlign = 'center'; g.textBaseline = 'middle';
    targets.forEach(function (t) {
      var K = KINDS[t.kind];
      g.save(); g.translate(t.x, t.y);
      if (t.dead) { var k = 1 - t.down / 0.35; g.rotate(k * 1.6); g.translate(0, k * 40); g.globalAlpha = 1 - k; }
      if (t.kind === 'gold') { g.shadowColor = '#ffd54a'; g.shadowBlur = 18; }
      // halka
      g.strokeStyle = t.kind === 'cat' ? 'rgba(255,120,120,.7)' : 'rgba(255,255,255,.35)'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, K.r + 3, 0, 6.283); g.stroke();
      g.font = (K.r * 1.5) + 'px serif'; if (t.vx < 0 && t.kind !== 'balloon') { g.scale(-1, 1); }
      g.fillText(K.ico, 0, 2);
      g.restore();
    });

    // kurşun delikleri
    holes.forEach(function (h) { g.globalAlpha = Math.min(1, h.life / 2); g.fillStyle = '#0a0612'; g.beginPath(); g.arc(h.x, h.y, 3, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.stroke(); });
    g.globalAlpha = 1;
    parts.forEach(function (p) { g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); });
    g.globalAlpha = 1;
    g.font = 'bold 16px sans-serif';
    pops.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y); });
    g.globalAlpha = 1;

    // HUD: mermi
    g.textAlign = 'left'; g.font = '14px sans-serif'; g.fillStyle = '#fff';
    g.fillText(T().ammo, 16, H - 28);
    for (var a = 0; a < 6; a++) { g.fillStyle = a < ammo ? '#ffd58a' : 'rgba(255,255,255,.18)'; g.fillRect(80 + a * 16, H - 40, 8, 22); }
    if (reloadT > 0) { g.fillStyle = '#8fe3ff'; g.fillText(T().reload, 190, H - 28); }
    g.textAlign = 'right'; g.fillStyle = '#ffd58a'; g.font = 'bold 18px sans-serif';
    g.fillText(T().combo + (combo > 1 ? ' ×' + combo : ' –'), W - 16, H - 28);
    // süre çubuğu
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, H - 6, W, 6);
    g.fillStyle = timeLeft < 10 ? '#ff6f6f' : '#8fe3ff'; g.fillRect(0, H - 6, W * Math.max(0, timeLeft) / 60, 6);
    if (bannerT > 0) { g.textAlign = 'center'; g.font = 'bold 54px sans-serif'; g.globalAlpha = Math.min(1, bannerT); g.fillStyle = '#ffd54a'; g.fillText(bannerTxt, W / 2, H / 2 - 20); g.globalAlpha = 1; }

    // nişangâh
    if (st === 'play') {
      var cx = mouse.x, cy = mouse.y - recoil * 6, rr = 20 + recoil * 8;
      g.strokeStyle = reloadT > 0 ? '#8fe3ff' : '#ff4d79'; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, rr, 0, 6.283); g.stroke();
      g.beginPath(); g.moveTo(cx - rr - 8, cy); g.lineTo(cx - 6, cy); g.moveTo(cx + 6, cy); g.lineTo(cx + rr + 8, cy);
      g.moveTo(cx, cy - rr - 8); g.lineTo(cx, cy - 6); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + rr + 8); g.stroke();
      g.fillStyle = '#ff4d79'; g.fillRect(cx - 1.5, cy - 1.5, 3, 3);
    }
    if (flash > 0) { g.fillStyle = 'rgba(255,240,200,' + flash * 4 + ')'; g.fillRect(0, 0, W, H); }
  }

  function loop(ts) {
    if (st !== 'play') return;
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    update(dt);
    draw();
    if (st === 'play') raf = requestAnimationFrame(loop);
  }
  function begin() { reset(); st = 'play'; overlay.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function pause() { if (st !== 'play') return; st = 'paused'; cancelAnimationFrame(raf); showOverlay(T().pause, '', T().go); }
  ovB.addEventListener('click', function () {
    if (st === 'paused') { st = 'play'; overlay.hidden = true; last = 0; raf = requestAnimationFrame(loop); } else begin();
  });

  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  cv.addEventListener('pointermove', function (e) { var p = pos(e); mouse.x = p.x; mouse.y = p.y; });
  cv.addEventListener('pointerdown', function (e) { var p = pos(e); mouse.x = p.x; mouse.y = p.y; if (e.button === 2) return; shoot(p.x, p.y); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (!document.getElementById('pl-gallery').classList.contains('active') || st !== 'play') return;
    if (e.key === 'r' || e.key === 'R') { startReload(); e.preventDefault(); }
    else if (e.key === 'p' || e.key === 'Escape') pause();
    else if (e.key === ' ') { shoot(mouse.x, mouse.y); e.preventDefault(); }
  });

  function labels() {
    var t = T();
    document.getElementById('gl-lbl-score').textContent = t.score;
    document.getElementById('gl-lbl-time').textContent = t.time;
    document.getElementById('gl-lbl-best').textContent = t.best;
    document.getElementById('gl-lbl-combo').textContent = t.combo;
    if (st === 'idle') showOverlay(t.title, t.sub, t.start);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istGalleryPause = pause;
  reset(); labels(); draw();
})();
