// Texto, guion y fondo. Funciona desde el primer momento; la escena 3D (escena.js) se carga aparte y se suma cuando está lista.
import { lerp, clamp, ease } from './util.js';

const secs = [...document.querySelectorAll('.s')], texts = secs.map(s => s.firstElementChild);
const head = document.getElementById('top'), stage = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Guion: estado al entrar y al salir de cada sección ----------
 bg fondo · d distancia · el/az cámara en grados · ty altura a la que mira
 x lado del frasco en pantallas anchas · lid tapa 0 cerrada, 1 fuera
 ring ingredientes visibles · ing ingrediente al frente · pet pétalos · fl flores al pie */
const base = { bg: '#b80f41', d: 7.8, el: 9, az: 0, ty: 1, x: .2, lid: 0, ring: 0, ing: 0, pet: 0, fl: 0 };
const S = (a, b = {}) => { const A = { ...base, ...a }; return [A, { ...A, ...b }].map(k => ({ ...k, bg: [1, 3, 5].map(n => parseInt(k.bg.slice(n, n + 2), 16)) })); };
const film = [
  S({ az: -14, pet: 1, fl: 1 }, { az: 8, d: 7.34 }),
  S({ bg: '#ffc2cf', az: 10, el: 14, d: 7.46, lid: .04, ty: 1.42 }, { az: 34, el: 26, lid: .72 }),
  S({ bg: '#ffe9e2', az: 60, el: 50, d: 3.7, ty: 1.5, x: .24, lid: 1 }, { az: 128, el: 60, d: 1.8, ty: 1.66, x: .03 }),
  S({ bg: '#ffc2cf', az: 150, el: 24, d: 7.91, lid: 1 }, { az: 172 }),
  S({ bg: '#12392b', az: 180, el: 22, d: 9.27, lid: 1, ring: 1, ing: 0 }, { az: 188 }),
  S({ bg: '#12392b', az: 196, el: 22, d: 9.27, lid: 1, ring: 1, ing: 1 }, { az: 204 }),
  S({ bg: '#12392b', az: 212, el: 22, d: 9.27, lid: 1, ring: 1, ing: 2 }, { az: 220 }),
  S({ bg: '#12392b', az: 228, el: 22, d: 9.27, lid: 1, ring: 1, ing: 3 }, { az: 236 }),
  S({ bg: '#ffb3c4', az: 270, el: 12, d: 7.68, lid: 1, pet: 1, fl: 1 }, { az: 292 }),
  S({ bg: '#ffe0e4', az: 310, el: 38, d: 5.88, lid: 1, ty: 1.27 }, { az: 326, d: 5.31 }),
  S({ bg: '#b80f41', az: 352, el: 9, d: 8.4, x: .25, lid: 0, pet: 1 }, { az: 368 }),
];

// En vertical la crema llena la pantalla desde el principio, para que el texto quede encima de ella
// y en la oferta el frasco se achica y sube, para dejar sitio a las opciones
const filmTall = film.map((k, i) => i === 2 ? [{ ...k[0], d: 2.05, el: 58 }, { ...k[1], d: 1.75 }] : i === film.length - 1 ? k.map(e => ({ ...e, d: 10.6, ty: .55 })) : k);

// Pantallas bajas (el navegador de Instagram o Facebook): el frasco se aleja para no tapar el texto. Mismo corte y factor que .still en style.css
const low = matchMedia('(max-height:740px) and (max-aspect-ratio:1/1)');

function readScroll() {
  const vh = innerHeight, y = scrollY;
  for (let i = 0; i < secs.length; i++) {
    const top = secs[i].offsetTop, h = secs[i].offsetHeight, last = i === secs.length - 1;
    if (y < top + h || last) {
      const hold = h - vh, l = y - top;
      return l <= hold || last ? { i, q: clamp(l / hold), t: 0 } : { i, q: 1, t: clamp((l - hold) / vh) };
    }
  }
}
function pose({ i, q, t }) {
  const film_ = innerWidth < 800 || innerWidth < innerHeight ? filmTall : film;
  const [A, B] = film_[i], a = t ? B : A, b = t ? film_[i + 1][0] : B, k = t ? ease(t) : q, o = {};
  for (const n in base) o[n] = n === 'bg' ? a.bg.map((c, n) => lerp(c, b.bg[n], k)) : lerp(a[n], b[n], k);
  if (low.matches) o.d *= 1 + .25 * clamp((o.d - 3) / 3);
  return o;
}
let ink;
function paintText({ i, t }) {
  texts.forEach((el, j) => {
    const v = j === i ? 1 - clamp(t / .4) : j === i + 1 ? clamp((t - .6) / .35) : 0;
    el.style.opacity = v; el.style.visibility = v ? 'visible' : 'hidden';
  });
  const end = secs[secs.length - 1]; head.classList.toggle('gone', scrollY > end.offsetTop + end.offsetHeight - innerHeight + 40);
  const light = secs[t > .5 ? i + 1 : i].dataset.ink;
  if (light !== ink) { ink = light; head.style.color = light ? '#fff' : '#4a0a22'; }
}


/* Mientras llega el 3D (o si el equipo no lo admite) el fondo y el texto ya responden al scroll,
   con la foto fija del frasco (img/frasco.webp) en el mismo sitio donde aparecerá el modelo. */
let live = false;
const still = () => { if (live) return; const s = readScroll(); paintText(s); stage.style.background = `rgb(${pose(s).bg.join()})`; };
addEventListener('scroll', still, { passive: true }); addEventListener('resize', still); still();
import('./escena.js').then(m => m.start({ stage, calm, base, readScroll, pose, paintText, ready() { live = true; stage.classList.add('live'); } })).catch(e => console.error(e));
