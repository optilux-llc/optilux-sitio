/* Portada v5 · Optilux: menú, muro de anuncios (videos + flyers) en movimiento con filtros, testimonios, línea de pasos
   que se llena con el scroll, entradas suaves, barra de WhatsApp y Pixel. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }

  // la cortina de carga se oculta cuando termina su animación
  var ld = $('.loader');
  if (ld) setTimeout(function () { ld.style.display = 'none'; }, reduce ? 0 : 1600);

  // menú desplegable
  var mb = $('.menu-btn'), ml = $('#menu-list');
  function menu(open) {
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    ml.hidden = !open;
  }
  if (mb) {
    mb.addEventListener('click', function (e) { e.stopPropagation(); menu(ml.hidden); });
    $('.menu-x').addEventListener('click', function () { menu(false); mb.focus(); });
    $$('a', ml).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    document.addEventListener('click', function (e) { if (!ml.hidden && !ml.contains(e.target)) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ml.hidden) { menu(false); mb.focus(); } });
  }

  // muro de anuncios en movimiento: flyers + videos
  var wall = $('.wall');
  if (wall) {
    // duplicar cada fila para que el bucle no tenga corte
    $$('.mq-track', wall).forEach(function (t) {
      $$('.mc', t).forEach(function (c) {
        var k = c.cloneNode(true);
        k.setAttribute('aria-hidden', 'true');
        k.setAttribute('tabindex', '-1');
        t.appendChild(k);
      });
    });
    var loops = $$('.mv video', wall);
    var started = false;
    function playLoops(on) {
      loops.forEach(function (v) {
        if (on) {
          if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-loop'));
          if (!reduce && !wall.classList.contains('paused')) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else v.pause();
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { started = e.isIntersecting; playLoops(started); });
      }, { rootMargin: '200px' }).observe(wall);
    }
    var pb = $('.mq-pause');
    pb.addEventListener('click', function () {
      var on = wall.classList.toggle('paused');
      pb.setAttribute('aria-pressed', on ? 'true' : 'false');
      pb.setAttribute('aria-label', on ? 'Reanudar el movimiento' : 'Pausar el movimiento');
      $('span', pb).textContent = on ? 'Reanudar' : 'Pausar';
      playLoops(!on && started);
    });
    // filtros
    $$('.chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var f = b.getAttribute('data-f');
        $$('.mc', wall).forEach(function (c) {
          c.classList.toggle('off', !(f === 'todos' || c.getAttribute('data-c') === f));
        });
      });
    });
    // video con sonido en ventana
    var box = $('.vbox'), bv = $('video', box);
    function closeBox() { bv.pause(); if (box.open) box.close(); }
    wall.addEventListener('click', function (e) {
      var c = e.target.closest('.mv');
      if (!c) return;
      bv.setAttribute('src', c.getAttribute('data-src'));
      $('.vbox-t', box).textContent = c.getAttribute('data-t');
      if (box.showModal) box.showModal(); else box.setAttribute('open', '');
      var p = bv.play(); if (p && p.catch) p.catch(function () {});
      if (window.fbq) fbq('trackCustom', 'VerAnuncio', { anuncio: c.getAttribute('data-t') });
    });
    $('.vbox-x', box).addEventListener('click', closeBox);
    box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
    box.addEventListener('close', function () { bv.pause(); });
  }

  // testimonios en video: play con sonido; solo suena uno a la vez
  var vts = $$('.vt');
  vts.forEach(function (f) {
    var v = $('video', f), b = $('.vt-play', f);
    b.addEventListener('click', function () {
      vts.forEach(function (o) { var ov = $('video', o); if (o !== f && !ov.paused) ov.pause(); });
      v.controls = true; f.classList.add('playing'); v.play();
      if (window.fbq) { try { fbq('trackCustom', 'VerTestimonio'); } catch (_) {} }
    });
    v.addEventListener('ended', function () { f.classList.remove('playing'); v.controls = false; v.load(); });
  });
  // palabra TESTIMONIOS: las letras suben al entrar
  var tw = $('.tst-word');
  if (tw) {
    tw.innerHTML = tw.textContent.split('').map(function (ch, i) {
      return '<span style="transition-delay:' + (i * 0.04) + 's">' + ch + '</span>';
    }).join('');
    if (!reduce) tw.classList.add('pre');
  }

  // pasos y pestaña activa
  var steps = $('.steps'), stepEls = steps ? $$('.step', steps) : [];
  var pills = $$('.pills a'), secs = pills.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight, act = 0;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * .4) act = i; });
    pills.forEach(function (a, i) { a.classList.toggle('on', i === act); });
    if (reduce || !steps) return;
    var r = steps.getBoundingClientRect(), mid = vh * .6;
    steps.style.setProperty('--p', Math.min(Math.max((mid - r.top) / r.height, 0), 1).toFixed(3));
    stepEls.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < mid); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  // entradas suaves, una sola vez
  var rv = $$('.reveal,.rv,.tst-word');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); e.target.classList.remove('pre'); io.unobserve(e.target); }
      });
    }, { threshold: .15 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); el.classList.remove('pre'); }); }

  // cinta: pausa
  var lg = $('.logos'), pb = lg && $('.pause', lg);
  if (pb) pb.addEventListener('click', function () {
    var p = lg.classList.toggle('paused');
    pb.setAttribute('aria-pressed', p ? 'true' : 'false');
    pb.setAttribute('aria-label', p ? 'Reanudar la cinta' : 'Pausar la cinta');
  });

  // barra móvil y botón flotante: solo cuando el botón del hero y el cierre no se ven
  var heroBtn = $('#hero-cta'), fixed = $$('.bar,.wa-float'), closeSec = $('#agenda');
  if (heroBtn && 'IntersectionObserver' in window) {
    var seeHero = true, seeClose = false;
    var upd = function () { fixed.forEach(function (f) { f.classList.toggle('hide', seeHero || seeClose); }); };
    new IntersectionObserver(function (e) { seeHero = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroBtn);
    if (closeSec) new IntersectionObserver(function (e) { seeClose = e[0].isIntersecting; upd(); }, { threshold: .25 }).observe(closeSec);
  }

  // Pixel: 'Contact' al pulsar cualquier botón de WhatsApp
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (a && window.fbq) { try { fbq('track', 'Contact', { content_name: 'Diagnóstico gratis (WhatsApp)' }); } catch (_) {} }
  });
})();
