/* reasons.js — a glass jar of folded lights; each one holds a reason. */
(function () {
  'use strict';

  var cv = document.getElementById('jarCanvas');
  if (!cv) return;
  var g = cv.getContext('2d');
  var TXT = {
    tr: { opened: 'açılan', draw: 'Bir sebep çek', back: 'Kavanoza geri koy', no: 'SEBEP' },
    id: { opened: 'sudah dibuka', draw: 'Ambil satu alasan', back: 'Kembalikan ke toples', no: 'ALASAN' },
    en: { opened: 'opened', draw: 'Draw a reason', back: 'Put it back', no: 'REASON' }
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function lang() { try { return TXT[localStorage.getItem('lang')] ? localStorage.getItem('lang') : 'id'; } catch (e) { return 'id'; } }
  function reasons() {
    var d = translations[lang()] || translations.id;
    return (d.reasonsJar && d.reasonsJar.reasons) || [];
  }

  var opened = [];
  try { opened = JSON.parse(localStorage.getItem('jar_opened') || '[]') || []; } catch (e) { opened = []; }
  function saveOpened() { try { localStorage.setItem('jar_opened', JSON.stringify(opened)); } catch (e) { /* private mode */ } }

  var COLORS = ['#ffd2a8', '#ffab76', '#ff8f9d', '#f3e9dc', '#ffc27d'];
  var W = 0, H = 0, J = {}, balls = [], motes = [], sparks = [], shake = 0, flying = null, current = -1, last = -1, visible = true, raf = null;

  /* inner half width of the jar at height y */
  function half(y) {
    var u = (y - J.top) / (J.bottom - J.top);
    var neck = J.w * 0.3, body = J.w * 0.5;
    if (u < 0.07) return neck;
    if (u < 0.24) { var k = (u - 0.07) / 0.17; return neck + (body - neck) * k * k * (3 - 2 * k); }
    if (u > 0.9) { var m = (u - 0.9) / 0.1; return body - J.w * 0.13 * m * m; }
    return body;
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var oldW = J.w, oldX = J.x, oldB = J.bottom;
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var jh = Math.min(H * 0.82, W * 1.3);
    var jw = Math.min(W * 0.82, jh * 0.7);
    J = { x: W / 2, w: jw, top: (H - jh) / 2 + 14, bottom: (H - jh) / 2 + jh + 14 };
    if (oldW) balls.forEach(function (b) { var s = jw / oldW; b.x = J.x + (b.x - oldX) * s; b.y = J.bottom + (b.y - oldB) * s; b.r = J.w * b.k; });
  }

  function seed() {
    var n = reasons().length;
    balls = [];
    for (var i = 0; i < n; i++) {
      var k = n > 14 ? 0.066 : 0.084;
      k *= 0.85 + Math.random() * 0.3;
      balls.push({ i: i, k: k, r: J.w * k, x: J.x + (Math.random() - 0.5) * J.w * 0.6, y: J.top + (J.bottom - J.top) * (0.3 + Math.random() * 0.6), vx: 0, vy: 0, a: Math.random() * 6, c: COLORS[i % COLORS.length], p: Math.random() * 6 });
    }
    motes = [];
    for (var m = 0; m < 36; m++) motes.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6, s: 0.6 + Math.random() * 1.6 });
  }

  function physics() {
    balls.forEach(function (b) {
      if (b === flying) return;
      b.vy += 0.16; b.vx *= 0.992; b.vy *= 0.992;
      b.x += b.vx; b.y += b.vy; b.a += b.vx * 0.04;
    });
    for (var pass = 0; pass < 3; pass++) {
      for (var i = 0; i < balls.length; i++) {
        var a = balls[i];
        if (a === flying) continue;
        for (var j = i + 1; j < balls.length; j++) {
          var b = balls[j];
          if (b === flying) continue;
          var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01, min = a.r + b.r;
          if (d >= min) continue;
          var nx = dx / d, ny = dy / d, push = (min - d) * 0.5;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
          var rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) { var imp = rel * 0.6; a.vx += imp * nx; a.vy += imp * ny; b.vx -= imp * nx; b.vy -= imp * ny; }
        }
        var floor = J.bottom - a.r - 8, ceil = J.top + a.r + 10;
        if (a.y > floor) { a.y = floor; a.vy *= -0.35; a.vx *= 0.94; }
        if (a.y < ceil) { a.y = ceil; a.vy *= -0.3; }
        var hw = Math.max(0, half(a.y) - a.r - 5);
        if (a.x < J.x - hw) { a.x = J.x - hw; a.vx *= -0.4; }
        if (a.x > J.x + hw) { a.x = J.x + hw; a.vx *= -0.4; }
      }
    }
  }

  function note(b, x, y, r, glow) {
    var read = opened.indexOf(b.i) > -1;
    g.save();
    g.translate(x, y);
    var halo = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
    halo.addColorStop(0, b.c); halo.addColorStop(1, 'rgba(255,171,118,0)');
    g.globalAlpha = (read ? 0.14 : 0.34) * glow;
    g.fillStyle = halo; g.beginPath(); g.arc(0, 0, r * 2.4, 0, Math.PI * 2); g.fill();
    g.globalAlpha = read ? 0.55 : 1;
    g.rotate(b.a);
    /* folded paper */
    var s = r * 0.82;
    g.fillStyle = b.c;
    g.beginPath(); g.moveTo(-s, -s * 0.66); g.lineTo(s, -s * 0.66); g.lineTo(s, s * 0.66); g.lineTo(-s, s * 0.66); g.closePath(); g.fill();
    g.fillStyle = 'rgba(90,30,40,.16)';
    g.beginPath(); g.moveTo(-s, -s * 0.66); g.lineTo(0, s * 0.14); g.lineTo(s, -s * 0.66); g.closePath(); g.fill();
    g.fillStyle = read ? '#7a4a55' : '#d8485c';
    g.beginPath(); g.arc(0, s * 0.1, s * 0.17, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function outline() {
    var h = J.bottom - J.top;
    g.beginPath();
    for (var i = 0; i <= 60; i++) { var y = J.top + h * i / 60; var x = J.x - half(y); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.quadraticCurveTo(J.x, J.bottom + h * 0.035, J.x + half(J.bottom), J.bottom);
    for (i = 60; i >= 0; i--) { y = J.top + h * i / 60; g.lineTo(J.x + half(y), y); }
    g.closePath();
  }

  function draw(t) {
    var h = J.bottom - J.top, i;
    g.clearRect(0, 0, W, H);
    /* light pooled under the jar */
    g.save(); g.translate(J.x, J.bottom + 14); g.scale(1, 0.16);
    var pool = g.createRadialGradient(0, 0, 0, 0, 0, J.w);
    pool.addColorStop(0, 'rgba(255,171,118,.45)'); pool.addColorStop(1, 'rgba(255,171,118,0)');
    g.fillStyle = pool; g.beginPath(); g.arc(0, 0, J.w, 0, Math.PI * 2); g.fill(); g.restore();

    var wob = shake * Math.sin(t / 40) * 0.05;
    g.save();
    g.translate(J.x, J.bottom); g.rotate(wob); g.translate(-J.x, -J.bottom);

    outline();
    var inside = g.createRadialGradient(J.x, J.bottom - h * 0.25, 0, J.x, J.bottom - h * 0.35, J.w * 0.9);
    inside.addColorStop(0, 'rgba(255,150,110,.2)'); inside.addColorStop(1, 'rgba(120,140,220,.05)');
    g.fillStyle = inside; g.fill();

    motes.forEach(function (m) {
      var y = J.top + h * (0.12 + 0.82 * ((m.y - t * 0.000012 * m.s + 10) % 1));
      var x = J.x + (m.x - 0.5) * 2 * (half(y) - 8) + Math.sin(t / 900 + m.p) * 5;
      g.fillStyle = 'rgba(255,226,180,' + (0.2 + 0.35 * Math.abs(Math.sin(t / 700 + m.p))) + ')';
      g.beginPath(); g.arc(x, y, m.s, 0, Math.PI * 2); g.fill();
    });
    balls.forEach(function (b) { if (b !== flying) note(b, b.x, b.y, b.r, 0.8 + 0.2 * Math.sin(t / 600 + b.p)); });

    /* glass */
    outline();
    var edge = g.createLinearGradient(J.x - J.w / 2, 0, J.x + J.w / 2, 0);
    edge.addColorStop(0, 'rgba(243,233,220,.2)'); edge.addColorStop(0.06, 'rgba(243,233,220,.02)'); edge.addColorStop(0.9, 'rgba(243,233,220,0)'); edge.addColorStop(1, 'rgba(160,200,255,.22)');
    g.fillStyle = edge; g.fill();
    g.strokeStyle = 'rgba(243,233,220,.55)'; g.lineWidth = 1.6; g.stroke();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = J.w * 0.035;
    g.beginPath(); g.moveTo(J.x - J.w * 0.42, J.top + h * 0.3); g.lineTo(J.x - J.w * 0.42, J.top + h * 0.72); g.stroke();
    g.lineWidth = J.w * 0.012;
    g.beginPath(); g.moveTo(J.x - J.w * 0.42, J.top + h * 0.77); g.lineTo(J.x - J.w * 0.42, J.top + h * 0.82); g.stroke();
    /* lid and ribbon */
    var lw = J.w * 0.66, lh = h * 0.065;
    var lid = g.createLinearGradient(J.x - lw / 2, 0, J.x + lw / 2, 0);
    lid.addColorStop(0, '#8a4d38'); lid.addColorStop(0.35, '#ffd2a8'); lid.addColorStop(0.7, '#c9745a'); lid.addColorStop(1, '#6d3a30');
    g.fillStyle = lid; g.fillRect(J.x - lw / 2, J.top - lh, lw, lh);
    g.strokeStyle = 'rgba(60,20,20,.35)'; g.lineWidth = 1;
    for (i = 1; i < 18; i++) { var rx = J.x - lw / 2 + lw * i / 18; g.beginPath(); g.moveTo(rx, J.top - lh + 4); g.lineTo(rx, J.top - 4); g.stroke(); }
    g.strokeStyle = '#ff6f7d'; g.lineWidth = 3;
    var ny = J.top + h * 0.045, nw = J.w * 0.31;
    g.beginPath(); g.moveTo(J.x - nw, ny); g.quadraticCurveTo(J.x, ny + 9, J.x + nw, ny); g.stroke();
    g.beginPath(); g.moveTo(J.x, ny + 5); g.quadraticCurveTo(J.x - 38, ny - 14, J.x - 30, ny + 10); g.quadraticCurveTo(J.x - 22, ny + 18, J.x, ny + 5);
    g.quadraticCurveTo(J.x + 38, ny - 14, J.x + 30, ny + 10); g.quadraticCurveTo(J.x + 22, ny + 18, J.x, ny + 5);
    g.moveTo(J.x, ny + 5); g.lineTo(J.x - 14, ny + 46); g.moveTo(J.x, ny + 5); g.lineTo(J.x + 18, ny + 40); g.stroke();
    g.restore();

    sparks = sparks.filter(function (s) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.02;
      if (s.life <= 0) return false;
      g.fillStyle = 'rgba(255,214,160,' + s.life + ')'; g.beginPath(); g.arc(s.x, s.y, 2.2 * s.life + 0.4, 0, Math.PI * 2); g.fill();
      return true;
    });
  }

  function frame(t) {
    raf = null;
    shake *= 0.95;
    physics();
    draw(t);
    if (flying) {
      var k = Math.min(1, (t - flying.t0) / 850), e = 1 - Math.pow(1 - k, 3);
      var lift = Math.sin(e * Math.PI) * H * 0.12;
      var x = flying.fx + (J.x - flying.fx) * e, y = flying.fy + (H * 0.34 - flying.fy) * e - lift;
      flying.a += 0.16 * (1 - k);
      note(flying, x, y, flying.r * (1 + e * 2.2), 1.6);
      if (k >= 1 && !flying.shown) { flying.shown = true; show(flying.i); }
    }
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) raf = requestAnimationFrame(frame); }

  function jolt(power) {
    shake = 1;
    balls.forEach(function (b) { b.vx += (Math.random() - 0.5) * power; b.vy -= Math.random() * power * 0.9; });
  }

  function count() {
    var n = reasons().length;
    opened = opened.filter(function (i) { return i < n; });
    $('jarOpened').textContent = opened.length;
    $('jarTotal').textContent = n;
  }
  function fill() {
    var t = TXT[lang()];
    $('slipNo').textContent = t.no + ' ' + (current + 1);
    $('slipText').textContent = reasons()[current] || '';
  }
  var returnFocus = null;
  function show(i) {
    current = i; fill();
    if (opened.indexOf(i) < 0) { opened.push(i); saveOpened(); }
    count();
    $('slip').hidden = false;
    $('slipClose').focus();
  }
  function close() {
    if ($('slip').hidden) return;
    $('slip').hidden = true;
    if (flying) { flying.x = J.x; flying.y = J.top + flying.r + 14; flying.vx = (Math.random() - 0.5) * 3; flying.vy = 2; flying.shown = false; flying = null; start(); }
    if (returnFocus && returnFocus.focus) returnFocus.focus();
    returnFocus = null;
  }

  function pick() {
    if (flying || !$('slip').hidden || !balls.length) return;
    var pool = balls.filter(function (b) { return opened.indexOf(b.i) < 0; });
    if (!pool.length) pool = balls.filter(function (b) { return b.i !== last || balls.length === 1; });
    var b = pool[Math.floor(Math.random() * pool.length)];
    last = b.i;
    returnFocus = document.activeElement;
    if (reduce) { show(b.i); draw(0); return; }
    jolt(9);
    for (var s = 0; s < 26; s++) sparks.push({ x: J.x + (Math.random() - 0.5) * J.w * 0.4, y: J.top, vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 4, life: 1 });
    setTimeout(function () {
      b.fx = b.x; b.fy = b.y; b.t0 = performance.now(); b.shown = false; flying = b; start();
    }, 380);
  }

  function texts() {
    var t = TXT[lang()];
    document.querySelectorAll('[data-jar]').forEach(function (el) { el.textContent = t[el.getAttribute('data-jar')]; });
    count();
    if (current > -1) fill();
  }

  resize();
  seed();
  if (reduce) { for (var s = 0; s < 500; s++) physics(); draw(0); } else start();

  cv.addEventListener('click', pick);
  cv.addEventListener('pointermove', function (e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    balls.forEach(function (b) {
      var dx = b.x - x, dy = b.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d && d < b.r + 26) { b.vx += dx / d * 0.7; b.vy += dy / d * 0.7; }
    });
  });
  $('jarDraw').addEventListener('click', pick);
  $('slipClose').addEventListener('click', close);
  $('slip').addEventListener('click', function (e) { if (e.target === $('slip')) close(); });
  document.addEventListener('keydown', function (e) {
    if ($('slip').hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'Tab') { e.preventDefault(); $('slipClose').focus(); }
  });
  window.addEventListener('resize', function () { resize(); if (reduce) draw(0); else start(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !reduce) start(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !reduce) start(); });
  document.addEventListener('langchange', texts);
  document.addEventListener('DOMContentLoaded', texts);
  texts();
})();
