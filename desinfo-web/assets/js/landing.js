/* DESINFO · comportamiento de la landing y del juego de 45 segundos.
   El HTML de cada versión (desktop 1440 / mobile 390) vive en un <template>;
   se monta la que corresponde al ancho de pantalla y se escala al viewport. */
(function () {
  'use strict';

  var BREAKPOINT = 900;
  var app = document.getElementById('app');
  var mode = null;
  var timers = [];

  function $(sel, root) { return (root || app).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || app).querySelectorAll(sel)); }
  function setIf(name, shown) { $$('[data-if="' + name + '"]').forEach(function (el) { el.hidden = !shown; }); }
  function setText(name, text) { $$('[data-t="' + name + '"]').forEach(function (el) { el.textContent = text; }); }
  function setWidth(name, w) { $$('[data-w="' + name + '"]').forEach(function (el) { el.style.width = w; }); }

  // ---------- montaje y escala ----------
  function pick() {
    var d = document.getElementById('tpl-d');
    return (!d || window.innerWidth < BREAKPOINT) ? 'm' : 'd';
  }

  // En desktop la página ocupa el ancho de la ventana, salvo en pantallas grandes:
  // ahí se frena para que cada sección (~1000 px de diseño) entre entera en el alto
  // y asome la siguiente. Hasta 1.1× nunca se limita, así las notebooks no cambian.
  var SECTION_H = 1000, MIN_CAP = 1.1;
  function scale() {
    var tpl = document.getElementById('tpl-' + mode);
    var w = +tpl.dataset.w, h = +tpl.dataset.h;
    var k = window.innerWidth / w;
    if (mode === 'd') k = Math.min(k, Math.max(MIN_CAP, window.innerHeight / SECTION_H));
    app.style.width = w + 'px';
    app.style.transform = 'scale(' + k + ')';
    app.style.marginLeft = Math.max(0, Math.round((window.innerWidth - w * k) / 2)) + 'px';
    document.body.style.height = Math.ceil(h * k) + 'px';
  }

  function mount() {
    var next = pick();
    if (next !== mode) {
      timers.forEach(clearInterval);
      timers = [];
      mode = next;
      app.innerHTML = '';
      app.appendChild(document.getElementById('tpl-' + mode).content.cloneNode(true));
      init();
    }
    scale();
  }

  // ---------- cuenta regresiva ----------
  function countdown() {
    if (!$('[data-cd]')) return;
    var target = new Date('2027-10-24T14:00:00-03:00').getTime();
    function tick() {
      var d = Math.max(0, target - Date.now());
      var days = Math.floor(d / 864e5); d -= days * 864e5;
      var hrs = Math.floor(d / 36e5); d -= hrs * 36e5;
      var min = Math.floor(d / 6e4); d -= min * 6e4;
      var sec = Math.floor(d / 1e3);
      var v = [String(days).padStart(3, '0'), String(hrs).padStart(2, '0'), String(min).padStart(2, '0'), String(sec).padStart(2, '0')];
      $$('[data-cd]').forEach(function (el) { el.textContent = v[+el.dataset.cd]; });
    }
    tick();
    timers.push(setInterval(tick, 1000));
  }

  // ---------- instalaciones: scroll horizontal, arrastre y cabina ----------
  function strip() {
    var s = $('[data-strip]');
    if (!s) return;
    function progress() {
      var p = s.scrollLeft / Math.max(1, s.scrollWidth - s.clientWidth);
      setText('instIdx', '0' + (1 + Math.round(p * 4)));
      setWidth('instBar', Math.round(20 + p * 80) + '%');
    }
    s.addEventListener('scroll', progress, { passive: true });
    progress();
    if (s.hasAttribute('data-drag')) {
      var drag = null;
      s.addEventListener('mousedown', function (e) { drag = { x: e.clientX, s: s.scrollLeft, moved: false }; });
      s.addEventListener('mousemove', function (e) {
        if (!drag) return;
        var k = s.getBoundingClientRect().width / s.offsetWidth;
        var dx = (e.clientX - drag.x) / k;
        if (Math.abs(dx) > 4) drag.moved = true;
        s.scrollLeft = drag.s - dx;
      });
      ['mouseup', 'mouseleave'].forEach(function (t) { s.addEventListener(t, function () { setTimeout(function () { drag = null; }, 0); }); });
      s.addEventListener('click', function (e) { if (drag && drag.moved) { e.stopPropagation(); e.preventDefault(); } }, true);
    }
  }
  var cabIn = false;
  function flipCab() {
    cabIn = !cabIn;
    setIf('cabIn', cabIn); setIf('cabOut', !cabIn);
    setText('cabLbl', cabIn ? 'Ver afuera ↻' : 'Ver adentro ↻');
    $$('[data-cab-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(cabIn)); });
  }

  // ---------- tablero: linterna y pistas ----------
  function board() {
    var b = $('[data-board]');
    if (!b) return;
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      var k = r.width / b.offsetWidth;
      b.style.setProperty('--lx', Math.round((e.clientX - r.left) / k) + 'px');
      b.style.setProperty('--ly', Math.round((e.clientY - r.top) / k) + 'px');
    });
  }
  var lastFocus = null;
  function openPista(k) {
    var p = (window.DESINFO_PISTAS || {})[k];
    if (!p) return;
    var img = $('[data-pista-img]');
    img.src = p.src; img.alt = p.alt;
    setText('pista-n', p.n); setText('pista-name', p.name);
    var dlg = $('[data-pista-dialog]');
    dlg.setAttribute('aria-label', 'Pista ampliada: ' + p.name);
    lastFocus = document.activeElement;
    setIf('hasPista', true);
    var close = $('[data-on="closePista"]');
    if (close) close.focus();
  }
  function closePista() {
    setIf('hasPista', false);
    if (lastFocus) lastFocus.focus();
  }

  // ---------- FAQ ----------
  function faq(i) {
    $$('[data-on="faq"]').forEach(function (btn) {
      var n = +btn.dataset.arg;
      var open = n === i && btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      var sign = btn.lastElementChild;
      if (sign) sign.textContent = open ? '−' : '+';
      setIf('faq-' + n, open);
    });
  }

  // ---------- juego de 45 segundos ----------
  var ZONES = {
    ava: { label: 'La foto de perfil', bad: false }, acc: { label: 'Cuenta de 3 días', bad: true },
    head: { label: 'Titular en grito', bad: true }, body: { label: 'El texto del hecho', bad: false },
    urg: { label: 'Apuro por compartir', bad: true }, pic: { label: 'Foto con cartel 2025', bad: true },
    sh: { label: '12.000 en 10 min', bad: true }, like: { label: 'El botón Me gusta', bad: false }
  };
  var game = { phase: 'intro', t: 45, marks: {}, timer: null };

  function renderGame() {
    var play = game.phase === 'play', done = game.phase === 'done';
    setIf('isIntro', game.phase === 'intro'); setIf('isPlay', play); setIf('isDone', done); setIf('notDone', !done);
    setText('tt', String(game.t).padStart(2, '0'));
    setWidth('tbar', Math.round(game.t / 45 * 100) + '%');
    setWidth('bar', Math.round(game.t / 45 * 100) + '%');
    var n = Object.keys(game.marks).filter(function (k) { return game.marks[k]; }).length;
    setText('nMarks', String(n));
    setText('pending', play ? 'Prueba en curso: llevás ' + n + (n === 1 ? ' marca.' : ' marcas.') : 'Todavía no jugaste. El informe aparece cuando termina el reloj.');
    Object.keys(ZONES).forEach(function (k) {
      var on = !!game.marks[k];
      setIf('zone-' + k, on);
      $$('[data-on="zone"][data-arg="' + k + '"]').forEach(function (b) {
        b.classList.toggle('hz-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    });
    if (done) report();
  }

  function report() {
    var found = 0, rows = [];
    Object.keys(ZONES).forEach(function (k, i) {
      var z = ZONES[k], rot = (i % 2 ? 3 : -3) + 'deg';
      if (z.bad && game.marks[k]) { found++; rows.push({ label: z.label, st: 'Hallado', color: '#1B3B6F', rot: rot }); }
      else if (z.bad) rows.push({ label: z.label, st: 'Se escapó', color: '#D7262C', rot: rot });
      else if (game.marks[k]) rows.push({ label: z.label, st: 'Falsa alarma', color: '#0A0A0A', rot: rot });
    });
    var tpl = $('[data-row-tpl]');
    if (tpl) {
      var ul = tpl.parentNode;
      $$('li', ul).forEach(function (li) { li.remove(); });
      rows.forEach(function (r) {
        var html = tpl.innerHTML.replace(/\{\{r\.(\w+)\}\}/g, function (_, k) { return r[k]; });
        ul.insertAdjacentHTML('beforeend', html);
      });
    }
    setText('saved', (found * 2400).toLocaleString('es-AR'));
    setText('verdict', found === 5 ? 'no se te escapó nada' : (found >= 3 ? 'casi. alguien igual lo compartió' : 'esto ya está en 12.000 celulares'));
  }

  function startGame() {
    clearInterval(game.timer);
    game.phase = 'play'; game.t = 45; game.marks = {};
    renderGame();
    game.timer = setInterval(function () {
      game.t -= 1;
      if (game.t <= 0) { game.t = 0; game.phase = 'done'; clearInterval(game.timer); }
      renderGame();
    }, 1000);
    timers.push(game.timer);
  }
  function finishGame() { clearInterval(game.timer); game.phase = 'done'; renderGame(); }
  function resetGame() { clearInterval(game.timer); game.phase = 'intro'; game.t = 45; game.marks = {}; renderGame(); }

  // ---------- clicks ----------
  // Links internos (#foja-..): con la página escalada se calcula la posición a mano.
  function goTo(hash) {
    var target = hash.length > 1 && app.querySelector(hash);
    if (!target) return false;
    window.scrollTo(0, Math.round(target.getBoundingClientRect().top + window.pageYOffset));
    return true;
  }

  function onClick(e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && app.contains(a) && goTo(a.getAttribute('href'))) {
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      return;
    }
    var el = e.target.closest('[data-on]');
    if (!el || !app.contains(el)) return;
    var arg = el.dataset.arg;
    switch (el.dataset.on) {
      case 'start': startGame(); break;
      case 'finish': finishGame(); break;
      case 'reset': resetGame(); break;
      case 'zone':
        if (game.phase !== 'play') return;
        game.marks[arg] = !game.marks[arg];
        renderGame();
        break;
      case 'flipCab': flipCab(); break;
      case 'pista': e.stopPropagation(); openPista(arg); break;
      case 'closePista': e.stopPropagation(); closePista(); break;
      case 'faq': faq(+arg); break;
    }
  }

  function init() {
    cabIn = false;
    game = { phase: 'intro', t: 45, marks: {}, timer: null };
    countdown();
    strip();
    board();
    if ($('[data-on="zone"]')) renderGame();
  }

  app.addEventListener('click', onClick);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePista(); });
  window.addEventListener('resize', mount);
  mount();
  if (location.hash) window.addEventListener('load', function () { goTo(location.hash); });
})();
