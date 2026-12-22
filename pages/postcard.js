/* postcard.js — turn the card over, tilt it with the pointer */
(function () {
  'use strict';

  var card = document.getElementById('pc');
  var btn = document.getElementById('flipBtn');
  if (!card || !btn) return;
  var front = card.querySelector('.pc-front'), back = card.querySelector('.pc-back');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TXT = {
    tr: { turn: 'Kartı çevir', back: 'Ön yüze dön' },
    id: { turn: 'Balik kartunya', back: 'Lihat depannya' },
    en: { turn: 'Turn it over', back: 'Back to the front' }
  };

  function sync() {
    var flipped = card.classList.contains('flipped');
    var t = TXT[window.currentLang || 'id'] || TXT.id;
    btn.textContent = flipped ? t.back : t.turn;
    btn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    front.inert = flipped;
    back.inert = !flipped;
    front.setAttribute('aria-hidden', flipped ? 'true' : 'false');
    back.setAttribute('aria-hidden', flipped ? 'false' : 'true');
  }
  function flip() {
    card.classList.remove('tilting');
    card.classList.toggle('flipped');
    sync();
  }

  btn.addEventListener('click', flip);
  card.addEventListener('click', function () {
    if (window.getSelection && String(window.getSelection())) return;
    flip();
  });

  if (!reduceMotion) {
    var wrap = card.parentNode;
    wrap.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add('tilting');
      card.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      card.style.setProperty('--shine', (50 + x * 40).toFixed(1));
    });
    wrap.addEventListener('pointerleave', function () {
      card.classList.remove('tilting');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  }

  document.addEventListener('langchange', sync);
  sync();
})();
