/*
  arena.js — "Gece Bekçisi": üstten görünümlü arena nişancısı (hayatta kalma + yükseltme).
  Hareket: WASD/oklar ya da ekranda sürükle. Nişan: fare imleci (dokunmatikte en yakın düşman). Ok otomatik atılır.
  Her seviyede 3 yükseltmeden birini seç. 3 dakika dayan: sabah olunca kavuşursun, istersen devam et.
*/
(function () {
  'use strict';
  var cv = document.getElementById('ar-canvas');
  if (!cv) return;

  var W = 800, H = 560, SUNRISE = 180;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  var g = cv.getContext('2d'); g.scale(dpr, dpr);

  var TXT = {
    tr: { title: 'Gece Bekçisi', sub: 'Özlem gölgeleri geliyor! Hareket: WASD / sürükle. Ok otomatik atılır. Sabaha kadar dayan.', start: 'Başla', again: 'Tekrar', go: 'Devam',
      score: 'Puan', time: 'Süre', level: 'Seviye', best: 'Rekor', over: 'Gölgeler bu gece kazandı…', pause: 'Duraklatıldı', pick: 'Bir yükseltme seç', boss: 'BÜYÜK ÖZLEM!',
      dawn: 'Sabah oldu! Kavuştuk 🌅', dawnSub: 'İstersen devam et, ama gölgeler güçleniyor.', survived: 'Dayandın', kills: 'gölge',
      up: { rate: ['Hızlı ok', 'Atış hızı +25%'], multi: ['Çift ok', 'Bir ok daha'], pierce: ['Delici ok', 'Oklar bir düşman daha deler'], dmg: ['Güçlü ok', 'Hasar +40%'], speed: ['Hafif ayak', 'Hız +15%'],
        magnet: ['Mıknatıs', 'Yıldız toplama alanı büyür'], hp: ['Yeni kalp', 'Can +2 ve tam iyileş'], orbit: ['Dönen kalp', 'Etrafında dönen bir kalp'], boom: ['Patlayan ok', 'Oklar çarpınca patlar'] },
      foes: ['Gölge', 'Hızlı Gölge', 'Taş Hüzün', 'Sis'] },
    id: { title: 'Penjaga Malam', sub: 'Bayangan rindu datang! Gerak: WASD / geser. Panah menembak otomatis. Bertahan sampai pagi.', start: 'Mulai', again: 'Ulangi', go: 'Lanjut',
      score: 'Skor', time: 'Waktu', level: 'Level', best: 'Rekor', over: 'Bayangan menang malam ini…', pause: 'Dijeda', pick: 'Pilih peningkatan', boss: 'RINDU BESAR!',
      dawn: 'Pagi tiba! Kita bertemu 🌅', dawnSub: 'Lanjut kalau mau, tapi bayangan makin kuat.', survived: 'Bertahan', kills: 'bayangan',
      up: { rate: ['Panah cepat', 'Kecepatan tembak +25%'], multi: ['Panah ganda', 'Satu panah lagi'], pierce: ['Panah tembus', 'Panah menembus satu musuh lagi'], dmg: ['Panah kuat', 'Damage +40%'], speed: ['Langkah ringan', 'Kecepatan +15%'],
        magnet: ['Magnet', 'Jangkauan ambil bintang melebar'], hp: ['Hati baru', 'Nyawa +2 dan pulih penuh'], orbit: ['Hati berputar', 'Satu hati berputar di sekitarmu'], boom: ['Panah meledak', 'Panah meledak saat mengenai'] },
      foes: ['Bayangan', 'Bayangan Cepat', 'Batu Sedih', 'Kabut'] },
    en: { title: 'Night Watch', sub: 'Shadows of longing are coming! Move: WASD / drag. Arrows fire automatically. Survive until dawn.', start: 'Start', again: 'Again', go: 'Resume',
      score: 'Score', time: 'Time', level: 'Level', best: 'Best', over: 'The shadows won tonight…', pause: 'Paused', pick: 'Pick an upgrade', boss: 'GREAT LONGING!',
      dawn: 'Dawn! Together at last 🌅', dawnSub: 'Keep going if you like, but the shadows grow stronger.', survived: 'Survived', kills: 'shadows',
      up: { rate: ['Rapid arrows', 'Fire rate +25%'], multi: ['Double arrow', 'One more arrow'], pierce: ['Piercing', 'Arrows pierce one more enemy'], dmg: ['Strong arrows', 'Damage +40%'], speed: ['Light feet', 'Speed +15%'],
        magnet: ['Magnet', 'Bigger star pickup range'], hp: ['New heart', 'Max HP +2 and full heal'], orbit: ['Orbiting heart', 'A heart circles around you'], boom: ['Explosive arrows', 'Arrows explode on hit'] },
      foes: ['Shadow', 'Fast Shadow', 'Stone Sorrow', 'Fog'] }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }

  var overlay = document.getElementById('ar-overlay');
  var ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn'), cardsEl = document.getElementById('ar-cards');
  var soundBtn = document.getElementById('ar-sound'), elBest = document.getElementById('ar-best');

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var ac = null, muted = !!store('ist_ar_muted', false);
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
  var lastShotSfx = 0;
  var SFX = {
    shot: function () { var n = Date.now(); if (n - lastShotSfx < 90) return; lastShotSfx = n; beep(520, 0.05, 'triangle', 0.012, 0.6); },
    kill: function () { beep(240, 0.1, 'sawtooth', 0.025, 0.5); },
    gem: function () { beep(900, 0.05, 'sine', 0.02, 1.4); },
    hurt: function () { beep(110, 0.3, 'sawtooth', 0.07, 0.4); },
    level: function () { beep(500, 0.25, 'triangle', 0.06, 2); },
    boom: function () { beep(130, 0.3, 'sawtooth', 0.06, 0.3); }
  };
  function paintSound() { soundBtn.textContent = muted ? '🔇' : '🔊'; }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_ar_muted', muted); paintSound(); });
  paintSound();

  var UPS = ['rate', 'multi', 'pierce', 'dmg', 'speed', 'magnet', 'hp', 'orbit', 'boom'];
  var UP_ICO = { rate: '⚡', multi: '🏹', pierce: '🎯', dmg: '💥', speed: '👟', magnet: '🧲', hp: '❤️', orbit: '💞', boom: '🎆' };

  var st = 'idle', raf = null, last = 0, tm = 0;
  var me, S, bullets, foes, ebullets, gems, parts, pops, score, kills, xp, level, shootT, spawnT, bossT, hurtT, shake, banner, bannerT, won, keys = {}, joy = null, aim = { x: W / 2, y: 0, mouse: false }, orbitA;
  var best = store('ist_best_arena', 0);
  elBest.textContent = best;

  function reset() {
    me = { x: W / 2, y: H / 2, hp: 6, max: 6 };
    S = { rate: 0.5, multi: 1, pierce: 0, dmg: 1, speed: 190, magnet: 70, orbit: 0, boom: 0 };
    bullets = []; foes = []; ebullets = []; gems = []; parts = []; pops = [];
    score = 0; kills = 0; xp = 0; level = 1; shootT = 0.3; spawnT = 1; bossT = 60; hurtT = 0; shake = 0; banner = ''; bannerT = 0; won = false; tm = 0; orbitA = 0;
    paintHud();
  }
  function paintHud() {
    document.getElementById('ar-score').textContent = score;
    var s = Math.floor(tm), m = Math.floor(s / 60);
    document.getElementById('ar-time').textContent = m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    document.getElementById('ar-level').textContent = level;
    document.getElementById('ar-hp').textContent = new Array(Math.max(0, me.hp) + 1).join('❤');
  }
  function showOverlay(a, b, c) { overlay.hidden = false; cardsEl.hidden = true; cardsEl.innerHTML = ''; ovT.textContent = a; ovS.textContent = b; ovB.hidden = !c; ovB.textContent = c || ''; }
  function say(txt, t) { banner = txt; bannerT = t || 2; }

  function burst(x, y, c, n, sp) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(30, sp || 200); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.25, 0.6), max: 0.6, c: c, s: rnd(2, 4) }); } }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c, life: 0.8 }); }

  /* ── düşmanlar ── */
  function spawnFoe(kind) {
    var side = Math.floor(Math.random() * 4), x, y, pad = 30;
    if (side === 0) { x = rnd(0, W); y = -pad; } else if (side === 1) { x = W + pad; y = rnd(0, H); } else if (side === 2) { x = rnd(0, W); y = H + pad; } else { x = -pad; y = rnd(0, H); }
    var k = Math.floor(tm / 60), f;
    if (kind === 'boss') f = { type: 4, ico: '🕳️', r: 46, hp: 90 + k * 50, sp: 45, shootT: 1.2, ranged: true };
    else {
      var r = Math.random();
      if (tm > 45 && r < 0.14) f = { type: 3, ico: '🌫️', r: 20, hp: 3 + k, sp: 55, shootT: rnd(1.5, 2.5), ranged: true };
      else if (tm > 25 && r < 0.3) f = { type: 2, ico: '🪨', r: 26, hp: 7 + k * 2, sp: 48 };
      else if (tm > 12 && r < 0.5) f = { type: 1, ico: '🌀', r: 14, hp: 1 + Math.floor(k / 2), sp: 130 };
      else f = { type: 0, ico: '👻', r: 19, hp: 2 + k, sp: 70 + Math.min(40, tm * 0.3) };
    }
    f.x = x; f.y = y; f.max = f.hp; f.flash = 0; f.kx = 0; f.ky = 0; f.t = 0;
    foes.push(f);
  }

  function killFoe(f) {
    kills++; score += f.type === 4 ? 500 : 10 + f.type * 8; SFX.kill();
    burst(f.x, f.y, f.type === 4 ? '#c084fc' : '#a78bfa', f.type === 4 ? 40 : 8, f.type === 4 ? 320 : 160);
    var n = f.type === 4 ? 10 : 1 + (f.type === 2 ? 2 : 0);
    for (var i = 0; i < n; i++) gems.push({ x: f.x + rnd(-10, 10), y: f.y + rnd(-10, 10), v: f.type === 4 ? 3 : 1 });
    if (f.type === 4) { shake = 0.6; SFX.boom(); }
  }

  function hurtFoe(f, d, bx, by) {
    f.hp -= d; f.flash = 0.08;
    var a = Math.atan2(f.y - by, f.x - bx); f.kx = Math.cos(a) * 80; f.ky = Math.sin(a) * 80;
    if (f.hp <= 0 && !f.dead) { f.dead = true; killFoe(f); }
  }

  function damageMe() {
    if (hurtT > 0) return;
    me.hp--; hurtT = 1.3; shake = 0.4; SFX.hurt(); burst(me.x, me.y, '#ff6f91', 18); paintHud();
    if (me.hp <= 0) endGame();
  }

  function endGame() {
    st = 'over'; cancelAnimationFrame(raf);
    var isBest = score > best; if (isBest) { best = score; save('ist_best_arena', best); elBest.textContent = best; }
    showOverlay(T().over, T().survived + ' ' + document.getElementById('ar-time').textContent + ' · ' + kills + ' ' + T().kills + ' · ' + T().score + ': ' + score + (isBest ? ' · 🏆' : ''), T().again);
  }

  /* ── yükseltmeler ── */
  function applyUp(k) {
    if (k === 'rate') S.rate *= 0.8; else if (k === 'multi') S.multi++; else if (k === 'pierce') S.pierce++;
    else if (k === 'dmg') S.dmg *= 1.4; else if (k === 'speed') S.speed *= 1.15; else if (k === 'magnet') S.magnet += 55;
    else if (k === 'hp') { me.max += 2; me.hp = me.max; } else if (k === 'orbit') S.orbit++; else if (k === 'boom') S.boom++;
    paintHud();
  }
  function levelUp() {
    level++; xp = 0; SFX.level(); st = 'pick'; cancelAnimationFrame(raf);
    var pool = UPS.slice(), choices = [];
    while (choices.length < 3) choices.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    showOverlay(T().pick, T().level + ' ' + level, '');
    cardsEl.hidden = false; cardsEl.innerHTML = '';
    choices.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ar-card';
      b.innerHTML = '<span class="ar-ico">' + UP_ICO[k] + '</span><b>' + T().up[k][0] + '</b><small>' + T().up[k][1] + '</small>';
      b.addEventListener('click', function () { applyUp(k); resume(); });
      cardsEl.appendChild(b);
    });
  }
  function resume() { st = 'play'; overlay.hidden = true; cardsEl.hidden = true; last = 0; raf = requestAnimationFrame(loop); }

  /* ── güncelleme ── */
  function nearest() {
    var b = null, bd = 1e9;
    foes.forEach(function (f) { var d = Math.hypot(f.x - me.x, f.y - me.y); if (d < bd) { bd = d; b = f; } });
    return b;
  }

  function update(dt) {
    tm += dt;
    if (hurtT > 0) hurtT -= dt; if (shake > 0) shake -= dt; if (bannerT > 0) bannerT -= dt;
    orbitA += dt * 3;

    // hareket
    var ix = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), iy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
    if (joy) { var jx = joy.cx - joy.sx, jy = joy.cy - joy.sy, jl = Math.hypot(jx, jy); if (jl > 8) { ix = jx / Math.max(jl, 60); iy = jy / Math.max(jl, 60); ix = clamp(ix, -1, 1); iy = clamp(iy, -1, 1); } }
    var il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    me.x = clamp(me.x + ix * S.speed * dt, 18, W - 18); me.y = clamp(me.y + iy * S.speed * dt, 18, H - 18);

    // ateş
    shootT -= dt;
    if (shootT <= 0) {
      var tgt = nearest(), ang = null;
      if (aim.mouse) ang = Math.atan2(aim.y - me.y, aim.x - me.x);
      else if (tgt) ang = Math.atan2(tgt.y - me.y, tgt.x - me.x);
      if (ang !== null && (aim.mouse || tgt)) {
        for (var i = 0; i < S.multi; i++) {
          var a = ang + (i - (S.multi - 1) / 2) * 0.16;
          bullets.push({ x: me.x, y: me.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, pierce: S.pierce, dmg: S.dmg, life: 1.1, hit: [] });
        }
        SFX.shot(); shootT = S.rate;
      } else shootT = 0.1;
    }

    // doğuş
    spawnT -= dt;
    var rate = Math.max(0.22, 1.1 - tm / 110);
    if (spawnT <= 0) { var n = 1 + (tm > 90 ? 1 : 0) + (tm > 150 ? 1 : 0) + (won ? 2 : 0); for (var q = 0; q < n; q++) spawnFoe(); spawnT = rate; }
    bossT -= dt; if (bossT <= 0) { spawnFoe('boss'); bossT = 75; say(T().boss, 2.2); SFX.hurt(); }
    if (!won && tm >= SUNRISE) { won = true; st = 'won'; cancelAnimationFrame(raf); foes = foes.filter(function (f) { return f.type === 4; }); showOverlay(T().dawn, T().dawnSub, T().go); return; }

    // mermiler
    bullets = bullets.filter(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) return false;
      for (var i = 0; i < foes.length; i++) {
        var f = foes[i];
        if (f.dead || b.hit.indexOf(f) > -1) continue;
        if (Math.hypot(b.x - f.x, b.y - f.y) < f.r + 5) {
          hurtFoe(f, b.dmg, b.x, b.y); b.hit.push(f); burst(b.x, b.y, '#fff', 3, 100);
          if (S.boom) { burst(b.x, b.y, '#ffb347', 10, 160); foes.forEach(function (o) { if (o !== f && !o.dead && Math.hypot(o.x - b.x, o.y - b.y) < 46 + S.boom * 10) hurtFoe(o, b.dmg * 0.5 * S.boom, b.x, b.y); }); }
          if (b.pierce-- <= 0) return false;
        }
      }
      return true;
    });

    // dönen kalpler
    var orbs = [];
    for (var o = 0; o < S.orbit; o++) { var oa = orbitA + o * 6.283 / S.orbit; orbs.push({ x: me.x + Math.cos(oa) * 58, y: me.y + Math.sin(oa) * 58 }); }
    me.orbs = orbs;

    // düşmanlar
    foes.forEach(function (f) {
      f.t += dt; if (f.flash > 0) f.flash -= dt;
      var dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1;
      var stay = f.ranged && d < 220;
      if (!stay) { f.x += dx / d * f.sp * dt; f.y += dy / d * f.sp * dt; }
      f.x += f.kx * dt; f.y += f.ky * dt; f.kx *= 0.88; f.ky *= 0.88;
      if (f.ranged) {
        f.shootT -= dt;
        if (f.shootT <= 0) {
          if (f.type === 4) { for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283 + f.t; ebullets.push({ x: f.x, y: f.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130 }); } f.shootT = 1.6; }
          else { ebullets.push({ x: f.x, y: f.y, vx: dx / d * 150, vy: dy / d * 150 }); f.shootT = rnd(2, 3); }
        }
      }
      orbs.forEach(function (ob) { if (!f.dead && Math.hypot(ob.x - f.x, ob.y - f.y) < f.r + 10) { f.orbT = (f.orbT || 0) - dt; if (f.orbT <= 0) { hurtFoe(f, S.dmg * 0.8, ob.x, ob.y); f.orbT = 0.25; } } });
      if (!f.dead && d < f.r + 12) damageMe();
    });
    foes = foes.filter(function (f) { return !f.dead; });

    ebullets = ebullets.filter(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (Math.hypot(b.x - me.x, b.y - me.y) < 12) { damageMe(); return false; }
      return b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20;
    });

    // yıldızlar
    gems = gems.filter(function (gm) {
      var dx = me.x - gm.x, dy = me.y - gm.y, d = Math.hypot(dx, dy);
      if (d < S.magnet) { gm.x += dx / d * 320 * dt; gm.y += dy / d * 320 * dt; }
      if (d < 16) { xp += gm.v; score += 1; SFX.gem(); return false; }
      return true;
    });
    if (xp >= 4 + level * 3) { levelUp(); return; }

    parts = parts.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; p.life -= dt; return p.life > 0; });
    pops = pops.filter(function (p) { p.y -= 30 * dt; p.life -= dt; return p.life > 0; });
    paintHud();
  }

  /* ── çizim ── */
  function draw() {
    // gökyüzü: gece → şafak (zamana göre)
    var k = clamp(tm / SUNRISE, 0, 1);
    function mix(a, b, t) { return Math.round(a + (b - a) * t); }
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, 'rgb(' + mix(14, 90, k) + ',' + mix(10, 60, k) + ',' + mix(38, 110, k) + ')');
    bg.addColorStop(1, 'rgb(' + mix(40, 235, k) + ',' + mix(20, 130, k) + ',' + mix(70, 110, k) + ')');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save();
    if (shake > 0) g.translate(rnd(-1, 1) * shake * 12, rnd(-1, 1) * shake * 12);
    // zemin ızgarası (taş kaldırım)
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1;
    for (var x = 0; x <= W; x += 56) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (var y = 0; y <= H; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

    g.textAlign = 'center'; g.textBaseline = 'middle';
    gems.forEach(function (gm) { g.font = '14px serif'; g.shadowColor = '#ffd54a'; g.shadowBlur = 8; g.fillText('✨', gm.x, gm.y); g.shadowBlur = 0; });
    foes.forEach(function (f) {
      g.save(); g.translate(f.x, f.y);
      if (f.flash > 0) g.globalAlpha = 0.5;
      g.font = (f.r * 1.7) + 'px serif'; g.fillText(f.ico, 0, 2); g.restore();
      if (f.type === 4 || f.hp < f.max) { var w = f.type === 4 ? 100 : 28; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(f.x - w / 2, f.y - f.r - 10, w, 4); g.fillStyle = '#c084fc'; g.fillRect(f.x - w / 2, f.y - f.r - 10, w * Math.max(0, f.hp / f.max), 4); }
    });
    g.shadowColor = '#ff4d79'; g.shadowBlur = 8;
    ebullets.forEach(function (b) { g.fillStyle = '#ff7d9d'; g.beginPath(); g.arc(b.x, b.y, 5, 0, 6.283); g.fill(); });
    g.fillStyle = '#ffe9b0'; g.shadowColor = '#ffd58a';
    bullets.forEach(function (b) { var a = Math.atan2(b.vy, b.vx); g.save(); g.translate(b.x, b.y); g.rotate(a); g.fillRect(-9, -1.5, 18, 3); g.beginPath(); g.moveTo(9, -4); g.lineTo(15, 0); g.lineTo(9, 4); g.fill(); g.restore(); });
    g.shadowBlur = 0;

    // oyuncu
    if (hurtT <= 0 || Math.floor(tm * 20) % 2) {
      g.font = '34px serif'; g.fillText('🧝‍♀️', me.x, me.y);
      if (aim.mouse) { var aa = Math.atan2(aim.y - me.y, aim.x - me.x); g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(me.x + Math.cos(aa) * 26, me.y + Math.sin(aa) * 26); g.lineTo(me.x + Math.cos(aa) * 52, me.y + Math.sin(aa) * 52); g.stroke(); }
    }
    (me.orbs || []).forEach(function (ob) { g.font = '22px serif'; g.fillText('💗', ob.x, ob.y); });

    parts.forEach(function (p) { g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); });
    g.globalAlpha = 1; g.font = 'bold 14px sans-serif';
    pops.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y); });
    g.globalAlpha = 1;
    g.restore();

    // XP çubuğu
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 0, W, 6);
    g.fillStyle = '#ffd54a'; g.fillRect(0, 0, W * clamp(xp / (4 + level * 3), 0, 1), 6);
    // gün doğumu çubuğu
    if (!won) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(W / 2 - 100, H - 14, 200, 5); g.fillStyle = '#ffb27a'; g.fillRect(W / 2 - 100, H - 14, 200 * clamp(tm / SUNRISE, 0, 1), 5); g.font = '14px serif'; g.textAlign = 'center'; g.fillText('🌅', W / 2 + 110, H - 12); }
    if (bannerT > 0) { g.textAlign = 'center'; g.font = 'bold 40px sans-serif'; g.globalAlpha = Math.min(1, bannerT); g.fillStyle = '#e9d5ff'; g.fillText(banner, W / 2, 110); g.globalAlpha = 1; }
    // sanal çubuk
    if (joy) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(joy.sx, joy.sy, 46, 0, 6.283); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; var jx = joy.cx - joy.sx, jy = joy.cy - joy.sy, jl = Math.min(46, Math.hypot(jx, jy)), ja = Math.atan2(jy, jx); g.beginPath(); g.arc(joy.sx + Math.cos(ja) * jl, joy.sy + Math.sin(ja) * jl, 20, 0, 6.283); g.fill(); }
  }

  function loop(ts) {
    if (st !== 'play') return;
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    update(dt);
    if (st === 'play' || st === 'over' || st === 'won' || st === 'pick') draw();
    if (st === 'play') raf = requestAnimationFrame(loop);
  }
  function begin() { reset(); st = 'play'; overlay.hidden = true; cardsEl.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function pause() { if (st !== 'play') return; st = 'paused'; cancelAnimationFrame(raf); showOverlay(T().pause, '', T().go); }
  ovB.addEventListener('click', function () {
    if (st === 'paused') resume();
    else if (st === 'won') { st = 'play'; resume(); }
    else if (st === 'idle' || st === 'over') begin();
  });

  /* ── girişler ── */
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  cv.addEventListener('pointerdown', function (e) {
    var p = pos(e);
    if (e.pointerType === 'mouse') { aim.mouse = true; aim.x = p.x; aim.y = p.y; return; }
    aim.mouse = false; joy = { sx: p.x, sy: p.y, cx: p.x, cy: p.y, id: e.pointerId };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e);
    if (e.pointerType === 'mouse') { aim.mouse = true; aim.x = p.x; aim.y = p.y; }
    else if (joy && joy.id === e.pointerId) { joy.cx = p.x; joy.cy = p.y; }
  });
  function upJoy(e) { if (joy && joy.id === e.pointerId) joy = null; }
  cv.addEventListener('pointerup', upJoy); cv.addEventListener('pointercancel', upJoy); cv.addEventListener('lostpointercapture', upJoy);
  window.addEventListener('keydown', function (e) {
    if (!document.getElementById('pl-arena').classList.contains('active')) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) > -1) { keys[k] = true; if (st === 'play') e.preventDefault(); }
    else if ((k === 'p' || k === 'Escape') && st === 'play') pause();
  });
  window.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
  window.addEventListener('blur', function () { keys = {}; joy = null; });

  function labels() {
    var t = T();
    document.getElementById('ar-lbl-score').textContent = t.score;
    document.getElementById('ar-lbl-time').textContent = t.time;
    document.getElementById('ar-lbl-level').textContent = t.level;
    document.getElementById('ar-lbl-best').textContent = t.best;
    if (st === 'idle') showOverlay(t.title, t.sub, t.start);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istArenaPause = pause;
  reset(); labels(); draw();
})();
