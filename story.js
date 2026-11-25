/*
  story.js — "İstanbul'da Bir Gün": seçimli kısa hikâye.
  Seçimler farklı anılar toplar; sonda anılar bir liste olarak kalır. Skor yok.
*/
(function () {
  'use strict';

  var stage = document.getElementById('story-stage');
  if (!stage) return;
  var t = window.istT;
  var textEl = document.getElementById('story-text');
  var choicesEl = document.getElementById('story-choices');
  var iconEl = document.getElementById('story-icon');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function L() { return (typeof currentLang !== 'undefined') ? currentLang : (localStorage.getItem('lang') || 'id'); }
  function pick(o) { return o[L()] || o.id; }
  function X(tr, id, en) { return { tr: tr, id: id, en: en }; }

  var CONT = X('Devam', 'Lanjut', 'Continue');

  var S = {
    s0: {
      bg: 'airport', icon: '✈️',
      text: X('Çıkış kapısı açıldı ve seni gördüm. Valizini sürüklüyorsun, gözlerin yorgun ama gülüyorsun. Bu an için kaç gece saydım, bilmiyorsun.',
        'Pintu kedatangan terbuka dan aku melihatmu. Kamu menyeret kopermu, matamu lelah tapi kamu tersenyum. Kamu tak tahu berapa malam kuhitung demi saat ini.',
        'The arrivals door opened and there you were, dragging your suitcase, eyes tired but smiling. You have no idea how many nights I counted down to this moment.'),
      choices: [
        { label: X('Koşup sıkıca sarılırım', 'Berlari dan memelukmu erat', 'Run over and hold you tight'), next: 's1', mem: X('İlk sarılma', 'Pelukan pertama', 'The first hug') },
        { label: X('Önce yüzüne uzun uzun bakarım', 'Menatap wajahmu lama-lama dulu', 'Look at your face for a long, long moment'), next: 's1', mem: X('Havalimanında uzun bir bakış', 'Tatapan panjang di bandara', 'A long look at the airport') }
      ]
    },
    s1: {
      bg: 'road', icon: '🚖',
      text: X('"İstanbul gerçekten varmış," dedin camdan dışarı bakarken. Gülümsedim. Şehre nasıl gidelim?',
        '"Istanbul ternyata benar-benar ada," katamu sambil memandang keluar jendela. Aku tersenyum. Kita ke kota naik apa?',
        '"So Istanbul really exists," you said, looking out the window. I smiled. How shall we get into the city?'),
      choices: [
        { label: X('Vapurla Boğaz\'dan geçelim', 'Naik feri menyusuri Bosphorus', 'Take the ferry across the Bosphorus'), next: 's2a' },
        { label: X('Eve gidip önce dinlenelim', 'Pulang dulu dan istirahat', 'Go home and rest first'), next: 's2b' }
      ]
    },
    s2a: {
      bg: 'ferry', icon: '🚢',
      text: X('Vapurun güvertesinde rüzgâr saçlarını dağıttı, martılar bizimle yarıştı. Elimde sıcak bir simit vardı.',
        'Di dek feri, angin mengacak rambutmu dan camar-camar berlomba dengan kita. Di tanganku ada simit hangat.',
        'On the deck the wind tangled your hair and the seagulls raced beside us. I had a warm simit in my hand.'),
      choices: [
        { label: X('Simidi ikiye bölüp paylaşırım', 'Membagi simit jadi dua', 'Split the simit in two'), next: 's3', mem: X('Paylaştığımız simit', 'Simit yang kita bagi', 'The simit we shared') },
        { label: X('Parçalarını martılara atmana izin veririm', 'Membiarkanmu melempar remahnya ke camar', 'Let you toss pieces to the seagulls'), next: 's3', mem: X('Martılara simit atan sen', 'Kamu yang melempar simit ke camar', 'You feeding the seagulls') }
      ]
    },
    s2b: {
      bg: 'home', icon: '🍵',
      text: X('Çay demledim, pencerenin kenarına oturduk. Birazdan başın omzuma düştü; bir süre hiç konuşmadık.',
        'Kuseduh teh dan kita duduk di dekat jendela. Tak lama kepalamu bersandar di bahuku; beberapa saat kita tidak bicara.',
        'I made tea and we sat by the window. Soon your head rested on my shoulder; for a while neither of us spoke.'),
      choices: [
        { label: X('Uyumana izin veririm', 'Membiarkanmu tidur', 'Let you sleep'), next: 's3', mem: X('Omzumda uyuyakaldığın an', 'Saat kamu tertidur di bahuku', 'You falling asleep on my shoulder') },
        { label: X('Hiç kıpırdamadan nefesini dinlerim', 'Diam tak bergerak, mendengarkan napasmu', 'Stay perfectly still and listen to you breathe'), next: 's3', mem: X('Nefesini dinlediğim sessizlik', 'Hening saat aku mendengar napasmu', 'The quiet where I listened to you breathe') }
      ]
    },
    s3: {
      bg: 'afternoon', icon: '🌤️',
      text: X('Öğleden sonra olmuştu. Şehir önümüzde bir kitap gibi açıktı. Akşama doğru nereye gidelim?',
        'Hari sudah siang. Kota terbentang di depan kita seperti buku. Menjelang senja, ke mana kita pergi?',
        'It was afternoon. The city lay open before us like a book. Where shall we head as evening comes?'),
      choices: [
        { label: X('Galata Kulesi\'ne', 'Ke Menara Galata', 'To the Galata Tower'), next: 's4g' },
        { label: X('Kapalıçarşı\'ya', 'Ke Grand Bazaar', 'To the Grand Bazaar'), next: 's4b' },
        { label: X('Kadıköy ve Moda\'ya', 'Ke Kadıköy dan Moda', 'To Kadıköy and Moda'), next: 's4m' }
      ]
    },
    s4g: {
      bg: 'galata', icon: '🏰',
      text: X('Merdivenleri çıkarken nefes nefese güldün. Tepede şehir ayaklarımızın altındaydı; rüzgâr bize fısıldıyordu.',
        'Sambil menaiki tangga kamu tertawa terengah-engah. Di puncak, kota ada di bawah kaki kita; angin berbisik pada kita.',
        'You laughed breathlessly all the way up the stairs. At the top the city lay beneath our feet and the wind whispered to us.'),
      choices: [{ label: CONT, next: 's5', mem: X('Galata\'dan şehri izlediğimiz an', 'Saat kita memandang kota dari Galata', 'Watching the city from Galata') }]
    },
    s4b: {
      bg: 'bazaar', icon: '🏮',
      text: X('Fenerlerin arasında kaybolduk. Bir lokum aldın; dudaklarında pudra şekeriyle bana bakıp gülmeye başladın.',
        'Kita tersesat di antara lampu-lampu. Kamu membeli lokum; dengan gula halus di bibirmu kamu menatapku lalu tertawa.',
        'We got lost among the lanterns. You bought a piece of lokum and, with powdered sugar on your lips, looked at me and started laughing.'),
      choices: [{ label: CONT, next: 's5', mem: X('Çarşıda birlikte kaybolmak', 'Tersesat bersama di bazar', 'Getting lost together in the bazaar') }]
    },
    s4m: {
      bg: 'moda', icon: '🍦',
      text: X('Dondurma, deniz ve kediler. Bir kedi dizine çıktı, sen bana döndün: "Bunu yanımda götürebilir miyim?"',
        'Es krim, laut, dan kucing-kucing. Seekor kucing naik ke pangkuanmu, kamu menoleh padaku: "Boleh kubawa pulang?"',
        'Ice cream, the sea and cats. A cat climbed into your lap and you turned to me: "Can I take this one home?"'),
      choices: [{ label: CONT, next: 's5', mem: X('Moda\'da dizine çıkan kedi', 'Kucing yang naik ke pangkuanmu di Moda', 'The cat in your lap in Moda') }]
    },
    s5: {
      bg: 'sunset', icon: '🌇',
      text: X('Güneş batarken elini tuttum. Sen denize bakarak, "Bu şehir sensiz tamam olmazdı," dedin.',
        'Saat matahari terbenam aku menggenggam tanganmu. Sambil menatap laut kamu berkata, "Kota ini tidak akan lengkap tanpamu."',
        'As the sun went down I took your hand. Looking at the sea you said, "This city wouldn\'t have been complete without you."'),
      choices: [
        { label: X('Sana söyleyecek bir şeyim var', 'Ada yang ingin kukatakan padamu', 'I have something to tell you'), next: 'e1' },
        { label: X('Hiçbir şey söylemeden sana bakarım', 'Menatapmu tanpa berkata apa-apa', 'Look at you without saying a word'), next: 'e2' }
      ]
    },
    e1: {
      bg: 'night', icon: '💞',
      text: X('Yüzüne baktım ve "Seni seviyorum" dedim. Ekran yok, mesafe yok, saat farkı yok. Sadece ben, sen ve batan güneş.',
        'Aku menatapmu dan berkata, "Aku mencintaimu." Tanpa layar, tanpa jarak, tanpa beda waktu. Hanya aku, kamu, dan matahari terbenam.',
        'I looked at you and said, "I love you." No screens, no distance, no time difference. Just me, you and the setting sun.'),
      choices: [{ label: CONT, next: 'fin', mem: X('İlk kez yüzüne bakarak "seni seviyorum" demek', 'Mengucapkan "aku mencintaimu" sambil menatapmu untuk pertama kalinya', 'Saying "I love you" to your face for the first time') }]
    },
    e2: {
      bg: 'night', icon: '🤍',
      text: X('Bazı şeyler söylenmez; sen anladın ve avucumu sıktın. Işıklar yandı, şehir sessizce bizi izledi.',
        'Ada hal yang tak perlu diucapkan; kamu mengerti dan meremas tanganku. Lampu-lampu menyala, kota diam-diam memandangi kita.',
        'Some things aren\'t said; you understood and squeezed my hand. The lights came on and the city watched us in silence.'),
      choices: [{ label: CONT, next: 'fin', mem: X('Hiçbir şey söylemeden anlaşmak', 'Saling mengerti tanpa kata', 'Understanding each other without a word') }]
    },
    fin: {
      bg: 'night', icon: '🌙', final: true,
      text: X('Bu gün henüz olmadı. Ama bir gün olacak ve ben o kapının önünde olacağım.',
        'Hari ini belum terjadi. Tapi suatu hari nanti akan, dan aku akan berdiri di depan pintu itu.',
        'This day hasn\'t happened yet. But one day it will, and I\'ll be standing right outside that door.')
    }
  };

  var memories = [];
  var current = null;
  var typer = null;
  var fullText = '';

  function setBg(bg) {
    stage.className = 'story-stage bg-' + bg;
  }

  function clearTyper() { if (typer) { clearInterval(typer); typer = null; } }

  var pendingDone = null;

  function typeText(txt, done) {
    clearTyper();
    fullText = txt;
    pendingDone = done;
    if (reduce) { textEl.textContent = txt; finishTyping(); return; }
    var i = 0;
    // yazılmamış kısım görünmez ama yer kaplar: kutu yazarken büyüyüp simgenin üstüne taşmasın
    function paint() {
      textEl.innerHTML = escapeHtml(txt.slice(0, i)) + '<span class="story-rest">' + escapeHtml(txt.slice(i)) + '</span>';
    }
    paint();
    typer = setInterval(function () {
      i += 2;
      if (i >= txt.length) { clearTyper(); textEl.textContent = txt; finishTyping(); return; }
      paint();
    }, 22);
  }

  function finishTyping() {
    var cb = pendingDone;
    pendingDone = null;
    if (cb) cb();
  }

  function skipTyping() {
    if (typer) { clearTyper(); textEl.textContent = fullText; finishTyping(); }
  }

  var pendingChoices = null;
  function revealChoices() {
    if (!pendingChoices) return;
    choicesEl.innerHTML = '';
    pendingChoices.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = c.cls || 'story-choice';
      b.textContent = c.text;
      b.addEventListener('click', c.onClick);
      choicesEl.appendChild(b);
    });
    pendingChoices = null;
  }

  function show(id) {
    var sc = S[id];
    current = id;
    setBg(sc.bg);
    iconEl.textContent = sc.icon;
    iconEl.classList.remove('pop'); void iconEl.offsetWidth; iconEl.classList.add('pop');
    choicesEl.innerHTML = '';

    if (sc.final) {
      pendingChoices = [{
        text: t('ist.play.story.restart'), cls: 'btn',
        onClick: function () { intro(); }
      }];
      typeText(pick(sc.text), function () { renderMemories(); revealChoices(); });
      return;
    }
    pendingChoices = sc.choices.map(function (c) {
      return {
        text: pick(c.label),
        onClick: function () {
          if (c.mem) memories.push(c.mem);
          show(c.next);
        }
      };
    });
    typeText(pick(sc.text), revealChoices);
  }

  function renderMemories() {
    if (!memories.length) return;
    var box = document.createElement('div');
    box.className = 'story-mem';
    box.innerHTML = '<h4>' + t('ist.play.story.memories') + '</h4><ul>' +
      memories.map(function (m) { return '<li>' + escapeHtml(pick(m)) + '</li>'; }).join('') + '</ul>';
    choicesEl.parentNode.insertBefore(box, choicesEl);
  }

  function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function intro() {
    memories = [];
    current = 'intro';
    var old = stage.querySelector('.story-mem');
    if (old) old.remove();
    setBg('airport');
    iconEl.textContent = '🛬';
    iconEl.classList.remove('pop'); void iconEl.offsetWidth; iconEl.classList.add('pop');
    choicesEl.innerHTML = '';
    pendingChoices = [{ text: t('ist.play.story.begin'), cls: 'btn', onClick: function () { show('s0'); } }];
    clearTyper();
    textEl.innerHTML = '<span class="story-title">' + escapeHtml(t('ist.play.story.introTitle')) + '</span><br>' + escapeHtml(t('ist.play.story.intro'));
    revealChoices();
  }

  textEl.addEventListener('click', skipTyping);
  textEl.tabIndex = 0;
  textEl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); skipTyping(); } });

  document.addEventListener('langchange', function () {
    // dil değişince sahneyi aynı yerden, yeni dille yeniden göster
    if (current === 'intro') intro();
    else if (current && S[current]) {
      var keep = memories.slice();
      var old = stage.querySelector('.story-mem');
      if (old) old.remove();
      memories = keep;
      show(current);
    }
  });

  intro();
})();
