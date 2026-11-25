// Envelope click + gentle pulse on hover
const envelope = document.getElementById("envelope");
if (envelope) {
  envelope.addEventListener("click", (e) => {
    // Açıkken mektubun üstüne tıklamak (okurken, metin seçerken) zarfı kapatmasın
    if (envelope.classList.contains("open") && e.target.closest(".letter")) return;
    envelope.classList.toggle("open");
  });
}

// Game logic
const canvas = document.getElementById("gameCanvas");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let cat = { x: 50, y: 200, speed: 16 };
  let hearts = [
    { x: 200, y: 100 }, { x: 420, y: 80 }, { x: 150, y: 260 }, { x: 320, y: 180 }
  ];
  let letters = [
    { x: 260, y: 220 }, { x: 120, y: 140 }
  ];
  let score = 0;
  let love = 0; // 0..100

  function clampCat() { cat.x = Math.max(10, Math.min(canvas.width - 30, cat.x)); cat.y = Math.max(25, Math.min(canvas.height - 5, cat.y)); }
  function drawCat() { ctx.font = "24px serif"; ctx.fillText("🐱", cat.x, cat.y); }
  function drawHearts() { hearts.forEach(h => ctx.fillText("❤️", h.x, h.y)); }
  function drawLetters() { letters.forEach(l => ctx.fillText("💌", l.x, l.y)); }

  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCat(); drawHearts(); drawLetters();
    hearts.forEach((h, i) => { if (Math.abs(cat.x - h.x) < 20 && Math.abs(cat.y - h.y) < 20) { score += 1; love = Math.min(100, love + 8); hearts.splice(i, 1); } });
    letters.forEach((l, i) => { if (Math.abs(cat.x - l.x) < 20 && Math.abs(cat.y - l.y) < 20) { love = Math.min(100, love + 15); letters.splice(i, 1); } });
    // Use translation if available, else default
    const t = (window.translations && window.currentLang) ? window.translations[window.currentLang].game : { score: "Score:" };
    document.getElementById("score").innerText = t.score + " " + score;
    const fill = document.getElementById("loveFill");
    if (fill) fill.style.width = love + "%";
    if (love >= 100) {
      const win = document.getElementById("winText");
      if (win) {
        win.style.display = "block";
        const tWin = (window.translations && window.currentLang) ? window.translations[window.currentLang].game.win : "You Won! 💖";
        win.innerText = tWin;
      }
    }
  }

  document.addEventListener("keydown", e => {
    if (e.key.indexOf("Arrow") === 0) e.preventDefault();
    if (e.key === "ArrowRight") cat.x += cat.speed;
    if (e.key === "ArrowLeft") cat.x -= cat.speed;
    if (e.key === "ArrowUp") cat.y -= cat.speed;
    if (e.key === "ArrowDown") cat.y += cat.speed;
    clampCat();
    update();
  });

  // Dokunma / tıklama: kedi dokunulan yere doğru koşar (telefonda da oynanır)
  function moveToPointer(e) {
    const r = canvas.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    cat.x = (pt.clientX - r.left) * (canvas.width / r.width);
    cat.y = (pt.clientY - r.top) * (canvas.height / r.height);
    clampCat();
    update();
    e.preventDefault();
  }
  canvas.addEventListener("pointerdown", moveToPointer);
  canvas.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") moveToPointer(e); });
  canvas.style.touchAction = "none";
  update();
}

// Leaflet Map Logic
const mapContainer = document.getElementById('map');
if (mapContainer && typeof L !== 'undefined') {
  // İstanbul: 41.0082, 28.9784  ·  Makassar: -5.1477, 119.4327
  const istanbul = [41.0082, 28.9784];
  const palu = [-5.1477, 119.4327];

  const mapText = (key) => {
    const lang = window.currentLang || localStorage.getItem('lang') || 'id';
    const dict = window.translations && window.translations[lang];
    return (dict && dict.map && dict.map[key]) || '';
  };

  const map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
    minZoom: 2,
    scrollWheelZoom: false
  });
  map.fitBounds([palu, istanbul], { padding: [60, 60] });

  // Koyu harita. CARTO artık API anahtarı istiyor ("API KEY REQUIRED" karosu döndürüyor),
  // bu yüzden anahtarsız çalışan Esri koyu gri taban harita kullanılıyor.
  // Esri ulaşılamazsa OpenStreetMap'e düşer ve CSS ile koyulaştırılır.
  const esri = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, FAO, NOAA, USGS | &copy; OpenStreetMap contributors',
      maxZoom: 16
    }
  ).addTo(map);

  let fellBack = false;
  let tileErrors = 0;
  esri.on('tileerror', () => {
    if (fellBack || ++tileErrors < 3) return;
    fellBack = true;
    map.removeLayer(esri);
    mapContainer.classList.add('osm-dark');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);
  });
  L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map);
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Büyük daire yayı (düz çizgi yerine gerçek uçuş rotası)
  function greatCircle(a, b, n) {
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const lat1 = a[0] * rad, lon1 = a[1] * rad, lat2 = b[0] * rad, lon2 = b[1] * rad;
    const d = 2 * Math.asin(Math.sqrt(
      Math.pow(Math.sin((lat2 - lat1) / 2), 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin((lon2 - lon1) / 2), 2)));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
      const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
      const z = A * Math.sin(lat1) + B * Math.sin(lat2);
      pts.push([Math.atan2(z, Math.sqrt(x * x + y * y)) * deg, Math.atan2(y, x) * deg]);
    }
    return pts;
  }

  // Makassar → İstanbul: gelen sensin
  const arc = greatCircle(palu, istanbul, 120);
  L.polyline(arc, { color: '#f0517a', weight: 9, opacity: 0.14, lineCap: 'round' }).addTo(map);
  L.polyline(arc, { color: '#f6c177', weight: 2.5, opacity: 0.95, dashArray: '2 9', lineCap: 'round' }).addTo(map);

  // Şehir işaretleri
  const pin = (emoji) => L.divIcon({
    className: 'custom-marker',
    html: '<div><span>' + emoji + '</span></div>',
    iconSize: [38, 38],
    iconAnchor: [19, 40]
  });

  const markerIstanbul = L.marker(istanbul, { icon: pin('🕌') }).addTo(map);
  const markerPalu = L.marker(palu, { icon: pin('🌴') }).addTo(map);
  const tip = { permanent: true, direction: 'bottom', offset: [0, 8], className: 'city-label' };
  markerIstanbul.bindTooltip(mapText('istanbul'), tip);
  markerPalu.bindTooltip(mapText('palu'), tip);
  markerIstanbul.bindPopup('<b>' + mapText('istanbul') + '</b><br>' + mapText('tipIstanbul'));
  markerPalu.bindPopup('<b>' + mapText('palu') + '</b><br>' + mapText('tipPalu'));

  document.addEventListener('langchange', () => {
    markerIstanbul.setTooltipContent(mapText('istanbul'));
    markerPalu.setTooltipContent(mapText('palu'));
    markerIstanbul.setPopupContent('<b>' + mapText('istanbul') + '</b><br>' + mapText('tipIstanbul'));
    markerPalu.setPopupContent('<b>' + mapText('palu') + '</b><br>' + mapText('tipPalu'));
  });

  // Kağıt uçak: Makassar'dan İstanbul'a, rotayı izleyerek
  const planeIcon = L.divIcon({
    className: 'plane-icon',
    html: '<svg viewBox="0 0 24 24" width="30" height="30" style="display:block"><path fill="#ffe3b0" stroke="#7a2a4a" stroke-width="1" stroke-linejoin="round" d="M2 3L22 12L2 21L6 12Z"/></svg>',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
  const planeMarker = L.marker(arc[0], { icon: planeIcon, zIndexOffset: 1000, interactive: false }).addTo(map);

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TRIP = 15000, PAUSE = 1800;
  const start = performance.now();

  function animatePlane(now) {
    const t = ((now - start) % (TRIP + PAUSE)) / TRIP;
    const p = reduce ? 0.5 : Math.min(1, t);
    const pos = p * (arc.length - 1);
    const i = Math.min(arc.length - 2, Math.floor(pos));
    const k = pos - i;
    const lat = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * k;
    const lng = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * k;
    planeMarker.setLatLng([lat, lng]);

    // Ekran koordinatında yönü bul
    const a = map.latLngToLayerPoint(arc[i]), b = map.latLngToLayerPoint(arc[i + 1]);
    const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    const el = planeMarker.getElement();
    if (el && el.firstChild) el.firstChild.style.transform = 'rotate(' + angle + 'deg)';

    if (!reduce) requestAnimationFrame(animatePlane);
  }
  requestAnimationFrame(animatePlane);
}

/* Open When Letters Logic */
const openWhenData = {
  sad: {
    titleKey: 'openWhen.sad.title',
    contentKey: 'openWhen.sad.content'
  },
  miss: {
    titleKey: 'openWhen.miss.title',
    contentKey: 'openWhen.miss.content'
  },
  fight: {
    titleKey: 'openWhen.fight.title',
    contentKey: 'openWhen.fight.content'
  },
  sleep: {
    titleKey: 'openWhen.sleep.title',
    contentKey: 'openWhen.sleep.content'
  }
};

function openLetter(type) {
  const data = openWhenData[type];
  if (!data) return;

  const modal = document.getElementById('letter-modal-overlay');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');

  // Use translations if available, otherwise fallback
  // This depends on how i18n is implemented. Assuming we can access 'translations' object or similar helper.
  // Since i18n.js runs on load, we might need a helper to get text by key dynamically if we switch langs.
  // For now, let's assume we can get the text from the global translations object if exposed, 
  // OR we just set the data-i18n attribute and trigger a translation update.

  titleEl.setAttribute('data-i18n', data.titleKey);
  bodyEl.setAttribute('data-i18n', data.contentKey);

  // Re-run translation for the modal content
  if (window.updateTranslations) {
    window.updateTranslations();
  }

  modal.classList.add('active');
}

function closeLetterModal() {
  const m = document.getElementById('letter-modal-overlay');
  if (m) m.classList.remove('active');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLetterModal(); });
document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'letter-modal-overlay') closeLetterModal();
});

/* Moon Phase Logic */
function getMoonPhase(date) {
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();

  if (month < 3) {
    year--;
    month += 12;
  }

  ++month;

  let c = 365.25 * year;
  let e = 30.6 * month;
  let jd = c + e + day - 694039.09; // jd is total days elapsed
  jd /= 29.5305882; // divide by the moon cycle
  let b = parseInt(jd); // int(jd) -> b, take integer part of jd
  jd -= b; // subtract integer part to leave fractional part of original jd
  b = Math.round(jd * 8); // scale fraction from 0-8 and round

  if (b >= 8) b = 0; // 0 and 8 are the same so turn 8 into 0

  return b; // 0-7 integer representing phase
}

function updateMoonWidget() {
  const phaseIndex = getMoonPhase(new Date());

  // Phase names mapping keys
  const phaseKeys = [
    'moon.new',         // 0
    'moon.waxingCrescent', // 1
    'moon.firstQuarter',   // 2
    'moon.waxingGibbous',  // 3
    'moon.full',        // 4
    'moon.waningGibbous',  // 5
    'moon.lastQuarter',    // 6
    'moon.waningCrescent'  // 7
  ];

  /* 
     Visual Representation Logic (Simple CSS Translation)
     New Moon (0) -> All Dark
     Full Moon (4) -> All Light
  */
  const shadowEl = document.getElementById('moon-shadow');
  const phaseNameEl = document.getElementById('moon-phase-name');

  if (shadowEl && phaseNameEl) {
    // Set text key
    phaseNameEl.setAttribute('data-i18n', phaseKeys[phaseIndex]);

    // Visual Hack:
    // We can use a combination of simple translates or dedicated CSS classes. 
    // For simplicity, let's toggle classes or manipulate style.
    // A proper CSS sphere map is complex, so let's use a simpler approach:
    // Slide the shadow or change opacity.

    // Let's refine the CSS approach in js:
    // Since it's a 2D circle, we simulate phases by moving the shadow.

    // 0 New Moon: Full Cover
    // 4 Full Moon: No Cover

    let percentage = (phaseIndex / 8) * 100;

    // This is a very rough approximation for visual flair
    // 0 -> 100% covered (New)
    // 4 -> 0% covered (Full)
    // 8 -> 100% covered (New)

    // Let's just use specific styles for each phase if we want to be fancy, 
    // or just set a class like 'phase-0', 'phase-1'.

    shadowEl.className = 'moon-shadow phase-' + phaseIndex;
  }
}

// Ensure we call this on load
document.addEventListener('DOMContentLoaded', updateMoonWidget);

// Map tooltips handled by Leaflet popups now
// Removed SVG hover logic

/* Future Tree Logic */
document.querySelectorAll('.goal-leaf').forEach(leaf => {
  leaf.addEventListener('click', function () {
    const tooltipKey = this.getAttribute('data-tooltip');
    const tooltipEl = document.getElementById('tree-tooltip');

    // Resolve translation text
    // Assuming we can access global 'translations' and 'currentLang' 
    // OR rely on data-i18n update if we set it.
    // Since i18n logic updates ALL data-i18n elements, we can utilize that 
    // OR just simple manual lookup if available.
    // Let's use setAttribute data-i18n and trigger update if possible, 
    // but for tooltip which is dynamic text content, separate handling is good.

    // Simple approach: set data-i18n on tooltip and call update.
    tooltipEl.setAttribute('data-i18n', tooltipKey);

    if (window.updateTranslations) {
      window.updateTranslations();
    }

    tooltipEl.style.opacity = '1'; /* helper if class toggle fails */
    tooltipEl.classList.add('active');

    // Hide after 4 seconds (önceki zamanlayıcıyı iptal et, yoksa yeni ipucu erken kapanır)
    clearTimeout(tooltipEl._hideT);
    tooltipEl._hideT = setTimeout(() => {
      tooltipEl.classList.remove('active');
      tooltipEl.style.opacity = '0';
    }, 4000);
  });
});

// Smooth highlight for active nav link
const navLinks = document.querySelectorAll('nav a');
navLinks.forEach(link => {
  if (link.getAttribute('href') && window.location.pathname.endsWith(link.getAttribute('href'))) {
    link.style.background = 'rgba(255,255,255,0.06)';
    link.style.border = '1px solid rgba(255,255,255,0.14)';
    link.style.borderRadius = '10px';
  }
});