/*
  istanbul.js — ana sayfa etkileşimleri
  - iki şehrin canlı saati, saat farkı, gerçek mesafe, ayın evresi, geri sayım
  - "Buraya gidelim" rota kartları (cihazda saklanır) + seçimi kopyalama
  - yolculuk hazırlık listesi (cihazda saklanır)
*/
(function () {
  'use strict';

  var cfg = window.SITE_CONFIG || {};
  var t = window.istT;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function lang() { return (typeof currentLang !== 'undefined') ? currentLang : (localStorage.getItem('lang') || 'id'); }
  function locale() { return { tr: 'tr-TR', id: 'id-ID', en: 'en-GB' }[lang()] || 'id-ID'; }

  function store(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* özel mod vb. */ }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ───────── ay ───────── */

  function moonFraction(date) {
    var synodic = 29.530588853;
    var known = Date.UTC(2000, 0, 6, 18, 14);
    var days = (date.getTime() - known) / 86400000;
    var f = (days / synodic) % 1;
    return f < 0 ? f + 1 : f;
  }

  var moonId = 0;
  function moonSVG(f) {
    var id = 'mg' + (++moonId);
    var r = 50, c = 60, k = Math.cos(2 * Math.PI * f), rx = Math.abs(k) * r;
    var top = c + ' ' + (c - r), bot = c + ' ' + (c + r), d;
    if (f < 0.5) {
      d = 'M' + top + 'A' + r + ' ' + r + ' 0 0 1 ' + bot + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (k > 0 ? 0 : 1) + ' ' + top + 'Z';
    } else {
      d = 'M' + top + 'A' + r + ' ' + r + ' 0 0 0 ' + bot + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (k > 0 ? 1 : 0) + ' ' + top + 'Z';
    }
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<defs><radialGradient id="' + id + '" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f4e3bd"/><stop offset="1" stop-color="#e2c994"/></radialGradient></defs>' +
      '<circle cx="60" cy="60" r="50" fill="#4a3f86" fill-opacity=".42"/>' +
      '<path d="' + d + '" fill="url(#' + id + ')"/>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,240,210,.25)" stroke-width="1.2"/>' +
      '</svg>';
  }

  var MOON_KEYS = ['new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'full', 'waningGibbous', 'lastQuarter', 'waningCrescent'];

  /* ───────── saatler ───────── */

  function zoneParts(tz, d) {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(d);
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, mo: +o.month, d: +o.day, h: (+o.hour) % 24, m: +o.minute, s: +o.second };
  }

  function offsetMinutes(tz, d) {
    var p = zoneParts(tz, d);
    var asUTC = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.m, p.s);
    return Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  }

  function dayPhase(h) {
    if (h >= 5 && h < 12) return { e: '🌅', k: 'morning' };
    if (h >= 12 && h < 17) return { e: '☀️', k: 'afternoon' };
    if (h >= 17 && h < 21) return { e: '🌇', k: 'evening' };
    return { e: '🌙', k: 'night' };
  }

  function dateLine(tz, d) {
    try {
      return new Intl.DateTimeFormat(locale(), { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    } catch (e) { return ''; }
  }

  var TZ_PALU = 'Asia/Makassar';   
  var TZ_IST = 'Europe/Istanbul';  // UTC+3

  function renderClocks() {
    var now = new Date();
    [['Makassar', TZ_PALU], ['Ist', TZ_IST]].forEach(function (z) {
      var p = zoneParts(z[1], now);
      var ph = dayPhase(p.h);
      var timeEl = $('#clock' + z[0]), phaseEl = $('#phase' + z[0]);
      if (timeEl) timeEl.innerHTML = pad(p.h) + ':' + pad(p.m) + '<small>' + pad(p.s) + '</small>';
      if (phaseEl) phaseEl.textContent = ph.e + ' ' + t('ist.sky.' + ph.k) + ' · ' + dateLine(z[1], now);
    });

    var diffH = Math.round(Math.abs(offsetMinutes(TZ_PALU, now) - offsetMinutes(TZ_IST, now)) / 60);
    var dv = $('#diffValue'), dh = $('#diffHint');
    if (dv) dv.textContent = t('ist.sky.diffValue', { n: diffH });
    if (dh) dh.textContent = t('ist.sky.diffHint', { n: diffH });
  }

  /* ───────── mesafe, ay, geri sayım ───────── */

  function renderStatic() {
    var dist = $('#distValue');
    if (dist && window.ISTANBUL_PALU_KM) dist.textContent = window.ISTANBUL_PALU_KM.toLocaleString(locale());

    var f = moonFraction(new Date());
    var idx = Math.round(f * 8) % 8;
    var m = $('#statMoon'), hm = $('#heroMoon'), mn = $('#moonName');
    if (m && !m.firstChild) m.innerHTML = moonSVG(f);
    if (hm && !hm.firstChild) hm.innerHTML = moonSVG(f);
    if (mn) mn.textContent = t('moon.' + MOON_KEYS[idx]);

    var sinceStat = $('#sinceStat');
    if (sinceStat) {
      var s = cfg.since ? new Date(cfg.since) : null;
      if (s && !isNaN(s)) {
        sinceStat.hidden = false;
        $('#sinceValue').textContent = Math.max(0, Math.floor((Date.now() - s.getTime()) / 86400000)).toLocaleString(locale());
      } else {
        sinceStat.hidden = true;
      }
    }
  }

  function renderCountdown() {
    var box = $('#countdown');
    if (!box) return;
    var target = cfg.visitDate ? new Date(cfg.visitDate) : null;
    var title = '<div class="stat" style="background:none;border:0;padding:0"><div class="label">' + t('ist.sky.countdown') + '</div></div>';

    if (!target || isNaN(target)) {
      box.innerHTML = '<p class="countdown-msg">' + t('ist.sky.noDate') + '</p>';
      return;
    }
    var diff = target.getTime() - Date.now();
    if (diff <= 0) {
      box.innerHTML = '<p class="countdown-msg">' + t('ist.sky.arrived') + '</p>';
      return;
    }
    var s = Math.floor(diff / 1000);
    var days = Math.floor(s / 86400), hours = Math.floor(s % 86400 / 3600), mins = Math.floor(s % 3600 / 60), secs = s % 60;
    box.innerHTML = title +
      '<div class="countdown">' +
      cell(days, 'days') + cell(pad(hours), 'hours') + cell(pad(mins), 'minutes') + cell(pad(secs), 'seconds') +
      '</div>';
  }

  function cell(v, key) {
    return '<div class="cd-cell"><b>' + v + '</b><small>' + t('ist.sky.' + key) + '</small></div>';
  }

  /* ───────── rota kartları ───────── */

  var PLACES = window.ISTANBUL_PLACES || [];

  var wishes = store('ist_wishes', []);

  function renderPlaces() {
    var grid = $('#places');
    if (!grid) return;
    grid.innerHTML = PLACES.map(function (p, i) {
      return '<article class="place-card reveal' + (wishes.indexOf(p.id) > -1 ? ' is-wished' : '') + '" data-id="' + p.id + '" style="--g1:' + p.g1 + ';--g2:' + p.g2 + ';--d:' + (i % 4) * 90 + 'ms">' +
        '<div class="place-art"><svg viewBox="0 0 200 150" fill="currentColor" aria-hidden="true">' + p.art + '</svg></div>' +
        '<div class="place-body">' +
        '<h3 data-i18n="ist.places.' + p.id + '.name"></h3>' +
        '<p data-i18n="ist.places.' + p.id + '.text"></p>' +
        '<button type="button" class="wish" aria-pressed="' + (wishes.indexOf(p.id) > -1) + '">' +
        '<span class="heart">♥</span><span class="wish-label"></span></button>' +
        '</div></article>';
    }).join('');

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.wish');
      if (!btn) return;
      var card = btn.closest('.place-card'), id = card.getAttribute('data-id');
      var at = wishes.indexOf(id);
      if (at > -1) wishes.splice(at, 1); else { wishes.push(id); burst(btn); }
      save('ist_wishes', wishes);
      card.classList.toggle('is-wished', at === -1);
      btn.setAttribute('aria-pressed', at === -1 ? 'true' : 'false');
      renderWishLabels();
    });
  }

  function burst(el) {
    if (reduceMotion || !el.animate) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 7; i++) {
      var h = document.createElement('span');
      h.textContent = ['💗', '🌷', '✨', '💕'][i % 4];
      h.style.cssText = 'position:fixed;left:' + cx + 'px;top:' + cy + 'px;z-index:300;pointer-events:none;font-size:' + (14 + Math.random() * 10) + 'px';
      document.body.appendChild(h);
      var dx = (Math.random() - 0.5) * 130, dy = -40 - Math.random() * 90;
      h.animate(
        [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
         { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.5)', opacity: 0 }],
        { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }
      ).onfinish = (function (node) { return function () { node.remove(); }; })(h);
    }
  }

  function renderWishLabels() {
    document.querySelectorAll('.place-card').forEach(function (c) {
      var on = c.classList.contains('is-wished');
      var lbl = $('.wish-label', c);
      if (lbl) lbl.textContent = t(on ? 'ist.route.wished' : 'ist.route.wish');
    });
    var count = $('#routeCount');
    if (count) count.textContent = t('ist.route.count', { n: wishes.length, total: PLACES.length });
  }

  function copyWishes() {
    if (!wishes.length) { window.istToast(t('ist.route.none')); return; }
    var lines = [t('ist.route.copyHeader')].concat(wishes.map(function (id) {
      return '• ' + t('ist.places.' + id + '.name');
    }));
    var text = lines.join('\n');
    var done = function () { window.istToast(t('ist.route.copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text); done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* sessiz */ }
    ta.remove();
  }

  /* ───────── hazırlık listesi ───────── */

  function initChecklist() {
    var state = store('ist_prep', {});
    document.querySelectorAll('.checklist input[data-key]').forEach(function (cb) {
      var k = cb.getAttribute('data-key');
      cb.checked = !!state[k];
      cb.addEventListener('change', function () {
        state[k] = cb.checked;
        save('ist_prep', state);
      });
    });
  }

  /* ───────── başlat ───────── */

  function renderAll() {
    renderClocks();
    renderStatic();
    renderCountdown();
    renderWishLabels();
  }

  renderPlaces();
  initChecklist();
  var copyBtn = $('#copyWishes');
  if (copyBtn) copyBtn.addEventListener('click', copyWishes);
  if (window.istObserveReveals) window.istObserveReveals();

  renderAll();
  setInterval(function () { renderClocks(); renderCountdown(); }, 1000);
  document.addEventListener('langchange', renderAll);
})();
