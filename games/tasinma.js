/* "Rumah Baru Kita": cut the tape, unpack, decorate, spend the first night. */
(function () {
  'use strict';

  const { ART, person, room, r, c, p, s } = window.TB_ART;
  const lang = ['tr', 'id', 'en'].includes(localStorage.getItem('lang')) ? localStorage.getItem('lang') : 'id';
  const demo = new URLSearchParams(location.search).has('demo');
  const L = o => o[lang];
  const $ = id => document.getElementById(id);

  const UI = {
    tr: { title: 'Yeni Evimiz', back: '← Oyunlar', tape: 'Bandı kes: parmağını üstünde boydan boya kaydır ✂️', open: 'Koliye dokun, içinden bir şey çıkar.', place: 'Sürükleyip parlayan bir yere bırak (ya da o yere dokun).', done: 'Bu oda tamam! İstersen eşyaların yerini değiştir.', wall: 'Duvar', next: 'Sıradaki oda →', night: 'İlk geceye geç 🌙', box: 'koli' },
    id: { title: 'Rumah Baru Kita', back: '← Game', tape: 'Potong lakbannya: geser jarimu sepanjang lakban ✂️', open: 'Sentuh kardusnya, keluarkan satu barang.', place: 'Seret ke tempat yang bersinar (atau sentuh tempatnya).', done: 'Ruangan ini selesai! Barangnya masih bisa dipindah.', wall: 'Dinding', next: 'Ruangan berikutnya →', night: 'Malam pertama 🌙', box: 'kardus' },
    en: { title: 'Our New Home', back: '← Games', tape: 'Cut the tape: swipe your finger along it ✂️', open: 'Tap the box to take something out.', place: 'Drag it to a glowing place (or tap the place).', done: 'This room is done! You can still move things around.', wall: 'Wall', next: 'Next room →', night: 'Our first night 🌙', box: 'box' }
  }[lang];

  const it = (id, kind, tr, idn, en) => ({ id, kind, say: { tr, id: idn, en } });
  const sp = (kind, x, y) => ({ kind, x, y });

  const ROOMS = [
    {
      id: 'living', icon: '🛋️', name: { tr: 'Salon', id: 'Ruang tamu', en: 'Living room' }, walls: ['#e9c7a8', '#c9d6c2', '#d8c3dd', '#b9cfe0'],
      items: [
        it('kilim', 'floor', 'Kilim serildi. Artık burası ev gibi.', 'Kilimnya sudah digelar. Sekarang terasa seperti rumah.', 'The kilim is down. Now it feels like home.'),
        it('cushion', 'surface', 'Batik yastık: senin evin, benim salonumda.', 'Bantal batik: rumahmu, di ruang tamuku.', 'A batik cushion: your home, in my living room.'),
        it('ticket', 'wall', 'İstanbul’dan Makassar’a. Çerçeveletilecek ilk şey bu.', 'Dari Istanbul ke Makassar. Ini yang pertama dibingkai.', 'Istanbul to Makassar. The first thing to frame.'),
        it('wayang', 'surface', 'Wayang bize bakıyor. Uslu duralım.', 'Wayangnya melihat kita. Ayo jaga sikap.', 'The wayang is watching. Let’s behave.'),
        it('plant', 'floor', 'Buna bir isim vermemiz lazım.', 'Tanaman ini harus kita beri nama.', 'This plant needs a name.'),
        it('cat', 'floor', 'Koliden kedi çıktı! Kendi taşınmış.', 'Ada kucing di kardus! Dia ikut pindah sendiri.', 'A cat in the box! It moved itself in.')
      ],
      spots: [sp('surface', 120, 250), sp('surface', 235, 250), sp('surface', 660, 408), sp('surface', 780, 408), sp('wall', 200, 160), sp('wall', 660, 200), sp('wall', 800, 200), sp('floor', 420, 545), sp('floor', 100, 500), sp('floor', 270, 505), sp('floor', 830, 560)]
    },
    {
      id: 'kitchen', icon: '🍳', name: { tr: 'Mutfak', id: 'Dapur', en: 'Kitchen' }, walls: ['#f2d59c', '#bfe0d6', '#f0bcae', '#cfd0ea'],
      items: [
        it('teapot', 'surface', 'Çaydanlık yerini buldu. İlk çayı ben demliyorum.', 'Teko ganda sudah di tempatnya. Teh pertama aku yang seduh.', 'The double teapot is home. First tea is on me.'),
        it('ulekan', 'surface', 'Ulekan geldi: sambal ciddiye alınacak.', 'Ulekan sudah datang: sambal jadi urusan serius.', 'The ulekan is here: sambal is serious now.'),
        it('ricecooker', 'surface', 'Nasi olmadan taşınmış sayılmayız.', 'Belum resmi pindah kalau belum ada nasi.', 'We haven’t moved in until there’s rice.'),
        it('cezve', 'surface', 'Sabah kahvesi. Falına da bakarım.', 'Kopi pagi. Nanti kuramal ampasnya.', 'Morning coffee. I’ll read your grounds too.'),
        it('glasses', 'surface', 'İki ince belli bardak. Artık iki ayrı saat dilimi yok.', 'Dua gelas teh. Tidak ada lagi dua zona waktu.', 'Two tea glasses. No more two time zones.'),
        it('nazar', 'wall', 'Nazar boncuğu: mutluluğumuza göz değmesin.', 'Jimat mata biru: semoga bahagia kita terjaga.', 'A nazar bead, to guard our happiness.'),
        it('magnets', 'wall', 'Haftalık menü: bir gün senden, bir gün benden.', 'Menu mingguan: sehari masakanmu, sehari masakanku.', 'Weekly menu: one day yours, one day mine.')
      ],
      spots: [sp('surface', 115, 200), sp('surface', 245, 200), sp('surface', 100, 362), sp('surface', 215, 362), sp('surface', 325, 362), sp('surface', 430, 362), sp('surface', 540, 362), sp('wall', 440, 190), sp('wall', 570, 230), sp('wall', 765, 345)]
    },
    {
      id: 'bedroom', icon: '🛏️', name: { tr: 'Yatak odası', id: 'Kamar tidur', en: 'Bedroom' }, walls: ['#c9b3dd', '#a9c3dd', '#eec2c8', '#c5d8bd'],
      items: [
        it('pillows', 'bed', 'İki yastık. Telefonla uyuyakalmak bitti.', 'Dua bantal. Tak perlu lagi ketiduran sambil telepon.', 'Two pillows. No more falling asleep on a call.'),
        it('photo', 'surface', '21 Ağustos 2025’ten beri: biz.', 'Sejak 21 Agustus 2025: kita.', 'Since 21 August 2025: us.'),
        it('lamp', 'surface', 'Gece lambası. Sen korkma diye.', 'Lampu tidur. Biar kamu tidak takut.', 'A night light, so you’re never scared.'),
        it('sarong', 'wall', 'Sarong duvarda; üşürsen alırsın.', 'Sarung di dinding; ambil kalau kedinginan.', 'The sarong on the wall, for when you’re cold.'),
        it('bear', 'surface', 'Bu ayı ben yokken sana bakmıştı. Emekli oldu.', 'Beruang ini dulu menjagamu. Sekarang pensiun.', 'This bear looked after you. It’s retired now.'),
        it('slippers', 'floor', 'Yan yana terlikler. Küçük ama en sevdiğim.', 'Sandal berjajar. Kecil, tapi favoritku.', 'Slippers side by side. Small, and my favourite.')
      ],
      spots: [sp('bed', 480, 392), sp('surface', 165, 390), sp('surface', 225, 390), sp('surface', 745, 390), sp('surface', 805, 390), sp('surface', 780, 190), sp('wall', 380, 200), sp('wall', 560, 200), sp('floor', 200, 570), sp('floor', 760, 570)]
    },
    {
      id: 'balcony', icon: '🌷', name: { tr: 'Balkon', id: 'Balkon', en: 'Balcony' }, walls: ['#7a4f63', '#3f6f6a', '#4f6d8f', '#8a5a3c'],
      items: [
        it('tulip', 'floor', 'Lale: İstanbul’dan sana.', 'Tulip: dari Istanbul untukmu.', 'Tulips, from Istanbul to you.'),
        it('jasmine', 'floor', 'Melati: balkon artık Endonezya gibi kokuyor.', 'Melati: balkonnya kini wangi Indonesia.', 'Jasmine: the balcony smells of Indonesia now.'),
        it('pinisi', 'surface', 'Pinisi Boğaz’a bakıyor. Makassar selam söyledi.', 'Pinisi menghadap Bosporus. Salam dari Makassar.', 'A pinisi facing the Bosphorus. Makassar says hi.'),
        it('angklung', 'floor', 'Angklung’u sen çal, ben alkışlayayım.', 'Kamu mainkan angklungnya, aku yang tepuk tangan.', 'You play the angklung, I’ll clap.'),
        it('lights', 'wall', 'Işıklar asıldı. Akşamlar hazır.', 'Lampu hias terpasang. Malam kita siap.', 'Fairy lights up. Evenings are ready.'),
        it('cushions', 'floor', 'İki minder: biri sana, biri yine sana. Ben yanına sıkışırım.', 'Dua bantal duduk: satu untukmu, satu juga untukmu. Aku nyempil.', 'Two floor cushions: one for you, one also for you. I’ll squeeze in.')
      ],
      spots: [sp('surface', 390, 410), sp('surface', 505, 410), sp('wall', 200, 90), sp('wall', 450, 90), sp('wall', 700, 90), sp('floor', 100, 520), sp('floor', 230, 545), sp('floor', 450, 575), sp('floor', 660, 540), sp('floor', 800, 510), sp('floor', 300, 650)]
    }
  ];

  // Item drawing size on stage
  const SCALE = 1.08;
  const BOX = { x: 690, y: 668 };
  const HAND = { x: 450, y: 660 };

  /* ---------- state ---------- */
  const fresh = () => ({ v: 1, room: 0, rooms: ROOMS.map(() => ({ tape: 0, placed: {}, held: null, wall: 0 })), sound: true, finished: false });
  let S = fresh();
  if (!demo) {
    try {
      const saved = JSON.parse(localStorage.getItem('tasinma_save'));
      if (saved && saved.v === 1 && saved.rooms.length === ROOMS.length) S = saved;
    } catch (_) { /* broken save: start over */ }
  } else {
    S.rooms.forEach((st, ri) => { // demo: every room already furnished
      const used = new Set();
      ROOMS[ri].items.forEach(item => {
        const i = ROOMS[ri].spots.findIndex((spot, n) => spot.kind === item.kind && !used.has(n));
        used.add(i); st.placed[item.id] = i;
      });
      st.tape = 1;
    });
  }
  const save = () => { if (!demo) try { localStorage.setItem('tasinma_save', JSON.stringify(S)); } catch (_) { /* storage full or blocked */ } };

  const R = () => ROOMS[S.room];
  const T = () => S.rooms[S.room];
  const itemById = id => R().items.find(i => i.id === id);
  const nextItem = () => R().items.find(i => !(i.id in T().placed) && i.id !== T().held);
  const roomDone = (ri = S.room) => Object.keys(S.rooms[ri].placed).length === ROOMS[ri].items.length;
  const unlocked = ri => ri === 0 || roomDone(ri - 1);

  /* ---------- sound ---------- */
  let ac;
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(t => document.addEventListener(t, () => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (_) { /* no audio */ }
  }, true));
  function tone(freq, dur = .12, type = 'sine', vol = .07, delay = 0) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    } catch (_) { /* no audio */ }
  }
  const chime = () => [523, 659, 784].forEach((f, i) => tone(f, .35, 'sine', .06, i * .09));

  /* ---------- drawing ---------- */
  const svg = $('tb-svg');
  let drag = null; // { id, x, y, moved }
  let popId = null, speaker = 0, hearts = null;

  const g = (inner, x, y, attrs = '', k = SCALE) => `<g transform="translate(${x} ${y}) scale(${k})" ${attrs}>${inner}</g>`;

  function boxArt() {
    const t = T(), left = R().items.length - Object.keys(t.placed).length - (t.held ? 1 : 0);
    if (t.tape >= 1 && !left) return '';
    const label = `<text x="0" y="-26" font-size="22" text-anchor="middle" fill="#6b4226" font-family="Caveat, cursive">${R().icon} ${left}</text>`;
    const body = r(-85, -100, 170, 100, '#d5a368', 8) + r(-85, -100, 170, 14, '#c28f55') + label;
    const lid = t.tape >= 1
      ? p('M-85-100L-116-132L-40-128L-10-100ZM85-100L116-132L40-128L10-100Z', '#e3b77e')
      : r(-85, -118, 170, 22, '#e3b77e', 4) + r(-78, -113, 156, 12, '#f3e2b0', 2) + (t.tape > 0 ? r(-78, -113, 156 * t.tape, 12, '#d5a368') + `<text x="${-78 + 156 * t.tape}" y="-100" font-size="26" text-anchor="middle">✂️</text>` : '');
    return g(`<g class="${t.held ? '' : 'wig'}">${lid}${body}</g>`, BOX.x, BOX.y, 'class="box" data-box', 1);
  }

  function draw() {
    const t = T(), info = R(), movingId = drag ? drag.id : null;
    const activeId = movingId || t.held;
    const active = activeId && itemById(activeId);
    let out = room(info.id, info.walls[t.wall], false);

    // the two of us, watching
    out += g(person('her'), 60, 690, '', .95) + g(person('him'), 140, 690, '', .95);

    // placed items, back to front
    Object.keys(t.placed).sort((a, b) => info.spots[t.placed[a]].y - info.spots[t.placed[b]].y).forEach(id => {
      if (id === movingId || id === t.held) return;
      const spot = info.spots[t.placed[id]];
      out += g(`<g class="${popId === id ? 'pop' : ''}">${ART[id]}</g>`, spot.x, spot.y, `class="grab" data-item="${id}"`);
    });

    if (active) {
      info.spots.forEach((spot, i) => {
        if (spot.kind !== active.kind) return;
        const taken = Object.keys(t.placed).some(id => t.placed[id] === i && id !== activeId);
        if (taken) return;
        out += `<g class="spot" data-spot="${i}">${c(spot.x, spot.y - 36, 46, '#fff', 'opacity=".001"')}<ellipse cx="${spot.x}" cy="${spot.y - 6}" rx="44" ry="15" fill="#fff3c4" fill-opacity=".55" stroke="#ff6f7d" stroke-width="4" stroke-dasharray="9 7"/></g>`;
      });
    }

    out += boxArt();
    if (t.held && movingId !== t.held) out += g(`<g class="${popId === t.held ? 'pop' : ''}">${ART[t.held]}</g>`, HAND.x, HAND.y, `class="grab held" data-item="${t.held}"`, SCALE * 1.1);
    if (drag && drag.moved) out += g(ART[drag.id], drag.x, drag.y + 40, 'class="held" pointer-events="none"', SCALE * 1.15);
    if (hearts) out += [-30, 0, 30].map((dx, i) => `<g class="heart" style="animation-delay:${i * .12}s"><text x="${hearts.x + dx}" y="${hearts.y - 70}" font-size="30" text-anchor="middle">💗</text></g>`).join('');

    svg.innerHTML = out;
    popId = null; hearts = null;
    chrome();
  }

  function chrome() {
    const t = T(), info = R();
    $('tb-title').textContent = `${UI.title} · ${L(info.name)}`;
    $('tb-hint').textContent = roomDone() ? UI.done : t.tape < 1 ? UI.tape : t.held ? UI.place : UI.open;
    $('tb-dots').innerHTML = ROOMS.map((rm, i) => `<button type="button" data-room="${i}" class="${i === S.room ? 'on' : ''}" aria-label="${L(rm.name)}" ${unlocked(i) ? '' : 'disabled'}>${rm.icon}</button>`).join('');
    $('tb-walls').innerHTML = `<span>${UI.wall}</span>` + info.walls.map((col, i) => `<button type="button" data-wall="${i}" class="${i === t.wall ? 'on' : ''}" style="background:${col}" aria-label="${UI.wall} ${i + 1}"></button>`).join('');
    const next = $('tb-next');
    next.hidden = !roomDone();
    next.textContent = S.room === ROOMS.length - 1 ? UI.night : UI.next;
    $('tb-sound').textContent = S.sound ? '🔊' : '🔇';
  }

  function say(text) {
    $('tb-say').textContent = text ? `${speaker % 2 ? '🧑' : '👩'} “${text}”` : '';
    speaker++;
  }

  /* ---------- actions ---------- */
  function takeOut() {
    const t = T();
    if (t.tape < 1 || t.held) return;
    const item = nextItem();
    if (!item) return;
    t.held = item.id; popId = item.id;
    say('');
    tone(330, .1, 'triangle'); tone(495, .12, 'triangle', .06, .07);
    save(); draw();
  }

  function cut(amount) {
    const t = T();
    t.tape = Math.min(1, t.tape + amount);
    tone(900 + Math.random() * 500, .04, 'square', .02);
    if (t.tape >= 1) { chime(); save(); }
    draw();
  }

  function place(id, spotIndex) {
    const t = T();
    const spot = R().spots[spotIndex];
    if (!spot || spot.kind !== itemById(id).kind) return false;
    const other = Object.keys(t.placed).find(k => k !== id && t.placed[k] === spotIndex);
    const from = t.placed[id];
    if (other !== undefined) {
      if (from === undefined) return false;
      t.placed[other] = from; // swap
    }
    const first = from === undefined;
    t.placed[id] = spotIndex;
    if (t.held === id) t.held = null;
    popId = id;
    if (first) {
      hearts = spot;
      say(L(itemById(id).say));
      tone(660, .15); tone(880, .2, 'sine', .06, .08);
      if (roomDone()) setTimeout(chime, 350);
    } else tone(440, .1);
    save(); draw();
    return true;
  }

  function goRoom(i) {
    if (!unlocked(i)) return;
    S.room = i; drag = null; $('tb-say').textContent = '';
    save(); draw();
  }

  /* ---------- pointer ---------- */
  const point = ev => {
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: q.x, y: q.y };
  };
  let cutting = null;

  svg.addEventListener('pointerdown', ev => {
    const at = point(ev), t = T();
    const hit = sel => ev.target.closest && ev.target.closest(sel);
    if (hit('[data-box]')) {
      if (t.tape < 1) { cutting = { x: at.x, moved: false }; svg.setPointerCapture(ev.pointerId); }
      else takeOut();
    } else if (hit('[data-item]')) {
      const id = hit('[data-item]').dataset.item;
      drag = { id, x: at.x, y: at.y, sx: at.x, sy: at.y, moved: false };
      svg.setPointerCapture(ev.pointerId);
    } else if (hit('[data-spot]') && t.held) {
      place(t.held, +hit('[data-spot]').dataset.spot);
    }
  });

  svg.addEventListener('pointermove', ev => {
    if (cutting) {
      const x = point(ev).x, dist = Math.abs(x - cutting.x);
      if (dist > 8) { cutting.x = x; cutting.moved = true; cut(dist / 260); if (T().tape >= 1) cutting = null; }
    } else if (drag) {
      const at = point(ev);
      drag.x = at.x; drag.y = at.y;
      if (Math.hypot(at.x - drag.sx, at.y - drag.sy) > 8) drag.moved = true;
      if (drag.moved) draw();
    }
  });

  function release() {
    if (cutting) {
      if (!cutting.moved) cut(.34); // tapping three times also works
      cutting = null;
    }
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      const kind = itemById(d.id).kind;
      let best = -1, bestDist = 130;
      R().spots.forEach((spot, i) => {
        const dist = Math.hypot(spot.x - d.x, spot.y - (d.y + 40));
        if (spot.kind === kind && dist < bestDist) { best = i; bestDist = dist; }
      });
      if (best >= 0 && place(d.id, best)) return;
    }
    draw();
  }
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', () => { cutting = null; drag = null; draw(); });

  $('tb-dots').addEventListener('click', ev => { const b = ev.target.closest('[data-room]'); if (b) goRoom(+b.dataset.room); });
  $('tb-walls').addEventListener('click', ev => {
    const b = ev.target.closest('[data-wall]');
    if (b) { T().wall = +b.dataset.wall; tone(520, .08); save(); draw(); }
  });
  $('tb-sound').addEventListener('click', () => { S.sound = !S.sound; save(); chrome(); });
  $('tb-next').addEventListener('click', () => (S.room === ROOMS.length - 1 ? firstNight() : goRoom(S.room + 1)));

  /* ---------- first night ---------- */
  function firstNight() {
    const t = S.rooms[3], info = ROOMS[3];
    let out = room('balcony', info.walls[t.wall], true);
    Object.keys(t.placed).sort((a, b) => info.spots[t.placed[a]].y - info.spots[t.placed[b]].y).forEach(id => {
      out += g(ART[id], info.spots[t.placed[id]].x, info.spots[t.placed[id]].y);
    });
    out += g(person('her', true), 560, 660, '', 1.4) + g(person('him', true), 660, 660, '', 1.4) + g(ART.glasses, 610, 690) + g(ART.cat, 770, 680) +
      `<g class="heart" style="animation-iteration-count:infinite;animation-duration:3s"><text x="610" y="440" font-size="34" text-anchor="middle">💗</text></g>`;
    svg.innerHTML = out;
    S.finished = true; save(); chime();
    $('tb-title').textContent = L({ tr: 'İlk gece', id: 'Malam pertama', en: 'The first night' });
    $('tb-hint').textContent = ''; $('tb-say').textContent = ''; $('tb-next').hidden = true; $('tb-walls').innerHTML = '';
    setTimeout(letter, 2600);
  }

  function letter() {
    const m = L({
      tr: { h: 'Evimize hoş geldin', body: 'Koliler bitti, çay demlendi.\nUzun süre aynı gökyüzüne farklı saatlerde baktık.\nBu akşam aynı balkondan, aynı anda bakıyoruz.\nBir gün bunu gerçekten yapacağız.', yuva: 'Bizim Yuva’ya geç →', stay: 'Odaları gez', again: 'Baştan taşınalım' },
      id: { h: 'Selamat datang di rumah', body: 'Kardusnya habis, tehnya sudah diseduh.\nLama kita menatap langit yang sama di jam berbeda.\nMalam ini kita menatapnya dari balkon yang sama.\nSuatu hari ini akan benar-benar terjadi.', yuva: 'Ke Rumah Kita →', stay: 'Lihat ruangan', again: 'Pindahan lagi' },
      en: { h: 'Welcome home', body: 'No more boxes, the tea is ready.\nFor so long we saw the same sky at different hours.\nTonight we see it from the same balcony, together.\nOne day we will really do this.', yuva: 'Go to Our Home →', stay: 'Visit the rooms', again: 'Move in again' }
    });
    const modal = $('tb-modal');
    modal.innerHTML = `<div class="tb-card"><h2>${m.h}</h2><p>${m.body}</p><div><a href="yuva.html">${m.yuva}</a><button type="button" class="ghost" data-act="stay">${m.stay}</button><button type="button" class="ghost" data-act="again">${m.again}</button></div></div>`;
    modal.hidden = false;
    modal.onclick = ev => {
      const act = ev.target.dataset.act;
      if (!act) return;
      modal.hidden = true;
      if (act === 'again') { const sound = S.sound; S = fresh(); S.sound = sound; save(); }
      $('tb-say').textContent = '';
      draw();
    };
  }

  document.documentElement.lang = lang;
  document.title = UI.title;
  $('tb-back').textContent = UI.back;
  draw();
})();
