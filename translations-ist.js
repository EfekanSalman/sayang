/*
  translations-ist.js — yeni İstanbul teması için ek metinler (tr / id / en).
  translations.js'ten sonra, i18n.js'ten önce yüklenir; mevcut çevirilere dokunmaz.
*/
(function () {
  'use strict';

  // script.js ve oyunlar window.translations bekliyor; const olduğu için açıkça bağla.
  window.translations = translations;

  var ist = {
    tr: {
      meta: { title: 'Untukmu — İstanbul seni bekliyor' },
      nav: {
        home: 'Ana Sayfa', route: 'İstanbul Rotamız', letter: 'Mektup', map: 'Harita',
        games: 'Oyunlar', jar: 'Aşk Kavanozu', garden: 'Bahçemiz',
        postcard: 'Kartpostal', future: 'Hayallerimiz', plans: 'Planlarımız'
      },
      hero: {
        title: 'İstanbul seni bekliyor',
        sub: 'Bir gün Boğaz\'ın kıyısında elini tutacağım. O güne kadar bu şehri sana adım adım getiriyorum.',
        ctaRoute: 'Rotamıza Bak', ctaLetter: 'Mektubu Aç', scroll: 'Kaydır'
      },
      sky: {
        eyebrow: 'Aynı Gökyüzü',
        title: 'Aramızda binlerce kilometre var, ama tek bir ay.',
        sub: 'İki şehrin saati, aramızdaki mesafe ve birlikte baktığımız ay.',
        palu: 'Palu', istanbul: 'İstanbul',
        morning: 'sabah', afternoon: 'öğleden sonra', evening: 'akşam', night: 'gece',
        distance: 'Mesafe', km: 'km',
        diff: 'Saat farkı', diffValue: '{n} saat', diffHint: 'İstanbul, Palu\'dan {n} saat geride',
        moon: 'Bu gece ay',
        countdown: 'Buluşmamıza kalan',
        days: 'gün', hours: 'saat', minutes: 'dakika', seconds: 'saniye',
        noDate: 'Tarihi birlikte seçeceğiz 💞',
        arrived: 'Hoş geldin İstanbul\'a! 🌷',
        since: 'Birlikte geçen', sinceUnit: 'gün'
      },
      route: {
        eyebrow: 'İstanbul Rotamız',
        title: 'Seninle göstermek istediğim yerler',
        sub: 'Kalbine dokunanları işaretle; hepsini sana tek tek göstereceğim.',
        wish: 'Buraya gidelim', wished: 'Listemizde',
        count: '{n}/{total} yer seçildi',
        copy: 'Seçimimi kopyala', copied: 'Kopyalandı! WhatsApp\'a yapıştırabilirsin 💌',
        none: 'Önce bir yer seç 🌷',
        copyHeader: 'İstanbul\'da seninle gitmek istediğim yerler 🌷'
      },
      places: {
        galata: { name: 'Galata Kulesi', text: 'Gün batarken en tepeye çıkıp Haliç\'in altına dönüşünü izleyeceğiz. Rüzgâr saçlarını dağıtırsa, ben düzeltirim.' },
        ferry: { name: 'Boğaz Vapuru', text: 'Güvertede simit, çay ve martılar. İki kıta arasında omuz omuza gideceğiz.' },
        maiden: { name: 'Kız Kulesi', text: 'Üsküdar kıyısına oturup suyun ortasındaki küçük kuleyi izleyeceğiz. Her şeyin yavaşladığı yer.' },
        sultanahmet: { name: 'Ayasofya & Sultanahmet', text: 'Akşam ışığında iki dev kubbe. Hiçbir şey söylemeden, yalnızca elini tutarak.' },
        bazaar: { name: 'Kapalıçarşı & Mısır Çarşısı', text: 'Birlikte kaybolmak için en güzel yer. Baharat, lokum, fenerler — ve sen.' },
        kadikoy: { name: 'Kadıköy & Moda', text: 'Moda sahilinde dondurma, sokak kedileri ve gün batımı. Şehrin en sakin yüzü.' },
        tulip: { name: 'Lale Zamanı (Nisan)', text: 'Nisan\'da şehir milyonlarca laleyle boyanır. Emirgan\'da rengârenk bir yürüyüş.' },
        adalar: { name: 'Adalar (Büyükada)', text: 'Vapurla adaya, bisikletle sahil yoluna. Telefonlar cepte, gün bizim.' }
      },
      day: {
        eyebrow: 'Bir Gün',
        title: 'Seninle bir İstanbul günü',
        sub: 'Acelemiz yok. Şehir bize göre yavaşlar.',
        s1: { time: '08:30', title: 'Kahvaltı', text: 'Cihangir\'de pencere kenarı, Türk kahvaltısı ve bitmeyen çay.' },
        s2: { time: '11:00', title: 'Vapur', text: 'Karaköy\'den Kadıköy\'e. Martılara simit atarken gülüşünü izleyeceğim.' },
        s3: { time: '14:00', title: 'Kadıköy', text: 'Çarşıda kaybolmak, bir şeyler atıştırmak, Moda\'da yürümek.' },
        s4: { time: '17:30', title: 'Gün batımı', text: 'Galata\'nın tepesinde gökyüzü pembeye döner. İkimiz de susarız.' },
        s5: { time: '20:00', title: 'Akşam yemeği', text: 'Boğaz\'ın ışıkları, taze balık ve ikimize ayrılmış bir masa.' },
        s6: { time: '23:00', title: 'Dönüş yürüyüşü', text: 'Suyun kıyısında el ele. Gün biter; biz bitmeyiz.' }
      },
      food: {
        eyebrow: 'Tatlar',
        title: 'Sana tattıracaklarım',
        sub: 'Denemen gereken tatlar listesi. Hesabı ben ödüyorum.'
      },
      promise: {
        quote: 'Seni havalimanında karşılayacağım. Elimde bir simit, kalbimde bütün bu şehir.',
        btn: 'Mektubu Oku'
      },
      prep: {
        eyebrow: 'Hazırlık',
        title: 'Yolculuğa hazırlık listesi',
        sub: 'İşaretledikçe o gün biraz daha yakınlaşıyor. (Bu cihazda saklanır.)',
        i1: 'Pasaport (geçerlilik süresini kontrol et)',
        i2: 'Vize / e-Vize gereksinimlerini kontrol et',
        i3: 'Uçak biletleri',
        i4: 'Seyahat sigortası',
        i5: 'Rahat ayakkabı — çok yürüyeceğiz',
        i6: 'Şarj aleti ve powerbank',
        i7: 'Kalbini yanına al 💗'
      },
      world: {
        eyebrow: 'Küçük Dünyamız',
        title: 'Senin için hazırladığım daha çok şey var',
        letter: { title: 'Mektup', text: 'Zarfı aç; içinde sana yazdıklarım var.' },
        map: { title: 'Harita', text: 'Aramızdaki yolu bir uçakla izle.' },
        games: { title: 'Oyunlar', text: 'Küçük, kazanması garanti oyunlar.' },
        jar: { title: 'Aşk Kavanozu', text: 'Seni neden sevdiğimin sebepleri.' },
        garden: { title: 'Aşk Bahçemiz', text: 'Her gün sula, aşkımız büyüsün.' },
        postcard: { title: 'Kartpostal', text: 'İstanbul\'dan sana posta.' }
      },
      page: {
        letter: { title: 'Sana Mektup', sub: 'Boğaz\'dan Palu\'ya, bir zarfın içinde.' },
        map: { title: 'Aramızdaki Yol', sub: 'Her kilometre, sana bir adım daha yakın.' },
        games: { title: 'Küçük Aşk Oyunları', sub: 'Sadece senin için; kazanması garanti.' },
        jar: { title: 'Aşk Kavanozu', sub: 'Seni sevmemin bitmeyen sebepleri.' },
        garden: { title: 'Aşk Bahçemiz', sub: 'Sabırla, sevgiyle, her gün biraz daha.' },
        postcard: { title: 'İstanbul\'dan Kartpostal', sub: 'Sana, Palu\'ya.' },
        plans: { title: 'Gelecek Planlarımız', sub: 'Ağaçtaki her meyve bir hayal.' },
        future: { title: 'Hayal Panosu', sub: 'Birlikte yapacaklarımız.' }
      },
      footer: { made: 'Sevgiyle yapıldı — İstanbul ⇄ Palu' }
    },

    id: {
      meta: { title: 'Untukmu — Istanbul menunggumu' },
      nav: {
        home: 'Beranda', route: 'Rute Istanbul', letter: 'Surat', map: 'Peta',
        games: 'Permainan', jar: 'Toples Cinta', garden: 'Taman Kita',
        postcard: 'Kartu Pos', future: 'Impian Kita', plans: 'Rencana'
      },
      hero: {
        title: 'Istanbul menunggumu',
        sub: 'Suatu hari nanti aku akan menggenggam tanganmu di tepi Bosphorus. Sampai hari itu tiba, kubawa kota ini kepadamu — selangkah demi selangkah.',
        ctaRoute: 'Lihat Rute Kita', ctaLetter: 'Buka Suratnya', scroll: 'Gulir'
      },
      sky: {
        eyebrow: 'Langit yang Sama',
        title: 'Ribuan kilometer di antara kita, tapi hanya ada satu bulan.',
        sub: 'Jam di dua kota, jarak kita, dan bulan yang kita pandang bersama.',
        palu: 'Palu', istanbul: 'Istanbul',
        morning: 'pagi', afternoon: 'siang', evening: 'sore', night: 'malam',
        distance: 'Jarak', km: 'km',
        diff: 'Beda waktu', diffValue: '{n} jam', diffHint: 'Istanbul {n} jam lebih lambat dari Palu',
        moon: 'Bulan malam ini',
        countdown: 'Sampai kita bertemu',
        days: 'hari', hours: 'jam', minutes: 'menit', seconds: 'detik',
        noDate: 'Tanggalnya kita pilih bersama 💞',
        arrived: 'Selamat datang di Istanbul! 🌷',
        since: 'Sudah bersama', sinceUnit: 'hari'
      },
      route: {
        eyebrow: 'Rute Kita di Istanbul',
        title: 'Tempat-tempat yang ingin kutunjukkan padamu',
        sub: 'Tandai yang menyentuh hatimu — semuanya akan kuperlihatkan satu per satu.',
        wish: 'Ayo ke sini', wished: 'Ada di daftar kita',
        count: '{n}/{total} tempat dipilih',
        copy: 'Salin pilihanku', copied: 'Tersalin! Tempel saja ke WhatsApp 💌',
        none: 'Pilih satu tempat dulu 🌷',
        copyHeader: 'Tempat yang ingin kukunjungi bersamamu di Istanbul 🌷'
      },
      places: {
        galata: { name: 'Menara Galata', text: 'Saat matahari terbenam kita naik ke puncaknya dan melihat Golden Horn berubah keemasan. Kalau angin mengacak rambutmu, aku yang merapikannya.' },
        ferry: { name: 'Feri Bosphorus', text: 'Simit, teh, dan camar di dek feri. Kita melintasi dua benua, bahu bertemu bahu.' },
        maiden: { name: 'Menara Gadis (Kız Kulesi)', text: 'Kita duduk di tepi Üsküdar dan memandangi menara kecil di tengah air. Tempat segalanya melambat.' },
        sultanahmet: { name: 'Hagia Sophia & Sultanahmet', text: 'Dua kubah raksasa dalam cahaya senja. Tanpa kata-kata, hanya menggenggam tanganmu.' },
        bazaar: { name: 'Grand Bazaar & Pasar Rempah', text: 'Tempat terbaik untuk tersesat bersama. Rempah, lokum, lampu-lampu — dan kamu.' },
        kadikoy: { name: 'Kadıköy & Moda', text: 'Es krim, kucing jalanan, dan matahari terbenam di pesisir Moda. Wajah kota yang paling tenang.' },
        tulip: { name: 'Musim Tulip (April)', text: 'Setiap April kota ini dipenuhi jutaan tulip. Berjalan di Emirgan di antara warna-warni bunga.' },
        adalar: { name: 'Pulau Pangeran (Büyükada)', text: 'Naik feri ke pulau, bersepeda menyusuri jalan pantai. Ponsel di saku, hari ini milik kita.' }
      },
      day: {
        eyebrow: 'Satu Hari',
        title: 'Satu hari di Istanbul bersamamu',
        sub: 'Kita tidak terburu-buru. Kota ini akan melambat untuk kita.',
        s1: { time: '08:30', title: 'Sarapan', text: 'Di Cihangir, dekat jendela: sarapan ala Turki dan teh yang tak habis-habis.' },
        s2: { time: '11:00', title: 'Feri', text: 'Dari Karaköy ke Kadıköy. Aku akan memandangi senyummu saat kamu memberi simit pada camar.' },
        s3: { time: '14:00', title: 'Kadıköy', text: 'Tersesat di pasar, jajan, lalu berjalan di Moda.' },
        s4: { time: '17:30', title: 'Senja', text: 'Dari puncak Galata langit berubah merah jambu. Kita berdua terdiam.' },
        s5: { time: '20:00', title: 'Makan malam', text: 'Lampu-lampu Bosphorus, ikan segar, dan satu meja untuk kita berdua.' },
        s6: { time: '23:00', title: 'Jalan pulang', text: 'Di tepi air, bergandengan tangan. Hari berakhir; kita tidak.' }
      },
      food: {
        eyebrow: 'Rasa',
        title: 'Yang akan kuperkenalkan padamu',
        sub: 'Daftar rasa yang wajib kamu coba. Aku yang traktir.'
      },
      promise: {
        quote: 'Aku akan menjemputmu di bandara. Dengan simit di tangan, dan seluruh kota ini di hatiku.',
        btn: 'Baca Suratnya'
      },
      prep: {
        eyebrow: 'Persiapan',
        title: 'Daftar persiapan perjalanan',
        sub: 'Setiap centang membuat hari itu selangkah lebih dekat. (Tersimpan di perangkat ini.)',
        i1: 'Paspor (cek masa berlakunya)',
        i2: 'Cek persyaratan visa / e-Visa',
        i3: 'Tiket pesawat',
        i4: 'Asuransi perjalanan',
        i5: 'Sepatu yang nyaman — kita akan banyak berjalan',
        i6: 'Pengisi daya dan power bank',
        i7: 'Bawa hatimu bersamamu 💗'
      },
      world: {
        eyebrow: 'Dunia Kecil Kita',
        title: 'Masih banyak yang kusiapkan untukmu',
        letter: { title: 'Surat', text: 'Buka amplopnya; ada yang kutulis untukmu di dalam.' },
        map: { title: 'Peta', text: 'Ikuti jalan di antara kita bersama sebuah pesawat.' },
        games: { title: 'Permainan', text: 'Permainan kecil yang pasti kamu menangkan.' },
        jar: { title: 'Toples Cinta', text: 'Alasan-alasan kenapa aku mencintaimu.' },
        garden: { title: 'Taman Cinta Kita', text: 'Siram setiap hari, biar cinta kita tumbuh.' },
        postcard: { title: 'Kartu Pos', text: 'Pos dari Istanbul untukmu.' }
      },
      page: {
        letter: { title: 'Surat untukmu', sub: 'Dari Bosphorus ke Palu, di dalam sebuah amplop.' },
        map: { title: 'Jalan di Antara Kita', sub: 'Setiap kilometer, selangkah lebih dekat denganmu.' },
        games: { title: 'Permainan Cinta Kecil', sub: 'Khusus untukmu; dijamin menang.' },
        jar: { title: 'Toples Cinta', sub: 'Alasan yang tak ada habisnya untuk mencintaimu.' },
        garden: { title: 'Taman Cinta Kita', sub: 'Dengan sabar dan sayang, sedikit demi sedikit setiap hari.' },
        postcard: { title: 'Kartu Pos dari Istanbul', sub: 'Untukmu, di Palu.' },
        plans: { title: 'Rencana Masa Depan Kita', sub: 'Setiap buah di pohon adalah sebuah impian.' },
        future: { title: 'Papan Impian', sub: 'Hal-hal yang akan kita lakukan bersama.' }
      },
      footer: { made: 'Dibuat dengan cinta — Istanbul ⇄ Palu' }
    },

    en: {
      meta: { title: 'Untukmu — Istanbul is waiting for you' },
      nav: {
        home: 'Home', route: 'Our Istanbul', letter: 'Letter', map: 'Map',
        games: 'Games', jar: 'Love Jar', garden: 'Our Garden',
        postcard: 'Postcard', future: 'Our Dreams', plans: 'Our Plans'
      },
      hero: {
        title: 'Istanbul is waiting for you',
        sub: 'One day I\'ll hold your hand on the shores of the Bosphorus. Until then, I\'m bringing this city to you — one step at a time.',
        ctaRoute: 'See Our Route', ctaLetter: 'Open the Letter', scroll: 'Scroll'
      },
      sky: {
        eyebrow: 'The Same Sky',
        title: 'Thousands of kilometres between us, but only one moon.',
        sub: 'The time in both cities, the distance between us, and the moon we look at together.',
        palu: 'Palu', istanbul: 'Istanbul',
        morning: 'morning', afternoon: 'afternoon', evening: 'evening', night: 'night',
        distance: 'Distance', km: 'km',
        diff: 'Time difference', diffValue: '{n} hours', diffHint: 'Istanbul is {n} hours behind Palu',
        moon: 'Tonight\'s moon',
        countdown: 'Until we meet',
        days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds',
        noDate: 'We\'ll choose the date together 💞',
        arrived: 'Welcome to Istanbul! 🌷',
        since: 'Together for', sinceUnit: 'days'
      },
      route: {
        eyebrow: 'Our Istanbul Route',
        title: 'Places I want to show you',
        sub: 'Mark the ones that touch your heart — I\'ll show you every single one.',
        wish: 'Let\'s go here', wished: 'On our list',
        count: '{n}/{total} places chosen',
        copy: 'Copy my picks', copied: 'Copied! Paste it into WhatsApp 💌',
        none: 'Pick a place first 🌷',
        copyHeader: 'Places I want to visit with you in Istanbul 🌷'
      },
      places: {
        galata: { name: 'Galata Tower', text: 'At sunset we\'ll climb to the top and watch the Golden Horn turn to gold. If the wind messes up your hair, I\'ll fix it.' },
        ferry: { name: 'Bosphorus Ferry', text: 'Simit, tea and seagulls on the deck. Shoulder to shoulder, we\'ll sail between two continents.' },
        maiden: { name: 'Maiden\'s Tower', text: 'We\'ll sit on the Üsküdar shore and watch the little tower in the middle of the water. Where everything slows down.' },
        sultanahmet: { name: 'Hagia Sophia & Sultanahmet', text: 'Two giant domes in the evening light. No words — just your hand in mine.' },
        bazaar: { name: 'Grand Bazaar & Spice Bazaar', text: 'The best place to get lost together. Spices, lokum, lanterns — and you.' },
        kadikoy: { name: 'Kadıköy & Moda', text: 'Ice cream, street cats and sunset on the Moda shore. The calmest face of the city.' },
        tulip: { name: 'Tulip Season (April)', text: 'Every April the city blooms with millions of tulips. A colourful walk through Emirgan.' },
        adalar: { name: 'Princes\' Islands (Büyükada)', text: 'A ferry to the island, bicycles along the coast road. Phones in pockets, the day is ours.' }
      },
      day: {
        eyebrow: 'One Day',
        title: 'One Istanbul day with you',
        sub: 'We\'re in no hurry. The city will slow down for us.',
        s1: { time: '08:30', title: 'Breakfast', text: 'A window seat in Cihangir, a Turkish breakfast and endless tea.' },
        s2: { time: '11:00', title: 'Ferry', text: 'Karaköy to Kadıköy. I\'ll watch you smile as you feed the seagulls.' },
        s3: { time: '14:00', title: 'Kadıköy', text: 'Getting lost in the market, snacking, strolling through Moda.' },
        s4: { time: '17:30', title: 'Sunset', text: 'From the top of Galata the sky turns pink. We both fall quiet.' },
        s5: { time: '20:00', title: 'Dinner', text: 'Bosphorus lights, fresh fish, and a table for two.' },
        s6: { time: '23:00', title: 'Walk home', text: 'By the water, hand in hand. The day ends; we don\'t.' }
      },
      food: {
        eyebrow: 'Flavours',
        title: 'What I\'ll make you taste',
        sub: 'The must-try list. I\'m paying.'
      },
      promise: {
        quote: 'I\'ll meet you at the airport — a simit in my hand and this whole city in my heart.',
        btn: 'Read the Letter'
      },
      prep: {
        eyebrow: 'Getting Ready',
        title: 'Travel checklist',
        sub: 'Every tick brings that day a little closer. (Saved on this device.)',
        i1: 'Passport (check its validity)',
        i2: 'Check visa / e-Visa requirements',
        i3: 'Flight tickets',
        i4: 'Travel insurance',
        i5: 'Comfortable shoes — we\'ll walk a lot',
        i6: 'Charger and power bank',
        i7: 'Bring your heart along 💗'
      },
      world: {
        eyebrow: 'Our Little World',
        title: 'There\'s so much more I\'ve prepared for you',
        letter: { title: 'Letter', text: 'Open the envelope — there\'s something I wrote for you inside.' },
        map: { title: 'Map', text: 'Follow the road between us on a little plane.' },
        games: { title: 'Games', text: 'Tiny games you\'re guaranteed to win.' },
        jar: { title: 'Love Jar', text: 'Reasons why I love you.' },
        garden: { title: 'Our Love Garden', text: 'Water it every day and let our love grow.' },
        postcard: { title: 'Postcard', text: 'Mail from Istanbul, just for you.' }
      },
      page: {
        letter: { title: 'A Letter for You', sub: 'From the Bosphorus to Palu, inside an envelope.' },
        map: { title: 'The Road Between Us', sub: 'Every kilometre, one step closer to you.' },
        games: { title: 'Little Love Games', sub: 'Just for you — winning guaranteed.' },
        jar: { title: 'The Love Jar', sub: 'Endless reasons why I love you.' },
        garden: { title: 'Our Love Garden', sub: 'With patience and care, a little more each day.' },
        postcard: { title: 'Postcard from Istanbul', sub: 'To you, in Palu.' },
        plans: { title: 'Our Future Plans', sub: 'Every fruit on the tree is a dream.' },
        future: { title: 'Dream Board', sub: 'Everything we\'ll do together.' }
      },
      footer: { made: 'Made with love — Istanbul ⇄ Palu' }
    }
  };

  /* Gerçek büyük daire mesafesi (haversine) — eski 14.311 km yanlıştı */
  function haversine(lat1, lon1, lat2, lon2) {
    var R = 6371.0088, rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    var a = Math.pow(Math.sin(dLat / 2), 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.pow(Math.sin(dLon / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  var km = Math.round(haversine(41.0082, 28.9784, -0.9003, 119.8781));
  window.ISTANBUL_PALU_KM = km;

  /* Eski çevirideki boşluklar:
     - tr/id'de bahçe ve çiçek metinleri yanlışlıkla games.* altına girmiş, sayfa top-level garden.* arıyor
     - "Başlat" düğmesi (games.g3.start) ve eski kedi oyunu (game.*) için çeviri yoktu */
  var extra = {
    tr: { start: 'Başlat', game: { title: 'Oyun', brand: 'Oyun', win: 'Kazandın! 💖', score: 'Puan:' } },
    id: { start: 'Mulai', game: { title: 'Permainan', brand: 'Permainan', win: 'Kamu menang! 💖', score: 'Skor:' } },
    en: { start: 'Start', game: { title: 'Game', brand: 'Game', win: 'You won! 💖', score: 'Score:' } }
  };

  ['tr', 'id', 'en'].forEach(function (lang) {
    var t = translations[lang];
    if (!t) return;
    t.ist = ist[lang];

    if (!t.garden && t.games && t.games.garden) t.garden = t.games.garden;
    if (!t.flowerPage && t.games && t.games.flowerPage) t.flowerPage = t.games.flowerPage;
    if (t.games) {
      t.games.g3 = t.games.g3 || {};
      if (!t.games.g3.start) t.games.g3.start = extra[lang].start;
    }
    t.game = Object.assign({}, extra[lang].game, t.game || {});
    var loc = lang === 'tr' ? 'tr-TR' : (lang === 'id' ? 'id-ID' : 'en-GB');
    var city = lang === 'tr' ? 'İstanbul' : 'Istanbul';
    if (t.map) t.map.distance = city + ' ⇄ Palu • ' + km.toLocaleString(loc) + ' km';
  });
})();
