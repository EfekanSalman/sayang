/* Dua Legenda — a crowd-battle beat'em up drawn from Turkic and Indonesian folk epics.
   One mechanic, two heroes (tag), four stages, four bosses. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var params = new URLSearchParams(location.search);
  var TEST = params.has('level') || params.has('boss') || params.has('god');
  var GOD = params.get('god') === '1';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { if (TEST) return; try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ───────── texts ───────── */
  var TXT = {
    id: {
      back: '← Permainan', sound: 'Suara', muted: 'Senyap', pause: 'Jeda', eyebrow: 'Dua pahlawan · dua negeri', title: 'Dua Legenda',
      intro: 'Selcan Hatun dari kisah Dede Korkut dan Sawerigading dari La Galigo bertarung berdampingan. Ganti pahlawan kapan saja.',
      start: 'Bertarung', resume: 'Lanjutkan', restart: 'Ulangi babak', menu: 'Menu', paused: 'Jeda',
      help: 'Keyboard: WASD/panah gerak · J serang · K lempar ke udara · L jurus · Spasi menghindar · Shift ganti · I pamungkas · P jeda',
      attack: 'SERANG', heavy: 'ANGKAT', skill: 'JURUS', dodge: 'ELAK', tag: 'GANTI', ulti: 'ULTI',
      go: 'MAJU →', combo: 'KOMBO', duo: 'PAMUNGKAS BERDUA', lvl: 'Lv', levelup: 'Naik level', choose: 'Pilih satu kekuatan',
      dead: 'Istirahat sebentar', deadText: 'Kalian bangkit lagi dari titik terakhir, dengan nyawa penuh.', again: 'Bangkit',
      clear: 'Babak selesai', next: 'Babak berikutnya', win: 'Dua legenda menang', winText: 'Dari padang rumput sampai laut Sulawesi: selalu lebih kuat berdua.',
      skip: 'Ketuk untuk mulai', warn: 'Awas', weak: 'LENGAH!', loot: 'Jimat: serangan +6%',
      levels: ['Padang Stepa', 'Cerobong Peri', 'Rimba Jawa', 'Pantai Sulawesi'],
      lines: ['Dalam kisah Dede Korkut, Tepegöz adalah raksasa bermata satu.', 'Karakoncolos: makhluk musim dingin dari cerita rakyat Anatolia.', 'Buto Ijo, raksasa hijau dari dongeng Jawa, sedang lapar.', 'Di dekat phinisi, seekor naga laut bangkit. Kisah yang ini milik permainan.'],
      bosses: ['Tepegöz', 'Karakoncolos', 'Buto Ijo', 'Naga Laut'],
      perks: { dmg: ['Baja Tajam', 'Serangan +15%'], spd: ['Angin Cepat', 'Serang 12% lebih cepat'], hp: ['Jantung Kuat', 'Nyawa +25, pulih penuh'], leech: ['Obat Luka', 'Setiap musuh tumbang memulihkan nyawa'], arrow: ['Jurus Ganda', 'Jurus melepas satu proyektil lagi'], rage: ['Semangat', 'Pamungkas terisi 30% lebih cepat'], crit: ['Mata Elang', 'Peluang kritis +12%'], nova: ['Langkah Guntur', 'Mengelak melukai musuh sekitar'], air: ['Penguasa Udara', 'Serangan ke musuh di udara +35%'], cd: ['Napas Panjang', 'Jurus lebih sering'] }
    },
    tr: {
      back: '← Oyunlar', sound: 'Ses', muted: 'Sessiz', pause: 'Duraklat', eyebrow: 'İki kahraman · iki diyar', title: 'İki Destan',
      intro: 'Dede Korkut’tan Selcan Hatun ile La Galigo’dan Sawerigading omuz omuza. Kahramanı istediğin an değiştir.',
      start: 'Savaşa gir', resume: 'Devam', restart: 'Bölümü baştan', menu: 'Menü', paused: 'Duraklatıldı',
      help: 'Klavye: WASD/oklar hareket · J vur · K havaya savur · L hüner · Boşluk kaçın · Shift değiş · I ulti · P duraklat',
      attack: 'VUR', heavy: 'SAVUR', skill: 'HÜNER', dodge: 'KAÇ', tag: 'DEĞİŞ', ulti: 'ULTİ',
      go: 'İLERİ →', combo: 'KOMBO', duo: 'İKİLİ ULTİ', lvl: 'Sv', levelup: 'Seviye atladın', choose: 'Bir güç seç',
      dead: 'Bir soluk al', deadText: 'Son duraktan, tam canla ayağa kalkacaksınız.', again: 'Kalk',
      clear: 'Bölüm tamam', next: 'Sonraki bölüm', win: 'İki destan kazandı', winText: 'Bozkırdan Sulawesi denizine: ikisi birlikte hep daha güçlü.',
      skip: 'Başlamak için dokun', warn: 'Dikkat', weak: 'AÇIK VERDİ!', loot: 'Tılsım: saldırı +%6',
      levels: ['Bozkır', 'Peribacaları', 'Java Ormanı', 'Sulawesi Kıyısı'],
      lines: ['Dede Korkut anlatılarında Tepegöz tek gözlü bir devdir.', 'Karakoncolos: Anadolu halk anlatılarının kış yaratığı.', 'Java masallarının yeşil devi Buto Ijo acıkmış.', 'Phinisi’nin yanında bir deniz ejderi yükseliyor. Bu kısım oyuna özgü.'],
      bosses: ['Tepegöz', 'Karakoncolos', 'Buto Ijo', 'Deniz Ejderi'],
      perks: { dmg: ['Keskin Çelik', 'Hasar +%15'], spd: ['Yel Gibi', 'Saldırı %12 daha hızlı'], hp: ['Koca Yürek', 'Can +25, tam iyileş'], leech: ['Merhem', 'Her düşen düşman can verir'], arrow: ['Çifte Hüner', 'Hüner bir mermi daha atar'], rage: ['Coşku', 'Ulti %30 daha hızlı dolar'], crit: ['Şahin Gözü', 'Kritik şansı +%12'], nova: ['Gök Adımı', 'Kaçınma çevreyi vurur'], air: ['Hava Ustası', 'Havadaki düşmana +%35'], cd: ['Uzun Soluk', 'Hüner daha sık'] }
    },
    en: {
      back: '← Games', sound: 'Sound', muted: 'Muted', pause: 'Pause', eyebrow: 'Two heroes · two lands', title: 'Two Legends',
      intro: 'Selcan Hatun of the Book of Dede Korkut and Sawerigading of La Galigo fight side by side. Swap any time.',
      start: 'Fight', resume: 'Resume', restart: 'Restart stage', menu: 'Menu', paused: 'Paused',
      help: 'Keyboard: WASD/arrows move · J attack · K launch · L skill · Space dodge · Shift swap · I ultimate · P pause',
      attack: 'HIT', heavy: 'LAUNCH', skill: 'SKILL', dodge: 'DODGE', tag: 'SWAP', ulti: 'ULT',
      go: 'GO →', combo: 'COMBO', duo: 'DUO ULTIMATE', lvl: 'Lv', levelup: 'Level up', choose: 'Choose one power',
      dead: 'Catch your breath', deadText: 'You rise again from the last checkpoint at full health.', again: 'Rise',
      clear: 'Stage clear', next: 'Next stage', win: 'Two legends prevail', winText: 'From the steppe to the Sulawesi sea: always stronger together.',
      skip: 'Tap to begin', warn: 'Warning', weak: 'EXPOSED!', loot: 'Charm: damage +6%',
      levels: ['The Steppe', 'Fairy Chimneys', 'Javanese Forest', 'Sulawesi Shore'],
      lines: ['In the tales of Dede Korkut, Tepegöz is a one-eyed giant.', 'Karakoncolos: a winter creature of Anatolian folklore.', 'Buto Ijo, the green giant of Javanese tales, is hungry.', 'Beside the phinisi a sea serpent rises. This part is the game’s own.'],
      bosses: ['Tepegöz', 'Karakoncolos', 'Buto Ijo', 'Sea Naga'],
      perks: { dmg: ['Keen Steel', 'Damage +15%'], spd: ['Like the Wind', 'Attack 12% faster'], hp: ['Great Heart', '+25 health, full heal'], leech: ['Salve', 'Every fallen foe heals you'], arrow: ['Twin Craft', 'Skill fires one more projectile'], rage: ['Fervour', 'Ultimate fills 30% faster'], crit: ['Hawk Eye', '+12% critical chance'], nova: ['Thunder Step', 'Dodging hurts nearby foes'], air: ['Sky Master', '+35% against airborne foes'], cd: ['Long Breath', 'Skill comes back sooner'] }
    }
  };
  var T = TXT[get('lang')] || TXT.id;
  document.documentElement.lang = TXT[get('lang')] ? get('lang') : 'id';

  /* ───────── dom ───────── */
  function $(id) { return document.getElementById(id); }
  var cv = $('stage'), g = cv.getContext('2d'), ui = $('ui'), pad = $('pad'), pauseBtn = $('pause'), muteBtn = $('mute');
  var W = 0, H = 0, S = 1, VW = 800, VH = 450, GY = 280, DEPTH = 100;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth || 800; H = window.innerHeight || 600;
    cv.width = W * dpr; cv.height = H * dpr;
    var portrait = H > W;
    S = portrait ? Math.min(W / 440, H / 760) : Math.min(H / 450, W / 640);
    S = Math.max(S, 0.45);
    VW = W / S; VH = H / S;
    DEPTH = portrait ? 120 : 100;
    GY = portrait ? VH * 0.55 : VH - DEPTH - 62;
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    layers = null;
  }

  /* ───────── audio ───────── */
  var AC = null, master = null, noiseBuf = null, muted = get('legend_mute') === '1', beat = 0, nextT = 0;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    AC = new C(); master = AC.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.4, AC.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, audio, true); });
  function tone(f, dur, type, vol, slide, at) {
    if (!AC || muted) return;
    var t = at || AC.currentTime, o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
    a.gain.setValueAtTime(vol || 0.1, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(a); a.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq, at) {
    if (!AC || muted) return;
    var t = at || AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 1200;
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(a); a.connect(master); s.start(t); s.stop(t + dur);
  }
  var lastSfx = {};
  function sfx(n) {
    if (!AC || muted) return;
    if (AC.currentTime - (lastSfx[n] || 0) < 0.045) return;
    lastSfx[n] = AC.currentTime;
    if (n === 'swing') noise(0.08, 0.12, 2400);
    else if (n === 'hit') { noise(0.09, 0.3, 800); tone(150, 0.09, 'triangle', 0.18, 0.4); }
    else if (n === 'heavy') { noise(0.2, 0.4, 400); tone(95, 0.22, 'sine', 0.35, 0.35); }
    else if (n === 'arrow') tone(900, 0.12, 'sawtooth', 0.05, 0.35);
    else if (n === 'hurt') tone(220, 0.2, 'sawtooth', 0.12, 0.45);
    else if (n === 'coin') tone(1100, 0.1, 'sine', 0.09, 1.5);
    else if (n === 'dodge') noise(0.14, 0.14, 3800);
    else if (n === 'ulti') { tone(130, 0.9, 'sawtooth', 0.16, 4); noise(0.8, 0.25, 600); }
    else if (n === 'level') [0, 1, 2, 3].forEach(function (i) { tone(440 * Math.pow(2, [0, 4, 7, 12][i] / 12), 0.25, 'triangle', 0.12, 0, AC.currentTime + i * 0.09); });
    else if (n === 'roar') { tone(70, 0.8, 'sawtooth', 0.22, 0.6); noise(0.7, 0.2, 250); }
  }
  /* music: a maqam-like line in the Turkic stages, a pentatonic gamelan-like line in the Indonesian ones */
  var SCALES = [[0, 1, 4, 5, 7, 8, 10], [0, 1, 4, 5, 7, 8, 11], [0, 2, 5, 7, 9], [0, 1, 5, 7, 8]];
  var RIFF = [0, 0, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 3, 1];
  function music() {
    if (!AC || muted || (mode !== 'play')) return;
    var step = boss ? 0.16 : 0.2;
    if (nextT < AC.currentTime) nextT = AC.currentTime + 0.05;
    while (nextT < AC.currentTime + 0.12) {
      var sc = SCALES[level], n = RIFF[(beat + (((beat / 32) | 0) % 2) * 3) % 16] % sc.length;
      var f = (level < 2 ? 220 : 294) * Math.pow(2, sc[n] / 12);
      if (beat % 2 === 0 || boss) tone(f, level < 2 ? 0.2 : 0.55, level < 2 ? 'triangle' : 'sine', 0.05, 0, nextT);
      if (level >= 2 && beat % 4 === 2) tone(f * 2.01, 0.5, 'sine', 0.025, 0, nextT);
      if (beat % 4 === 0) tone(level >= 2 ? f / 4 : 80, 0.22, 'sine', 0.16, 0.5, nextT);
      if (beat % 8 === 4 || (boss && beat % 4 === 2)) noise(0.07, 0.07, 1800, nextT);
      nextT += step; beat++;
    }
  }

  /* ───────── sprites: ornamented shadow-puppet parts ───────── */
  var RES = 2;
  function mk(w, h, px, py, draw) {
    var c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES;
    var x = c.getContext('2d'); x.scale(RES, RES); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
    return { c: c, w: w, h: h, px: px, py: py };
  }
  function blit(x, s) { x.drawImage(s.c, -s.px, -s.py, s.w, s.h); }
  var INK = '#1b0c14', GOLD = '#f2c14e';
  function shape(x, pts, fill, lw) {
    x.beginPath(); x.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 4) x.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = lw || 2; x.strokeStyle = INK; x.stroke();
  }
  function dots(x, cx, cy, dx, dy, n, r, c) {
    x.fillStyle = c || GOLD;
    for (var i = 0; i < n; i++) { x.beginPath(); x.arc(cx + dx * i, cy + dy * i, r, 0, TAU); x.fill(); }
  }
  function disc(x, cx, cy, r, fill, lw) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = fill; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
  function rosette(x, cx, cy, r, c) { for (var i = 0; i < 8; i++) disc(x, cx + Math.cos(i * TAU / 8) * r, cy + Math.sin(i * TAU / 8) * r, r * 0.38, c || GOLD); disc(x, cx, cy, r * 0.5, '#8c1f3a'); }

  function humanoid(d) {
    var p = {};
    p.thigh = mk(20, 34, 10, 5, function (x) { shape(x, [3, 4, 10, -1, 17, 4, 18, 20, 14, 31, 10, 34, 6, 31, 2, 20, 3, 4], d.pants); dots(x, 10, 10, 0, 6, 3, 1.3, d.trim); });
    p.shin = mk(24, 34, 10, 4, function (x) { shape(x, [5, 2, 10, 0, 15, 2, 15, 18, 13, 26, 23, 29, 22, 33, 12, 34, 5, 32, 4, 18, 5, 2], d.boots); x.strokeStyle = d.trim; x.lineWidth = 2; x.beginPath(); x.moveTo(5, 9); x.lineTo(15, 9); x.stroke(); });
    p.upper = mk(16, 28, 8, 5, function (x) { shape(x, [2, 4, 8, -1, 14, 4, 13, 18, 11, 26, 8, 28, 5, 26, 3, 16, 2, 4], d.cloth); disc(x, 8, 5, 5, d.trim, 1.5); });
    p.fore = mk(14, 28, 7, 4, function (x) { shape(x, [3, 2, 7, 0, 11, 2, 11, 16, 9, 22, 7, 23, 5, 22, 3, 14, 3, 2], d.cloth); shape(x, [3, 16, 7, 14, 11, 16, 11, 19, 11, 22, 7, 23, 3, 22, 3, 16], d.trim, 1); disc(x, 7, 24, 3.6, d.skin, 1.4); });
    p.torso = mk(50, 62, 25, 52, function (x) {
      shape(x, [13, 6, 25, 0, 37, 6, 42, 18, 34, 34, 40, 50, 44, 60, 25, 55, 6, 60, 10, 50, 16, 34, 8, 18, 13, 6], d.cloth, 2.2);
      shape(x, [19, 6, 25, 14, 31, 6, 29, 22, 27, 34, 25, 36, 23, 34, 21, 22, 19, 6], d.inner, 1.4);
      shape(x, [14, 32, 25, 37, 36, 32, 36, 36, 36, 40, 25, 45, 14, 40, 14, 32], d.sash, 1.6);
      rosette(x, 25, 40, 4.5);
      dots(x, 11, 55, 4.7, -0.3, 7, 1.4, d.trim);
      dots(x, 16, 13, 0.4, 5, 4, 1.2, d.trim); dots(x, 34, 13, -0.4, 5, 4, 1.2, d.trim);
    });
    p.head = mk(64, 66, 30, 50, d.head);
    p.weapon = d.weapon;
    p.back = d.back || null;
    p.d = d;
    return p;
  }
  /* profile face in the puppet tradition: long nose line, big painted eye */
  function face(x, skin, angry) {
    shape(x, [20, 30, 22, 20, 34, 21, 43, 24, 43, 33, 49, 40, 43, 41, 43, 47, 34, 50, 22, 50, 20, 40, 20, 30, 20, 30], skin, 1.8);
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(37, 32, 4.4, 2.6, 0.1, 0, TAU); x.fill();
    disc(x, 38.4, 32, 1.9, angry ? '#d8263c' : INK);
    x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.moveTo(31, angry ? 25 : 28); x.quadraticCurveTo(37, 25, 43, angry ? 30 : 28); x.stroke();
    x.lineWidth = 1.6; x.beginPath(); x.moveTo(38, 43); x.lineTo(43, 43); x.stroke();
  }

  var SPR = {};
  function buildSprites() {
    SPR.selcan = humanoid({
      cloth: '#b3243f', inner: '#f3e3c3', sash: '#1f6f78', pants: '#1f4d6b', boots: '#7a2b1f', trim: GOLD, skin: '#f0c4a0',
      head: function (x) {
        shape(x, [24, 26, 2, 34, 10, 62, 18, 54, 22, 58, 26, 46, 30, 30, 24, 26], '#2a1018');
        face(x, '#f0c4a0'); disc(x, 33, 40, 3, 'rgba(216,60,80,.45)');
        shape(x, [18, 27, 30, 6, 45, 24, 34, 21, 22, 28, 20, 40, 17, 34, 18, 27], '#2a1018');
        shape(x, [19, 24, 30, 9, 45, 23, 33, 19, 19, 24], '#b3243f'); dots(x, 24, 21, 4.6, -0.6, 5, 1.6);
        shape(x, [28, 13, 24, 0, 34, 3, 32, 8, 31, 12], '#1f6f78', 1.4); rosette(x, 30, 14, 3.4);
        disc(x, 22, 44, 2.4, GOLD, 1);
      },
      weapon: mk(20, 72, 10, 60, function (x) { shape(x, [8, 52, 6, 30, 10, 2, 20, 18, 13, 34, 12, 46, 12, 52], '#e8eef5'); shape(x, [2, 51, 10, 55, 18, 51, 17, 56, 10, 59, 3, 56], GOLD, 1.4); shape(x, [8, 58, 10, 57, 12, 58, 12, 66, 10, 71, 8, 66], '#4a1c14', 1.4); }),
      back: mk(30, 56, 20, 36, function (x) { x.strokeStyle = '#6b3418'; x.lineWidth = 4; x.beginPath(); x.moveTo(22, 4); x.quadraticCurveTo(-6, 28, 22, 52); x.stroke(); x.strokeStyle = '#f3e3c3'; x.lineWidth = 1; x.beginPath(); x.moveTo(22, 4); x.lineTo(22, 52); x.stroke(); shape(x, [6, 12, 14, 8, 22, 40, 16, 44, 12, 42], '#8c1f3a'); dots(x, 9, 8, 3, -1, 3, 2.2, '#f3e3c3'); })
    });
    SPR.sawe = humanoid({
      cloth: '#1d5c4a', inner: '#c8824f', sash: '#c0392b', pants: '#2b1f47', boots: '#3a2313', trim: GOLD, skin: '#c8824f',
      head: function (x) {
        shape(x, [22, 28, 12, 34, 16, 48, 22, 46, 26, 40], '#140a10');
        face(x, '#c8824f');
        shape(x, [17, 29, 22, 6, 46, 24, 36, 20, 24, 22, 20, 30], '#c0392b', 2);
        shape(x, [20, 18, 8, 2, 26, 9, 34, 2, 36, 16, 28, 13], '#c0392b', 1.8);
        dots(x, 22, 21, 4.4, -0.3, 6, 1.6); rosette(x, 33, 15, 3.2);
        x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(36, 40); x.quadraticCurveTo(40, 38, 45, 41); x.stroke();
      },
      weapon: mk(18, 118, 9, 78, function (x) { x.strokeStyle = INK; x.lineWidth = 5.5; x.beginPath(); x.moveTo(9, 24); x.lineTo(9, 114); x.stroke(); x.strokeStyle = '#8a5a2b'; x.lineWidth = 3; x.stroke(); shape(x, [9, 0, 17, 14, 11, 26, 9, 28, 7, 26, 1, 14, 9, 0], '#e8eef5'); shape(x, [4, 27, 9, 25, 14, 27, 13, 34, 9, 40, 5, 34], '#c0392b', 1.2); dots(x, 9, 48, 0, 12, 4, 2); }),
      back: mk(30, 56, 20, 36, function (x) { shape(x, [18, 4, 0, 30, 8, 54, 16, 40, 24, 46, 22, 20], '#7b1e3b'); dots(x, 10, 44, 2, -7, 4, 1.6); })
    });
    var minion = function (cloth, skin, horn, wpn) {
      return humanoid({
        cloth: cloth, inner: INK, sash: '#d98a2b', pants: '#2a1830', boots: '#1d1016', trim: '#d9a441', skin: skin,
        head: function (x) {
          face(x, skin, true);
          shape(x, [18, 30, 24, 8, 44, 25, 33, 22, 22, 30], cloth, 2);
          shape(x, [26, 18, horn ? 14 : 22, 0, 33, 16], '#eadcc0', 1.6); shape(x, [36, 19, horn ? 52 : 44, 4, 42, 23], '#eadcc0', 1.6);
          x.fillStyle = '#fff'; x.beginPath(); x.moveTo(39, 43); x.lineTo(41, 49); x.lineTo(43, 43); x.fill();
        },
        weapon: wpn
      });
    };
    var club = mk(22, 60, 11, 50, function (x) { shape(x, [8, 50, 4, 20, 3, 8, 11, -2, 19, 8, 18, 20, 14, 50, 11, 56, 8, 50], '#7a4a24'); dots(x, 8, 10, 3, 5, 3, 2.4, '#e8eef5'); });
    var spear = mk(14, 100, 7, 66, function (x) { x.strokeStyle = '#8a5a2b'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(7, 16); x.lineTo(7, 96); x.stroke(); shape(x, [7, 0, 13, 10, 7, 20, 1, 10, 7, 0], '#cfd8e0', 1.4); });
    var bow = mk(24, 56, 8, 28, function (x) { x.strokeStyle = '#6b3418'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(6, 2); x.quadraticCurveTo(28, 28, 6, 54); x.stroke(); x.strokeStyle = '#f3e3c3'; x.lineWidth = 1; x.beginPath(); x.moveTo(6, 2); x.lineTo(6, 54); x.stroke(); });
    var skins = [['#6b3d8f', '#b7a2c9'], ['#2f5d8a', '#c7dbe8'], ['#8a3a22', '#8fb45a'], ['#14606b', '#86c7bd']];
    SPR.foes = skins.map(function (s, i) {
      return { grunt: minion(s[0], s[1], i % 2, club), spear: minion('#7a2b3f', s[1], 1, spear), archer: minion('#3d5a34', s[1], 0, bow), brute: minion('#5b2a1a', s[1], 1, club), bomber: minion('#a8561f', s[1], 0, null) };
    });
    SPR.shield = mk(34, 56, 17, 28, function (x) { shape(x, [3, 6, 17, -2, 31, 6, 33, 34, 17, 55, 1, 34, 3, 6], '#8c6a2f', 2.5); rosette(x, 17, 24, 9); });
    SPR.bat = mk(80, 40, 40, 20, function (x) { shape(x, [40, 14, 58, -4, 79, 8, 66, 12, 66, 24, 54, 18, 48, 30, 40, 26, 32, 30, 26, 18, 14, 24, 14, 12, 1, 8, 22, -4, 40, 14], '#4b2a66'); disc(x, 40, 20, 9, '#7d4a9c', 2); disc(x, 37, 18, 2.2, '#ffe27a'); disc(x, 43, 18, 2.2, '#ffe27a'); });
    buildBossSprites();
  }
  function buildBossSprites() {
    var giant = function (body, belly, horn, eyes, extra) {
      return mk(220, 250, 110, 244, function (x) {
        shape(x, [66, 170, 50, 210, 52, 232, 40, 246, 96, 246, 90, 214, 104, 180], body, 4);
        shape(x, [130, 180, 140, 214, 128, 246, 186, 246, 172, 232, 170, 200, 160, 170], body, 4);
        shape(x, [56, 82, 110, 46, 170, 80, 196, 130, 170, 176, 112, 200, 56, 180, 30, 130, 56, 82], body, 4);
        shape(x, [74, 118, 112, 100, 152, 118, 162, 156, 114, 186, 70, 158, 74, 118], belly, 3);
        shape(x, [56, 168, 112, 190, 170, 166, 178, 186, 150, 200, 112, 222, 76, 202, 48, 188, 56, 168], '#7b1e3b', 3);
        dots(x, 62, 184, 10, 2.2, 6, 3); dots(x, 122, 196, 9, -3, 6, 3);
        shape(x, [66, 36, 110, -2, 156, 34, 176, 76, 140, 104, 110, 112, 80, 104, 46, 76, 66, 36], body, 4);
        horn(x); eyes(x);
        shape(x, [76, 80, 110, 96, 146, 78, 136, 100, 110, 106, 86, 100, 76, 80], '#4a0f1c', 3);
        x.fillStyle = '#fff6e0';
        [[84, 84, 90, 98, 95, 88], [128, 88, 134, 98, 139, 82]].forEach(function (t) { x.beginPath(); x.moveTo(t[0], t[1]); x.lineTo(t[2], t[3]); x.lineTo(t[4], t[5]); x.fill(); });
        rosette(x, 112, 150, 14); if (extra) extra(x);
      });
    };
    SPR.tepegoz = giant('#8a6a9e', '#c4a9c9', function (x) { shape(x, [96, 16, 108, -6, 126, 14], '#eadcc0', 3); }, function (x) { disc(x, 110, 54, 21, '#fff', 4); disc(x, 114, 56, 11, '#d8263c'); disc(x, 117, 57, 5, INK); x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(76, 34); x.quadraticCurveTo(110, 20, 146, 32); x.stroke(); });
    SPR.karakoncolos = giant('#3a4a6e', '#9bb4d6', function (x) { shape(x, [72, 36, 30, 24, 28, -2, 56, 16, 96, 16], '#eadcc0', 3); shape(x, [150, 36, 192, 24, 194, -2, 166, 16, 126, 16], '#eadcc0', 3); }, function (x) { [86, 136].forEach(function (cx) { disc(x, cx, 56, 11, '#bfefff', 3); disc(x, cx + 2, 56, 4, INK); }); }, function (x) { x.strokeStyle = '#dbe9fa'; x.lineWidth = 3; for (var i = 0; i < 46; i++) { var px = 45 + (i * 37) % 135, py = 108 + (i * 53) % 70; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 4, py + 12); x.stroke(); } });
    SPR.buto = giant('#4f8f3a', '#a8cf6e', function (x) { shape(x, [60, 40, 44, 4, 82, 20, 110, -8, 138, 20, 178, 4, 160, 40, 110, 24, 60, 40], '#b3243f', 3); dots(x, 74, 30, 12, 0, 7, 3.5); }, function (x) { [86, 136].forEach(function (cx) { disc(x, cx, 56, 14, '#fff2b0', 4); disc(x, cx + 3, 57, 6, INK); }); disc(x, 112, 72, 9, '#3f7a30', 3); }, function (x) { x.strokeStyle = GOLD; x.lineWidth = 6; x.beginPath(); x.arc(112, 92, 42, 0.5, 2.6); x.stroke(); });
    SPR.naga = mk(190, 140, 92, 82, function (x) {
      shape(x, [40, 50, 6, 20, 2, 58, 26, 66, 10, 90, 46, 88], '#c0392b', 3);
      shape(x, [34, 46, 80, 10, 132, 40, 186, 62, 182, 76, 140, 80, 106, 76, 128, 96, 170, 96, 150, 120, 90, 122, 38, 104, 34, 46], '#14806f', 4);
      shape(x, [108, 76, 140, 88, 176, 94, 134, 104, 108, 76], '#4a0f1c', 2);
      x.fillStyle = '#fff6e0'; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(122 + i * 13, 79); x.lineTo(127 + i * 13, 93); x.lineTo(132 + i * 13, 80); x.fill(); }
      shape(x, [70, 26, 56, -2, 90, 8, 88, 0, 112, 26], GOLD, 3);
      disc(x, 108, 48, 13, '#ffe27a', 4); disc(x, 112, 48, 5, INK);
      for (var k = 0; k < 16; k++) { var px = 46 + (k % 5) * 14 + (k % 2) * 6, py = 56 + ((k / 5) | 0) * 14; x.strokeStyle = GOLD; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 7, 0.2, 2.9); x.stroke(); }
      x.strokeStyle = GOLD; x.lineWidth = 3; x.beginPath(); x.moveTo(176, 66); x.quadraticCurveTo(190, 40, 162, 30); x.stroke();
    });
  }

  /* ───────── backgrounds ───────── */
  var THEMES = [
    { sky: ['#2b2a6b', '#d9704f', '#f6c27a'], sun: '#ffe9b0', far: '#7a4a6e', mid: '#5b3350', ground: ['#b98a4a', '#6e4a2a'], deco: '#e3b56a' },
    { sky: ['#1b1f4f', '#7b4a86', '#f0a27c'], sun: '#fdf0ff', far: '#8a5c78', mid: '#b57566', ground: ['#c99a78', '#7a4c45'], deco: '#efc3a0' },
    { sky: ['#0d2a33', '#2f6f5c', '#c9d58a'], sun: '#f6ffd0', far: '#1f5247', mid: '#163b34', ground: ['#6d7b52', '#323a28'], deco: '#a9b878' },
    { sky: ['#121a4a', '#8a3f72', '#ffa766'], sun: '#fff0c0', far: '#4a2f66', mid: '#23224f', ground: ['#a8733f', '#5a3620'], deco: '#d9a35c' }
  ];
  var layers = null, TILE = 900;
  function buildLayers() {
    var th = THEMES[level];
    function hills(x, base, amp, col, seed) {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, 300);
      for (var i = 0; i <= TILE; i += 30) x.lineTo(i, base - Math.abs(Math.sin(i / TILE * TAU * 2 + seed)) * amp - Math.sin(i / TILE * TAU * 5 + seed) * amp * 0.2);
      x.lineTo(TILE, 300); x.fill();
    }
    var far = mk(TILE, 300, 0, 300, function (x) {
      hills(x, 250, 90, th.far, level);
      if (level === 3) { x.fillStyle = 'rgba(255,190,130,.35)'; x.fillRect(0, 232, TILE, 68); for (var i = 0; i < 40; i++) x.fillRect((i * 97) % TILE, 240 + (i * 13) % 56, 30, 2); }
    });
    var mid = mk(TILE, 300, 0, 300, function (x) {
      var i, cx;
      if (level === 0) {
        hills(x, 285, 30, th.mid, 2);
        for (i = 0; i < 4; i++) { cx = 90 + i * 225; shape(x, [cx - 48, 272, cx - 48, 250, cx - 40, 240, cx, 208, cx + 40, 240, cx + 48, 250, cx + 48, 272], '#e8dcc0', 2.5); shape(x, [cx - 48, 250, cx, 262, cx + 48, 250, cx + 46, 256, cx, 268, cx - 46, 256, cx - 48, 250], '#a8323e', 1.5); shape(x, [cx - 11, 272, cx - 11, 254, cx, 248, cx + 11, 254, cx + 11, 272], '#5a2a2a', 1.5); dots(x, cx - 36, 259, 12, 0, 7, 2, '#1f6f78'); }
      } else if (level === 1) {
        for (i = 0; i < 9; i++) { cx = 40 + i * 100; var h = 90 + (i * 67) % 120; shape(x, [cx - 34, 300, cx - 20, 300 - h * 0.6, cx - 11, 300 - h, cx, 300 - h - 14, cx + 11, 300 - h, cx + 22, 300 - h * 0.6, cx + 36, 300], '#c98f78', 2.5); shape(x, [cx - 16, 300 - h + 4, cx, 300 - h - 38, cx + 16, 300 - h + 4, cx, 300 - h + 14, cx - 16, 300 - h + 4], '#6e4250', 2); disc(x, cx - 4, 300 - h * 0.5, 5, '#4a2a35'); disc(x, cx + 9, 300 - h * 0.28, 4, '#4a2a35'); }
      } else if (level === 2) {
        for (i = 0; i < 11; i++) { cx = 30 + i * 84; x.strokeStyle = th.mid; x.lineWidth = 9; x.beginPath(); x.moveTo(cx, 300); x.quadraticCurveTo(cx + 16, 220, cx + 4, 150 + (i * 31) % 60); x.stroke(); for (var k = 0; k < 6; k++) { x.save(); x.translate(cx + 4, 150 + (i * 31) % 60); x.rotate(-Math.PI + k * 0.62); shape(x, [0, 0, 30, -16, 66, 6, 34, 4, 0, 0], k % 2 ? '#1e5644' : '#2a6b4e', 1.2); x.restore(); } }
        for (i = 0; i < 2; i++) { cx = 220 + i * 450; [-1, 1].forEach(function (s) { for (var t = 0; t < 6; t++) { var w = 46 - t * 6, yy = 300 - (t + 1) * 24; x.fillStyle = '#56604a'; x.fillRect(s < 0 ? cx - 24 - w : cx + 24, yy, w, 23); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(s < 0 ? cx - 24 - w : cx + 24, yy, w, 23); } }); }
      } else {
        for (i = 0; i < 2; i++) { cx = 210 + i * 450; shape(x, [cx - 110, 240, cx - 60, 262, cx, 262, cx + 70, 262, cx + 130, 228, cx + 104, 280, cx + 60, 290, cx - 60, 290, cx - 90, 282, cx - 110, 240], '#4a2418', 3); x.strokeStyle = INK; x.lineWidth = 5; [-34, 40].forEach(function (mx, m) { x.beginPath(); x.moveTo(cx + mx, 262); x.lineTo(cx + mx, 70 + m * 20); x.stroke(); shape(x, [cx + mx + 3, 76 + m * 20, cx + mx + 74, 150, cx + mx + 62, 232, cx + mx + 30, 222, cx + mx + 3, 230], '#f3e3c3', 2); shape(x, [cx + mx - 3, 100 + m * 20, cx + mx - 40, 170, cx + mx - 52, 224, cx + mx - 28, 214, cx + mx - 3, 222], '#e8cfa6', 2); }); shape(x, [cx + 120, 236, cx + 170, 200, cx + 196, 196, cx + 160, 220, cx + 116, 244], '#f3e3c3', 1.5); }
      }
    });
    var ground = mk(TILE, 340, 0, 0, function (x) {
      var gr = x.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, th.ground[0]); gr.addColorStop(1, th.ground[1]);
      x.fillStyle = gr; x.fillRect(0, 0, TILE, 340);
      x.fillStyle = INK; x.fillRect(0, 0, TILE, 3); dots(x, 10, 9, 20, 0, 45, 2.6, th.deco);
      x.globalAlpha = 0.55;
      var i;
      if (level === 3) { x.strokeStyle = INK; x.lineWidth = 1.5; for (i = 24; i < 340; i += 26) { x.beginPath(); x.moveTo(0, i); x.lineTo(TILE, i); x.stroke(); for (var j = (i % 52) * 3; j < TILE; j += 150) { x.beginPath(); x.moveTo(j, i); x.lineTo(j, i + 26); x.stroke(); } } }
      else if (level === 2) { x.strokeStyle = INK; x.lineWidth = 1.5; for (i = 0; i < 70; i++) x.strokeRect((i * 131) % (TILE - 50), 20 + (i * 47) % 280, 46, 22); }
      else for (i = 0; i < 150; i++) { var px = (i * 131) % TILE, py = 18 + (i * 71) % 300; x.strokeStyle = th.deco; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 6, py); x.quadraticCurveTo(px - 2, py - 8, px, py); x.quadraticCurveTo(px + 3, py - 11, px + 7, py - 1); x.stroke(); }
      x.globalAlpha = 0.45; for (i = 0; i < 22; i++) rosette(x, 30 + (i * 211) % (TILE - 60), 34 + (i * 89) % 250, 5, th.deco);
    });
    layers = { far: far, mid: mid, ground: ground };
  }
  function drawBackground() {
    if (!layers) buildLayers();
    var th = THEMES[level], gr = g.createLinearGradient(0, 0, 0, GY);
    gr.addColorStop(0, th.sky[0]); gr.addColorStop(0.65, th.sky[1]); gr.addColorStop(1, th.sky[2]);
    g.fillStyle = gr; g.fillRect(-20, -20, VW + 40, GY + 40);
    var sx = VW * 0.74, sy = Math.max(70, GY - 230);
    g.globalAlpha = 0.18; disc(g, sx, sy, 62, th.sun); g.globalAlpha = 1; disc(g, sx, sy, 34, th.sun);
    function strip(s, par, y) { var o = -((cam * par) % TILE); for (var x = o; x < VW; x += TILE) g.drawImage(s.c, x, y, TILE + 1, s.h); }
    strip(layers.far, 0.15, GY - 300);
    strip(layers.mid, 0.45, GY - 297);
    for (var y = GY - 4; y < VH; y += 340) strip(layers.ground, 1, y);
  }

  /* ───────── state ───────── */
  var mode = 'title', level = 0, cam = 0, time = 0, hitstop = 0, shake = 0, flash = 0, slow = 0, banner = null;
  var enemies = [], shots = [], parts = [], texts = [], loot = [], hazards = [], boss = null, ally = null;
  var team, active, arena, waveIdx, waveQueue, spawnT, locked, combo, comboT, maxCombo, run, pendingLevel = 0, tagCd = 0, duoFx = 0;
  var ARENA_LEN = 640, ARENAS = 4;
  var unlocked = clamp(parseInt(get('legend_unlocked') || '0', 10) || 0, 0, 3), selected = unlocked;

  function freshRun() { return { lvl: 1, xp: 0, perks: {}, charm: 0, score: 0 }; }
  function loadRun() { try { var r = JSON.parse(get('legend_run')); if (r && r.perks) return r; } catch (e) { /* none */ } return freshRun(); }
  function perk(n) { return run.perks[n] || 0; }
  function maxHp() { return 120 + perk('hp') * 25 + (run.lvl - 1) * 6; }
  function hero(kind) { return { hero: true, kind: kind, x: 90, z: DEPTH * 0.55, y: 0, vy: 0, vx: 0, face: 1, hp: maxHp(), ulti: 0, state: 'idle', t: 0, step: 0, queued: false, inv: 0, skillCd: 0, dodgeCd: 0, walk: 0, hitDone: false, flash: 0 }; }

  function startLevel(n, bossOnly) {
    level = n; layers = null; run = TEST ? freshRun() : (n === 0 ? freshRun() : loadRun());
    if (n === 0 || TEST) pendingLevel = 0;
    if (TEST) run.lvl = 1 + n * 3;
    set('legend_run', JSON.stringify(run));
    team = [hero('selcan'), hero('sawe')]; active = 0;
    arena = bossOnly ? ARENAS : 0; maxCombo = 0;
    checkpoint();
    mode = 'intro'; screen('intro');
  }
  function checkpoint() {
    enemies = []; shots = []; parts = []; texts = []; loot = []; hazards = []; boss = null; ally = null;
    combo = 0; comboT = 0; hitstop = 0; shake = 0; slow = 0; flash = 0; banner = null; duoFx = 0; tagCd = 0;
    cam = arena * ARENA_LEN; locked = false; waveIdx = 0; waveQueue = []; spawnT = 0;
    team.forEach(function (h) { h.hp = maxHp(); h.y = 0; h.vy = 0; h.state = 'idle'; h.x = cam + VW * 0.22; h.inv = 1.5; });
  }

  /* ───────── waves ───────── */
  var WAVES = [
    ['gggg', 'ggsgg', 'gggaa', 'ggssg', 'ggbgg', 'gaafggg', 'ssggbg', 'bggaagg'],
    ['ggff', 'gggsff', 'aaggf', 'bgggs', 'ffffgg', 'xggxsg', 'bbggaa', 'fffxggb'],
    ['gggsxg', 'bggaff', 'ssggxx', 'bbffgg', 'gggaaax', 'bsgfsgb', 'xxxgggg', 'bbaaffgg'],
    ['ggssaf', 'bbggxf', 'aaaffgg', 'bsbsgg', 'xxffggs', 'bbbaagg', 'ffffsssg', 'bbxxaaggg']
  ];
  var KIND = { g: 'grunt', s: 'spear', a: 'archer', b: 'brute', f: 'bat', x: 'bomber' };
  var STATS = { grunt: { hp: 34, spd: 62, dmg: 7, range: 46, xp: 5 }, spear: { hp: 40, spd: 54, dmg: 9, range: 84, xp: 7 }, archer: { hp: 28, spd: 48, dmg: 7, range: 280, xp: 7 }, brute: { hp: 110, spd: 36, dmg: 14, range: 56, xp: 16 }, bat: { hp: 22, spd: 90, dmg: 6, range: 34, xp: 5 }, bomber: { hp: 30, spd: 68, dmg: 14, range: 56, xp: 8 } };
  function spawn(type, x, z) {
    var s = STATS[type], k = 1 + level * 0.28;
    var e = { type: type, x: x, z: z === undefined ? rnd(8, DEPTH - 6) : z, y: type === 'bat' ? 46 : 0, vy: 0, vx: 0, face: -1, hp: s.hp * k, max: s.hp * k, spd: s.spd * rnd(0.85, 1.15), dmg: s.dmg * (1.2 + level * 0.17), range: s.range, xp: s.xp, state: 'walk', t: rnd(0, 1), cd: rnd(0.6, 1.8), flash: 0, walk: rnd(0, 6), shield: type === 'brute' ? 3 : 0, born: 0.35 };
    enemies.push(e);
    puff(e.x, e.z, 0, '#2a1030', 8);
    return e;
  }
  function startWave() {
    var list = WAVES[level][arena * 2 + waveIdx];
    waveQueue = list.split('').map(function (c) { return KIND[c]; });
    spawnT = 0;
  }
  function director(dt) {
    if (boss || mode !== 'play') return;
    var h = team[active];
    if (!locked) {
      if (cam >= arena * ARENA_LEN - 1 && (arena === 0 || h.x > arena * ARENA_LEN + VW * 0.3)) {
        locked = true; waveIdx = 0;
        if (arena >= ARENAS) startBoss(); else startWave();
      }
      return;
    }
    if (waveQueue.length) {
      spawnT -= dt;
      if (spawnT <= 0 && enemies.length < 9) {
        var fromRight = Math.random() < 0.72;
        spawn(waveQueue.shift(), fromRight ? cam + VW + 20 : cam - 20);
        spawnT = 0.35;
      }
    } else if (!enemies.length) {
      if (waveIdx === 0) { waveIdx = 1; startWave(); spawnT = 0.7; }
      else { arena++; locked = false; drop(h.x + 40, h.z, 'food'); if (arena === 2) drop(h.x + 80, h.z, 'charm'); banner = { text: T.go, t: 1.6 }; }
    }
  }

  /* ───────── effects ───────── */
  function puff(x, z, y, color, n, sp) {
    for (var i = 0; i < n && parts.length < 260; i++) parts.push({ x: x, z: z, y: y + rnd(0, 40), vx: rnd(-1, 1) * (sp || 110), vy: rnd(10, 190), life: rnd(0.3, 0.7), t: 0, color: color, r: rnd(2, 5) });
  }
  function ring(x, z, y, color, r) { if (parts.length < 280) parts.push({ x: x, z: z, y: y, vx: 0, vy: 0, life: 0.3, t: 0, color: color, r: r, ring: true }); }
  function slash(x, z, y, face, r, color) { if (parts.length < 280) parts.push({ x: x, z: z, y: y, vx: 0, vy: 0, life: 0.16, t: 0, color: color, r: r, arc: face, a: rnd(-0.5, 0.5) }); }
  function say(x, z, y, str, color, size) { if (texts.length > 40) texts.shift(); texts.push({ x: x + rnd(-10, 10), z: z, y: y, str: str, color: color || '#fff', size: size || 15, t: 0 }); }
  function drop(x, z, kind) { loot.push({ x: x, z: z, y: 30, vy: rnd(90, 160), vx: rnd(-50, 50), kind: kind, t: 0 }); }

  /* ───────── combat ───────── */
  function damageFoe(e, dmg, kb, launch, from, quiet) {
    if (e.dead) return false;
    var crit = Math.random() < 0.08 + perk('crit') * 0.12;
    dmg *= (1 + perk('dmg') * 0.15) * (1 + run.charm * 0.06) * (1 + (run.lvl - 1) * 0.04) * (crit ? 1.7 : 1);
    if (e.y > 14) dmg *= 1 + perk('air') * 0.35;
    if (e.boss) {
      if (e.hidden) return false;
      if (e.stun > 0) dmg *= 1.8;
    } else if (e.shield > 0 && from && (from.x - e.x) * e.face > 0 && !launch) {
      e.shield--; e.flash = 0.08; say(e.x, e.z, 80, e.shield ? '◆'.repeat(e.shield) : '✕', '#ffd27a'); sfx('hit'); return true;
    }
    e.hp -= dmg; e.flash = 0.1;
    say(e.x, e.z, (e.boss ? 150 : 78) + e.y, String(Math.round(dmg)), crit ? '#ffe27a' : '#fff', crit ? 22 : 15);
    puff(e.x, e.z, e.y + (e.boss ? 80 : 30), crit ? '#ffe27a' : '#ff6f6f', e.boss ? 5 : 4);
    if (!e.boss) {
      var dir = from ? (e.x >= from.x ? 1 : -1) : 1;
      e.vx = dir * kb * (e.type === 'brute' ? 0.4 : 1);
      if (launch) { e.vy = e.type === 'brute' ? launch * 0.6 : launch; e.shield = 0; e.state = 'air'; }
      else if (e.y > 6) { e.vy = 130; e.state = 'air'; }
      else if (e.type !== 'brute' || kb > 150) { e.state = 'hit'; e.t = 0; }
    }
    if (!quiet) { combo++; comboT = 2.4; if (combo > maxCombo) maxCombo = combo; var h = team[active]; h.ulti = Math.min(100, h.ulti + 1.5 * (1 + perk('rage') * 0.3)); var o = team[1 - active]; o.ulti = Math.min(100, o.ulti + 0.7 * (1 + perk('rage') * 0.3)); }
    sfx('hit');
    if (e.hp <= 0) kill(e, from);
    return true;
  }
  function kill(e) {
    e.dead = true;
    puff(e.x, e.z, e.y + 20, '#c98cff', 14, 170); ring(e.x, e.z, e.y + 30, '#f7d9ff', 34);
    if (e.boss) return bossDown(e);
    gainXp(e.xp);
    run.score += e.xp * 10;
    var h = team[active];
    if (perk('leech')) h.hp = Math.min(maxHp(), h.hp + 2 * perk('leech'));
    drop(e.x, e.z, 'coin');
    var r = Math.random();
    if (r < 0.06) drop(e.x, e.z, 'food'); else if (r < 0.1) drop(e.x, e.z, 'orb'); else if (r < 0.108) drop(e.x, e.z, 'charm');
  }
  function gainXp(n) {
    run.xp += n;
    var need = 40 + run.lvl * 22;
    if (run.xp >= need) { run.xp -= need; run.lvl++; pendingLevel++; team.forEach(function (h) { h.hp = Math.min(maxHp(), h.hp + 25); }); }
  }
  function hurt(dmg, fromX) {
    var h = team[active];
    if (h.inv > 0 || h.state === 'dodge' || h.state === 'ulti' || duoFx > 0 || mode !== 'play') return;
    if (GOD) dmg = 0;
    h.hp -= dmg; h.inv = 0.7; h.flash = 0.15; shake = Math.max(shake, 7); hitstop = 0.05; combo = 0;
    say(h.x, h.z, 100 + h.y, '-' + Math.round(dmg), '#ff5f6d', 17); puff(h.x, h.z, 40, '#ff5f6d', 8); sfx('hurt');
    if (dmg > 9 && h.state !== 'air') { h.state = 'hurt'; h.t = 0; h.x += h.x < fromX ? -14 : 14; }
    if (h.hp <= 0) {
      h.hp = 0;
      var o = team[1 - active];
      if (o.hp > 0) swap(true);
      else { mode = 'dead'; screen('dead'); }
    }
  }
  /* every enemy (and boss) inside a box in front of / around the hero */
  function strike(h, o) {
    var hit = 0, list = boss && !boss.dead ? enemies.concat(boss) : enemies;
    for (var i = 0; i < list.length; i++) {
      var e = list[i], extra = e.boss ? e.r : 14;
      var dx = (e.x - h.x) * h.face, adx = Math.abs(e.x - h.x);
      if (o.around ? adx > o.reach + extra : (dx < -18 - extra * 0.4 || dx > o.reach + extra)) continue;
      if (Math.abs(e.z - h.z) > o.depth + (e.boss ? 40 : 0)) continue;
      if (!e.boss && Math.abs(e.y - h.y) > 80 && !o.tall) continue;
      if (damageFoe(e, o.dmg, o.kb, o.launch, h)) hit++;
    }
    if (hit) { hitstop = Math.max(hitstop, o.heavy ? 0.09 : 0.04); shake = Math.max(shake, o.heavy ? 8 : 3); if (o.heavy) sfx('heavy'); }
    return hit;
  }
  var MOVES = {
    selcan: { combo: [{ d: 0.22, at: 0.09, dmg: 11, kb: 60, reach: 66 }, { d: 0.22, at: 0.09, dmg: 12, kb: 60, reach: 68 }, { d: 0.26, at: 0.11, dmg: 14, kb: 80, reach: 70 }, { d: 0.42, at: 0.2, dmg: 27, kb: 260, reach: 80, heavy: true }], color: '#ffd9e0', speed: 168 },
    sawe: { combo: [{ d: 0.24, at: 0.11, dmg: 10, kb: 70, reach: 100 }, { d: 0.22, at: 0.1, dmg: 10, kb: 60, reach: 104 }, { d: 0.22, at: 0.1, dmg: 11, kb: 60, reach: 104 }, { d: 0.3, at: 0.13, dmg: 15, kb: 100, reach: 110 }, { d: 0.46, at: 0.22, dmg: 29, kb: 290, reach: 116, heavy: true }], color: '#c8ffe8', speed: 150 }
  };
  function rate() { return 1 + perk('spd') * 0.12; }

  function swap(forced) {
    var o = team[1 - active], h = team[active];
    if (o.hp <= 0 || (!forced && (tagCd > 0 || h.state === 'ulti' || h.state === 'hurt'))) return;
    o.x = h.x; o.z = h.z; o.face = h.face; o.y = Math.max(h.y, 90); o.vy = -120; o.state = 'entry'; o.t = 0; o.hitDone = false; o.inv = forced ? 1.6 : 0.6;
    h.state = 'idle'; h.y = 0;
    active = 1 - active; tagCd = forced ? 2 : 1.2;
    ring(o.x, o.z, 50, '#ffe27a', 60); sfx('dodge');
  }
  function useUlti() {
    var h = team[active], o = team[1 - active];
    if (h.ulti < 100 || duoFx > 0 || h.state === 'ulti' || h.state === 'hurt') return;
    h.y = 0; h.vy = 0; h.state = 'ulti'; h.t = 0; h.step = 0; h.inv = 2; flash = 0.5; sfx('ulti'); slow = 0.35;
    if (o.hp > 0 && o.ulti >= 100) {
      h.ulti = 0; o.ulti = 0; duoFx = 1.9; ally = o; o.x = h.x - 70 * h.face; o.z = h.z; o.y = 0; o.face = h.face; o.state = 'ulti'; o.t = 0;
      banner = { text: T.duo, t: 1.8 };
    } else h.ulti = 0;
  }
  function ultiTick(h, dt) {
    var every = 0.14;
    h.t += dt;
    while (h.step < 8 && h.t > 0.25 + h.step * every) {
      h.step++;
      if (h.kind === 'selcan') {
        for (var i = 0; i < 5; i++) shots.push({ x: cam + rnd(20, VW - 20), z: rnd(5, DEPTH), y: 300 + rnd(0, 80), vx: 60 * h.face, vy: -720, dmg: 13, kind: 'rain', mine: true, hit: [] });
      } else {
        var wx = h.x + h.face * h.step * 62;
        for (var k = 0; k < 4; k++) puff(wx, DEPTH * k / 3, 0, '#8fe8ff', 5, 90);
        ring(wx, h.z, 30, '#bff4ff', 90);
        (boss ? enemies.concat(boss) : enemies).forEach(function (e) { if (Math.abs(e.x - wx) < 70 + (e.boss ? e.r : 0)) damageFoe(e, 17, 40, 250, h); });
        shake = 9; sfx('heavy');
      }
    }
  }
  function heroUpdate(dt) {
    var h = team[active], mv = MOVES[h.kind];
    var ix = input.x, iz = input.z;
    h.inv -= dt; h.flash -= dt; h.skillCd -= dt; h.dodgeCd -= dt; tagCd -= dt;
    var bench = team[1 - active];
    if (bench.hp > 0 && duoFx <= 0) bench.hp = Math.min(maxHp(), bench.hp + 3.2 * dt);
    bench.skillCd -= dt;
    if (input.tag) { input.tag = false; swap(false); h = team[active]; mv = MOVES[h.kind]; }
    if (input.ulti) { input.ulti = false; useUlti(); }
    if (h.state === 'ulti') { ultiTick(h, dt); if (h.t > 1.5) h.state = 'idle'; return; }

    var busy = h.state === 'atk' || h.state === 'heavy' || h.state === 'skill' || h.state === 'hurt' || h.state === 'entry';
    if (input.dodge) {
      input.dodge = false;
      if (h.dodgeCd <= 0 && h.state !== 'entry') {
        h.state = 'dodge'; h.t = 0; h.dodgeCd = 0.5; h.inv = Math.max(h.inv, 0.35);
        if (ix) h.face = ix > 0 ? 1 : -1;
        h.vx = (ix || (iz ? 0 : h.face)) * 430; h.vz = iz * 260;
        sfx('dodge');
        if (perk('nova')) { ring(h.x, h.z, 20, '#ffe27a', 90); strike(h, { around: true, reach: 70, depth: 50, dmg: 12 * perk('nova'), kb: 180, launch: 0 }); }
      }
    }
    if (input.skillEdge) {
      input.skillEdge = false;
      if (h.skillCd <= 0 && h.state !== 'hurt' && h.state !== 'entry') { h.state = 'skill'; h.t = 0; h.hitDone = false; h.skillCd = (h.kind === 'selcan' ? 1.1 : 2) * (1 - perk('cd') * 0.18); busy = true; }
    }
    if (input.heavyEdge) {
      input.heavyEdge = false;
      if (h.state !== 'hurt' && h.state !== 'entry' && h.state !== 'heavy' && h.y < 10 && h.state !== 'dodge') { h.state = 'heavy'; h.t = 0; h.hitDone = false; h.vy = 0; busy = true; if (ix) h.face = ix > 0 ? 1 : -1; }
    }
    if (input.attackEdge || input.attack) {
      input.attackEdge = false;
      if (!busy && h.state !== 'dodge') { if (ix) h.face = ix > 0 ? 1 : -1; h.state = 'atk'; h.t = 0; h.hitDone = false; h.step = (h.comboWait > 0 ? (h.step + 1) % mv.combo.length : 0); sfx('swing'); }
      else if (h.state === 'atk') h.queued = true;
    }
    h.comboWait -= dt;

    h.t += dt * ((h.state === 'atk' || h.state === 'heavy') ? rate() : 1);
    if (h.state === 'atk') {
      var m = mv.combo[h.step];
      if (h.t < m.at) h.x += h.face * 60 * dt;
      if (!h.hitDone && h.t >= m.at) {
        h.hitDone = true;
        slash(h.x + h.face * m.reach * 0.55, h.z, h.y + 46, h.face, m.reach * 0.55, mv.color);
        strike(h, { reach: m.reach, depth: 30, dmg: m.dmg, kb: m.kb, launch: m.heavy ? 210 : 0, heavy: m.heavy });
        if (h.y > 10) { h.vy = 90; }
      }
      if (h.t >= m.d) {
        h.comboWait = 0.45;
        if (h.queued || input.attack) { h.step = (h.step + 1) % mv.combo.length; h.t = 0; h.hitDone = false; h.queued = false; if (ix) h.face = ix > 0 ? 1 : -1; sfx('swing'); }
        else h.state = 'idle';
      }
    } else if (h.state === 'heavy') {
      if (!h.hitDone && h.t >= 0.14) {
        h.hitDone = true;
        var saw = h.kind === 'sawe';
        slash(h.x + h.face * 30, h.z, 60, h.face, saw ? 80 : 60, '#ffe27a');
        if (saw) { slash(h.x - h.face * 30, h.z, 50, -h.face, 80, '#ffe27a'); ring(h.x, h.z, 30, '#ffe27a', 100); }
        var n = strike(h, { around: saw, reach: saw ? 92 : 80, depth: 38, dmg: 16, kb: 20, launch: 390, heavy: true });
        if (n) h.vy = 350;
      }
      if (h.t > 0.38) h.state = 'idle';
    } else if (h.state === 'skill') {
      if (!h.hitDone && h.t >= 0.12) {
        h.hitDone = true;
        var count = (h.kind === 'selcan' ? 3 : 1) + perk('arrow');
        for (var i = 0; i < count; i++) {
          var spread = (i - (count - 1) / 2);
          shots.push({ x: h.x + h.face * 24, z: clamp(h.z + spread * 14, 0, DEPTH), y: h.y + 46, vx: h.face * (h.kind === 'selcan' ? 620 : 520), vy: h.y > 30 ? -140 : 0, dmg: h.kind === 'selcan' ? 13 : 32, kind: h.kind === 'selcan' ? 'arrow' : 'spear', pierce: h.kind === 'selcan' ? 2 : 99, mine: true, hit: [] });
        }
        sfx('arrow');
      }
      if (h.t > 0.3) h.state = 'idle';
    } else if (h.state === 'dodge') {
      h.x += h.vx * dt; h.z += h.vz * dt;
      if (Math.random() < 0.8) parts.push({ x: h.x, z: h.z, y: h.y + rnd(10, 60), vx: 0, vy: 0, life: 0.25, t: 0, color: mv.color, r: 5 });
      if (h.t > 0.2) h.state = 'idle';
    } else if (h.state === 'hurt') {
      if (h.t > 0.22) h.state = 'idle';
    } else if (h.state === 'entry') {
      if (h.y <= 0 && !h.hitDone) { h.hitDone = true; ring(h.x, h.z, 6, '#ffe27a', 120); puff(h.x, h.z, 0, '#ffe2b0', 18, 200); strike(h, { around: true, reach: 100, depth: 60, dmg: 18, kb: 210, launch: 260, heavy: true }); shake = 9; h.state = 'idle'; h.inv = 0.6; }
    } else {
      if (ix || iz) {
        var len = Math.max(1, Math.hypot(ix, iz));
        h.x += ix / len * mv.speed * dt; h.z += iz / len * mv.speed * 0.72 * dt;
        if (ix) h.face = ix > 0 ? 1 : -1;
        h.walk += dt * 11; h.state = 'walk';
      } else h.state = 'idle';
    }
    /* gravity: swinging in the air keeps the hero afloat */
    if (h.y > 0 || h.vy > 0) {
      h.vy -= (h.state === 'atk' ? 260 : 900) * dt;
      h.y += h.vy * dt;
      if (h.y <= 0) { h.y = 0; h.vy = 0; }
      if (ix && h.state !== 'entry') h.x += ix * 60 * dt;
    }
    h.z = clamp(h.z, 4, DEPTH);
    h.x = clamp(h.x, cam + 24, cam + VW - 24);
  }

  function enemyUpdate(dt) {
    var h = team[active];
    var attackers = 0;
    enemies.forEach(function (e) { if (e.state === 'wind') attackers++; });
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      e.flash -= dt; e.born -= dt; e.t += dt;
      if (e.state === 'air') {
        e.vy -= (e.vy < 40 ? 420 : 760) * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.vx *= Math.pow(0.2, dt);
        if (e.y <= 0) { e.y = 0; e.vy = 0; e.state = 'hit'; e.t = -0.35; puff(e.x, e.z, 0, '#d9c2a0', 5, 60); }
      } else if (e.state === 'hit') {
        e.x += e.vx * dt; e.vx *= Math.pow(0.02, dt);
        if (e.t > 0.3) { e.state = 'walk'; e.cd = Math.max(e.cd, 0.4); }
      } else {
        var dx = h.x - e.x, dz = h.z - e.z, adx = Math.abs(dx);
        e.face = dx > 0 ? 1 : -1;
        if (e.type === 'bat') e.y = lerp(e.y, e.state === 'wind' ? h.y + 30 : h.y + 52 + Math.sin(time * 4 + e.walk) * 12, dt * 3);
        if (e.state === 'wind') {
          var wind = e.type === 'brute' ? 0.85 : e.type === 'archer' ? 0.75 : 0.55;
          if (e.t > wind) {
            e.state = 'strike'; e.t = 0;
            if (e.type === 'archer') { shots.push({ x: e.x + e.face * 20, z: e.z, y: 44, vx: e.face * 270, vy: 0, dmg: e.dmg, kind: 'foe', hit: [] }); sfx('arrow'); }
            else if (e.type === 'bomber') { hazards.push({ x: e.x, z: e.z, r: 74, t: 0, warn: 0.2, dmg: e.dmg, color: '#ffa53c' }); e.dead = true; }
            else if (adx < e.range + 14 && Math.abs(dz) < 24 && Math.abs(h.y - e.y) < 60) hurt(e.dmg, e.x);
          }
        } else if (e.state === 'strike') {
          if (e.t > 0.3) { e.state = 'walk'; e.cd = rnd(1.1, 2.4); }
        } else {
          e.cd -= dt; e.walk += dt * 8;
          var want = e.type === 'archer' ? 220 : e.range * 0.75;
          var tx = 0;
          if (adx > want) tx = e.face; else if (e.type === 'archer' && adx < 130) tx = -e.face;
          var outside = e.x < cam + 20 || e.x > cam + VW - 20;
          if (outside) tx = e.x < cam + VW / 2 ? 1 : -1;
          e.x += tx * e.spd * dt;
          if (Math.abs(dz) > 8) e.z += Math.sign(dz) * e.spd * 0.6 * dt;
          if (!outside && e.cd <= 0 && attackers < 2 + (level > 1 ? 1 : 0) && Math.abs(dz) < 22 && (e.type === 'archer' ? adx < e.range : adx < e.range)) { e.state = 'wind'; e.t = 0; attackers++; }
        }
      }
      e.z = clamp(e.z, 4, DEPTH);
      if (locked && e.born < -2) e.x = clamp(e.x, cam + 14, cam + VW - 14);
    }
    /* keep the crowd from stacking on one spot */
    for (var a = 0; a < enemies.length; a++) for (var b = a + 1; b < enemies.length; b++) {
      var p = enemies[a], q = enemies[b];
      if (Math.abs(p.x - q.x) < 22 && Math.abs(p.z - q.z) < 14 && p.y < 4 && q.y < 4) { var push = p.x < q.x ? -18 * dt : 18 * dt; p.x += push; q.x -= push; p.z -= 8 * dt; q.z += 8 * dt; }
    }
    enemies = enemies.filter(function (e) { return !e.dead; });
  }

  /* ───────── bosses ───────── */
  var BOSS = [
    { spr: 'tepegoz', hp: 1500, r: 62, moves: [['slam', 'charge'], ['charge', 'beam', 'slam'], ['beam', 'rain', 'charge', 'summon']], color: '#d8263c' },
    { spr: 'karakoncolos', hp: 1900, r: 60, moves: [['volley', 'vanish'], ['rain', 'vanish', 'sweep'], ['vanish', 'rain', 'volley', 'summon']], color: '#9fe4ff' },
    { spr: 'buto', hp: 2400, r: 68, moves: [['slam', 'boulder'], ['slam', 'sweep', 'boulder', 'summon'], ['charge', 'slam', 'rain', 'boulder']], color: '#b6ff6a' },
    { spr: 'naga', hp: 2900, r: 66, moves: [['volley', 'dive'], ['wave', 'dive', 'volley'], ['wave', 'rain', 'dive', 'sweep', 'summon']], color: '#59ffd8' }
  ];
  function startBoss() {
    var d = BOSS[level];
    var hp = d.hp * (1 + (run.lvl - 1) * 0.02);
    boss = { boss: true, x: cam + VW + 120, z: DEPTH * 0.5, y: 0, hp: hp, max: hp, r: d.r, face: -1, state: 'enter', t: 0, phase: 0, mi: 0, stun: 0, flash: 0, def: d, hidden: false, step: 0 };
    banner = { text: T.warn + ' · ' + T.bosses[level], t: 2.2 }; sfx('roar'); shake = 10;
  }
  function hazard(x, z, r, warn, dmg, color) { hazards.push({ x: x, z: z, r: r, t: 0, warn: warn, dmg: dmg, color: color }); }
  function bossUpdate(dt) {
    if (!boss) return;
    var b = boss, h = team[active], d = b.def, dmg = 13 + level * 3;
    b.t += dt; b.flash -= dt; b.stun -= dt;
    var ph = b.hp / b.max > 0.66 ? 0 : b.hp / b.max > 0.33 ? 1 : 2;
    if (ph > b.phase) { b.phase = ph; b.state = 'rage'; b.t = 0; b.hidden = false; b.y = 0; b.stun = 0; flash = 0.35; shake = 14; sfx('roar'); drop(h.x + 30, h.z, 'food'); drop(h.x - 30, h.z, 'orb'); }
    var home = cam + VW * 0.76;
    function next() { b.state = 'idle'; b.t = 0; }
    if (b.state === 'enter') { b.x += (home - b.x) * Math.min(1, dt * 2.4); if (b.t > 1.6) next(); return; }
    if (b.state === 'rage') { if (b.t > 1.1) next(); return; }
    if (b.stun > 0) return;
    if (b.state === 'idle') {
      b.face = h.x < b.x ? -1 : 1;
      b.z += clamp(h.z - b.z, -1, 1) * 34 * dt;
      var gap = h.x - b.x;
      if (Math.abs(gap) > 150) b.x += Math.sign(gap) * 40 * dt;
      if (b.t > 1.7 - b.phase * 0.3) { var list = d.moves[b.phase]; b.state = list[b.mi++ % list.length]; b.t = 0; b.step = 0; b.tx = h.x; b.tz = h.z; }
      return;
    }
    var i;
    switch (b.state) {
      case 'slam':
        if (!b.step) { b.step = 1; hazard(b.x + b.face * 80, b.z, 100 + b.phase * 14, 0.95, dmg * 1.4, d.color); }
        if (b.t > 0.95 && b.step === 1) { b.step = 2; shake = 14; sfx('heavy'); if (b.phase) for (i = -1; i <= 1; i += 2) shots.push({ x: b.x + b.face * 80, z: b.z, y: 8, vx: i * 250, vy: 0, dmg: dmg, kind: 'shock', hit: [] }); }
        if (b.t > 1.6) next();
        break;
      case 'charge':
        if (!b.step) { b.step = 1; b.dir = h.x < b.x ? -1 : 1; b.face = b.dir; b.cz = h.z; }
        if (b.t < 0.9) b.z += (b.cz - b.z) * dt * 4;
        else {
          b.x += b.dir * 560 * dt; puff(b.x, b.z, 0, '#d9c2a0', 1, 50);
          if (Math.abs(h.x - b.x) < b.r && Math.abs(h.z - b.z) < 30 && h.y < 80) hurt(dmg * 1.3, b.x);
          if ((b.dir < 0 && b.x < cam + 70) || (b.dir > 0 && b.x > cam + VW - 70)) { b.x = clamp(b.x, cam + 70, cam + VW - 70); b.stun = 2; shake = 18; sfx('heavy'); say(b.x, b.z, 180, T.weak, '#ffe27a', 20); next(); }
        }
        break;
      case 'beam':
        if (!b.step) { b.step = 1; b.face = h.x < b.x ? -1 : 1; b.cz = h.z; }
        if (b.t > 1.05 && b.step === 1) { b.step = 2; sfx('ulti'); shake = 10; }
        if (b.step === 2 && b.t < 1.6 && (h.x - b.x) * b.face > 0 && Math.abs(h.z - b.cz) < 20 && h.y < 70) hurt(dmg * 1.5, b.x);
        if (b.t > 2.1) { b.stun = 1.2; say(b.x, b.z, 180, T.weak, '#ffe27a', 20); next(); }
        break;
      case 'rain':
        if (b.t > 0.2 + b.step * 0.28 && b.step < 6 + b.phase * 2) { b.step++; hazard(b.step % 3 === 1 ? h.x : cam + rnd(50, VW - 50), b.step % 3 === 1 ? h.z : rnd(10, DEPTH), 48, 0.95, dmg, d.color); }
        if (b.t > 3.2) next();
        break;
      case 'sweep':
        if (!b.step) { b.step = 1; var back = h.z < DEPTH / 2; for (i = 0; i < 6; i++) hazard(cam + VW * (i + 0.5) / 6, back ? DEPTH * 0.18 : DEPTH * 0.82, Math.max(56, VW / 11), 1.15, dmg * 1.2, d.color); }
        if (b.t > 1.8) next();
        break;
      case 'volley':
        if (b.t > 0.6 + b.step * 0.22 && b.step < 5 + b.phase * 2) { b.step++; b.face = h.x < b.x ? -1 : 1; shots.push({ x: b.x + b.face * 60, z: clamp(h.z + rnd(-22, 22), 0, DEPTH), y: 46, vx: b.face * (240 + b.phase * 40), vy: 0, dmg: dmg * 0.8, kind: 'orb', color: d.color, hit: [] }); sfx('arrow'); }
        if (b.t > 2.6) next();
        break;
      case 'boulder':
        if (b.t > 0.5 + b.step * 0.55 && b.step < 2 + b.phase) { b.step++; b.face = h.x < b.x ? -1 : 1; hazard(h.x, h.z, 58, 0.9, dmg * 1.2, '#c9a15a'); shots.push({ x: b.x, z: h.z, y: 180, vx: (h.x - b.x) / 0.9, vy: 160, g: (180 + 160 * 0.9) * 2 / 0.81, dmg: 0, kind: 'rock', hit: [] }); }
        if (b.t > 2.8) next();
        break;
      case 'vanish':
        b.hidden = b.t > 0.5 && b.t < 1.5;
        if (b.t > 0.5 && !b.step) { b.step = 1; puff(b.x, b.z, 60, '#dff6ff', 20); }
        if (b.t > 0.8 && b.step === 1) { b.step = 2; b.x = clamp(h.x + (h.x > cam + VW / 2 ? -150 : 150), cam + 70, cam + VW - 70); b.z = h.z; b.face = h.x < b.x ? -1 : 1; hazard(b.x + b.face * 80, b.z, 92, 0.95, dmg * 1.3, d.color); }
        if (b.t > 2.6) { b.hidden = false; next(); }
        break;
      case 'dive':
        b.y = b.t < 0.6 ? -b.t * 420 : b.t < 1.7 ? -250 : Math.min(0, -250 + (b.t - 1.7) * 900);
        b.hidden = b.t > 0.45 && b.t < 1.85;
        if (b.t > 0.8 && !b.step) { b.step = 1; b.x = clamp(h.x + rnd(-40, 40), cam + 70, cam + VW - 70); b.z = h.z; hazard(b.x, b.z, 84, 1.0, dmg * 1.4, d.color); }
        if (b.t > 1.8 && b.step === 1) { b.step = 2; puff(b.x, b.z, 0, '#aef4ff', 30, 220); shake = 14; sfx('heavy'); }
        if (b.t > 2.6) { b.y = 0; b.hidden = false; b.stun = 1.3; say(b.x, b.z, 180, T.weak, '#ffe27a', 20); next(); }
        break;
      case 'wave':
        if (!b.step && b.t > 0.2) { b.step = 1; b.dir = h.x < b.x ? -1 : 1; banner = { text: T.dodge + '!', t: 1 }; }
        if (b.step === 1 && b.t > 0.95) { b.step = 2; shots.push({ x: b.dir < 0 ? cam + VW + 40 : cam - 40, z: DEPTH / 2, y: 0, vx: b.dir * 340, vy: 0, dmg: dmg * 1.3, kind: 'wave', hit: [] }); sfx('ulti'); }
        if (b.t > 2.8) next();
        break;
      case 'summon':
        if (!b.step && b.t > 0.6) { b.step = 1; sfx('roar'); for (i = 0; i < 2 + b.phase; i++) if (enemies.length < 6) spawn(pick(['grunt', 'grunt', level % 2 ? 'bat' : 'spear']), cam + (i % 2 ? 30 : VW - 30)); }
        if (b.t > 1.3) next();
        break;
    }
  }
  function bossDown(b) {
    slow = 1.6; flash = 0.8; shake = 22; sfx('roar'); sfx('level');
    for (var i = 0; i < 6; i++) { puff(b.x + rnd(-70, 70), b.z, rnd(0, 140), pick(['#ffe27a', '#ff8a6b', '#c98cff']), 18, 260); ring(b.x + rnd(-60, 60), b.z, rnd(20, 160), '#fff', rnd(40, 110)); }
    enemies.forEach(function (e) { puff(e.x, e.z, 30, '#c98cff', 8); }); enemies = []; hazards = []; shots = [];
    run.score += 5000; gainXp(60);
    mode = 'bossdead'; setTimeoutGame = 2.2;
  }
  var setTimeoutGame = 0;
  function finishLevel() {
    boss = null;
    set('legend_run', JSON.stringify(run));
    if (level < 3) { if (level + 1 > unlocked) { unlocked = level + 1; set('legend_unlocked', String(unlocked)); } selected = level + 1; mode = 'clear'; screen('clear'); }
    else { set('legend_done', '1'); mode = 'win'; screen('win'); }
  }

  /* ───────── projectiles, hazards, loot ───────── */
  function worldUpdate(dt) {
    var h = team[active], i;
    for (i = shots.length - 1; i >= 0; i--) {
      var s = shots[i], gone = false;
      if (!s) continue; /* a boss kill empties the list mid-loop */
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.g) s.vy -= s.g * dt;
      if (s.mine) {
        var list = boss && !boss.dead ? enemies.concat(boss) : enemies;
        for (var k = 0; k < list.length && !gone; k++) {
          var e = list[k];
          if (s.hit.indexOf(e) > -1 || e.hidden) continue;
          if (Math.abs(e.x - s.x) > (e.boss ? e.r : 18) || Math.abs(e.z - s.z) > (e.boss ? 46 : 22)) continue;
          if (!e.boss && Math.abs(e.y + 34 - s.y) > 52) continue;
          if (e.boss && s.y > 190) continue;
          s.hit.push(e);
          damageFoe(e, s.dmg, s.kind === 'spear' ? 220 : 50, 0, { x: s.x - s.vx * 0.1 });
          if (s.kind !== 'rain' && s.hit.length >= s.pierce) gone = true;
        }
        if (s.kind === 'rain' && s.y <= 0) { puff(s.x, s.z, 0, '#ffe2b0', 3, 60); gone = true; }
      } else if (s.kind === 'foe' || s.kind === 'orb') {
        if (Math.abs(s.x - h.x) < 18 && Math.abs(s.z - h.z) < 20 && Math.abs(h.y + 40 - s.y) < 40 && h.state !== 'dodge') { hurt(s.dmg, s.x - s.vx); gone = true; }
        /* melee swings bat arrows away */
        if (h.state === 'atk' && Math.abs(s.x - (h.x + h.face * 40)) < 34 && Math.abs(s.z - h.z) < 26) { gone = true; ring(s.x, s.z, s.y, '#fff', 24); sfx('hit'); }
      } else if (s.kind === 'shock') {
        if (Math.abs(s.x - h.x) < 22 && Math.abs(s.z - h.z) < 34 && h.y < 30) hurt(s.dmg, s.x - s.vx);
      } else if (s.kind === 'wave') {
        if (Math.abs(s.x - h.x) < 26 && h.y < 90) hurt(s.dmg, s.x - s.vx);
      } else if (s.kind === 'rock' && s.y <= 0) { gone = true; puff(s.x, s.z, 0, '#c9a15a', 16, 150); shake = 9; sfx('heavy'); }
      if (gone || s.x < cam - 80 || s.x > cam + VW + 80 || s.y < -20) shots.splice(i, 1);
    }
    for (i = hazards.length - 1; i >= 0; i--) {
      var z = hazards[i];
      z.t += dt;
      if (z.t >= z.warn && !z.done) {
        z.done = true;
        puff(z.x, z.z, 0, z.color, 12, 150); ring(z.x, z.z, 6, z.color, z.r);
        if (Math.abs(h.x - z.x) < z.r && Math.abs(h.z - z.z) < z.r * 0.4 && h.y < 60) hurt(z.dmg, z.x);
      }
      if (z.t > z.warn + 0.15) hazards.splice(i, 1);
    }
    for (i = loot.length - 1; i >= 0; i--) {
      var l = loot[i];
      l.t += dt;
      var dx = h.x - l.x, dz = h.z - l.z, dist = Math.hypot(dx, dz);
      if (l.t > 0.45 && (dist < 90 || (l.kind === 'coin' && l.t > 1))) { var sp = 460 * dt / Math.max(1, dist); l.x += dx * Math.min(1, sp); l.z += dz * Math.min(1, sp); l.y += (h.y + 20 - l.y) * dt * 8; }
      else { l.vy -= 600 * dt; l.y = Math.max(0, l.y + l.vy * dt); if (l.y > 0) l.x += l.vx * dt; }
      l.x = clamp(l.x, cam + 10, cam + VW - 10);
      if (l.t > 0.45 && dist < 26) {
        if (l.kind === 'coin') { run.score += 25; gainXp(1); }
        else if (l.kind === 'food') { h.hp = Math.min(maxHp(), h.hp + maxHp() * 0.3); say(h.x, h.z, 100, '+♥', '#8dff9e', 20); }
        else if (l.kind === 'orb') { h.ulti = Math.min(100, h.ulti + 35); say(h.x, h.z, 100, '+' + T.ulti, '#ffe27a', 16); }
        else { run.charm++; say(h.x, h.z, 110, T.loot, '#ffe27a', 16); ring(h.x, h.z, 40, '#ffe27a', 60); }
        sfx('coin'); loot.splice(i, 1);
      } else if (l.t > 14) loot.splice(i, 1);
    }
  }

  function effectsUpdate(dt) {
    var i;
    for (i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; if (!p.ring && p.arc === undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 420 * dt; } if (p.t > p.life) parts.splice(i, 1); }
    for (i = texts.length - 1; i >= 0; i--) { texts[i].t += dt; texts[i].y += 36 * dt; if (texts[i].t > 0.85) texts.splice(i, 1); }
    shake = Math.max(0, shake - 34 * dt); flash = Math.max(0, flash - 1.6 * dt);
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  }

  function update(dt) {
    if (mode !== 'play' && mode !== 'bossdead') return;
    if (hitstop > 0) { hitstop -= dt; shake = Math.max(0, shake - 20 * dt); return; }
    var real = dt;
    if (slow > 0) { slow -= dt; dt *= 0.35; }
    time += dt;
    if (mode === 'bossdead') { effectsUpdate(dt); setTimeoutGame -= real; if (setTimeoutGame <= 0) finishLevel(); return; }
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
    director(dt);
    heroUpdate(dt);
    if (mode !== 'play') return;
    if (duoFx > 0) {
      duoFx -= real;
      if (ally) { ultiTick(ally, dt); if (duoFx <= 0) { ally.state = 'idle'; ally = null; } }
    }
    enemyUpdate(dt);
    bossUpdate(dt);
    worldUpdate(dt);
    enemies = enemies.filter(function (e) { return !e.dead; });
    effectsUpdate(dt);
    var h = team[active];
    if (!locked && arena * ARENA_LEN > cam) cam = Math.min(arena * ARENA_LEN, cam + Math.max(0, h.x - cam - VW * 0.4) * dt * 5);
    if (pendingLevel > 0 && mode === 'play' && duoFx <= 0 && h.state !== 'ulti') { pendingLevel--; mode = 'levelup'; sfx('level'); screen('levelup'); }
  }

  /* ───────── rendering ───────── */
  function sx(x) { return x - cam; }
  function sz(z, y) { return GY + z - (y || 0); }
  function shadow(x, z, r, a) { g.fillStyle = 'rgba(20,6,16,' + (a || 0.35) + ')'; g.beginPath(); g.ellipse(sx(x), sz(z), r, r * 0.3, 0, 0, TAU); g.fill(); }

  /* one rig for heroes and foes: angles in radians, 0 = hanging straight down, positive = forward */
  function drawRig(p, o) {
    var walk = o.walk, st = o.state, t = o.t;
    var br = Math.sin(time * 3 + o.seed) * 0.05;
    var hipF = 0.12, knF = -0.1, hipB = -0.14, knB = -0.08, lean = 0.04, shF = 0.5 + br, elF = 0.9, shB = -0.3 - br, elB = 0.6, wpn = 0.5, bob = br * 12;
    if (st === 'walk') { hipF = Math.sin(walk) * 0.6; knF = -Math.max(0, -Math.cos(walk)) * 0.9; hipB = -Math.sin(walk) * 0.6; knB = -Math.max(0, Math.cos(walk)) * 0.9; shF = -Math.sin(walk) * 0.45 + 0.4; shB = Math.sin(walk) * 0.6; bob = -Math.abs(Math.sin(walk)) * 3; lean = 0.12; }
    else if (st === 'atk' || st === 'strike') {
      var k = clamp(t / (o.at || 0.1), 0, 1), v = o.step % 3;
      lean = 0.22; hipF = 0.5; knF = -0.4; hipB = -0.5;
      if (o.thrust) { shF = lerp(-0.4, 1.5, k); elF = lerp(1.8, 0.05, k); wpn = lerp(1.57, 1.57, k); shB = lerp(0.3, 1.1, k); }
      else if (v === 1) { shF = lerp(0.1, 2.5, k); elF = 0.3; wpn = lerp(0.6, 1.2, k); }
      else { shF = lerp(2.9, 0.6, k); elF = lerp(0.7, 0.2, k); wpn = lerp(-0.3, 1.3, k); }
    } else if (st === 'wind') { shF = 2.7 + Math.sin(time * 30) * 0.08; elF = 0.8; wpn = -0.2; lean = -0.14; }
    else if (st === 'heavy') { var k2 = clamp(t / 0.16, 0, 1); shF = lerp(-0.3, 3.0, k2); elF = 0.2; wpn = lerp(1.6, 0.2, k2); lean = lerp(0.35, -0.15, k2); hipF = 0.7; knF = -0.7; shB = lerp(0, -1.2, k2); }
    else if (st === 'skill') { shF = 1.55; elF = 0.1; shB = 1.2; elB = 1.4; wpn = 1.5; lean = -0.06; hipF = 0.4; hipB = -0.4; }
    else if (st === 'ulti') { shF = 2.9; elF = 0.2; shB = -2.6; elB = -0.2; wpn = 0.1; bob = -6 + Math.sin(time * 20) * 2; }
    else if (st === 'dodge') { lean = 0.55; hipF = 1.1; knF = -1.3; hipB = -0.9; knB = -0.6; shF = -0.9; shB = -1.3; wpn = 1.8; }
    else if (st === 'hit' || st === 'hurt') { lean = -0.35; shF = -0.6; shB = -1; hipF = 0.4; wpn = 0.9; }
    else if (st === 'air' || st === 'entry') { lean = st === 'air' ? -0.7 : 0.2; hipF = 0.9; knF = -1.1; hipB = 0.1; knB = -1; shF = st === 'air' ? -1.2 : 2.6; shB = -1.5; }

    function limb(part, lower, ox, oy, a, a2, held) {
      g.save(); g.translate(ox, oy); g.rotate(-a); blit(g, part);
      g.translate(0, held !== undefined ? 21 : 25); g.rotate(-a2);
      if (held === 'w' && p.weapon) { g.save(); g.translate(0, 20); g.rotate(a + a2 + wpn - lean); blit(g, p.weapon); g.restore(); }
      blit(g, lower); g.restore();
    }
    var hy = -54 + bob;
    limb(p.thigh, p.shin, -4, hy, hipB, knB);
    g.save(); g.translate(0, hy); g.rotate(lean);
    if (p.back) { g.save(); g.translate(-6, -34); blit(g, p.back); g.restore(); }
    limb(p.upper, p.fore, -6, -40, shB, elB, 'n');
    g.restore();
    limb(p.thigh, p.shin, 5, hy, hipF, knF);
    g.save(); g.translate(0, hy); g.rotate(lean);
    blit(g, p.torso);
    g.save(); g.translate(1, -48); g.rotate(-lean * 0.5); blit(g, p.head); g.restore();
    limb(p.upper, p.fore, 6, -40, shF, elF, 'w');
    g.restore();
  }
  function drawHero(h) {
    var mv = MOVES[h.kind], m = mv.combo[h.step] || mv.combo[0];
    shadow(h.x, h.z, 26 - Math.min(12, h.y / 14));
    g.save(); g.translate(sx(h.x), sz(h.z, h.y)); g.scale(h.face, 1);
    if (h.inv > 0 && h.state !== 'ulti' && ((time * 18) | 0) % 2) g.globalAlpha = 0.55;
    if (h.ulti >= 100) { g.save(); g.globalAlpha = 0.22 + Math.sin(time * 6) * 0.08; disc(g, 0, -56, 56, '#ffcf5a'); g.restore(); }
    drawRig(SPR[h.kind], { state: h.state, t: h.t, walk: h.walk, step: h.step, at: m.at, thrust: h.kind === 'sawe' && h.step !== 4, seed: h.kind === 'sawe' ? 2 : 0 });
    g.restore(); g.globalAlpha = 1;
  }
  function drawFoe(e) {
    shadow(e.x, e.z, e.type === 'brute' ? 32 : 22);
    g.save(); g.translate(sx(e.x), sz(e.z, e.y)); g.scale(e.face, 1);
    if (e.born > 0) g.globalAlpha = 1 - e.born / 0.35;
    if (e.type === 'bat') {
      g.translate(0, -26); g.scale(1, 0.75 + Math.abs(Math.sin(time * 12 + e.walk)) * 0.45);
      if (e.state === 'air' || e.state === 'hit') g.rotate(-0.5);
      blit(g, SPR.bat);
    } else {
      var k = e.type === 'brute' ? 1.3 : e.type === 'bomber' ? 0.82 : 0.92;
      g.scale(k, k);
      drawRig(SPR.foes[level][e.type], { state: e.state, t: e.t, walk: e.walk, step: 0, at: 0.08, thrust: e.type === 'spear', seed: e.walk });
      if (e.type === 'brute' && e.shield > 0) { g.save(); g.translate(22, -54); blit(g, SPR.shield); g.restore(); }
      if (e.type === 'bomber') { var pulse = e.state === 'wind' ? 14 + Math.sin(time * 40) * 3 : 11; disc(g, 4, -112, pulse, '#3a1a10', 2); disc(g, 8, -126, 3 + Math.random() * 3, '#ffd25a'); }
    }
    g.restore(); g.globalAlpha = 1;
    var top = sz(e.z, e.y) - (e.type === 'bat' ? 56 : e.type === 'brute' ? 150 : 108);
    if (e.state === 'wind') { g.fillStyle = '#ff4a5a'; g.font = '800 22px Manrope, sans-serif'; g.textAlign = 'center'; g.fillText('!', sx(e.x), top); }
    if (e.hp < e.max) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(sx(e.x) - 18, top + 5, 36, 4); g.fillStyle = '#ff6f6f'; g.fillRect(sx(e.x) - 18, top + 5, 36 * Math.max(0, e.hp / e.max), 4); }
    if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; disc(g, sx(e.x), sz(e.z, e.y + 48), 30, '#fff'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
  function drawBoss(b) {
    if (b.y > -200) shadow(b.x, b.z, b.r * 1.1, b.hidden ? 0.2 : 0.4);
    if (b.state === 'vanish' && b.hidden) return;
    var naga = level === 3;
    g.save(); g.translate(sx(b.x), sz(b.z, b.y)); g.scale(b.face, 1);
    if (b.state === 'vanish') g.globalAlpha = b.t < 0.5 ? 1 - b.t * 1.6 : 1;
    var breathe = Math.sin(time * 2.4) * 0.025;
    if (b.state === 'rage') g.translate(rnd(-4, 4), rnd(-3, 3));
    if (naga) {
      var sway = Math.sin(time * 2) * 10, segs = 9;
      g.lineCap = 'round';
      for (var i = 0; i < segs; i++) {
        var u = i / segs, px = -90 + Math.sin(u * 5 + time * 2) * 26 + u * 70, py = 6 - u * 128;
        disc(g, px, py, 30 - u * 8, i % 2 ? '#14806f' : '#0f6b5e', 3); disc(g, px + 8, py + 2, 12 - u * 3, '#f2c14e');
      }
      g.translate(sway, -150 + Math.cos(time * 2.4) * 6); g.scale(1.05, 1.05);
      if (b.stun > 0) { g.translate(10, 70); g.rotate(0.35); }
      else if (b.state === 'volley') g.rotate(-0.08);
      blit(g, SPR.naga);
    } else {
      var lean = b.state === 'charge' ? (b.t < 0.9 ? -0.12 : 0.22) : b.state === 'slam' ? (b.t < 0.95 ? -0.2 : 0.18) : b.stun > 0 ? 0.3 : 0;
      g.rotate(lean); g.scale(1 - breathe, 1 + breathe);
      blit(g, SPR[b.def.spr]);
      /* swinging arms */
      var arm = b.state === 'slam' ? (b.t < 0.95 ? -2.6 : -0.6) : b.state === 'boulder' || b.state === 'rain' || b.state === 'summon' ? -2.4 : -0.35 + Math.sin(time * 2.4) * 0.12;
      var col = level === 0 ? '#8a6a9e' : level === 1 ? '#3a4a6e' : '#4f8f3a';
      [-1, 1].forEach(function (s) {
        g.save(); g.translate(s * 66, -150); g.rotate(s > 0 ? arm : -arm * 0.6);
        g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 36; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 26, 38, s * 10, 80); g.stroke();
        g.strokeStyle = col; g.lineWidth = 29; g.stroke();
        disc(g, s * 10, 84, 22, col, 4); g.strokeStyle = GOLD; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 10 - 16, 66); g.lineTo(s * 10 + 16, 66); g.stroke();
        g.restore();
      });
    }
    g.restore(); g.globalAlpha = 1;
    if (b.flash > 0 && !b.hidden) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28; disc(g, sx(b.x), sz(b.z, b.y + 120), 76, '#fff'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (b.stun > 0) for (var k = 0; k < 3; k++) rosette(g, sx(b.x) + Math.cos(time * 5 + k * 2.1) * 46, sz(b.z, 262) + Math.sin(time * 5 + k * 2.1) * 10, 7);
    if (b.state === 'beam') {
      var y = sz(b.cz, 190), ex = sx(b.x) + b.face * 6, tx = b.face > 0 ? VW + 20 : -20, ty = sz(b.cz, 24);
      g.strokeStyle = b.step === 2 ? '#ff4a5a' : 'rgba(255,74,90,.55)'; g.lineWidth = b.step === 2 ? 22 : 2;
      if (b.step === 2 && b.t > 1.6) return;
      g.beginPath(); g.moveTo(ex, y); g.lineTo(ex + b.face * 90, ty); g.lineTo(tx, ty); g.stroke();
      if (b.step === 2) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke(); }
    }
  }
  function drawShot(s) {
    var x = sx(s.x), y = sz(s.z, s.y);
    g.save(); g.translate(x, y);
    if (s.kind === 'arrow' || s.kind === 'foe' || s.kind === 'rain') {
      g.rotate(Math.atan2(-s.vy, s.vx));
      g.strokeStyle = s.kind === 'foe' ? '#ff7a6b' : '#ffe9c0'; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 0); g.lineTo(8, 0); g.stroke();
      g.fillStyle = s.kind === 'foe' ? '#ff4a5a' : '#fff'; g.beginPath(); g.moveTo(14, 0); g.lineTo(4, -5); g.lineTo(4, 5); g.fill();
    } else if (s.kind === 'spear') {
      g.rotate(s.vx > 0 ? Math.PI / 2 : -Math.PI / 2); g.globalAlpha = 0.35; disc(g, 0, 0, 16, '#8fe8ff'); g.globalAlpha = 1; g.translate(0, 20); blit(g, SPR.sawe.weapon);
    } else if (s.kind === 'orb') { g.globalAlpha = 0.35; disc(g, 0, 0, 17, s.color); g.globalAlpha = 1; disc(g, 0, 0, 9, s.color, 2); disc(g, -2, -2, 3, '#fff'); }
    else if (s.kind === 'rock') { g.rotate(time * 6); disc(g, 0, 0, 24, '#8a6a4a', 4); disc(g, 6, -6, 7, '#a98a62'); }
    else if (s.kind === 'shock') { g.fillStyle = '#ffe0a0'; g.beginPath(); g.moveTo(-18, s.y); g.quadraticCurveTo(0, -46, 18, s.y); g.fill(); }
    else if (s.kind === 'wave') {
      g.translate(0, -s.y); g.scale(s.vx > 0 ? 1 : -1, 1);
      var top = GY - y;
      g.fillStyle = 'rgba(90,220,230,.75)'; g.beginPath(); g.moveTo(-70, top + DEPTH + s.y); g.quadraticCurveTo(-20, top - 100, 24, top - 84); g.quadraticCurveTo(52, top - 70, 30, top - 46); g.quadraticCurveTo(16, top - 20, 40, top + DEPTH + s.y); g.fill();
      g.strokeStyle = '#e8ffff'; g.lineWidth = 5; g.stroke();
    }
    g.restore();
  }
  function drawLoot(l) {
    var x = sx(l.x), y = sz(l.z, l.y) - 9;
    shadow(l.x, l.z, 8, 0.25);
    if (l.kind === 'coin') { g.save(); g.translate(x, y); g.scale(Math.abs(Math.cos(l.t * 6)) * 0.8 + 0.2, 1); disc(g, 0, 0, 7, GOLD, 1.5); disc(g, 0, 0, 3, '#c9932a'); g.restore(); }
    else if (l.kind === 'food') { disc(g, x, y, 11, '#d98e38', 2); disc(g, x, y, 4, '#6e3b14'); g.fillStyle = '#fff3d0'; g.fillRect(x - 8, y - 4, 2, 2); g.fillRect(x + 5, y + 2, 2, 2); g.fillRect(x + 1, y - 8, 2, 2); }
    else if (l.kind === 'orb') { g.globalAlpha = 0.4; disc(g, x, y, 15, '#ffe27a'); g.globalAlpha = 1; disc(g, x, y, 8, '#ffcf3c', 2); }
    else rosette(g, x, y, 10 + Math.sin(time * 6) * 2);
  }
  function bar(x, y, w, h, v, color) { g.fillStyle = 'rgba(12,6,18,.66)'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = color; g.fillRect(x, y, w * clamp(v, 0, 1), h); }
  function drawHud() {
    var narrow = VW < 560, top = 12 / S + (narrow ? 42 / S : 0), x = 14;
    g.textAlign = 'left';
    team.forEach(function (hh, i) {
      var on = i === active, y = top + (on ? 0 : 36), r = on ? 17 : 12;
      disc(g, x + 18, y + 14, r + 2, on ? GOLD : '#5a4a5a');
      g.save(); g.beginPath(); g.arc(x + 18, y + 14, r, 0, TAU); g.clip(); g.fillStyle = '#2a1830'; g.fillRect(x, y - 4, 40, 40); g.translate(x + 16, y + 17); var k = r / 24; g.scale(k, k); g.translate(0, 14); blit(g, SPR[hh.kind].head); g.restore();
      bar(x + 42, y + 5, on ? 150 : 96, on ? 9 : 6, hh.hp / maxHp(), hh.hp <= 0 ? '#555' : '#ff5f73');
      bar(x + 42, y + (on ? 20 : 17), on ? 150 : 96, on ? 5 : 3, hh.ulti / 100, hh.ulti >= 100 ? (((time * 8) | 0) % 2 ? '#fff' : '#ffd24a') : '#e0a030');
    });
    g.fillStyle = '#fff3e0'; g.font = '800 12px Manrope, sans-serif';
    g.fillText(T.lvl + ' ' + run.lvl + '  ·  ' + run.score, x, top + 80);
    bar(x, top + 86, 192, 3, run.xp / (40 + run.lvl * 22), '#8fd8ff');
    if (combo > 2) {
      var pop = 1 + Math.max(0, comboT - 2.25) * 2;
      g.textAlign = 'right'; g.save(); g.translate(VW - 16, top + 76); g.scale(pop, pop);
      g.font = 'italic 300 46px Fraunces, serif'; g.lineWidth = 5; g.strokeStyle = INK; g.strokeText(String(combo), 0, 0);
      g.fillStyle = combo > 30 ? '#ff7d7d' : combo > 12 ? '#ffd24a' : '#fff'; g.fillText(String(combo), 0, 0);
      g.font = '800 11px Manrope, sans-serif'; g.fillStyle = '#ffe0b0'; g.fillText(T.combo, 0, 16); g.restore();
    }
    if (boss && boss.state !== 'enter') {
      var w = Math.min(460, VW - 40), bx = (VW - w) / 2, by = top + 112;
      g.textAlign = 'center'; g.font = 'italic 300 19px Fraunces, serif'; g.fillStyle = '#ffe0b0'; g.fillText(T.bosses[level], VW / 2, by - 7);
      bar(bx, by, w, 10, boss.hp / boss.max, boss.def.color);
      g.fillStyle = INK; g.fillRect(bx + w * 0.33, by, 2, 10); g.fillRect(bx + w * 0.66, by, 2, 10);
    }
    if (!boss && !locked && mode === 'play' && team[active].x > cam && ((time * 3) | 0) % 2) { g.textAlign = 'right'; g.font = '800 24px Manrope, sans-serif'; g.fillStyle = '#ffe27a'; g.fillText(T.go, VW - 18, GY - 70); }
  }
  function draw() {
    if (!SPR.selcan) return;
    g.save();
    if (shake > 0.3) g.translate(rnd(-shake, shake) * 0.6, rnd(-shake, shake) * 0.6);
    drawBackground();
    if (mode !== 'title') {
      hazards.forEach(function (z) {
        var k = clamp(z.t / z.warn, 0, 1);
        g.save(); g.translate(sx(z.x), sz(z.z)); g.scale(1, 0.4);
        g.globalAlpha = 0.22; disc(g, 0, 0, z.r, z.color); g.globalAlpha = 0.5; disc(g, 0, 0, z.r * k, z.color);
        g.globalAlpha = 1; g.strokeStyle = z.color; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, z.r, 0, TAU); g.stroke(); g.restore();
      });
      var list = enemies.slice();
      if (team) list.push(team[active]);
      if (ally) list.push(ally);
      if (boss && !boss.dead) list.push(boss);
      loot.forEach(function (l) { list.push({ z: l.z, loot: l }); });
      list.sort(function (a, b) { return a.z - b.z; });
      list.forEach(function (o) { if (o.loot) drawLoot(o.loot); else if (o.hero) drawHero(o); else if (o.boss) drawBoss(o); else drawFoe(o); });
      shots.forEach(drawShot);
      parts.forEach(function (p) {
        var k = p.t / p.life, x = sx(p.x), y = sz(p.z, p.y);
        g.globalAlpha = 1 - k;
        if (p.ring) { g.strokeStyle = p.color; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.ellipse(x, y, p.r * (0.3 + k), p.r * (0.3 + k) * 0.55, 0, 0, TAU); g.stroke(); }
        else if (p.arc !== undefined) { g.save(); g.translate(x, y); g.scale(p.arc, 1); g.rotate(p.a); g.fillStyle = p.color; g.beginPath(); g.arc(0, 0, p.r, -1.5 + k, 1.2 + k); g.quadraticCurveTo(p.r * 0.45, 0, Math.cos(-1.5 + k) * p.r, Math.sin(-1.5 + k) * p.r); g.fill(); g.restore(); }
        else { g.fillStyle = p.color; g.fillRect(x - p.r / 2, y - p.r / 2, p.r, p.r); }
      });
      g.globalAlpha = 1;
      texts.forEach(function (t) {
        g.globalAlpha = Math.min(1, (0.85 - t.t) * 3); g.textAlign = 'center'; g.font = '800 ' + t.size + 'px Manrope, sans-serif';
        g.lineWidth = 3.5; g.strokeStyle = INK; g.strokeText(t.str, sx(t.x), sz(t.z, t.y)); g.fillStyle = t.color; g.fillText(t.str, sx(t.x), sz(t.z, t.y));
      });
      g.globalAlpha = 1;
    }
    g.restore();
    if (flash > 0) { g.globalAlpha = Math.min(0.7, flash); g.fillStyle = '#fff1d0'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
    if (mode !== 'title' && team) drawHud();
    if (banner && mode === 'play') {
      g.textAlign = 'center'; g.font = 'italic 300 ' + Math.min(32, VW / 14) + 'px Fraunces, serif';
      var by = GY * 0.66;
      g.fillStyle = 'rgba(20,6,24,.55)'; g.fillRect(0, by - 34, VW, 50);
      g.fillStyle = '#ffe0b0'; g.fillText(banner.text, VW / 2, by);
    }
  }

  /* ───────── screens ───────── */
  function btn(a, label, cls, dis) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="' + a + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>'; }
  var choices = [];
  function screen(name) {
    var h = '';
    if (name === 'title') {
      h = '<small class="eb">' + T.eyebrow + '</small><h1>' + T.title + '</h1><p>' + T.intro + '</p><div class="row">' +
        T.levels.map(function (n, i) { return '<button type="button" class="btn lv' + (i === selected ? ' sel' : '') + '" data-a="pick:' + i + '"' + (i > unlocked ? ' disabled' : '') + '><b>' + ['I', 'II', 'III', 'IV'][i] + '</b>' + n + '</button>'; }).join('') +
        '</div><div class="row">' + btn('start', T.start, 'main') + '</div><p class="keys-help">' + T.help + '</p>';
    } else if (name === 'intro') {
      h = '<small class="eb">' + ['I', 'II', 'III', 'IV'][level] + '</small><h2>' + T.levels[level] + '</h2><p>' + T.lines[level] + '</p><div class="row">' + btn('go', T.skip, 'main') + '</div>';
    } else if (name === 'pause') {
      h = '<h2>' + T.paused + '</h2><div class="row">' + btn('resume', T.resume, 'main') + btn('restart', T.restart) + btn('menu', T.menu) + '</div><p class="keys-help">' + T.help + '</p>';
    } else if (name === 'levelup') {
      var pool = Object.keys(T.perks).filter(function (k) { return perk(k) < (k === 'arrow' || k === 'spd' || k === 'cd' ? 3 : 6); });
      choices = [];
      while (choices.length < 3 && pool.length) choices.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
      h = '<small class="eb">' + T.levelup + ' · ' + T.lvl + ' ' + run.lvl + '</small><h2>' + T.choose + '</h2><div class="row">' +
        choices.map(function (k) { return '<button type="button" class="btn perk" data-a="perk:' + k + '"><b>' + T.perks[k][0] + '</b><span>' + T.perks[k][1] + '</span></button>'; }).join('') + '</div>';
    } else if (name === 'dead') {
      h = '<h2>' + T.dead + '</h2><p>' + T.deadText + '</p><div class="row">' + btn('again', T.again, 'main') + btn('menu', T.menu) + '</div>';
    } else if (name === 'clear') {
      h = '<small class="eb">' + T.levels[level] + '</small><h2>' + T.clear + '</h2><p>★ ' + run.score + ' · ' + T.combo + ' ×' + maxCombo + '</p><div class="row">' + btn('next', T.next, 'main') + btn('menu', T.menu) + '</div>';
    } else if (name === 'win') {
      h = '<h1>' + T.win + '</h1><p>' + T.winText + '</p><p>★ ' + run.score + '</p><div class="row">' + btn('menu', T.menu, 'main') + '<a class="btn" href="oyunlar.html">' + T.back + '</a></div>';
    }
    ui.innerHTML = h;
    ui.hidden = !name;
    var playing = !name;
    pad.hidden = !playing; pauseBtn.hidden = !playing;
    if (!playing) releaseAll();
  }
  function resume() { mode = 'play'; screen(''); }
  function action(a) {
    audio();
    var p = a.split(':');
    if (p[0] === 'pick') { selected = +p[1]; level = selected; layers = null; screen('title'); }
    else if (p[0] === 'start') startLevel(selected);
    else if (p[0] === 'go') { time = 0.01; resume(); }
    else if (p[0] === 'resume') resume();
    else if (p[0] === 'restart') startLevel(level);
    else if (p[0] === 'menu') { mode = 'title'; screen('title'); }
    else if (p[0] === 'again') { checkpoint(); active = 0; pendingLevel = 0; resume(); }
    else if (p[0] === 'next') startLevel(level + 1);
    else if (p[0] === 'perk') {
      run.perks[p[1]] = perk(p[1]) + 1;
      if (p[1] === 'hp') team.forEach(function (h) { h.hp = maxHp(); });
      team[active].inv = 1.2;
      resume();
    }
  }
  ui.addEventListener('click', function (ev) { var b = ev.target.closest ? ev.target.closest('[data-a]') : null; if (b && !b.disabled) action(b.getAttribute('data-a')); });

  /* ───────── input ───────── */
  var input = { x: 0, z: 0, attack: false, attackEdge: false, heavyEdge: false, skillEdge: false, dodge: false, tag: false, ulti: false };
  var keys = {}, joy = { id: null, x: 0, z: 0 };
  function axes() {
    var x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    var z = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    input.x = x || joy.x; input.z = z || joy.z;
  }
  function press(k) {
    if (k === 'attack') { input.attack = true; input.attackEdge = true; }
    else if (k === 'heavy') input.heavyEdge = true;
    else if (k === 'skill') input.skillEdge = true;
    else input[k] = true;
  }
  function release(k) { if (k === 'attack') input.attack = false; }
  function releaseAll() { keys = {}; joy.id = null; joy.x = joy.z = 0; for (var k in input) input[k] = typeof input[k] === 'number' ? 0 : false; var n = $('nub'); if (n && n.style) n.style.transform = ''; }
  var KEYMAP = { KeyJ: 'attack', KeyZ: 'attack', Enter: 'attack', KeyK: 'heavy', KeyX: 'heavy', KeyL: 'skill', KeyC: 'skill', Space: 'dodge', ShiftLeft: 'tag', ShiftRight: 'tag', KeyU: 'tag', KeyI: 'ulti', KeyV: 'ulti' };
  function pause() { if (mode === 'play') { mode = 'pause'; screen('pause'); } else if (mode === 'pause') resume(); }
  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (!e.repeat) pause(); return; }
    if (mode !== 'play') return;
    if (KEYMAP[e.code] || /^Arrow|^Key[WASD]$/.test(e.code)) e.preventDefault();
    keys[e.code] = true; axes();
    if (KEYMAP[e.code] && !e.repeat) press(KEYMAP[e.code]);
  });
  window.addEventListener('keyup', function (e) { delete keys[e.code]; axes(); if (KEYMAP[e.code]) release(KEYMAP[e.code]); });
  window.addEventListener('blur', function () { releaseAll(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && mode === 'play') pause(); });

  var joyEl = $('joy');
  function joyMove(e) {
    var r = joyEl.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var len = Math.hypot(dx, dy) || 1, m = Math.min(1, len / 44);
    dx = dx / len * m; dy = dy / len * m;
    joy.x = Math.abs(dx) > 0.22 ? dx : 0; joy.z = Math.abs(dy) > 0.28 ? dy : 0;
    $('nub').style.transform = 'translate(' + dx * 38 + 'px,' + dy * 38 + 'px)';
    axes();
  }
  joyEl.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); joy.id = e.pointerId; if (joyEl.setPointerCapture) joyEl.setPointerCapture(e.pointerId); joyMove(e); });
  joyEl.addEventListener('pointermove', function (e) { if (e.pointerId === joy.id) joyMove(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { joyEl.addEventListener(n, function (e) { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.z = 0; $('nub').style.transform = ''; axes(); }); });
  var keyBtns = Array.prototype.slice.call(document.querySelectorAll('.k'));
  keyBtns.forEach(function (b) {
    var k = b.getAttribute('data-k');
    b.textContent = T[k];
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); press(k); b.classList.add('on'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { release(k); b.classList.remove('on'); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  /* mouse players: click to strike, right click to launch */
  cv.addEventListener('pointerdown', function (e) { audio(); if (mode === 'play' && e.pointerType === 'mouse') press(e.button === 2 ? 'heavy' : 'attack'); });
  window.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') release('attack'); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  $('back').textContent = T.back;
  pauseBtn.textContent = T.pause;
  function muteLabel() { muteBtn.textContent = muted ? T.muted : T.sound; muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false'); }
  muteBtn.addEventListener('click', function () { muted = !muted; set('legend_mute', muted ? '1' : '0'); audio(); if (master) master.gain.value = muted ? 0 : 0.5; muteLabel(); muteBtn.blur(); });
  pauseBtn.addEventListener('click', function () { pause(); pauseBtn.blur(); });
  muteLabel();

  /* ───────── loop ───────── */
  var last = 0, acc = 0, ultiEl = null;
  function frame(now) {
    var dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    acc += dt;
    while (acc >= 1 / 60) { update(1 / 60); acc -= 1 / 60; }
    if (mode === 'title') { time += dt; cam += dt * 30; }
    music(); draw();
    if (team) { ultiEl = ultiEl || document.querySelector('.k-ulti'); if (ultiEl) ultiEl.classList.toggle('ready', team[active].ulti >= 100); }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  buildSprites();
  if (params.has('level') || params.has('boss')) {
    startLevel(clamp((+params.get('level') || 1) - 1, 0, 3), params.get('boss') === '1');
  } else screen('title');
  requestAnimationFrame(frame);

  if (params.has('debug')) window.__legend = {
    update: update, draw: draw, action: action, press: press, release: release, input: input,
    state: function () { return { mode: mode, level: level, arena: arena, enemies: enemies, boss: boss, team: team, active: active, cam: cam, run: run, combo: maxCombo, shots: shots, parts: parts, VW: VW, VH: VH, GY: GY }; }
  };
})();
