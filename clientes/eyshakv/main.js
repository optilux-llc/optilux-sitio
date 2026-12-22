import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const secs = [...document.querySelectorAll('.s')], texts = secs.map(s => s.firstElementChild);
const head = document.getElementById('top'), stage = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t * t * (3 - 2 * t);

/* ---------- Guion: estado al entrar y al salir de cada sección ----------
 bg fondo · d distancia · el/az cámara en grados · ty altura a la que mira
 x lado del frasco en pantallas anchas · lid tapa 0 cerrada, 1 fuera
 ring ingredientes visibles · ing ingrediente al frente · pet pétalos · fl flores al pie */
const base = { bg: '#b80f41', d: 7.8, el: 9, az: 0, ty: 1, x: .2, lid: 0, ring: 0, ing: 0, pet: 0, fl: 0 };
const S = (a, b = {}) => { const A = { ...base, ...a }; return [A, { ...A, ...b }].map(k => ({ ...k, bg: new THREE.Color(k.bg) })); };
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
  S({ bg: '#b80f41', az: 352, el: 9, d: 7.12, lid: 0, pet: 1, fl: 1 }, { az: 368 }),
];

// En vertical la crema llena la pantalla desde el principio, para que el texto quede encima de ella
const filmTall = film.map((k, i) => i === 2 ? [{ ...k[0], d: 2.05, el: 58 }, { ...k[1], d: 1.75 }] : k);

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
  for (const n in base) o[n] = n === 'bg' ? a.bg.clone().lerp(b.bg, k) : lerp(a[n], b[n], k);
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

/* ---------- Texturas dibujadas ---------- */
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const pics = new THREE.TextureLoader();
const photo = async (url, rep = 1) => { const t = await pics.loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(rep, 1); return t; };

/* ---------- Piezas ---------- */
const lathe = (pts, mat, seg = 128) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), mat);
const phys = o => new THREE.MeshPhysicalMaterial(o);
function creamGeo(R) {
  const nr = 110, na = 260, pos = [], idx = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) {
    const r = i / nr, a = j / na * Math.PI * 2;
    const ph = a + r * 15 + .3 * Math.sin(a * 2 + 1);                 // un solo trazo en espiral
    const ridge = Math.pow(.5 + .5 * Math.sin(ph), 1.7), env = Math.sin(Math.PI * clamp(r * .93 + .05));
    let y = .13 * ridge * env + .3 * Math.exp(-r * r * 26) * (1 + .25 * Math.sin(a + 1)) - .06 * r * r;
    y += .007 * Math.sin(r * 58 + a * 3) * env + .005 * Math.sin(a * 17 + r * 23) * env;
    const twist = .1 * Math.exp(-r * r * 26);
    pos.push(Math.cos(a) * r * R + twist, y, Math.sin(a) * r * R);
    if (i < nr && j < na) { const p = i * (na + 1) + j, s = p + na + 1; idx.push(p, p + 1, s, s, p + 1, s + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function petalGeo(L = 1, seed = 0) {
  const nu = 22, nv = 16, pos = [], col = [], idx = [], A = new THREE.Color('#6d0428'), B = new THREE.Color('#ee4f7c'), C = new THREE.Color('#ffb9c6'), c = new THREE.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv * 2 - 1, w = L * .56 * Math.pow(Math.sin(Math.PI * Math.min(1, .04 + u * .86)), .8);
    pos.push(v * w, u * L * (1 - .1 * v * v), L * (.42 * u - .5 * u * u * u + .1 * v * v * u) + .055 * L * Math.sin(v * 7 + seed + u * 5) * u * u);
    c.copy(A).lerp(B, clamp(u * 3.2)).lerp(C, clamp((u - .4) * 1.3)); if (j % 4 === 0) c.multiplyScalar(.9); col.push(c.r, c.g, c.b);
    if (i < nu && j < nv) { const p = i * (nv + 1) + j, s = p + nv + 1; idx.push(p, p + 1, s, s, p + 1, s + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const petalMat = phys({ vertexColors: true, side: THREE.DoubleSide, roughness: .55, sheen: .6, sheenColor: '#ff9db4', envMapIntensity: .8 });
const pollen = phys({ color: '#ffc629', roughness: .6 }), stem = phys({ color: '#ffb7a0', roughness: .5 });
const leafMat = phys({ color: '#2f7d4a', roughness: .5, side: THREE.DoubleSide });
function flower(L = 1) {
  const f = new THREE.Group();
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(petalGeo(L, i * 1.7), petalMat); m.rotation.z = i * Math.PI * .4; m.position.z = i * .006; f.add(m); }
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .02, .5 * L), new THREE.Vector3(0, .22 * L, .95 * L));
  f.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .03 * L, 8), stem));
  const dot = new THREE.SphereGeometry(.028 * L, 8, 6);
  for (let i = 0; i < 26; i++) { const p = curve.getPoint(.55 + .45 * i / 26), a = i * 2.4, m = new THREE.Mesh(dot, pollen); m.position.set(p.x + Math.cos(a) * .085 * L, p.y + Math.sin(a) * .085 * L, p.z); f.add(m); }
  return f;
}
function leaf(L) { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(L * .42, L * .45, 0, L); s.quadraticCurveTo(-L * .42, L * .45, 0, 0); const g = new THREE.ShapeGeometry(s, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.25 * p.getY(i) ** 2 + Math.abs(p.getX(i)) * .35); g.computeVertexNormals(); return new THREE.Mesh(g, leafMat); }
const egg = (r, sx, sy, sz, tip, mat, groove = 0) => { const g = new THREE.SphereGeometry(r, 48, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 - tip * Math.max(0, y) ** 1.6, n = 1 + groove * Math.sin(Math.atan2(z, x) * 15 + y * 3); p.setXYZ(i, x * r * sx * k * n, y * r * sy, z * r * sz * k * n); } g.computeVertexNormals(); return new THREE.Mesh(g, mat); };

async function start() {
  const [labelT, sideT, topT] = await Promise.all([photo('img/etiqueta.jpg'), photo('img/madera.jpg', 4), photo('img/madera.jpg', 1.6)]);
  const canvas = document.getElementById('c');
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const key = new THREE.DirectionalLight('#fff4ea', 2.3), rim = new THREE.DirectionalLight('#ffd2de', 1.1); scene.add(key, key.target, rim, rim.target);

  /* Frasco */
  const jar = new THREE.Group(); scene.add(jar);
  const glass = phys({ color: '#eef0ee', roughness: .3, envMapIntensity: 1.1 });
  jar.add(lathe([[0, 0], [.8, 0], [.9, .02], [.97, .08], [1, .18], [1, 1.4], [.985, 1.46], [.95, 1.5], [.92, 1.52], [.92, 1.74], [.905, 1.77], [.88, 1.775], [.86, 1.75], [.86, 1.2]], glass));
  for (const y of [1.6, 1.67]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.925, .016, 10, 128), glass); r.rotation.x = Math.PI / 2 + .02; r.position.y = y; jar.add(r); }
  const label = new THREE.Mesh(new THREE.CylinderGeometry(1.004, 1.004, 1.11, 160, 1, true, -Math.PI, Math.PI * 2), phys({ map: labelT, roughness: .5, clearcoat: .2, clearcoatRoughness: .4, envMapIntensity: .8 })); label.position.y = .76; jar.add(label);
  const cream = new THREE.Mesh(creamGeo(.866), phys({ color: '#fff0de', roughness: .36, envMapIntensity: .75 })); cream.position.y = 1.6; jar.add(cream);

  /* Tapa */
  const lid = new THREE.Group();
  const sideM = phys({ map: sideT, roughness: .5, clearcoat: .2 }), topM = phys({ map: topT, roughness: .5, clearcoat: .2 });
  lid.add(lathe([[.95, 0], [.98, .012], [.988, .035], [.988, .44], [.978, .465], [.955, .478]], sideM));
  const lt = new THREE.Mesh(new THREE.CircleGeometry(.957, 96), topM); lt.rotation.x = -Math.PI / 2; lt.position.y = .478; lid.add(lt);
  const li = new THREE.Mesh(new THREE.CircleGeometry(.955, 96), phys({ color: '#f4e8dc', roughness: .7 })); li.rotation.x = Math.PI / 2; lid.add(li);
  scene.add(lid);

  /* Sombra de contacto */
  const shTex = tex(256, 256, g => { const f = g.createRadialGradient(128, 128, 20, 128, 128, 128); f.addColorStop(0, '#2a0312b0'); f.addColorStop(.45, '#2a031266'); f.addColorStop(1, '#2a031200'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.01; scene.add(shadow);

  /* Flores al pie del frasco */
  const feet = new THREE.Group(); scene.add(feet);
  [[-1.12, .42, .95, .56, -.35, -.35], [1.2, .32, .75, .46, -.3, .45]].forEach(([x, y, z, L, rx, ry]) => { const f = flower(L); f.position.set(x, y, z); f.rotation.set(rx, ry, x); for (let k = 0; k < 2; k++) { const l = leaf(L * 1.35); l.rotation.z = (x < 0 ? 1 : -1) * (.8 + k * 1.1); l.position.z = -.06; f.add(l); } feet.add(f); });

  /* Ingredientes en órbita */
  const ring = new THREE.Group(); scene.add(ring);
  const nut = phys({ color: '#6b3a1e', roughness: .28, clearcoat: .6 }), butter = phys({ color: '#fbe8bd', roughness: .5, sheen: .6 }), alm = phys({ color: '#b5713a', roughness: .75 }), oil = phys({ color: '#f0a51c', roughness: .08, clearcoat: 1, emissive: '#a85a00', emissiveIntensity: .35 });
  const karite = new THREE.Group(); [[-.3, .05, .1, .4], [.32, -.12, .22, -.6], [.05, .38, -.15, 1.3]].forEach(([x, y, z, r]) => { const n = egg(.3, .85, 1.12, .85, .15, nut); n.position.set(x, y, z); n.rotation.set(r, r * 2, r); karite.add(n); });
  [[-.28, -.42, .22, .2], [.12, -.5, .3, .25], [.44, -.45, -.05, .17]].forEach(([x, y, z, s], i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(s, 40, 28), butter), p = b.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const m = 1 + .13 * Math.sin(p.getX(k) * 21 + i) * Math.cos(p.getY(k) * 19 + p.getZ(k) * 13); p.setXYZ(k, p.getX(k) * m, p.getY(k) * m, p.getZ(k) * m); } b.geometry.computeVertexNormals(); b.position.set(x, y, z); karite.add(b); });
  const hib = new THREE.Group(); hib.add(flower(.78)); [[.72, -.45, .3, .13], [-.7, -.55, .35, .09], [.5, .72, .3, .08], [-.45, .75, .2, .11]].forEach(([x, y, z, s]) => { const o = egg(s, 1, 1.25, 1, .55, oil); o.position.set(x, y, z); hib.add(o); });
  const almonds = new THREE.Group(); [[-.36, .1, 0, .5], [.3, .2, .15, -.5], [0, -.38, .28, 1.4], [.5, -.4, -.1, .1]].forEach(([x, y, z, r]) => { const a = egg(.34, .68, 1.15, .4, .6, alm, .03); a.position.set(x, y, z); a.rotation.set(.2, r, r); almonds.add(a); });
  const coco = new THREE.Group(), shell = phys({ color: '#5a3820', roughness: .95, side: THREE.DoubleSide }), flesh = phys({ color: '#fffaf2', roughness: .4, side: THREE.DoubleSide }), half = [], inn = [];
  for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; half.push([Math.sin(a) * .7, -Math.cos(a) * .7]); inn.push([Math.sin(a) * .54, -Math.cos(a) * .54]); }
  coco.add(lathe(half, shell, 64), lathe([...inn, [.66, .012], [.7, 0]], flesh, 64)); const drop = egg(.13, 1, 1.3, 1, .6, phys({ color: '#f7f1dc', roughness: .05, clearcoat: 1 })); drop.position.set(.1, .4, .1); coco.add(drop); coco.rotation.set(.75, 0, -.25); const cocoW = new THREE.Group(); cocoW.add(coco);
  const items = [karite, hib, almonds, cocoW]; items.forEach(o => ring.add(o));

  /* Pétalos en el aire */
  const track = m => { const P = [.55, 2.1, 2.9, 3.7, .55 + Math.PI * 2], k = Math.min(3, Math.floor(m)); return lerp(P[k], P[k + 1], m - k); };
  const N = 26, air = new THREE.InstancedMesh(petalGeo(.26, 2), petalMat, N), dum = new THREE.Object3D(); air.frustumCulled = false; scene.add(air);

  let W, H, tall;
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; tall = W < 800 || W < H; R.setPixelRatio(Math.min(devicePixelRatio, tall ? 1.75 : 2)); R.setSize(W, H, false); cam.aspect = W / H; };
  size(); new ResizeObserver(size).observe(stage);

  let cur = null;
  function draw(time, o) {
    const rad = Math.PI / 180, az = o.az * rad, el = o.el * rad;
    stage.style.background = '#' + o.bg.getHexString();
    // En vertical el frasco va arriba y el texto abajo
    const fit = tall ? Math.max(1.12, 1.0 / cam.aspect * .82) : Math.max(1, 1.7 / cam.aspect), near = clamp((o.d - 2) / 3), d = o.d * lerp(1, fit, near);
    cam.position.set(Math.sin(az) * Math.cos(el) * d, o.ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(0, o.ty, 0);
    cam.setViewOffset(W, H, tall ? 0 : -o.x * W, tall ? .17 * H : 0, W, H); cam.updateProjectionMatrix();
    key.position.set(Math.sin(az - .75) * 5, 5.2, Math.cos(az - .75) * 5); rim.position.set(Math.sin(az + 2.3) * 5, 2.5, Math.cos(az + 2.3) * 5);
    // La etiqueta acompaña a la cámara para que la marca siempre se lea
    jar.rotation.y = az + Math.sin(az * 1.4) * .2;

    const u = clamp(o.lid / .35), out = ease(clamp((o.lid - .3) / .7));     // desenrosca, sube y sale
    lid.position.set(Math.sin(az + 1.57) * out * 3.4, 1.51 + u * .34 + out * 2.9, Math.cos(az + 1.57) * out * 3.4);
    lid.rotation.set(0, az, 0); lid.rotateZ(-out * .9); lid.rotateX(out * .5); lid.rotateY(-u * 5.2);
    lid.visible = o.lid < .97;

    feet.visible = o.fl > .01; feet.rotation.y = az; feet.children.forEach((f, i) => f.scale.setScalar(Math.max(.001, o.fl) * (1 + .02 * Math.sin(time * 1.1 + i))));
    ring.visible = o.ring > .01;
    items.forEach((it, i) => {
      const m = (i - o.ing + 4) % 4, f = Math.max(0, 1 - Math.min(m, 4 - m)), a = az + track(m);   // el activo queda al frente
      const rr = lerp(2.15, 2.0, f) * lerp(.4, 1, o.ring); it.position.set(Math.sin(a) * rr, lerp(1.25, .8, f) + Math.sin(time * .8 + i * 2) * .06, Math.cos(a) * rr);
      it.scale.setScalar(Math.max(.001, o.ring * lerp(.5, 1.02, ease(f)))); it.rotation.y = az + .25 + Math.sin(time * .4 + i) * .22;
    });
    air.visible = o.pet > .01;
    if (air.visible) { for (let i = 0; i < N; i++) { const s = (i * .618) % 1, a = az - .9 + (i * .29 % 1) * 3.6, rr = 1.6 + (i * .37 % 1) * 1.6, y = 3.6 - ((time * .16 * (1 + s * .5) + scrollY * .0006 + s * 5.2) % 5.2); dum.position.set(Math.sin(a) * rr, y, Math.cos(a) * rr); dum.rotation.set(time * .5 + i, i * 2 + time * .3, i); dum.scale.setScalar(o.pet * (.6 + s * .7) * clamp((y + (tall ? -.1 : 1.6)) * 1.5) * clamp((3.6 - y) * 2)); dum.updateMatrix(); air.setMatrixAt(i, dum.matrix); } air.instanceMatrix.needsUpdate = true; }
    R.render(scene, cam);
  }
  let lastT = 0, lastKey = '', slow = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const s = readScroll(); paintText(s);
    if (scrollY > document.querySelector('footer').offsetTop) return;
    const dt = Math.min(.1, (ms - lastT) / 1000); lastT = ms;
    // Si el equipo va lento, baja la resolución en vez de perder fluidez
    slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && R.getPixelRatio() > 1) { R.setPixelRatio(Math.max(1, R.getPixelRatio() * .75)); R.setSize(W, H, false); slow = 0; }
    if (calm.matches) { // sin movimiento: una foto fija por sección
      const i = s.t > .5 ? s.i + 1 : s.i, k = i + '|' + W + '|' + H; if (k !== lastKey) { lastKey = k; draw(0, pose({ i, q: i === 1 ? 1 : 0, t: 0 })); } return;
    }
    lastKey = '';
    const goal = pose(s); if (!cur) cur = goal; const k = 1 - Math.exp(-dt * 7);
    for (const n in base) n === 'bg' ? cur.bg.lerp(goal.bg, k) : cur[n] = lerp(cur[n], goal[n], k);
    draw(ms / 1000, cur);
  }
  if (window.__still) window.__draw = (time = 1) => { const s = readScroll(); paintText(s); draw(time, pose(s)); }; else requestAnimationFrame(frame);
}

const plain = () => { document.documentElement.classList.add('nogl'); const f = () => paintText(readScroll()); addEventListener('scroll', f, { passive: true }); f(); };
paintText(readScroll());
Promise.race([Promise.all([document.fonts.ready]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => { start().catch(e => { console.error(e); plain(); }); });
