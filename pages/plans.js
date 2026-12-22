/* plans.js — lantern tree (five big dreams) and a road drawn by scrolling. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── tree ── */
  var stage = document.getElementById('t-stage'), svg = document.getElementById('t-svg');
  var seed = 9;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    parent.appendChild(n);
    return n;
  }
  function branch(x, y, angle, len, width, depth) {
    var x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
    var mx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.35, my = (y + y2) / 2 + (rnd() - 0.5) * len * 0.2;
    el('path', { d: 'M' + x + ' ' + y + 'Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2, fill: 'none', stroke: depth > 2 ? '#3b2b4f' : '#5a4268', 'stroke-width': width, 'stroke-linecap': 'round' }, svg);
    if (depth <= 0) {
      for (var i = 0; i < 9; i++) {
        var lx = x2 + (rnd() - 0.5) * 66, ly = y2 + (rnd() - 0.5) * 52;
        el('ellipse', { cx: lx, cy: ly, rx: 6 + rnd() * 5, ry: 3 + rnd() * 2, transform: 'rotate(' + Math.round(rnd() * 180) + ' ' + lx + ' ' + ly + ')', fill: ['#2f7a68', '#6fd1ad', '#ff8f8a', '#ffd2a8'][Math.floor(rnd() * 4)], opacity: (0.3 + rnd() * 0.5).toFixed(2) }, svg);
      }
      return;
    }
    branch(x2, y2, angle - 0.45 - rnd() * 0.25, len * (0.74 + rnd() * 0.1), width * 0.66, depth - 1);
    branch(x2, y2, angle + 0.4 + rnd() * 0.25, len * (0.72 + rnd() * 0.12), width * 0.66, depth - 1);
    if (depth === 3) branch(x2, y2, angle + (rnd() - 0.5) * 0.3, len * 0.68, width * 0.55, depth - 2);
  }
  el('ellipse', { cx: 400, cy: 600, rx: 260, ry: 16, fill: 'rgba(143,216,255,.10)' }, svg);
  branch(400, 604, -Math.PI / 2, 150, 30, 4);

  var read = document.getElementById('t-read'), chosen = null;
  function label() {
    if (!chosen) return;
    var key = chosen.getAttribute('data-key');
    var l; try { l = localStorage.getItem('lang'); } catch (e) { l = null; }
    var t = window.translations && (window.translations[l] || window.translations.id);
    if (!t && typeof translations !== 'undefined') t = translations[l] || translations.id;
    var text = t && t.plans && t.plans.items[key];
    read.textContent = (text || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u200D\uFE0F]/gu, '').trim();
  }
  function names() {
    stage.querySelectorAll('.t-fruit').forEach(function (b, i) {
      var l; try { l = localStorage.getItem('lang'); } catch (e) { l = null; }
      b.setAttribute('aria-label', ({ tr: 'Hayal ', en: 'Dream ' }[l] || 'Impian ') + (i + 1));
    });
  }
  /* percent positions inside the tree */
  [['bali', 50, 9], ['home', 24, 30], ['travel', 76, 27], ['wedding', 38, 47], ['family', 65, 50]].forEach(function (f, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 't-fruit';
    b.setAttribute('data-key', f[0]);
    b.setAttribute('aria-pressed', 'false');
    b.style.left = f[1] + '%';
    b.style.top = f[2] + '%';
    b.style.setProperty('--d', (-i * 1.1) + 's');
    b.addEventListener('click', function () {
      if (chosen) chosen.setAttribute('aria-pressed', 'false');
      chosen = b;
      b.setAttribute('aria-pressed', 'true');
      label();
      read.classList.remove('in'); void read.offsetWidth; read.classList.add('in');
    });
    stage.appendChild(b);
  });
  names();

  /* ── road ── */
  var ART = {
    home: 'M25 52 60 24l35 28M34 46v36h52V46M52 82V62h16v20M92 20a8 8 0 1 0 8 10 10 10 0 0 1-8-10',
    water: 'M10 66q12-9 25 0t25 0 25 0 25 0M10 80q12-9 25 0t25 0 25 0 25 0M34 58h52l-9 -12H44zM58 46V30h10v16M92 26a9 9 0 1 0 0 .1',
    tea: 'M42 40c10 0 26 0 36 0-2 12-10 16-8 24 1 6 2 10 2 14H48c0-4 1-8 2-14 2-8-6-12-8-24M36 84h48M54 30q-6-7 0-14M66 30q-6-7 0-14',
    sunset: 'M15 70h90M35 70a25 25 0 0 1 50 0M60 32V20M32 43l-8-8M88 43l8-8M28 82h64M42 92h36',
    heart: 'M60 82C34 64 24 52 24 38c0-10 8-18 18-18 8 0 14 4 18 12 4-8 10-12 18-12 10 0 18 8 18 18 0 14-10 26-36 44z',
    wheel: 'M60 18a32 32 0 1 0 .1 0M60 18v64M28 50h64M37 27l46 46M83 27 37 73M46 94l14-44 14 44M38 94h44',
    spark: 'M60 14v24M60 62v24M24 50h24M72 50h24M35 25l16 16M69 59l16 16M85 25 69 41M51 59 35 75M102 16v10M97 21h10',
    plane: 'M16 56l88-34-30 62-16-24zM58 60l46-38M58 60l-4 24 14-14M10 82q22 8 40-4',
    frame: 'M22 20h76v64H22zM30 28h60v48H30zM30 66l18-18 14 14 10-10 18 18M74 40a5 5 0 1 0 .1 0'
  };
  var road = document.getElementById('road'), cards = Array.prototype.slice.call(road.querySelectorAll('.r-card'));
  cards.forEach(function (c) {
    var s = el('svg', { viewBox: '0 0 120 100', 'aria-hidden': 'true' }, c.querySelector('article'));
    el('path', { d: ART[c.getAttribute('data-art')] || ART.spark }, s);
  });

  var psvg = road.querySelector('.r-path'), ghost = psvg.querySelector('.r-ghost'), ink = psvg.querySelector('.r-ink');
  var total = 0, nodes = [];
  function build() {
    var box = road.getBoundingClientRect();
    psvg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    var narrow = window.innerWidth <= 760, x0 = narrow ? 8 : box.width / 2;
    nodes = cards.map(function (c) {
      var n = c.querySelector('.r-node').getBoundingClientRect();
      return { x: n.left + n.width / 2 - box.left, y: n.top + n.height / 2 - box.top };
    });
    var d = 'M' + x0 + ' -40', prev = { x: x0, y: -40 };
    nodes.forEach(function (n) {
      var mid = (prev.y + n.y) / 2;
      d += 'C' + prev.x + ' ' + mid + ' ' + n.x + ' ' + mid + ' ' + n.x + ' ' + n.y;
      prev = n;
    });
    ghost.setAttribute('d', d);
    ink.setAttribute('d', d);
    total = ink.getTotalLength();
    ink.style.strokeDasharray = total;
    draw();
  }
  function draw() {
    if (!total) return;
    var y = reduce ? 1e9 : window.innerHeight * 0.62 - road.getBoundingClientRect().top;
    var lo = 0, hi = total;
    for (var i = 0; i < 18; i++) {
      var m = (lo + hi) / 2;
      if (ink.getPointAtLength(m).y < y) lo = m; else hi = m;
    }
    ink.style.strokeDashoffset = total - lo;
    cards.forEach(function (c, k) { c.classList.toggle('passed', nodes[k].y <= y + 2); });
  }

  if (!reduce && 'IntersectionObserver' in window) {
    road.classList.add('armed');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    cards.forEach(function (c) { io.observe(c); });
  }

  var queued = false;
  window.addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; draw(); });
  }, { passive: true });
  window.addEventListener('resize', build);
  document.addEventListener('langchange', function () { label(); names(); setTimeout(build, 50); });
  if ('ResizeObserver' in window) new ResizeObserver(build).observe(road); else window.addEventListener('load', build);
  build();
})();
