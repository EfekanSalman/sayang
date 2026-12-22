/*
  ebru.js — su üstünde ebru (Jaffer marbling).
  Her hareket bir "işlem"dir: damla, iğne, tarak, dalga, girdap, yıkama. Piksel rengi, işlemler
  sondan başa TERS uygulanarak bulunur (WebGL2); bu yüzden kenarlar kaç hareket olursa olsun
  keskin kalır ve geri alma bedavadır. WebGL2 yoksa aynı işlemler çokgenlere ileri uygulanır.
*/
(function () {
  'use strict';

  var DROP = 0, TINE = 1, WAVE = 2, SWIRL = 3, PULL = 4, WASH = 5;
  var WATER = '#e9dfc6';

  /* ───── çekirdek: işlemler ve desenler (DOM gerektirmez) ───── */
  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function drop(x, y, r, c) { var k = hex(c); return [DROP, x, y, r, k[0], k[1], k[2], 0]; }
  /* (ax,ay) noktasından geçen (mx,my) yönlü doğru; z: kayma, lam: keskinlik, sp: diş aralığı (0 = tek iğne) */
  function tine(ax, ay, mx, my, z, lam, sp) { var l = Math.hypot(mx, my) || 1; return [TINE, ax, ay, z, mx / l, my / l, lam, sp || 0]; }
  function wave(amp, freq, phase, mx, my) { return [WAVE, amp, freq, phase, mx, my, 0, 0]; }
  function swirl(x, y, r, z, lam, sp) { return [SWIRL, x, y, r, z, lam, sp || 0, 0]; }
  function pull(ax, ay, vx, vy, lam) { return [PULL, ax, ay, lam, vx, vy, 0, 0]; }
  function wash() { return [WASH, 0, 0, 0, 0, 0, 0, 0]; }

  /* bir sürüklemeyi, ters dönüşümün bozulmayacağı kadar kısa adımlara böler */
  function stroke(out, x1, y1, x2, y2, lam) {
    var len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(len / (lam * 0.7)));
    for (var i = 0; i < n; i++) {
      out.push(pull(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, (x2 - x1) / n, (y2 - y1) / n, lam));
    }
    return out;
  }

  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function battal(W, H, pal, rand) {
    var ops = [], i;
    function at(r0, r1, c) { ops.push(drop(rand() * W, rand() * H, r0 + rand() * (r1 - r0), c)); }
    var k = Math.sqrt(W * H / 345600);
    for (i = 0; i < 46; i++) at(48 * k, 78 * k, pal[i % 3]);
    for (i = 0; i < 70; i++) at(20 * k, 46 * k, pal[(i * 3 + 1) % pal.length]);
    for (i = 0; i < 90; i++) at(5 * k, 17 * k, pal[(i * 2 + 3) % pal.length]);
    for (i = 0; i < 60; i++) at(2 * k, 6 * k, pal[pal.length - 1]);
    return ops;
  }

  function gelgit(W, H) {
    var sp = H / 6;
    return [
      tine(W * 0.1, 0, 0, 1, 78, 17, sp * 1.3),
      tine(W * 0.1 + sp * 0.65, 0, 0, -1, 78, 17, sp * 1.3)
    ];
  }
  function tarakli(W, H) {
    return gelgit(W, H).concat([tine(0, H * 0.02, 1, 0, 52, 8, 30)]);
  }
  function bulbul(W, H) {
    var ops = [], cols = W > H ? 3 : 2, rows = W > H ? 2 : 3, cw = W / cols, ch = H / rows;
    var R = Math.min(cw, ch) * 0.46;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var cx = (x + 0.5) * cw, cy = (y + 0.5) * ch, dir = (x + y) % 2 ? -1 : 1;
        /* içten dışa azalan dönüş → sarmal yuva */
        for (var i = 1; i <= 7; i++) ops.push(swirl(cx, cy, R * i / 9, dir * R * (0.34 - i * 0.03), R * 0.16));
      }
    }
    return ops;
  }
  function lale(W, H, pal) {
    var ops = [], s = Math.min(W / 480, H / 480), cx = W / 2, cy = H * 0.36;
    var red = pal[0], leaf = pal[2], white = pal[pal.length - 1];
    function X(v) { return cx + v * s; }
    function Y(v) { return cy + v * s; }
    function st(x1, y1, x2, y2, lam) { stroke(ops, X(x1), Y(y1), X(x2), Y(y2), lam * s); }
    /* çiçek: ince açık hale, kızıl damla; yukarıdan iki çentik üç taç yaprağı ayırır */
    ops.push(drop(X(0), Y(0), 78 * s, white));
    ops.push(drop(X(0), Y(0), 73 * s, red));
    st(-27, -112, -25, -14, 11);
    st(27, -112, 25, -14, 11);
    st(-50, -30, -76, -100, 10);   /* yan uçlar */
    st(50, -30, 76, -100, 10);
    st(0, -34, 0, -112, 10);       /* orta uç */
    st(0, 112, 0, 56, 14);         /* çanak */
    /* sap ve yapraklar: yeşil damlalar iğneyle çekilir */
    ops.push(drop(X(0), Y(250), 27 * s, leaf));
    st(0, 250, 0, 58, 7);
    ops.push(drop(X(-30), Y(226), 25 * s, leaf));
    st(-28, 230, -112, 82, 12);
    ops.push(drop(X(30), Y(236), 22 * s, leaf));
    st(28, 240, 104, 112, 11);
    return ops;
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { drop: drop, tine: tine, wave: wave, swirl: swirl, pull: pull, wash: wash, stroke: stroke, rng: rng, battal: battal, gelgit: gelgit, tarakli: tarakli, bulbul: bulbul, lale: lale };
    return;
  }

  /* ───── arayüz ───── */
  var cv = document.getElementById('ebru-canvas');
  if (!cv) return;
  var panel = document.getElementById('pl-ebru') || cv.closest('section');
  var stage = cv.parentNode;

  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = 'pages/ebru.css';
  document.head.appendChild(css);

  var TXT = {
    tr: {
      pal: 'Boyalar', klasik: 'Klasik', gul: 'Gül', bogaz: 'Boğaz', gece: 'Gece', size: 'Damla',
      drop: 'Damlat', needle: 'İğne', comb: 'Tarak', patterns: 'Desenler', battal: 'Battal', gelgit: 'Gel-git',
      tarakli: 'Taraklı', bulbul: 'Bülbül yuvası', lale: 'Lale', undo: 'Geri al', clear: 'Suyu temizle',
      print: 'Kâğıda al', save: 'PNG indir', back: 'Devam et', saved: 'Ebru indirildi', sheet: 'Kâğıda alınan ebru',
      hint: 'Dokun: boya damlat (basılı tutunca büyür). İğne ile sürükle: desen çiz. Tarak ile sürükle: tüm yüzeyi tara. Beğenince kâğıda al.',
      caption: 'Senin için, İstanbul’dan', canvas: 'Ebru teknesi'
    },
    id: {
      pal: 'Warna', klasik: 'Klasik', gul: 'Mawar', bogaz: 'Bosphorus', gece: 'Malam', size: 'Tetesan',
      drop: 'Teteskan', needle: 'Jarum', comb: 'Sisir', patterns: 'Pola', battal: 'Battal', gelgit: 'Pasang surut',
      tarakli: 'Sisiran', bulbul: 'Sarang bulbul', lale: 'Tulip', undo: 'Urungkan', clear: 'Bersihkan air',
      print: 'Angkat ke kertas', save: 'Unduh PNG', back: 'Lanjutkan', saved: 'Ebru diunduh', sheet: 'Ebru di atas kertas',
      hint: 'Sentuh: teteskan cat (tahan agar membesar). Geser dengan Jarum: gambar pola. Geser dengan Sisir: sisir seluruh permukaan. Kalau sudah suka, angkat ke kertas.',
      caption: 'Untukmu, dari Istanbul', canvas: 'Bak ebru'
    },
    en: {
      pal: 'Pigments', klasik: 'Classic', gul: 'Rose', bogaz: 'Bosphorus', gece: 'Night', size: 'Drop',
      drop: 'Drop', needle: 'Needle', comb: 'Comb', patterns: 'Patterns', battal: 'Battal', gelgit: 'Tide',
      tarakli: 'Combed', bulbul: 'Nightingale nest', lale: 'Tulip', undo: 'Undo', clear: 'Clear water',
      print: 'Lift onto paper', save: 'Download PNG', back: 'Keep going', saved: 'Ebru downloaded', sheet: 'Ebru print',
      hint: 'Tap to drop paint (hold to grow it). Drag with the Needle to draw. Drag with the Comb to rake the whole surface. Lift it onto paper when you love it.',
      caption: 'For you, from Istanbul', canvas: 'Ebru tray'
    }
  };
  function T(k) { var l; try { l = localStorage.getItem('lang'); } catch (e) { l = null; } return (TXT[l] || TXT.id)[k]; }

  /* sıra: ana renk, koyu, yeşil, ..., son = en açık */
  var PALETTES = {
    klasik: ['#b23a28', '#1d2f5e', '#3f6b4a', '#d29a2e', '#6d2a3c', '#f2ead3'],
    gul: ['#c8385a', '#7a1f45', '#5d7a55', '#e98ba0', '#d9a441', '#fbeee6'],
    bogaz: ['#1c6e8c', '#132a4f', '#2f8f7f', '#e0a458', '#b9d6d2', '#f4efe2'],
    gece: ['#c4473a', '#151433', '#24604f', '#c9983f', '#4b3a7a', '#e8dcc0']
  };
  var palName = 'klasik', color = PALETTES.klasik[0], tool = 'drop';

  var narrow = stage.getBoundingClientRect().width ? stage.getBoundingClientRect().width < 520 : window.innerWidth < 600;
  var W = narrow ? 480 : 720, H = narrow ? 600 : 480;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* açılış örneği: soluk battal zemin üstünde lale */
  var ops = battal(W, H, ['#cdbf9c', '#a9b09a', '#d8c592', '#b79b92', '#93a3ab', '#ece2c6'], rng(1453)).concat(lale(W, H, PALETTES.klasik));
  var marks = [];                 /* geri alma noktaları (işlem sayısı) */
  var live = null;                /* henüz kesinleşmemiş tek işlem */

  cv.style.aspectRatio = W + ' / ' + H;

  /* ───── WebGL2 ───── */
  var VS = '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  var NOISE = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
  var FS_OPS = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' +
    'uniform sampler2D uOps,uBase;uniform int uFrom,uTo,uHas,uLive;uniform vec4 uA,uB;uniform vec2 uSize;uniform vec3 uWater;in vec2 uv;out vec4 o;\n' + NOISE +
    'float tooth(float d,float sp){return sp>0.?abs(mod(d+sp*.5,sp)-sp*.5):abs(d);}\n' +
    'bool app(vec4 A,vec4 B,inout vec2 p,inout vec3 col){int t=int(A.x+.5);\n' +
    ' if(t==0){vec2 q=p-A.yz;float d2=dot(q,q),r2=A.w*A.w;\n' +
    '  if(d2<r2){float e=sqrt(d2/r2);float g=vn(p*.55+A.yz)*.6+vn(p*1.7)*.4;float big=step(9.,A.w);\n' +
    '   col=B.rgb*(1.-.20*smoothstep(.82,1.,e)*big+.06*(1.-e))*(.90+.2*g);\n' +
    '   col+=(vn(p*.06+A.zy)-.5)*.07;col=mix(col,uWater,smoothstep(.62,.9,vn(p*.9-A.yz))*.13);return true;}\n' +
    '  p=A.yz+q*sqrt(1.-r2/d2);}\n' +
    ' else if(t==1){vec2 m=B.xy;float d=tooth(dot(p-A.yz,vec2(-m.y,m.x)),B.w);p-=m*A.w*B.z/(d+B.z);}\n' +
    ' else if(t==2){vec2 m=B.xy;p-=m*A.y*sin(dot(p,vec2(-m.y,m.x))*A.z+A.w);}\n' +
    ' else if(t==3){vec2 q=p-A.yz;float r=length(q);float d=tooth(r-A.w,B.z);float a=-B.x*B.y/(d+B.y)/max(r,B.y);\n' +
    '  float c=cos(a),s=sin(a);p=A.yz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}\n' +
    ' else if(t==4){vec2 v=B.xy;float k=clamp(dot(p-A.yz,v)/max(dot(v,v),1e-4),0.,1.);float d=length(p-A.yz-v*k);\n' +
    '  float w=A.w*A.w/(d*d+A.w*A.w);p-=v*w*w;}\n' +
    ' else{col=uWater*(.97+.06*vn(p*.3));return true;}\n' +
    ' return false;}\n' +
    'void main(){vec2 p=vec2(uv.x,1.-uv.y)*uSize;vec3 col=vec3(0);bool done=false;\n' +
    ' if(uLive==1)done=app(uA,uB,p,col);\n' +
    ' for(int i=uTo-1;i>=uFrom;i--){if(done)break;int y=i/512,x=(i-y*512)*2;\n' +
    '  done=app(texelFetch(uOps,ivec2(x,y),0),texelFetch(uOps,ivec2(x+1,y),0),p,col);}\n' +
    ' if(!done){vec2 q=vec2(p.x/uSize.x,1.-p.y/uSize.y);\n' +
    '  col=uHas==1?texture(uBase,q).rgb:uWater*(.97+.06*vn(p*.3));}\n' +
    ' o=vec4(col,1.);}';
  var FS_SHOW = '#version 300 es\nprecision highp float;uniform sampler2D uTex;uniform vec2 uSize;uniform float uPaper;in vec2 uv;out vec4 o;\n' + NOISE +
    'void main(){vec3 c=texture(uTex,uv).rgb;vec2 p=uv*uSize;\n' +
    ' float fib=vn(p*vec2(.9,.12))*vn(p*vec2(.1,.8)),g=vn(p*.8)*.6+vn(p*2.1)*.4;\n' +
    ' vec3 paper=c*vec3(1.,.975,.925)*(.9+.14*g+.1*fib);paper=mix(paper,vec3(.95,.9,.79),.07);\n' +
    ' float sh=pow(max(0.,1.-length((uv-vec2(.22,.84))*vec2(1.,1.5))),3.);\n' +
    ' float edge=smoothstep(0.,.07,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));\n' +
    ' vec3 water=c*(.98+.04*g)*mix(.72,1.,edge)+sh*.13;\n' +
    ' o=vec4(mix(water,paper,uPaper),1.);}';

  var gl = null, glr = null;

  function initGL() {
    var ctx = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!ctx) return null;
    function sh(type, src) {
      var s = ctx.createShader(type); ctx.shaderSource(s, src); ctx.compileShader(s);
      if (!ctx.getShaderParameter(s, ctx.COMPILE_STATUS)) throw new Error(ctx.getShaderInfoLog(s));
      return s;
    }
    function prog(fs, names) {
      var p = ctx.createProgram();
      ctx.attachShader(p, sh(ctx.VERTEX_SHADER, VS)); ctx.attachShader(p, sh(ctx.FRAGMENT_SHADER, fs));
      ctx.bindAttribLocation(p, 0, 'a'); ctx.linkProgram(p);
      if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) throw new Error(ctx.getProgramInfoLog(p));
      var u = {}; names.forEach(function (n) { u[n] = ctx.getUniformLocation(p, n); });
      return { p: p, u: u };
    }
    var run, show;
    try {
      run = prog(FS_OPS, ['uOps', 'uBase', 'uFrom', 'uTo', 'uHas', 'uLive', 'uA', 'uB', 'uSize', 'uWater']);
      show = prog(FS_SHOW, ['uTex', 'uSize', 'uPaper']);
    } catch (e) { console.warn('ebru: WebGL', e.message); return null; }
    var buf = ctx.createBuffer(); ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
    ctx.enableVertexAttribArray(0); ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);

    function tex(w, h, internal, type, filter) {
      var t = ctx.createTexture(); ctx.bindTexture(ctx.TEXTURE_2D, t);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, internal, w, h, 0, ctx.RGBA, type, null);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, filter);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, filter);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      return t;
    }
    var ROWS = 16, CAP = 512 * ROWS;
    var opTex = tex(1024, ROWS, ctx.RGBA32F, ctx.FLOAT, ctx.NEAREST);
    var size = [0, 0], targets = [], cur = 0, cacheN = 0, has = false, uploaded = 0, job = null;

    function target() {
      var t = tex(size[0], size[1], ctx.RGBA8, ctx.UNSIGNED_BYTE, ctx.LINEAR), f = ctx.createFramebuffer();
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, f);
      ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, t, 0);
      return { t: t, f: f };
    }
    function resize(w) {
      var h = Math.round(w * H / W);
      if (w === size[0]) return;
      targets.forEach(function (x) { ctx.deleteTexture(x.t); ctx.deleteFramebuffer(x.f); });
      size = [w, h]; cv.width = w; cv.height = h;
      targets = [target(), target(), target()];   /* 0/1: kesin görüntü, 2: önizleme */
      has = false; cacheN = 0; job = null; shown = null;
    }
    function upload() {
      var n = Math.min(ops.length, CAP);
      if (n <= uploaded) return;
      ctx.activeTexture(ctx.TEXTURE0); ctx.bindTexture(ctx.TEXTURE_2D, opTex);
      for (var i = uploaded; i < n;) {
        var row = Math.floor(i / 512), x = i - row * 512, count = Math.min(512 - x, n - i), data = new Float32Array(count * 8);
        for (var k = 0; k < count; k++) data.set(ops[i + k], k * 8);
        ctx.texSubImage2D(ctx.TEXTURE_2D, 0, x * 2, row, count * 2, 1, ctx.RGBA, ctx.FLOAT, data);
        i += count;
      }
      uploaded = n;
    }
    function pass(out, from, to, base, liveOp) {
      ctx.useProgram(run.p);
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, out.f);
      ctx.viewport(0, 0, size[0], size[1]);
      ctx.activeTexture(ctx.TEXTURE0); ctx.bindTexture(ctx.TEXTURE_2D, opTex);
      ctx.activeTexture(ctx.TEXTURE1); ctx.bindTexture(ctx.TEXTURE_2D, (base || opTex));
      ctx.uniform1i(run.u.uOps, 0); ctx.uniform1i(run.u.uBase, 1);
      ctx.uniform1i(run.u.uFrom, from); ctx.uniform1i(run.u.uTo, to);
      ctx.uniform1i(run.u.uHas, base ? 1 : 0); ctx.uniform1i(run.u.uLive, liveOp ? 1 : 0);
      if (liveOp) { ctx.uniform4fv(run.u.uA, liveOp.slice(0, 4)); ctx.uniform4fv(run.u.uB, liveOp.slice(4)); }
      ctx.uniform2f(run.u.uSize, W, H); ctx.uniform3fv(run.u.uWater, hex(WATER));
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    }
    function present(t, paper) {
      ctx.useProgram(show.p);
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
      ctx.viewport(0, 0, size[0], size[1]);
      ctx.activeTexture(ctx.TEXTURE0); ctx.bindTexture(ctx.TEXTURE_2D, t);
      ctx.uniform1i(show.u.uTex, 0); ctx.uniform2f(show.u.uSize, W, H); ctx.uniform1f(show.u.uPaper, paper);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    }
    var shown = null;
    return {
      resize: resize,
      cap: CAP,
      truncate: function (n) { uploaded = Math.min(uploaded, n); job = null; if (cacheN > n) { has = false; cacheN = 0; } },
      /* bir kare çiz; yapılacak iş kaldıysa true */
      frame: function (stroking) {
        upload();
        var n = ops.length;
        /* kesin görüntüyü şeritler halinde hesapla; uzun desenlerde arayüz takılmasın */
        if (!stroking && !live && (!has || cacheN !== n)) {
          if (!job || job.n !== n) job = { n: n, i: 0, total: Math.max(1, Math.min(24, Math.ceil(n * size[0] * size[1] / 9e7))) };
          var next = targets[1 - cur], sh2 = Math.ceil(size[1] / job.total);
          ctx.enable(ctx.SCISSOR_TEST); ctx.scissor(0, job.i * sh2, size[0], sh2);
          pass(next, 0, n, null, null);
          ctx.disable(ctx.SCISSOR_TEST);
          if (++job.i >= job.total) { cur = 1 - cur; cacheN = n; has = true; job = null; }
        }
        if (live || (has && cacheN < n)) {
          pass(targets[2], has ? cacheN : 0, n, has ? targets[cur].t : null, live);
          shown = targets[2].t;
        } else if (has) shown = targets[cur].t;
        if (shown) present(shown, 0);
        return !has || cacheN !== n;
      },
      /* kâğıt görünümünde anlık kopya */
      snapshot: function () {
        upload();
        pass(targets[2], 0, ops.length, null, null);
        present(targets[2].t, 1);
        var c = document.createElement('canvas'); c.width = size[0]; c.height = size[1];
        c.getContext('2d').drawImage(cv, 0, 0);
        present(shown || targets[2].t, 0);
        return c;
      }
    };
  }

  /* ───── yedek: 2D tuval, aynı işlemler çokgenlere ileri uygulanır ───── */
  function init2d() {
    var x = cv.getContext('2d');
    if (!x) { var fresh = cv.cloneNode(false); stage.replaceChild(fresh, cv); cv = fresh; x = cv.getContext('2d'); }
    var shapes = [], done = 0;
    function css3(k) { return 'rgb(' + Math.round(k[0] * 255) + ',' + Math.round(k[1] * 255) + ',' + Math.round(k[2] * 255) + ')'; }
    function move(o, px, py) {
      var d, z;
      if (o[0] === DROP) {
        var dx = px - o[1], dy = py - o[2], f = Math.sqrt(1 + o[3] * o[3] / (dx * dx + dy * dy || 1e-4));
        return [o[1] + dx * f, o[2] + dy * f];
      }
      if (o[0] === TINE) {
        d = -(px - o[1]) * o[5] + (py - o[2]) * o[4];
        d = o[7] > 0 ? Math.abs((((d + o[7] / 2) % o[7]) + o[7]) % o[7] - o[7] / 2) : Math.abs(d);
        z = o[3] * o[6] / (d + o[6]);
        return [px + o[4] * z, py + o[5] * z];
      }
      if (o[0] === SWIRL) {
        var qx = px - o[1], qy = py - o[2], r = Math.hypot(qx, qy), a = o[4] * o[5] / (Math.abs(r - o[3]) + o[5]) / Math.max(r, o[5]);
        return [o[1] + Math.cos(a) * qx - Math.sin(a) * qy, o[2] + Math.sin(a) * qx + Math.cos(a) * qy];
      }
      if (o[0] === PULL) {
        var k = Math.max(0, Math.min(1, ((px - o[1]) * o[4] + (py - o[2]) * o[5]) / (o[4] * o[4] + o[5] * o[5] || 1e-4)));
        d = Math.hypot(px - o[1] - o[4] * k, py - o[2] - o[5] * k);
        z = o[3] * o[3] / (d * d + o[3] * o[3]);
        return [px + o[4] * z * z, py + o[5] * z * z];
      }
      return [px, py];
    }
    function apply(o) {
      if (o[0] === WASH) { shapes = []; return; }
      shapes.forEach(function (s) {
        var p = s.p, out = [], prev = move(o, p[p.length - 2], p[p.length - 1]), ox = p[p.length - 2], oy = p[p.length - 1];
        for (var i = 0; i < p.length; i += 2) {
          var q = move(o, p[i], p[i + 1]);
          if (Math.hypot(q[0] - prev[0], q[1] - prev[1]) > 9 && out.length < 1400) {
            var m = move(o, (p[i] + ox) / 2, (p[i + 1] + oy) / 2); out.push(m[0], m[1]);
          }
          out.push(q[0], q[1]); prev = q; ox = p[i]; oy = p[i + 1];
        }
        s.p = out;
      });
      if (o[0] === DROP) {
        var n = Math.max(20, Math.min(90, Math.round(o[3] * 1.4))), pts = [];
        for (var i = 0; i < n; i++) pts.push(o[1] + o[3] * Math.cos(i / n * 6.2832), o[2] + o[3] * Math.sin(i / n * 6.2832));
        shapes.push({ c: css3(o.slice(4, 7)), p: pts });
      }
    }
    function draw(c, list) {
      c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);
      c.fillStyle = WATER; c.fillRect(0, 0, W, H);
      list.forEach(function (s) {
        c.fillStyle = s.c; c.beginPath(); c.moveTo(s.p[0], s.p[1]);
        for (var i = 2; i < s.p.length; i += 2) c.lineTo(s.p[i], s.p[i + 1]);
        c.fill();
      });
    }
    return {
      resize: function (w) { w = Math.min(w, 960); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); } },
      cap: 2200,
      truncate: function (n) { if (done > n) { shapes = []; done = 0; } },
      frame: function () {
        var until = performance.now() + 24;
        while (done < ops.length && performance.now() < until) apply(ops[done++]);
        var keep = shapes;
        if (live && live[0] === DROP && done === ops.length) {
          shapes = keep.map(function (s) { return { c: s.c, p: s.p }; }); apply(live);
          draw(x, shapes); shapes = keep;
        } else draw(x, shapes);
        return done < ops.length;
      },
      snapshot: function () {
        while (done < ops.length) apply(ops[done++]);
        var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
        draw(c.getContext('2d'), shapes);
        return c;
      }
    };
  }

  /* ───── döngü: yalnız iş varken ve panel görünürken ───── */
  var raf = 0, hold = null, stroking = false, anims = [];
  function visible() { return !document.hidden && stage.getClientRects().length > 0 && stage.getBoundingClientRect().width > 0; }
  function ensure() {
    if (!glr) glr = initGL() || init2d();
    var css = stage.getBoundingClientRect().width;
    glr.resize(Math.round(Math.min(1600, Math.max(720, css * Math.min(window.devicePixelRatio || 1, 2) * 1.25))));
  }
  function kick() { if (!raf && visible()) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    if (!visible()) return;
    var busy = false;
    if (hold) {                                   /* basılı tutulan damla büyür */
      var grow = Math.min(1, (now - hold.t) / 160), extra = Math.min(2.2, Math.max(0, now - hold.t - 250) / 900);
      live = drop(hold.x, hold.y, hold.r * (reduce ? 1 : 1 - Math.pow(1 - grow, 3)) * (1 + extra), color);
      busy = true;
    } else if (anims.length) {                    /* desenler adım adım uygulanır */
      var a = anims[0], o = a.list[a.i];
      if (o[0] === DROP || o[0] === PULL || o[0] === WASH) {
        var per = Math.max(1, Math.ceil(a.list.length / (reduce ? 1 : 70)));
        for (var k = 0; k < per && a.i < a.list.length; k++) {
          var t0 = a.list[a.i][0];
          if (t0 !== DROP && t0 !== PULL && t0 !== WASH) break;
          ops.push(a.list[a.i++]);
        }
      } else {                                    /* geçiş: kaymayı sıfırdan büyüt */
        if (!a.t0) a.t0 = now;
        var dur = Math.min(600, 2400 / a.list.length);
        var q = reduce ? 1 : Math.min(1, (now - a.t0) / dur);
        if (q < 1) {
          var e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          live = o.slice();
          if (o[0] === TINE) live[3] *= e; else if (o[0] === SWIRL) live[4] *= e; else live[1] *= e;
        } else { live = null; ops.push(o); a.i++; a.t0 = 0; }
      }
      if (a.i >= a.list.length) anims.shift();
      busy = true;
    }
    if (glr.frame(stroking || hold || anims.length) || busy || anims.length) kick();
  }

  function flush() {   /* süren animasyonu hemen tamamla */
    anims.forEach(function (a) { while (a.i < a.list.length) ops.push(a.list[a.i++]); });
    anims = []; live = null;
  }
  function begin() {
    flush();
    if (ops.length > glr.cap - 500) {             /* çok uzun oturum: eski geçmişi bırak */
      var cut = 0;
      for (var i = ops.length - 1; i >= 0; i--) if (ops[i][0] === WASH) { cut = i; break; }
      if (!cut) cut = Math.floor(ops.length / 2);
      ops.splice(0, cut); marks = []; glr.truncate(0);
    }
    marks.push(ops.length);
    undoBtn.disabled = false;
  }
  function play(list) {
    ensure(); begin();
    anims.push({ list: list, i: 0, t0: 0 });
    kick();
  }

  /* ───── girişler ───── */
  var ptr = null, start = null, last = null;
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  }
  function down(e) {
    if (ptr !== null || (e.button && e.button > 0)) return;
    e.preventDefault();
    ensure(); begin();
    ptr = e.pointerId; start = last = pos(e);
    try { cv.setPointerCapture(ptr); } catch (err) { /* sessiz */ }
    if (tool === 'drop') hold = { x: start[0], y: start[1], r: +sizeInput.value, t: performance.now() };
    else stroking = tool === 'needle';
    kick();
  }
  function moveTo(e) {
    if (e.pointerId !== ptr) return;
    var p = pos(e);
    if (tool === 'drop') {
      if (hold && Math.hypot(p[0] - hold.x, p[1] - hold.y) > hold.r * 1.5) {   /* sürükleyerek damla serp */
        ops.push(live || drop(hold.x, hold.y, hold.r, color)); live = null;
        hold = { x: p[0], y: p[1], r: +sizeInput.value * 0.7, t: performance.now() };
      }
    } else if (tool === 'needle') {
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 7) { stroke(ops, last[0], last[1], p[0], p[1], 14); last = p; }
    } else {
      var dx = p[0] - start[0], dy = p[1] - start[1], len = Math.hypot(dx, dy);
      live = len > 4 ? tine(start[0], start[1], dx, dy, Math.min(len, 220), 9, 16 + +sizeInput.value) : null;
    }
    kick();
  }
  function up(e) {
    if (e.pointerId !== ptr) return;
    ptr = null;
    if (tool === 'drop' && hold) {
      var held = performance.now() - hold.t, extra = Math.min(2.2, Math.max(0, held - 250) / 900);
      ops.push(drop(hold.x, hold.y, hold.r * (1 + extra), color));
    } else if (live) ops.push(live);
    hold = null; live = null; stroking = false;
    if (marks[marks.length - 1] === ops.length) marks.pop();
    undoBtn.disabled = !marks.length;
    kick();
  }

  /* ───── kontroller ───── */
  function el(tag, cls, parent) { var n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }
  function button(cls, key, parent, fn) {
    var b = el('button', cls, parent); b.type = 'button';
    if (key) b.setAttribute('data-eb', key);
    b.addEventListener('click', fn);
    return b;
  }
  function press(list, on) { list.forEach(function (b) { b.classList.toggle('active', b === on); b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); }

  var tools = panel.querySelector('.ebru-tools');
  var swatches = document.getElementById('ebru-colors');
  var sizeInput = document.getElementById('ebru-size');
  var saveBtn = document.getElementById('ebru-save');
  var clearBtn = document.getElementById('ebru-clear');
  var sizeLabel = sizeInput.parentNode.querySelector('span');
  var hint = panel.querySelector('.arc-how');
  [sizeLabel, saveBtn, clearBtn, hint].forEach(function (n) { if (n) n.removeAttribute('data-i18n'); });
  sizeInput.min = 8; sizeInput.max = 70; sizeInput.value = 32;
  sizeLabel.setAttribute('data-eb', 'size');
  clearBtn.setAttribute('data-eb', 'clear'); saveBtn.setAttribute('data-eb', 'print');
  if (hint) hint.setAttribute('data-eb', 'hint');
  panel.classList.add('eb');

  var toolRow = el('div', 'eb-row eb-toolrow');
  var seg = el('div', 'eb-seg', toolRow);
  var toolBtns = ['drop', 'needle', 'comb'].map(function (m) {
    var b = button('eb-segbtn', m, seg, function () { tool = m; press(toolBtns, b); });
    return b;
  });
  press(toolBtns, toolBtns[0]);

  var palRow = el('div', 'eb-row eb-palrow');
  var palSeg = el('div', 'eb-pals', palRow);
  var palBtns = Object.keys(PALETTES).map(function (k) {
    var b = button('eb-pal', k, palSeg, function () { setPalette(k); press(palBtns, b); });
    return b;
  });
  function setPalette(k) {
    palName = k; color = PALETTES[k][0];
    swatches.textContent = '';
    var list = PALETTES[k].map(function (c, i) {
      var b = button('ebru-color', null, swatches, function () { color = c; press(list, b); tool = 'drop'; press(toolBtns, toolBtns[0]); });
      b.style.setProperty('--paint', c);
      b.setAttribute('aria-label', T('pal') + ' ' + (i + 1));
      return b;
    });
    press(list, list[0]);
  }
  setPalette(palName); press(palBtns, palBtns[0]);

  var patRow = el('div', 'eb-row eb-patrow');
  el('span', 'eb-label', patRow).setAttribute('data-eb', 'patterns');
  var PAT = {
    battal: function () { return [wash()].concat(battal(W, H, PALETTES[palName], Math.random)); },
    gelgit: function () { return gelgit(W, H); },
    tarakli: function () { return tarakli(W, H); },
    bulbul: function () { return bulbul(W, H); },
    lale: function () { return lale(W, H, PALETTES[palName]); }
  };
  Object.keys(PAT).forEach(function (k) { button('eb-pat eb-pat-' + k, k, patRow, function () { play(PAT[k]()); }); });

  var actions = el('div', 'eb-row eb-actions');
  var undoBtn = button('btn btn-ghost sm', 'undo', actions, function () {
    ensure(); flush();
    if (!marks.length) return;
    var n = marks.pop();
    ops.length = n; glr.truncate(n);
    undoBtn.disabled = !marks.length;
    kick();
  });
  undoBtn.disabled = true;
  clearBtn.className = 'btn btn-ghost sm'; actions.appendChild(clearBtn);
  saveBtn.className = 'btn sm eb-print'; actions.appendChild(saveBtn);
  clearBtn.addEventListener('click', function () { ensure(); begin(); ops.push(wash()); kick(); });

  tools.insertBefore(toolRow, tools.firstChild);
  var paint = el('div', 'eb-row eb-paint', tools);
  paint.appendChild(swatches); paint.appendChild(sizeInput.parentNode);
  tools.insertBefore(palRow, null); tools.insertBefore(paint, null); tools.insertBefore(patRow, null); tools.appendChild(actions);

  /* ───── kâğıda alma ───── */
  var sheet = el('div', 'eb-sheet', document.body);   /* body: kartın dönüşümleri fixed konumu bozmasın */ sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
  var card = el('div', 'eb-card', sheet);
  var print = el('figure', 'eb-print-paper', card);
  var img = el('img', '', print);
  var cap = el('figcaption', '', print);
  cap.setAttribute('data-eb', 'caption');
  var sheetRow = el('div', 'eb-sheet-actions', card);
  var sheetArt = null;
  var dl = button('btn sm', 'save', sheetRow, download);
  var back = button('btn btn-ghost sm', 'back', sheetRow, closeSheet);

  function closeSheet() { sheet.hidden = true; sheetArt = null; saveBtn.focus(); kick(); }
  saveBtn.addEventListener('click', function () {
    ensure(); flush();
    sheetArt = glr.snapshot();
    img.src = sheetArt.toDataURL('image/png');
    img.alt = T('sheet');
    sheet.style.setProperty('--ratio', W / H);
    sheet.hidden = false;
    dl.focus({ preventScroll: true });
    kick();
  });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
    else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === dl ? back : dl).focus(); }
  });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });

  function download() {
    if (!sheetArt) return;
    var m = Math.round(sheetArt.width * 0.045), foot = Math.round(sheetArt.width * 0.085);
    var off = document.createElement('canvas');
    off.width = sheetArt.width + m * 2; off.height = sheetArt.height + m * 2 + foot;
    var c = off.getContext('2d');
    c.fillStyle = '#f5ecd8'; c.fillRect(0, 0, off.width, off.height);
    c.drawImage(sheetArt, m, m);
    c.fillStyle = '#5a2436'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '600 ' + Math.round(foot * 0.55) + 'px "Caveat", cursive';
    c.fillText(T('caption'), off.width / 2, sheetArt.height + m * 1.5 + foot / 2);
    off.toBlob(function (blob) {
      if (!blob) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ebru-untukmu.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      if (window.istToast) window.istToast(T('saved'));
    }, 'image/png');
  }

  function labels() {
    [].concat([].slice.call(panel.querySelectorAll('[data-eb]')), [].slice.call(sheet.querySelectorAll('[data-eb]'))).forEach(function (n) { n.textContent = T(n.getAttribute('data-eb')); });
    cv.setAttribute('aria-label', T('canvas'));
    sheet.setAttribute('aria-label', T('sheet'));
    [].forEach.call(swatches.children, function (b, i) { b.setAttribute('aria-label', T('pal') + ' ' + (i + 1)); });
  }
  labels();
  document.addEventListener('langchange', labels);

  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', moveTo);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  stage.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  stage.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }, true);
  stage.addEventListener('webglcontextrestored', function () { glr = null; if (visible()) { ensure(); kick(); } }, true);

  /* panel sekmeyle açılınca (boyut 0 → dolu) kur ve çiz */
  function wake() { if (visible()) { ensure(); kick(); } }
  if (window.ResizeObserver) new ResizeObserver(wake).observe(stage);
  else { window.addEventListener('resize', wake); document.addEventListener('click', function () { setTimeout(wake, 50); }); }
  document.addEventListener('visibilitychange', wake);
})();
