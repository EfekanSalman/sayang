/*
  shooter.js — "Mesafe Avı": dikey nişancı oyunu.
  Mesafe canavarlarını (saat farkı, zayıf sinyal, iptal uçuş...) vur; her vuruş İstanbul ⇄ Makassar
  arasındaki kilometreleri eritir. Fare/parmakla yönlendir, otomatik ateş, güçlendirmeler, patronlar.
*/
(function () {
  'use strict';
  var cv = document.getElementById('sh-canvas');
  if (!cv) return;

  var W = 480, H = 720, TOTAL_KM = (window.ISTANBUL_PALU_KM || 10421);
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  var g = cv.getContext('2d'); g.scale(dpr, dpr);

  var TXT = {
    tr: { title: 'Mesafe Avı', sub: 'Mesafe canavarlarını vur, kilometreleri erit. Parmağınla / fareyle yönlendir, ateş otomatik.', start: 'Başla', again: 'Tekrar',
      over: 'Canavarlar bu sefer kazandı…', score: 'Puan', best: 'Rekor', left: 'Kalan mesafe', wave: 'Dalga', combo: 'Kombo', km: 'km',
      boss: 'ÖZLEM geliyor!', win: 'Mesafe sıfır! Kavuştuk 💖', winSub: 'İstediğin kadar devam edebilirsin.', go: 'Devam', pause: 'Duraklatıldı',
      p: { rapid: 'Hızlı atış', spread: 'Üçlü atış', shield: 'Kalkan', bomb: 'Bomba' }, names: ['Saat Farkı', 'Zayıf Sinyal', 'İptal Uçuş', 'Özlem'] },
    id: { title: 'Perburuan Jarak', sub: 'Tembak monster jarak, hapus kilometernya. Geser dengan jari / mouse, tembakan otomatis.', start: 'Mulai', again: 'Ulangi',
      over: 'Kali ini monster menang…', score: 'Skor', best: 'Rekor', left: 'Sisa jarak', wave: 'Gelombang', combo: 'Kombo', km: 'km',
      boss: 'RINDU datang!', win: 'Jarak nol! Kita bertemu 💖', winSub: 'Kamu boleh lanjut sesukamu.', go: 'Lanjut', pause: 'Dijeda',
      p: { rapid: 'Tembak cepat', spread: 'Tembak tiga', shield: 'Perisai', bomb: 'Bom' }, names: ['Beda Waktu', 'Sinyal Lemah', 'Penerbangan Batal', 'Rindu'] },
    en: { title: 'Distance Hunt', sub: 'Shoot the distance monsters and melt the kilometres. Steer with finger / mouse, auto-fire.', start: 'Start', again: 'Again',
      over: 'The monsters won this time…', score: 'Score', best: 'Best', left: 'Distance left', wave: 'Wave', combo: 'Combo', km: 'km',
      boss: 'LONGING is coming!', win: 'Distance zero! Together at last 💖', winSub: 'Keep playing as long as you like.', go: 'Keep going', pause: 'Paused',
      p: { rapid: 'Rapid fire', spread: 'Triple shot', shield: 'Shield', bomb: 'Bomb' }, names: ['Time Gap', 'Weak Signal', 'Cancelled Flight', 'Longing'] }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }

  var overlay = document.getElementById('sh-overlay');
  var hud = { score: document.getElementById('sh-score'), km: document.getElementById('sh-km'), wave: document.getElementById('sh-wave'), best: document.getElementById('sh-best'), lives: document.getElementById('sh-lives') };
  var ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn');
  var soundBtn = document.getElementById('sh-sound');

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ── ses (WebAudio, kullanıcı etkileşiminden sonra) ── */
  var ac = null, muted = !!store('ist_sh_muted', false);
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
    shot: function () { beep(720, 0.06, 'square', 0.015, 0.5); },
    hit: function () { beep(300, 0.08, 'sawtooth', 0.03, 0.6); },
    boom: function () { beep(140, 0.25, 'sawtooth', 0.06, 0.3); },
    pick: function () { beep(520, 0.12, 'triangle', 0.05, 2); },
    hurt: function () { beep(110, 0.35, 'sawtooth', 0.07, 0.4); },
    win: function () { beep(660, 0.3, 'triangle', 0.06, 1.8); }
  };
  function paintSound() { soundBtn.textContent = muted ? '🔇' : '🔊'; }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_sh_muted', muted); paintSound(); });
  paintSound();

  /* ── durum ── */
  var st = 'idle', raf = null, last = 0, shake = 0, tm = 0;
  var me, bullets, foes, ebullets, parts, pops, pickups, stars;
  var score, combo, comboT, kmLeft, wave, waveLeft, spawnT, lives, hurtT, powers, fireT, target, banner, won, kills, bossOn;
  var best = store('ist_best_shooter', 0);
  hud.best.textContent = best;

  stars = []; for (var i = 0; i < 60; i++) stars.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(0.5, 2), v: rnd(20, 90) });

  function reset() {
    me = { x: W / 2, y: H - 90 }; target = { x: me.x, y: me.y };
    bullets = []; foes = []; ebullets = []; parts = []; pops = []; pickups = [];
    score = 0; combo = 0; comboT = 0; kmLeft = TOTAL_KM; wave = 0; waveLeft = 0; spawnT = 1; lives = 5; hurtT = 0; fireT = 0;
    powers = { rapid: 0, spread: 0, shield: 0 }; banner = null; won = false; kills = 0; bossOn = false;
    paintHud();
    nextWave();
  }
  function paintHud() {
    hud.score.textContent = score; hud.km.textContent = Math.max(0, Math.round(kmLeft)).toLocaleString();
    hud.wave.textContent = wave; hud.lives.textContent = new Array(Math.max(0, lives) + 1).join('❤');
  }
  function say(text, color, t) { banner = { text: text, color: color || '#fff', t: t || 2 }; }

  function nextWave() {
    wave++;
    bossOn = wave % 5 === 0;
    waveLeft = bossOn ? 1 : 8 + wave * 2;
    spawnT = 1.2;
    if (bossOn) {
      foes.push({ type: 3, x: W / 2, y: -80, r: 52, hp: 40 + wave * 6, max: 40 + wave * 6, vx: 60, vy: 40, t: 0, shoot: 1.5, ico: '🌑', flash: 0 });
      say(T().boss, '#ff8aa8', 2.4); SFX.hurt();
    } else say(T().wave + ' ' + wave, '#ffd58a', 1.6);
    paintHud();
  }

  function spawnFoe() {
    var r = Math.random(), f;
    var hardBias = Math.min(0.5, wave * 0.04);
    if (r < 0.5 - hardBias * 0.3) f = { type: 0, r: 20, hp: 2, ico: '⏰', vx: rnd(-40, 40), vy: rnd(70, 110) };
    else if (r < 0.78) f = { type: 1, r: 22, hp: 3, ico: '📵', vx: 0, vy: rnd(55, 85), sway: rnd(0, 6) };
    else f = { type: 2, r: 20, hp: 2, ico: '✈️', vx: Math.random() < 0.5 ? 130 : -130, vy: rnd(60, 90) };
    f.x = f.type === 2 ? (f.vx > 0 ? -20 : W + 20) : rnd(30, W - 30); f.y = f.type === 2 ? rnd(60, 220) : -30;
    f.max = f.hp; f.t = 0; f.shoot = rnd(1.5, 3.5) / (1 + wave * 0.05); f.flash = 0;
    f.hp += Math.floor(wave / 4);
    foes.push(f);
  }

  function burst(x, y, color, n, sp) {
    for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(30, sp || 220); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.3, 0.8), max: 0.8, c: color, s: rnd(2, 5) }); }
  }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c || '#fff', life: 0.9 }); }

  function killFoe(f) {
    SFX.boom(); burst(f.x, f.y, f.type === 3 ? '#ff6f91' : '#ffd58a', f.type === 3 ? 60 : 16, f.type === 3 ? 380 : 220);
    shake = Math.max(shake, f.type === 3 ? 0.6 : 0.12);
    combo++; comboT = 2.2;
    var pts = (f.type === 3 ? 500 : 10 + f.type * 5) * (1 + Math.floor(combo / 5) * 0.5);
    score += Math.round(pts);
    var km = f.type === 3 ? TOTAL_KM * 0.12 : TOTAL_KM / 220;
    kmLeft = Math.max(0, kmLeft - km);
    pop(f.x, f.y, '−' + Math.round(km) + ' km', '#ffd58a');
    if (Math.random() < (f.type === 3 ? 1 : 0.14)) pickups.push({ x: f.x, y: f.y, k: ['rapid', 'spread', 'shield', 'bomb', 'heart'][Math.floor(Math.random() * 5)], vy: 90 });
    kills++;
    if (!won && kmLeft <= 0) { won = true; st = 'won'; SFX.win(); showOverlay(T().win, T().winSub, T().go); }
    if (f.type === 3) { bossOn = false; waveLeft = 0; }
  }

  function damagePlayer() {
    if (hurtT > 0) return;
    if (powers.shield > 0) { powers.shield = 0; hurtT = 0.8; SFX.hurt(); burst(me.x, me.y, '#8fe3ff', 18); return; }
    lives--; hurtT = 1.4; combo = 0; shake = 0.5; SFX.hurt(); burst(me.x, me.y, '#ff6f91', 24); paintHud();
    if (lives <= 0) endGame();
  }

  function endGame() {
    st = 'over'; cancelAnimationFrame(raf);
    var isBest = score > best; if (isBest) { best = score; save('ist_best_shooter', best); hud.best.textContent = best; }
    showOverlay(T().over, T().score + ': ' + score + ' · ' + T().wave + ' ' + wave + (isBest ? ' · 🏆' : ''), T().again);
  }

  function showOverlay(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.textContent = c; }

  function fire() {
    var n = powers.spread > 0 ? 3 : 1;
    for (var i = 0; i < n; i++) { var a = n === 1 ? 0 : (i - 1) * 0.16; bullets.push({ x: me.x + (n === 1 ? 0 : (i - 1) * 6), y: me.y - 24, vx: Math.sin(a) * 640, vy: -Math.cos(a) * 640 }); }
    SFX.shot();
  }

  function update(dt) {
    tm += dt;
    stars.forEach(function (s) { s.y += s.v * dt; if (s.y > H) { s.y = -2; s.x = rnd(0, W); } });
    // oyuncu: hedefe yumuşak takip
    me.x += (target.x - me.x) * Math.min(1, dt * 14);
    me.y += (target.y - me.y) * Math.min(1, dt * 14);
    me.x = clamp(me.x, 24, W - 24); me.y = clamp(me.y, 160, H - 40);
    if (hurtT > 0) hurtT -= dt;
    ['rapid', 'spread', 'shield'].forEach(function (k) { if (powers[k] > 0) powers[k] -= dt; });
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
    if (shake > 0) shake -= dt;

    fireT -= dt;
    if (fireT <= 0) { fire(); fireT = powers.rapid > 0 ? 0.09 : 0.17; }

    // dalga akışı
    if (!bossOn && waveLeft > 0) { spawnT -= dt; if (spawnT <= 0) { spawnFoe(); waveLeft--; spawnT = Math.max(0.35, 0.95 - wave * 0.04); } }
    else if (!bossOn && waveLeft <= 0 && foes.length === 0) nextWave();
    else if (bossOn && foes.length === 0) nextWave();

    bullets = bullets.filter(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; return b.y > -20 && b.x > -20 && b.x < W + 20; });

    foes = foes.filter(function (f) {
      f.t += dt; if (f.flash > 0) f.flash -= dt;
      if (f.type === 3) {
        f.y = Math.min(130, f.y + f.vy * dt); f.x += f.vx * dt; if (f.x < 70 || f.x > W - 70) f.vx *= -1;
        f.shoot -= dt;
        if (f.shoot <= 0) { f.shoot = Math.max(0.6, 1.4 - wave * 0.03);
          for (var k = -2; k <= 2; k++) ebullets.push({ x: f.x, y: f.y + 40, vx: k * 55, vy: 170 });
        }
      } else {
        f.x += (f.type === 1 ? Math.sin(f.t * 2.2 + f.sway) * 90 : f.vx) * dt; f.y += f.vy * dt;
        if (f.type === 0) { f.shoot -= dt; if (f.shoot <= 0) { f.shoot = rnd(2, 3.6) / (1 + wave * 0.05); var dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1; ebullets.push({ x: f.x, y: f.y, vx: dx / d * 150, vy: dy / d * 150 }); } }
      }
      // kurşun çarpışması
      for (var i = bullets.length - 1; i >= 0; i--) {
        var b = bullets[i];
        if (Math.hypot(b.x - f.x, b.y - f.y) < f.r + 6) {
          bullets.splice(i, 1); f.hp--; f.flash = 0.08; SFX.hit(); burst(b.x, b.y, '#fff', 3, 120); score += 1;
          if (f.hp <= 0) { killFoe(f); return false; }
        }
      }
      if (Math.hypot(me.x - f.x, me.y - f.y) < f.r + 14 && f.type !== 3) { burst(f.x, f.y, '#ffd58a', 10); damagePlayer(); return false; }
      if (f.type === 3 && Math.hypot(me.x - f.x, me.y - f.y) < f.r + 10) damagePlayer();
      return f.y < H + 50 && f.x > -60 && f.x < W + 60;
    });

    ebullets = ebullets.filter(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (Math.hypot(b.x - me.x, b.y - me.y) < 14) { damagePlayer(); return false; }
      return b.y < H + 20 && b.y > -20 && b.x > -20 && b.x < W + 20;
    });

    pickups = pickups.filter(function (p) {
      p.y += p.vy * dt;
      if (Math.hypot(p.x - me.x, p.y - me.y) < 30) {
        SFX.pick();
        if (p.k === 'heart') { lives = Math.min(7, lives + 1); pop(me.x, me.y - 30, '+❤', '#ff8aa8'); paintHud(); }
        else if (p.k === 'bomb') {
          shake = 0.5; SFX.boom(); ebullets = [];
          foes.slice().forEach(function (f) { if (f.type === 3) { f.hp -= 12; f.flash = 0.1; } else { f.hp = 0; } });
          foes = foes.filter(function (f) { if (f.hp <= 0) { killFoe(f); return false; } return true; });
          pop(me.x, me.y - 30, T().p.bomb, '#ffd58a');
        } else { powers[p.k] = p.k === 'shield' ? 12 : 9; pop(me.x, me.y - 30, T().p[p.k], '#8fe3ff'); }
        return false;
      }
      return p.y < H + 30;
    });

    parts = parts.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.life -= dt; return p.life > 0; });
    pops = pops.filter(function (p) { p.y -= 36 * dt; p.life -= dt; return p.life > 0; });
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    paintHud();
  }

  var PICK_ICO = { rapid: '☕', spread: '🌷', shield: '🧿', bomb: '💣', heart: '💗' };

  function draw() {
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0c0826'); sky.addColorStop(0.6, '#2a1355'); sky.addColorStop(1, '#5b2060');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.save();
    if (shake > 0) g.translate(rnd(-1, 1) * shake * 14, rnd(-1, 1) * shake * 14);
    g.fillStyle = '#fff';
    stars.forEach(function (s) { g.globalAlpha = 0.3 + s.s * 0.25; g.fillRect(s.x, s.y, s.s, s.s * 2); });
    g.globalAlpha = 1;

    g.textAlign = 'center'; g.textBaseline = 'middle';
    pickups.forEach(function (p) {
      g.font = '26px serif'; g.shadowColor = '#8fe3ff'; g.shadowBlur = 14; g.fillText(PICK_ICO[p.k], p.x, p.y); g.shadowBlur = 0;
    });
    foes.forEach(function (f) {
      g.save(); g.translate(f.x, f.y);
      if (f.flash > 0) g.globalAlpha = 0.55;
      g.font = (f.r * 1.7) + 'px serif'; g.fillText(f.ico, 0, 2);
      g.restore();
      if (f.type === 3 || f.hp < f.max) {
        var w = f.type === 3 ? 140 : 36;
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(f.x - w / 2, f.y - f.r - 14, w, 5);
        g.fillStyle = f.type === 3 ? '#ff6f91' : '#ffd58a'; g.fillRect(f.x - w / 2, f.y - f.r - 14, w * Math.max(0, f.hp / f.max), 5);
      }
    });
    g.shadowColor = '#ffd58a'; g.shadowBlur = 10; g.fillStyle = '#ffe9b0';
    bullets.forEach(function (b) { g.fillRect(b.x - 2, b.y - 9, 4, 14); });
    g.shadowColor = '#ff4d79'; g.fillStyle = '#ff7d9d';
    ebullets.forEach(function (b) { g.beginPath(); g.arc(b.x, b.y, 6, 0, 6.283); g.fill(); });
    g.shadowBlur = 0;

    // oyuncu: ❤ gemisi
    if (hurtT <= 0 || Math.floor(tm * 18) % 2) {
      g.save(); g.translate(me.x, me.y);
      if (powers.shield > 0) { g.strokeStyle = 'rgba(143,227,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 30, 0, 6.283); g.stroke(); }
      g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(0, -26); g.lineTo(16, 14); g.lineTo(0, 6); g.lineTo(-16, 14); g.closePath(); g.fill();
      g.fillStyle = '#ff5c8a'; g.font = '16px serif'; g.fillText('❤', 0, 0);
      g.fillStyle = 'rgba(255,170,90,' + (0.5 + 0.4 * Math.sin(tm * 40)) + ')'; g.beginPath(); g.moveTo(-6, 14); g.lineTo(0, 26 + Math.sin(tm * 40) * 4); g.lineTo(6, 14); g.fill();
      g.restore();
    }

    parts.forEach(function (p) { g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); });
    g.globalAlpha = 1;
    g.font = 'bold 15px sans-serif';
    pops.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y); });
    g.globalAlpha = 1;
    g.restore();

    // HUD üstü: kalan mesafe çubuğu
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(20, 12, W - 40, 8);
    g.fillStyle = '#fb7185'; g.fillRect(20, 12, (W - 40) * (1 - kmLeft / TOTAL_KM), 8);
    g.font = '12px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left';
    g.fillText('İstanbul', 20, 34); g.textAlign = 'right'; g.fillText('Makassar', W - 20, 34);
    g.textAlign = 'center'; g.fillText(T().left + ': ' + Math.round(kmLeft).toLocaleString() + ' ' + T().km, W / 2, 34);
    if (combo >= 3) { g.font = 'bold 20px sans-serif'; g.fillStyle = '#ffd58a'; g.fillText(T().combo + ' ×' + combo, W / 2, 62); }
    var py = H - 16; g.font = '13px sans-serif'; g.textAlign = 'left';
    ['rapid', 'spread', 'shield'].forEach(function (k, i) { if (powers[k] > 0) { g.fillStyle = '#8fe3ff'; g.fillText(PICK_ICO[k] + ' ' + Math.ceil(powers[k]), 16 + i * 64, py); } });
    if (banner) { g.textAlign = 'center'; g.font = 'bold 34px sans-serif'; g.globalAlpha = Math.min(1, banner.t); g.fillStyle = banner.color; g.fillText(banner.text, W / 2, H / 2 - 60); g.globalAlpha = 1; }
  }

  function loop(ts) {
    if (st !== 'play' && st !== 'won') return;
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    if (st === 'play') update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  function begin() {
    if (st === 'idle' || st === 'over') reset();
    st = 'play'; overlay.hidden = true; last = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function pause() {
    if (st !== 'play') return;
    st = 'paused'; cancelAnimationFrame(raf); showOverlay(T().pause, '', T().go);
  }
  ovB.addEventListener('click', function () {
    if (st === 'paused') { st = 'play'; overlay.hidden = true; last = 0; raf = requestAnimationFrame(loop); }
    else if (st === 'won') { st = 'play'; overlay.hidden = true; last = 0; }
    else begin();
  });

  /* ── kontrol ── */
  function setTarget(cx, cy) {
    var r = cv.getBoundingClientRect();
    target.x = (cx - r.left) * (W / r.width);
    target.y = (cy - r.top) * (H / r.height) - 50;   // parmağın altında kalmasın
  }
  cv.addEventListener('pointermove', function (e) { if (st === 'play') setTarget(e.clientX, e.clientY); });
  cv.addEventListener('pointerdown', function (e) { if (st === 'play') { setTarget(e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
  window.addEventListener('keydown', function (e) {
    if (!document.getElementById('pl-shooter').classList.contains('active') || st !== 'play') return;
    var k = e.key, s = 40;
    if (k === 'ArrowLeft' || k === 'a') target.x -= s; else if (k === 'ArrowRight' || k === 'd') target.x += s;
    else if (k === 'ArrowUp' || k === 'w') target.y -= s; else if (k === 'ArrowDown' || k === 's') target.y += s;
    else if (k === 'p' || k === 'Escape') pause(); else return;
    e.preventDefault();
  });

  function labels() {
    var t = T();
    if (st === 'idle') showOverlay(t.title, t.sub, t.start);
    document.getElementById('sh-lbl-score').textContent = t.score;
    document.getElementById('sh-lbl-km').textContent = t.left;
    document.getElementById('sh-lbl-wave').textContent = t.wave;
    document.getElementById('sh-lbl-best').textContent = t.best;
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istShooterPause = pause;
  reset(); st = 'idle'; labels(); draw();
})();
