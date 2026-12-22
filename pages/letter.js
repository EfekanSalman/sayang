/* letter.js — envelope choreography. script.js toggles #envelope.open on click; this file follows that class. */
(function () {
  'use strict';

  var env = document.getElementById('envelope');
  if (!env) return;
  var openBtn = document.getElementById('openBtn');
  var skipBtn = document.getElementById('skipBtn');
  var wax = document.getElementById('waxSeal');
  var sheet = env.querySelector('.sheet');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TXT = {
    tr: { open: 'Mührü aç', close: 'Zarfa geri koy', skip: 'Hepsini göster', seal: 'Mührü kır ve mektubu aç' },
    id: { open: 'Buka segelnya', close: 'Masukkan kembali', skip: 'Tampilkan semua', seal: 'Buka segel dan baca suratnya' },
    en: { open: 'Break the seal', close: 'Put it back', skip: 'Show it all', seal: 'Break the seal and read the letter' }
  };
  function lang() { return window.currentLang || 'id'; }
  function plain(s) { return String(s).replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim(); }
  function tr(path) {
    var v = path.split('.').reduce(function (o, k) { return o && o[k]; }, typeof translations !== 'undefined' ? translations[lang()] : null);
    return typeof v === 'string' ? v : '';
  }

  var timers = [], writeTimer = null, words = 0, opened = false;

  function render() {
    var i = 0;
    env.querySelectorAll('[data-l]').forEach(function (el) {
      var text = plain(tr(el.getAttribute('data-l')) || el.textContent);
      if (!el.classList.contains('write')) { el.textContent = text; return; }
      el.textContent = '';
      text.split(' ').forEach(function (w, n, all) {
        var s = document.createElement('span');
        s.className = 'wd';
        s.style.setProperty('--i', i++);
        s.textContent = w;
        el.appendChild(s);
        if (n < all.length - 1) el.appendChild(document.createTextNode(' '));
      });
    });
    words = i;
    var mark = document.getElementById('pmText');
    if (mark) mark.textContent = plain(tr('letter.stampCity') + ' · ' + tr('letter.stampType'));
  }

  function labels() {
    var t = TXT[lang()] || TXT.id;
    openBtn.textContent = env.classList.contains('open') ? t.close : t.open;
    skipBtn.textContent = t.skip;
    wax.setAttribute('aria-label', t.seal);
  }

  /* emojis baked into the translation strings */
  function stripDecor() {
    document.querySelectorAll('.when-label, .when-sec h2, #modal-title, #modal-body').forEach(function (el) {
      el.textContent = plain(el.textContent);
    });
  }

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; clearTimeout(writeTimer); }

  function finish() {
    clearTimeout(writeTimer);
    env.classList.add('done');
    skipBtn.hidden = true;
  }

  function write() {
    env.classList.add('read', 'writing');
    skipBtn.hidden = false;
    writeTimer = setTimeout(finish, words * 85 + 1400);
    later(300, function () {
      sheet.focus({ preventScroll: true });
      sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function open() {
    clearTimers();
    env.classList.remove('done', 'writing');
    if (reduceMotion) { env.classList.add('crack', 'flap', 'rise', 'read'); finish(); return; }
    env.classList.add('crack');
    later(350, function () { env.classList.add('flap'); });
    later(1150, function () { env.classList.add('rise'); });
    later(1950, write);
  }

  function close() {
    clearTimers();
    skipBtn.hidden = true;
    var hadFocus = env.contains(document.activeElement);
    env.classList.remove('read', 'writing', 'done');
    later(500, function () { env.classList.remove('rise'); });
    later(1000, function () { env.classList.remove('flap'); });
    later(1600, function () { env.classList.remove('crack'); });
    if (hadFocus) openBtn.focus({ preventScroll: true });
    env.parentNode.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  new MutationObserver(function () {
    var now = env.classList.contains('open');
    if (now === opened) return;
    opened = now;
    if (now) open(); else close();
    labels();
  }).observe(env, { attributes: true, attributeFilter: ['class'] });

  openBtn.addEventListener('click', function () { env.classList.toggle('open'); });
  skipBtn.addEventListener('click', function () { finish(); openBtn.focus({ preventScroll: true }); });

  /* open-when modal: move focus in and give it back */
  var overlay = document.getElementById('letter-modal-overlay'), lastCard = null, wasActive = false;
  document.querySelectorAll('.when').forEach(function (b) { b.addEventListener('click', function () { lastCard = b; }); });
  new MutationObserver(function () {
    var active = overlay.classList.contains('active');
    if (active === wasActive) return;
    wasActive = active;
    if (active) overlay.querySelector('.close-modal').focus();
    else if (lastCard) lastCard.focus({ preventScroll: true });
  }).observe(overlay, { attributes: true, attributeFilter: ['class'] });

  var shownLang = null;
  document.addEventListener('langchange', function () {
    if (lang() !== shownLang) { shownLang = lang(); render(); }
    stripDecor();
    labels();
  });
  render();
  labels();

  /* warm dust in the lamp light */
  var canvas = document.querySelector('.dust');
  if (canvas && !reduceMotion) {
    var g = canvas.getContext('2d'), W = 0, H = 0, motes = [];
    var size = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    for (var i = 0; i < 46; i++) motes.push({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.8, v: 0.004 + Math.random() * 0.012, p: Math.random() * 6.28 });
    var frame = function (ms) {
      var t = ms / 1000;
      g.clearRect(0, 0, W, H);
      motes.forEach(function (m) {
        var y = ((m.y - t * m.v) % 1 + 1) % 1;
        g.fillStyle = 'rgba(255,210,168,' + (0.15 + 0.35 * Math.abs(Math.sin(t * 0.7 + m.p))) * Math.sin(y * Math.PI) + ')';
        g.beginPath();
        g.arc(m.x * W + Math.sin(t * 0.4 + m.p) * 14, y * H, m.r, 0, 6.29);
        g.fill();
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    /* the sheet changes the section height */
    if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
  }
})();
