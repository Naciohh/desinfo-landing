/* DESINFO · comportamiento de la landing: menú, cuenta regresiva, instalaciones,
   linterna del tablero, pistas ampliables, juego de 45 segundos y preguntas. */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // ---------- menú (pantallas chicas) ----------
  var nav = $('#nav'), menuBtn = $('[data-menu]');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('.nav-panel a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1100) setMenu(false); });

  // Marca en el menú la sección que se está viendo.
  if ('IntersectionObserver' in window) {
    var links = $$('.navlink[href^="#seccion-"]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id^="seccion-"]').forEach(function (s) { io.observe(s); });
  }

  // ---------- cuenta regresiva ----------
  var target = new Date('2027-10-28T14:00:00-03:00').getTime();
  var cd = $$('[data-cd]');
  function tick() {
    var d = Math.max(0, target - Date.now());
    var days = Math.floor(d / 864e5); d -= days * 864e5;
    var hrs = Math.floor(d / 36e5); d -= hrs * 36e5;
    var min = Math.floor(d / 6e4); d -= min * 6e4;
    var v = [String(days).padStart(3, '0'), String(hrs).padStart(2, '0'), String(min).padStart(2, '0'), String(Math.floor(d / 1e3)).padStart(2, '0')];
    cd.forEach(function (el) { el.textContent = v[+el.dataset.cd]; });
  }
  tick();
  setInterval(tick, 1000);

  // ---------- instalaciones: arrastre, progreso y cabina ----------
  var strip = $('[data-strip]');
  if (strip) {
    var idx = $('[data-inst-idx]'), bar = $('[data-inst-bar]');
    var progress = function () {
      var p = strip.scrollLeft / Math.max(1, strip.scrollWidth - strip.clientWidth);
      idx.textContent = '0' + (1 + Math.round(p * 4));
      bar.style.width = Math.round(20 + p * 80) + '%';
    };
    strip.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    progress();
    // Arrastre con mouse (con el dedo ya scrollea solo).
    var drag = null;
    strip.addEventListener('mousedown', function (e) { drag = { x: e.clientX, s: strip.scrollLeft, moved: false }; });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      strip.scrollLeft = drag.s - dx;
    });
    window.addEventListener('mouseup', function () { setTimeout(function () { drag = null; }, 0); });
    strip.addEventListener('click', function (e) { if (drag && drag.moved) { e.stopPropagation(); e.preventDefault(); } }, true);
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') strip.scrollBy({ left: 300, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') strip.scrollBy({ left: -300, behavior: 'smooth' });
    });
  }
  var cab = $('[data-cab]');
  if (cab) cab.addEventListener('click', function () {
    var inside = cab.getAttribute('aria-pressed') !== 'true';
    cab.setAttribute('aria-pressed', String(inside));
    $('[data-cab-in]', cab).hidden = !inside;
    $('[data-cab-out]', cab).hidden = inside;
    $('[data-cab-lbl]', cab).textContent = inside ? 'Ver afuera ↻' : 'Ver adentro ↻';
  });

  // ---------- tablero: linterna ----------
  var board = $('[data-board]');
  if (board) {
    var aim = function (x, y) {
      var r = board.getBoundingClientRect();
      board.style.setProperty('--lx', ((x - r.left) / r.width * 100).toFixed(2) + '%');
      board.style.setProperty('--ly', ((y - r.top) / r.height * 100).toFixed(2) + '%');
    };
    var roaming = !window.matchMedia('(hover: hover)').matches;
    board.addEventListener('mousemove', function (e) { aim(e.clientX, e.clientY); });
    board.addEventListener('touchmove', function (e) { roaming = false; aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    board.addEventListener('touchstart', function (e) { roaming = false; aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    // En pantallas táctiles la linterna recorre el tablero sola hasta que la tocás.
    if (roaming && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var t0 = performance.now();
      (function roam(now) {
        if (!roaming) return;
        var t = (now - t0) / 1000;
        board.style.setProperty('--lx', (50 + 32 * Math.sin(t * 0.55)).toFixed(2) + '%');
        board.style.setProperty('--ly', (46 + 26 * Math.sin(t * 0.83 + 1)).toFixed(2) + '%');
        requestAnimationFrame(roam);
      })(t0);
    }
  }

  // ---------- pistas ampliadas ----------
  var PISTAS = {
    foto: { n: '01', name: 'Foto', alt: 'Polaroid de una calle inundada con un cartel de festival', src: 'assets/img/pista-foto.webp' },
    cuenta: { n: '02', name: 'Cuenta', alt: 'Polaroid de un celular borroso con un perfil de red social', src: 'assets/img/pista-cuenta.webp' },
    titular: { n: '03', name: 'Titular', alt: 'Polaroid de un diario arrugado con el titular tachado', src: 'assets/img/pista-titular.webp' },
    fecha: { n: '04', name: 'Fecha', alt: 'Polaroid de un calendario con un día encerrado en un círculo', src: 'assets/img/pista-fecha.webp' },
    cifras: { n: '05', name: 'Cifras', alt: 'Polaroid de un gráfico de barras con un pico repentino', src: 'assets/img/pista-cifras.webp' }
  };
  var dlg = $('[data-pista-dlg]');
  $$('[data-pista]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PISTAS[b.dataset.pista];
      var img = $('[data-pista-img]', dlg);
      img.src = p.src; img.alt = p.alt;
      $('[data-pista-n]', dlg).textContent = p.n;
      $('[data-pista-name]', dlg).textContent = p.name;
      dlg.setAttribute('aria-label', 'Pista ampliada: ' + p.name);
      dlg.showModal();
    });
  });
  $('[data-pista-close]', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  // ---------- juego de 45 segundos ----------
  var ZONES = {
    ava: { label: 'La foto de perfil', bad: false }, acc: { label: 'Cuenta de 3 días', bad: true },
    head: { label: 'Titular en grito', bad: true }, body: { label: 'El texto del hecho', bad: false },
    urg: { label: 'Apuro por compartir', bad: true }, pic: { label: 'Foto con cartel 2025', bad: true },
    sh: { label: '12.000 en 10 min', bad: true }, like: { label: 'El botón Me gusta', bad: false }
  };
  var gameEl = $('[data-game]');
  var game = { phase: 'intro', t: 45, marks: {}, timer: null };
  function g(name) { return $('[data-g="' + name + '"]', gameEl); }

  function render() {
    $$('[data-show]', gameEl).forEach(function (el) { el.hidden = el.dataset.show.split(' ').indexOf(game.phase) < 0; });
    g('t').textContent = String(game.t).padStart(2, '0');
    g('bar').style.width = Math.round(game.t / 45 * 100) + '%';
    var n = Object.keys(game.marks).filter(function (k) { return game.marks[k]; }).length;
    g('marks').textContent = String(n);
    g('pending').textContent = game.phase === 'play'
      ? 'Prueba en curso: llevás ' + n + (n === 1 ? ' marca.' : ' marcas.')
      : 'Todavía no jugaste. El informe aparece cuando termina el reloj.';
    $$('[data-zone]', gameEl).forEach(function (b) {
      var on = !!game.marks[b.dataset.zone];
      b.classList.toggle('hz-on', on);
      b.setAttribute('aria-pressed', String(on));
      $('.x', b).hidden = !on;
    });
    if (game.phase === 'done') report();
  }

  function report() {
    var found = 0, ul = g('rows');
    ul.innerHTML = '';
    Object.keys(ZONES).forEach(function (k, i) {
      var z = ZONES[k], st = null, color;
      if (z.bad && game.marks[k]) { found++; st = 'Hallado'; color = '#1B3B6F'; }
      else if (z.bad) { st = 'Se escapó'; color = '#D7262C'; }
      else if (game.marks[k]) { st = 'Falsa alarma'; color = '#0A0A0A'; }
      if (!st) return;
      var li = document.createElement('li');
      var label = document.createElement('span');
      label.className = 'f-type'; label.style.fontSize = '15px'; label.textContent = z.label;
      var stamp = document.createElement('span');
      stamp.className = 'stamp stamp-sm';
      stamp.style.color = color; stamp.style.rotate = (i % 2 ? 3 : -3) + 'deg';
      stamp.textContent = st;
      li.appendChild(label); li.appendChild(stamp);
      ul.appendChild(li);
    });
    g('saved').textContent = (found * 2400).toLocaleString('es-AR');
    g('verdict').textContent = found === 5 ? 'no se te escapó nada' : (found >= 3 ? 'casi. alguien igual lo compartió' : 'esto ya está en 12.000 celulares');
  }

  function start() {
    clearInterval(game.timer);
    game.phase = 'play'; game.t = 45; game.marks = {};
    render();
    game.timer = setInterval(function () {
      game.t -= 1;
      if (game.t <= 0) { game.t = 0; game.phase = 'done'; clearInterval(game.timer); }
      render();
    }, 1000);
  }
  function finish() { clearInterval(game.timer); game.phase = 'done'; render(); }

  $$('[data-g-start]', gameEl).forEach(function (b) { b.addEventListener('click', start); });
  $('[data-g-finish]', gameEl).addEventListener('click', finish);
  $$('[data-zone]', gameEl).forEach(function (b) {
    b.addEventListener('click', function () {
      if (game.phase !== 'play') return;
      game.marks[b.dataset.zone] = !game.marks[b.dataset.zone];
      render();
    });
  });
  render();

  // ---------- preguntas frecuentes ----------
  var faqBtns = $$('[data-faq] .faq-q');
  faqBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      faqBtns.forEach(function (b) {
        var on = b === btn && open;
        b.setAttribute('aria-expanded', String(on));
        $('.s', b).textContent = on ? '−' : '+';
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });
})();

// ---------- ajustes de color para daltonismo ----------
(function () {
  'use strict';
  var root = document.documentElement;
  var toggle = document.querySelector('[data-vision-toggle]');
  var panel = document.getElementById('vision-panel');
  if (!toggle || !panel) return;
  var radios = Array.prototype.slice.call(panel.querySelectorAll('input[name="vision"]'));
  function apply(mode) {
    if (mode === 'normal') root.removeAttribute('data-vision'); else root.setAttribute('data-vision', mode);
    radios.forEach(function (r) { r.checked = r.value === mode; });
  }
  var saved = 'normal';
  try { saved = localStorage.getItem('desinfo-vision') || 'normal'; } catch (e) {}
  apply(saved);
  toggle.addEventListener('click', function () {
    var open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  });
  radios.forEach(function (r) {
    r.addEventListener('change', function () {
      apply(r.value);
      try { localStorage.setItem('desinfo-vision', r.value); } catch (e) {}
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });
})();

// ---------- marca: imagotipo armado con piezas, loader y entradas ----------
// Todas las piezas se cargan por nombre desde MARCA. Para cambiar los recortes provisorios
// por las letras originales alcanza con reemplazar los archivos (mismo nombre) y, si cambian
// de tamaño o lugar, actualizar composicion.json. La lógica no se toca.
(function () {
  'use strict';
  var MARCA = {
    carpeta: 'assets/marca/piezas/',
    composicion: 'assets/marca/piezas/composicion.json',
    escalas: [1, 2, 3],            // archivo.webp, archivo@2x.webp, archivo@3x.webp
    piezas: {                      // nombre en composicion.json → archivo (sin extensión)
      isotipo: 'isotipo-claro',
      D: 'letra-D', E: 'letra-E', S: 'letra-S', I: 'letra-I', N: 'letra-N', F: 'letra-F', O: 'letra-O'
    }
  };

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var logos = Array.prototype.slice.call(document.querySelectorAll('[data-marca-logo]'));
  var loader = document.querySelector('[data-loader]');
  if (!logos.length) return;

  function srcset(nombre, ancho) {
    return MARCA.escalas.map(function (k) {
      return MARCA.carpeta + nombre + (k === 1 ? '' : '@' + k + 'x') + '.webp ' + Math.round(ancho * k) + 'w';
    }).join(', ');
  }

  // Arma las piezas dentro de un contenedor; resuelve cuando todas están decodificadas.
  function armar(el, comp) {
    var capa = document.createElement('div');
    capa.className = 'marca-piezas';
    capa.setAttribute('aria-hidden', 'true');
    var tam = el.getAttribute('data-marca-sizes') || '100vw';
    var piezas = {};
    var esperas = Object.keys(MARCA.piezas).map(function (clave) {
      var p = comp.piezas[clave];
      if (!p) return Promise.resolve();
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.sizes = 'calc(' + tam + ' * ' + (p.w / comp.ancho).toFixed(4) + ')';
      img.srcset = srcset(MARCA.piezas[clave], p.w);
      img.src = MARCA.carpeta + MARCA.piezas[clave] + '.webp';
      img.style.left = (p.x / comp.ancho * 100) + '%';
      img.style.top = (p.y / comp.alto * 100) + '%';
      img.style.width = (p.w / comp.ancho * 100) + '%';
      img.dataset.pieza = clave;
      capa.appendChild(img);
      piezas[clave] = img;
      return (img.decode ? img.decode() : Promise.resolve()).catch(function () {});
    });
    el.appendChild(capa);
    return Promise.all(esperas).then(function () { el.classList.add('has-piezas'); return piezas; });
  }

  // "Pegada": llega más grande y girada, se asienta con un pequeño rebote.
  function pegar(img, demora, giro) {
    return img.animate([
      { opacity: 0, transform: 'translateY(-18%) scale(1.55) rotate(' + giro + 'deg)' },
      { opacity: 1, transform: 'translateY(2%) scale(.94) rotate(' + (-giro / 6) + 'deg)', offset: .7 },
      { opacity: 1, transform: 'none' }
    ], { duration: 360, delay: demora, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  }
  function giro(i) { return [-14, 11, -9, 13, -12, 8, -10, 12][i % 8]; }

  function entrada(el, piezas) {
    el.classList.add('is-animating');
    var orden = ['isotipo', 'D', 'E', 'S', 'I', 'N', 'F', 'O'];
    var anims = orden.filter(function (k) { return piezas[k]; }).map(function (k, i) { return pegar(piezas[k], i * 70, giro(i)); });
    return Promise.all(anims.map(function (a) { return a.finished; })).then(function () { el.classList.remove('is-animating'); });
  }

  // Loader: el isotipo cae como un sello sobre la "i", la deja estampada, vuelve a su lugar,
  // aparecen N, F, O ("INFO") y al final D, E, S.
  function sello(el, piezas, comp) {
    var u = el.getBoundingClientRect().width / comp.ancho;
    var iso = comp.piezas.isotipo, li = comp.piezas.I;
    var dx = ((li.x + li.w / 2) - (iso.x + iso.w / 2)) * u;
    var dy = ((li.y + li.h / 2) - (iso.y + iso.h / 2)) * u;
    var t = 0, anims = [];
    Object.keys(piezas).forEach(function (k) { if (k !== 'isotipo') piezas[k].style.opacity = '0'; });
    // cae sobre la i
    anims.push(piezas.isotipo.animate([
      { opacity: 0, transform: 'translate(' + dx + 'px,' + (dy - 160 * u) + 'px) scale(1.3)' },
      { opacity: 1, transform: 'translate(' + dx + 'px,' + (dy - 120 * u) + 'px) scale(1.25)', offset: .2 },
      { opacity: 1, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', offset: .62 },
      { opacity: 1, transform: 'translate(' + dx + 'px,' + (dy + 4 * u) + 'px) scale(1.05, .93)', offset: .72 },
      { opacity: 1, transform: 'translate(' + dx + 'px,' + (dy - 40 * u) + 'px) scale(1)', offset: .84 },
      { opacity: 1, transform: 'none' }
    ], { duration: 900, easing: 'cubic-bezier(.55,0,.6,1)', fill: 'both' }));
    // la i queda estampada en el golpe
    t = 900 * .62;
    anims.push(piezas.I.animate([
      { opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'scale(1.12)', offset: .01 }, { opacity: 1, transform: 'none' }
    ], { duration: 160, delay: t, fill: 'both', easing: 'steps(3)' }));
    // INFO y después DES
    t = 940;
    ['N', 'F', 'O', 'D', 'E', 'S'].forEach(function (k, i) {
      if (!piezas[k]) return;
      piezas[k].style.opacity = '';
      anims.push(pegar(piezas[k], t + i * 140 + (i >= 3 ? 120 : 0), giro(i + 1)));
    });
    return anims;
  }

  function cerrarLoader(anims) {
    if (!loader || loader.classList.contains('is-out')) return;
    (anims || []).forEach(function (a) { try { a.finish(); } catch (e) {} });
    loader.classList.add('is-out');
    try { sessionStorage.setItem('desinfo-loader', '1'); } catch (e) {}
    setTimeout(function () { root.classList.remove('con-loader'); loader.remove(); }, 360);
  }

  function sinPiezas() {
    logos.forEach(function (el) { el.classList.add('marca-sin-piezas'); });
    if (root.classList.contains('con-loader')) cerrarLoader();
  }

  if (!window.fetch || !window.Promise) { sinPiezas(); return; }
  var conLoader = root.classList.contains('con-loader') && loader;
  var inicio = Date.now();
  // Si las piezas tardan, se muestra la imagen entera y no se anima nada tarde.
  setTimeout(function () {
    logos.forEach(function (el) { if (!el.classList.contains('has-piezas')) el.classList.add('marca-sin-piezas'); });
  }, 2000);
  fetch(MARCA.composicion).then(function (r) { return r.json(); }).then(function (comp) {
    logos.forEach(function (el) {
      var esLoader = el.closest('[data-loader]');
      if (esLoader && !conLoader) return;
      var listo = armar(el, comp);
      if (esLoader) {
        var corte = setTimeout(function () { cerrarLoader(); }, 2500); // si tarda en cargar, no hacer esperar
        listo.then(function (piezas) {
          clearTimeout(corte);
          if (loader.classList.contains('is-out')) return;
          var anims = sello(el, piezas, comp);
          var saltear = function () { cerrarLoader(anims); };
          loader.addEventListener('click', saltear);
          document.addEventListener('keydown', saltear, { once: true });
          Promise.all(anims.map(function (a) { return a.finished; })).then(function () { setTimeout(saltear, 380); });
        });
        return;
      }
      var modo = el.getAttribute('data-marca-entrada');
      listo.then(function (piezas) {
        if (reduce || !modo) return;
        if (modo === 'carga') { if (!conLoader && Date.now() - inicio < 1800) entrada(el, piezas); return; }
        if (modo === 'scroll' && 'IntersectionObserver' in window) {
          Object.keys(piezas).forEach(function (k) { piezas[k].style.opacity = '0'; });
          var io = new IntersectionObserver(function (en) {
            if (!en[0].isIntersecting) return;
            io.disconnect();
            Object.keys(piezas).forEach(function (k) { piezas[k].style.opacity = ''; });
            entrada(el, piezas);
          }, { threshold: .35 });
          io.observe(el);
        }
      });
    });
  }).catch(sinPiezas);
})();
