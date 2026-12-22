/* yuva-art.js — all vector drawing for "Rumah Kita". Exposes window.YuvaArt. */
(function () {
  'use strict';
  var PI = Math.PI, TAU = PI * 2;
  var W = 3900, FLOOR = 600;
  var ROOMS = [
    { id: 'bed', x: 0, w: 640 },
    { id: 'nursery', x: 640, w: 720 },
    { id: 'living', x: 1360, w: 840 },
    { id: 'kitchen', x: 2200, w: 700 },
    { id: 'balcony', x: 2900, w: 1000 }
  ];

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function box(c, x, y, w, h, r, fill) { c.fillStyle = fill; rr(c, x, y, w, h, r); c.fill(); }
  function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fill(); }
  function oval(c, x, y, rx, ry, fill, rot) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); c.fill(); }
  function line(c, pts, col, w) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  }
  function poly(c, pts, fill) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fill();
  }
  function grad(c, x0, y0, x1, y1, stops) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function glow(c, x, y, r, col) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,200,140,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function heart(c, x, y, s, fill) {
    c.fillStyle = fill; c.beginPath();
    c.moveTo(x, y + s * 0.7);
    c.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.6, y - s, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.3, y - s * 0.1, x, y + s * 0.7);
    c.fill();
  }

  /* ───── sky and Bosphorus ───── */
  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var r = Math.round((x >> 16) + ((y >> 16) - (x >> 16)) * t);
    var g = Math.round(((x >> 8) & 255) + (((y >> 8) & 255) - ((x >> 8) & 255)) * t);
    var bl = Math.round((x & 255) + ((y & 255) - (x & 255)) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  /* day: 0..1, 0 = dawn, .25 noon, .5 dusk, .75 midnight */
  var SKY = [
    [0, '#6f73b8', '#ffc4a0'], [0.12, '#7fb4e8', '#dff0ff'], [0.3, '#6aa8e6', '#cfe9ff'],
    [0.47, '#5b4f9a', '#ff9d78'], [0.6, '#151a46', '#5a3d78'], [0.75, '#080a22', '#1f2352'],
    [0.9, '#171a48', '#6a4a82'], [1, '#6f73b8', '#ffc4a0']
  ];
  function skyAt(d) {
    for (var i = 1; i < SKY.length; i++) if (d <= SKY[i][0]) {
      var a = SKY[i - 1], b = SKY[i], t = (d - a[0]) / (b[0] - a[0]);
      return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
    }
    return [SKY[0][1], SKY[0][2]];
  }
  function night(d) {
    if (d < 0.45) return 0;
    if (d < 0.6) return (d - 0.45) / 0.15;
    if (d < 0.88) return 1;
    return Math.max(0, 1 - (d - 0.88) / 0.12);
  }
  /* draws a view into rect x,y,w,h */
  function view(c, x, y, w, h, t, day, weather) {
    var cols = skyAt(day), n = night(day), sea = y + h * 0.66, i;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = grad(c, 0, y, 0, sea, cols); c.fillRect(x, y, w, h);
    if (n > 0.2) for (i = 0; i < 40; i++) {
      c.globalAlpha = n * (0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + i)));
      circ(c, x + ((i * 137.5) % w), y + ((i * 61.3) % (h * 0.42)), i % 7 ? 1.1 : 2, '#fff');
    }
    c.globalAlpha = 1;
    var sunT = day < 0.55 ? day / 0.55 : (day - 0.55) / 0.45;
    var sx = x + w * (0.1 + 0.8 * sunT), sy = sea - Math.sin(sunT * PI) * h * 0.5 - 8;
    if (day < 0.55) { glow(c, sx, sy, 90, 'rgba(255,220,150,.8)'); circ(c, sx, sy, 20, '#ffe2a8'); }
    else { glow(c, sx, sy, 70, 'rgba(230,230,255,.35)'); circ(c, sx, sy, 17, '#f6efdc'); circ(c, sx + 7, sy - 4, 14, skyAt(day)[0]); }
    var cloudy = weather !== 'clear';
    for (i = 0; i < (cloudy ? 9 : 4); i++) {
      var cx = x + ((i * 233 + t * (6 + i)) % (w + 200)) - 100, cy = y + 30 + (i * 47) % (h * 0.28);
      c.globalAlpha = cloudy ? 0.7 : 0.45;
      var cc = mix(cloudy ? '#aab0c8' : '#ffffff', '#3a3c66', n);
      oval(c, cx, cy, 52, 14, cc); oval(c, cx - 22, cy - 9, 24, 17, cc); oval(c, cx + 14, cy - 12, 28, 21, cc);
    }
    c.globalAlpha = 1;
    /* far shore */
    var far = mix(mix('#8d86b4', cols[1], 0.25), '#1a1636', n);
    c.fillStyle = far; c.beginPath(); c.moveTo(x, sea);
    for (i = 0; i <= 20; i++) c.lineTo(x + w * i / 20, sea - 30 - 18 * Math.sin(i * 1.3) - 8 * Math.sin(i * 2.9));
    c.lineTo(x + w, sea); c.fill();
    /* suspension bridge */
    var bx = x + w * 0.56, bw = w * 0.44, by = sea - 24, br = mix('#5f5688', '#231d46', n);
    line(c, [bx, by, bx + bw, by], br, 4);
    [0.24, 0.78].forEach(function (p) { line(c, [bx + bw * p, sea, bx + bw * p, by - 74], br, 5); });
    c.strokeStyle = br; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(bx, by - 8); c.quadraticCurveTo(bx + bw * 0.14, by - 14, bx + bw * 0.24, by - 72);
    c.quadraticCurveTo(bx + bw * 0.51, by + 30, bx + bw * 0.78, by - 72);
    c.quadraticCurveTo(bx + bw * 0.88, by - 14, bx + bw, by - 8); c.stroke();
    for (i = 1; i < 12; i++) { var lp = bx + bw * (0.24 + 0.54 * i / 12); circ(c, lp, by - 3, 1.6 + n, n > 0.3 ? '#ff9fc4' : br); }
    /* old city: domes and minarets, Galata */
    var near = mix('#584a78', '#100d28', n);
    var mx = x + w * 0.1;
    c.fillStyle = near; c.fillRect(mx - 20, sea - 34, 190, 36);
    oval(c, mx + 75, sea - 34, 44, 38, near); oval(c, mx + 30, sea - 30, 24, 21, near); oval(c, mx + 120, sea - 30, 24, 21, near);
    [mx - 4, mx + 154, mx + 176].forEach(function (p, k) {
      var hh = 118 - k * 10; c.fillStyle = near; c.fillRect(p - 3, sea - hh, 6, hh);
      poly(c, [p - 5, sea - hh, p + 5, sea - hh, p, sea - hh - 20], near); c.fillRect(p - 7, sea - hh * 0.68, 14, 4);
    });
    var gx = x + w * 0.4;
    c.fillStyle = near; c.fillRect(gx - 19, sea - 96, 38, 98); c.fillRect(gx - 23, sea - 104, 46, 10);
    c.fillRect(gx - 16, sea - 122, 32, 18); poly(c, [gx - 21, sea - 122, gx + 21, sea - 122, gx, sea - 160], near);
    for (i = 0; i < 34; i++) {
      var hx = x + (i * 97) % w, hh2 = 10 + (i * 13) % 22;
      c.fillStyle = near; c.fillRect(hx, sea - hh2, 22, hh2 + 1);
      if (n > 0.25 && i % 3) { c.fillStyle = '#ffd68a'; c.globalAlpha = n; c.fillRect(hx + 5, sea - hh2 + 4, 4, 5); c.fillRect(hx + 13, sea - hh2 + 4, 4, 5); c.globalAlpha = 1; }
    }
    /* sea */
    c.fillStyle = grad(c, 0, sea, 0, y + h, [mix(cols[1], '#2a5680', 0.55), mix('#1f4266', '#070a20', n)]);
    c.fillRect(x, sea, w, y + h - sea);
    for (i = 0; i < 46; i++) {
      var ry = sea + 6 + (i * 29) % Math.max(10, h * 0.33), rx = x + ((i * 173 + Math.sin(t * 0.7 + i) * 18) % w);
      c.globalAlpha = 0.18 + 0.14 * Math.sin(t * 2 + i);
      line(c, [rx, ry, rx + 10 + (i % 4) * 7, ry], i % 5 ? '#dfeaff' : '#ffd9a8', 2);
    }
    c.globalAlpha = 1;
    /* ferry */
    var fx = x + ((t * 14) % (w + 260)) - 130, fy = sea + 26 + Math.sin(t * 1.4) * 1.5;
    poly(c, [fx - 62, fy, fx + 66, fy, fx + 48, fy + 18, fx - 52, fy + 18], mix('#f2ede4', '#565a80', n));
    c.fillStyle = '#c1443f'; c.fillRect(fx - 56, fy + 12, 112, 4);
    box(c, fx - 40, fy - 18, 80, 18, 4, mix('#f7f3ea', '#4c5078', n));
    for (i = 0; i < 7; i++) { c.fillStyle = n > 0.3 ? '#ffd68a' : '#4a5a80'; c.fillRect(fx - 33 + i * 10, fy - 13, 5, 7); }
    box(c, fx - 8, fy - 36, 16, 18, 3, '#e2a33d'); c.fillStyle = '#26223c'; c.fillRect(fx - 8, fy - 36, 16, 5);
    /* gulls */
    c.strokeStyle = mix('#ffffff', '#9a9ac0', n); c.lineWidth = 2.4; c.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      var ux = x + ((i * 310 + t * (24 + i * 7)) % (w + 80)) - 40, uy = y + h * 0.2 + i * 26 + Math.sin(t + i) * 10, f = Math.sin(t * 6 + i * 2) * 5;
      c.beginPath(); c.moveTo(ux - 11, uy + f); c.quadraticCurveTo(ux - 5, uy - 5, ux, uy + 1); c.quadraticCurveTo(ux + 5, uy - 5, ux + 11, uy + f); c.stroke();
    }
    if (weather === 'rain') {
      c.globalAlpha = 0.4;
      for (i = 0; i < 90; i++) {
        var px = x + ((i * 83 + t * 60) % w), py = y + ((i * 131 + t * 520) % h);
        line(c, [px, py, px - 4, py + 14], '#dbe8ff', 1.4);
      }
      c.globalAlpha = 1;
    }
    c.restore();
  }

  /* ───── people ───── */
  var SKIN = { her: '#d9a178', him: '#efbf9b' };
  var OUTFITS = {
    her: [
      { top: '#e96f83', bot: '#5a4a86', trim: '#ffd9a8', kind: 'plain' },
      { top: '#2f7d79', bot: '#3a2b52', trim: '#f2c46d', kind: 'batik' },
      { top: '#f6efe4', bot: '#b9405a', trim: '#c9384f', kind: 'nakis' },
      { top: '#8e6bc2', bot: '#2e3560', trim: '#ffe3a3', kind: 'plain' }
    ],
    him: [
      { top: '#3f78a8', bot: '#2c2a48', trim: '#ffd9a8', kind: 'plain' },
      { top: '#7a4a2b', bot: '#2a2338', trim: '#e9c079', kind: 'batik' },
      { top: '#f3eee6', bot: '#31415f', trim: '#2a6f9e', kind: 'nakis' },
      { top: '#3e8b62', bot: '#33293f', trim: '#ffe3a3', kind: 'plain' }
    ]
  };
  function face(c, t, mood, seed) {
    var blink = ((t + seed) % 4.2) < 0.13;
    if (mood === 'sleep' || blink || mood === 'joy') {
      [-12, 14].forEach(function (ex) {
        c.strokeStyle = '#3a2030'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath();
        if (mood === 'joy') c.arc(ex, 2, 6, PI * 1.1, PI * 1.9); else c.arc(ex, -3, 6, PI * 0.15, PI * 0.85);
        c.stroke();
      });
    } else {
      [-12, 14].forEach(function (ex) { oval(c, ex, -2, 4.4, 5.8, '#2e1a2a'); circ(c, ex + 1.6, -4.4, 1.9, '#fff'); });
    }
    c.globalAlpha = 0.45; oval(c, -22, 12, 8, 5, '#ff7d86'); oval(c, 24, 12, 8, 5, '#ff7d86'); c.globalAlpha = 1;
    c.strokeStyle = '#8a3344'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
    if (mood === 'kiss') c.arc(8, 15, 3, 0, TAU);
    else if (mood === 'sleep') c.arc(3, 13, 4, 0.2 * PI, 0.8 * PI);
    else c.arc(3, 10, 9, 0.18 * PI, 0.82 * PI);
    c.stroke();
  }
  /* feet at 0,0. o: {who, outfit, hair, dir, t, walk, pose, mood, hold} */
  function person(c, o) {
    var her = o.who === 'her', skin = SKIN[o.who], of = OUTFITS[o.who][o.outfit || 0];
    var t = o.t || 0, pose = o.pose || 'stand', walk = o.walk ? Math.sin(t * 9) : 0, seed = her ? 0 : 1.7;
    var sit = pose === 'sit', breathe = Math.sin(t * 2.2 + seed) * 1.6;
    var hip = sit ? -62 : -84 - Math.abs(walk) * 4, sh = hip - 66 + breathe, hy = sh - 40;
    var hairC = her ? '#2a1420' : '#3a2318', style = her ? (o.hair || 0) : 0;
    c.save(); c.scale(o.dir || 1, 1);
    /* back hair */
    if (her && style === 0) {
      c.fillStyle = hairC; c.beginPath(); c.moveTo(-38, hy - 6);
      c.bezierCurveTo(-58, hy + 56, -48 + walk * 5, hy + 96, -24, hy + 88);
      c.lineTo(20, hy + 60); c.lineTo(34, hy); c.fill();
    }
    /* legs */
    var legC = of.bot;
    if (sit) {
      line(c, [-10, hip, 26, hip + 6, 30, -8], legC, 20); line(c, [8, hip, 44, hip + 8, 48, -8], legC, 20);
      oval(c, 37, -6, 15, 8, '#f6e9da'); oval(c, 55, -6, 15, 8, '#f6e9da');
    } else {
      line(c, [-11, hip, -13 + walk * 22, -46, -13 + walk * 30, -8], legC, 20);
      line(c, [11, hip, 13 - walk * 22, -46, 13 - walk * 30, -8], legC, 20);
      oval(c, -8 + walk * 30, -6, 16, 8, '#f6e9da'); oval(c, 18 - walk * 30, -6, 16, 8, '#f6e9da');
    }
    /* arm positions: [elbowX, elbowY, handX, handY] relative to shoulders */
    var back = [-30 - walk * 12, 34, -28 - walk * 24, 66], front = [30 + walk * 12, 34, 30 + walk * 24, 66];
    if (pose === 'reach') { front = [36, 24, 66, 26]; }
    else if (pose === 'pour') { front = [34, 28, 62, 12 + Math.sin(t * 5) * 2]; }
    else if (pose === 'stir') { front = [34, 34, 58 + Math.cos(t * 7) * 9, 38 + Math.sin(t * 7) * 5]; }
    else if (pose === 'hug') { front = [40, 14, 68, 18]; back = [10, 30, 54, 30]; }
    else if (pose === 'hold') { front = [30, 34, 36, 22]; back = [-8, 36, 22, 30]; }
    else if (pose === 'wave') { front = [38, 0, 50 + Math.sin(t * 9) * 9, -34]; }
    else if (pose === 'cheer') { front = [36, -8, 44, -46]; back = [-36, -8, -44, -46]; }
    else if (sit) { front = [26, 34, 34, 58]; back = [-22, 36, 6, 58]; }
    function arm(a, x0, dim) {
      line(c, [x0, sh + 8, x0 + a[0] * 0.8, sh + a[1]], dim ? mix(of.top, '#2a1430', 0.2) : of.top, 17);
      line(c, [x0 + a[0] * 0.8, sh + a[1], x0 + a[2], sh + a[3]], skin, 12);
      circ(c, x0 + a[2], sh + a[3], 8, skin);
    }
    arm(back, -12, true);
    /* torso */
    c.fillStyle = grad(c, -30, sh, 30, hip, [of.top, mix(of.top, '#3a1a3a', 0.22)]);
    c.beginPath(); c.moveTo(-25, sh + 4); c.quadraticCurveTo(0, sh - 8, 25, sh + 4);
    c.lineTo(her ? 34 : 29, hip + 8); c.quadraticCurveTo(0, hip + 16, her ? -34 : -29, hip + 8); c.closePath(); c.fill();
    if (of.kind === 'batik') {
      for (var i = 0; i < 9; i++) {
        var px = -18 + (i % 3) * 18, py = sh + 18 + Math.floor(i / 3) * 19;
        c.strokeStyle = of.trim; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 5.5, 0, TAU); c.stroke(); circ(c, px, py, 1.8, of.trim);
      }
    } else if (of.kind === 'nakis') {
      for (var j = -2; j <= 2; j++) poly(c, [j * 11, hip - 2, j * 11 + 5, hip + 4, j * 11, hip + 10, j * 11 - 5, hip + 4], of.trim);
      line(c, [-14, sh + 6, 0, sh + 24, 14, sh + 6], of.trim, 3);
    } else heart(c, 6, sh + 26, 8, of.trim);
    /* head */
    box(c, -8, sh - 14, 16, 18, 6, skin);
    if (her && style === 2) {
      c.fillStyle = of.trim === '#c9384f' ? '#c9384f' : mix(of.top, '#ffffff', 0.35);
      c.beginPath(); c.moveTo(-46, hy); c.bezierCurveTo(-44, hy - 62, 48, hy - 62, 48, hy);
      c.bezierCurveTo(50, hy + 34, 36, sh + 22, 6, sh + 26); c.bezierCurveTo(-30, sh + 22, -50, hy + 40, -46, hy); c.fill();
      oval(c, 2, hy + 4, 34, 36, skin);
      c.save(); c.translate(0, hy); face(c, t, o.mood, seed); c.restore();
    } else {
      circ(c, 0, hy, 41, skin);
      circ(c, -38, hy + 4, 7, skin);
      c.save(); c.translate(2, hy); face(c, t, o.mood, seed); c.restore();
      c.fillStyle = hairC; c.beginPath();
      if (her) {
        c.moveTo(-44, hy + 8); c.bezierCurveTo(-50, hy - 56, 40, hy - 62, 44, hy - 4);
        c.bezierCurveTo(30, hy - 14, 14, hy - 18, 6, hy - 30); c.bezierCurveTo(-4, hy - 14, -26, hy - 8, -34, hy + 14);
      } else {
        c.moveTo(-42, hy + 2); c.bezierCurveTo(-52, hy - 54, 22, hy - 68, 44, hy - 24);
        c.bezierCurveTo(48, hy - 14, 40, hy - 10, 38, hy - 12); c.bezierCurveTo(18, hy - 24, -20, hy - 26, -32, hy - 8); c.lineTo(-34, hy + 8);
      }
      c.fill();
      if (her && style === 1) circ(c, -14, hy - 48, 21, hairC);
      if (her) { /* melati flower in hair */
        for (var k = 0; k < 5; k++) oval(c, 30 + Math.cos(k * TAU / 5) * 6, hy - 30 + Math.sin(k * TAU / 5) * 6, 5, 5, '#fffdf4');
        circ(c, 30, hy - 30, 3.4, '#f2c46d');
      }
    }
    arm(front, 12, false);
    if (o.hold) { c.save(); c.translate(12 + front[2], sh + front[3]); item(c, o.hold, t); c.restore(); }
    c.restore();
  }

  function item(c, k, t) {
    if (k === 'can') { box(c, -4, -10, 30, 24, 7, '#5aa7a0'); line(c, [24, 2, 46, -10], '#5aa7a0', 7); line(c, [0, -10, 10, -22, 24, -10], '#3f807b', 4); }
    else if (k === 'glass') tulipGlass(c, 8, 6, 0.55, 0.85);
    else if (k === 'spoon') { line(c, [0, 0, 12, 26], '#c9974f', 6); oval(c, 14, 30, 7, 9, '#c9974f'); }
    else if (k === 'bottle') { box(c, -6, -18, 16, 30, 6, '#e9f4ff'); box(c, -4, -26, 12, 10, 4, '#ffb4a2'); box(c, -5, -4, 14, 14, 3, '#fff8e8'); }
    else if (k === 'simit') { c.strokeStyle = '#c9853c'; c.lineWidth = 9; c.beginPath(); c.arc(6, 0, 11, 0, TAU); c.stroke(); }
    else if (k === 'flowers') { [[-6, '#ff6f7d'], [6, '#ffd166'], [16, '#fffdf4']].forEach(function (f) { line(c, [4, 14, f[0], -14], '#4f8a55', 3); circ(c, f[0], -17, 8, f[1]); }); }
    else if (k === 'leash') line(c, [0, 0, 30, 34, 60, 50], '#b9405a', 3);
  }

  /* baby: stage 0 lying/bundle, 1 sitting, 2 toddler */
  function baby(c, o) {
    var t = o.t || 0, i = o.i || 0, st = o.stage || 0;
    var cloth = ['#ffb4a2', '#a8dadc', '#ffe08a'][i % 3], skin = ['#e8b18a', '#d9a178', '#efc09e'][i % 3];
    var bob = Math.sin(t * 3 + i * 2) * 1.5, mood = o.mood || 'calm', hy;
    c.save(); c.scale(o.dir || 1, 1);
    if (o.lying) {
      oval(c, 6, -20, 40, 22, cloth); line(c, [-6, -30, 36, -14], mix(cloth, '#ffffff', 0.45), 6);
      c.translate(-30, -30); hy = 0;
    } else if (st >= 2) {
      var w = o.walk ? Math.sin(t * 8) : 0;
      line(c, [-9, -30, -11 + w * 12, -6], cloth, 15); line(c, [9, -30, 11 - w * 12, -6], cloth, 15);
      box(c, -20, -70 + bob, 40, 44, 16, cloth);
      line(c, [-16, -60, -34, -44 + w * 6], skin, 10); line(c, [16, -60, 34, -44 - w * 6], skin, 10);
      hy = -92 + bob;
    } else {
      oval(c, -20, -8, 17, 10, cloth); oval(c, 20, -8, 17, 10, cloth);
      box(c, -22, -50 + bob, 44, 46, 18, cloth);
      var up = mood === 'joy' ? -16 : 8;
      line(c, [-18, -40, -34, -34 + up + Math.sin(t * 5) * 4], skin, 10); line(c, [18, -40, 34, -34 + up - Math.sin(t * 5) * 4], skin, 10);
      hy = -72 + bob;
    }
    circ(c, 0, hy, 30, skin);
    c.strokeStyle = '#3a2318'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(2, hy - 33, 7, 0.3, PI * 1.4); c.stroke();
    if (i === 1) { heart(c, -18, hy - 24, 8, '#ff6f9d'); }
    c.save(); c.translate(0, hy + 2); c.scale(0.68, 0.68); face(c, t, mood === 'calm' ? 'calm' : mood, i * 1.3); c.restore();
    c.restore();
  }

  function cat(c, o) {
    var t = o.t || 0, tail = Math.sin(t * 2.4) * 14, sleeping = o.mood === 'sleep', w = o.walk ? Math.sin(t * 10) : 0;
    var body = '#f0a35a', dk = '#c8763a';
    c.save(); c.scale(o.dir || 1, 1);
    c.strokeStyle = body; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-32, -22);
    c.quadraticCurveTo(-62, -28, -52 + tail * 0.4, -62 + Math.abs(tail) * 0.4); c.stroke();
    [-20, -6, 12, 24].forEach(function (x, k) { line(c, [x, -20, x + (k % 2 ? w : -w) * 7, -4], k % 2 ? body : dk, 10); });
    oval(c, -2, -26, 36, 22, body); line(c, [-16, -45, -12, -34], dk, 5); line(c, [-2, -48, 0, -36], dk, 5);
    var hx = 28, hy = sleeping ? -26 : -50;
    poly(c, [hx - 20, hy - 8, hx - 17, hy - 34, hx - 2, hy - 18], body); poly(c, [hx + 20, hy - 8, hx + 17, hy - 34, hx + 2, hy - 18], body);
    circ(c, hx, hy, 23, body);
    if (sleeping || o.mood === 'joy') [-8, 9].forEach(function (e) { c.strokeStyle = '#4a2418'; c.lineWidth = 2.6; c.beginPath(); c.arc(hx + e, hy - 3, 5, 0.15 * PI, 0.85 * PI); c.stroke(); });
    else [-8, 9].forEach(function (e) { oval(c, hx + e, hy - 2, 3.4, 5, '#2e1a14'); });
    circ(c, hx + 1, hy + 6, 3, '#e5707e');
    [-1, 1].forEach(function (s) { line(c, [hx + s * 8, hy + 8, hx + s * 30, hy + 4], '#fff1dc', 1.4); line(c, [hx + s * 8, hy + 11, hx + s * 29, hy + 14], '#fff1dc', 1.4); });
    circ(c, hx - 2, hy + 24, 5, '#2b7fb8'); circ(c, hx - 2, hy + 24, 2, '#fff');
    c.restore();
  }

  var DOGS = [
    { body: '#c99a6b', ear: '#8a5a36', belly: '#f2dfc2' },
    { body: '#f1e8d8', ear: '#b98b5c', belly: '#ffffff' },
    { body: '#4c4048', ear: '#2b222a', belly: '#d9b98f' }
  ];
  function dog(c, o) {
    var t = o.t || 0, d = DOGS[o.kind || 0], w = o.walk ? Math.sin(t * 11) : 0, wag = Math.sin(t * (o.mood === 'joy' ? 18 : 6)) * 12;
    c.save(); c.scale(o.dir || 1, 1);
    line(c, [-36, -40, -54, -62 + wag], d.body, 11);
    [-26, -10, 14, 28].forEach(function (x, k) { line(c, [x, -30, x + (k % 2 ? w : -w) * 11, -6], k % 2 ? d.body : d.ear, 13); });
    oval(c, 0, -36, 44, 26, d.body); oval(c, 8, -26, 28, 13, d.belly);
    var hx = 36, hy = -72 + (o.mood === 'sleep' ? 34 : Math.sin(t * 2) * 1.5);
    circ(c, hx, hy, 27, d.body); oval(c, hx + 17, hy + 8, 18, 13, d.belly);
    oval(c, hx - 21, hy + 2, 11, 23, d.ear, 0.35); oval(c, hx + 14, hy - 22, 9, 15, d.ear, 0.6);
    if (o.mood === 'joy' || o.mood === 'sleep') { c.strokeStyle = '#241612'; c.lineWidth = 2.8; c.beginPath(); c.arc(hx + 6, hy - 6, 5, PI * 1.1, PI * 1.9); c.stroke(); }
    else circ(c, hx + 6, hy - 6, 4.2, '#241612');
    oval(c, hx + 31, hy + 2, 6.5, 5, '#241612');
    if (o.mood === 'joy') oval(c, hx + 20, hy + 20, 6, 9, '#f07a8c');
    line(c, [hx - 16, hy + 20, hx + 6, hy + 24], '#c94050', 7); circ(c, hx - 4, hy + 30, 5, '#f2c46d');
    c.restore();
  }

  /* ───── plants ───── */
  var FLOWERS = {
    tulip: '#e8495a', melati: '#fffdf4', sepatu: '#ff5d73', gul: '#ff8fb1', anggrek: '#b77be0', karanfil: '#ff7a59'
  };
  function bloom(c, kind, x, y, s) {
    var col = FLOWERS[kind], k;
    if (kind === 'tulip') {
      c.fillStyle = col; c.beginPath(); c.moveTo(x - 11 * s, y - 15 * s); c.lineTo(x - 4 * s, y - 6 * s); c.lineTo(x, y - 18 * s);
      c.lineTo(x + 4 * s, y - 6 * s); c.lineTo(x + 11 * s, y - 15 * s);
      c.bezierCurveTo(x + 14 * s, y + 8 * s, x - 14 * s, y + 8 * s, x - 11 * s, y - 15 * s); c.fill();
    } else if (kind === 'melati') {
      for (k = 0; k < 7; k++) oval(c, x + Math.cos(k * TAU / 7) * 7 * s, y + Math.sin(k * TAU / 7) * 7 * s, 7 * s, 3.6 * s, col, k * TAU / 7);
      circ(c, x, y, 3 * s, '#f2d16d');
    } else if (kind === 'sepatu') {
      for (k = 0; k < 5; k++) circ(c, x + Math.cos(k * TAU / 5) * 8 * s, y + Math.sin(k * TAU / 5) * 8 * s, 8.5 * s, col);
      circ(c, x, y, 4 * s, '#a01c3c'); line(c, [x, y, x + 9 * s, y - 14 * s], '#ffd166', 3 * s); circ(c, x + 9 * s, y - 14 * s, 3 * s, '#ffd166');
    } else if (kind === 'anggrek') {
      for (k = 0; k < 5; k++) oval(c, x + Math.cos(k * TAU / 5 - 1.6) * 8 * s, y + Math.sin(k * TAU / 5 - 1.6) * 8 * s, 9 * s, 5 * s, col, k * TAU / 5 - 1.6);
      circ(c, x, y + 3 * s, 4.5 * s, '#ffd9f4');
    } else if (kind === 'karanfil') {
      for (k = 0; k < 11; k++) circ(c, x + Math.cos(k * 2.4) * (k % 4 + 2) * 2 * s, y + Math.sin(k * 2.4) * (k % 3 + 2) * 1.8 * s, 4.6 * s, k % 2 ? col : '#ffa07f');
    } else {
      circ(c, x, y, 11 * s, col); c.strokeStyle = '#d4527c'; c.lineWidth = 2 * s;
      for (k = 1; k < 4; k++) { c.beginPath(); c.arc(x + k * s - 2 * s, y, k * 3 * s, k, k + 4.2); c.stroke(); }
    }
  }
  /* pot with plant; stage 0 empty soil, 1 sprout, 2 bud, 3+ blooming */
  function pot(c, x, y, kind, stage, t, wet) {
    var sway = Math.sin(t * 1.6 + x) * 3, k;
    poly(c, [x - 30, y - 42, x + 30, y - 42, x + 22, y, x - 22, y], '#c9653f');
    box(c, x - 34, y - 52, 68, 13, 5, '#dd7a4f');
    line(c, [x - 24, y - 26, x + 24, y - 26], '#2b7fb8', 4);
    for (k = -2; k <= 2; k++) circ(c, x + k * 10, y - 18, 2.4, '#f6efe4');
    oval(c, x, y - 50, 28, 5, wet ? '#3a2318' : '#7a5338');
    if (!kind) return;
    if (stage >= 1) {
      line(c, [x, y - 52, x + sway * 0.4, y - 68], '#4f9a5c', 4);
      oval(c, x - 9, y - 66, 10, 5, '#63b56d', 0.5); oval(c, x + 10, y - 70, 10, 5, '#63b56d', -0.5);
    }
    if (stage >= 2) {
      [[-18, -100], [2, -122], [20, -94]].forEach(function (p, i) {
        line(c, [x + sway * 0.4, y - 66, x + p[0] + sway, y + p[1]], '#4f9a5c', 3.4);
        oval(c, x + p[0] * 0.6 + sway * 0.6, y + p[1] * 0.78, 11, 5, i % 2 ? '#63b56d' : '#4f9a5c', p[0] / 30);
        if (stage >= 3) bloom(c, kind, x + p[0] + sway, y + p[1], 1.15);
        else oval(c, x + p[0] + sway, y + p[1], 6, 9, mix(FLOWERS[kind], '#4f9a5c', 0.35));
      });
    }
  }

  /* ───── small props ───── */
  function tulipGlass(c, x, y, s, fill, col) {
    function shape() {
      c.beginPath(); c.moveTo(x - 30 * s, y - 80 * s);
      c.bezierCurveTo(x - 30 * s, y - 55 * s, x - 14 * s, y - 50 * s, x - 16 * s, y - 38 * s);
      c.bezierCurveTo(x - 20 * s, y - 24 * s, x - 34 * s, y - 14 * s, x - 22 * s, y);
      c.lineTo(x + 22 * s, y);
      c.bezierCurveTo(x + 34 * s, y - 14 * s, x + 20 * s, y - 24 * s, x + 16 * s, y - 38 * s);
      c.bezierCurveTo(x + 14 * s, y - 50 * s, x + 30 * s, y - 55 * s, x + 30 * s, y - 80 * s);
    }
    c.save(); shape(); c.closePath(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.clip();
    c.fillStyle = col || '#b0322b'; c.fillRect(x - 40 * s, y - 78 * s * fill, 80 * s, 80 * s * fill); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4 * s + 0.6; shape(); c.stroke();
    line(c, [x - 30 * s, y - 80 * s, x + 30 * s, y - 80 * s], '#e9c46a', 2.4);
    oval(c, x, y + 3 * s, 36 * s, 7 * s, '#d9a441');
  }
  function nazar(c, x, y, r) { circ(c, x, y, r, '#1d4e9e'); circ(c, x, y, r * 0.66, '#fff'); circ(c, x, y, r * 0.46, '#5cc0e8'); circ(c, x, y, r * 0.22, '#141427'); circ(c, x - r * 0.35, y - r * 0.4, r * 0.14, 'rgba(255,255,255,.8)'); }
  function phinisi(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [-52, -18, 58, -26, 40, 0, -38, 0], '#8a4f2e'); line(c, [-50, -18, 56, -26], '#e9c079', 3);
    line(c, [58, -26, 84, -40], '#8a4f2e', 4);
    [-16, 18].forEach(function (m) { line(c, [m, -20, m, -104], '#5a3420', 3); poly(c, [m - 2, -98, m - 2, -34, m - 30, -30], '#f6efe4'); poly(c, [m + 2, -92, m + 2, -30, m + 24, -32], '#efe2cc'); });
    poly(c, [20, -96, 80, -40, 22, -36], '#f6efe4');
    c.restore();
  }
  function tile(c, x, y, r) {
    circ(c, x, y, r, '#f6f1e6'); c.strokeStyle = '#1d5e9e'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r * 0.88, 0, TAU); c.stroke();
    for (var k = 0; k < 6; k++) oval(c, x + Math.cos(k * TAU / 6) * r * 0.55, y + Math.sin(k * TAU / 6) * r * 0.55, r * 0.22, r * 0.1, k % 2 ? '#1d5e9e' : '#38a3a5', k * TAU / 6);
    bloom(c, 'tulip', x, y + r * 0.12, r / 40);
  }

  /* ───── rooms (static layer, cached by the game) ───── */
  function shell(c, r, wall, floor, pattern) {
    c.fillStyle = grad(c, 0, 0, 0, FLOOR, wall); c.fillRect(r.x, 0, r.w, FLOOR);
    c.globalAlpha = 0.12;
    for (var x = r.x + 30; x < r.x + r.w - 10; x += 54) for (var y = 130; y < 500; y += 64) {
      var ox = x + ((y / 64) % 2) * 27;
      if (pattern === 'star') { c.fillStyle = '#fff'; c.save(); c.translate(ox, y); c.fillRect(-4, -4, 8, 8); c.rotate(PI / 4); c.fillRect(-4, -4, 8, 8); c.restore(); }
      else if (pattern === 'dot') circ(c, ox, y, 4, '#fff');
      else bloom(c, 'melati', ox, y, 0.8);
    }
    c.globalAlpha = 1;
    c.fillStyle = grad(c, 0, FLOOR, 0, 720, floor); c.fillRect(r.x, FLOOR, r.w, 120);
    c.globalAlpha = 0.18;
    for (var p = 0; p < 4; p++) { line(c, [r.x, FLOOR + 14 + p * 30, r.x + r.w, FLOOR + 14 + p * 30], '#2a1420', 2); for (var q = r.x + (p % 2) * 70; q < r.x + r.w; q += 140) line(c, [q, FLOOR + 14 + p * 30, q, FLOOR + 44 + p * 30], '#2a1420', 2); }
    c.globalAlpha = 1;
    box(c, r.x, FLOOR - 8, r.w, 14, 0, 'rgba(255,240,220,.35)');
    box(c, r.x, 0, r.w, 56, 0, '#3a2440'); box(c, r.x, 56, r.w, 8, 0, '#e9c079');
  }
  function doorway(c, x) { box(c, x - 16, 56, 32, 130, 0, '#3a2440'); box(c, x - 22, 178, 44, 12, 4, '#e9c079'); }
  function lamp(c, x, len, col) { line(c, [x, 64, x, len], '#3a2440', 3); poly(c, [x - 28, len + 24, x + 28, len + 24, x + 14, len, x - 14, len], col); oval(c, x, len + 25, 18, 5, '#fff1c4'); }
  function has(deco, k) { return deco.indexOf(k) > -1; }

  function roomStatic(c, id, deco) {
    var r; ROOMS.forEach(function (q) { if (q.id === id) r = q; });
    var X = r.x, i;
    if (id === 'bed') {
      shell(c, r, ['#5a4274', '#a26a8c'], ['#8a5a48', '#5a3830'], 'star');
      /* wardrobe */
      box(c, X + 40, 250, 170, 352, 10, '#7a4a3a'); box(c, X + 50, 262, 72, 328, 6, '#8f5a46'); box(c, X + 128, 262, 72, 328, 6, '#8f5a46');
      circ(c, X + 114, 430, 6, '#e9c079'); circ(c, X + 136, 430, 6, '#e9c079');
      /* bed */
      box(c, X + 270, 390, 40, 212, 16, '#6b3f34'); box(c, X + 280, 500, 320, 70, 18, '#f6efe4');
      box(c, X + 370, 492, 236, 86, 24, '#d9677a'); box(c, X + 370, 492, 46, 86, 16, '#f0c3b0');
      oval(c, X + 320, 492, 44, 22, '#fffaf0'); box(c, X + 290, 566, 310, 22, 6, '#6b3f34'); box(c, X + 300, 586, 14, 16, 2, '#4a2a24'); box(c, X + 576, 586, 14, 16, 2, '#4a2a24');
      if (has(deco, 'lantern')) { glow(c, X + 240, 300, 90, 'rgba(255,190,120,.55)'); line(c, [X + 240, 64, X + 240, 270], '#e9c079', 2); box(c, X + 222, 270, 36, 52, 14, '#ff8a5c'); line(c, [X + 222, 288, X + 258, 288], '#ffd9a8', 2); line(c, [X + 222, 304, X + 258, 304], '#ffd9a8', 2); }
      lamp(c, X + 460, 150, '#ffb4a2');
    } else if (id === 'nursery') {
      shell(c, r, ['#8fc3c8', '#f3d9cf'], ['#c99a6b', '#8a6244'], 'dot');
      /* moon and stars mural */
      circ(c, X + 120, 170, 42, '#fff1c4'); circ(c, X + 140, 156, 36, '#96c5c8');
      [[220, 150], [260, 210], [72, 250], [640, 160]].forEach(function (s) { bloom(c, 'melati', X + s[0], s[1], 1.2); });
      /* garland */
      for (i = 0; i < 12; i++) { var gx = X + 40 + i * 56; line(c, [gx, 92 + Math.sin(i) * 6, gx + 56, 92 + Math.sin(i + 1) * 6], '#8a5a48', 2); poly(c, [gx, 94 + Math.sin(i) * 6, gx + 34, 94 + Math.sin(i) * 6, gx + 17, 126], ['#ffb4a2', '#ffe08a', '#a8dadc', '#cdb4db'][i % 4]); }
      /* toy shelf */
      box(c, X + 590, 330, 110, 12, 4, '#8a5a48'); circ(c, X + 615, 312, 17, '#c99a6b'); circ(c, X + 603, 298, 7, '#c99a6b'); circ(c, X + 627, 298, 7, '#c99a6b');
      box(c, X + 645, 300, 20, 30, 3, '#e8495a'); box(c, X + 668, 310, 20, 20, 3, '#3f78a8');
    } else if (id === 'living') {
      shell(c, r, ['#c4736a', '#f0b98f'], ['#9a6448', '#63402f'], 'flower');
      /* window frame (view painted by the game) */
      box(c, X + 270, 140, 320, 250, 18, '#7a4a3a'); box(c, X + 284, 154, 292, 222, 10, '#8fc3e8');
      /* sofa */
      box(c, X + 250, 440, 360, 110, 40, '#2f7d79'); box(c, X + 230, 490, 400, 80, 24, '#3a918c'); box(c, X + 215, 462, 52, 114, 24, '#2f7d79'); box(c, X + 593, 462, 52, 114, 24, '#2f7d79');
      [[300, '#e96f83'], [520, '#f2c46d']].forEach(function (p) { box(c, X + p[0], 452, 62, 56, 18, p[1]); heart(c, X + p[0] + 31, 480, 10, '#fff1dc'); });
      box(c, X + 250, 570, 16, 30, 3, '#4a2a24'); box(c, X + 594, 570, 16, 30, 3, '#4a2a24');
      /* door */
      box(c, X + 24, 280, 120, 322, 56, '#7a4a3a'); box(c, X + 38, 296, 92, 306, 44, '#a5684c'); circ(c, X + 112, 450, 7, '#e9c079');
      /* album frames */
      [[178, 250, 62, 76], [196, 342, 46, 46], [612, 190, 70, 90], [694, 236, 54, 54]].forEach(function (f, k) {
        box(c, X + f[0], f[1], f[2], f[3], 5, '#e9c079'); box(c, X + f[0] + 6, f[1] + 6, f[2] - 12, f[3] - 12, 3, '#fff7ea');
        heart(c, X + f[0] + f[2] / 2, f[1] + f[3] / 2, 9 + (k % 2) * 3, '#e96f83');
      });
      /* side table */
      box(c, X + 700, 520, 100, 12, 5, '#7a4a3a'); line(c, [X + 718, 530, X + 708, 600], '#7a4a3a', 8); line(c, [X + 782, 530, X + 792, 600], '#7a4a3a', 8);
      if (has(deco, 'kilim')) {
        box(c, X + 230, 612, 420, 74, 6, '#a8323e');
        for (i = 0; i < 9; i++) { var kx = X + 254 + i * 46; poly(c, [kx, 649, kx + 18, 624, kx + 36, 649, kx + 18, 674], i % 2 ? '#e9c079' : '#1f6f78'); poly(c, [kx + 10, 649, kx + 18, 638, kx + 26, 649, kx + 18, 660], '#f6efe4'); }
        for (i = 0; i < 16; i++) { line(c, [X + 230, 616 + i * 4.5, X + 218, 616 + i * 4.5], '#f6efe4', 1.6); line(c, [X + 650, 616 + i * 4.5, X + 662, 616 + i * 4.5], '#f6efe4', 1.6); }
      }
      if (has(deco, 'batik')) {
        box(c, X + 684, 112, 130, 96, 4, '#5a2f1d'); line(c, [X + 676, 110, X + 822, 110], '#e9c079', 6);
        for (i = 0; i < 12; i++) { var bx = X + 702 + (i % 4) * 31, by = 132 + Math.floor(i / 4) * 28; circ(c, bx, by, 11, '#e9c079'); circ(c, bx, by, 7, '#5a2f1d'); circ(c, bx, by, 3, '#f6efe4'); }
      }
      if (has(deco, 'nazar')) { line(c, [X + 84, 204, X + 84, 236], '#e9c079', 2); nazar(c, X + 84, 252, 22); [0, 1, 2].forEach(function (k) { nazar(c, X + 84, 281 + k * 13 - 8 * k + k * 6, 6); }); }
      if (has(deco, 'phinisi')) phinisi(c, X + 748, 520, 0.72);
      if (has(deco, 'angklung')) {
        line(c, [X + 660, 420, X + 660, 600], '#b98a4a', 8); line(c, [X + 754, 440, X + 754, 510], '#b98a4a', 8); line(c, [X + 654, 424, X + 760, 444], '#b98a4a', 8);
        for (i = 0; i < 4; i++) { box(c, X + 668 + i * 21, 434 + i * 4, 13, 70 - i * 10, 6, '#e0bb72'); line(c, [X + 668 + i * 21, 450 + i * 4, X + 681 + i * 21, 450 + i * 4], '#8a6230', 2); }
      }
      lamp(c, X + 440, 82, '#ffe0a8');
    } else if (id === 'kitchen') {
      shell(c, r, ['#3f7f8c', '#cfe6d8'], ['#b98a6a', '#7a5444'], 'star');
      for (i = 0; i < 28; i++) { var tx = X + 30 + (i % 14) * 46, ty = 368 + Math.floor(i / 14) * 46; box(c, tx, ty, 43, 43, 3, '#f6f1e6'); bloom(c, i % 2 ? 'melati' : 'tulip', tx + 21, ty + 24, 0.8); c.strokeStyle = '#1d5e9e'; c.lineWidth = 2; c.strokeRect(tx + 4, ty + 4, 35, 35); }
      box(c, X + 24, 460, 650, 26, 6, '#6b3f34'); box(c, X + 34, 486, 630, 116, 8, '#e9a86a');
      for (i = 0; i < 5; i++) { box(c, X + 46 + i * 124, 498, 110, 92, 8, '#d9905a'); circ(c, X + 101 + i * 124, 514, 5, '#fff1dc'); }
      box(c, X + 60, 210, 240, 12, 4, '#6b3f34'); box(c, X + 420, 210, 240, 12, 4, '#6b3f34');
      for (i = 0; i < 4; i++) { box(c, X + 76 + i * 56, 170, 40, 40, 10, ['#e96f83', '#f2c46d', '#63b56d', '#8e6bc2'][i]); box(c, X + 80 + i * 56, 160, 32, 12, 4, '#6b3f34'); }
      for (i = 0; i < 5; i++) tulipGlass(c, X + 450 + i * 45, 206, 0.4, 0.8);
      /* double teapot */
      var px = X + 130; box(c, px - 40, 398, 80, 60, 22, '#c7ccd6'); box(c, px - 27, 362, 54, 38, 18, '#dde1ea'); line(c, [px + 36, 420, px + 68, 394], '#c7ccd6', 9); line(c, [px - 36, 408, px - 58, 420, px - 38, 440], '#4a2a24', 7); circ(c, px, 356, 8, '#4a2a24');
      /* stove and pot */
      box(c, X + 300, 444, 190, 18, 6, '#3a3048'); box(c, X + 322, 392, 90, 54, 18, '#b9405a'); box(c, X + 316, 386, 102, 12, 6, '#d65a72'); oval(c, X + 452, 432, 40, 12, '#5a5470'); line(c, [X + 486, 430, X + 520, 420], '#3a3048', 8);
      /* banana bunch and simit */
      for (i = 0; i < 4; i++) { c.strokeStyle = '#f4cc48'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(X + 560 + i * 8, 416 - i * 3, 34, 0.25 * PI, 0.75 * PI); c.stroke(); }
      for (i = 0; i < 3; i++) { c.strokeStyle = '#c9853c'; c.lineWidth = 10; c.beginPath(); c.ellipse(X + 634, 454 - i * 11, 24, 7, 0, 0, TAU); c.stroke(); }
      if (has(deco, 'semaver')) { var sx = X + 234; box(c, sx - 28, 380, 56, 66, 26, '#d9a441'); box(c, sx - 12, 358, 24, 26, 8, '#e9c46a'); circ(c, sx, 352, 9, '#8a5a2a'); box(c, sx - 34, 446, 68, 14, 4, '#b8862f'); line(c, [sx + 26, 416, sx + 42, 420], '#b8862f', 6); }
      if (has(deco, 'cini')) { tile(c, X + 348, 280, 40); tile(c, X + 434, 300, 29); }
      lamp(c, X + 360, 100, '#f2c46d');
    } else {
      /* balcony: floor and railing only, view behind is live */
      c.fillStyle = grad(c, 0, FLOOR, 0, 720, ['#b4795a', '#6f4436']); c.fillRect(X, FLOOR, r.w, 120);
      for (i = 0; i < 20; i++) line(c, [X + i * 52, FLOOR, X + i * 52 - 30, 720], 'rgba(60,30,20,.3)', 2);
      box(c, X, 56, 18, 546, 0, '#3a2440'); box(c, X, 0, 200, 56, 0, '#3a2440');
      poly(c, [X, 56, X + 220, 56, X + 190, 100, X, 100], '#c9485c');
      for (i = 0; i < 6; i++) poly(c, [X + i * 34, 100, X + 30 + i * 34, 100, X + 15 + i * 34, 118], i % 2 ? '#f6efe4' : '#c9485c');
      /* vine */
      c.strokeStyle = '#4f8a55'; c.lineWidth = 4; c.beginPath(); c.moveTo(X + 18, 560);
      c.bezierCurveTo(X + 70, 430, X + 10, 330, X + 56, 140); c.stroke();
      for (i = 0; i < 12; i++) { var vy = 160 + i * 34; oval(c, X + 34 + Math.sin(i * 2) * 20, vy, 12, 6, '#63b56d', i); if (i % 3 === 0) bloom(c, 'melati', X + 46 + Math.sin(i) * 16, vy + 10, 0.9); }
      /* railing */
      box(c, X + 18, 470, r.w - 18, 16, 6, '#f1e4d2');
      for (i = X + 40; i < X + r.w; i += 34) line(c, [i, 486, i, 600], '#f1e4d2', 6);
      /* bench */
      box(c, X + 680, 470, 230, 24, 10, '#8a4f2e'); box(c, X + 680, 500, 230, 24, 10, '#8a4f2e'); box(c, X + 670, 540, 250, 24, 10, '#a86a40');
      line(c, [X + 690, 564, X + 686, 600], '#5a3420', 10); line(c, [X + 900, 564, X + 904, 600], '#5a3420', 10);
      if (has(deco, 'phinisi')) { nazar(c, X + 180, 130, 14); line(c, [X + 180, 100, X + 180, 116], '#e9c079', 2); }
      if (has(deco, 'lights')) {
        c.strokeStyle = '#3a2440'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 200, 70); c.quadraticCurveTo(X + 600, 190, X + r.w, 80); c.stroke();
        for (i = 1; i < 14; i++) { var u = i / 14, lx = (1 - u) * (1 - u) * (X + 200) + 2 * u * (1 - u) * (X + 600) + u * u * (X + r.w), ly = (1 - u) * (1 - u) * 70 + 2 * u * (1 - u) * 190 + u * u * 80; glow(c, lx, ly + 10, 24, 'rgba(255,215,140,.7)'); circ(c, lx, ly + 9, 6, '#ffe2a8'); }
      }
    }
    if (id !== 'bed' && id !== 'balcony') doorway(c, X);
    if (id === 'kitchen') doorway(c, X + r.w);
  }

  function crib(c, x, y, front) {
    if (!front) { box(c, x - 58, y - 96, 116, 56, 12, '#f6efe4'); box(c, x - 52, y - 62, 104, 22, 8, '#cfe0ee'); return; }
    box(c, x - 64, y - 46, 128, 14, 6, '#c98a5a');
    for (var i = -2; i <= 2; i++) line(c, [x + i * 24, y - 86, x + i * 24, y - 44], '#e2a977', 7);
    box(c, x - 66, y - 92, 132, 10, 5, '#c98a5a');
    [-60, 60].forEach(function (d) { box(c, x + d - 6, y - 110, 12, 108, 6, '#b9784c'); circ(c, x + d, y - 112, 9, '#c98a5a'); });
  }

  window.YuvaArt = {
    W: W, FLOOR: FLOOR, ROOMS: ROOMS, OUTFITS: OUTFITS, FLOWERS: FLOWERS,
    rr: rr, box: box, circ: circ, oval: oval, line: line, poly: poly, grad: grad, glow: glow, heart: heart, mix: mix,
    view: view, night: night, person: person, baby: baby, cat: cat, dog: dog, item: item, pot: pot, bloom: bloom,
    tulipGlass: tulipGlass, nazar: nazar, phinisi: phinisi, tile: tile, roomStatic: roomStatic, crib: crib
  };
})();
