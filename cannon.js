/*
  cannon.js — "Boğaz Topçusu": topla kule yıkma.
  Geriye çek, bırak: simit fırlar. Kulelerdeki gölgeleri yık; sandıklar çöker, cam kırılır, TNT zincirleme patlar.
  Mühimmat: simit, nar (havada dokun: dağılır), durian (ağır, deler), havai fişek (çarpınca patlar).
  12 seviye, seviye başına 3 yıldız (az atışla). İlerleme cihazda saklanır.
*/
(function () {
  'use strict';
  var cv = document.getElementById('cn-canvas');
  if (!cv) return;

  var W = 800, H = 500, GROUND = 440, CELL = 44, CX = 78, CY = 392, MAXLV = 12;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  var g = cv.getContext('2d'); g.scale(dpr, dpr);

  var TXT = {
    tr: { title: 'Boğaz Topçusu', sub: 'Geriye çek, bırak! Tüm gölgeleri yık. Alttan mühimmat seç: nar havada dokununca dağılır.', start: 'Başla', level: 'Seviye', shots: 'Atış', stars: 'Yıldız',
      win: 'Gölgeler yıkıldı! ', lose: 'Mermin bitti…', next: 'Sonraki seviye', retry: 'Tekrar dene', replay: 'Tekrar oyna', prev: '◀ Önceki', nxt: 'Sonraki ▶', wind: 'Rüzgâr', allDone: 'Bütün seviyeler bitti! Boğaz senin', pause: 'Duraklatıldı', go: 'Devam', locked: 'Önce önceki seviyeyi bitir' },
    id: { title: 'Penembak Meriam Bosphorus', sub: 'Tarik ke belakang, lepas! Robohkan semua bayangan. Pilih amunisi di bawah: delima pecah saat disentuh di udara.', start: 'Mulai', level: 'Level', shots: 'Tembakan', stars: 'Bintang',
      win: 'Bayangan roboh! ', lose: 'Pelurumu habis…', next: 'Level berikutnya', retry: 'Coba lagi', replay: 'Main lagi', prev: '◀ Sebelumnya', nxt: 'Berikutnya ▶', wind: 'Angin', allDone: 'Semua level selesai! Bosphorus milikmu', pause: 'Dijeda', go: 'Lanjut', locked: 'Selesaikan level sebelumnya dulu' },
    en: { title: 'Bosphorus Cannoneer', sub: 'Pull back and release! Topple all the shadows. Pick ammo below: tap the pomegranate mid-air to split it.', start: 'Start', level: 'Level', shots: 'Shots', stars: 'Stars',
      win: 'Shadows toppled! ', lose: 'Out of ammo…', next: 'Next level', retry: 'Try again', replay: 'Play again', prev: '◀ Prev', nxt: 'Next ▶', wind: 'Wind', allDone: 'All levels done! The Bosphorus is yours', pause: 'Paused', go: 'Resume', locked: 'Finish the previous level first' }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }
  var AMMO_NAMES = { tr: ['Simit', 'Nar', 'Durian', 'Havai fişek'], id: ['Simit', 'Delima', 'Durian', 'Kembang api'], en: ['Simit', 'Pomegranate', 'Durian', 'Firework'] };
  var AMMO = ['simit', 'nar', 'durian', 'fire'];
  var ammoBtns = [].slice.call(document.querySelectorAll('#cn-ammo [data-ammo]'));
  var ammoSel = 'simit', stock = {}, slowmo = 0;
  function paintAmmo() {
    var names = AMMO_NAMES[localStorage.getItem('lang')] || AMMO_NAMES.id;
    ammoBtns.forEach(function (b) {
      var k = b.dataset.ammo;
      b.querySelector('span').textContent = names[AMMO.indexOf(k)];
      b.querySelector('b').textContent = k === 'simit' ? '∞' : (stock[k] || 0);
      b.disabled = k !== 'simit' && !stock[k];
      b.setAttribute('aria-pressed', String(k === ammoSel));
    });
  }
  ammoBtns.forEach(function (b) { b.addEventListener('click', function () { ammoSel = b.dataset.ammo; paintAmmo(); }); });

  var overlay = document.getElementById('cn-overlay');
  var ovT = overlay.querySelector('.ov-title'), ovS = overlay.querySelector('.ov-sub'), ovB = overlay.querySelector('.ov-btn');
  var soundBtn = document.getElementById('cn-sound'), prevBtn = document.getElementById('cn-prev'), nextBtn = document.getElementById('cn-next');

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var ac = null, muted = !!store('ist_cn_muted', false);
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
    fire: function () { beep(160, 0.2, 'sawtooth', 0.07, 0.4); },
    hit: function () { beep(240, 0.08, 'square', 0.04, 0.6); },
    crack: function () { beep(320, 0.12, 'sawtooth', 0.04, 0.5); },
    boom: function () { beep(100, 0.4, 'sawtooth', 0.08, 0.3); },
    ghost: function () { beep(700, 0.25, 'triangle', 0.05, 2); },
    win: function () { beep(520, 0.4, 'triangle', 0.06, 2); }
  };
  function paintSound() { soundBtn.innerHTML = window.istSoundIcon ? window.istSoundIcon(muted) : (muted ? 'off' : 'on'); soundBtn.setAttribute('aria-pressed', String(!muted)); }
  soundBtn.addEventListener('click', function () { muted = !muted; save('ist_cn_muted', muted); paintSound(); });
  paintSound();

  /* ── seviye üretimi (tohumlu, her seferinde aynı) ── */
  function buildLevel(n) {
    var r = mulberry(n * 977 + 13), objs = [];
    var towers = Math.min(4, 1 + Math.ceil(n / 3));
    var x0 = 430, span = 330, gap = span / towers;
    for (var t = 0; t < towers; t++) {
      var col = Math.round((x0 + t * gap + gap / 2 - CELL / 2) / CELL);
      var h = 2 + Math.floor(r() * (2 + Math.min(3, n / 3)));
      for (var y = 0; y < h; y++) {
        var rr = r(), type = 'wood';
        if (rr < 0.12 + n * 0.012) type = 'tnt'; else if (rr < 0.35 + n * 0.02) type = 'stone';
        objs.push(mkObj(type, col, y));
      }
      objs.push(mkObj('ghost', col, h));
    }
    if (n >= 2) objs.forEach(function (o) { if (o.type === 'wood' && (o.col + o.gy * 3) % 4 === 1) o.type = 'glass'; });
    if (n >= 5) objs.push(mkObj('ghost', objs[0].col + 1 < 18 ? objs[0].col + 1 : objs[0].col - 1, 0));   // yerde duran gölge
    return { objs: objs, wind: n >= 4 ? Math.round((r() - 0.5) * 2 * Math.min(60, 12 * (n - 3))) : 0, shots: 4 + Math.floor(n / 4), par: 2 + Math.floor(n / 3) };
  }
  function mkObj(type, col, gy) { return { type: type, col: col, gy: gy, x: col * CELL + CELL / 2, y: GROUND - gy * CELL - CELL / 2, vy: 0, hp: type === 'stone' ? 2 : 1, flash: 0, dead: false }; }

  var st = 'idle', raf = null, last = 0, tm = 0;
  var lv, L, objs, projs, parts, pops, shotsLeft, drag, aimV, settleT, shake, progress = store('ist_cannon', { done: 0, stars: {} }), shotsUsed, wavesT;

  function load(n) {
    lv = clamp(n, 1, MAXLV); L = buildLevel(lv); objs = L.objs; projs = []; slowmo = 0; ammoSel = 'simit'; stock = { nar: 1, durian: 1, fire: 1 }; paintAmmo(); parts = []; pops = []; shotsLeft = L.shots; shotsUsed = 0; drag = null; aimV = null; settleT = 0; shake = 0; wavesT = 0;
    paintHud();
    prevBtn.disabled = lv <= 1; nextBtn.disabled = lv > progress.done || lv >= MAXLV;
  }
  function paintHud() {
    document.getElementById('cn-level').textContent = lv;
    var sh = ''; for (var i = 0; i < shotsLeft; i++) sh += '<i class="pip ring on"></i>'; document.getElementById('cn-shots').innerHTML = sh || '–';
    var s = (progress.stars[lv] || 0); document.getElementById('cn-stars').textContent = s ? new Array(s + 1).join('★') : '–';
    document.getElementById('cn-wind').textContent = L.wind === 0 ? '–' : (L.wind > 0 ? '→ ' : '← ') + Math.abs(L.wind);
  }
  function showOverlay(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.hidden = !c; ovB.textContent = c || ''; }

  function burst(x, y, c, n, sp) { for (var i = 0; i < n && parts.length < 420; i++) { var a = rnd(0, 6.283), v = rnd(40, sp || 220); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: rnd(0.3, 0.8), max: 0.8, c: c, s: rnd(2, 6), a: rnd(0, 6.283), va: rnd(-10, 10) }); } }
  function chunks(x, y, c, n) { for (var i = 0; i < n && parts.length < 420; i++) parts.push({ x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: rnd(-90, 220), vy: rnd(-300, -60), life: rnd(0.8, 1.5), max: 1, c: c, s: rnd(7, 13), a: rnd(0, 6.283), va: rnd(-9, 9) }); }
  function dust(x, y) { for (var i = 0; i < 5 && parts.length < 420; i++) parts.push({ smoke: true, x: x + rnd(-16, 16), y: y + rnd(-10, 14), vx: rnd(-30, 30), vy: rnd(-40, -10), life: rnd(0.5, 1), max: 1, s: rnd(10, 20) }); }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c, life: 0.9 }); }

  /* ── hasar ── */
  function damage(o, d) {
    if (o.dead) return;
    o.hp -= d; o.flash = 0.1;
    if (o.hp > 0) { SFX.crack(); burst(o.x, o.y, '#d9c7a0', 6); return; }
    o.dead = true;
    if (o.type === 'ghost') { SFX.ghost(); burst(o.x, o.y, '#e9d5ff', 30, 300); pops.push({ ring: true, x: o.x, y: o.y, life: 0.3 }); pop(o.x, o.y - 20, '★', '#e9d5ff'); shake = Math.max(shake, 0.2);
      if (!objs.some(function (p) { return p.type === 'ghost' && !p.dead; })) slowmo = 0.9; }
    else if (o.type === 'tnt') { explode(o); }
    else if (o.type === 'glass') { beep(1500, 0.18, 'triangle', 0.05, 0.4); burst(o.x, o.y, '#cdefff', 26, 320); chunks(o.x, o.y, '#9fdcff', 5); }
    else { SFX.crack(); var bc = o.type === 'stone' ? '#9a9ab8' : '#c48d55'; burst(o.x, o.y, bc, 10); chunks(o.x, o.y, bc, 5); dust(o.x, o.y); shake = Math.max(shake, 0.12); }
  }
  function explode(o) {
    SFX.boom(); shake = 0.6; burst(o.x, o.y, '#ffb347', 40, 380); burst(o.x, o.y, '#ff6f7d', 20, 300); dust(o.x, o.y); dust(o.x, o.y);
    pops.push({ ring: true, x: o.x, y: o.y, life: 0.4 });
    objs.forEach(function (p) { if (!p.dead && p !== o && Math.hypot(p.x - o.x, p.y - o.y) < 110) setTimeout(function () { damage(p, 2); settle(); }, 90); });
  }
  function settle() {
    // her sütunda kalan nesneleri alta doğru sırala: gy'yi yeniden ata (çökme)
    var cols = {};
    objs = objs.filter(function (o) { return !o.dead; });
    objs.forEach(function (o) { (cols[o.col] = cols[o.col] || []).push(o); });
    Object.keys(cols).forEach(function (k) { cols[k].sort(function (a, b) { return a.gy - b.gy; }).forEach(function (o, i) { o.gy = i; }); });
  }

  function endCheck() {
    var ghosts = objs.filter(function (o) { return o.type === 'ghost' && !o.dead; }).length;
    if (ghosts === 0) {
      var used = shotsUsed, stars = used <= L.par ? 3 : used <= L.par + 1 ? 2 : 1;
      if (stars > (progress.stars[lv] || 0)) progress.stars[lv] = stars;
      if (lv > progress.done) progress.done = lv;
      save('ist_cannon', progress); SFX.win(); st = 'won'; paintHud();
      var all = lv >= MAXLV;
      showOverlay(T().win + new Array(stars + 1).join('★'), all ? T().allDone : T().level + ' ' + lv, all ? T().replay : T().next);
      nextBtn.disabled = lv >= MAXLV; return true;
    }
    if (shotsLeft <= 0 && !projs.length) { st = 'lost'; showOverlay(T().lose, T().level + ' ' + lv, T().retry); return true; }
    return false;
  }

  /* ── güncelleme ── */
  function fireworks(q) {
    q.dead = true; SFX.boom(); shake = 0.6; pops.push({ ring: true, x: q.x, y: q.y, life: 0.4 });
    ['#ff6f9d', '#ffd54a', '#8fd8ff'].forEach(function (c) { burst(q.x, q.y, c, 26, 420); });
    objs.slice().forEach(function (p) { var d = Math.hypot(p.x - q.x, p.y - q.y); if (!p.dead && d < 92) damage(p, d < 55 ? 3 : 1); });
    settle();
  }
  function stepProj(q, dt) {
    q.vy += 700 * dt; q.vx += L.wind * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.t += dt;
    q.trail.push([q.x, q.y]); if (q.trail.length > 18) q.trail.shift();
    var spd = Math.hypot(q.vx, q.vy), rad = q.kind === 'durian' ? 20 : q.kind === 'seed' ? 7 : 11;
    for (var i = 0; i < objs.length; i++) {
      var o = objs[i];
      if (o.dead) continue;
      var half = CELL / 2 - 2;
      var nx = clamp(q.x, o.x - half, o.x + half), ny = clamp(q.y, o.y - half, o.y + half);
      if (Math.hypot(q.x - nx, q.y - ny) >= rad) continue;
      if (q.kind === 'fire') { fireworks(q); return; }
      var d = q.kind === 'durian' ? 3 : spd > 520 ? 2 : 1; SFX.hit();
      var wasHp = o.hp, glass = o.type === 'glass'; damage(o, d); settle();
      if (o.dead && wasHp <= d) { var keep = q.kind === 'durian' ? 0.9 : glass ? 0.92 : 0.75; q.vx *= keep; q.vy *= keep; }
      else { q.vx *= -0.25; q.vy = -Math.abs(q.vy) * 0.2; }
      if (!glass) q.hits++;
      if (q.hits >= (q.kind === 'durian' ? 7 : q.kind === 'seed' ? 2 : 3)) q.dead = true;
      break;
    }
    if (q.y > GROUND - 8) {
      if (q.kind === 'fire') { fireworks(q); return; }
      if (q.kind === 'durian' && !q.bounces) { shake = 0.4; dust(q.x, GROUND - 6); SFX.boom(); }
      q.y = GROUND - 8; q.vy *= -0.3; q.vx *= 0.6; q.bounces = (q.bounces || 0) + 1;
    }
    if (q.x > W + 60 || q.x < -60 || q.t > 6 || (q.bounces > 2 && Math.abs(q.vx) < 25)) q.dead = true;
  }
  function split() {
    var q = null; projs.forEach(function (p) { if (p.kind === 'nar' && !p.dead) q = p; });
    if (!q) return false;
    q.dead = true; SFX.boom(); burst(q.x, q.y, '#ff4d6d', 24, 260);
    for (var i = -2; i <= 2; i++) projs.push({ kind: 'seed', x: q.x, y: q.y, vx: q.vx * (1 - Math.abs(i) * 0.06) + i * 25, vy: q.vy + i * 105, t: 0, hits: 0, trail: [] });
    return true;
  }
  function update(dt) {
    if (slowmo > 0) { slowmo -= dt; dt *= 0.35; }
    tm += dt; wavesT += dt;
    if (shake > 0) shake -= dt;
    objs.forEach(function (o) {
      if (o.flash > 0) o.flash -= dt;
      var ty = GROUND - o.gy * CELL - CELL / 2;
      if (o.y < ty) { o.vy += 900 * dt; o.y = Math.min(ty, o.y + o.vy * dt); if (o.y >= ty) { if (o.vy > 260 && o.type !== 'ghost') { burst(o.x, ty + 18, '#d9c7a0', 4, 90); dust(o.x, ty + 16); } o.vy = 0; } } else { o.y = ty; o.vy = 0; }
    });
    if (projs.length) {
      projs.slice().forEach(function (q) { if (!q.dead) stepProj(q, dt); });
      projs = projs.filter(function (q) { return !q.dead; });
      if (!projs.length) settleT = 0.9;
    } else if (settleT > 0) { settleT -= dt; if (settleT <= 0) endCheck(); }
    parts = parts.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.smoke) { p.vy += 500 * dt; p.a += p.va * dt; if (p.y > GROUND - 4 && p.vy > 0) { p.y = GROUND - 4; p.vy *= -0.35; p.vx *= 0.7; p.va *= 0.6; } } p.life -= dt; return p.life > 0; });
    pops = pops.filter(function (p) { if (!p.ring) p.y -= 26 * dt; p.life -= dt; return p.life > 0; });
  }

  /* ── çizim ── */
  var skyline = (function () { var r = mulberry(7), a = [], x = 0; while (x < W) { var w = rnd(20, 50), h = rnd(30, 100); a.push([x, w, h, r() < 0.15]); x += w - 2; } return a; })();
  function blockStyle(o) { return o.type === 'stone' ? ['#7d7d9c', '#a3a3c2'] : o.type === 'glass' ? ['rgba(143,216,255,.38)', '#cdefff'] : ['#b9824a', '#d6a56c']; }
  function circle(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  function shadowGhost(y) {
    g.shadowColor = '#c084fc'; g.shadowBlur = 16; g.fillStyle = '#2a1145'; g.beginPath(); g.arc(0, y - 3, 16, Math.PI, 0); g.lineTo(16, y + 18);
    for (var i = 0; i < 4; i++) g.quadraticCurveTo(12 - i * 8, y + 9, 8 - i * 8, y + 18);
    g.closePath(); g.fill(); g.shadowBlur = 0; circle(-6, y - 4, 3.6, '#ffd2a8'); circle(6, y - 4, 3.6, '#ffd2a8');
  }
  function drawAmmo(kind) {
    if (kind === 'simit') { g.lineWidth = 8; g.strokeStyle = '#c87a2c'; g.beginPath(); g.arc(0, 0, 9, 0, 6.283); g.stroke(); g.fillStyle = '#ffe9bd'; for (var i = 0; i < 9; i++) g.fillRect(Math.cos(i * 0.7) * 9 - 1, Math.sin(i * 0.7) * 9 - 1, 2.4, 2.4); }
    else if (kind === 'nar') { circle(0, 0, 13, '#c5183c'); circle(-4, -4, 4, '#ff7a86'); g.fillStyle = '#8d0f30'; g.fillRect(-4, -18, 3, 7); g.fillRect(1, -18, 3, 7); }
    else if (kind === 'seed') circle(0, 0, 6, '#ff3d63');
    else if (kind === 'durian') { g.fillStyle = '#9a9a28'; g.beginPath(); for (var j = 0; j <= 24; j++) { var a = j / 24 * 6.283, r = j % 2 ? 15 : 21; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); circle(0, 0, 13, '#c9c74a'); }
    else { g.fillStyle = '#e0415a'; g.fillRect(-13, -6, 22, 12); g.fillStyle = '#ffd2a8'; g.beginPath(); g.moveTo(9, -8); g.lineTo(20, 0); g.lineTo(9, 8); g.fill(); g.fillStyle = '#ffd54a'; g.fillRect(-13, -2, 22, 4); circle(-17, rnd(-3, 3), rnd(3, 6), '#ffb347'); }
  }

  function draw() {
    var bg = g.createLinearGradient(0, 0, 0, GROUND);
    bg.addColorStop(0, '#2a1456'); bg.addColorStop(0.6, '#a24a6a'); bg.addColorStop(1, '#ffb26b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save();
    if (shake > 0) g.translate(rnd(-1, 1) * shake * 14, rnd(-1, 1) * shake * 14);
    g.fillStyle = '#3a1d5c';
    skyline.forEach(function (b) { g.fillRect(b[0], GROUND - b[2], b[1], b[2]); if (b[3]) { g.beginPath(); g.arc(b[0] + b[1] / 2, GROUND - b[2], b[1] / 2, Math.PI, 0); g.fill(); g.fillRect(b[0] + b[1] / 2 - 1, GROUND - b[2] - b[1] / 2 - 22, 2, 22); } });
    // deniz
    g.fillStyle = '#1b2d6e'; g.fillRect(0, GROUND, W, H - GROUND);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2;
    for (var wv = 0; wv < 3; wv++) { g.beginPath(); for (var x = 0; x <= W; x += 10) { var y = GROUND + 14 + wv * 16 + Math.sin(x / 26 + wavesT * 2 + wv) * 3; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    // iskele
    g.fillStyle = '#5a3a2a'; g.fillRect(0, GROUND - 4, W, 8); g.fillStyle = '#7b5340'; g.fillRect(0, GROUND - 4, W, 3);

    // bloklar
    g.textAlign = 'center'; g.textBaseline = 'middle';
    objs.forEach(function (o) {
      var half = CELL / 2 - 1;
      g.save(); g.translate(o.x, o.y);
      if (o.flash > 0) g.globalAlpha = 0.6;
      if (o.type === 'ghost') { shadowGhost(Math.sin(tm * 3 + o.col) * 2); }
      else if (o.type === 'tnt') { g.fillStyle = '#c0392b'; g.fillRect(-half, -half, half * 2, half * 2); g.strokeStyle = '#7b241c'; g.lineWidth = 2; g.strokeRect(-half, -half, half * 2, half * 2); g.fillStyle = '#ffe9bd'; g.font = '800 13px Manrope, sans-serif'; g.fillText('TNT', 0, 1); }
      else { var c = blockStyle(o); g.fillStyle = c[0]; g.fillRect(-half, -half, half * 2, half * 2); g.strokeStyle = c[1]; g.lineWidth = 3; g.strokeRect(-half + 2, -half + 2, half * 2 - 4, half * 2 - 4);
        g.beginPath(); g.moveTo(-half + 4, -half + 4); g.lineTo(half - 4, half - 4); g.moveTo(half - 4, -half + 4); g.lineTo(-half + 4, half - 4); g.stroke();
        if (o.type === 'stone' && o.hp === 1) { g.strokeStyle = '#2a2a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -half); g.lineTo(2, 0); g.lineTo(-4, half); g.stroke(); } }
      g.restore();
    });

    // top
    g.save(); g.translate(CX, CY);
    g.rotate(aimV ? Math.atan2(aimV.vy, aimV.vx) : -0.6);
    g.fillStyle = '#2b2b3a'; g.fillRect(-4, -11, 56, 22); g.fillStyle = '#4a4a62'; g.fillRect(44, -13, 12, 26);
    g.restore();
    g.fillStyle = '#3a2a22'; g.beginPath(); g.arc(CX, CY + 8, 20, 0, 6.283); g.fill(); g.fillStyle = '#6b4a38'; g.beginPath(); g.arc(CX, CY + 8, 8, 0, 6.283); g.fill();

    // nişan izi
    if (drag && aimV) {
      var x2 = CX, y2 = CY, vx = aimV.vx, vy = aimV.vy;
      g.fillStyle = 'rgba(255,255,255,.75)';
      for (var i = 0; i < 26; i++) {
        for (var s = 0; s < 3; s++) { vy += 700 * 0.016 / 3; vx += L.wind * 0.016 / 3; x2 += vx * 0.016 / 3; y2 += vy * 0.016 / 3; }
        if (i % 2 === 0) { g.globalAlpha = 1 - i / 28; g.beginPath(); g.arc(x2, y2, 3, 0, 6.283); g.fill(); }
        if (y2 > GROUND) break;
      }
      g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,200,120,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX, CY); g.lineTo(drag.px, drag.py); g.stroke();
      g.save(); g.translate(drag.px, drag.py); drawAmmo(ammoSel); g.restore();
    }
    projs.forEach(function (q) {
      g.globalAlpha = 0.4; q.trail.forEach(function (p, i) { g.fillStyle = q.kind === 'fire' ? '#ff8f7d' : '#ffe9b0'; g.beginPath(); g.arc(p[0], p[1], 2 + i / 6, 0, 6.283); g.fill(); }); g.globalAlpha = 1;
      g.save(); g.translate(q.x, q.y); g.rotate(q.kind === 'fire' ? Math.atan2(q.vy, q.vx) : q.t * 10); drawAmmo(q.kind); g.restore();
    });
    parts.forEach(function (p) {
      if (p.smoke) { g.globalAlpha = Math.max(0, p.life * 0.28); circle(p.x, p.y, p.s * (1.6 - p.life * 0.6), '#d8c4d8'); return; }
      g.globalAlpha = Math.max(0, Math.min(1, p.life / p.max * 1.4)); g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); g.restore();
    });
    g.globalAlpha = 1; g.font = 'bold 15px sans-serif';
    pops.forEach(function (p) {
      if (p.ring) { var k = 1 - p.life / 0.4; g.strokeStyle = 'rgba(255,190,90,' + (1 - k) + ')'; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y, 20 + k * 100, 0, 6.283); g.stroke(); return; }
      g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y);
    });
    g.globalAlpha = 1;
    g.restore();

    if (L.wind) { g.font = '14px sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'left'; g.fillText(T().wind + ' ' + (L.wind > 0 ? '→' : '←') + ' ' + Math.abs(L.wind), 16, 24); }
  }

  function loop(ts) {
    if (st === 'idle') return;
    var dt = Math.min(0.04, (ts - (last || ts)) / 1000); last = ts;
    if (st === 'play') update(dt); else if (st !== 'paused') { update(dt); }
    draw();
    raf = requestAnimationFrame(loop);
  }

  /* ── girişler ── */
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  function calc(p) {
    var dx = clamp(p.x - CX, -150, 0), dy = clamp(p.y - CY, -110, 150), len = Math.hypot(dx, dy);
    if (len > 150) { dx *= 150 / len; dy *= 150 / len; len = 150; }
    aimV = { vx: -dx * 5.4, vy: -dy * 5.4 }; drag = { px: CX + dx, py: CY + dy, len: len };
  }
  cv.addEventListener('pointerdown', function (e) {
    if (st !== 'play') return;
    if (projs.length) { split(); return; }
    if (shotsLeft <= 0 || settleT > 0) return;
    var p = pos(e); if (p.x > W * 0.6) return;
    calc(p); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', function (e) { if (drag) calc(pos(e)); });
  function release() {
    if (!drag) return;
    var d = drag, v = aimV; drag = null;
    if (d.len < 18) { aimV = null; return; }
    projs = [{ kind: ammoSel, x: CX, y: CY, vx: v.vx, vy: v.vy, t: 0, hits: 0, trail: [] }];
    if (ammoSel !== 'simit') { stock[ammoSel]--; ammoSel = 'simit'; paintAmmo(); }
    shotsLeft--; shotsUsed++; SFX.fire(); shake = 0.15; burst(CX + 40, CY - 10, '#fff', 10, 200); paintHud();
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', function () { drag = null; aimV = null; });
  cv.addEventListener('lostpointercapture', function () { if (drag) release(); });

  function start(n) { load(n); st = 'play'; overlay.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  ovB.addEventListener('click', function () {
    if (st === 'idle') start(Math.min(MAXLV, progress.done + 1));
    else if (st === 'won') start(lv >= MAXLV ? 1 : lv + 1);
    else if (st === 'lost') start(lv);
    else if (st === 'paused') { st = 'play'; overlay.hidden = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  });
  prevBtn.addEventListener('click', function () { if (lv > 1) start(lv - 1); });
  nextBtn.addEventListener('click', function () { if (lv <= progress.done && lv < MAXLV) start(lv + 1); });
  function pause() { cancelAnimationFrame(raf); if (st === 'play') { st = 'paused'; drag = null; aimV = null; showOverlay(T().pause, '', T().go); } }

  function labels() {
    var t = T();
    document.getElementById('cn-lbl-level').textContent = t.level;
    document.getElementById('cn-lbl-shots').textContent = t.shots;
    document.getElementById('cn-lbl-stars').textContent = t.stars;
    document.getElementById('cn-lbl-wind').textContent = t.wind;
    prevBtn.textContent = t.prev.replace('◀ ', '‹ '); nextBtn.textContent = t.nxt.replace(' ▶', ' ›'); paintAmmo();
    if (st === 'idle') showOverlay(t.title, t.sub, t.start); else if (st === 'paused') showOverlay(t.pause, '', t.go);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istCannonPause = pause;
  window.addEventListener('keydown', function (e) { if (document.getElementById('pl-cannon').classList.contains('active') && (e.key === 'p' || e.key === 'Escape')) pause(); });
  load(Math.min(MAXLV, progress.done + 1)); labels();
  last = 0; raf = requestAnimationFrame(function (ts) { draw(); });
})();
