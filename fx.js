/* fx.js — site-wide pointer light. */
(function () {
  'use strict';
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover)').matches) return;

  var glow = document.createElement('div');
  glow.className = 'glow-cursor';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);

  var x = window.innerWidth / 2, y = window.innerHeight / 3, cx = x, cy = y, raf = null;
  function step() {
    cx += (x - cx) * 0.12;
    cy += (y - cy) * 0.12;
    glow.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(step) : null;
  }
  window.addEventListener('pointermove', function (e) {
    x = e.clientX;
    y = e.clientY;
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  step();
})();
