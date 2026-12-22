/* "Pertemuan Pertama": one imagined day, from the arrivals hall to the sunset. */
(function () {
  'use strict';

  const { ART, person, r, c, p, s } = window.TB_ART;
  const lang = ['tr', 'id', 'en'].includes(localStorage.getItem('lang')) ? localStorage.getItem('lang') : 'id';
  const params = new URLSearchParams(location.search);
  const demo = params.has('demo') || params.has('scene');
  const $ = id => document.getElementById(id);
  const svg = $('bl-svg');

  const TEXT = {
    tr: {
      title: 'İlk Buluşma', back: '← Oyunlar', next: 'Devam →',
      names: ['Havalimanı', 'Vapur', 'İlk çay', 'Galata', 'Gün batımı'],
      find: 'O indi! Kalabalıkta bul: pembe kazak, saçında beyaz melati.', notHer: ['O değil…', 'Pardon, yanlış kişi!', 'Yakın ama değil.', 'Saçında melati yok.'],
      hugHint: 'Basılı tut: sarıl.', hugged: 'Ekrandan sarılmaktan çok daha güzelmiş.',
      gulls: n => `Havaya dokun, martılara simit at. ${n}/6`, gullsDone: 'Martılar seni sevdi. Ben zaten seviyordum.',
      pour: who => `Basılı tut, çay doldur; altın çizgiler arasında bırak. ${who}`, mine: '(benim bardağım)', hers: '(senin bardağın)', little: 'Biraz daha!', spilt: 'Taştı! Heyecandan elim titredi. Baştan.', perfect: 'Tavşan kanı!',
      snack: 'Yanına ne alalım?', snacks: [['Baklava', 'Manis sekali! Bunu her gün isterim.'], ['Balık ekmek', 'Boğaz kenarında balık. Makassar’ınkiyle yarışır.'], ['Lokum', 'Yumuşacık. Bir kutu da anneme götürelim.']],
      photo: 'Çerçeveyi sürükleyip ikimizi ortala, sonra çek.', shoot: '📸 Çek', off: 'Az daha ortala.', shot: 'İlk fotoğrafımız. Sonunda aynı karede.',
      hands: 'Elimi sürükle, elini tut.', held: 'Bırakmıyorum.',
      h: 'O gün', body: 'Henüz tarihini bilmiyoruz.\nAma o kalabalıkta seni hemen bulacağımı biliyorum.\nBu gün, bir gün gerçek olacak.', again: 'Baştan yaşa', move: 'Sonra: Yeni Evimiz →'
    },
    id: {
      title: 'Pertemuan Pertama', back: '← Game', next: 'Lanjut →',
      names: ['Bandara', 'Kapal feri', 'Teh pertama', 'Galata', 'Senja'],
      find: 'Kamu sudah mendarat! Cari di keramaian: sweter merah muda, melati putih di rambut.', notHer: ['Bukan dia…', 'Maaf, salah orang!', 'Hampir, tapi bukan.', 'Tidak ada melati di rambutnya.'],
      hugHint: 'Tekan dan tahan: peluk.', hugged: 'Jauh lebih indah daripada memeluk lewat layar.',
      gulls: n => `Sentuh udara, lempar simit ke burung camar. ${n}/6`, gullsDone: 'Camarnya suka kamu. Aku sih sudah dari dulu.',
      pour: who => `Tekan dan tahan untuk menuang; lepas di antara garis emas. ${who}`, mine: '(gelasku)', hers: '(gelasmu)', little: 'Sedikit lagi!', spilt: 'Tumpah! Tanganku gemetar. Ulangi.', perfect: 'Warnanya pas!',
      snack: 'Mau ditemani apa?', snacks: [['Baklava', 'Manis sekali! Aku mau ini tiap hari.'], ['Roti ikan', 'Ikan di tepi Bosporus. Saingan ikan Makassar.'], ['Lokum', 'Lembut sekali. Bawa satu kotak untuk ibu.']],
      photo: 'Seret bingkainya sampai kita di tengah, lalu jepret.', shoot: '📸 Jepret', off: 'Geser sedikit lagi.', shot: 'Foto pertama kita. Akhirnya satu bingkai.',
      hands: 'Seret tanganku, genggam tanganmu.', held: 'Tidak akan kulepas.',
      h: 'Hari itu', body: 'Kita belum tahu tanggalnya.\nTapi aku tahu di keramaian itu aku akan langsung menemukanmu.\nSuatu hari, hari ini jadi nyata.', again: 'Ulangi harinya', move: 'Lalu: Rumah Baru Kita →'
    },
    en: {
      title: 'The First Meeting', back: '← Games', next: 'Continue →',
      names: ['Airport', 'Ferry', 'First tea', 'Galata', 'Sunset'],
      find: 'You’ve landed! Find her in the crowd: pink sweater, white jasmine in her hair.', notHer: ['Not her…', 'Sorry, wrong person!', 'Close, but no.', 'No jasmine in her hair.'],
      hugHint: 'Press and hold to hug.', hugged: 'So much better than hugging through a screen.',
      gulls: n => `Tap the air to toss simit to the gulls. ${n}/6`, gullsDone: 'The gulls like you. I already did.',
      pour: who => `Hold to pour; let go between the gold lines. ${who}`, mine: '(my glass)', hers: '(your glass)', little: 'A bit more!', spilt: 'Spilled! My hands were shaking. Again.', perfect: 'Perfect colour!',
      snack: 'What shall we have with it?', snacks: [['Baklava', 'So sweet! I want this every day.'], ['Fish sandwich', 'Fish by the Bosphorus. A rival for Makassar.'], ['Lokum', 'So soft. Let’s take a box to mum.']],
      photo: 'Drag the frame to centre us, then shoot.', shoot: '📸 Shoot', off: 'Centre it a bit more.', shot: 'Our first photo. In one frame at last.',
      hands: 'Drag my hand to yours.', held: 'Not letting go.',
      h: 'That day', body: 'We don’t know the date yet.\nBut I know I’ll find you in that crowd right away.\nOne day this will be real.', again: 'Live it again', move: 'Next: Our New Home →'
    }
  }[lang];

  /* ---------- state ---------- */
  let store = { v: 1, scene: 0, photos: [], sound: true };
  if (!demo) {
    try {
      const saved = JSON.parse(localStorage.getItem('bulisma_save'));
      if (saved && saved.v === 1) store = saved;
    } catch (_) { /* broken save: start over */ }
  }
  const save = () => { if (!demo) try { localStorage.setItem('bulisma_save', JSON.stringify(store)); } catch (_) { /* storage full or blocked */ } };

  let ac;
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(t => document.addEventListener(t, () => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (_) { /* no audio */ }
  }, true));
  function tone(freq, dur = .12, type = 'sine', vol = .06, delay = 0) {
    if (!store.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    } catch (_) { /* no audio */ }
  }
  const chime = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .4, 'sine', .05, i * .1));

  /* ---------- helpers ---------- */
  const g = (inner, x, y, k = 1, attrs = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${attrs}>${inner}</g>`;
  const text = (x, y, str, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${str}</text>`;
  const sky = (id, top, bottom, h = 760) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` + r(0, 0, 600, h, `url(#${id})`);
  const jasmine = (x, y) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 7}" rx="4.5" ry="8" fill="#fff" transform="rotate(${a} ${x} ${y})"/>`).join('') + c(x, y, 3.5, '#f4c430');
  const her = () => person('her') + jasmine(20, -126);
  const him = () => person('him');
  const heart = (x, y, k, o = 1) => g(p('M0 10C-22-6-14-28 0-14 14-28 22-6 0 10Z', '#ff6f7d'), x, y, k, `opacity="${o}"`);
  const skyline = (y, col) => g(p('M0 0H40V-40h40v-18q34-46 68 0v18h40V0h60V-30h40V0H600V60H0Z', col) + [52, 188].map(x => r(x, -120, 8, 120, col) + p(`M${x} -120l4-24 4 24z`, col)).join('') + r(410, -110, 46, 110, col) + p('M402-108L433-168L464-108Z', col), 0, y);

  const point = ev => {
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: q.x, y: q.y };
  };

  let run = 0; // bumped on every scene change so old loops and timers die
  let scene = 0;
  const after = (ms, fn) => { const mine = run; setTimeout(() => { if (mine === run) fn(); }, ms); };
  const loop = fn => {
    const mine = run;
    let last = performance.now();
    (function frame(now) {
      if (mine !== run) return;
      const dt = Math.min(.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (fn(dt, now / 1000) !== false) requestAnimationFrame(frame);
    })(last);
  };
  const on = (type, fn) => { svg['on' + type] = fn; };

  function hint(t) { $('bl-hint').textContent = t; }
  function say(t) {
    const el = $('bl-say');
    el.hidden = !t; el.textContent = t || '';
  }
  function buttons(list) {
    const box = $('bl-actions');
    box.innerHTML = '';
    list.forEach(([label, fn]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.onclick = fn;
      box.appendChild(b);
    });
  }

  /* scene finished: keep a picture of the moment, offer to go on */
  function finish(line, picture) {
    on('pointerdown', null); on('pointermove', null); on('pointerup', null); on('pointercancel', null);
    store.photos[scene] = picture || svg.innerHTML;
    store.scene = scene + 1;
    save(); chime(); say(line);
    buttons([[TEXT.next, () => go(scene + 1)]]);
  }

  /* ---------- 1. airport ---------- */
  function airport() {
    const shirts = ['#4a78b8', '#3f7d55', '#8a5a3c', '#6c4a86', '#b87333', '#2f3e66', '#ff8f9c', '#c9ced8'];
    const hair = ['#2b1a14', '#6b4226', '#111018', '#a5612f'];
    const skins = ['#e2aa80', '#c98a62', '#f0c9a4', '#a86f4c'];
    const stranger = i => r(-13, -40, 11, 40, '#2f3150', 4) + r(2, -40, 11, 40, '#2f3150', 4) +
      p('M-24-36Q-24-82 0-82T24-36Z', shirts[i % shirts.length]) + c(0, -100, 23, skins[(i * 3) % 4]) +
      p(i % 3 ? 'M-24-102Q-26-130 0-128T24-102Q4-114-24-102Z' : 'M-27-84Q-34-132 0-128T27-84L20-108Q0-118-20-108Z', hair[(i * 5) % 4]) +
      c(-8, -99, 2.6, '#231611') + c(8, -99, 2.6, '#231611') + (i % 4 === 1 ? r(16, -30, 24, 30, '#8a2f42', 4) : '');

    const crowd = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const i = row * 7 + col;
        crowd.push({ i, x: col * 98 + (row % 2) * 44 + (i % 3) * 7, y: 370 + row * 112, v: (row % 2 ? 1 : -1) * (14 + row * 4), her: false });
      }
    }
    crowd[16].her = true;

    const back = sky('bl-a', '#3a4a7c', '#e9b7a2', 300) + r(0, 300, 600, 460, '#cfc3d6') +
      [0, 150, 300, 450].map(x => r(x, 0, 8, 300, '#efe6f0')).join('') + r(0, 292, 600, 12, '#efe6f0') +
      g(p('M-40 0l52-6 22-30 12 2-10 30 34 2 10-16 8 2-6 22 6 22-8 2-10-16-34 2 10 30-12 2-22-30-52-6z', '#fff'), 450, 80, .9) +
      r(120, 130, 360, 92, '#1b1f38', 12) + text(300, 165, 'İSTANBUL HAVALİMANI', 22, '#fff', 'font-weight="800"') + text(300, 203, 'MAKASSAR UPG ✓', 24, '#7dffa6', 'font-weight="800"');

    svg.innerHTML = back + '<g id="bl-crowd">' + crowd.map(o => g(o.her ? her() : stranger(o.i), o.x, o.y, .9, `data-i="${o.i}"`)).join('') + '</g>';
    hint(TEXT.find);
    const nodes = [...svg.querySelectorAll('[data-i]')];
    let found = false, miss = 0;
    loop(dt => {
      if (found) return false;
      crowd.forEach((o, n) => {
        o.x += o.v * dt;
        if (o.x < -50) o.x += 700;
        if (o.x > 650) o.x -= 700;
        nodes[n].setAttribute('transform', `translate(${o.x} ${o.y}) scale(.9)`);
      });
    });
    on('pointerdown', ev => {
      const hit = ev.target.closest && ev.target.closest('[data-i]');
      if (!hit) return;
      if (crowd[+hit.dataset.i].her) { found = true; chime(); hug(back); }
      else { say(TEXT.notHer[miss++ % TEXT.notHer.length]); tone(200, .15, 'triangle'); }
    });
  }

  function hug(back) {
    run++;
    say('');
    hint(TEXT.hugHint);
    let t = 0, holding = false, beat = 0;
    const draw = () => {
      const gap = 110 - 72 * t;
      let out = back + g(him(), 300 - gap, 690, 2.1) + g(her(), 300 + gap, 690, 2.1);
      if (t > .7) out += s(`M${300 - gap + 40} 560Q300 612 ${300 + gap + 34} 556`, '#4a78b8', 24) + s(`M${300 + gap - 40} 590Q300 636 ${300 - gap - 34} 584`, '#ff8f9c', 24);
      for (let i = 0; i < Math.floor(t * 9); i++) out += heart(110 + (i * 137) % 390, 260 + (i * 61) % 130, .8 + (i % 3) * .3);
      svg.innerHTML = out;
    };
    draw();
    on('pointerdown', () => { holding = true; });
    on('pointerup', () => { holding = false; });
    on('pointercancel', () => { holding = false; });
    loop(dt => {
      const before = t;
      t = Math.max(0, Math.min(1, t + (holding ? dt / 2.6 : -dt / 5)));
      if (t !== before) draw();
      beat += dt;
      if (holding && beat > .6) { beat = 0; tone(110, .18, 'sine', .12); tone(90, .2, 'sine', .1, .18); }
      if (t >= 1) { finish(TEXT.hugged); return false; }
    });
  }

  /* ---------- 2. ferry ---------- */
  function ferry() {
    const back = sky('bl-f', '#86c1ea', '#fbd9b4', 430) + skyline(372, '#6d6390') + r(0, 430, 600, 330, '#4f8fb8') +
      [0, 1, 2, 3, 4, 5].map(i => s(`M${(i * 131) % 520} ${452 + i * 22}h70`, '#e8f6ff', 3)).join('');
    let rail = r(0, 690, 600, 70, '#a9764f') + r(0, 596, 600, 12, '#fbf1e2', 5);
    for (let x = 14; x < 600; x += 54) rail += r(x, 606, 7, 86, '#fbf1e2');
    const couple = g(her(), 235, 708, 1.15) + g(him(), 340, 708, 1.15);
    const simit = c(0, 0, 17, 'none', 'stroke="#c4762f" stroke-width="11"') + [0, 60, 130, 200, 290].map(a => c(17 * Math.cos(a), 17 * Math.sin(a), 2, '#fbe7c0')).join('');
    const gullArt = flap => p(`M0 0Q-24 ${-22 * flap} -52 ${-6 * flap}Q-26 ${-4 * flap} -8 8ZM0 0Q24 ${-22 * flap} 52 ${-6 * flap}Q26 ${-4 * flap} 8 8Z`, '#fff', 'stroke="#8d93a8" stroke-width="2"') + `<ellipse rx="17" ry="11" cy="5" fill="#fff"/>` + c(13, 0, 8, '#fff') + p('M19-1l14 4-14 4z', '#f4a21c') + c(15, -2, 2, '#222');
    const gulls = [0, 1, 2, 3].map(i => ({ x: i * 180, y: 130 + i * 70, v: 70 + i * 16, ph: i * 1.7, happy: 0 }));
    let bits = [], caught = 0, clock = 0, done = false;
    hint(TEXT.gulls(0));
    const draw = () => {
      let out = back;
      gulls.forEach(gl => {
        out += g(gullArt(Math.sin(clock * 7 + gl.ph)), gl.x, gl.y, 1.1);
        if (gl.happy > 0) out += heart(gl.x, gl.y - 38, .8, Math.min(1, gl.happy));
      });
      out += rail + couple + g(simit, 288, 622, 1);
      bits.forEach(b => { out += g(c(0, 0, 9, '#d08a3c', 'stroke="#fbe7c0" stroke-width="3"'), b.x, b.y); });
      svg.innerHTML = out;
    };
    on('pointerdown', ev => {
      const at = point(ev);
      if (done || at.y > 590 || bits.length > 3) return;
      bits.push({ x: 288, y: 622, fx: 288, fy: 622, tx: at.x, ty: at.y, t: 0 });
      tone(420, .08, 'triangle');
    });
    loop(dt => {
      clock += dt;
      gulls.forEach(gl => {
        gl.x += gl.v * dt;
        if (gl.x > 660) gl.x = -60;
        gl.y += Math.sin(clock * 1.6 + gl.ph) * 26 * dt;
        gl.happy -= dt;
      });
      bits = bits.filter(b => {
        b.t += dt;
        const k = Math.min(1, b.t / .5);
        b.x = b.fx + (b.tx - b.fx) * k;
        b.y = k < 1 ? b.fy + (b.ty - b.fy) * k - Math.sin(k * Math.PI) * 40 : b.y + 220 * dt;
        const eater = k > .6 && gulls.find(gl => Math.hypot(gl.x - b.x, gl.y - b.y) < 70);
        if (eater) {
          eater.happy = 1.4; caught++;
          tone(880, .12); tone(1180, .14, 'sine', .05, .08);
          hint(TEXT.gulls(Math.min(6, caught)));
          return false;
        }
        return b.y < 600 || k < 1;
      });
      draw();
      if (caught >= 6 && !done) { done = true; bits = []; draw(); finish(TEXT.gullsDone); return false; }
    });
    draw();
  }

  /* ---------- 3. tea ---------- */
  function tea() {
    const glasses = [{ x: 210, fill: 0, ok: false }, { x: 390, fill: 0, ok: false }];
    let active = 0, pouring = false;
    const back = sky('bl-t', '#7a3f62', '#e0946a') + skyline(360, '#55335a') +
      r(0, 0, 600, 52, '#3f6f6a') + [0, 1, 2, 3, 4, 5, 6].map(i => c(i * 100, 52, 36, '#3f6f6a')).join('');
    const shape = 'M-46-150Q-12-92-40-24Q-44 0-22 0H22Q44 0 40-24Q12-92 46-150Z';
    const glass = (gl, i) => {
      const h = gl.fill * 150;
      return g(`<ellipse cy="4" rx="78" ry="15" fill="#fbf1e2"/><ellipse cy="4" rx="56" ry="9" fill="#d9566a"/>` +
        `<clipPath id="bl-glass${i}"><path d="${shape}"/></clipPath><g clip-path="url(#bl-glass${i})">` + r(-50, -h, 100, h, '#a8321f') + '</g>' +
        `<path d="${shape}" fill="#ffffff33" stroke="#fff" stroke-width="4"/>` + s('M-44-132h16M28-132h16M-36-112h14M22-112h14', '#ffd36e', 4), gl.x, 620);
    };
    const draw = () => {
      const gl = glasses[active];
      let out = back + g(person('her', true) + jasmine(20, -108), 90, 466, 1.15) + g(person('him', true), 510, 466, 1.15) +
        r(0, 420, 600, 340, '#8a5a3c') + r(0, 420, 600, 18, '#a9764f') + glass(glasses[0], 0) + glass(glasses[1], 1);
      if (gl && !gl.ok) {
        const tilt = pouring ? 30 : 0;
        if (pouring) out += s(`M${gl.x + 6} 330Q${gl.x - 2} 400 ${gl.x} ${620 - Math.max(8, gl.fill * 150)}`, '#b8432f', 9);
        // mirrored so the spout faces the glass
        out += `<g transform="translate(${gl.x + 92} 366) scale(-1.6 1.6) rotate(${tilt} 0 -40)">${ART.teapot}</g>`;
      }
      svg.innerHTML = out;
    };
    const ask = () => hint(TEXT.pour(active ? TEXT.hers : TEXT.mine));
    const stop = () => {
      if (!pouring) return;
      pouring = false;
      const gl = glasses[active];
      if (gl.fill >= .68 && gl.fill <= .9) {
        gl.ok = true; say(TEXT.perfect); tone(784, .2); tone(1047, .25, 'sine', .05, .1);
        active++;
        if (active === 2) { pouring = false; draw(); chooseSnack(); }
        else ask();
      } else if (gl.fill < .68) say(TEXT.little);
      draw();
    };
    const chooseSnack = () => {
      on('pointerdown', null);
      hint(TEXT.snack);
      buttons(TEXT.snacks.map(([name, reaction], i) => [name, () => {
        const picture = svg.innerHTML + text(300, 700, ['🍯', '🥪', '🍬'][i], 64, '#fff');
        svg.innerHTML = picture;
        finish(reaction, picture);
      }]));
    };
    on('pointerdown', () => { if (active < 2) { pouring = true; say(''); } });
    on('pointerup', stop);
    on('pointercancel', stop);
    let drip = 0;
    loop(dt => {
      if (!pouring) return;
      const gl = glasses[active];
      gl.fill += dt * .34;
      drip += dt;
      if (drip > .09) { drip = 0; tone(300 + gl.fill * 700 + Math.random() * 60, .05, 'triangle', .025); }
      if (gl.fill >= 1) { pouring = false; gl.fill = 0; say(TEXT.spilt); tone(160, .3, 'sawtooth', .04); }
      draw();
    });
    ask(); draw();
  }

  /* ---------- 4. Galata photo ---------- */
  function galata() {
    const W = 300, H = 250;
    const target = { x: 372, y: 566 };
    const frame = { x: 160, y: 250 };
    let grab = null, pigeon = -60, done = false;
    const house = (x, w, h, col) => r(x, 640 - h, w, h, col, 4) + [0, 1, 2].map(i => r(x + 14, 660 - h + i * 46, 18, 26, '#fbe7c0', 3) + r(x + w - 32, 660 - h + i * 46, 18, 26, '#fbe7c0', 3)).join('');
    const tower = r(232, 250, 136, 390, '#b9a58f') + r(222, 236, 156, 22, '#8a7462', 4) + r(240, 176, 120, 62, '#c9b6a0') +
      [0, 1, 2, 3, 4].map(i => p(`M${250 + i * 22} 232v-30a8 10 0 0 1 16 0v30z`, '#3b2b45')).join('') + p('M228 178L300 62L372 178Z', '#5b6b86') + s('M300 62V34', '#5b6b86', 6) +
      [0, 1, 2, 3].map(i => r(270, 300 + i * 76, 20, 34, '#3b2b45', 10) + r(318, 336 + i * 76, 20, 34, '#3b2b45', 10)).join('');
    const back = sky('bl-g', '#8fc4ea', '#f7cfae') + c(500, 120, 40, '#ffe39a') + tower + house(0, 120, 300, '#c4673f') + house(116, 112, 230, '#2f8f8a') + house(372, 108, 260, '#d9a15a') + house(478, 122, 320, '#7a5ea8') +
      r(0, 640, 600, 120, '#8d7b88') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => s(`M${i * 90 - 30} 640l-30 120`, '#00000022', 3)).join('');
    const couple = g(her(), target.x - 38, 646, 1.05) + g(him(), target.x + 40, 646, 1.05);
    const bird = `<ellipse rx="22" ry="15" cy="-16" fill="#8d93a8"/>` + c(17, -32, 10, '#6d7390') + p('M26-33l12 4-12 3z', '#f4a21c') + c(19, -34, 2, '#111') + s('M-4-2v8M8-2v8', '#d9566a', 3);
    const aimed = () => Math.hypot(frame.x + W / 2 - target.x, frame.y + H / 2 - target.y) < 60;
    const scenery = () => back + couple + g(bird, pigeon, 680);
    const draw = () => {
      const col = aimed() ? '#7dffa6' : '#fff';
      svg.innerHTML = scenery() +
        p(`M0 0H600V760H0ZM${frame.x} ${frame.y}v${H}h${W}v${-H}z`, '#000', 'fill-opacity=".38" fill-rule="evenodd"') +
        r(frame.x, frame.y, W, H, 'none', 14, `stroke="${col}" stroke-width="5"`) +
        s(`M${frame.x + W / 2 - 16} ${frame.y + H / 2}h32M${frame.x + W / 2} ${frame.y + H / 2 - 16}v32`, col, 3);
    };
    const move = at => {
      frame.x = Math.max(0, Math.min(600 - W, at.x - grab.dx));
      frame.y = Math.max(0, Math.min(760 - H, at.y - grab.dy));
      draw();
    };
    hint(TEXT.photo);
    on('pointerdown', ev => {
      const at = point(ev);
      const inside = at.x > frame.x && at.x < frame.x + W && at.y > frame.y && at.y < frame.y + H;
      grab = inside ? { dx: at.x - frame.x, dy: at.y - frame.y } : { dx: W / 2, dy: H / 2 };
      try { svg.setPointerCapture(ev.pointerId); } catch (_) { /* synthetic event */ }
      move(at);
    });
    on('pointermove', ev => { if (grab) move(point(ev)); });
    on('pointerup', () => { grab = null; });
    on('pointercancel', () => { grab = null; });
    buttons([[TEXT.shoot, () => {
      if (!aimed()) { say(TEXT.off); return; }
      done = true;
      tone(1400, .05, 'square', .05); tone(900, .08, 'square', .05, .07);
      const picture = `<svg x="0" y="0" width="600" height="760" viewBox="${frame.x} ${frame.y} ${W} ${H}" preserveAspectRatio="xMidYMid slice">${scenery()}</svg>`;
      svg.innerHTML = r(0, 0, 600, 760, '#fff');
      buttons([]);
      after(180, () => { svg.innerHTML = picture; finish(TEXT.shot, picture); });
    }]]);
    loop(dt => {
      if (done) return false;
      if (pigeon < 210) { pigeon += 60 * dt; draw(); }
    });
    draw();
  }

  /* ---------- 5. sunset ---------- */
  function sunset() {
    const herHand = { x: 374, y: 566 };
    const hand = { x: 196, y: 640 };
    let grab = false, together = false;
    const back = sky('bl-s', '#3a2458', '#ff9d6e', 500) + c(300, 440, 76, '#ffd27a') + skyline(470, '#4a2a55') + r(0, 500, 600, 260, '#7a3f62') +
      [0, 1, 2, 3, 4, 5, 6].map(i => s(`M${300 - 70 + i * 8} ${516 + i * 20}h${140 - i * 16}`, '#ffd27a', 5)).join('') + r(0, 690, 600, 70, '#4a2a3e');
    const couple = g(him(), 170, 710, 1.7) + g(her(), 430, 710, 1.7);
    const draw = () => {
      let out = back + couple;
      out += s(`M208 596Q${(208 + hand.x) / 2} ${Math.max(600, hand.y + 30)} ${hand.x} ${hand.y}`, '#4a78b8', 22) + s(`M392 596Q386 600 ${herHand.x} ${herHand.y}`, '#ff8f9c', 22);
      out += c(herHand.x, herHand.y, 19, '#c98a62') + c(hand.x, hand.y, 19, '#e2aa80');
      if (!together) out += c(hand.x, hand.y, 34, 'none', 'stroke="#fff" stroke-width="4" stroke-dasharray="8 7"');
      else for (let i = 0; i < 11; i++) out += heart(60 + (i * 149) % 480, 90 + (i * 83) % 300, .8 + (i % 3) * .5);
      svg.innerHTML = out;
    };
    hint(TEXT.hands);
    on('pointerdown', ev => {
      const at = point(ev);
      if (Math.hypot(at.x - hand.x, at.y - hand.y) < 70) {
        grab = true;
        try { svg.setPointerCapture(ev.pointerId); } catch (_) { /* synthetic event */ }
      }
    });
    on('pointermove', ev => {
      if (!grab || together) return;
      const at = point(ev);
      hand.x = Math.max(150, Math.min(420, at.x)); hand.y = Math.max(460, Math.min(700, at.y));
      if (Math.hypot(hand.x - herHand.x, hand.y - herHand.y) < 34) {
        together = true; grab = false;
        hand.x = herHand.x - 18; hand.y = herHand.y + 4;
        draw(); finish(TEXT.held);
        return;
      }
      draw();
    });
    on('pointerup', () => { grab = false; });
    on('pointercancel', () => { grab = false; });
    draw();
  }

  /* ---------- album ---------- */
  function album() {
    say(''); buttons([]);
    const modal = $('bl-modal');
    const pictures = TEXT.names.map((name, i) => store.photos[i] &&
      `<figure><svg viewBox="0 0 600 760" aria-hidden="true">${store.photos[i]}</svg><figcaption>${name}</figcaption></figure>`).filter(Boolean).join('');
    modal.innerHTML = `<div class="bl-card"><h2>${TEXT.h}</h2><div class="bl-album">${pictures}</div><p>${TEXT.body}</p><div class="bl-buttons"><a href="tasinma.html">${TEXT.move}</a><button type="button" id="bl-again">${TEXT.again}</button></div></div>`;
    modal.hidden = false;
    $('bl-again').onclick = () => {
      store = { v: 1, scene: 0, photos: [], sound: store.sound };
      save(); modal.hidden = true; go(0);
    };
  }

  const SCENES = [airport, ferry, tea, galata, sunset];

  function go(n) {
    if (n >= SCENES.length) { album(); return; }
    run++;
    scene = n;
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(t => on(t, null));
    say(''); buttons([]);
    $('bl-title').textContent = `${TEXT.title} · ${TEXT.names[n]}`;
    $('bl-step').textContent = SCENES.map((_, i) => (i <= n ? '●' : '○')).join('');
    SCENES[n]();
  }

  document.documentElement.lang = lang;
  document.title = TEXT.title;
  $('bl-back').textContent = TEXT.back;
  const soundIcon = () => { $('bl-sound').textContent = store.sound ? '🔊' : '🔇'; };
  $('bl-sound').onclick = () => { store.sound = !store.sound; save(); soundIcon(); };
  soundIcon();

  const jump = parseInt(params.get('scene'), 10);
  if (jump >= 1 && jump <= SCENES.length) go(jump - 1);
  else if (store.scene >= SCENES.length) { go(SCENES.length - 1); album(); }
  else go(store.scene);
})();
