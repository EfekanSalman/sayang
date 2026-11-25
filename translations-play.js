/*
  translations-play.js — "Sana Özel Oyunlar" sayfası arayüz metinleri (tr / id / en).
  Hikâye ve takımyıldızı içerikleri kendi dosyalarında (story.js, stars.js).
*/
(function () {
  'use strict';

  var play = {
    tr: {
      page: { play: { title: 'Sana Özel Oyunlar', sub: 'Martılara simit at, yıldızları birleştir, dilek tut. Sadece sen ve ben.' } },
      world: { arcade: { title: 'Sana Özel Oyunlar', text: 'Martılara simit at, hikâye, yıldızlar, dilek feneri ve ebru.' } },
      play: {
        tabs: { deck: 'Vapur', story: 'Hikâye', stars: 'Yıldızlar', lantern: 'Dilek Feneri', ebru: 'Ebru' },
        deck: {
          title: 'Vapur Güvertesi', pick: 'Nasıl oynamak istersin?',
          calm: 'Martıları Besle', calmDesc: 'Sakin: simit at, martılar kalp bıraksın.',
          war: 'Martı Savaşı', warDesc: 'Aksiyon: dalgalar, patron martı, güçlendirmeler.',
          over: 'Simitler bitti!', score: 'Puan', reached: 'Dalga {n}', best: 'Rekor', waveHud: 'Dalga', simit: 'Simit',
          love: 'Sevgi', caught: 'Yakalanan', menu: 'Menü',
          howCalm: 'Fareyle nişan al, tıkla ya da dokun ve simit at. Basılı tutarsan art arda atar.',
          howWar: 'Nişan al ve vur! Martılar simitlerini çalmaya çalışıyor. ☕ hızlı atış · 🌷 üçlü atış · 💗 simit · 🧿 kalkan: güçlendirmeleri simitle vur.',
          waveN: 'Dalga {n}', boss: 'Dev Martı geliyor!', bossDown: 'Dev Martı yenildi!',
          pRapid: 'Hızlı atış', pSpread: 'Üçlü atış', pShield: 'Kalkan', noteTitle: 'Bir martı sana bir not getirdi:'
        },
        story: {
          introTitle: 'İstanbul\'da Bir Gün',
          intro: 'Hayal et: uçağın indi ve ben kapının önündeyim. Seçimlerin günümüzü şekillendirecek.',
          begin: 'Başla', next: 'Devam', restart: 'Başa dön',
          memories: 'Bu günden kalanlar', speedup: 'Hızlandırmak için dokun'
        },
        stars: {
          hint: 'Parlayan yıldıza dokun, sırayla birleştir.', progress: '{n}/{total} takımyıldızı tamamlandı',
          done: 'Tamamlandı ✨', palu: 'Makassar', istanbul: 'İstanbul', reset: 'Baştan başla'
        },
        lantern: {
          placeholder: 'Bir dilek yaz…', release: 'Feneri bırak', count: '{n} dilek gökyüzünde',
          sent: 'Dileğin yola çıktı ✨', tip: 'Bir fenere dokun, dileği oku.', empty: 'Önce bir dilek yaz 🌙',
          d1: 'Seninle bir İstanbul sabahı', d2: 'Birlikte uyanmak', d3: 'Aynı pencereden bakmak'
        },
        ebru: {
          hint: 'Dokun: damla bırak · Sürükle: karıştır', size: 'Boyut', clear: 'Temizle',
          save: 'Resmi kaydet', saved: 'Kaydedildi! Birine gönderebilirsin 💌', caption: 'İstanbul ⇄ Makassar'
        }
      }
    },
    id: {
      page: { play: { title: 'Permainan Khusus Untukmu', sub: 'Lempar simit ke camar, hubungkan bintang, buat harapan. Hanya kita berdua.' } },
      world: { arcade: { title: 'Permainan Khusus Untukmu', text: 'Lempar simit ke camar, cerita, bintang, lentera, dan ebru.' } },
      play: {
        tabs: { deck: 'Feri', story: 'Cerita', stars: 'Bintang', lantern: 'Lentera', ebru: 'Ebru' },
        deck: {
          title: 'Dek Feri', pick: 'Mau main yang mana?',
          calm: 'Beri Makan Camar', calmDesc: 'Santai: lempar simit, camar menjatuhkan hati.',
          war: 'Perang Camar', warDesc: 'Aksi: gelombang, bos camar, power-up.',
          over: 'Simit habis!', score: 'Skor', reached: 'Gelombang {n}', best: 'Rekor', waveHud: 'Gelombang', simit: 'Simit',
          love: 'Cinta', caught: 'Tertangkap', menu: 'Menu',
          howCalm: 'Bidik dengan mouse, klik atau ketuk untuk melempar simit. Tahan untuk melempar terus.',
          howWar: 'Bidik dan tembak! Camar mencoba mencuri simitmu. ☕ tembakan cepat · 🌷 tembakan tiga · 💗 simit · 🧿 perisai: tembak power-up dengan simit.',
          waveN: 'Gelombang {n}', boss: 'Camar Raksasa datang!', bossDown: 'Camar Raksasa kalah!',
          pRapid: 'Tembak cepat', pSpread: 'Tembak tiga', pShield: 'Perisai', noteTitle: 'Seekor camar membawakan catatan untukmu:'
        },
        story: {
          introTitle: 'Satu Hari di Istanbul',
          intro: 'Bayangkan: pesawatmu mendarat dan aku menunggu di depan pintu. Pilihanmu akan membentuk hari kita.',
          begin: 'Mulai', next: 'Lanjut', restart: 'Ulangi dari awal',
          memories: 'Yang tersisa dari hari ini', speedup: 'Ketuk untuk mempercepat'
        },
        stars: {
          hint: 'Ketuk bintang yang berkilau, hubungkan berurutan.', progress: '{n}/{total} rasi bintang selesai',
          done: 'Selesai ✨', palu: 'Makassar', istanbul: 'Istanbul', reset: 'Mulai dari awal'
        },
        lantern: {
          placeholder: 'Tulis sebuah harapan…', release: 'Lepaskan lentera', count: '{n} harapan di langit',
          sent: 'Harapanmu berangkat ✨', tip: 'Ketuk sebuah lentera untuk membaca harapannya.', empty: 'Tulis harapan dulu 🌙',
          d1: 'Satu pagi di Istanbul bersamamu', d2: 'Bangun tidur bersama', d3: 'Memandang dari jendela yang sama'
        },
        ebru: {
          hint: 'Ketuk: teteskan cat · Seret: aduk', size: 'Ukuran', clear: 'Bersihkan',
          save: 'Simpan gambar', saved: 'Tersimpan! Kirimkan ke seseorang 💌', caption: 'Istanbul ⇄ Makassar'
        }
      }
    },
    en: {
      page: { play: { title: 'Games Made For You', sub: 'Toss simit to seagulls, connect the stars, make a wish. Just you and me.' } },
      world: { arcade: { title: 'Games Made For You', text: 'Toss simit to seagulls, a story, stars, a lantern and ebru.' } },
      play: {
        tabs: { deck: 'Ferry', story: 'Story', stars: 'Stars', lantern: 'Lantern', ebru: 'Ebru' },
        deck: {
          title: 'Ferry Deck', pick: 'How do you want to play?',
          calm: 'Feed the Seagulls', calmDesc: 'Relaxed: toss simit, gulls drop hearts.',
          war: 'Seagull War', warDesc: 'Action: waves, a boss gull, power-ups.',
          over: 'Out of simit!', score: 'Score', reached: 'Wave {n}', best: 'Best', waveHud: 'Wave', simit: 'Simit',
          love: 'Love', caught: 'Caught', menu: 'Menu',
          howCalm: 'Aim with the mouse, click or tap to throw a simit. Hold to keep throwing.',
          howWar: 'Aim and fire! The gulls are trying to steal your simit. ☕ rapid fire · 🌷 triple shot · 💗 simit · 🧿 shield: shoot the power-ups with a simit.',
          waveN: 'Wave {n}', boss: 'The Giant Gull is coming!', bossDown: 'The Giant Gull is down!',
          pRapid: 'Rapid fire', pSpread: 'Triple shot', pShield: 'Shield', noteTitle: 'A seagull brought you a note:'
        },
        story: {
          introTitle: 'A Day in Istanbul',
          intro: 'Imagine: your plane has landed and I\'m waiting at the door. Your choices will shape our day.',
          begin: 'Begin', next: 'Continue', restart: 'Start over',
          memories: 'What this day left us', speedup: 'Tap to speed up'
        },
        stars: {
          hint: 'Tap the glowing star and connect them in order.', progress: '{n}/{total} constellations complete',
          done: 'Complete ✨', palu: 'Makassar', istanbul: 'Istanbul', reset: 'Start again'
        },
        lantern: {
          placeholder: 'Write a wish…', release: 'Release the lantern', count: '{n} wishes in the sky',
          sent: 'Your wish is on its way ✨', tip: 'Tap a lantern to read its wish.', empty: 'Write a wish first 🌙',
          d1: 'An Istanbul morning with you', d2: 'Waking up together', d3: 'Looking out of the same window'
        },
        ebru: {
          hint: 'Tap: drop paint · Drag: swirl', size: 'Size', clear: 'Clear',
          save: 'Save image', saved: 'Saved! Send it to someone 💌', caption: 'Istanbul ⇄ Makassar'
        }
      }
    }
  };

  function merge(dst, src) {
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k] === 'object') { dst[k] = dst[k] || {}; merge(dst[k], src[k]); }
      else dst[k] = src[k];
    });
    return dst;
  }

  ['tr', 'id', 'en'].forEach(function (lang) {
    var t = translations[lang];
    if (!t) return;
    t.ist = t.ist || {};
    merge(t.ist, play[lang]);
  });
})();
