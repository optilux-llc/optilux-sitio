/* Portada v5 · Optilux: menú, carrusel 3D de trabajos con filtros, testimonios, línea de pasos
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

  // carrusel 3D de trabajos
  var flow = $('.flow'), cards = $$('.fc'), cur = 0, list = cards, timer = null;
  function layout() {
    var w = window.innerWidth, gap = w < 700 ? 120 : w < 1060 ? 190 : 250;
    list.forEach(function (c, i) {
      var o = i - cur, n = list.length;
      if (o > n / 2) o -= n;
      if (o < -n / 2) o += n;
      var a = Math.abs(o);
      c.style.transform = 'translateX(calc(-50% + ' + (o * gap) + 'px)) translateZ(' + (-a * 140) + 'px) rotateY(' + (o * -24) + 'deg)';
      c.style.zIndex = 20 - a;
      c.style.opacity = a > 3 ? 0 : 1;
      c.style.filter = a ? 'brightness(' + (1 - a * .12) + ')' : 'none';
      c.classList.toggle('on', a === 0);
      c.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
    });
    var ct = $('.fcount');
    if (ct) ct.textContent = (cur + 1) + ' / ' + list.length;
  }
  function go(d) { cur = (cur + d + list.length) % list.length; layout(); }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(1); }, 3200); }
  if (flow) {
    $('.fprev').addEventListener('click', function () { go(-1); auto(); });
    $('.fnext').addEventListener('click', function () { go(1); auto(); });
    cards.forEach(function (c) {
      c.addEventListener('click', function () {
        var i = list.indexOf(c);
        if (i > -1 && i !== cur) { cur = i; layout(); auto(); }
      });
    });
    flow.addEventListener('mouseenter', function () { clearInterval(timer); });
    flow.addEventListener('mouseleave', auto);
    var sx = null, tr = $('.flow-track');
    tr.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    tr.addEventListener('pointerup', function (e) {
      if (sx !== null && Math.abs(e.clientX - sx) > 40) { go(e.clientX < sx ? 1 : -1); auto(); }
      sx = null;
    });
    $$('.chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var f = b.getAttribute('data-f');
        list = cards.filter(function (c) {
          var ok = f === 'todos' || c.getAttribute('data-c') === f;
          c.classList.toggle('off', !ok);
          return ok;
        });
        cur = 0; layout(); auto();
      });
    });
    window.addEventListener('resize', layout);
    layout(); auto();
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
