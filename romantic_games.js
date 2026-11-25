/* Modal Logic */
let currentGameId = 0;
let game2Completed = false;

let game2CloseTries = 0;
let lastFocusEl = null;

function openGame(id) {
    lastFocusEl = document.activeElement;
    currentGameId = id;
    // Reset trap for game 2
    if (id === 2) { game2Completed = false; game2CloseTries = 0; }
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-overlay').classList.add('active');

    // Hide all views
    document.querySelectorAll('.game-view').forEach(el => el.classList.remove('active'));

    // Show specific view
    document.getElementById(`view-game-${id}`).classList.add('active');

    // Initialize specific game if needed
    if (id === 1) resetGame1();
    if (id === 4) resetGame4();
    if (id === 5) resetGame5();
    if (id === 6) initGame6();
    if (id === 2) resetGame2();
    if (id === 7) resetGame7();
    if (id === 8) initGame8();
    if (id === 9) initGame9();
    if (id === 10) initGame10();

    const closeBtn = document.querySelector('.close-modal');
    if (closeBtn) closeBtn.focus();
}

function closeGame() {
    // Game 2 Constraint: Cannot close unless "Yes" is clicked
    // (Şaka: 3. denemede kullanıcıyı asla kilitlemeyiz.)
    if (currentGameId === 2 && !game2Completed && game2CloseTries < 2) {
        game2CloseTries++;
        showToast(getTrans('games.g2.warning'));
        return;
    }

    document.getElementById('modal-overlay').classList.remove('active');
    document.body.style.overflow = '';
    currentGameId = 0;
    window.onkeydown = null;
    if (lastFocusEl && lastFocusEl.focus) { try { lastFocusEl.focus(); } catch (e) { /* sessiz */ } }
    // Stop any running animations by clearing intervals or flags if needed
    game8Active = false;
    game9Active = false;
    game10Active = false;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentGameId) closeGame();
});
document.addEventListener('click', (e) => {
    if (currentGameId && e.target && e.target.id === 'modal-overlay') closeGame();
});

// Helpers for translations
function getTrans(path) {
    let lang = 'id';
    try { lang = localStorage.getItem('lang') || 'id'; } catch (e) { /* sessiz */ }
    const t = translations[lang] || translations.id;
    const v = path.split('.').reduce((obj, key) => obj && obj[key], t);
    return v == null ? "" : v;
}

/* Game 1: Heart Grow - DISTINCT EFFECTS */
let heartScale = 1;
const MAX_HEART_SCALE = 2.5; // Limit growth
function resetGame1() {
    heartScale = 1;
    const heart = document.querySelector('.big-heart');
    if (heart) heart.style.transform = 'scale(1)';
}
function game1Choose(key) {
    const heart = document.querySelector('.big-heart');

    // Limit growth
    if (heartScale < MAX_HEART_SCALE) {
        if (key === 'opt1') heartScale += 0.1;
        else if (key === 'opt2') heartScale += 0.25;
        else if (key === 'opt3') heartScale += 0.4;
        heartScale = Math.min(heartScale, MAX_HEART_SCALE);
    }

    // Effect always plays
    if (key === 'opt1') createFloatingParticles(heart, '💗', 5, 'slow');
    else if (key === 'opt2') {
        createFloatingParticles(heart, '💖', 12, 'medium');
        createFloatingParticles(heart, '✨', 5, 'medium');
    } else if (key === 'opt3') {
        createFloatingParticles(heart, '❤️', 25, 'fast');
        createFloatingParticles(heart, '😍', 10, 'fast');
        createFloatingParticles(heart, '🔥', 5, 'fast');
    }

    heart.style.transform = `scale(${heartScale})`;
}

function createFloatingParticles(element, char, count = 8, speed = 'medium') {
    const rect = element.getBoundingClientRect();
    const durationMap = { slow: 2000, medium: 1200, fast: 800 };
    const d = durationMap[speed];

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.textContent = char;
        p.style.position = 'fixed';
        p.style.left = (rect.left + rect.width / 2) + 'px';
        p.style.top = (rect.top + rect.height / 2) + 'px';
        p.style.pointerEvents = 'none';
        p.style.transition = `all ${d}ms cubic-bezier(0.19, 1, 0.22, 1)`;
        p.style.fontSize = Math.random() * 20 + 10 + 'px';
        p.style.zIndex = '2000';
        document.body.appendChild(p);

        setTimeout(() => {
            const x = (Math.random() - 0.5) * (speed === 'fast' ? 400 : 200);
            const y = -100 - Math.random() * (speed === 'fast' ? 300 : 150);
            const rot = (Math.random() - 0.5) * 360;
            p.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${speed === 'fast' ? 1.5 : 1})`;
            p.style.opacity = '0';
        }, 50);

        setTimeout(() => p.remove(), d);
    }
}

/* Game 2: Unsure Button Logic Update */
let unsureClicks = 0;
function resetGame2() {
    unsureClicks = 0;
    game2Completed = false;
    const btnYes = document.getElementById('btn-yes');
    // Reset styles
    btnYes.style.transform = 'none';
    btnYes.style.fontSize = ''; // Reset to CSS default
    btnYes.style.padding = '';

    document.getElementById('btn-unsure').style.display = 'inline-block';
    document.getElementById('game2-buttons').style.display = 'flex';
    document.getElementById('game2-message').textContent = "";
    document.getElementById('game2-message').style.fontSize = '18px';
    document.getElementById('game2-message').style.fontWeight = '';
}
function game2Unsure() {
    unsureClicks++;
    const btnYes = document.getElementById('btn-yes');
    const btnUnsure = document.getElementById('btn-unsure');
    const msg = document.getElementById('game2-message');

    // Grow using font-size to push layout instead of overlapping
    // Base size assumption ~16px. We grow significantly.
    const cap = Math.min(unsureClicks, 8);
    const newSize = 16 + (cap * 8);
    const newPadX = 20 + (cap * 4);
    const newPadY = 10 + (cap * 2);

    btnYes.style.fontSize = `${newSize}px`;
    btnYes.style.padding = `${newPadY}px ${newPadX}px`;

    if (unsureClicks === 1) msg.textContent = getTrans('games.g2.msg1');
    else if (unsureClicks < 6) msg.textContent = getTrans('games.g2.msg2');
    else {
        msg.textContent = getTrans('games.g2.msg3');
        if (unsureClicks >= 8) btnUnsure.style.display = 'none';
    }
}

function game2Yes() {
    game2Completed = true;
    const msg = document.getElementById('game2-message');
    msg.textContent = getTrans('games.g2.final');
    msg.style.fontSize = 'clamp(22px, 6vw, 32px)';
    msg.style.fontWeight = 'bold';

    document.getElementById('game2-buttons').style.display = 'none';

    createFloatingParticles(document.getElementById('game2-message'), '🎉', 20, 'fast');
    createFloatingParticles(document.getElementById('game2-message'), '🥰', 20, 'fast');
}

function showToast(text) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.position = 'fixed';
        container.style.bottom = '10%';
        container.style.left = '50%';
        container.style.transform = 'translateX(-50%)';
        container.style.zIndex = '3000';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.textContent = text;
    toast.style.background = 'rgba(255,255,255,0.95)';
    toast.style.color = '#333';
    toast.style.padding = '8px 16px';
    toast.style.marginTop = '8px';
    toast.style.borderRadius = '20px';
    toast.style.fontSize = '14px';
    toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
    toast.style.animation = 'float 0.5s ease-out';

    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

/* Game 4: RNG Message */
let game4Timer = null;
function resetGame4() {
    clearInterval(game4Timer); game4Timer = null;
    const display = document.getElementById('rng-display');
    display.textContent = '...';
    display.style.color = '';
}
function game4Spin() {
    if (game4Timer) return; // dönerken tekrar basmayı yok say
    const display = document.getElementById('rng-display');
    const msgs = getTrans('games.g4.messages');
    if (!Array.isArray(msgs) || !msgs.length) return;

    display.style.color = '';
    let count = 0, lastIdx = -1;
    game4Timer = setInterval(() => {
        let idx = Math.floor(Math.random() * msgs.length);
        if (msgs.length > 1 && idx === lastIdx) idx = (idx + 1) % msgs.length;
        lastIdx = idx;
        display.textContent = msgs[idx];
        count++;
        if (count > 15) {
            clearInterval(game4Timer); game4Timer = null;
            display.style.color = 'var(--primary)';
        }
    }, 100);
}

/* Game 5: Hack - UPDATED LOGIC */
function resetGame5() {
    const lock = document.getElementById('lock-icon');
    lock.textContent = '🔒❤️';
    lock.style.filter = 'grayscale(1)';
    const hint = document.getElementById('hack-hint');
    hint.textContent = getTrans('games.g5.hint');
    hint.style.color = '';
    const input = document.getElementById('hack-input');
    input.value = '';
    if (!input.dataset.bound) {
        input.dataset.bound = '1';
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') game5Check(); });
    }
}
function game5Check() {
    const input = document.getElementById('hack-input').value.toLowerCase().trim();
    const lock = document.getElementById('lock-icon');
    const hint = document.getElementById('hack-hint');

    // Acceptable colors: red, white in TR, EN, ID
    const accepted = [
        'red', 'white',             // EN
        'kırmızı', 'kirmizi', 'beyaz', 'kirmizi beyaz', 'kırmızı beyaz', // TR
        'merah', 'putih', 'merah putih', 'merah dan putih', 'red and white'  // ID
    ];
    const norm = input.replace(/İ/g, 'i').replace(/\s+/g, ' ');

    if (accepted.includes(norm)) {
        lock.style.filter = 'grayscale(0)';
        lock.textContent = '🔓💖';
        hint.textContent = getTrans('games.g5.success');
        hint.style.color = "var(--accent)";
    } else {
        hint.textContent = getTrans('games.g5.fail');
        hint.style.color = "var(--muted)";
    }
}

/* Game 6: Future Sim */
const SIM_BTN = 'type="button" style="font:inherit;color:inherit;display:block"';
function initGame6() {
    const container = document.getElementById('sim-content');
    container.innerHTML = `
    <p style="font-size:18px;">${getTrans('games.g6.step1')}</p>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(1)">${getTrans('games.g6.c1')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(2)">${getTrans('games.g6.c2')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(3)">${getTrans('games.g6.c3')}</button>
  `;
}

function game6Step() {
    const container = document.getElementById('sim-content');
    container.innerHTML = `
    <p style="font-size:18px;">${getTrans('games.g6.step2')}</p>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Finish()">${getTrans('games.g6.c4')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Finish()">${getTrans('games.g6.c5')}</button>
  `;
}

function game6Finish() {
    const container = document.getElementById('sim-content');
    container.innerHTML = `
    <h3 style="color:var(--primary); font-size:24px;">${getTrans('games.g6.finalTitle')}</h3>
    <p>${getTrans('games.g6.finalText')}</p>
    <button class="btn" type="button" style="margin-top:16px" onclick="initGame6()">${gtxt('again')}</button>
  `;
}

/* Game 7: Time */
function resetGame7() {
    document.getElementById('game7-options').style.display = 'flex';
    document.getElementById('game7-result').style.display = 'none';
}
function game7Choose(optIndex) {
    const result = document.getElementById('game7-result');
    const options = document.getElementById('game7-options');

    options.style.display = 'none';
    result.style.display = 'block';

    let text = "";
    if (optIndex === 1) text = getTrans('games.g7.result1');
    else if (optIndex === 2) text = getTrans('games.g7.result2');
    else text = getTrans('games.g7.result3');

    result.textContent = text;
    const again = document.createElement('div');
    again.style.marginTop = '16px';
    again.innerHTML = `<button class="btn" type="button" onclick="resetGame7()">${gtxt('again')}</button>`;
    result.appendChild(again);
}

/* Common UI Helper */
/* ───────── Ortak: kaybetmesiz, sonu mesajlı mini oyunlar ───────── */
const GENTLE_TXT = {
    tr: {
        g8: 'Kalbin doldu 💖', g8h: 'Sepeti kaydır, kalpleri ve çiçekleri topla.',
        g9: 'Kavuştuk! 😍', g9h: 'Zıplamak için dokun / Boşluk. Takılırsan sadece biraz yavaşlarsın.',
        g10: 'Kalbin gökyüzüne ulaştı ✨', g10h: 'Kalbi uçurmak için dokun. Çarparsan nazikçe geri sekersin.',
        again: 'Tekrar oyna', bumped: 'Hoop!'
    },
    id: {
        g8: 'Hatimu penuh 💖', g8h: 'Geser keranjang, tangkap hati dan bunga.',
        g9: 'Kita bertemu! 😍', g9h: 'Ketuk / Spasi untuk melompat. Kalau tersandung, kamu hanya melambat.',
        g10: 'Hatimu sampai ke langit ✨', g10h: 'Ketuk untuk terbang. Kalau menabrak, kamu memantul pelan.',
        again: 'Main lagi', bumped: 'Ups!'
    },
    en: {
        g8: 'Your heart is full 💖', g8h: 'Slide the basket, catch hearts and flowers.',
        g9: 'Together at last! 😍', g9h: 'Tap / Space to jump. If you trip, you only slow down.',
        g10: 'Your heart reached the sky ✨', g10h: 'Tap to flutter. If you bump, you just bounce softly.',
        again: 'Play again', bumped: 'Oops!'
    }
};
function gtxt(k) {
    const l = localStorage.getItem('lang') || 'id';
    return (GENTLE_TXT[l] || GENTLE_TXT.id)[k];
}

function drawHint(ctx, canvas, text) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvas.width / 2, canvas.height - 10);
    ctx.restore();
}

function drawFinish(ctx, canvas, title) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '18px sans-serif';
    ctx.fillText(gtxt('again'), canvas.width / 2, canvas.height / 2 + 30);
    ctx.font = '36px serif';
    ctx.fillText('🔄', canvas.width / 2, canvas.height / 2 + 80);
}

/* Game 8: Kalp Yakalama — kaçırılanlar sadece kaybolur, 12 tane toplayınca biter */
let game8Active = false;
let game8State = 'playing';
function initGame8() {
    game8Active = true;
    game8State = 'playing';
    const GOAL = 12;
    const canvas = document.getElementById('g8-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('g8-score');
    let caught = 0, items = [], last = 0, spawnT = 0;
    const basket = { x: canvas.width / 2 - 30, y: canvas.height - 50, w: 60, h: 24 };
    scoreEl.textContent = `0 / ${GOAL}`;

    const moveTo = (clientX) => {
        const rect = canvas.getBoundingClientRect();
        basket.x = Math.max(0, Math.min(canvas.width - basket.w, (clientX - rect.left) * (canvas.width / rect.width) - basket.w / 2));
    };
    canvas.onmousemove = (e) => { if (game8State === 'playing') moveTo(e.clientX); };
    canvas.ontouchmove = (e) => { if (game8State === 'playing') moveTo(e.touches[0].clientX); e.preventDefault(); };
    canvas.onclick = () => { if (game8State === 'done') initGame8(); };

    function loop(ts) {
        if (!game8Active) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (game8State === 'done') { drawFinish(ctx, canvas, gtxt('g8')); return; }

        spawnT -= dt;
        if (spawnT <= 0) {
            items.push({ x: 15 + Math.random() * (canvas.width - 40), y: -20, v: 70 + Math.random() * 50, c: Math.random() > 0.4 ? '❤️' : '🌸' });
            spawnT = 0.8;
        }

        ctx.textAlign = 'center';
        ctx.font = '26px serif';
        items = items.filter((p) => {
            p.y += p.v * dt;
            ctx.globalAlpha = p.y > canvas.height - 20 ? Math.max(0, (canvas.height - p.y) / 20) : 1;
            ctx.fillText(p.c, p.x, p.y);
            ctx.globalAlpha = 1;
            if (p.y > basket.y && p.y < basket.y + basket.h + 10 && p.x > basket.x - 8 && p.x < basket.x + basket.w + 8) {
                caught++;
                scoreEl.textContent = `${caught} / ${GOAL}`;
                return false;
            }
            return p.y < canvas.height;
        });

        ctx.font = '38px serif';
        ctx.fillText('🧺', basket.x + basket.w / 2, basket.y + 28);

        // dolan kalp
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(40, 12, canvas.width - 80, 8);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(40, 12, (canvas.width - 80) * (caught / GOAL), 8);
        drawHint(ctx, canvas, gtxt('g8h'));

        if (caught >= GOAL) game8State = 'done';
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}

/* Game 9: Aşk Yolu — takılırsan yavaşlarsın, mesafeyi bitirince kavuşursun */
let game9Active = false;
let game9State = 'playing';
function initGame9() {
    game9Active = true;
    game9State = 'playing';
    const canvas = document.getElementById('g9-canvas');
    const ctx = canvas.getContext('2d');
    const targetDistance = 10421;
    const GROUND = 150;
    const player = { x: 60, y: GROUND, dy: 0 };
    let obstacles = [], parts = [], dist = 0, speed = 1, slowT = 0, spawnD = 260, last = 0, bumpMsg = 0;

    const jump = () => {
        if (game9State === 'done') return initGame9();
        if (player.y >= GROUND) { player.dy = -8; for (let i = 0; i < 3; i++) parts.push({ x: player.x, y: player.y, vx: Math.random() - 0.5, vy: -Math.random() * 2, life: 1 }); }
    };
    window.onkeydown = (e) => { if (e.code === 'Space' && currentGameId === 9) { e.preventDefault(); jump(); } };
    canvas.onclick = jump;

    function loop(ts) {
        if (!game9Active) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000) * 60; last = ts;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (game9State === 'done') { drawFinish(ctx, canvas, gtxt('g9')); return; }

        const v = slowT > 0 ? 0.45 : 1; slowT = Math.max(0, slowT - dt);
        dist += 2.3 * v * dt;
        const progress = Math.min(dist / 3600, 1);
        const km = Math.floor(progress * targetDistance);

        ctx.textAlign = 'left'; ctx.font = '16px serif';
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        const b1 = -(dist * 0.5) % canvas.width, b2 = -(dist * 1.5) % canvas.width;
        ctx.fillText('🏙️      🕌      🏙️      🌉', b1, 100); ctx.fillText('🏙️      🕌      🏙️      🌉', b1 + canvas.width, 100);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillText('☁️    🌴    ☁️    🌊', b2, 140); ctx.fillText('☁️    🌴    ☁️    🌊', b2 + canvas.width, 140);

        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(50, 10, canvas.width - 100, 10);
        ctx.fillStyle = '#fb7185'; ctx.fillRect(50, 10, (canvas.width - 100) * progress, 10);
        ctx.fillStyle = 'white'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`İstanbul ✈️ Makassar: ${km.toLocaleString()} km`, canvas.width / 2, 36);

        parts = parts.filter((p) => { p.x += p.vx; p.y += p.vy; p.life -= 0.02; ctx.globalAlpha = Math.max(0, p.life); ctx.font = '14px serif'; ctx.fillText('❤️', p.x, p.y); ctx.globalAlpha = 1; return p.life > 0; });

        player.dy += 0.4 * dt; player.y += player.dy * dt;
        if (player.y > GROUND) { player.y = GROUND; player.dy = 0; }
        ctx.globalAlpha = slowT > 0 && Math.floor(ts / 80) % 2 ? 0.4 : 1;
        ctx.font = '30px serif'; ctx.fillText('🏃‍♀️', player.x, player.y);
        ctx.globalAlpha = 1;

        spawnD -= 2.3 * v * dt;
        if (spawnD <= 0) { obstacles.push({ x: canvas.width + 20, c: Math.random() > 0.5 ? '🌵' : '🧱', hit: false }); spawnD = 200 + Math.random() * 120; }
        obstacles = obstacles.filter((o) => {
            o.x -= 4 * v * dt;
            ctx.font = '28px serif'; ctx.fillText(o.c, o.x, GROUND + 5);
            if (!o.hit && Math.abs(player.x - o.x) < 22 && player.y > GROUND - 24) { o.hit = true; slowT = 40; bumpMsg = 40; }
            return o.x > -40;
        });
        if (bumpMsg > 0) { bumpMsg -= dt; ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#fda4af'; ctx.fillText(gtxt('bumped'), player.x + 10, GROUND - 40); }
        drawHint(ctx, canvas, gtxt('g9h'));

        if (progress >= 1) game9State = 'done';
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}

/* Game 10: Flappy Heart — çarparsan yumuşakça geri sekersin, 12 geçit geçince biter */
let game10Active = false;
let game10State = 'playing';
function initGame10() {
    game10Active = true;
    game10State = 'playing';
    const GOAL = 12;
    const canvas = document.getElementById('g10-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('g10-score');
    let passed = 0, pipes = [], bg = 0, last = 0, bump = 0;
    const heart = { x: 70, y: 250, v: 0 };
    scoreEl.textContent = `0 / ${GOAL}`;

    canvas.onclick = () => { if (game10State === 'done') initGame10(); else heart.v = -4.2; };
    canvas.ontouchstart = (e) => { e.preventDefault(); canvas.onclick(); };

    function loop(ts) {
        if (!game10Active) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000) * 60; last = ts;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (game10State === 'done') { drawFinish(ctx, canvas, gtxt('g10')); return; }

        bg -= 0.5 * dt;
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.font = '40px serif'; ctx.textAlign = 'left';
        for (let i = 0; i < 5; i++) { ctx.fillText('☁️', (bg % 200) + i * 200, 100); ctx.fillText('☁️', (bg * 1.5 % 300) + i * 300, 300); }

        heart.v += 0.18 * dt; heart.y += heart.v * dt;
        if (heart.y > canvas.height - 20) { heart.y = canvas.height - 20; heart.v = -3; bump = 20; }
        if (heart.y < 20) { heart.y = 20; heart.v = 1; }

        if (!pipes.length || pipes[pipes.length - 1].x < 200) {
            const gap = 190, top = 50 + Math.random() * (canvas.height - gap - 100);
            pipes.push({ x: canvas.width + 10, top, bottom: top + gap, passed: false });
        }
        pipes = pipes.filter((p) => {
            p.x -= 1.8 * dt;
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.beginPath(); ctx.roundRect(p.x, 0, 45, p.top, [0, 0, 10, 10]); ctx.fill();
            ctx.beginPath(); ctx.roundRect(p.x, p.bottom, 45, canvas.height - p.bottom, [10, 10, 0, 0]); ctx.fill();
            if (p.x < heart.x + 14 && p.x + 45 > heart.x - 14) {
                if (heart.y - 14 < p.top) { heart.y = p.top + 14; heart.v = 2; bump = 20; }
                else if (heart.y + 14 > p.bottom) { heart.y = p.bottom - 14; heart.v = -3.5; bump = 20; }
            }
            if (!p.passed && p.x + 45 < heart.x) { p.passed = true; passed++; scoreEl.textContent = `${passed} / ${GOAL}`; }
            return p.x > -60;
        });

        bump = Math.max(0, bump - dt);
        ctx.font = '30px serif'; ctx.textAlign = 'center';
        ctx.globalAlpha = bump > 0 && Math.floor(ts / 80) % 2 ? 0.45 : 1;
        ctx.fillText('❤️', heart.x, heart.y + 10);
        ctx.globalAlpha = 1;
        drawHint(ctx, canvas, gtxt('g10h'));

        if (passed >= GOAL) game10State = 'done';
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}
