/* Portada v4 · Optilux: frase que se ilumina, línea de pasos que se llena con el scroll,
   entradas suaves, cabecera sólida, barra de WhatsApp y Pixel. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = document.querySelector('.top');

  // frase: una <span> por palabra; las de <em> quedan doradas
  var st = document.querySelector('.statement p'), words = [];
  if (st) {
    var html = '';
    [].forEach.call(st.childNodes, function (n) {
      var gold = n.nodeType === 1;
      (n.textContent || '').split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        html += /^\s+$/.test(t) ? t : '<span class="w' + (gold ? ' g' : '') + '">' + t + '</span>';
      });
    });
    st.innerHTML = html;
    words = [].slice.call(st.querySelectorAll('.w'));
    if (reduce) words.forEach(function (w) { w.classList.add('on'); });
  }

  // pasos
  var steps = document.querySelector('.steps');
  var stepEls = steps ? [].slice.call(steps.querySelectorAll('.step')) : [];

  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    if (top) top.classList.toggle('solid', window.scrollY > 40);
    if (reduce) return;

    if (words.length) {
      var b = st.getBoundingClientRect();
      var q = (vh * .85 - b.top) / (vh * .5 + b.height * .6);
      var on = Math.round(Math.min(Math.max(q, 0), 1) * words.length);
      for (var w = 0; w < words.length; w++) words[w].classList.toggle('on', w < on);
    }
    if (steps) {
      var r = steps.getBoundingClientRect();
      var mid = vh * .6;
      var p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
      steps.style.setProperty('--p', p.toFixed(3));
      stepEls.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < mid); });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  // entradas suaves, una sola vez
  var rv = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .18 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  // cinta: pausa
  var tr = document.querySelector('.trades'), tb = tr && tr.querySelector('button');
  if (tb) tb.addEventListener('click', function () {
    var p = tr.classList.toggle('paused');
    tb.setAttribute('aria-pressed', p ? 'true' : 'false');
    tb.setAttribute('aria-label', p ? 'Reanudar la cinta' : 'Pausar la cinta');
  });

  // barra móvil y botón flotante: solo cuando el botón del hero y el cierre no se ven
  var heroBtn = document.querySelector('.hero .btn');
  var fixed = [].slice.call(document.querySelectorAll('.bar,.wa-float'));
  var closeSec = document.getElementById('agenda');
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
