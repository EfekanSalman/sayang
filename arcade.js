/*
  arcade.js — Oyun Salonu
  Dört gerçek oyun: Kedi Koşusu (runner), Boğaz Vapuru (yakalama), Siluet Bulmacası (kaydırmalı),
  İstanbul Hafızası (eşleştirme). Rekorlar localStorage'da.
*/
(function () {
  'use strict';

  var t = window.istT;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sessiz */ } }
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var x = Math.imul(a ^ a >>> 15, 1 | a);
      x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
      return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ───────── ortak: şehir silueti katmanı (offscreen canvas) ───────── */
  function cityLayer(w, h, seed, color, minH, maxH) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d'), r = mulberry(seed), x = 0;
    g.fillStyle = color;
    while (x < w) {
      var bw = 14 + r() * 30, bh = minH + r() * (maxH - minH), q = r();
      g.fillRect(x, h - bh, bw, bh);
      if (q < 0.16) {
        g.beginPath();
        g.ellipse(x + bw / 2, h - bh, bw * 0.46, bw * 0.4, 0, Math.PI, 0);
        g.fill();
      } else if (q < 0.28) {
        var mx = x + bw / 2;
        g.fillRect(mx - 2, h - bh - 44, 4, 44);
        g.beginPath();
        g.moveTo(mx - 4, h - bh - 44); g.lineTo(mx, h - bh - 62); g.lineTo(mx + 4, h - bh - 44);
        g.fill();
      }
      x += bw;
    }
    return c;
  }

  function heartPath(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y + s * 0.35);
    g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s * 1.1, x, y - s * 0.45);
    g.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s, y - s * 0.4, x, y + s * 0.35);
    g.closePath();
  }

  function setBest(key, val, el, lowerIsBetter) {
    var cur = store(key, null);
    var better = cur == null || (lowerIsBetter ? val < cur : val > cur);
    if (better) save(key, val);
    if (el) el.textContent = String(better ? val : cur);
    return better;
  }

  var games = {};   // ad -> { stop() }

  /* ═════════════════════════  1) KEDİ KOŞUSU  ═════════════════════════ */
  games.run = (function () {
    var cv = $('#run-canvas');
    if (!cv) return null;
    var g = cv.getContext('2d'), W = 800, H = 320, GY = 262;
    var overlay = $('#run-overlay'), scoreEl = $('#run-score');
    var far = cityLayer(1600, 200, 21, '#7a4286', 30, 90);
    var near = cityLayer(1600, 200, 55, '#3a1d5c', 34, 120);
    var stars = [], i, r = mulberry(5);
    for (i = 0; i < 40; i++) stars.push([r() * W, r() * 150, r() < 0.2 ? 2 : 1]);

    var st = 'idle', raf = null, last = 0;
    var cat, obs, hearts, speed, dist, score, gotHearts, nextObs, clock;

    function reset() {
      cat = { x: 96, y: GY, vy: 0, ground: true };
      obs = []; hearts = []; speed = 300; dist = 0; score = 0; gotHearts = 0; clock = 0;
      nextObs = 420;
      scoreEl.textContent = '0%';
    }

    function spawn() {
      var kinds = ['crate', 'trash', 'cart'], k = kinds[Math.floor(Math.random() * 3)];
      var o = { kind: k, x: W + 40 };
      if (k === 'crate') { o.w = 44; o.h = 42; }
      if (k === 'trash') { o.w = 34; o.h = 52; }
      if (k === 'cart') { o.w = 78; o.h = 60; }
      obs.push(o);
      if (Math.random() < 0.7) {   // üzerine kalp kemeri
        for (var j = 0; j < 3; j++) {
          hearts.push({ x: W + 40 + o.w / 2 - 50 + j * 50, y: GY - o.h - 38 - Math.sin(j / 2 * Math.PI) * 38, got: false });
        }
      }
      nextObs = Math.max(380, speed * (0.95 + Math.random() * 0.75));
    }

    function jump() {
      if (st === 'idle' || st === 'over') return;
      if (st === 'paused') { resume(); return; }
      if (cat.ground) { cat.vy = -760; cat.ground = false; }
    }

    function begin() {
      reset();
      st = 'play';
      overlay.hidden = true;
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    }

    function resume() {
      if (st !== 'paused') return;
      st = 'play';
      overlay.hidden = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    function pause() {
      if (st === 'play') {
        st = 'paused';
        cancelAnimationFrame(raf);
        showOverlay(t('ist.arcade.paused'), '', t('ist.arcade.start'));
      }
    }

    function showOverlay(title, sub, btn) {
      overlay.hidden = false;
      $('.ov-title', overlay).textContent = title;
      $('.ov-sub', overlay).textContent = sub;
      $('.ov-btn', overlay).textContent = btn;
    }

    function gameOver() {
      st = 'over';
      cancelAnimationFrame(raf);
      showOverlay(t('ist.arcade.run.over'), '', t('ist.arcade.again'));
    }

    function update(dt) {
      clock += dt;
      speed = Math.min(640, 300 + clock * 9);
      dist += speed * dt;
      score = dist / 12 + gotHearts * 10;
      scoreEl.textContent = Math.min(100, Math.floor(dist / 90)) + '%';

      // kedi
      cat.vy += 2100 * dt;
      cat.y += cat.vy * dt;
      if (cat.y >= GY) { cat.y = GY; cat.vy = 0; cat.ground = true; }

      // engeller
      nextObs -= speed * dt;
      if (nextObs <= 0) spawn();
      var cb = { x: cat.x - 12, y: cat.y - 46, w: 46, h: 44 };
      obs.forEach(function (o) { o.x -= speed * dt; });
      hearts.forEach(function (h) { h.x -= speed * dt; });
      obs = obs.filter(function (o) { return o.x + o.w > -20; });
      hearts = hearts.filter(function (h) { return h.x > -30 && !h.got; });

      for (var k = 0; k < obs.length; k++) {
        var o = obs[k];
        var ob = { x: o.x + 5, y: GY - o.h + 6, w: o.w - 10, h: o.h - 6 };
        if (cb.x < ob.x + ob.w && cb.x + cb.w > ob.x && cb.y < ob.y + ob.h && cb.y + cb.h > ob.y) { obs.splice(k, 1); clock = Math.max(0, clock - 6); cat.vy = -320; cat.ground = false; k--; continue; }
      }
      if (dist > 9000) { gameOver(); return; }
      hearts.forEach(function (h) {
        if (!h.got && Math.abs(h.x - (cat.x + 12)) < 30 && Math.abs(h.y - (cat.y - 28)) < 36) { h.got = true; gotHearts++; }
      });
    }

    function drawCat(x, y, tm, ground) {
      g.save();
      g.translate(x, y);
      g.fillStyle = '#150c2e';
      g.strokeStyle = '#150c2e';
      var sw = ground ? Math.sin(tm * 20) * 8 : 0;
      g.fillRect(-18 + sw, -11, 6, 11);
      g.fillRect(-4 - sw, -11, 6, 11);
      g.fillRect(12 + sw, -11, 6, 11);
      g.fillRect(24 - sw, -11, 6, 11);
      g.beginPath(); g.ellipse(6, -22, 27, 13, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(33, -31, 12, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(24, -38); g.lineTo(27, -54); g.lineTo(34, -41); g.fill();
      g.beginPath(); g.moveTo(35, -41); g.lineTo(41, -54); g.lineTo(43, -36); g.fill();
      g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-19, -25); g.quadraticCurveTo(-44, -26 + Math.sin(tm * 9) * 7, -41, -52); g.stroke();
      g.fillStyle = '#ffd58a';
      g.beginPath(); g.arc(37, -33, 2.4, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function drawObs(o) {
      var y = GY - o.h;
      g.fillStyle = '#2d1754';
      g.strokeStyle = '#f6c177';
      g.lineWidth = 2;
      if (o.kind === 'crate') {
        g.fillRect(o.x, y, o.w, o.h); g.strokeRect(o.x + 1, y + 1, o.w - 2, o.h - 2);
        g.beginPath(); g.moveTo(o.x, y); g.lineTo(o.x + o.w, y + o.h); g.moveTo(o.x + o.w, y); g.lineTo(o.x, y + o.h); g.stroke();
      } else if (o.kind === 'trash') {
        g.fillRect(o.x + 3, y + 8, o.w - 6, o.h - 8); g.strokeRect(o.x + 4, y + 9, o.w - 8, o.h - 10);
        g.fillRect(o.x, y, o.w, 9); g.strokeRect(o.x + 1, y + 1, o.w - 2, 7);
      } else {
        g.fillRect(o.x, y + 20, o.w, o.h - 30); g.strokeRect(o.x + 1, y + 21, o.w - 2, o.h - 32);
        g.beginPath(); g.arc(o.x + 16, GY - 8, 8, 0, Math.PI * 2); g.arc(o.x + o.w - 16, GY - 8, 8, 0, Math.PI * 2);
        g.fill(); g.stroke();
        g.strokeStyle = '#ffd08a'; g.lineWidth = 5;
        g.beginPath(); g.arc(o.x + o.w / 2, y + 10, 11, 0, Math.PI * 2); g.stroke();
      }
    }

    function draw() {
      var sky = g.createLinearGradient(0, 0, 0, GY);
      sky.addColorStop(0, '#0c0826'); sky.addColorStop(0.45, '#43195c'); sky.addColorStop(0.8, '#e0725f'); sky.addColorStop(1, '#ffb26b');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff';
      stars.forEach(function (s) { g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(clock * 0.8 + s[0])); g.fillRect(s[0], s[1], s[2], s[2]); });
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,226,170,.9)';
      g.beginPath(); g.arc(610, 120, 26, 0, Math.PI * 2); g.fill();

      var fo = (dist * 0.15) % 1600, no = (dist * 0.4) % 1600;
      g.drawImage(far, -fo, GY - 200); g.drawImage(far, 1600 - fo, GY - 200);
      g.drawImage(near, -no, GY - 190); g.drawImage(near, 1600 - no, GY - 190);

      g.fillStyle = '#150c2e';
      g.fillRect(0, GY, W, H - GY);
      g.strokeStyle = 'rgba(246,193,119,.22)'; g.lineWidth = 1;
      var go = (dist * 1) % 48;
      for (var x = -go; x < W; x += 48) { g.beginPath(); g.moveTo(x, GY + 14); g.lineTo(x + 24, GY + 14); g.moveTo(x + 24, GY + 36); g.lineTo(x + 48, GY + 36); g.stroke(); }

      hearts.forEach(function (h) {
        g.save(); g.shadowColor = '#ff6f91'; g.shadowBlur = 14; g.fillStyle = '#ff6f91';
        heartPath(g, h.x, h.y, 11); g.fill(); g.restore();
      });
      obs.forEach(drawObs);
      drawCat(cat.x, cat.y, clock, cat.ground);
    }

    function loop(now) {
      var dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (st === 'play') {
        update(dt);
        if (st !== 'play') { draw(); return; }
      }
      draw();
      raf = requestAnimationFrame(loop);
    }

    // girişler
    function onKey(e) {
      if (!$('#arc-run').classList.contains('active')) return;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (st === 'idle' || st === 'over') begin(); else jump();
      }
    }
    document.addEventListener('keydown', onKey);
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (st === 'idle' || st === 'over') begin(); else jump(); });
    $('.ov-btn', overlay).addEventListener('click', function () { if (st === 'paused') resume(); else begin(); });

    reset();
    showOverlay(t('ist.arcade.run.title'), '', t('ist.arcade.start'));
    cat.ground = true; clock = 0;
    draw();

    return { stop: pause, refresh: function () { if (st === 'idle') showOverlay(t('ist.arcade.run.title'), '', t('ist.arcade.start')); } };
  })();

  /* ═════════════════════════  2) BOĞAZ VAPURU  ═════════════════════════ */
  games.ferry = (function () {
    var cv = $('#ferry-canvas');
    if (!cv) return null;
    var g = cv.getContext('2d'), W = 520, H = 600;
    var overlay = $('#ferry-overlay'), scoreEl = $('#ferry-score');
    var skyline = cityLayer(1040, 190, 77, '#2a1749', 24, 90);
    var st = 'idle', raf = null, last = 0;
    var fx, target, items, pops, score, elapsed, spawnT, flash, dir = 0;
    var DECK = 520;

    function reset() {
      fx = W / 2; target = fx; items = []; pops = []; score = 0; elapsed = 0; spawnT = 0.5; flash = 0; dir = 0;
      scoreEl.textContent = '0 / 60';
    }

    function showOverlay(title, sub, btn) {
      overlay.hidden = false;
      $('.ov-title', overlay).textContent = title;
      $('.ov-sub', overlay).textContent = sub;
      $('.ov-btn', overlay).textContent = btn;
    }

    function begin() {
      reset();
      st = 'play';
      overlay.hidden = true;
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    }
    function resume() {
      if (st !== 'paused') return;
      st = 'play'; overlay.hidden = true; last = performance.now(); raf = requestAnimationFrame(loop);
    }
    function pause() {
      if (st === 'play') { st = 'paused'; dir = 0; cancelAnimationFrame(raf); showOverlay(t('ist.arcade.paused'), '', t('ist.arcade.start')); }
    }
    function over() {
      st = 'over';
      cancelAnimationFrame(raf);
      showOverlay(t('ist.arcade.ferry.over'), '', t('ist.arcade.again'));
    }

    function spawn() {
      var rr = Math.random(), hard = Math.min(0.14, elapsed * 0.0018);
      var type;
      if (rr < 0.04) type = 'gold';
      else if (rr < 0.46 - hard) type = 'heart';
      else if (rr < 0.68 - hard) type = 'simit';
      else if (rr < 0.8 - hard) type = 'tulip';
      else type = 'anchor';
      items.push({ type: type, x: 30 + Math.random() * (W - 60), y: -24, vy: Math.min(340, 150 + elapsed * 4.5) + Math.random() * 50, rot: Math.random() * 6 });
      spawnT = Math.max(0.32, 0.95 - elapsed * 0.009);
    }

    var VAL = { heart: 1, simit: 2, tulip: 3, gold: 5 };
    var COL = { heart: '#ff6f91', simit: '#e6b36a', tulip: '#ff7e9d', gold: '#ffd54a', anchor: '#9aa3c4' };

    function update(dt) {
      elapsed += dt;
      if (dir) { target = clamp(target + dir * 560 * dt, 56, W - 56); }
      fx += clamp(target - fx, -820 * dt, 820 * dt);
      spawnT -= dt;
      if (spawnT <= 0) spawn();
      if (flash > 0) flash -= dt;

      for (var k = items.length - 1; k >= 0; k--) {
        var it = items[k];
        it.y += it.vy * dt; it.rot += dt * 2;
        if (it.y > DECK - 10 && it.y < DECK + 28 && Math.abs(it.x - fx) < 58) {
          items.splice(k, 1);
          if (it.type === 'anchor') {
            flash = 0.35;
            pops.push({ x: it.x, y: DECK - 10, txt: '…', c: '#ff8a8a', life: 0.8 });
          } else {
            var v = VAL[it.type];
            score += v;
            scoreEl.textContent = Math.min(score, 60) + ' / 60';
            if (score >= 60) { pops.push({ x: it.x, y: DECK - 10, txt: '+' + v, c: COL[it.type], life: 0.7 }); over(); return; }
            pops.push({ x: it.x, y: DECK - 10, txt: '+' + v, c: COL[it.type], life: 0.7 });
          }
        } else if (it.y > H + 30) {
          items.splice(k, 1);
        }
      }
      pops.forEach(function (p) { p.y -= 40 * dt; p.life -= dt; });
      pops = pops.filter(function (p) { return p.life > 0; });
    }

    function drawItem(it) {
      g.save();
      g.translate(it.x, it.y);
      if (it.type === 'heart' || it.type === 'gold') {
        g.shadowColor = COL[it.type]; g.shadowBlur = it.type === 'gold' ? 20 : 12; g.fillStyle = COL[it.type];
        heartPath(g, 0, 0, it.type === 'gold' ? 16 : 12); g.fill();
      } else if (it.type === 'simit') {
        g.rotate(it.rot);
        g.strokeStyle = '#e6b36a'; g.lineWidth = 7;
        g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#fff1c9';
        for (var q = 0; q < 8; q++) { var a = q * Math.PI / 4; g.fillRect(Math.cos(a) * 11 - 1, Math.sin(a) * 11 - 1, 2, 2); }
      } else if (it.type === 'tulip') {
        g.fillStyle = '#ff7e9d';
        g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-16, 6, -14, -14, -9, -16); g.lineTo(-3, -8); g.lineTo(0, -17); g.lineTo(3, -8); g.lineTo(9, -16); g.bezierCurveTo(14, -14, 16, 6, 0, 12); g.fill();
        g.fillStyle = '#4fb286'; g.fillRect(-1.5, 10, 3, 10);
      } else {
        g.rotate(Math.sin(it.rot) * 0.4);
        g.strokeStyle = '#aab3d6'; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.arc(0, -12, 4, 0, Math.PI * 2); g.moveTo(0, -8); g.lineTo(0, 14);
        g.moveTo(-8, -2); g.lineTo(8, -2); g.moveTo(-13, 6); g.quadraticCurveTo(-10, 16, 0, 15); g.quadraticCurveTo(10, 16, 13, 6); g.stroke();
      }
      g.restore();
    }

    function drawFerry() {
      g.save();
      g.translate(fx, DECK);
      var bob = Math.sin(performance.now() / 260) * 1.5;
      g.translate(0, bob);
      g.fillStyle = '#150c2e';
      g.beginPath(); g.moveTo(-56, 0); g.lineTo(56, 0); g.lineTo(46, 22); g.lineTo(-46, 22); g.closePath(); g.fill();
      g.fillRect(-46, -12, 92, 12);
      g.fillRect(-30, -26, 60, 14);
      g.fillStyle = '#f1b970'; g.fillRect(-6, -42, 12, 16);
      g.fillStyle = '#e63e62'; g.fillRect(-6, -37, 12, 3);
      g.fillStyle = '#ffd58a';
      for (var w = -38; w <= 30; w += 14) g.fillRect(w, -9, 7, 5);
      for (var w2 = -22; w2 <= 14; w2 += 14) g.fillRect(w2, -23, 7, 5);
      g.restore();
    }

    function draw() {
      var sky = g.createLinearGradient(0, 0, 0, 440);
      sky.addColorStop(0, '#0c0826'); sky.addColorStop(0.5, '#43195c'); sky.addColorStop(0.85, '#e0725f'); sky.addColorStop(1, '#ffb26b');
      g.fillStyle = sky; g.fillRect(0, 0, W, 440);
      g.fillStyle = 'rgba(255,226,170,.95)'; g.beginPath(); g.arc(400, 120, 26, 0, Math.PI * 2); g.fill();
      g.drawImage(skyline, 0, 440 - 190);
      var sea = g.createLinearGradient(0, 440, 0, H);
      sea.addColorStop(0, '#f08a62'); sea.addColorStop(0.18, '#b24d6a'); sea.addColorStop(0.6, '#46205e'); sea.addColorStop(1, '#1a1038');
      g.fillStyle = sea; g.fillRect(0, 440, W, H - 440);
      g.strokeStyle = 'rgba(255,230,190,.22)'; g.lineWidth = 2;
      var tm = performance.now() / 1000;
      for (var y = 460; y < H; y += 26) {
        g.beginPath();
        for (var x = 0; x <= W; x += 20) { var yy = y + Math.sin(x / 36 + tm * 1.6 + y) * 3; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
        g.stroke();
      }
      items.forEach(drawItem);
      drawFerry();
      g.font = '800 18px Nunito, sans-serif'; g.textAlign = 'center';
      pops.forEach(function (p) { g.globalAlpha = clamp(p.life / 0.5, 0, 1); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y); });
      g.globalAlpha = 1;
      if (flash > 0) { g.fillStyle = 'rgba(255,60,90,' + (flash * 0.9) + ')'; g.fillRect(0, 0, W, H); }
    }

    function loop(now) {
      var dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (st === 'play') { update(dt); if (st !== 'play') { draw(); return; } }
      draw();
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener('blur', function () { dir = 0; });
    function pointerTo(e) {
      var rect = cv.getBoundingClientRect();
      target = clamp((e.clientX - rect.left) / rect.width * W, 56, W - 56);
    }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (st === 'idle' || st === 'over') begin(); else if (st === 'paused') resume();
      pointerTo(e);
    });
    cv.addEventListener('pointermove', function (e) { if (st === 'play') pointerTo(e); });
    document.addEventListener('keydown', function (e) {
      if (!$('#arc-ferry').classList.contains('active')) return;
      if (e.code === 'ArrowLeft') { dir = -1; e.preventDefault(); }
      else if (e.code === 'ArrowRight') { dir = 1; e.preventDefault(); }
      else if (e.code === 'Space') { e.preventDefault(); if (st === 'idle' || st === 'over') begin(); else resume(); }
    });
    document.addEventListener('keyup', function (e) {
      if ((e.code === 'ArrowLeft' && dir === -1) || (e.code === 'ArrowRight' && dir === 1)) dir = 0;
    });
    $('.ov-btn', overlay).addEventListener('click', function () { if (st === 'paused') resume(); else begin(); });

    reset();
    showOverlay(t('ist.arcade.ferry.title'), '', t('ist.arcade.start'));
    draw();
    return { stop: pause, refresh: function () { if (st === 'idle') showOverlay(t('ist.arcade.ferry.title'), '', t('ist.arcade.start')); } };
  })();

  /* ═════════════════════════  3) SİLUET BULMACASI  ═════════════════════════ */
  games.puzzle = (function () {
    var board = $('#puz-board');
    if (!board) return null;
    var movesEl = $('#puz-moves'), bestEl = $('#puz-best'), timeEl = $('#puz-time'), msg = $('#puz-msg');
    var N = 3, tiles = [], empty, moves = 0, started = 0, timer = null, solved = true, previewOn = false;
    var imageUrl = null;

    function buildImage() {
      if (imageUrl) return imageUrl;
      var inner = window.ISTANBUL_SKYLINE ? window.ISTANBUL_SKYLINE() : '';
      inner = inner.replace('<defs>', '<style>.win{fill:#ffd58a}.gull{fill:none;stroke:#fff4e6;stroke-width:1.8}.glint{fill:rgba(255,224,170,.55)}</style><defs>');
      inner = inner.replace('<svg ', '<svg x="0" y="0" width="1600" height="560" ');
      var r = mulberry(8), stars = '';
      for (var i = 0; i < 60; i++) stars += '<circle cx="' + (450 + r() * 747).toFixed(0) + '" cy="' + (r() * 300).toFixed(0) + '" r="' + (r() < 0.2 ? 1.8 : 1.1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.6).toFixed(2) + '"/>';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="450 0 747 560" width="747" height="560">' +
        '<defs><linearGradient id="pzsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0826"/><stop offset=".28" stop-color="#1c0f46"/><stop offset=".52" stop-color="#43195c"/><stop offset=".74" stop-color="#8f3868"/><stop offset=".9" stop-color="#e0725f"/></linearGradient></defs>' +
        '<rect x="0" y="0" width="1600" height="560" fill="url(#pzsky)"/>' + stars + inner + '</svg>';
      imageUrl = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
      board.style.setProperty('--puz-img', imageUrl);
      return imageUrl;
    }

    function pos(i) { return { r: Math.floor(i / N), c: i % N }; }

    function render() {
      board.innerHTML = '';
      board.style.setProperty('--n', N);
      var img = buildImage();
      tiles.forEach(function (val, idx) {
        if (val === N * N - 1) return;     // boş parça
        var home = pos(val), p = pos(idx);
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'puz-tile';
        el.dataset.idx = idx;
        el.style.backgroundImage = img;
        el.style.backgroundSize = (N * 100) + '% ' + (N * 100) + '%';
        el.style.backgroundPosition = (home.c / (N - 1) * 100) + '% ' + (home.r / (N - 1) * 100) + '%';
        el.style.left = (p.c * 100 / N) + '%';
        el.style.top = (p.r * 100 / N) + '%';
        el.style.width = (100 / N) + '%';
        el.style.height = (100 / N) + '%';
        el.setAttribute('aria-label', String(val + 1));
        board.appendChild(el);
      });
    }

    function place() {
      $$('.puz-tile', board).forEach(function (el) {
        var p = pos(+el.dataset.idx);
        el.style.left = (p.c * 100 / N) + '%';
        el.style.top = (p.r * 100 / N) + '%';
      });
    }

    function isSolved() { return tiles.every(function (v, i) { return v === i; }); }

    function adjacent(a, b) {
      var pa = pos(a), pb = pos(b);
      return Math.abs(pa.r - pb.r) + Math.abs(pa.c - pb.c) === 1;
    }

    function tryMove(idx) {
      if (solved || !adjacent(idx, empty)) return false;
      var val = tiles[idx];
      tiles[empty] = val; tiles[idx] = N * N - 1;
      var el = board.querySelector('.puz-tile[data-idx="' + idx + '"]');
      if (el) el.dataset.idx = empty;
      empty = idx;
      moves++;
      movesEl.textContent = String(moves);
      if (!started) { started = Date.now(); timer = setInterval(tick, 500); }
      place();
      if (isSolved()) win();
      return true;
    }

    function tick() {
      var s = Math.floor((Date.now() - started) / 1000);
      timeEl.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    }

    function win() {
      solved = true;
      clearInterval(timer);
      tick();
      var isBest = setBest('ist_best_puzzle' + N, moves, bestEl, true);
      msg.textContent = t('ist.arcade.puzzle.win') + (isBest ? '  ' + t('ist.arcade.newBest') : '');
      msg.hidden = false;
      board.classList.add('done');
    }

    function shuffle() {
      clearInterval(timer);
      setPreview(false);
      N = parseInt($('#puz-size').value, 10) || 3;
      tiles = [];
      for (var i = 0; i < N * N; i++) tiles.push(i);
      empty = N * N - 1;
      var prev = -1;
      for (var s = 0; s < N * N * 30; s++) {
        var cand = [];
        for (var j = 0; j < tiles.length; j++) if (adjacent(j, empty) && j !== prev) cand.push(j);
        var pick = cand[Math.floor(Math.random() * cand.length)];
        tiles[empty] = tiles[pick]; tiles[pick] = N * N - 1;
        prev = empty; empty = pick;
      }
      if (isSolved()) return shuffle();
      moves = 0; started = 0; solved = false;
      movesEl.textContent = '0'; timeEl.textContent = '0:00';
      var b = store('ist_best_puzzle' + N, null);
      bestEl.textContent = b == null ? '–' : String(b);
      msg.hidden = true;
      board.classList.remove('done');
      render();
    }

    board.addEventListener('click', function (e) {
      var el = e.target.closest('.puz-tile');
      if (el) tryMove(+el.dataset.idx);
    });
    document.addEventListener('keydown', function (e) {
      if (!$('#arc-puzzle').classList.contains('active') || solved) return;
      var er = pos(empty), dr = 0, dc = 0;
      if (e.code === 'ArrowLeft') dc = 1;       // sağdaki parça sola kayar
      else if (e.code === 'ArrowRight') dc = -1;
      else if (e.code === 'ArrowUp') dr = 1;
      else if (e.code === 'ArrowDown') dr = -1;
      else return;
      e.preventDefault();
      var r = er.r + dr, c = er.c + dc;
      if (r >= 0 && r < N && c >= 0 && c < N) tryMove(r * N + c);
    });
    $('#puz-shuffle').addEventListener('click', shuffle);
    $('#puz-size').addEventListener('change', shuffle);
    var prevBtn = $('#puz-preview');
    function setPreview(on) {
      previewOn = on;
      board.classList.toggle('preview', on);
      prevBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    prevBtn.addEventListener('click', function () { setPreview(!previewOn); });

    shuffle();
    return { stop: function () { setPreview(false); }, refresh: function () {} };
  })();

  /* ═════════════════════════  4) İSTANBUL HAFIZASI  ═════════════════════════ */
  games.memory = (function () {
    var grid = $('#mem-grid');
    var places = window.ISTANBUL_PLACES;
    if (!grid || !places || !places.length) return null;
    var movesEl = $('#mem-moves'), bestEl = $('#mem-best'), timeEl = $('#mem-time'), msg = $('#mem-msg');
    var first = null, lock = false, moves = 0, matched = 0, started = 0, timer = null;

    function tick() {
      var s = Math.floor((Date.now() - started) / 1000);
      timeEl.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    }

    function newGame() {
      clearInterval(timer);
      first = null; lock = false; moves = 0; matched = 0; started = 0;
      movesEl.textContent = '0'; timeEl.textContent = '0:00';
      var b = store('ist_best_memory', null);
      bestEl.textContent = b == null ? '–' : String(b);
      msg.hidden = true;

      var deck = [];
      places.forEach(function (p) { deck.push(p, p); });
      for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = deck[i]; deck[i] = deck[j]; deck[j] = x; }

      grid.innerHTML = '';
      deck.forEach(function (p) {
        var b2 = document.createElement('button');
        b2.type = 'button';
        b2.className = 'mem-card';
        b2.dataset.id = p.id;
        b2.setAttribute('aria-label', '?');
        b2.innerHTML = '<span class="mem-inner"><span class="mem-back"></span>' +
          '<span class="mem-front" style="--g1:' + p.g1 + ';--g2:' + p.g2 + '"><svg viewBox="0 0 200 150" fill="currentColor" aria-hidden="true">' + p.art + '</svg></span></span>';
        grid.appendChild(b2);
      });
    }

    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.mem-card');
      if (!card || lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
      if (!started) { started = Date.now(); timer = setInterval(tick, 500); }
      card.classList.add('flipped');
      if (!first) { first = card; return; }
      moves++;
      movesEl.textContent = String(moves);
      if (first.dataset.id === card.dataset.id) {
        first.classList.add('matched'); card.classList.add('matched');
        if (window.istToast) window.istToast(t('ist.places.' + card.dataset.id + '.name'));
        first = null; matched++;
        if (matched === places.length) {
          clearInterval(timer); tick();
          var isBest = setBest('ist_best_memory', moves, bestEl, true);
          msg.textContent = t('ist.arcade.memory.win') + (isBest ? '  ' + t('ist.arcade.newBest') : '');
          msg.hidden = false;
        }
      } else {
        lock = true;
        var a = first, b = card;
        first = null;
        setTimeout(function () { a.classList.remove('flipped'); b.classList.remove('flipped'); lock = false; }, 800);
      }
    });
    $('#mem-new').addEventListener('click', newGame);
    newGame();
    return { stop: function () {}, refresh: function () {} };
  })();

  /* ───────── sekmeler ───────── */
  var tabs = $$('.arc-tab'), panels = $$('.arc-panel');
  function activate(name) {
    Object.keys(games).forEach(function (k) { if (games[k] && k !== name) games[k].stop(); });
    tabs.forEach(function (b) {
      var on = b.dataset.game === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function (p) { p.classList.toggle('active', p.id === 'arc-' + name); });
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* sessiz */ }
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { activate(b.dataset.game); }); });

  var initial = (location.hash || '').replace('#', '');
  activate(['run', 'ferry', 'puzzle', 'memory'].indexOf(initial) > -1 ? initial : 'run');

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) Object.keys(games).forEach(function (k) { if (games[k]) games[k].stop(); });
  });
  document.addEventListener('langchange', function () {
    Object.keys(games).forEach(function (k) { if (games[k] && games[k].refresh) games[k].refresh(); });
  });
})();
