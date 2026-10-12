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

  var TZ_PALU = 'Asia/Makassar';   // Palu, UTC+8
  var TZ_IST = 'Europe/Istanbul';  // UTC+3

  function renderClocks() {
    var now = new Date();
    [['Palu', TZ_PALU], ['Ist', TZ_IST]].forEach(function (z) {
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

  var PLACES = [
    {
      id: 'galata', g1: '#2a1a52', g2: '#e0725f',
      art: '<path d="M0 150V126h16v-12h20v16h18v-10h20v30z"/><path d="M120 150v-30h18v-14h20v18h16v-10h26v36z"/>' +
        '<path d="M84 150L90 72H110L116 150Z"/><rect x="80" y="58" width="40" height="15" rx="2"/><rect x="86" y="36" width="28" height="24"/>' +
        '<path d="M82 36L100 6L118 36Z"/><rect x="98" y="-4" width="4" height="12"/>' +
        '<g fill="#ffd58a"><rect x="97" y="88" width="6" height="9"/><rect x="97" y="112" width="6" height="9"/><rect x="95" y="42" width="4" height="7"/><rect x="101" y="42" width="4" height="7"/></g>'
    },
    {
      id: 'ferry', g1: '#1c0f46', g2: '#ff9a7a',
      art: '<path d="M30 112H170L156 130H44Z"/><rect x="48" y="96" width="104" height="16"/><rect x="64" y="80" width="72" height="16"/>' +
        '<rect x="93" y="58" width="14" height="22" fill="#f1b970"/><rect x="93" y="64" width="14" height="4" fill="#e63e62"/>' +
        '<g fill="#ffd58a"><rect x="56" y="102" width="8" height="6"/><rect x="72" y="102" width="8" height="6"/><rect x="88" y="102" width="8" height="6"/><rect x="104" y="102" width="8" height="6"/><rect x="120" y="102" width="8" height="6"/><rect x="136" y="102" width="8" height="6"/></g>' +
        '<path d="M0 138q25-10 50 0t50 0t50 0t50 0V150H0Z"/>' +
        '<path d="M30 34q6-8 12 0q6-8 12 0M150 24q5-7 10 0q5-7 10 0" fill="none" stroke="#fff4e6" stroke-width="2" stroke-linecap="round"/>'
    },
    {
      id: 'maiden', g1: '#24124f', g2: '#f08a62',
      art: '<path d="M66 134Q100 116 134 134L142 142H58Z"/><rect x="91" y="94" width="18" height="40"/><rect x="86" y="82" width="28" height="13" rx="2"/>' +
        '<path d="M86 82Q100 62 114 82Z"/><rect x="97" y="54" width="6" height="16"/><path d="M93 54L100 40L107 54Z"/>' +
        '<rect x="97" y="100" width="6" height="9" fill="#ffd58a"/>' +
        '<path d="M0 142q25-8 50 0t50 0t50 0t50 0V150H0Z"/>'
    },
    {
      id: 'sultanahmet', g1: '#2a1a52', g2: '#c4476f',
      art: '<rect x="20" y="122" width="160" height="28"/><path d="M52 124A48 44 0 0 1 148 124Z"/><path d="M26 134A28 24 0 0 1 82 134Z"/><path d="M118 134A28 24 0 0 1 174 134Z"/>' +
        '<rect x="97" y="64" width="6" height="16"/><circle cx="100" cy="62" r="3"/>' +
        '<rect x="14" y="44" width="6" height="106"/><path d="M13 46L17 20L21 46Z"/><rect x="10" y="68" width="14" height="5" rx="2"/>' +
        '<rect x="180" y="44" width="6" height="106"/><path d="M179 46L183 20L187 46Z"/><rect x="176" y="68" width="14" height="5" rx="2"/>'
    },
    {
      id: 'bazaar', g1: '#3a1750', g2: '#ffb26b',
      art: '<g stroke="currentColor" stroke-width="2"><line x1="50" y1="0" x2="50" y2="40"/><line x1="100" y1="0" x2="100" y2="20"/><line x1="150" y1="0" x2="150" y2="50"/></g>' +
        '<g id="lan"><path d="M38 64Q38 42 50 42Q62 42 62 64Q62 86 50 94Q38 86 38 64Z"/></g>' +
        '<path d="M88 44Q88 22 100 22Q112 22 112 44Q112 66 100 74Q88 66 88 44Z"/>' +
        '<path d="M138 74Q138 52 150 52Q162 52 162 74Q162 96 150 104Q138 96 138 74Z"/>' +
        '<g fill="#ffd58a"><circle cx="50" cy="64" r="7"/><circle cx="100" cy="44" r="7"/><circle cx="150" cy="74" r="7"/></g>' +
        '<path d="M0 150V120Q25 96 50 120V150ZM50 150V120Q75 96 100 120V150ZM100 150V120Q125 96 150 120V150ZM150 150V120Q175 96 200 120V150Z"/>'
    },
    {
      id: 'kadikoy', g1: '#2a1a52', g2: '#ff8a8a',
      art: '<rect x="0" y="138" width="200" height="12"/>' +
        '<path d="M84 142C70 142 66 118 82 102C86 97 92 92 92 84C86 82 82 74 84 66L88 55L96 63C100 62 108 62 112 63L120 55L124 66C126 74 122 82 116 84C116 92 122 97 126 102C142 118 138 142 124 142Z"/>' +
        '<path d="M126 138C152 138 160 122 150 110" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>' +
        '<g fill="#ffd58a"><circle cx="96" cy="74" r="2.6"/><circle cx="112" cy="74" r="2.6"/></g>'
    },
    {
      id: 'tulip', g1: '#43195c', g2: '#ff7e9d',
      art: (function () {
        var one = function (x, y, s) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
            '<rect x="-2" y="0" width="4" height="70" rx="2"/>' +
            '<path d="M0 66C-26 62-34 42-30 28C-14 34-4 46 0 66Z"/>' +
            '<path d="M0 -2C-12-6-16-30 0-52C16-30 12-6 0-2Z"/>' +
            '<path d="M0 0C-28-4-32-32-16-44C-8-30-4-16 0 0Z"/>' +
            '<path d="M0 0C28-4 32-32 16-44C8-30 4-16 0 0Z"/></g>';
        };
        return one(52, 70, 1) + one(100, 58, 1.25) + one(150, 74, 0.95);
      })()
    },
    {
      id: 'adalar', g1: '#1c0f46', g2: '#ffb26b',
      art: '<path d="M0 150V116Q36 92 76 110Q108 94 140 112Q176 108 200 118V150Z"/>' +
        '<g fill="#ffd58a"><rect x="30" y="108" width="5" height="5"/><rect x="48" y="104" width="5" height="5"/><rect x="92" y="106" width="5" height="5"/></g>' +
        '<path d="M140 104V56L172 104Z"/><path d="M136 104V70L112 104Z"/><path d="M106 108H178L166 122H118Z"/>' +
        '<path d="M0 142q25-8 50 0t50 0t50 0t50 0V150H0Z"/>'
    }
  ];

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
