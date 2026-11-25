/*
  cannon.js — "Boğaz Topçusu": topla kule yıkma.
  Geriye çek, bırak: simit fırlar. Kulelerdeki gölgeleri (👻) yık; sandıklar çöker, TNT zincirleme patlar.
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
    tr: { title: 'Boğaz Topçusu', sub: 'Geriye çek, bırak! Tüm gölgeleri (👻) yık. Sandıklar çöker, 🧨 zincirleme patlar.', start: 'Başla', level: 'Seviye', shots: 'Atış', stars: 'Yıldız',
      win: 'Gölgeler yıkıldı! ', lose: 'Mermin bitti…', next: 'Sonraki seviye', retry: 'Tekrar dene', replay: 'Tekrar oyna', prev: '◀ Önceki', nxt: 'Sonraki ▶', wind: 'Rüzgâr', allDone: 'Bütün seviyeler bitti! Boğaz senin 💖', pause: 'Duraklatıldı', go: 'Devam', locked: 'Önce önceki seviyeyi bitir' },
    id: { title: 'Penembak Meriam Bosphorus', sub: 'Tarik ke belakang, lepas! Robohkan semua bayangan (👻). Peti runtuh, 🧨 meledak berantai.', start: 'Mulai', level: 'Level', shots: 'Tembakan', stars: 'Bintang',
      win: 'Bayangan roboh! ', lose: 'Pelurumu habis…', next: 'Level berikutnya', retry: 'Coba lagi', replay: 'Main lagi', prev: '◀ Sebelumnya', nxt: 'Berikutnya ▶', wind: 'Angin', allDone: 'Semua level selesai! Bosphorus milikmu 💖', pause: 'Dijeda', go: 'Lanjut', locked: 'Selesaikan level sebelumnya dulu' },
    en: { title: 'Bosphorus Cannoneer', sub: 'Pull back and release! Topple all the shadows (👻). Crates collapse, 🧨 chain-explode.', start: 'Start', level: 'Level', shots: 'Shots', stars: 'Stars',
      win: 'Shadows toppled! ', lose: 'Out of ammo…', next: 'Next level', retry: 'Try again', replay: 'Play again', prev: '◀ Prev', nxt: 'Next ▶', wind: 'Wind', allDone: 'All levels done! The Bosphorus is yours 💖', pause: 'Paused', go: 'Resume', locked: 'Finish the previous level first' }
  };
  function T() { return TXT[localStorage.getItem('lang')] || TXT.id; }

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
  function paintSound() { soundBtn.textContent = muted ? '🔇' : '🔊'; }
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
    if (n >= 5) objs.push(mkObj('ghost', objs[0].col + 1 < 18 ? objs[0].col + 1 : objs[0].col - 1, 0));   // yerde duran gölge
    return { objs: objs, wind: n >= 4 ? Math.round((r() - 0.5) * 2 * Math.min(60, 12 * (n - 3))) : 0, shots: 4 + Math.floor(n / 4), par: 2 + Math.floor(n / 3) };
  }
  function mkObj(type, col, gy) { return { type: type, col: col, gy: gy, x: col * CELL + CELL / 2, y: GROUND - gy * CELL - CELL / 2, vy: 0, hp: type === 'stone' ? 2 : 1, flash: 0, dead: false }; }

  var st = 'idle', raf = null, last = 0, tm = 0;
  var lv, L, objs, proj, parts, pops, shotsLeft, drag, aimV, settleT, shake, progress = store('ist_cannon', { done: 0, stars: {} }), shotsUsed, wavesT;

  function load(n) {
    lv = clamp(n, 1, MAXLV); L = buildLevel(lv); objs = L.objs; proj = null; parts = []; pops = []; shotsLeft = L.shots; shotsUsed = 0; drag = null; aimV = null; settleT = 0; shake = 0; wavesT = 0;
    paintHud();
    prevBtn.disabled = lv <= 1; nextBtn.disabled = lv > progress.done || lv >= MAXLV;
  }
  function paintHud() {
    document.getElementById('cn-level').textContent = lv;
    document.getElementById('cn-shots').textContent = new Array(shotsLeft + 1).join('🥯');
    var s = (progress.stars[lv] || 0); document.getElementById('cn-stars').textContent = s ? new Array(s + 1).join('⭐') : '–';
    document.getElementById('cn-wind').textContent = L.wind === 0 ? '–' : (L.wind > 0 ? '→ ' : '← ') + Math.abs(L.wind);
  }
  function showOverlay(a, b, c) { overlay.hidden = false; ovT.textContent = a; ovS.textContent = b; ovB.hidden = !c; ovB.textContent = c || ''; }

  function burst(x, y, c, n, sp) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(40, sp || 220); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: rnd(0.3, 0.8), max: 0.8, c: c, s: rnd(2, 6) }); } }
  function pop(x, y, txt, c) { pops.push({ x: x, y: y, txt: txt, c: c, life: 0.9 }); }

  /* ── hasar ── */
  function damage(o, d) {
    if (o.dead) return;
    o.hp -= d; o.flash = 0.1;
    if (o.hp > 0) { SFX.crack(); burst(o.x, o.y, '#d9c7a0', 6); return; }
    o.dead = true;
    if (o.type === 'ghost') { SFX.ghost(); burst(o.x, o.y, '#e9d5ff', 22, 260); pop(o.x, o.y - 20, '👻 ✨', '#e9d5ff'); }
    else if (o.type === 'tnt') { explode(o); }
    else { SFX.crack(); burst(o.x, o.y, o.type === 'stone' ? '#9a9ab8' : '#c48d55', 10); }
  }
  function explode(o) {
    SFX.boom(); shake = 0.5; burst(o.x, o.y, '#ffb347', 40, 380);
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
      showOverlay(T().win + new Array(stars + 1).join('⭐'), all ? T().allDone : T().level + ' ' + lv, all ? T().replay : T().next);
      nextBtn.disabled = lv >= MAXLV; return true;
    }
    if (shotsLeft <= 0 && !proj) { st = 'lost'; showOverlay(T().lose, T().level + ' ' + lv, T().retry); return true; }
    return false;
  }

  /* ── güncelleme ── */
  function update(dt) {
    tm += dt; wavesT += dt;
    if (shake > 0) shake -= dt;
    objs.forEach(function (o) {
      if (o.flash > 0) o.flash -= dt;
      var ty = GROUND - o.gy * CELL - CELL / 2;
      if (o.y < ty) { o.vy += 900 * dt; o.y = Math.min(ty, o.y + o.vy * dt); if (o.y >= ty) { if (o.vy > 260 && o.type !== 'ghost') { burst(o.x, ty + 18, '#d9c7a0', 4, 90); } o.vy = 0; } } else { o.y = ty; o.vy = 0; }
    });
    if (proj) {
      proj.vy += 700 * dt; proj.vx += L.wind * dt; proj.x += proj.vx * dt; proj.y += proj.vy * dt; proj.t += dt;
      proj.trail.push([proj.x, proj.y]); if (proj.trail.length > 18) proj.trail.shift();
      var spd = Math.hypot(proj.vx, proj.vy);
      for (var i = 0; i < objs.length; i++) {
        var o = objs[i];
        if (o.dead) continue;
        var half = CELL / 2 - 2;
        var nx = clamp(proj.x, o.x - half, o.x + half), ny = clamp(proj.y, o.y - half, o.y + half);
        if (Math.hypot(proj.x - nx, proj.y - ny) < 11) {
          var d = spd > 520 ? 2 : 1; SFX.hit();
          var wasHp = o.hp; damage(o, d); settle();
          if (o.dead && wasHp <= d) { proj.vx *= 0.75; proj.vy *= 0.75; }   // yıkarsa devam eder
          else { proj.vx *= -0.25; proj.vy = -Math.abs(proj.vy) * 0.2; }
          proj.hits = (proj.hits || 0) + 1;
          if (proj.hits >= 3) proj.t = 99;
          break;
        }
      }
      if (proj.y > GROUND - 8) { proj.y = GROUND - 8; proj.vy *= -0.3; proj.vx *= 0.6; proj.bounces = (proj.bounces || 0) + 1; }
      if (proj.x > W + 60 || proj.x < -60 || proj.t > 6 || (proj.bounces > 2 && Math.abs(proj.vx) < 25)) { proj = null; settleT = 0.9; }
    } else if (settleT > 0) { settleT -= dt; if (settleT <= 0) endCheck(); }
    parts = parts.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; return p.life > 0; });
    pops = pops.filter(function (p) { if (!p.ring) p.y -= 26 * dt; p.life -= dt; return p.life > 0; });
  }

  /* ── çizim ── */
  var skyline = (function () { var r = mulberry(7), a = [], x = 0; while (x < W) { var w = rnd(20, 50), h = rnd(30, 100); a.push([x, w, h, r() < 0.15]); x += w - 2; } return a; })();
  function blockStyle(o) { return o.type === 'stone' ? ['#7d7d9c', '#a3a3c2'] : ['#b9824a', '#d6a56c']; }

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
      if (o.type === 'ghost') { g.shadowColor = '#c084fc'; g.shadowBlur = 14; g.font = '38px serif'; g.fillText('👻', 0, 2 + Math.sin(tm * 3 + o.col) * 2); }
      else if (o.type === 'tnt') { g.fillStyle = '#c0392b'; g.fillRect(-half, -half, half * 2, half * 2); g.strokeStyle = '#7b241c'; g.lineWidth = 2; g.strokeRect(-half, -half, half * 2, half * 2); g.font = '26px serif'; g.fillText('🧨', 0, 2); }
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
      g.font = '22px serif'; g.fillText('🥯', drag.px, drag.py);
    }
    if (proj) {
      g.globalAlpha = 0.4; proj.trail.forEach(function (p, i) { g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(p[0], p[1], 2 + i / 6, 0, 6.283); g.fill(); }); g.globalAlpha = 1;
      g.save(); g.translate(proj.x, proj.y); g.rotate(proj.t * 10); g.font = '24px serif'; g.fillText('🥯', 0, 1); g.restore();
    }
    parts.forEach(function (p) { g.globalAlpha = Math.max(0, p.life / p.max); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); });
    g.globalAlpha = 1; g.font = 'bold 15px sans-serif';
    pops.forEach(function (p) {
      if (p.ring) { var k = 1 - p.life / 0.4; g.strokeStyle = 'rgba(255,190,90,' + (1 - k) + ')'; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y, 20 + k * 100, 0, 6.283); g.stroke(); return; }
      g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y);
    });
    g.globalAlpha = 1;
    g.restore();

    if (L.wind) { g.font = '14px sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'left'; g.fillText('🌬️ ' + T().wind + ' ' + (L.wind > 0 ? '→' : '←') + ' ' + Math.abs(L.wind), 16, 24); }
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
    if (st !== 'play' || proj || shotsLeft <= 0 || settleT > 0) return;
    var p = pos(e); if (p.x > W * 0.6) return;
    calc(p); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', function (e) { if (drag) calc(pos(e)); });
  function release() {
    if (!drag) return;
    var d = drag, v = aimV; drag = null;
    if (d.len < 18) { aimV = null; return; }
    proj = { x: CX, y: CY, vx: v.vx, vy: v.vy, t: 0, trail: [] };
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
    else if (st === 'paused') { st = 'play'; overlay.hidden = true; last = 0; }
  });
  prevBtn.addEventListener('click', function () { if (lv > 1) start(lv - 1); });
  nextBtn.addEventListener('click', function () { if (lv <= progress.done && lv < MAXLV) start(lv + 1); });
  function pause() { if (st === 'play') { st = 'paused'; showOverlay(T().pause, '', T().go); } }

  function labels() {
    var t = T();
    document.getElementById('cn-lbl-level').textContent = t.level;
    document.getElementById('cn-lbl-shots').textContent = t.shots;
    document.getElementById('cn-lbl-stars').textContent = t.stars;
    document.getElementById('cn-lbl-wind').textContent = t.wind;
    prevBtn.textContent = t.prev; nextBtn.textContent = t.nxt;
    if (st === 'idle') showOverlay(t.title, t.sub, t.start);
  }
  document.addEventListener('langchange', labels);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.istCannonPause = pause;
  window.addEventListener('keydown', function (e) { if (document.getElementById('pl-cannon').classList.contains('active') && (e.key === 'p' || e.key === 'Escape')) pause(); });
  load(Math.min(MAXLV, progress.done + 1)); labels();
  last = 0; raf = requestAnimationFrame(function (ts) { draw(); });
})();
