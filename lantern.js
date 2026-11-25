/*
  lantern.js — Dilek Feneri
  Bir dilek yazıp feneri gökyüzüne bırakırsın. Dilekler cihazda saklanır;
  önceki dilekler zaman zaman yeniden süzülür.
*/
(function () {
  'use strict';

  var sky = document.getElementById('lantern-sky');
  if (!sky) return;
  var layer = document.getElementById('lantern-layer');
  var form = document.getElementById('lantern-form');
  var input = document.getElementById('lantern-input');
  var countEl = document.getElementById('lantern-count');
  var t = window.istT;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'ist_lantern_wishes';

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-40))); } catch (e) { /* sessiz */ } }
  var wishes = load();
  var ambientIdx = 0;

  function defaults() { return [t('ist.play.lantern.d1'), t('ist.play.lantern.d2'), t('ist.play.lantern.d3')]; }

  function renderCount() {
    countEl.textContent = t('ist.play.lantern.count', { n: wishes.length });
  }

  function launch(text, own) {
    if (layer.childElementCount >= 7) {
      // kendi dileğin asla sessizce kaybolmasın: en eski fenerin yerine geç
      if (!own) return;
      var olds = layer.querySelectorAll('.lantern:not(.own)');
      var victim = olds.length ? olds[0] : layer.firstElementChild;
      if (victim) victim.remove();
    }
    var el = document.createElement('div');
    el.className = 'lantern' + (own ? ' own' : '');
    var dur = 17 + Math.random() * 8;
    el.style.setProperty('--x', (20 + Math.random() * 56) + '%');
    el.style.setProperty('--drift', ((Math.random() - 0.5) * 120) + 'px');
    el.style.setProperty('--dur', dur + 's');
    el.style.setProperty('--sway', (4 + Math.random() * 3) + 's');
    el.style.setProperty('--scale', (own ? 1.1 : 0.7 + Math.random() * 0.4));
    el.innerHTML = '<span class="l-body"><span class="l-flame"></span></span><span class="l-wish"></span>';
    el.querySelector('.l-wish').textContent = text;
    el.dataset.wish = text;
    layer.appendChild(el);
    el.addEventListener('animationend', function (e) {
      if (e.animationName === 'lanternRise') el.remove();
    });
    if (reduce) setTimeout(function () { el.remove(); }, 9000);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim().slice(0, 90);
    if (!text) { if (window.istToast) window.istToast(t('ist.play.lantern.empty')); return; }
    wishes.push(text);
    save(wishes);
    launch(text, true);
    input.value = '';
    renderCount();
    if (window.istToast) window.istToast(t('ist.play.lantern.sent'));
  });

  layer.addEventListener('click', function (e) {
    var l = e.target.closest('.lantern');
    if (l && window.istToast) window.istToast('“' + l.dataset.wish + '”');
  });

  // eski dilekler arada süzülsün
  function ambient() {
    if (document.hidden || sky.offsetParent === null) return;
    var pool = wishes.length ? wishes : defaults();
    launch(pool[ambientIdx % pool.length], false);
    ambientIdx++;
  }

  renderCount();
  setTimeout(ambient, 600);
  setInterval(ambient, 4200);
  document.addEventListener('langchange', renderCount);
})();
