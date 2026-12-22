/* future.js — each dream is a star; light them all to close the constellation. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sky = document.getElementById('d-sky');
  if (!sky) return;
  var TXT = {
    tr: { start: 'Bir yıldıza dokun.', count: '{n} / {t} hayal yandı', star: 'Hayal {n}' },
    id: { start: 'Sentuh sebuah bintang.', count: '{n} / {t} impian menyala', star: 'Impian {n}' },
    en: { start: 'Touch a star.', count: '{n} / {t} dreams lit', star: 'Dream {n}' }
  };
  function T() { var l; try { l = localStorage.getItem('lang'); } catch (e) { l = null; } return TXT[l] || TXT.id; }

  /* a heart-shaped constellation (percent of the sky) */
  var WIDE = [[50, 30], [62, 17], [75, 29], [66, 49], [50, 66], [31, 47], [30, 22]];
  var TALL = [[50, 24], [68, 13], [85, 28], [71, 48], [50, 63], [17, 45], [22, 18]];
  var rows = Array.prototype.slice.call(document.querySelectorAll('#d-list li'));
  var box = document.getElementById('d-stars'), svg = sky.querySelector('.d-lines');
  var lit = [], current = -1, pos = WIDE;

  var stars = rows.map(function (row, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'd-star';
    b.style.setProperty('--d', (i * 0.37) + 's');
    b.addEventListener('click', function () { pick(i); });
    box.appendChild(b);
    return b;
  });
  var lines = rows.map(function () {
    var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    svg.appendChild(l);
    return l;
  });

  function place() {
    pos = sky.clientWidth < 700 ? TALL : WIDE;
    svg.setAttribute('viewBox', '0 0 100 100');
    stars.forEach(function (s, i) {
      s.style.left = pos[i][0] + '%';
      s.style.top = pos[i][1] + '%';
      var next = pos[(i + 1) % pos.length];
      lines[i].setAttribute('x1', pos[i][0]); lines[i].setAttribute('y1', pos[i][1]);
      lines[i].setAttribute('x2', next[0]); lines[i].setAttribute('y2', next[1]);
    });
  }

  function render(animate) {
    var t = T(), n = 0;
    stars.forEach(function (s, i) {
      if (lit[i]) n++;
      s.classList.toggle('on', !!lit[i]);
      s.classList.toggle('now', i === current);
      s.setAttribute('aria-pressed', lit[i] ? 'true' : 'false');
      s.setAttribute('aria-label', t.star.replace('{n}', i + 1));
    });
    lines.forEach(function (l, i) { l.classList.toggle('on', !!(lit[i] && lit[(i + 1) % lit.length]) || n === rows.length); });
    document.getElementById('d-count').textContent = t.count.replace('{n}', n).replace('{t}', rows.length);
    var text = document.getElementById('d-text');
    document.getElementById('d-badge').textContent = current < 0 ? '' : rows[current].querySelector('.d-badge').textContent;
    text.textContent = current < 0 ? t.start : rows[current].querySelector('p').textContent;
    if (animate) { text.classList.remove('in'); void text.offsetWidth; text.classList.add('in'); }
  }
  function pick(i) { current = i; lit[i] = true; render(true); }

  /* twinkling background with an occasional shooting star */
  var canvas = sky.querySelector('canvas'), g = canvas.getContext('2d');
  var W = 0, H = 0, dots = [], shot = null, raf = null, visible = true;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sky.clientWidth; H = sky.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (var i = 0; i < W * H / 3200; i++) dots.push({ x: Math.random() * W, y: Math.random() * H * 0.9, s: Math.random() * 1.4 + 0.3, p: Math.random() * 6.28 });
    place();
  }
  function frame(t) {
    raf = null;
    t /= 1000;
    g.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      g.globalAlpha = reduce ? 0.55 : 0.2 + 0.55 * Math.abs(Math.sin(t * 0.6 + d.p));
      g.fillStyle = '#fff4e4';
      g.fillRect(d.x, d.y, d.s, d.s);
    }
    g.globalAlpha = 1;
    if (!reduce && !shot && Math.random() < 0.005) shot = { x: W * (0.3 + Math.random() * 0.7), y: Math.random() * H * 0.3, a: 0 };
    if (shot) {
      shot.a += 0.016;
      var x = shot.x - shot.a * 420, y = shot.y + shot.a * 180;
      var grad = g.createLinearGradient(x, y, x + 80, y - 34);
      grad.addColorStop(0, 'rgba(255,240,220,' + Math.max(0, 1 - shot.a) + ')');
      grad.addColorStop(1, 'rgba(255,240,220,0)');
      g.strokeStyle = grad; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80, y - 34); g.stroke();
      if (shot.a > 1) shot = null;
    }
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf) raf = requestAnimationFrame(frame); }

  resize();
  run();
  render(false);
  window.addEventListener('resize', function () { resize(); run(); });
  document.addEventListener('langchange', function () { render(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) run(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) run(); }).observe(sky);
})();
