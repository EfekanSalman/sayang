/*
  deck.js — Vapur Güvertesi
  Vapurdan martılara simit at. İki mod:
   · Martıları Besle (sakin): martılar simidi yer, kalp bırakır, arada not getirir.
   · Martı Savaşı (aksiyon): dalgalar, hızlı/iri martılar, patron martı, güçlendirmeler.
  Nişan: fare/dokunma. Basılı tut: art arda at. Sesler WebAudio ile üretilir (dosya yok).
*/
(function () {
  'use strict';

  var cv = document.getElementById('deck-canvas');
  if (!cv) return;
  var g = cv.getContext('2d');
  var W = 800, H = 500, SEA = 330, DECK = 424, PX = 118, PY = 356;
  var t = window.istT;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s) { return document.getElementById(s); }
  function L() { return (typeof currentLang !== 'undefined') ? currentLang : (localStorage.getItem('lang') || 'id'); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sessiz */ } }

  var NOTES = {
    tr: ['Martılar bile aşkımızı kıskanıyor.', 'Seninle simit paylaşmak, dünyanın en güzel işi.', 'Her martı sana yazdığım bir mektubu taşıyor.',
      'Boğaz\'ın en güzel yanı, yanımda olduğun an.', 'Bir gün gerçekten bu güvertede olacağız.', 'Simidin yarısı senin; kalbimin tamamı da.'],
    id: ['Bahkan camar pun cemburu pada cinta kita.', 'Berbagi simit denganmu adalah hal paling indah di dunia.', 'Setiap camar membawa surat yang kutulis untukmu.',
      'Bagian terindah Bosphorus adalah saat kamu di sisiku.', 'Suatu hari kita akan benar-benar berdiri di dek ini.', 'Setengah simit ini untukmu; seluruh hatiku juga.'],
    en: ['Even the seagulls are jealous of us.', 'Sharing a simit with you is the best job in the world.', 'Every gull is carrying a letter I wrote you.',
      'The best part of the Bosphorus is you being next to me.', 'One day we will really stand on this deck.', 'Half of the simit is yours; so is all of my heart.']
  };

  /* ───────── ses (WebAudio) ───────── */
  var ac = null, muted = !!store('ist_deck_muted', false);
  function unlockAudio() {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { /* sessiz */ }
  }
  function tone(f1, f2, dur, type, vol) {
    if (muted || !ac || ac.state !== 'running') return;   // ses yalnızca kullanıcı etkileşiminden sonra açılır
    try {
      var now = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, now);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
      gn.gain.setValueAtTime(vol || 0.07, now);
      gn.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(gn); gn.connect(ac.destination);
      o.start(now); o.stop(now + dur + 0.02);
    } catch (e) { /* sessiz */ }
  }
  var SFX = {
    throw: function () { tone(520, 220, 0.12, 'triangle', 0.05); },
    hit: function () { tone(320, 90, 0.18, 'square', 0.06); },
    heart: function () { tone(660, 990, 0.22, 'sine', 0.07); },
    power: function () { tone(440, 1320, 0.3, 'sine', 0.08); },
    steal: function () { tone(260, 60, 0.35, 'sawtooth', 0.07); },
    boss: function () { tone(110, 70, 0.6, 'sawtooth', 0.09); },
    win: function () { tone(520, 1040, 0.5, 'sine', 0.08); }
  };

  /* ───────── arka plan ───────── */
  function cityLayer(w, h, seed, color, minH, maxH) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d'), a = seed, px = 0;
    function r() { a |= 0; a = a + 0x6D2B79F5 | 0; var q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }
    x.fillStyle = color;
    while (px < w) {
      var bw = 14 + r() * 30, bh = minH + r() * (maxH - minH), q = r();
      x.fillRect(px, h - bh, bw, bh);
      if (q < 0.16) { x.beginPath(); x.ellipse(px + bw / 2, h - bh, bw * 0.46, bw * 0.4, 0, Math.PI, 0); x.fill(); }
      else if (q < 0.28) {
        var mx = px + bw / 2;
        x.fillRect(mx - 2, h - bh - 44, 4, 44);
        x.beginPath(); x.moveTo(mx - 4, h - bh - 44); x.lineTo(mx, h - bh - 62); x.lineTo(mx + 4, h - bh - 44); x.fill();
      }
      px += bw;
    }
    return c;
  }
  var farCity = cityLayer(1600, 190, 31, '#7a4286', 28, 80);
  var nearCity = cityLayer(1600, 190, 61, '#3a1d5c', 30, 105);

  var skyBg = document.createElement('canvas');
  skyBg.width = W; skyBg.height = SEA;
  (function () {
    var x = skyBg.getContext('2d');
    var s = x.createLinearGradient(0, 0, 0, SEA);
    s.addColorStop(0, '#0c0826'); s.addColorStop(0.4, '#43195c'); s.addColorStop(0.78, '#e0725f'); s.addColorStop(1, '#ffb26b');
    x.fillStyle = s; x.fillRect(0, 0, W, SEA);
    x.fillStyle = 'rgba(255,230,180,.95)'; x.beginPath(); x.arc(560, SEA - 40, 34, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,.8)';
    for (var i = 0; i < 40; i++) x.fillRect(Math.random() * W, Math.random() * 150, 1.4, 1.4);
  })();

  /* ───────── durum ───────── */
  var mode = 'menu', raf = null, last = 0, clock = 0;
  var gulls, shots, eggs, parts, pups, pops, boss;
  var score, wave, simits, love, caught, combo, spawnLeft, spawnT, breakT, banner, bannerT;
  var cooldown, rapidT, spreadT, shield;
  var aim = { x: 520, y: 200 }, firing = false, noteAt = 8, idleT = null;
  var MAXS = 6;   // simit yığını üst sınırı
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  var elScore = $('deck-score'), elWave = $('deck-wave'), elSimits = $('deck-simits'), elBest = $('deck-best');
  var elLove = $('deck-love'), elCaught = $('deck-caught');
  var overlay = $('deck-overlay'), noteEl = $('deck-note');
  var warHud = document.querySelectorAll('.deck-war'), calmHud = document.querySelectorAll('.deck-calm');

  elBest.textContent = String(store('ist_best_deck', 0));

  function reset(m) {
    mode = m;
    gulls = []; shots = []; eggs = []; parts = []; pups = []; pops = []; boss = null;
    score = 0; wave = 0; simits = m === 'war' ? MAXS : 5; love = 0; caught = 0; combo = 0;
    spawnLeft = 0; spawnT = 0.8; breakT = 0.6; banner = ''; bannerT = 0;
    cooldown = 0; rapidT = 0; spreadT = 0; shield = false; noteAt = 8; firing = false; hideNote();
    [].forEach.call(warHud, function (e) { e.hidden = m !== 'war'; });
    [].forEach.call(calmHud, function (e) { e.hidden = m !== 'calm'; });
    hud();
    $('deck-how').textContent = t(m === 'war' ? 'ist.play.deck.howWar' : 'ist.play.deck.howCalm');
    if (m === 'war') nextWave();
  }

  function hideNote() { clearTimeout(say.t); noteEl.hidden = true; }

  function hud() {
    elScore.textContent = String(score);
    elWave.textContent = String(wave);
    elSimits.textContent = simits > 0 ? new Array(simits + 1).join('🥯') : '–';
    elLove.textContent = String(love);
    elCaught.textContent = String(caught);
  }

  function showOverlay(kind, extra) {
    overlay.hidden = false;
    $('deck-ov-title').textContent = kind === 'menu' ? t('ist.play.deck.title') : t('ist.play.deck.over');
    $('deck-ov-sub').textContent = kind === 'menu' ? t('ist.play.deck.pick') : extra;
  }

  function start(m) {
    overlay.hidden = true;
    reset(m);
    last = performance.now();
    unlockAudio();
    schedule();
  }

  function toMenu() {
    mode = 'menu';
    firing = false; hideNote();
    gulls = []; shots = []; eggs = []; parts = []; pups = []; pops = []; boss = null;
    [].forEach.call(warHud, function (e) { e.hidden = true; });
    [].forEach.call(calmHud, function (e) { e.hidden = true; });
    showOverlay('menu');
    $('deck-how').textContent = t('ist.play.deck.howCalm');
  }

  /* ───────── dalgalar ───────── */
  function nextWave() {
    wave++;
    var isBoss = wave % 5 === 0;
    spawnLeft = isBoss ? 4 + wave : 4 + Math.floor(wave * 2);
    spawnT = 1.4;
    banner = isBoss ? t('ist.play.deck.boss') : t('ist.play.deck.waveN', { n: wave });
    bannerT = 2.2;
    if (isBoss) {
      SFX.boss();
      boss = { x: W + 120, y: 120, hp: 10 + wave * 2, max: 10 + wave * 2, t: 0, eggT: 3 };
    }
    hud();
  }

  function spawnGull() {
    var r = Math.random(), type = 'norm';
    if (mode === 'war') {
      if (wave >= 4 && r < 0.14) type = 'big';
      else if (wave >= 3 && r < 0.34) type = 'fast';
    }
    var o = {
      type: type, x: W + 40, y: rnd(60, 270), base: 0, vx: rnd(70, 120), amp: rnd(8, 26), ph: rnd(0, 6.28), fr: rnd(1.5, 3),
      hp: 1, r: 17, s: 1, pts: 10, st: 'fly', fall: 0, rot: 0, life: 0, dive: false
    };
    if (type === 'fast') { o.vx = rnd(150, 190); o.r = 14; o.s = 0.85; o.pts = 20; }
    if (type === 'big') { o.vx = rnd(55, 80); o.r = 27; o.s = 1.6; o.hp = 3; o.pts = 40; }
    if (mode === 'war') o.vx *= 1 + Math.min(0.4, wave * 0.03);
    if (mode === 'calm') o.vx = rnd(60, 100);
    o.base = o.y;
    gulls.push(o);
  }

  /* ───────── atış ───────── */
  function angle() {
    var a = Math.atan2(aim.y - PY, Math.max(30, aim.x - PX));
    return clamp(a, -1.45, 0.45);
  }

  function fire() {
    if (cooldown > 0 || (mode !== 'calm' && mode !== 'war')) return;
    var a = angle(), n = spreadT > 0 ? 3 : 1;
    for (var i = 0; i < n; i++) {
      var aa = a + (n === 3 ? (i - 1) * 0.13 : 0), sp = 790;
      var sx0 = PX + Math.cos(a) * 28, sy0 = PY + Math.sin(a) * 28;
      shots.push({ x: sx0, y: sy0, px: sx0, py: sy0, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, rot: 0, hit: false });
    }
    cooldown = rapidT > 0 ? 0.13 : 0.3;
    SFX.throw();
  }

  /* ───────── yardımcılar: efekt ───────── */
  function feathers(x, y, n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-140, 140), vy: rnd(-180, 60), life: rnd(0.6, 1.1), e: 'f', rot: rnd(0, 6) });
  }
  function emoji(x, y, e, n) {
    for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-90, 90), vy: rnd(-170, -40), life: 1, e: e, rot: 0 });
  }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c || '#ffe9c4', life: 0.9 }); }
  function splash(x) {
    for (var i = 0; i < 8; i++) parts.push({ x: x, y: SEA + 6, vx: rnd(-60, 60), vy: rnd(-160, -60), life: 0.7, e: 'w', rot: 0 });
  }

  function say(text) {
    noteEl.textContent = text;
    noteEl.hidden = false;
    noteEl.classList.remove('show'); void noteEl.offsetWidth; noteEl.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(function () { noteEl.hidden = true; }, 6200);
  }

  function dropPower(x, y) {
    var r = Math.random();
    if (r > 0.3) return;
    var kinds = ['tea', 'tulip', 'heart', 'eye'];
    pups.push({ x: x, y: y, k: kinds[Math.floor(Math.random() * 4)], vy: 55, ph: rnd(0, 6) });
  }

  function takePower(p) {
    SFX.power();
    if (p.k === 'tea') { rapidT = 8; pop(p.x, p.y, '☕ ' + t('ist.play.deck.pRapid'), '#ffd08a'); }
    else if (p.k === 'tulip') { spreadT = 8; pop(p.x, p.y, '🌷 ' + t('ist.play.deck.pSpread'), '#ff8fa3'); }
    else if (p.k === 'heart') { simits = Math.min(MAXS, simits + 1); pop(p.x, p.y, '💗 +1', '#ff8fa3'); }
    else { shield = true; pop(p.x, p.y, '🧿 ' + t('ist.play.deck.pShield'), '#8fe3ff'); }
    hud();
  }

  function loseSimit(x, y) {
    if (shield) { shield = false; pop(x, y, '🧿', '#8fe3ff'); return; }
    simits--;
    SFX.steal();
    pop(PX + 20, DECK - 30, '−🥯', '#ff8a8a');
    hud();
    if (simits <= 0) gameOver();
  }

  function gameOver() {
    mode = 'over';
    var isBest = false;
    var prev = store('ist_best_deck', 0);
    if (score > prev) { save('ist_best_deck', score); isBest = true; elBest.textContent = String(score); }
    showOverlay('over', t('ist.play.deck.score') + ': ' + score + ' · ' + t('ist.play.deck.reached', { n: wave }) + (isBest && score > 0 ? ' · ' + t('ist.arcade.newBest') : ''));
  }

  /* ───────── güncelleme ───────── */
  function hitGull(gl, k) {
    gl.hp--;
    SFX.hit();
    feathers(gl.x, gl.y, 6);
    if (gl.hp > 0) { pop(gl.x, gl.y - 20, '!', '#fff'); return; }
    combo++;
    var mult = Math.min(5, 1 + Math.floor(combo / 3));
    if (mode === 'war') {
      score += gl.pts * mult;
      gl.st = 'fall'; gl.fall = 0;
      pop(gl.x, gl.y - 24, '+' + gl.pts * mult + (mult > 1 ? ' ×' + mult : ''), '#ffe9c4');
      dropPower(gl.x, gl.y);
    } else {
      gl.st = 'happy'; gl.life = 0;
      caught++;
      emoji(gl.x, gl.y, '💗', 3);
      SFX.heart();
    }
    hud();
  }

  function segD2(px, py, x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
    var u = l2 ? clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1) : 0;
    var cx = x0 + dx * u - px, cy = y0 + dy * u - py;
    return cx * cx + cy * cy;
  }

  function update(dt) {
    clock += dt;
    if (cooldown > 0) cooldown -= dt;
    if (rapidT > 0) rapidT -= dt;
    if (spreadT > 0) spreadT -= dt;
    if (bannerT > 0) bannerT -= dt;
    if (firing) fire();

    // spawn
    if (mode === 'calm') {
      spawnT -= dt;
      if (spawnT <= 0 && gulls.length < 6) { spawnGull(); spawnT = rnd(0.9, 1.7); }
    } else if (mode === 'war') {
      if (spawnLeft > 0) {
        spawnT -= dt;
        if (spawnT <= 0) { spawnGull(); spawnLeft--; spawnT = Math.max(0.75, 1.7 - wave * 0.06); }
      } else if (!gulls.some(function (q) { return q.st === 'fly'; }) && !boss) {
        breakT -= dt;
        if (breakT <= 0) {
          SFX.win();
          if (simits < MAXS && wave % 2 === 0) { simits++; pop(PX + 20, DECK - 30, '+🥯', '#ffe9c4'); }   // her ikinci dalgada simit ikmali
          nextWave(); breakT = 1.5;
        }
      }
    }

    // mermiler
    shots.forEach(function (s) {
      s.px = s.x; s.py = s.y;
      s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 14;
      if (s.y > SEA + 4 && s.vy > 0 && s.x > 260) { s.hit = true; splash(s.x); }
      else if (s.y > DECK - 6) { s.hit = true; }
      if (s.x > W + 30 || s.x < -30 || s.y < -60) s.hit = true;
    });

    // martılar
    gulls.forEach(function (gl) {
      gl.life += dt;
      if (gl.st === 'fly') {
        gl.x -= gl.vx * dt;
        gl.y = gl.base + Math.sin(clock * gl.fr + gl.ph) * gl.amp;
        if (mode === 'war') {
          if (gl.x < 440) gl.base += (DECK - 70 - gl.base) * Math.min(1, dt * 0.6);   // simit yığınına doğru dalış
          if (gl.x < 130) {
            loseSimit(gl.x, gl.y);
            gl.st = 'flee'; gl.life = 0;
            combo = 0;
          }
        } else if (gl.x < -60) { gl.dead = true; }
      } else if (gl.st === 'fall') {
        gl.fall += dt; gl.y += (gl.fall * 420 - 120) * dt; gl.x -= 20 * dt; gl.rot += dt * 9;
        if (gl.y > SEA + 6) { splash(gl.x); gl.dead = true; }
      } else if (gl.st === 'happy') {
        gl.x -= 40 * dt; gl.y -= 90 * dt; gl.rot += dt * 10;
        if (gl.life > 1.1) gl.dead = true;
      } else if (gl.st === 'flee') {
        gl.x -= 140 * dt; gl.y -= 110 * dt;
        if (gl.x < -60 || gl.y < -40) gl.dead = true;
      }
    });

    // patron
    if (boss) {
      boss.t += dt;
      var tx = 600;
      boss.x += (tx - boss.x) * Math.min(1, dt * 1.2);
      boss.y = 130 + Math.sin(boss.t * 0.9) * 70;
      boss.eggT -= dt;
      if (boss.eggT <= 0 && mode === 'war') {
        boss.eggT = Math.max(1.8, 2.8 - wave * 0.04);
        var ttx = PX + rnd(-10, 70), tty = DECK - 10, T = 2;
        eggs.push({ x: boss.x - 40, y: boss.y + 14, vx: (ttx - (boss.x - 40)) / T, vy: (tty - (boss.y + 14)) / T - 0.5 * 420 * T, rot: 0 });
      }
    }
    eggs.forEach(function (e) {
      e.vy += 420 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += dt * 6;
      if (e.y > DECK - 14 && e.x < 260 && gameActive()) { e.dead = true; splash(e.x); feathers(e.x, DECK - 20, 4); loseSimit(e.x, DECK - 20); }
      else if (e.y > SEA + 20 && e.x > 260) { e.dead = true; splash(e.x); }
    });

    // güçlendirmeler
    pups.forEach(function (p) { p.y += p.vy * dt; p.x += Math.sin(clock * 2 + p.ph) * 18 * dt; if (p.y > SEA) p.dead = true; });

    // çarpışmalar
    shots.forEach(function (s) {
      if (s.hit) return;
      for (var i = 0; i < gulls.length && !s.hit; i++) {
        var gl = gulls[i];
        if (gl.st !== 'fly') continue;
        var rr = (gl.r * gl.s * 0.9 + 13);
        if (segD2(gl.x, gl.y, s.px, s.py, s.x, s.y) < rr * rr) { s.hit = true; hitGull(gl); }
      }
      for (var j = 0; j < eggs.length && !s.hit; j++) {
        var e = eggs[j];
        if (e.dead) continue;
        if (segD2(e.x, e.y, s.px, s.py, s.x, s.y) < 26 * 26) { s.hit = true; e.dead = true; feathers(e.x, e.y, 5); pop(e.x, e.y, '+5', '#fff'); score += 5; SFX.hit(); hud(); }
      }
      for (var k = 0; k < pups.length && !s.hit; k++) {
        var p = pups[k];
        if (p.dead) continue;
        if (segD2(p.x, p.y, s.px, s.py, s.x, s.y) < 30 * 30) { s.hit = true; p.dead = true; takePower(p); }
      }
      if (!s.hit && boss) {
        if (segD2(boss.x, boss.y, s.px, s.py, s.x, s.y) < 56 * 56) {
          s.hit = true; boss.hp--; SFX.hit(); feathers(s.x, s.y, 5); pop(s.x, s.y - 10, '!', '#fff');
          if (boss.hp <= 0) {
            score += 500; feathers(boss.x, boss.y, 40); emoji(boss.x, boss.y, '💗', 8); pop(boss.x, boss.y - 30, t('ist.play.deck.bossDown'), '#ffd08a');
            for (var q = 0; q < 3; q++) dropPower(boss.x + q * 30 - 30, boss.y);
            pups.push({ x: boss.x, y: boss.y, k: 'heart', vy: 55, ph: 0 });
            SFX.win(); boss = null; hud();
          }
        }
      }
    });

    // romantik not
    if (mode === 'calm' && caught >= noteAt) {
      noteAt += 8;
      var arr = NOTES[L()] || NOTES.id;
      say(t('ist.play.deck.noteTitle') + ' “' + arr[Math.floor(Math.random() * arr.length)] + '”');
    }

    // parçacıklar
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; p.rot += dt * 4; });
    pops.forEach(function (p) { p.y -= 34 * dt; p.life -= dt; });

    // temizlik
    shots = shots.filter(function (s) { return !s.hit; });
    gulls = gulls.filter(function (q) { return !q.dead; });
    eggs = eggs.filter(function (e) { return !e.dead; });
    pups = pups.filter(function (p) { return !p.dead; });
    parts = parts.filter(function (p) { return p.life > 0; });
    pops = pops.filter(function (p) { return p.life > 0; });

    // kalp sayacı (sakin mod)
    if (mode === 'calm') love = caught;
    hud();
  }

  /* ───────── çizim ───────── */
  function drawGull(gl) {
    g.save();
    g.translate(gl.x, gl.y);
    g.rotate(gl.st === 'fly' ? Math.sin(clock * 3 + gl.ph) * 0.06 : gl.rot);
    g.scale(gl.s, gl.s);
    var flap = gl.st === 'fly' || gl.st === 'flee' ? Math.sin(clock * 14 + gl.ph) * 0.8 : 0.2;
    // kanatlar
    g.fillStyle = '#cfd6e6';
    g.beginPath(); g.moveTo(-2, -4); g.lineTo(18, -24 - flap * 16); g.lineTo(28, -16 - flap * 12); g.lineTo(6, 2); g.fill();
    g.beginPath(); g.moveTo(-2, 0); g.lineTo(14, 14 + flap * 10); g.lineTo(-10, 8); g.fill();
    // gövde
    g.fillStyle = '#f8f6f2';
    g.beginPath(); g.ellipse(2, 2, 22, 11, 0, 0, Math.PI * 2); g.fill();
    // kuyruk
    g.beginPath(); g.moveTo(18, 0); g.lineTo(34, -4); g.lineTo(34, 8); g.fill();
    // baş + gaga
    g.beginPath(); g.arc(-18, -2, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2a83a';
    g.beginPath(); g.moveTo(-26, -3); g.lineTo(-38, 0); g.lineTo(-26, 3); g.fill();
    g.fillStyle = '#1a1a2e';
    g.beginPath(); g.arc(-20, -4, 1.8, 0, Math.PI * 2); g.fill();
    if (gl.st === 'flee') { // simidi gagasında götürüyor
      g.strokeStyle = '#e6b36a'; g.lineWidth = 4;
      g.beginPath(); g.arc(-42, 6, 7, 0, Math.PI * 2); g.stroke();
    }
    if (gl.st === 'happy') { g.fillStyle = '#ff8fa3'; g.font = '14px sans-serif'; g.fillText('♥', -6, -16); }
    if (gl.hp > 1 && gl.st === 'fly') {  // iri martıda can
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-18, -34, 36, 5);
      g.fillStyle = '#ff8fa3'; g.fillRect(-18, -34, 36 * gl.hp / 3, 5);
    }
    g.restore();
  }

  function drawBoss() {
    var b = boss;
    g.save();
    g.translate(b.x, b.y);
    g.scale(2.6, 2.6);
    var flap = Math.sin(clock * 6) * 0.9;
    g.fillStyle = '#b9c2d9';
    g.beginPath(); g.moveTo(0, -4); g.lineTo(22, -30 - flap * 16); g.lineTo(34, -20 - flap * 12); g.lineTo(8, 4); g.fill();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(18, 18 + flap * 10); g.lineTo(-12, 10); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(2, 2, 24, 13, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(20, 0); g.lineTo(38, -5); g.lineTo(38, 9); g.fill();
    g.beginPath(); g.arc(-20, -2, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2a83a';
    g.beginPath(); g.moveTo(-29, -3); g.lineTo(-44, 1); g.lineTo(-29, 5); g.fill();
    // güneş gözlüğü
    g.fillStyle = '#111';
    g.fillRect(-27, -8, 14, 6);
    g.fillStyle = '#ff4d6d';
    g.fillRect(-27, -8, 3, 2);
    g.restore();
    // can çubuğu
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(W / 2 - 150, 16, 300, 12);
    g.fillStyle = '#ff8fa3'; g.fillRect(W / 2 - 150, 16, 300 * b.hp / b.max, 12);
    g.strokeStyle = '#ffe9c4'; g.lineWidth = 2; g.strokeRect(W / 2 - 150, 16, 300, 12);
  }

  function simitPath(x, y, r, rot) {
    g.save();
    g.translate(x, y); g.rotate(rot);
    g.strokeStyle = '#e6b36a'; g.lineWidth = r * 0.62;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff1c9';
    for (var q = 0; q < 8; q++) { var a = q * Math.PI / 4; g.fillRect(Math.cos(a) * r - 1, Math.sin(a) * r - 1, 2, 2); }
    g.restore();
  }

  function drawPlayer() {
    var a = angle();
    g.save();
    g.fillStyle = '#150c2e';
    g.strokeStyle = '#150c2e';
    // bacaklar
    g.fillRect(PX - 11, DECK - 40, 9, 40);
    g.fillRect(PX + 2, DECK - 40, 9, 40);
    // gövde
    g.beginPath(); g.moveTo(PX - 15, DECK - 40); g.lineTo(PX - 12, PY - 24); g.lineTo(PX + 12, PY - 24); g.lineTo(PX + 15, DECK - 40); g.closePath(); g.fill();
    // baş
    g.beginPath(); g.arc(PX, PY - 38, 13, 0, Math.PI * 2); g.fill();
    // at kuyruğu
    g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(PX - 8, PY - 44); g.quadraticCurveTo(PX - 34, PY - 40 + Math.sin(clock * 3) * 4, PX - 28, PY - 14); g.stroke();
    // kol
    var sx = PX + 6, sy = PY - 18;
    var hx = sx + Math.cos(a) * 30, hy = sy + Math.sin(a) * 30;
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy); g.stroke();
    g.restore();
    if (cooldown <= 0.05 || rapidT > 0) simitPath(hx + Math.cos(a) * 10, hy + Math.sin(a) * 10, 9, clock * 2);
    if (shield) {
      g.strokeStyle = 'rgba(143,227,255,.8)'; g.lineWidth = 3;
      g.beginPath(); g.arc(PX, PY - 20, 56 + Math.sin(clock * 4) * 3, 0, Math.PI * 2); g.stroke();
    }
  }

  function drawAimGuide() {
    var a = angle(), sp = 790, x = PX + Math.cos(a) * 28, y = PY + Math.sin(a) * 28;
    var vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
    g.fillStyle = 'rgba(255,233,196,.7)';
    for (var i = 0; i < 14; i++) {
      var tt = i * 0.065;
      var px = x + vx * tt, py = y + vy * tt + 0.5 * 520 * tt * tt;
      if ((py > SEA && px > 260) || py > DECK - 6) break;
      g.globalAlpha = 0.65 * (1 - i / 14);
      g.beginPath(); g.arc(px, py, 3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }

  function draw() {
    // gökyüzü + şehir
    g.drawImage(skyBg, 0, 0);
    var fo = (clock * 4) % 1600, no = (clock * 9) % 1600;
    g.drawImage(farCity, -fo, SEA - 190); g.drawImage(farCity, 1600 - fo, SEA - 190);
    g.drawImage(nearCity, -no, SEA - 175); g.drawImage(nearCity, 1600 - no, SEA - 175);

    // deniz
    var sea = g.createLinearGradient(0, SEA, 0, H);
    sea.addColorStop(0, '#f08a62'); sea.addColorStop(0.2, '#b24d6a'); sea.addColorStop(0.6, '#46205e'); sea.addColorStop(1, '#1a1038');
    g.fillStyle = sea; g.fillRect(0, SEA, W, H - SEA);
    g.strokeStyle = 'rgba(255,230,190,.2)'; g.lineWidth = 2;
    for (var y = SEA + 14; y < DECK - 10; y += 18) {
      g.beginPath();
      for (var x = 0; x <= W; x += 20) { var yy = y + Math.sin(x / 38 + clock * 1.7 + y) * 2.5; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
      g.stroke();
    }

    // martılar, patron
    gulls.forEach(drawGull);
    if (boss) drawBoss();

    // yumurtalar
    eggs.forEach(function (e) {
      g.save(); g.translate(e.x, e.y); g.rotate(e.rot);
      g.fillStyle = '#fff6e0'; g.beginPath(); g.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e6c9a0'; g.fillRect(-4, -3, 3, 3); g.fillRect(2, 3, 3, 3);
      g.restore();
    });

    // güçlendirmeler
    g.font = '28px sans-serif'; g.textAlign = 'center';
    pups.forEach(function (p) {
      var em = { tea: '☕', tulip: '🌷', heart: '💗', eye: '🧿' }[p.k];
      g.save(); g.shadowColor = '#ffe9a8'; g.shadowBlur = 16;
      g.fillText(em, p.x, p.y);
      g.restore();
    });

    // mermiler
    shots.forEach(function (s) { simitPath(s.x, s.y, 9, s.rot); });

    // güverte
    g.fillStyle = '#150c2e';
    g.fillRect(0, DECK, W, H - DECK);
    g.fillStyle = '#2a1749';
    for (var px = 0; px < W; px += 62) g.fillRect(px, DECK + 8, 2, H - DECK);
    g.fillStyle = '#f6c177'; g.fillRect(0, DECK - 3, W, 3);
    // korkuluk
    g.strokeStyle = '#26103f'; g.lineWidth = 3;
    for (var rx = 30; rx < W; rx += 110) { g.beginPath(); g.moveTo(rx, DECK); g.lineTo(rx, DECK - 38); g.stroke(); }
    g.beginPath(); g.moveTo(0, DECK - 38); g.lineTo(W, DECK - 38); g.stroke();

    // simit yığını
    for (var i = 0; i < simits; i++) simitPath(34 + (i % 3) * 22, DECK + 20 - Math.floor(i / 3) * 12, 9, 0.2 * i);

    drawPlayer();
    if (mode === 'war' || mode === 'calm') drawAimGuide();

    // parçacıklar
    g.textAlign = 'center';
    parts.forEach(function (p) {
      g.globalAlpha = clamp(p.life, 0, 1);
      if (p.e === 'f') { g.fillStyle = '#fff'; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-4, -1.5, 8, 3); g.restore(); }
      else if (p.e === 'w') { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(p.x, p.y, 3, 3); }
      else { g.font = '18px sans-serif'; g.fillText(p.e, p.x, p.y); }
    });
    g.globalAlpha = 1;
    g.font = '800 17px Nunito, sans-serif';
    g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,10,40,.85)';
    pops.forEach(function (p) { g.globalAlpha = clamp(p.life * 1.6, 0, 1); g.fillStyle = p.c; g.strokeText(p.txt, p.x, p.y); g.fillText(p.txt, p.x, p.y); });
    g.globalAlpha = 1;

    // güçlendirme süreleri
    var hy = 52;
    g.textAlign = 'left'; g.font = '800 15px Nunito, sans-serif'; g.fillStyle = '#ffe9c4';
    g.lineWidth = 4; g.strokeStyle = 'rgba(20,10,40,.85)';
    function tag(txt) { g.strokeText(txt, 14, hy); g.fillText(txt, 14, hy); hy += 22; }
    if (rapidT > 0) tag('☕ ' + Math.ceil(rapidT) + 's');
    if (spreadT > 0) tag('🌷 ' + Math.ceil(spreadT) + 's');
    if (shield) tag('🧿');

    // dalga başlığı
    if (bannerT > 0 && banner) {
      g.textAlign = 'center';
      g.globalAlpha = clamp(bannerT, 0, 1);
      g.font = 'italic 600 46px "Cormorant Garamond", serif';
      g.fillStyle = '#ffe2ae';
      g.lineWidth = 6; g.strokeStyle = 'rgba(20,10,40,.7)';
      g.strokeText(banner, W / 2, 190);
      g.fillText(banner, W / 2, 190);
      g.globalAlpha = 1;
    }
  }

  function panelOn() { var p = $('pl-deck'); return !document.hidden && (!p || p.classList.contains('active')); }
  function gameActive() { return mode === 'calm' || mode === 'war'; }

  // panel/sekme görünmüyorsa çizim döngüsü durur; geri gelince kaldığı yerden sürer
  function schedule() {
    cancelAnimationFrame(raf); clearTimeout(idleT); raf = null; idleT = null;
    if (panelOn()) { last = performance.now(); raf = requestAnimationFrame(loop); }
    else { idleT = setTimeout(schedule, 250); }
  }

  function loop(now) {
    raf = null;
    if (!panelOn()) { firing = false; if (gameActive() && !document.hidden) toMenu(); schedule(); return; }
    var dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
    last = now;
    if (gameActive()) update(dt);
    else clock += dt;
    draw();
    raf = requestAnimationFrame(loop);
  }

  /* ───────── girişler ───────── */
  function setAim(e) {
    var r = cv.getBoundingClientRect();
    aim.x = (e.clientX - r.left) * W / r.width;
    aim.y = (e.clientY - r.top) * H / r.height;
  }
  cv.addEventListener('pointermove', setAim);
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    setAim(e);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sessiz */ }
    unlockAudio();
    firing = true;
    fire();
  });
  cv.addEventListener('pointerup', function () { firing = false; });
  cv.addEventListener('pointercancel', function () { firing = false; });
  cv.addEventListener('lostpointercapture', function () { firing = false; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    if (!$('pl-deck').classList.contains('active') || !gameActive()) return;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {   // klavyeyle nişan
      e.preventDefault();
      aim.x = Math.max(aim.x, PX + 200);
      aim.y = clamp(aim.y + (e.code === 'ArrowUp' ? -24 : 24), 20, 400);
      return;
    }
    if (e.code !== 'Space') return;
    e.preventDefault();
    unlockAudio();
    fire();
  });

  [].forEach.call(overlay.querySelectorAll('[data-mode]'), function (b) {
    b.addEventListener('click', function () { start(b.dataset.mode); });
  });
  $('deck-menu').addEventListener('click', toMenu);

  var soundBtn = $('deck-sound');
  function syncSound() { soundBtn.textContent = muted ? '🔇' : '🔊'; soundBtn.setAttribute('aria-pressed', muted ? 'false' : 'true'); }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_deck_muted', muted); syncSound(); if (!muted) { unlockAudio(); SFX.heart(); } });
  syncSound();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { firing = false; if (ac && ac.state === 'running') ac.suspend(); }
    else if (ac && ac.state === 'suspended' && !muted) { ac.resume(); }
    schedule();
  });
  $('deck-menu').addEventListener('click', function () { firing = false; });
  document.addEventListener('langchange', function () {
    if (mode === 'menu') { showOverlay('menu'); $('deck-how').textContent = t('ist.play.deck.howCalm'); }
    else $('deck-how').textContent = t(mode === 'war' ? 'ist.play.deck.howWar' : 'ist.play.deck.howCalm');
  });

  // dışarıya: başka sekmeye geçince duraklat (menüye dön)
  window.istDeckPause = function () { if (mode === 'calm' || mode === 'war') toMenu(); };

  reset('calm');
  toMenu();
  schedule();
})();
