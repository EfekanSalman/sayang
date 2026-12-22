/**
 * petals.js — yumuşak, süzülen lale yaprakları (eski kar efektinin yerine)
 * Düşük sayıda parçacık, sekme gizliyken durur, "hareketi azalt" ayarına uyar.
 */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (document.body.classList.contains('cinema')) return;   // landing page has its own scenes

  var canvas = document.createElement('canvas');
  var ctx = canvas.getContext('2d');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  document.body.appendChild(canvas);

  var COLORS = ['#ff8fa3', '#f0517a', '#ffb26b', '#ffd9a8', '#ff6f91', '#ffc2cf'];
  var COUNT = window.innerWidth < 700 ? 6 : 10;
  var W = 0, H = 0, dpr = 1, petals = [], raf = null;

  function make(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -20,
      s: 6 + Math.random() * 9,
      vy: 0.35 + Math.random() * 0.8,
      sway: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.03,
      a: 0.28 + Math.random() * 0.35,
      c: COLORS[Math.floor(Math.random() * COLORS.length)]
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!petals.length) for (var i = 0; i < COUNT; i++) petals.push(make(true));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      p.phase += 0.012;
      p.x += Math.sin(p.phase) * p.sway * 0.5 + 0.12;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > H + 20 || p.x > W + 30) { petals[i] = make(false); continue; }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.4, p.s * 0.7, p.s * 0.7, 0, p.s);
      ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.4, 0, -p.s);
      ctx.fill();
      ctx.restore();
    }
    raf = requestAnimationFrame(draw);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
    else if (!raf) raf = requestAnimationFrame(draw);
  });
  window.addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(draw);
})();
