/* Modal Logic */
let currentGameId = 0;
let game2Completed = false;

let game2CloseTries = 0;
let lastFocusEl = null;

function openGame(id) {
    lastFocusEl = document.activeElement;
    currentGameId = id;
    document.dispatchEvent(new CustomEvent('minimodal', { detail: true }));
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
    if (lastFocusEl && lastFocusEl.focus) { try { lastFocusEl.focus(); } catch (e) { /* sessiz */ } }
    document.dispatchEvent(new CustomEvent('minimodal', { detail: false }));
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
    if (key === 'opt1') createFloatingParticles(heart, 'h', 6, 'slow');
    else if (key === 'opt2') {
        createFloatingParticles(heart, 'h', 17, 'medium');
    } else if (key === 'opt3') {
        createFloatingParticles(heart, 'h', 40, 'fast');
    }

    heart.style.transform = `scale(${heartScale})`;
}

function createFloatingParticles(element, char, count = 8, speed = 'medium') {
    const rect = element.getBoundingClientRect();
    const durationMap = { slow: 2000, medium: 1200, fast: 800 };
    const d = durationMap[speed];

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.textContent = '\u2665';
        p.style.color = ['#ff6f7d', '#ffab76', '#ffd2a8', '#f3e9dc'][i % 4];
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

    createFloatingParticles(document.getElementById('game2-message'), 'h', 40, 'fast');
}

function showToast(text) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.setAttribute('role', 'status');
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.textContent = text;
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
    document.getElementById('lock-icon').classList.remove('open');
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
        lock.classList.add('open');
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
    <p class="sim-q">${getTrans('games.g6.step1')}</p>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(1)">${getTrans('games.g6.c1')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(2)">${getTrans('games.g6.c2')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Step(3)">${getTrans('games.g6.c3')}</button>
  `;
}

function game6Step() {
    const container = document.getElementById('sim-content');
    container.innerHTML = `
    <p class="sim-q">${getTrans('games.g6.step2')}</p>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Finish()">${getTrans('games.g6.c4')}</button>
    <button class="sim-choice" ${SIM_BTN} onclick="game6Finish()">${getTrans('games.g6.c5')}</button>
  `;
}

function game6Finish() {
    const container = document.getElementById('sim-content');
    container.innerHTML = `
    <h3 class="sim-final">${getTrans('games.g6.finalTitle')}</h3>
    <p>${getTrans('games.g6.finalText')}</p>
    <button class="btn" type="button" onclick="initGame6()">${gtxt('again')}</button>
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
    again.className = 'again';
    again.innerHTML = `<button class="btn" type="button" onclick="resetGame7()">${gtxt('again')}</button>`;
    result.appendChild(again);
}

const AGAIN_TXT = { tr: 'Tekrar oyna', id: 'Main lagi', en: 'Play again' };
function gtxt() {
    let l = 'id';
    try { l = localStorage.getItem('lang') || 'id'; } catch (e) { /* sessiz */ }
    return AGAIN_TXT[l] || AGAIN_TXT.id;
}
