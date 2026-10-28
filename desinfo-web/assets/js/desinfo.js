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

// ---------- footer: el DESINFO aparece tachado y el marcador se des-escribe al llegar ----------
(function () {
  'use strict';
  var gl = document.querySelector('.footer .gl');
  if (!gl || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gl.classList.add('is-covered');
  function uncover() { gl.classList.remove('is-covered'); }
  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { setTimeout(uncover, 350); io.disconnect(); }
  }, { threshold: 0.4 });
  io.observe(gl);
  // Tocar o hacer click lo vuelve a tachar y lo des-escribe de nuevo.
  gl.addEventListener('click', function () {
    gl.classList.add('is-covered');
    void gl.getBoundingClientRect();
    setTimeout(uncover, 200);
  });
})();
