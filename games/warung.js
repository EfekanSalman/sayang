/* Warung Kita — a tiny Istanbul çay ocağı meets a Makassar warung. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var cv = document.getElementById('stage'), ctx = cv.getContext('2d');
  var screenEl = document.getElementById('screen'), backBtn = document.getElementById('backBtn');
  var soundBtn = document.getElementById('soundBtn'), pauseBtn = document.getElementById('pauseBtn');
  var params = new URLSearchParams(location.search);
  var testDay = parseInt(params.get('day'), 10) || 0, readOnly = testDay > 0 || params.has('debug');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { if (readOnly) return; try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ───── texts ───── */
  var TXT = {
    tr: {
      back: '← Oyunlar', sOn: 'Ses açık', sOff: 'Ses kapalı', pause: 'Duraklat', paused: 'Mola', resume: 'Devam', quit: 'Dükkândan çık',
      kicker: 'İstanbul çay ocağı × Makassar warung', title: 'Warung Kita', lead: 'Deniz ile Ayu küçücük bir dükkân açtı. Sen de tezgâhtasın: siparişi gör, elinle hazırla, sıcak sıcak götür.',
      open: 'Dükkânı aç', cont: 'güne devam', shop: 'Dükkânı döşe', album: 'Albüm', day: 'Gün', rush: 'Yoğun saat! Bahşiş iki kat', combo: 'Kombo',
      perfect: 'Tam kıvamında!', good: 'Güzel', meh: 'Olur olur', ready: 'Tepside!', wait: 'Biraz daha…', trayFull: 'Tepsi dolu', nobody: 'İsteyen yok — kediye vermek için tekrar dokun', toCat: 'Kedi çok memnun', left: 'Sonra yine gelirim', newRecipe: 'Yeni tarif', start: 'Güne başla', chooseR: 'Aşağıdan bir tarif seç', cancel: 'Vazgeç', skip: 'Geç',
      done: 'gün bitti', served: 'müşteri', earned: 'kazanç', tips: 'bahşiş', best: 'en uzun kombo', next: 'Sıradaki gün', home: 'Ana ekran', upg: 'Ekipman', deco: 'Dekor', buy: 'Al', owned: 'Alındı', use: 'Kullan', using: 'Kullanılıyor', close: 'Kapat', empty: 'Henüz fotoğraf yok.', goal: 'hedef', goalHit: 'Hedef tamam!',
      how: { hold: 'Basılı tut, çizgiler arasında bırak', tap: 'Dokun, dokun!', stir: 'Parmağınla karıştır', drag: 'Sürükle (ya da dokun)', swipe: 'Aşağı doğru bastır', wait: 'Yeşile gelince dokun' }
    },
    id: {
      back: '← Permainan', sOn: 'Suara aktif', sOff: 'Suara mati', pause: 'Jeda', paused: 'Istirahat', resume: 'Lanjut', quit: 'Keluar warung',
      kicker: 'Kedai teh Istanbul × warung Makassar', title: 'Warung Kita', lead: 'Deniz dan Ayu membuka warung mungil. Kamu ikut di balik meja: lihat pesanan, racik dengan tanganmu, antar selagi hangat.',
      open: 'Buka warung', cont: 'lanjut hari', shop: 'Hias warung', album: 'Album', day: 'Hari', rush: 'Jam ramai! Tip dua kali lipat', combo: 'Kombo',
      perfect: 'Pas sekali!', good: 'Enak', meh: 'Boleh juga', ready: 'Di nampan!', wait: 'Sebentar lagi…', trayFull: 'Nampan penuh', nobody: 'Belum ada yang pesan — ketuk lagi untuk kucing', toCat: 'Si kucing senang', left: 'Nanti saya mampir lagi', newRecipe: 'Resep baru', start: 'Mulai hari', chooseR: 'Pilih resep di bawah', cancel: 'Batal', skip: 'Lewati',
      done: 'selesai', served: 'pelanggan', earned: 'pendapatan', tips: 'tip', best: 'kombo terpanjang', next: 'Hari berikutnya', home: 'Layar utama', upg: 'Peralatan', deco: 'Dekorasi', buy: 'Beli', owned: 'Sudah punya', use: 'Pakai', using: 'Dipakai', close: 'Tutup', empty: 'Belum ada foto.', goal: 'target', goalHit: 'Target tercapai!',
      how: { hold: 'Tahan, lepas di antara garis', tap: 'Ketuk, ketuk!', stir: 'Aduk dengan jarimu', drag: 'Seret (atau ketuk)', swipe: 'Tekan ke bawah', wait: 'Ketuk saat hijau' }
    },
    en: {
      back: '← Games', sOn: 'Sound on', sOff: 'Sound off', pause: 'Pause', paused: 'Break', resume: 'Resume', quit: 'Leave the shop',
      kicker: 'Istanbul tea stall × Makassar warung', title: 'Warung Kita', lead: 'Deniz and Ayu opened a tiny shop. You are behind the counter too: read the order, make it by hand, serve it warm.',
      open: 'Open the shop', cont: 'continue day', shop: 'Decorate', album: 'Album', day: 'Day', rush: 'Rush hour! Double tips', combo: 'Combo',
      perfect: 'Just right!', good: 'Nice', meh: 'That will do', ready: 'On the tray!', wait: 'A bit more…', trayFull: 'Tray is full', nobody: 'No takers — tap again to feed the cat', toCat: 'Happy cat', left: 'I will come back later', newRecipe: 'New recipe', start: 'Start the day', chooseR: 'Pick a recipe below', cancel: 'Cancel', skip: 'Skip',
      done: 'complete', served: 'guests', earned: 'earnings', tips: 'tips', best: 'best combo', next: 'Next day', home: 'Home', upg: 'Equipment', deco: 'Decor', buy: 'Buy', owned: 'Owned', use: 'Use', using: 'In use', close: 'Close', empty: 'No photos yet.', goal: 'goal', goalHit: 'Goal reached!',
      how: { hold: 'Hold, let go between the lines', tap: 'Tap, tap!', stir: 'Stir with your finger', drag: 'Drag (or tap)', swipe: 'Press downwards', wait: 'Tap when green' }
    }
  };
  var lang = TXT[get('lang')] ? get('lang') : 'id', T = TXT[lang];
  function L3(a) { return a[lang === 'tr' ? 0 : lang === 'id' ? 1 : 2]; }

  /* ───── recipes: [step type, ingredient/target, label, options] ───── */
  function S(type, ing, label, o) { o = o || {}; o.type = type; o.ing = ing; o.label = label; return o; }
  var R = [
    { id: 'cay', day: 1, price: 12, name: ['Çay', 'Teh Turki', 'Turkish tea'], note: ['İnce belli bardakta, tavşan kanı.', 'Seduhan pekat dulu, baru air panas, di gelas lekuk.', 'Strong brew first, then hot water, in a tulip glass.'], vessel: 'glass', steps: [
      S('hold', 'dem', ['Demi koy', 'Tuang seduhan pekat', 'Pour the brew'], { lo: .25, hi: .42, col: '#6e1f0c' }),
      S('hold', 'water', ['Sıcak su ekle', 'Tambah air panas', 'Add hot water'], { lo: .76, hi: .93, col: '#c0461c', from: .34 }),
      S('drag', 'sugar', ['İki küp şeker', 'Dua kotak gula', 'Two sugar cubes'])] },
    { id: 'simit', day: 1, price: 16, name: ['Simit', 'Simit', 'Simit'], note: ['Pekmezli suya, susama, fırına.', 'Celup air pekmez, gulingkan di wijen, panggang.', 'Dip in molasses water, roll in sesame, bake.'], vessel: 'bowl', steps: [
      S('drag', 'dough', ['Halkayı pekmezli suya batır', 'Celup adonan ke air pekmez', 'Dip the ring in molasses water'], { fill: '#7a3e14' }),
      S('drag', 'dough2', ['Susama bula', 'Gulingkan di wijen', 'Roll it in sesame'], { fill: '#e9cf8f' }),
      S('wait', 'oven', ['Fırında nar gibi kızart', 'Panggang sampai keemasan', 'Bake until golden'], { t: 4 })] },
    { id: 'epe', day: 2, price: 24, name: ['Pisang epe', 'Pisang epe', 'Pisang epe'], note: ['Közde muz, bastırılır, palmiye şekeri sosu.', 'Pisang raja dibakar, dijepit pipih, disiram gula merah.', 'Charcoal banana, pressed flat, palm sugar sauce.'], vessel: 'grill', steps: [
      S('drag', 'banana', ['Muzu köze koy', 'Taruh pisang di bara', 'Put the banana on the coals']),
      S('wait', 'grill', ['Hafif közle', 'Bakar setengah matang', 'Half grill it'], { t: 3 }),
      S('swipe', 'press', ['Tahtayla bastır (epe!)', 'Jepit sampai pipih (epe!)', 'Press it flat (epe!)']),
      S('wait', 'grill', ['Bir daha közle', 'Bakar lagi', 'Grill once more'], { t: 3 }),
      S('hold', 'gula', ['Gula merah sosu dök', 'Siram saus gula merah', 'Pour palm sugar sauce'], { lo: .6, hi: .85, col: '#7b3306' })] },
    { id: 'menemen', day: 3, price: 30, name: ['Menemen', 'Menemen', 'Menemen'], note: ['Önce biber, sonra domates, en son yumurta.', 'Paprika hijau dulu, lalu tomat, terakhir telur.', 'Peppers first, then tomatoes, eggs last.'], vessel: 'pan', steps: [
      S('tap', 'pepper', ['Sivri biberi doğra', 'Iris paprika hijau', 'Chop the green peppers'], { n: 5 }),
      S('stir', 'pan', ['Tereyağında kavur', 'Tumis dengan mentega', 'Sauté in butter'], { d: 2.4 }),
      S('drag', 'tomato', ['Domatesi ekle', 'Masukkan tomat', 'Add tomatoes']),
      S('tap', 'egg', ['Üç yumurta kır', 'Pecahkan tiga telur', 'Crack three eggs'], { n: 3 }),
      S('stir', 'pan', ['Yavaşça karıştır', 'Aduk pelan', 'Stir gently'], { d: 1.8 })] },
    { id: 'ijo', day: 4, price: 34, name: ['Es pisang ijo', 'Es pisang ijo', 'Es pisang ijo'], note: ['Yeşil pandan hamurlu muz, sütlü pirinç peltesi, buz, kırmızı şurup.', 'Pisang berbalut adonan pandan, bubur sumsum, es serut, sirup merah, susu.', 'Pandan-wrapped banana, rice pudding, shaved ice, red syrup, milk.'], vessel: 'bowl', steps: [
      S('drag', 'sumsum', ['Bubur sumsum koy', 'Tuang bubur sumsum', 'Spoon in the rice pudding'], { fill: '#fbf3e2' }),
      S('drag', 'ijo', ['Yeşil muzu ekle', 'Masukkan pisang ijo', 'Add the green banana']),
      S('tap', 'ice', ['Buzu rendele', 'Serut esnya', 'Shave the ice'], { n: 6 }),
      S('hold', 'sirup', ['Kırmızı şurup gezdir', 'Siram sirup merah', 'Drizzle red syrup'], { lo: .5, hi: .75, col: '#e2294b' }),
      S('hold', 'milk', ['Yoğunlaştırılmış süt', 'Susu kental manis', 'Condensed milk'], { lo: .72, hi: .93, col: '#fff1cf', from: .6 })] },
    { id: 'coto', day: 5, price: 44, name: ['Coto Makassar', 'Coto Makassar', 'Coto Makassar'], note: ['Yer fıstıklı, baharatlı dana çorbası; yanında ketupat.', 'Kuah kacang berempah dengan daging, disantap bersama ketupat.', 'Spiced peanut beef soup, eaten with ketupat.'], vessel: 'bowl', steps: [
      S('tap', 'ketupat', ['Ketupatı dilimle', 'Potong ketupat', 'Slice the ketupat'], { n: 4 }),
      S('drag', 'meat', ['Haşlanmış eti koy', 'Masukkan daging rebus', 'Add the boiled beef']),
      S('hold', 'broth', ['Fıstıklı suyu doldur', 'Tuang kuah kacang', 'Ladle the peanut broth'], { lo: .7, hi: .9, col: '#8a5520' }),
      S('drag', 'onion', ['Kızarmış soğan serp', 'Tabur bawang goreng', 'Sprinkle fried shallots']),
      S('drag', 'lime', ['Misket limonu sık', 'Peras jeruk nipis', 'Squeeze the lime'])] },
    { id: 'kahve', day: 6, price: 28, name: ['Türk kahvesi', 'Kopi Turki', 'Turkish coffee'], note: ['Cezvede, kısık ateşte, köpüğü taşırmadan.', 'Di cezve, api kecil, jaga busanya.', 'In a cezve, low heat, mind the foam.'], vessel: 'cezve', steps: [
      S('drag', 'coffee', ['Kahveyi koy', 'Masukkan bubuk kopi', 'Add the ground coffee'], { fill: '#3a1d0e' }),
      S('hold', 'water', ['Fincan ölçüsü su', 'Air secangkir', 'One cup of water'], { lo: .55, hi: .72, col: '#5a2f14' }),
      S('stir', 'pan', ['Bir kere karıştır', 'Aduk sebentar', 'Give it a stir'], { d: 1.2 }),
      S('wait', 'foam', ['Köpük kabarınca al', 'Angkat saat busa naik', 'Lift when the foam rises'], { t: 4.5 })] }
  ];
  var BY = {}; R.forEach(function (r) { BY[r.id] = r; });

  /* ───── shop ───── */
  var UP = [
    { id: 'pot', price: 90, name: ['Büyük çaydanlık', 'Teko besar', 'Big teapot'], desc: ['Dökerken hedef aralığı genişler.', 'Rentang tuang jadi lebih lebar.', 'Wider pouring target.'] },
    { id: 'fire', price: 140, name: ['Güçlü ocak', 'Tungku kuat', 'Strong stove'], desc: ['Pişirme %30 daha hızlı, yeşil bölge geniş.', 'Masak 30% lebih cepat, zona hijau lebar.', 'Cooks 30% faster, wider green zone.'] },
    { id: 'tray', price: 180, name: ['Bakır tepsi', 'Nampan tembaga', 'Copper tray'], desc: ['Tepsiye 4 tabak sığar.', 'Nampan muat 4 hidangan.', 'Tray holds 4 dishes.'] },
    { id: 'seat', price: 160, name: ['Yumuşak minderler', 'Bantal empuk', 'Soft cushions'], desc: ['Müşteriler daha sabırlı.', 'Pelanggan lebih sabar.', 'Guests are more patient.'] },
    { id: 'radio', price: 220, name: ['Eski radyo', 'Radio lawas', 'Old radio'], desc: ['Bahşişler %30 artar.', 'Tip naik 30%.', 'Tips up 30%.'] }
  ];
  var DECO = [
    { id: 'wall', name: ['Duvar rengi', 'Warna dinding', 'Wall colour'], price: [0, 60, 60, 90], vars: ['#c96f55', '#2f6f73', '#6a4a86', '#d9a441'] },
    { id: 'view', name: ['Pencere manzarası', 'Pemandangan jendela', 'Window view'], price: [0, 120, 160], vars: ['#f08a6b', '#ffb03a', '#1c2456'], labels: [['Boğaz', 'Selat Bosphorus', 'Bosphorus'], ['Losari gün batımı', 'Senja Losari', 'Losari sunset'], ['Yıldızlı gece', 'Malam berbintang', 'Starry night']] },
    { id: 'cloth', name: ['Tezgâh örtüsü', 'Taplak meja', 'Counter cloth'], price: [0, 50, 80], vars: ['#8a4f34', '#b8324a', '#23618f'], labels: [['Ahşap', 'Kayu', 'Wood'], ['Kırmızı ekose', 'Kotak merah', 'Red check'], ['İznik çinisi', 'Ubin İznik', 'İznik tile']] },
    { id: 'lamp', name: ['Lambalar', 'Lampu', 'Lamps'], price: [0, 110, 130], vars: ['#ffd98a', '#ff7ab0', '#7ee0d0'], labels: [['Sade ampul', 'Bohlam', 'Bulb'], ['Mozaik fener', 'Lampu mosaik', 'Mosaic lantern'], ['Kâğıt fener', 'Lampion kertas', 'Paper lantern']] },
    { id: 'plant', name: ['Saksı', 'Tanaman', 'Plant'], price: [0, 40, 70], vars: ['#000', '#2e8b57', '#e0567a'], labels: [['Yok', 'Kosong', 'None'], ['Monstera', 'Monstera', 'Monstera'], ['Sardunya', 'Geranium', 'Geranium']] },
    { id: 'cat', name: ['Dükkân kedisi', 'Kucing warung', 'Shop cat'], price: [0, 100, 100], vars: ['#e59a4c', '#4a4450', '#f1ebe2'], labels: [['Sarman', 'Si Oren', 'Ginger'], ['Kara', 'Si Hitam', 'Smoky'], ['Pamuk', 'Si Putih', 'Snowy']] },
    { id: 'frame', name: ['Duvar süsü', 'Hiasan dinding', 'Wall art'], price: [0, 70, 120], vars: ['#000', '#d8484f', '#f2c14e'], labels: [['Boş', 'Kosong', 'Bare'], ['İki şehir tablosu', 'Lukisan dua kota', 'Two cities painting'], ['Phinisi maketi', 'Miniatur phinisi', 'Phinisi model']] }
  ];

  /* ───── sweet little moments (fictional) ───── */
  var TALK = [
    [['d', ['Tabelayı astım. Yamuk oldu.', 'Papan namanya sudah kupasang. Miring.', 'I hung the sign. It is crooked.']], ['a', ['Bırak öyle. Bizim gibi biraz yana yatsın.', 'Biarkan. Miring sedikit, seperti kita yang saling condong.', 'Leave it. It can lean, like we lean on each other.']]],
    [['a', ['Sana pisang epe ayırdım.', 'Aku sisakan pisang epe buatmu.', 'I saved you a pisang epe.']], ['d', ['Ben de sana ilk çayı. Soğumadan.', 'Dan teh pertama buatmu. Sebelum dingin.', 'And the first tea for you. Before it cools.']]],
    [['d', ['Menemene soğan konur mu?', 'Menemen pakai bawang atau tidak?', 'Onion in menemen or not?']], ['a', ['Bu tartışmayı kapanıştan sonra yapalım, sevgilim.', 'Debatnya setelah tutup saja, sayang.', 'Let us fight about that after closing, love.']]],
    [['a', ['Buz bitince elimi tut, üşüdü.', 'Habis serut es, tanganku dingin. Pegang.', 'My hands froze on the ice. Hold them.']], ['d', ['Vardiya boyunca bırakmam.', 'Sampai tutup tak kulepas.', 'Not letting go till closing.']]],
    [['d', ['Coto kokusu sokağın başından geliyor.', 'Harum coto tercium sampai ujung jalan.', 'You can smell the coto down the street.']], ['a', ['Demek müşteri de geliyor. Sen de gel, tat bak.', 'Berarti pelanggan datang. Kamu juga, cicipi dulu.', 'So guests are coming. You too, taste it first.']]],
    [['a', ['Kahvenin köpüğünde kalp çıktı.', 'Busa kopinya bentuk hati.', 'There is a heart in the coffee foam.']], ['d', ['Fal bakmaya gerek yok o zaman.', 'Tak perlu diramal lagi, kalau begitu.', 'No need to read the grounds, then.']]],
    [['d', ['Bir gün daha, yan yana.', 'Satu hari lagi, berdampingan.', 'One more day, side by side.']], ['a', ['En sevdiğim tarif bu.', 'Itu resep favoritku.', 'That is my favourite recipe.']]]
  ];
  var BUBBLES = [
    ['a', ['Harikasın!', 'Kamu hebat!', 'You are great!']], ['d', ['Ellerine sağlık.', 'Enak sekali buatanmu.', 'Bless your hands.']], ['a', ['Semangat, sayang!', 'Semangat, sayang!', 'Keep going, love!']], ['d', ['Az kaldı canım.', 'Sedikit lagi, sayang.', 'Nearly there, dear.']]
  ];
  var CAPS = [['İlk siftah, ilk kahkaha', 'Penglaris pertama, tawa pertama', 'First sale, first laugh'], ['Sos parmaklarda kaldı', 'Saus gula merah di jari', 'Sauce on our fingers'], ['Menemen barışı', 'Damai karena menemen', 'Menemen peace treaty'], ['Buz gibi el, sıcacık gün', 'Tangan dingin, hari hangat', 'Cold hands, warm day'], ['Kazan boşaldı!', 'Kuahnya habis!', 'The pot is empty!'], ['İki fincan, tek tabure', 'Dua cangkir, satu bangku', 'Two cups, one stool'], ['Kepenk indi, biz kaldık', 'Warung tutup, kita masih di sini', 'Shutters down, still us']];

  /* ───── save ───── */
  var save = { day: 1, coins: 0, up: {}, own: {}, sel: {}, album: [] };
  try { var raw = JSON.parse(get('warung_save')); if (raw && raw.day) for (var k in raw) save[k] = raw[k]; } catch (e) { /* fresh */ }
  if (testDay) { save.day = testDay; save.coins = Math.max(save.coins, 500); }
  function persist() { set('warung_save', JSON.stringify(save)); }
  function deco(id) { var d = DECO.filter(function (x) { return x.id === id; })[0]; return clamp(save.sel[id] || 0, 0, d.vars.length - 1); }
  function decoCol(id) { return DECO.filter(function (x) { return x.id === id; })[0].vars[deco(id)]; }

  /* ───── audio ───── */
  var AC = null, master = null, noise = null, muted = get('warung_mute') === '1', nextNote = 0, beat = 0, pourNode = null, lastSizzle = 0;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    AC = new C(); master = AC.createGain(); master.gain.value = muted ? 0 : .55; master.connect(AC.destination);
    noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // phones only unlock sound on a finished tap, not on pointerdown
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, audio, true); });
  function tone(f, dur, type, vol, at, slide) {
    if (!AC || muted) return;
    var t = at || AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .1, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(dur, freq, vol) {
    if (!AC || muted) return;
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  var SFX = {
    pop: function () { tone(520, .12, 'sine', .14, 0, 900); }, tap: function () { hiss(.08, 1800, .25); tone(220, .07, 'triangle', .1); },
    good: function () { tone(660, .18, 'triangle', .12); tone(880, .24, 'triangle', .1, AC && AC.currentTime + .09); },
    perfect: function () { [660, 880, 1320].forEach(function (f, i) { tone(f, .3, 'sine', .11, AC && AC.currentTime + i * .08); }); },
    coin: function () { tone(1180, .09, 'square', .05); tone(1570, .2, 'square', .05, AC && AC.currentTime + .07); },
    bell: function () { tone(1046, .6, 'sine', .08); tone(1568, .5, 'sine', .04); }, sad: function () { tone(330, .3, 'sine', .08, 0, 260); },
    drop: function () { tone(300, .16, 'sine', .18, 0, 110); }, meow: function () { tone(700, .28, 'triangle', .09, 0, 430); }
  };
  var SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], MEL = [0, 2, 4, 3, 2, -1, 4, 5, 4, 2, 3, -1, 1, 2, 0, -1];
  function music() {
    if (!AC || muted || AC.state !== 'running') return;
    if (nextNote < AC.currentTime) nextNote = AC.currentTime + .05;
    while (nextNote < AC.currentTime + .3) {
      var n = MEL[beat % MEL.length];
      if (n >= 0) tone(SCALE[n] * 2, .7, 'sine', .028, nextNote);
      if (beat % 4 === 0) { var root = [130.8, 174.6, 146.8, 196][Math.floor(beat / 4) % 4]; tone(root, 1.5, 'triangle', .05, nextNote); tone(root * 1.5, 1.4, 'sine', .025, nextNote); }
      nextNote += game && game.rush > 0 ? .26 : .36; beat++;
    }
  }

  /* ───── layout ───── */
  var W = 0, H = 0, lay = {};
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth || 375; H = window.innerHeight || 700;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var top = 48;
    if (W > H * 1.15) {
      var lw = Math.round(W * .52), rw = Math.min(W - lw - 24, 620), th = 66;
      lay = { wide: true, hud: { x: 12, y: top, w: lw - 18, h: 34 }, scene: { x: 0, y: 0, w: lw, h: H - th - 14 }, tray: { x: 12, y: H - th - 8, w: lw - 24, h: th },
        board: { x: lw + 8 + (W - lw - 20 - rw) / 2, y: top, w: rw, h: H - top - 92 }, menu: { x: lw + 8 + (W - lw - 20 - rw) / 2, y: H - 84, w: rw, h: 76 } };
    } else {
      var cw = Math.min(W, 640), x = (W - cw) / 2, sh = Math.round(clamp(H * .39, 210, 420)), trh = H < 700 ? 54 : 66, mh = H < 700 ? 68 : 84;
      lay = { wide: false, hud: { x: x + 8, y: top, w: cw - 16, h: 34 }, scene: { x: 0, y: 0, w: W, h: sh }, tray: { x: x + 8, y: sh + 4, w: cw - 16, h: trh },
        board: { x: x + 8, y: sh + trh + 10, w: cw - 16, h: H - sh - trh - mh - 18 }, menu: { x: x + 4, y: H - mh - 4, w: cw - 8, h: mh } };
    }
  }

  /* ───── drawing primitives ───── */
  function rr(c, x, y, w, h, r, fill, stroke, lw) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
  }
  function el(c, x, y, rx, ry, fill, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); c.fillStyle = fill; c.fill(); }
  function line(c, pts, col, w) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function poly(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function text(c, s, x, y, size, col, o) {
    o = o || {}; c.font = (o.serif ? 'italic 400 ' : (o.w || 800) + ' ') + size + 'px ' + (o.serif ? 'Fraunces, Georgia, serif' : 'Manrope, system-ui, sans-serif');
    c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
    if (o.max) c.fillText(s, x, y, o.max); else c.fillText(s, x, y);
  }
  function heart(c, x, y, s, col) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .6, y - s * 1.3, x, y - s * .35); c.bezierCurveTo(x + s * .6, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); c.fillStyle = col; c.fill(); }

  /* a small banana used by several dishes */
  function banana(c, x, y, s, col, flat) {
    c.save(); c.translate(x, y); c.scale(s, s * (flat ? .62 : 1));
    c.beginPath(); c.moveTo(-26, -6); c.quadraticCurveTo(0, 22, 28, -8); c.quadraticCurveTo(30, -12, 25, -11); c.quadraticCurveTo(0, 4, -23, -12); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(70,35,0,.45)'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  function tulipGlass(c, x, y, s, level, col, sugar) {
    c.save(); c.translate(x, y); c.scale(s, s);
    el(c, 0, 33, 30, 8, '#f4eee4'); el(c, 0, 31, 22, 5, '#c8324a');
    function path() { c.beginPath(); c.moveTo(-17, -32); c.bezierCurveTo(-18, -12, -7, -8, -9, 4); c.bezierCurveTo(-12, 18, -17, 24, -10, 30); c.lineTo(10, 30); c.bezierCurveTo(17, 24, 12, 18, 9, 4); c.bezierCurveTo(7, -8, 18, -12, 17, -32); c.closePath(); }
    path(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill();
    if (level > 0) { c.save(); path(); c.clip(); c.fillStyle = col; c.fillRect(-22, 30 - 62 * level, 44, 62 * level); el(c, 0, 30 - 62 * level, 16, 2.5, 'rgba(255,220,170,.55)'); c.restore(); }
    if (sugar) { rr(c, -7, 17, 8, 8, 2, '#fff'); rr(c, 1, 20, 8, 8, 2, '#f1ede8'); }
    path(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.8; c.stroke(); el(c, 0, -32, 17, 3, 'rgba(255,255,255,.35)'); line(c, [-12, -26, -11, -14], '#fff', 2);
    c.restore();
  }
  function simit(c, x, y, s, col, seeds) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 0, 27, 21, 0, 0, TAU); c.strokeStyle = col; c.lineWidth = 15; c.stroke();
    c.beginPath(); c.ellipse(0, -2, 27, 21, 0, Math.PI * 1.1, Math.PI * 1.8); c.strokeStyle = 'rgba(255,230,170,.45)'; c.lineWidth = 3; c.stroke();
    if (seeds) for (var i = 0; i < 34; i++) { var a = i * 2.39996, r = ((i * 7) % 11) - 5; el(c, Math.cos(a) * (27 + r), Math.sin(a) * (21 + r), 1.8, 1.1, '#fff0c2', a); }
    c.restore();
  }
  function bowl(c, x, y, s, fill, level, rim) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-36, -6); c.quadraticCurveTo(-30, 30, -12, 30); c.lineTo(12, 30); c.quadraticCurveTo(30, 30, 36, -6); c.closePath(); c.fillStyle = '#f4eee4'; c.fill();
    line(c, [-31, 10, -18, 14, -4, 11, 10, 15, 30, 9], rim || '#2b6c9e', 3);
    el(c, 0, -6, 36, 12, '#e6ddd0'); if (fill) el(c, 0, -5, 32 * (.6 + .4 * level), 10 * (.5 + .5 * level), fill);
    c.restore();
  }
  function pan(c, x, y, s, st) {
    c.save(); c.translate(x, y); c.scale(s, s);
    rr(c, 36, -5, 34, 10, 5, '#5a3726'); el(c, 0, 4, 46, 24, '#22171b'); el(c, 0, 0, 46, 22, '#b96b42'); el(c, 0, 0, 39, 17, '#3a2a30');
    st = st || {};
    var rot = st.rot || 0, i, a, r;
    if (st.tomato) for (i = 0; i < 9; i++) { a = i * 2.4 + rot; r = 8 + (i * 5) % 20; el(c, Math.cos(a) * r, Math.sin(a) * r * .42, 9, 5, i % 2 ? '#d8402e' : '#ee5a3a'); }
    if (st.egg) for (i = 0; i < st.egg; i++) { a = i * 2.1 + rot; el(c, Math.cos(a) * 14, Math.sin(a) * 6, 12, 7, '#fff3df'); el(c, Math.cos(a) * 14, Math.sin(a) * 6 - 1, 5, 3.4, '#ffc233'); }
    if (st.pepper) for (i = 0; i < 12; i++) { a = i * 1.9 + rot * 1.3; r = 6 + (i * 7) % 26; line(c, [Math.cos(a) * r, Math.sin(a) * r * .42, Math.cos(a) * r + 5, Math.sin(a) * r * .42 + 2], '#69b34c', 3.5); }
    c.restore();
  }
  function cezve(c, x, y, s, level, col, foam) {
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [20, -12, 54, -30], '#7a4a2a', 8);
    c.beginPath(); c.moveTo(-22, -20); c.quadraticCurveTo(-18, -6, -28, 12); c.quadraticCurveTo(-28, 28, -10, 28); c.lineTo(10, 28); c.quadraticCurveTo(28, 28, 28, 12); c.quadraticCurveTo(18, -6, 22, -20); c.closePath(); c.fillStyle = '#c77b45'; c.fill();
    line(c, [-22, 8, 22, 8], '#f0b27a', 2); el(c, 0, -20, 22, 6, '#8d4f2b');
    if (level > 0) el(c, 0, -20 + 2 * (1 - level), 18, 4, col);
    if (foam > 0) { el(c, 0, -20 - foam * 14, 18, 5 + foam * 7, '#b47a4a'); el(c, -6, -23 - foam * 16, 4, 3, '#d7a675'); el(c, 7, -21 - foam * 14, 3, 2, '#d7a675'); }
    c.restore();
  }

  /* finished dish icon, roughly 60px wide at s=1 */
  function dish(c, id, x, y, s) {
    if (id === 'cay') tulipGlass(c, x, y, s * .85, .86, '#b83b17', false);
    else if (id === 'simit') { el(c, x, y + 14 * s, 36 * s, 10 * s, '#f4eee4'); simit(c, x, y, s * .85, '#b96a22', true); }
    else if (id === 'epe') { el(c, x, y + 10 * s, 38 * s, 13 * s, '#f4eee4'); banana(c, x, y, s * 1.15, '#e8a92f', true); line(c, [x - 20 * s, y + 2 * s, x - 6 * s, y + 9 * s, x + 4 * s, y + 3 * s, x + 18 * s, y + 5 * s], '#7b3306', 4 * s); }
    else if (id === 'menemen') pan(c, x - 8 * s, y + 4 * s, s * .66, { tomato: 1, egg: 3, pepper: 1 });
    else if (id === 'ijo') { bowl(c, x, y + 4 * s, s * .85, '#fbf3e2', 1, '#c8324a'); banana(c, x, y - 4 * s, s * .9, '#6fbf5a'); el(c, x - 12 * s, y - 10 * s, 13 * s, 9 * s, '#eaf6ff'); el(c, x - 12 * s, y - 14 * s, 8 * s, 5 * s, '#e2294b'); }
    else if (id === 'coto') { bowl(c, x, y + 4 * s, s * .85, '#8a5520', 1); [[-12, -2], [8, 0], [-1, -5]].forEach(function (p) { rr(c, x + p[0] * s - 5 * s, y + p[1] * s, 10 * s, 7 * s, 2 * s, '#5a2e16'); }); for (var i = 0; i < 8; i++) el(c, x + (i * 7 - 24) * s, y + (i % 3) * 2 * s - 1, 2.4 * s, 1.6 * s, i % 3 ? '#e0a13c' : '#6fbf5a'); }
    else if (id === 'kahve') { el(c, x, y + 20 * s, 30 * s, 8 * s, '#f4eee4'); rr(c, x - 17 * s, y - 14 * s, 34 * s, 32 * s, 10 * s, '#f4eee4'); c.beginPath(); c.arc(x + 19 * s, y + 1 * s, 8 * s, -1.4, 1.4); c.strokeStyle = '#f4eee4'; c.lineWidth = 4 * s; c.stroke(); el(c, x, y - 13 * s, 15 * s, 5 * s, '#7a4526'); heart(c, x, y - 13 * s, 3.4 * s, '#d7a675'); line(c, [x - 15 * s, y + 4 * s, x + 15 * s, y + 4 * s], '#2b6c9e', 3 * s); }
  }

  /* ingredient icon */
  function ing(c, id, x, y, s) {
    var i;
    c.save(); c.translate(x, y); c.scale(s, s);
    if (id === 'sugar') { rr(c, -20, -4, 22, 22, 4, '#fff'); rr(c, 0, -16, 22, 22, 4, '#efeae4'); }
    else if (id === 'dough') simit(c, 0, 0, .95, '#ecd3a4', false);
    else if (id === 'dough2') simit(c, 0, 0, .95, '#b9772f', false);
    else if (id === 'banana') { banana(c, 0, 0, 1.2, '#f4cd3a'); el(c, -29, -11, 3, 3, '#5a6b22'); }
    else if (id === 'tomato') { el(c, -10, 4, 18, 16, '#dd3f2c'); el(c, 14, 8, 14, 13, '#ee5a3a'); line(c, [-10, -12, -10, -19], '#4c8b34', 4); line(c, [-18, -12, -2, -12], '#4c8b34', 4); }
    else if (id === 'pepper') { c.beginPath(); c.moveTo(-26, 12); c.quadraticCurveTo(8, 10, 22, -14); c.quadraticCurveTo(12, 24, -26, 12); c.fillStyle = '#5faa3f'; c.fill(); line(c, [22, -14, 27, -21], '#3f7c2a', 4); }
    else if (id === 'egg') { el(c, 0, 0, 17, 22, '#f6e3c8'); el(c, -6, -8, 4, 7, '#fff7ea', .4); }
    else if (id === 'sumsum') { bowl(c, 0, 0, .75, '#fbf3e2', 1, '#2e8b57'); line(c, [8, -8, 28, -26], '#c9a26b', 6); }
    else if (id === 'ijo') { banana(c, 0, 0, 1.2, '#6fbf5a'); line(c, [-14, 0, 12, 3], '#a9e08c', 3); }
    else if (id === 'ice') { rr(c, -22, -18, 44, 36, 8, '#cfeeff', '#fff', 2); line(c, [-12, -8, -2, -12], '#fff', 4); }
    else if (id === 'meat') [[-14, -4], [8, -10], [-2, 10]].forEach(function (p) { rr(c, p[0] - 10, p[1] - 8, 21, 17, 5, '#7a3f22'); line(c, [p[0] - 5, p[1] - 3, p[0] + 4, p[1] - 2], '#b06c44', 3); });
    else if (id === 'ketupat') { c.rotate(Math.PI / 4); rr(c, -18, -18, 36, 36, 3, '#9fbf4f'); for (i = -9; i <= 9; i += 9) { line(c, [i, -18, i, 18], '#6f8f2c', 2); line(c, [-18, i, 18, i], '#c6dc7c', 2); } }
    else if (id === 'onion') { el(c, 0, 12, 24, 8, '#f4eee4'); for (i = 0; i < 16; i++) el(c, Math.cos(i * 2.4) * (i % 5) * 4, 4 - (i % 4) * 4 + Math.sin(i) * 3, 7, 3, i % 2 ? '#d98d2b' : '#f0b64a', i); }
    else if (id === 'lime') { el(c, 0, 0, 20, 20, '#7fbf3f'); el(c, 0, 0, 15, 15, '#e3f4a8'); for (i = 0; i < 6; i++) line(c, [0, 0, Math.cos(i * 1.047) * 13, Math.sin(i * 1.047) * 13], '#b5d96a', 2); }
    else if (id === 'coffee') { rr(c, -18, -6, 36, 28, 7, '#a9653a'); el(c, 0, -6, 18, 6, '#3a1d0e'); el(c, -4, -9, 9, 4, '#4d2912'); line(c, [10, -9, 24, -26], '#e8e0d4', 4); }
    else if (id === 'dem') teapot(c, 0, 0, '#b9472f', 0);
    else if (id === 'water') teapot(c, 0, 0, '#c9ced8', 0);
    else if (id === 'gula' || id === 'sirup' || id === 'milk' || id === 'broth') {
      var col = { gula: '#7b3306', sirup: '#e2294b', milk: '#fff1cf', broth: '#8a5520' }[id];
      if (id === 'broth') { el(c, 0, 8, 18, 12, '#aeb4c0'); el(c, 0, 4, 15, 5, col); line(c, [14, 2, 30, -24], '#aeb4c0', 6); }
      else { rr(c, -13, -10, 26, 34, 8, 'rgba(255,255,255,.3)', '#fff', 1.5); rr(c, -11, -2, 22, 24, 6, col); rr(c, -7, -21, 14, 12, 3, id === 'milk' ? '#2b6c9e' : '#e7c27a'); }
    }
    c.restore();
  }
  function teapot(c, x, y, col, tilt) {
    c.save(); c.translate(x, y); c.rotate(tilt);
    line(c, [-18, -2, -34, -16], col, 8); c.beginPath(); c.arc(19, 2, 12, -1.5, 1.6); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    el(c, 0, 4, 22, 19, col); el(c, 0, -13, 13, 5, col); el(c, 0, -19, 4, 4, '#3a2430'); el(c, -8, -2, 4, 8, 'rgba(255,255,255,.35)', .5);
    c.restore();
  }

  /* ───── people ───── */
  var DENIZ = { skin: '#e8b48c', hair: '#3a2118', shirt: '#2f7f86', style: 'short', apron: '#f4e3c6' };
  var AYU = { skin: '#c98d62', hair: '#1c0f14', shirt: '#e8647a', style: 'bun', apron: '#fff0d8', flower: true };
  function person(c, p, x, y, s, o) {
    o = o || {};
    var bob = reduce ? 0 : Math.sin((o.t || 0) * 2.2 + (o.ph || 0)) * 1.6, mood = o.mood === undefined ? 1 : o.mood, blink = ((o.t || 0) + (o.ph || 0) * 1.7) % 4 < .13;
    c.save(); c.translate(x, y + bob * s); c.scale(s, s);
    if (p.style === 'long' || p.style === 'bun') el(c, 0, -34, 31, 33, p.hair);
    if (p.style === 'long') rr(c, -30, -36, 60, 52, 18, p.hair);
    if (p.style === 'hijab') { el(c, 0, -30, 34, 37, p.hair); rr(c, -33, -28, 66, 46, 24, p.hair); }
    c.beginPath(); c.moveTo(-42, 52); c.quadraticCurveTo(-42, 0, -18, -2); c.lineTo(18, -2); c.quadraticCurveTo(42, 0, 42, 52); c.closePath(); c.fillStyle = p.shirt; c.fill();
    if (p.apron) { rr(c, -23, 18, 46, 36, 8, p.apron); line(c, [-20, 20, -12, -1], p.apron, 4); line(c, [20, 20, 12, -1], p.apron, 4); heart(c, 0, 31, 6, '#e8647a'); }
    if (p.style === 'hijab') { poly(c, [-25, -8, 25, -8, 0, 20], p.hair); } else rr(c, -7, -9, 14, 14, 5, p.skin);
    el(c, 0, -30, 25, 27, p.skin);
    if (p.style === 'short') { el(c, 0, -50, 26, 13, p.hair); el(c, -13, -45, 14, 10, p.hair, -.5); el(c, 20, -41, 7, 14, p.hair); }
    if (p.style === 'bun') { el(c, 0, -50, 25, 12, p.hair); el(c, -15, -43, 12, 9, p.hair, -.7); el(c, 0, -66, 13, 12, p.hair); }
    if (p.style === 'long') { el(c, 0, -50, 26, 12, p.hair); el(c, -17, -41, 9, 14, p.hair, .3); }
    if (p.style === 'hijab') { c.beginPath(); c.ellipse(0, -30, 28, 30, 0, 0, TAU); c.strokeStyle = p.hair; c.lineWidth = 9; c.stroke(); el(c, 0, -55, 21, 7, p.hair); }
    if (p.style === 'cap') { el(c, 0, -49, 27, 13, p.hat || '#2b6c9e'); rr(c, -27, -50, 54, 8, 3, p.hat || '#2b6c9e'); el(c, -23, -36, 5, 9, p.hair); el(c, 23, -36, 5, 9, p.hair); }
    if (p.style === 'bald') { el(c, -23, -34, 6, 12, p.hair); el(c, 23, -34, 6, 12, p.hair); el(c, -5, -50, 8, 4, 'rgba(255,255,255,.25)', -.3); }
    if (p.flower) { for (var i = 0; i < 5; i++) el(c, 17 + Math.cos(i * 1.256) * 5, -55 + Math.sin(i * 1.256) * 5, 4, 4, '#fff3e6'); el(c, 17, -55, 3, 3, '#ffc233'); }
    var ey = -30;
    if (blink || o.happy) { [-10, 10].forEach(function (ex) { c.beginPath(); c.arc(ex, ey + 2, 4, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = '#2a1420'; c.lineWidth = 2.4; c.stroke(); }); }
    else { el(c, -10, ey, 3, 4, '#2a1420'); el(c, 10, ey, 3, 4, '#2a1420'); el(c, -9, ey - 1.5, 1, 1, '#fff'); el(c, 11, ey - 1.5, 1, 1, '#fff'); }
    if (mood < .35) { line(c, [-15, -39, -6, -36], '#2a1420', 2); line(c, [15, -39, 6, -36], '#2a1420', 2); }
    el(c, -15, -21, 5, 3, 'rgba(235,90,100,.38)'); el(c, 15, -21, 5, 3, 'rgba(235,90,100,.38)');
    c.beginPath();
    if (mood > .6) { c.arc(0, -20, 7, .15, Math.PI - .15); } else if (mood > .35) { c.moveTo(-6, -16); c.lineTo(6, -16); } else { c.arc(0, -11, 7, Math.PI + .3, -.3); }
    c.strokeStyle = '#7a2b30'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
    if (p.glasses) { [-10, 10].forEach(function (ex) { c.beginPath(); c.arc(ex, ey, 8, 0, TAU); c.strokeStyle = '#3a2a40'; c.lineWidth = 1.8; c.stroke(); }); line(c, [-2, ey, 2, ey], '#3a2a40', 1.8); }
    if (p.mustache) { el(c, -6, -18, 8, 3.4, p.hair, .25); el(c, 6, -18, 8, 3.4, p.hair, -.25); }
    c.restore();
  }
  var LOOKS = [
    { style: 'bald', hair: '#d8d2cc', skin: '#e3ad85', shirt: '#6b5b4a', mustache: true },
    { style: 'hijab', hair: '#2f7a5a', skin: '#c88c60', shirt: '#e0b14a' },
    { style: 'hijab', hair: '#7a5aa8', skin: '#e6b490', shirt: '#43587a', glasses: true },
    { style: 'short', hair: '#171016', skin: '#b97c52', shirt: '#d6563f' },
    { style: 'long', hair: '#5a2f1c', skin: '#f0c4a0', shirt: '#3d7fb5' },
    { style: 'cap', hair: '#2a1a14', skin: '#d39a70', shirt: '#4f8a52', hat: '#b8324a' },
    { style: 'bun', hair: '#a9a3a0', skin: '#e8b890', shirt: '#9a4668', glasses: true },
    { style: 'short', hair: '#8a5a2a', skin: '#f2c9a6', shirt: '#c98a2e', glasses: true }
  ];

  function cat(c, x, y, s, t, happy) {
    var col = decoCol('cat'), dark = 'rgba(0,0,0,.25)';
    c.save(); c.translate(x, y); c.scale(s, s);
    var sw = reduce ? 0 : Math.sin(t * 2) * 8;
    c.beginPath(); c.moveTo(18, 8); c.quadraticCurveTo(42, 6, 36 + sw, -18); c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
    el(c, 2, 2, 22, 16, col); el(c, -15, -13, 14, 13, col); poly(c, [-27, -18, -25, -34, -15, -24], col); poly(c, [-15, -24, -5, -34, -3, -18], col);
    if (happy) { line(c, [-23, -13, -20, -16, -17, -13], '#20121c', 2); line(c, [-13, -13, -10, -16, -7, -13], '#20121c', 2); heart(c, -15, -44 - Math.sin(t * 5) * 3, 5, '#ff7f8b'); }
    else { el(c, -20, -14, 2.2, 3, '#20121c'); el(c, -10, -14, 2.2, 3, '#20121c'); }
    el(c, -15, -8, 2, 1.5, '#d8646e'); line(c, [-22, -8, -33, -10], dark, 1); line(c, [-8, -8, 3, -10], dark, 1);
    c.restore();
  }

  /* the shop itself (wall, window, shelves, lamps). r = rect */
  function room(c, r, t) {
    var wall = decoCol('wall'), x = r.x, y = r.y, w = r.w, h = r.h, i;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,6,30,.55)'); g.addColorStop(.6, 'rgba(20,6,30,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    for (i = 0; i < w; i += 34) line(c, [x + i, y, x + i, y + h], 'rgba(255,255,255,.045)', 10);
    /* window */
    var ww = Math.min(w * .44, 260), wh = Math.min(h * .46, 180), wx = x + w / 2 - ww / 2, wy = y + Math.max(h * .2, 80), v = deco('view');
    c.save(); rr(c, wx, wy, ww, wh, ww * .18); c.clip();
    var sky = c.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, ['#4b3d7a', '#8a3d6e', '#0b1030'][v]); sky.addColorStop(1, ['#f7a072', '#ffc25a', '#2b3670'][v]); c.fillStyle = sky; c.fillRect(wx, wy, ww, wh);
    el(c, wx + ww * .74, wy + wh * (v === 1 ? .6 : .26), wh * .11, wh * .11, v === 1 ? '#fff0a0' : '#fdf3d8');
    if (v === 2) for (i = 0; i < 26; i++) el(c, wx + (i * 67) % ww, wy + (i * 29) % (wh * .6), 1.2, 1.2, 'rgba(255,255,255,' + (.4 + .4 * Math.sin(t * 2 + i)) + ')');
    var base = wy + wh * .7;
    c.fillStyle = ['#3b3f78', '#a8506a', '#131a44'][v]; c.fillRect(wx, base, ww, wh);
    for (i = 0; i < 7; i++) { var rx = wx + ((i * 53 + t * 9) % (ww + 30)) - 15; line(c, [rx, base + 8 + (i % 3) * 9, rx + 14, base + 8 + (i % 3) * 9], 'rgba(255,230,190,.45)', 2); }
    if (v === 1) { var px = wx + ww * .3 + Math.sin(t * .5) * 8; poly(c, [px - 28, base + 6, px + 30, base + 6, px + 20, base + 16, px - 20, base + 16], '#3a1c2e'); poly(c, [px - 2, base + 4, px - 2, base - 34, px + 24, base + 2], '#3a1c2e'); poly(c, [px - 6, base + 4, px - 6, base - 26, px - 26, base + 2], '#3a1c2e'); }
    else { var cx = wx + ww * .3; el(c, cx, base, ww * .13, wh * .14, '#24163a'); [-.19, .19].forEach(function (d) { line(c, [cx + ww * d, base, cx + ww * d, base - wh * .36], '#24163a', 4); }); rr(c, wx + ww * .7, base - wh * .24, ww * .07, wh * .24, 2, '#24163a'); poly(c, [wx + ww * .69, base - wh * .24, wx + ww * .735, base - wh * .38, wx + ww * .78, base - wh * .24], '#24163a'); }
    c.restore();
    rr(c, wx, wy, ww, wh, ww * .18, null, '#f4e3c6', 6); line(c, [wx + ww / 2, wy, wx + ww / 2, wy + wh], '#f4e3c6', 3);
    /* sign */
    rr(c, x + w / 2 - 72, wy - 30, 144, 24, 8, '#3a1f2c'); text(c, 'WARUNG KITA', x + w / 2, wy - 18, 12, '#ffe3c2');
    /* wall art */
    var f = deco('frame'), fx = wx - Math.min(44, (wx - x) / 2), fy = wy + wh * .3;
    if (f === 1 && wx - x > 60) { rr(c, fx - 24, fy - 22, 48, 44, 4, '#fdf3e0', '#a9743a', 4); el(c, fx - 9, fy + 8, 9, 7, '#d8484f'); line(c, [fx - 9, fy + 2, fx - 9, fy - 12], '#d8484f', 2); poly(c, [fx + 4, fy + 14, fx + 12, fy - 8, fx + 20, fy + 14], '#2f7f86'); heart(c, fx + 2, fy - 10, 4, '#e8647a'); }
    if (f === 2 && wx - x > 60) { line(c, [fx - 28, fy + 22, fx + 28, fy + 22], '#7a4a2a', 5); poly(c, [fx - 26, fy + 8, fx + 26, fy + 8, fx + 16, fy + 20, fx - 18, fy + 20], '#8a4a24'); line(c, [fx - 6, fy + 8, fx - 6, fy - 22], '#5a3018', 2); line(c, [fx + 10, fy + 8, fx + 10, fy - 18], '#5a3018', 2); poly(c, [fx - 4, fy + 5, fx - 4, fy - 20, fx + 9, fy + 5], '#fff1d6'); poly(c, [fx - 8, fy + 5, fx - 8, fy - 18, fx - 26, fy + 5], '#f2c14e'); }
    /* shelf with glasses, other side */
    var sx = wx + ww + 10, sy = wy + wh * .55;
    if (x + w - sx > 40) { rr(c, sx, sy, Math.min(90, x + w - sx - 8), 6, 3, '#7a4a2a'); for (i = 0; i < 3 && 14 + i * 26 < x + w - sx; i++) tulipGlass(c, sx + 14 + i * 26, sy - 14, .34, .8, '#b83b17'); }
    /* lamps */
    var lc = decoCol('lamp'), lv = deco('lamp');
    [.13, .87].forEach(function (p, idx) {
      var lx = x + w * p, ly = y + Math.max(h * .2, 82) + Math.sin(t * 1.3 + idx) * 2;
      line(c, [lx, y, lx, ly - 12], 'rgba(20,6,20,.6)', 2);
      var glow = c.createRadialGradient(lx, ly, 2, lx, ly, 56); glow.addColorStop(0, 'rgba(255,225,160,.42)'); glow.addColorStop(1, 'rgba(255,225,160,0)'); el(c, lx, ly, 56, 56, glow);
      if (lv === 0) el(c, lx, ly, 8, 10, lc);
      else if (lv === 1) { el(c, lx, ly + 2, 14, 16, '#c77b45'); for (var k = 0; k < 9; k++) el(c, lx - 8 + (k % 3) * 8, ly - 6 + Math.floor(k / 3) * 8, 3.4, 3.4, ['#ff7ab0', '#7ee0d0', '#ffd98a'][(k + idx) % 3]); }
      else { el(c, lx, ly + 2, 17, 15, lc); line(c, [lx - 14, ly - 5, lx + 14, ly - 5], 'rgba(255,255,255,.5)', 1.5); line(c, [lx - 14, ly + 9, lx + 14, ly + 9], 'rgba(255,255,255,.5)', 1.5); line(c, [lx, ly + 17, lx, ly + 27], '#f2c14e', 2); }
    });
    c.restore();
  }
  function plant(c, x, y, s) {
    var v = deco('plant'), i; if (!v) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    if (v === 1) for (i = 0; i < 6; i++) { var a = -2.8 + i * .5; line(c, [0, -16, Math.cos(a) * 18, -16 + Math.sin(a) * 30], '#2a6e44', 3); el(c, Math.cos(a) * 22, -16 + Math.sin(a) * 34, 12, 8, i % 2 ? '#2e8b57' : '#43a86b', a); }
    else { for (i = 0; i < 8; i++) el(c, -16 + (i * 9) % 34, -24 - (i % 3) * 8, 8, 7, '#3f8f4a'); for (i = 0; i < 6; i++) el(c, -14 + i * 6, -34 - (i % 2) * 9, 5, 5, '#e0567a'); }
    poly(c, [-16, -16, 16, -16, 11, 8, -11, 8], '#c4633a'); rr(c, -18, -19, 36, 7, 3, '#d8784a');
    c.restore();
  }
  function counter(c, x, y, w, h) {
    var v = deco('cloth');
    rr(c, x - 4, y, w + 8, h + 6, 0, '#5a3020');
    if (v === 1) { c.save(); c.beginPath(); c.rect(x, y + 9, w, h); c.clip(); c.fillStyle = '#f4e3d6'; c.fillRect(x, y, w, h); for (var i = 0; i < w; i += 24) { c.fillStyle = 'rgba(184,50,74,.55)'; c.fillRect(x + i, y, 12, h); } for (var j = y + 9; j < y + h; j += 24) c.fillRect(x, j, w, 12); c.restore(); }
    else if (v === 2) { c.fillStyle = '#e9f1f5'; c.fillRect(x, y + 9, w, h); for (var k = x + 18; k < x + w; k += 36) { el(c, k, y + h * .6, 11, 11, '#23618f'); el(c, k, y + h * .6, 5, 5, '#3fb6b0'); el(c, k, y + h * .6, 2, 2, '#d8484f'); } }
    else for (var m = x + 30; m < x + w; m += 62) line(c, [m, y + 10, m, y + h], 'rgba(0,0,0,.22)', 2);
    rr(c, x - 4, y, w + 8, 10, 3, '#c08a55'); line(c, [x, y + 2, x + w, y + 2], '#e8bd84', 2);
  }

  /* ───── game state ───── */
  var game = null, mode = 'title', time = 0, fx = [], pointer = { down: false, x: 0, y: 0, sx: 0, sy: 0, grab: null }, hits = [], keyHold = false;

  function unlocked(day) { return R.filter(function (r) { return r.day <= day; }); }
  function newGame(day) {
    var n = Math.min(14, 4 + day);
    game = { day: day, total: n, spawned: 0, done: 0, queue: [null, null, null], timer: .8, tray: [], prep: null, coins: 0, tips: 0, served: 0, combo: 0, comboT: 0, best: 0, rush: 0, rushDone: false, rushAt: Math.ceil(n * .45), bubble: null, bubbleT: 9, toast: '', toastT: 0, trashArm: -1, goal: Math.round(n * 24 * (1 + Math.min(day, 7) * .14)), catT: 0, endT: 0 };
    mode = 'play'; fx = []; screenEl.hidden = true; pauseBtn.hidden = false; screenName = '';
    if (day === 1) say(['a', ['Çay demlendi. Hadi başlayalım!', 'Teh sudah diseduh. Ayo mulai!', 'Tea is brewing. Let us begin!']]);
  }
  function say(b) { if (!game) return; game.bubble = { who: b[0], text: L3(b[1]), t: 2.8 }; }
  function toast(s) { if (game) { game.toast = s; game.toastT = 1.7; } }
  function float(x, y, s, col, size) { fx.push({ k: 'txt', x: x, y: y, vx: 0, vy: -34, t: 1.2, s: s, col: col, size: size || 16 }); }
  function burst(x, y, col, n, kind) { if (fx.length > 220) return; for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = 30 + Math.random() * 130; fx.push({ k: kind || 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: .5 + Math.random() * .5, col: col, size: 2 + Math.random() * 4 }); } }

  function spawn() {
    var seat = game.queue.indexOf(null); if (seat < 0) return false;
    var menu = unlocked(game.day), want = [pick(menu).id];
    var newest = menu[menu.length - 1];
    if (game.spawned % 4 === 1 && newest.day === game.day) want = [newest.id];
    if (game.day === 1 && game.spawned < 2) want = [['cay', 'simit'][game.spawned]];
    else if (game.day >= 2 && Math.random() < Math.min(.45, .14 * (game.day - 1))) want.push(Math.random() < .6 ? 'cay' : pick(menu).id);
    var steps = 0; want.forEach(function (id) { steps += BY[id].steps.length; });
    var pat = (34 + steps * 7) * Math.max(.72, 1 - (game.day - 1) * .03) * (save.up.seat ? 1.3 : 1) + game.queue.filter(Boolean).length * 8;
    game.queue[seat] = { look: pick(LOOKS), want: want, got: [], pat: pat, max: pat, x: 0, enter: 0, leave: 0, happy: 0, ph: Math.random() * 6, paid: 0 };
    game.spawned++; SFX.bell();
    return true;
  }

  function choose(id) {
    if (!game || mode !== 'play') return;
    var r = BY[id]; if (!r || r.day > game.day) return;
    if (game.prep && game.prep.r === r) return;
    if (game.tray.length >= trayMax()) { toast(T.trayFull); SFX.sad(); return; }
    game.prep = { r: r, i: 0, p: 0, q: 0, state: {}, pause: 0, drag: null, ang: 0 };
    SFX.pop();
  }
  function step() { return game && game.prep && game.prep.r.steps[game.prep.i]; }

  function complete(score) {
    var pr = game.prep, st = step(); if (!st || pr.pause > 0) return;
    pr.q += score; pr.p = 1; pr.pause = .28;
    var b = lay.board;
    float(b.x + b.w / 2, b.y + b.h * .34, score >= 1 ? T.perfect : score >= .7 ? T.good : T.meh, score >= 1 ? '#fff2a8' : '#ffd2a8', score >= 1 ? 22 : 17);
    if (score >= 1) { SFX.perfect(); burst(b.x + b.w / 2, b.y + b.h * .55, '#ffe28a', 14, 'star'); } else SFX.good();
  }
  function advance() {
    var pr = game.prep, st = pr.r.steps[pr.i], s = pr.state;
    if (st.type === 'hold') { s.level = pr.level; s.col = st.col; }
    if (st.type === 'drag') { s[st.ing] = 1; if (st.fill) s.fill = st.fill; }
    if (st.type === 'tap') s[st.ing] = st.n;
    if (st.type === 'swipe') s.flat = 1;
    if (st.ing === 'oven') s.baked = 1;
    if (st.ing === 'grill') s.grilled = (s.grilled || 0) + 1;
    pr.i++; pr.p = 0; pr.level = undefined; pr.drag = null;
    if (pr.i >= pr.r.steps.length) finishDish();
  }
  function trayMax() { return save.up.tray ? 4 : 3; }
  function finishDish() {
    var pr = game.prep;
    game.tray.push({ id: pr.r.id, q: pr.q / pr.r.steps.length, pop: 1 });
    game.prep = null; toast(T.ready); SFX.pop();
    if (Math.random() < .3) say(pick(BUBBLES));
  }

  function takers(id) {
    return game.queue.filter(function (c) { if (!c || c.leave) return false; var need = c.want.filter(function (w) { return w === id; }).length, has = c.got.filter(function (w) { return w === id; }).length; return need > has; }).sort(function (a, b) { return a.pat - b.pat; });
  }
  function serve(i, target) {
    var d = game.tray[i]; if (!d) return;
    var list = takers(d.id), c = target && list.indexOf(target) >= 0 ? target : target ? null : list[0];
    if (!c) {
      if (game.trashArm === i && !target) { game.tray.splice(i, 1); game.trashArm = -1; game.catT = 2; toast(T.toCat); SFX.meow(); }
      else { game.trashArm = i; toast(T.nobody); SFX.sad(); }
      return;
    }
    game.tray.splice(i, 1); game.trashArm = -1; c.got.push(d.id); c.happy = 1; c.pat = Math.min(c.max, c.pat + c.max * .2);
    var r = BY[d.id];
    game.combo = game.comboT > 0 ? game.combo + 1 : 1; game.comboT = 14; game.best = Math.max(game.best, game.combo);
    var tip = Math.round(r.price * (.1 + .35 * clamp(d.q, 0, 1) + .3 * c.pat / c.max) * (save.up.radio ? 1.3 : 1) * (game.rush > 0 ? 2 : 1) * (1 + Math.min(game.combo - 1, 6) * .12));
    game.coins += r.price + tip; game.tips += tip; SFX.coin();
    var cx = c.sx, cy = c.sy - 40;
    float(cx, cy, '+' + (r.price + tip), '#ffd76e', 20); burst(cx, cy + 20, '#ff7f8b', 8, 'heart');
    if (game.combo > 1) float(cx, cy - 24, T.combo + ' ×' + game.combo, '#9ff0d8', 15);
    if (c.got.length >= c.want.length) { c.leave = .9; game.served++; if (game.served % 4 === 0) say(pick(BUBBLES)); }
  }

  /* ───── update ───── */
  function update(dt) {
    var g = game, i;
    g.comboT = Math.max(0, g.comboT - dt); if (g.comboT === 0) g.combo = 0;
    g.toastT = Math.max(0, g.toastT - dt); g.catT = Math.max(0, g.catT - dt);
    if (g.bubble) { g.bubble.t -= dt; if (g.bubble.t <= 0) g.bubble = null; }
    if (g.rush > 0) g.rush -= dt;
    if (!g.rushDone && g.day > 1 && g.spawned >= g.rushAt) { g.rushDone = true; g.rush = 28; g.timer = .5; toast(T.rush); SFX.perfect(); }
    g.timer -= dt;
    var present = g.queue.filter(Boolean).length;
    if (g.spawned < g.total && (g.timer <= 0 || present === 0 && g.timer < 12)) {
      var cap = g.day === 1 ? 2 : 3;
      if (present < cap && spawn()) g.timer = g.rush > 0 ? 5 : Math.max(9, 17 - g.day);
      else g.timer = 1;
    }
    for (i = 0; i < 3; i++) {
      var c = g.queue[i]; if (!c) continue;
      c.enter = Math.min(1, c.enter + dt * 2.2); c.happy = Math.max(0, c.happy - dt);
      if (c.leave) { c.leave -= dt; if (c.leave <= 0) { g.queue[i] = null; g.done++; } continue; }
      if (!(g.day === 1 && g.served === 0)) c.pat -= dt;
      if (c.pat <= 0) { c.leave = 1.1; c.sadGone = true; g.combo = 0; g.comboT = 0; float(c.sx, c.sy - 50, T.left, '#d8cbdd', 12); SFX.sad(); }
    }
    for (i = 0; i < g.tray.length; i++) g.tray[i].pop = Math.max(0, g.tray[i].pop - dt * 3);

    var pr = g.prep;
    if (pr) {
      if (pr.pause > 0) { pr.pause -= dt; if (pr.pause <= 0) advance(); }
      else {
        var st = pr.r.steps[pr.i];
        if (st.type === 'hold') {
          if (pr.level === undefined) pr.level = st.from || 0;
          pr.holding = (pointer.down && pointer.grab === 'board') || keyHold;
          if (pr.holding) {
            pr.level += dt * .34;
            if (time - lastSizzle > .09) { lastSizzle = time; hiss(.1, 900 + pr.level * 1400, .07); }
            if (pr.level >= 1) { pr.level = 1; release(); }
          }
        } else if (st.type === 'wait') {
          if (g.tray.length < trayMax() || pr.i < pr.r.steps.length - 1) pr.p += dt / (st.t * (save.up.fire ? .7 : 1));
          if (time - lastSizzle > .22) { lastSizzle = time; hiss(.2, st.ing === 'foam' ? 700 : 3200, st.ing === 'oven' ? .025 : .06); }
          if (pr.p >= 1.35) complete(.55);
        }
        if (st.type !== 'wait' && st.type !== 'hold' && pr.p >= 1) complete(st.type === 'drag' ? 1 : pr.slow > 4 ? .75 : 1);
        if (game.prep === pr) pr.slow = pr.pause > 0 ? 0 : (pr.slow || 0) + dt;
      }
    }
    if (g.done >= g.total && g.spawned >= g.total) { g.endT += dt; if (g.endT > 1.1) dayEnd(); }
  }
  function band(st) { var e = save.up.pot ? .05 : 0; return [st.lo - e, st.hi + e]; }
  function release() {
    var st = step(); if (!st || st.type !== 'hold' || game.prep.pause > 0) return;
    var pr = game.prep, b = band(st), l = pr.level || 0;
    if (l < b[0]) return;
    complete(l <= b[1] ? 1 : l < .99 ? .65 : .45);
  }
  function takeWait() {
    var st = step(); if (!st || st.type !== 'wait' || game.prep.pause > 0) return;
    var pr = game.prep, lo = save.up.fire ? .6 : .68, hi = save.up.fire ? 1.08 : 1;
    if (pr.p < lo) { float(lay.board.x + lay.board.w / 2, lay.board.y + lay.board.h * .34, T.wait, '#d8cbdd', 14); return; }
    if (game.tray.length >= trayMax() && pr.i === pr.r.steps.length - 1) { toast(T.trayFull); return; }
    complete(pr.p <= hi ? 1 : .65);
  }
  function doTap() {
    var pr = game.prep, st = step(); if (!st || pr.pause > 0) return;
    pr.p = Math.min(1, pr.p + 1 / st.n); pr.hitT = .18; SFX.tap();
    var z = zone();
    burst(z.x, z.y - 10, { pepper: '#69b34c', egg: '#ffc233', ice: '#eaf6ff', ketupat: '#c6dc7c' }[st.ing] || '#fff', 7);
  }
  function doDrop() {
    var pr = game.prep, st = step(); if (!st || pr.pause > 0 || st.type !== 'drag') return;
    pr.p = 1; SFX.drop(); var z = zone(); burst(z.x, z.y, st.fill || '#ffe0b0', 10);
  }

  /* where the working vessel sits on the board */
  function zone() { var b = lay.board; var st = step(); return { x: b.x + b.w * (st && st.type === 'drag' ? .66 : .52), y: b.y + b.h * .6, s: clamp(Math.min(b.w / 260, (b.h - 70) / 140), .7, 2.1) }; }
  function source() { var b = lay.board, z = zone(); return { x: b.x + b.w * .18, y: z.y, r: 46 * z.s * .8 }; }

  /* ───── render ───── */
  function hit(x, y, w, h, id, fn) { hits.push({ x: x, y: y, w: w, h: h, id: id, fn: fn }); }

  function drawScene() {
    var s = lay.scene, g = game, i;
    var cy = s.y + s.h - (lay.wide ? Math.min(150, s.h * .28) : 40), ch = s.y + s.h - cy;
    room(ctx, s, time);
    /* the couple, behind the counter at the edges */
    var ps = clamp(Math.min(s.h / 380, s.w / 520), .52, 1.25);
    var cooking = g && g.prep;
    person(ctx, DENIZ, s.x + 30 * ps + 4 + (cooking && !reduce ? Math.sin(time * 6) * 3 : 0), cy - 34 * ps, ps * .92, { t: time, ph: 0, happy: g && g.combo > 2 });
    person(ctx, AYU, s.x + s.w - 30 * ps - 4, cy - 34 * ps, ps * .92, { t: time, ph: 2, happy: g && g.combo > 2 });
    /* guests */
    if (g) {
      var inner = s.w - 124 * ps, sw = Math.min(inner / 3, 190), start = s.x + s.w / 2 - sw * 1.5;
      for (i = 0; i < 3; i++) {
        var c = g.queue[i]; if (!c) continue;
        var tx = start + sw * (i + .5), ease = 1 - Math.pow(1 - c.enter, 3), px = tx, py = cy - 30 * ps + (1 - ease) * 40, al = ease * (c.leave ? clamp(c.leave * 2, 0, 1) : 1);
        c.sx = tx; c.sy = py - 40 * ps;
        var mood = c.sadGone ? .1 : c.happy > 0 ? 1 : c.pat / c.max;
        ctx.save(); ctx.globalAlpha = al;
        person(ctx, c.look, px, py, ps, { t: time, ph: c.ph, mood: mood, happy: c.happy > 0 });
        /* order bubble */
        var bw = Math.min(sw - 6, c.want.length > 1 ? 112 : 68), bh = 56, by = Math.max(py - 76 * ps - bh - 6, 88);
        if (!c.leave) {
          rr(ctx, tx - bw / 2, by, bw, bh, 16, '#fdf8ef'); poly(ctx, [tx - 6, by + bh - 1, tx + 6, by + bh - 1, tx, by + bh + 8], '#fdf8ef');
          var left = c.got.slice();
          c.want.forEach(function (w, k) {
            var wx = tx + (k - (c.want.length - 1) / 2) * bw / c.want.length, wy = by + 24, gi = left.indexOf(w);
            dish(ctx, w, wx, wy, Math.min(.56, bw / c.want.length / 92));
            if (gi >= 0) { left.splice(gi, 1); el(ctx, wx, wy, 14, 14, 'rgba(46,139,87,.92)'); line(ctx, [wx - 6, wy, wx - 1, wy + 5, wx + 7, wy - 5], '#fff', 3); }
          });
          var f = clamp(c.pat / c.max, 0, 1);
          rr(ctx, tx - bw / 2 + 8, by + bh - 9, bw - 16, 5, 3, '#e6dccd'); rr(ctx, tx - bw / 2 + 8, by + bh - 9, (bw - 16) * f, 5, 3, f > .55 ? '#4caf72' : f > .28 ? '#f2a93b' : '#e2495b');
          (function (cust) { hit(tx - sw / 2, by, sw, cy - by, 'guest' + i, function () { for (var k = 0; k < game.tray.length; k++) if (takers(game.tray[k].id).indexOf(cust) >= 0) { serve(k, cust); return; } }); })(c);
          c.rect = { x: tx - sw / 2, y: by, w: sw, h: cy - by };
        }
        ctx.restore();
      }
    }
    counter(ctx, s.x, cy, s.w, ch);
    plant(ctx, s.x + s.w * .24, cy - 6, clamp(ps, .5, .9) * .8);
    cat(ctx, s.x + s.w * .77, cy - 9, clamp(ps, .5, .9) * .8, time, g && g.catT > 0);
    if (save.up.radio) { var rx = s.x + s.w * .62; rr(ctx, rx - 18, cy - 22, 36, 24, 5, '#7a3e2a'); el(ctx, rx - 7, cy - 10, 7, 7, '#e8bd84'); el(ctx, rx + 9, cy - 12, 3, 3, '#e8bd84'); line(ctx, [rx + 6, cy - 22, rx + 18, cy - 36], '#c9ced8', 2); }
    if (g && g.bubble) {
      var who = g.bubble.who === 'd', bxw = Math.min(190, s.w * .55), bx = who ? s.x + 6 : s.x + s.w - bxw - 6, byy = cy + 4 > s.y + s.h - 30 ? cy - 2 : cy + 10;
      rr(ctx, bx, byy, bxw, 28, 14, who ? '#2f7f86' : '#e8647a'); text(ctx, g.bubble.text, bx + bxw / 2, byy + 14, 12, '#fff', { w: 600, max: bxw - 16 });
      hit(bx, byy, bxw, 28, 'bubble', function () { game.bubble = null; });
    }
  }

  function drawHud() {
    var h = lay.hud, g = game;
    rr(ctx, h.x, h.y, h.w, h.h, 17, 'rgba(18,8,26,.62)');
    text(ctx, T.day + ' ' + g.day, h.x + 14, h.y + 17, 12, '#ffd2a8', { align: 'left' });
    var mid = h.x + h.w / 2;
    el(ctx, mid - 44, h.y + 17, 8, 8, '#ffd76e'); el(ctx, mid - 44, h.y + 17, 4.5, 4.5, '#e2a92f');
    text(ctx, g.coins + ' / ' + g.goal, mid - 30, h.y + 17, 13, g.coins >= g.goal ? '#9ff0d8' : '#fff', { align: 'left' });
    text(ctx, g.done + '/' + g.total, h.x + h.w - 14, h.y + 17, 12, '#d8cbdd', { align: 'right' });
    rr(ctx, h.x + 12, h.y + h.h - 4, (h.w - 24) * clamp(g.coins / g.goal, 0, 1), 3, 2, '#ffd76e');
    if (g.combo > 1) text(ctx, '×' + g.combo, h.x + h.w - 66, h.y + 17, 15, '#9ff0d8');
    if (g.toastT > 0) { var w = Math.min(h.w, 340); rr(ctx, mid - w / 2, h.y + h.h + 6, w, 26, 13, g.rush > 26 ? '#e2495b' : 'rgba(18,8,26,.82)'); text(ctx, g.toast, mid, h.y + h.h + 19, 12, '#fff', { max: w - 16 }); }
  }

  function drawTray() {
    var t = lay.tray, g = game, n = trayMax(), sw = Math.min(t.w / n, 110), x0 = t.x + t.w / 2 - sw * n / 2, i;
    rr(ctx, x0 - 6, t.y, sw * n + 12, t.h, 18, save.up.tray ? '#a9603a' : '#5a3628', save.up.tray ? '#f0b27a' : '#8a5a40', 3);
    for (i = 0; i < n; i++) {
      var cx = x0 + sw * (i + .5), cy = t.y + t.h / 2, d = g.tray[i];
      el(ctx, cx, cy, Math.min(sw, t.h) * .4, Math.min(sw, t.h) * .4, 'rgba(255,255,255,.08)');
      if (!d || (pointer.grab === 'tray' + i && pointer.moved)) continue;
      if (takers(d.id).length) { var pulse = 1 + Math.sin(time * 6) * .08; el(ctx, cx, cy, t.h * .42 * pulse, t.h * .42 * pulse, 'rgba(159,240,216,.3)'); }
      dish(ctx, d.id, cx, cy, t.h / 82 * (1 + d.pop * .5));
      (function (k) { hit(cx - sw / 2, t.y, sw, t.h, 'tray' + k, function () { serve(k); }); })(i);
    }
  }

  function drawMenu() {
    var m = lay.menu, g = game, list = unlocked(g.day), n = list.length, sw = Math.min(m.w / n, 92), x0 = m.x + m.w / 2 - sw * n / 2;
    var wanted = {}; g.queue.forEach(function (c) { if (c && !c.leave) c.want.forEach(function (w) { wanted[w] = (wanted[w] || 0) + 1; }); });
    g.queue.forEach(function (c) { if (c) c.got.forEach(function (w) { wanted[w]--; }); });
    g.tray.forEach(function (d) { if (wanted[d.id]) wanted[d.id]--; });
    list.forEach(function (r, i) {
      var x = x0 + sw * i, on = g.prep && g.prep.r === r;
      rr(ctx, x + 2, m.y, sw - 4, m.h, 16, on ? '#f3e9dc' : 'rgba(40,20,46,.95)', wanted[r.id] > 0 ? '#ffb48a' : 'rgba(243,233,220,.16)', wanted[r.id] > 0 ? 2.5 : 1);
      dish(ctx, r.id, x + sw / 2, m.y + m.h * .42, Math.min(sw / 84, m.h / 100));
      text(ctx, L3(r.name), x + sw / 2, m.y + m.h - 11, 10, on ? '#2a1420' : '#e8dcea', { max: sw - 10 });
      if (wanted[r.id] > 0) { el(ctx, x + sw - 10, m.y + 9, 9, 9, '#e2495b'); text(ctx, '' + wanted[r.id], x + sw - 10, m.y + 10, 11, '#fff'); }
      hit(x, m.y, sw, m.h, 'menu-' + r.id, function () { choose(r.id); });
    });
  }

  function drawBoard() {
    var b = lay.board, g = game, pr = g.prep;
    rr(ctx, b.x, b.y, b.w, b.h, 24, '#8a5636');
    rr(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 18, '#a86d45');
    ctx.save(); ctx.globalAlpha = .18; for (var k = 1; k < 6; k++) line(ctx, [b.x + 16, b.y + b.h * k / 6, b.x + b.w * .4, b.y + b.h * k / 6 - 4, b.x + b.w - 16, b.y + b.h * k / 6 + 2], '#3a1c0c', 2); ctx.restore();
    if (!pr) {
      var z0 = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      var s0 = clamp(Math.min(b.w / 340, b.h / 200), .7, 1.6);
      teapot(ctx, z0.x, z0.y - 30 * s0, '#c9ced8', 0); teapot(ctx, z0.x, z0.y - 62 * s0, '#b9472f', 0);
      tulipGlass(ctx, z0.x - 74 * s0, z0.y - 20 * s0, s0 * .7, .85, '#b83b17'); tulipGlass(ctx, z0.x + 74 * s0, z0.y - 20 * s0, s0 * .7, .85, '#b83b17');
      text(ctx, T.chooseR, z0.x, z0.y + 36 * s0, 15, '#ffeedc', { max: b.w - 30 });
      return;
    }
    var st = pr.r.steps[pr.i], z = zone(), s = z.s, n = pr.r.steps.length, i;
    hit(b.x, b.y, b.w, b.h, 'board', null);
    text(ctx, L3(pr.r.name), b.x + 18, b.y + 24, 18, '#fff2df', { align: 'left', serif: true, max: b.w - 120 });
    for (i = 0; i < n; i++) el(ctx, b.x + 22 + i * 14, b.y + 44, 4.5, 4.5, i < pr.i ? '#9ff0d8' : i === pr.i ? '#fff' : 'rgba(255,255,255,.3)');
    rr(ctx, b.x + b.w - 92, b.y + 12, 80, 28, 14, 'rgba(40,14,20,.5)'); text(ctx, T.cancel, b.x + b.w - 52, b.y + 26, 11, '#ffdede');
    hit(b.x + b.w - 92, b.y + 12, 80, 28, 'cancel', function () { game.prep = null; SFX.sad(); });
    text(ctx, L3(st.label), b.x + b.w / 2, b.y + b.h - 36, 15, '#fff', { max: b.w - 24 });
    text(ctx, T.how[st.type], b.x + b.w / 2, b.y + b.h - 18, 11, '#ffdcb8', { w: 600, max: b.w - 24 });

    drawVessel(z, pr, st, s);

    if (st.type === 'hold') {
      var lv = pr.level === undefined ? st.from || 0 : pr.level, bd = band(st), mh = Math.min(b.h - 130, 180), mx = b.x + b.w - 36, my = z.y - mh / 2;
      rr(ctx, mx - 10, my, 20, mh, 10, 'rgba(30,10,14,.55)');
      rr(ctx, mx - 8, my + mh - mh * lv, 16, mh * lv, 8, st.col);
      rr(ctx, mx - 15, my + mh * (1 - bd[1]), 30, mh * (bd[1] - bd[0]), 4, 'rgba(120,240,190,.28)', '#9ff0d8', 2);
      var px = z.x - 58 * s, py = z.y - 56 * s;
      if (pr.holding && pr.pause <= 0) { line(ctx, [px + 28 * s, py + 2 * s, z.x - 6 * s, py + 16 * s, z.x - 4 * s, z.y - 6 * s], st.col, 5 * s); burst(z.x - 4 * s, z.y - 4 * s, st.col, 1); }
      ctx.save(); ctx.translate(px, py); ctx.scale(s * .85, s * .85); ing(ctx, st.ing, 0, 0, 1); ctx.restore();
    } else if (st.type === 'drag') {
      var src = source(), drag = pointer.grab === 'ing' && pointer.moved;
      el(ctx, src.x, src.y + 22 * s, 36 * s, 11 * s, 'rgba(40,14,10,.35)');
      if (pr.pause <= 0 && pr.p < 1) {
        var ix = drag ? pointer.x : src.x, iy = drag ? pointer.y : src.y + Math.sin(time * 4) * 3;
        ctx.setLineDash([4, 9]); line(ctx, [src.x + 34 * s, src.y - 8, (src.x + z.x) / 2, src.y - 40 * s, z.x - 42 * s, z.y - 16], 'rgba(255,240,220,.55)', 3); ctx.setLineDash([]);
        ing(ctx, st.ing, ix, iy, s * .95);
        hit(src.x - src.r, src.y - src.r, src.r * 2, src.r * 2, 'ing', function () { doDrop(); });
      }
    } else if (st.type === 'tap') {
      var squash = pr.hitT > 0 ? .86 : 1;
      ctx.save(); ctx.translate(z.x, z.y - 46 * s); ctx.scale(1 / squash, squash); ing(ctx, st.ing, 0, 0, s * .95); ctx.restore();
      text(ctx, Math.round(pr.p * st.n) + ' / ' + st.n, b.x + b.w - 46, z.y, 22, '#fff', { serif: true });
    } else if (st.type === 'stir') {
      var a = pr.ang;
      line(ctx, [z.x + Math.cos(a) * 22 * s, z.y - 4 * s + Math.sin(a) * 9 * s, z.x + Math.cos(a) * 22 * s + 26 * s, z.y - 52 * s], '#e0b47a', 7 * s);
      ctx.beginPath(); ctx.arc(z.x, z.y, 62 * s, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(pr.p, 0, 1)); ctx.strokeStyle = '#9ff0d8'; ctx.lineWidth = 6; ctx.stroke();
    } else if (st.type === 'swipe') {
      var lift = 60 * s * (1 - clamp(pr.p, 0, 1));
      rr(ctx, z.x - 42 * s, z.y - 28 * s - lift, 84 * s, 16 * s, 5, '#d9a86a', '#6b3f22', 2); line(ctx, [z.x, z.y - 28 * s - lift, z.x, z.y - 50 * s - lift], '#d9a86a', 9 * s);
      var ax = b.x + b.w - 40, ay = z.y - 30 + (time * 50) % 30; line(ctx, [ax, ay - 16, ax, ay + 16, ax - 9, ay + 7], '#fff', 3); line(ctx, [ax, ay + 16, ax + 9, ay + 7], '#fff', 3);
    } else if (st.type === 'wait') {
      var R0 = 66 * s, lo = save.up.fire ? .6 : .68, hi = save.up.fire ? 1.08 : 1, a0 = Math.PI * .75, span = Math.PI * 1.5, max = 1.35;
      var arc = function (f, t2, col, w) { ctx.beginPath(); ctx.arc(z.x, z.y - 6, R0, a0 + span * f / max, a0 + span * t2 / max); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.stroke(); };
      arc(0, max, 'rgba(30,10,14,.45)', 10); arc(lo, hi, '#63d69a', 10); arc(0, Math.min(pr.p, max), '#fff', 4);
      var ready = pr.p >= lo && pr.p <= hi;
      if (ready) { var k2 = 1 + Math.sin(time * 9) * .07; rr(ctx, z.x + R0 * .7, z.y - R0 - 6, 30 * k2, 30 * k2, 15 * k2, '#63d69a'); line(ctx, [z.x + R0 * .7 + 8, z.y - R0 + 9, z.x + R0 * .7 + 13, z.y - R0 + 15, z.x + R0 * .7 + 22, z.y - R0 + 3], '#fff', 3.5); }
    }
  }
  function drawVessel(z, pr, st, s) {
    var st2 = pr.state, v = pr.r.vessel, lv = pr.level !== undefined ? pr.level : st2.level || 0, col = st.type === 'hold' ? st.col : st2.col, id = pr.r.id, i;
    var x = z.x, y = z.y;
    el(ctx, x, y + 34 * s, 52 * s, 12 * s, 'rgba(40,14,10,.32)');
    if (v === 'glass') tulipGlass(ctx, x, y - 8 * s, s * 1.2, lv, col || '#6e1f0c', st2.sugar);
    else if (v === 'cezve') { flame(x, y + 34 * s, s); cezve(ctx, x, y, s, lv || (st2.coffee ? .3 : 0), col || '#3a1d0e', st.ing === 'foam' ? clamp(pr.p, 0, 1.35) : 0); }
    else if (v === 'pan') { flame(x, y + 28 * s, s); pan(ctx, x, y + 4 * s, s * 1.15, { pepper: st2.pepper || (st.ing === 'pepper' && pr.p > 0) || (pr.i > 0), tomato: st2.tomato, egg: st2.egg || (st.ing === 'egg' ? Math.round(pr.p * 3) : 0), rot: pr.ang }); }
    else if (v === 'grill') {
      rr(ctx, x - 52 * s, y + 6 * s, 104 * s, 24 * s, 7 * s, '#3b2b30');
      for (i = 0; i < 9; i++) el(ctx, x - 40 * s + i * 10 * s, y + 14 * s, 6 * s, 4 * s, 'rgba(255,' + (90 + Math.round(60 * Math.sin(time * 5 + i * 2))) + ',40,.95)');
      for (i = -44; i <= 44; i += 14) line(ctx, [x + i * s, y + 2 * s, x + i * s, y + 12 * s], '#b9bec9', 2);
      if (st2.banana) { var toast_ = (st2.grilled || 0) + (st.type === 'wait' ? clamp(pr.p, 0, 1) : 0); banana(ctx, x, y - 4 * s, s * 1.5, toast_ > 1.4 ? '#c77d22' : toast_ > .5 ? '#e2a830' : '#f4cd3a', st2.flat); if (toast_ > .6) for (i = -1; i <= 1; i++) line(ctx, [x + i * 16 * s - 3, y - 6 * s, x + i * 16 * s + 4, y + 2 * s], 'rgba(90,40,0,.55)', 3); }
      if (st.ing === 'gula' && lv > 0) line(ctx, [x - 30 * s, y - 2 * s, x - 14 * s, y + 6 * s, x, y - 1 * s, x + 14 * s, y + 6 * s, x + 30 * s, y - 2 * s], '#7b3306', (2 + lv * 6) * s);
    } else if (id === 'simit') {
      if (st.ing === 'oven') {
        rr(ctx, x - 50 * s, y - 46 * s, 100 * s, 78 * s, 14 * s, '#8a3f2c'); rr(ctx, x - 38 * s, y - 30 * s, 76 * s, 52 * s, 20 * s, '#2a1014');
        el(ctx, x, y + 14 * s, 30 * s, 8 * s + Math.sin(time * 8) * 2, 'rgba(255,140,40,.75)'); simit(ctx, x, y - 4 * s, s * .9, pr.p > 1 ? '#8a4a18' : pr.p > .65 ? '#b96a22' : pr.p > .35 ? '#d9a55c' : '#ecd3a4', true);
      } else if (pr.i === 0) { bowl(ctx, x, y, s * 1.25, '#7a3e14', 1); if (pr.p >= 1) simit(ctx, x, y - 8 * s, s * .8, '#b9772f', false); }
      else { bowl(ctx, x, y, s * 1.25, '#e9cf8f', 1); if (pr.p >= 1) simit(ctx, x, y - 8 * s, s * .8, '#d9a55c', true); }
    } else {
      var fill = id === 'coto' ? (lv > 0 ? '#8a5520' : null) : st2.fill || null;
      bowl(ctx, x, y, s * 1.35, fill, id === 'coto' ? clamp(lv + .2, 0, 1) : 1, id === 'ijo' ? '#c8324a' : '#2b6c9e');
      if (id === 'coto') {
        if (st.ing === 'ketupat') for (i = 0; i < Math.round(pr.p * 4); i++) rr(ctx, x - 30 * s + i * 15 * s, y - 12 * s, 13 * s, 11 * s, 2, '#f4f0d8');
        else if (pr.i < 2) for (i = 0; i < 4; i++) rr(ctx, x - 30 * s + i * 15 * s, y - 12 * s, 13 * s, 11 * s, 2, '#f4f0d8');
        if (st2.meat) [[-22, -12], [2, -15], [18, -9]].forEach(function (p) { rr(ctx, x + p[0] * s, y + p[1] * s, 14 * s, 10 * s, 3, '#5a2e16'); });
        if (st2.onion) for (i = 0; i < 12; i++) el(ctx, x + (i * 17 % 56 - 28) * s, y + (i * 7 % 11 - 12) * s, 3 * s, 1.8 * s, '#f0b64a', i);
        if (st2.lime) ing(ctx, 'lime', x + 26 * s, y - 14 * s, s * .45);
      }
      if (id === 'ijo') {
        if (st2.ijo) banana(ctx, x, y - 10 * s, s * 1.4, '#6fbf5a');
        var ice = st2.ice || (st.ing === 'ice' ? Math.round(pr.p * 6) : 0);
        for (i = 0; i < ice; i++) el(ctx, x + (i * 11 % 34 - 24) * s, y - (14 + i * 3) * s, 12 * s, 8 * s, i % 2 ? '#eaf6ff' : '#d4ecff');
        if (st.ing === 'sirup' || st.ing === 'milk') { if (lv > .1) line(ctx, [x - 24 * s, y - 24 * s, x - 14 * s, y - 14 * s, x - 6 * s, y - 28 * s, x + 4 * s, y - 16 * s], '#e2294b', 4 * s); if (st.ing === 'milk' && lv > .62) line(ctx, [x - 20 * s, y - 18 * s, x - 8 * s, y - 26 * s, x, y - 12 * s, x + 14 * s, y - 18 * s], '#fff1cf', 3 * s); }
      }
    }
    if (!reduce && (v === 'pan' || v === 'grill' || v === 'cezve' || id === 'coto' && lv > 0 || v === 'glass' && lv > .2)) for (i = 0; i < 3; i++) {
      var ph = (time * .5 + i / 3) % 1;
      ctx.beginPath(); ctx.moveTo(x - 14 * s + i * 14 * s, y - 26 * s - ph * 34 * s); ctx.quadraticCurveTo(x - 6 * s + i * 14 * s, y - 36 * s - ph * 34 * s, x - 14 * s + i * 14 * s, y - 46 * s - ph * 34 * s);
      ctx.strokeStyle = 'rgba(255,255,255,' + (.32 * (1 - ph)) + ')'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  function flame(x, y, s) { for (var i = -2; i <= 2; i++) { var h = (9 + Math.sin(time * 11 + i * 1.7) * 3) * s; el(ctx, x + i * 11 * s, y - h / 2 + 6 * s, 4.5 * s, h, i % 2 ? '#ff9b3d' : '#5fb6ff'); } }

  function drawFx(dt) {
    for (var i = fx.length - 1; i >= 0; i--) {
      var p = fx[i]; p.t -= dt; if (p.t <= 0) { fx.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== 'txt') p.vy += 240 * dt; else p.vy *= .96;
      ctx.save(); ctx.globalAlpha = clamp(p.t * 2, 0, 1);
      if (p.k === 'txt') { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6; text(ctx, p.s, clamp(p.x, 60, W - 60), p.y, p.size, p.col); }
      else if (p.k === 'heart') heart(ctx, p.x, p.y, p.size + 2, p.col);
      else if (p.k === 'star') { line(ctx, [p.x - p.size, p.y, p.x + p.size, p.y], p.col, 2); line(ctx, [p.x, p.y - p.size, p.x, p.y + p.size], p.col, 2); }
      else el(ctx, p.x, p.y, p.size / 2 + 1, p.size / 2 + 1, p.col);
      ctx.restore();
    }
  }

  function drawIdle() {
    room(ctx, { x: 0, y: 0, w: W, h: H }, time);
    var cy = H * .8, s = clamp(Math.min(W / 420, H / 700), .7, 1.4);
    person(ctx, DENIZ, W / 2 - 70 * s, cy - 36 * s, s, { t: time, ph: 0, happy: true }); person(ctx, AYU, W / 2 + 70 * s, cy - 36 * s, s, { t: time, ph: 2 });
    counter(ctx, 0, cy, W, H - cy);
    plant(ctx, W * .14, cy - 8, s); cat(ctx, W * .84, cy - 14, s, time);
    dish(ctx, 'cay', W / 2 - 16 * s, cy - 18 * s, s * .6); dish(ctx, 'cay', W / 2 + 16 * s, cy - 18 * s, s * .6);
  }

  /* ───── loop ───── */
  var last = 0, raf = 0;
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(.05, last ? (ts - last) / 1000 : .016); last = ts;
    tick(dt);
  }
  function tick(dt) {
    if (mode !== 'pause') time += dt;
    music();
    if (mode === 'play') { if (game.prep && game.prep.hitT > 0) game.prep.hitT -= dt; update(dt); }
    hits = [];
    ctx.clearRect(0, 0, W, H);
    if (game && (mode === 'play' || mode === 'pause')) {
      ctx.fillStyle = '#241227'; ctx.fillRect(0, 0, W, H);
      drawScene(); drawHud(); drawTray(); drawBoard(); drawMenu();
      if (pointer.moved && pointer.grab && pointer.grab.indexOf('tray') === 0) { var d = game.tray[+pointer.grab.slice(4)]; if (d) dish(ctx, d.id, pointer.x, pointer.y - 16, 1); }
      drawFx(mode === 'play' ? dt : 0);
    } else drawIdle();
  }

  /* ───── input ───── */
  function pos(e) { var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0 }; return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function inside(h, p) { return p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h; }
  cv.addEventListener('pointerdown', function (e) {
    audio(); if (mode !== 'play') return;
    if (e.preventDefault) e.preventDefault();
    if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ }
    var p = pos(e);
    pointer.down = true; pointer.x = pointer.sx = p.x; pointer.y = pointer.sy = p.y; pointer.moved = false; pointer.grab = null;
    var h = null; for (var i = hits.length - 1; i >= 0; i--) if (inside(hits[i], p)) { h = hits[i]; break; }
    if (!h) return;
    if (h.id === 'board') {
      pointer.grab = 'board';
      var st = step(); if (!st) return;
      if (st.type === 'tap') doTap();
      else if (st.type === 'wait') takeWait();
    } else if (h.id === 'ing' || h.id.indexOf('tray') === 0) { pointer.grab = h.id; pointer.fn = h.fn; }
    else if (h.fn) h.fn();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!pointer.down || mode !== 'play') return;
    var p = pos(e), dx = p.x - pointer.x, dy = p.y - pointer.y;
    pointer.x = p.x; pointer.y = p.y;
    if (Math.abs(p.x - pointer.sx) + Math.abs(p.y - pointer.sy) > 10) pointer.moved = true;
    var st = step(); if (!st || game.prep.pause > 0 || pointer.grab !== 'board') return;
    var pr = game.prep, b = lay.board;
    if (st.type === 'stir') {
      var d = Math.min(Math.hypot(dx, dy), 60);
      pr.p = Math.min(1, pr.p + d / (b.w * st.d)); pr.ang += d / 40;
      if (time - lastSizzle > .12 && d > 3) { lastSizzle = time; hiss(.12, 2400, .07); }
    } else if (st.type === 'swipe' && dy > 0) {
      pr.p = Math.min(1, pr.p + dy / Math.min(130, b.h * .35));
      if (pr.p >= 1) { SFX.drop(); burst(zone().x, zone().y, '#f4cd3a', 12); }
    }
  });
  function up() {
    if (!pointer.down) return;
    pointer.down = false;
    var g = pointer.grab; pointer.grab = null;
    if (mode !== 'play' || !g) return;
    if (g === 'board') release();
    else if (g === 'ing') {
      var z = zone();
      if (!pointer.moved || Math.hypot(pointer.x - z.x, pointer.y - z.y) < 90 * z.s) doDrop();
    } else if (g.indexOf('tray') === 0) {
      var i = +g.slice(4);
      if (!pointer.moved) serve(i);
      else for (var k = 0; k < 3; k++) { var c = game.queue[k]; if (c && !c.leave && c.rect && inside(c.rect, pointer)) { serve(i, c); break; } }
    }
    pointer.moved = false;
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', function () { pointer.down = false; pointer.grab = null; pointer.moved = false; });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'p') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); return; }
    if (mode !== 'play') return;
    var n = parseInt(e.key, 10), list = unlocked(game.day);
    if (n >= 1 && n <= list.length) { audio(); choose(list[n - 1].id); return; }
    var q = 'qwer'.indexOf(e.key); if (q >= 0) { serve(q); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.preventDefault) e.preventDefault();
      var st = step(); if (!st) return; audio();
      if (st.type === 'hold') keyHold = true;
      else if (e.repeat) return;
      else if (st.type === 'tap') doTap();
      else if (st.type === 'wait') takeWait();
      else if (st.type === 'drag') doDrop();
      else game.prep.p = Math.min(1, game.prep.p + .34), game.prep.ang += 2;
    }
  });
  window.addEventListener('keyup', function (e) { if (keyHold && (e.key === ' ' || e.key === 'Enter')) { keyHold = false; release(); } });

  /* ───── screens ───── */
  var screenName = '', shopTab = 'upg';
  function show(name, html) {
    screenName = name; screenEl.innerHTML = '<div class="panel">' + html + '</div>'; screenEl.hidden = false; screenEl.scrollTop = 0;
  }
  function btn(a, label, main, extra) { return '<button type="button" class="btn' + (main ? ' main' : '') + '" data-a="' + a + '"' + (extra || '') + '>' + label + '</button>'; }
  function coinsLine() { return '<p class="coins">' + save.coins + ' ◎</p>'; }
  function title() {
    mode = 'title'; game = null; pauseBtn.hidden = true;
    show('title', '<p class="kicker">' + T.kicker + '</p><h1>' + T.title + '</h1><p class="lead">' + T.lead + '</p>' + coinsLine() +
      '<div class="row">' + btn('play', save.day > 1 ? T.day + ' ' + save.day + ' — ' + T.cont : T.open, true) + '</div><div class="row">' + btn('shop', T.shop) + btn('album', T.album) + '</div>');
  }
  function intro() {
    var d = save.day, fresh = R.filter(function (r) { return r.day === d; });
    if (!fresh.length) { newGame(d); return; }
    mode = 'intro'; pauseBtn.hidden = true;
    show('intro', '<p class="kicker">' + T.day + ' ' + d + ' · ' + T.newRecipe + '</p>' + fresh.map(function (r) { return '<h2>' + L3(r.name) + '</h2><canvas class="rec" data-r="' + r.id + '" width="200" height="130" style="width:150px;height:98px"></canvas><p class="lead">' + L3(r.note) + '</p>'; }).join('') +
      '<div class="row">' + btn('start', T.start, true) + '</div>');
    each('canvas.rec', function (c) { var x = c.getContext('2d'); if (x) dish(x, c.getAttribute('data-r'), 100, 70, 1.7); });
  }
  function each(sel, fn) { if (screenEl.querySelectorAll) Array.prototype.forEach.call(screenEl.querySelectorAll(sel), fn); }

  function polaroidArt(c, p) {
    var w = 260, h = 200, v = p.v % 7;
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#4b3d7a', '#8a3d6e', '#2f6f73', '#23417a', '#7a3450', '#3d2a63', '#101a44'][v]); g.addColorStop(1, ['#f7a072', '#ffc25a', '#f3d9a0', '#9fd6e8', '#f29a6a', '#e88aa0', '#5a6ab0'][v]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    el(c, 210, 40, 18, 18, '#fdf3d8');
    var s = 1.05;
    person(c, DENIZ, 90, 136, s, { t: 0, happy: true }); person(c, AYU, 168, 138, s, { t: 0, happy: v % 2 === 0, mood: 1 });
    heart(c, 130, 40 + (v % 3) * 6, 11, '#ff6f7d');
    c.fillStyle = '#8a5636'; c.fillRect(0, 168, w, 32);
    var menu = ['cay', 'epe', 'menemen', 'ijo', 'coto', 'kahve', 'simit'];
    dish(c, menu[v], 130, 166, .8); dish(c, 'cay', 44, 166, .55); dish(c, 'cay', 216, 166, .55);
  }
  function polaroidHtml(i) { var p = save.album[i]; return '<figure class="polaroid"><canvas class="pol" data-i="' + i + '" width="260" height="200"></canvas><figcaption>' + L3(CAPS[p.v % CAPS.length]) + ' · ' + T.day + ' ' + p.d + '</figcaption></figure>'; }
  function paintPolaroids() { each('canvas.pol', function (c) { var x = c.getContext('2d'); if (x) polaroidArt(x, save.album[+c.getAttribute('data-i')]); }); }

  function dayEnd() {
    var g = game, d = g.day, hitGoal = g.coins >= g.goal, bonus = hitGoal ? Math.round(g.goal * .15) : 0;
    save.coins += g.coins + bonus;
    save.album = save.album.filter(function (p) { return p.d !== d; });
    save.album.push({ d: d, v: (d - 1) % CAPS.length });
    if (save.album.length > 24) save.album.shift();
    save.day = d + 1; persist();
    mode = 'end'; pauseBtn.hidden = true;
    var talk = TALK[(d - 1) % TALK.length];
    show('end', '<p class="kicker">' + T.day + ' ' + d + ' ' + T.done + '</p>' + (hitGoal ? '<h2>' + T.goalHit + '</h2>' : '') +
      '<div class="stats"><span><b>' + g.served + '</b><small>' + T.served + '</small></span><span><b>' + (g.coins + bonus) + '</b><small>' + T.earned + '</small></span><span><b>' + g.tips + '</b><small>' + T.tips + '</small></span><span><b>×' + g.best + '</b><small>' + T.best + '</small></span></div>' +
      polaroidHtml(save.album.length - 1) +
      '<div class="say" id="say">' + talk.map(function (l) { return '<p><b>' + (l[0] === 'd' ? 'Deniz' : 'Ayu') + '</b>' + L3(l[1]) + '</p>'; }).join('') + '</div>' +
      '<div class="row">' + btn('play', T.next, true) + btn('shop', T.shop) + btn('home', T.home) + '</div>');
    paintPolaroids(); SFX.perfect();
    game = null;
  }

  function shop() {
    mode = 'shop'; pauseBtn.hidden = true;
    var cards;
    if (shopTab === 'upg') cards = UP.map(function (u) {
      var has = save.up[u.id];
      return '<div class="item"><b>' + L3(u.name) + '</b><small>' + L3(u.desc) + '</small>' + btn('up:' + u.id, has ? T.owned : T.buy + ' · ' + u.price + ' ◎', !has && save.coins >= u.price, has || save.coins < u.price ? ' disabled' : '') + '</div>';
    }).join('');
    else cards = DECO.map(function (d) {
      var cur = deco(d.id);
      var sw = d.vars.map(function (col, i) {
        var own = d.price[i] === 0 || save.own[d.id + i], label = d.labels ? L3(d.labels[i]) : '';
        if (!d.labels) return '<button type="button" class="sw" data-a="dec:' + d.id + ':' + i + '" style="background:' + col + '" aria-label="' + (own ? T.use : d.price[i]) + '" aria-pressed="' + (cur === i) + '"></button>';
        return btn('dec:' + d.id + ':' + i, label + (own ? '' : ' · ' + d.price[i] + ' ◎'), cur === i, !own && save.coins < d.price[i] ? ' disabled' : '');
      }).join('');
      var hint = d.labels ? '' : '<small>' + d.price.map(function (p, i) { return p === 0 || save.own[d.id + i] ? '✓' : p + ' ◎'; }).join(' · ') + '</small>';
      return '<div class="item"><b>' + L3(d.name) + '</b><div class="' + (d.labels ? 'row' : 'swatches') + '" style="margin-top:0">' + sw + '</div>' + hint + '</div>';
    }).join('');
    var y = screenName === 'shop' ? screenEl.scrollTop : 0;
    show('shop', '<h2>' + T.shop + '</h2>' + coinsLine() + '<canvas class="preview" width="420" height="170"></canvas>' +
      '<div class="tabs">' + btn('tab:upg', T.upg, false, ' aria-pressed="' + (shopTab === 'upg') + '"') + btn('tab:deco', T.deco, false, ' aria-pressed="' + (shopTab === 'deco') + '"') + '</div>' +
      '<div class="shop">' + cards + '</div><div class="row">' + btn('play', T.day + ' ' + save.day + ' →', true) + btn('home', T.home) + '</div>');
    screenEl.scrollTop = y;
    each('canvas.preview', function (c) {
      var x = c.getContext('2d'); if (!x) return;
      room(x, { x: 0, y: -60, w: 420, h: 250 }, 1.2); counter(x, 0, 138, 420, 32); plant(x, 80, 132, .75); cat(x, 340, 130, .75, 1);
      dish(x, 'cay', 196, 124, .55); dish(x, 'simit', 232, 126, .55);
    });
  }

  function pause() {
    if (mode !== 'play') return;
    mode = 'pause'; pointer.down = false; keyHold = false;
    show('pause', '<h2>' + T.paused + '</h2><div class="row">' + btn('resume', T.resume, true) + btn('home', T.quit) + '</div>');
  }
  function resume() { mode = 'play'; screenEl.hidden = true; screenName = ''; last = 0; }

  function act(a) {
    var p = a.split(':');
    audio(); SFX.pop();
    if (p[0] === 'play') intro();
    else if (p[0] === 'start') newGame(save.day);
    else if (p[0] === 'home') title();
    else if (p[0] === 'resume') resume();
    else if (p[0] === 'shop') shop();
    else if (p[0] === 'tab') { shopTab = p[1]; shop(); }
    else if (p[0] === 'album') {
      mode = 'album';
      show('album', '<h2>' + T.album + '</h2>' + (save.album.length ? '<div class="album">' + save.album.map(function (_, i) { return polaroidHtml(i); }).join('') + '</div>' : '<p class="lead">' + T.empty + '</p>') + '<div class="row">' + btn('home', T.close, true) + '</div>');
      paintPolaroids();
    } else if (p[0] === 'up') {
      var u = UP.filter(function (x) { return x.id === p[1]; })[0];
      if (u && !save.up[u.id] && save.coins >= u.price) { save.coins -= u.price; save.up[u.id] = 1; persist(); SFX.coin(); }
      shop();
    } else if (p[0] === 'dec') {
      var d = DECO.filter(function (x) { return x.id === p[1]; })[0], i = +p[2];
      if (d) {
        var own = d.price[i] === 0 || save.own[d.id + i];
        if (!own && save.coins >= d.price[i]) { save.coins -= d.price[i]; save.own[d.id + i] = 1; own = true; SFX.coin(); }
        if (own) { save.sel[d.id] = i; persist(); }
      }
      shop();
    }
  }
  screenEl.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== screenEl && !(t.getAttribute && t.getAttribute('data-a'))) t = t.parentNode;
    if (t && t !== screenEl && !t.disabled) act(t.getAttribute('data-a'));
  });

  function labels() {
    backBtn.textContent = T.back; soundBtn.textContent = muted ? T.sOff : T.sOn; pauseBtn.textContent = T.pause;
    document.documentElement.lang = lang;
  }
  soundBtn.addEventListener('click', function () { muted = !muted; try { localStorage.setItem('warung_mute', muted ? '1' : '0'); } catch (e) { /* off */ } audio(); if (master) master.gain.value = muted ? 0 : .55; labels(); });
  pauseBtn.addEventListener('click', pause);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pause(); cancelAnimationFrame(raf); raf = 0; if (AC && AC.suspend) AC.suspend(); }
    else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  });

  resize(); labels(); title();
  if (testDay) intro();
  raf = requestAnimationFrame(frame);

  if (params.has('debug')) window.__warung = { get game() { return game; }, get mode() { return mode; }, get hits() { return hits; }, get lay() { return lay; }, save: save, act: act, step: step, zone: zone, source: source, tick: tick, R: R };
})();
