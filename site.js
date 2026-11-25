/*
  site.js — tüm sayfalarda ortak iskelet
  - menü, dil düğmeleri, alt bilgi
  - İstanbul silueti (inline SVG), yıldızlar, iç sayfa başlığı
  - kaydırınca beliren öğeler, hafif paralaks
  Sayfaların HTML'inde yalnızca <header data-site-header> ve <footer data-site-footer> yer tutucuları var.
*/
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* ───────── yardımcılar ───────── */

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function f(n) { return Math.round(n * 10) / 10; }

  /** Çeviri: istT('ist.sky.morning', {n: 3}) */
  window.istT = function (key, vars) {
    var lang = (typeof currentLang !== 'undefined') ? currentLang : (localStorage.getItem('lang') || 'id');
    var dict = (typeof translations !== 'undefined') ? translations[lang] : null;
    var val = dict ? key.split('.').reduce(function (o, k) { return o ? o[k] : null; }, dict) : null;
    if (typeof val !== 'string') return key;
    if (vars) Object.keys(vars).forEach(function (k) { val = val.split('{' + k + '}').join(vars[k]); });
    return val;
  };

  var toastTimer;
  window.istToast = function (msg) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  };

  /* ───────── çizimler ───────── */

  var TULIP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2.5c-2.6 2.6-3.4 6.3-1.2 9.4L12 13.2l1.2-1.3C15.4 8.8 14.6 5.1 12 2.5z"/>' +
    '<path d="M12 13.4C8.2 12.8 5.8 9.6 6 5.8c2.9.8 5 3.4 6 7.6z" opacity=".85"/>' +
    '<path d="M12 13.4c3.8-.6 6.2-3.8 6-7.6-2.9.8-5 3.4-6 7.6z" opacity=".85"/>' +
    '<rect x="11.2" y="13" width="1.6" height="8.5" rx=".8"/>' +
    '<path d="M12 19c-3 0-4.6-1.6-5-4 2.6.1 4.3 1.3 5 4z" opacity=".9"/></svg>';
  window.ISTANBUL_TULIP = TULIP;

  var G = 420; // su çizgisi

  function dome(cx, by, rx, ry) {
    return '<path d="M' + (cx - rx) + ' ' + by + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + by + 'Z"/>' +
      '<rect x="' + (cx - 0.9) + '" y="' + (by - ry - 10) + '" width="1.8" height="11"/>' +
      '<circle cx="' + cx + '" cy="' + (by - ry - 11) + '" r="2"/>';
  }

  function minaret(x, top) {
    return '<path d="M' + (x - 3.6) + ' ' + G + 'L' + (x - 2.7) + ' ' + (top + 40) + 'H' + (x + 2.7) + 'L' + (x + 3.6) + ' ' + G + 'Z"/>' +
      '<rect x="' + (x - 6.6) + '" y="' + (top + 35) + '" width="13.2" height="5" rx="2"/>' +
      '<rect x="' + (x - 2.5) + '" y="' + (top + 17) + '" width="5" height="19"/>' +
      '<path d="M' + (x - 3.8) + ' ' + (top + 18) + 'L' + x + ' ' + top + 'L' + (x + 3.8) + ' ' + (top + 18) + 'Z"/>' +
      '<circle cx="' + x + '" cy="' + (top - 2) + '" r="1.7"/>';
  }

  /** Rastgele ama her seferinde aynı çıkan şehir silueti (evler, küçük kubbeler, çatılar). */
  function city(seed, base, minH, maxH, wMin, wMax) {
    var r = mulberry32(seed), x = 0, W = 1600, blocks = [];
    var d = 'M0 ' + (base + 2) + ' ';
    while (x < W) {
      var w = wMin + r() * (wMax - wMin);
      var h = minH + r() * (maxH - minH);
      var y = base - h, x2 = Math.min(W, x + w), t = r();
      blocks.push({ x: x, w: x2 - x, y: y });
      d += 'L' + f(x) + ' ' + f(y) + ' ';
      if (t < 0.14 && w > 24) {
        var rr = w * 0.38, cx = x + w / 2;
        d += 'L' + f(cx - rr) + ' ' + f(y) + ' A' + f(rr) + ' ' + f(rr * 0.9) + ' 0 0 1 ' + f(cx + rr) + ' ' + f(y) + ' ';
      } else if (t < 0.3) {
        d += 'L' + f(x + w / 2) + ' ' + f(y - w * 0.2) + ' ';
      }
      d += 'L' + f(x2) + ' ' + f(y) + ' ';
      x = x2;
    }
    d += 'L' + W + ' ' + (base + 2) + 'Z';
    return { d: d, blocks: blocks };
  }

  var skylineCount = 0;
  window.ISTANBUL_SKYLINE = function () { return skyline(); };

  function skyline() {
    var p = 'sk' + (++skylineCount) + '-';
    var far = city(11, G, 12, 38, 9, 20);
    var mid = city(7, G, 20, 66, 14, 34);
    var rnd = mulberry32(99), i;

    /* yanan pencereler */
    var wins = '';
    for (i = 0; i < 70; i++) {
      var b = mid.blocks[Math.floor(rnd() * mid.blocks.length)];
      if (!b || b.w < 10) continue;
      var wx = b.x + 3 + rnd() * (b.w - 8);
      var wy = b.y + 6 + rnd() * Math.max(2, (G - b.y) - 14);
      wins += '<rect class="win" x="' + f(wx) + '" y="' + f(wy) + '" width="3" height="4.2" style="animation-delay:' + f(rnd() * -5) + 's"/>';
    }

    /* suda parıltı */
    var glints = '';
    for (i = 0; i < 12; i++) {
      var gw = 70 - i * 4.5 + rnd() * 10;
      glints += '<rect class="glint" x="' + f(810 - gw / 2 + (rnd() - 0.5) * 18) + '" y="' + (426 + i * 11) + '" width="' + f(gw) + '" height="2.4" rx="1.2" style="animation-delay:' + f(rnd() * -3) + 's"/>';
    }

    var F = '#150c2e';

    var front =
      /* sol uç cami */
      dome(70, 388, 40, 34) + '<rect x="20" y="396" width="100" height="24"/>' + minaret(18, 318) + minaret(124, 322) +
      /* Galata Kulesi */
      '<path d="M205 ' + G + 'L211 334H249L255 ' + G + 'Z"/>' +
      '<rect x="203" y="320" width="54" height="15" rx="2"/>' +
      '<rect x="210" y="292" width="40" height="30"/>' +
      '<path d="M205 292L230 234L255 292Z"/>' +
      '<rect x="228" y="218" width="4" height="18"/><circle cx="230" cy="216" r="3"/>' +
      /* Ayasofya */
      '<rect x="566" y="352" width="148" height="68"/><rect x="520" y="392" width="240" height="28"/>' +
      '<rect x="536" y="378" width="16" height="42"/><rect x="728" y="378" width="16" height="42"/>' +
      dome(640, 352, 66, 56) + dome(590, 388, 38, 32) + dome(690, 388, 38, 32) +
      dome(556, 408, 26, 22) + dome(724, 408, 26, 22) +
      minaret(524, 262) + minaret(756, 262) + minaret(548, 282) + minaret(732, 282) +
      /* Sultanahmet */
      '<rect x="880" y="384" width="200" height="36"/>' +
      '<rect x="800" y="402" width="80" height="18"/><rect x="1080" y="402" width="80" height="18"/>' +
      dome(980, 360, 62, 52) + dome(922, 386, 34, 30) + dome(1038, 386, 34, 30) +
      dome(884, 404, 24, 20) + dome(1076, 404, 24, 20) +
      dome(824, 402, 12, 10) + dome(852, 402, 12, 10) + dome(1108, 402, 12, 10) + dome(1136, 402, 12, 10) +
      minaret(874, 252) + minaret(1086, 252) + minaret(902, 272) + minaret(1058, 272) + minaret(800, 290) + minaret(1160, 290) +
      /* sağ cami */
      '<rect x="1424" y="392" width="152" height="28"/>' +
      dome(1500, 392, 48, 40) + dome(1452, 396, 28, 24) + dome(1548, 396, 28, 24) +
      minaret(1424, 300) + minaret(1578, 302);

    var maiden =
      '<path d="M1290 438Q1330 420 1370 438L1378 446H1282Z"/>' +
      '<rect x="1318" y="392" width="24" height="42"/><rect x="1313" y="380" width="34" height="14" rx="2"/>' +
      dome(1330, 380, 15, 13) +
      '<rect x="1327" y="352" width="6" height="16"/><path d="M1323 352L1330 338L1337 352Z"/>';

    var ferry =
      '<g class="ferry"><g transform="translate(0 440)">' +
      '<path d="M0 14H134L122 30H12Z" fill="' + F + '"/>' +
      '<rect x="14" y="3" width="104" height="11" fill="' + F + '"/>' +
      '<rect x="26" y="-9" width="72" height="12" fill="' + F + '"/>' +
      '<rect x="58" y="-24" width="11" height="15" fill="#f1b970"/><rect x="58" y="-19" width="11" height="3" fill="#e63e62"/>' +
      '<g class="win-row" fill="#ffd58a"><rect x="20" y="6" width="5" height="4"/><rect x="31" y="6" width="5" height="4"/><rect x="42" y="6" width="5" height="4"/><rect x="82" y="6" width="5" height="4"/><rect x="93" y="6" width="5" height="4"/><rect x="104" y="6" width="5" height="4"/><rect x="34" y="-6" width="5" height="4"/><rect x="46" y="-6" width="5" height="4"/><rect x="76" y="-6" width="5" height="4"/><rect x="88" y="-6" width="5" height="4"/></g>' +
      '<path d="M-6 30q18 4 36 0t36 0 36 0 36 0" fill="none" stroke="rgba(255,236,210,.55)" stroke-width="1.6"/>' +
      '</g></g>';

    var gulls = '';
    [[300, 250, 0], [360, 224, -7], [1130, 238, -3], [980, 205, -12], [520, 210, -16]].forEach(function (g) {
      gulls += '<g transform="translate(' + g[0] + ' ' + g[1] + ')"><path class="gull" d="M0 0q8 -9 16 0q8 -9 16 0" style="animation-delay:' + g[2] + 's"/></g>';
    });

    return '<svg class="skyline" viewBox="0 0 1600 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="' + p + 'sun"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb26b" stop-opacity=".55"/><stop offset="1" stop-color="#ff7e7e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + p + 'lamp"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".95"/><stop offset="1" stop-color="#ffb26b" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a62"/><stop offset=".22" stop-color="#b24d6a"/><stop offset=".6" stop-color="#46205e"/><stop offset="1" stop-color="#1a1038"/></linearGradient>' +
      '<linearGradient id="' + p + 'far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4478"/><stop offset="1" stop-color="#5c2f70"/></linearGradient>' +
      '<linearGradient id="' + p + 'mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43235f"/><stop offset="1" stop-color="#2a1749"/></linearGradient>' +
      '<clipPath id="' + p + 'clip"><rect x="0" y="' + G + '" width="1600" height="140"/></clipPath>' +
      '</defs>' +
      /* güneş */
      '<circle cx="810" cy="404" r="190" fill="url(#' + p + 'sun)"/>' +
      '<circle cx="810" cy="406" r="40" fill="#ffe7b8"/>' +
      /* su */
      '<rect x="0" y="' + G + '" width="1600" height="140" fill="url(#' + p + 'water)"/>' +
      glints +
      /* uzak tepeler ve evler */
      '<g class="layer far">' +
      '<path d="M0 ' + G + 'V372Q180 340 360 366T760 360T1160 368T1600 352V' + G + 'Z" fill="url(#' + p + 'far)" opacity=".85"/>' +
      '<path d="' + far.d + '" fill="url(#' + p + 'far)"/>' +
      '</g>' +
      /* orta plan: evler */
      '<g class="layer mid"><path d="' + mid.d + '" fill="url(#' + p + 'mid)"/>' + wins + '</g>' +
      /* ön plan: anıtlar */
      '<g class="layer front" id="' + p + 'front" fill="' + F + '">' +
      front +
      '<rect x="0" y="' + (G - 6) + '" width="1600" height="10"/>' +
      '</g>' +
      /* Kız Kulesi + feneri */
      '<circle cx="1330" cy="356" r="26" fill="url(#' + p + 'lamp)" class="beam"/>' +
      '<g fill="' + F + '">' + maiden + '</g>' +
      /* yansıma */
      '<g clip-path="url(#' + p + 'clip)"><use href="#' + p + 'front" transform="translate(0 ' + (G * 2) + ') scale(1 -1)" opacity=".2"/></g>' +
      ferry +
      gulls +
      '</svg>';
  }

  function stars(container, count) {
    var rnd = Math.random, i, frag = document.createDocumentFragment();
    for (i = 0; i < count; i++) {
      var s = document.createElement('i');
      s.className = 'star';
      var size = rnd() < 0.15 ? 3 : 2;
      s.style.cssText = 'left:' + f(rnd() * 100) + '%;top:' + f(rnd() * 100) + '%;width:' + size + 'px;height:' + size + 'px;animation-delay:' + f(rnd() * -4) + 's;animation-duration:' + f(2.4 + rnd() * 3) + 's';
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  /* ───────── üst menü ───────── */

  var NAV = [
    ['index.html', 'ist.nav.home'],
    ['index.html#rota', 'ist.nav.route'],
    ['letter.html', 'ist.nav.letter'],
    ['turkce.html', 'ist.nav.learn'],
    ['oyunlar.html', 'ist.nav.games'],
    ['kazi.html', 'ist.nav.scratch'],
    ['map.html', 'ist.nav.map']
  ];

  function buildHeader() {
    var header = document.querySelector('[data-site-header], header.site-header');
    if (!header) {
      header = document.createElement('header');
      document.body.insertBefore(header, document.body.firstChild);
    }
    header.className = 'site-header';

    var links = NAV.map(function (n) {
      var file = n[0].split('#')[0], hash = n[0].indexOf('#') > -1;
      var active = !hash && (file === page || (file === 'oyunlar.html' && (page === 'romantic_games.html' || page === 'game.html' || page === 'arcade.html')));
      return '<a href="' + n[0] + '"' + (active ? ' class="active" aria-current="page"' : '') + ' data-i18n="' + n[1] + '"></a>';
    }).join('');

    header.innerHTML =
      '<div class="container">' +
      '<a class="brand" href="index.html" aria-label="Untukmu">' +
      '<span class="logo">' + TULIP + '</span>' +
      '<span class="brand-text"><span class="brand-name">Untukmu</span><small>Istanbul ⇄ Makassar</small></span>' +
      '</a>' +
      '<nav class="main-nav" id="main-nav" aria-label="Menu">' + links + '</nav>' +
      '<div class="lang-switcher" role="group" aria-label="Language">' +
      '<button class="lang-btn" data-lang="tr" onclick="setLanguage(\'tr\')">TR</button>' +
      '<button class="lang-btn" data-lang="id" onclick="setLanguage(\'id\')">ID</button>' +
      '<button class="lang-btn" data-lang="en" onclick="setLanguage(\'en\')">EN</button>' +
      '</div>' +
      '<button class="nav-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="main-nav"><span></span></button>' +
      '</div>';

    var toggle = header.querySelector('.nav-toggle');
    var nav = header.querySelector('.main-nav');
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ───────── alt bilgi ───────── */

  function buildFooter() {
    var footer = document.querySelector('[data-site-footer], footer.site-footer');
    if (!footer) {
      footer = document.createElement('footer');
      document.body.appendChild(footer);
    }
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="container">' +
      '<small data-i18n="ist.footer.made"></small>' +
      '<nav>' +
      '<a href="reasons.html" data-i18n="ist.nav.jar"></a>' +
      '<a href="garden.html" data-i18n="ist.nav.garden"></a>' +
      '<a href="romantic_games.html" data-i18n="ist.nav.minigames"></a>' +
      '<a href="postcard.html" data-i18n="ist.nav.postcard"></a>' +
      '<a href="future.html" data-i18n="ist.nav.future"></a>' +
      '<a href="plans.html" data-i18n="ist.nav.plans"></a>' +
      '</nav>' +
      '</div>';
  }

  /* ───────── iç sayfa başlığı ───────── */

  var PAGE_KEYS = {
    'letter.html': 'letter', 'map.html': 'map', 'romantic_games.html': 'games', 'game.html': 'games',
    'arcade.html': 'arcade', 'oyunlar.html': 'play', 'turkce.html': 'learn', 'kazi.html': 'scratch',
    'reasons.html': 'jar', 'garden.html': 'garden', 'postcard.html': 'postcard',
    'plans.html': 'plans', 'future.html': 'future'
  };

  function buildBanner() {
    var key = PAGE_KEYS[page];
    var header = document.querySelector('.site-header');
    if (!key || !header || document.querySelector('.page-banner')) return;
    var banner = document.createElement('section');
    banner.className = 'page-banner';
    banner.innerHTML =
      '<div class="stars"></div>' +
      '<div class="skyline-wrap">' + skyline() + '</div>' +
      '<div class="banner-copy">' +
      '<span class="eyebrow">Istanbul ⇄ Makassar</span>' +
      '<h1 data-i18n="ist.page.' + key + '.title"></h1>' +
      '<p data-i18n="ist.page.' + key + '.sub"></p>' +
      '</div>';
    header.insertAdjacentElement('afterend', banner);
    stars(banner.querySelector('.stars'), 46);
  }

  /* [data-skyline] yer tutucularını doldur (hero, bahçe...) */
  function fillSkylines() {
    document.querySelectorAll('[data-skyline]').forEach(function (el) {
      if (el.querySelector('svg')) return;
      el.innerHTML = skyline();
    });
    document.querySelectorAll('.ornament').forEach(function (el) {
      if (!el.firstElementChild) el.innerHTML = TULIP;
    });
    document.querySelectorAll('[data-stars]').forEach(function (el) {
      if (el.childElementCount) return;
      stars(el, parseInt(el.getAttribute('data-stars'), 10) || 60);
    });
  }

  /* ───────── kaydırınca beliren ───────── */

  function reveals() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
    window.istObserveReveals = function (root) {
      (root || document).querySelectorAll('.reveal:not(.in)').forEach(function (e) { io.observe(e); });
    };
  }

  /* ───────── hafif paralaks ───────── */

  function parallax() {
    var hero = document.querySelector('.hero-istanbul');
    if (!hero || reduceMotion) return;
    var raf = null, tx = 0, ty = 0;
    function apply() {
      hero.style.setProperty('--mx', tx.toFixed(3));
      hero.style.setProperty('--my', ty.toFixed(3));
      raf = null;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  /* ───────── başlat ───────── */

  buildHeader();
  buildFooter();
  buildBanner();
  fillSkylines();
  reveals();
  parallax();
})();
