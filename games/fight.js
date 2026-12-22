/* fight.js — side-view 1v1 fighting game: one hero, five giant rivals. Canvas only, no assets. */
(function () {
  'use strict';

  /* ═════ storage, language ═════ */
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }

  var TXT = {
    tr: {
      title: 'Aramızdaki', kicker: 'Beş rakip · tek mesafe', lead: 'İstanbul ile Makassar arasında beş dev duruyor. Yumrukla, tekmele, hepsini yık.',
      girl: 'Kız', boy: 'Erkek', easy: 'Kolay', hard: 'Zor', start: 'Dövüşe başla', cont: 'Devam et', fresh: 'Baştan',
      back: 'Oyunlar', soundOn: 'Ses açık', soundOff: 'Ses kapalı', pause: 'Duraklat', paused: 'Mola', resume: 'Sürdür', menu: 'Menü',
      punch: 'Yumruk', kick: 'Tekme', block: 'Blok', special: 'Özel', round: 'RAUNT', go: 'DÖVÜŞ!', ko: 'NAKAVT', you: 'SEN',
      won: 'Yıkıldı!', next: 'Sıradaki rakip', lost: 'Az kaldı', again: 'Hemen tekrar', champ: 'Arada hiçbir şey kalmadı', champText: 'Beş devin beşi de yıkıldı. Yol açık.',
      replay: 'Bir daha oyna', tipBlock: 'BLOK', tipJump: 'ZIPLA', tipDuck: 'EĞİL', combo: 'kombo', stunned: 'SERSEMLEDİ',
      keys: '<kbd>A</kbd><kbd>D</kbd> yürü · <kbd>W</kbd> zıpla · <kbd>S</kbd> eğil · <kbd>J</kbd> yumruk · <kbd>K</kbd> tekme · <kbd>L</kbd> blok · <kbd>I</kbd> özel · <kbd>P</kbd> mola<br>Yumruk, yumruk, tekme: havaya savuran kombo. Sarı uyarı: blok. Kırmızı: zıpla. Mavi: eğil.',
      f: [['Mesafe', 'Uzun kollu yol devi'], ['Saat Farkı', 'Yarısı gece, yarısı gündüz'], ['Bekleyiş', 'Ağır, sabırlı, sert'], ['Kötü İnternet', 'Donar, atlar, vurur'], ['Özlem', 'En büyüğü']]
    },
    id: {
      title: 'Di Antara Kita', kicker: 'Lima lawan · satu jarak', lead: 'Lima raksasa berdiri di antara Istanbul dan Makassar. Pukul, tendang, robohkan semuanya.',
      girl: 'Cewek', boy: 'Cowok', easy: 'Mudah', hard: 'Sulit', start: 'Mulai bertarung', cont: 'Lanjutkan', fresh: 'Dari awal',
      back: 'Permainan', soundOn: 'Suara hidup', soundOff: 'Suara mati', pause: 'Jeda', paused: 'Jeda dulu', resume: 'Lanjut', menu: 'Menu',
      punch: 'Pukul', kick: 'Tendang', block: 'Tangkis', special: 'Jurus', round: 'RONDE', go: 'MULAI!', ko: 'K.O.', you: 'KAMU',
      won: 'Tumbang!', next: 'Lawan berikutnya', lost: 'Sedikit lagi', again: 'Coba lagi', champ: 'Tak ada lagi yang memisahkan', champText: 'Kelima raksasa tumbang. Jalannya terbuka.',
      replay: 'Main lagi', tipBlock: 'TANGKIS', tipJump: 'LOMPAT', tipDuck: 'MERUNDUK', combo: 'kombo', stunned: 'PUSING',
      keys: '<kbd>A</kbd><kbd>D</kbd> jalan · <kbd>W</kbd> lompat · <kbd>S</kbd> jongkok · <kbd>J</kbd> pukul · <kbd>K</kbd> tendang · <kbd>L</kbd> tangkis · <kbd>I</kbd> jurus · <kbd>P</kbd> jeda<br>Pukul, pukul, tendang: kombo melambungkan. Kuning: tangkis. Merah: lompat. Biru: merunduk.',
      f: [['Jarak', 'Raksasa jalanan berlengan panjang'], ['Beda Waktu', 'Separuh malam, separuh siang'], ['Penantian', 'Berat, sabar, keras'], ['Sinyal Jelek', 'Macet, melompat, menyerang'], ['Rindu', 'Yang terbesar']]
    },
    en: {
      title: 'Between Us', kicker: 'Five rivals · one distance', lead: 'Five giants stand between Istanbul and Makassar. Punch, kick, knock every one of them down.',
      girl: 'Girl', boy: 'Boy', easy: 'Easy', hard: 'Hard', start: 'Start fighting', cont: 'Continue', fresh: 'Start over',
      back: 'Games', soundOn: 'Sound on', soundOff: 'Sound off', pause: 'Pause', paused: 'Paused', resume: 'Resume', menu: 'Menu',
      punch: 'Punch', kick: 'Kick', block: 'Block', special: 'Special', round: 'ROUND', go: 'FIGHT!', ko: 'K.O.', you: 'YOU',
      won: 'Down it goes!', next: 'Next rival', lost: 'So close', again: 'Retry now', champ: 'Nothing left in between', champText: 'All five giants are down. The road is open.',
      replay: 'Play again', tipBlock: 'BLOCK', tipJump: 'JUMP', tipDuck: 'DUCK', combo: 'combo', stunned: 'STUNNED',
      keys: '<kbd>A</kbd><kbd>D</kbd> walk · <kbd>W</kbd> jump · <kbd>S</kbd> crouch · <kbd>J</kbd> punch · <kbd>K</kbd> kick · <kbd>L</kbd> block · <kbd>I</kbd> special · <kbd>P</kbd> pause<br>Punch, punch, kick: launcher combo. Yellow: block. Red: jump. Blue: duck.',
      f: [['Distance', 'Long-armed road giant'], ['Time Difference', 'Half night, half day'], ['Waiting', 'Heavy, patient, hard'], ['Bad Signal', 'Freezes, skips, strikes'], ['Longing', 'The biggest one']]
    }
  };
  function lang() { var l = get('lang', 'id'); return TXT[l] ? l : 'id'; }
  function T() { return TXT[lang()]; }

  /* ═════ math ═════ */
  var PI = Math.PI, RAD = PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ═════ poses ═════
     angles in degrees from straight down, positive = toward facing. l lean, h head, af/ab arms, lf/lb legs [upper, lower], rot whole body, x forearm stretch */
  function P(l, af, ab, lf, lb, extra) {
    var p = { l: l, h: 0, af: af, ab: ab, lf: lf, lb: lb, rot: 0, x: 1, sq: 0 };
    for (var k in extra) p[k] = extra[k];
    return p;
  }
  var POSE = {
    idle: P(8, [38, 132], [12, 128], [24, 2], [-20, -30]),
    breathe: P(11, [34, 128], [8, 122], [28, -2], [-22, -36]),
    walkA: P(9, [42, 128], [4, 120], [38, 18], [-28, -52]),
    walkB: P(9, [28, 134], [20, 130], [-4, -34], [12, 4]),
    crouch: P(30, [55, 140], [28, 135], [96, -18], [-18, -108], { h: -8 }),
    jump: P(8, [70, 140], [-20, 80], [78, -20], [20, -78]),
    block: P(-6, [62, 168], [48, 158], [28, 2], [-28, -40], { h: -10 }),
    lowblock: P(22, [62, 155], [45, 150], [96, -18], [-18, -108]),
    hit: P(-28, [-10, 40], [-48, -20], [30, 14], [-24, -26], { h: -24 }),
    hitAir: P(-48, [120, 150], [-110, -90], [50, 20], [10, -30], { h: -30, rot: -30 }),
    down: P(-6, [150, 165], [-150, -170], [14, 8], [-10, -14], { rot: -90, h: -10 }),
    stun: P(-10, [8, 18], [-8, 6], [20, -8], [-20, -26], { h: 18 }),
    win: P(-4, [172, 182], [20, 130], [20, 8], [-22, -18], { h: -12 }),
    jab0: P(2, [-8, 130], [15, 130], [26, 4], [-22, -30]),
    jab1: P(20, [92, 92], [-6, 122], [34, 6], [-28, -34]),
    cross0: P(-4, [42, 135], [-42, 112], [24, 2], [-22, -30]),
    cross1: P(30, [12, 130], [94, 90], [44, 8], [-36, -40]),
    upper0: P(34, [-20, 40], [30, 130], [64, -12], [-30, -74]),
    upper1: P(-14, [150, 176], [-20, 100], [22, 8], [-20, -22], { h: -16 }),
    kick0: P(-4, [42, 130], [-20, 100], [96, -26], [-10, -14]),
    kick1: P(-30, [30, 110], [-50, 20], [102, 100], [-8, -6]),
    sweep0: P(36, [60, 130], [-30, 40], [70, -60], [-10, -108]),
    sweep1: P(12, [70, 120], [-60, -10], [84, 82], [-20, -112]),
    air1: P(14, [60, 100], [-60, -20], [66, 62], [2, -96]),
    heavy0: P(-22, [-150, -120], [-130, -100], [30, 0], [-34, -38], { h: -10 }),
    heavy1: P(46, [62, 40], [48, 36], [52, -6], [-40, -52], { h: 12 }),
    cast0: P(-12, [-60, -20], [-75, -40], [34, 0], [-34, -40]),
    cast1: P(16, [88, 90], [80, 92], [38, 4], [-34, -38]),
    stomp0: P(-14, [110, 150], [-60, -20], [110, -10], [-8, -12]),
    stomp1: P(28, [20, 60], [-30, 30], [44, -10], [-34, -50]),
    rush0: P(-10, [-50, 60], [-70, 30], [40, -20], [-30, -70]),
    rush1: P(48, [96, 96], [-50, -40], [62, 20], [-52, -70])
  };
  function mix(a, b, t) {
    function v(x, y) { return [lerp(x[0], y[0], t), lerp(x[1], y[1], t)]; }
    return { l: lerp(a.l, b.l, t), h: lerp(a.h, b.h, t), af: v(a.af, b.af), ab: v(a.ab, b.ab), lf: v(a.lf, b.lf), lb: v(a.lb, b.lb), rot: lerp(a.rot, b.rot, t), x: lerp(a.x, b.x, t), sq: lerp(a.sq, b.sq, t) };
  }

  /* ═════ moves ═════ time in seconds; wind -> active -> recover */
  var HERO_MOVES = {
    jab: { wind: .07, act: .09, rec: .13, p0: 'jab0', p1: 'jab1', dmg: 6, reach: 112, zone: 'high', kb: 130, stop: .05, snd: 'punch' },
    cross: { wind: .08, act: .09, rec: .16, p0: 'cross0', p1: 'cross1', dmg: 7, reach: 122, zone: 'mid', kb: 170, stop: .065, snd: 'punch', lunge: 190 },
    kick: { wind: .12, act: .11, rec: .2, p0: 'kick0', p1: 'kick1', dmg: 10, reach: 140, zone: 'mid', kb: 300, stop: .085, snd: 'kick', lunge: 90 },
    upper: { wind: .1, act: .13, rec: .28, p0: 'upper0', p1: 'upper1', dmg: 14, reach: 120, zone: 'high', kb: 260, stop: .14, snd: 'heavy', lunge: 230, launch: true },
    sweep: { wind: .1, act: .12, rec: .2, p0: 'sweep0', p1: 'sweep1', dmg: 8, reach: 136, zone: 'low', kb: 200, stop: .07, snd: 'kick' },
    air: { wind: .06, act: .3, rec: .06, p0: 'jump', p1: 'air1', dmg: 11, reach: 118, zone: 'air', kb: 240, stop: .08, snd: 'kick' }
  };
  /* boss moves. tell: warning colour/answer. kinds: melee, shot, wave, slam, rush, blink */
  function M(o) { var d = { wind: .6, act: .16, rec: .8, dmg: 12, reach: 170, zone: 'mid', tell: 'block', kind: 'melee', p0: 'cross0', p1: 'cross1', kb: 320, snd: 'heavy', far: 0, near: 0 }; for (var k in o) d[k] = o[k]; return d; }

  var BOSSES = [
    { hp: 340, scale: 1.45, speed: 95, c: '#5fe0c8', body: '#1f6d70', dark: '#0f3f49', skin: '#9ad9cc', arena: 0, tempo: 112, head: 'globe', moves: [
      M({ p0: 'cross0', p1: 'cross1', reach: 250, x: 2.1, zone: 'mid', near: 0 }),
      M({ p0: 'jab0', p1: 'jab1', reach: 190, x: 1.5, wind: .45, dmg: 9, rec: .55, zone: 'high', tell: 'duck' }),
      M({ kind: 'wave', p0: 'stomp0', p1: 'stomp1', wind: .75, tell: 'jump', zone: 'low', dmg: 12, far: 200 })] },
    { hp: 390, scale: 1.38, speed: 120, c: '#ffd36b', body: '#c98b2e', dark: '#2c2a6b', skin: '#ffe4ad', arena: 1, tempo: 126, head: 'clock', weapon: 'hand', moves: [
      M({ p0: 'heavy0', p1: 'heavy1', reach: 215, dmg: 13, wind: .55 }),
      M({ kind: 'shot', shot: 'gear', p0: 'cast0', p1: 'cast1', tell: 'duck', zone: 'high', wind: .55, dmg: 10, far: 220 }),
      M({ kind: 'shot', shot: 'lowgear', p0: 'sweep0', p1: 'sweep1', tell: 'jump', zone: 'low', wind: .55, dmg: 10, far: 180 }),
      M({ kind: 'blink', p0: 'rush0', p1: 'rush1', wind: .7, reach: 190, dmg: 12, far: 150 })] },
    { hp: 480, scale: 1.6, speed: 70, c: '#e8d3b0', body: '#8d7b68', dark: '#4a4038', skin: '#d9c5a4', arena: 2, tempo: 92, head: 'glass', weapon: 'hammer', armor: true, moves: [
      M({ p0: 'heavy0', p1: 'heavy1', reach: 240, dmg: 18, wind: .95, rec: 1.25, zone: 'mid' }),
      M({ kind: 'wave', p0: 'heavy0', p1: 'heavy1', wind: .9, tell: 'jump', zone: 'low', dmg: 13, far: 150, rec: 1.1 }),
      M({ p0: 'jab0', p1: 'cross1', reach: 205, zone: 'high', tell: 'duck', wind: .7, dmg: 13 })] },
    { hp: 440, scale: 1.4, speed: 140, c: '#7ef6ff', body: '#3b4a8c', dark: '#1b2048', skin: '#aeb8e8', arena: 3, tempo: 138, head: 'screen', glitch: true, moves: [
      M({ p0: 'jab0', p1: 'jab1', wind: .42, rec: .3, reach: 175, dmg: 7, zone: 'mid', chain: 3, kb: 120 }),
      M({ kind: 'shot', shot: 'beam', p0: 'cast0', p1: 'cast1', tell: 'duck', zone: 'high', wind: .75, dmg: 13, far: 200 }),
      M({ kind: 'blink', p0: 'kick0', p1: 'kick1', wind: .55, reach: 180, dmg: 11, far: 100 }),
      M({ kind: 'shot', shot: 'packet', p0: 'sweep0', p1: 'sweep1', tell: 'jump', zone: 'low', wind: .6, dmg: 10, far: 180 })] },
    { hp: 640, scale: 1.68, speed: 115, c: '#ff6fa8', body: '#5a2160', dark: '#27103a', skin: '#b96aa8', arena: 4, tempo: 132, head: 'spirit', enrage: true, moves: [
      M({ kind: 'rush', p0: 'rush0', p1: 'rush1', wind: .75, act: .42, reach: 165, dmg: 14, far: 120 }),
      M({ kind: 'shot', shot: 'orb', p0: 'cast0', p1: 'cast1', tell: 'block', zone: 'mid', wind: .6, dmg: 8, far: 160, count: 3 }),
      M({ kind: 'wave', p0: 'stomp0', p1: 'stomp1', wind: .75, tell: 'jump', zone: 'low', dmg: 13 }),
      M({ p0: 'cross0', p1: 'cross1', reach: 250, x: 1.6, zone: 'high', tell: 'duck', wind: .6, dmg: 13 }),
      M({ kind: 'slam', p0: 'heavy0', p1: 'heavy1', wind: .55, act: .9, tell: 'jump', zone: 'low', dmg: 17, far: 80 })] }
  ];
  var TELL = { block: '#ffd85e', jump: '#ff5a6a', duck: '#6ad0ff' };

  /* ═════ state ═════ */
  var canvas = document.getElementById('stage'), g = canvas.getContext('2d');
  var W = 800, H = 600, DPR = 1;
  var G = { mode: 'menu', idx: 0, t: 0, phase: '', pt: 0, freeze: 0, shake: 0, slow: 1, flash: 0, zoom: 1, cam: 0, viewW: 800, cine: null, combo: 0, comboT: 0, time: 0 };
  var hero = null, boss = null, parts = [], shots = [], waves = [], texts = [];
  var look = get('fight_look', 'girl'), diff = get('fight_diff', 'easy');
  var beaten = clamp(parseInt(get('fight_progress', '0'), 10) || 0, 0, 5);
  function D() { return diff === 'hard' ? { dmg: 1.25, wind: .85, rec: .8, hp: 1.15, gap: .55 } : { dmg: .75, wind: 1.2, rec: 1.1, hp: .85, gap: .85 }; }

  function fighter(isBoss, x, facing, scale, hp) {
    return { boss: isBoss, x: x, y: 0, vx: 0, vy: 0, facing: facing, s: scale, hp: hp, max: hp, ghost: hp, st: 'idle', t: 0, move: null, hitDone: false, pose: POSE.idle, walk: 0, meter: 0, inv: 0, poise: 0, cool: 1, flash: 0, chain: 0 };
  }

  /* ═════ audio ═════ */
  var AC = null, master = null, muted = get('fight_mute', '0') === '1', nextNote = 0, step = 0, noiseBuf = null;
  function audioInit() {
    if (AC) { if (AC.state === 'suspended' && !document.hidden) AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    AC = new C(); master = AC.createGain(); master.gain.value = muted ? 0 : .7; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, audioInit, true); });
  function tone(f, dur, type, vol, when, slide) {
    if (!AC || muted) return;
    var t = when || AC.currentTime, o = AC.createOscillator(), v = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, freq, vol, when, type) {
    if (!AC || muted) return;
    var t = when || AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain();
    s.buffer = noiseBuf; f.type = type || 'lowpass'; f.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(v); v.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function sfx(n) {
    if (n === 'punch') { noise(.1, 1800, .5); tone(170, .12, 'sine', .6, 0, 55); }
    else if (n === 'kick') { noise(.14, 1100, .6); tone(130, .18, 'sine', .7, 0, 40); }
    else if (n === 'heavy') { noise(.28, 800, .8); tone(100, .35, 'sine', .9, 0, 30); tone(60, .3, 'square', .18); }
    else if (n === 'swoosh') noise(.13, 2600, .14, 0, 'bandpass');
    else if (n === 'block') { tone(520, .09, 'square', .14, 0, 300); noise(.06, 3000, .25, 0, 'highpass'); }
    else if (n === 'jump') tone(260, .14, 'triangle', .14, 0, 520);
    else if (n === 'warn') tone(880, .09, 'triangle', .12);
    else if (n === 'shot') tone(600, .3, 'sawtooth', .1, 0, 150);
    else if (n === 'special') { tone(110, .9, 'sawtooth', .25, 0, 880); noise(.9, 1200, .2); }
    else if (n === 'ko') { tone(220, 1.4, 'sine', .7, 0, 30); noise(.9, 500, .8); }
    else if (n === 'go') { tone(392, .12, 'square', .14); if (AC) tone(587, .3, 'square', .14, AC.currentTime + .12); }
    else if (n === 'win' && AC) [0, 4, 7, 12, 16].forEach(function (s, i) { tone(330 * Math.pow(2, s / 12), .45, 'triangle', .22, AC.currentTime + i * .11); });
  }
  var SCALE = [0, 1, 4, 5, 7, 8, 11, 12]; /* hicaz */
  var RIFF = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 7, 6, 4, 2];
  function music() {
    if (!AC || muted || G.mode !== 'fight' || AC.state !== 'running') return;
    var dt = 60 / BOSSES[G.idx].tempo / 2;
    if (nextNote < AC.currentTime) nextNote = AC.currentTime + .05;
    while (nextNote < AC.currentTime + .2) {
      var i = step % 16, root = 110 * Math.pow(2, [0, 0, 5, -4][Math.floor(step / 16) % 4] / 12);
      if (i % 4 === 0) tone(95, .16, 'sine', .34, nextNote, 40);
      if (i % 8 === 4) noise(.11, 1800, .14, nextNote, 'bandpass');
      if (i % 2 === 1) noise(.03, 6000, .06, nextNote, 'highpass');
      if (i % 2 === 0) tone(root / 2, dt * 1.6, 'triangle', .2, nextNote);
      if (i % 3 !== 2) tone(root * 2 * Math.pow(2, SCALE[RIFF[(i + G.idx * 3) % 16]] / 12), dt * .9, 'sawtooth', .035, nextNote);
      nextNote += dt; step++;
    }
  }

  /* ═════ input ═════ */
  var keys = {}, pressed = {};
  var MAP = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'punch', KeyZ: 'punch', KeyK: 'kick', KeyX: 'kick', KeyL: 'block', KeyC: 'block', ShiftLeft: 'block', KeyI: 'special', KeyV: 'special', Space: 'special', Enter: 'special' };
  function press(k) { if (!keys[k]) pressed[k] = .18; keys[k] = true; }
  function release(k) { keys[k] = false; }
  function clearKeys() { keys = {}; pressed = {}; document.querySelectorAll('.key.on').forEach(function (b) { b.classList.remove('on'); }); }
  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
    var k = MAP[e.code];
    if (!k || G.mode !== 'fight') return;
    e.preventDefault(); audioInit(); if (!e.repeat) press(k);
  });
  window.addEventListener('keyup', function (e) { if (MAP[e.code]) release(MAP[e.code]); });
  document.querySelectorAll('[data-key]').forEach(function (b) {
    var k = b.getAttribute('data-key');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } b.classList.add('on'); press(k); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { b.classList.remove('on'); release(k); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  function touchDevice() { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || W < 760 || (navigator.maxTouchPoints || 0) > 0; }

  /* ═════ effects ═════ */
  function burst(x, y, color, n, speed, kind) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, PI * 2), v = rand(.25, 1) * speed;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(.25, .7), max: .7, c: color, r: rand(2, 6), k: kind || 'spark', rot: rand(0, PI) });
    }
    if (parts.length > 500) parts.splice(0, parts.length - 500);
  }
  function ring(x, y, color, size) { parts.push({ x: x, y: y, vx: 0, vy: 0, life: .28, max: .28, c: color, r: size, k: 'ring' }); }
  function say(x, y, str, color, size) { texts.push({ x: x, y: y, s: str, c: color, z: size || 22, life: .9 }); }

  /* ═════ combat ═════ */
  function startMove(f, m) { f.st = 'attack'; f.move = m; f.t = 0; f.hitDone = false; f.fired = false; }
  function setState(f, s) { f.st = s; f.t = 0; f.move = null; }

  function damage(target, amount, from, o) {
    target.hp = Math.max(0, target.hp - amount);
    target.flash = .12;
    var hx = target.x - target.facing * 10, hy = target.y + (o.zone === 'low' ? 40 : o.zone === 'high' ? 165 : 115) * target.s;
    burst(hx, hy, o.color || '#ffe0b0', o.big ? 26 : 12, o.big ? 520 : 320);
    ring(hx, hy, '#fff', o.big ? 90 : 46);
    say(hx + rand(-20, 20), hy + 30, String(Math.round(amount)), o.big ? '#ff8f7d' : '#fff3e0', o.big ? 34 : 22);
    G.freeze = Math.max(G.freeze, o.stop || .06);
    G.shake = Math.max(G.shake, o.big ? 16 : 6);
    sfx(o.snd || 'punch');
    if (target.hp <= 0) knockout(target, from);
  }
  function knockout(target, from) {
    setState(target, 'ko');
    target.vx = from * 260; target.vy = 560;
    G.phase = 'ko'; G.pt = 0; G.slow = .25; G.flash = .6; G.shake = 22; G.freeze = .25; G.cine = null;
    shots.length = 0; waves.length = 0;
    sfx('ko');
  }

  /* boss (or projectile) hits hero; returns true if it connected or was blocked */
  function hurtHero(dmg, zone, dir, color) {
    var h = hero;
    if (h.inv > 0 || h.st === 'ko' || G.phase !== 'live') return false;
    if (zone === 'high' && (h.st === 'crouch' || (h.st === 'block' && keys.down) || (h.st === 'attack' && h.move === HERO_MOVES.sweep))) return false;
    if (zone === 'low' && h.y > 34) return false;
    if (zone === 'mid' && h.y > 120) return false;
    if (h.st === 'block') {
      var cost = dmg * D().dmg * .08;
      h.hp = Math.max(1, h.hp - cost);
      h.vx = dir * 190; h.meter = Math.min(100, h.meter + 7);
      burst(h.x + h.facing * 36, 120, '#ffe27a', 9, 260); ring(h.x + h.facing * 36, 120, '#ffd85e', 40);
      G.freeze = .05; G.shake = 4; sfx('block');
      return true;
    }
    setState(h, 'hit'); h.vx = dir * 290; if (h.y > 0) h.vy = 220;
    h.inv = diff === 'hard' ? .55 : .9; h.meter = Math.min(100, h.meter + 9); G.combo = 0;
    damage(h, dmg * D().dmg, dir, { zone: zone, color: color, stop: .09, snd: 'kick' });
    return true;
  }

  function heroStrike(m) {
    var b = boss;
    if (b.st === 'ko' || b.inv > 0) return;
    var d = (b.x - hero.x) * hero.facing, hw = 30 * b.s;
    if (d < -40 || d > m.reach + hw) return;
    if (b.y > hero.y + 170) return;
    hero.hitDone = true;
    G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.4;
    var dmg = m.dmg * (1 + Math.min(G.combo - 1, 8) * .05) * (b.st === 'stun' ? 1.3 : 1);
    hero.meter = Math.min(100, hero.meter + m.dmg * .75);
    var armored = BOSSES[G.idx].armor && b.st === 'attack' && b.t < b.move.wind && !m.launch;
    b.poise += dmg;
    if (m === HERO_MOVES.air) hero.vy = 240;
    damage(b, dmg, hero.facing, { zone: m.zone === 'air' ? 'high' : m.zone, stop: m.stop, snd: armored ? 'block' : m.snd, big: !!m.launch || G.combo % 5 === 0 });
    hero.vx = -hero.facing * 70;
    if (b.hp <= 0) return;
    if (armored) return;
    if (b.poise >= b.max * .22) { b.poise = 0; setState(b, 'stun'); b.vx = hero.facing * 220; say(b.x, 250 * b.s, T().stunned, '#ffd85e', 26); return; }
    if (b.st === 'stun') { b.vx = hero.facing * m.kb * .5; return; }
    /* guard break-out: a giant will not be juggled forever */
    b.taken = b.st === 'hit' || b.st === 'idle' || b.st === 'walk' ? (b.taken || 0) + 1 : 0;
    if (b.taken >= (diff === 'hard' ? 4 : 5) && !m.launch) {
      b.taken = 0; b.inv = .45; b.cool = 0; setState(b, 'idle');
      hero.vx = -hero.facing * 560; setState(hero, 'hit');
      ring(b.x, 130 * b.s, BOSSES[G.idx].c, 160); burst(b.x, 130 * b.s, BOSSES[G.idx].c, 30, 500); G.shake = 10; sfx('block');
      return;
    }
    b.vx = hero.facing * m.kb * .75;
    if (m.launch) { b.vy = 430; setState(b, 'hit'); }
    else if (b.st !== 'attack' || b.t > b.move.wind + b.move.act) setState(b, 'hit');
  }

  function startSpecial() {
    hero.meter = 0; setState(hero, 'special'); hero.inv = 9;
    G.cine = { t: 0, hits: 0, done: false };
    boss.vx = 0; shots.length = 0; waves.length = 0;
    setState(boss, 'hit');
    sfx('special');
  }
  function updateSpecial(dt) {
    var c = G.cine, h = hero, b = boss;
    c.t += dt;
    var side = h.x < b.x ? 1 : -1;
    h.facing = side; b.facing = -side;
    if (c.t < .7) { h.pose = mix(h.pose, POSE.cast0, .2); b.pose = mix(b.pose, POSE.stun, .1); if (Math.random() < .7) burst(h.x, rand(40, 200), '#ffc1e3', 2, 140, 'heart'); return; }
    var k = c.t - .7;
    if (k < 1.15) {
      h.x += (b.x - side * (70 + 30 * b.s) - h.x) * Math.min(1, dt * 16);
      var n = Math.floor(k / .14);
      var seq = [POSE.jab1, POSE.cross1, POSE.kick1, POSE.upper1];
      h.pose = mix(h.pose, seq[n % 4], .6);
      h.y = Math.max(0, Math.sin(k * 5.5) * 50);
      if (n > c.hits && n <= 7) { c.hits = n; G.combo++; G.comboT = 1.6; b.pose = POSE.hit; damage(b, b.max * .022, side, { zone: n % 2 ? 'high' : 'mid', stop: .03, snd: n % 2 ? 'punch' : 'kick', color: '#ff9fce' }); }
      return;
    }
    h.y = Math.max(0, h.y - 900 * dt);
    h.x += (b.x - side * 260 - h.x) * Math.min(1, dt * 10);
    h.pose = mix(h.pose, POSE.cast1, .35);
    if (k > 1.5 && !c.done) {
      c.done = true; G.flash = .5; G.shake = 24;
      burst(b.x, 140 * b.s, '#ff8fc4', 70, 700, 'heart');
      b.vx = side * 520; b.vy = 420; G.combo++;
      damage(b, b.max * .12, side, { zone: 'mid', stop: .2, snd: 'heavy', big: true, color: '#ff9fce' });
    }
    if (k > 2 && G.phase === 'live') { G.cine = null; setState(h, 'idle'); h.inv = .6; setState(b, 'stun'); b.t = .9; b.poise = 0; }
  }

  function updateHero(dt) {
    var h = hero;
    h.t += dt; h.inv = Math.max(0, h.inv - dt);
    if (h.st === 'special') return;
    var ground = h.y <= 0;
    if (h.st !== 'ko' && h.st !== 'hit' && h.st !== 'win' && ground && h.st !== 'attack') h.facing = boss.x >= h.x ? 1 : -1;
    var live = G.phase === 'live';
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var free = h.st === 'idle' || h.st === 'walk' || h.st === 'crouch' || h.st === 'block';

    if (live && pressed.special && h.meter >= 100 && (free || h.st === 'attack' || h.st === 'jump')) { pressed.special = 0; h.y = 0; h.vy = 0; startSpecial(); return; }

    if (live && free) {
      if (pressed.punch) { pressed.punch = 0; startMove(h, HERO_MOVES.jab); sfx('swoosh'); }
      else if (pressed.kick) { pressed.kick = 0; startMove(h, keys.down ? HERO_MOVES.sweep : HERO_MOVES.kick); sfx('swoosh'); }
      else if (pressed.up && ground) { pressed.up = 0; setState(h, 'jump'); h.vy = 780; h.vx = dir * 270; sfx('jump'); }
      else if (keys.block) { if (h.st !== 'block') setState(h, 'block'); h.vx *= .8; }
      else if (keys.down) { h.st = 'crouch'; h.vx *= .7; }
      else if (dir) { if (h.st !== 'walk') setState(h, 'walk'); h.vx = dir * 250; }
      else { if (h.st !== 'idle') setState(h, 'idle'); h.vx *= .75; }
    } else if (h.st === 'jump') {
      if (dir) h.vx = lerp(h.vx, dir * 270, .12);
      if (live && (pressed.punch || pressed.kick)) { pressed.punch = pressed.kick = 0; startMove(h, HERO_MOVES.air); sfx('swoosh'); }
    } else if (h.st === 'attack') {
      var m = h.move, end = m.wind + m.act + m.rec;
      if (m.lunge && h.t > m.wind * .5 && h.t < m.wind + m.act && Math.abs(boss.x - h.x) > 60 + 30 * boss.s) h.vx = h.facing * m.lunge;
      else if (ground) h.vx *= .8;
      if (h.t >= m.wind && h.t < m.wind + m.act && !h.hitDone) heroStrike(m);
      if (h.st !== 'attack') return;
      /* combo cancels: jab -> cross -> upper, or jab -> kick */
      if (live && h.t > m.wind + m.act * .6) {
        if (m === HERO_MOVES.jab && pressed.punch) { pressed.punch = 0; startMove(h, HERO_MOVES.cross); sfx('swoosh'); return; }
        if (m === HERO_MOVES.jab && pressed.kick) { pressed.kick = 0; startMove(h, HERO_MOVES.kick); sfx('swoosh'); return; }
        if (m === HERO_MOVES.cross && (pressed.kick || pressed.punch)) { pressed.kick = pressed.punch = 0; startMove(h, HERO_MOVES.upper); sfx('swoosh'); return; }
      }
      if (h.t >= end) setState(h, h.y > 0 ? 'jump' : 'idle');
    } else if (h.st === 'hit') {
      if (h.t > .32 && ground) setState(h, 'idle');
    }
  }

  function updateBoss(dt) {
    var b = boss, B = BOSSES[G.idx], d = D();
    var rage = B.enrage && b.hp < b.max * .5;
    b.t += dt * (rage && b.st === 'attack' ? 1.12 : 1);
    b.inv = Math.max(0, b.inv - dt);
    b.poise = Math.max(0, b.poise - dt * b.max * .015);
    if (G.cine || b.st === 'ko') return;
    if (b.st !== 'attack' && b.st !== 'hit' && b.st !== 'stun' && b.st !== 'win') b.facing = hero.x >= b.x ? 1 : -1;
    var dist = Math.abs(hero.x - b.x), live = G.phase === 'live';

    if (b.st === 'hit') { if (b.t > .28 && b.y <= 0) { setState(b, 'idle'); b.cool = Math.min(b.cool, .35 * d.gap); } return; }
    if (b.st === 'stun') { b.vx *= .9; if (b.t > 1.9) { setState(b, 'idle'); b.cool = .5; } return; }

    if (b.st === 'idle' || b.st === 'walk') {
      if (!live) { b.vx = 0; return; }
      b.cool -= dt * (rage ? 1.5 : 1);
      var want = 150 + 30 * b.s;
      if (dist > want + 30) { b.st = 'walk'; b.vx = b.facing * B.speed; }
      else if (dist < want - 80) { b.st = 'walk'; b.vx = -b.facing * B.speed * .6; }
      else { b.st = 'idle'; b.vx *= .7; }
      if (b.cool <= 0) chooseMove(dist);
      return;
    }
    if (b.st !== 'attack') return;

    var m = b.move, wind = m.wind * d.wind * (b.chain ? .55 : 1), act = m.act, rec = m.rec * d.rec;
    if (b.t < wind) {
      b.vx *= .8;
      if (m.kind === 'blink' && b.t > wind * .55 && !b.fired) {
        b.fired = true;
        burst(b.x, 130 * b.s, B.c, 26, 380, 'bit');
        var side = hero.x < 0 ? 1 : -1;
        b.x = clamp(hero.x + side * (m.reach * .75), -470, 470);
        b.facing = hero.x >= b.x ? 1 : -1;
        burst(b.x, 130 * b.s, B.c, 26, 380, 'bit');
      }
      return;
    }
    var k = b.t - wind;
    if (m.kind === 'melee' || m.kind === 'blink') {
      if (k < act) {
        b.vx = b.facing * 130;
        if (!b.hitDone) {
          var dd = (hero.x - b.x) * b.facing;
          if (dd > -50 && dd < m.reach * (b.s / 1.4) + 24 && hurtHero(m.dmg, m.zone, b.facing, B.c)) b.hitDone = true;
          if (k === 0 || !b.swung) { b.swung = true; sfx('swoosh'); }
        }
      }
    } else if (m.kind === 'rush') {
      if (k < act) {
        b.vx = b.facing * 760;
        burst(b.x - b.facing * 40, rand(30, 220), B.c, 1, 80);
        if (!b.hitDone && Math.abs(hero.x - b.x) < 80 && hurtHero(m.dmg, m.zone, b.facing, B.c)) b.hitDone = true;
      }
    } else if (m.kind === 'slam') {
      if (!b.fired) { b.fired = true; b.vy = 1050; b.vx = clamp((hero.x - b.x) / 1.0, -420, 420); b.air = true; sfx('jump'); }
      if (b.air && k > .15 && b.y <= 0) {
        b.air = false; b.vx = 0; G.shake = 20; sfx('heavy');
        burst(b.x, 8, B.c, 40, 520);
        if (Math.abs(hero.x - b.x) < 110) hurtHero(m.dmg, 'low', hero.x >= b.x ? 1 : -1, B.c);
        waves.push({ x: b.x, v: 430, dmg: m.dmg * .7, c: B.c, done: false }, { x: b.x, v: -430, dmg: m.dmg * .7, c: B.c, done: false });
        b.t = wind + act;
      }
    } else if (!b.fired) {
      b.fired = true;
      if (m.kind === 'wave') {
        waves.push({ x: b.x + b.facing * 60, v: b.facing * 440, dmg: m.dmg, c: B.c, done: false });
        G.shake = 14; sfx('heavy');
      } else {
        var n = m.count || 1;
        for (var i = 0; i < n; i++) {
          var high = m.zone === 'high';
          shots.push({ x: b.x + b.facing * 70, y: high ? 178 : m.zone === 'low' ? 24 : 105, v: b.facing * (m.shot === 'beam' ? 820 : m.shot === 'orb' ? 340 : 480), dmg: m.dmg, zone: m.zone, kind: m.shot, c: B.c, delay: i * .38, life: 3, done: false });
        }
        sfx('shot');
      }
    }
    if (b.air) return;
    if (b.t >= wind + act + rec * (m.chain && b.chain < m.chain - 1 ? .25 : 1)) {
      if (m.chain && b.chain < m.chain - 1 && live) { b.chain++; startMove(b, m); b.swung = false; sfx('warn'); return; }
      b.chain = 0; setState(b, 'idle'); b.cool = rand(.5, 1.1) * d.gap;
    }
  }
  function chooseMove(dist) {
    var b = boss, list = BOSSES[G.idx].moves;
    var ok = list.filter(function (m) { return dist >= (m.far || 0) * .7 && (m.kind !== 'melee' || dist < m.reach * (b.s / 1.4) + 60); });
    if (!ok.length) { b.cool = .25; return; }
    var m = ok[Math.floor(Math.random() * ok.length)];
    if (ok.length > 1 && m === b.last) m = ok[(ok.indexOf(m) + 1) % ok.length];
    b.last = m; b.taken = 0; b.chain = 0; b.swung = false; startMove(b, m); sfx('warn');
  }

  function physics(f, dt) {
    f.x += f.vx * dt;
    if (f.y > 0 || f.vy > 0) {
      f.vy -= 2100 * dt; f.y += f.vy * dt;
      if (f.y <= 0) {
        f.y = 0;
        if (f.st === 'jump' || (f.st === 'attack' && f.move === HERO_MOVES.air)) setState(f, 'idle');
        if (f.st === 'ko' && f.vy < -250) { f.vy = 230; G.shake = 10; burst(f.x, 6, '#cbb', 14, 260); sfx('kick'); }
        else f.vy = 0;
        if (f.st !== 'ko') burst(f.x, 4, 'rgba(220,210,240,.8)', 5, 120);
      }
    }
    if (f.st === 'ko' && f.y <= 0) f.vx *= .9;
    else if (f.st === 'hit' || f.st === 'stun') f.vx *= .92;
    f.x = clamp(f.x, -500, 500);
    f.flash = Math.max(0, f.flash - dt);
    f.ghost = Math.max(f.hp, f.ghost - dt * f.max * .25);
  }
  function separate() {
    if (G.cine || hero.st === 'ko' || boss.st === 'ko') return;
    if (hero.y > 110 * boss.s || boss.y > 110) return;
    var min = 34 + 28 * boss.s, d = boss.x - hero.x, o = min - Math.abs(d);
    if (o <= 0) return;
    var s = d >= 0 ? 1 : -1;
    hero.x = clamp(hero.x - s * o * .65, -500, 500);
    boss.x = clamp(boss.x + s * o * .35, -500, 500);
    if (Math.abs(boss.x - hero.x) < min - 1) { if (Math.abs(hero.x) >= 499) boss.x = hero.x + s * min * (hero.x > 0 ? -1 : 1) * s; else hero.x = boss.x - s * min; }
  }

  function targetPose(f) {
    var t = G.time;
    switch (f.st) {
      case 'walk':
        var k = (Math.sin(f.walk) + 1) / 2;
        return mix(POSE.walkA, POSE.walkB, k);
      case 'crouch': return POSE.crouch;
      case 'jump': return POSE.jump;
      case 'block': return keys.down ? POSE.lowblock : POSE.block;
      case 'hit': return f.y > 0 ? POSE.hitAir : POSE.hit;
      case 'ko': return f.y > 0 ? POSE.hitAir : POSE.down;
      case 'stun': return mix(POSE.stun, POSE.hit, (Math.sin(t * 6) + 1) * .18);
      case 'win': return mix(POSE.win, POSE.idle, (Math.sin(t * 7) + 1) * .08);
      default: return mix(POSE.idle, POSE.breathe, (Math.sin(t * (f.boss ? 2 : 3.2)) + 1) / 2);
    }
  }
  function animate(f, dt) {
    if (f.st === 'special') return;
    if (G.cine && f.boss) return;
    if (f.st === 'walk') f.walk += dt * 11 * (f.vx * f.facing >= 0 ? 1 : -1) * (f.boss ? .65 : 1);
    var target, rate = 16;
    if (f.st === 'attack') {
      var m = f.move, wind = m.wind * (f.boss ? D().wind * (f.chain ? .55 : 1) : 1);
      var p0 = POSE[m.p0], p1 = m.x ? mix(POSE[m.p1], POSE[m.p1], 0) : POSE[m.p1];
      if (m.x) p1.x = m.x;
      if (f.t < wind) { target = p0; rate = f.boss ? 9 : 34; }
      else if (f.t < wind + m.act + (m.kind === 'shot' || m.kind === 'wave' ? .2 : 0)) { target = p1; rate = 42; }
      else { target = POSE.idle; rate = 9; }
    } else target = targetPose(f);
    if (f.st === 'hit') rate = 30;
    f.pose = mix(f.pose, target, 1 - Math.exp(-rate * dt));
  }

  function updateProjectiles(dt) {
    var i, s;
    for (i = shots.length - 1; i >= 0; i--) {
      s = shots[i];
      if (!s) continue; /* a knockout empties the list mid-loop */
      if (s.delay > 0) { s.delay -= dt; s.x = boss.x + boss.facing * 70; continue; }
      s.x += s.v * dt; s.life -= dt;
      if (!s.done && Math.abs(s.x - hero.x) < 30 && hurtHero(s.dmg, s.zone, s.v > 0 ? 1 : -1, s.c)) { s.done = true; burst(s.x, s.y, s.c, 14, 300); shots.splice(i, 1); continue; }
      if (s.life <= 0 || Math.abs(s.x) > 900) shots.splice(i, 1);
    }
    for (i = waves.length - 1; i >= 0; i--) {
      s = waves[i];
      if (!s) continue;
      s.x += s.v * dt;
      if (Math.random() < .8) burst(s.x, rand(4, 40), s.c, 1, 120);
      if (!s.done && Math.abs(s.x - hero.x) < 26 && hurtHero(s.dmg, 'low', s.v > 0 ? 1 : -1, s.c)) s.done = true;
      if (Math.abs(s.x) > 640) waves.splice(i, 1);
    }
  }

  /* ═════ main update ═════ */
  function update(dt) {
    var i, p;
    G.time += dt;
    G.shake = Math.max(0, G.shake - dt * 45);
    G.flash = Math.max(0, G.flash - dt * 1.8);
    for (var k in pressed) if (pressed[k] > 0) pressed[k] = Math.max(0, pressed[k] - dt);
    if (G.freeze > 0) { G.freeze -= dt; return; }
    var raw = dt;
    dt *= G.slow;
    G.pt += raw;
    G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;

    if (G.phase === 'intro' && G.pt > 2.1) { G.phase = 'live'; sfx('go'); say(0, 260, T().go, '#ffd2a8', 76); }
    if (G.cine) updateSpecial(dt);
    updateHero(dt); updateBoss(dt);
    physics(hero, dt); physics(boss, dt);
    separate();
    animate(hero, dt); animate(boss, dt);
    if (G.phase === 'live') updateProjectiles(dt);

    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.k !== 'ring') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= (p.k === 'heart' ? -60 : p.k === 'confetti' ? 180 : 700) * dt; p.rot += dt * 6; }
    }
    for (i = texts.length - 1; i >= 0; i--) { p = texts[i]; p.life -= raw * .9; p.y += 46 * raw; if (p.life <= 0) texts.splice(i, 1); }

    if (G.phase === 'ko') {
      var loser = hero.hp <= 0 ? hero : boss, winner = loser === hero ? boss : hero;
      if (G.pt > 1.7) G.slow = 1;
      if (G.pt > 1.4 && winner.y <= 0 && winner.st !== 'win') { setState(winner, 'win'); winner.vx = 0; if (winner === hero) { sfx('win'); burst(boss.x, 120, BOSSES[G.idx].c, 80, 640, 'bit'); } }
      if (G.pt > 3.1) finish(loser === boss);
    }
    if (G.phase === 'over' && G.won && G.idx === 4 && Math.random() < .4) parts.push({ x: G.cam + rand(-500, 500), y: 500, vx: rand(-30, 30), vy: -60, life: 3, max: 3, c: ['#ff6f7d', '#ffd2a8', '#c79bff', '#7ef6ff'][Math.floor(rand(0, 4))], r: rand(4, 8), k: Math.random() < .4 ? 'heart' : 'confetti', rot: 0 });

    /* camera */
    var dist = Math.abs(hero.x - boss.x), portrait = H > W;
    var want = portrait ? clamp(dist + 270, 500, 880) : clamp(dist + 440, 800, 1100);
    var cam = clamp((hero.x + boss.x) / 2, -560 + want / 2, 560 - want / 2);
    if (G.phase === 'ko') { var l = hero.hp <= 0 ? hero : boss; cam = l.x * .8; want *= .84; }
    if (G.cine) { cam = (hero.x + boss.x) / 2; want *= .82; }
    var a = 1 - Math.exp(-7 * raw);
    G.cam = lerp(G.cam, cam, a); G.viewW = lerp(G.viewW, want, a);
    music();
    var sb = document.querySelector('.key.special');
    if (sb) sb.classList.toggle('ready', hero.meter >= 100);
  }

  /* ═════ drawing: arenas ═════ */
  var SKY = [
    ['#141436', '#4a2560', '#e8756a'], ['#0d1030', '#3b3a7a', '#f4b25e'], ['#0b1020', '#22304d', '#6b6a80'],
    ['#050a1e', '#0d2a50', '#1f6f7a'], ['#1a0a2e', '#7a2058', '#ff9a62']
  ];
  function view() {
    var portrait = H > W, touch = !document.getElementById('touch').hidden;
    var gy = portrait ? H - (touch ? 215 : 110) : H - (touch ? Math.min(100, H * .2) : H * .14);
    var s = Math.min(W / G.viewW, (gy - (portrait ? 110 : 56)) / (portrait ? 420 : 370));
    return { s: s, gy: gy };
  }
  function blob(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
  function mosque(x, y, s) {
    g.beginPath();
    g.rect(x - 60 * s, y - 40 * s, 120 * s, 40 * s);
    g.moveTo(x - 38 * s, y - 40 * s); g.arc(x, y - 40 * s, 38 * s, PI, 0);
    g.moveTo(x - 62 * s, y - 40 * s); g.arc(x - 44 * s, y - 40 * s, 18 * s, PI, 0);
    g.moveTo(x + 26 * s, y - 40 * s); g.arc(x + 44 * s, y - 40 * s, 18 * s, PI, 0);
    [-84, 84].forEach(function (o) { g.rect(x + o * s - 4 * s, y - 118 * s, 8 * s, 118 * s); g.moveTo(x + o * s - 6 * s, y - 118 * s); g.lineTo(x + o * s, y - 148 * s); g.lineTo(x + o * s + 6 * s, y - 118 * s); });
    g.fill();
  }
  function galata(x, y, s) {
    g.beginPath(); g.rect(x - 24 * s, y - 150 * s, 48 * s, 150 * s); g.rect(x - 31 * s, y - 166 * s, 62 * s, 16 * s);
    g.moveTo(x - 27 * s, y - 166 * s); g.lineTo(x, y - 226 * s); g.lineTo(x + 27 * s, y - 166 * s); g.fill();
  }
  function palm(x, y, s) {
    g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.lineWidth = 7 * s;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14 * s, y - 60 * s, x + 6 * s, y - 115 * s); g.stroke();
    g.lineWidth = 5 * s;
    [-1, -.55, .55, 1].forEach(function (d) { g.beginPath(); g.moveTo(x + 6 * s, y - 115 * s); g.quadraticCurveTo(x + 6 * s + d * 34 * s, y - 142 * s, x + 6 * s + d * 58 * s, y - (104 - Math.abs(d) * 12) * s); g.stroke(); });
  }
  function background(v) {
    var i, a = G.mode === 'fight' ? BOSSES[G.idx].arena : 0, gy = v.gy, t = G.time, sc = Math.max(.6, Math.min(W / 900, H / 620));
    var grd = g.createLinearGradient(0, 0, 0, gy);
    grd.addColorStop(0, SKY[a][0]); grd.addColorStop(.6, SKY[a][1]); grd.addColorStop(1, SKY[a][2]);
    g.fillStyle = grd; g.fillRect(-30, -30, W + 60, H + 60);
    var r = seeded(7 + a);
    for (i = 0; i < 70; i++) { g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * (.6 + r()) + i)); blob(r() * W, r() * gy * .6, r() * 1.4 + .4, '#fff'); }
    g.globalAlpha = 1;
    var mx = W * (a === 1 ? .2 : .78), my = gy * .28;
    var halo = g.createRadialGradient(mx, my, 4, mx, my, 160 * sc);
    halo.addColorStop(0, a === 4 ? 'rgba(255,200,140,.9)' : 'rgba(255,236,200,.5)'); halo.addColorStop(1, 'rgba(255,220,180,0)');
    blob(mx, my, 160 * sc, halo);
    blob(mx, my, (a === 4 ? 56 : 34) * sc, a === 4 ? '#ffd29a' : '#fbeed3');
    if (a === 1) { /* day/night split with a great clock face */
      g.strokeStyle = 'rgba(255,230,180,.22)'; g.lineWidth = 3;
      var cx = W / 2, cy = gy * .5, rr = Math.min(W, gy) * .34;
      g.beginPath(); g.arc(cx, cy, rr, 0, PI * 2); g.stroke();
      for (i = 0; i < 12; i++) { g.beginPath(); g.moveTo(cx + Math.cos(i * PI / 6) * rr * .9, cy + Math.sin(i * PI / 6) * rr * .9); g.lineTo(cx + Math.cos(i * PI / 6) * rr, cy + Math.sin(i * PI / 6) * rr); g.stroke(); }
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t * .5) * rr * .8, cy + Math.sin(t * .5) * rr * .8); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t * .04) * rr * .55, cy + Math.sin(t * .04) * rr * .55); g.stroke();
    }
    var par = -G.cam * v.s;
    var far = 'rgba(30,18,60,.6)', near = a === 2 ? '#141626' : '#150c2c';
    var hor = gy - 46 * sc;
    function layer(depth, fn) { g.save(); g.translate(par * depth, 0); fn(); g.restore(); }
    layer(.12, function () {
      g.fillStyle = far; g.beginPath(); g.moveTo(-W, hor);
      for (i = -8; i <= 20; i++) g.quadraticCurveTo(i * W / 10 + W / 20, hor - (40 + ((i * 37 + a * 11) % 53 + 53) % 53) * sc, (i + 1) * W / 10, hor - 14 * sc);
      g.lineTo(W * 2.1, hor); g.fill();
    });
    layer(.25, function () {
      g.fillStyle = near;
      if (a === 0) { mosque(W * .22, hor, sc); galata(W * .63, hor, sc * .85); mosque(W * .92, hor, sc * .65); }
      if (a === 1) { galata(W * .5, hor, sc * 1.35); mosque(W * .12, hor, sc * .7); mosque(W * .86, hor, sc * .8); }
      if (a === 3) { var q = seeded(31); for (i = -6; i < 22; i++) { var bw = W / 14, bh = (50 + q() * 130) * sc; g.fillStyle = near; g.fillRect(i * bw, hor - bh, bw * .8, bh); g.fillStyle = 'rgba(126,246,255,.5)'; for (var j = 0; j < 5; j++) if (q() < .5) g.fillRect(i * bw + 6 + q() * bw * .5, hor - bh + 8 + j * bh / 6, 4, 4); } g.fillStyle = near; palm(W * .1, hor, sc); palm(W * .9, hor, sc * 1.2); }
      if (a === 4) { mosque(W * .12, hor, sc * .8); galata(W * .28, hor, sc * .7); palm(W * .72, hor, sc * 1.1); palm(W * .84, hor, sc * .85); palm(W * .93, hor, sc * 1.25); g.strokeStyle = 'rgba(255,190,150,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * .3, hor - 20); g.quadraticCurveTo(W * .5, hor - 190 * sc, W * .7, hor - 20); g.stroke(); }
    });
    if (a === 2) { /* waiting hall: arched windows and a station clock */
      layer(.3, function () {
        for (i = -4; i < 10; i++) {
          var x = i * 190 * sc, w = 110 * sc, top = hor - 230 * sc;
          g.fillStyle = 'rgba(255,214,150,.13)'; g.beginPath(); g.moveTo(x, hor); g.lineTo(x, top + w / 2); g.arc(x + w / 2, top + w / 2, w / 2, PI, 0); g.lineTo(x + w, hor); g.fill();
          g.fillStyle = near; g.fillRect(x + w / 2 - 2, top, 4, hor - top); g.fillRect(x + w + 20 * sc, top - 40, 40 * sc, hor - top + 40);
        }
        var cx = W * .5, cy = hor - 270 * sc;
        blob(cx, cy, 34 * sc, '#efe3c8'); g.strokeStyle = '#2a2233'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 24 * sc); g.moveTo(cx, cy); g.lineTo(cx + 16 * sc, cy); g.stroke();
      });
    } else { /* water */
      var wg = g.createLinearGradient(0, hor, 0, gy);
      wg.addColorStop(0, SKY[a][2]); wg.addColorStop(1, SKY[a][0]);
      g.fillStyle = wg; g.fillRect(-30, hor, W + 60, gy - hor);
      g.strokeStyle = 'rgba(255,235,210,.3)'; g.lineWidth = 1.5;
      var q2 = seeded(5);
      for (i = 0; i < 34; i++) { var yy = hor + q2() * (gy - hor), xx = ((q2() * (W + 200) + t * (8 + q2() * 16)) % (W + 200)) - 100; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 14 + q2() * 40, yy); g.stroke(); }
      var bx = ((t * 14) % (W + 240)) - 120; g.fillStyle = near; g.beginPath(); g.moveTo(bx - 50, hor + 6); g.lineTo(bx + 56, hor + 6); g.lineTo(bx + 40, hor + 18); g.lineTo(bx - 40, hor + 18); g.fill(); g.fillRect(bx - 26, hor - 8, 48, 14); g.fillStyle = '#ffd99a'; for (i = 0; i < 5; i++) g.fillRect(bx - 22 + i * 9, hor - 4, 4, 4);
    }
    /* deck floor */
    var fg = g.createLinearGradient(0, gy, 0, H);
    fg.addColorStop(0, a === 2 ? '#4a4152' : '#3b2440'); fg.addColorStop(1, '#0a0711');
    g.fillStyle = fg; g.fillRect(-30, gy - 4, W + 60, H - gy + 40);
    g.fillStyle = 'rgba(255,210,168,.5)'; g.fillRect(-30, gy - 4, W + 60, 2);
    g.strokeStyle = 'rgba(255,220,200,.1)'; g.lineWidth = 2;
    for (i = -14; i <= 14; i++) { var x0 = W / 2 + (i * 90 - G.cam) * v.s; g.beginPath(); g.moveTo(x0, gy); g.lineTo(W / 2 + (x0 - W / 2) * 1.9, H); g.stroke(); }
    [14, 40, 82].forEach(function (o) { g.beginPath(); g.moveTo(0, gy + o); g.lineTo(W, gy + o); g.stroke(); });
  }

  /* ═════ drawing: fighters ═════ */
  function seg(x, y, a, len, facing) { return [x + Math.sin(a * RAD) * len * facing, y + Math.cos(a * RAD) * len]; }
  function limb(c, pts, widths, color) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], wa = widths[i] / 2, wb = widths[i + 1] / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c.fillStyle = color; c.beginPath();
      c.arc(a[0], a[1], wa, an + PI / 2, an - PI / 2);
      c.arc(b[0], b[1], wb, an - PI / 2, an + PI / 2);
      c.closePath(); c.fill(); c.stroke();
    }
  }
  function heart(c, x, y, r, color) {
    c.fillStyle = color; c.beginPath(); c.moveTo(x, y + r);
    c.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.3, x, y - r * .45);
    c.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r); c.fill();
  }

  /* draws with feet at (0,0), y grows downward, in the fighter's own units */
  function drawBody(c, pose, facing, st, t) {
    var F = facing, th = 48, sh = 46, ua = st.hero ? 34 : 38, fa = st.hero ? 34 : 40, torso = st.hero ? 58 : 68;
    var lf1 = seg(0, 0, pose.lf[0], th, F), lf2 = seg(lf1[0], lf1[1], pose.lf[1], sh, F);
    var lb1 = seg(0, 0, pose.lb[0], th, F), lb2 = seg(lb1[0], lb1[1], pose.lb[1], sh, F);
    var hip = [0, -Math.max(lf2[1], lb2[1], 26) - 6];
    function off(p) { return [p[0] + hip[0], p[1] + hip[1]]; }
    lf1 = off(lf1); lf2 = off(lf2); lb1 = off(lb1); lb2 = off(lb2);
    var neck = seg(hip[0], hip[1], 180 - pose.l, torso, F);
    var sho = [lerp(hip[0], neck[0], .9), lerp(hip[1], neck[1], .9)];
    function arm(a, back) {
      var s0 = [sho[0] - F * (back ? 8 : -6), sho[1] + 2];
      var e = seg(s0[0], s0[1], a[0], ua * (1 + (pose.x - 1) * (back ? 0 : .7)), F);
      var h = seg(e[0], e[1], a[1], fa * (back ? 1 : pose.x), F);
      return [s0, e, h];
    }
    var af = arm(pose.af, false), ab = arm(pose.ab, true);
    var head = seg(neck[0], neck[1], 180 - pose.l * .5 - pose.h, st.hero ? 25 : 30, F);
    var wide = st.hero ? 1 : 1.55;
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(8,6,18,.85)'; c.lineJoin = 'round';

    /* cloak / aura behind */
    if (st.kind === 'spirit') {
      c.fillStyle = 'rgba(60,14,80,.85)'; c.beginPath(); c.moveTo(neck[0], neck[1]);
      for (var i = 0; i <= 6; i++) { var u = i / 6; c.lineTo(sho[0] - F * (30 + u * 90 + Math.sin(t * 4 + i) * 9), sho[1] + u * (-sho[1]) - (i % 2 ? 22 : 0)); }
      c.lineTo(hip[0] + F * 6, hip[1]); c.closePath(); c.fill(); c.stroke();
    }
    /* back limbs */
    limb(c, ab, [15 * wide, 12 * wide, 9 * wide], st.back);
    blob2(c, ab[2], (st.hero ? 8 : 14), st.backHand);
    limb(c, [hip, lb1, lb2], [20 * wide, 15 * wide, 10 * wide], st.legBack);
    foot(c, lb2, F, wide, st.shoeBack);
    /* front leg */
    limb(c, [hip, lf1, lf2], [21 * wide, 16 * wide, 11 * wide], st.leg);
    foot(c, lf2, F, wide, st.shoe);

    /* torso */
    var an = Math.atan2(neck[1] - hip[1], neck[0] - hip[0]), nx = Math.cos(an + PI / 2), ny = Math.sin(an + PI / 2);
    var w0 = st.hero ? 12 : 22, w1 = st.hero ? 19 : 40;
    function tp(u, w) { return [lerp(hip[0], neck[0], u) + nx * w, lerp(hip[1], neck[1], u) + ny * w]; }
    var pts = st.kind === 'glass'
      ? [tp(0, w1), tp(.5, 8), tp(1, w1), tp(1, -w1), tp(.5, -8), tp(0, -w1)]
      : [tp(-.05, w0), tp(.45, w0 * .9), tp(.86, w1), tp(1.02, w1 * .55), tp(1.02, -w1 * .55), tp(.86, -w1), tp(.45, -w0 * .9), tp(-.05, -w0)];
    c.fillStyle = st.body; c.beginPath(); pts.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.fill(); c.stroke();
    var mid = tp(.62, 0);
    if (st.hero) {
      limb(c, [tp(.02, w0 * .9), tp(.02, -w0 * .9)], [9, 9], st.belt);
      heart(c, mid[0] + F * 3, mid[1], 7, st.accent);
      /* scarf */
      var fly = Math.sin(t * 8) * 6;
      c.fillStyle = st.accent; c.beginPath(); c.moveTo(neck[0], neck[1] - 2); c.quadraticCurveTo(neck[0] - F * 34, neck[1] - 8 + fly, neck[0] - F * 66, neck[1] + 4 - fly); c.quadraticCurveTo(neck[0] - F * 34, neck[1] + 10 + fly, neck[0], neck[1] + 8); c.fill(); c.stroke();
    } else if (st.kind === 'globe') {
      c.save(); c.strokeStyle = '#ffd36b'; c.lineWidth = 6; c.setLineDash([9, 8]); c.lineDashOffset = -t * 30; c.beginPath(); var a0 = tp(0, 0), a1 = tp(.98, 0); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke(); c.restore();
    } else if (st.kind === 'clock') {
      c.fillStyle = st.accent2; c.beginPath(); var q = [tp(-.02, 0), tp(1, 0), tp(1, -w1 * .55), tp(.86, -w1), tp(.45, -w0 * .9), tp(-.05, -w0)]; q.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.fill();
      blob2(c, mid, 9, '#fff0c8');
    } else if (st.kind === 'glass') {
      var sand = (t * .12) % 1;
      c.fillStyle = '#ffd08a'; c.beginPath(); var b0 = tp(.92, w1 * .7 * (1 - sand * .5)), b1 = tp(.92, -w1 * .7 * (1 - sand * .5)), b2 = tp(.55, 0); c.moveTo(b0[0], b0[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.fill();
      var c0 = tp(.06, w1 * .7), c1 = tp(.06, -w1 * .7), c2 = tp(.12 + sand * .3, 0); c.beginPath(); c.moveTo(c0[0], c0[1]); c.lineTo(c1[0], c1[1]); c.lineTo(c2[0], c2[1]); c.fill();
      limb(c, [tp(1.02, w1 * 1.1), tp(1.02, -w1 * 1.1)], [12, 12], st.accent2); limb(c, [tp(0, w1 * 1.1), tp(0, -w1 * 1.1)], [12, 12], st.accent2);
    } else if (st.kind === 'screen') {
      for (var j2 = 0; j2 < 4; j2++) { c.fillStyle = j2 < 1 + Math.floor((Math.sin(t * 2) + 1) * .9) ? st.accent : 'rgba(255,255,255,.18)'; c.fillRect(mid[0] - 18 + j2 * 10, mid[1] + 12 - j2 * 6, 7, 6 + j2 * 6); }
    } else if (st.kind === 'spirit') {
      var pulse = 1 + Math.sin(t * 5) * .14;
      c.save(); c.shadowColor = st.accent; c.shadowBlur = 26; heart(c, mid[0], mid[1], 15 * pulse, st.accent); c.restore();
    }
    if (!st.hero) { blob2(c, tp(.9, w1 * .9), 13, st.accent2); blob2(c, tp(.9, -w1 * .9), 13, st.accent2); }

    drawHead(c, head, neck, F, st, t, pose);

    /* weapon in front hand, then front arm */
    var hand = af[2], wa = pose.af[1];
    if (st.weapon === 'hand') {
      var tip = seg(hand[0], hand[1], wa + 24, 96, F);
      limb(c, [seg(hand[0], hand[1], wa + 204, 20, F), tip], [10, 3], '#ffe7a8'); blob2(c, tip, 7, '#ffd36b');
    } else if (st.weapon === 'hammer') {
      var end = seg(hand[0], hand[1], wa + 40, 74, F);
      limb(c, [seg(hand[0], hand[1], wa + 220, 14, F), end], [10, 10], '#6b5540');
      limb(c, [seg(end[0], end[1], wa + 130, 28, F), seg(end[0], end[1], wa - 50, 28, F)], [34, 34], '#cbb696');
    }
    limb(c, af, [16 * wide, 13 * wide, 10 * wide], st.arm);
    blob2(c, hand, st.hero ? 9 : 16, st.hand);
  }
  function blob2(c, p, r, color) { c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, PI * 2); c.fill(); c.stroke(); }
  function foot(c, p, F, wide, color) {
    c.fillStyle = color; c.beginPath(); c.ellipse(p[0] + F * 7 * wide, p[1] + 2, 13 * wide, 7 * wide, 0, 0, PI * 2); c.fill(); c.stroke();
  }
  function eye(c, x, y, r, color, angry, F) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, r * .72, 0, 0, PI * 2); c.fill();
    if (angry) { c.save(); c.strokeStyle = '#180a1c'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - F * r * 1.4, y - r * 1.5); c.lineTo(x + F * r * 1.2, y - r * .5); c.stroke(); c.restore(); }
  }
  function drawHead(c, h, neck, F, st, t, pose) {
    var x = h[0], y = h[1], hurt = pose.h < -15 || pose.rot < -30;
    limb(c, [neck, h], [st.hero ? 12 : 22, st.hero ? 11 : 20], st.skin);
    if (st.hero) {
      if (st.girl) { /* long hair with flowing tail */
        var sw = Math.sin(t * 6) * 5;
        c.fillStyle = st.hair; c.beginPath(); c.moveTo(x + F * 4, y - 20);
        c.quadraticCurveTo(x - F * 40, y - 18, x - F * (38 + sw), y + 34); c.quadraticCurveTo(x - F * 16, y + 30, x - F * 12, y + 8); c.fill(); c.stroke();
      }
      blob2(c, h, 19, st.skin);
      c.fillStyle = st.hair; c.beginPath(); c.arc(x, y - 2, 20.5, PI * (F > 0 ? .78 : 1.08), PI * (F > 0 ? 1.92 : 2.22));
      c.quadraticCurveTo(x, y - 7, x - F * 15, y + (st.girl ? 14 : 4)); c.fill(); c.stroke();
      if (!st.girl) { c.beginPath(); c.moveTo(x + F * 2, y - 21); c.quadraticCurveTo(x + F * 20, y - 34, x + F * 21, y - 11); c.quadraticCurveTo(x + F * 9, y - 17, x + F * 2, y - 21); c.fill(); }
      else blob2(c, [x - F * 8, y - 17], 4.5, st.accent);
      if (hurt) { c.save(); c.strokeStyle = '#2a1020'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + F * 5, y - 2); c.lineTo(x + F * 13, y + 2); c.stroke(); c.restore(); }
      else { eye(c, x + F * 9, y, 3, '#1c0d18', false, F); }
      c.fillStyle = 'rgba(255,110,130,.4)'; c.beginPath(); c.arc(x + F * 8, y + 7, 4, 0, PI * 2); c.fill();
    } else if (st.kind === 'globe') {
      blob2(c, h, 30, '#2f8f96');
      c.save(); c.strokeStyle = 'rgba(220,255,245,.55)'; c.lineWidth = 1.6;
      for (var i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(x, y, Math.abs(Math.sin(t + i)) * 30, 30, 0, 0, PI * 2); c.stroke(); c.beginPath(); c.moveTo(x - 27, y + i * 13); c.lineTo(x + 27, y + i * 13); c.stroke(); }
      c.restore();
      eye(c, x + F * 6, y - 4, 6, '#fff', true, F); eye(c, x + F * 21, y - 4, 5, '#fff', true, F);
      limb(c, [[x - F * 6, y - 28], [x - F * 8, y - 56]], [6, 6], '#caa76b'); c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(x - F * 8, y - 56); c.lineTo(x + F * 30, y - 50); c.lineTo(x - F * 8, y - 40); c.fill(); c.stroke();
    } else if (st.kind === 'clock') {
      blob2(c, h, 33, st.accent2); blob2(c, h, 26, '#fff2d0');
      c.save(); c.strokeStyle = '#3a2a5a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t * 3) * 19, y + Math.sin(t * 3) * 19); c.moveTo(x, y); c.lineTo(x + Math.cos(t * .4) * 12, y + Math.sin(t * .4) * 12); c.stroke(); c.restore();
      eye(c, x - F * 2 + F * 7, y - 9, 4.5, '#24122c', true, F); eye(c, x + F * 19, y - 8, 4, '#24122c', true, F);
    } else if (st.kind === 'glass') {
      blob2(c, h, 27, st.skin);
      c.fillStyle = st.accent2; c.beginPath(); c.arc(x, y - 6, 30, PI, 0); c.lineTo(x + 34, y - 2); c.lineTo(x - 34, y - 2); c.closePath(); c.fill(); c.stroke();
      eye(c, x + F * 7, y + 5, 5, '#ffcf6b', true, F); eye(c, x + F * 20, y + 5, 4, '#ffcf6b', true, F);
    } else if (st.kind === 'screen') {
      var gx = Math.random() < .06 ? rand(-9, 9) : 0;
      limb(c, [[x - 18, y - 22], [x - 34, y - 52]], [4, 4], st.accent2); limb(c, [[x + 18, y - 22], [x + 34, y - 52]], [4, 4], st.accent2);
      blob2(c, [x - 34, y - 52], 5, st.accent); blob2(c, [x + 34, y - 52], 5, st.accent);
      c.fillStyle = st.accent2; c.fillRect(x - 36 + gx, y - 28, 72, 54); c.strokeRect(x - 36 + gx, y - 28, 72, 54);
      c.fillStyle = '#07101f'; c.fillRect(x - 30 + gx, y - 22, 60, 42);
      eye(c, x + F * 2 - 7 + gx, y - 7, 6, st.accent, true, F); eye(c, x + F * 2 + 15 + gx, y - 7, 5, st.accent, true, F);
      c.save(); c.strokeStyle = st.accent; c.lineWidth = 3; c.beginPath(); c.arc(x + gx, y + 9, 7, t * 6, t * 6 + 4.4); c.stroke(); c.restore();
    } else {
      c.fillStyle = st.body; c.beginPath(); c.moveTo(x - 30, y + 14);
      for (var k = 0; k <= 6; k++) { var u = -30 + k * 10; c.lineTo(x + u - F * 8, y - (k % 2 ? 56 + Math.sin(t * 7 + k) * 9 : 26)); }
      c.lineTo(x + 30, y + 14); c.quadraticCurveTo(x, y + 34, x - 30, y + 14); c.fill(); c.stroke();
      c.save(); c.shadowColor = '#ffd0e4'; c.shadowBlur = 14; eye(c, x + F * 6, y - 2, 6.5, '#ffe6f1', true, F); eye(c, x + F * 22, y - 2, 5.5, '#ffe6f1', true, F); c.restore();
    }
  }
  function styleFor(f) {
    if (!f.boss) {
      var girl = look === 'girl';
      return { hero: true, girl: girl, skin: '#f0b98e', hair: '#2a1622', body: girl ? '#ff6f7d' : '#3f8fe0', back: girl ? '#c24a62' : '#2b66a8', arm: girl ? '#ff8892' : '#56a4f0', hand: '#fff0de', backHand: '#cdbba8', leg: '#3a3566', legBack: '#282448', shoe: '#f3e9dc', shoeBack: '#b7ab9e', belt: '#1c1430', accent: girl ? '#ffd36b' : '#ff6f7d' };
    }
    var B = BOSSES[G.idx];
    return { kind: B.head, weapon: B.weapon, skin: B.skin, body: B.body, back: B.dark, arm: B.body, hand: B.skin, backHand: B.dark, leg: B.dark, legBack: '#130d22', shoe: B.body, shoeBack: B.dark, accent: B.c, accent2: B.head === 'clock' ? '#2c2a6b' : B.head === 'globe' ? '#0f3f49' : B.dark };
  }
  function drawFighter(f, v) {
    var sx = W / 2 + (f.x - G.cam) * v.s, sy = v.gy - f.y * v.s, k = v.s * f.s * (f.boss ? 1 : 1.08);
    var st = styleFor(f), shadow = Math.max(.3, 1 - f.y / 500);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(sx, v.gy + 5, 46 * k * shadow, 9 * k * shadow, 0, 0, PI * 2); g.fill();
    g.save();
    g.translate(sx, sy); g.scale(k, k);
    if (f.pose.rot) { g.translate(0, -60 * (1 + f.pose.rot / 90)); g.rotate(f.pose.rot * RAD * f.facing); g.translate(0, 60 * (1 + f.pose.rot / 90)); if (f.y <= 0) g.translate(0, f.pose.rot / 90 * 14); }
    var B = f.boss ? BOSSES[G.idx] : null;
    /* telegraph glow */
    var tell = B && f.st === 'attack' && f.t < f.move.wind * D().wind * (f.chain ? .55 : 1) ? TELL[f.move.tell] : null;
    if (tell) { g.shadowColor = tell; g.shadowBlur = 30; }
    else if (!f.boss && f.meter >= 100) { g.shadowColor = '#ff8fd0'; g.shadowBlur = 16 + Math.sin(G.time * 9) * 8; }
    else if (B && B.enrage && f.hp < f.max * .5) { g.shadowColor = '#ff3f7f'; g.shadowBlur = 24; }
    if (!f.boss && f.inv > 0 && f.inv < 2 && Math.sin(G.time * 40) > .3) g.globalAlpha = .45;
    if (B && B.glitch && (Math.random() < .08 || (f.st === 'attack' && f.move.kind === 'blink' && f.t < f.move.wind))) {
      g.save(); g.globalAlpha = .35; g.translate(rand(-16, 16), 0); drawBody(g, f.pose, f.facing, st, G.time); g.restore();
    }
    if (f.flash > 0) { g.shadowColor = '#fff'; g.shadowBlur = 36; }
    drawBody(g, f.pose, f.facing, st, G.time);
    g.restore();
    if (f.st === 'stun') for (var i = 0; i < 3; i++) heart(g, sx + Math.cos(G.time * 6 + i * 2.1) * 40 * k, sy - 215 * k + Math.sin(G.time * 6 + i * 2.1) * 9 * k, 7 * k, '#ffd85e');
    if (f.st === 'block') { g.strokeStyle = 'rgba(255,216,94,.8)'; g.lineWidth = 4 * v.s; g.beginPath(); g.arc(sx + f.facing * 18 * k, sy - 105 * k, 66 * k, f.facing > 0 ? -1 : PI - 1, f.facing > 0 ? 1 : PI + 1); g.stroke(); }
  }
  function drawWarning(v) {
    var b = boss;
    if (!b || b.st !== 'attack' || G.phase !== 'live') return;
    var wind = b.move.wind * D().wind * (b.chain ? .55 : 1);
    if (b.t >= wind) return;
    var tell = b.move.tell, c = TELL[tell];
    var label = tell === 'jump' ? T().tipJump : tell === 'duck' ? T().tipDuck : T().tipBlock;
    var x = clamp(W / 2 + (b.x - G.cam) * v.s, 70, W - 70), y = Math.max(H > W ? 126 : 84, v.gy - (b.y + 278 * b.s) * v.s);
    var pop = 1 + Math.max(0, .18 - b.t) * 3;
    g.save(); g.translate(x, y); g.scale(pop, pop);
    g.font = '800 17px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var w = g.measureText(label).width + 52;
    g.fillStyle = 'rgba(10,8,22,.82)'; g.strokeStyle = c; g.lineWidth = 2.5;
    g.beginPath(); g.rect(-w / 2, -17, w, 34); g.fill(); g.stroke();
    g.fillStyle = c; g.fillText(label, 10, 1);
    g.beginPath(); var ax = -w / 2 + 17, up = tell === 'jump' ? -1 : 1;
    if (tell === 'block') g.arc(ax, 0, 8, 0, PI * 2);
    else { g.moveTo(ax, up * 9); g.lineTo(ax - 9, -up * 7); g.lineTo(ax + 9, -up * 7); }
    g.fill();
    g.fillRect(-w / 2, 19, w * (1 - b.t / wind), 4);
    g.restore();
  }
  function drawProjectiles(v) {
    function X(x) { return W / 2 + (x - G.cam) * v.s; }
    shots.forEach(function (s) {
      var x = X(s.x), y = v.gy - s.y * v.s, r = 18 * v.s;
      g.save(); g.shadowColor = s.c; g.shadowBlur = 22; g.fillStyle = s.c; g.strokeStyle = s.c;
      if (s.delay > 0) { g.globalAlpha = .5; blob(x, y, r * .6, s.c); }
      else if (s.kind === 'beam') { var d = s.v > 0 ? 1 : -1; g.lineCap = 'round'; g.lineWidth = 16 * v.s; g.beginPath(); g.moveTo(x, y); g.lineTo(x - d * 120 * v.s, y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6 * v.s; g.stroke(); }
      else if (s.kind === 'gear' || s.kind === 'lowgear') {
        g.translate(x, y); g.rotate(G.time * 12 * (s.v > 0 ? 1 : -1)); g.lineWidth = 6 * v.s; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.stroke();
        for (var i = 0; i < 8; i++) { g.rotate(PI / 4); g.fillRect(-3 * v.s, -r - 9 * v.s, 6 * v.s, 10 * v.s); }
      } else if (s.kind === 'packet') { g.translate(x, y); g.rotate(G.time * 9); g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#07101f'; g.fillRect(-r * .45, -r * .45, r * .9, r * .9); }
      else { heart(g, x, y, r * 1.2, s.c); blob(x, y - 2, r * .35, '#fff'); }
      g.restore();
    });
    waves.forEach(function (w) {
      var x = X(w.x), d = w.v > 0 ? 1 : -1;
      g.save(); g.shadowColor = w.c; g.shadowBlur = 20; g.fillStyle = w.c; g.globalAlpha = .9;
      g.beginPath(); g.moveTo(x - d * 60 * v.s, v.gy); g.quadraticCurveTo(x - d * 8 * v.s, v.gy - 14 * v.s, x + d * 8 * v.s, v.gy - (44 + Math.sin(G.time * 30) * 6) * v.s); g.quadraticCurveTo(x + d * 30 * v.s, v.gy - 18 * v.s, x + d * 24 * v.s, v.gy); g.fill(); g.restore();
    });
  }
  function drawParticles(v) {
    parts.forEach(function (p) {
      var x = W / 2 + (p.x - G.cam) * v.s, y = v.gy - p.y * v.s, a = clamp(p.life / p.max * 1.6, 0, 1);
      g.globalAlpha = a;
      if (p.k === 'ring') { g.strokeStyle = p.c; g.lineWidth = 5 * a; g.beginPath(); g.arc(x, y, p.r * v.s * (1.2 - p.life / p.max), 0, PI * 2); g.stroke(); }
      else if (p.k === 'heart') heart(g, x, y, p.r * 1.7 * v.s, p.c);
      else if (p.k === 'bit' || p.k === 'confetti') { g.save(); g.translate(x, y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r * v.s, -p.r * .6 * v.s, p.r * 2 * v.s, p.r * 1.2 * v.s); g.restore(); }
      else { g.strokeStyle = p.c; g.lineWidth = p.r * v.s * .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx * .035 * v.s, y + p.vy * .035 * v.s); g.stroke(); }
    });
    g.globalAlpha = 1;
    texts.forEach(function (t) {
      var x = W / 2 + (t.x - G.cam) * v.s, y = v.gy - t.y * v.s;
      g.globalAlpha = clamp(t.life * 2, 0, 1);
      g.font = 'italic 700 ' + Math.round(t.z * clamp(v.s * 1.25, .75, 1.2)) + 'px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = 'rgba(12,6,20,.8)'; g.strokeText(t.s, x, y); g.fillStyle = t.c; g.fillText(t.s, x, y);
    });
    g.globalAlpha = 1;
  }

  /* ═════ drawing: HUD ═════ */
  function healthBar(x, y, w, f, color, name, right) {
    g.fillStyle = 'rgba(8,7,18,.7)'; g.fillRect(x - 3, y - 3, w + 6, 20);
    var gw = w * f.ghost / f.max, hw = w * f.hp / f.max;
    g.fillStyle = '#fff1dc'; g.fillRect(right ? x + w - gw : x, y, gw, 14);
    var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, color); gr.addColorStop(1, right ? '#ff6f7d' : '#ffd2a8');
    g.fillStyle = gr; g.fillRect(right ? x + w - hw : x, y, hw, 14);
    g.font = 'italic 400 17px Fraunces, Georgia, serif'; g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'top'; g.fillStyle = '#f3e9dc';
    g.fillText(name, right ? x + w : x, y + 20);
  }
  function hud() {
    var y = 54, w = Math.min(W * .43, 420), m = 12, B = BOSSES[G.idx];
    healthBar(m, y, w, hero, '#7ef6b0', T().you, false);
    healthBar(W - m - w, y, w, boss, B.c, T().f[G.idx][0], true);
    var mw = w * .72, my = y + 43, full = hero.meter >= 100;
    g.fillStyle = 'rgba(8,7,18,.7)'; g.fillRect(m - 2, my - 2, mw + 4, 11);
    g.fillStyle = full ? (Math.sin(G.time * 10) > 0 ? '#ff8fd0' : '#c79bff') : '#8d7bd8'; g.fillRect(m, my, mw * hero.meter / 100, 7);
    g.font = '800 10px Manrope, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = full ? '#ffb8e2' : '#a79dc4';
    g.fillText(T().special.toUpperCase() + (full ? ' !' : ''), m, my + 11);
    if (G.combo > 1) {
      var pop = 1 + Math.max(0, G.comboT - 1.25) * 1.6;
      g.save(); g.translate(m + 4, my + 52); g.scale(pop, pop); g.rotate(-.06);
      g.font = 'italic 800 34px Fraunces, Georgia, serif'; g.fillStyle = '#ffd2a8'; g.fillText('×' + G.combo, 0, 0);
      g.font = '800 11px Manrope, sans-serif'; g.fillText(T().combo.toUpperCase(), 2, 38); g.restore();
    }
  }
  function banner(kicker, title, sub, age, color) {
    var k = ease(clamp(age / .35, 0, 1)), cy = H * .38;
    g.save(); g.globalAlpha = k;
    g.fillStyle = 'rgba(8,6,18,.72)'; g.fillRect(0, cy - 74 * k, W, 148 * k);
    g.fillStyle = color; g.fillRect(0, cy - 74 * k, W * k, 2); g.fillRect(W * (1 - k), cy + 74 * k, W * k, 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 13px Manrope, sans-serif'; g.fillStyle = color; g.fillText(kicker, W / 2 - (1 - k) * 80, cy - 46);
    g.font = 'italic 300 ' + Math.min(64, W / (title.length * .55)) + 'px Fraunces, Georgia, serif'; g.fillStyle = '#fff3e6'; g.fillText(title, W / 2 + (1 - k) * 80, cy);
    g.font = '600 13px Manrope, sans-serif'; g.fillStyle = '#cfc3d6'; g.fillText(sub, W / 2, cy + 46);
    g.restore();
  }

  function render() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var v = view();
    g.save();
    if (G.shake > 0) g.translate(rand(-1, 1) * G.shake * .6, rand(-1, 1) * G.shake * .6);
    background(v);
    if (hero && boss && G.mode !== 'menu') {
      if (G.cine) {
        g.fillStyle = 'rgba(14,0,30,' + Math.min(.72, G.cine.t * 2.4) + ')'; g.fillRect(-30, -30, W + 60, H + 60);
        var cx = W / 2 + (boss.x - G.cam) * v.s, cy = v.gy - 130 * boss.s * v.s;
        g.strokeStyle = 'rgba(255,143,208,.35)'; g.lineWidth = 3;
        for (var i = 0; i < 28; i++) { var a = i * PI / 14 + G.time * .6, r0 = 150 + (i * 53 + G.time * 700) % 200; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (r0 + 190), cy + Math.sin(a) * (r0 + 190)); g.stroke(); }
      }
      drawFighter(boss, v); drawFighter(hero, v);
      drawProjectiles(v); drawParticles(v);
      if (G.cine && G.cine.t > 2.15 && G.cine.t < 2.7) { /* heart beam */
        var x0 = W / 2 + (hero.x + hero.facing * 60 - G.cam) * v.s, x1 = W / 2 + (boss.x - G.cam) * v.s, yb = v.gy - 118 * v.s;
        g.save(); g.shadowColor = '#ff6fbf'; g.shadowBlur = 40; g.lineCap = 'round';
        g.strokeStyle = '#ff7fc8'; g.lineWidth = (44 + Math.sin(G.time * 60) * 8) * v.s; g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 16 * v.s; g.stroke(); heart(g, x1, yb, 44 * v.s, '#ffd0ea'); g.restore();
      }
      drawWarning(v);
    }
    g.restore();
    if (G.mode === 'menu') return;
    if (G.flash > 0) { g.fillStyle = 'rgba(255,240,230,' + G.flash + ')'; g.fillRect(0, 0, W, H); }
    hud();
    var B = BOSSES[G.idx];
    if (G.phase === 'intro' && G.pt < 2.1) banner(T().round + ' ' + (G.idx + 1) + ' / 5', T().f[G.idx][0], T().f[G.idx][1], G.pt, B.c);
    if (G.cine && G.cine.t < .7) banner(T().special.toUpperCase(), '10.421 → 0', T().you, G.cine.t * 2, '#ff8fd0');
    if (G.phase === 'ko' && G.pt < 2.2) {
      var z = 1 + Math.max(0, .5 - G.pt) * 3;
      g.save(); g.translate(W / 2, H * .36); g.scale(z, z); g.rotate(-.05);
      g.font = 'italic 800 ' + Math.min(110, W / 5) + 'px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 9; g.strokeStyle = '#1a0714'; g.strokeText(T().ko, 0, 0); g.fillStyle = '#ffd2a8'; g.fillText(T().ko, 0, 0);
      g.restore();
    }
  }

  /* ═════ screens ═════ */
  var screen = document.getElementById('screen'), touch = document.getElementById('touch');
  var pauseBtn = document.getElementById('pauseBtn'), soundBtn = document.getElementById('soundBtn');
  var current = 'title';

  function btn(act, label, main, extra) { return '<button type="button" class="btn' + (main ? ' main' : '') + '" data-act="' + act + '" ' + (extra || '') + '>' + label + '</button>'; }
  function show(name) {
    current = name;
    var t = T(), html = '';
    if (name === 'title') {
      html = '<p class="kicker">' + t.kicker + '</p><h1>' + t.title + '</h1><p class="lead">' + t.lead + '</p>'
        + '<div class="row looks">' + ['girl', 'boy'].map(function (l) { return btn('look:' + l, '<canvas data-look="' + l + '" width="208" height="280"></canvas>' + t[l], false, 'aria-pressed="' + (look === l) + '"'); }).join('') + '</div>'
        + '<div class="row">' + ['easy', 'hard'].map(function (d) { return btn('diff:' + d, t[d], false, 'aria-pressed="' + (diff === d) + '"'); }).join('') + '</div>'
        + '<div class="ladder">' + t.f.map(function (f, i) { return '<button type="button" class="foe' + (i < beaten ? ' done' : i === beaten ? ' next' : '') + '" style="--c:' + BOSSES[i].c + '" data-act="fight:' + i + '"' + (i > beaten ? ' disabled' : '') + '><b>' + (i + 1) + '</b>' + f[0] + '</button>'; }).join('') + '</div>'
        + '<div class="row">' + btn('go', beaten > 0 && beaten < 5 ? t.cont : t.start, true) + (beaten > 0 ? btn('reset', t.fresh) : '') + '</div>'
        + '<p class="help">' + t.keys + '</p>';
    } else if (name === 'pause') {
      html = '<h2>' + t.paused + '</h2><div class="row">' + btn('resume', t.resume, true) + btn('retry', t.again) + btn('menu', t.menu) + '</div><p class="help">' + t.keys + '</p>';
    } else if (name === 'win') {
      html = '<p class="kicker">' + (G.idx + 1) + ' / 5</p><h2>' + t.f[G.idx][0] + '</h2><p class="lead">' + t.won + '</p><div class="row">' + btn('fight:' + (G.idx + 1), t.next + ': ' + t.f[G.idx + 1][0], true) + btn('menu', t.menu) + '</div>';
    } else if (name === 'champ') {
      html = '<p class="kicker">5 / 5 · 0 km</p><h1>' + t.champ + '</h1><p class="lead">' + t.champText + '</p><div class="row">' + btn('reset', t.replay, true) + '<a class="btn" href="oyunlar.html">' + t.back + '</a></div>';
    } else if (name === 'lose') {
      html = '<p class="kicker">' + t.f[G.idx][0] + ' · ' + Math.ceil(boss.hp / boss.max * 100) + '%</p><h2>' + t.lost + '</h2><div class="row">' + btn('retry', t.again, true) + (diff === 'hard' ? btn('easier', t.easy) : '') + btn('menu', t.menu) + '</div>';
    }
    screen.innerHTML = '<div class="panel">' + html + '</div>';
    screen.hidden = false;
    screen.style.background = name === 'win' || name === 'champ' ? 'radial-gradient(ellipse at 50% 40%, rgba(8,9,22,.35), rgba(6,7,15,.78))' : '';
    screen.querySelectorAll('canvas[data-look]').forEach(function (c) {
      var x = c.getContext('2d'), keep = look; look = c.getAttribute('data-look');
      x.translate(108, 262); x.scale(1.45, 1.45); drawBody(x, POSE.idle, 1, styleFor({ boss: false }), 1); look = keep;
    });
    var first = screen.querySelector('.btn.main');
    if (first && first.focus) first.focus({ preventScroll: true });
  }
  function hide() { screen.hidden = true; screen.innerHTML = ''; current = ''; }
  function labels() {
    var t = T();
    document.documentElement.lang = lang();
    document.getElementById('backBtn').textContent = '← ' + t.back;
    soundBtn.textContent = muted ? t.soundOff : t.soundOn;
    soundBtn.setAttribute('aria-pressed', String(!muted));
    pauseBtn.textContent = t.pause;
    ['punch', 'kick', 'block', 'special'].forEach(function (k) { var el = document.querySelector('[data-key="' + k + '"]'); if (el) el.textContent = t[k]; });
  }

  function start(i) {
    var B = BOSSES[i];
    G.mode = 'fight'; G.idx = i; G.phase = 'intro'; G.pt = 0; G.freeze = 0; G.slow = 1; G.flash = 0; G.shake = 0; G.cine = null; G.combo = 0; G.comboT = 0; G.won = false;
    hero = fighter(false, -190, 1, 1, 100);
    boss = fighter(true, 190, -1, B.scale, Math.round(B.hp * D().hp));
    boss.cool = .7;
    parts.length = shots.length = waves.length = texts.length = 0;
    G.cam = 0; G.viewW = H > W ? 650 : 900;
    clearKeys(); hide();
    pauseBtn.hidden = false; touch.hidden = !touchDevice();
    step = 0; nextNote = 0;
  }
  function finish(won) {
    G.phase = 'over'; G.won = won; G.slow = 1;
    if (won && G.idx + 1 > beaten) { beaten = G.idx + 1; set('fight_progress', String(beaten)); }
    pauseBtn.hidden = true; touch.hidden = true; clearKeys();
    show(won ? (G.idx === 4 ? 'champ' : 'win') : 'lose');
  }
  function menu() {
    G.mode = 'menu'; G.phase = ''; G.cine = null; G.cam = 0;
    pauseBtn.hidden = true; touch.hidden = true; clearKeys(); show('title');
  }
  function togglePause() {
    if (G.mode === 'fight' && (G.phase === 'live' || G.phase === 'intro')) { G.mode = 'pause'; clearKeys(); show('pause'); }
    else if (G.mode === 'pause') { G.mode = 'fight'; clearKeys(); hide(); }
  }

  screen.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    audioInit();
    var a = el.getAttribute('data-act').split(':');
    if (a[0] === 'look') { look = a[1]; set('fight_look', look); show('title'); }
    else if (a[0] === 'diff') { diff = a[1]; set('fight_diff', diff); show('title'); }
    else if (a[0] === 'go') start(beaten >= 5 ? 0 : beaten);
    else if (a[0] === 'fight') start(+a[1]);
    else if (a[0] === 'retry') start(G.idx);
    else if (a[0] === 'easier') { diff = 'easy'; set('fight_diff', diff); start(G.idx); }
    else if (a[0] === 'resume') togglePause();
    else if (a[0] === 'menu') menu();
    else if (a[0] === 'reset') { beaten = 0; set('fight_progress', '0'); menu(); }
  });
  pauseBtn.addEventListener('click', function () { togglePause(); pauseBtn.blur(); });
  soundBtn.addEventListener('click', function () {
    muted = !muted; set('fight_mute', muted ? '1' : '0'); audioInit();
    if (master) master.gain.value = muted ? 0 : .7;
    labels(); soundBtn.blur();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (G.mode === 'fight' && (G.phase === 'live' || G.phase === 'intro')) togglePause(); clearKeys(); if (AC) AC.suspend(); }
    else if (AC) AC.resume();
  });
  window.addEventListener('blur', clearKeys);
  window.addEventListener('storage', function (e) { if (e.key === 'lang') { labels(); if (current) show(current); } });

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    if (G.mode !== 'menu' && G.phase !== 'over') touch.hidden = !touchDevice();
  }
  window.addEventListener('resize', resize);

  /* ═════ loop: fixed 60 Hz simulation ═════ */
  var last = 0, acc = 0, STEP = 1 / 60;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(.1, (now - last) / 1000) : STEP;
    last = now;
    if (G.mode === 'fight') { acc += dt; while (acc >= STEP) { update(STEP); acc -= STEP; } }
    else if (G.mode === 'menu') G.time += dt;
    render();
  }

  resize(); labels();
  var q = /[?&]foe=([1-5])/.exec(location.search), qd = /[?&]diff=(easy|hard)/.exec(location.search);
  if (qd) diff = qd[1];
  if (q) start(+q[1] - 1); else show('title');
  requestAnimationFrame(frame);

  window.__fight = { start: start, step: function () { update(STEP); render(); }, press: press, release: release, G: G, get: function () { return { hero: hero, boss: boss, screen: current }; } };
})();
