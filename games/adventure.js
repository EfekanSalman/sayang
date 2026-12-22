/* adventure.js — "10.421": a fictional, playable trip from Istanbul to Makassar */
(function () {
  'use strict';
  var doc = document, win = window, params = new URLSearchParams(location.search);
  var DEBUG = params.has('debug'), TEST = DEBUG || params.has('chapter');
  function $(id) { return doc.getElementById(id); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { if (TEST) return; try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } }
  var LANGS = { tr: 0, id: 1, en: 2 };
  var LI = LANGS[get('lang', 'id')]; if (LI === undefined) LI = 1;
  function t(a) { return a[LI]; }
  var reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var TAU = Math.PI * 2;

  /* ───────── texts ───────── */
  var U = {
    back: ['← Oyunlar', '← Permainan', '← Games'], on: ['Ses açık', 'Suara nyala', 'Sound on'], off: ['Ses kapalı', 'Suara mati', 'Sound off'],
    pause: ['Duraklat', 'Jeda', 'Pause'], resume: ['Devam et', 'Lanjutkan', 'Resume'], restart: ['Bölümü baştan', 'Ulangi babak', 'Restart chapter'], menu: ['Ana menü', 'Menu utama', 'Main menu'],
    skip: ['Atla', 'Lewati', 'Skip'], next: ['İleri', 'Lanjut', 'Next'], start: ['Yola çık', 'Berangkat', 'Set off'], cont: ['Devam et', 'Teruskan', 'Continue'], chapters: ['Bölümler', 'Pilih babak', 'Chapters'],
    who: ['Kim yola çıkıyor?', 'Siapa yang berangkat?', 'Who is travelling?'],
    fiction: ['Uydurma bir masal: 10.421 kilometre, beş saat fark ve çok inatçı bir yürek.', 'Dongeng karangan: 10.421 kilometer, beda lima jam, dan satu hati yang keras kepala.', 'A made-up tale: 10,421 kilometres, five hours apart and one very stubborn heart.'],
    title: ['Sana Doğru', 'Menuju Kamu', 'Towards You'], chapter: ['Bölüm', 'Babak', 'Chapter'], play: ['Hazırım', 'Siap', 'Ready'],
    retry: ['Tekrar dene', 'Coba lagi', 'Try again'], passIt: ['Bu kısmı geç', 'Lewati bagian ini', 'Skip this part'],
    oops: ['Olmadı... ama vazgeçmek yok.', 'Belum berhasil... tapi jangan menyerah.', 'Not yet... but no giving up.'],
    helped: ['Susam sana bir can daha ayırdı.', 'Susam menyisihkan satu nyawa lagi buatmu.', 'Susam saved you an extra life.'],
    ending: ['Son', 'Akhir', 'Ending'], seen: ['görülen sonlar', 'akhir yang sudah dilihat', 'endings seen'], again: ['Başka seçimlerle tekrar oyna', 'Main lagi dengan pilihan lain', 'Play again with other choices']
  };
  var NAMES = {
    cat: ['Susam', 'Susam', 'Susam'], narr: ['', '', ''], girl: ['Melati', 'Melati', 'Melati'], boy: ['Poyraz', 'Poyraz', 'Poyraz'],
    captain: ['Kaptan Teyze', 'Bu Kapten', 'Captain Auntie'], guard: ['Görevli', 'Petugas', 'Officer'], monkey: ['Cingöz Maymun', 'Monyet Licik', 'Sly Monkey'], clock: ['Saatçi Dede', 'Kakek Jam', 'Old Clockmaker'], fog: ['Mesafe', 'Sang Jarak', 'The Distance']
  };
  /* who codes: me = traveller, you = the one waiting */
  var look = get('adventure_look', 'girl') === 'boy' ? 'boy' : 'girl';
  function other() { return look === 'girl' ? 'boy' : 'girl'; }
  function kind(who) { return who === 'me' ? look : who === 'you' ? other() : who; }
  function nameOf(who) { return t(NAMES[kind(who)] || NAMES.narr); }
  function fill(s) { return s.replace(/\{you\}/g, nameOf('you')).replace(/\{me\}/g, nameOf('me')); }

  function L(w, tr, id, en) { return { w: w, x: [tr, id, en] }; }
  function O(trait, label, reply) { return { trait: trait, label: label, reply: reply }; }
  function C(opts) { return { c: opts }; }

  /* ───────── story ───────── */
  var CH = [
    { bg: 'istanbul', game: 'roof', name: ['Damların Üstünde', 'Di Atas Atap', 'Over the Rooftops'],
      goal: ['Uçan üç bilet parçasını topla, Galata’daki bayrağa ulaş.', 'Kumpulkan tiga sobekan tiket, lalu capai bendera di Galata.', 'Grab the three ticket scraps and reach the flag by Galata.'],
      pre: [
        L('narr', 'İstanbul. Saat 19.00. Makassar’da ise çoktan gece yarısı: {you} beş saat ileride uyuyor.', 'Istanbul, pukul 19.00. Di Makassar sudah tengah malam: {you} tidur lima jam di depan.', 'Istanbul, 7 p.m. In Makassar it is already midnight: {you} sleeps five hours ahead.'),
        L('me', 'Bilet cebimde. Valiz hazır. Bu sefer gerçekten gidiyorum.', 'Tiket di saku. Koper siap. Kali ini aku benar-benar berangkat.', 'Ticket in pocket. Bag packed. This time I am really going.'),
        L('cat', 'Miyav. Yani: rüzgâr. Yani: biletin az önce uçtu.', 'Meong. Artinya: angin. Artinya: tiketmu baru saja terbang.', 'Meow. Meaning: wind. Meaning: your ticket just flew away.'),
        L('me', 'Sen... konuşuyor musun? Ve neden boynunda simit var?', 'Kamu... bisa bicara? Dan kenapa ada simit di lehermu?', 'You... talk? And why are you wearing a simit?'),
        L('cat', 'Ben Susam. Simit kolyedir. Sorular yolda, koşu şimdi.', 'Aku Susam. Simit itu kalung. Tanya di jalan, lari sekarang.', 'I am Susam. The simit is jewellery. Ask on the way, run now.'),
        C([O('brave', ['Damdan dama atlarım!', 'Aku lompat dari atap ke atap!', 'I will leap from roof to roof!'], [L('cat', 'Cesur. Aptalca cesur. Sevdim.', 'Berani. Berani yang konyol. Aku suka.', 'Brave. Foolishly brave. I like it.')]),
           O('kind', ['Önce simidinden bir ısırık paylaşalım.', 'Kita bagi dulu segigit simitmu.', 'First let us share a bite of your simit.'], [L('cat', 'Kalbime giden yol... evet, tam oradan.', 'Jalan menuju hatiku... ya, persis lewat situ.', 'The way to my heart... yes, exactly that way.')]),
           O('funny', ['Bileti ikna etsem geri döner mi?', 'Kalau kubujuk, tiketnya mau pulang?', 'Could I talk the ticket into coming back?'], [L('cat', 'Denedim. Kâğıtlar çok inatçı.', 'Sudah kucoba. Kertas itu keras kepala.', 'Tried it. Paper is very stubborn.')])])
      ],
      post: [
        L('me', 'Üç parça tamam! Biraz bant, biraz umut...', 'Tiga sobekan lengkap! Sedikit selotip, sedikit harapan...', 'All three pieces! Some tape, some hope...'),
        L('cat', 'Ve bir kedi. Ben de geliyorum. Makassar’ın balıkları meşhurmuş.', 'Dan satu kucing. Aku ikut. Katanya ikan Makassar terkenal.', 'And one cat. I am coming. I hear Makassar has famous fish.')
      ] },
    { bg: 'ferry', game: 'gulls', name: ['Vapurda Martı Baskını', 'Serbuan Camar di Feri', 'Gull Raid on the Ferry'],
      goal: ['Martılar hediye kutusuna dalıyor. Dokunarak kovala (Boşluk da olur).', 'Camar mengincar kotak hadiah. Ketuk untuk mengusir (Spasi juga bisa).', 'Gulls are after the gift box. Tap them away (Space works too).'],
      pre: [
        L('captain', 'Vapur kalkıyor! O kutuda ne var evladım?', 'Feri berangkat! Apa isi kotak itu, Nak?', 'Ferry is leaving! What is in the box, child?'),
        L('me', '{you} için bir hediye. Içindekini söylersem sürpriz bozulur.', 'Hadiah untuk {you}. Kalau kusebut isinya, kejutannya batal.', 'A present for {you}. If I say what it is, the surprise is ruined.'),
        L('captain', 'Martılar duymasın. Onlar romantik şeylere bayılır. Yemeye.', 'Jangan sampai camar dengar. Mereka suka hal romantis. Untuk dimakan.', 'Do not let the gulls hear. They love romantic things. To eat.'),
        C([O('brave', ['Gelsinler, hepsine yeterim.', 'Biar datang, kuhadapi semua.', 'Let them come, I will take them all.'], [L('captain', 'Bu gözler... gençliğim.', 'Sorot mata itu... mudaku dulu.', 'Those eyes... my youth.')]),
           O('kind', ['Onlara simit versek, belki barışırız.', 'Kita kasih simit, siapa tahu damai.', 'Give them simit, maybe we make peace.'], [L('cat', 'BENİM simidim olmaz.', 'Jangan simitKU.', 'Not MY simit.')]),
           O('funny', ['Kutunun üstüne “brokoli” yazalım.', 'Tulis saja “brokoli” di kotaknya.', 'Let us write “broccoli” on the box.'], [L('captain', 'Martılar okuma biliyor. Ama güzel denemeydi.', 'Camar bisa baca. Tapi usaha bagus.', 'The gulls can read. Nice try, though.')])])
      ],
      post: [
        L('cat', 'Kutu sağlam. Bir martı şapkamı aldı. Şapkam yoktu, yine de üzgünüm.', 'Kotaknya selamat. Seekor camar ambil topiku. Aku tak punya topi, tetap saja sedih.', 'Box is safe. A gull took my hat. I had no hat, still sad.'),
        L('captain', 'Karşı kıyı! Havalimanı seni bekler. Selam söyle o bekleyene.', 'Pantai seberang! Bandara menunggumu. Titip salam untuk yang menanti.', 'Other shore! The airport awaits. Say hello to the one who waits.')
      ] },
    { bg: 'airport', game: 'sneak', name: ['Gizli Kedi Operasyonu', 'Operasi Kucing Rahasia', 'Operation Secret Cat'],
      goal: ['Görevlilerin ışığına yakalanmadan yeşil kapıya ulaş.', 'Capai pintu hijau tanpa kena sorot senter petugas.', 'Reach the green gate without stepping into the officers’ light.'],
      pre: [
        L('guard', 'Sayın yolcular: kediler için ayrı bilet, ayrı form, ayrı sabır gerekir.', 'Para penumpang: kucing butuh tiket sendiri, formulir sendiri, kesabaran sendiri.', 'Dear passengers: cats need their own ticket, own form, own patience.'),
        L('cat', 'Formum yok. Ama karizmam var.', 'Formulir tak punya. Karisma punya.', 'No form. But I have charisma.'),
        L('me', 'Seni burada bırakmıyorum.', 'Aku tidak akan meninggalkanmu di sini.', 'I am not leaving you here.'),
        C([O('brave', ['Sırt çantasına gir, koşuyoruz.', 'Masuk ransel, kita terobos.', 'Into the backpack, we go.'], [L('cat', 'Sessiz koşuyoruz. “Sessiz” kısmı önemli.', 'Terobos diam-diam. “Diam”-nya penting.', 'We go quietly. “Quietly” matters.')]),
           O('kind', ['Önce görevliye dürüstçe anlatalım.', 'Kita jelaskan jujur dulu ke petugas.', 'Let us be honest with the officer first.'], [L('guard', 'Aşk mı? ...Ben bir dakika başka yere bakacağım. Sadece bir dakika.', 'Soal cinta? ...Aku akan lihat ke arah lain. Satu menit saja.', 'For love? ...I will look the other way. One minute only.')]),
           O('funny', ['Sen peluş oyuncak taklidi yap.', 'Kamu pura-pura jadi boneka.', 'You pretend to be a plush toy.'], [L('cat', 'Ben bir sanatçıyım. ...Miyav. Affedersin, rolden çıktım.', 'Aku seniman. ...Meong. Maaf, keluar dari peran.', 'I am an artist. ...Meow. Sorry, broke character.')])])
      ],
      post: [
        L('me', 'Başardık. Kalbim uçaktan önce havalandı.', 'Berhasil. Jantungku lepas landas duluan.', 'We made it. My heart took off before the plane.'),
        L('narr', 'Uçak havalandı. Aktarma şehrinde bir gece pazarı ve bir sürü kokulu tencere onları bekliyordu.', 'Pesawat mengudara. Di kota transit menunggu pasar malam penuh panci wangi.', 'The plane rose. A transit city waited with a night market full of fragrant pots.')
      ] },
    { bg: 'market', game: 'chase', name: ['Gece Pazarında Kovalamaca', 'Kejar-kejaran di Pasar Malam', 'Night Market Chase'],
      goal: ['Maymun kutuyu kaptı! Şeritler arasında geç, tezgâhlara çarpma, ona yetiş.', 'Monyet menyambar kotaknya! Pindah jalur, jangan tabrak lapak, kejar dia.', 'A monkey grabbed the box! Switch lanes, dodge the stalls, catch up.'],
      pre: [
        L('cat', 'Sadece bir şiş yiyecektik. Sadece bir tane.', 'Cuma mau makan satu tusuk sate. Satu saja.', 'We only wanted one skewer. Just one.'),
        L('monkey', 'Hii hi! Parlak kutu artık benim!', 'Hi hi! Kotak mengilap ini sekarang punyaku!', 'Hee hee! The shiny box is mine now!'),
        C([O('brave', ['Dur orada, muz hırsızı!', 'Berhenti, pencuri pisang!', 'Stop right there, banana bandit!'], [L('monkey', 'Yakala da görelim!', 'Tangkap kalau bisa!', 'Catch me if you can!')]),
           O('kind', ['Aç mısın? Anlaşabiliriz.', 'Kamu lapar? Kita bisa berunding.', 'Are you hungry? We can make a deal.'], [L('monkey', '...Kimse sormamıştı. Yine de kaçıyorum, ama yavaş.', '...Belum pernah ada yang tanya. Aku tetap kabur, tapi pelan.', '...Nobody ever asked. I am still running, but slower.')]),
           O('funny', ['O kutuda ödev var. Matematik ödevi.', 'Isinya PR. PR matematika.', 'That box is full of homework. Maths.'], [L('monkey', 'AAA! ...Dur. Yalan söylüyorsun!', 'AAA! ...Tunggu. Kamu bohong!', 'AAA! ...Wait. You are lying!')])])
      ],
      post: [
        L('monkey', 'Tamam, tamam. Al. Ama ona de ki maymun da bir zamanlar birini beklemişti.', 'Iya, iya. Ambil. Tapi bilang padanya, monyet juga pernah menunggu seseorang.', 'Fine, fine. Take it. But tell them a monkey once waited for someone too.'),
        L('cat', 'Bu pazarda herkesin bir derdi var. Benimki hâlâ şiş.', 'Semua orang di pasar ini punya cerita. Ceritaku masih soal sate.', 'Everyone in this market has a story. Mine is still the skewer.')
      ] },
    { bg: 'clock', game: 'rhythm', name: ['Beş Saatlik Kule', 'Menara Lima Jam', 'The Five-Hour Tower'],
      goal: ['Işıklar çizgiye gelince o sütuna bas. Saatleri aynı ana kur.', 'Tekan lajurnya saat cahaya menyentuh garis. Samakan jamnya.', 'Hit the lane when a light reaches the line. Bring the clocks together.'],
      pre: [
        L('clock', 'Ben saat farkının bekçisiyim. İki şehir arasında beş saat kaybolur, ben de toplarım.', 'Aku penjaga beda waktu. Lima jam hilang di antara dua kota, aku yang memungutnya.', 'I keep the time difference. Five hours get lost between the cities and I collect them.'),
        L('me', 'Ben onu aradığımda uyuyor, o beni aradığında ben çalışıyorum. Bir kere aynı anda uyanık olalım istiyorum.', 'Saat kutelepon, {you} tidur. Saat {you} menelepon, aku sibuk. Aku ingin sekali saja kami terjaga bersamaan.', 'When I call, {you} sleeps. When {you} calls, I am busy. I just want us awake together once.'),
        L('clock', 'O zaman saatleri ritimle kur. Acele eden tik, geciken tak olur.', 'Maka putar jamnya dengan irama. Yang buru-buru jadi tik, yang telat jadi tok.', 'Then wind the clocks in rhythm. Hurry and you tick, linger and you tock.'),
        C([O('brave', ['Gerekirse zamanla kavga ederim.', 'Kalau perlu, kulawan waktu.', 'I will fight time itself.'], [L('clock', 'Zaman kavgada hep kazanır. Ama dansta yenilir.', 'Waktu selalu menang berkelahi. Tapi kalah menari.', 'Time wins every fight. But it loses at dancing.')]),
           O('kind', ['Sen de yorulmadın mı bunca saati toplamaktan?', 'Kakek tidak capek memungut jam sebanyak itu?', 'Are you not tired, collecting all those hours?'], [L('clock', 'Kırk yıldır kimse sormadı. Al, ritmi biraz yavaşlattım.', 'Empat puluh tahun tak ada yang bertanya. Ini, iramanya kulambatkan.', 'No one asked in forty years. Here, I slowed the rhythm.')]),
           O('funny', ['Yaz saati gibi bir kıyak yapamaz mıyız?', 'Tidak bisa pakai diskon jam musim panas?', 'Any daylight-saving discount?'], [L('clock', 'O konuyu açma. Ben hâlâ toparlanamadım.', 'Jangan bahas itu. Aku belum pulih.', 'Do not bring that up. I still have not recovered.')])])
      ],
      post: [
        L('clock', 'İki saat aynı anı gösteriyor. Bir geceliğine.', 'Dua jam menunjuk saat yang sama. Untuk semalam.', 'Both clocks show the same moment. For one night.'),
        L('you', '...Alo? Uyandım. Nedense tam şimdi seni düşündüm.', '...Halo? Aku terbangun. Entah kenapa barusan ingat kamu.', '...Hello? I woke up. For some reason I was just thinking of you.'),
        C([O('brave', ['Yoldayım. Ne olursa olsun geliyorum.', 'Aku di jalan. Apa pun yang terjadi, aku datang.', 'I am on my way. Whatever happens, I am coming.'], [L('you', 'O zaman kapıda beklerim. Sabaha kadar gerekirse.', 'Kalau begitu kutunggu di depan pintu. Sampai pagi kalau perlu.', 'Then I will wait at the door. Until morning if I must.')]),
           O('kind', ['Sen uyu. Uyandığında biraz daha yakın olacağım.', 'Tidur lagi. Saat bangun, aku sudah lebih dekat.', 'Sleep. When you wake I will be closer.'], [L('you', 'Bunu söyleyince nasıl uyuyayım?', 'Habis bilang begitu, mana bisa tidur?', 'How am I supposed to sleep after that?')]),
           O('funny', ['Bir kediyle geliyorum. Soru sorma.', 'Aku datang bawa kucing. Jangan tanya.', 'I am bringing a cat. No questions.'], [L('you', 'Bir sorum var. Kedi balık seviyor mu? ...Sevindim.', 'Satu pertanyaan saja. Kucingnya suka ikan? ...Syukurlah.', 'Just one question. Does the cat like fish? ...Good.')])])
      ] },
    { bg: 'sea', game: 'boat', name: ['Fırtınada Phinisi', 'Phinisi di Tengah Badai', 'Phinisi in the Storm'],
      goal: ['Tekneyi sağa sola sür: kayalardan kaç, fenerleri topla.', 'Kemudikan perahu: hindari karang, kumpulkan lentera.', 'Steer the boat: dodge the rocks, gather the lanterns.'],
      pre: [
        L('captain', 'Yine ben. Vapurdan emekli oldum, hobim phinisi. Uçuşlar iptal, deniz açık. Sayılır.', 'Aku lagi. Pensiun dari feri, hobiku phinisi. Penerbangan batal, laut buka. Kurang lebih.', 'Me again. Retired from ferries, my hobby is phinisi. Flights cancelled, sea is open. Sort of.'),
        L('cat', '“Sayılır” kelimesini sevmedim.', 'Aku tidak suka kata “kurang lebih”.', 'I do not care for “sort of”.'),
        C([O('brave', ['Dümeni bana ver.', 'Serahkan kemudinya padaku.', 'Give me the helm.'], [L('captain', 'Al. Ben çay koyuyorum.', 'Ambil. Aku seduh teh.', 'Take it. I will make tea.')]),
           O('kind', ['Önce kediye bir can yeleği bulalım.', 'Carikan dulu pelampung untuk kucing.', 'First a life vest for the cat.'], [L('cat', '...Gözüme deniz suyu kaçtı. Daha denizde değiliz ama kaçtı.', '...Mataku kemasukan air laut. Belum berlayar, tapi sudah masuk.', '...Sea water in my eye. We have not sailed, but still.')]),
           O('funny', ['Fırtınaya kibarca “sonra gel” desek?', 'Kalau badainya kita suruh datang nanti saja?', 'Could we politely ask the storm to come later?'], [L('captain', 'Fırtına randevu almaz. Muhasebeci değil o.', 'Badai tidak pakai janji temu. Dia bukan akuntan.', 'Storms take no appointments. Not accountants.')])])
      ],
      post: [
        L('captain', 'Ufukta ışıklar! Makassar!', 'Lampu di cakrawala! Makassar!', 'Lights on the horizon! Makassar!'),
        L('fog', 'Henüz değil. Ben Mesafe’yim. Son kilometre her zaman benimdir.', 'Belum. Aku Sang Jarak. Kilometer terakhir selalu milikku.', 'Not yet. I am the Distance. The last kilometre is always mine.')
      ] },
    { bg: 'sky', game: 'boss', name: ['Son Kilometre', 'Kilometer Terakhir', 'The Last Kilometre'],
      goal: ['Düşen kara bulutlardan kaç, kalpleri topla. Güç dolunca IŞIK’a bas.', 'Hindari awan gelap, kumpulkan hati. Kalau penuh, tekan CAHAYA.', 'Dodge the dark clouds, collect hearts. When full, press LIGHT.'],
      pre: [
        L('fog', 'Kaç kişi vazgeçti biliyor musun? “Çok uzak” dediler ve gittiler.', 'Tahu berapa orang yang menyerah? Mereka bilang “terlalu jauh”, lalu pergi.', 'Do you know how many gave up? “Too far”, they said, and left.'),
        C([O('brave', ['Ben onlardan biri değilim.', 'Aku bukan salah satu dari mereka.', 'I am not one of them.'], [L('fog', 'Kanıtla.', 'Buktikan.', 'Prove it.')]),
           O('kind', ['Seni de anlıyorum. Özlem senin yüzünden bu kadar güzel.', 'Aku mengerti kamu. Gara-gara kamu rindu jadi seindah ini.', 'I understand you. You make the longing this beautiful.'], [L('fog', 'Kimse bana güzel bir şey dememişti... Yine de dövüşeceğiz.', 'Belum ada yang memujiku... Tetap saja kita bertarung.', 'No one ever said anything nice to me... We still fight.')]),
           O('funny', ['10.421 km’ye bu kadar hava atma, uçak 14 saat.', 'Jangan sombong dengan 10.421 km, naik pesawat cuma belasan jam.', 'Stop bragging about 10,421 km, it is one long flight.'], [L('fog', 'AKTARMALI!', 'PAKAI TRANSIT!', 'WITH A LAYOVER!')])])
      ],
      post: [
        L('fog', 'Peki... geç. Ama bil ki ben hiç yok olmam. Sadece küçülürüm.', 'Baiklah... lewatlah. Tapi aku tak pernah hilang. Hanya mengecil.', 'Very well... pass. But I never vanish. I only shrink.'),
        L('cat', 'Cebe sığacak kadar. İdare ederiz.', 'Sampai muat di saku. Bisa diatur.', 'Small enough for a pocket. We can manage.')
      ] }
  ];
  var ENDINGS = {
    brave: { name: ['Kapıdaki Fener', 'Lentera di Depan Pintu', 'The Lantern at the Door'], lines: [
      L('narr', 'Sabaha karşı Makassar. Bir kapının önünde hâlâ yanan bir fener.', 'Makassar menjelang subuh. Di depan satu pintu, lentera masih menyala.', 'Makassar before dawn. By one door a lantern is still burning.'),
      L('you', 'Geleceğini biliyordum. Yine de her ayak sesinde kalktım.', 'Aku tahu kamu akan datang. Tetap saja aku bangun tiap ada langkah kaki.', 'I knew you would come. I still got up at every footstep.'),
      L('me', 'On bin kilometre boyunca tek bir şeyden korktum: geç kalmaktan.', 'Sepanjang sepuluh ribu kilometer aku cuma takut satu hal: terlambat.', 'For ten thousand kilometres I feared one thing: being late.'),
      L('you', 'Geç kalmadın. Tam zamanında geldin. Benim saatime göre.', 'Kamu tidak terlambat. Pas sekali. Menurut jamku.', 'You are not late. Right on time. By my clock.')] },
    kind: { name: ['Uzun Sofra', 'Meja Panjang', 'The Long Table'], lines: [
      L('narr', 'Makassar’da bir sofra. Kaptan Teyze, saatçi, görevli, hatta maymun: yolda iyilik gören herkes orada.', 'Sebuah meja di Makassar. Bu Kapten, Kakek Jam, petugas, bahkan monyet: semua yang pernah kamu baiki hadir.', 'A table in Makassar. The captain, the clockmaker, the officer, even the monkey: everyone you were kind to is there.'),
      L('you', 'Sen tek gelecektin. Bir ordu getirmişsin.', 'Katanya datang sendirian. Kamu malah bawa pasukan.', 'You said you were coming alone. You brought an army.'),
      L('me', 'Sana gelen yol onlarsız bitmiyordu.', 'Jalan menuju kamu tidak selesai tanpa mereka.', 'The road to you could not be finished without them.'),
      L('you', 'O zaman otur. İlk tabak senin, ikincisi kedinin.', 'Kalau begitu duduk. Piring pertama untukmu, kedua untuk kucing.', 'Then sit. First plate is yours, second is the cat’s.')] },
    funny: { name: ['Brokoli Kutusu', 'Kotak Brokoli', 'The Broccoli Box'], lines: [
      L('narr', 'Makassar. Kapı açıldı. Elinde üstüne “brokoli” yazılmış ezik bir kutu olan biri duruyor.', 'Makassar. Pintu terbuka. Seseorang berdiri memegang kotak penyok bertuliskan “brokoli”.', 'Makassar. The door opens. Someone is holding a dented box labelled “broccoli”.'),
      L('you', 'On bin kilometreden bana sebze mi getirdin?', 'Sepuluh ribu kilometer, kamu bawakan aku sayur?', 'Ten thousand kilometres and you brought me vegetables?'),
      L('me', 'Uzun hikâye. İçinde martı, maymun ve muhasebeci olmayan bir fırtına var.', 'Ceritanya panjang. Ada camar, monyet, dan badai yang bukan akuntan.', 'Long story. It has gulls, a monkey and a storm that is not an accountant.'),
      L('you', 'Hepsini anlat. Baştan. Bu sefer telefondan değil.', 'Ceritakan semua. Dari awal. Kali ini bukan lewat telepon.', 'Tell me everything. From the start. Not over the phone this time.')] }
  };
  var COMMON_END = [L('narr', 'Susam ilk balığını yedi. İki kişi de ilk kez aynı saate baktı. Kurgu burada biter; gerisini siz yazarsınız.', 'Susam menyantap ikan pertamanya. Dua orang itu untuk pertama kali melihat jam yang sama. Dongengnya selesai di sini; sisanya kalian yang tulis.', 'Susam ate the first fish. Two people looked at the same clock for the first time. The tale ends here; the rest is yours to write.')];

  /* ───────── save ───────── */
  var unlocked = clamp(parseInt(get('adventure_unlocked', '0'), 10) || 0, 0, CH.length - 1);
  var choices = {}; try { choices = JSON.parse(get('adventure_choices', '{}')) || {}; } catch (e) { choices = {}; }
  var endings = {}; try { endings = JSON.parse(get('adventure_endings', '{}')) || {}; } catch (e) { endings = {}; }
  function traits() {
    var n = { brave: 0, kind: 0, funny: 0 };
    Object.keys(choices).forEach(function (k) { (choices[k] || []).forEach(function (v) { if (n[v] !== undefined) n[v]++; }); });
    return n;
  }
  function endingKey() {
    var n = traits(), last = (choices[CH.length - 1] || [])[0], best = null;
    ['kind', 'brave', 'funny'].forEach(function (k) { if (best === null || n[k] > n[best] || (n[k] === n[best] && k === last)) best = k; });
    return best;
  }

  /* ───────── canvas ───────── */
  var cv = $('stage'), g = cv.getContext('2d'), face = $('face'), fg = face.getContext('2d');
  var W = 480, H = 600, S = 1, time = 0, shake = 0;
  var touch = !!(win.matchMedia && win.matchMedia('(pointer: coarse)').matches);
  function resize() {
    var vw = win.innerWidth || 480, vh = win.innerHeight || 600, dpr = Math.min(win.devicePixelRatio || 1, 2);
    S = Math.min(vw / 420, vh / 640); W = vw / S; H = vh / S;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
  }
  function floor() { return H - (touch || W < 620 ? 150 : 80); }
  function ell(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  function box(x, y, w, h, r, c) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
  }
  function line(c, w, pts) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  function poly(c, pts) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  function heart(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .7, y - r * 1.3, x, y - r * .4); g.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r); g.fill(); }

  /* ───────── characters ───────── */
  var SKIN = '#f3c4a6';
  function head(x, y, r, k, mood) {
    if (k === 'girl') { ell(x - r * .15, y, r * 1.18, r * 1.2, '#2a1430'); ell(x - r, y + r * .7, r * .5, r * .9, '#2a1430'); }
    if (k === 'captain') ell(x, y - r * .1, r * 1.2, r * 1.2, '#b9b3c9');
    if (k === 'monkey') { ell(x - r, y, r * .45, r * .45, '#8a5a3c'); ell(x + r, y, r * .45, r * .45, '#8a5a3c'); ell(x, y, r, r, '#8a5a3c'); ell(x, y + r * .2, r * .72, r * .68, '#e8c09a'); }
    else if (k === 'fog') { for (var i = 0; i < 7; i++) ell(x + Math.cos(i * .9) * r * .7, y + Math.sin(i * .9 + time) * r * .55, r * .62, r * .55, '#453766'); ell(x, y, r, r * .9, '#453766'); }
    else ell(x, y, r, r * 1.04, k === 'clock' ? '#e9c7ae' : SKIN);
    if (k === 'girl') { poly('#2a1430', [x - r, y - r * .1, x - r * .6, y - r, x + r * .5, y - r * 1.05, x + r, y - r * .25, x + r * .2, y - r * .55]); ell(x + r * .55, y - r * .8, r * .16, r * .16, '#ffd26a'); }
    if (k === 'boy') poly('#1d1430', [x - r * 1.05, y, x - r * .9, y - r, x - r * .1, y - r * 1.35, x + r * .9, y - r * .95, x + r * 1.05, y - r * .15, x + r * .3, y - r * .6, x - r * .6, y - r * .45]);
    if (k === 'captain') { box(x - r, y - r * 1.35, r * 2, r * .55, r * .2, '#f3e9dc'); box(x - r * 1.1, y - r * .88, r * 2.2, r * .22, r * .1, '#22315c'); }
    if (k === 'guard') { box(x - r, y - r * 1.3, r * 2, r * .7, r * .3, '#22315c'); ell(x, y - r * 1, r * .18, r * .18, '#ffd26a'); }
    if (k === 'clock') { ell(x, y + r * .7, r * .8, r * .6, '#e8e4f0'); ell(x, y - r * .95, r * .75, r * .3, '#e8e4f0'); line('#c9a45c', r * .09, [x + r * .12, y - r * .05, x + r * .66, y - r * .05]); }
    var blink = (time % 3.7) < .12, ey = y + r * .02, ec = k === 'fog' ? '#ffe2a8' : '#1a1024';
    if (blink) { line(ec, r * .1, [x - r * .45, ey, x - r * .2, ey]); line(ec, r * .1, [x + r * .2, ey, x + r * .45, ey]); }
    else { ell(x - r * .32, ey, r * .12, r * .15, ec); ell(x + r * .34, ey, r * .12, r * .15, ec); }
    if (k !== 'fog') { ell(x - r * .55, y + r * .35, r * .18, r * .11, 'rgba(255,111,125,.45)'); ell(x + r * .57, y + r * .35, r * .18, r * .11, 'rgba(255,111,125,.45)'); }
    if (k !== 'clock') line(ec, r * .09, mood ? [x - r * .22, y + r * .42, x, y + r * .6, x + r * .24, y + r * .42] : [x - r * .18, y + r * .5, x + r * .2, y + r * .48]);
  }
  function cat(x, y, s, walk) {
    var b = Math.sin(time * (walk ? 14 : 2)) * (walk ? 3 : 1) * s;
    line('#e9963f', 6 * s, [x - 15 * s, y - 12 * s, x - 27 * s, y - 22 * s + b, x - 24 * s, y - 34 * s + b]);
    ell(x, y - 13 * s, 18 * s, 13 * s, '#f0a64a');
    ell(x - 9 * s, y - 2 * s, 5 * s, 4 * s, '#e9963f'); ell(x + 10 * s, y - 2 * s, 5 * s, 4 * s, '#e9963f');
    var hx = x + 13 * s, hy = y - 28 * s + b * .4;
    poly('#f0a64a', [hx - 11 * s, hy - 3 * s, hx - 9 * s, hy - 17 * s, hx - 1 * s, hy - 8 * s]);
    poly('#f0a64a', [hx + 11 * s, hy - 3 * s, hx + 9 * s, hy - 17 * s, hx + 1 * s, hy - 8 * s]);
    ell(hx, hy, 12 * s, 11 * s, '#f0a64a');
    ell(hx - 4 * s, hy - 1 * s, 1.8 * s, 2.4 * s, '#1a1024'); ell(hx + 5 * s, hy - 1 * s, 1.8 * s, 2.4 * s, '#1a1024'); ell(hx, hy + 4 * s, 1.8 * s, 1.3 * s, '#c2484f');
    g.strokeStyle = '#c9872f'; g.lineWidth = 4.5 * s; g.beginPath(); g.ellipse(hx - 2 * s, hy + 12 * s, 9 * s, 5 * s, 0, 0, TAU); g.stroke();
  }
  /* figure: feet at (x,y) */
  function person(x, y, s, who, o) {
    o = o || {};
    var k = kind(who);
    if (k === 'cat') return cat(x, y, s * 1.5, o.walk);
    if (k === 'fog') return head(x, y - 90 * s + Math.sin(time * 1.6) * 6, 52 * s, 'fog', false);
    var cl = { girl: ['#ff7b8d', '#3a2c6a'], boy: ['#3aa8a0', '#27305e'], captain: ['#2f4a8a', '#1c2142'], guard: ['#41528c', '#1f2448'], monkey: ['#8a5a3c', '#6d4530'], clock: ['#8b5a8f', '#40305c'] }[k] || ['#888', '#444'];
    var sw = o.walk ? Math.sin(time * 13) * 14 * s : 0, br = Math.sin(time * 2.2) * 1.2 * s, air = o.air ? 10 * s : 0, f = o.face || 1;
    line(cl[1], 9 * s, [x - 4 * s, y - 34 * s, x - 9 * s + sw, y - 3 * s - air]); line(cl[1], 9 * s, [x + 4 * s, y - 34 * s, x + 9 * s - sw, y - 3 * s - air]);
    ell(x - 9 * s + sw + 3 * s * f, y - 3 * s - air, 8 * s, 4 * s, '#f3e9dc'); ell(x + 9 * s - sw + 3 * s * f, y - 3 * s - air, 8 * s, 4 * s, '#f3e9dc');
    line(cl[0], 8 * s, [x - 9 * s, y - 58 * s + br, x - 18 * s - sw * .6, y - 38 * s - air * 2]);
    box(x - 13 * s, y - 68 * s + br, 26 * s, 38 * s, 10 * s, cl[0]);
    if (k === 'girl' || k === 'boy') { poly('#ffd26a', [x - 10 * s * f, y - 66 * s + br, x - 34 * s * f, y - 62 * s + Math.sin(time * 6) * 4 * s, x - 8 * s * f, y - 56 * s + br]); heart(x + 4 * s * f, y - 50 * s + br, 4 * s, '#fff1d0'); }
    line(cl[0], 8 * s, [x + 9 * s, y - 58 * s + br, x + 18 * s + sw * .6, y - 38 * s - air * 2]);
    ell(x + 18 * s + sw * .6, y - 38 * s - air * 2, 4 * s, 4 * s, k === 'monkey' ? '#e8c09a' : SKIN);
    head(x, y - 86 * s + br, 19 * s, k, o.sad ? false : true);
  }

  /* ───────── backgrounds ───────── */
  var SKY = { istanbul: ['#141340', '#5a2a62', '#ff8f6b'], ferry: ['#1b1a4e', '#6a3a78', '#ffb08a'], airport: ['#0d1130', '#1f2a5a', '#3c4a80'], market: ['#120a2a', '#3a1446', '#a03c50'], clock: ['#07081c', '#1c1446', '#4a2a6a'], sea: ['#070b1e', '#16244a', '#2c4a68'], sky: ['#090620', '#2a1250', '#6a2a68'], makassar: ['#2a2a6a', '#c0607a', '#ffd08a'] };
  function hash(i) { var v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); }
  function bg(k, scroll) {
    var c = SKY[k], gr = g.createLinearGradient(0, 0, 0, H), F = floor(), i, x;
    gr.addColorStop(0, c[0]); gr.addColorStop(.55, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
    if (k !== 'airport') { g.fillStyle = 'rgba(255,240,220,.8)'; for (i = 0; i < 70; i++) { g.globalAlpha = .25 + .6 * Math.abs(Math.sin(time * .8 + i)); g.fillRect(hash(i) * W, hash(i + 99) * H * .5, 1.6, 1.6); } g.globalAlpha = 1; }
    if (k !== 'airport' && k !== 'sea') { ell(W * .8, H * .16, 30, 30, '#f8e8c6'); ell(W * .8, H * .16, 46, 46, 'rgba(248,232,198,.12)'); }
    var far = -((scroll * .18) % 420);
    if (k === 'istanbul' || k === 'ferry') for (x = far - 420; x < W + 420; x += 420) {
      var b = F - 90; g.fillStyle = '#1d1440';
      g.fillRect(x, b, 420, H - b); ell(x + 90, b, 52, 38, '#1d1440'); ell(x + 40, b + 8, 24, 20, '#1d1440'); ell(x + 140, b + 8, 24, 20, '#1d1440');
      [20, 66, 114, 160].forEach(function (p) { g.fillRect(x + p, b - 100, 5, 100); poly('#1d1440', [x + p - 2, b - 100, x + p + 2.5, b - 122, x + p + 7, b - 100]); });
      g.fillStyle = '#1d1440'; g.fillRect(x + 290, b - 80, 34, 80); poly('#1d1440', [x + 284, b - 80, x + 307, b - 120, x + 330, b - 80]);
      g.fillStyle = '#ffd08a'; for (i = 0; i < 26; i++) g.fillRect(x + hash(i + 3) * 410, b + 6 + hash(i + 40) * 50, 3, 4);
    }
    if (k === 'ferry') { g.fillStyle = 'rgba(30,26,80,.9)'; g.fillRect(0, F - 55, W, H); for (i = 0; i < 30; i++) line('rgba(255,190,150,.35)', 2, [(hash(i) * W + time * 20 * hash(i + 5)) % W, F - 45 + hash(i + 7) * 30, (hash(i) * W + time * 20 * hash(i + 5)) % W + 18, F - 45 + hash(i + 7) * 30]); box(-20, F, W + 40, H - F + 20, 4, '#6a3f3a'); line('#f3e9dc', 4, [0, F - 34, W, F - 34]); for (x = 10; x < W; x += 46) line('#f3e9dc', 3, [x, F - 34, x, F]); }
    if (k === 'airport') { for (x = far; x < W + 140; x += 140) { box(x + 8, F - 260, 124, 190, 8, '#111a45'); line('#6c7ac0', 3, [x + 70, F - 260, x + 70, F - 70]); } var px = (time * 40) % (W + 300) - 150; poly('#f3e9dc', [px, F - 190, px + 80, F - 196, px + 96, F - 188, px + 80, F - 180, px + 40, F - 180, px + 14, F - 158, px + 20, F - 182, px, F - 184, px - 8, F - 204]); box(-20, F, W + 40, H - F + 20, 0, '#232b55'); }
    if (k === 'market') { for (x = far - 160; x < W + 160; x += 160) { var n = Math.abs(Math.round((x + scroll * .18) / 160)) % 3, col = ['#c2484f', '#2f8f96', '#d0902f'][n]; g.fillStyle = '#1a0e30'; g.fillRect(x + 14, F - 120, 132, 120); poly(col, [x, F - 120, x + 80, F - 172, x + 160, F - 120]); for (i = 0; i < 4; i++) ell(x + 20 + i * 40, F - 108 + Math.sin(time * 2 + i + n) * 3, 8, 11, '#ffc870'); } box(-20, F, W + 40, H - F + 20, 0, '#2a1638'); }
    if (k === 'clock') { [[.28, -5], [.72, 0]].forEach(function (q) { var cx = W * q[0], cy = H * .3, r = Math.min(70, W * .15); ell(cx, cy, r, r, 'rgba(243,233,220,.12)'); g.strokeStyle = '#c9a45c'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); var a = (19 + q[1] * -1) / 12 * TAU - Math.PI / 2; line('#f3e9dc', 4, [cx, cy, cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5]); line('#f3e9dc', 2, [cx, cy, cx + Math.cos(time) * r * .8, cy + Math.sin(time) * r * .8]); }); box(-20, F, W + 40, H - F + 20, 0, '#1a1236'); }
    if (k === 'sea') { for (i = 0; i < 3; i++) { g.fillStyle = ['#132650', '#0f1f44', '#0a1736'][i]; g.beginPath(); var y0 = F - 80 + i * 40; g.moveTo(0, H); for (x = 0; x <= W + 20; x += 20) g.lineTo(x, y0 + Math.sin(x * .025 + time * (2 + i) + i) * 10); g.lineTo(W, H); g.fill(); } }
    if (k === 'sky') { for (i = 0; i < 9; i++) ell((hash(i) * W + time * (8 + i)) % (W + 160) - 80, H * .2 + hash(i + 20) * H * .5, 90, 26, 'rgba(120,80,170,.16)'); box(-20, F, W + 40, H - F + 20, 0, '#1a0f30'); }
    if (k === 'makassar') { ell(W * .5, F - 60, 80, 80, '#ffe0a0'); g.fillStyle = '#7a3a6a'; g.fillRect(0, F - 60, W, H); for (i = 0; i < 4; i++) { x = W * (i / 3.4 + .06); line('#2a1430', 7, [x, F, x + 10, F - 110]); for (var j = 0; j < 5; j++) line('#2a1430', 5, [x + 10, F - 110, x + 10 + Math.cos(j * 1.4 - 2.9) * 42, F - 112 + Math.sin(j * 1.4 - 2.9) * 22]); } box(-20, F, W + 40, H - F + 20, 0, '#4a2448'); }
  }

  /* ───────── particles ───────── */
  var parts = [];
  function burst(x, y, c, n, sp) { if (reduce) n = Math.min(n, 4); for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = rnd(30, sp || 200); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(.35, .8), c: c }); } if (parts.length > 260) parts.splice(0, parts.length - 260); }
  function say(x, y, s, c) { parts.push({ x: x, y: y, vx: 0, vy: -50, t: 1, c: c || '#fff1d0', s: s }); }
  function fx(dt) {
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.s) p.vy += 260 * dt; }
  }
  function drawFx() {
    parts.forEach(function (p) { g.globalAlpha = Math.min(1, p.t * 2); if (p.s) { g.fillStyle = p.c; g.font = '800 17px Manrope, sans-serif'; g.textAlign = 'center'; g.fillText(p.s, p.x, p.y); } else ell(p.x, p.y, 3, 3, p.c); }); g.globalAlpha = 1;
  }

  /* ───────── audio ───────── */
  var AC = null, master = null, muted = get('adventure_mute', '0') === '1', beatT = 0, beatN = 0;
  function audio() {
    if (!AC) { var A = win.AudioContext || win.webkitAudioContext; if (!A) return; try { AC = new A(); master = AC.createGain(); master.gain.value = muted ? 0 : .5; master.connect(AC.destination); } catch (e) { AC = null; return; } }
    if (AC.state === 'suspended') AC.resume();
  }
  function tone(f, d, type, v, when, slide) {
    if (!AC || muted) return;
    var at = AC.currentTime + (when || 0), o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + d);
    a.gain.setValueAtTime(v || .12, at); a.gain.exponentialRampToValueAtTime(.001, at + d);
    o.connect(a); a.connect(master); o.start(at); o.stop(at + d + .02);
  }
  var SFX = { jump: function () { tone(280, .18, 'triangle', .14, 0, 560); }, get: function () { tone(880, .12, 'sine', .14); tone(1320, .2, 'sine', .1, .07); }, hit: function () { tone(180, .25, 'sawtooth', .16, 0, 60); }, tap: function () { tone(520, .09, 'square', .07, 0, 260); }, win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, .35, 'triangle', .13, i * .11); }); }, type: function () { tone(1400, .02, 'sine', .018); }, beam: function () { tone(200, .9, 'sawtooth', .16, 0, 1200); tone(660, .9, 'sine', .12); } };
  var SCALES = [[220, 261.6, 329.6, 392, 440], [246.9, 293.7, 370, 440, 493.9], [196, 233, 293.7, 349.2, 392]];
  function music(dt) {
    if (!AC || muted || mode === 'pause' || doc.hidden) return;
    beatT -= dt; if (beatT > 0) return;
    var calm = mode !== 'play', sc = SCALES[ci % 3]; beatT = calm ? .62 : .31; beatN++;
    tone(sc[[0, 2, 4, 2, 1, 3, 4, 3][beatN % 8]] * (calm ? 1 : 2), calm ? .9 : .28, 'sine', .045);
    if (beatN % 4 === 0) tone(sc[0] / 2, 1.1, 'triangle', .07);
  }

  /* ───────── input ───────── */
  var held = { left: false, right: false, up: false, down: false, a: false }, pressed = {}, taps = [];
  function press(k) { if (!held[k]) pressed[k] = true; held[k] = true; }
  function release(k) { held[k] = false; }
  function clearInput() { for (var k in held) held[k] = false; pressed = {}; taps = []; }
  var PADS = { jump: [['left', 'right'], ['a', ['ZIPLA', 'LOMPAT', 'JUMP']]], cross: 'cross', lanes: [['up', 'down'], []], lr: [['left'], ['right']], rhythm: [['left', 'down', 'right']], boss: [['left', 'right'], ['a', ['IŞIK', 'CAHAYA', 'LIGHT']]], none: null };
  var ARROW = { left: '◀', right: '▶', up: '▲', down: '▼' };
  function pad(type) {
    var el = $('pad'); el.innerHTML = ''; var p = PADS[type];
    el.hidden = !p || !(touch || W < 620); el.className = type === 'rhythm' ? 'lanes' : '';
    if (!p) return;
    function btn(box, k, label) {
      var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('data-k', k); b.setAttribute('aria-label', k);
      b.textContent = label ? t(label) : ARROW[k]; if (label) b.className = 'big';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); press(k); b.classList.add('on'); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { release(k); b.classList.remove('on'); }); });
      box.appendChild(b);
    }
    if (p === 'cross') { var c = doc.createElement('div'); c.className = 'cross'; ['up', 'left', 'right', 'down'].forEach(function (k) { btn(c, k); }); el.appendChild(c); return; }
    p.forEach(function (grp) { var d = doc.createElement('div'); if (grp[0] === 'a') btn(d, 'a', grp[1]); else grp.forEach(function (k) { btn(d, k); }); el.appendChild(d); });
  }

  /* ═════════ games ═════════ */
  var assist = 0, bonus = {};
  function lives(n) { return n + Math.min(3, assist) + (bonus.kind ? 1 : 0); }
  function hearts(n) { return new Array(Math.max(0, n) + 1).join('♥'); }

  var GAMES = {};

  /* 1 ─ rooftop platformer */
  GAMES.roof = function () {
    var F = floor(), plats = [], scraps = [], x = 0, i;
    var ws = [330, 190, 210, 170, 240, 190, 200, 180, 230, 200, 340], hs = [0, 20, 60, 30, 70, 40, 100, 60, 30, 70, 30], gaps = [70, 80, 60, 95, 70, 90, 65, 100, 75, 85, 0];
    for (i = 0; i < ws.length; i++) { plats.push({ x: x, y: F - hs[i], w: ws[i] }); x += ws[i] + gaps[i]; }
    [2, 5, 8].forEach(function (n) { scraps.push({ x: plats[n].x + plats[n].w / 2, y: plats[n].y - 62, got: false }); });
    var P = { x: 40, y: F, vx: 0, vy: 0, on: true, coyote: 0, buf: 0, face: 1 }, safe = { x: 40, y: F }, cam = 0, hp = lives(5), inv = 0;
    var goal = plats[plats.length - 1].x + plats[plats.length - 1].w - 80;
    var G = { pad: 'jump', P: P, scraps: scraps, goal: goal };
    G.hud = function () { return hearts(hp) + '   ' + scraps.filter(function (s) { return s.got; }).length + '/3'; };
    G.update = function (dt) {
      var dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (dir) P.face = dir;
      P.vx += (dir * 235 - P.vx) * Math.min(1, dt * 12);
      P.coyote = P.on ? .13 : P.coyote - dt;
      P.buf = (pressed.a || pressed.up || taps.length) ? .15 : P.buf - dt;
      if (P.buf > 0 && P.coyote > 0) { P.vy = -560; P.buf = 0; P.coyote = 0; P.on = false; SFX.jump(); }
      if (P.vy < -200 && !(held.a || held.up) && !touch) P.vy += 900 * dt;
      var oy = P.y; P.vy = Math.min(900, P.vy + 1450 * dt); P.x = Math.max(12, P.x + P.vx * dt); P.y += P.vy * dt; P.on = false;
      plats.forEach(function (p) {
        if (P.x > p.x - 12 && P.x < p.x + p.w + 12 && P.vy >= 0 && oy <= p.y + 8 && P.y >= p.y) { P.y = p.y; P.vy = 0; P.on = true; if (P.x > p.x + 30 && P.x < p.x + p.w - 30) safe = { x: P.x, y: p.y }; }
      });
      scraps.forEach(function (s) { if (!s.got && Math.abs(s.x - P.x) < 34 && Math.abs(s.y - (P.y - 40)) < 60) { s.got = true; SFX.get(); burst(s.x, s.y, '#ffd26a', 18); say(s.x, s.y - 20, ['BİLET!', 'TIKET!', 'TICKET!'][LI]); } });
      if (P.y > H + 120) { hp--; SFX.hit(); shake = .3; if (hp <= 0) return 'lose'; P.x = safe.x; P.y = safe.y - 4; P.vx = P.vy = 0; inv = 1; }
      inv -= dt;
      cam += (Math.max(0, P.x - W * .38) - cam) * Math.min(1, dt * 7);
      var missing = scraps.filter(function (s) { return !s.got; });
      if (P.x >= goal) { if (!missing.length) return 'win'; P.x = goal - 1; if (!G.warned) { G.warned = true; say(P.x - cam, P.y - 130, ['Parça eksik, geri dön!', 'Sobekan kurang, balik!', 'Missing a piece, go back!'][LI]); } } else if (P.x < goal - 100) G.warned = false;
    };
    G.draw = function () {
      bg('istanbul', cam);
      plats.forEach(function (p) {
        var px = p.x - cam; if (px > W || px + p.w < 0) return;
        box(px, p.y, p.w, H - p.y + 20, 4, '#2c1a44'); box(px - 6, p.y - 2, p.w + 12, 14, 5, '#c2605a');
        for (var j = 0; j < p.w - 30; j += 42) for (var r = 0; r < 4; r++) box(px + 14 + j, p.y + 30 + r * 38, 16, 22, 6, hash(p.x + j + r) > .6 ? '#ffd08a' : '#1a0f30');
      });
      scraps.forEach(function (s) { if (s.got) return; var y = s.y + Math.sin(time * 4 + s.x) * 6; g.save(); g.translate(s.x - cam, y); g.rotate(Math.sin(time * 3) * .25); ell(0, 0, 24, 24, 'rgba(255,210,106,.2)'); box(-15, -10, 30, 20, 3, '#ffe9b8'); line('#c2484f', 2, [-8, -3, 8, -3]); line('#c2484f', 2, [-8, 4, 3, 4]); g.restore(); });
      var gx = goal - cam, gy = plats[plats.length - 1].y; line('#f3e9dc', 5, [gx, gy, gx, gy - 110]); poly('#ff6f7d', [gx, gy - 110, gx + 52, gy - 94 + Math.sin(time * 4) * 4, gx, gy - 76]);
      cat(P.x - cam - 44 * P.face, P.on ? P.y : P.y + 14, .9, Math.abs(P.vx) > 40);
      g.globalAlpha = inv > 0 && Math.floor(time * 12) % 2 ? .35 : 1;
      person(P.x - cam, P.y, 1, 'me', { walk: P.on && Math.abs(P.vx) > 40, air: !P.on, face: P.face });
      g.globalAlpha = 1;
    };
    return G;
  };

  /* 2 ─ gull defence */
  GAMES.gulls = function () {
    var F = floor(), gulls = [], hp = lives(5), made = 0, done = 0, TOTAL = 24, spawn = .6, cd = 0;
    var bx = W / 2, by = F - 24, G = { pad: 'none', gulls: gulls };
    G.hud = function () { return hearts(hp) + '   ' + done + '/' + TOTAL; };
    function hitGull(u) { u.hp--; SFX.tap(); burst(u.x, u.y, '#fff', 10); if (u.hp <= 0) { u.dead = true; done++; say(u.x, u.y - 12, u.gold ? '+♥' : ['KIŞ!', 'HUSH!', 'SHOO!'][LI]); if (u.gold) { hp++; SFX.get(); } } else { u.back = .35; } }
    G.update = function (dt) {
      spawn -= dt; cd -= dt;
      if (spawn <= 0 && made < TOTAL && gulls.length < 2 + Math.floor(made / 7)) {
        made++; var side = Math.random() < .5 ? -1 : 1, big = made % 9 === 0, gold = made % 11 === 0;
        gulls.push({ x: side < 0 ? -30 : W + 30, y: rnd(120, F - 220), sp: rnd(62, 92) + made * 1.6 - assist * 10, hp: big ? 2 : 1, big: big, gold: gold, ph: rnd(0, 6), back: 0 });
        spawn = Math.max(.55, 1.25 - made * .025);
      }
      if (taps.length) taps.forEach(function (p) {
        var best = null, bd = 56; gulls.forEach(function (u) { var d = Math.hypot(u.x - p.x, u.y - p.y); if (!u.dead && d < bd) { bd = d; best = u; } });
        if (best) hitGull(best); else burst(p.x, p.y, '#9a8cc0', 4, 80);
      });
      if ((pressed.a) && cd <= 0) { var near = null; gulls.forEach(function (u) { if (!u.dead && (!near || Math.hypot(u.x - bx, u.y - by) < Math.hypot(near.x - bx, near.y - by))) near = u; }); if (near) { cd = .25; hitGull(near); } }
      for (var i = gulls.length - 1; i >= 0; i--) {
        var u = gulls[i]; if (u.dead) { gulls.splice(i, 1); continue; }
        var dx = bx - u.x, dy = by - u.y, d = Math.hypot(dx, dy) || 1, v = u.back > 0 ? -220 : u.sp; u.back -= dt;
        u.x += dx / d * v * dt; u.y += (dy / d * v + Math.sin(time * 5 + u.ph) * 45) * dt;
        if (d < 34) { gulls.splice(i, 1); done++; hp--; shake = .35; SFX.hit(); say(bx, by - 40, ['KUTU!', 'KOTAKNYA!', 'THE BOX!'][LI], '#ff8f8f'); if (hp <= 0) return 'lose'; }
      }
      if (made >= TOTAL && !gulls.length) return 'win';
    };
    G.draw = function () {
      bg('ferry', time * 30);
      person(bx - 56, F, 1, 'me'); cat(bx + 54, F, 1); person(Math.max(34, bx - 170), F, 1, 'captain');
      box(bx - 20, by - 18, 40, 40, 6, '#ff6f7d'); box(bx - 4, by - 18, 8, 40, 1, '#ffd26a'); box(bx - 20, by - 2, 40, 8, 1, '#ffd26a');
      gulls.forEach(function (u) {
        var s = u.big ? 1.5 : 1, fl = Math.sin(time * 12 + u.ph) * 14 * s, d = u.x < bx ? 1 : -1, c = u.gold ? '#ffd26a' : '#f3f0fa';
        poly(c, [u.x - 6 * s, u.y, u.x - 30 * s, u.y - fl, u.x - 2 * s, u.y - 5 * s]); poly(c, [u.x + 6 * s, u.y, u.x + 30 * s, u.y - fl, u.x + 2 * s, u.y - 5 * s]);
        ell(u.x, u.y, 15 * s, 9 * s, c); ell(u.x + 13 * s * d, u.y - 6 * s, 7 * s, 7 * s, c); poly('#ff9a3a', [u.x + 19 * s * d, u.y - 8 * s, u.x + 29 * s * d, u.y - 4 * s, u.x + 19 * s * d, u.y - 2 * s]); ell(u.x + 15 * s * d, u.y - 7 * s, 1.8, 1.8, '#140a20');
        if (u.hp > 1) line('#c2484f', 3, [u.x + 8 * s * d, u.y - 14 * s, u.x + 19 * s * d, u.y - 11 * s]);
      });
    };
    return G;
  };

  /* 3 ─ stealth grid */
  GAMES.sneak = function () {
    var MAP = ['.....#....E', '.##..#.##..', '....g......', '#.#.##.#.##', '......g....', '.##.#...#..', '....#.#.#.#', '.#....g....', '.#.##.##.#.', 'P..#.......'];
    var COLS = MAP[0].length, ROWS = MAP.length, P = { c: 0, r: 9, x: 0, y: 9 }, cd = 0, caught = 0, hp = lives(4), inv = 0, door = { c: 10, r: 0 };
    /* patrols: straight rows, walk between two columns */
    var guards = [{ r: 2, a: 0, b: 10, x: 4, d: 1, sp: 1.5 }, { r: 4, a: 0, b: 10, x: 6, d: -1, sp: 1.8 }, { r: 7, a: 2, b: 10, x: 6, d: 1, sp: 1.6 }];
    var G = { pad: 'cross', P: P, guards: guards, MAP: MAP };
    function wall(c, r) { return c < 0 || r < 0 || c >= COLS || r >= ROWS || MAP[r][c] === '#'; }
    function geo() { var top = 100, bottom = touch || W < 620 ? 205 : 30, s = Math.min((W - 16) / COLS, (H - top - bottom) / ROWS); return { s: s, ox: (W - s * COLS) / 2, oy: top + (H - top - bottom - s * ROWS) / 2 }; }
    function sees(q, c, r) {
      var front = q.x + q.d * .5, len = 2.4 - Math.min(1, assist * .4);
      return r === q.r && (c - front) * q.d > -.6 && (c - front) * q.d < len;
    }
    G.hud = function () { return hearts(hp); };
    G.update = function (dt) {
      cd -= dt; inv -= dt;
      if (cd <= 0) {
        var dc = 0, dr = 0;
        if (held.left || pressed.left) dc = -1; else if (held.right || pressed.right) dc = 1; else if (held.up || pressed.up) dr = -1; else if (held.down || pressed.down) dr = 1;
        if (!dc && !dr && taps.length) { var q = geo(), tx = (taps[0].x - q.ox) / q.s - .5 - P.c, ty = (taps[0].y - q.oy) / q.s - .5 - P.r; if (Math.abs(tx) > Math.abs(ty)) dc = tx > 0 ? 1 : -1; else dr = ty > 0 ? 1 : -1; }
        if ((dc || dr) && !wall(P.c + dc, P.r + dr)) { P.c += dc; P.r += dr; cd = .17; SFX.type(); }
      }
      P.x += (P.c - P.x) * Math.min(1, dt * 18); P.y += (P.r - P.y) * Math.min(1, dt * 18);
      guards.forEach(function (q) { q.x += q.d * q.sp * dt * (1 - Math.min(.35, assist * .12)); if (q.x > q.b) { q.x = q.b; q.d = -1; } if (q.x < q.a) { q.x = q.a; q.d = 1; } });
      if (inv <= 0 && guards.some(function (q) { return sees(q, P.x, P.r) || (q.r === P.r && Math.abs(q.x - P.x) < .6); })) {
        hp--; caught++; shake = .3; SFX.hit(); var v = geo(); say(v.ox + (P.x + .5) * v.s, v.oy + P.y * v.s, ['DUR!', 'BERHENTI!', 'STOP!'][LI], '#ff8f8f');
        if (hp <= 0) return 'lose';
        if (P.r > 4) { P.c = 0; P.r = 9; } else { P.c = 4; P.r = 5; }
        P.x = P.c; P.y = P.r; inv = 1.3; cd = .6;
      }
      if (P.c === door.c && P.r === door.r) return 'win';
    };
    G.draw = function () {
      bg('airport', 0); g.fillStyle = 'rgba(8,10,30,.6)'; g.fillRect(0, 0, W, H);
      var v = geo(), s = v.s, c, r;
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
        var x = v.ox + c * s, y = v.oy + r * s;
        box(x + 1, y + 1, s - 2, s - 2, 5, (c + r) % 2 ? '#2a3264' : '#303a70');
        if (MAP[r][c] === '#') { box(x + 4, y + 4, s - 8, s - 8, 6, '#8a5a6a'); box(x + 4, y + 4, s - 8, (s - 8) * .35, 6, '#c2807a'); line('#3a2040', 2, [x + s / 2, y + 6, x + s / 2, y + s * .4]); }
      }
      box(v.ox + door.c * s + 3, v.oy + 3, s - 6, s - 6, 6, '#3ac98a'); heart(v.ox + (door.c + .5) * s, v.oy + s * .52, s * .18, '#fff');
      guards.forEach(function (q) {
        var x = v.ox + (q.x + .5) * s, y = v.oy + (q.r + .5) * s, len = (2.4 - Math.min(1, assist * .4)) * s, fx0 = x + q.d * s * .4;
        poly('rgba(255,220,120,.28)', [x, y, fx0 + q.d * len, y - s * .52, fx0 + q.d * len, y + s * .52]);
        person(x, y + s * .46, s / 112, 'guard', { walk: true, face: q.d });
      });
      g.globalAlpha = inv > 0 && Math.floor(time * 12) % 2 ? .35 : 1;
      person(v.ox + (P.x + .5) * s, v.oy + (P.y + .96) * s, s / 112, 'me', {});
      cat(v.ox + (P.x + .78) * s, v.oy + (P.y + .96) * s, s / 78);
      g.globalAlpha = 1;
    };
    return G;
  };

  /* 4 ─ market chase */
  GAMES.chase = function () {
    var F = floor(), obs = [], dist = 0, gap = 100, lane = 1, ly = 1, spawn = 1, inv = 0, hp = lives(4), boost = 0;
    var G = { pad: 'lanes', obs: obs, lane: function () { return lane; } };
    function laneY(l) { return F - 140 + l * 62; }
    G.hud = function () { return hearts(hp) + '   ' + ['maymun', 'monyet', 'monkey'][LI] + ' ' + Math.max(0, Math.ceil(gap)) + ' m'; };
    G.update = function (dt) {
      var speed = 260 + Math.min(120, dist / 25) - assist * 25 - (bonus.kind ? 20 : 0);
      dist += speed * dt * (boost > 0 ? 1.5 : 1); inv -= dt; boost -= dt;
      if (pressed.up || pressed.left) { lane = Math.max(0, lane - 1); SFX.type(); }
      if (pressed.down || pressed.right) { lane = Math.min(2, lane + 1); SFX.type(); }
      taps.forEach(function (p) { lane = clamp(p.y < laneY(ly) - 30 ? lane - 1 : lane + 1, 0, 2); SFX.type(); });
      ly += (lane - ly) * Math.min(1, dt * 14);
      gap -= dt * (inv > 0 ? .5 : 3.2) * (boost > 0 ? 2.2 : 1);
      spawn -= dt;
      if (spawn <= 0) {
        var l = Math.floor(rnd(0, 3)); obs.push({ x: W + 60, l: l, k: Math.random() < .22 ? 'sate' : 'cart' });
        if (Math.random() < .3) obs.push({ x: W + 90, l: (l + 1 + Math.floor(rnd(0, 2))) % 3, k: Math.random() < .5 ? 'sate' : 'crate' });
        spawn = rnd(.75, 1.15);
      }
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i]; o.x -= speed * dt; if (o.x < -60) { obs.splice(i, 1); continue; }
        if (o.l === lane && Math.abs(o.x - 90) < 30) {
          if (o.k === 'sate') { obs.splice(i, 1); gap -= 4; boost = .8; SFX.get(); say(90, laneY(lane) - 100, 'SATE!'); }
          else if (inv <= 0) { obs.splice(i, 1); hp--; gap = Math.min(100, gap + 6); inv = 1.3; shake = .35; SFX.hit(); burst(90, laneY(lane) - 30, '#d0902f', 16); if (hp <= 0) return 'lose'; }
        }
      }
      if (gap <= 0) return 'win';
    };
    G.draw = function () {
      bg('market', dist);
      for (var l = 0; l < 3; l++) box(-10, laneY(l) - 8, W + 20, 16, 8, 'rgba(255,200,130,.14)');
      var mx = 150 + Math.max(0, gap) / 100 * (W - 200), my = laneY(1) + Math.sin(time * 2.5) * 44;
      for (l = 0; l < 3; l++) {
        obs.forEach(function (o) {
          if (o.l !== l) return; var y = laneY(l);
          if (o.k === 'sate') { ell(o.x, y - 30, 20, 20, 'rgba(255,200,100,.25)'); line('#d9b07a', 3, [o.x - 14, y - 16, o.x + 14, y - 44]); for (var j = 0; j < 3; j++) box(o.x - 12 + j * 8, y - 28 - j * 8, 10, 10, 3, '#a5532f'); }
          else if (o.k === 'crate') { box(o.x - 22, y - 40, 44, 40, 4, '#8a5a3c'); line('#5c3a28', 4, [o.x - 20, y - 38, o.x + 20, y - 2]); line('#5c3a28', 4, [o.x + 20, y - 38, o.x - 20, y - 2]); }
          else { box(o.x - 26, y - 42, 52, 30, 5, '#2f8f96'); poly('#f3e9dc', [o.x - 32, y - 62, o.x, y - 80, o.x + 32, y - 62]); line('#f3e9dc', 3, [o.x, y - 62, o.x, y - 42]); ell(o.x - 16, y - 8, 9, 9, '#14102c'); ell(o.x + 16, y - 8, 9, 9, '#14102c'); }
        });
        if (Math.round(ly) === l) { g.globalAlpha = inv > 0 && Math.floor(time * 12) % 2 ? .35 : 1; var y = F - 140 + ly * 62; cat(48, y, .9, true); person(90, y, .95, 'me', { walk: true }); g.globalAlpha = 1; }
      }
      person(mx, my, .85, 'monkey', { walk: true, face: -1 }); box(mx + 8, my - 48, 24, 24, 4, '#ff6f7d'); box(mx + 17, my - 48, 6, 24, 1, '#ffd26a');
    };
    return G;
  };

  /* 5 ─ clock rhythm */
  GAMES.rhythm = function () {
    var notes = [], made = 0, TOTAL = 34, spawn = 1, combo = 0, meter = 0, NEED = 22, hp = lives(9), judged = 0, last = -1;
    var slow = (bonus.kind ? .85 : 1) * (1 - Math.min(.25, assist * .1));
    var G = { pad: 'rhythm', notes: notes, lineY: lineY, lw: lw };
    function lineY() { return H - (touch || W < 620 ? 160 : 100); }
    function lw() { return Math.min(110, W / 3.3); }
    function lx(i) { return W / 2 + (i - 1) * lw(); }
    var COL = ['#ff7b8d', '#ffd26a', '#6fd3c8'];
    G.hud = function () { return hearts(hp) + '   ' + Math.min(100, Math.round(meter / NEED * 100)) + '%'; };
    function hit(i) {
      var y = lineY(), best = null;
      notes.forEach(function (n) { if (n.l === i && !n.done && Math.abs(n.y - y) < 62 && (!best || Math.abs(n.y - y) < Math.abs(best.y - y))) best = n; });
      tone([392, 494, 587][i], .22, 'triangle', .13);
      if (!best) return;
      var d = Math.abs(best.y - y); best.done = true; combo++; meter += 1; judged++;
      burst(lx(i), y, COL[i], d < 26 ? 22 : 9);
      say(lx(i), y - 46, d < 26 ? ['TAM!', 'PAS!', 'PERFECT!'][LI] : ['İyi', 'Bagus', 'Good'][LI]);
      if (combo && combo % 8 === 0) { hp++; SFX.get(); }
    }
    G.update = function (dt) {
      var v = 250 * slow, y = lineY();
      spawn -= dt;
      if (spawn <= 0) { var l = Math.floor(rnd(0, 3)); if (l === last && Math.random() < .6) l = (l + 1) % 3; last = l; notes.push({ l: l, y: 90, done: false }); made++; spawn = (made % 8 === 0 ? 1.1 : made % 3 === 0 ? .42 : .62) / slow; }
      if (pressed.left) hit(0); if (pressed.down || pressed.up || pressed.a) hit(1); if (pressed.right) hit(2);
      taps.forEach(function (p) { hit(clamp(Math.floor((p.x - (W / 2 - lw() * 1.5)) / lw()), 0, 2)); });
      for (var i = notes.length - 1; i >= 0; i--) {
        var n = notes[i]; n.y += v * dt;
        if (n.done) { notes.splice(i, 1); continue; }
        if (n.y > y + 62) { notes.splice(i, 1); combo = 0; hp--; shake = .12; SFX.hit(); say(lx(n.l), y - 20, ['Kaçtı', 'Lewat', 'Missed'][LI], '#ff8f8f'); if (hp <= 0) return 'lose'; }
      }
      /* keeps playing until the clocks are wound: no hard fail from a short song */
      if (meter >= NEED && made >= Math.min(TOTAL, NEED)) return 'win';
    };
    G.draw = function () {
      bg('clock', 0);
      var y = lineY();
      for (var i = 0; i < 3; i++) {
        box(lx(i) - lw() * .44, 80, lw() * .88, y - 40, 20, held[['left', 'down', 'right'][i]] ? 'rgba(243,233,220,.14)' : 'rgba(10,8,30,.5)');
        g.strokeStyle = COL[i]; g.lineWidth = 4; g.beginPath(); g.arc(lx(i), y, 26, 0, TAU); g.stroke();
      }
      notes.forEach(function (n) { ell(lx(n.l), n.y, 28, 28, 'rgba(255,255,255,.12)'); ell(lx(n.l), n.y, 20, 20, COL[n.l]); line('#1a1024', 3, [lx(n.l), n.y - 11, lx(n.l), n.y, lx(n.l) + 8, n.y + 4]); });
      box(16, 84, 10, y - 90, 5, 'rgba(243,233,220,.15)'); var h = (y - 90) * clamp(meter / NEED, 0, 1); box(16, 84 + y - 90 - h, 10, h, 5, '#ffd26a');
      if (combo > 2) { g.fillStyle = '#ffd2a8'; g.font = 'italic 300 34px Fraunces, serif'; g.textAlign = 'center'; g.fillText('×' + combo, W - 46, 120); }
    };
    return G;
  };

  /* 6 ─ storm boat */
  GAMES.boat = function () {
    var obs = [], x = W / 2, vx = 0, t0 = 0, DUR = 48, spawn = .8, hp = lives(4), inv = 0, got = 0, wind = 0, flash = 0, target = null;
    var G = { pad: 'lr', obs: obs, x: function () { return x; } };
    function by() { return H - (touch || W < 620 ? 190 : 130); }
    function span() { return Math.min(W - 40, 560); }
    G.hud = function () { return hearts(hp) + '   ' + Math.min(100, Math.floor(t0 / DUR * 100)) + '%   ✦' + got; };
    G.update = function (dt) {
      t0 += dt; inv -= dt; flash -= dt;
      var dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (dir) target = null;
      if (taps.length) target = taps[taps.length - 1].x;
      if (pointer.down) target = pointer.x;
      if (target !== null && !dir) dir = clamp((target - x) / 40, -1, 1);
      wind = t0 > 14 ? Math.sin(t0 * .5) * 45 : 0;
      vx += (dir * 320 - vx) * Math.min(1, dt * 6);
      x = clamp(x + (vx + wind) * dt, (W - span()) / 2 + 20, (W + span()) / 2 - 20);
      spawn -= dt;
      if (spawn <= 0 && t0 < DUR - 2) {
        var lantern = Math.random() < .3, big = !lantern && t0 > 22 && Math.random() < .25;
        obs.push({ x: (W - span()) / 2 + rnd(30, span() - 30), y: -50, k: lantern ? 'lamp' : big ? 'wave' : 'rock', r: big ? 46 : lantern ? 18 : 27, d: rnd(-1, 1) });
        spawn = Math.max(.42, .85 - t0 * .008);
      }
      if (Math.random() < dt * .18 && t0 > 10) { flash = .18; tone(70, .8, 'sawtooth', .1, 0, 35); }
      var v = 170 + t0 * 2.6 - assist * 22;
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i]; o.y += v * dt * (o.k === 'wave' ? .8 : 1); if (o.k === 'wave') o.x += o.d * 45 * dt;
        if (o.y > H + 60) { obs.splice(i, 1); continue; }
        var d = Math.hypot(o.x - x, o.y - by());
        if (o.k === 'lamp' && d < o.r + 34) { obs.splice(i, 1); got++; SFX.get(); burst(o.x, o.y, '#ffd26a', 14); if (got % 5 === 0) { hp++; say(x, by() - 90, '+♥'); } }
        else if (o.k !== 'lamp' && d < o.r + 20 && inv <= 0) { obs.splice(i, 1); hp--; inv = 1.4; shake = .4; SFX.hit(); burst(x, by(), '#8fd8ff', 26); if (hp <= 0) return 'lose'; }
      }
      if (t0 >= DUR) return 'win';
    };
    G.draw = function () {
      var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#081230'); gr.addColorStop(1, '#17406a'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
      var i; for (i = 0; i < 60; i++) { var wy = (hash(i) * H + time * (120 + hash(i + 2) * 80)) % H, wx = hash(i + 50) * W + Math.sin(time * 2 + i) * 8; line('rgba(170,220,255,.22)', 2, [wx - 14, wy, wx, wy - 5, wx + 14, wy]); }
      var left = (W - span()) / 2; if (left > 6) { g.fillStyle = 'rgba(4,6,18,.55)'; g.fillRect(0, 0, left, H); g.fillRect(W - left, 0, left, H); }
      if (t0 > DUR - 7) { var ly = (t0 - (DUR - 7)) * 24 - 40; box(0, -60, W, ly + 60, 0, '#3a1c40'); for (i = 0; i < W; i += 22) ell(i + 8, ly - 12, 3, 3, '#ffd08a'); }
      obs.forEach(function (o) {
        if (o.k === 'rock') { poly('#2a2444', [o.x - 30, o.y + 14, o.x - 14, o.y - 20, o.x + 4, o.y - 6, o.x + 16, o.y - 24, o.x + 30, o.y + 14]); line('rgba(220,240,255,.6)', 3, [o.x - 34, o.y + 18, o.x + 34, o.y + 18]); }
        else if (o.k === 'wave') { g.strokeStyle = '#8fd8ff'; g.lineWidth = 9; g.beginPath(); g.arc(o.x, o.y + 30, 46, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(o.x, o.y + 40, 40, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
        else { ell(o.x, o.y, 26, 26, 'rgba(255,200,100,.22)'); box(o.x - 10, o.y - 14, 20, 28, 9, '#ffc25a'); }
      });
      var y = by();
      g.save(); g.translate(x, y); g.rotate(vx / 1600 + Math.sin(time * 3) * .03); g.globalAlpha = inv > 0 && Math.floor(time * 12) % 2 ? .35 : 1;
      poly('#8a4a30', [-30, -30, 0, -66, 30, -30, 24, 40, -24, 40]); poly('#c2805a', [-19, -26, 0, -50, 19, -26, 16, 32, -16, 32]);
      poly('#f3e9dc', [-4, -46, -46, 14, -4, 8]); poly('#f3e9dc', [6, -30, 36, 18, 6, 14]);
      person(-2, 36, .48, 'me', {}); cat(14, 36, .55);
      g.restore(); g.globalAlpha = 1;
      for (i = 0; i < 40; i++) { var rx = (hash(i + 7) * W + time * 90) % W, ry = (hash(i + 90) * H + time * 700) % H; line('rgba(200,220,255,.18)', 1.5, [rx, ry, rx - 4, ry + 16]); }
      if (flash > 0 && !reduce) { g.fillStyle = 'rgba(220,230,255,' + flash + ')'; g.fillRect(0, 0, W, H); }
    };
    return G;
  };

  /* 7 ─ final boss */
  GAMES.boss = function () {
    var F = floor(), x = W / 2, hp = lives(6), inv = 0, drops = [], charge = 0, boss = 3, spawn = 1, atk = 5, warn = null, wave = null, beam = 0, hurt = 0, bx = W / 2, face = 1;
    var G = { pad: 'boss', drops: drops, x: function () { return x; }, charge: function () { return charge; }, boss: function () { return boss; } };
    G.hud = function () { return hearts(hp) + '   ' + Math.floor(charge) + '%'; };
    function fire() { if (charge < 100 || beam > 0) return; charge = 0; beam = 1.1; SFX.beam(); shake = .8; }
    G.update = function (dt) {
      inv -= dt; hurt -= dt;
      var dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (pointer.down && !dir) dir = clamp((pointer.x - x) / 30, -1, 1);
      if (dir) face = dir > 0 ? 1 : -1;
      x = clamp(x + dir * 290 * dt, 24, W - 24);
      if (pressed.a || pressed.up || (taps.length && charge >= 100)) fire();
      var rage = 3 - boss;
      bx = W / 2 + Math.sin(time * (.6 + rage * .3)) * Math.min(160, W * .3);
      if (beam > 0) {
        beam -= dt;
        if (beam <= 0) { boss--; hurt = .8; burst(bx, 170, '#ffd26a', 60, 340); drops.length = 0; wave = null; warn = null; atk = 4; SFX.win(); if (boss <= 0) return 'win'; say(bx, 270, boss === 2 ? ['“Daha bitmedi!”', '“Belum selesai!”', '“Not over yet!”'][LI] : ['“Son şansın!”', '“Kesempatan terakhir!”', '“Your last chance!”'][LI]); }
        return;
      }
      spawn -= dt;
      if (spawn <= 0) {
        var good = Math.random() < .36;
        drops.push({ x: good ? rnd(30, W - 30) : Math.random() < .35 ? clamp(x + rnd(-30, 30), 20, W - 20) : rnd(20, W - 20), y: 230, v: (good ? 190 : 230 + rage * 40) - assist * 20, good: good });
        spawn = Math.max(.26, .55 - rage * .1 + assist * .05);
      }
      atk -= dt;
      if (atk <= 0 && !warn && !wave) { warn = { x: x, t: 1.1 }; atk = 6 - rage; }
      if (warn) { warn.t -= dt; if (warn.t <= 0) { wave = { x: warn.x, t: .5 }; warn = null; shake = .4; SFX.hit(); } }
      function damage() { hp--; inv = 1.3; shake = .4; SFX.hit(); burst(x, F - 50, '#a080e0', 18); }
      if (wave) { wave.t -= dt; if (inv <= 0 && Math.abs(x - wave.x) < 58) damage(); if (wave.t <= 0) wave = null; }
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i]; d.y += d.v * dt;
        if (d.y > F + 20) { drops.splice(i, 1); continue; }
        if (Math.abs(d.x - x) < (d.good ? 36 : 25) && d.y > F - 95) {
          drops.splice(i, 1);
          if (d.good) { charge = Math.min(100, charge + (bonus.brave ? 15 : 12) + assist * 3); SFX.get(); burst(x, F - 70, '#ff7b8d', 10); if (charge >= 100) say(x, F - 140, ['IŞIK HAZIR!', 'CAHAYA SIAP!', 'LIGHT READY!'][LI]); }
          else if (inv <= 0) damage();
        }
      }
      if (hp <= 0) return 'lose';
    };
    G.draw = function () {
      bg('sky', time * 12);
      var r = 46 + boss * 16;
      g.globalAlpha = hurt > 0 && Math.floor(time * 16) % 2 ? .4 : 1;
      line('#453766', 20, [bx - r, 180, bx - r - 46, 230 + Math.sin(time * 2) * 16]); line('#453766', 20, [bx + r, 180, bx + r + 46, 230 + Math.cos(time * 2) * 16]);
      head(bx, 180, r, 'fog', false); line('#ffe2a8', 6, [bx - r * .55, 180 - r * .32, bx - r * .14, 180 - r * .14]); line('#ffe2a8', 6, [bx + r * .55, 180 - r * .32, bx + r * .14, 180 - r * .14]);
      g.globalAlpha = 1;
      for (var i = 0; i < 3; i++) heart(bx - 30 + i * 30, 98, 9, i < boss ? '#a080e0' : 'rgba(160,128,224,.2)');
      if (warn) box(warn.x - 58, 220, 116, F - 220, 8, 'rgba(255,90,110,' + (.14 + .14 * Math.sin(time * 18)) + ')');
      if (wave) { box(wave.x - 58, 210, 116, F - 210, 30, 'rgba(160,110,230,.6)'); line('#f3e9dc', 4, [wave.x - 10, 230, wave.x + 22, 300, wave.x - 18, 350, wave.x + 8, F]); }
      drops.forEach(function (d) { if (d.good) { ell(d.x, d.y, 20, 20, 'rgba(255,123,141,.2)'); heart(d.x, d.y, 12, '#ff7b8d'); } else { ell(d.x, d.y, 15, 12, '#241a42'); ell(d.x - 9, d.y + 3, 10, 9, '#241a42'); ell(d.x + 9, d.y + 3, 10, 9, '#241a42'); line('#c9a8ff', 2, [d.x - 3, d.y + 10, d.x - 6, d.y + 20, d.x, d.y + 17, d.x - 2, d.y + 27]); } });
      if (beam > 0) { var w = 70 * Math.sin(beam / 1.1 * Math.PI) + 10; poly('rgba(255,220,140,.55)', [x - 12, F - 70, bx - w, 180, bx + w, 180, x + 12, F - 70]); line('#fff8e0', 12, [x, F - 70, bx, 180]); ell(bx, 180, w, w, 'rgba(255,240,200,.5)'); }
      cat(x - 46 * face, F, .9);
      g.globalAlpha = inv > 0 && Math.floor(time * 12) % 2 ? .35 : 1;
      person(x, F, 1, 'me', { walk: held.left || held.right || pointer.down, face: face }); g.globalAlpha = 1;
      var mw = Math.min(280, W - 80); box((W - mw) / 2, F + 16, mw, 12, 6, 'rgba(243,233,220,.18)'); box((W - mw) / 2, F + 16, mw * charge / 100, 12, 6, charge >= 100 ? '#ffd26a' : '#ff7b8d');
    };
    return G;
  };

  /* ═════════ flow ═════════ */
  var mode = 'title', ci = 0, game = null, queue = [], cur = null, typed = 0, after = null, resumeMode = 'scene', fails = 0, sceneCast = [], sceneBg = 'istanbul', typeAcc = 0;
  var panel = $('panel'), dialog = $('dialog');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function btn(a, label, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + a + '">' + esc(label) + '</button>'; }
  function showPanel(html) {
    panel.innerHTML = '<div class="card">' + html + '</div>'; panel.hidden = false; dialog.hidden = true;
    var f = panel.querySelector && panel.querySelector('.btn.main'); if (f) f.focus();
  }
  function chrome() {
    $('back').textContent = t(U.back); $('mute').textContent = t(muted ? U.off : U.on); $('pause').textContent = t(U.pause);
    $('skip').textContent = t(U.skip); $('next').textContent = t(U.next);
    $('pause').hidden = !(mode === 'scene' || mode === 'play');
    $('hud').hidden = mode !== 'play';
    if (mode !== 'play') $('pad').hidden = true;
  }
  function title() {
    mode = 'title'; game = null; sceneBg = 'istanbul'; sceneCast = []; parts.length = 0;
    showPanel('<div class="eyebrow">İstanbul ⇢ Makassar · 10.421 km</div><h1>' + t(U.title) + '</h1><p>' + t(U.fiction) + '</p>' +
      '<p><b>' + t(U.who) + '</b></p><div class="row">' + btn('look:girl', t(NAMES.girl), look === 'girl' ? 'sel' : '') + btn('look:boy', t(NAMES.boy), look === 'boy' ? 'sel' : '') + '</div>' +
      '<div class="row">' + (unlocked > 0 ? btn('go:' + unlocked, t(U.cont) + ' · ' + t(U.chapter) + ' ' + (unlocked + 1), 'main') + btn('go:0', t(U.start)) : btn('go:0', t(U.start), 'main')) + btn('chapters', t(U.chapters)) + '</div>' +
      (Object.keys(endings).length ? '<p>' + Object.keys(endings).length + '/3 ' + t(U.seen) + '</p>' : ''));
    chrome();
  }
  function chapterList() {
    showPanel('<h2>' + t(U.chapters) + '</h2><div class="chapters">' + CH.map(function (c, i) {
      return '<button type="button" data-act="go:' + i + '"' + (i > unlocked ? ' disabled' : '') + '><i>' + (i + 1) + '</i>' + esc(t(c.name)) + '</button>';
    }).join('') + '</div>' + btn('menu', t(U.menu)));
  }
  function startChapter(i) {
    ci = clamp(i, 0, CH.length - 1); fails = 0; assist = 0; game = null; parts.length = 0; choices[ci] = [];
    var c = CH[ci];
    scene(c.bg, c.pre, brief);
  }
  function scene(bgKey, steps, done) {
    mode = 'scene'; sceneBg = bgKey; queue = steps.slice(); after = done; panel.hidden = true; dialog.hidden = false; game = null;
    sceneCast = [];
    steps.forEach(function (s) { if (s.w && s.w !== 'narr' && s.w !== 'me' && s.w !== 'cat' && sceneCast.indexOf(s.w) < 0) sceneCast.push(s.w); });
    nextStep(); chrome();
  }
  function nextStep() {
    cur = queue.shift();
    if (!cur) { dialog.hidden = true; var f = after; after = null; if (f) f(); return; }
    var box0 = $('choices'); box0.innerHTML = '';
    if (cur.c) {
      var me = 'me'; $('who').textContent = nameOf(me); typed = 0; $('line').textContent = ''; drawFace(me);
      $('next').hidden = true; $('skip').hidden = true;
      cur.c.forEach(function (o, i) {
        var b = doc.createElement('button'); b.type = 'button'; b.textContent = fill(t(o.label));
        b.addEventListener('click', function () { choose(i); }); box0.appendChild(b); if (!i && b.focus) b.focus();
      });
    } else {
      $('next').hidden = false; $('skip').hidden = false; typed = 0; typeAcc = 0;
      $('who').textContent = nameOf(cur.w); cur.text = fill(t(cur.x)); $('line').textContent = reduce ? cur.text : ''; if (reduce) typed = cur.text.length;
      drawFace(cur.w);
    }
  }
  function choose(i) {
    if (!cur || !cur.c) return;
    var o = cur.c[i]; choices[ci] = choices[ci] || []; choices[ci].push(o.trait); set('adventure_choices', JSON.stringify(choices));
    SFX.get(); queue = o.reply.concat(queue); nextStep();
  }
  function advance() {
    if (mode !== 'scene' || !cur || cur.c) return;
    if (typed < cur.text.length) { typed = cur.text.length; $('line').textContent = cur.text; return; }
    nextStep();
  }
  /* skip stops at the next choice so decisions still count */
  function skip() {
    if (mode !== 'scene' || !cur || cur.c) return;
    while (queue.length && !queue[0].c) queue.shift();
    nextStep();
  }
  function drawFace(who) {
    fg.clearRect(0, 0, 120, 120);
    var keep = g; g = fg;
    var k = kind(who);
    if (who === 'narr') { heart(60, 62, 30, '#ff7b8d'); }
    else if (k === 'cat') cat(34, 148, 2.6);
    else if (k === 'fog') head(60, 62, 40, 'fog', false);
    else { box(26, 92, 68, 40, 18, { girl: '#ff7b8d', boy: '#3aa8a0', captain: '#2f4a8a', guard: '#41528c', monkey: '#8a5a3c', clock: '#8b5a8f' }[k]); head(60, 58, 34, k, true); }
    g = keep;
  }
  function brief() {
    mode = 'brief'; var c = CH[ci];
    bonus = { kind: (choices[ci] || []).indexOf('kind') > -1, brave: (choices[ci] || []).indexOf('brave') > -1 };
    showPanel('<div class="eyebrow">' + t(U.chapter) + ' ' + (ci + 1) + ' / ' + CH.length + '</div><h2>' + esc(t(c.name)) + '</h2><p>' + esc(t(c.goal)) + '</p>' + btn('play', t(U.play), 'main'));
    chrome();
  }
  function startGame() {
    mode = 'play'; panel.hidden = true; dialog.hidden = true; parts.length = 0; clearInput(); pointer.down = false;
    game = GAMES[CH[ci].game]();
    chrome(); pad(game.pad); $('hud-t').textContent = t(CH[ci].name); $('hud-v').textContent = game.hud();
  }
  function won() {
    SFX.win(); clearInput();
    var i = ci;
    scene(CH[i].bg, CH[i].post, function () {
      if (i + 1 < CH.length) { unlocked = Math.max(unlocked, i + 1); set('adventure_unlocked', String(unlocked)); startChapter(i + 1); }
      else finale();
    });
  }
  function lost() {
    mode = 'lost'; fails++; assist = fails; clearInput();
    showPanel('<h2>' + t(U.oops) + '</h2><p>' + t(U.helped) + '</p><div class="row">' + btn('play', t(U.retry), 'main') + (fails >= 2 ? btn('pass', t(U.passIt)) : '') + btn('menu', t(U.menu)) + '</div>');
    chrome();
  }
  var lastEnding = null;
  function finale() {
    var k = endingKey(), e = ENDINGS[k]; lastEnding = k;
    scene('makassar', e.lines.concat(COMMON_END), function () {
      endings[k] = 1; set('adventure_endings', JSON.stringify(endings)); mode = 'end'; sceneBg = 'makassar'; sceneCast = ['you'];
      showPanel('<div class="eyebrow">' + t(U.ending) + ' · ' + Object.keys(endings).length + '/3 ' + t(U.seen) + '</div><h2>' + esc(t(e.name)) + '</h2><div class="row">' + btn('go:0', t(U.again), 'main') + btn('menu', t(U.menu)) + '</div>');
      chrome();
    });
    sceneCast = ['you'];
  }
  function pause() {
    if (mode !== 'scene' && mode !== 'play') return;
    resumeMode = mode; mode = 'pause'; clearInput(); pointer.down = false;
    showPanel('<h2>' + t(U.pause) + '</h2><div class="row">' + btn('resume', t(U.resume), 'main') + btn('restart', t(U.restart)) + btn('menu', t(U.menu)) + '</div>');
    chrome();
  }
  function resume() {
    if (mode !== 'pause') return;
    mode = resumeMode; panel.hidden = true; if (mode === 'scene') dialog.hidden = false;
    chrome(); if (mode === 'play') pad(game.pad);
  }
  function act(a) {
    audio();
    var p = a.split(':');
    if (p[0] === 'look') { look = p[1]; set('adventure_look', look); title(); }
    else if (p[0] === 'go') startChapter(+p[1]);
    else if (p[0] === 'chapters') chapterList();
    else if (p[0] === 'menu') title();
    else if (p[0] === 'play') startGame();
    else if (p[0] === 'pass') won();
    else if (p[0] === 'resume') resume();
    else if (p[0] === 'restart') startChapter(ci);
  }

  /* ───────── events ───────── */
  panel.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-act]'); if (b && !b.disabled) act(b.getAttribute('data-act')); });
  $('next').addEventListener('click', function () { audio(); advance(); });
  $('skip').addEventListener('click', skip);
  $('line').addEventListener('click', advance);
  $('pause').addEventListener('click', function () { if (mode === 'pause') resume(); else pause(); });
  $('mute').addEventListener('click', function () { audio(); muted = !muted; set('adventure_mute', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : .5; chrome(); });
  var pointer = { down: false, x: 0, y: 0 };
  function pos(e) { pointer.x = e.clientX / S; pointer.y = e.clientY / S; }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); pos(e); if (mode === 'play') { pointer.down = true; taps.push({ x: pointer.x, y: pointer.y }); } else if (mode === 'scene') advance(); });
  cv.addEventListener('pointermove', pos);
  ['pointerup', 'pointercancel'].forEach(function (n) { win.addEventListener(n, function () { pointer.down = false; }); });
  var KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'a', Enter: 'a' };
  win.addEventListener('keydown', function (e) {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'pause') resume(); else pause(); return; }
    var k = KEYS[e.code]; if (!k) return;
    if (mode === 'play') { e.preventDefault(); if (!e.repeat) press(k); }
    else if (mode === 'scene' && k === 'a' && !e.repeat && !(cur && cur.c) && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); audio(); advance(); }
  });
  win.addEventListener('keyup', function (e) { var k = KEYS[e.code]; if (k) release(k); });
  win.addEventListener('blur', function () { clearInput(); pointer.down = false; });
  doc.addEventListener('visibilitychange', function () { if (doc.hidden && mode === 'play') pause(); });
  win.addEventListener('resize', function () { resize(); if (mode === 'play') pad(game.pad); });

  /* ───────── loop ───────── */
  function drawScene() {
    var F = floor();
    bg(sceneBg, time * 14);
    var dh = dialog.hidden ? 0 : (dialog.offsetHeight || 190) / S;
    var y = Math.min(F, H - dh - 18), s = Math.min(1.5, Math.max(.9, (y - 120) / 260));
    var speaking = cur && !cur.c ? cur.w : 'me';
    function actor(who, x, f) {
      var on = speaking === who;
      if (on) ell(x, y, 40 * s, 8 * s, 'rgba(255,210,168,.35)');
      person(x, y - (on ? Math.abs(Math.sin(time * 6)) * 4 : 0), s, who, { face: f });
    }
    if (mode === 'title') { actor('me', W * .2, 1); cat(W * .2 + 58, y, 1.2); actor('you', W * .84, -1); return; }
    actor('me', W * .22, 1); cat(W * .22 + 54 * s, y, s * 1.1);
    sceneCast.forEach(function (who, i) { actor(who, W * (.78 - i * .24), -1); });
  }
  function step(dt) {
    time += dt;
    if (mode === 'scene' && cur && !cur.c && typed < cur.text.length) {
      typeAcc += dt * 48;
      if (typeAcc >= 1) { var n = Math.floor(typeAcc); typeAcc -= n; if (Math.floor((typed + n) / 3) > Math.floor(typed / 3)) SFX.type(); typed = Math.min(cur.text.length, typed + n); $('line').textContent = cur.text.slice(0, typed); }
    }
    music(dt);
    if (mode === 'play') {
      var r = game.update(dt);
      pressed = {}; taps = [];
      fx(dt);
      if (r === 'win') won(); else if (r === 'lose') lost(); else $('hud-v').textContent = game.hud();
    } else if (mode !== 'pause') fx(dt);
  }
  function render() {
    g.save();
    if (shake > 0 && !reduce) g.translate(rnd(-6, 6) * shake * 2, rnd(-6, 6) * shake * 2);
    if ((mode === 'play' || mode === 'lost' || (mode === 'pause' && resumeMode === 'play')) && game) game.draw(); else drawScene();
    drawFx();
    g.restore();
  }
  var prev = 0;
  function loop(now) {
    var dt = Math.min(.033, prev ? (now - prev) / 1000 : .016); prev = now;
    if (shake > 0) shake = Math.max(0, shake - dt);
    step(dt); render();
    win.requestAnimationFrame(loop);
  }

  resize(); title();
  if (params.has('chapter')) { unlocked = CH.length - 1; startChapter((+params.get('chapter') || 1) - 1); }
  if (DEBUG) win.__adv = { step: step, render: render, act: act, choose: choose, advance: advance, skip: skip, win: won, held: held, press: press, pointer: pointer, taps: function () { return taps; },
    state: function () { return { mode: mode, ci: ci, choice: !!(cur && cur.c), game: game, ending: lastEnding }; }, setAssist: function (v) { assist = v; } };
  win.requestAnimationFrame(loop);
})();
