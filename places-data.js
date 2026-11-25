/*
  places-data.js — İstanbul yerlerinin çizimleri ve renkleri.
  Ana sayfadaki rota kartları ve hafıza oyunu aynı veriyi kullanır.
*/
(function () {
  'use strict';
  window.ISTANBUL_PLACES = [
    {
      id: 'galata', g1: '#2a1a52', g2: '#e0725f',
      art: '<path d="M0 150V126h16v-12h20v16h18v-10h20v30z"/><path d="M120 150v-30h18v-14h20v18h16v-10h26v36z"/>' +
        '<path d="M84 150L90 72H110L116 150Z"/><rect x="80" y="58" width="40" height="15" rx="2"/><rect x="86" y="36" width="28" height="24"/>' +
        '<path d="M82 36L100 6L118 36Z"/><rect x="98" y="-4" width="4" height="12"/>' +
        '<g fill="#ffd58a"><rect x="97" y="88" width="6" height="9"/><rect x="97" y="112" width="6" height="9"/><rect x="95" y="42" width="4" height="7"/><rect x="101" y="42" width="4" height="7"/></g>'
    },
    {
      id: 'ferry', g1: '#1c0f46', g2: '#ff9a7a',
      art: '<path d="M30 112H170L156 130H44Z"/><rect x="48" y="96" width="104" height="16"/><rect x="64" y="80" width="72" height="16"/>' +
        '<rect x="93" y="58" width="14" height="22" fill="#f1b970"/><rect x="93" y="64" width="14" height="4" fill="#e63e62"/>' +
        '<g fill="#ffd58a"><rect x="56" y="102" width="8" height="6"/><rect x="72" y="102" width="8" height="6"/><rect x="88" y="102" width="8" height="6"/><rect x="104" y="102" width="8" height="6"/><rect x="120" y="102" width="8" height="6"/><rect x="136" y="102" width="8" height="6"/></g>' +
        '<path d="M0 138q25-10 50 0t50 0t50 0t50 0V150H0Z"/>' +
        '<path d="M30 34q6-8 12 0q6-8 12 0M150 24q5-7 10 0q5-7 10 0" fill="none" stroke="#fff4e6" stroke-width="2" stroke-linecap="round"/>'
    },
    {
      id: 'maiden', g1: '#24124f', g2: '#f08a62',
      art: '<path d="M66 134Q100 116 134 134L142 142H58Z"/><rect x="91" y="94" width="18" height="40"/><rect x="86" y="82" width="28" height="13" rx="2"/>' +
        '<path d="M86 82Q100 62 114 82Z"/><rect x="97" y="54" width="6" height="16"/><path d="M93 54L100 40L107 54Z"/>' +
        '<rect x="97" y="100" width="6" height="9" fill="#ffd58a"/>' +
        '<path d="M0 142q25-8 50 0t50 0t50 0t50 0V150H0Z"/>'
    },
    {
      id: 'sultanahmet', g1: '#2a1a52', g2: '#c4476f',
      art: '<rect x="20" y="122" width="160" height="28"/><path d="M52 124A48 44 0 0 1 148 124Z"/><path d="M26 134A28 24 0 0 1 82 134Z"/><path d="M118 134A28 24 0 0 1 174 134Z"/>' +
        '<rect x="97" y="64" width="6" height="16"/><circle cx="100" cy="62" r="3"/>' +
        '<rect x="14" y="44" width="6" height="106"/><path d="M13 46L17 20L21 46Z"/><rect x="10" y="68" width="14" height="5" rx="2"/>' +
        '<rect x="180" y="44" width="6" height="106"/><path d="M179 46L183 20L187 46Z"/><rect x="176" y="68" width="14" height="5" rx="2"/>'
    },
    {
      id: 'bazaar', g1: '#3a1750', g2: '#ffb26b',
      art: '<g stroke="currentColor" stroke-width="2"><line x1="50" y1="0" x2="50" y2="40"/><line x1="100" y1="0" x2="100" y2="20"/><line x1="150" y1="0" x2="150" y2="50"/></g>' +
        '<g id="lan"><path d="M38 64Q38 42 50 42Q62 42 62 64Q62 86 50 94Q38 86 38 64Z"/></g>' +
        '<path d="M88 44Q88 22 100 22Q112 22 112 44Q112 66 100 74Q88 66 88 44Z"/>' +
        '<path d="M138 74Q138 52 150 52Q162 52 162 74Q162 96 150 104Q138 96 138 74Z"/>' +
        '<g fill="#ffd58a"><circle cx="50" cy="64" r="7"/><circle cx="100" cy="44" r="7"/><circle cx="150" cy="74" r="7"/></g>' +
        '<path d="M0 150V120Q25 96 50 120V150ZM50 150V120Q75 96 100 120V150ZM100 150V120Q125 96 150 120V150ZM150 150V120Q175 96 200 120V150Z"/>'
    },
    {
      id: 'kadikoy', g1: '#2a1a52', g2: '#ff8a8a',
      art: '<rect x="0" y="138" width="200" height="12"/>' +
        '<path d="M84 142C70 142 66 118 82 102C86 97 92 92 92 84C86 82 82 74 84 66L88 55L96 63C100 62 108 62 112 63L120 55L124 66C126 74 122 82 116 84C116 92 122 97 126 102C142 118 138 142 124 142Z"/>' +
        '<path d="M126 138C152 138 160 122 150 110" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>' +
        '<g fill="#ffd58a"><circle cx="96" cy="74" r="2.6"/><circle cx="112" cy="74" r="2.6"/></g>'
    },
    {
      id: 'tulip', g1: '#43195c', g2: '#ff7e9d',
      art: (function () {
        var one = function (x, y, s) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
            '<rect x="-2" y="0" width="4" height="70" rx="2"/>' +
            '<path d="M0 66C-26 62-34 42-30 28C-14 34-4 46 0 66Z"/>' +
            '<path d="M0 -2C-12-6-16-30 0-52C16-30 12-6 0-2Z"/>' +
            '<path d="M0 0C-28-4-32-32-16-44C-8-30-4-16 0 0Z"/>' +
            '<path d="M0 0C28-4 32-32 16-44C8-30 4-16 0 0Z"/></g>';
        };
        return one(52, 70, 1) + one(100, 58, 1.25) + one(150, 74, 0.95);
      })()
    },
    {
      id: 'adalar', g1: '#1c0f46', g2: '#ffb26b',
      art: '<path d="M0 150V116Q36 92 76 110Q108 94 140 112Q176 108 200 118V150Z"/>' +
        '<g fill="#ffd58a"><rect x="30" y="108" width="5" height="5"/><rect x="48" y="104" width="5" height="5"/><rect x="92" y="106" width="5" height="5"/></g>' +
        '<path d="M140 104V56L172 104Z"/><path d="M136 104V70L112 104Z"/><path d="M106 108H178L166 122H118Z"/>' +
        '<path d="M0 142q25-8 50 0t50 0t50 0t50 0V150H0Z"/>'
    }
  ];
})();
