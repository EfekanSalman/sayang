/*
  turkce.js — İstanbul için mini Türkçe kursu
  Kartlar (dinle + çevir), test (çoktan seçmeli), harf rehberi. İlerleme cihazda saklanır.
*/
(function () {
  'use strict';

  var t = window.istT;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sessiz */ } }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  // say: okunuş (ş = sh, ç = ch, c = j, ğ sessiz/uzatır, ı = kısa "e/uh", ü/ö yuvarlak)
  var P = [
    { c: 'greet', tr: 'Merhaba', say: 'mer-ha-ba', id: 'Halo', en: 'Hello' },
    { c: 'greet', tr: 'Günaydın', say: 'gyu-nay-dın', id: 'Selamat pagi', en: 'Good morning' },
    { c: 'greet', tr: 'İyi akşamlar', say: 'i-yi ak-sham-lar', id: 'Selamat malam', en: 'Good evening' },
    { c: 'greet', tr: 'Teşekkür ederim', say: 'te-shek-kyur e-de-rim', id: 'Terima kasih', en: 'Thank you' },
    { c: 'greet', tr: 'Lütfen', say: 'lyut-fen', id: 'Tolong / silakan', en: 'Please' },
    { c: 'greet', tr: 'Affedersiniz', say: 'af-fe-der-si-niz', id: 'Permisi / maaf', en: 'Excuse me' },
    { c: 'greet', tr: 'Hoş geldin', say: 'hosh gel-din', id: 'Selamat datang', en: 'Welcome' },
    { c: 'food', tr: 'Bir çay lütfen', say: 'bir chay lyut-fen', id: 'Satu teh, tolong', en: 'One tea, please' },
    { c: 'food', tr: 'Bir simit lütfen', say: 'bir si-mit lyut-fen', id: 'Satu simit, tolong', en: 'One simit, please' },
    { c: 'food', tr: 'Su alabilir miyim?', say: 'su a-la-bi-lir mi-yim', id: 'Boleh minta air?', en: 'May I have some water?' },
    { c: 'food', tr: 'Çok lezzetli!', say: 'chok lez-zet-li', id: 'Enak sekali!', en: 'So delicious!' },
    { c: 'food', tr: 'Hesap lütfen', say: 'he-sap lyut-fen', id: 'Tolong tagihannya', en: 'The bill, please' },
    { c: 'go', tr: 'Bu ne kadar?', say: 'bu ne ka-dar', id: 'Berapa harganya?', en: 'How much is this?' },
    { c: 'go', tr: 'Galata Kulesi nerede?', say: 'ga-la-ta ku-le-si ne-re-de', id: 'Di mana Menara Galata?', en: 'Where is the Galata Tower?' },
    { c: 'go', tr: 'Vapur nereden kalkıyor?', say: 'va-pur ne-re-den kal-kı-yor', id: 'Feri berangkat dari mana?', en: 'Where does the ferry leave from?' },
    { c: 'go', tr: 'Kayboldum', say: 'kay-bol-dum', id: 'Aku tersesat', en: 'I am lost' },
    { c: 'go', tr: 'Hadi gidelim!', say: 'ha-di gi-de-lim', id: 'Ayo pergi!', en: "Let's go!" },
    { c: 'love', tr: 'Seni seviyorum', say: 'se-ni se-vi-yo-rum', id: 'Aku mencintaimu', en: 'I love you' },
    { c: 'love', tr: 'Seni özledim', say: 'se-ni öz-le-dim', id: 'Aku merindukanmu', en: 'I miss you' },
    { c: 'love', tr: 'Çok güzelsin', say: 'chok gyu-zel-sin', id: 'Kamu cantik sekali', en: 'You are so beautiful' },
    { c: 'love', tr: 'Elini tutabilir miyim?', say: 'e-li-ni tu-ta-bi-lir mi-yim', id: 'Boleh kupegang tanganmu?', en: 'May I hold your hand?' },
    { c: 'love', tr: 'Canım', say: 'ja-nım', id: 'Sayangku', en: 'My dear' }
  ];
  P.forEach(function (p, i) { p.i = i; });

  var LETTERS = [
    { l: 'c', ex: 'cami', say: 'jaa-mi', id: 'seperti "j" pada "jalan"', en: 'like "j" in "jam"' },
    { l: 'ç', ex: 'çay', say: 'chay', id: 'seperti "c" pada "cinta"', en: 'like "ch" in "church"' },
    { l: 'ş', ex: 'şeker', say: 'she-ker', id: 'seperti "sy" pada "syukur"', en: 'like "sh" in "ship"' },
    { l: 'ğ', ex: 'dağ', say: 'daa', id: 'tidak berbunyi, hanya memanjangkan huruf hidup', en: 'silent — it just lengthens the vowel' },
    { l: 'ı', ex: 'kız', say: 'kuz', id: 'seperti "e" pepet yang dalam, tanpa bibir bulat', en: 'like the "u" in "focus", lips relaxed' },
    { l: 'ö', ex: 'göz', say: 'göz', id: 'ucapkan "e" dengan bibir dibulatkan', en: 'like German ö — say "e" with rounded lips' },
    { l: 'ü', ex: 'güzel', say: 'gyu-zel', id: 'ucapkan "i" dengan bibir dibulatkan', en: 'like German ü — say "ee" with rounded lips' }
  ];

  var learned = store('ist_learned', []);
  if (!Array.isArray(learned)) learned = [];        // faz: P[i].tr listesi
  var state = {
    mode: 'cards',
    cat: 'all',
    ml: (typeof currentLang !== 'undefined' ? currentLang : (localStorage.getItem('lang') || 'id')) === 'en' ? 'en' : 'id',
    mlManual: false,
    deck: [], pos: 0, flipped: false,
    quiz: null
  };

  function meaning(p) { return p[state.ml]; }
  function isLearned(p) { return learned.indexOf(p.tr) > -1; }

  /* ───────── seslendirme ───────── */
  var trVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = window.speechSynthesis.getVoices() || [];
    trVoice = vs.filter(function (v) { return /^tr/i.test(v.lang); })[0] || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { if (window.istToast) window.istToast(t('ist.learn.noVoice')); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR';
      if (trVoice) u.voice = trVoice;
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
    } catch (e) { /* sessiz */ }
  }

  /* ───────── ortak ───────── */
  function buildDeck() {
    state.deck = P.filter(function (p) { return state.cat === 'all' || p.c === state.cat; });
    state.pos = Math.min(state.pos, Math.max(0, state.deck.length - 1));
    state.flipped = false;
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I_PREV = icon('<path d="M19 12H5M11 6l-6 6 6 6"/>');
  var I_NEXT = icon('<path d="M5 12h14M13 6l6 6-6 6"/>');
  var I_SAY = icon('<path d="M4 9.5v5h3.5L13 19V5L7.500 9.5zM16.5 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>');

  /* one tick per phrase; the current card stands taller */
  function renderProgress() {
    var n = P.filter(isLearned).length;
    $('#learn-progress-text').textContent = t('ist.learn.learned', { n: n, total: P.length });
    var bar = $('.lp-bar');
    if (bar.childElementCount !== P.length) bar.innerHTML = new Array(P.length + 1).join('<i></i>');
    var cur = state.mode === 'cards' ? state.deck[state.pos] : null;
    P.forEach(function (p, i) {
      bar.children[i].className = (isLearned(p) ? 'on' : '') + (p === cur ? ' here' : '');
    });
  }

  /* ───────── kartlar ───────── */
  function renderCards(dir) {
    var p = state.deck[state.pos];
    var box = $('#learn-cards');
    if (!p) { box.innerHTML = ''; return; }
    var hadFocus = box.contains(document.activeElement) ? document.activeElement.id : null;
    var no = (state.pos < 9 ? '0' : '') + (state.pos + 1);
    box.innerHTML =
      '<div class="deck' + (dir ? ' flash-enter' : '') + '" style="--dir:' + (dir || 1) + '">' +
      '<div class="flash' + (state.flipped ? ' flipped' : '') + (isLearned(p) ? ' known' : '') + '" id="flash" tabindex="0" role="button" aria-label="' + esc(p.tr) + '">' +
      '<div class="flash-inner">' +
      '<div class="flash-face front"><span class="fl-no">' + no + '</span>' + (isLearned(p) ? '<span class="fl-mark">✦</span>' : '') +
      '<div class="flash-tr' + (p.tr.length > 13 ? ' long' : '') + '" lang="tr">' + esc(p.tr) + '</div><div class="flash-say">' + esc(p.say) + '</div><div class="flash-tip">' + esc(t('ist.learn.flip')) + '</div></div>' +
      '<div class="flash-face back"><span class="fl-no">' + no + '</span><div class="flash-mean">' + esc(meaning(p)) + '</div><div class="flash-tr small" lang="tr">' + esc(p.tr) + '</div></div>' +
      '</div></div></div>' +
      '<div class="flash-actions">' +
      '<button type="button" class="btn btn-ghost fl-round" id="fl-prev" aria-label="←">' + I_PREV + '</button>' +
      '<button type="button" class="btn btn-ghost" id="fl-say">' + I_SAY + ' ' + esc(t('ist.learn.listen')) + '</button>' +
      '<button type="button" class="btn" id="fl-know">' + (isLearned(p) ? '↺ ' + esc(t('ist.learn.again')) : '✓ ' + esc(t('ist.learn.know'))) + '</button>' +
      '<button type="button" class="btn btn-ghost fl-round" id="fl-next" aria-label="→">' + I_NEXT + '</button>' +
      '</div>' +
      '<div class="flash-count">' + (state.pos + 1) + ' / ' + state.deck.length + '</div>';
    if (hadFocus) { var el = document.getElementById(hadFocus); if (el) el.focus({ preventScroll: true }); }
    renderProgress();
  }

  function flip() { state.flipped = !state.flipped; var f = $('#flash'); if (f) f.classList.toggle('flipped', state.flipped); }
  function go(d) {
    if (!state.deck.length) return;
    state.pos = (state.pos + d + state.deck.length) % state.deck.length;
    state.flipped = false;
    renderCards(d);
  }
  function toggleKnown() {
    var p = state.deck[state.pos];
    if (!p) return;
    var at = learned.indexOf(p.tr);
    if (at > -1) learned.splice(at, 1); else learned.push(p.tr);
    save('ist_learned', learned);
    if (at === -1) { go(1); } else renderCards();
    renderProgress();
  }

  /* swipe left/right on touch, tilt towards the pointer on desktop */
  var cardsBox = $('#learn-cards'), downX = null, downY = 0, swiped = false;
  cardsBox.addEventListener('pointerdown', function (e) {
    swiped = false;
    downX = e.target.closest('#flash') ? e.clientX : null;
    downY = e.clientY;
  });
  cardsBox.addEventListener('pointerup', function (e) {
    if (downX === null) return;
    var dx = e.clientX - downX, dy = e.clientY - downY;
    downX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { swiped = true; go(dx < 0 ? 1 : -1); }
  });
  cardsBox.addEventListener('pointermove', function (e) {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    var f = e.target.closest('#flash');
    if (!f) return;
    var r = f.getBoundingClientRect();
    f.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg');
    f.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
  });
  cardsBox.addEventListener('pointerout', function (e) {
    var f = e.target.closest('#flash');
    if (f && !f.contains(e.relatedTarget)) { f.style.removeProperty('--rx'); f.style.removeProperty('--ry'); }
  });

  cardsBox.addEventListener('click', function (e) {
    var id = e.target.closest('button');
    if (id) {
      if (id.id === 'fl-prev') go(-1);
      else if (id.id === 'fl-next') go(1);
      else if (id.id === 'fl-say') { var p = state.deck[state.pos]; if (p) speak(p.tr); }
      else if (id.id === 'fl-know') toggleKnown();
      return;
    }
    if (swiped) { swiped = false; return; }
    if (e.target.closest('#flash')) flip();
  });
  cardsBox.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'flash') { e.preventDefault(); flip(); }
  });
  document.addEventListener('keydown', function (e) {
    if (state.mode !== 'cards' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.matches('input,select,textarea')) return;
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.id === 'flash') { e.preventDefault(); flip(); }
  });

  /* ───────── test ───────── */
  function newQuiz() {
    var qs = shuffle(P).slice(0, 10).map(function (p, i) {
      var rev = i % 2 === 1;                     // tek sorularda Türkçesi aranır
      var others = shuffle(P.filter(function (o) { return o !== p; })).slice(0, 3);
      return { p: p, rev: rev, opts: shuffle([p].concat(others)) };
    });
    state.quiz = { qs: qs, i: 0, score: 0, answered: false };
  }

  function renderQuiz() {
    var box = $('#learn-quiz');
    var q = state.quiz;
    if (!q) { newQuiz(); q = state.quiz; }
    if (q.i >= q.qs.length) {
      var msg = q.score === q.qs.length ? t('ist.learn.perfect') : (q.score >= 7 ? t('ist.learn.good') : t('ist.learn.tryAgain'));
      box.innerHTML = '<div class="quiz-end"><div class="quiz-score">' + esc(t('ist.learn.score', { n: q.score, total: q.qs.length })) + '</div>' +
        '<p>' + esc(msg) + '</p><button type="button" class="btn" id="quiz-restart">' + esc(t('ist.learn.restart')) + '</button></div>';
      return;
    }
    var cur = q.qs[q.i];
    var prompt = cur.rev ? meaning(cur.p) : cur.p.tr;
    var title = cur.rev ? t('ist.learn.quizQ2') : t('ist.learn.quizQ');
    box.innerHTML =
      '<div class="quiz-top"><span>' + (q.i + 1) + ' / ' + q.qs.length + '</span><span>✓ ' + q.score + '</span></div>' +
      '<div class="quiz-line"><span style="width:' + ((q.i + 1) / q.qs.length * 100) + '%"></span></div>' +
      '<div class="quiz-q"><small>' + esc(title) + '</small><div class="quiz-prompt">' + esc(prompt) + '</div>' +
      (cur.rev ? '' : '<button type="button" class="btn btn-ghost sm" id="quiz-say" aria-label="' + esc(t('ist.learn.listen')) + '">' + I_SAY + '</button>') + '</div>' +
      '<div class="quiz-opts">' +
      cur.opts.map(function (o, k) {
        return '<button type="button" class="quiz-opt" data-k="' + k + '"><b>' + 'ABCD'.charAt(k) + '</b><span>' + esc(cur.rev ? o.tr : meaning(o)) + '</span></button>';
      }).join('') +
      '</div><div class="quiz-next"><button type="button" class="btn" id="quiz-next" hidden>' + esc(t('ist.learn.next')) + '</button></div>';
  }

  $('#learn-quiz').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var q = state.quiz;
    if (b.id === 'quiz-restart') { newQuiz(); renderQuiz(); return; }
    if (b.id === 'quiz-say') { speak(q.qs[q.i].p.tr); return; }
    if (b.id === 'quiz-next') { q.i++; q.answered = false; renderQuiz(); return; }
    if (b.classList.contains('quiz-opt') && !q.answered) {
      q.answered = true;
      var cur = q.qs[q.i];
      var chosen = cur.opts[+b.dataset.k];
      var ok = chosen === cur.p;
      if (ok) {
        q.score++;
        if (!isLearned(cur.p)) { learned.push(cur.p.tr); save('ist_learned', learned); renderProgress(); }
      }
      $$('.quiz-opt', $('#learn-quiz')).forEach(function (el) {
        var o = cur.opts[+el.dataset.k];
        if (o === cur.p) el.classList.add('right');
        else if (el === b) el.classList.add('wrong');
        el.disabled = true;
      });
      if (cur.rev === false) speak(cur.p.tr);
      $('#quiz-next').hidden = false;
    }
  });

  /* ───────── harfler ───────── */
  function renderLetters() {
    $('#learn-letters-grid').innerHTML = LETTERS.map(function (L) {
      return '<button type="button" class="letter-card" data-say="' + esc(L.ex) + '">' +
        '<span class="lc-char" lang="tr">' + L.l.toLocaleUpperCase('tr') + ' ' + L.l + '</span>' +
        '<span class="lc-ex">' + esc(L.ex) + '<em>' + esc(L.say) + '</em></span>' +
        '<span class="lc-note">' + esc(L[state.ml]) + '</span></button>';
    }).join('');
  }
  $('#learn-letters-grid').addEventListener('click', function (e) {
    var b = e.target.closest('.letter-card');
    if (b) speak(b.dataset.say);
  });

  /* ───────── sekmeler, filtreler ───────── */
  function setMode(m) {
    state.mode = m;
    $$('.learn-mode').forEach(function (b) {
      var on = b.dataset.mode === m;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#learn-cards-wrap').hidden = m !== 'cards';
    $('#learn-quiz').hidden = m !== 'quiz';
    $('#learn-letters').hidden = m !== 'letters';
    $('#learn-filters').hidden = m !== 'cards';
    if (m === 'cards') renderCards();
    if (m === 'quiz') renderQuiz();
    if (m === 'letters') renderLetters();
    renderProgress();
  }

  $$('.learn-mode').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
  $$('.learn-cat').forEach(function (b) {
    b.addEventListener('click', function () {
      state.cat = b.dataset.cat;
      $$('.learn-cat').forEach(function (x) { x.classList.toggle('active', x === b); });
      state.pos = 0;
      buildDeck();
      renderCards();
    });
  });
  $$('.learn-ml').forEach(function (b) {
    b.addEventListener('click', function () {
      state.ml = b.dataset.ml;
      state.mlManual = true;
      syncMl();
      refresh();
    });
  });
  function syncMl() {
    $$('.learn-ml').forEach(function (b) { b.classList.toggle('active', b.dataset.ml === state.ml); });
  }
  function refresh() {
    if (state.quiz) state.quiz.answered = false;   // dil değişince soru yeniden çizilir; cevap kilidi kalmasın
    buildDeck();
    if (state.mode === 'cards') renderCards();
    else if (state.mode === 'quiz') renderQuiz();
    else renderLetters();
    renderProgress();
  }

  document.addEventListener('langchange', function (e) {
    if (!state.mlManual) { state.ml = e.detail === 'en' ? 'en' : 'id'; syncMl(); }
    refresh();
  });

  syncMl();
  buildDeck();
  setMode('cards');
})();
