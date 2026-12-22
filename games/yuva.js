/* yuva.js — "Rumah Kita / Bizim Yuva": a calm family life game. No losing. */
(function () {
  'use strict';
  var A = window.YuvaArt, PI = Math.PI, TAU = PI * 2, FLOOR = A.FLOOR;
  var params = new URLSearchParams(location.search);
  var DEMO = params.has('demo');
  var $ = function (id) { return document.getElementById(id); };

  /* ───── texts ───── */
  var TXT = {
    tr: {
      title: 'Bizim Yuva', sub: 'İstanbul manzaralı evimiz. Acele yok, kaybetmek yok.', start: 'Eve gir', back: 'Oyunlar', hearts: 'kalp', day: 'Gün', soundOn: 'Ses açık', soundOff: 'Ses kapalı', menu: 'Menü', close: 'Kapat', done: 'Bitti',
      requests: 'Bugünün istekleri', decor: 'Evi döşe', album: 'Aile albümü', names: 'İsimler', wardrobe: 'Kıyafet', hair: 'Saç', other: 'Diğer ebeveyn', locked: '{n} kalpte açılır', placed: 'Yerinde', place: 'Yerleştir',
      empty: 'Henüz fotoğraf yok. Birlikte bir şeyler yaptıkça dolacak.', nextBaby: 'Sıradaki bebek: {n} kalp', her: 'O', him: 'Ben', cat: 'Kedi', dog: 'Köpek', baby: 'Bebek',
      morning: 'Sabah', noon: 'Öğle', evening: 'Akşam', nightT: 'Gece',
      pot: 'Saksı', plant: 'Tohum ek', water: 'Sula', pick: 'Çiçek topla', wet: 'Toprağı hâlâ ıslak', tulip: 'Lale', melati: 'Melati (yasemin)', sepatu: 'Kembang sepatu', gul: 'Gül', anggrek: 'Orkide', karanfil: 'Karanfil',
      bench: 'Balkon koltuğu', sit: 'Birlikte otur', rail: 'Korkuluk', gulls: 'Martılara simit at',
      teapot: 'Çaydanlık', brew: 'Çay demle', stove: 'Ocak', menemen: 'Menemen', coto: 'Coto Makassar', banana: 'Muzlar', epe: 'Pisang epe', ijo: 'Es pisang ijo', mama: 'Bebek maması',
      sofa: 'Kanepe', hug: 'Sarıl', rest: 'Birlikte dinlen', door: 'Kapı', adopt: 'Köpek sahiplen', walk: 'Gezmeye çık', frames: 'Çerçeveler', bed: 'Yatak', sleep: 'İyi geceler', closet: 'Gardırop',
      pet: 'Sev', feed: 'Mama ver', play: 'Oyun oyna', bottle: 'Süt ver', bath: 'Banyo yaptır', lullaby: 'Ninni söyle', peek: 'Cee-ee oyna',
      h_pour: 'Basılı tut, çizgiye gelince bırak', h_water: 'Basılı tut ve can suyunu ver', h_stir: 'Kaşığı daire çizerek karıştır', h_crack: 'Yumurtalara dokun', h_press: 'Muzlara dokunup hafifçe bastır', h_rub: 'Parmağını üstünde gezdir', h_lull: 'Notalar halkaya gelince dokun', h_peek: 'Eller kapalıyken dokun', h_throw: 'Simit atmak için gökyüzüne dokun', h_walk: 'Basılı tut yürü, yaprak ve kalp topla', h_wrap: 'Yeşil hamuru muza sar: parmağını gezdir', h_fill: 'Basılı tut ve koyu demi doldur', h_hot: 'Şimdi sıcak suyla tamamla',
      shelter: 'Barınakta üç dost bekliyor. Hangisi bizimle gelsin?', nameIt: 'Adı ne olsun?', adopted: '{n} artık ailemizden!', arrive: 'Ailemize hoş geldin, {n}!', smile: '{n} ilk kez güldü', word: '{n} ilk kelimesini söyledi: “{w}”', step: '{n} ilk adımını attı', bloomed: '{f} açtı', teaDone: 'Tavşan kanı çay hazır', cooked: '{f} hazır. Sofraya!', walked: '{n} ile sahil turu', sat: 'Boğaz’a karşı ikimiz', hugged: 'Kocaman sarılma', slept: 'Güzel rüyalar. Günaydın!', reqDone: 'İstek tamam! +{n} kalp', newItem: 'Yeni eşya: {i}', rain: 'Yağmur çiçekleri suladı',
      kilim: 'Kilim', nazar: 'Nazar boncuğu', batik: 'Batik örtü', semaver: 'Semaver', phinisi: 'Phinisi maketi', cini: 'Çini tabaklar', lantern: 'Kağıt fener', angklung: 'Angklung', lights: 'Balkon ışıkları',
      r_water: 'Bir çiçek sula', r_tea: 'Çay demle', r_cook: 'Yemek pişir', r_baby: 'Bebekle ilgilen', r_cat: 'Kediyi sev', r_dog: 'Köpekle ilgilen', r_hug: 'Sarılın', r_sit: 'Balkonda oturun', r_gull: 'Martıları besle',
      nina: 'Nina Bobo', dandini: 'Dandini dastana', mother: 'Anne', father: 'Baba', tip: 'Bir eşyaya ya da birine dokun. Sürükleyerek evde gezin.'
    },
    id: {
      title: 'Rumah Kita', sub: 'Rumah kita dengan pemandangan Istanbul. Santai saja, tidak ada kalah.', start: 'Masuk rumah', back: 'Permainan', hearts: 'hati', day: 'Hari', soundOn: 'Suara nyala', soundOff: 'Suara mati', menu: 'Menu', close: 'Tutup', done: 'Selesai',
      requests: 'Keinginan hari ini', decor: 'Hias rumah', album: 'Album keluarga', names: 'Nama', wardrobe: 'Baju', hair: 'Rambut', other: 'Ganti orang tua', locked: 'Terbuka di {n} hati', placed: 'Terpasang', place: 'Pasang',
      empty: 'Belum ada foto. Akan terisi saat kita melakukan sesuatu bersama.', nextBaby: 'Bayi berikutnya: {n} hati', her: 'Dia', him: 'Aku', cat: 'Kucing', dog: 'Anjing', baby: 'Bayi',
      morning: 'Pagi', noon: 'Siang', evening: 'Sore', nightT: 'Malam',
      pot: 'Pot', plant: 'Tanam benih', water: 'Siram', pick: 'Petik bunga', wet: 'Tanahnya masih basah', tulip: 'Tulip', melati: 'Melati', sepatu: 'Kembang sepatu', gul: 'Mawar', anggrek: 'Anggrek', karanfil: 'Anyelir',
      bench: 'Bangku balkon', sit: 'Duduk berdua', rail: 'Pagar balkon', gulls: 'Lempar simit ke camar',
      teapot: 'Teko teh', brew: 'Seduh teh Turki', stove: 'Kompor', menemen: 'Menemen', coto: 'Coto Makassar', banana: 'Pisang', epe: 'Pisang epe', ijo: 'Es pisang ijo', mama: 'Makanan bayi',
      sofa: 'Sofa', hug: 'Peluk', rest: 'Santai berdua', door: 'Pintu', adopt: 'Adopsi anjing', walk: 'Jalan-jalan', frames: 'Bingkai foto', bed: 'Tempat tidur', sleep: 'Selamat tidur', closet: 'Lemari',
      pet: 'Elus', feed: 'Beri makan', play: 'Ajak main', bottle: 'Beri susu', bath: 'Mandikan', lullaby: 'Nyanyikan nina bobo', peek: 'Main cilukba',
      h_pour: 'Tahan, lepaskan saat sampai di garis', h_water: 'Tahan untuk menyiram', h_stir: 'Aduk dengan gerakan melingkar', h_crack: 'Ketuk telurnya', h_press: 'Ketuk pisang untuk menekannya pelan', h_rub: 'Gosok-gosok dengan jarimu', h_lull: 'Ketuk saat not sampai di lingkaran', h_peek: 'Ketuk saat tangannya tertutup', h_throw: 'Ketuk langit untuk melempar simit', h_walk: 'Tahan untuk berjalan, kumpulkan daun dan hati', h_wrap: 'Bungkus pisang dengan adonan hijau: gosokkan jarimu', h_fill: 'Tahan untuk menuang teh pekat', h_hot: 'Sekarang tambahkan air panas',
      shelter: 'Tiga sahabat menunggu di penampungan. Siapa yang ikut pulang?', nameIt: 'Mau dinamai apa?', adopted: '{n} sekarang keluarga kita!', arrive: 'Selamat datang di keluarga, {n}!', smile: '{n} tersenyum untuk pertama kali', word: 'Kata pertama {n}: “{w}”', step: '{n} melangkah untuk pertama kali', bloomed: '{f} mekar', teaDone: 'Teh merah pekat siap', cooked: '{f} siap. Ayo makan!', walked: 'Jalan-jalan bersama {n}', sat: 'Berdua menghadap Bosphorus', hugged: 'Pelukan besar', slept: 'Mimpi indah. Selamat pagi!', reqDone: 'Keinginan terpenuhi! +{n} hati', newItem: 'Barang baru: {i}', rain: 'Hujan menyiram bunga-bunga',
      kilim: 'Karpet kilim', nazar: 'Nazar boncuğu', batik: 'Kain batik', semaver: 'Samovar Turki', phinisi: 'Miniatur phinisi', cini: 'Piring keramik çini', lantern: 'Lampion kertas', angklung: 'Angklung', lights: 'Lampu balkon',
      r_water: 'Siram satu bunga', r_tea: 'Seduh teh', r_cook: 'Masak sesuatu', r_baby: 'Urus si kecil', r_cat: 'Elus kucing', r_dog: 'Temani anjing', r_hug: 'Berpelukan', r_sit: 'Duduk di balkon', r_gull: 'Beri makan camar',
      nina: 'Nina Bobo', dandini: 'Dandini dastana', mother: 'Ibu', father: 'Ayah', tip: 'Ketuk benda atau seseorang. Geser untuk melihat-lihat rumah.'
    },
    en: {
      title: 'Our Home', sub: 'A home that looks over Istanbul. No hurry, no losing.', start: 'Come in', back: 'Games', hearts: 'hearts', day: 'Day', soundOn: 'Sound on', soundOff: 'Sound off', menu: 'Menu', close: 'Close', done: 'Done',
      requests: 'Today’s wishes', decor: 'Decorate', album: 'Family album', names: 'Names', wardrobe: 'Outfit', hair: 'Hair', other: 'Other parent', locked: 'Unlocks at {n} hearts', placed: 'Placed', place: 'Place',
      empty: 'No photos yet. It fills up as we do things together.', nextBaby: 'Next baby: {n} hearts', her: 'Her', him: 'Me', cat: 'Cat', dog: 'Dog', baby: 'Baby',
      morning: 'Morning', noon: 'Noon', evening: 'Evening', nightT: 'Night',
      pot: 'Flower pot', plant: 'Plant a seed', water: 'Water', pick: 'Pick flowers', wet: 'The soil is still wet', tulip: 'Tulip', melati: 'Melati (jasmine)', sepatu: 'Hibiscus', gul: 'Rose', anggrek: 'Orchid', karanfil: 'Carnation',
      bench: 'Balcony bench', sit: 'Sit together', rail: 'Railing', gulls: 'Toss simit to the gulls',
      teapot: 'Teapot', brew: 'Brew Turkish tea', stove: 'Stove', menemen: 'Menemen', coto: 'Coto Makassar', banana: 'Bananas', epe: 'Pisang epe', ijo: 'Es pisang ijo', mama: 'Baby food',
      sofa: 'Sofa', hug: 'Hug', rest: 'Rest together', door: 'Door', adopt: 'Adopt a dog', walk: 'Go for a walk', frames: 'Frames', bed: 'Bed', sleep: 'Good night', closet: 'Wardrobe',
      pet: 'Pet', feed: 'Feed', play: 'Play', bottle: 'Give milk', bath: 'Bath time', lullaby: 'Sing a lullaby', peek: 'Play peekaboo',
      h_pour: 'Hold, release at the line', h_water: 'Hold to water', h_stir: 'Stir in circles', h_crack: 'Tap the eggs', h_press: 'Tap the bananas to press them gently', h_rub: 'Rub with your finger', h_lull: 'Tap when a note reaches the ring', h_peek: 'Tap while the hands are closed', h_throw: 'Tap the sky to throw simit', h_walk: 'Hold to walk, collect leaves and hearts', h_wrap: 'Wrap the banana in green dough: rub it', h_fill: 'Hold to pour the strong brew', h_hot: 'Now top up with hot water',
      shelter: 'Three friends are waiting at the shelter. Who comes home with us?', nameIt: 'What shall we call them?', adopted: '{n} is family now!', arrive: 'Welcome to the family, {n}!', smile: '{n} smiled for the first time', word: '{n}’s first word: “{w}”', step: '{n} took a first step', bloomed: '{f} bloomed', teaDone: 'Deep red tea is ready', cooked: '{f} is ready. Dinner!', walked: 'A shore walk with {n}', sat: 'The two of us facing the Bosphorus', hugged: 'A big hug', slept: 'Sweet dreams. Good morning!', reqDone: 'Wish granted! +{n} hearts', newItem: 'New item: {i}', rain: 'The rain watered the flowers',
      kilim: 'Kilim rug', nazar: 'Nazar bead', batik: 'Batik cloth', semaver: 'Samovar', phinisi: 'Phinisi model', cini: 'Çini plates', lantern: 'Paper lantern', angklung: 'Angklung', lights: 'Balcony lights',
      r_water: 'Water a flower', r_tea: 'Brew tea', r_cook: 'Cook something', r_baby: 'Care for a baby', r_cat: 'Pet the cat', r_dog: 'Spend time with the dog', r_hug: 'Hug each other', r_sit: 'Sit on the balcony', r_gull: 'Feed the gulls',
      nina: 'Nina Bobo', dandini: 'Dandini dastana', mother: 'Anne (mum)', father: 'Baba (dad)', tip: 'Tap a thing or someone. Drag to look around the house.'
    }
  };
  var lang = 'id';
  function readLang() { try { var l = localStorage.getItem('lang'); if (TXT[l]) lang = l; } catch (e) { /* storage off */ } }
  readLang();
  function T(k, v) {
    var s = TXT[lang][k] || TXT.id[k] || k;
    if (v) Object.keys(v).forEach(function (n) { s = s.replace('{' + n + '}', v[n]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ───── save ───── */
  var KEY = 'yuva_save', VERSION = 1;
  var BABY_AT = [30, 160, 380];
  var DECOR = [['nazar', 10], ['kilim', 45], ['cini', 80], ['batik', 120], ['semaver', 170], ['lights', 230], ['phinisi', 300], ['lantern', 390], ['angklung', 480]];
  function fresh() {
    return {
      v: VERSION, hearts: 0, day: 1, clock: 0.08, who: 'her',
      names: { her: 'Sayang', him: 'Canım', cat: 'Boncuk', dog: 'Kopi', b0: 'Lale', b1: 'Melati', b2: 'Deniz' },
      look: { her: 0, him: 0, hair: 0 },
      pots: [{ k: 'tulip', s: 1, wet: 0 }, { k: 'melati', s: 1, wet: 0 }, { k: '', s: 0, wet: 0 }, { k: '', s: 0, wet: 0 }, { k: '', s: 0, wet: 0 }],
      babies: [], dog: -1, deco: [], seen: [], album: [], req: []
    };
  }
  function load() {
    var s = fresh();
    if (DEMO) {
      s.hearts = 600; s.dog = 0; s.babies = [{ care: 15, ms: 3 }, { care: 9, ms: 2 }, { care: 1, ms: 0 }];
      s.deco = DECOR.map(function (d) { return d[0]; }); s.seen = s.deco.slice();
      s.pots = ['tulip', 'melati', 'sepatu', 'gul', 'anggrek'].map(function (k, i) { return { k: k, s: i === 4 ? 2 : 3, wet: 0 }; });
      return s;
    }
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (o && o.v >= 1) {
        Object.keys(s).forEach(function (k) { if (o[k] !== undefined && o[k] !== null) s[k] = o[k]; });
        var d = fresh();
        Object.keys(d.names).forEach(function (k) { if (typeof s.names[k] !== 'string' || !s.names[k]) s.names[k] = d.names[k]; });
        while (s.pots.length < d.pots.length) s.pots.push({ k: '', s: 0, wet: 0 });
        s.pots.forEach(function (p) { p.wet = 0; });
        s.v = VERSION;
      }
    } catch (e) { /* bad or missing save: start fresh */ }
    return s;
  }
  var S = load();
  function save() { if (DEMO) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage off */ } }

  /* ───── sound ───── */
  var AC = null, master = null, muted = false, musicAt = 0, step = 0, lull = false;
  try { muted = localStorage.getItem('yuva_mute') === '1'; } catch (e) { /* storage off */ }
  function audio() {
    if (AC || !(window.AudioContext || window.webkitAudioContext)) { if (AC && AC.state === 'suspended') AC.resume(); return; }
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(AC.destination);
  }
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, audio, true); });
  function tone(f, dur, type, vol, when, slide) {
    if (!AC || muted) return;
    var t = when || AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function sfx(n) {
    if (!AC || muted) return;
    var t = AC.currentTime;
    if (n === 'heart') { tone(660, 0.18, 'sine', 0.14); tone(990, 0.3, 'sine', 0.1, t + 0.08); }
    else if (n === 'pop') tone(420, 0.12, 'triangle', 0.14, t, 720);
    else if (n === 'water') tone(900 + Math.random() * 500, 0.07, 'sine', 0.04, t, 400);
    else if (n === 'meow') tone(720, 0.35, 'triangle', 0.1, t, 430);
    else if (n === 'woof') { tone(240, 0.12, 'square', 0.06, t, 150); tone(270, 0.14, 'square', 0.06, t + 0.17, 160); }
    else if (n === 'giggle') [880, 1040, 940, 1180].forEach(function (f, i) { tone(f, 0.1, 'sine', 0.09, t + i * 0.09); });
    else if (n === 'gull') tone(1300, 0.22, 'sawtooth', 0.025, t, 850);
    else if (n === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.45, 'triangle', 0.12, t + i * 0.11); });
    else if (n === 'clink') { tone(2100, 0.12, 'sine', 0.08); tone(2900, 0.1, 'sine', 0.05, t + 0.03); }
  }
  /* soft generated music box; slower while singing a lullaby */
  var SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  var TUNE = [2, 4, 5, 4, 3, 2, 1, -1, 0, 2, 3, 4, 3, 1, 2, -1, 4, 5, 7, 5, 4, 3, 2, -1, 3, 2, 1, 2, 0, -1, -1, -1];
  function music() {
    if (!AC || muted) return;
    var gap = lull ? 0.55 : 0.42;
    if (musicAt < AC.currentTime) musicAt = AC.currentTime + 0.05;
    while (musicAt < AC.currentTime + 0.3) {
      var n = TUNE[step % TUNE.length];
      if (n >= 0) tone(SCALE[n] * (lull ? 1 : 2), 1.1, 'sine', lull ? 0.07 : 0.035, musicAt);
      if (step % 8 === 0) tone(SCALE[[0, 3, 4, 1][(step / 8) % 4]] / 2, 2.6, 'triangle', 0.035, musicAt);
      step++; musicAt += gap;
    }
  }

  /* ───── canvas and camera ───── */
  var canvas = $('yv-canvas'), g = canvas.getContext('2d');
  var VW = 0, VH = 0, sc = 1, oy = 0, dpr = 1, cam = 1500, camFree = 0;
  var cache = {};
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    VW = window.innerWidth || 800; VH = window.innerHeight || 600;
    canvas.width = Math.round(VW * dpr); canvas.height = Math.round(VH * dpr);
    sc = Math.min(VH / 720, VW / 520);
    oy = Math.max(0, (VH - 720 * sc) * 0.42);
    cache = {};
  }
  function viewW() { return VW / sc; }
  function roomLayer(r) {
    var k = r.id;
    if (cache[k]) return cache[k];
    var res = Math.min(1.6, sc * dpr);
    var c = document.createElement('canvas');
    c.width = Math.ceil((r.w + 44) * res); c.height = Math.ceil(720 * res);
    var x = c.getContext('2d');
    x.setTransform(res, 0, 0, res, -(r.x - 22) * res, 0);
    A.roomStatic(x, r.id, S.deco);
    cache[k] = c;
    return c;
  }

  /* ───── actors ───── */
  var time = 0;
  var P = {
    her: { x: 1760, tx: null, dir: 1, pose: 'stand', mood: '', hold: null, wait: 2 },
    him: { x: 2120, tx: null, dir: -1, pose: 'stand', mood: '', hold: null, wait: 4 }
  };
  var CAT = { x: 2000, tx: null, dir: -1, mood: '', wait: 3 };
  var DOG = { x: 1620, tx: null, dir: 1, mood: '', wait: 5 };
  var CRIBX = [800, 965, 1130], BENCH = 3695, POTX = [3080, 3185, 3290, 3395, 3500];
  var KIDS = [0, 1, 2].map(function (i) { return { x: CRIBX[i], tx: null, dir: 1, mood: '', wait: 3 + i }; });
  function me() { return P[S.who]; }
  function partner() { return P[S.who === 'her' ? 'him' : 'her']; }
  function stageOf(i) { var b = S.babies[i]; return b ? (b.ms >= 3 ? 2 : b.ms >= 1 ? 1 : 0) : 0; }

  var pending = null;
  function goTo(x, fn) {
    var p = me();
    camFree = 0; p.pose = 'stand'; p.hold = null; partner().hold = null;
    p.tx = Math.max(60, Math.min(A.W - 60, x));
    pending = fn || null;
    if (Math.abs(p.tx - p.x) < 4) { p.tx = null; arrive(); }
  }
  function arrive() { var f = pending; pending = null; if (f) f(); }
  function walker(a, speed, dt) {
    if (a.tx === null) return false;
    var d = a.tx - a.x, s = speed * dt;
    if (Math.abs(d) <= s) { a.x = a.tx; a.tx = null; return false; }
    a.dir = d > 0 ? 1 : -1; a.x += a.dir * s;
    return true;
  }
  function wander(a, lo, hi, speed, dt) {
    if (a.tx === null) {
      a.wait -= dt;
      if (a.wait <= 0) { a.tx = lo + Math.random() * (hi - lo); a.wait = 4 + Math.random() * 7; }
    }
    a.walking = walker(a, speed, dt);
  }

  /* ───── effects ───── */
  var FX = [];
  function burst(x, y, n, kind) {
    for (var i = 0; i < n; i++) FX.push({ x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 70, life: 1.2 + Math.random() * 0.8, kind: kind || 'heart', s: 6 + Math.random() * 6 });
  }
  var toasts = [], toastT = 0;
  function toast(s) { toasts.push(s); }
  function updateToast(dt) {
    var el = $('yv-toast');
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) el.classList.remove('on'); return; }
    if (toasts.length) { el.textContent = toasts.shift(); el.classList.add('on'); toastT = 2.6; }
  }

  /* ───── progress ───── */
  function photo(kind, extra) {
    var p = { k: kind, d: S.day, c: S.clock, b: S.babies.length, o: [S.look.her, S.look.him, S.look.hair], dog: S.dog };
    if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
    S.album.push(p);
    if (S.album.length > 60) S.album.shift();
  }
  function addHearts(n, x, y) {
    S.hearts += n; sfx('heart'); burst(x === undefined ? me().x : x, y === undefined ? 340 : y, Math.min(14, 3 + n));
    checkUnlocks(); hud(); save();
  }
  function checkUnlocks() {
    DECOR.forEach(function (d) {
      if (S.hearts >= d[1] && S.seen.indexOf(d[0]) < 0) { S.seen.push(d[0]); S.deco.push(d[0]); cache = {}; toast(T('newItem', { i: T(d[0]) })); }
    });
    var i = S.babies.length;
    if (i < 3 && S.hearts >= BABY_AT[i]) {
      S.babies.push({ care: 0, ms: 0 }); photo('arrive', { i: i });
      toast(T('arrive', { n: S.names['b' + i] })); sfx('win'); burst(CRIBX[i], 380, 30, 'petal');
    }
  }
  var REQS = ['water', 'tea', 'cook', 'baby', 'cat', 'dog', 'hug', 'sit', 'gull'];
  function newRequests() {
    var pool = REQS.filter(function (r) { return !(r === 'baby' && !S.babies.length) && !(r === 'dog' && S.dog < 0); });
    S.req = [];
    for (var i = 0; i < 3 && pool.length; i++) S.req.push({ k: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], done: false });
  }
  function did(k, hearts, x) {
    var bonus = 0;
    S.req.forEach(function (r) { if (r.k === k && !r.done) { r.done = true; bonus = 8; } });
    addHearts(hearts, x);
    if (bonus) { addHearts(bonus, x); toast(T('reqDone', { n: bonus })); }
  }
  function careBaby(i) {
    var b = S.babies[i], n = S.names['b' + i];
    b.care++;
    if (b.ms < 1 && b.care >= 3) { b.ms = 1; photo('smile', { i: i }); toast(T('smile', { n: n })); sfx('giggle'); }
    else if (b.ms < 2 && b.care >= 7) {
      /* first word, one language per child in turn */
      var w = ['anne', 'ayah', 'baba'][i % 3];
      w = w === 'anne' ? 'Anne' : w === 'ayah' ? 'Ayah' : 'Baba';
      b.ms = 2; b.word = w; photo('word', { i: i, w: w }); toast(T('word', { n: n, w: w })); sfx('giggle');
    } else if (b.ms < 3 && b.care >= 12) { b.ms = 3; photo('step', { i: i }); toast(T('step', { n: n })); sfx('win'); }
  }

  /* ───── day, weather ───── */
  var DAYLEN = 260;
  function weather() { var k = S.day % 5; return k === 3 ? 'rain' : k === 2 || k === 0 ? 'cloud' : 'clear'; }
  function newDay() {
    S.day++; newRequests();
    if (weather() === 'rain') {
      S.pots.forEach(function (p) { if (p.k && p.s < 3) { p.s++; p.wet = 40; } });
      toast(T('rain'));
    }
    hud(); save();
  }
  function period() { var c = S.clock; return c < 0.18 ? 'morning' : c < 0.42 ? 'noon' : c < 0.58 ? 'evening' : c < 0.9 ? 'nightT' : 'morning'; }

  /* ───── DOM panels ───── */
  var sheet = $('yv-sheet'), modal = $('yv-modal'), mode = 'title';
  function closeSheet() { sheet.hidden = true; sheet.innerHTML = ''; }
  function openSheet(title, buttons, note) {
    var h = '<h2>' + esc(title) + '</h2>' + (note ? '<p>' + esc(note) + '</p>' : '') + '<div class="yv-acts">';
    buttons.forEach(function (b, i) { h += '<button type="button" data-i="' + i + '"' + (b.off ? ' disabled' : '') + '>' + esc(b.label) + '</button>'; });
    h += '<button type="button" class="ghost" data-i="x">' + esc(T('close')) + '</button></div>';
    sheet.innerHTML = h; sheet.hidden = false; sheet._b = buttons;
  }
  sheet.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    audio(); sfx('pop');
    var i = b.getAttribute('data-i'), list = sheet._b;
    closeSheet();
    if (i !== 'x' && list[+i]) list[+i].fn();
  });
  var modalBtns = [];
  function openModal(html, buttons, kind) {
    closeSheet(); mode = mode === 'title' ? 'title' : 'modal';
    var h = '<div class="yv-card ' + (kind || '') + '">' + html + '<div class="yv-acts">';
    buttons.forEach(function (b, i) { h += '<button type="button" data-m="' + i + '"' + (b.cls ? ' class="' + b.cls + '"' : '') + '>' + esc(b.label) + '</button>'; });
    h += '</div></div>';
    modal.innerHTML = h; modal.hidden = false; modalBtns = buttons;
  }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; if (mode === 'modal') mode = 'play'; }
  modal.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    audio(); sfx('pop');
    var m = b.getAttribute('data-m');
    if (m !== null && modalBtns[+m]) modalBtns[+m].fn();
  });
  function hud() {
    $('yv-hearts').textContent = S.hearts;
    $('yv-heartsl').textContent = T('hearts');
    $('yv-day').textContent = T('day') + ' ' + S.day + ' · ' + T(period());
    $('yv-back').textContent = '← ' + T('back');
    $('yv-sound').textContent = T(muted ? 'soundOff' : 'soundOn');
    $('yv-menu').textContent = T('menu');
    var o = S.who === 'her' ? 'him' : 'her';
    $('yv-swap').textContent = S.names[S.who] + ' ⇄ ' + S.names[o];
    $('yv-swap').setAttribute('aria-label', T('other'));
  }

  /* ───── menu screens ───── */
  function menu() {
    var i = S.babies.length;
    var h = '<h2>' + esc(T('requests')) + '</h2><ul class="yv-req">';
    S.req.forEach(function (r) { h += '<li class="' + (r.done ? 'done' : '') + '">' + esc(T('r_' + r.k)) + '</li>'; });
    h += '</ul>' + (i < 3 ? '<p>' + esc(T('nextBaby', { n: BABY_AT[i] })) + '</p>' : '');
    openModal(h, [
      { label: T('album'), fn: album }, { label: T('decor'), fn: decor }, { label: T('names'), fn: names },
      { label: T('close'), cls: 'ghost', fn: closeModal }
    ]);
  }
  function decor() {
    var h = '<h2>' + esc(T('decor')) + '</h2>', btns = [];
    DECOR.forEach(function (d) {
      var open = S.hearts >= d[1], on = S.deco.indexOf(d[0]) > -1;
      btns.push({
        label: T(d[0]) + ' · ' + (open ? T(on ? 'placed' : 'place') : T('locked', { n: d[1] })), cls: on ? 'on' : open ? '' : 'locked',
        fn: function () {
          if (!open) return;
          if (on) S.deco.splice(S.deco.indexOf(d[0]), 1); else S.deco.push(d[0]);
          cache = {}; save(); decor();
        }
      });
    });
    btns.push({ label: T('done'), cls: 'ghost', fn: closeModal });
    openModal(h, btns, 'list');
  }
  function names() {
    var h = '<h2>' + esc(T('names')) + '</h2><div class="yv-names">';
    var rows = [['her', T('her')], ['him', T('him')], ['cat', T('cat')], ['dog', T('dog')], ['b0', T('baby') + ' 1'], ['b1', T('baby') + ' 2'], ['b2', T('baby') + ' 3']];
    rows.forEach(function (r) { h += '<label>' + esc(r[1]) + '<input id="yv-n-' + r[0] + '" maxlength="14" autocomplete="off" value="' + esc(S.names[r[0]]) + '"></label>'; });
    openModal(h + '</div>', [{
      label: T('done'), fn: function () {
        rows.forEach(function (r) { var el = $('yv-n-' + r[0]); var v = el && el.value ? String(el.value).trim() : ''; if (v) S.names[r[0]] = v.slice(0, 14); });
        save(); hud(); closeModal();
      }
    }]);
  }
  function caption(p) {
    var n = p.i !== undefined ? S.names['b' + p.i] : '';
    if (p.k === 'arrive') return T('arrive', { n: n });
    if (p.k === 'smile') return T('smile', { n: n });
    if (p.k === 'word') return T('word', { n: n, w: p.w });
    if (p.k === 'step') return T('step', { n: n });
    if (p.k === 'adopt') return T('adopted', { n: S.names.dog });
    if (p.k === 'walk') return T('walked', { n: S.names.dog });
    if (p.k === 'bloom') return T('bloomed', { f: T(p.f) });
    if (p.k === 'cook') return T('cooked', { f: T(p.f) });
    if (p.k === 'sit') return T('sat');
    if (p.k === 'hug') return T('hugged');
    return T('teaDone');
  }
  function drawPhoto(cv, p) {
    var c = cv.getContext('2d'), o = p.o || [0, 0, 0];
    var indoor = !(p.k === 'sit' || p.k === 'walk' || p.k === 'bloom');
    if (indoor) { c.fillStyle = A.grad(c, 0, 0, 0, 200, p.i !== undefined ? ['#8fc3c8', '#f3d9cf'] : ['#c4736a', '#f0b98f']); c.fillRect(0, 0, 260, 200); c.fillStyle = '#8a5a48'; c.fillRect(0, 168, 260, 32); }
    else { A.view(c, 0, 0, 260, 200, p.d * 7, p.c, 'clear'); c.fillStyle = '#b4795a'; c.fillRect(0, 176, 260, 24); }
    function at(x, y, s, fn) { c.save(); c.translate(x, y); c.scale(s, s); fn(); c.restore(); }
    function her(x, pose, dir) { at(x, 184, 0.62, function () { A.person(c, { who: 'her', outfit: o[0], hair: o[2], t: 1, pose: pose, dir: dir || 1, mood: 'joy' }); }); }
    function him(x, pose, dir) { at(x, 184, 0.62, function () { A.person(c, { who: 'him', outfit: o[1], t: 1, pose: pose, dir: dir || -1, mood: 'joy' }); }); }
    if (p.i !== undefined) {
      her(56, 'reach'); him(206, 'reach');
      at(130, 184, 0.9, function () { A.baby(c, { i: p.i, stage: p.k === 'step' ? 2 : p.k === 'arrive' ? 0 : 1, lying: p.k === 'arrive', t: 1, mood: p.k === 'arrive' ? 'sleep' : 'joy' }); });
    } else if (p.k === 'adopt' || p.k === 'walk') {
      her(64, 'wave'); him(204, 'stand'); at(134, 186, 0.85, function () { A.dog(c, { kind: Math.max(0, p.dog), t: 1, mood: 'joy' }); });
    } else if (p.k === 'bloom') { her(70, 'reach'); A.pot(c, 170, 186, p.f, 3, 1); }
    else if (p.k === 'sit') { her(106, 'sit', 1); him(154, 'sit', 1); A.heart(c, 132, 48, 12, '#ff6f9d'); }
    else if (p.k === 'hug') { her(110, 'hug'); him(150, 'hug'); A.heart(c, 130, 40, 14, '#ff6f9d'); }
    else { her(70, 'hold'); him(190, 'hold'); if (p.k === 'tea') { A.tulipGlass(c, 112, 164, 0.6, 0.85); A.tulipGlass(c, 148, 164, 0.6, 0.85); } else at(130, 162, 0.5, function () { dish(c, p.f, 0, 0); }); }
  }
  function album() {
    var h = '<h2>' + esc(T('album')) + '</h2>';
    if (!S.album.length) h += '<p>' + esc(T('empty')) + '</p>';
    h += '<div class="yv-album">';
    var list = S.album.slice(-24).reverse();
    list.forEach(function (p, i) { h += '<figure><canvas width="260" height="200" id="yv-ph-' + i + '"></canvas><figcaption>' + esc(caption(p)) + '<small>' + esc(T('day') + ' ' + p.d) + '</small></figcaption></figure>'; });
    openModal(h + '</div>', [{ label: T('done'), fn: closeModal }], 'wide');
    list.forEach(function (p, i) { var cv = $('yv-ph-' + i); if (cv && cv.getContext) drawPhoto(cv, p); });
  }

  /* ───── food art ───── */
  function dish(c, f, x, y) {
    var i;
    if (f === 'menemen') { A.oval(c, x, y + 6, 92, 30, '#3a3048'); A.line(c, [x + 88, y + 2, x + 136, y - 8], '#3a3048', 14); A.oval(c, x, y, 82, 24, '#d9442e'); for (i = 0; i < 6; i++) A.oval(c, x - 50 + i * 20, y + (i % 2 ? 5 : -6), 15, 8, i % 2 ? '#ffd166' : '#fff3c4'); for (i = 0; i < 8; i++) A.circ(c, x - 54 + i * 16, y + Math.sin(i * 3) * 9, 4, '#4f9a5c'); }
    else if (f === 'coto') { A.poly(c, [x - 70, y - 8, x + 70, y - 8, x + 44, y + 42, x - 44, y + 42], '#f6f1e6'); A.oval(c, x, y - 8, 70, 20, '#8a5230'); for (i = 0; i < 5; i++) A.box(c, x - 44 + i * 19, y - 16 + (i % 2) * 6, 15, 10, 4, '#5a2f1d'); for (i = 0; i < 6; i++) A.circ(c, x - 35 + i * 14, y - 9 + Math.cos(i * 2) * 7, 3.4, '#63b56d'); A.box(c, x + 78, y + 6, 38, 34, 6, '#e8e2a8'); A.line(c, [x + 78, y + 6, x + 116, y + 40], '#7a9a3a', 3); A.line(c, [x + 116, y + 6, x + 78, y + 40], '#7a9a3a', 3); }
    else if (f === 'ijo') { A.oval(c, x, y + 12, 78, 30, '#f6f1e6'); A.oval(c, x, y + 8, 64, 20, '#fff8f0'); for (i = 0; i < 4; i++) { A.oval(c, x - 34 + i * 23, y, 14, 21, '#7cc36a', 0.5); A.circ(c, x - 34 + i * 23, y - 3, 7, '#f7e39a'); } A.circ(c, x + 24, y - 22, 17, '#fff'); A.line(c, [x - 40, y + 14, x, y + 20, x + 44, y + 12], '#e8495a', 7); }
    else { A.oval(c, x, y + 14, 82, 24, '#f6f1e6'); for (i = -1; i <= 1; i++) A.oval(c, x + i * 34, y + 4 + Math.abs(i) * 4, 36, 14, '#f4c04c', i * 0.25); A.line(c, [x - 58, y + 6, x - 30, y - 2, x - 4, y + 10, x + 22, y - 4, x + 56, y + 8], '#8a4a20', 6); }
  }

  /* ───── little hand crafts ───── */
  var C = null, finger = { down: false, x: 0, y: 0 };
  /* craft space: 400 x 460 centred on screen */
  function craftXf() { var k = Math.min(VW / 420, (VH - 90) / 500, 1.6); return { k: k, x: VW / 2 - 200 * k, y: Math.max(64, (VH - 460 * k) / 2) }; }
  function craft(type, opt, done) {
    closeSheet(); closeModal(); mode = 'craft'; finger.down = false;
    C = { type: type, o: opt || {}, done: done, t: 0, v: 0, end: -1, n: 0, hit: {}, ang: null, spin: 0, notes: [], items: [], stage: 0, miss: 0 };
    if (type === 'lull') { lull = true; step = 0; for (var i = 0; i < 8; i++) C.notes.push({ at: 1.2 + i * 0.85, hit: false }); }
    if (type === 'walk') for (var j = 0; j < 16; j++) C.items.push({ x: 320 + j * 105, got: false, heart: j % 3 === 2 });
    $('yv-hint').hidden = false; $('yv-skip').hidden = false; hintText();
    $('yv-skip').textContent = T('close');
  }
  function hintText() {
    if (!C) return;
    var k = { pour: C.o.tea ? (C.stage ? 'h_hot' : 'h_fill') : 'h_pour', water: 'h_water', stir: 'h_stir', crack: 'h_crack', press: 'h_press', rub: C.o.what === 'ijo' ? 'h_wrap' : 'h_rub', lull: 'h_lull', peek: 'h_peek', throw: 'h_throw', walk: 'h_walk' }[C.type];
    $('yv-hint').textContent = (C.o.title ? C.o.title + ' · ' : '') + T(k);
  }
  function endCraft(ok) {
    var c = C; C = null; lull = false; mode = 'play'; finger.down = false;
    $('yv-hint').hidden = true; $('yv-skip').hidden = true;
    me().pose = 'stand'; me().hold = null;
    if (ok && c && c.done) c.done(c);
  }
  function win() { if (C.end < 0) { C.end = 0.9; sfx('win'); for (var i = 0; i < 16; i++) C.hit['s' + i] = { x: 60 + Math.random() * 280, y: 60 + Math.random() * 280 }; } }
  function craftUpdate(dt) {
    C.t += dt;
    if (C.end >= 0) { C.end -= dt; if (C.end < 0) endCraft(true); return; }
    var t = C.type;
    if ((t === 'pour' || t === 'water') && finger.down) {
      C.v = Math.min(1, C.v + dt * (t === 'water' ? 0.45 : 0.38));
      if (Math.random() < dt * 14) sfx('water');
      if (t === 'water' && C.v >= 1) win();
      if (t === 'pour' && C.v >= 0.99) release();
    }
    if (t === 'lull') {
      var last = C.notes[C.notes.length - 1];
      if (C.t > last.at + 0.8) win();
    }
    if (t === 'peek') { C.closed = (C.t % 2.2) < 1.35; }
    if (t === 'throw') {
      C.items.forEach(function (s) {
        s.t += dt * 1.6;
        if (s.t >= 1 && !s.got) { s.got = true; C.n++; sfx('gull'); if (C.n >= 6) win(); }
      });
      C.items = C.items.filter(function (s) { return s.t < 1.5; });
    }
    if (t === 'walk' && finger.down) {
      C.v += dt * 130;
      C.items.forEach(function (it) { if (!it.got && it.x - C.v < 150) { it.got = true; C.n++; sfx(it.heart ? 'heart' : 'pop'); } });
      if (C.v > 1900) win();
    }
  }
  function release() {
    if (!C || C.end >= 0 || C.type !== 'pour') return;
    var lo = C.o.tea && !C.stage ? 0.26 : C.o.tea ? 0.74 : 0.66;
    if (C.v >= lo) {
      if (C.o.tea && !C.stage) { C.stage = 1; C.dem = C.v; finger.down = false; sfx('clink'); hintText(); }
      else { win(); }
    }
  }
  function craftDown(x, y) {
    if (!C || C.end >= 0) return;
    var t = C.type, i;
    if (t === 'crack') {
      for (i = 0; i < 3; i++) if (!C.hit[i] && Math.hypot(x - (100 + i * 100), y - 120) < 50) { C.hit[i] = true; C.n++; sfx('pop'); if (C.n === 3) win(); }
    } else if (t === 'press') {
      for (i = 0; i < 3; i++) if (Math.hypot(x - (90 + i * 110), y - 270) < 58 && (C.hit[i] || 0) < 3) { C.hit[i] = (C.hit[i] || 0) + 1; C.n++; sfx('pop'); if (C.n === 9) win(); }
    } else if (t === 'lull') {
      var best = null;
      C.notes.forEach(function (n) { if (!n.hit && Math.abs(C.t - n.at) < 0.35 && !best) best = n; });
      if (best) { best.hit = true; C.n++; tone(SCALE[[2, 4, 5, 4, 3, 2, 1, 0][C.notes.indexOf(best)]] * 2, 0.8, 'sine', 0.14); }
    } else if (t === 'peek') {
      if (C.closed && C.t - (C.last || -9) > 1.2) { C.last = C.t; C.n++; sfx('giggle'); if (C.n >= 3) win(); }
    } else if (t === 'throw') {
      C.items.push({ x: x, y: Math.min(y, 260), t: 0, got: false }); sfx('pop');
    }
  }
  function craftMove(x, y) {
    if (!C || C.end >= 0 || !finger.down) return;
    var t = C.type;
    if (t === 'stir') {
      var a = Math.atan2(y - 250, x - 200);
      if (C.ang !== null) { var d = a - C.ang; while (d > PI) d -= TAU; while (d < -PI) d += TAU; C.spin += d; C.v = Math.min(1, C.v + Math.abs(d) / (TAU * 4)); }
      C.ang = a; C.px = x; C.py = y;
      if (C.v >= 1) win();
    } else if (t === 'rub') {
      if (C.px !== undefined && Math.hypot(x - 200, y - 240) < 170) {
        var m = Math.min(60, Math.hypot(x - C.px, y - C.py));
        C.v = Math.min(1, C.v + m / 1900);
        C.spin += m;
        if (C.spin > 55) { C.spin = 0; C.items.push({ x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 40, r: 8 + Math.random() * 16 }); if (C.items.length > 34) C.items.shift(); sfx(C.o.what === 'cat' ? 'water' : 'pop'); }
        if (C.v >= 1) win();
      }
      C.px = x; C.py = y;
    }
  }
  function bar(c, v) { A.box(c, 60, 430, 280, 16, 8, 'rgba(255,255,255,.18)'); if (v > 0.02) A.box(c, 60, 430, 280 * Math.min(1, v), 16, 8, '#ff8fa3'); }
  function at(c, x, y, s, fn) { c.save(); c.translate(x, y); c.scale(s, s); fn(); c.restore(); }
  function craftDraw(c) {
    var t = C.type, o = C.o, i, T0 = C.t, look = S.look;
    c.fillStyle = 'rgba(20,10,32,.72)'; c.fillRect(0, 0, VW, VH);
    var xf = craftXf();
    c.save(); c.translate(xf.x, xf.y); c.scale(xf.k, xf.k);
    A.box(c, 0, 0, 400, 460, 34, A.grad(c, 0, 0, 0, 460, ['#4a2d5e', '#9a5670']));
    if (t === 'pour') {
      var tea = !!o.tea, col = tea ? (C.stage ? A.mix('#7a1c14', '#c0432b', (C.v - (C.dem || 0)) * 1.4) : '#5a1208') : '#fff6e2';
      if (tea) {
        A.tulipGlass(c, 200, 390, 2.6, Math.max(0.01, C.v), col);
        var mark = C.stage ? 0.8 : 0.33; A.line(c, [270, 390 - 208 * mark, 318, 390 - 208 * mark], '#ffe08a', 5);
        at(c, finger.down ? 262 : 300, 96, 1, function () { c.rotate(finger.down ? -0.5 : 0); A.box(c, -20, -34, 96, 62, 26, C.stage ? '#c7ccd6' : '#dde1ea'); A.line(c, [-16, -8, -58, 22], C.stage ? '#c7ccd6' : '#dde1ea', 12); });
        if (finger.down) A.line(c, [206, 122, 200, 388 - 208 * C.v], col, 8);
      } else {
        A.box(c, 140, 130, 120, 270, 40, 'rgba(230,244,255,.3)'); A.box(c, 148, 390 - 250 * C.v, 104, 250 * C.v + 2, 24, col); A.box(c, 160, 96, 80, 40, 14, '#ffb4a2'); A.oval(c, 200, 86, 22, 26, '#f2c4a2');
        A.line(c, [276, 390 - 250 * 0.75, 320, 390 - 250 * 0.75], '#ffe08a', 5);
        at(c, 70, 400, 1.3, function () { A.baby(c, { i: o.i, stage: stageOf(o.i), t: T0, mood: C.end >= 0 ? 'joy' : 'calm' }); });
      }
    } else if (t === 'water') {
      var p = o.pot, grow = C.v > 0.85 || C.end >= 0 ? Math.min(3, p.s + 1) : p.s;
      at(c, 200, 400, 1.9, function () { A.pot(c, 0, 0, p.k, grow, T0, C.v > 0.15); });
      at(c, 96, 90, 2, function () { c.rotate(finger.down ? 0.45 : 0); A.item(c, 'can', T0); });
      if (finger.down && C.end < 0) for (i = 0; i < 22; i++) { var f = (T0 * 2.2 + i / 22) % 1; A.oval(c, 186 + f * 30 + (i % 5) * 7, 96 + f * f * 190, 2.6, 6, '#bfe6ff'); }
      bar(c, C.v);
    } else if (t === 'stir') {
      A.circ(c, 200, 250, 150, '#3a3048'); A.circ(c, 200, 250, 132, o.what === 'coto' ? '#8a5230' : o.what === 'mama' ? '#f3d58a' : o.what === 'sauce' ? '#8a4a20' : '#d9442e');
      for (i = 0; i < 16; i++) { var r = 30 + (i * 23) % 90, an = i * 1.7 + C.spin; A.oval(c, 200 + Math.cos(an) * r, 250 + Math.sin(an) * r, 11, 7, o.what === 'coto' ? (i % 3 ? '#5a2f1d' : '#63b56d') : o.what === 'mama' ? '#e8a24c' : o.what === 'sauce' ? '#a8622c' : (i % 2 ? '#ffd166' : '#4f9a5c'), an); }
      var sx = finger.down && C.px !== undefined ? C.px : 260, sy = finger.down && C.py !== undefined ? C.py : 190;
      A.line(c, [sx, sy, sx + 70, sy - 110], '#c9974f', 16); A.oval(c, sx, sy, 20, 26, '#c9974f');
      for (i = 0; i < 3; i++) { c.globalAlpha = 0.3 + 0.2 * Math.sin(T0 * 2 + i); A.line(c, [130 + i * 70, 90, 120 + i * 70 + Math.sin(T0 * 3 + i) * 12, 60, 135 + i * 70, 32], '#fff', 7); c.globalAlpha = 1; }
      bar(c, C.v);
    } else if (t === 'crack') {
      for (i = 0; i < 3; i++) {
        var ex = 100 + i * 100;
        if (!C.hit[i]) { A.oval(c, ex, 120 + Math.sin(T0 * 3 + i) * 4, 30, 40, '#fdf0dc'); A.oval(c, ex - 9, 104, 8, 12, '#fff'); }
        else { A.poly(c, [ex - 36, 96, ex - 14, 90, ex - 10, 112, ex - 30, 122], '#fdf0dc'); A.poly(c, [ex + 36, 96, ex + 14, 90, ex + 10, 112, ex + 30, 122], '#fdf0dc'); }
      }
      A.oval(c, 200, 310, 160, 80, '#3a3048'); A.oval(c, 200, 302, 140, 64, '#d9442e');
      for (i = 0; i < 3; i++) if (C.hit[i]) { A.oval(c, 120 + i * 80, 300 + (i % 2) * 20, 44, 30, '#fff8e6'); A.circ(c, 120 + i * 80, 298 + (i % 2) * 20, 17, '#ffb72c'); }
      bar(c, C.n / 3);
    } else if (t === 'press') {
      A.box(c, 30, 300, 340, 60, 12, '#3a3048'); for (i = 0; i < 20; i++) A.circ(c, 48 + i * 16, 350 + Math.sin(T0 * 6 + i) * 3, 8, i % 2 ? '#ff7a3d' : '#ffb03d');
      for (i = 0; i < 3; i++) { var h = C.hit[i] || 0, bx = 90 + i * 110; A.oval(c, bx, 270 + h * 4, 40 + h * 7, 26 - h * 5, A.mix('#f7d75a', '#c9822c', h / 3), 0.15); for (var k = 0; k < h; k++) A.line(c, [bx - 22 + k * 18, 262 + h * 4, bx - 12 + k * 18, 280 + h * 4], '#7a3f14', 4); }
      if (finger.down) A.box(c, finger.lx - 40, finger.ly - 12, 80, 24, 8, '#c9974f');
      bar(c, C.n / 9);
    } else if (t === 'rub') {
      if (o.what === 'bath') { A.box(c, 60, 270, 280, 120, 56, '#f6f1e6'); at(c, 200, 310, 2.2, function () { A.baby(c, { i: o.i, stage: 1, t: T0, mood: C.v > 0.4 ? 'joy' : 'calm' }); }); A.box(c, 56, 286, 288, 112, 52, '#e4eef8'); A.oval(c, 200, 286, 130, 16, '#9fd4f0'); A.oval(c, 330, 268, 20, 15, '#ffd166'); A.circ(c, 344, 252, 11, '#ffd166'); }
      else if (o.what === 'cat') at(c, 170, 340, 3.1, function () { A.cat(c, { t: T0, mood: C.v > 0.3 ? 'joy' : '' }); });
      else if (o.what === 'dog') at(c, 150, 370, 2.7, function () { A.dog(c, { t: T0, kind: Math.max(0, S.dog), mood: C.v > 0.3 ? 'joy' : '' }); });
      else { A.oval(c, 200, 270, 150, 56, '#f6f1e6'); A.oval(c, 200, 250, 110, 30, '#f7d75a'); c.globalAlpha = Math.min(1, C.v * 1.1); A.oval(c, 200, 250, 118, 36, '#7cc36a'); c.globalAlpha = 1; }
      if (o.what !== 'ijo') C.items.forEach(function (b) {
        if (o.what === 'bath') { c.globalAlpha = 0.8; A.circ(c, b.x, b.y, b.r, '#fff'); A.circ(c, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, '#cfeaff'); c.globalAlpha = 1; }
        else A.heart(c, b.x, b.y, b.r * 0.6, '#ff8fa3');
      });
      bar(c, C.v);
    } else if (t === 'lull') {
      at(c, 200, 190, 2, function () { A.baby(c, { i: o.i, stage: stageOf(o.i), lying: true, t: T0, mood: C.t > 4 || C.end >= 0 ? 'sleep' : 'calm' }); });
      A.crib(c, 180, 250, true);
      c.textAlign = 'center'; c.fillStyle = '#ffe6c4'; c.font = 'italic 22px Fraunces, Georgia, serif'; c.fillText(o.song, 200, 44);
      A.line(c, [20, 355, 380, 355], 'rgba(255,255,255,.3)', 3);
      c.strokeStyle = '#ffe08a'; c.lineWidth = 5; c.beginPath(); c.arc(90, 355, 30, 0, TAU); c.stroke();
      C.notes.forEach(function (n) {
        var nx = 90 + (n.at - C.t) * 150;
        if (nx < 20 || nx > 390) return;
        if (n.hit) A.heart(c, nx, 355 - (C.t - n.at) * 60, 14, '#ff8fa3');
        else { A.oval(c, nx, 357, 15, 11, '#fff', -0.3); A.line(c, [nx + 13, 355, nx + 13, 312, nx + 27, 322], '#fff', 5); }
      });
      bar(c, C.n / 8);
    } else if (t === 'peek') {
      at(c, 200, 410, 3, function () { A.baby(c, { i: o.i, stage: 1, t: T0, mood: C.closed ? 'calm' : 'joy' }); });
      var gap = C.closed ? 0 : 86;
      [-1, 1].forEach(function (s) { A.oval(c, 200 + s * (38 + gap), 196 + (C.closed ? 0 : 30), 44, 54, S.who === 'her' ? '#d9a178' : '#efbf9b', s * 0.25); for (var k = 0; k < 4; k++) A.line(c, [200 + s * (14 + gap + k * 16), 176 + (C.closed ? 0 : 30), 200 + s * (12 + gap + k * 16), 130 + (C.closed ? 0 : 30) + Math.abs(k - 1.5) * 8], S.who === 'her' ? '#d9a178' : '#efbf9b', 15); });
      c.textAlign = 'center'; c.fillStyle = '#ffe6c4'; c.font = 'italic 34px Fraunces, Georgia, serif';
      c.fillText(C.closed ? (lang === 'tr' ? 'Ceee…' : lang === 'id' ? 'Ciluk…' : 'Peek…') : (lang === 'tr' ? 'eee!' : lang === 'id' ? 'ba!' : 'a-boo!'), 200, 70);
      bar(c, C.n / 3);
    } else if (t === 'throw') {
      c.save(); A.rr(c, 0, 0, 400, 420, 34); c.clip(); A.view(c, -200, -40, 800, 500, T0 + 3, S.clock, weather()); c.restore();
      C.items.forEach(function (s) {
        var u = Math.min(1, s.t), px = 200 + (s.x - 200) * u, py = 420 + (s.y - 420) * u - Math.sin(u * PI) * 60;
        if (s.t < 1) at(c, px, py, 1.3, function () { c.rotate(T0 * 8); A.item(c, 'simit', T0); });
        var gx = s.x + (1 - u) * 190 + (s.t > 1 ? -(s.t - 1) * 200 : 0), gy = s.y - (1 - u) * 80, fl = Math.sin(T0 * 14) * 16;
        A.oval(c, gx, gy, 24, 13, '#fff'); A.circ(c, gx - 22, gy - 8, 10, '#fff'); A.poly(c, [gx - 31, gy - 9, gx - 45, gy - 5, gx - 30, gy - 3], '#ffb72c'); A.circ(c, gx - 24, gy - 11, 2.4, '#222');
        A.poly(c, [gx - 6, gy - 4, gx + 18, gy - 34 + fl, gx + 14, gy], '#dfe4f2');
      });
      at(c, 80, 470, 1.1, function () { A.person(c, { who: S.who, outfit: look[S.who], hair: look.hair, t: T0, pose: 'cheer' }); });
      bar(c, C.n / 6);
    } else if (t === 'walk') {
      c.save(); A.rr(c, 0, 0, 400, 460, 34); c.clip();
      A.view(c, -(C.v * 0.15) % 300, 0, 900, 380, T0, S.clock, weather());
      c.fillStyle = '#b4795a'; c.fillRect(0, 340, 400, 120);
      for (i = 0; i < 12; i++) A.line(c, [((i * 50 - C.v) % 600 + 600) % 600 - 40, 340, ((i * 50 - C.v) % 600 + 600) % 600 - 80, 460], 'rgba(60,30,20,.3)', 3);
      C.items.forEach(function (it) { if (it.got) return; var x = it.x - C.v; if (x > 420) return; if (it.heart) A.heart(c, x, 320 + Math.sin(T0 * 3 + it.x) * 8, 15, '#ff6f9d'); else A.oval(c, x, 388, 14, 7, '#e8a23c', Math.sin(it.x)); });
      at(c, 70, 410, 0.9, function () { A.person(c, { who: S.who, outfit: look[S.who], hair: look.hair, t: T0, walk: finger.down, hold: 'leash', mood: 'joy' }); });
      at(c, 170, 412, 1, function () { A.dog(c, { t: T0, kind: Math.max(0, S.dog), walk: finger.down, mood: 'joy' }); });
      c.restore();
      bar(c, C.v / 1900);
    }
    if (C.end >= 0) for (var key in C.hit) if (key.charAt(0) === 's') A.heart(c, C.hit[key].x, C.hit[key].y - (0.9 - C.end) * 90, 13, '#ffb4c4');
    c.restore();
  }

  /* ───── activities ───── */
  function cookDone(f) {
    return function () {
      photo('cook', { f: f });
      var x = 2560; partner().tx = x - 100; partner().pose = 'stand';
      toast(T('cooked', { f: T(f) })); me().mood = 'joy'; burst(x, 380, 10, 'petal');
      did('cook', 7, x);
    };
  }
  function cookMenemen() { me().pose = 'stir'; me().hold = 'spoon'; craft('crack', { title: T('menemen') }, function () { craft('stir', { what: 'menemen', title: T('menemen') }, cookDone('menemen')); }); }
  function cookCoto() { me().pose = 'stir'; me().hold = 'spoon'; craft('stir', { what: 'coto', title: T('coto') }, cookDone('coto')); }
  function cookEpe() { craft('press', { title: T('epe') }, function () { craft('stir', { what: 'sauce', title: T('epe') }, cookDone('epe')); }); }
  function cookIjo() { craft('rub', { what: 'ijo', title: T('ijo') }, cookDone('ijo')); }
  function brew() {
    me().pose = 'pour';
    craft('pour', { tea: true, title: T('brew') }, function () {
      photo('tea'); toast(T('teaDone')); sfx('clink'); me().pose = 'hold'; me().hold = 'glass'; partner().tx = me().x - 110; partner().hold = 'glass';
      did('tea', 6);
    });
  }
  function potMenu(i) {
    var p = S.pots[i];
    if (!p.k) {
      openSheet(T('plant'), Object.keys(A.FLOWERS).map(function (k) {
        return { label: T(k), fn: function () { p.k = k; p.s = 1; p.wet = 0; sfx('pop'); burst(POTX[i], 530, 8, 'petal'); addHearts(2, POTX[i]); } };
      }));
      return;
    }
    var btns = [{
      label: T('water'), off: p.wet > 0, fn: function () {
        me().pose = 'pour'; me().hold = 'can';
        craft('water', { pot: p, title: T(p.k) }, function () {
          var before = p.s; p.s = Math.min(3, p.s + 1); p.wet = 14;
          if (before < 3 && p.s === 3) { toast(T('bloomed', { f: T(p.k) })); photo('bloom', { f: p.k }); }
          did('water', before < 3 ? 5 : 2, POTX[i]);
        });
      }
    }];
    if (p.s >= 3) btns.push({
      label: T('pick'), fn: function () {
        me().hold = 'flowers'; me().pose = 'hold'; p.k = ''; p.s = 0; sfx('win'); burst(POTX[i], 420, 16, 'petal'); addHearts(6, POTX[i]);
      }
    });
    openSheet(T(p.k), btns, p.wet > 0 ? T('wet') : '');
  }
  function together(x, pose, mood, secs, after) {
    var a = me(), b = partner();
    b.tx = x + 44; a.tx = null;
    scene = { t: 0, secs: secs, x: x, pose: pose, mood: mood, after: after, a: a, b: b };
    mode = 'scene';
  }
  var scene = null;
  function sceneUpdate(dt) {
    var s = scene;
    var coming = s.b.tx !== null;
    if (coming) { s.b.walking = walker(s.b, 420, dt); return; }
    s.b.walking = false;
    if (!s.t) { s.a.x = s.x - 44; s.a.dir = 1; s.b.dir = s.pose === 'sit' ? 1 : -1; s.a.pose = s.b.pose = s.pose; s.a.mood = s.b.mood = s.mood; sfx('heart'); }
    s.t += dt;
    if (Math.random() < dt * 5) burst(s.x, 300, 1);
    if (s.t >= s.secs) {
      scene = null; mode = 'play';
      s.a.pose = s.b.pose = 'stand'; s.a.mood = s.b.mood = '';
      if (s.after) s.after();
    }
  }
  function hug(x) { together(x, 'hug', 'joy', 3, function () { photo('hug'); toast(T('hugged')); did('hug', 5, x); }); }
  function sitBench() { together(BENCH, 'sit', 'joy', 6, function () { photo('sit'); toast(T('sat')); did('sit', 7, BENCH); }); }
  function sleepNight() {
    S.clock = 0.72;
    together(460, 'sit', 'sleep', 3.5, function () { S.clock = 0.04; newDay(); toast(T('slept')); addHearts(2, 460); });
  }
  function adopt() {
    var html = '<h2>' + esc(T('adopt')) + '</h2><p>' + esc(T('shelter')) + '</p><div class="yv-dogs">';
    for (var i = 0; i < 3; i++) html += '<canvas width="200" height="170" id="yv-dog-' + i + '"></canvas>';
    var btns = [0, 1, 2].map(function (k) {
      return {
        label: String(k + 1), fn: function () {
          openModal('<h2>' + esc(T('nameIt')) + '</h2><div class="yv-names"><label>' + esc(T('dog')) + '<input id="yv-dogname" maxlength="14" autocomplete="off" value="' + esc(S.names.dog) + '"></label></div>', [{
            label: T('done'), fn: function () {
              var el = $('yv-dogname'); var v = el && el.value ? String(el.value).trim() : '';
              if (v) S.names.dog = v.slice(0, 14);
              S.dog = k; DOG.x = 1450; DOG.tx = me().x - 90; DOG.mood = 'joy';
              closeModal(); photo('adopt'); toast(T('adopted', { n: S.names.dog })); sfx('woof'); burst(DOG.x, 480, 26, 'petal'); addHearts(10, DOG.x);
            }
          }]);
        }
      };
    });
    btns.push({ label: T('close'), cls: 'ghost', fn: closeModal });
    openModal(html + '</div>', btns, 'wide');
    [0, 1, 2].forEach(function (k) {
      var cv = $('yv-dog-' + k);
      if (!cv || !cv.getContext) return;
      var c = cv.getContext('2d');
      A.box(c, 0, 0, 200, 170, 20, '#f3d9cf'); c.save(); c.translate(80, 150); c.scale(1.2, 1.2); A.dog(c, { kind: k, t: k + 1, mood: k === 1 ? '' : 'joy' }); c.restore();
      c.fillStyle = '#3a2440'; c.font = '800 22px Manrope, sans-serif'; c.fillText(String(k + 1), 14, 28);
    });
  }
  function walkDog() { craft('walk', { title: S.names.dog }, function () { photo('walk'); toast(T('walked', { n: S.names.dog })); sfx('woof'); did('dog', 9); }); }
  function catMenu() {
    openSheet(S.names.cat, [
      { label: T('pet'), fn: function () { craft('rub', { what: 'cat', title: S.names.cat }, function () { CAT.mood = 'joy'; CAT.moodT = 4; sfx('meow'); did('cat', 4, CAT.x); }); } },
      { label: T('feed'), fn: function () { sfx('meow'); CAT.mood = 'joy'; CAT.moodT = 4; burst(CAT.x, 520, 6, 'petal'); did('cat', 3, CAT.x); } }
    ]);
  }
  function dogMenu() {
    openSheet(S.names.dog, [
      { label: T('pet'), fn: function () { craft('rub', { what: 'dog', title: S.names.dog }, function () { DOG.mood = 'joy'; DOG.moodT = 4; sfx('woof'); did('dog', 4, DOG.x); }); } },
      { label: T('feed'), fn: function () { sfx('woof'); DOG.mood = 'joy'; DOG.moodT = 4; burst(DOG.x, 520, 6, 'petal'); did('dog', 3, DOG.x); } },
      { label: T('walk'), fn: walkDog }
    ]);
  }
  function babyMenu(i) {
    var n = S.names['b' + i], x = CRIBX[i];
    function after(h) { return function () { KIDS[i].mood = 'joy'; KIDS[i].moodT = 3; careBaby(i); did('baby', h, x); }; }
    openSheet(n, [
      { label: T('bottle'), fn: function () { me().pose = 'hold'; me().hold = 'bottle'; craft('pour', { i: i, title: n }, after(5)); } },
      { label: T('mama'), off: stageOf(i) < 1, fn: function () { me().pose = 'stir'; craft('stir', { what: 'mama', title: n }, after(5)); } },
      { label: T('bath'), fn: function () { craft('rub', { what: 'bath', i: i, title: n }, after(5)); } },
      { label: T('lullaby') + ' · ' + T(i % 2 ? 'nina' : 'dandini'), fn: function () { craft('lull', { i: i, title: n, song: T(i % 2 ? 'nina' : 'dandini') }, function () { KIDS[i].mood = 'sleep'; KIDS[i].moodT = 20; careBaby(i); did('baby', 6, x); }); } },
      { label: T('peek'), fn: function () { craft('peek', { i: i, title: n }, after(4)); } }
    ]);
  }
  function wardrobe() {
    var who = S.who;
    var btns = [{ label: T('wardrobe'), fn: function () { S.look[who] = (S.look[who] + 1) % A.OUTFITS[who].length; burst(me().x, 380, 8, 'petal'); save(); wardrobe(); } }];
    if (who === 'her') btns.push({ label: T('hair'), fn: function () { S.look.hair = (S.look.hair + 1) % 3; save(); wardrobe(); } });
    openSheet(T('closet') + ' · ' + S.names[who], btns);
  }

  /* ───── hotspots ───── */
  function spots() {
    var list = [
      { id: 'closet', x: 125, y: 420, w: 190, h: 340, stand: 210, fn: wardrobe },
      { id: 'bed', x: 440, y: 510, w: 330, h: 160, stand: 430, fn: function () { openSheet(T('bed'), [{ label: T('sleep'), fn: sleepNight }, { label: T('hug'), fn: function () { hug(460); } }]); } },
      { id: 'door', x: 1444, y: 440, w: 130, h: 320, stand: 1470, fn: function () { openSheet(T('door'), [S.dog < 0 ? { label: T('adopt'), fn: adopt } : { label: T('walk'), fn: walkDog }]); } },
      { id: 'frames', x: 2010, y: 240, w: 150, h: 130, stand: 1990, fn: album },
      { id: 'sofa', x: 1790, y: 510, w: 420, h: 150, stand: 1790, fn: function () { openSheet(T('sofa'), [{ label: T('hug'), fn: function () { hug(1790); } }, { label: T('rest'), fn: function () { together(1760, 'sit', 'joy', 4, function () { did('hug', 3, 1760); }); } }]); } },
      { id: 'teapot', x: 2350, y: 400, w: 210, h: 150, stand: 2290, fn: function () { openSheet(T('teapot'), [{ label: T('brew'), fn: brew }]); } },
      { id: 'stove', x: 2610, y: 420, w: 200, h: 140, stand: 2545, fn: function () { openSheet(T('stove'), [{ label: T('menemen'), fn: cookMenemen }, { label: T('coto'), fn: cookCoto }]); } },
      { id: 'banana', x: 2790, y: 420, w: 140, h: 140, stand: 2730, fn: function () { openSheet(T('banana'), [{ label: T('epe'), fn: cookEpe }, { label: T('ijo'), fn: cookIjo }]); } },
      { id: 'rail', x: 3840, y: 440, w: 110, h: 200, stand: 3825, fn: function () { openSheet(T('rail'), [{ label: T('gulls'), fn: function () { me().pose = 'wave'; craft('throw', { title: T('gulls') }, function () { did('gull', 5); }); } }]); } },
      { id: 'bench', x: BENCH, y: 520, w: 250, h: 140, stand: BENCH - 80, fn: function () { openSheet(T('bench'), [{ label: T('sit'), fn: sitBench }, { label: T('hug'), fn: function () { hug(BENCH - 90); } }]); } }
    ];
    POTX.forEach(function (x, i) { list.push({ id: 'pot' + i, x: x, y: 520, w: 100, h: 180, stand: x - 58, fn: function () { potMenu(i); } }); });
    S.babies.forEach(function (b, i) {
      var k = KIDS[i], x = stageOf(i) >= 2 ? k.x : CRIBX[i];
      list.push({ id: 'b' + i, x: x, y: 520, w: 140, h: 170, stand: x - 75, fn: function () { babyMenu(i); } });
    });
    list.push({ id: 'cat', x: CAT.x, y: 570, w: 100, h: 90, stand: CAT.x - 80, fn: catMenu });
    if (S.dog >= 0) list.push({ id: 'dog', x: DOG.x, y: 550, w: 120, h: 110, stand: DOG.x - 90, fn: dogMenu });
    var p = partner();
    list.push({ id: 'partner', x: p.x, y: 480, w: 100, h: 250, stand: p.x - 90, fn: function () { openSheet(S.names[S.who === 'her' ? 'him' : 'her'], [{ label: T('hug'), fn: function () { hug(partner().x - 40); } }, { label: T('other'), fn: swap }]); } });
    return list;
  }
  function spotAt(wx, wy) {
    var list = spots(), best = null;
    for (var i = list.length - 1; i >= 0; i--) {
      var s = list[i];
      if (Math.abs(wx - s.x) <= s.w / 2 && Math.abs(wy - s.y) <= s.h / 2) { best = s; break; }
    }
    return best;
  }
  function use(s) { closeSheet(); goTo(s.stand, function () { me().dir = s.x >= me().x ? 1 : -1; sfx('pop'); s.fn(); }); }
  function swap() {
    closeSheet(); pending = null; me().tx = null; me().pose = 'stand'; me().hold = null;
    S.who = S.who === 'her' ? 'him' : 'her';
    me().tx = null; partner().pose = 'stand'; partner().hold = null; camFree = 0; hud(); save();
    burst(me().x, 330, 6);
  }

  /* ───── input ───── */
  var drag = null;
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function local(p) { var xf = craftXf(); return { x: (p.x - xf.x) / xf.k, y: (p.y - xf.y) / xf.k }; }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault(); audio();
    if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* not capturable */ } }
    var p = pos(e);
    if (mode === 'craft') { var l = local(p); finger.down = true; finger.lx = l.x; finger.ly = l.y; C.ang = null; C.px = undefined; craftDown(l.x, l.y); return; }
    if (mode === 'play') drag = { x: p.x, y: p.y, cam: cam, moved: false };
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = pos(e);
    if (mode === 'craft' && C) { var l = local(p); finger.lx = l.x; finger.ly = l.y; craftMove(l.x, l.y); return; }
    if (drag && mode === 'play') {
      var dx = p.x - drag.x;
      if (Math.abs(dx) > 10) drag.moved = true;
      if (drag.moved) { camFree = 5; cam = clampCam(drag.cam - dx / sc); }
    }
  });
  function up(e) {
    if (mode === 'craft') { finger.down = false; release(); return; }
    var d = drag; drag = null;
    if (!d || d.moved || mode !== 'play' || e.type === 'pointercancel') return;
    var p = pos(e), wx = p.x / sc + cam - viewW() / 2, wy = (p.y - oy) / sc;
    var s = spotAt(wx, wy);
    if (s) use(s); else { closeSheet(); goTo(wx); }
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  window.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'INPUT') return;
    var k = e.key;
    if (k === 'Escape') { if (mode === 'craft') endCraft(false); else if (mode === 'modal') closeModal(); else closeSheet(); return; }
    if (mode === 'craft' && (k === ' ' || k === 'Enter')) {
      e.preventDefault();
      if (!e.repeat) { finger.down = true; var t = C.type, i; if (t === 'crack') { for (i = 0; i < 3; i++) if (!C.hit[i]) { craftDown(100 + i * 100, 120); break; } } else if (t === 'press') { for (i = 0; i < 3; i++) if ((C.hit[i] || 0) < 3) { craftDown(90 + i * 110, 270); break; } } else craftDown(200, 140); }
      if (C && (C.type === 'stir' || C.type === 'rub')) { C.v = Math.min(1, C.v + 0.04); C.spin += 0.5; if (C.v >= 1) win(); }
      return;
    }
    if (mode !== 'play') return;
    if (k === 'ArrowLeft' || k === 'a') { camFree = 0; goTo(me().x - 120); }
    else if (k === 'ArrowRight' || k === 'd') { camFree = 0; goTo(me().x + 120); }
    else if (k === 'Tab') { e.preventDefault(); swap(); }
    else if ((k === 'Enter' || k === ' ') && e.target === document.body) {
      var near = null;
      spots().forEach(function (s) { if (s.id !== 'partner' && (!near || Math.abs(s.x - me().x) < Math.abs(near.x - me().x))) near = s; });
      if (near) { e.preventDefault(); use(near); }
    }
  });
  window.addEventListener('keyup', function (e) { if (mode === 'craft' && (e.key === ' ' || e.key === 'Enter')) { finger.down = false; release(); } });
  $('yv-swap').addEventListener('click', function () { audio(); if (mode === 'play') swap(); });
  $('yv-menu').addEventListener('click', function () { audio(); if (mode === 'play' || mode === 'modal') menu(); });
  $('yv-skip').addEventListener('click', function () { endCraft(false); });
  $('yv-sound').addEventListener('click', function () {
    muted = !muted; audio();
    if (master) master.gain.value = muted ? 0 : 0.55;
    try { localStorage.setItem('yuva_mute', muted ? '1' : '0'); } catch (e) { /* storage off */ }
    hud();
  });
  var roomBtns = $('yv-rooms');
  function paintRooms() {
    var names = { bed: T('bed'), nursery: T('baby'), living: T('sofa'), kitchen: T('stove'), balcony: T('rail') };
    var lbl = { tr: ['Yatak odası', 'Bebek odası', 'Salon', 'Mutfak', 'Balkon'], id: ['Kamar', 'Kamar bayi', 'Ruang tamu', 'Dapur', 'Balkon'], en: ['Bedroom', 'Nursery', 'Living room', 'Kitchen', 'Balcony'] }[lang];
    roomBtns.innerHTML = A.ROOMS.map(function (r, i) { return '<button type="button" data-room="' + i + '" title="' + esc(names[r.id]) + '">' + esc(lbl[i]) + '</button>'; }).join('');
  }
  roomBtns.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b || mode !== 'play') return;
    audio();
    var r = A.ROOMS[+b.getAttribute('data-room')];
    closeSheet(); goTo(r.x + r.w / 2);
  });

  /* ───── loop ───── */
  function clampCam(x) { var half = viewW() / 2; return viewW() >= A.W ? A.W / 2 : Math.max(half, Math.min(A.W - half, x)); }
  function update(dt) {
    time += dt;
    if (mode !== 'title') {
      if (mode !== 'modal' && mode !== 'scene') {
        S.clock += dt / DAYLEN;
        if (S.clock >= 1) { S.clock -= 1; newDay(); }
      }
      S.pots.forEach(function (p) { if (p.wet > 0) p.wet = Math.max(0, p.wet - dt); });
    }
    if (mode === 'craft' && C) craftUpdate(dt);
    if (mode === 'scene') sceneUpdate(dt);
    var p = me(), o = partner();
    p.walking = walker(p, 330, dt);
    if (!p.walking && pending && p.tx === null) arrive();
    if (mode === 'play') {
      if (o.pose === 'stand') {
        var room = o.x > 2900 ? [2980, 3780] : o.x > 2200 ? [2260, 2840] : o.x > 1360 ? [1500, 2140] : [700, 1300];
        wander(o, room[0], room[1], 110, dt);
        /* partner drifts to follow after a while */
        if (o.tx === null && Math.abs(o.x - p.x) > 900 && Math.random() < dt * 0.2) o.tx = p.x + (o.x > p.x ? 260 : -260);
      } else o.walking = walker(o, 200, dt);
    }
    CAT.walking = false;
    if (mode !== 'modal') {
      wander(CAT, 1420, 2850, 80, dt);
      if (S.dog >= 0) wander(DOG, 1420, 2850, 110, dt);
      S.babies.forEach(function (b, i) { if (stageOf(i) >= 2 && KIDS[i].mood !== 'sleep') wander(KIDS[i], 700, 1300, 45, dt); else { KIDS[i].x = CRIBX[i]; KIDS[i].walking = false; KIDS[i].tx = null; } });
    }
    [CAT, DOG].concat(KIDS).forEach(function (a) { if (a.moodT > 0) { a.moodT -= dt; if (a.moodT <= 0) a.mood = ''; } });
    if (camFree > 0) camFree -= dt;
    else { var target = mode === 'scene' && scene ? scene.x : p.x; cam += (clampCam(target) - cam) * Math.min(1, dt * 4); }
    cam = clampCam(cam);
    for (var i = FX.length - 1; i >= 0; i--) {
      var f = FX[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.kind === 'petal' ? 90 : 12) * dt;
      if (f.life <= 0) FX.splice(i, 1);
    }
    if (FX.length > 160) FX.splice(0, FX.length - 160);
    updateToast(dt);
    music();
  }
  function actor(c, x, y, s, fn) { c.save(); c.translate(x, y); c.scale(s, s); fn(); c.restore(); }
  function shadow(c, x, rx) { A.oval(c, x, FLOOR + 36, rx, rx * 0.18, 'rgba(30,8,30,.24)'); }
  function draw() {
    var c = g;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var day = S.clock, wx = weather(), n = A.night(day), GY = FLOOR + 40;
    c.fillStyle = '#2a1a34'; c.fillRect(0, 0, VW, VH);
    var left = cam - viewW() / 2;
    c.save(); c.translate(-left * sc, oy); c.scale(sc, sc);
    var vis = function (x, w) { return x + w > left - 60 && x < left + viewW() + 60; };
    /* sky above the house on tall screens */
    if (oy > 2) { c.fillStyle = '#3a2440'; c.fillRect(left - 10, -oy / sc, viewW() + 20, oy / sc + 1); c.fillStyle = '#e9c079'; c.fillRect(left - 10, -6, viewW() + 20, 6); }
    A.ROOMS.forEach(function (r) {
      if (!vis(r.x, r.w)) return;
      if (r.id === 'balcony') A.view(c, r.x, 0, r.w, FLOOR, time, day, wx);
      c.drawImage(roomLayer(r), r.x - 22, 0, r.w + 44, 720);
      if (r.id === 'living') {
        c.save(); A.rr(c, r.x + 284, 154, 292, 222, 10); c.clip(); A.view(c, r.x + 284 - 40, 130, 380, 260, time + 9, day, wx); c.restore();
        A.line(c, [r.x + 430, 154, r.x + 430, 376], '#7a4a3a', 8);
        poly2(c, r.x + 270, 1); poly2(c, r.x + 590, -1);
      }
    });
    /* pots */
    S.pots.forEach(function (p, i) { if (vis(POTX[i] - 50, 100)) A.pot(c, POTX[i], GY, p.k, p.s, time, p.wet > 0); });
    /* cribs and babies */
    [0, 1, 2].forEach(function (i) {
      var has = i < S.babies.length, st = stageOf(i), x = CRIBX[i];
      A.crib(c, x, GY, false);
      if (has && st < 2) actor(c, x + (st ? 0 : 8), GY - 44, 0.95, function () { A.baby(c, { i: i, stage: st, lying: !st || KIDS[i].mood === 'sleep', t: time, mood: KIDS[i].mood || 'calm' }); });
      A.crib(c, x, GY, true);
      if (has) label(c, S.names['b' + i], st >= 2 ? KIDS[i].x : x, st >= 2 ? GY - 138 : GY - 156);
    });
    ['her', 'him'].forEach(function (who) {
      var p = P[who], mine = who === S.who, sit = p.pose === 'sit';
      shadow(c, p.x, 46);
      actor(c, p.x, GY - (sit ? 14 : 0), 1.06, function () { A.person(c, { who: who, outfit: S.look[who], hair: S.look.hair, dir: p.dir, t: time, walk: p.walking, pose: p.pose, mood: p.mood, hold: p.hold }); });
      if (mine && mode === 'play') { var yy = GY - 272 + Math.sin(time * 4) * 5; A.poly(c, [p.x - 11, yy, p.x + 11, yy, p.x, yy + 14], '#ffe08a'); }
    });
    S.babies.forEach(function (b, i) {
      if (stageOf(i) < 2) return;
      var k = KIDS[i];
      shadow(c, k.x, 26);
      actor(c, k.x, GY + 6, 0.95, function () { A.baby(c, { i: i, stage: 2, lying: k.mood === 'sleep', t: time, walk: k.walking, dir: k.dir, mood: k.mood || 'calm' }); });
    });
    shadow(c, CAT.x, 36); actor(c, CAT.x, GY + 14, 1, function () { A.cat(c, { t: time, dir: CAT.dir, walk: CAT.walking, mood: CAT.mood || (n > 0.8 && !CAT.walking ? 'sleep' : '') }); });
    if (S.dog >= 0) { shadow(c, DOG.x, 46); actor(c, DOG.x, GY + 18, 1, function () { A.dog(c, { t: time, kind: S.dog, dir: DOG.dir, walk: DOG.walking, mood: DOG.mood }); }); }
    /* night wash with warm lamps */
    if (n > 0.02) {
      c.fillStyle = 'rgba(14,8,48,' + (n * 0.34).toFixed(3) + ')'; c.fillRect(Math.max(0, left - 10), 0, viewW() + 20, 720);
      c.globalCompositeOperation = 'lighter';
      [[460, 180], [1800, 120], [2560, 140]].forEach(function (l) { if (vis(l[0] - 250, 500)) A.glow(c, l[0], l[1] + 60, 280, 'rgba(120,70,30,' + (n * 0.5).toFixed(3) + ')'); });
      c.globalCompositeOperation = 'source-over';
    }
    FX.forEach(function (f) {
      c.globalAlpha = Math.max(0, Math.min(1, f.life));
      if (f.kind === 'petal') A.oval(c, f.x, f.y, f.s * 0.8, f.s * 0.4, f.s > 9 ? '#ffb4c4' : '#fff1dc', f.life * 4);
      else A.heart(c, f.x, f.y, f.s, '#ff7d9c');
      c.globalAlpha = 1;
    });
    c.restore();
    if (mode === 'craft' && C) craftDraw(c);
  }
  function poly2(c, x, s) { A.poly(c, [x, 146, x + 54 * s, 146, x + 14 * s, 300, x + 40 * s, 398, x, 398], '#e96f83'); A.line(c, [x + 4 * s, 300, x + 22 * s, 300], '#ffe08a', 6); }
  function label(c, s, x, y) {
    c.font = '800 17px Manrope, sans-serif'; c.textAlign = 'center';
    var w = (c.measureText(s) || { width: 60 }).width + 20;
    A.box(c, x - w / 2, y - 18, w, 25, 12, 'rgba(30,14,44,.6)');
    c.fillStyle = '#fff1dc'; c.fillText(s, x, y);
  }

  var lastT = 0, raf = 0, hudT = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    update(dt); draw();
    hudT += dt; if (hudT > 2) { hudT = 0; hud(); save(); }
    raf = window.requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (window.cancelAnimationFrame) window.cancelAnimationFrame(raf); raf = 0; save(); if (AC) AC.suspend(); }
    else if (!raf) { lastT = 0; if (AC) AC.resume(); raf = window.requestAnimationFrame(frame); }
  });

  /* ───── start ───── */
  function title() {
    openModal('<p class="yv-eyebrow">ISTANBUL ⇄ MAKASSAR</p><h1>' + esc(T('title')) + '</h1><p>' + esc(T('sub')) + '</p><p class="small">' + esc(T('tip')) + '</p>', [{
      label: T('start'), fn: function () { audio(); mode = 'play'; closeModal(); sfx('win'); }
    }], 'title');
  }
  function relang() { readLang(); document.documentElement.lang = lang; document.title = TXT[lang].title; hud(); paintRooms(); if (mode === 'title') title(); }
  window.addEventListener('storage', relang);
  document.addEventListener('langchange', relang);
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', save);

  if (!S.req.length) newRequests();
  resize();
  cam = clampCam(me().x);
  relang();
  raf = window.requestAnimationFrame(frame);

  if (DEMO || params.has('debug')) window.__yuva = {
    S: S, P: P, spots: spots, use: use, update: update, draw: draw, swap: swap, menu: menu, album: album, decor: decor, names: names,
    mode: function () { return mode; }, craft: function () { return C; }, craftDown: craftDown, craftMove: craftMove, finger: finger, release: release, local: craftXf, newDay: newDay
  };
})();
