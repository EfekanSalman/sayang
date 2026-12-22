/* Drawings for the moving-in game. Every item is anchored at its bottom centre (0,0). */
(function () {
  'use strict';

  const r = (x, y, w, h, f, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
  const c = (x, y, rad, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${extra}/>`;
  const e = (x, y, a, b, f, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${extra}/>`;
  const p = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
  const s = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const frame = (inner, w = 108, h = 88, col = '#8a5a3c') => r(-w / 2, -h, w, h, col, 8) + r(-w / 2 + 8, -h + 8, w - 16, h - 16, '#fbf1e2', 3) + inner;

  const ART = {
    /* living room */
    cushion: p('M-46-6Q-56-36-46-66Q0-56 46-66Q56-36 46-6Q0-16-46-6Z', '#2d4a7c') + s('M-26-36q13-18 26 0t26 0M-26-20q13-12 26 0t26 0M-26-52q13-12 26 0t26 0', '#e8b45a', 3),
    wayang: s('M0 0V-40', '#6b4226', 5) + p('M-20-40L-12-86L-24-98L-4-104Q-2-128 14-122Q28-112 16-98L26-92L14-86L24-40Z', '#a5612f') + c(8, -108, 4, '#2b1a10') + s('M-10-80l24 0M-12-66l28 0M-14-52l34 0', '#f0c060', 3) + s('M14-84L40-62L36-30M-12-82L-38-60L-32-28', '#8a4a22', 4),
    ticket: frame(r(-38, -66, 76, 44, '#fff', 4) + s('M-30-56h22M-30-34h60', '#9aa', 4) + p('M-6-48l26-6 8 4-24 8-4 8-4-6-8-2z', '#d9566a') + `<text x="0" y="-26" font-size="10" text-anchor="middle" fill="#444" font-weight="700">IST ✈ UPG</text>`),
    kilim: e(0, -6, 92, 24, '#9c3b3b') + e(0, -6, 70, 17, '#e3b36a') + e(0, -6, 48, 11, '#2f5d62') + p('M-22-6L0-13L22-6L0 1Z', '#f3e2c0'),
    plant: p('M-24 0L-30-38H30L24 0Z', '#c4673f') + e(-22, -70, 14, 32, '#3f7d55', 'transform="rotate(-32 -22 -70)"') + e(22, -68, 14, 30, '#4f9468', 'transform="rotate(34 22 -68)"') + e(0, -86, 15, 40, '#356b49'),
    cat: e(0, -26, 34, 27, '#e59a4f') + c(0, -60, 24, '#eea65c') + p('M-22-68L-20-94L-4-80ZM22-68L20-94L4-80Z', '#eea65c') + c(-9, -62, 3.5, '#2b1a10') + c(9, -62, 3.5, '#2b1a10') + p('M-4-54h8l-4 5z', '#c4566a') + s('M-14-52l-18-3M-14-47l-17 4M14-52l18-3M14-47l17 4', '#fff4e0', 1.6) + s('M30-16q28-2 20-34', '#e59a4f', 11) + e(-14, -3, 11, 6, '#fbe0bd') + e(14, -3, 11, 6, '#fbe0bd'),

    /* kitchen */
    teapot: e(0, -26, 34, 26, '#c9ced8') + r(-14, -60, 28, 12, '#c9ced8', 5) + e(0, -74, 22, 16, '#dfe3ea') + c(0, -92, 6, '#8a5a3c') + s('M32-32q18-4 22-26M20-78l22-8', '#aeb4c2', 7) + s('M-32-36q-22 0-14 24', '#8a5a3c', 6),
    cezve: p('M-24 0Q-30-22-18-34L-22-52H22L18-34Q30-22 24 0Z', '#b87333') + e(0, -52, 22, 5, '#7a4a20') + s('M20-44L60-62', '#6b4226', 7) + s('M-8-62q-8-10 0-18M8-62q-8-10 0-18', '#fff', 3),
    ulekan: p('M-44-30Q-40 0 0 0T44-30Z', '#5c5750') + e(0, -30, 44, 11, '#77716a') + e(-4, -31, 22, 6, '#c0392b') + s('M6-34q14-34 36-30', '#8d857c', 15),
    ricecooker: r(-36, -54, 72, 54, '#f4f1ec', 18) + p('M-36-48Q0-84 36-48Z', '#d9566a') + r(-14, -34, 28, 14, '#2b2b36', 4) + c(-4, -27, 3, '#6f6') + r(-8, -74, 16, 8, '#8a2f42', 3),
    glasses: [-22, 22].map(x => e(x, -3, 20, 5, '#d9566a') + p(`M${x - 11}-44Q${x - 3}-26 ${x - 11}-6H${x + 11}Q${x + 3}-26 ${x + 11}-44Z`, '#b8432f', 'stroke="#fbf1e2" stroke-width="2.5"')).join(''),
    nazar: s('M0-96V-64', '#8a5a3c', 3) + c(0, -38, 28, '#1f4fae') + c(0, -38, 19, '#fff') + c(0, -38, 12, '#66c7ea') + c(0, -38, 5, '#10131c'),
    magnets: frame(c(-22, -52, 16, '#d9566a') + `<text x="-22" y="-47" font-size="14" text-anchor="middle" fill="#fff">☕</text>` + r(2, -70, 34, 30, '#2f5d62', 6) + `<text x="19" y="-50" font-size="15" text-anchor="middle">🌶️</text>` + `<text x="0" y="-18" font-size="13" text-anchor="middle" fill="#444" font-weight="700">menemen + coto</text>`, 118, 88, '#b98a5e'),

    /* bedroom */
    pillows: r(-66, -34, 62, 34, '#fbf1e2', 14) + r(4, -34, 62, 34, '#ffd5cf', 14) + s('M-44-17h18M26-17h18', '#d9a', 3),
    photo: frame(c(-16, -48, 13, '#c98a62') + c(16, -46, 13, '#e2aa80') + p('M-30-54q14-22 28 0z', '#2b1a10') + p('M2-52q14-24 28 0l2 20-6-2V-48z', '#33201a') + p('M-34-14q18-30 34 0zM0-14q16-28 34 0z', '#7a5ea8') + p('M0-70c-6-10-18-2 0 8 18-10 6-18 0-8z', '#ff6f7d'), 100, 82, '#d9a15a'),
    lamp: p('M-14 0Q-18-4 0-6Q18-4 14 0Z', '#8a5a3c') + s('M0-4V-42', '#8a5a3c', 6) + c(0, -62, 44, '#ffd27a', 'opacity=".22"') + p('M-30-40L-18-80H18L30-40Z', '#ffc86b'),
    sarong: r(-44, -92, 88, 92, '#7a2f4f', 6) + [-26, 0, 26].map(x => r(x - 3, -92, 6, 92, '#e8b45a')).join('') + [-70, -46, -22].map(y => r(-44, y, 88, 5, '#2f5d62')).join('') + r(-50, -98, 100, 8, '#6b4226', 4),
    bear: c(-20, -68, 11, '#b98258') + c(20, -68, 11, '#b98258') + e(0, -24, 28, 26, '#c8925f') + c(0, -54, 24, '#c8925f') + e(0, -48, 11, 8, '#f0d5ac') + c(-9, -59, 3, '#222') + c(9, -59, 3, '#222') + c(0, -51, 3, '#222') + p('M0-26c-8-12-22-2 0 12 22-14 8-24 0-12z', '#ff6f7d'),
    slippers: [-24, 24].map((x, i) => e(x, -10, 19, 11, i ? '#ff8f9c' : '#5a7fc0') + e(x, -16, 15, 8, i ? '#ffd5cf' : '#bcd0f0')).join(''),

    /* balcony */
    tulip: p('M-22 0L-28-30H28L22 0Z', '#2f5d8c') + s('M-14-30V-60M0-30V-74M14-30V-58', '#3f7d55', 4) + [[-14, -64, '#ff6f7d'], [0, -78, '#d9364f'], [14, -62, '#ffb347']].map(([x, y, f]) => p(`M${x - 10} ${y - 10}l5 8 5-10 5 10 5-8q2 20-10 20t-10-20z`, f)).join(''),
    jasmine: p('M-22 0L-28-30H28L22 0Z', '#c4673f') + e(0, -52, 34, 26, '#3f7d55') + [[-18, -56], [4, -68], [20, -50], [-4, -44], [14, -66]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => e(x, y - 6, 3.4, 6, '#fff', `transform="rotate(${a} ${x} ${y})"`)).join('') + c(x, y, 2.6, '#f4c430')).join(''),
    pinisi: p('M-56-22H56L38 0H-38Z', '#7a4a28') + s('M-22-22V-92M20-22V-100M38-24L70-40', '#4e2f18', 4) + p('M-22-90L-50-30H-22ZM-18-88L12-30H-18ZM20-96L-4-34H20ZM24-92L54-30H24Z', '#fbf1e2'),
    angklung: r(-48, -8, 96, 8, '#8a5a3c', 3) + r(-48, -94, 96, 6, '#8a5a3c', 3) + s('M-44-8V-92M44-8V-92', '#8a5a3c', 5) + [[-28, 70], [-4, 58], [20, 46]].map(([x, h]) => r(x, -8 - h, 16, h, '#e2bd6e', 7) + r(x, -8 - h * .6, 16, 4, '#9c7a35')).join(''),
    lights: s('M-70-42Q0-6 70-42', '#3b3350', 3) + [[-56, -33], [-30, -25], [0, -20], [30, -25], [56, -33]].map(([x, y], i) => c(x, y + 8, 12, '#ffd27a', 'opacity=".3"') + c(x, y + 8, 5.5, ['#ffd27a', '#ff8f9c', '#8fd8ff'][i % 3])).join(''),
    cushions: e(-34, -14, 36, 15, '#d9566a') + e(34, -14, 36, 15, '#2f8f8a') + s('M-52-14h36M16-14h36', '#fbe0bd', 3)
  };

  /* two people; (0,0) is between the feet */
  function person(who, sit) {
    const her = who === 'her';
    const skin = her ? '#c98a62' : '#e2aa80';
    const legs = sit ? p('M-30-18Q0-36 30-18Q34 0 0 0T-30-18Z', her ? '#6c4a86' : '#2f3e66') : r(-17, -44, 14, 44, '#2f3150', 5) + r(3, -44, 14, 44, '#2f3150', 5);
    const lift = sit ? 18 : 0;
    const hairBack = her ? p('M-30-112Q-40-60-30-52L30-52Q40-60 30-112Z', '#2b1a14') : '';
    return legs + `<g transform="translate(0 ${lift})">` + hairBack +
      p('M-28-40Q-28-88 0-88T28-40Z', her ? '#ff8f9c' : '#4a78b8') + c(0, -108, 27, skin) +
      (her ? p('M-28-108Q-26-142 0-138T28-108Q10-112 2-128Q-8-112-28-108Z', '#2b1a14') : p('M-27-112Q-28-142 2-138T27-112Q8-122-27-112Z', '#2b1a10')) +
      c(-9, -107, 3, '#231611') + c(9, -107, 3, '#231611') + c(-15, -98, 5, '#ff7a85', 'opacity=".45"') + c(15, -98, 5, '#ff7a85', 'opacity=".45"') +
      s('M-7-96q7 6 14 0', '#7a3b32', 3) + '</g>';
  }

  const city = night => {
    const sky = night ? ['#0d1033', '#3a2458'] : ['#8fc4ea', '#f7cfae'];
    const land = night ? '#171334' : '#6d6390';
    let out = `<defs><linearGradient id="tb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>` + r(0, 0, 900, 440, 'url(#tb-sky)');
    out += c(760, 70, 34, night ? '#fbf1d0' : '#ffe39a');
    if (night) for (let i = 0; i < 40; i++) out += c((i * 137) % 890, (i * 71) % 190, 1 + (i % 3) * .5, '#fff', 'opacity=".75"');
    // skyline: mosque with minarets, Galata tower, bridge
    out += p('M0 340H60V300h50v-20q40-50 80 0v20h50v40h90V300h30v40H900V440H0Z', land);
    out += [75, 225].map(x => r(x, 220, 8, 100, land) + p(`M${x} 220l4-26 4 26z`, land)).join('');
    out += r(330, 236, 44, 106, land) + p('M324 238L352 188L380 238Z', land);
    out += s('M480 350Q600 250 720 350M720 350Q810 290 900 320M480 350V262M720 350V262M470 350H900', land, 7);
    out += r(0, 372, 900, 68, night ? '#1f2a5c' : '#5b93bd') + s('M60 392h70M280 410h90M520 388h60M690 416h80', night ? '#ffd27a' : '#e8f6ff', 3);
    if (night) for (let i = 0; i < 22; i++) out += r(20 + (i * 83) % 860, 345 + (i % 3) * 8, 5, 6, '#ffd27a');
    return out;
  };

  /* room backgrounds: wall 0..440, floor 440..700 */
  function room(id, wall, night) {
    const floor = col => r(0, 440, 900, 260, col) + s('M0 500H900M0 566H900M0 640H900', '#00000018', 3) + r(0, 432, 900, 12, '#00000022');
    const shelf = (x, y, w) => r(x, y, w, 12, '#8a5a3c', 4) + p(`M${x + 16} ${y + 12}l0 22 22-22zM${x + w - 16} ${y + 12}l0 22-22-22z`, '#6b4226');
    const table = (x, y, w, col) => r(x, y, w, 16, col, 6) + r(x + 14, y + 16, 12, 500 - y - 16, '#6b4226') + r(x + w - 26, y + 16, 12, 500 - y - 16, '#6b4226');
    const windowAt = (x, y) => r(x - 8, y - 8, 196, 176, '#fbf1e2', 10) + `<svg x="${x}" y="${y}" width="180" height="160" viewBox="40 150 440 290" preserveAspectRatio="xMidYMid slice">${city(night)}</svg>` + s(`M${x + 90} ${y}v160M${x} ${y + 80}h180`, '#fbf1e2', 6);

    if (id === 'living') {
      return r(0, 0, 900, 440, wall) + windowAt(360, 90) + floor('#b98a62') +
        shelf(60, 250, 240) + r(590, 330, 260, 90, '#4f6d8f', 24) + r(575, 385, 290, 70, '#5f81a8', 20) + r(590, 455, 18, 22, '#6b4226') + r(832, 455, 18, 22, '#6b4226');
    }
    if (id === 'kitchen') {
      let tiles = '';
      for (let x = 0; x < 900; x += 60) tiles += r(x + 3, 305, 54, 54, '#ffffff55', 4);
      return r(0, 0, 900, 440, wall) + windowAt(650, 70) + tiles + floor('#8d7b88') + shelf(70, 200, 260) +
        r(40, 362, 560, 18, '#d9c2a3', 5) + r(52, 380, 536, 120, '#3f6f6a', 6) + s('M186 396v90M320 396v90M454 396v90', '#2c524e', 4) +
        r(680, 250, 170, 250, '#e9edf2', 16) + s('M680 340h170M700 290v30M700 362v50', '#aab3c0', 5);
    }
    if (id === 'bedroom') {
      return r(0, 0, 900, 440, wall) + windowAt(70, 80) + floor('#a77d5e') +
        r(300, 300, 360, 130, '#6b4226', 40) + r(310, 370, 340, 70, '#fbf1e2', 18) + r(300, 405, 360, 90, '#7a5ea8', 18) + s('M320 440h320', '#ffffff55', 5) +
        table(130, 390, 130, '#8a5a3c') + table(710, 390, 130, '#8a5a3c') + shelf(690, 190, 180);
    }
    let rail = r(0, 352, 900, 12, '#3b2b45', 5);
    for (let x = 20; x < 900; x += 56) rail += r(x, 362, 7, 80, '#3b2b45');
    return city(night) + rail + floor(night ? '#6e4a55' : '#c98f6e') + table(330, 410, 240, '#8a5a3c') +
      r(0, 0, 900, 34, wall) + r(0, 0, 30, 440, wall) + r(870, 0, 30, 440, wall);
  }

  window.TB_ART = { ART, person, room, r, c, p, s };
})();
