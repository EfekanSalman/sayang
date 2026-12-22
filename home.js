/*
  home.js — landing page scenes:
  living Bosphorus hero, Makassar → Istanbul globe, sideways place gallery,
  day dial, word-by-word promise.
*/
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;

  var TXT = {
    tr: {
      title: 'İstanbul seni bekliyor', hint: 'Gökyüzüne dokun, bir fener bırak', kicker: 'Makassar ✈ İstanbul',
      journeyEyebrow: 'Aramızdaki yol', journeyTitle: 'Kaydır, yanına geleyim.', km: 'kilometre kaldı',
      notes: ['Sen orada uyanırken…', 'denizlerin üstünden', 'biraz daha yakın', 'Kavuştuk.']
    },
    id: {
      title: 'Istanbul menunggumu', hint: 'Sentuh langit, lepaskan lentera', kicker: 'Makassar ✈ Istanbul',
      journeyEyebrow: 'Jalan di antara kita', journeyTitle: 'Gulir, dan aku mendekat.', km: 'kilometer lagi',
      notes: ['Saat kamu terbangun di sana…', 'di atas lautan', 'semakin dekat', 'Kita bertemu.']
    },
    en: {
      title: 'Istanbul is waiting for you', hint: 'Touch the sky, release a lantern', kicker: 'Makassar ✈ Istanbul',
      journeyEyebrow: 'The road between us', journeyTitle: 'Scroll, and I come closer.', km: 'kilometres left',
      notes: ['While you wake up over there…', 'above the seas', 'a little closer', 'Together.']
    }
  };
  function lang() { try { return localStorage.getItem('lang') || 'id'; } catch (e) { return 'id'; } }
  function T() { return TXT[lang()] || TXT.id; }
  function $(s, r) { return (r || document).querySelector(s); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }
  function fit(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h, dpr: dpr };
  }
  /* run a frame loop only while the element is on screen */
  function whileVisible(el, frame) {
    var raf = null, visible = false;
    function tick(t) {
      frame(t / 1000);
      raf = visible && !document.hidden && !reduceMotion ? requestAnimationFrame(tick) : null;
    }
    function start() { if (!raf) raf = requestAnimationFrame(tick); }
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }).observe(el);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) start(); });
    return start;
  }

  /* ═════════ hero ═════════ */
  function hero() {
    var canvas = $('#sea');
    if (!canvas) return;
    var v, horizon, city, stars = [], lanterns = [], ripples = [], shooting = null, pointer = { x: 0.5, y: 0.5 };

    function buildCity(w, h, dpr) {
      var c = document.createElement('canvas');
      var ch = Math.round(Math.min(h * 0.3, 270));
      c.width = w * dpr; c.height = ch * dpr;
      var g = c.getContext('2d');
      g.scale(dpr, dpr);
      var r = rng(7), base = ch, s = clamp(w / 1200, 0.48, 1.15);

      /* far hills and houses */
      g.fillStyle = '#3a1f4a';
      g.beginPath(); g.moveTo(0, base);
      for (var x = 0; x <= w; x += 24) g.lineTo(x, base - 46 * s - Math.sin(x / 190) * 20 * s - Math.sin(x / 71) * 8 * s);
      g.lineTo(w, base); g.fill();
      g.fillStyle = '#1b0f2e';
      for (x = 0; x < w; x += 15 * s) {
        var hh = (14 + r() * 34) * s;
        g.fillRect(x, base - hh, 15 * s + 1, hh);
      }

      g.fillStyle = '#0b0716';
      function dome(cx, y, rad) {
        g.beginPath(); g.arc(cx, y, rad, Math.PI, 0); g.fill();
        g.fillRect(cx - 1, y - rad - 12 * s, 2, 13 * s);
      }
      function minaret(cx, height) {
        var mw = 5 * s;
        g.fillRect(cx - mw / 2, base - height, mw, height);
        g.fillRect(cx - mw, base - height * 0.72, mw * 2, 3 * s);
        g.fillRect(cx - mw, base - height * 0.5, mw * 2, 3 * s);
        g.beginPath(); g.moveTo(cx - mw / 2, base - height); g.lineTo(cx, base - height - 22 * s); g.lineTo(cx + mw / 2, base - height); g.fill();
      }
      function mosque(cx, k, towers) {
        var u = s * k;
        g.fillRect(cx - 95 * u, base - 48 * u, 190 * u, 48 * u);
        dome(cx, base - 76 * u, 46 * u);
        g.fillRect(cx - 50 * u, base - 78 * u, 100 * u, 32 * u);
        dome(cx - 58 * u, base - 48 * u, 26 * u); dome(cx + 58 * u, base - 48 * u, 26 * u);
        dome(cx - 90 * u, base - 40 * u, 14 * u); dome(cx + 90 * u, base - 40 * u, 14 * u);
        for (var i = 0; i < towers.length; i++) minaret(cx + towers[i] * u, (170 - Math.abs(towers[i]) * 0.22) * u);
      }
      mosque(w * 0.3, 1.05, [-128, -105, 105, 128]);
      mosque(w * 0.62, 0.82, [-112, 112]);

      /* Galata tower */
      var gx = w * 0.84, gu = s;
      g.fillStyle = '#0b0716';
      g.fillRect(gx - 22 * gu, base - 140 * gu, 44 * gu, 140 * gu);
      g.fillRect(gx - 28 * gu, base - 148 * gu, 56 * gu, 10 * gu);
      g.fillRect(gx - 19 * gu, base - 172 * gu, 38 * gu, 26 * gu);
      g.beginPath(); g.moveTo(gx - 24 * gu, base - 172 * gu); g.lineTo(gx, base - 220 * gu); g.lineTo(gx + 24 * gu, base - 172 * gu); g.fill();
      g.fillRect(0, base - 8, w, 8);

      /* lit windows */
      for (var i = 0; i < w / 6; i++) {
        g.fillStyle = 'rgba(255,' + (190 + r() * 50 | 0) + ',130,' + (0.35 + r() * 0.65) + ')';
        g.fillRect(r() * w, base - 9 - r() * r() * 40 * s, 2, 2.5);
      }
      g.fillStyle = 'rgba(255,214,150,.95)';
      for (i = -2; i <= 2; i++) g.fillRect(gx + i * 7 * gu - 1.5, base - 165 * gu, 3, 7 * gu);
      return { canvas: c, h: ch };
    }

    function resize() {
      v = fit(canvas);
      horizon = Math.round(v.h * (v.w < 720 ? 0.77 : 0.76));
      city = buildCity(v.w, v.h, v.dpr);
      var r = rng(11);
      stars = [];
      for (var i = 0; i < v.w / 6; i++) stars.push({ x: r() * v.w, y: r() * horizon * 0.8, s: r() * 1.4 + 0.3, p: r() * TAU });
    }

    function release(x, y) {
      lanterns.push({ x: x, y: y, born: performance.now() / 1000, p: Math.random() * TAU, s: 0.8 + Math.random() * 0.5 });
      if (lanterns.length > 26) lanterns.shift();
    }

    function drawLantern(g, x, y, s, alpha) {
      var glow = g.createRadialGradient(x, y, 0, x, y, 46 * s);
      glow.addColorStop(0, 'rgba(255,170,90,' + 0.55 * alpha + ')');
      glow.addColorStop(1, 'rgba(255,170,90,0)');
      g.fillStyle = glow;
      g.fillRect(x - 46 * s, y - 46 * s, 92 * s, 92 * s);
      g.globalAlpha = alpha;
      var body = g.createLinearGradient(x, y - 14 * s, x, y + 14 * s);
      body.addColorStop(0, '#ff8a5c'); body.addColorStop(1, '#ffe3a8');
      g.fillStyle = body;
      g.beginPath();
      g.moveTo(x - 8 * s, y - 13 * s);
      g.quadraticCurveTo(x, y - 17 * s, x + 8 * s, y - 13 * s);
      g.lineTo(x + 6 * s, y + 11 * s);
      g.lineTo(x - 6 * s, y + 11 * s);
      g.fill();
      g.globalAlpha = 1;
    }

    var auto = 1.5;
    function frame(t) {
      var g = v.ctx, w = v.w, h = v.h, i;
      var sky = g.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#05060e'); sky.addColorStop(0.42, '#121642');
      sky.addColorStop(0.68, '#3c2257'); sky.addColorStop(0.86, '#a8486a'); sky.addColorStop(1, '#ffa670');
      g.fillStyle = sky; g.fillRect(0, 0, w, horizon);

      for (i = 0; i < stars.length; i++) {
        var st = stars[i];
        g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + st.p));
        g.fillStyle = '#fff';
        g.fillRect(st.x + (pointer.x - 0.5) * -st.s * 8, st.y, st.s, st.s);
      }
      g.globalAlpha = 1;

      if (!shooting && Math.random() < 0.004) shooting = { x: w * (0.3 + Math.random() * 0.7), y: h * Math.random() * 0.25, age: 0 };
      if (shooting) {
        shooting.age += 0.016;
        var sx = shooting.x - shooting.age * 520, sy = shooting.y + shooting.age * 210;
        var tail = g.createLinearGradient(sx, sy, sx + 90, sy - 36);
        tail.addColorStop(0, 'rgba(255,240,220,' + Math.max(0, 1 - shooting.age) + ')'); tail.addColorStop(1, 'rgba(255,240,220,0)');
        g.strokeStyle = tail; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 90, sy - 36); g.stroke();
        if (shooting.age > 1) shooting = null;
      }

      /* moon */
      var mr = clamp(w * 0.035, 24, 52);
      var mx = w * (w < 720 ? 0.8 : 0.84) + (pointer.x - 0.5) * -18;
      var my = w < 720 ? h * 0.62 : h * 0.22 + (pointer.y - 0.5) * -10;
      var halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 6);
      halo.addColorStop(0, 'rgba(255,222,180,.34)'); halo.addColorStop(1, 'rgba(255,222,180,0)');
      g.fillStyle = halo; g.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
      var disc = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 0, mx, my, mr);
      disc.addColorStop(0, '#fffaf0'); disc.addColorStop(1, '#f0d5a8');
      g.fillStyle = disc; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();

      g.drawImage(city.canvas, (pointer.x - 0.5) * -10, horizon - city.h, w + 10, city.h);

      /* bridge across the strait */
      var by = horizon - 16, b1 = w * 0.02, b2 = w * 0.17;
      g.strokeStyle = 'rgba(11,7,22,.95)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, by); g.lineTo(w * 0.2, by); g.stroke();
      g.fillStyle = '#0b0716';
      g.fillRect(b1, by - 62, 4, 78); g.fillRect(b2, by - 62, 4, 78);
      g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, by - 14); g.quadraticCurveTo(b1 / 2, by - 30, b1, by - 62);
      g.quadraticCurveTo((b1 + b2) / 2, by + 34, b2, by - 62); g.quadraticCurveTo(w * 0.19, by - 24, w * 0.21, by); g.stroke();
      for (i = 0; i <= 22; i++) {
        var u = i / 22, lx = b1 + (b2 - b1) * u;
        var ly = (1 - u) * (1 - u) * (by - 62) + 2 * (1 - u) * u * (by + 34) + u * u * (by - 62);
        g.fillStyle = 'hsla(' + (340 + 40 * Math.sin(t + i * 0.3)) + ',100%,72%,.95)';
        g.fillRect(lx, ly - 1, 2.4, 2.4);
      }

      /* water: mirrored sky and city, broken into moving strips */
      var water = g.createLinearGradient(0, horizon, 0, h);
      water.addColorStop(0, '#7c3a5c'); water.addColorStop(0.25, '#2a1a44'); water.addColorStop(1, '#06070f');
      g.fillStyle = water; g.fillRect(0, horizon, w, h - horizon);

      var depth = h - horizon, step = 3;
      g.globalAlpha = 0.55;
      for (var y = 0; y < depth; y += step) {
        var src = city.h - 1 - y * 1.25;
        if (src < 0) break;
        var wob = Math.sin(y * 0.19 + t * 1.8) * (1.5 + y * 0.09) + Math.sin(y * 0.07 - t * 1.1) * 3;
        g.drawImage(city.canvas, 0, src * v.dpr, city.canvas.width, step * v.dpr, wob - 8, horizon + y, w + 16, step);
      }
      g.globalAlpha = 1;

      var r = rng(5);
      for (i = 0; i < 90; i++) {
        var k = r(), gy = horizon + 3 + k * depth;
        var spread = 6 + k * mr * 1.9;
        var gx = mx + (r() - 0.5) * spread * 2 + Math.sin(t * 1.3 + i) * 6;
        g.fillStyle = 'rgba(255,218,170,' + Math.max(0, 0.75 * Math.sin(t * 2 + i * 1.7)) * (1 - k * 0.6) + ')';
        g.fillRect(gx - 6 - k * 10, gy, 12 + k * 20, 1.4);
      }
      for (i = 0; i < 46; i++) {
        var yy = horizon + 6 + Math.pow(r(), 1.3) * depth;
        var xx = (r() * w + t * (6 + r() * 14)) % (w + 120) - 60;
        g.fillStyle = 'rgba(255,190,190,' + (0.05 + 0.09 * Math.abs(Math.sin(t + i))) + ')';
        g.fillRect(xx, yy, 24 + r() * 60, 1);
      }

      /* ferry */
      var fx = ((t * 18 + w * 0.62) % (w + 260)) - 130, fy = horizon + depth * 0.3 + Math.sin(t * 1.6) * 1.5;
      g.fillStyle = '#080611';
      g.beginPath(); g.moveTo(fx - 52, fy); g.lineTo(fx + 56, fy); g.lineTo(fx + 44, fy + 14); g.lineTo(fx - 42, fy + 14); g.fill();
      g.fillRect(fx - 34, fy - 13, 66, 13); g.fillRect(fx - 20, fy - 22, 36, 9); g.fillRect(fx - 4, fy - 34, 9, 12);
      g.fillStyle = '#ffd394';
      for (i = 0; i < 8; i++) g.fillRect(fx - 29 + i * 8, fy - 9, 4, 4);
      g.fillStyle = 'rgba(255,211,148,.25)';
      for (i = 0; i < 6; i++) g.fillRect(fx - 30 + i * 10 + Math.sin(t * 3 + i) * 3, fy + 18 + i * 3, 14, 1.5);

      /* gulls */
      g.strokeStyle = 'rgba(255,240,230,.75)'; g.lineWidth = 1.4; g.lineCap = 'round';
      for (i = 0; i < 6; i++) {
        var bx = (w * 0.16 * i + t * (14 + i * 3)) % (w + 80) - 40;
        var byy = horizon - city.h - 20 - (i % 3) * 26 + Math.sin(t * 0.9 + i) * 10;
        var flap = Math.sin(t * 5 + i * 2) * 4;
        g.beginPath(); g.moveTo(bx - 8, byy + flap); g.quadraticCurveTo(bx - 3, byy - 4, bx, byy);
        g.quadraticCurveTo(bx + 3, byy - 4, bx + 8, byy + flap); g.stroke();
      }

      /* lanterns */
      auto -= 0.016;
      if (auto <= 0 && !reduceMotion) { release(w * (0.08 + Math.random() * 0.84), horizon - 20); auto = 3.5 + Math.random() * 3; }
      var now = performance.now() / 1000;
      lanterns = lanterns.filter(function (l) {
        var age = now - l.born;
        var y2 = l.y - age * 26 - age * age * 0.5;
        var x2 = l.x + Math.sin(age * 0.7 + l.p) * 22 + age * 4;
        var alpha = clamp(age * 2, 0, 1) * clamp((y2 + 40) / 160, 0, 1);
        if (y2 < -60) return false;
        var far = clamp(1 - age / 40, 0.45, 1);
        drawLantern(g, x2, y2, l.s * far, alpha);
        var ry = horizon + Math.max(0, horizon - y2) * 0.35;
        if (ry < h) {
          g.fillStyle = 'rgba(255,170,90,' + 0.28 * alpha + ')';
          for (var n = 0; n < 4; n++) g.fillRect(x2 - 8 + Math.sin(t * 3 + n) * 5, ry + n * 5, 16 - n * 2, 1.6);
        }
        return true;
      });

      ripples = ripples.filter(function (p) {
        p.a += 0.016;
        g.strokeStyle = 'rgba(255,225,200,' + Math.max(0, 0.6 - p.a * 0.4) + ')';
        g.lineWidth = 1.2;
        for (var n = 0; n < 3; n++) {
          var rad = (p.a - n * 0.18) * 90;
          if (rad > 0) { g.beginPath(); g.ellipse(p.x, p.y, rad, rad * 0.26, 0, 0, TAU); g.stroke(); }
        }
        return p.a < 1.5;
      });
    }

    resize();
    var start = whileVisible(canvas, frame);
    window.addEventListener('resize', function () { resize(); start(); });
    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = (e.clientY - r.top) / r.height;
    });
    canvas.addEventListener('pointerdown', function (e) {
      var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (y > horizon) ripples.push({ x: x, y: y, a: 0 });
      else release(x, y);
      var hint = $('.sea-hint');
      if (hint) { hint.style.transition = 'opacity 1s'; hint.style.opacity = '0'; }
    });
  }

  /* ═════════ journey globe ═════════ */
  /* coarse coastlines [lon, lat]; only used to scatter land dots */
  var LAND = [
    [[-9,37],[-9,43],[-1,44],[-5,48],[2,51],[8,54],[8,57],[11,56],[10,59],[5,59],[5,62],[14,68],[25,71],[40,67],[55,69],[70,73],[105,77],[140,73],[170,69],[180,66],[163,60],[157,51],[156,57],[142,54],[140,46],[130,42],[129,35],[126,35],[125,40],[118,39],[122,31],[120,26],[110,20],[106,20],[109,12],[105,9],[100,13],[101,3],[104,1],[98,8],[97,16],[91,22],[87,21],[80,15],[77,8],[73,18],[68,23],[62,25],[57,26],[51,28],[48,30],[52,24],[56,26],[60,22],[55,17],[43,13],[39,21],[35,28],[34,31],[36,36],[31,37],[27,37],[26,40],[29,41],[34,42],[41,41],[37,45],[39,47],[33,45],[30,46],[28,44],[28,41],[23,40],[24,38],[22,37],[19,42],[13,45],[18,40],[16,38],[12,42],[9,44],[3,43],[0,39],[-2,37],[-6,36]],
    [[-17,15],[-17,21],[-10,30],[-6,36],[10,37],[11,33],[19,30],[32,31],[34,28],[37,21],[43,12],[51,12],[48,5],[40,-3],[40,-15],[35,-24],[27,-34],[18,-35],[12,-17],[13,-6],[9,4],[-8,4],[-13,9]],
    [[113,-22],[114,-34],[118,-35],[129,-32],[138,-35],[146,-39],[150,-37],[153,-28],[142,-11],[142,-17],[136,-12],[130,-12],[122,-18]],
    [[-5,50],[1,51],[-2,56],[-5,58]], [[130,31],[141,36],[142,43],[136,37],[131,34]],
    [[44,-25],[50,-16],[49,-12],[44,-16]],
    [[95,6],[106,-3],[106,-6],[102,-4]], [[105,-6],[115,-7],[115,-9],[106,-7]],
    [[109,1],[117,7],[119,1],[116,-4],[110,-3]],
    [[119,-5.5],[120.5,-5.5],[120.5,-3],[123,-5],[122,-2],[124,0.5],[125,1.6],[120,1],[119,-2]],
    [[131,-1],[141,-2.6],[150,-10],[143,-9],[138,-8],[134,-4]], [[120,18],[122,18],[126,7],[122,7]]
  ];
  var HOLES = [[[47,45],[53,47],[54,42],[50,37],[49,41]]];

  function inside(lon, lat, poly) {
    var hit = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > lat) !== (b[1] > lat) && lon < (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function vec(lon, lat) {
    var a = lon * Math.PI / 180, b = lat * Math.PI / 180;
    return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
  }

  function journey() {
    var section = $('#journey');
    if (!section) return;
    var canvas = $('canvas', section), v, dots = [], progress = 0;
    var MAK = vec(119.43, -5.15), IST = vec(28.98, 41.01);

    for (var lat = -44; lat <= 76; lat += 1.7) {
      var stepLon = 1.7 / Math.max(0.3, Math.cos(lat * Math.PI / 180));
      for (var lon = -20; lon <= 180; lon += stepLon) {
        var on = LAND.some(function (p) { return inside(lon, lat, p); }) && !HOLES.some(function (p) { return inside(lon, lat, p); });
        if (on) dots.push(vec(lon, lat));
      }
    }

    var omega = Math.acos(MAK[0] * IST[0] + MAK[1] * IST[1] + MAK[2] * IST[2]);
    function along(u) {
      var a = Math.sin((1 - u) * omega) / Math.sin(omega), b = Math.sin(u * omega) / Math.sin(omega);
      var lift = 1 + Math.sin(u * Math.PI) * 0.16;
      return [(a * MAK[0] + b * IST[0]) * lift, (a * MAK[1] + b * IST[1]) * lift, (a * MAK[2] + b * IST[2]) * lift];
    }

    function frame(t) {
      var g = v.ctx, w = v.w, h = v.h, narrow = w < 860;
      var u = ease(clamp(progress * 1.12 - 0.04, 0, 1));
      var centerLon = (112 + (38 - 112) * u) * Math.PI / 180;
      var centerLat = (6 + (30 - 6) * u) * Math.PI / 180;
      var R = Math.min(w * (narrow ? 0.62 : 0.34), h * 0.46) * (1 + 0.16 * Math.sin(u * Math.PI) * -1 + u * 0.1);
      var cx = w * (narrow ? 0.5 : 0.62), cy = h * (narrow ? 0.5 : 0.52);
      var cl = Math.cos(centerLon), sl = Math.sin(centerLon), ct = Math.cos(centerLat), stl = Math.sin(centerLat);
      function project(p) {
        var x = p[0] * cl - p[2] * sl, z = p[0] * sl + p[2] * cl;
        var y = p[1] * ct - z * stl, z2 = p[1] * stl + z * ct;
        return [cx + x * R, cy - y * R, z2];
      }

      g.clearRect(0, 0, w, h);
      var atm = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
      atm.addColorStop(0, 'rgba(120,130,255,.28)'); atm.addColorStop(1, 'rgba(120,130,255,0)');
      g.fillStyle = atm; g.beginPath(); g.arc(cx, cy, R * 1.45, 0, TAU); g.fill();
      var ball = g.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.1, cx, cy, R);
      ball.addColorStop(0, '#1d2255'); ball.addColorStop(1, '#090a1c');
      g.fillStyle = ball; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();

      var size = Math.max(1.4, R * 0.0085);
      for (var i = 0; i < dots.length; i++) {
        var p = project(dots[i]);
        if (p[2] <= 0) continue;
        g.fillStyle = 'rgba(' + (190 + 65 * p[2] | 0) + ',' + (170 + 40 * p[2] | 0) + ',220,' + (0.18 + p[2] * 0.68) + ')';
        g.fillRect(p[0] - size / 2, p[1] - size / 2, size, size);
      }

      /* route: dashed ahead, bright behind */
      function path(from, to, style, width, dash) {
        g.strokeStyle = style; g.lineWidth = width; g.setLineDash(dash || []);
        g.beginPath();
        var started = false;
        for (var k = 0; k <= 80; k++) {
          var q = project(along(from + (to - from) * k / 80));
          if (q[2] < -0.1) { started = false; continue; }
          if (started) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
          started = true;
        }
        g.stroke(); g.setLineDash([]);
      }
      path(0, 1, 'rgba(255,210,168,.35)', 1.2, [3, 7]);
      if (u > 0.001) {
        g.shadowColor = '#ff8f7d'; g.shadowBlur = 18;
        path(0, u, '#ffc79a', 2.6);
        g.shadowBlur = 0;
      }

      function city(point, name, color) {
        var q = project(point);
        if (q[2] <= 0) return;
        var pulse = (t * 0.6) % 1;
        g.strokeStyle = 'rgba(255,200,170,' + (1 - pulse) + ')'; g.lineWidth = 1.4;
        g.beginPath(); g.arc(q[0], q[1], 4 + pulse * 22, 0, TAU); g.stroke();
        g.fillStyle = color; g.beginPath(); g.arc(q[0], q[1], 5, 0, TAU); g.fill();
        g.font = 'italic 400 19px Fraunces, Georgia, serif'; g.fillStyle = '#f3e9dc'; g.textAlign = 'center';
        g.fillText(name, q[0], q[1] + 28);
      }
      city(MAK, 'Makassar', '#ff6f7d');
      city(IST, lang() === 'tr' ? 'İstanbul' : 'Istanbul', '#ffd2a8');

      var here = project(along(u)), next = project(along(Math.min(1, u + 0.012)));
      if (u >= 0.988) next = [2 * here[0] - project(along(u - 0.012))[0], 2 * here[1] - project(along(u - 0.012))[1]];
      g.save();
      g.translate(here[0], here[1]);
      g.rotate(Math.atan2(next[1] - here[1], next[0] - here[0]));
      g.fillStyle = '#fff'; g.shadowColor = '#ffab76'; g.shadowBlur = 22;
      g.beginPath();
      g.moveTo(16, 0); g.lineTo(2, -3); g.lineTo(-6, -14); g.lineTo(-10, -14); g.lineTo(-6, -3); g.lineTo(-13, -2);
      g.lineTo(-17, -7); g.lineTo(-19, -7); g.lineTo(-17, 0); g.lineTo(-19, 7); g.lineTo(-17, 7); g.lineTo(-13, 2);
      g.lineTo(-6, 3); g.lineTo(-10, 14); g.lineTo(-6, 14); g.lineTo(2, 3);
      g.closePath(); g.fill();
      g.restore();

      var total = window.ISTANBUL_PALU_KM || 10421;
      $('#journeyKm').textContent = Math.round(total * (1 - u)).toLocaleString(lang() === 'en' ? 'en-GB' : lang() + '-' + lang().toUpperCase());
      $('#journeyNote').textContent = T().notes[u > 0.985 ? 3 : u > 0.6 ? 2 : u > 0.12 ? 1 : 0];
    }

    function read() {
      var r = section.getBoundingClientRect();
      progress = reduceMotion ? 1 : clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    }
    function resize() { v = fit(canvas); read(); }
    resize();
    var start = whileVisible(section, frame);
    window.addEventListener('scroll', function () { read(); start(); }, { passive: true });
    window.addEventListener('resize', function () { resize(); start(); });
    document.addEventListener('langchange', start);
  }

  /* ═════════ places: vertical scroll drives sideways movement ═════════ */
  function gallery() {
    var sec = $('#rota'), rail = $('#places');
    if (!sec || !rail || reduceMotion) return;
    var travel = 0;
    function measure() {
      travel = Math.max(0, rail.scrollWidth - document.documentElement.clientWidth);
      sec.style.height = (window.innerHeight + travel) + 'px';
      move();
    }
    function move() {
      var p = clamp(-sec.getBoundingClientRect().top / Math.max(1, travel), 0, 1);
      rail.style.transform = 'translate3d(' + (-p * travel) + 'px,0,0)';
    }
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    document.addEventListener('langchange', measure);
    /* keyboard focus must be able to reach off-screen cards */
    rail.addEventListener('focusin', function (e) {
      var card = e.target.closest('.place-card');
      if (!card || !travel) return;
      var p = clamp((card.offsetLeft - 60) / travel, 0, 1);
      sec.querySelector('.gallery-stick').scrollLeft = 0;
      window.scrollTo(0, sec.offsetTop + p * travel);
    });
    measure();
  }

  /* ═════════ one day: the dial follows the step being read ═════════ */
  function day() {
    var steps = Array.prototype.slice.call(document.querySelectorAll('.day-step'));
    var sec = $('#gun'), clock = $('#dayClock'), orb = $('#dayOrb');
    if (!steps.length || !sec) return;
    var SKY = ['#2c2f66', '#1f4a78', '#24578a', '#6b3358', '#3a1f57', '#0d1030'];
    var ORB = ['#ffcf9a', '#fff0b8', '#fff6d0', '#ff9d6b', '#ffd9c0', '#dfe6ff'];
    var current = -1;
    function update() {
      var mid = window.innerHeight * 0.55, best = 0, dist = Infinity;
      steps.forEach(function (s, i) {
        var r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height * 0.3 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      if (best === current) return;
      current = best;
      steps.forEach(function (s, i) { s.classList.toggle('on', i === best); });
      var time = $('.day-time', steps[best]);
      if (time) clock.textContent = time.textContent;
      sec.style.setProperty('--day', SKY[best] || SKY[0]);
      var a = Math.PI * (1 - (best + 0.5) / steps.length);
      orb.style.transform = 'translate(' + (200 + Math.cos(a) * 180) + 'px,' + (200 - Math.sin(a) * 180) + 'px)';
      orb.querySelector('circle').setAttribute('fill', ORB[best] || ORB[0]);
    }
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('langchange', function () { current = -1; update(); });
    update();
  }

  /* ═════════ promise: words light up while scrolling ═════════ */
  function promise() {
    var q = $('.promise blockquote');
    if (!q) return;
    var words = [];
    function split() {
      var text = q.textContent.trim();
      if (!text) return;
      q.textContent = '';
      words = text.split(/\s+/).map(function (w) {
        var s = document.createElement('span');
        s.className = 'wd' + (reduceMotion ? ' on' : '');
        s.textContent = w;
        q.appendChild(s);
        q.appendChild(document.createTextNode(' '));
        return s;
      });
      light();
    }
    function light() {
      var r = q.getBoundingClientRect(), h = window.innerHeight;
      var p = clamp((h * 0.85 - r.top) / (h * 0.45), 0, 1);
      words.forEach(function (w, i) { w.classList.toggle('on', reduceMotion || i < p * words.length); });
    }
    window.addEventListener('scroll', light, { passive: true });
    document.addEventListener('langchange', function () { setTimeout(split, 0); });
    split();
  }

  /* ═════════ localized texts and hero title ═════════ */
  function texts() {
    var t = T();
    document.querySelectorAll('[data-home]').forEach(function (el) { el.textContent = t[el.getAttribute('data-home')]; });
    var title = $('.sea-title');
    if (!title) return;
    var i = 0;
    title.setAttribute('aria-label', t.title);
    title.innerHTML = t.title.split(' ').map(function (word) {
      return '<span class="w" aria-hidden="true">' + Array.from(word).map(function (ch) {
        return '<span class="ch" style="--i:' + (i++) + '">' + ch + '</span>';
      }).join('') + '</span>';
    }).join(' ');
  }

  document.addEventListener('langchange', texts);
  texts();
  hero();
  journey();
  /* after i18n has filled in the texts */
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { texts(); gallery(); day(); promise(); }, 0);
  });
})();
