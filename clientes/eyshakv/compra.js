// Lleva directo al pago de la tienda (Shopify) con los frascos elegidos.
// Sin JavaScript, los formularios abren la tienda.
const HIBISCO = '51845946769703', PRECIO = 18, GRATIS = 65;
const pago = lineas => {
  // Conserva los parámetros del anuncio para que la tienda sepa de dónde vino la venta
  const q = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => /^(utm_|fbclid$)/.test(k)));
  location.href = `https://eyshakv.com/es/cart/${lineas.map(([id, n]) => `${id}:${n}`).join(',')}${q.size ? '?' + q : ''}`;
};

const oferta = document.getElementById('oferta'), boton = oferta.querySelector('button');
const n = () => +oferta.elements.n.value;
const pinta = () => { boton.textContent = `Comprar ${n()} por $${n() * PRECIO}`; };
oferta.addEventListener('change', pinta); pinta();
oferta.addEventListener('submit', e => { e.preventDefault(); pago([[HIBISCO, n()]]); });

const mezcla = document.getElementById('mezcla'), estado = document.getElementById('estado'), items = [...mezcla.querySelectorAll('li')];
const cant = new Map(items.map(li => [li.dataset.id, 1]));
const suma = () => {
  const t = [...cant.values()].reduce((a, b) => a + b, 0), total = t * PRECIO, faltan = Math.floor(GRATIS / PRECIO) + 1 - t;
  estado.textContent = !t ? 'Elige al menos un frasco.' : `${t} ${t === 1 ? 'frasco' : 'frascos'}, $${total}. ` + (total > GRATIS ? 'Envío gratis incluido.' : `Con ${faltan} más, el envío va gratis.`);
  mezcla.querySelector('[type=submit]').disabled = !t;
};
for (const li of items) {
  const id = li.dataset.id, nombre = li.querySelector('h3').textContent, caja = document.createElement('div'), out = document.createElement('output');
  caja.className = 'step';
  const b = (txt, d, label) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = txt; x.setAttribute('aria-label', `${label} ${nombre}`); x.onclick = () => { cant.set(id, Math.min(9, Math.max(0, cant.get(id) + d))); ver(); }; return x; };
  const ver = () => { out.textContent = cant.get(id); li.classList.toggle('off', !cant.get(id)); suma(); };
  caja.append(b('−', -1, 'Quitar'), out, b('+', 1, 'Añadir')); li.append(caja); ver();
}
mezcla.addEventListener('submit', e => { e.preventDefault(); pago([...cant].filter(([, n]) => n)); });
addEventListener('pageshow', () => { pinta(); suma(); });
