/* map.js — Makassar → Istanbul night map. Leaflet if available, own canvas otherwise. */
(function () {
  'use strict';

  var MAK = [-5.1477, 119.4327], IST = [41.0082, 28.9784];
  var TXT = {
    tr: { left: 'kalan yol', diff: 'Saat farkı', hours: 'saat', total: 'Toplam', zoomIn: 'Yakınlaştır', zoomOut: 'Uzaklaştır', ist: 'İstanbul' },
    id: { left: 'sisa perjalanan', diff: 'Beda waktu', hours: 'jam', total: 'Total', zoomIn: 'Perbesar', zoomOut: 'Perkecil', ist: 'Istanbul' },
    en: { left: 'still to go', diff: 'Time difference', hours: 'hours', total: 'Total', zoomIn: 'Zoom in', zoomOut: 'Zoom out', ist: 'Istanbul' }
  };
  var LOCALE = { tr: 'tr-TR', id: 'id-ID', en: 'en-GB' };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lang() { try { return TXT[localStorage.getItem('lang')] ? localStorage.getItem('lang') : 'id'; } catch (e) { return 'id'; } }
  function $(id) { return document.getElementById(id); }

  /* great circle */
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  var la1 = IST[0] * RAD, lo1 = IST[1] * RAD, la2 = MAK[0] * RAD, lo2 = MAK[1] * RAD; /* flight runs Istanbul → Makassar */
  var D = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la2 - la1) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo2 - lo1) / 2), 2)));
  var TOTAL = Math.round(D * 6371);
  function along(f) {
    var A = Math.sin((1 - f) * D) / Math.sin(D), B = Math.sin(f * D) / Math.sin(D);
    var x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    var y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    var z = A * Math.sin(la1) + B * Math.sin(la2);
    return [Math.atan2(z, Math.sqrt(x * x + y * y)) * DEG, Math.atan2(y, x) * DEG];
  }
  var ARC = [];
  for (var i = 0; i <= 160; i++) ARC.push(along(i / 160));

  /* ───── clocks and texts ───── */
  var TZ = { Mak: 'Asia/Makassar', Ist: 'Europe/Istanbul' };
  function offset(tz, d) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(d).forEach(function (x) { p[x.type] = +x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute);
  }
  function clocks() {
    var now = new Date(), loc = LOCALE[lang()];
    Object.keys(TZ).forEach(function (k) {
      $('time' + k).textContent = new Intl.DateTimeFormat('en-GB', { timeZone: TZ[k], hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
      $('date' + k).textContent = new Intl.DateTimeFormat(loc, { timeZone: TZ[k], weekday: 'long', day: 'numeric', month: 'long' }).format(now);
    });
    $('diffVal').textContent = Math.round(Math.abs(offset(TZ.Mak, now) - offset(TZ.Ist, now)) / 3600000);
  }
  var cityEls = {};
  function texts() {
    var t = TXT[lang()];
    document.querySelectorAll('[data-atlas]').forEach(function (el) { el.textContent = t[el.getAttribute('data-atlas')]; });
    $('zoomIn').setAttribute('aria-label', t.zoomIn);
    $('zoomOut').setAttribute('aria-label', t.zoomOut);
    $('totalKm').textContent = TOTAL.toLocaleString(LOCALE[lang()]);
    if (cityEls.ist) cityEls.ist.textContent = t.ist;
    clocks();
  }

  /* shared flight progress */
  var TRIP = 18000, PAUSE = 2200, t0 = null;
  function flight(now) {
    if (reduce) return 0.62;
    if (t0 === null) t0 = now;
    var p = Math.min(1, ((now - t0) % (TRIP + PAUSE)) / TRIP);
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }
  function hud(p) {
    $('leftKm').textContent = Math.round(TOTAL * (1 - p)).toLocaleString(LOCALE[lang()]);
    $('wayBar').style.width = (p * 100).toFixed(1) + '%';
  }

  var PLANE = '<svg viewBox="-22 -22 44 44"><path fill="#fff" d="M17 0 3-3-6-15h-4l4 12-7 1-4-5h-2l2 10-2 10h2l4-5 7 1-4 12h4L3 3z"/></svg>';

  /* ───── Leaflet ───── */
  function leaflet() {
    var el = $('atlasMap');
    var map = L.map(el, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, zoomSnap: 0.25, minZoom: 1.5, dragging: !L.Browser.mobile });
    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);

    var loaded = 0, errors = 0, osm = false;
    function tiles(url, attr) {
      var layer = L.tileLayer(url, { attribution: attr, maxZoom: 12 }).addTo(map);
      layer.on('tileload', function () { loaded++; });
      layer.on('tileerror', function () {
        if (loaded || ++errors < 4) return;
        errors = 0;
        map.removeLayer(layer);
        if (!osm) { osm = true; el.classList.add('osm'); tiles('https://tile.openstreetmap.org/{z}/{x}/{y}.png', '&copy; OpenStreetMap'); }
        else { dead = true; map.remove(); el.remove(); canvasMap(); }
      });
    }
    var dead = false;
    function fit() {
      if (dead) return;
      var narrow = window.innerWidth <= 860;
      map.invalidateSize();
      map.fitBounds([MAK, IST], narrow
        ? { paddingTopLeft: [46, 270], paddingBottomRight: [56, 80] }
        : { paddingTopLeft: [120, 220], paddingBottomRight: [140, 250] });
    }
    fit();
    tiles('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', 'Tiles &copy; Esri, HERE, Garmin | &copy; OpenStreetMap');

    var line = function (pts, o) { o.interactive = false; return L.polyline(pts, o).addTo(map); };
    line(ARC, { color: '#ffd2a8', weight: 1.4, opacity: 0.55, dashArray: '2 10' });
    var halo = line([], { color: '#ff6f7d', weight: 12, opacity: 0.18 });
    var trail = line([], { color: '#ffc79a', weight: 2.8, opacity: 1, className: 'route-glow' });

    function city(pos, name, color, key) {
      var m = L.marker(pos, { interactive: false, keyboard: false, icon: L.divIcon({ className: '', iconSize: [14, 14], iconAnchor: [7, 7],
        html: '<div class="atlas-city" style="--c:' + color + '"><b></b><i></i><span>' + name + '</span></div>' }) }).addTo(map);
      cityEls[key] = m.getElement().querySelector('span');
    }
    city(MAK, 'Makassar', '#ff6f7d', 'mak');
    city(IST, TXT[lang()].ist, '#ffd2a8', 'ist');
    var plane = L.marker(IST, { interactive: false, keyboard: false, zIndexOffset: 900, icon: L.divIcon({ className: 'atlas-plane', iconSize: [40, 40], iconAnchor: [20, 20], html: PLANE }) }).addTo(map);

    function step(now) {
      if (dead) return;
      var p = flight(now), n = ARC.length - 1, pos = along(p);
      var done = ARC.slice(0, Math.floor(p * n) + 1).concat([pos]);
      halo.setLatLngs(done); trail.setLatLngs(done);
      plane.setLatLng(pos);
      var a = map.latLngToLayerPoint(along(Math.max(0, p - 0.004))), b = map.latLngToLayerPoint(along(Math.min(1, p + 0.004)));
      var svg = plane.getElement() && plane.getElement().firstChild;
      if (svg) svg.style.transform = 'rotate(' + Math.atan2(b.y - a.y, b.x - a.x) * DEG + 'deg)';
      hud(p);
      if (!reduce) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    map.on('zoomend', function () { if (reduce) requestAnimationFrame(step); });
    $('zoomIn').addEventListener('click', function () { if (!dead) map.zoomIn(0.75); });
    $('zoomOut').addEventListener('click', function () { if (!dead) map.zoomOut(0.75); });
    var timer;
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(fit, 150); });
  }

  /* ───── fallback: own canvas, no network ───── */
  var LAND = [
    [[-9,37],[-9,43],[-1,44],[-5,48],[8,54],[10,59],[5,62],[25,71],[70,73],[105,77],[140,73],[180,66],[157,51],[142,54],[129,35],[125,40],[122,31],[110,20],[109,12],[100,13],[104,1],[98,8],[91,22],[80,15],[77,8],[68,23],[48,30],[56,26],[60,22],[43,13],[34,31],[36,36],[27,37],[29,41],[41,41],[30,46],[28,41],[22,37],[13,45],[18,40],[12,42],[3,43],[-6,36]],
    [[-17,15],[-10,30],[10,37],[32,31],[43,12],[51,12],[40,-3],[35,-24],[18,-35],[9,4],[-13,9]],
    [[113,-22],[115,-34],[138,-35],[150,-37],[153,-28],[142,-11],[136,-12],[122,-18]],
    [[95,6],[106,-3],[106,-6],[102,-4]], [[105,-6],[115,-7],[115,-9],[106,-7]], [[109,1],[117,7],[119,1],[116,-4],[110,-3]],
    [[119,-5.5],[120.5,-5.5],[120.5,-3],[123,-5],[122,-2],[125,1.6],[120,1],[119,-2]], [[131,-1],[150,-10],[138,-8]]
  ];
  function canvasMap() {
    var c = document.createElement('canvas');
    c.className = 'atlas-fallback';
    c.setAttribute('aria-hidden', 'true');
    $('atlasStage').insertBefore(c, $('atlasStage').firstChild);
    var g = c.getContext('2d'), W = 0, H = 0, sc = 1, ox = 0, oy = 0;
    function P(ll) { return [ox + ll[1] * sc, oy - ll[0] * sc]; }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var narrow = W <= 860;
      sc = Math.min(W * (narrow ? 0.76 : 0.64) / 90, H * 0.4 / 56);
      ox = W / 2 - 74 * sc; oy = H * (narrow ? 0.6 : 0.48) + 20 * sc;
    }
    function poly(pts, close) { g.beginPath(); pts.forEach(function (p, i) { var q = P(p); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); if (close) g.closePath(); }
    function frame(now) {
      var p = flight(now);
      g.clearRect(0, 0, W, H);
      g.fillStyle = 'rgba(124,130,200,.14)'; g.strokeStyle = 'rgba(190,190,240,.3)'; g.lineWidth = 1;
      LAND.forEach(function (l) { poly(l.map(function (q) { return [q[1], q[0]]; }), true); g.fill(); g.stroke(); });
      g.setLineDash([2, 9]); g.strokeStyle = 'rgba(255,210,168,.6)'; g.lineWidth = 1.4; poly(ARC); g.stroke(); g.setLineDash([]);
      var here = along(p);
      g.shadowColor = '#ff8f7d'; g.shadowBlur = 18; g.strokeStyle = '#ffc79a'; g.lineWidth = 2.8;
      poly(ARC.slice(0, Math.floor(p * 160) + 1).concat([here])); g.stroke(); g.shadowBlur = 0;
      [[MAK, 'Makassar', '#ff6f7d'], [IST, TXT[lang()].ist, '#ffd2a8']].forEach(function (k) {
        var q = P(k[0]);
        g.fillStyle = k[2]; g.shadowColor = k[2]; g.shadowBlur = 16; g.beginPath(); g.arc(q[0], q[1], 6, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
        g.font = 'italic 300 24px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.fillStyle = '#f3e9dc'; g.fillText(k[1], q[0], q[1] + 34);
      });
      var a = P(along(Math.max(0, p - 0.004))), b = P(along(Math.min(1, p + 0.004))), h = P(here);
      g.save(); g.translate(h[0], h[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-12, -10); g.lineTo(-6, 0); g.lineTo(-12, 10); g.fill(); g.restore();
      hud(p);
      if (!reduce) requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', function () { resize(); if (reduce) requestAnimationFrame(frame); });
    document.addEventListener('langchange', function () { if (reduce) requestAnimationFrame(frame); });
    $('atlasZoom').hidden = true;
    requestAnimationFrame(frame);
  }

  if (window.L) leaflet();
  else { $('atlasMap').remove(); canvasMap(); }
  texts();
  setInterval(clocks, 5000);
  document.addEventListener('langchange', texts);
  document.addEventListener('DOMContentLoaded', texts);
})();
