/* Langit Kita — vertical shoot-'em-up, İstanbul → Makassar */
(function () {
  'use strict';
  var TAU = Math.PI * 2, H = 900;
  var cv = document.getElementById('sky'), g = cv.getContext('2d');
  var ui = document.getElementById('ui'), bombBtn = document.getElementById('bomb'), bombN = document.getElementById('bombN');
  var pauseBtn = document.getElementById('pause'), muteBtn = document.getElementById('mute'), backBtn = document.getElementById('back');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(location.search);

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }

  /* ───────── texts ───────── */
  var TXT = {
    tr: {
      eyebrow: 'İstanbul → Makassar · 10.421 km', title: 'Bizim Gökyüzü', back: 'Oyunlara dön',
      intro: 'Kırmızı Martı’ya bin, dört gökyüzünü aş, sana gelen yolu temizle. Ateş kendiliğinden; sen sadece uç.',
      start: 'Uçuşa başla', cont: 'Devam et', resume: 'Sürdür', paused: 'Mola', restart: 'Bölümü baştan', menu: 'Ana menü',
      howTouch: 'Parmağını sürükle: uçak seni takip eder. Bomba: sağ alttaki düğme. Klavye: oklar / WASD, Boşluk, P.',
      down: 'Uçak düştü', downSub: 'Silahın yerinde duruyor. Aynı bölümden tekrar.', again: 'Tekrar dene',
      clear: 'Bölüm geçildi', next: 'Sonraki gökyüzü', score: 'Skor', best: 'Rekor', warn: 'DİKKAT — büyük bir şey geliyor',
      win: 'Makassar’a indin', winSub: 'Mesafe yenildi. Tüm yolu uçtun.', level: 'Bölüm', max: 'EN YÜKSEK', km: 'km kaldı',
      levels: ['Boğaz Gecesi', 'Kızıl Çöl', 'Hint Okyanusu', 'Makassar Şafağı'],
      bosses: ['Sisli Vapur', 'Kum Akrebi', 'Derin Fener', 'Saat Canavarı'],
      spread: 'Yelpaze', laser: 'Lazer', homing: 'Güdümlü', shield: 'Kalkan', heart: 'Can', bomb: 'Bomba', power: 'Güç'
    },
    id: {
      eyebrow: 'Istanbul → Makassar · 10.421 km', title: 'Langit Kita', back: 'Kembali ke permainan',
      intro: 'Naiki Camar Merah, lintasi empat langit, bersihkan jalan menuju kamu. Tembakan otomatis; kamu cukup terbang.',
      start: 'Mulai terbang', cont: 'Lanjutkan', resume: 'Teruskan', paused: 'Jeda', restart: 'Ulangi babak', menu: 'Menu utama',
      howTouch: 'Geser jarimu: pesawat mengikuti. Bom: tombol kanan bawah. Keyboard: panah / WASD, Spasi, P.',
      down: 'Pesawat jatuh', downSub: 'Senjatamu masih ada. Coba lagi dari babak ini.', again: 'Coba lagi',
      clear: 'Babak selesai', next: 'Langit berikutnya', score: 'Skor', best: 'Rekor', warn: 'AWAS — sesuatu yang besar datang',
      win: 'Mendarat di Makassar', winSub: 'Jarak sudah dikalahkan. Kamu terbang sampai akhir.', level: 'Babak', max: 'MAKS', km: 'km lagi',
      levels: ['Malam Bosphorus', 'Gurun Merah', 'Samudra Hindia', 'Fajar Makassar'],
      bosses: ['Feri Kabut', 'Kalajengking Pasir', 'Lentera Palung', 'Monster Waktu'],
      spread: 'Sebar', laser: 'Laser', homing: 'Pemburu', shield: 'Perisai', heart: 'Nyawa', bomb: 'Bom', power: 'Daya'
    },
    en: {
      eyebrow: 'Istanbul → Makassar · 10,421 km', title: 'Our Sky', back: 'Back to games',
      intro: 'Board the Red Gull, cross four skies, clear the way to you. It fires by itself; you just fly.',
      start: 'Take off', cont: 'Continue', resume: 'Resume', paused: 'Paused', restart: 'Restart stage', menu: 'Main menu',
      howTouch: 'Drag your finger: the plane follows. Bomb: button bottom right. Keyboard: arrows / WASD, Space, P.',
      down: 'Plane down', downSub: 'Your weapon is safe. Retry this stage.', again: 'Try again',
      clear: 'Stage cleared', next: 'Next sky', score: 'Score', best: 'Best', warn: 'WARNING — something big is coming',
      win: 'Landed in Makassar', winSub: 'Distance defeated. You flew the whole way.', level: 'Stage', max: 'MAX', km: 'km to go',
      levels: ['Bosphorus Night', 'Red Desert', 'Indian Ocean', 'Makassar Dawn'],
      bosses: ['Fog Ferry', 'Sand Scorpion', 'Abyss Lantern', 'Clock Beast'],
      spread: 'Spread', laser: 'Laser', homing: 'Homing', shield: 'Shield', heart: 'Life', bomb: 'Bomb', power: 'Power'
    }
  };
  var lang = TXT[get('lang')] ? get('lang') : 'id', T = TXT[lang];
  document.documentElement.lang = lang;
  backBtn.setAttribute('aria-label', T.back);

  /* ───────── layout ───────── */
  var cw = 0, ch = 0, dpr = 1, S = 1, FW = 500, ox = 0, oy = 0, VL = 0, VR = 0, VT = 0, VB = H;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth || 400; ch = window.innerHeight || 800;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    FW = Math.max(430, Math.min(640, H * cw / ch));
    S = Math.min(cw / FW, ch / H);
    ox = (cw - FW * S) / 2; oy = (ch - H * S) / 2;
    VL = -ox / S; VR = FW + ox / S; VT = -oy / S; VB = H + oy / S;
    if (P) P.x = clamp(P.x, 20, FW - 20);
  }

  /* ───────── helpers ───────── */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function dist2(a, b, c, d) { var x = a - c, y = b - d; return x * x + y * y; }

  /* ───────── sprites (pre-rendered) ───────── */
  var RES = 2;
  function sprite(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES;
    var x = c.getContext('2d'); x.scale(RES, RES); x.translate(w / 2, h / 2); draw(x);
    return { c: c, w: w, h: h };
  }
  function put(s, x, y, rot, sc) {
    sc = sc || 1;
    if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(s.c, -s.w * sc / 2, -s.h * sc / 2, s.w * sc, s.h * sc); g.restore(); }
    else g.drawImage(s.c, x - s.w * sc / 2, y - s.h * sc / 2, s.w * sc, s.h * sc);
  }
  function path(x, pts) { x.beginPath(); x.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); }
  function lin(x, y0, y1, a, b) { var q = x.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; }
  function disc(x, cx, cy, r, f) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = f; x.fill(); }
  function shade(x, f, s, lw) { x.fillStyle = f; x.fill(); if (s) { x.strokeStyle = s; x.lineWidth = lw || 1.5; x.stroke(); } }
  function glow(color, r) {
    return sprite(r * 2, r * 2, function (x) {
      var q = x.createRadialGradient(0, 0, 0, 0, 0, r);
      q.addColorStop(0, '#fff'); q.addColorStop(0.28, color); q.addColorStop(1, 'rgba(0,0,0,0)');
      disc(x, 0, 0, r, q);
    });
  }

  var SP = {};
  function buildSprites() {
    SP.hero = sprite(76, 80, function (x) {
      path(x, [0, -12, 36, 10, 34, 18, 6, 12, -6, 12, -34, 18, -36, 10]); shade(x, lin(x, -12, 18, '#fff4e6', '#d9b9a8'), '#8a3b4a');
      path(x, [0, 16, 17, 30, 16, 35, 0, 31, -16, 35, -17, 30]); shade(x, '#e8cfc0', '#8a3b4a');
      x.beginPath(); x.moveTo(0, -38); x.bezierCurveTo(11, -26, 10, 4, 4, 32); x.lineTo(-4, 32); x.bezierCurveTo(-10, 4, -11, -26, 0, -38); shade(x, lin(x, -38, 32, '#ff8a7a', '#b81f48'), '#5c0f2a');
      x.beginPath(); x.ellipse(0, -12, 4.5, 11, 0, 0, TAU); shade(x, lin(x, -23, -1, '#dff6ff', '#3f6ea8'), '#2a1a3a', 1);
      [-24, 24].forEach(function (p) { x.beginPath(); x.ellipse(p, 9, 3.4, 9, 0, 0, TAU); shade(x, '#c0304f', '#5c0f2a', 1); });
    });
    SP.drone = sprite(52, 52, function (x) {
      path(x, [0, 20, -10, 4, -24, -6, -10, -8, 0, -18, 10, -8, 24, -6, 10, 4]); shade(x, lin(x, -18, 20, '#8f7bd8', '#3b2a72'), '#d7c8ff');
      disc(x, 0, -2, 6, '#ffd25e'); disc(x, 0, -2, 2.5, '#3b1030');
    });
    SP.diver = sprite(48, 60, function (x) {
      path(x, [0, 28, -8, 0, -20, -22, -4, -14, 0, -26, 4, -14, 20, -22, 8, 0]); shade(x, lin(x, -26, 28, '#ffb05c', '#c4324a'), '#ffe3b8');
      path(x, [0, 14, -4, -4, 4, -4]); shade(x, '#3b0c1e');
    });
    SP.gunner = sprite(72, 62, function (x) {
      [-24, 24].forEach(function (p) { path(x, [p - 8, -18, p + 8, -18, p + 6, 24, p - 6, 24]); shade(x, '#27515f', '#8fe0e6'); });
      x.beginPath(); x.ellipse(0, -2, 22, 20, 0, 0, TAU); shade(x, lin(x, -22, 18, '#6fc7c9', '#1f4e66'), '#c8f6f4');
      disc(x, 0, 4, 8, '#10202c'); disc(x, 0, 4, 4, '#ff6b5e');
    });
    SP.spinner = sprite(60, 60, function (x) {
      for (var i = 0; i < 6; i++) { x.rotate(TAU / 6); path(x, [-6, -12, 0, -29, 10, -12]); shade(x, '#ff7d9c', '#ffd7df', 1); }
      disc(x, 0, 0, 17, '#5a1f52'); disc(x, 0, 0, 10, '#ff5f8a'); disc(x, -3, -3, 3, '#fff');
    });
    SP.seg = sprite(36, 36, function (x) { disc(x, 0, 0, 15, lin(x, -15, 15, '#7be0a0', '#1c6b5a')); disc(x, 0, 0, 7, '#0f3a34'); disc(x, -4, -5, 3, '#eafff0'); });
    SP.head = sprite(48, 48, function (x) {
      path(x, [0, 22, -16, 6, -18, -10, -6, -6, 0, -18, 6, -6, 18, -10, 16, 6]); shade(x, lin(x, -18, 22, '#a7f2b4', '#1f7a62'), '#eafff0');
      disc(x, -6, 4, 3.5, '#ffe066'); disc(x, 6, 4, 3.5, '#ffe066');
    });
    SP.blimp = sprite(100, 120, function (x) {
      path(x, [-44, -34, -20, -20, -24, 6]); shade(x, '#8c4a5c', '#f0c0c0');
      path(x, [44, -34, 20, -20, 24, 6]); shade(x, '#8c4a5c', '#f0c0c0');
      x.beginPath(); x.ellipse(0, 0, 32, 54, 0, 0, TAU); shade(x, lin(x, -54, 54, '#d98f8f', '#5b2842'), '#ffd9cf', 2);
      x.strokeStyle = 'rgba(255,220,200,.4)'; x.lineWidth = 1.5;
      [-16, 0, 16].forEach(function (p) { x.beginPath(); x.ellipse(0, 0, Math.abs(p) || 1, 54, 0, 0, TAU); x.stroke(); });
      disc(x, 0, 30, 12, '#2a1020'); disc(x, 0, 30, 6, '#ffb03a');
    });
    SP.mine = sprite(44, 44, function (x) {
      for (var i = 0; i < 8; i++) { x.rotate(TAU / 8); path(x, [-3, -12, 0, -21, 3, -12]); shade(x, '#c9c2d8'); }
      disc(x, 0, 0, 13, lin(x, -13, 13, '#6a6488', '#221d38')); disc(x, 0, 0, 5, '#ff4d5e');
    });
    SP.split = sprite(60, 60, function (x) {
      path(x, [0, -26, 26, 0, 0, 26, -26, 0]); shade(x, lin(x, -26, 26, '#ffe08a', '#c4762a'), '#fff3c8', 2);
      x.strokeStyle = '#7a3a12'; x.beginPath(); x.moveTo(0, -26); x.lineTo(0, 26); x.stroke(); disc(x, -10, 0, 5, '#48200c'); disc(x, 10, 0, 5, '#48200c');
    });
    SP.mini = sprite(34, 34, function (x) { path(x, [0, -14, 14, 0, 0, 14, -14, 0]); shade(x, '#f2b64e', '#fff3c8'); disc(x, 0, 0, 4, '#48200c'); });
    SP.shot = sprite(14, 30, function (x) { var q = lin(x, -15, 15, '#fff', 'rgba(255,150,90,0)'); x.beginPath(); x.ellipse(0, 0, 4.5, 14, 0, 0, TAU); shade(x, q); disc(x, 0, -7, 4, '#ffe2a8'); });
    SP.seek = sprite(20, 26, function (x) { path(x, [0, -12, 7, 8, 0, 4, -7, 8]); shade(x, '#8ef5c8', '#eafff5', 1); });
    SP.orbR = glow('#ff4f7b', 11); SP.orbV = glow('#b07bff', 11); SP.orbG = glow('#ffc44d', 14);
    SP.fire = glow('rgba(255,150,70,.9)', 24); SP.spark = glow('#ffd9a0', 7); SP.blue = glow('#6fd0ff', 16); SP.smoke = sprite(48, 48, function (x) {
      var q = x.createRadialGradient(0, 0, 0, 0, 0, 24); q.addColorStop(0, 'rgba(90,70,110,.55)'); q.addColorStop(1, 'rgba(90,70,110,0)'); disc(x, 0, 0, 24, q);
    });
    var ICON = {
      spread: ['#ffb27a', function (x) { [-7, 0, 7].forEach(function (p) { x.beginPath(); x.moveTo(0, 8); x.lineTo(p, -8); x.stroke(); }); }],
      laser: ['#6fd0ff', function (x) { x.beginPath(); x.moveTo(-3, 9); x.lineTo(-3, -9); x.moveTo(3, 9); x.lineTo(3, -9); x.stroke(); }],
      homing: ['#8ef5c8', function (x) { x.beginPath(); x.arc(0, 0, 7, 0, TAU); x.moveTo(0, -11); x.lineTo(0, -3); x.moveTo(0, 3); x.lineTo(0, 11); x.moveTo(-11, 0); x.lineTo(-3, 0); x.moveTo(3, 0); x.lineTo(11, 0); x.stroke(); }],
      power: ['#ffe066', function (x) { x.beginPath(); x.moveTo(-7, 3); x.lineTo(0, -5); x.lineTo(7, 3); x.moveTo(-7, 9); x.lineTo(0, 1); x.lineTo(7, 9); x.stroke(); }],
      shield: ['#b9a2ff', function (x) { path(x, [0, -10, 9, -6, 7, 5, 0, 10, -7, 5, -9, -6]); x.stroke(); }],
      heart: ['#ff6f8a', function (x) { x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-14, -1, -8, -13, 0, -5); x.bezierCurveTo(8, -13, 14, -1, 0, 9); x.fillStyle = '#fff'; x.fill(); }],
      bomb: ['#ff8f5a', function (x) { x.beginPath(); x.arc(-1, 2, 7, 0, TAU); x.moveTo(4, -3); x.lineTo(8, -8); x.stroke(); }]
    };
    Object.keys(ICON).forEach(function (k) {
      SP['p_' + k] = sprite(48, 48, function (x) {
        var q = x.createRadialGradient(0, 0, 8, 0, 0, 24); q.addColorStop(0, ICON[k][0]); q.addColorStop(1, 'rgba(0,0,0,0)'); disc(x, 0, 0, 24, q);
        disc(x, 0, 0, 16, '#1a1230'); x.strokeStyle = ICON[k][0]; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 16, 0, TAU); x.stroke();
        x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.lineCap = 'round'; ICON[k][1](x);
      });
    });
    SP.gem = sprite(22, 22, function (x) { path(x, [0, -9, 8, 0, 0, 9, -8, 0]); shade(x, lin(x, -9, 9, '#fff2b0', '#e09a2c'), '#fff', 1); });
    buildBosses();
  }

  function buildBosses() {
    SP.boss0 = sprite(300, 200, function (x) { /* fog ferry, bow down */
      path(x, [-120, -70, 120, -70, 135, 10, 70, 70, 0, 92, -70, 70, -135, 10]); shade(x, lin(x, -70, 92, '#44517e', '#151a33'), '#9fb4ee', 3);
      path(x, [-92, -54, 92, -54, 100, 8, 50, 48, -50, 48, -100, 8]); shade(x, '#d8d2e8', '#59608c', 2);
      for (var r = 0; r < 3; r++) for (var i = -4; i <= 4; i++) { x.fillStyle = (i + r) % 3 ? '#ffd27a' : '#6a5a7a'; x.fillRect(i * 17 - 5, -42 + r * 20, 10, 11); }
      [-60, 0, 60].forEach(function (p) { x.fillStyle = '#b8324e'; x.fillRect(p - 14, -98, 28, 40); x.fillStyle = '#20182c'; x.fillRect(p - 14, -98, 28, 9); });
      [-112, 112].forEach(function (p) { disc(x, p, 8, 20, '#232a4c'); disc(x, p, 8, 11, '#ff5f7a'); });
      disc(x, -26, 62, 9, '#ffef9a'); disc(x, 26, 62, 9, '#ffef9a');
    });
    SP.boss1 = sprite(300, 230, function (x) { /* sand scorpion */
      x.lineCap = 'round'; x.strokeStyle = '#8a4a24'; x.lineWidth = 11;
      [-1, 1].forEach(function (s) { [-30, 0, 30].forEach(function (y) { x.beginPath(); x.moveTo(s * 45, y); x.lineTo(s * 100, y - 18); x.lineTo(s * 128, y + 16); x.stroke(); }); });
      [-1, 1].forEach(function (s) {
        x.lineWidth = 18; x.beginPath(); x.moveTo(s * 36, 35); x.lineTo(s * 86, 62); x.stroke();
        x.beginPath(); x.ellipse(s * 96, 76, 28, 22, s * 0.5, 0, TAU); shade(x, '#d4813c', '#ffd9a0', 2);
        path(x, [s * 84, 88, s * 78, 114, s * 98, 98, s * 112, 112, s * 114, 84]); shade(x, '#eaa04a', '#7a3a12');
      });
      [[0, -62, 24], [0, -86, 18], [0, -104, 12]].forEach(function (c) { disc(x, c[0], c[1], c[2], lin(x, c[1] - c[2], c[1] + c[2], '#f0a754', '#8c3f1c')); });
      x.beginPath(); x.ellipse(0, 0, 58, 68, 0, 0, TAU); shade(x, lin(x, -68, 68, '#f4b45c', '#8a3a1a'), '#ffe0ae', 3);
      x.strokeStyle = 'rgba(80,28,8,.6)'; x.lineWidth = 3; [-30, -4, 22].forEach(function (y) { x.beginPath(); x.ellipse(0, y, 50, 14, 0, 0.1, Math.PI - 0.1); x.stroke(); });
      [-20, -8, 8, 20].forEach(function (p, i) { disc(x, p, 46 + (i === 1 || i === 2 ? 8 : 0), 6, '#38ffd2'); });
    });
    SP.boss2 = sprite(300, 240, function (x) { /* abyss lantern fish */
      [-1, 1].forEach(function (s) { path(x, [s * 70, -20, s * 146, -64, s * 124, -6, s * 146, 36, s * 70, 24]); shade(x, 'rgba(70,150,200,.7)', '#a8e8ff', 2); });
      path(x, [-30, -80, 0, -118, 30, -80]); shade(x, '#3a6f9c', '#a8e8ff');
      x.beginPath(); x.ellipse(0, 0, 90, 88, 0, 0, TAU); shade(x, lin(x, -88, 88, '#2f6f95', '#0b1736'), '#7fd6ee', 3);
      [-38, 38].forEach(function (p) { disc(x, p, -6, 21, '#eafcff'); disc(x, p, 2, 10, '#12102a'); disc(x, p - 4, -2, 3, '#fff'); });
      x.beginPath(); x.ellipse(0, 46, 56, 27, 0, 0, TAU); shade(x, '#04071a', '#7fd6ee', 2);
      for (var i = -4; i <= 4; i++) { path(x, [i * 12 - 5, 23 + Math.abs(i) * 2, i * 12 + 5, 23 + Math.abs(i) * 2, i * 12, 40 + Math.abs(i)]); shade(x, '#fff'); }
      x.strokeStyle = '#7fd6ee'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -70); x.quadraticCurveTo(56, -40, 0, 108); x.stroke();
      var q = x.createRadialGradient(0, 106, 0, 0, 106, 14); q.addColorStop(0, '#fff'); q.addColorStop(1, '#ffd75a'); disc(x, 0, 106, 12, q);
    });
    SP.boss3 = sprite(300, 260, function (x) { /* clock beast */
      [-1, 1].forEach(function (s) {
        path(x, [s * 60, -30, s * 148, -110, s * 132, -46, s * 146, -20, s * 112, -10, s * 124, 26, s * 62, 30]); shade(x, lin(x, -110, 30, '#8a2f6a', '#2a0f36'), '#ff9ac0', 2);
        path(x, [s * 36, -82, s * 66, -128, s * 70, -68]); shade(x, '#f3d08a', '#7a4a12');
      });
      disc(x, 0, 0, 98, lin(x, -98, 98, '#e8b968', '#6b3416')); disc(x, 0, 0, 82, '#f7ead0');
      x.strokeStyle = '#4a1c28'; x.lineWidth = 4; for (var i = 0; i < 12; i++) { var a = i / 12 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 66, Math.sin(a) * 66); x.lineTo(Math.cos(a) * 77, Math.sin(a) * 77); x.stroke(); }
      [-30, 30].forEach(function (p) { path(x, [p - 20, -36, p + 20, -26, p + 14, -8, p - 14, -12]); shade(x, '#b3163c', '#4a0618', 2); disc(x, p, -20, 4, '#ffe66a'); });
      path(x, [-44, 24, -28, 38, -14, 26, 0, 40, 14, 26, 28, 38, 44, 24, 30, 62, -30, 62]); shade(x, '#3a0a1c', '#b3163c', 3);
    });
  }

  /* ───────── backgrounds ───────── */
  var BW = 1600, BH = 1200, bg = [];
  function seeded(n) { return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; }; }
  function layer(speed, draw) {
    var c = document.createElement('canvas'); c.width = BW; c.height = BH;
    var x = c.getContext('2d'); draw(x, seeded(77 + (speed | 0)));
    return { c: c, speed: speed, y: 0 };
  }
  function scatter(x, r, n, fn) { /* draws twice across the seam so tiles wrap */
    for (var i = 0; i < n; i++) { var px = r() * BW, py = r() * BH, k = r(); fn(px, py, k); if (py < 160) fn(px, py + BH, k); if (py > BH - 160) fn(px, py - BH, k); }
  }
  function coast(x, side, edge, fill, stroke) {
    x.beginPath(); x.moveTo(side < 0 ? 0 : BW, 0);
    for (var y = 0; y <= BH; y += 20) x.lineTo(BW / 2 + side * (edge + Math.sin(y / BH * TAU * 2) * 34 + Math.sin(y / BH * TAU * 5) * 14), y);
    x.lineTo(side < 0 ? 0 : BW, BH); x.closePath(); shade(x, fill, stroke, 4);
  }
  function waves(x, r, n, color) { x.strokeStyle = color; x.lineWidth = 2; scatter(x, r, n, function (px, py, k) { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 9 + k * 10, py - 5, px + 20 + k * 22, py); x.stroke(); }); }
  function cloudLayer(speed, color) {
    return layer(speed, function (x, r) {
      scatter(x, r, 14, function (px, py, k) {
        for (var i = 0; i < 6; i++) { var cx = px + i * 26 - 60, cy = py + Math.sin(i * 2 + k * 9) * 14, rad = 34 + ((i * 13 + k * 50) % 30); var q = x.createRadialGradient(cx, cy, 0, cx, cy, rad); q.addColorStop(0, color); q.addColorStop(1, 'rgba(0,0,0,0)'); disc(x, cx, cy, rad, q); }
      });
    });
  }
  var SKY = [['#0b1030', '#1d1247'], ['#8a3b2c', '#c0673a'], ['#06284a', '#0d5272'], ['#3c2a63', '#e2775f']];
  function buildBg(n) {
    var L = [];
    if (n === 0) {
      L.push(layer(40, function (x, r) {
        x.fillStyle = '#141a45'; x.fillRect(0, 0, BW, BH);
        waves(x, r, 500, 'rgba(130,150,255,.22)');
        scatter(x, r, 160, function (px, py, k) { x.fillStyle = k > 0.5 ? 'rgba(255,190,110,.35)' : 'rgba(255,110,150,.25)'; x.fillRect(px, py, 2 + k * 3, 14 + k * 22); });
      }));
      L.push(layer(75, function (x, r) {
        [-1, 1].forEach(function (s) { coast(x, s, 250, '#0a0a1c', 'rgba(255,170,110,.55)'); });
        scatter(x, r, 1000, function (px, py, k) { if (Math.abs(px - BW / 2) < 300) return; x.fillStyle = k > 0.7 ? '#ffd58a' : k > 0.4 ? '#8a7ad0' : '#3a3466'; x.fillRect(px, py, 4, 4); });
        scatter(x, r, 40, function (px, py, k) {
          if (Math.abs(px - BW / 2) < 330) return;
          disc(x, px, py, 14 + k * 16, '#211c44'); disc(x, px, py, 4, '#ffcf8a');
          [-1, 1].forEach(function (s) { disc(x, px + s * (26 + k * 14), py, 5, '#3a3070'); disc(x, px + s * (26 + k * 14), py, 2, '#ffd58a'); });
        });
        x.fillStyle = 'rgba(20,16,40,.85)'; x.fillRect(BW / 2 - 300, 300, 600, 26);
        for (var i = BW / 2 - 290; i < BW / 2 + 300; i += 24) disc(x, i, 302, 3, '#ff8fb0');
      }));
      L.push(cloudLayer(150, 'rgba(120,110,200,.16)'));
    } else if (n === 1) {
      L.push(layer(45, function (x, r) {
        x.fillStyle = '#a9512f'; x.fillRect(0, 0, BW, BH);
        scatter(x, r, 90, function (px, py, k) {
          var w = 80 + k * 170;
          x.beginPath(); x.moveTo(px - w, py); x.quadraticCurveTo(px, py - 70 - k * 30, px + w, py + 16); x.quadraticCurveTo(px, py - 20, px - w, py); shade(x, 'rgba(255,184,108,.5)');
          x.beginPath(); x.moveTo(px - w, py); x.quadraticCurveTo(px, py + 40, px + w, py + 16); x.quadraticCurveTo(px, py - 20, px - w, py); shade(x, 'rgba(90,30,30,.35)');
        });
        x.fillStyle = 'rgba(255,220,160,.25)'; scatter(x, r, 900, function (px, py) { x.fillRect(px, py, 2, 2); });
      }));
      L.push(layer(90, function (x, r) {
        scatter(x, r, 46, function (px, py, k) {
          x.beginPath(); x.ellipse(px + 14, py + 16, 18 + k * 26, 12 + k * 14, 0, 0, TAU); shade(x, 'rgba(60,20,20,.4)');
          path(x, [px - 20 - k * 20, py, px - 6, py - 14 - k * 16, px + 18 + k * 18, py - 6, px + 12, py + 14, px - 12, py + 12]); shade(x, '#6e3224', '#e59a62', 2);
        });
        scatter(x, r, 16, function (px, py) { for (var i = 0; i < 6; i++) { disc(x, px + i * 22, py + Math.sin(i) * 6 + i * 9, 6, '#4a2018'); disc(x, px + i * 22 + 6, py + Math.sin(i) * 6 + i * 9, 3.5, '#4a2018'); } });
      }));
      L.push(cloudLayer(190, 'rgba(255,190,130,.17)'));
    } else {
      var dawn = n === 3;
      L.push(layer(35, function (x, r) {
        x.fillStyle = dawn ? '#5a3f78' : '#0b3f62'; x.fillRect(0, 0, BW, BH);
        if (dawn) { var q = x.createLinearGradient(BW / 2 - 260, 0, BW / 2 + 260, 0); q.addColorStop(0, 'rgba(255,140,100,0)'); q.addColorStop(0.5, 'rgba(255,184,120,.55)'); q.addColorStop(1, 'rgba(255,140,100,0)'); x.fillStyle = q; x.fillRect(0, 0, BW, BH); }
        waves(x, r, 650, dawn ? 'rgba(255,220,180,.4)' : 'rgba(120,220,240,.25)');
      }));
      L.push(layer(70, function (x, r) {
        scatter(x, r, dawn ? 26 : 12, function (px, py, k) {
          if (dawn && Math.abs(px - BW / 2) < 130) return;
          var rx = 34 + k * 60, ry = 24 + k * 34;
          x.beginPath(); x.ellipse(px, py, rx + 16, ry + 14, k * 3, 0, TAU); shade(x, dawn ? 'rgba(255,200,170,.3)' : 'rgba(90,230,220,.22)');
          x.beginPath(); x.ellipse(px, py, rx, ry, k * 3, 0, TAU); shade(x, '#e9c48a');
          x.beginPath(); x.ellipse(px, py, rx * 0.72, ry * 0.68, k * 3, 0, TAU); shade(x, dawn ? '#2f5a4a' : '#1e6a52');
          for (var i = 0; i < 4; i++) { var tx = px + Math.cos(i * 1.7 + k * 9) * rx * 0.45, ty = py + Math.sin(i * 1.7 + k * 9) * ry * 0.4; for (var j = 0; j < 6; j++) { x.beginPath(); x.ellipse(tx + Math.cos(j) * 8, ty + Math.sin(j) * 8, 10, 3.2, j, 0, TAU); shade(x, '#57a35c'); } }
        });
        if (dawn) scatter(x, r, 14, function (px, py, k) { /* phinisi boats */
          px = BW / 2 + (k - 0.5) * 520;
          x.beginPath(); x.moveTo(px, py + 34); x.lineTo(px - 5, py + 80); x.lineTo(px + 5, py + 80); shade(x, 'rgba(255,240,220,.25)');
          x.beginPath(); x.moveTo(px, py - 34); x.quadraticCurveTo(px + 14, py, px + 8, py + 30); x.lineTo(px - 8, py + 30); x.quadraticCurveTo(px - 14, py, px, py - 34); shade(x, '#4a2230', '#ffd9a8', 1.5);
          [-12, 8].forEach(function (s) { path(x, [px, py + s - 16, px + 22, py + s + 8, px, py + s + 8]); shade(x, '#fff1d8', '#8a5a4a', 1); });
        });
      }));
      L.push(cloudLayer(170, dawn ? 'rgba(255,205,190,.2)' : 'rgba(190,225,255,.15)'));
    }
    bg = L;
  }
  function drawBg(dt) {
    g.fillStyle = SKY[level][0]; g.fillRect(VL, VT, VR - VL, VB - VT);
    var x0 = FW / 2 - BW / 2;
    for (var i = 0; i < bg.length; i++) {
      var l = bg[i];
      l.y = (l.y + l.speed * dt) % BH;
      for (var y = l.y - BH * 2; y < VB; y += BH) if (y + BH > VT) g.drawImage(l.c, x0, y);
    }
  }

  /* ───────── audio ───────── */
  var AC = null, master = null, muted = get('sky_mute') === '1', noiseBuf = null, musicTimer = 0, beat = 0, nextT = 0, lastSfx = {};
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); master = AC.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { AC = null; }
  }
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, audio, true); });
  function tone(f, t, dur, type, vol, slide) {
    var o = AC.createOscillator(), v = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, freq) {
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(v); v.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  function sfx(n) {
    if (!AC || muted) return;
    var t = AC.currentTime;
    if (t - (lastSfx[n] || 0) < (n === 'shot' ? 0.11 : 0.05)) return;
    lastSfx[n] = t;
    if (n === 'shot') tone(880, t, 0.05, 'square', 0.025, 320);
    else if (n === 'hit') tone(260, t, 0.05, 'triangle', 0.07, 140);
    else if (n === 'boom') { noise(t, 0.35, 0.35, 1800); tone(130, t, 0.25, 'sine', 0.25, 40); }
    else if (n === 'big') { noise(t, 1.1, 0.6, 1400); tone(90, t, 0.9, 'sine', 0.5, 28); }
    else if (n === 'hurt') { tone(220, t, 0.3, 'sawtooth', 0.2, 60); noise(t, 0.2, 0.25, 900); }
    else if (n === 'pick') [660, 880, 1320].forEach(function (f, i) { tone(f, t + i * 0.05, 0.14, 'triangle', 0.14); });
    else if (n === 'gem') tone(1500, t, 0.07, 'sine', 0.08, 2200);
    else if (n === 'warn') [0, 0.35, 0.7].forEach(function (d) { tone(440, t + d, 0.22, 'square', 0.1, 300); });
    else if (n === 'beam') tone(120, t, 0.8, 'sawtooth', 0.14, 700);
    else if (n === 'bomb') { noise(t, 1.4, 0.7, 4000); tone(60, t, 1.2, 'sine', 0.5, 25); tone(300, t, 0.6, 'sawtooth', 0.12, 2000); }
  }
  var SCALES = [[0, 1, 4, 5, 7, 8, 11], [0, 1, 4, 5, 7, 8, 10], [0, 2, 3, 7, 9, 10, 12], [0, 2, 4, 7, 9, 11, 12]];
  var ROOTS = [146.8, 130.8, 164.8, 174.6], MEL = [0, 2, 4, 2, 5, 4, 2, 1, 0, 4, 6, 4, 5, 2, 1, 0];
  function music() {
    clearInterval(musicTimer);
    if (!AC) return;
    nextT = AC.currentTime + 0.1; beat = 0;
    musicTimer = setInterval(function () {
      if (!AC || muted || state !== 'play') { if (AC) nextT = AC.currentTime + 0.1; return; }
      var step = boss ? 0.14 : 0.17;
      while (nextT < AC.currentTime + 0.25) {
        var sc = SCALES[level], root = ROOTS[level], n = MEL[beat % 16];
        if (beat % 4 === 0) tone(root / 2, nextT, 0.3, 'triangle', 0.16);
        if (beat % 4 === 2) noise(nextT, 0.07, 0.07, 6000);
        if (beat % 8 === 0) noise(nextT, 0.16, 0.16, 300);
        if (beat % 2 === 0) tone(root * 2 * Math.pow(2, sc[(n + (beat >= 32 ? 2 : 0)) % sc.length] / 12), nextT, 0.22, 'triangle', 0.055);
        else if (boss) tone(root * Math.pow(2, sc[n % 3] / 12), nextT, 0.1, 'sawtooth', 0.03);
        beat = (beat + 1) % 64; nextT += step;
      }
    }, 90);
  }

  /* ───────── state ───────── */
  var state = 'menu', level = 0, P = null, shots = [], orbs = [], foes = [], items = [], parts = [], nums = [], beams = [], zones = [];
  var boss = null, wave = 0, waveT = 0, queue = [], warnT = 0, clearT = 0, deadT = 0, shake = 0, freeze = 0, flash = 0, time = 0, score = 0, banner = 0, dropMeter = 0;
  var startLoadout = null, god = params.has('god');

  function newPlayer(load) {
    return { x: FW / 2, y: H - 150, tx: FW / 2, ty: H - 150, hp: 5, max: 5, inv: 2, shield: 0, weapon: load.weapon, lv: load.lv, bombs: load.bombs, fire: 0, tilt: 0 };
  }
  function loadout() {
    var l = null; try { l = JSON.parse(get('sky_loadout')); } catch (e) { l = null; }
    if (!l || ['spread', 'laser', 'homing'].indexOf(l.weapon) < 0) l = { weapon: 'spread', lv: 1, bombs: 3, score: 0 };
    return l;
  }
  function unlocked() { return clamp(parseInt(get('sky_level') || '0', 10) || 0, 0, 3); }

  /* ───────── waves: [delay, type, count, pattern] ───────── */
  var WAVES = [
    [[1, 'drone', 6, 'line'], [4, 'drone', 6, 'vee'], [4, 'diver', 4], [4, 'snake', 9], [5, 'gunner', 2], [5, 'drone', 8, 'line'], [3, 'split', 3], [6, 'blimp', 1], [3, 'diver', 5]],
    [[1, 'diver', 5], [4, 'mine', 7], [4, 'gunner', 3], [5, 'snake', 11], [4, 'spinner', 2], [5, 'split', 4], [5, 'blimp', 1], [1, 'drone', 8, 'vee'], [5, 'diver', 7], [3, 'snake', 9]],
    [[1, 'snake', 10], [2, 'snake', 10], [5, 'spinner', 3], [5, 'gunner', 3], [4, 'mine', 9], [4, 'blimp', 2], [6, 'split', 5], [4, 'diver', 8], [4, 'drone', 10, 'line'], [2, 'gunner', 2]],
    [[1, 'drone', 10, 'vee'], [3, 'diver', 7], [4, 'spinner', 3], [4, 'blimp', 2], [3, 'mine', 8], [5, 'snake', 12], [2, 'gunner', 4], [6, 'split', 6], [4, 'blimp', 1], [1, 'spinner', 2], [5, 'diver', 9]]
  ];
  var FOE = {
    drone: { hp: 3, r: 20, pts: 100, sp: 'drone' }, diver: { hp: 4, r: 18, pts: 150, sp: 'diver' }, gunner: { hp: 16, r: 28, pts: 300, sp: 'gunner' },
    spinner: { hp: 24, r: 26, pts: 400, sp: 'spinner' }, snake: { hp: 3, r: 15, pts: 60, sp: 'seg' }, blimp: { hp: 80, r: 44, pts: 1200, sp: 'blimp' },
    mine: { hp: 6, r: 18, pts: 120, sp: 'mine' }, split: { hp: 14, r: 26, pts: 250, sp: 'split' }, mini: { hp: 2, r: 14, pts: 60, sp: 'mini' }
  };
  function addFoe(type, x, y, o) {
    var d = FOE[type], e = { type: type, x: x, y: y, vx: 0, vy: 0, hp: d.hp * (1 + level * 0.35), r: d.r, pts: d.pts, sp: d.sp, t: 0, cd: rnd(1, 2.4), flash: 0, acc: 0, accT: 0, rot: 0 };
    e.max = e.hp; if (o) for (var k in o) e[k] = o[k];
    foes.push(e); return e;
  }
  function spawn(w) {
    var type = w[1], n = w[2], i, m = 50, span = FW - m * 2;
    if (type === 'drone') for (i = 0; i < n; i++) { var x = m + span * i / Math.max(1, n - 1); queue.push({ t: w[3] === 'vee' ? Math.abs(i - (n - 1) / 2) * 0.22 : i * 0.18, type: type, x: x, y: -30 }); }
    else if (type === 'snake') { var cx = rnd(130, FW - 130), ph = rnd(0, TAU); for (i = 0; i < n; i++) queue.push({ t: i * 0.16, type: type, x: cx, y: -30, o: { cx: cx, ph: ph, sp: i ? 'seg' : 'head' } }); }
    else if (type === 'gunner' || type === 'spinner') for (i = 0; i < n; i++) queue.push({ t: i * 0.3, type: type, x: FW * (i + 1) / (n + 1), y: -40, o: { stop: rnd(110, 260) } });
    else if (type === 'blimp') for (i = 0; i < n; i++) queue.push({ t: i, type: type, x: n > 1 ? FW * (0.3 + 0.4 * i) : FW / 2, y: -80 });
    else for (i = 0; i < n; i++) queue.push({ t: i * 0.35, type: type, x: rnd(m, FW - m), y: -40 });
  }

  function orb(x, y, a, v, sp, o) {
    var b = { x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sp: sp || 'orbR', r: sp === 'orbG' ? 7 : 5 };
    if (o) for (var k in o) b[k] = o[k];
    orbs.push(b);
  }
  function aim(x, y) { return Math.atan2(P.y - y, P.x - x); }
  function fan(x, y, n, spread, v, sp) { var a = aim(x, y); for (var i = 0; i < n; i++) orb(x, y, a + (i - (n - 1) / 2) * spread, v, sp); }
  function ring(x, y, n, v, off, sp, o) { for (var i = 0; i < n; i++) orb(x, y, off + i / n * TAU, v, sp, o); }
  var SLOW = 1; /* enemy bullet speed factor: gentle on early stages */

  function updateFoe(e, dt) {
    e.t += dt; e.cd -= dt; if (e.flash > 0) e.flash -= dt;
    var onScreen = e.y > 0 && e.y < H * 0.62;
    switch (e.type) {
      case 'drone':
        e.y += (120 + level * 12) * dt; e.x += Math.cos(e.t * 2.6) * 55 * dt;
        if (e.cd <= 0 && onScreen) { e.cd = rnd(2.6, 4.5) - level * 0.3; orb(e.x, e.y, aim(e.x, e.y), 190 * SLOW); }
        break;
      case 'diver':
        if (e.t < 0.9) { e.y += 130 * dt; e.rot = aim(e.x, e.y) - Math.PI / 2; }
        else { if (!e.dived) { e.dived = 1; var a = aim(e.x, e.y); e.vx = Math.cos(a) * 340; e.vy = Math.max(160, Math.sin(a) * 340); e.rot = a - Math.PI / 2; } e.x += e.vx * dt; e.y += e.vy * dt; }
        break;
      case 'gunner':
        if (e.t < 7) e.y += (e.stop - e.y) * Math.min(1, dt * 2); else e.y -= 140 * dt;
        e.x += Math.sin(e.t * 1.4) * 40 * dt;
        if (e.cd <= 0 && onScreen && e.t < 7) { e.cd = 2.1; e.burst = 3; e.bt = 0; }
        if (e.burst > 0 && (e.bt -= dt) <= 0) { e.burst--; e.bt = 0.13; fan(e.x, e.y + 12, 2, 0.14, 250 * SLOW, 'orbV'); }
        break;
      case 'spinner':
        if (e.t < 9) e.y += (e.stop - e.y) * Math.min(1, dt * 1.6); else e.y += 90 * dt;
        e.rot += dt * 2.4;
        if (e.cd <= 0 && onScreen) { e.cd = 1.7; ring(e.x, e.y, 8 + level * 2, 130 * SLOW, e.rot, 'orbR'); }
        break;
      case 'snake':
        e.y += 135 * dt; e.x = clamp(e.cx + Math.sin(e.t * 2.2 + e.ph) * 120, 18, FW - 18);
        if (e.sp === 'head' && e.cd <= 0 && onScreen) { e.cd = 1.8; fan(e.x, e.y, 3, 0.22, 180 * SLOW, 'orbV'); }
        break;
      case 'blimp':
        e.y += (e.y < 170 ? 70 : 14) * dt;
        if (e.cd <= 0 && e.y > 20 && e.y < H * 0.6) { e.cd = 2.2; e.vol = !e.vol; if (e.vol) fan(e.x, e.y + 30, 7, 0.2, 180 * SLOW, 'orbG'); else ring(e.x, e.y, 16, 120 * SLOW, e.t, 'orbV'); }
        break;
      case 'mine':
        e.y += 80 * dt; e.rot += dt; var a2 = aim(e.x, e.y); e.x += Math.cos(a2) * 28 * dt;
        break;
      case 'split':
        e.y += 70 * dt; e.x += Math.sin(e.t * 1.7) * 90 * dt; e.rot = Math.sin(e.t * 3) * 0.3;
        if (e.cd <= 0 && onScreen) { e.cd = 2.8; fan(e.x, e.y, 3, 0.35, 170 * SLOW); }
        break;
      case 'mini':
        e.x += e.vx * dt; e.y += e.vy * dt; e.vy = Math.min(230, e.vy + 160 * dt); e.rot += dt * 5;
        if (e.x < 14 || e.x > FW - 14) e.vx *= -1;
        break;
    }
    e.x = clamp(e.x, -40, FW + 40);
  }

  /* ───────── bosses ───────── */
  var BOSS = [
    { hp: 900, hit: [[0, 0, 80], [-95, 0, 34], [95, 0, 34]], y: 180, phases: [['fan', 'ring'], ['rain', 'fan', 'summon'], ['beam', 'spiral', 'rain']] },
    { hp: 1400, hit: [[0, 0, 66], [-92, 72, 30], [92, 72, 30], [0, -80, 24]], y: 190, phases: [['fan', 'charge'], ['spiral', 'rain', 'charge'], ['beam', 'charge', 'ring', 'summon']] },
    { hp: 1900, hit: [[0, 0, 88], [0, 100, 18]], y: 200, phases: [['ring', 'spiral'], ['beam', 'summon', 'wall'], ['spiral', 'rain', 'wall', 'beam']] },
    { hp: 2600, hit: [[0, 0, 96], [-105, -50, 30], [105, -50, 30]], y: 200, phases: [['hands', 'fan', 'ring'], ['beam', 'wall', 'charge', 'summon'], ['hands', 'rain', 'spiral', 'beam', 'charge']] }
  ];
  var TELE = { fan: 0.6, ring: 0.7, spiral: 0.7, rain: 0.25, beam: 1.15, charge: 1.1, summon: 0.6, wall: 0.8, hands: 0.8 };
  var DUR = { fan: 1.5, ring: 1.6, spiral: 2.6, rain: 2.2, beam: 1.4, charge: 1.6, summon: 0.6, wall: 2.2, hands: 3 };
  function makeBoss() {
    var d = BOSS[level];
    boss = { d: d, x: FW / 2, y: -180, hp: d.hp, max: d.hp, phase: 0, mode: 'enter', t: 0, atk: null, i: 0, cd: 0, flash: 0, acc: 0, accT: 0, dying: 0, beams: [] };
  }
  function setMode(m) { boss.mode = m; boss.t = 0; boss.cd = 0; boss.n = 0; }
  function nextAttack() {
    var list = boss.d.phases[boss.phase];
    boss.atk = list[boss.i++ % list.length];
    boss.aimX = P.x; boss.aimY = P.y;
    setMode('tele');
    if (boss.atk === 'beam') {
      boss.beams = boss.phase > 1 ? [P.x - 130, P.x + 130] : [P.x];
      boss.beams = boss.beams.map(function (x) { return clamp(x, 40, FW - 40); });
    }
    if (boss.atk === 'rain') { for (var k = 0; k < 7 + boss.phase * 2; k++) zones.push({ x: k % 3 === 0 ? clamp(P.x + rnd(-40, 40), 30, FW - 30) : rnd(30, FW - 30), y: rnd(H * 0.42, H - 70), r: 46, t: 1.1 + k * 0.17 }); }
  }
  function updateBoss(dt) {
    var b = boss; b.t += dt; if (b.flash > 0) b.flash -= dt;
    if (b.mode === 'dying') {
      shake = Math.max(shake, 8);
      if ((b.cd -= dt) <= 0) { b.cd = 0.11; explode(b.x + rnd(-110, 110), b.y + rnd(-80, 80), 1); }
      if (b.t > 2.4) { explode(b.x, b.y, 3); flash = 1; shake = 26; sfx('big'); for (var k = 0; k < 24; k++) drop('gem', b.x + rnd(-80, 80), b.y + rnd(-60, 60)); score += 5000 * (level + 1); boss = null; clearT = 2.8; orbs.length = 0; }
      return;
    }
    if (b.mode === 'enter') { b.y += (b.d.y - b.y) * Math.min(1, dt * 1.5); if (b.t > 2.4) setMode('idle'); return; }
    var home = b.d.y, hx = FW / 2 + Math.sin(time * (0.55 + b.phase * 0.2)) * (FW * 0.24);
    if (b.mode !== 'fire' || b.atk !== 'charge') {
      if (b.mode !== 'tele' || b.atk !== 'charge') b.x += (hx - b.x) * Math.min(1, dt * 1.2);
      b.y += (home + Math.sin(time * 1.3) * 14 - b.y) * Math.min(1, dt * 3);
    }
    if (b.mode === 'idle') { if (b.t > 1.3 - b.phase * 0.3) nextAttack(); return; }
    if (b.mode === 'tele') {
      if (b.atk === 'charge') b.x += (b.aimX - b.x) * Math.min(1, dt * 4);
      if (b.t > TELE[b.atk]) { setMode('fire'); if (b.atk === 'beam') sfx('beam'); }
      return;
    }
    /* fire */
    b.cd -= dt;
    var bx = b.x, by = b.y + 50, v = SLOW;
    switch (b.atk) {
      case 'fan': if (b.cd <= 0) { b.cd = 0.45; b.n++; fan(bx, by, 5 + b.phase + (b.n % 2), 0.19, (210 + b.phase * 20) * v, 'orbG'); } break;
      case 'ring': if (b.cd <= 0) { b.cd = 0.52; b.n++; ring(bx, b.y, 18 + b.phase * 4, 150 * v, b.n * 0.17, 'orbR'); } break;
      case 'spiral': if (b.cd <= 0) { b.cd = 0.09; b.n++; for (var s = 0; s < 2 + (b.phase > 1 ? 1 : 0); s++) orb(bx, b.y, b.n * 0.27 + s * TAU / (2 + (b.phase > 1 ? 1 : 0)), 165 * v, 'orbV'); } break;
      case 'rain': break;
      case 'beam': b.beams.forEach(function (x) { if (Math.abs(P.x - x) < 30 && P.y > b.y + 40) hurt(); }); shake = Math.max(shake, 4); break;
      case 'charge':
        var k2 = b.t / DUR.charge, reach = Math.min(H - 190, b.aimY) - home;
        b.y = home + Math.sin(Math.min(1, k2) * Math.PI) * reach;
        if (b.cd <= 0 && k2 > 0.45) { b.cd = 9; ring(b.x, b.y, 14 + b.phase * 3, 160 * v, 0, 'orbG'); shake = 14; sfx('boom'); }
        break;
      case 'summon':
        if (!b.n) { b.n = 1; var kind = ['drone', 'diver', 'mine', 'mini'][level]; for (var m = 0; m < 4 + b.phase; m++) addFoe(kind, clamp(b.x + (m - (3 + b.phase) / 2) * 60, 30, FW - 30), b.y + 40, kind === 'mini' ? { vx: rnd(-90, 90), vy: -60 } : null); }
        break;
      case 'wall':
        if (b.cd <= 0) { b.cd = 0.62; b.n++; var gap = 70 + Math.abs(Math.sin(b.n * 1.3 + time)) * (FW - 140); for (var w = 14; w < FW; w += 30) if (Math.abs(w - gap) > 58) orb(w, b.y + 20, Math.PI / 2, 150 * v, 'orbV'); }
        break;
      case 'hands': /* clock hands sweeping */
        if (b.cd <= 0) { b.cd = 0.16; b.n++; var base = b.n * 0.09; for (var q = 1; q <= 4; q++) { orb(bx, b.y, base, (60 + q * 45) * v, 'orbG'); orb(bx, b.y, -base * 1.7 + Math.PI, (60 + q * 45) * v, 'orbR'); } }
        break;
    }
    if (b.t > DUR[b.atk]) setMode('idle');
  }
  function damageBoss(dmg) {
    var b = boss;
    if (b.mode === 'dying' || b.mode === 'enter') return;
    b.hp -= dmg; b.flash = 0.06; b.acc += dmg;
    if (b.hp <= 0) { b.hp = 0; P.inv = 30; setMode('dying'); zones.length = 0; foes.forEach(function (e) { e.hp = 0; kill(e); }); orbsToGems(); freeze = 0.35; return; }
    var ph = b.hp > b.max * 0.66 ? 0 : b.hp > b.max * 0.33 ? 1 : 2;
    if (ph > b.phase) {
      b.phase = ph; b.i = 0; zones.length = 0; setMode('idle'); orbsToGems(); freeze = 0.18; shake = 18; flash = 0.6; sfx('big');
      drop(ph === 1 ? 'power' : 'heart', b.x, b.y + 60); if (ph === 2) drop('bomb', b.x + 50, b.y + 60);
    }
  }
  function orbsToGems() { for (var i = 0; i < orbs.length; i += 3) drop('gem', orbs[i].x, orbs[i].y); orbs.length = 0; }

  /* ───────── effects ───────── */
  function particle(x, y, vx, vy, life, sp, size, o) {
    if (parts.length > 420) return;
    var p = { x: x, y: y, vx: vx, vy: vy, t: life, life: life, sp: sp, s: size };
    if (o) for (var k in o) p[k] = o[k];
    parts.push(p);
  }
  function explode(x, y, big) {
    var i, a, v;
    for (i = 0; i < 8 * big; i++) { a = rnd(0, TAU); v = rnd(20, 130 * big); particle(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.25, 0.6), SP.fire, rnd(0.5, 1.2) * Math.sqrt(big)); }
    for (i = 0; i < 10 * big; i++) { a = rnd(0, TAU); v = rnd(150, 380); particle(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.2, 0.55), SP.spark, rnd(0.6, 1.3)); }
    for (i = 0; i < 3 * big; i++) particle(x + rnd(-20, 20), y + rnd(-20, 20), rnd(-25, 25), rnd(10, 60), rnd(0.6, 1.1), SP.smoke, rnd(1, 2), { smoke: 1 });
    particle(x, y, 0, 0, 0.35, null, 30 * big, { wave: 1 });
    sfx(big > 1 ? 'big' : 'boom');
  }
  function num(x, y, text, color, size) { if (nums.length > 40) nums.shift(); nums.push({ x: x + rnd(-10, 10), y: y, text: text, c: color || '#fff', s: size || 15, t: 0.8 }); }
  function drop(kind, x, y) { items.push({ kind: kind, x: clamp(x, 20, FW - 20), y: y, vx: rnd(-50, 50), vy: kind === 'gem' ? rnd(-160, -40) : -90, t: 0 }); }

  function kill(e) {
    if (e.dead) return;
    e.dead = true; score += e.pts;
    explode(e.x, e.y, e.r > 35 ? 3 : e.r > 24 ? 1.6 : 1);
    num(e.x, e.y - 10, '+' + e.pts, '#ffe08a', e.r > 35 ? 24 : 14);
    if (e.r > 24) { shake = Math.max(shake, e.r > 35 ? 16 : 7); freeze = Math.max(freeze, e.r > 35 ? 0.1 : 0.045); }
    if (e.type === 'split') [-1, 1].forEach(function (s) { addFoe('mini', e.x + s * 16, e.y, { vx: s * 120, vy: -90 }); });
    if (e.type === 'mine') ring(e.x, e.y, 6 + level, 110 * SLOW, rnd(0, 1), 'orbV');
    if (boss && boss.mode === 'dying') return;
    if (Math.random() < 0.5) drop('gem', e.x, e.y);
    dropMeter += e.r > 35 ? 12 : e.r > 24 ? 3 : 1;
    if (dropMeter >= 11 || e.type === 'blimp') {
      dropMeter = 0;
      var kinds = ['power', 'power', 'spread', 'laser', 'homing', 'shield', 'bomb'];
      if (P.hp < P.max) kinds.push('heart', 'heart', 'heart');
      drop(P.lv < 3 && Math.random() < 0.5 ? 'power' : pick(kinds), e.x, e.y);
    }
  }
  function damageFoe(e, dmg) { e.hp -= dmg; e.flash = 0.07; e.acc += dmg; if (e.hp <= 0) kill(e); }

  function hurt() {
    if (P.inv > 0 || state !== 'play' || deadT > 0 || clearT > 0) return;
    if (P.shield > 0) { P.shield = 0; P.inv = 1.2; shake = 8; sfx('hit'); explode(P.x, P.y, 1); return; }
    P.inv = 1.8; shake = 16; freeze = 0.12; flash = 0.45; sfx('hurt');
    if (!god) P.hp--;
    if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
    orbs = orbs.filter(function (o) { return dist2(o.x, o.y, P.x, P.y) > 150 * 150; });
    if (P.hp <= 0) { deadT = 1.6; explode(P.x, P.y, 3); sfx('big'); }
  }

  function useBomb() {
    if (state !== 'play' || P.bombs <= 0 || deadT > 0 || P.bombing > 0) return;
    P.bombs--; P.bombing = 0.8; P.inv = Math.max(P.inv, 2); flash = 0.9; shake = 22; freeze = 0.1; sfx('bomb');
    orbsToGems(); zones.length = 0;
    particle(P.x, P.y, 0, 0, 0.8, null, 700, { wave: 1 });
    for (var i = 0; i < 22; i++) explode(rnd(30, FW - 30), rnd(40, H - 100), 1);
    foes.slice().forEach(function (e) { if (e.y > -40) damageFoe(e, 40); });
    if (boss) damageBoss(boss.max * 0.07);
  }

  /* ───────── player weapons ───────── */
  function shoot(x, y, a, v, dmg, o) {
    var s = { x: x, y: y, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, dmg: dmg, sp: SP.shot };
    if (o) for (var k in o) s[k] = o[k];
    shots.push(s);
  }
  function fireWeapon(dt) {
    P.fire -= dt;
    if (P.fire > 0) return;
    var lv = P.lv, x = P.x, y = P.y - 28, i;
    if (P.weapon === 'spread') {
      P.fire = 0.12;
      var n = [2, 3, 5, 7, 9][lv - 1];
      for (i = 0; i < n; i++) { var k = i - (n - 1) / 2; shoot(x + k * 6, y + Math.abs(k) * 3, k * (lv === 1 ? 0.02 : 0.075), 950, 1); }
    } else if (P.weapon === 'laser') {
      P.fire = 0.075;
      var lanes = [[0], [-9, 9], [-12, 0, 12], [-16, -6, 6, 16], [-22, -11, 0, 11, 22]][lv - 1];
      lanes.forEach(function (d) { shoot(x + d, y, 0, 1500, lv === 1 ? 1.5 : 0.75 + (lv === 5 ? 0.1 : 0), { laser: 1, pierce: true, seen: [] }); });
    } else {
      P.fire = 0.11;
      shoot(x - 6, y, 0, 900, 0.8); shoot(x + 6, y, 0, 900, 0.8);
      P.seekT = (P.seekT || 0) + 1;
      if (P.seekT % 2 === 0) for (i = 0; i < lv; i++) { var side = i % 2 ? 1 : -1; shoot(x + side * 20, y + 25, side * (0.7 + (i >> 1) * 0.35), 520, 1.1, { seek: 1, sp: SP.seek, life: 1.8 }); }
    }
    sfx('shot');
  }
  function target(x, y) {
    var best = null, bd = 1e12, i;
    for (i = 0; i < foes.length; i++) { var e = foes[i]; if (e.dead || e.y < -10) continue; var d = dist2(x, y, e.x, e.y); if (d < bd) { bd = d; best = e; } }
    if (boss && boss.mode !== 'dying' && boss.mode !== 'enter' && dist2(x, y, boss.x, boss.y) < bd) best = boss;
    return best;
  }

  /* ───────── input ───────── */
  var keys = {}, drag = null;
  function logical(e) { return { x: (e.clientX - ox) / S, y: (e.clientY - oy) / S }; }
  cv.addEventListener('pointerdown', function (e) {
    if (state !== 'play') return;
    audio();
    if (drag && e.pointerType === 'touch' && e.pointerId !== drag.id) { useBomb(); return; }
    var p = logical(e);
    drag = { id: e.pointerId, x: p.x, y: p.y, px: P.x, py: P.y };
    if (cv.setPointerCapture) { try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
  });
  cv.addEventListener('pointermove', function (e) {
    if (state !== 'play') return;
    var p = logical(e);
    if (e.pointerType === 'mouse') { P.tx = p.x; P.ty = p.y; }
    else if (drag && e.pointerId === drag.id) { P.tx = drag.px + (p.x - drag.x) * 1.35; P.ty = drag.py + (p.y - drag.y) * 1.35; }
  });
  function up(e) { if (drag && e.pointerId === drag.id) drag = null; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); useBomb(); });
  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'm') { toggleMute(); return; }
    if ((k === 'p' || k === 'escape') && (state === 'play' || state === 'pause')) { if (state === 'play') pause(); else resume(); return; }
    if (state !== 'play') return;
    if (k === ' ' || k === 'x') { useBomb(); e.preventDefault(); return; }
    if (k.indexOf('arrow') === 0) e.preventDefault();
    keys[k] = true;
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  bombBtn.addEventListener('click', function () { useBomb(); bombBtn.blur(); });
  pauseBtn.addEventListener('click', function () { pause(); });
  function toggleMute() { muted = !muted; set('sky_mute', muted ? '1' : '0'); muteBtn.classList.toggle('muted', muted); muteBtn.setAttribute('aria-pressed', muted); if (master) master.gain.value = muted ? 0 : 0.5; }
  muteBtn.addEventListener('click', toggleMute);
  muteBtn.classList.toggle('muted', muted); muteBtn.setAttribute('aria-label', 'audio'); pauseBtn.setAttribute('aria-label', T.paused);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (state === 'play') pause(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
  window.addEventListener('blur', function () { keys = {}; if (state === 'play' && !god) pause(); });
  window.addEventListener('resize', resize);

  /* ───────── screens ───────── */
  function screen(html, buttons) {
    ui.hidden = false; ui.innerHTML = html;
    buttons.forEach(function (b) {
      var el = document.createElement(b[2] ? 'a' : 'button');
      el.className = 'btn' + (b[3] ? ' main' : ''); el.textContent = b[0];
      if (b[2]) el.href = b[2]; else { el.type = 'button'; el.addEventListener('click', b[1]); }
      ui.appendChild(el);
    });
    pauseBtn.hidden = true; bombBtn.hidden = true;
  }
  function menu() {
    state = 'menu'; var max = unlocked(), sel = max;
    level = sel; buildBg(level);
    screen('<span class="eyebrow">' + T.eyebrow + '</span><h1>' + T.title + '</h1><p>' + T.intro + '</p><div class="levels"></div><p>' + T.howTouch + '</p>',
      [[max ? T.cont : T.start, function () { begin(sel); }, null, true], [T.back, null, 'oyunlar.html']]);
    var box = ui.querySelector('.levels');
    if (!box) return;
    T.levels.forEach(function (name, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'lv' + (i === sel ? ' sel' : ''); b.disabled = i > max;
      b.innerHTML = '<i>' + ['I', 'II', 'III', 'IV'][i] + '</i>' + name;
      b.addEventListener('click', function () { sel = i; level = i; buildBg(i); Array.prototype.forEach.call(box.children, function (c, j) { c.className = 'lv' + (j === i ? ' sel' : ''); }); });
      box.appendChild(b);
    });
  }
  function reset() {
    shots = []; orbs = []; foes = []; items = []; parts = []; nums = []; zones = []; queue = [];
    boss = null; wave = 0; waveT = 0; warnT = 0; clearT = 0; deadT = 0; shake = 0; freeze = 0; flash = 0; dropMeter = 0; keys = {}; drag = null;
  }
  function begin(n) {
    audio();
    level = n; reset(); buildBg(n);
    startLoadout = loadout();
    startLoadout.bombs = Math.max(startLoadout.bombs, 2);
    if (n > 0) startLoadout.lv = Math.max(startLoadout.lv, 2);
    score = startLoadout.score || 0;
    P = newPlayer(startLoadout);
    SLOW = 0.85 + n * 0.07;
    banner = 3; state = 'play'; ui.hidden = true; pauseBtn.hidden = false; bombBtn.hidden = false;
    music();
  }
  function pause() {
    if (state !== 'play') return;
    state = 'pause';
    screen('<span class="eyebrow">' + T.level + ' ' + (level + 1) + ' · ' + T.levels[level] + '</span><h1>' + T.paused + '</h1><p>' + T.howTouch + '</p>',
      [[T.resume, resume, null, true], [T.restart, function () { begin(level); }], [T.menu, menu], [T.back, null, 'oyunlar.html']]);
  }
  function resume() { audio(); state = 'play'; ui.hidden = true; pauseBtn.hidden = false; bombBtn.hidden = false; }
  function saveBest() { var best = +get('sky_best') || 0; if (score > best) { best = score; set('sky_best', best); } return best; }
  function scoreLine() { var best = saveBest(); return '<p>' + T.score + ': <b>' + score.toLocaleString() + '</b> · ' + T.best + ': ' + best.toLocaleString() + '</p>'; }
  function lose() {
    state = 'over';
    screen('<span class="eyebrow">' + T.levels[level] + '</span><h1>' + T.down + '</h1><p>' + T.downSub + '</p>' + scoreLine(),
      [[T.again, function () { begin(level); }, null, true], [T.menu, menu], [T.back, null, 'oyunlar.html']]);
  }
  function cleared() {
    var last = level === 3;
    set('sky_loadout', JSON.stringify(last ? { weapon: 'spread', lv: 1, bombs: 3, score: 0 } : { weapon: P.weapon, lv: P.lv, bombs: Math.min(5, P.bombs + 1), score: score }));
    if (!last) set('sky_level', Math.max(unlocked(), level + 1));
    state = last ? 'win' : 'clear';
    var n = level + 1;
    screen('<span class="eyebrow">' + T.bosses[level] + ' ✓</span><h1>' + (last ? T.win : T.clear) + '</h1>' + (last ? '<p>' + T.winSub + '</p>' : '') + scoreLine(),
      last ? [[T.menu, menu, null, true], [T.back, null, 'oyunlar.html']] : [[T.next + ': ' + T.levels[n], function () { begin(n); }, null, true], [T.menu, menu], [T.back, null, 'oyunlar.html']]);
  }

  /* ───────── update ───────── */
  function progress() { /* 0..1 over the whole journey */
    var p = boss ? 0.8 : warnT > 0 ? 0.75 : wave / WAVES[level].length * 0.72;
    if (clearT > 0) p = 1;
    return (level + p) / 4;
  }
  function update(dt) {
    time += dt;
    if (P.inv > 0) P.inv -= dt;
    if (P.bombing > 0) P.bombing -= dt;
    if (banner > 0) banner -= dt;

    if (deadT > 0) { deadT -= dt; if (deadT <= 0) { lose(); return; } }
    else {
      var sp = 430 * dt, mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), my = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (mx || my) { P.tx = P.x + mx * sp * 3; P.ty = P.y + my * sp * 3; }
      else if (P.kb) { P.tx = P.x; P.ty = P.y; }
      P.kb = mx || my;
      P.tx = clamp(P.tx, 22, FW - 22); P.ty = clamp(P.ty, 80, H - 40);
      var dx = P.tx - P.x, dy = P.ty - P.y, d = Math.sqrt(dx * dx + dy * dy), maxStep = (mx || my ? 430 : 1300) * dt, k = d > maxStep ? maxStep / d : 1;
      P.x += dx * k; P.y += dy * k;
      P.tilt += (clamp(dx / 60, -1, 1) - P.tilt) * Math.min(1, dt * 10);
      fireWeapon(dt);
      particle(P.x + rnd(-3, 3), P.y + 36, rnd(-12, 12), rnd(140, 240), 0.22, SP.fire, rnd(0.25, 0.45));
    }

    /* waves → boss → clear */
    if (clearT > 0) { clearT -= dt; P.ty = P.y - 40; if (clearT <= 0) { cleared(); return; } }
    else if (!boss) {
      var list = WAVES[level];
      if (warnT > 0) { warnT -= dt; if (warnT <= 0) makeBoss(); }
      else if (wave < list.length) {
        waveT += dt;
        if (waveT >= list[wave][0] || (!foes.length && !queue.length && waveT > 1)) { spawn(list[wave]); wave++; waveT = 0; }
      } else if (!queue.length && !foes.length) { warnT = 3; sfx('warn'); drop('power', FW / 2, 80); }
    } else updateBoss(dt);

    var i, j;
    for (i = queue.length - 1; i >= 0; i--) { var qe = queue[i]; qe.t -= dt; if (qe.t <= 0) { addFoe(qe.type, qe.x, qe.y, qe.o); queue.splice(i, 1); } }

    /* player shots */
    for (i = shots.length - 1; i >= 0; i--) {
      var s = shots[i];
      if (s.seek) {
        s.life -= dt;
        var tg = target(s.x, s.y);
        if (tg) { var want = Math.atan2(tg.y - s.y, tg.x - s.x), cur = Math.atan2(s.vy, s.vx), df = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)); cur += clamp(df, -7 * dt, 7 * dt); s.vx = Math.cos(cur) * 620; s.vy = Math.sin(cur) * 620; }
        if (Math.random() < 0.25) particle(s.x, s.y, 0, 0, 0.18, SP.spark, 0.7);
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var gone = s.y < -20 || s.y > H + 20 || s.x < -20 || s.x > FW + 20 || (s.seek && s.life <= 0);
      for (j = 0; !gone && j < foes.length; j++) {
        var e = foes[j];
        if (e.dead || e.y < -15 || dist2(s.x, s.y, e.x, e.y) > (e.r + 6) * (e.r + 6)) continue;
        if (s.pierce) { if (s.seen.indexOf(e) >= 0) continue; s.seen.push(e); } else gone = true;
        damageFoe(e, s.dmg);
        particle(s.x, s.y, rnd(-60, 60), rnd(-20, 90), 0.18, SP.spark, 1);
        if (!e.dead) sfx('hit');
      }
      if (!gone && boss && boss.mode !== 'dying') {
        var hits = boss.d.hit;
        for (j = 0; j < hits.length; j++) {
          if (dist2(s.x, s.y, boss.x + hits[j][0], boss.y + hits[j][1]) < hits[j][2] * hits[j][2]) {
            gone = true; damageBoss(s.dmg); particle(s.x, s.y, rnd(-80, 80), rnd(20, 140), 0.2, SP.spark, 1.1); sfx('hit'); break;
          }
        }
      }
      if (gone) shots.splice(i, 1);
    }

    /* enemies */
    for (i = 0; i < foes.length; i++) {
      var f = foes[i];
      if (f.dead) continue;
      updateFoe(f, dt);
      if (deadT <= 0 && dist2(f.x, f.y, P.x, P.y) < (f.r + 8) * (f.r + 8)) { hurt(); if (f.r < 30) damageFoe(f, 20); }
    }
    for (i = 0; i < foes.length; i++) { var fe = foes[i]; if ((fe.accT -= dt) <= 0 && fe.acc >= 1) { if (!fe.dead) num(fe.x, fe.y - fe.r, Math.round(fe.acc * 10), '#fff', 13); fe.acc = 0; fe.accT = 0.25; } }
    foes = foes.filter(function (e) { return !e.dead && e.y < H + 80 && e.y > -200; });
    if (boss) {
      if ((boss.accT -= dt) <= 0 && boss.acc >= 1) { num(boss.x + rnd(-60, 60), boss.y + 40, Math.round(boss.acc * 10), '#ffd2a8', 19); boss.acc = 0; boss.accT = 0.2; }
      if (boss.mode !== 'dying' && boss.mode !== 'enter') boss.d.hit.forEach(function (h) { if (dist2(P.x, P.y, boss.x + h[0], boss.y + h[1]) < (h[2] - 4) * (h[2] - 4)) hurt(); });
    }

    /* enemy bullets: tiny player hitbox */
    for (i = orbs.length - 1; i >= 0; i--) {
      var o = orbs[i];
      if (!o) continue;
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.dead || o.x < -30 || o.x > FW + 30 || o.y < -60 || o.y > H + 30) { orbs.splice(i, 1); continue; }
      if (deadT <= 0 && dist2(o.x, o.y, P.x, P.y) < (o.r + (P.shield > 0 ? 24 : 4)) * (o.r + (P.shield > 0 ? 24 : 4))) { orbs.splice(i, 1); hurt(); }
    }
    for (i = zones.length - 1; i >= 0; i--) {
      var z = zones[i]; z.t -= dt;
      if (z.t <= 0) { explode(z.x, z.y, 1.4); shake = Math.max(shake, 6); if (dist2(z.x, z.y, P.x, P.y) < z.r * z.r) hurt(); zones.splice(i, 1); }
    }

    /* pickups, magnet */
    for (i = items.length - 1; i >= 0; i--) {
      var it = items[i]; it.t += dt;
      var idx = P.x - it.x, idy = P.y - it.y, id = Math.sqrt(idx * idx + idy * idy) || 1, gem = it.kind === 'gem';
      if (deadT <= 0 && (id < (gem ? 170 : 70) || clearT > 0)) { it.vx += idx / id * 2400 * dt; it.vy += idy / id * 2400 * dt; it.vx *= 1 - 3 * dt; it.vy *= 1 - 3 * dt; }
      else { it.vy += 160 * dt; it.vy = Math.min(it.vy, gem ? 190 : 90); it.vx *= 1 - dt; }
      it.x += it.vx * dt; it.y += it.vy * dt;
      if (!gem && (it.x < 20 || it.x > FW - 20)) it.vx = -it.vx;
      if (deadT <= 0 && id < 32) { collect(it.kind); items.splice(i, 1); continue; }
      if (it.y > H + 30) items.splice(i, 1);
    }
  }
  function collect(k) {
    if (k === 'gem') { score += 50; sfx('gem'); return; }
    sfx('pick');
    var label = T[k];
    if (k === 'spread' || k === 'laser' || k === 'homing') { if (P.weapon === k) P.lv = Math.min(5, P.lv + 1); else P.weapon = k; label += ' ' + (P.lv === 5 ? T.max : P.lv); }
    else if (k === 'power') { if (P.lv < 5) P.lv++; else score += 1000; label += ' ' + (P.lv === 5 ? T.max : P.lv); }
    else if (k === 'shield') P.shield = 10;
    else if (k === 'heart') P.hp = Math.min(P.max, P.hp + 1);
    else if (k === 'bomb') P.bombs = Math.min(5, P.bombs + 1);
    num(P.x, P.y - 40, label, '#8ef5c8', 18);
    particle(P.x, P.y, 0, 0, 0.4, null, 60, { wave: 1 });
  }
  function effects(dt) {
    var i;
    for (i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.smoke) { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; } if (p.t <= 0) parts.splice(i, 1); }
    for (i = nums.length - 1; i >= 0; i--) { var n = nums[i]; n.t -= dt; n.y -= 45 * dt; if (n.t <= 0) nums.splice(i, 1); }
    shake = Math.max(0, shake - 45 * dt); flash = Math.max(0, flash - 2.2 * dt);
    if (P && P.shield > 0 && state === 'play') P.shield = Math.max(0, P.shield - dt);
  }

  /* ───────── render ───────── */
  function render(dt) {
    g.setTransform(dpr * S, 0, 0, dpr * S, dpr * ox, dpr * oy);
    var sh = reduce ? shake * 0.15 : shake;
    if (sh > 0) g.translate(rnd(-sh, sh), rnd(-sh, sh));
    drawBg(state === 'pause' ? 0 : dt);
    if (state === 'menu' || !P) { var t = performance.now() / 1000; put(SP.hero, FW / 2 + Math.sin(t) * 60, H - 90 + Math.sin(t * 1.7) * 10, Math.cos(t) * 0.1); return; }
    var i;
    if (FW < VR - VL - 4) { g.fillStyle = 'rgba(4,4,14,.45)'; g.fillRect(VL, VT, -VL, VB - VT); g.fillRect(FW, VT, VR - FW, VB - VT); g.fillStyle = 'rgba(255,200,160,.25)'; g.fillRect(-1, VT, 1, VB - VT); g.fillRect(FW, VT, 1, VB - VT); }

    zones.forEach(function (z) {
      var k = clamp(1 - z.t / 1.1, 0, 1);
      g.strokeStyle = '#ff5a6e'; g.lineWidth = 2; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,70,100,.3)'; g.beginPath(); g.arc(z.x, z.y, z.r * k, 0, TAU); g.fill();
    });
    for (i = 0; i < items.length; i++) { var it = items[i]; put(it.kind === 'gem' ? SP.gem : SP['p_' + it.kind], it.x, it.y, 0, it.kind === 'gem' ? 1 : 1 + Math.sin(it.t * 6) * 0.08); }

    for (i = 0; i < foes.length; i++) {
      var e = foes[i];
      put(SP[e.sp], e.x, e.y, e.rot);
      if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; put(SP[e.sp], e.x, e.y, e.rot); g.globalCompositeOperation = 'source-over'; }
      if (e.r > 24 && e.hp < e.max) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(e.x - 22, e.y - e.r - 12, 44, 4); g.fillStyle = '#ff8f7d'; g.fillRect(e.x - 22, e.y - e.r - 12, 44 * e.hp / e.max, 4); }
    }
    if (boss) drawBoss();

    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < shots.length; i++) {
      var s = shots[i];
      if (s.laser) { g.fillStyle = 'rgba(80,190,255,.55)'; g.fillRect(s.x - 4, s.y - 22, 8, 44); g.fillStyle = '#e8fbff'; g.fillRect(s.x - 1.5, s.y - 22, 3, 44); }
      else put(s.sp, s.x, s.y, s.vx ? Math.atan2(s.vx, -s.vy) : 0);
    }
    for (i = 0; i < parts.length; i++) {
      var p = parts[i], a = p.t / p.life;
      if (p.smoke) continue;
      g.globalAlpha = clamp(a * 1.4, 0, 1);
      if (p.wave) { g.strokeStyle = '#ffe2c0'; g.lineWidth = 6 * a + 1; g.beginPath(); g.arc(p.x, p.y, p.s * (1 - a * a) + 4, 0, TAU); g.stroke(); }
      else put(p.sp, p.x, p.y, 0, p.s * (0.4 + a * 0.6));
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (i = 0; i < parts.length; i++) if (parts[i].smoke) { g.globalAlpha = parts[i].t / parts[i].life; put(SP.smoke, parts[i].x, parts[i].y, 0, parts[i].s); }
    g.globalAlpha = 1;

    if (deadT <= 0 && !(P.inv > 0 && P.inv < 2.1 && Math.floor(P.inv * 14) % 2 && state === 'play')) {
      g.save(); g.translate(P.x, P.y); g.scale(1 - Math.abs(P.tilt) * 0.22, 1); g.rotate(P.tilt * 0.14); put(SP.hero, 0, 0); g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(P.x, P.y, 3, 0, TAU); g.fill(); g.strokeStyle = '#ff4f7b'; g.lineWidth = 1.5; g.stroke();
      if (P.shield > 0) { g.strokeStyle = 'rgba(185,162,255,' + (P.shield < 2 && Math.floor(P.shield * 8) % 2 ? 0.2 : 0.85) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(P.x, P.y, 44 + Math.sin(time * 8) * 2, 0, TAU); g.stroke(); g.fillStyle = 'rgba(150,120,255,.14)'; g.fill(); }
    }
    /* enemy bullets on top so they stay readable */
    for (i = 0; i < orbs.length; i++) { var o = orbs[i]; put(SP[o.sp], o.x, o.y); }

    g.textAlign = 'center';
    for (i = 0; i < nums.length; i++) { var n = nums[i]; g.globalAlpha = clamp(n.t * 2, 0, 1); g.font = '800 ' + n.s + 'px Manrope, system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(10,6,24,.75)'; g.strokeText(n.text, n.x, n.y); g.fillStyle = n.c; g.fillText(n.text, n.x, n.y); }
    g.globalAlpha = 1;
    if (flash > 0) { g.fillStyle = 'rgba(255,240,225,' + flash * (reduce ? 0.15 : 0.6) + ')'; g.fillRect(VL - 30, VT - 30, VR - VL + 60, VB - VT + 60); }
    hud();
  }
  function drawBoss() {
    var b = boss, sp = SP['boss' + level], tel = b.mode === 'tele', i;
    if (tel && b.atk === 'beam') b.beams.forEach(function (x) { g.fillStyle = 'rgba(255,70,100,' + (0.12 + 0.18 * (Math.floor(b.t * 10) % 2)) + ')'; g.fillRect(x - 30, b.y + 40, 60, H - b.y); g.fillStyle = '#ff5a6e'; g.fillRect(x - 1, b.y + 40, 2, H - b.y); });
    if (tel && b.atk === 'charge') { g.fillStyle = 'rgba(255,70,100,' + (0.1 + 0.14 * (Math.floor(b.t * 9) % 2)) + ')'; g.fillRect(b.aimX - 90, b.y, 180, Math.min(H - 190, b.aimY) - b.y + 90); }
    var jit = tel ? 3 : 0, pulse = 1 + Math.sin(time * 3) * 0.015;
    put(sp, b.x + rnd(-jit, jit), b.y + rnd(-jit, jit), Math.sin(time * 1.4) * 0.03, pulse);
    if (b.flash > 0 || (tel && Math.floor(b.t * 10) % 2)) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = b.flash > 0 ? 0.55 : 0.35; put(sp, b.x, b.y, Math.sin(time * 1.4) * 0.03, pulse); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (level === 3 && b.mode !== 'dying') {
      g.strokeStyle = '#4a1c28'; g.lineCap = 'round';
      [[time * 3, 56, 4], [time * 0.4, 38, 7]].forEach(function (h) { g.lineWidth = h[2]; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + Math.cos(h[0]) * h[1], b.y + Math.sin(h[0]) * h[1]); g.stroke(); });
    }
    if (tel && b.atk !== 'rain' && b.atk !== 'beam' && b.atk !== 'charge') { g.strokeStyle = '#ffd27a'; g.lineWidth = 3; var r = 160 * (1 - b.t / TELE[b.atk]) + 30; g.beginPath(); g.arc(b.x, b.y + 30, r, 0, TAU); g.stroke(); }
    if (b.mode === 'fire' && b.atk === 'beam') b.beams.forEach(function (x) {
      g.globalCompositeOperation = 'lighter';
      for (i = 0; i < 3; i++) { var w = [60, 34, 14][i] + Math.sin(time * 50 + i) * 4; g.fillStyle = ['rgba(255,60,120,.35)', 'rgba(255,150,120,.6)', '#fff6e8'][i]; g.fillRect(x - w / 2, b.y + 40, w, H - b.y + 40); }
      g.globalCompositeOperation = 'source-over';
    });
  }
  function hud() {
    var i, top = Math.max((60 - oy) / S, 0);
    g.textAlign = 'left';
    for (i = 0; i < P.max; i++) {
      var x = 20 + i * 22, y = top + 12;
      g.fillStyle = i < P.hp ? '#ff6f8a' : 'rgba(255,255,255,.18)';
      g.beginPath(); g.moveTo(x, y + 7); g.bezierCurveTo(x - 12, y - 2, x - 6, y - 11, x, y - 4); g.bezierCurveTo(x + 6, y - 11, x + 12, y - 2, x, y + 7); g.fill();
    }
    for (i = 0; i < 5; i++) { g.fillStyle = i < P.lv ? { spread: '#ffb27a', laser: '#6fd0ff', homing: '#8ef5c8' }[P.weapon] : 'rgba(255,255,255,.18)'; g.fillRect(12 + i * 15, top + 28, 12, 5); }
    g.font = '800 11px Manrope, system-ui, sans-serif'; g.fillStyle = '#f3e9dc'; g.fillText(T[P.weapon].toUpperCase(), 90, top + 35);
    g.textAlign = 'right'; g.font = 'italic 300 26px Fraunces, Georgia, serif'; g.fillText(score.toLocaleString(), FW - 12, top + 18);
    var left = Math.round(10421 * (1 - progress()));
    g.font = '600 11px Manrope, system-ui, sans-serif'; g.fillStyle = 'rgba(243,233,220,.75)'; g.fillText(left.toLocaleString() + ' ' + T.km, FW - 12, top + 35);
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(12, top + 44, FW - 24, 2); g.fillStyle = '#ffb27a'; g.fillRect(12, top + 44, (FW - 24) * progress(), 2);
    g.textAlign = 'center';
    if (boss && boss.mode !== 'dying') {
      var w = FW - 80;
      g.fillStyle = 'rgba(10,6,24,.7)'; g.fillRect(40, top + 66, w, 10);
      g.fillStyle = ['#ffb27a', '#ff7d5a', '#ff4f7b'][boss.phase]; g.fillRect(40, top + 66, w * boss.hp / boss.max, 10);
      g.fillStyle = '#06070f'; g.fillRect(40 + w * 0.33, top + 66, 2, 10); g.fillRect(40 + w * 0.66, top + 66, 2, 10);
      g.fillStyle = '#f3e9dc'; g.font = 'italic 300 18px Fraunces, Georgia, serif'; g.fillText(T.bosses[level], FW / 2, top + 96);
    }
    if (banner > 0) {
      g.globalAlpha = clamp(Math.min(banner, (3 - banner) * 2), 0, 1);
      g.fillStyle = '#ffb27a'; g.font = '800 12px Manrope, system-ui, sans-serif'; g.fillText((T.level + ' ' + (level + 1)).toUpperCase(), FW / 2, H * 0.34);
      g.fillStyle = '#fff4e6'; g.font = 'italic 300 46px Fraunces, Georgia, serif'; g.fillText(T.levels[level], FW / 2, H * 0.34 + 50);
      g.globalAlpha = 1;
    }
    if (warnT > 0) {
      var on = Math.floor(warnT * 5) % 2;
      g.fillStyle = 'rgba(255,50,90,' + (on ? 0.28 : 0.14) + ')'; g.fillRect(VL, H * 0.36, VR - VL, 90);
      g.fillStyle = '#fff'; g.font = '800 14px Manrope, system-ui, sans-serif'; g.fillText(T.warn, FW / 2, H * 0.36 + 34);
      g.font = 'italic 300 34px Fraunces, Georgia, serif'; g.fillText(T.bosses[level], FW / 2, H * 0.36 + 72);
    }
  }

  /* ───────── loop ───────── */
  var last = 0, shownBombs = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.034, Math.max(0, (now - last) / 1000)); last = now;
    if (state === 'play') {
      if (freeze > 0) freeze -= dt;
      else { update(dt); effects(dt); }
    } else if (state !== 'pause') { effects(dt); }
    render(state === 'pause' || freeze > 0 ? 0 : dt);
    if (P && P.bombs !== shownBombs) { shownBombs = P.bombs; bombN.textContent = P.bombs; bombBtn.setAttribute('aria-label', T.bomb + ' ' + P.bombs); }
  }

  resize(); buildSprites(); menu();
  /* debug: ?level=2&boss=1&god=1&weapon=laser&lv=5 */
  if (params.has('level') || params.has('boss')) {
    begin(clamp((+params.get('level') || 1) - 1, 0, 3));
    if (params.has('boss')) { wave = WAVES[level].length; }
    if (params.get('weapon') && T[params.get('weapon')]) P.weapon = params.get('weapon');
    if (params.has('lv')) P.lv = clamp(+params.get('lv') || 1, 1, 5);
  }
  if (params.has('debug')) window.__sky = { info: function () { return { state: state, level: level, wave: wave, boss: boss && { hp: boss.hp, phase: boss.phase, atk: boss.atk, mode: boss.mode }, foes: foes.length, orbs: orbs.length, hp: P && P.hp, lv: P && P.lv }; }, aim: function (x) { P.tx = x; }, hit: function (n) { if (boss) damageBoss(n); }, bomb: useBomb, collect: collect };
  requestAnimationFrame(frame);
})();
