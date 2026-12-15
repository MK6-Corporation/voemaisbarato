/* =========================================================
   Voe Mais Barato · Pacotes 2027
   Configuração (Pixel e WhatsApp) fica em assets/js/config.js
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.VMB || {};
  var PIXEL_ID = CFG.PIXEL_ID || '';
  var WHATSAPP = String(CFG.WHATSAPP || '').replace(/\D/g, '');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  var PACOTES = {
    turquia:   { nome: 'Istambul + Capadócia',    datas: '10 a 19/05/2027', pessoas: '1 pessoa',  saida: 'Guarulhos (SP)',  valor: 26570 },
    chile:     { nome: 'Santiago + Valle Nevado', datas: '17 a 24/07/2027', pessoas: '2 pessoas', saida: 'Rio Branco (AC)', valor: 25930 },
    bariloche: { nome: 'Bariloche',               datas: '17 a 24/07/2027', pessoas: '2 pessoas', saida: 'Rio Branco (AC)', valor: 29236 },
    outro:     { nome: 'Outro destino' }
  };

  document.documentElement.classList.remove('no-js');
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = Math.max(new Date().getFullYear(), 2026);

  /* ---------------- Meta Pixel helper ---------------- */
  function track(event, params, opts) {
    if (!PIXEL_ID || typeof window.fbq !== 'function') return;
    window.fbq('track', event, params || {}, opts || {});
  }

  /* ---------------- WhatsApp links ---------------- */
  function waUrl(text) {
    return 'https://wa.me/' + WHATSAPP + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  var defaultMsg = 'Olá, Voe Mais Barato! Vi o site e quero saber mais sobre os pacotes 2027.';
  document.querySelectorAll('[data-wa-link]').forEach(function (a) {
    a.href = waUrl(defaultMsg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', function () {
      track('Contact', { content_name: 'WhatsApp direto', content_category: 'Pacotes 2027' });
    });
  });

  /* ---------------- UTMs ---------------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
  var params = new URLSearchParams(location.search);
  var utms = {};
  try { utms = JSON.parse(sessionStorage.getItem('vmb_utms') || '{}'); } catch (e) {}
  UTM_KEYS.forEach(function (k) { if (params.get(k)) utms[k] = params.get(k); });
  try { sessionStorage.setItem('vmb_utms', JSON.stringify(utms)); } catch (e) {}

  /* ---------------- Header ---------------- */
  var header = document.getElementById('header');
  var lastY = 0;
  function onScrollHeader() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    header.classList.toggle('is-hidden', y > 600 && y > lastY + 4);
    if (y < lastY - 4 || y < 600) header.classList.remove('is-hidden');
    lastY = y;
  }

  /* ---------------- Reveal on scroll ---------------- */
  document.querySelectorAll('[data-reveal-stagger]').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', i); });
  });
  var revealEls = document.querySelectorAll('[data-reveal], [data-reveal-stagger], .route');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- Count-up de preços ---------------- */
  function fmt(n, dec) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (reduceMotion) { el.textContent = fmt(target, dec); return; }
    var start = performance.now(), dur = 1600;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(target * eased, dec);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = fmt(target, dec);
    })(start);
  }

  /* ---------------- ViewContent por pacote + count-up ---------------- */
  var seenOffer = {};
  if ('IntersectionObserver' in window) {
    var offerIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target, name = t.getAttribute('data-name');
        var num = t.querySelector('[data-count]');
        if (num) countUp(num);
        if (!seenOffer[name]) {
          seenOffer[name] = true;
          track('ViewContent', {
            content_name: name,
            content_category: 'Pacote de viagem',
            value: parseFloat(t.getAttribute('data-value')),
            currency: 'BRL'
          });
        }
        offerIO.unobserve(t);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-offer]').forEach(function (el) { offerIO.observe(el); });
  }

  /* ---------------- Parallax (cenas + hero) ---------------- */
  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-parallax-scene]'));
  var heroGlow = document.querySelector('.hero-glow');
  var ticking = false;
  function parallax() {
    var vh = window.innerHeight;
    scenes.forEach(function (sc) {
      var r = sc.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var prog = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      sc.querySelectorAll('[data-depth]').forEach(function (layer) {
        var d = parseFloat(layer.getAttribute('data-depth'));
        layer.style.transform = 'translate3d(0,' + (prog * d * 120).toFixed(2) + 'px,0)';
      });
    });
    ticking = false;
  }
  function onScroll() {
    onScrollHeader();
    if (!reduceMotion && !ticking) { ticking = true; requestAnimationFrame(parallax); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // brilho do hero segue o mouse
  var hero = document.querySelector('.hero');
  if (hero && heroGlow && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      heroGlow.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      heroGlow.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }
  if (reduceMotion) {
    var routeSvg = document.querySelector('.hero-route');
    if (routeSvg && routeSvg.pauseAnimations) routeSvg.pauseAnimations();
  }

  /* ---------------- Tilt nos bilhetes ---------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.animation = 'none';
        el.style.opacity = 1;
        el.style.transform = 'perspective(800px) rotate(var(--r)) rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 14) + 'deg) translateY(-6px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
        el.style.transform = 'rotate(var(--r))';
        setTimeout(function () { el.style.transition = ''; }, 600);
      });
    });

    /* Botões magnéticos */
    document.querySelectorAll('[data-magnetic]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + x * 0.18 + 'px,' + y * 0.28 + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------------- Clona as ilustrações para os portões ---------------- */
  document.querySelectorAll('[data-scene-from]').forEach(function (box) {
    var src = document.querySelector(box.getAttribute('data-scene-from'));
    if (!src) return;
    var svg = src.cloneNode(true);
    svg.removeAttribute('role'); svg.removeAttribute('aria-label');
    svg.querySelectorAll('[data-depth]').forEach(function (g) { g.removeAttribute('data-depth'); });
    box.appendChild(svg);
    if (src.closest('[data-snow]')) box.setAttribute('data-snow', '');
  });

  /* ---------------- Neve (canvas leve, só quando visível) ---------------- */
  if (!reduceMotion) {
    document.querySelectorAll('[data-snow]').forEach(function (scene) {
      var c = document.createElement('canvas');
      c.setAttribute('aria-hidden', 'true');
      scene.insertBefore(c, scene.querySelector('.scene-badge') || null);
      var ctx = c.getContext('2d'), flakes = [], w = 0, h = 0, running = false, dpr = Math.min(window.devicePixelRatio || 1, 2);
      function size() {
        w = scene.clientWidth; h = scene.clientHeight;
        c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function make(n) {
        flakes = [];
        for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .6, s: Math.random() * .6 + .3, o: Math.random() * Math.PI * 2, a: Math.random() * .5 + .4 });
      }
      function frame() {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.y += f.s; f.o += .01; f.x += Math.sin(f.o) * .35;
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
          ctx.globalAlpha = f.a;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
        }
        requestAnimationFrame(frame);
      }
      size(); make(Math.round(w * h / 2600));
      var reflow = function () { size(); make(Math.round(w * h / 2600)); };
      if ('ResizeObserver' in window) new ResizeObserver(reflow).observe(scene);
      else window.addEventListener('resize', reflow);
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; requestAnimationFrame(frame); }
        else if (!vis) running = false;
      }).observe(scene);
    });
  }


  /* =========================================================
     GLOBO 3D + PAINEL DE EMBARQUE (hero)
     Contornos: Natural Earth via world-atlas (domínio público)
     ========================================================= */
  (function globeHero() {
    var root = document.getElementById('heroGlobe');
    var canvas = document.getElementById('globe');
    if (!root || !canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var LAND = [[-58.5,125,[]],[-57.0,130,[]],[-55.5,135,[]],[-54.0,141,[42,1,44,1]],[-52.5,146,[43,2]],[-51.0,151,[45,2]],[-49.5,155,[46,3]],[-48.0,160,[47,4]],[-46.5,165,[48,4,160,1]],[-45.0,169,[51,3,163,2]],[-43.5,174,[52,4,158,1,169,2]],[-42.0,178,[54,3,161,2,174,2]],[-40.5,182,[54,6,180,1]],[-39.0,186,[56,5,183,2]],[-37.5,190,[57,8,169,6,189,1]],[-36.0,194,[58,9,171,1,173,5,191,1]],[-34.5,197,[60,7,68,1,162,2,174,8]],[-33.0,201,[61,11,111,6,166,4,176,10]],[-31.5,204,[62,11,113,6,168,21]],[-30.0,207,[63,12,114,8,170,22]],[-28.5,210,[64,13,115,9,172,23]],[-27.0,213,[65,13,116,10,174,24]],[-25.5,216,[66,13,117,11,177,23]],[-24.0,219,[67,15,119,13,137,2,179,23]],[-22.5,221,[68,17,120,13,138,2,181,23]],[-21.0,224,[69,18,121,13,140,3,185,20,216,1]],[-19.5,226,[69,20,121,15,141,3,189,17]],[-18.0,228,[70,19,122,16,142,4,192,15,227,1]],[-16.5,230,[0,1,69,22,123,18,144,3,194,11,206,2,222,1]],[-15.0,231,[68,23,124,18,146,2,196,7,207,2]],[-13.5,233,[5,1,68,24,125,18,148,1,201,4,209,1]],[-12.0,234,[67,26,126,18,149,1,204,1,210,1]],[-10.5,235,[27,1,67,27,127,18,197,2,216,1,223,1]],[-9.0,237,[67,29,127,18,201,1,212,1,216,1,219,1,224,1]],[-7.5,237,[67,29,127,18,189,4,205,1,210,6]],[-6.0,238,[66,30,128,18,190,1,201,1,208,1,211,6,218,1]],[-4.5,239,[66,29,128,18,188,2,199,1,210,7,221,1]],[-3.0,239,[67,27,127,20,187,3,191,1,193,4,199,2,205,2,208,6]],[-1.5,239,[66,24,126,22,187,2,193,4,199,2,207,2,211,1]],[0.0,240,[59,1,67,19,87,1,127,22,187,3,193,6,200,1,207,1]],[1.5,239,[68,19,126,24,184,1,186,2,192,7]],[3.0,239,[68,18,127,24,185,1,187,2,194,4]],[4.5,239,[69,17,124,1,126,26,184,1,187,2,196,3]],[6.0,238,[68,14,83,1,113,7,123,29,182,1,186,1,196,2,199,1,202,1]],[7.5,237,[68,12,111,41,171,2,184,1,199,1,201,1]],[9.0,237,[64,1,66,2,69,10,110,42,169,2,184,1,196,1,201,1]],[10.5,235,[62,2,69,6,76,1,108,44,168,2,182,1,186,2,198,2]],[12.0,234,[61,2,107,39,150,1,166,3,181,1,184,5,195,1]],[13.5,233,[59,4,106,38,145,2,165,4,181,7,195,1]],[15.0,231,[57,6,105,37,144,4,163,4,179,7,193,1]],[16.5,230,[52,7,105,36,143,6,162,6,176,1,178,6,192,2]],[18.0,228,[50,9,65,1,72,1,104,35,141,9,161,6,174,8,191,1]],[19.5,226,[48,5,56,3,68,2,103,34,139,11,159,8,172,8,182,1]],[21.0,224,[47,5,56,2,64,2,102,34,137,12,156,1,158,9,170,9]],[22.5,221,[46,5,59,1,61,1,101,32,135,13,154,27]],[24.0,219,[45,6,100,32,133,12,151,31,183,1]],[25.5,216,[41,1,43,7,62,1,100,29,131,8,144,36]],[27.0,213,[40,1,42,7,58,2,99,28,128,8,139,1,141,37]],[28.5,210,[39,10,57,2,99,35,135,41]],[30.0,207,[37,1,39,14,55,2,98,34,133,41]],[31.5,204,[36,1,38,18,97,14,114,4,120,1,122,50,176,1]],[33.0,201,[36,21,96,12,121,48,174,1]],[34.5,197,[33,24,95,10,119,46,171,3]],[36.0,194,[32,25,97,6,112,1,117,45,166,1,171,2]],[37.5,190,[31,25,91,4,102,2,107,1,110,12,124,34,159,1,162,2,169,1]],[39.0,186,[30,25,89,4,104,2,107,12,121,33,158,2,166,1]],[40.5,182,[29,25,87,5,96,1,99,5,106,11,118,39,162,1]],[42.0,178,[28,27,85,6,95,2,99,4,106,1,110,3,115,39]],[43.5,174,[27,27,83,3,87,2,90,1,93,1,96,5,107,3,112,41,156,2]],[45.0,169,[27,29,84,15,101,6,109,40]],[46.5,165,[26,27,54,1,82,15,98,1,100,6,107,39]],[48.0,160,[25,24,50,1,54,3,78,65]],[49.5,155,[23,1,25,24,53,2,77,61,139,1]],[51.0,151,[23,28,52,1,74,2,77,58]],[52.5,146,[21,19,42,9,69,2,72,2,75,57,137,1]],[54.0,141,[20,19,40,9,67,2,70,1,74,52,132,2]],[55.5,135,[7,1,19,17,39,6,66,1,71,2,76,43,126,3]],[57.0,130,[8,1,17,16,38,5,63,2,70,1,73,43,122,2]],[58.5,125,[8,2,15,16,36,3,40,1,61,1,65,1,67,2,71,41,118,1]],[60.0,120,[6,5,13,16,35,2,62,5,71,41,114,2]],[61.5,114,[5,23,33,2,42,2,59,4,64,43,108,4]],[63.0,108,[5,22,29,1,33,1,39,3,57,3,61,47]],[64.5,103,[2,1,6,23,30,3,37,4,46,2,55,3,59,3,63,40]],[66.0,97,[3,50,58,2]],[67.5,91,[2,48,56,2,64,1]],[69.0,86,[0,48,52,5,59,1,61,1]],[70.5,80,[5,2,16,2,19,1,21,4,28,7,46,1,55,21]],[72.0,74,[12,4,17,1,19,3,26,7,48,1,54,10,66,1]],[73.5,68,[11,2,14,3,19,1,24,7,50,7,58,1,61,1]],[75.0,62,[12,1,16,2,22,6,41,1,46,5,55,1]],[76.5,56,[9,1,11,1,14,2,18,7,44,2]],[78.0,49,[9,1,11,1,13,9,27,1]],[79.5,43,[11,2,14,6,23,2,33,1]],[81.0,37,[9,9,25,1]]];
    var D2R = Math.PI / 180;
    var TOUR_MS = 7000;
    root.style.setProperty('--tour', TOUR_MS + 'ms');

    var DESTS = [
      { from: { n: 'GRU', lat: -23.43, lon: -46.47 }, to: { n: 'IST', lat: 41.27, lon: 28.75 }, extra: { n: 'Capadócia', lat: 38.64, lon: 34.83 },
        board: { dest: 'ISTAMBUL+CAPAD.', from: 'GRU', date: '10 MAI 27', pax: '1', price: 'R$ 2.657' }, href: '#pacote-turquia', sr: 'Istambul e Capadócia, saída de Guarulhos em 10 de maio de 2027, 1 pessoa, a partir de 10 vezes de R$ 2.657' },
      { from: { n: 'RBR', lat: -9.87, lon: -67.9 }, to: { n: 'SCL', lat: -33.39, lon: -70.79 }, extra: { n: 'Valle Nevado', lat: -33.35, lon: -70.25 },
        board: { dest: 'SANTIAGO', from: 'RBR', date: '17 JUL 27', pax: '2', price: 'R$ 2.593' }, href: '#pacote-chile', camOff: -30, sr: 'Santiago e Valle Nevado, saída de Rio Branco em 17 de julho de 2027, 2 pessoas, a partir de 10 vezes de R$ 2.593' },
      { from: { n: 'RBR', lat: -9.87, lon: -67.9 }, to: { n: 'BRC', lat: -41.15, lon: -71.16 }, extra: null,
        board: { dest: 'BARILOCHE', from: 'RBR', date: '17 JUL 27', pax: '2', price: 'R$ 2.923,60' }, href: '#pacote-bariloche', camOff: -30, sr: 'Bariloche, saída de Rio Branco em 17 de julho de 2027, 2 pessoas, a partir de 10 vezes de R$ 2.923,60' }
    ];

    function vec(lat, lon) {
      var a = lat * D2R, b = lon * D2R, c = Math.cos(a);
      return [c * Math.cos(b), c * Math.sin(b), Math.sin(a)];
    }
    // pontos de terra
    var pts = [];
    LAND.forEach(function (row) {
      var lat = row[0], cnt = row[1], runs = row[2], ls = 360 / cnt;
      for (var i = 0; i < runs.length; i += 2)
        for (var k = runs[i]; k < runs[i] + runs[i + 1]; k++) pts.push(vec(lat, -180 + k * ls));
    });
    var N = pts.length;
    var P = new Float32Array(N * 3);
    pts.forEach(function (v, i) { P[i * 3] = v[0]; P[i * 3 + 1] = v[1]; P[i * 3 + 2] = v[2]; });

    // arcos (great circle com altitude)
    function buildArc(d) {
      var a = vec(d.from.lat, d.from.lon), b = vec(d.to.lat, d.to.lon);
      var dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      var w = Math.acos(Math.max(-1, Math.min(1, dot))), sw = Math.sin(w), out = [], S = 90;
      var hmax = 0.05 + w * 0.12;
      for (var i = 0; i <= S; i++) {
        var t = i / S, k1 = Math.sin((1 - t) * w) / sw, k2 = Math.sin(t * w) / sw, h = 1 + hmax * Math.sin(Math.PI * t);
        out.push([(a[0] * k1 + b[0] * k2) * h, (a[1] * k1 + b[1] * k2) * h, (a[2] * k1 + b[2] * k2) * h]);
      }
      // centro da câmera: ponto médio, um pouco "acima"
      var m = out[S >> 1], len = Math.hypot(m[0], m[1], m[2]);
      d.cLat = Math.asin(m[2] / len) / D2R + (d.camOff || -16);
      d.cLon = Math.atan2(m[1], m[0]) / D2R;
      d.arc = out;
      return d;
    }
    DESTS.forEach(buildArc);

    // câmera
    var cam = { lat: 5, lon: -40 }, target = { lat: DESTS[0].cLat, lon: DESTS[0].cLon };
    var idx = 0, tStart = performance.now(), arcStart = performance.now();
    var paused = false, resumeAt = 0, visible = true, dragging = false;
    var W = 0, H = 0, R = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height; R = Math.min(W, H) * 0.4;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var cl, sl, cp, sp;
    function setView() {
      cl = Math.cos(cam.lon * D2R); sl = Math.sin(cam.lon * D2R);
      cp = Math.cos(cam.lat * D2R); sp = Math.sin(cam.lat * D2R);
    }
    // retorna [sx, sy, depth, raio2d]
    function proj(x, y, z) {
      var x1 = x * cl + y * sl, y1 = -x * sl + y * cl;
      var depth = x1 * cp + z * sp, up = -x1 * sp + z * cp;
      return [W / 2 + R * y1, H / 2 - R * up, depth, y1 * y1 + up * up];
    }

    function wrap(d) { while (d > 180) d -= 360; while (d < -180) d += 360; return d; }

    function drawPlane(x, y, ang, s) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(17, 0); ctx.bezierCurveTo(17, -1.6, 14.8, -2.3, 13, -2.3); ctx.lineTo(5, -2.3); ctx.lineTo(-1.5, -13); ctx.lineTo(-5.5, -13);
      ctx.lineTo(-2, -2.3); ctx.lineTo(-10.2, -2.3); ctx.lineTo(-13.3, -7); ctx.lineTo(-16.7, -7); ctx.lineTo(-14.9, 0); ctx.lineTo(-16.7, 7);
      ctx.lineTo(-13.3, 7); ctx.lineTo(-10.2, 2.3); ctx.lineTo(-2, 2.3); ctx.lineTo(-5.5, 13); ctx.lineTo(-1.5, 13); ctx.lineTo(5, 2.3);
      ctx.lineTo(13, 2.3); ctx.bezierCurveTo(14.8, 2.3, 17, 1.6, 17, 0); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(235,94,31,.9)'; ctx.shadowBlur = 12; ctx.fill();
      ctx.restore();
    }

    function marker(lat, lon, label, now, strong, below) {
      var v = vec(lat, lon), p = proj(v[0], v[1], v[2]);
      if (p[2] < 0.05) return;
      var a = Math.min(1, p[2] * 2);
      var pulse = (now / 1600) % 1;
      ctx.globalAlpha = a * (1 - pulse);
      ctx.beginPath(); ctx.arc(p[0], p[1], 4 + pulse * 16, 0, 6.283);
      ctx.strokeStyle = '#EB5E1F'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(p[0], p[1], strong ? 4.5 : 3.2, 0, 6.283); ctx.fillStyle = strong ? '#EB5E1F' : '#F4F1EA'; ctx.fill();
      ctx.font = '600 ' + (strong ? 13 : 11) + 'px Sora, sans-serif';
      ctx.fillStyle = 'rgba(244,241,234,' + (0.92 * a) + ')';
      ctx.fillText(label, p[0] + 9, p[1] + (below ? 16 : -8));
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(frame);

      // tour automático
      if (!reduceMotion && !dragging) {
        if (paused && now > resumeAt) { paused = false; root.classList.remove('paused'); go((idx + 1) % DESTS.length, true); }
        else if (!paused && now - tStart > TOUR_MS) go((idx + 1) % DESTS.length, true);
      }
      if (!dragging) {
        var k = reduceMotion ? 1 : 0.045;
        cam.lat += (target.lat - cam.lat) * k;
        cam.lon += wrap(target.lon - cam.lon) * k;
        if (!paused && !reduceMotion) cam.lon += Math.sin(now / 2400) * 0.01;
      }
      cam.lon = wrap(cam.lon);
      setView();

      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2;

      // oceano
      var g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#2A3B66'); g.addColorStop(0.65, '#16213D'); g.addColorStop(1, '#0D1529');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fillStyle = g; ctx.fill();
      // atmosfera
      var at = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.18);
      at.addColorStop(0, 'rgba(235,94,31,.0)'); at.addColorStop(0.35, 'rgba(255,140,90,.28)'); at.addColorStop(1, 'rgba(235,94,31,0)');
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, 6.283); ctx.fillStyle = at; ctx.fill();

      // pontos de terra
      var ds = Math.max(1, R / 210);
      for (var i = 0; i < N; i++) {
        var p = proj(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
        if (p[2] <= 0) continue;
        ctx.globalAlpha = 0.18 + p[2] * 0.82;
        ctx.fillStyle = p[2] > 0.25 ? '#F4F1EA' : '#9AA6C4';
        ctx.fillRect(p[0] - ds * 0.75, p[1] - ds * 0.75, ds * 1.5, ds * 1.5);
      }
      ctx.globalAlpha = 1;

      // borda
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.strokeStyle = 'rgba(244,241,234,.12)'; ctx.lineWidth = 1; ctx.stroke();

      // outros destinos, apagados
      DESTS.forEach(function (d, j) { if (j !== idx) marker(d.to.lat, d.to.lon, '', now, false); });

      // arco ativo
      var d = DESTS[idx], arc = d.arc, S = arc.length - 1;
      var prog = reduceMotion ? 1 : Math.min(1, (now - arcStart) / 2600);
      prog = 1 - Math.pow(1 - prog, 3);
      var last = Math.max(1, Math.floor(prog * S)), pr = [], hidden = [];
      for (var s = 0; s <= last; s++) {
        var q = proj(arc[s][0], arc[s][1], arc[s][2]);
        pr.push(q); hidden.push(q[2] < 0 && q[3] < R * R / (R * R) * 1);
      }
      ctx.lineCap = 'round';
      for (var s2 = 1; s2 < pr.length; s2++) {
        if (hidden[s2] || hidden[s2 - 1]) continue;
        ctx.beginPath(); ctx.moveTo(pr[s2 - 1][0], pr[s2 - 1][1]); ctx.lineTo(pr[s2][0], pr[s2][1]);
        ctx.strokeStyle = 'rgba(235,94,31,' + (0.35 + 0.65 * s2 / pr.length) + ')';
        ctx.lineWidth = 2.4; ctx.stroke();
      }
      // trilha pontilhada do arco completo (fantasma)
      ctx.setLineDash([2, 6]); ctx.beginPath();
      for (var s3 = last; s3 <= S; s3++) {
        var q3 = proj(arc[s3][0], arc[s3][1], arc[s3][2]);
        if (q3[2] < 0 && q3[3] < 1) continue;
        if (s3 === last) ctx.moveTo(q3[0], q3[1]); else ctx.lineTo(q3[0], q3[1]);
      }
      ctx.strokeStyle = 'rgba(244,241,234,.35)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);

      marker(d.from.lat, d.from.lon, d.from.n, now, false);
      if (d.extra) marker(d.extra.lat, d.extra.lon, d.extra.n, now, false, true);
      marker(d.to.lat, d.to.lon, d.to.n, now, true);

      // avião
      var head = pr[pr.length - 1], prev = pr[Math.max(0, pr.length - 3)];
      if (!hidden[hidden.length - 1]) {
        var ang = Math.atan2(head[1] - prev[1], head[0] - prev[0]);
        drawPlane(head[0], head[1], ang, Math.max(0.55, R / 320));
      }
    }
    var raf = 0;
    function start() { if (!raf) raf = requestAnimationFrame(frame); }

    /* ---- painel split-flap ---- */
    var CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+$.,';
    var flaps = {};
    root.querySelectorAll('[data-flap]').forEach(function (el) {
      var len = +el.getAttribute('data-len'), cells = [];
      for (var i = 0; i < len; i++) { var b = document.createElement('b'); b.textContent = ' '; el.appendChild(b); cells.push(b); }
      flaps[el.getAttribute('data-flap')] = cells;
    });
    function setFlap(name, text) {
      var cells = flaps[name]; if (!cells) return;
      var str = (text.toUpperCase() + ' '.repeat(cells.length)).slice(0, cells.length);
      cells.forEach(function (b, i) {
        var targetCh = str[i];
        clearInterval(b._t);
        if (reduceMotion) { b.textContent = targetCh; return; }
        var steps = 4 + i + Math.floor(Math.random() * 5), n = 0;
        if (b.textContent === targetCh && Math.random() < 0.5) return;
        b._t = setInterval(function () {
          n++;
          b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
          b.textContent = n >= steps ? targetCh : CHARS[Math.floor(Math.random() * CHARS.length)];
          if (n >= steps) clearInterval(b._t);
        }, 55);
      });
    }

    var tabs = root.querySelectorAll('[data-dest]');
    var cta = document.getElementById('boardCta'), sr = document.getElementById('boardSr');
    function go(i, auto) {
      idx = i; tStart = performance.now(); arcStart = performance.now();
      target.lat = DESTS[i].cLat; target.lon = DESTS[i].cLon;
      var b = DESTS[i].board;
      setFlap('dest', b.dest); setFlap('from', b.from); setFlap('date', b.date); setFlap('pax', b.pax); setFlap('price', b.price);
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', j === i ? 'true' : 'false');
        var bar = t.querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      cta.setAttribute('data-summary', ['turquia', 'chile', 'bariloche'][i]);
      if (!auto) sr.textContent = DESTS[i].sr;
    }
    tabs.forEach(function (t, j) {
      t.addEventListener('click', function () {
        paused = true; resumeAt = performance.now() + 14000; root.classList.add('paused');
        go(j, false);
      });
    });

    /* ---- arrastar ---- */
    var last = null;
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; last = [e.clientX, e.clientY]; root.classList.add('dragged', 'paused'); paused = true;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
      var f = 90 / R;
      cam.lon = wrap(cam.lon - dx * f); cam.lat = Math.max(-70, Math.min(70, cam.lat + dy * f));
      target.lat = cam.lat; target.lon = cam.lon;
    });
    function endDrag() { if (!dragging) return; dragging = false; resumeAt = performance.now() + 6000; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    resize();
    window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(canvas);
    }
    go(0, true);
    start();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {});
  })();


  /* ---------------- Quem já voou com a gente (Instagram + prints) ---------------- */
  (function social() {
    var rail = document.getElementById('socialRail'), track = document.getElementById('socialTrack');
    var empty = document.getElementById('socialEmpty');
    if (!rail || !track) return;
    var posts = (CFG.INSTAGRAM_POSTS || []).filter(Boolean);
    var fbs = (CFG.FEEDBACKS || []).filter(function (f) { return f && (f.img || typeof f === 'string'); });
    var deps = (CFG.DEPOIMENTOS || []).filter(function (d) { return d && d.texto; });
    if (!posts.length && !fbs.length && !deps.length) return; // sem conteúdo: mantém o cartão "siga no Instagram"
    if (empty) empty.hidden = true;
    rail.hidden = false;

    // intercala posts e prints
    var items = deps.map(function (d) { return { t: 'dp', v: d }; }), i = 0, j = 0;
    while (i < posts.length || j < fbs.length) {
      if (i < posts.length) items.push({ t: 'ig', v: posts[i++] });
      if (j < fbs.length) items.push({ t: 'fb', v: fbs[j++] });
    }
    items.forEach(function (it, n) {
      var el;
      if (it.t === 'dp') {
        var d = it.v, f0 = (d.fotos || [])[0], f1 = (d.fotos || [])[1];
        el = document.createElement('article'); el.className = 'dp-card';
        var esc = function (t) { var x = document.createElement('span'); x.textContent = t || ''; return x.innerHTML; };
        el.innerHTML =
          '<div class="dp-photos">' +
            (f0 ? '<img class="dp-main" src="' + f0 + '" alt="' + esc(d.nomes) + ' em viagem com a Voe Mais Barato" loading="lazy">' : '') +
            (f1 ? '<button type="button" class="dp-inset" aria-label="Trocar foto"><img src="' + f1 + '" alt="" loading="lazy"></button>' : '') +
            '<span class="dp-tag">' + (d.equipe ? 'Da nossa equipe' : 'Viagem real') + '</span>' +
            '<span class="dp-ph" aria-hidden="true">' + esc((d.codigo || '').split('✈').pop().split('·')[0].trim()) + '</span>' +
          '</div>' +
          '<div class="dp-body">' +
            (d.codigo ? '<span class="dp-code">' + esc(d.codigo) + '</span>' : '') +
            '<blockquote>' + esc(d.texto) + '</blockquote>' +
            '<p class="dp-name">' + esc(d.nomes) + '</p>' +
            (d.rota ? '<p class="dp-route">' + esc(d.rota) + '</p>' : '') +
          '</div>';
        var ins = el.querySelector('.dp-inset'), mainImg = el.querySelector('.dp-main');
        if (!mainImg) el.classList.add('no-photo');
        else mainImg.addEventListener('error', function () {
          var si = ins && ins.querySelector('img');
          if (si && si.naturalWidth) { mainImg.src = si.src; ins.remove(); ins = null; }
          else { el.classList.add('no-photo'); mainImg.remove(); if (ins) { ins.remove(); ins = null; } }
        });
        if (ins) ins.querySelector('img').addEventListener('error', function () { if (ins) { ins.remove(); ins = null; } });
        if (ins) ins.addEventListener('click', function (ev) {
          ev.stopPropagation(); if (!mainImg || !mainImg.isConnected) return;
          var m = el.querySelector('.dp-main'), si = ins.querySelector('img'), tmp = m.src;
          el.classList.add('swap'); setTimeout(function () { m.src = si.src; si.src = tmp; el.classList.remove('swap'); }, 220);
        });
      } else if (it.t === 'ig') {
        var url = String(it.v).split('?')[0];
        el = document.createElement('div'); el.className = 'ig-card';
        el.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="' + url + '?utm_source=ig_embed" data-instgrm-version="14">' +
          '<a class="ig-loading" href="' + url + '" target="_blank" rel="noopener">Carregando publicação…</a></blockquote>';
      } else {
        var f = typeof it.v === 'string' ? { img: it.v } : it.v;
        el = document.createElement('figure'); el.className = 'fb-card';
        el.style.setProperty('--rot', (n % 2 ? 1.5 : -1.5) + 'deg');
        var img = document.createElement('img'); img.src = f.img; img.loading = 'lazy'; img.alt = 'Feedback de cliente da Voe Mais Barato' + (f.texto ? ': ' + f.texto : '');
        el.appendChild(img);
        if (f.texto) { var fc = document.createElement('figcaption'); fc.textContent = f.texto; el.appendChild(fc); }
      }
      el.style.setProperty('--i', n);
      track.appendChild(el);
    });

    // carrega o embed oficial do Instagram só quando a seção se aproxima
    var loaded = false;
    function loadEmbeds() {
      if (loaded || !posts.length) return; loaded = true;
      if (window.instgrm) return window.instgrm.Embeds.process();
      var sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.instagram.com/embed.js';
      sc.onload = function () { if (window.instgrm) window.instgrm.Embeds.process(); };
      document.body.appendChild(sc);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, ob) {
        if (en[0].isIntersecting) { rail.classList.add('is-in'); loadEmbeds(); ob.disconnect(); }
      }, { rootMargin: '300px 0px' }).observe(rail);
    } else { rail.classList.add('is-in'); loadEmbeds(); }

    // setas, barra de progresso e arrastar com o mouse
    var bar = document.getElementById('railBar');
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      var vis = track.clientWidth / track.scrollWidth;
      bar.style.width = Math.max(12, vis * 100) + '%';
      bar.style.transform = 'translateX(' + (max > 0 ? track.scrollLeft / max * (100 / Math.max(vis, .12) - 100) : 0) + '%)';
      rail.querySelector('.social-ctrl').style.visibility = max > 4 ? 'visible' : 'hidden';
    }
    track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); setTimeout(upd, 300);
    rail.querySelectorAll('[data-rail]').forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: +b.getAttribute('data-rail') * Math.min(track.clientWidth * .8, 720), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    });
    if (finePointer) {
      var down = false, sx = 0, sl = 0, moved = false;
      track.addEventListener('pointerdown', function (e) { if (e.target.closest('iframe')) return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 4) { moved = true; track.classList.add('dragging'); }
        track.scrollLeft = sl - (e.clientX - sx);
      });
      window.addEventListener('pointerup', function () { down = false; track.classList.remove('dragging'); });
      track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
  })();


  /* ---------------- Nossa agência: mosaico + lightbox ---------------- */
  (function agency() {
    var grid = document.getElementById('agGrid'), lb = document.getElementById('lightbox');
    if (!grid || !lb) return;
    var tiles = Array.prototype.slice.call(grid.querySelectorAll('.ag-tile'));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { grid.classList.add('is-in'); ob.disconnect(); } }, { threshold: 0.12 }).observe(grid);
    } else grid.classList.add('is-in');

    var img = document.getElementById('lbImg'), cap = document.getElementById('lbCap'), at = 0, back = null;
    function set(i) {
      at = (i + tiles.length) % tiles.length;
      var t = tiles[at].querySelector('img');
      img.style.opacity = 0;
      setTimeout(function () { img.src = t.currentSrc || t.src; img.alt = t.alt; cap.textContent = tiles[at].querySelector('.ag-sign').textContent + ' · ' + t.alt; img.style.opacity = 1; }, 120);
    }
    function open(i) {
      back = document.activeElement; set(i); lb.hidden = false; document.body.classList.add('modal-open');
      void lb.offsetWidth; lb.classList.add('is-open'); lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('is-open'); document.body.classList.remove('modal-open');
      setTimeout(function () { lb.hidden = true; }, 350); if (back) back.focus();
    }
    tiles.forEach(function (t, i) { t.addEventListener('click', function () { open(i); }); });
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) { var v = b.getAttribute('data-lb'); if (v === 'close') close(); else set(at + (+v)); }
      else if (e.target === lb) close();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') set(at + 1);
      else if (e.key === 'ArrowLeft') set(at - 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) set(at + (dx < 0 ? 1 : -1)); sx = null;
    });
  })();

  /* =========================================================
     FORMULÁRIO DE PRÉ-QUALIFICAÇÃO (4 etapas → WhatsApp)
     ========================================================= */
  var form = document.getElementById('qform');
  if (!form) return;
  var steps = form.querySelectorAll('.qstep');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var submitBtn = document.getElementById('submitBtn');
  var bar = document.getElementById('progressBar');
  var stepNow = document.getElementById('stepNow');
  var current = 0;
  var started = false;

  // campos ocultos
  UTM_KEYS.forEach(function (k) { if (form.elements[k]) form.elements[k].value = utms[k] || ''; });
  form.elements.pagina.value = location.href.split('#')[0];

  function val(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el instanceof RadioNodeList || (el.length && !el.tagName)) {
      return el.value || '';
    }
    return (el.value || '').trim();
  }

  function markStarted() {
    if (started) return;
    started = true;
    var p = PACOTES[val('pacote')] || {};
    track('InitiateCheckout', { content_name: p.nome || 'Formulário', content_category: 'Pacote de viagem', value: p.valor || 0, currency: 'BRL' });
  }
  form.addEventListener('focusin', markStarted);
  form.addEventListener('change', markStarted);

  function updateCond() {
    form.querySelectorAll('[data-show-if]').forEach(function (el) {
      var raw = el.getAttribute('data-show-if'), neg = raw.indexOf('!=') > -1;
      var rule = raw.split(neg ? '!=' : '=');
      var on = neg ? (!!val(rule[0]) && val(rule[0]) !== rule[1]) : val(rule[0]) === rule[1];
      el.classList.toggle('is-on', on);
    });
    // sugere nº de pessoas do pacote
    var p = PACOTES[val('pacote')];
    if (p && p.pessoas && !val('pessoas')) {
      var r = form.querySelector('input[name="pessoas"][value="' + p.pessoas + '"]');
      if (r) r.checked = true;
    }
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'pacote') updateCond();
    var err = e.target.closest('.qstep') && e.target.closest('.qstep').querySelector('.err');
    if (err) err.textContent = '';
    // avança sozinho na etapa 1
    if (e.target.name === 'pacote' && current === 0) {
      if (e.target.value === 'outro') { setTimeout(function () { form.elements.destino_outro.focus(); }, 120); }
      else setTimeout(function () { go(1); }, 280);
    }
  });

  function show(i, back) {
    steps.forEach(function (s, idx) {
      s.classList.toggle('is-active', idx === i);
      s.classList.toggle('is-back', idx === i && !!back);
    });
    prevBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    bar.style.width = ((i + 1) / steps.length * 100) + '%';
    stepNow.textContent = i + 1;
  }

  function digits(s) { return (s || '').replace(/\D/g, ''); }

  function validate(i) {
    var s = steps[i], msg = '';
    var radiosReq = {};
    s.querySelectorAll('input[type="radio"][required]').forEach(function (r) { radiosReq[r.name] = true; });
    s.querySelectorAll('.cond.is-on input[type="radio"]').forEach(function (r) { radiosReq[r.name] = true; });
    Object.keys(radiosReq).forEach(function (n) { if (!val(n) && !msg) msg = 'Escolha uma opção para continuar.'; });
    if (i === 0 && val('pacote') === 'outro') {
      var dOut = form.elements.destino_outro; dOut.classList.remove('invalid');
      if (dOut.value.trim().length < 2) { dOut.classList.add('invalid'); msg = msg || 'Digite o destino que você quer.'; }
    }

    if (i === steps.length - 1) {
      s.querySelectorAll('.field input').forEach(function (inp) { inp.classList.remove('invalid'); });
      var nome = form.elements.nome, tel = form.elements.whatsapp, cid = form.elements.cidade, mail = form.elements.email;
      if (nome.value.trim().length < 3) { nome.classList.add('invalid'); msg = msg || 'Informe seu nome.'; }
      var d = digits(tel.value);
      if (d.length < 10 || d.length > 11) { tel.classList.add('invalid'); msg = msg || 'Informe um WhatsApp válido com DDD.'; }
      if (cid.value.trim().length < 2) { cid.classList.add('invalid'); msg = msg || 'Informe sua cidade.'; }
      if (mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { mail.classList.add('invalid'); msg = msg || 'Confira seu e-mail.'; }
      if (!form.elements.consentimento.checked) { msg = msg || 'Marque a autorização de contato para continuar.'; }
    }
    s.querySelector('.err').textContent = msg;
    if (msg) {
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      var firstBad = s.querySelector('.invalid');
      if (firstBad) firstBad.focus();
    }
    return !msg;
  }

  function go(i) {
    if (i > current && !validate(current)) return;
    var back = i < current;
    current = Math.max(0, Math.min(i, steps.length - 1));
    show(current, back);
    var leg = steps[current].querySelector('legend');
    if (panel) panel.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    if (leg) { leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true }); }
  }
  nextBtn.addEventListener('click', function () { go(current + 1); });
  prevBtn.addEventListener('click', function () { go(current - 1); });

  // Enter avança em vez de enviar antes da hora
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < steps.length - 1) {
      e.preventDefault(); go(current + 1);
    }
  });

  form.elements.destino_outro.addEventListener('input', function (e) {
    e.target.classList.remove('invalid'); steps[0].querySelector('.err').textContent = '';
  });

  // máscara de telefone
  form.elements.whatsapp.addEventListener('input', function (e) {
    var d = digits(e.target.value).slice(0, 11), out = d;
    if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    e.target.value = out;
  });

  /* ---------------- Pop-ups (resumo do pacote e formulário) ---------------- */
  var modal = document.getElementById('formModal');
  var panel = modal ? modal.querySelector('.modal-panel') : null;
  var sumModal = document.getElementById('sumModal');
  var openModalEl = null, lastFocus = null;

  function showModal(m, onShown) {
    if (!m) return;
    if (openModalEl && openModalEl !== m) hideModal(openModalEl, true);
    else lastFocus = document.activeElement;
    clearTimeout(m._t);
    m.hidden = false;
    document.body.classList.add('modal-open');
    void m.offsetWidth;
    m.classList.add('is-open');
    openModalEl = m;
    var pnl = m.querySelector('.modal-panel'); if (pnl) pnl.scrollTop = 0;
    if (onShown) setTimeout(onShown, 60);
  }
  function hideModal(m, swapping) {
    if (!m || m.hidden) return;
    m.classList.remove('is-open');
    m._t = setTimeout(function () { m.hidden = true; }, swapping || reduceMotion ? 0 : 420);
    if (openModalEl === m) openModalEl = null;
    if (swapping) return;
    document.body.classList.remove('modal-open');
    if (location.hash === '#orcamento' || location.hash === '#sob-medida') history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function openForm(key) {
    if (!modal) return;
    if (key) {
      var r = form.querySelector('input[name="pacote"][value="' + key + '"]');
      if (r) { r.checked = true; updateCond(); current = 1; show(1); }
    }
    markStarted();
    showModal(modal, function () {
      var leg = steps[current].querySelector('legend');
      if (leg) { leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true }); }
    });
    if (location.hash !== '#orcamento') history.replaceState(null, '', '#orcamento');
  }
  window.vmbOpenForm = openForm;

  function openSummary(key) {
    var tpl = document.getElementById('resumo-' + key);
    if (!sumModal || !tpl) return;
    var body = document.getElementById('sumBody'), vis = document.getElementById('sumVisual');
    body.innerHTML = ''; body.appendChild(tpl.content.cloneNode(true));
    var oldV = document.querySelector('#sumVisual video'); if (oldV) oldV.pause();
    vis.innerHTML = '';
    var gate = document.querySelector('.gate[data-gate="' + key + '"]');
    var gv = gate && gate.querySelector('.gate-video');
    var svg = gate && gate.querySelector('.gate-bg svg');
    if (gv) {
      var v = gv.cloneNode(true); v.className = 'sum-video'; v.preload = 'auto';
      vis.appendChild(v); v.muted = true;
      if (!reduceMotion) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    } else if (svg) vis.appendChild(svg.cloneNode(true));
    var badge = document.createElement('div'); badge.className = 'sum-badge';
    if (gate) badge.setAttribute('data-departure', gate.getAttribute('data-departure'));
    badge.innerHTML = gate ? gate.querySelector('.countdown').outerHTML : '';
    badge.insertAdjacentHTML('afterbegin', '<small>Decolagem em</small>');
    vis.appendChild(badge);
    sumModal.querySelector('.sum-panel').className = 'sum-panel modal-panel sum-' + key;
    var p = PACOTES[key] || {};
    track('ViewContent', { content_name: p.nome, content_category: 'Pacote de viagem', value: p.valor || 0, currency: 'BRL' });
    showModal(sumModal, function () {
      var route = body.querySelector('.route'); if (route) route.classList.add('is-in');
      var num = body.querySelector('[data-count]'); if (num) countUp(num);
      var t = document.getElementById('sumTitle'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    });
  }
  window.vmbOpenSummary = openSummary;

  // cliques: #orcamento / data-open-form abrem o formulário; data-summary abre o resumo
  document.addEventListener('click', function (e) {
    var t = e.target.closest('a[href="#orcamento"], [data-open-form], [data-close-modal], [data-summary]');
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute('data-close-modal')) return hideModal(openModalEl);
    if (t.hasAttribute('data-summary')) return openSummary(t.getAttribute('data-summary'));
    openForm(t.getAttribute('data-choose') || t.getAttribute('data-open-form') || '');
  });
  document.addEventListener('keydown', function (e) {
    var m = openModalEl;
    if (!m) return;
    if (e.key === 'Escape') { e.preventDefault(); hideModal(m); return; }
    if (e.key === 'Tab') {
      var pnl = m.querySelector('.modal-panel');
      var f = Array.prototype.filter.call(pnl.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'), function (el) {
        return !el.disabled && !el.hidden && el.offsetParent !== null && el.type !== 'hidden';
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });


  /* ---------------- Vídeos dos portões: tocam só quando visíveis ---------------- */
  document.querySelectorAll('.gate-video').forEach(function (v) {
    v.muted = true;
    if (reduceMotion || !('IntersectionObserver' in window)) return; // fica só o poster
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    }, { threshold: 0.15 }).observe(v);
  });


  /* ---------------- Viagem sob medida: painel + formulário ---------------- */
  (function custom() {
    // painel split-flap com destinos girando
    var flapEl = document.getElementById('customFlap');
    if (flapEl) {
      var LEN = +flapEl.getAttribute('data-len'), cells = [], CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (var c = 0; c < LEN; c++) { var b = document.createElement('b'); b.textContent = ' '; flapEl.appendChild(b); cells.push(b); }
      var words = ['CANCUN', 'PARIS', 'ORLANDO', 'MARAGOGI', 'LISBOA', 'DUBAI', 'PUNTA CANA', 'ROMA', 'FERNANDO NOR.', 'BUENOS AIRES', 'SAN ANDRES', 'VOCE ESCOLHE'];
      var wi = 0, flapTimer = null;
      var setWord = function (w) {
        var str = (w + ' '.repeat(LEN)).slice(0, LEN);
        cells.forEach(function (b, i) {
          clearInterval(b._t);
          if (reduceMotion) { b.textContent = str[i]; return; }
          var n = 0, steps = 3 + i + Math.floor(Math.random() * 4);
          b._t = setInterval(function () {
            n++; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
            b.textContent = n >= steps ? str[i] : CH[Math.floor(Math.random() * CH.length)];
            if (n >= steps) clearInterval(b._t);
          }, 55);
        });
      };
      setWord(words[0]);
      if ('IntersectionObserver' in window && !reduceMotion) {
        new IntersectionObserver(function (en) {
          clearInterval(flapTimer);
          if (en[0].isIntersecting) flapTimer = setInterval(function () { wi = (wi + 1) % words.length; setWord(words[wi]); }, 2600);
        }).observe(flapEl);
      }
    }

    var cm = document.getElementById('customModal'), cf = document.getElementById('cform');
    if (!cm || !cf) return;
    var cSteps = cf.querySelectorAll('.qstep'), cur = 0, startedC = false;
    var prev = cf.querySelector('[data-prev]'), next = cf.querySelector('[data-next]'), sub = cf.querySelector('[data-submit]');

    // meses dos próximos 18 meses
    var sel = cf.elements.quando, MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    var d0 = new Date(); d0.setDate(1);
    for (var k = 1; k <= 18; k++) {
      var d = new Date(d0.getFullYear(), d0.getMonth() + k, 1), o = document.createElement('option');
      o.value = o.textContent = MES[d.getMonth()] + ' de ' + d.getFullYear(); sel.appendChild(o);
    }
    var flex = document.createElement('option'); flex.value = flex.textContent = 'Datas flexíveis / ainda não sei'; sel.appendChild(flex);

    function cshow(i, back) {
      cSteps.forEach(function (s, idx) { s.classList.toggle('is-active', idx === i); s.classList.toggle('is-back', idx === i && !!back); });
      prev.hidden = i === 0; next.hidden = i === cSteps.length - 1; sub.hidden = i !== cSteps.length - 1;
      cf.querySelector('[data-bar]').style.width = ((i + 1) / cSteps.length * 100) + '%';
      cf.querySelector('[data-now]').textContent = i + 1;
      cm.querySelector('.modal-panel').scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    function v(n) { var el = cf.elements[n]; return el ? (el.value || '').trim() : ''; }
    function checked(n) { return Array.prototype.map.call(cf.querySelectorAll('input[name="' + n + '"]:checked'), function (x) { return x.value; }); }
    function cvalid(i) {
      var s = cSteps[i], msg = '';
      s.querySelectorAll('.invalid').forEach(function (x) { x.classList.remove('invalid'); });
      var bad = function (el, m) { el.classList.add('invalid'); msg = msg || m; };
      if (i === 0 && v('destino').length < 2) bad(cf.elements.destino, 'Conte para onde você quer ir (ou toque em "Quero sugestões").');
      if (i === 1) {
        if (!v('quando')) bad(sel, 'Escolha quando quer viajar.');
        if (v('saida').length < 2) bad(cf.elements.saida, 'Informe a cidade de saída.');
        if (!checked('duracao').length) msg = msg || 'Escolha quantos dias.';
      }
      if (i === 2) {
        if (!checked('orcamento').length) msg = msg || 'Escolha uma faixa de investimento.';
        else if (!checked('prazo').length) msg = msg || 'Diga quando pretende fechar.';
      }
      if (i === 3) {
        if (v('nome').length < 3) bad(cf.elements.nome, 'Informe seu nome.');
        var dg = v('whatsapp').replace(/\D/g, '');
        if (dg.length < 10 || dg.length > 11) bad(cf.elements.whatsapp, 'Informe um WhatsApp válido com DDD.');
        if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) bad(cf.elements.email, 'Confira seu e-mail.');
        if (!cf.elements.consentimento.checked) msg = msg || 'Marque a autorização de contato para continuar.';
      }
      s.querySelector('.err').textContent = msg;
      if (msg) { cf.classList.remove('shake'); void cf.offsetWidth; cf.classList.add('shake'); var fb = s.querySelector('.invalid'); if (fb) fb.focus(); }
      return !msg;
    }
    function cgo(i) {
      if (i > cur && !cvalid(cur)) return;
      var back = i < cur; cur = Math.max(0, Math.min(i, cSteps.length - 1)); cshow(cur, back);
      var leg = cSteps[cur].querySelector('legend'); if (leg) { leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true }); }
    }
    next.addEventListener('click', function () { cgo(cur + 1); });
    prev.addEventListener('click', function () { cgo(cur - 1); });
    cf.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && cur < cSteps.length - 1) { e.preventDefault(); cgo(cur + 1); }
    });
    cf.addEventListener('change', function (e) { var er = e.target.closest('.qstep'); if (er) er.querySelector('.err').textContent = ''; });
    cf.querySelectorAll('[data-fill]').forEach(function (b) {
      b.addEventListener('click', function () { cf.elements.destino.value = b.getAttribute('data-fill'); cf.elements.destino.classList.remove('invalid'); cSteps[0].querySelector('.err').textContent = ''; });
    });
    cf.querySelectorAll('.stepper').forEach(function (st) {
      var inp = st.querySelector('input'), out = st.querySelector('output'), min = +inp.getAttribute('data-min');
      st.querySelectorAll('[data-step]').forEach(function (b) {
        b.addEventListener('click', function () { var n = Math.max(min, Math.min(12, +inp.value + (+b.getAttribute('data-step')))); inp.value = n; out.textContent = n; });
      });
    });
    cf.elements.whatsapp.addEventListener('input', function (e) {
      var dd = e.target.value.replace(/\D/g, '').slice(0, 11), o = dd;
      if (dd.length > 2) o = '(' + dd.slice(0, 2) + ') ' + dd.slice(2);
      if (dd.length > 7) o = '(' + dd.slice(0, 2) + ') ' + dd.slice(2, dd.length - 4) + '-' + dd.slice(-4);
      e.target.value = o;
    });

    function openCustom() {
      if (!startedC) { startedC = true; track('InitiateCheckout', { content_name: 'Destino personalizado', content_category: 'Viagem sob medida', currency: 'BRL', value: 0 }); }
      showModal(cm, function () { var leg = cSteps[cur].querySelector('legend'); if (leg) { leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true }); } });
      if (location.hash !== '#sob-medida') history.replaceState(null, '', '#sob-medida');
    }
    window.vmbOpenCustom = openCustom;
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-custom], a[href="#sob-medida"]');
      if (t) { e.preventDefault(); openCustom(); }
    });
    if (location.hash === '#sob-medida') setTimeout(openCustom, 600);

    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!cvalid(cur)) return;
      var est = checked('estilo'), it = checked('itens');
      var L = ['Olá, Voe Mais Barato! Quero uma *viagem sob medida*.', '',
        '*Destino:* ' + v('destino')];
      if (est.length) L.push('*Estilo:* ' + est.join(', '));
      L.push('*Quando:* ' + v('quando'), '*Duração:* ' + checked('duracao')[0], '*Saída:* ' + v('saida'),
        '*Viajantes:* ' + v('adultos') + ' adulto(s)' + (+v('criancas') ? ' e ' + v('criancas') + ' criança(s)' : ''));
      if (it.length) L.push('*Preciso de:* ' + it.join(', '));
      L.push('*Investimento por pessoa:* ' + checked('orcamento')[0], '*Quero fechar:* ' + checked('prazo')[0], '',
        '*Nome:* ' + v('nome'), '*WhatsApp:* ' + v('whatsapp'));
      if (v('email')) L.push('*E-mail:* ' + v('email'));
      if (v('obs')) L.push('*Observações:* ' + v('obs'));
      var origem = [utms.utm_source, utms.utm_campaign].filter(Boolean).join(' / ');
      if (origem) L.push('', '_Origem: ' + origem + '_');
      var eventID = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      track('Lead', { content_name: 'Destino personalizado: ' + v('destino'), content_category: 'Viagem sob medida', value: 0, currency: 'BRL' }, { eventID: eventID });
      try { sessionStorage.setItem('vmb_lead', JSON.stringify({ id: eventID, nome: 'Destino personalizado', valor: 0, fired: true, wa: waUrl(L.join('\n')), first: v('nome').split(' ')[0] })); } catch (err) {}
      sub.disabled = true; sub.textContent = 'Abrindo o WhatsApp…';
      setTimeout(function () { location.href = 'obrigado.html'; }, 350);
    });
    cshow(0);
  })();

  /* ---------------- Portões de embarque ---------------- */
  var gates = Array.prototype.slice.call(document.querySelectorAll('.gate'));
  function activate(g) {
    gates.forEach(function (x) {
      var on = x === g;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  gates.forEach(function (g) {
    g.addEventListener('click', function (e) {
      if (!g.classList.contains('is-active')) { e.preventDefault(); activate(g); }
      else if (!e.target.closest('button')) openSummary(g.getAttribute('data-gate'));
    });
    if (finePointer) g.addEventListener('mouseenter', function () { activate(g); });
    g.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === g) { e.preventDefault(); activate(g); }
    });
  });
  document.querySelectorAll('[data-board]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var g = btn.closest('.gate'), key = btn.getAttribute('data-board');
      if (reduceMotion) { openSummary(key); return; }
      g.classList.remove('stamped'); void g.offsetWidth; g.classList.add('stamped');
      setTimeout(function () { openSummary(key); }, 650);
      setTimeout(function () { g.classList.remove('stamped'); }, 2200);
    });
  });

  // contagem regressiva ao vivo
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tickCountdown() {
    var now = Date.now();
    document.querySelectorAll('[data-departure]').forEach(function (g) {
      var diff = Math.max(0, new Date(g.getAttribute('data-departure')).getTime() - now);
      var v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
      g.querySelectorAll('[data-u]').forEach(function (b) {
        var u = b.getAttribute('data-u'), txt = pad(v[u], u === 'd' ? 3 : 2);
        if (b.textContent !== txt) {
          b.textContent = txt;
          if (!reduceMotion && (g.classList.contains('is-active') || g.classList.contains('sum-badge'))) { b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); }
        }
      });
    });
  }
  if (gates.length) { tickCountdown(); setInterval(tickCountdown, 1000); }
  if (location.hash === '#orcamento') setTimeout(function () { openForm(params.get('pacote') || ''); }, 600);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(current)) return;

    var key = val('pacote'), p = PACOTES[key] || {};
    if (key === 'outro') p = { nome: 'Outro destino: ' + val('destino_outro') };
    var linhas = [
      'Olá, Voe Mais Barato! Quero um orçamento.',
      '',
      key === 'outro' ? '*Destino:* ' + val('destino_outro') : '*Pacote:* ' + p.nome + (p.datas ? ' (' + p.datas + ', ' + p.pessoas + ', saída ' + p.saida + ')' : ''),
      key === 'outro' ? '*Quando:* ' + val('quando') : '*Datas:* ' + val('datas'),
      '*Viajantes:* ' + val('pessoas')
    ];
    if (key === 'turquia' && val('passaporte')) linhas.push('*Passaporte:* ' + val('passaporte'));
    linhas.push(
      '*Pagamento:* ' + val('pagamento'),
      '*Quero fechar:* ' + val('prazo'),
      '',
      '*Nome:* ' + val('nome'),
      '*WhatsApp:* ' + val('whatsapp'),
      '*Cidade:* ' + val('cidade')
    );
    if (val('email')) linhas.push('*E-mail:* ' + val('email'));
    var origem = [utms.utm_source, utms.utm_campaign].filter(Boolean).join(' / ');
    if (origem) linhas.push('', '_Origem: ' + origem + '_');

    var eventID = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    track('Lead', { content_name: p.nome, content_category: 'Pacote de viagem', value: p.valor || 0, currency: 'BRL' }, { eventID: eventID });

    try {
      sessionStorage.setItem('vmb_lead', JSON.stringify({ id: eventID, nome: p.nome, valor: p.valor || 0, fired: true, wa: waUrl(linhas.join('\n')), first: val('nome').split(' ')[0] }));
    } catch (err) {}

    submitBtn.disabled = true;
    submitBtn.textContent = 'Abrindo o WhatsApp…';
    setTimeout(function () { location.href = 'obrigado.html'; }, 350);
  });

  show(0);
  updateCond();
})();
