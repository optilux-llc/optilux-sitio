/* Portada v3 · Optilux: animaciones de scroll (capítulos de fotos, frase que se ilumina,
   entradas suaves), cabecera sólida al bajar y barra de WhatsApp. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame;

  // cabecera
  var top = document.querySelector('.top');
  // capítulos
  var chap = document.querySelector('.chapters');
  var track = chap && chap.querySelector('.ch-track');
  var phs = chap ? [].slice.call(chap.querySelectorAll('.ch-ph')) : [];
  var txts = chap ? [].slice.call(chap.querySelectorAll('.ch-t')) : [];
  var cnt = chap && chap.querySelector('.ch-num');
  var bar = chap && chap.querySelector('.ch-bar i');
  // frase
  var st = document.querySelector('.statement p');
  var words = [];
  if (st) {
    // envuelve cada palabra; las que están en <em> quedan doradas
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
  }

  if (reduce) {
    if (chap) chap.classList.add('still');
    words.forEach(function (w) { w.classList.add('on'); });
  }

  var n = phs.length, last = -1;
  function frame() {
    var vh = window.innerHeight;
    if (top) top.classList.toggle('solid', window.scrollY > 40);

    if (!reduce && track && n) {
      var r = track.getBoundingClientRect();
      var span = r.height - vh;                       // recorrido de scroll del tramo fijo
      var p = Math.min(Math.max(-r.top / span, 0), 1) * (n - 1); // 0 .. n-1
      for (var i = 1; i < n; i++) {
        var k = Math.min(Math.max(p - (i - 1), 0), 1);  // avance de la foto i (0 tapada, 1 visible)
        var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        phs[i].style.clipPath = 'inset(' + ((1 - e) * 100).toFixed(2) + '% 0 0 0)';
      }
      var a = Math.min(Math.round(p), n - 1);
      if (a !== last) {
        last = a;
        txts.forEach(function (t, j) { t.classList.toggle('on', j === a); });
        phs.forEach(function (ph, j) { ph.classList.toggle('on', j <= a); });
        if (cnt) cnt.textContent = ('0' + (a + 1)).slice(-2);
      }
      if (bar) bar.style.width = ((p / (n - 1)) * 100).toFixed(1) + '%';
    }

    if (!reduce && words.length) {
      var b = st.getBoundingClientRect();
      // se ilumina mientras la frase sube del 85 % al 35 % de la pantalla
      var q = (vh * .85 - b.top) / (vh * .5 + b.height * .6);
      var on = Math.round(Math.min(Math.max(q, 0), 1) * words.length);
      for (var w = 0; w < words.length; w++) words[w].classList.toggle('on', w < on);
    }
    ticking = false;
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; raf(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  // entradas suaves de títulos y bloques, una sola vez
  var rv = [].slice.call(document.querySelectorAll('.reveal'));
  var phone = document.querySelector('.phone');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target === phone ? 'play' : 'in');
        io.unobserve(e.target);
      });
    }, { threshold: .2 });
    rv.forEach(function (el) { io.observe(el); });
    if (phone) io.observe(phone);
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
    if (phone) phone.classList.add('play');
  }

  // cinta de oficios: botón de pausa
  var tr = document.querySelector('.trades');
  var tb = tr && tr.querySelector('button');
  if (tb) tb.addEventListener('click', function () {
    var p = tr.classList.toggle('paused');
    tb.setAttribute('aria-pressed', p ? 'true' : 'false');
    tb.setAttribute('aria-label', p ? 'Reanudar la cinta' : 'Pausar la cinta');
  });

  // la barra móvil y el botón flotante aparecen cuando el botón del hero ya no se ve
  var heroBtn = document.querySelector('.hero .btn');
  var fixed = [].slice.call(document.querySelectorAll('.bar,.wa-float'));
  var closeSec = document.getElementById('agenda');
  if (heroBtn && 'IntersectionObserver' in window) {
    var seeHero = true, seeClose = false;
    var upd = function () { fixed.forEach(function (f) { f.classList.toggle('hide', seeHero || seeClose); }); };
    upd();
    new IntersectionObserver(function (e) { seeHero = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroBtn);
    if (closeSec) new IntersectionObserver(function (e) { seeClose = e[0].isIntersecting; upd(); }, { threshold: .25 }).observe(closeSec);
  }

  // Pixel: 'Contact' al pulsar cualquier botón de WhatsApp
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (a && window.fbq) { try { fbq('track', 'Contact', { content_name: 'Diagnóstico gratis (WhatsApp)' }); } catch (_) {} }
  });
})();
