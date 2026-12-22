/* mini.js — three smash games on one stage. No game over anywhere: mistakes only cost the combo. */
(function () {
    'use strict';
    var canvas = document.getElementById('miniCanvas');
    if (!canvas) return;
    var g = canvas.getContext('2d');
    var stage = document.getElementById('stage');
    var cover = document.getElementById('cover');
    var coverBtn = document.getElementById('coverBtn');
    var sndBtn = document.getElementById('sndBtn');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var TAU = Math.PI * 2;

    var TXT = {
        tr: {
            title: 'Vur, kır, kavuş', lead: 'Üç oyun, sıfır “kaybettin”. Sadece vur ve İstanbul’u biraz daha yaklaştır.', jokes: 'Küçük aşk sahneleri',
            sound: 'Ses', start: 'Başla', again: 'Tekrar oyna', resume: 'Devam et', paused: 'Mola', combo: 'kombo', level: 'Seviye', km: 'km kaldı', phase: 'Aşama', score: 'Puan', ultra: 'SÜPER VURUŞ', thunder: 'GÖK GÜRÜLTÜSÜ', meow: 'Miyav!',
            bossName: 'Mesafe Canavarı', bossText: 'Aramızdaki 10.421 kilometreyi döv. Parlayan noktaya vurursan üç kat hasar.', bossHelp: 'Dokun / tıkla: vur. Fırlattığı bulutları patlat. Bar dolunca Süper Vuruş (Enter). Klavye: Boşluk zayıf noktaya vurur.', bossWin: 'Mesafe yenildi!', bossWinText: 'Canavar dağıldı, yol açık.',
            glassName: 'Kalp Camı', glassText: 'Cam kalpleri parçala. Top düşerse yenisi hemen gelir.', glassHelp: 'Sürükle / fare: raket. Dokun: topu fırlat. Klavye: ok tuşları ve Boşluk.', glassWin: 'Bütün camlar kırıldı!', glassWinText: 'Üç kalp de paramparça. Gerçeği hâlâ sapasağlam.',
            hammerName: 'Dam Çekici', hammerText: 'İstanbul damlarındaki bacalardan fırlayan fırtına yaratıklarını çekiçle. Kedilere dokunma.', hammerHelp: 'Dokun / tıkla: vur. Miğferli iki vuruş ister. Bar dolunca Gök Gürültüsü (Enter). Klavye: 1-9 tuşları ya da Boşluk.', hammerWin: 'Damlar tertemiz!', hammerWinText: 'Fırtına dağıldı, kediler güvende.',
            powers: { wide: 'GENİŞ RAKET', multi: 'ÜÇ TOP', fire: 'ATEŞ TOPU' }, hits: 'En iyi kombo'
        },
        id: {
            title: 'Pukul, pecahkan, bertemu', lead: 'Tiga permainan, tanpa “kalah”. Pukul saja dan bawa Istanbul lebih dekat.', jokes: 'Adegan cinta kecil',
            sound: 'Suara', start: 'Mulai', again: 'Main lagi', resume: 'Lanjut', paused: 'Jeda', combo: 'kombo', level: 'Level', km: 'km lagi', phase: 'Tahap', score: 'Skor', ultra: 'PUKULAN SUPER', thunder: 'GUNTUR', meow: 'Meong!',
            bossName: 'Monster Jarak', bossText: 'Hajar 10.421 kilometer di antara kita. Kena titik bercahaya, kerusakannya tiga kali.', bossHelp: 'Ketuk / klik untuk memukul. Pecahkan awan yang dilemparnya. Bar penuh: Pukulan Super (Enter). Keyboard: Spasi memukul titik lemah.', bossWin: 'Jarak dikalahkan!', bossWinText: 'Monsternya hancur, jalannya terbuka.',
            glassName: 'Kaca Hati', glassText: 'Hancurkan hati-hati kaca. Kalau bola jatuh, langsung ada yang baru.', glassHelp: 'Geser / mouse: papan. Ketuk: luncurkan bola. Keyboard: panah dan Spasi.', glassWin: 'Semua kaca pecah!', glassWinText: 'Tiga hati berkeping-keping. Yang asli tetap utuh.',
            hammerName: 'Palu Atap', hammerText: 'Pukul makhluk badai yang muncul dari cerobong atap Istanbul. Jangan pukul kucing.', hammerHelp: 'Ketuk / klik untuk memukul. Yang berhelm butuh dua pukulan. Bar penuh: Guntur (Enter). Keyboard: tombol 1-9 atau Spasi.', hammerWin: 'Atapnya bersih!', hammerWinText: 'Badai bubar, kucing-kucing aman.',
            powers: { wide: 'PAPAN LEBAR', multi: 'TIGA BOLA', fire: 'BOLA API' }, hits: 'Kombo terbaik'
        },
        en: {
            title: 'Hit, smash, meet', lead: 'Three games, no “game over”. Just hit things and bring Istanbul a little closer.', jokes: 'Little love scenes',
            sound: 'Sound', start: 'Start', again: 'Play again', resume: 'Resume', paused: 'Paused', combo: 'combo', level: 'Level', km: 'km to go', phase: 'Phase', score: 'Score', ultra: 'SUPER STRIKE', thunder: 'THUNDER', meow: 'Meow!',
            bossName: 'Distance Monster', bossText: 'Beat up the 10,421 kilometres between us. Hit the glowing spot for triple damage.', bossHelp: 'Tap / click to hit. Pop the clouds it throws. Full bar: Super Strike (Enter). Keyboard: Space hits the weak spot.', bossWin: 'Distance defeated!', bossWinText: 'The monster is gone, the road is open.',
            glassName: 'Glass Hearts', glassText: 'Shatter the glass hearts. Drop the ball and a new one appears.', glassHelp: 'Drag / mouse: paddle. Tap: launch. Keyboard: arrows and Space.', glassWin: 'All glass shattered!', glassWinText: 'Three hearts in pieces. The real one is still whole.',
            hammerName: 'Rooftop Hammer', hammerText: 'Whack the storm creatures popping out of Istanbul’s chimneys. Leave the cats alone.', hammerHelp: 'Tap / click to hit. Helmets take two hits. Full bar: Thunder (Enter). Keyboard: keys 1-9 or Space.', hammerWin: 'Rooftops clear!', hammerWinText: 'The storm is gone, the cats are safe.',
            powers: { wide: 'WIDE PADDLE', multi: 'THREE BALLS', fire: 'FIREBALL' }, hits: 'Best combo'
        }
    };
    function lang() { try { var l = localStorage.getItem('lang'); return TXT[l] ? l : 'id'; } catch (e) { return 'id'; } }
    function t(k) { return TXT[lang()][k]; }

    /* ───── sound ───── */
    var muted = false, ac = null;
    try { muted = localStorage.getItem('mini_muted') === '1'; } catch (e) { /* storage off */ }
    function audio() {
        if (muted) return null;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!ac && AC) ac = new AC();
        if (ac && ac.state === 'suspended') ac.resume();
        return ac;
    }
    function tone(freq, dur, type, vol, slide, delay) {
        var a = audio(); if (!a) return;
        var at = a.currentTime + (delay || 0), o = a.createOscillator(), v = a.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, at);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), at + dur);
        v.gain.setValueAtTime(vol || 0.08, at);
        v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(v); v.connect(a.destination);
        o.start(at); o.stop(at + dur + 0.02);
    }
    var sfx = {
        hit: function (c) { tone(180 + Math.min(c, 24) * 14, 0.11, 'square', 0.05, 0.5); },
        crit: function () { tone(660, 0.16, 'triangle', 0.1, 2); tone(990, 0.2, 'sine', 0.07, 1.5, 0.05); },
        glass: function (c) { tone(900 + Math.min(c, 20) * 60, 0.1, 'triangle', 0.07, 1.4); },
        bounce: function () { tone(240, 0.07, 'sine', 0.08, 1.3); },
        bad: function () { tone(140, 0.3, 'sawtooth', 0.07, 0.4); },
        boom: function () { tone(120, 0.6, 'sawtooth', 0.12, 0.25); tone(60, 0.7, 'square', 0.08, 0.5); },
        win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.09, 0, i * 0.12); }); }
    };

    /* ───── effects ───── */
    var W = 960, H = 600, parts = [], floats = [], rings = [], shake = 0, flash = 0, stars = [];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function burst(x, y, color, n, power, shard) {
        if (reduce) n = Math.ceil(n / 3);
        for (var i = 0; i < n && parts.length < 420; i++) {
            var a = rnd(0, TAU), s = rnd(60, power || 340);
            parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(0.4, 1), r: rnd(2, 7), color: color, shard: shard, rot: rnd(0, TAU), spin: rnd(-9, 9) });
        }
    }
    function say(x, y, text, color, size) { floats.push({ x: Math.max(70, Math.min(W - 70, x)), y: y, text: text, color: color || '#fff6e8', size: size || 24, life: 1 }); }
    function ring(x, y, color) { rings.push({ x: x, y: y, r: 8, life: 1, color: color || '#ffd2a8' }); }
    function quake(n) { if (!reduce) shake = Math.min(22, shake + n); }

    function heartPath(x, y, s) {
        g.beginPath();
        g.moveTo(x, y + s * 0.85);
        g.bezierCurveTo(x - s * 1.35, y - s * 0.05, x - s * 0.7, y - s * 1.05, x, y - s * 0.38);
        g.bezierCurveTo(x + s * 0.7, y - s * 1.05, x + s * 1.35, y - s * 0.05, x, y + s * 0.85);
        g.closePath();
    }
    function text(str, x, y, size, color, align, italic, max) {
        g.font = (italic ? 'italic 300 ' : '800 ') + size + 'px ' + (italic ? 'Fraunces, Georgia, serif' : 'Manrope, system-ui, sans-serif');
        g.textAlign = align || 'center';
        g.fillStyle = color || '#f3e9dc';
        g.fillText(str, x, y, max);
    }
    function bar(x, y, w, h, f, c1, c2) {
        g.fillStyle = 'rgba(243,233,220,.13)';
        g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
        if (f <= 0) return;
        var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
        g.fillStyle = gr;
        g.beginPath(); g.roundRect(x, y, Math.max(h, w * Math.min(1, f)), h, h / 2); g.fill();
    }

    /* ───── shared state ───── */
    var id = 'boss', game = null, running = false, raf = 0, last = 0, clock = 0, visible = true, modalOpen = false, state = 'idle';
    var pointer = { x: 480, y: 300, down: false }, keys = {};
    var combo = 0, comboT = 0, best = 0;
    function addCombo() { combo++; comboT = 2.2; if (combo > best) best = combo; }
    function breakCombo() { combo = 0; comboT = 0; }

    /* ───── 01 boss ───── */
    function makeBoss() {
        var R = Math.min(W, H) * 0.22, MAX = 10421;
        var B = { hp: MAX, x: W / 2, y: H * 0.44, hurt: 0, squash: 0, phase: 1, weak: { a: 0, t: 0 }, clouds: [], spawn: 2.4, charge: 0, dead: 0 };
        function weakPos() { return { x: B.x + Math.cos(B.weak.a) * R * 0.55, y: B.y + Math.sin(B.weak.a) * R * 0.42, r: Math.max(26, R * 0.2) }; }
        function moveWeak() { B.weak.a = rnd(0, TAU); B.weak.t = [2.4, 1.9, 1.5][B.phase - 1]; }
        moveWeak();
        function damage(d, x, y, big) {
            if (B.dead) return;
            B.hp = Math.max(0, B.hp - d); B.hurt = 0.16; B.squash = 0.25;
            say(x + rnd(-20, 20), y - 10, '-' + d + ' km', big ? '#ffd2a8' : '#fff6e8', big ? 34 : 22);
            burst(x, y, big ? '#ffd2a8' : '#ff6f7d', big ? 22 : 9, big ? 460 : 280);
            quake(big ? 10 : 4);
            var ph = B.hp > MAX * 0.66 ? 1 : B.hp > MAX * 0.33 ? 2 : 3;
            if (ph > B.phase && B.hp > 0) { B.phase = ph; flash = 0.5; quake(18); sfx.boom(); say(W / 2, H * 0.24, t('phase') + ' ' + ph, '#ff6f7d', 46); }
            if (!B.hp) { B.dead = 0.001; B.clouds = []; sfx.boom(); flash = 1; quake(22); }
        }
        function ultra() {
            if (B.charge < 1 || B.dead) return;
            B.charge = 0; flash = 0.8; quake(22); sfx.boom();
            B.clouds.forEach(function (c) { burst(c.x, c.y, '#8fd8ff', 14); }); B.clouds = [];
            ring(B.x, B.y); ring(B.x, B.y, '#ff6f7d');
            say(W / 2, H * 0.22, t('ultra'), '#ffd2a8', 44);
            damage(700, B.x, B.y, true);
        }
        function punch(x, y) {
            if (B.dead) return;
            ring(x, y);
            for (var i = B.clouds.length - 1; i >= 0; i--) {
                var c = B.clouds[i];
                if (Math.hypot(x - c.x, y - c.y) < c.r + 18) {
                    B.clouds.splice(i, 1); addCombo(); sfx.glass(combo); burst(c.x, c.y, '#8fd8ff', 16, 300, true);
                    B.charge = Math.min(1, B.charge + 0.08); return;
                }
            }
            if (B.charge >= 1 && y > H - 80) { ultra(); return; }
            var w = weakPos(), m = 1 + Math.min(combo, 30) * 0.04;
            if (Math.hypot(x - w.x, y - w.y) < w.r + 14) {
                addCombo(); sfx.crit(); damage(Math.round(160 * m), x, y, true); B.charge = Math.min(1, B.charge + 0.09); moveWeak();
            } else if (Math.hypot((x - B.x) / 1.15, y - B.y) < R * 1.05) {
                addCombo(); sfx.hit(combo); damage(Math.round(50 * m), x, y, false); B.charge = Math.min(1, B.charge + 0.035);
            } else breakCombo();
        }
        return {
            down: punch,
            key: function (k) {
                if (k === ' ') { var w = weakPos(); punch(w.x, w.y); }
                if (k === 'Enter') { if (B.charge >= 1) ultra(); else if (B.clouds.length) punch(B.clouds[0].x, B.clouds[0].y); }
            },
            update: function (dt) {
                if (B.dead) { B.dead += dt; if (Math.random() < 0.5) burst(B.x + rnd(-R, R), B.y + rnd(-R, R), Math.random() < 0.5 ? '#ff6f7d' : '#ffd2a8', 10); if (B.dead > 1.8) finish(t('bossWin'), t('bossWinText')); return; }
                B.hurt -= dt; B.squash = Math.max(0, B.squash - dt * 1.6);
                var sway = [0.16, 0.24, 0.3][B.phase - 1];
                B.x = W / 2 + Math.sin(clock * (0.5 + B.phase * 0.28)) * W * sway;
                B.y = H * 0.44 + Math.sin(clock * 1.7) * H * 0.035;
                B.weak.t -= dt; if (B.weak.t <= 0) moveWeak();
                B.spawn -= dt;
                if (B.spawn <= 0) {
                    B.spawn = [2.6, 1.9, 1.35][B.phase - 1];
                    B.clouds.push({ x: B.x, y: B.y, vx: rnd(-160, 160), vy: rnd(60, 140), r: rnd(24, 34), born: clock });
                }
                for (var i = B.clouds.length - 1; i >= 0; i--) {
                    var c = B.clouds[i];
                    c.x += c.vx * dt; c.y += c.vy * dt;
                    if (c.x < c.r || c.x > W - c.r) { c.vx *= -1; c.x = Math.max(c.r, Math.min(W - c.r, c.x)); }
                    if (c.y > H - 20) { B.clouds.splice(i, 1); breakCombo(); quake(8); sfx.bad(); burst(c.x, H - 20, '#6c6f9c', 14, 200); }
                }
            },
            draw: function () {
                var col = ['#6b4bb8', '#a3428f', '#c9385e'][B.phase - 1];
                if (!B.dead || B.dead < 1.2) {
                    g.save();
                    g.translate(B.x, B.y);
                    if (B.dead) { g.globalAlpha = Math.max(0, 1 - B.dead / 1.2); g.rotate(Math.sin(B.dead * 40) * 0.12); }
                    g.scale(1 + B.squash * 0.5, 1 - B.squash * 0.35);
                    var glow = g.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 1.9);
                    glow.addColorStop(0, col + '77'); glow.addColorStop(1, col + '00');
                    g.fillStyle = glow; g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
                    /* lumpy body */
                    g.beginPath();
                    for (var i = 0; i <= 48; i++) {
                        var a = i / 48 * TAU, rr = R * (1 + Math.sin(a * 7 + clock * 4) * 0.055 + Math.sin(a * 3 - clock * 2) * 0.04);
                        g.lineTo(Math.cos(a) * rr * 1.15, Math.sin(a) * rr);
                    }
                    var body = g.createLinearGradient(0, -R, 0, R);
                    body.addColorStop(0, B.hurt > 0 ? '#fff6e8' : col); body.addColorStop(1, B.hurt > 0 ? '#ffd2a8' : '#171030');
                    g.fillStyle = body; g.fill();
                    /* horns */
                    g.fillStyle = '#ffd2a8';
                    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(s * R * 0.45, -R * 0.82); g.quadraticCurveTo(s * R * 1.02, -R * 1.42, s * R * 1.16, -R * 1.2); g.quadraticCurveTo(s * R * 0.9, -R * 1.02, s * R * 0.82, -R * 0.6); g.fill(); });
                    /* eyes follow the pointer */
                    var lx = Math.max(-1, Math.min(1, (pointer.x - B.x) / (W / 2))), ly = Math.max(-1, Math.min(1, (pointer.y - B.y) / (H / 2)));
                    [-1, 1].forEach(function (s) {
                        g.fillStyle = '#fff6e8'; g.beginPath(); g.ellipse(s * R * 0.38, -R * 0.18, R * 0.2, B.hurt > 0 ? R * 0.05 : R * 0.16, s * 0.22, 0, TAU); g.fill();
                        if (B.hurt <= 0) { g.fillStyle = '#10081f'; g.beginPath(); g.arc(s * R * 0.38 + lx * R * 0.07, -R * 0.17 + ly * R * 0.06, R * 0.075, 0, TAU); g.fill(); }
                    });
                    g.strokeStyle = '#10081f'; g.lineWidth = R * 0.08; g.lineCap = 'round';
                    g.beginPath(); g.moveTo(-R * 0.62, -R * 0.44); g.lineTo(-R * 0.18, -R * 0.3); g.moveTo(R * 0.62, -R * 0.44); g.lineTo(R * 0.18, -R * 0.3); g.stroke();
                    g.fillStyle = '#10081f'; g.beginPath(); g.moveTo(-R * 0.45, R * 0.28); g.quadraticCurveTo(0, R * (B.hp < MAX * 0.33 ? 0.3 : 0.16), R * 0.45, R * 0.28); g.quadraticCurveTo(0, R * 0.78, -R * 0.45, R * 0.28); g.fill();
                    g.fillStyle = '#fff6e8';
                    for (var k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * R * 0.15 - R * 0.06, R * 0.25); g.lineTo(k * R * 0.15 + R * 0.06, R * 0.25); g.lineTo(k * R * 0.15, R * 0.38); g.fill(); }
                    g.restore();
                }
                if (!B.dead) {
                    var w = weakPos(), pulse = 1 + Math.sin(clock * 9) * 0.12;
                    g.strokeStyle = '#ffd2a8'; g.lineWidth = 3; g.shadowColor = '#ffab76'; g.shadowBlur = 22;
                    g.beginPath(); g.arc(w.x, w.y, w.r * pulse, 0, TAU); g.stroke();
                    g.fillStyle = 'rgba(255,171,118,.55)'; heartPath(w.x, w.y, w.r * 0.55 * pulse); g.fill();
                    g.shadowBlur = 0;
                }
                B.clouds.forEach(function (c) {
                    g.fillStyle = '#7d84bd'; g.shadowColor = '#8fd8ff'; g.shadowBlur = 16;
                    g.beginPath(); g.arc(c.x - c.r * 0.55, c.y + c.r * 0.15, c.r * 0.6, 0, TAU); g.arc(c.x, c.y - c.r * 0.2, c.r * 0.8, 0, TAU); g.arc(c.x + c.r * 0.6, c.y + c.r * 0.15, c.r * 0.55, 0, TAU); g.fill();
                    g.shadowBlur = 0;
                    text('km', c.x, c.y + 8, 17, '#14112b');
                });
                text(t('bossName'), W / 2, 34, 22, '#f3e9dc', 'center', true);
                bar(W * 0.1, 48, W * 0.8, 16, B.hp / MAX, '#ffab76', '#ff6f7d');
                text(B.hp.toLocaleString(lang()) + ' ' + t('km'), W / 2, 90, 17, '#ffd2a8');
                var ready = B.charge >= 1;
                bar(W * 0.2, H - 34, W * 0.6, 14, B.charge, '#8fd8ff', ready ? '#fff6e8' : '#8f9bff');
                if (ready) text(t('ultra') + ' ↓', W / 2, H - 46 + Math.sin(clock * 8) * 3, 20, '#fff6e8');
            }
        };
    }

    /* ───── 02 glass hearts ───── */
    var SHAPES = [
        ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
        ['.22...22.', '2XX2.2XX2', '2XXX2XXX2', '.2XXXXX2.', '..2XXX2..', '...2X2...', '....2....'],
        ['.33...33.', '32223.223', '32XX232X3', '.32XXX23.', '..32X23..', '...323...', '....3....']
    ];
    function makeGlass() {
        var bw = W * 0.92 / 9, bh = Math.min(bw * 0.62, H * 0.055), ox = W * 0.04;
        var S = { level: 0, bricks: [], balls: [], drops: [], pad: W / 2, wide: 0, fire: 0, wait: 0 };
        var R = 10, PY = H - 40;
        function padW() { return Math.min(W * 0.5, (S.wide > 0 ? 230 : 140)); }
        function speed() { return (H > W ? 520 : 480) + S.level * 45; }
        function load() {
            S.bricks = [];
            SHAPES[S.level].forEach(function (row, r) {
                row.split('').forEach(function (ch, c) {
                    if (ch !== '.') S.bricks.push({ x: ox + c * bw, y: 96 + r * bh, w: bw - 6, h: bh - 6, hp: ch === 'X' ? 1 : +ch, max: ch === 'X' ? 1 : +ch });
                });
            });
            S.balls = []; S.drops = []; newBall();
        }
        function newBall() { S.balls.push({ x: S.pad, y: PY - R - 2, vx: 0, vy: 0, stuck: true, trail: [] }); }
        function launch() {
            S.balls.forEach(function (b) {
                if (!b.stuck) return;
                var a = -Math.PI / 2 + rnd(-0.45, 0.45);
                b.vx = Math.cos(a) * speed(); b.vy = Math.sin(a) * speed(); b.stuck = false; sfx.bounce();
            });
        }
        function crack(br) {
            br.hp--; addCombo(); sfx.glass(combo); quake(br.hp ? 2 : 4);
            var cx = br.x + br.w / 2, cy = br.y + br.h / 2;
            burst(cx, cy, ['#ffb3bd', '#8fd8ff', '#ffd2a8'][br.max - 1], br.hp ? 5 : 14, 300, true);
            if (br.hp > 0) return;
            S.bricks.splice(S.bricks.indexOf(br), 1);
            if (combo > 2 && combo % 3 === 0) say(cx, cy, 'x' + combo, '#ffd2a8', 26);
            if (Math.random() < 0.14) S.drops.push({ x: cx, y: cy, kind: ['wide', 'multi', 'fire'][Math.random() * 3 | 0] });
        }
        function power(kind) {
            sfx.crit(); say(S.pad, PY - 40, t('powers')[kind], '#8fd8ff', 24); ring(S.pad, PY, '#8fd8ff');
            if (kind === 'wide') S.wide = 10;
            else if (kind === 'fire') S.fire = 6;
            else {
                var src = S.balls[0] || { x: S.pad, y: PY - R - 2 };
                [-0.5, 0.5].forEach(function (d) {
                    if (S.balls.length < 6) S.balls.push({ x: src.x, y: src.y, vx: Math.sin(d) * speed(), vy: -Math.cos(d) * speed(), stuck: false, trail: [] });
                });
                launch();
            }
        }
        load();
        return {
            down: function (x) { S.pad = x; launch(); },
            move: function (x) { S.pad = x; },
            key: function (k) { if (k === ' ' || k === 'Enter') launch(); },
            update: function (dt) {
                var half = padW() / 2;
                if (keys.ArrowLeft) S.pad -= 720 * dt;
                if (keys.ArrowRight) S.pad += 720 * dt;
                S.pad = Math.max(half, Math.min(W - half, S.pad));
                S.wide -= dt; S.fire -= dt;
                if (S.wait > 0) {
                    S.wait -= dt;
                    if (S.wait <= 0) {
                        if (S.level === SHAPES.length - 1) finish(t('glassWin'), t('glassWinText'));
                        else { S.level++; load(); say(W / 2, H * 0.6, t('level') + ' ' + (S.level + 1), '#ffd2a8', 42); }
                    }
                    return;
                }
                S.balls.forEach(function (b) {
                    if (b.stuck) { b.x = S.pad; b.y = PY - R - 2; return; }
                    var steps = Math.ceil(speed() * dt / 6) || 1;
                    for (var s = 0; s < steps; s++) {
                        b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
                        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); }
                        if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
                        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
                        if (b.vy > 0 && b.y + R > PY && b.y < PY + 18 && Math.abs(b.x - S.pad) < half + R) {
                            var off = Math.max(-1, Math.min(1, (b.x - S.pad) / half)), a = off * 1.05;
                            b.vx = Math.sin(a) * speed(); b.vy = -Math.cos(a) * speed(); b.y = PY - R; sfx.bounce(); ring(b.x, PY);
                        }
                        for (var i = 0; i < S.bricks.length; i++) {
                            var br = S.bricks[i];
                            var nx = Math.max(br.x, Math.min(b.x, br.x + br.w)), ny = Math.max(br.y, Math.min(b.y, br.y + br.h));
                            if (Math.hypot(b.x - nx, b.y - ny) > R) continue;
                            if (S.fire <= 0) {
                                if (Math.abs(b.x - nx) > Math.abs(b.y - ny)) b.vx = Math.abs(b.vx) * (b.x > nx ? 1 : -1);
                                else b.vy = Math.abs(b.vy) * (b.y > ny ? 1 : -1);
                            } else br.hp = 1;
                            crack(br);
                            break;
                        }
                    }
                    b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 9) b.trail.shift();
                });
                S.balls = S.balls.filter(function (b) { return b.y < H + 30; });
                if (!S.balls.length) { breakCombo(); sfx.bad(); newBall(); }
                S.drops = S.drops.filter(function (d) {
                    d.y += 170 * dt;
                    if (d.y > PY - 12 && d.y < PY + 24 && Math.abs(d.x - S.pad) < padW() / 2 + 16) { power(d.kind); return false; }
                    return d.y < H + 20;
                });
                if (!S.bricks.length) { S.wait = 1.1; S.balls = []; S.drops = []; sfx.win(); flash = 0.7; }
            },
            draw: function () {
                S.bricks.forEach(function (br) {
                    var c = [['#ff8f9d', '#c2305c'], ['#9fe0ff', '#3f68c9'], ['#ffe0b8', '#d97f45']][br.hp - 1];
                    var gr = g.createLinearGradient(br.x, br.y, br.x + br.w, br.y + br.h);
                    gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]);
                    g.fillStyle = gr; g.beginPath(); g.roundRect(br.x, br.y, br.w, br.h, 8); g.fill();
                    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(br.x + 6, br.y + 4, br.w * 0.4, 3);
                    if (br.hp < br.max) {
                        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; g.beginPath();
                        g.moveTo(br.x + br.w * 0.3, br.y); g.lineTo(br.x + br.w * 0.55, br.y + br.h * 0.5); g.lineTo(br.x + br.w * 0.42, br.y + br.h); g.moveTo(br.x + br.w * 0.55, br.y + br.h * 0.5); g.lineTo(br.x + br.w * 0.85, br.y + br.h * 0.3); g.stroke();
                    }
                });
                S.drops.forEach(function (d) {
                    g.fillStyle = '#8fd8ff'; g.shadowColor = '#8fd8ff'; g.shadowBlur = 18; heartPath(d.x, d.y, 14); g.fill(); g.shadowBlur = 0;
                    text({ wide: '↔', multi: '3', fire: '✦' }[d.kind], d.x, d.y + 4, 13, '#10102a');
                });
                S.balls.forEach(function (b) {
                    var fire = S.fire > 0;
                    b.trail.forEach(function (p, i) { g.globalAlpha = i / b.trail.length * 0.45; g.fillStyle = fire ? '#ff8a3d' : '#ff6f7d'; g.beginPath(); g.arc(p.x, p.y, R * (0.3 + i / b.trail.length * 0.7), 0, TAU); g.fill(); });
                    g.globalAlpha = 1;
                    g.fillStyle = fire ? '#ffb15c' : '#fff6e8'; g.shadowColor = fire ? '#ff6b1f' : '#ffd2a8'; g.shadowBlur = fire ? 28 : 14;
                    g.beginPath(); g.arc(b.x, b.y, R, 0, TAU); g.fill(); g.shadowBlur = 0;
                });
                var w = padW(), gr = g.createLinearGradient(S.pad - w / 2, 0, S.pad + w / 2, 0);
                gr.addColorStop(0, '#ffab76'); gr.addColorStop(0.5, '#fff3df'); gr.addColorStop(1, '#ff6f7d');
                g.fillStyle = gr; g.shadowColor = '#ffab76'; g.shadowBlur = 18;
                g.beginPath(); g.roundRect(S.pad - w / 2, PY, w, 16, 8); g.fill(); g.shadowBlur = 0;
                text(t('level') + ' ' + (S.level + 1) + '/' + SHAPES.length, 22, 40, 17, '#ffd2a8', 'left');
                if (S.balls.some(function (b) { return b.stuck; })) text('▲', S.pad, PY - 34 + Math.sin(clock * 6) * 4, 16, '#ffd2a8');
            }
        };
    }

    /* ───── 03 rooftop hammer ───── */
    var KINDS = {
        imp: { hp: 1, pts: 2, stay: 1, color: '#8f9bff' },
        armor: { hp: 2, pts: 4, stay: 1.35, color: '#8fd8ff' },
        gold: { hp: 1, pts: 8, stay: 0.7, color: '#ffd2a8' },
        cat: { hp: 1, pts: 0, stay: 1, color: '#ffab76' }
    };
    function makeHammer() {
        var GOAL = 160, COLS = 3, ROWS = 3;
        var S = { score: 0, wave: 1, meter: 0, next: 0.5, done: 0, swing: 0, hx: W / 2, hy: H / 2, holes: [] };
        var top = 96, cw = W * 0.94 / COLS, ch = (H - top - 44) / ROWS, R = Math.min(cw * 0.27, ch * 0.4);
        for (var i = 0; i < COLS * ROWS; i++) S.holes.push({ x: W * 0.03 + cw * (i % COLS + 0.5), y: top + ch * (Math.floor(i / COLS) + 0.78), kind: null, t: 0, stay: 1, up: 0, hp: 0, hurt: 0, out: 0 });
        function spawn() {
            var free = S.holes.filter(function (h) { return !h.kind; });
            if (!free.length) return;
            var h = free[Math.random() * free.length | 0], roll = Math.random();
            h.kind = roll < 0.07 ? 'gold' : roll < 0.19 ? 'cat' : S.wave > 1 && roll < 0.19 + S.wave * 0.1 ? 'armor' : 'imp';
            h.hp = KINDS[h.kind].hp; h.t = 0; h.out = 0; h.up = 0; h.hurt = 0;
            h.stay = [2, 1.65, 1.35][S.wave - 1] * KINDS[h.kind].stay;
        }
        function gain(n) {
            S.score = Math.min(GOAL, S.score + n);
            var w = S.score >= GOAL * 0.66 ? 3 : S.score >= GOAL * 0.33 ? 2 : 1;
            if (w > S.wave && S.score < GOAL) { S.wave = w; flash = 0.4; sfx.boom(); say(W / 2, H * 0.3, t('phase') + ' ' + w, '#ff6f7d', 46); }
        }
        function strike(h) {
            if (!h.kind || h.out > 0 || h.up < 0.3) return false;
            var k = KINDS[h.kind], x = h.x, y = h.y - R * h.up;
            h.hurt = 0.18;
            if (h.kind === 'cat') { breakCombo(); S.meter = 0; h.out = 0.35; sfx.bad(); quake(8); say(x, y - R, t('meow'), '#ffab76', 30); return true; }
            h.hp--; addCombo(); quake(h.hp ? 5 : 8); ring(x, y, k.color);
            if (h.hp > 0) { sfx.hit(combo); burst(x, y - R * 0.6, '#f3e9dc', 10, 260, true); h.stay += 0.5; return true; }
            var pts = k.pts * (combo >= 10 ? 2 : 1);
            h.out = 0.28; S.meter = Math.min(1, S.meter + 0.07);
            sfx.glass(combo); if (h.kind === 'gold') sfx.crit();
            burst(x, y, k.color, h.kind === 'gold' ? 34 : 18, 380);
            say(x, y - R, '+' + pts, '#fff6e8', 24 + Math.min(combo, 12));
            gain(pts);
            return true;
        }
        function thunder() {
            if (S.meter < 1) return;
            S.meter = 0; flash = 1; quake(22); sfx.boom(); say(W / 2, H * 0.3, t('thunder'), '#ffd2a8', 46);
            S.holes.forEach(function (h) { if (h.kind && h.kind !== 'cat') { h.hp = 1; h.up = Math.max(h.up, 0.5); strike(h); } });
        }
        function swingAt(x, y) { S.hx = x; S.hy = y; S.swing = 0.16; }
        function at(x, y) {
            swingAt(x, y);
            if (S.meter >= 1 && y > H - 52) { thunder(); return; }
            var hit = S.holes.some(function (h) { return Math.abs(x - h.x) < R * 1.25 && y > h.y - R * 2.4 && y < h.y + R * 0.5 && strike(h); });
            if (!hit) { sfx.bounce(); burst(x, y, '#6c6f9c', 5, 140); }
        }
        function creature(h) {
            var r = R, y = R * 1.1 - h.up * R * 2.1, squash = h.hurt > 0 ? 0.72 : 1;
            g.save(); g.translate(h.x, h.y + y); g.scale(2 - squash, squash);
            if (h.out > 0) g.globalAlpha = Math.max(0, h.out / 0.28);
            if (h.kind === 'cat') {
                g.fillStyle = '#e8964f';
                g.beginPath(); g.moveTo(-r * 0.7, -r * 0.2); g.lineTo(-r * 0.6, -r * 1.05); g.lineTo(-r * 0.15, -r * 0.62); g.lineTo(r * 0.15, -r * 0.62); g.lineTo(r * 0.6, -r * 1.05); g.lineTo(r * 0.7, -r * 0.2); g.fill();
                g.beginPath(); g.ellipse(0, 0, r * 0.76, r * 0.68, 0, 0, TAU); g.fill();
                g.strokeStyle = '#3a1e14'; g.lineWidth = 3; g.lineCap = 'round';
                g.beginPath(); g.arc(-r * 0.3, -r * 0.05, r * 0.12, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(r * 0.3, -r * 0.05, r * 0.12, Math.PI, 0); g.stroke();
                g.beginPath(); [-1, 1].forEach(function (s) { g.moveTo(s * r * 0.2, r * 0.22); g.lineTo(s * r * 0.95, r * 0.12); g.moveTo(s * r * 0.2, r * 0.3); g.lineTo(s * r * 0.92, r * 0.36); }); g.stroke();
                g.fillStyle = '#ff6f7d'; heartPath(0, r * 0.18, r * 0.12); g.fill();
            } else {
                var col = h.kind === 'gold' ? '#ffcf7a' : '#4c4f8a';
                g.fillStyle = col; g.shadowColor = KINDS[h.kind].color; g.shadowBlur = h.kind === 'gold' ? 30 : 14;
                g.beginPath(); g.arc(-r * 0.5, r * 0.05, r * 0.45, 0, TAU); g.arc(0, -r * 0.25, r * 0.62, 0, TAU); g.arc(r * 0.5, r * 0.05, r * 0.45, 0, TAU); g.arc(0, r * 0.15, r * 0.6, 0, TAU); g.fill(); g.shadowBlur = 0;
                g.fillStyle = '#fff6e8'; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * r * 0.26, -r * 0.18, r * 0.15, h.hurt > 0 ? r * 0.03 : r * 0.12, s * 0.3, 0, TAU); g.fill(); });
                g.fillStyle = '#14112b'; if (h.hurt <= 0) [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * r * 0.24, -r * 0.16, r * 0.055, 0, TAU); g.fill(); });
                g.strokeStyle = '#14112b'; g.lineWidth = 4; g.beginPath(); g.arc(0, r * 0.34, r * 0.22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
                if (h.kind === 'armor' && h.hp > 1) {
                    g.fillStyle = '#b9c4e8'; g.beginPath(); g.arc(0, -r * 0.45, r * 0.62, Math.PI, 0); g.fill(); g.fillRect(-r * 0.75, -r * 0.48, r * 1.5, r * 0.14);
                }
            }
            g.restore();
        }
        return {
            down: at,
            move: function (x, y) { S.hx = x; S.hy = y; },
            key: function (k) {
                if (k === 'Enter') { thunder(); return; }
                var n = '789456123'.indexOf(k), h = null;
                if (n >= 0) h = S.holes[n];
                else if (k === ' ') h = S.holes.filter(function (o) { return o.kind && o.kind !== 'cat' && !o.out && o.up >= 0.3; }).sort(function (a, b) { return b.t / b.stay - a.t / a.stay; })[0];
                if (h) { swingAt(h.x, h.y - R); strike(h); }
            },
            update: function (dt) {
                S.swing = Math.max(0, S.swing - dt);
                if (S.score >= GOAL) { S.done += dt; if (S.done > 1) finish(t('hammerWin'), t('hammerWinText')); }
                S.next -= dt;
                if (S.next <= 0 && S.score < GOAL) {
                    spawn(); if (S.wave > 1 && Math.random() < 0.3) spawn();
                    S.next = [0.85, 0.66, 0.5][S.wave - 1];
                }
                S.holes.forEach(function (h) {
                    if (!h.kind) return;
                    h.hurt -= dt;
                    if (h.out > 0) { h.out -= dt; h.up = Math.max(0, h.up - dt * 2.5); if (h.out <= 0) { h.kind = null; h.out = 0; } return; }
                    h.t += dt;
                    h.up = Math.max(0, Math.min(1, h.t * 7, (h.stay - h.t) * 6));
                    if (h.t >= h.stay) { if (h.kind !== 'cat') breakCombo(); h.kind = null; }
                });
            },
            draw: function () {
                S.holes.forEach(function (h) {
                    /* the creature rises out of a chimney: clip at its mouth */
                    if (h.kind) { g.save(); g.beginPath(); g.rect(h.x - R * 1.6, h.y - R * 3.4, R * 3.2, R * 3.4); g.clip(); creature(h); g.restore(); }
                    g.fillStyle = '#7c3140'; g.beginPath(); g.roundRect(h.x - R * 1.05, h.y, R * 2.1, R * 0.62, 6); g.fill();
                    g.fillStyle = '#b4545a'; g.beginPath(); g.roundRect(h.x - R * 1.18, h.y - R * 0.1, R * 2.36, R * 0.22, 5); g.fill();
                    g.strokeStyle = 'rgba(20,10,30,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(h.x - R * 1.05, h.y + R * 0.36); g.lineTo(h.x + R * 1.05, h.y + R * 0.36);
                    [-0.5, 0.15, 0.7].forEach(function (d) { g.moveTo(h.x + d * R, h.y + R * 0.12); g.lineTo(h.x + d * R, h.y + R * 0.36); }); g.stroke();
                });
                /* hammer */
                g.save(); g.translate(S.hx + 26, S.hy + 6); g.rotate(S.swing > 0 ? -1.25 : -0.2);
                g.fillStyle = '#c98f5a'; g.beginPath(); g.roundRect(-6, -52, 12, 72, 5); g.fill();
                g.fillStyle = '#e9e2f5'; g.shadowColor = '#8fd8ff'; g.shadowBlur = S.meter >= 1 ? 26 : 8; g.beginPath(); g.roundRect(-30, -74, 60, 32, 8); g.fill(); g.shadowBlur = 0;
                g.restore();
                text(S.score + ' / ' + GOAL, W / 2, 46, 30, '#fff6e8', 'center', true);
                bar(W * 0.25, 60, W * 0.5, 10, S.score / GOAL, '#ffab76', '#ff6f7d');
                var ready = S.meter >= 1;
                bar(W * 0.25, H - 22, W * 0.5, 10, S.meter, '#8fd8ff', ready ? '#fff6e8' : '#8f9bff');
                if (ready) text(t('thunder') + ' ↓', W / 2, H - 32, 19, '#fff6e8');
            }
        };
    }

    var MAKERS = { boss: makeBoss, glass: makeGlass, hammer: makeHammer };

    /* ───── frame ───── */
    function size() {
        var portrait = window.matchMedia('(max-width: 760px)').matches;
        var cw = canvas.clientWidth || 800, ch = canvas.clientHeight || 500;
        W = portrait ? 600 : 960; H = Math.round(W * ch / cw);
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
        g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
        stars = [];
        for (var i = 0; i < 70; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * 0.8, r: rnd(0.6, 2), p: rnd(0, TAU) });
    }
    function backdrop() {
        var sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#080a1c'); sky.addColorStop(0.65, '#1d1640'); sky.addColorStop(1, '#4a2348');
        g.fillStyle = sky; g.fillRect(-30, -30, W + 60, H + 60);
        g.fillStyle = '#f3e9dc';
        stars.forEach(function (s) { g.globalAlpha = 0.25 + Math.sin(clock * 1.5 + s.p) * 0.2; g.fillRect(s.x, s.y, s.r, s.r); });
        g.globalAlpha = 1;
        /* Istanbul skyline */
        g.fillStyle = 'rgba(8,7,20,.72)';
        var base = H - 8, u = W / 16;
        g.fillRect(-20, base - 14, W + 40, 60);
        [[2.6, 1.1], [8, 1.5], [12.6, 0.85]].forEach(function (d) {
            var x = d[0] * u, r = d[1] * u * 0.8;
            g.beginPath(); g.arc(x, base - 14 - r * 0.35, r, Math.PI, 0); g.fill(); g.fillRect(x - r, base - 14 - r * 0.35, r * 2, r);
            [-1, 1].forEach(function (s) { var mx = x + s * r * 1.35; g.fillRect(mx - 4, base - 14 - r * 2.1, 8, r * 2.1); g.beginPath(); g.moveTo(mx - 6, base - 14 - r * 2.1); g.lineTo(mx, base - 14 - r * 2.7); g.lineTo(mx + 6, base - 14 - r * 2.1); g.fill(); });
        });
    }
    function render(dt) {
        g.save();
        if (shake > 0.3) g.translate(rnd(-shake, shake), rnd(-shake, shake));
        backdrop();
        if (game) game.draw();
        parts = parts.filter(function (p) {
            p.life -= dt * 1.3; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
            if (p.life <= 0) return false;
            g.globalAlpha = Math.min(1, p.life * 1.6); g.fillStyle = p.color;
            if (p.shard) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.moveTo(0, -p.r * 1.8); g.lineTo(p.r, p.r); g.lineTo(-p.r, p.r * 0.5); g.fill(); g.restore(); }
            else { g.beginPath(); g.arc(p.x, p.y, p.r * p.life, 0, TAU); g.fill(); }
            return true;
        });
        g.globalAlpha = 1;
        rings = rings.filter(function (r) {
            r.life -= dt * 2.6; r.r += 360 * dt;
            if (r.life <= 0) return false;
            g.globalAlpha = r.life; g.strokeStyle = r.color; g.lineWidth = 1 + r.life * 4; g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke();
            return true;
        });
        floats = floats.filter(function (f) {
            f.life -= dt * 1.1; f.y -= 60 * dt;
            if (f.life <= 0) return false;
            g.globalAlpha = Math.min(1, f.life * 2); text(f.text, f.x, f.y, f.size, f.color, 'center', false, W - 30);
            return true;
        });
        g.globalAlpha = 1;
        if (combo > 2 && state === 'play') {
            var s = 30 + Math.min(combo, 30) * 0.7 + Math.max(0, comboT - 2) * 60;
            text('×' + combo, W - 22, 130, s, '#ffd2a8', 'right', true);
            text(t('combo'), W - 24, 152, 12, '#a7a3b8', 'right');
        }
        g.restore();
        if (flash > 0) { g.globalAlpha = Math.min(0.55, flash * 0.55); g.fillStyle = '#fff1df'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    }
    function tick(ts) {
        raf = 0;
        if (!running) return;
        var dt = Math.min(0.033, (ts - (last || ts)) / 1000); last = ts;
        clock += dt;
        if (comboT > 0) { comboT -= dt; if (comboT <= 0 && id !== 'glass') combo = 0; }
        game.update(dt);
        shake *= Math.pow(0.001, dt); flash = Math.max(0, flash - dt * 2.4);
        render(dt);
        if (running) raf = requestAnimationFrame(tick);
    }
    function run() { running = true; last = 0; if (!raf) raf = requestAnimationFrame(tick); }
    function halt() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    /* ───── cover / flow ───── */
    function setCover() {
        var win = state === 'won';
        cover.hidden = state === 'play';
        stage.classList.toggle('playing', state === 'play');
        if (state === 'play') return;
        document.getElementById('coverTitle').textContent = win ? t(id + 'Win') : state === 'paused' ? t('paused') : t(id + 'Name');
        document.getElementById('coverText').textContent = win ? t(id + 'WinText') + ' ' + t('hits') + ': ×' + best : t(id + 'Text');
        coverBtn.textContent = win ? t('again') : state === 'paused' ? t('resume') : t('start');
    }
    function reset() {
        halt(); parts = []; floats = []; rings = []; shake = flash = 0; combo = comboT = best = 0; keys = {}; pointer.down = false;
        state = 'idle'; size(); game = MAKERS[id](); setCover(); render(0);
    }
    function finish() {
        if (state === 'won') return;
        state = 'won'; halt(); sfx.win(); flash = 0; shake = 0; setCover(); render(0); coverBtn.focus({ preventScroll: true });
    }
    function pause() { if (state !== 'play') return; state = 'paused'; halt(); pointer.down = false; keys = {}; setCover(); }
    function start() {
        if (state === 'won') reset();
        state = 'play'; setCover(); audio(); canvas.focus({ preventScroll: true }); run();
    }
    coverBtn.addEventListener('click', start);

    function pos(e) {
        var r = canvas.getBoundingClientRect();
        pointer.x = (e.clientX - r.left) * W / r.width; pointer.y = (e.clientY - r.top) * H / r.height;
    }
    canvas.addEventListener('pointerdown', function (e) {
        if (state !== 'play') return;
        e.preventDefault(); pos(e); pointer.down = true;
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
        canvas.focus({ preventScroll: true });
        game.down(pointer.x, pointer.y);
    });
    canvas.addEventListener('pointermove', function (e) { if (state !== 'play') return; pos(e); if (game.move) game.move(pointer.x, pointer.y); });
    ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { pointer.down = false; }); });
    canvas.addEventListener('keydown', function (e) {
        if (state !== 'play') return;
        if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(e.key) < 0) return;
        e.preventDefault(); keys[e.key] = true;
        if (!e.repeat && game.key) game.key(e.key);
    });
    window.addEventListener('keyup', function (e) { keys[e.key] = false; });

    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].intersectionRatio > 0.25; if (!visible) pause(); }, { threshold: [0, 0.25, 0.5] }).observe(stage);
    }
    document.addEventListener('minimodal', function (e) { modalOpen = e.detail; if (modalOpen) pause(); });

    var resizeTimer, lastW = window.innerWidth;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            /* mobile browser bars change only the height: keep the game */
            if (window.innerWidth === lastW) return;
            lastW = window.innerWidth; reset();
        }, 200);
    });

    /* ───── tabs, texts ───── */
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.stage-tabs button'));
    function texts() {
        document.querySelectorAll('[data-mini]').forEach(function (el) { el.textContent = t(el.getAttribute('data-mini')); });
        document.getElementById('stageTitle').textContent = t(id + 'Name');
        document.getElementById('stageHelp').textContent = t(id + 'Help');
        canvas.setAttribute('aria-label', t(id + 'Name') + '. ' + t(id + 'Help'));
        sndBtn.textContent = t('sound');
        sndBtn.setAttribute('aria-pressed', String(!muted));
        tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-g') === id)); });
        setCover();
    }
    tabs.forEach(function (b) {
        b.addEventListener('click', function () { id = b.getAttribute('data-g'); reset(); texts(); });
    });
    sndBtn.addEventListener('click', function () {
        muted = !muted;
        try { localStorage.setItem('mini_muted', muted ? '1' : '0'); } catch (e) { /* storage off */ }
        texts();
    });
    document.addEventListener('langchange', function () { texts(); if (!running) render(0); });

    reset(); texts();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!running) render(0); });
})();
