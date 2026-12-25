import * as THREE from 'three';
import { V, M, rng, box, cyl, sph, tor, tube, lathe, plane, group, mesh, pic, canvas, tex, glow, halo, wheel, FONT, clamp } from './util.js';
import { ROOMS, room, light, solid, wall, marco, hoja, floor, techo, ao, blob, blobMesh, ventana, aplique, vela, bombillaMat } from './level.js';
import { R, hit, fundir, silla, sillon, mueble, arana, nota, placaTx, pegatina, dibuja, hojaPapel } from './muebles.js';
import { SALON, PIANO, FUSIBLES, CENA } from './logic.js';

export const rueda = (cells, r, w, draw, bg, k = 1.5) => {
  const g = wheel(cells, r, w, draw, bg), h = hit(w * 1.15, r * 2 * k, r * 1.2, 0, 0, r * 0.5);
  g.add(h);
  g.userData.hit = h;
  return g;
};
export const cifra = (s = 82) => (c, v, x, y) => { c.fillStyle = '#2a1608'; c.font = `600 ${s}px ${FONT.body}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, x, y + 5); };
export const DIEZ = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
export const boton = (color, r = 0.03) => { const g = new THREE.Group(), a = cyl(r * 1.35, r * 1.45, 0.012, M.brass, 0, 0, 0.004, 24), b = cyl(r, r, 0.02, color, 0, 0, 0.016, 24); a.rotation.x = b.rotation.x = Math.PI / 2; g.add(a, b); g.userData.b = b; const h = hit(r * 3.2, r * 3.2, 0.06, 0, 0, 0.02); g.add(h); g.userData.hit = h; return g; };

export const GX = i => -14.5 + i * 1.5, GZ = j => -4.5 + j * 1.5;
export const posMueble = (p, o) => p.d ? [GX(p.f) + 0.75, GZ(o) + p.n * 0.75, Math.PI / 2] : [GX(o) + p.n * 0.75, GZ(p.f) + 0.75, 0];

export function cabina(id, cx, zf, piso) {
  const r = room(id), z = zf - 0.9, s = new THREE.Group();
  s.position.set(cx, 0, z);
  floor(r, M.alfL, cx, z, 2, 1.8, 0.004);
  s.add(plane(2, 1.8, M.maho, 0, 2.45, 0));
  s.children[0].rotation.x = Math.PI / 2;
  for (const [x, zz, ry, w] of [[-1, 0, Math.PI / 2, 1.8], [1, 0, -Math.PI / 2, 1.8], [0, -0.9, 0, 2]]) {
    const g = group(x, 0, zz, ry), n = Math.round(w / 0.6);
    g.add(box(w, 2.45, 0.03, M.maho, 0, 1.225, 0.01, 0), box(w, 0.04, 0.05, M.brass, 0, 0.95, 0.05, 0.01), box(w, 0.12, 0.05, M.dark, 0, 0.06, 0.03, 0.01), box(w, 0.1, 0.05, M.dark, 0, 2.4, 0.03, 0.01));
    for (let i = 0; i < n; i++) g.add(box(w / n - 0.12, 0.68, 0.02, M.dark, (i + 0.5 - n / 2) * w / n, 0.51, 0.03, 0.008), box(w / n - 0.12, 1.2, 0.02, M.dark, (i + 0.5 - n / 2) * w / n, 1.64, 0.03, 0.008));
    s.add(g);
  }
  const bm = bombillaMat(0xffc890, 4);
  s.add(lathe([[0.02, 0.1], [0.13, 0.06], [0.15, 0], [0, -0.02]], bm, 0, 2.34, 0, 20));
  r.s.add(s);
  const b = 1;
  solid(cx - 1.4, cx - b, zf - 2, zf);
  solid(cx + b, cx + 1.4, zf - 2, zf);
  solid(cx - 1.4, cx + 1.4, zf - 2.2, zf - 1.8);
  light(id, cx, 2.1, z, 0xffc890, 2.6, 4, { luz: 1 });
  const p = group(cx + 0.955, 1.32, z, -Math.PI / 2);
  r.d.add(p);
  p.add(box(0.3, 0.62, 0.02, M.brass, 0, 0, 0, 0.012), box(0.26, 0.58, 0.01, M.brassD, 0, 0, 0.01, 0.006));
  const bots = [], T = ['B', '1', '2', '3'];
  for (let i = 0; i < 4; i++) {
    const g = boton(M.white, 0.034), t = placaTx(0.05, 0.05, 64, [{ t: T[i], s: 0.8, y: 0.55 }], { sin: 1 });
    g.position.set(-0.03, -0.18 + i * 0.13, 0.014);
    t.position.set(0.085, -0.18 + i * 0.13, 0.018);
    const lm = new THREE.MeshStandardMaterial({ color: 0x3a1a10, emissive: 0xff9a40, emissiveIntensity: 0, roughness: 0.4 });
    const l = sph(0.012, lm, -0.1, -0.18 + i * 0.13, 0.02, 12);
    p.add(g, t, l);
    bots.push({ g, h: g.userData.hit, b: g.userData.b, lm });
  }
  const cer = group(0.085, 0.265, 0.018);
  const ck = cyl(0.016, 0.016, 0.01, M.steel, 0, 0, 0, 16);
  ck.rotation.x = Math.PI / 2;
  cer.add(ck, box(0.004, 0.016, 0.004, M.black, 0, 0, 0.005, 0));
  p.add(cer);
  const ph = hit(0.42, 0.75, 0.16);
  p.add(ph);
  const puertas = [];
  for (const k of [-1, 1]) {
    const g = group(cx + k * 0.335, 0, zf + 0.2);
    for (let i = 0; i < 6; i++) g.add(box(0.022, 2.22, 0.022, M.brassD, -0.29 + i * 0.116, 1.12, 0, 0.004));
    for (const y of [0.06, 0.72, 1.4, 2.2]) g.add(box(0.66, 0.05, 0.03, M.brass, 0, y, 0, 0.006));
    for (let i = 0; i < 5; i++) for (const y of [0.39, 1.06, 1.8]) { const t = tor(0.05, 0.006, M.brass, -0.232 + i * 0.116, y, 0); g.add(t); }
    const f = fundir(g);
    f.userData.x0 = f.position.x;
    f.userData.k = k;
    r.d.add(f);
    puertas.push(f);
  }
  const reja = hit(1.34, 2.2, 0.08);
  reja.position.set(cx, 1.1, zf + 0.2);
  r.d.add(reja);
  const col = solid(cx - 0.75, cx + 0.75, zf + 0.12, zf + 0.28);
  const ind = pic(0.62, 0.34, 256, (c, W, H) => {
    c.fillStyle = '#2a1a10'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d3a558'; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, H - 14, 100, Math.PI, 0); c.stroke();
    c.fillStyle = '#ecd9a8'; c.font = `600 34px ${FONT.body}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    T.forEach((t, i) => { const a = Math.PI + (i + 0.5) * Math.PI / 4; c.fillText(t, W / 2 + Math.cos(a) * 74, H - 14 + Math.sin(a) * 74); });
  }, { rough: 0.5 }, cx, 2.76, zf + 0.44);
  r.d.add(ind);
  const ag = box(0.012, 0.2, 0.01, M.brass, 0, 0.09, 0, 0.002), agG = group(cx, 2.61, zf + 0.452);
  agG.add(ag);
  agG.rotation.z = Math.PI / 2 - (piso + 0.5) * Math.PI / 4;
  r.d.add(agG);
  (R.asc ||= []).push({ id, r, cx, zf, piso, bots, ph, puertas, reja, col, p, bm });
  return r;
}

export const HUECO = 0.05;
export const MC = [-4.8, -3];
const mini = (g, x, z, w, d, m, h = 0) => { const q = new THREE.PlaneGeometry(w, d), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * d); q.rotateX(-Math.PI / 2); g.add(mesh(q, m, x, h, z)); };
export function arbol(x, z, s = 1, y = 0) { const g = group(x, y, z); g.add(cyl(0.12 * s, 0.16 * s, 0.6 * s, M.dark, 0, 0.3 * s, 0, 7)); for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry((1.05 - i * 0.22) * s, 1.1 * s, 8), i === 3 ? M.snow : M.pine, 0, (0.95 + i * 0.62) * s, 0); g.add(c); } return g; }

function maquetaA(r) {
  const X = 0, Z = 0.5, Y = 0.9, st = group(X, 0, Z);
  st.add(box(1.5, 0.08, 1.2, M.maho, 0, 0.82, 0, 0.012), box(1.42, 0.12, 1.12, M.dark, 0, 0.73, 0, 0.012), box(1.3, 0.03, 1.0, M.nieveM, 0, 0.865, 0, 0.006));
  for (const a of [-1, 1]) for (const b of [-1, 1]) st.add(lathe([[0.03, 0], [0.05, 0.05], [0.035, 0.12], [0.06, 0.4], [0.04, 0.6], [0.055, 0.7]], M.maho, a * 0.64, 0, b * 0.49, 14));
  r.s.add(st);
  solid(X - 0.72, X + 0.72, Z - 0.57, Z + 0.57);
  blob(r, X, Z, 1.6, 1.3);
  const m = group(X, Y - 0.018, Z);
  m.scale.setScalar(HUECO);
  const w = group(-MC[0], 0, -MC[1]), s = new THREE.Group();
  w.add(s);
  m.add(w);
  r.d.add(m);
  R.miniA = { m, w };
  mini(s, 0, 0, 10, 9, M.marble, 0.05);
  mini(s, -10, 0, 9.2, 9.2, M.parquet, 0.05);
  mini(s, -10.8, -7.8, 6.4, 5.6, M.damero, 0.05);
  const P = (x0, x1, z0, z1, mat, h = 1.5) => s.add(box(x1 - x0, h, z1 - z0, mat, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0));
  const lin = new THREE.MeshStandardMaterial({ color: 0x7a2630, roughness: 0.8 }), ls = new THREE.MeshStandardMaterial({ color: 0xcdb888, roughness: 0.8 }), lk = new THREE.MeshStandardMaterial({ color: 0xd8d2c0, roughness: 0.6 });
  P(-5.4, -5, -4.6, 0.1, lin); P(-5.4, -5, 1.4, 4.7, lin); P(-5.4, -0.65, -4.9, -4.5, lin); P(0.65, 5.3, -4.9, -4.5, lin); P(5, 5.3, -4.5, 4.7, lin); P(-5, -0.9, 4.5, 4.8, lin); P(0.9, 5.3, 4.5, 4.8, lin);
  P(-14.9, -14.6, -5, 4.9, ls); P(-14.6, -12.85, -5, -4.6, ls); P(-11.65, -5.4, -5, -4.6, ls); P(-14.9, -5, 4.6, 4.9, ls);
  P(-14.3, -14, -10.9, -5, lk); P(-7.6, -7.3, -10.9, -5, lk); P(-14.3, -7.3, -10.9, -10.6, lk);
  P(-1.3, -1, -6.9, -4.9, M.maho, 3.6); P(1, 1.3, -6.9, -4.9, M.maho, 3.6); P(-1.3, 1.3, -7, -6.7, M.maho, 3.6);
  P(3.2, 3.9, -0.9, 2.7, M.maho, 1.1); P(-12, -9.6, -8.1, -7.1, M.oak, 0.85); P(-8.3, -7.6, -10.4, -8.2, M.white, 0.9); P(-8.2, -7.6, -7, -5.8, M.white, 1.8);
  P(-8.4, -5.6, 2.9, 3.5, M.lacquer, 1.25); P(-8.2, -5.8, 2.6, 2.95, M.white, 0.75);
  s.add(box(1.5, 0.8, 1.2, M.maho, 0, 0.45, 0.5, 0), box(1.3, 0.2, 1, M.snow, 0, 0.9, 0.5, 0));
  for (const [x, z] of [[-3.4, 3], [-4, 1.6]]) s.add(box(0.8, 0.7, 0.8, M.leather, x, 0.4, z, 0.1));
  const q = rng(5);
  for (let i = 0; i < 26; i++) { const x = -17 + q() * 24.5, z = q() < 0.5 ? 5.6 + q() * 1 : -11.7 - q() * 1; s.add(arbol(x, z, 0.45 + q() * 0.4)); }
  for (let i = 0; i < 12; i++) s.add(arbol(-4 + q() * 9, -8 - q() * 3, 0.5 + q() * 0.5));
  w.remove(s);
  w.add(fundir(s));
  for (let i = 1; i < 6; i++) w.add(box(0.05, 0.02, 9, M.brass, GX(i), 0.07, 0, 0), box(9, 0.02, 0.05, M.brass, -10, 0.07, GZ(i), 0));
  const pu = hoja(1.3, 2.1); pu.position.set(-5.2, 0.05, 1.4); pu.rotation.y = Math.PI / 2; w.add(pu);
  const pk = hoja(1.2, 2.1); pk.position.set(-12.85, 0.05, -4.8); w.add(pk);
  R.miniA.pS = pu; R.miniA.pK = pk;
  R.miniA.hS = hit(1.3, 2.6, 2.2, -5.2, 1.2, 0.75);
  w.add(R.miniA.hS);
  R.miniA.hSal = hit(9, 0.5, 9, -10, 0.2, 0); w.add(R.miniA.hSal);
  R.miniA.hAsc = hit(2.6, 3.8, 2.4, 0, 1.9, -5.8); w.add(R.miniA.hAsc);
  R.miniA.piezas = SALON.piezas.map(p => { const g = mueble(p.t), h = hit(p.n * 1.5 - 0.1, 1.6, 1.4, 0, 0.8, 0); g.add(h); g.traverse(o => o.castShadow = false); w.add(g); return { g, h }; });
  const cab = new THREE.Group();
  cab.add(box(1.7, 2.3, 1.5, M.maho, 0, 1.2, 0, 0.05), box(1.8, 0.12, 1.6, M.brass, 0, 2.35, 0, 0.03), box(0.55, 1.9, 0.05, M.brass, -0.3, 1.1, 0.77, 0.01), box(0.55, 1.9, 0.05, M.brass, 0.3, 1.1, 0.77, 0.01), cyl(0.04, 0.04, 1.2, M.steel, 0, 3, 0, 8));
  R.miniA.cab = fundir(cab); R.miniA.cab.position.set(-0.05, 0.06, -5.75); w.add(R.miniA.cab);
  const con = new THREE.Group();
  con.add(box(0.5, 0.95, 0.45, M.iron, 0, 0, 0, 0.05), cyl(0.03, 0.03, 1.4, M.steel, 0, 1, 0, 8));
  R.miniA.con = fundir(con); R.miniA.con.position.set(1.15, 2.6, -5.8); w.add(R.miniA.con);
  const lz = sph(0.12, new THREE.MeshStandardMaterial({ color: 0x55301a, emissive: 0xffb050, emissiveIntensity: 0 }), 0, 3.75, -4.8, 12); w.add(lz); R.miniA.lz = lz;

  const c = group(X, 0.86, Z), W = 1.34, H = 0.52, D = 1.06;
  for (const [w2, h2, x, y, z, ry, rx] of [[W, H, 0, H / 2, D / 2, 0, 0], [W, H, 0, H / 2, -D / 2, Math.PI, 0], [D, H, W / 2, H / 2, 0, Math.PI / 2, 0], [D, H, -W / 2, H / 2, 0, -Math.PI / 2, 0], [W, D, 0, H, 0, 0, -Math.PI / 2]]) { const p = plane(w2, h2, M.pane, x, y, z); p.rotation.set(rx, ry, 0); p.renderOrder = 4; c.add(p); }
  for (const a of [-1, 1]) { for (const b of [-1, 1]) c.add(box(0.025, H, 0.025, M.brass, a * W / 2, H / 2, b * D / 2, 0.004)); for (const y of [0.01, H]) c.add(box(W, 0.025, 0.025, M.brass, 0, y, a * D / 2, 0.004), box(0.025, 0.025, D, M.brass, a * W / 2, y, 0, 0.004)); }
  const lk2 = group(0, 0.07, D / 2 + 0.03);
  lk2.add(box(0.4, 0.13, 0.05, M.brass, 0, 0, 0, 0.012));
  R.vitW = [];
  for (let i = 0; i < 4; i++) { const q2 = rueda(DIEZ, 0.05, 0.06, cifra()); q2.position.set(-0.115 + i * 0.077, 0, 0.0); q2.rotation.x = -0.24; lk2.add(q2); R.vitW.push(q2); }
  c.add(lk2);
  r.d.add(c);
  R.vit = c;
  R.vitHit = hit(1.4, 0.9, 1.15, X, 0.95, Z);
  r.d.add(R.vitHit);
}

function relojPared(r) {
  const g = group(1.95, 2.55, -4.47);
  g.add(box(0.62, 0.62, 0.08, M.maho, 0, 0, 0.0, 0.03), tor(0.25, 0.022, M.brass, 0, 0, 0.045), box(0.3, 0.42, 0.07, M.maho, 0, -0.46, 0, 0.02), box(0.2, 0.3, 0.01, M.pane, 0, -0.46, 0.04, 0.003), cyl(0.045, 0.045, 0.012, M.brass, 0, -0.52, 0.03, 18));
  g.children.at(-1).rotation.x = Math.PI / 2;
  r.s.add(g);
  const f = pic(0.5, 0.5, 512, (c, W) => {
    c.fillStyle = '#ecdfc0'; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 4, 0, 7); c.fill();
    c.translate(W / 2, W / 2); c.strokeStyle = c.fillStyle = '#23140a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.lineWidth = i % 5 ? 3 : 9; c.beginPath(); c.moveTo(0, -W / 2 + 18); c.lineTo(0, -W / 2 + (i % 5 ? 32 : 40)); c.stroke(); c.restore(); }
    c.font = `600 54px ${FONT.body}`;
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(i, Math.sin(a) * W * 0.345, -Math.cos(a) * W * 0.345 + 4); }
  }, { alpha: 1 }, 1.95, 2.55, -4.42);
  r.d.add(f);
  R.reloj = group(1.95, 2.55, -4.405);
  const h = group(), mi = group();
  h.add(box(0.026, 0.135, 0.006, M.black, 0, 0.055, 0, 0.002));
  mi.add(box(0.016, 0.205, 0.006, M.black, 0, 0.09, 0.006, 0.002));
  R.reloj.add(h, mi, sph(0.013, M.brass, 0, 0, 0.012, 10));
  R.reloj.userData.pon = (H, m) => { h.rotation.z = -((H % 12) + m / 60) * Math.PI / 6; mi.rotation.z = -m * Math.PI / 30; };
  R.reloj.userData.pon(11, 52);
  r.d.add(R.reloj);
  R.relojHit = hit(0.7, 1.1, 0.2, 1.95, 2.4, -4.4);
  r.d.add(R.relojHit);
}

function vestibulo() {
  const r = room('L'), h = 4.1;
  wall(r, M.papelL, 0, -4.5, 0, 10, h, { holes: [{ x: 0, w: 1.36, h: 2.3 }] });
  wall(r, M.papelL, -5, 0, Math.PI / 2, 9, h, { holes: [{ x: -0.75, w: 1.3, h: 2.2 }] });
  wall(r, M.papelL, 5, 0, -Math.PI / 2, 9, h, { wins: [{ x: -2.8, y: 2.05, w: 1.7, h: 2 }] });
  wall(r, M.papelL, 0, 4.5, Math.PI, 10, h, { holes: [{ x: 0, w: 1.9, h: 2.5 }], wins: [{ x: -3, y: 2.05, w: 1.6, h: 2 }, { x: 3, y: 2.05, w: 1.6, h: 2 }] });
  for (const [x, z, a, w] of [[0, -4.5, 0, 10], [-5, 0, Math.PI / 2, 9], [5, 0, -Math.PI / 2, 9], [0, 4.5, Math.PI, 10]]) ao(r, x, z, a, w);
  floor(r, M.marble, 0, 0, 10, 9);
  techo(r, M.ceil, 0, 0, 10, 9, h, 4, M.maho);
  marco(r, 0, -4.7, 0, 1.36, 2.3, 0.4);
  marco(r, -5.2, 0.75, Math.PI / 2, 1.3, 2.2, 0.4);
  R.ventL = ventana(r, 5, 2.05, -2.8, -Math.PI / 2, 1.7, 2);
  ventana(r, 3, 2.05, 4.5, Math.PI, 1.6, 2);
  ventana(r, -3, 2.05, 4.5, Math.PI, 1.6, 2);
  const e = group(0, 0, 4.56, Math.PI);
  for (const k of [-1, 1]) { const d = hoja(0.95, 2.5, M.maho, M.brass, true); d.position.set(k * 0.95, 0, 0); if (k > 0) d.rotation.y = Math.PI; e.add(d); }
  const ex = plane(2, 2.6, new THREE.MeshBasicMaterial({ color: 0x1a2740 }), 0, 1.3, -0.15);
  e.add(ex);
  r.s.add(e);
  marco(r, 0, 4.6, 0, 1.9, 2.5, 0.2);
  solid(-1, 1, 4.42, 4.8);
  R.salidaHit = hit(1.9, 2.4, 0.2, 0, 1.2, 4.45);
  r.d.add(R.salidaHit);

  const al = box(3.6, 0.012, 2.9, M.alfL, 0, 0.006, 0.5, 0); r.s.add(al);
  for (const a of [-1, 1]) r.s.add(box(3.6, 0.014, 0.12, M.brassD, 0, 0.007, 0.5 + a * 1.4, 0), box(0.12, 0.014, 2.9, M.brassD, a * 1.75, 0.007, 0.5, 0));
  maquetaA(r);
  relojPared(r);

  const mo = group(3.55, 0, 0.9);
  mo.add(box(0.66, 1.02, 3.6, M.maho, 0, 0.53, 0, 0.01), box(0.84, 0.06, 3.76, M.lacquer, 0, 1.08, 0, 0.016), box(0.7, 0.12, 3.64, M.dark, 0, 0.06, 0, 0.01), box(0.02, 0.03, 3.6, M.brass, -0.34, 0.96, 0, 0.004));
  for (let i = 0; i < 4; i++) mo.add(box(0.025, 0.66, 0.72, M.dark, -0.335, 0.54, -1.32 + i * 0.88, 0.008), box(0.03, 0.05, 0.78, M.maho, -0.345, 0.88, -1.32 + i * 0.88, 0.006), box(0.03, 0.05, 0.78, M.maho, -0.345, 0.2, -1.32 + i * 0.88, 0.006));
  r.s.add(mo);
  solid(3.2, 3.95, -0.95, 2.75);
  blob(r, 3.55, 0.9, 0.9, 3.8);
  R.velaMos = vela(r, 3.6, 1.11, -0.55, 0.9);
  light('L', 3.45, 1.55, -0.5, 0xff9a48, 1.9, 5, { fl: 1 });
  nota(r, 'damian', 3.5, 1.118, 0.25, 1.45);
  nota(r, 'registro', 3.5, 1.118, 1.0, 1.6, { w: 0.3, h: 0.24 });
  const tim = group(3.4, 1.11, 0.62); tim.add(lathe([[0.05, 0], [0.05, 0.012], [0.04, 0.03], [0.012, 0.048], [0.01, 0.06], [0, 0.062]], M.brass, 0, 0, 0, 20)); r.s.add(tim);
  const rd = group(3.62, 1.11, 2.1, -Math.PI / 2 - 0.1);
  rd.add(box(0.52, 0.34, 0.24, M.maho, 0, 0.17, 0, 0.05), box(0.28, 0.2, 0.01, M.linen, -0.08, 0.18, 0.121, 0.004), box(0.13, 0.06, 0.01, M.brass, 0.17, 0.24, 0.12, 0.003), cyl(0.024, 0.024, 0.024, M.brass, 0.13, 0.12, 0.125, 14), cyl(0.024, 0.024, 0.024, M.brass, 0.2, 0.12, 0.125, 14));
  for (const c of rd.children.slice(-2)) c.rotation.x = Math.PI / 2;
  r.s.add(rd);
  R.radioHit = hit(0.4, 0.42, 0.6, 3.6, 1.28, 2.1);
  r.d.add(R.radioHit);

  const cas = group(4.96, 1.95, 0.9, -Math.PI / 2);
  cas.add(box(2.5, 1.5, 0.05, M.maho, 0, 0, 0, 0.012), box(2.6, 0.08, 0.16, M.maho, 0, 0.77, 0.04, 0.014), box(2.6, 0.06, 0.16, M.maho, 0, -0.76, 0.04, 0.014));
  const nums = [];
  for (let f = 0; f < 3; f++) for (let c = 0; c < 6; c++) nums.push(f * 6 + c + 1);
  nums.splice(16, 1);
  R.casillas = {};
  nums.forEach((n, i) => {
    const f = i < 12 ? (i / 6 | 0) : 2, k = i % 6, cols = f === 2 ? 5 : 6, x = (k - (cols - 1) / 2) * 0.385, y = 0.47 - f * 0.47;
    cas.add(box(0.33, 0.36, 0.02, M.dark, x, y, 0.03, 0.008), box(0.35, 0.022, 0.1, M.maho, x, y - 0.18, 0.06, 0.004));
    const t = placaTx(0.13, 0.075, 96, [{ t: n, s: 0.5, y: 0.54 }], { emi: 0.2 }); t.position.set(x, y + 0.11, 0.045); cas.add(t);
    if (![2, 4, 9, 11, 14].includes(n)) cas.add(tor(0.018, 0.004, M.brass, x, y - 0.01, 0.055), cyl(0.005, 0.005, 0.09, M.brass, x, y - 0.075, 0.055, 6), box(0.022, 0.012, 0.005, M.brass, x + 0.011, y - 0.11, 0.055, 0.001));
  });
  for (let f = 0; f < 3; f++) { const t = placaTx(0.2, 0.09, 128, [{ t: ['1.ª', '2.ª', '3.ª'][f], s: 0.36, y: 0.54 }], { a: '#3a1a14', b: '#2c120e', tinta: '#e8c88a', emi: 0.2 }); t.position.set(-1.36, 0.47 - f * 0.47, 0.03); cas.add(t); }
  r.d.add(cas);
  R.casHit = hit(0.2, 1.5, 2.6, 4.9, 1.95, 0.9);
  r.d.add(R.casHit);

  const s1 = sillon(); s1.position.set(-4.0, 0, 3.4); s1.rotation.y = 2.2; r.s.add(fundir(s1)); solid(-4.5, -3.55, 2.95, 3.9); blob(r, -4, 3.4, 1, 1);
  const s2 = sillon(); s2.position.set(-4.25, 0, 2.05); s2.rotation.y = 1.5; r.s.add(fundir(s2)); solid(-4.7, -3.8, 1.6, 2.5); blob(r, -4.25, 2.05, 1, 1);
  const mt = group(-3.1, 0, 2.55); mt.add(cyl(0.38, 0.38, 0.03, M.maho, 0, 0.52, 0, 30), cyl(0.03, 0.05, 0.5, M.maho, 0, 0.26, 0, 12), cyl(0.2, 0.24, 0.03, M.maho, 0, 0.02, 0, 24)); r.s.add(mt); solid(-3.4, -2.8, 2.25, 2.85); blob(r, -3.1, 2.55, 0.8, 0.8);
  vela(r, -3.25, 0.535, 2.35, 0.7);
  light('L', -3.2, 1.1, 2.4, 0xff9a48, 1.7, 5, { fl: 1 });
  nota(r, 'prensa', -3.02, 0.542, 2.68, 0.6, { w: 0.26, h: 0.34 });
  for (const x of [-1, 1]) { const g = group(x * 4.35, 0, -3.95); g.add(lathe([[0.16, 0], [0.24, 0.1], [0.28, 0.42], [0.25, 0.45], [0.2, 0.43]], M.copper, 0, 0, 0, 24)); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 0.25 + (i % 4) * 0.08; g.add(tube([[0, 0.4, 0], [Math.cos(a) * q * 0.4, 0.8 + (i % 3) * 0.12, Math.sin(a) * q * 0.4], [Math.cos(a) * q, 0.95 + (i % 3) * 0.2, Math.sin(a) * q]], 0.008, M.gray, 6)); } r.s.add(fundir(g)); blob(r, x * 4.35, -3.95, 0.6, 0.6); solid(x * 4.35 - 0.26, x * 4.35 + 0.26, -4.2, -3.7); }

  R.fotoMarco = group(-2.5, 1.95, -4.46);
  R.fotoMarco.add(box(1.02, 0.76, 0.04, M.brassD, 0, 0, 0, 0.012));
  r.d.add(R.fotoMarco);
  const fh = hit(1.1, 0.85, 0.16, 0, 0, 0.04); R.fotoMarco.add(fh);
  (R.notas ||= {}).inauguracion = { h: fh, z: 'L' };

  const bm = bombillaMat(); R.haloL = [];
  arana(r, 0, 3.05, 0.5, bm, R.haloL);
  for (const [x, z, a] of [[-3.95, -4.5, 0], [3.3, -4.5, 0], [-5, -1.4, Math.PI / 2], [-5, 3.0, Math.PI / 2]]) aplique(r, x, 2.15, z, a, bm, R.haloL);
  light('L', 0, 3.0, 0.5, 0xffc080, 6.5, 10, { luz: 1 });
  light('L', -3.9, 2.2, -3.4, 0xffb468, 2.2, 5, { luz: 1 });
  light('L', 3.6, 2.4, -3.2, 0x8fb2e8, 1.6, 5);
}

const comida = [
  c => { c.fillStyle = '#7a3a1e'; c.beginPath(); c.ellipse(58, 66, 26, 19, -0.4, 0, 7); c.fill(); c.strokeStyle = '#efe6d2'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(78, 54); c.lineTo(98, 40); c.stroke(); c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(100, 36, 6, 0, 7); c.arc(103, 44, 6, 0, 7); c.fill(); c.fillStyle = '#a65a30'; c.beginPath(); c.ellipse(52, 60, 14, 8, -0.4, 0, 7); c.fill(); },
  c => { c.fillStyle = '#7f97a4'; c.beginPath(); c.moveTo(22, 64); c.quadraticCurveTo(54, 34, 88, 64); c.quadraticCurveTo(54, 94, 22, 64); c.fill(); c.beginPath(); c.moveTo(84, 64); c.lineTo(106, 48); c.lineTo(106, 80); c.fill(); c.fillStyle = '#d88a78'; c.fillRect(38, 62, 44, 4); c.fillStyle = '#14202a'; c.beginPath(); c.arc(36, 60, 3.5, 0, 7); c.fill(); },
  c => { c.fillStyle = '#c4822e'; c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); c.fillStyle = '#5c8a3c'; for (const [x, y] of [[50, 56], [74, 50], [66, 76], [82, 70], [52, 78]]) c.fillRect(x, y, 8, 5); c.strokeStyle = '#f3e6c4'; c.lineWidth = 3; for (const y of [58, 66, 74]) { c.beginPath(); c.moveTo(44, y); c.quadraticCurveTo(54, y - 7, 64, y); c.quadraticCurveTo(74, y + 7, 84, y); c.stroke(); } },
  c => { c.fillStyle = '#e4b23c'; c.beginPath(); c.arc(64, 64, 33, 0, 7); c.fill(); c.fillStyle = '#c4882a'; for (const [x, y, q] of [[52, 54, 8], [76, 60, 10], [60, 78, 8], [80, 78, 5], [66, 46, 5]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } c.strokeStyle = '#8f5e18'; c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(96, 52); c.moveTo(64, 64); c.lineTo(92, 82); c.stroke(); },
  c => { c.fillStyle = '#a83222'; c.beginPath(); c.arc(54, 68, 22, 0, 7); c.arc(74, 68, 22, 0, 7); c.fill(); c.strokeStyle = '#4a2a14'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 52); c.quadraticCurveTo(64, 40, 70, 32); c.stroke(); c.fillStyle = '#4f7a34'; c.beginPath(); c.ellipse(80, 38, 11, 5, -0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,190,.5)'; c.beginPath(); c.ellipse(48, 62, 5, 9, 0.4, 0, 7); c.fill(); },
  c => { c.fillStyle = '#c9a04a'; c.fillRect(38, 50, 46, 38); c.fillStyle = '#efe6d2'; c.fillRect(34, 46, 54, 8); c.fillRect(34, 54, 6, 36); c.fillRect(82, 54, 6, 36); c.fillRect(34, 86, 54, 7); c.strokeStyle = '#efe6d2'; c.lineWidth = 6; c.beginPath(); c.arc(90, 68, 11, -1.4, 1.4); c.stroke(); c.strokeStyle = 'rgba(120,110,100,.8)'; c.lineWidth = 3; for (const x of [50, 62, 74]) { c.beginPath(); c.moveTo(x, 42); c.quadraticCurveTo(x - 6, 34, x, 28); c.quadraticCurveTo(x + 6, 22, x, 16); c.stroke(); } }
];
export const PLATO_N = ['Cordero', 'Trucha', 'Sopa', 'Tortilla', 'Manzana asada', 'Caldo'];

function cocina() {
  const r = room('K'), h = 3.1, X = -10.8, Z = -7.8, o = { zoc: null };
  wall(r, M.tile, X, -10.6, 0, 6.4, h, o);
  wall(r, M.tile, -14, Z, Math.PI / 2, 5.6, h, o);
  wall(r, M.tile, -7.6, Z, -Math.PI / 2, 5.6, h, { ...o });
  wall(r, M.tile, X, -5, Math.PI, 6.4, h, { ...o, holes: [{ x: 1.45, w: 1.2, h: 2.15 }] });
  for (const [x, z, a, w] of [[X, -10.6, 0, 6.4], [-14, Z, Math.PI / 2, 5.6], [-7.6, Z, -Math.PI / 2, 5.6], [X, -5, Math.PI, 6.4]]) { ao(r, x, z, a, w); const g = group(x, 0, z, a); if (z !== -5) g.add(box(w, 0.07, 0.03, M.enamel, 0, 1.6, 0.012, 0.004), box(w, 0.12, 0.04, M.enamel, 0, 0.06, 0.018, 0.006)); r.s.add(g); }
  floor(r, M.damero, X, Z, 6.4, 5.6);
  techo(r, M.ceil, X, Z, 6.4, 5.6, h, 3, M.oak);
  const mm = group(-10.8, 0, -7.6); mm.add(box(2.4, 0.07, 1.0, M.oak, 0, 0.86, 0, 0.014), box(2.2, 0.12, 0.86, M.white, 0, 0.77, 0, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) mm.add(box(0.08, 0.8, 0.08, M.white, a * 1.05, 0.4, b * 0.38, 0.01)); mm.add(cyl(0.16, 0.13, 0.06, M.copper, 0.7, 0.93, 0.15, 24), box(0.45, 0.03, 0.3, M.oak, -0.75, 0.91, 0.1, 0.01), box(0.26, 0.004, 0.05, M.steel, -0.75, 0.93, 0.1, 0)); r.s.add(fundir(mm)); solid(-12.05, -9.55, -8.15, -7.05); blob(r, -10.8, -7.6, 2.6, 1.2);
  vela(r, -10.35, 0.9, -7.35, 1.1); light('K', -10.35, 1.5, -7.3, 0xff9a48, 2.2, 6, { fl: 1 });
  nota(r, 'benita', -10.9, 0.905, -7.45, 0.2);

  const co = group(-7.95, 0, -9.3, -Math.PI / 2); co.add(box(1.7, 0.86, 0.66, M.white, 0, 0.45, 0, 0.03), box(1.72, 0.05, 0.7, M.steel, 0, 0.9, 0, 0.01), box(0.7, 0.44, 0.03, M.enamel, -0.38, 0.42, 0.335, 0.02), box(0.7, 0.44, 0.03, M.enamel, 0.38, 0.42, 0.335, 0.02), box(0.5, 0.025, 0.04, M.steel, -0.38, 0.6, 0.37, 0.01), box(0.5, 0.025, 0.04, M.steel, 0.38, 0.6, 0.37, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) co.add(cyl(0.14, 0.14, 0.02, M.iron, a * 0.42, 0.93, b * 0.16, 24)); for (let i = 0; i < 5; i++) { const q = cyl(0.025, 0.025, 0.03, M.black, -0.6 + i * 0.3, 0.78, 0.34, 12); q.rotation.x = Math.PI / 2; co.add(q); } co.add(cyl(0.17, 0.15, 0.22, M.copper, 0.42, 1.05, -0.16, 24), box(1.7, 0.3, 0.02, M.white, 0, 1.08, -0.33, 0.006)); r.s.add(fundir(co)); solid(-8.35, -7.6, -10.2, -8.4); R.hornoHit = hit(0.8, 1.1, 1.8, -7.95, 0.6, -9.3); r.d.add(R.hornoHit);
  const ne = group(-8.0, 0, -6.4, -Math.PI / 2); ne.add(box(0.86, 1.75, 0.7, M.white, 0, 0.92, 0, 0.09), box(0.8, 1.1, 0.03, M.cream, 0, 1.15, 0.355, 0.05), box(0.8, 0.48, 0.03, M.cream, 0, 0.33, 0.355, 0.05), box(0.03, 0.26, 0.05, M.steel, -0.3, 1.1, 0.4, 0.012), box(0.2, 0.05, 0.01, M.steel, 0.15, 1.55, 0.375, 0.004)); r.s.add(fundir(ne)); solid(-8.4, -7.6, -6.9, -5.9); R.neveraHit = hit(0.8, 1.8, 0.95, -8.0, 0.95, -6.4); r.d.add(R.neveraHit);
  const fr = group(-13.65, 0, -9.4, Math.PI / 2); fr.add(box(1.7, 0.8, 0.6, M.white, 0, 0.42, 0, 0.012), box(1.74, 0.07, 0.66, M.stone, 0, 0.86, 0, 0.012), box(0.6, 0.02, 0.42, M.iron, -0.35, 0.9, 0.02, 0.005), tube([[-0.35, 0.9, -0.24], [-0.35, 1.2, -0.22], [-0.35, 1.2, -0.02], [-0.35, 1.1, 0]], 0.014, M.brass, 14)); for (let i = 0; i < 7; i++) { const p = cyl(0.12, 0.09, 0.015, M.white, 0.15 + i * 0.07, 1.02, -0.05, 22); p.rotation.z = Math.PI / 2 - 0.2; fr.add(p); } for (const a of [-0.42, 0.42]) fr.add(box(0.78, 0.62, 0.02, M.cream, a, 0.44, 0.305, 0.01), sph(0.018, M.brass, a + 0.3, 0.5, 0.325, 10)); r.s.add(fundir(fr)); solid(-14, -13.3, -10.3, -8.5);
  const re = group(-7.72, 1.95, -9.3, -Math.PI / 2); re.add(box(1.8, 0.04, 0.24, M.oak, 0, 0, 0, 0.006)); for (let i = 0; i < 5; i++) re.add(cyl(0.09 - i * 0.008, 0.09 - i * 0.008, 0.17, M.copper, -0.7 + i * 0.34, 0.1, 0, 18)); r.s.add(fundir(re));

  const mp = group(X, 0, -10.55); r.d.add(mp);
  const st = new THREE.Group();
  st.add(box(2.3, 0.1, 0.42, M.oak, 0, 0.82, 0.2, 0.012), box(2.3, 0.8, 0.36, M.white, 0, 0.4, 0.18, 0.012), box(2.1, 0.1, 0.3, M.maho, 0, 2.12, 0.13, 0.012), box(2.02, 1.12, 0.03, M.iron, 0, 1.5, 0.01, 0));
  for (const x of [-1, 1]) st.add(box(0.08, 1.2, 0.28, M.maho, x * 1.0, 1.5, 0.13, 0.01));
  st.add(box(2, 0.05, 0.26, M.maho, 0, 1.5, 0.13, 0.008), box(2, 0.05, 0.26, M.maho, 0, 0.95, 0.13, 0.008));
  for (const [x, y] of [[-0.33, 1.78], [0.33, 1.78], [0, 1.22]]) st.add(box(0.04, 0.52, 0.24, M.maho, x, y, 0.13, 0.006));
  mp.add(fundir(st));
  R.cenaSl = [[-0.66, 1.78], [0, 1.78], [0.66, 1.78], [-0.5, 1.23], [0.5, 1.23]].map(([x, y], i) => {
    const t = placaTx(0.13, 0.075, 96, [{ t: CENA.cuartos[i], s: 0.52, y: 0.54 }], { emi: 0.25 }); t.position.set(x, y - 0.265, 0.275); mp.add(t);
    const hh = hit(0.58, 0.48, 0.2, x, y, 0.15); mp.add(hh); return { p: V(x, y - 0.015, 0.2), h: hh };
  });
  R.platos = comida.map((f, i) => {
    const g = new THREE.Group(), p = cyl(0.165, 0.165, 0.012, M.white, 0, 0, 0, 36); p.rotation.x = Math.PI / 2; g.add(p, tor(0.155, 0.007, M.enamel, 0, 0, 0.007));
    const d = pic(0.27, 0.27, 128, c => f(c), { alpha: 1, rough: 0.6 }, 0, 0, 0.009); g.add(d); const hh = hit(0.33, 0.33, 0.1); g.add(hh); mp.add(g); return { g, h: hh, home: V(-0.95 + i * 0.38, 1.0, 0.36), canvas: d.userData.canvas };
  });
  const pal = group(1.32, 1.45, 0.06); pal.add(box(0.16, 0.42, 0.05, M.brass, 0, 0, 0, 0.012)); const br = group(0, -0.08, 0.03); br.add(cyl(0.014, 0.014, 0.24, M.steel, 0, 0.12, 0.05, 10), sph(0.036, M.red, 0, 0.25, 0.05, 14)); br.rotation.x = 0.4; pal.add(br); const palh = hit(0.26, 0.56, 0.24, 0, 0.05, 0.06); pal.add(palh); mp.add(pal); R.cenaPal = { br, h: palh };
  R.mpHit = hit(2.4, 1.5, 0.5, X, 1.45, -10.35); r.d.add(R.mpHit);
  R.plomo = group(0.0, 1.05, 0.3); R.plomo.add(box(0.1, 0.17, 0.08, M.iron, 0, 0, 0, 0.012), tor(0.022, 0.006, M.brass, 0, 0.105, 0)); const plh = hit(0.26, 0.32, 0.22); R.plomo.add(plh); R.plomo.userData.hit = plh; mp.add(R.plomo);
  solid(-12.05, -9.4, -10.6, -10.05);

  const cu = group(-13.96, 1.55, -7.1, Math.PI / 2); r.d.add(cu);
  cu.add(box(1.02, 0.62, 0.06, M.enamel, 0, 0.1, 0, 0.012), box(0.94, 0.54, 0.02, M.black, 0, 0.1, 0.03, 0.006), box(1.02, 0.03, 0.18, M.oak, 0, -0.28, 0.07, 0.006));
  R.fusSl = []; R.fusL = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.345 + i * 0.23, t = placaTx(0.2, 0.05, 192, [{ t: FUSIBLES.lineas[i], s: 0.16, y: 0.54 }], { a: '#e8dfc8', b: '#d8ccae', emi: 0.2 }); t.position.set(x, 0.31, 0.046);
    cu.add(t, box(0.09, 0.03, 0.03, M.brass, x, 0.2, 0.045, 0.004), box(0.09, 0.03, 0.03, M.brass, x, 0.0, 0.045, 0.004));
    const lm = new THREE.MeshStandardMaterial({ color: 0x2a1a14, emissive: 0xffb050, emissiveIntensity: 0, roughness: 0.4 }); cu.add(sph(0.017, lm, x, -0.08, 0.045, 14)); R.fusL.push(lm);
    const hh = hit(0.2, 0.34, 0.1, x, 0.08, 0.06); cu.add(hh); R.fusSl.push({ p: V(x, 0.1, 0.062), h: hh });
  }
  R.fus = FUSIBLES.hay.map((n, i) => { const g = new THREE.Group(); g.add(cyl(0.027, 0.027, 0.12, M.cream, 0, 0, 0, 18), cyl(0.029, 0.029, 0.03, M.brass, 0, 0.066, 0, 18), cyl(0.029, 0.029, 0.03, M.brass, 0, -0.066, 0, 18)); const t = placaTx(0.052, 0.062, 96, [{ t: n, s: 0.72, y: 0.55 }], { a: '#f2ead6', b: '#e6dcc2', sin: 1, emi: 0.25 }); t.position.z = 0.0285; g.add(t); const hh = hit(0.1, 0.2, 0.08); g.add(hh); cu.add(g); return { g, h: hh, home: V(-0.42 + i * 0.14, -0.18, 0.09) }; });
  R.fusHit = hit(0.2, 0.9, 1.2, -13.9, 1.55, -7.1); r.d.add(R.fusHit);
  nota(r, 'electricista', -13.97, 1.5, -6.05, 0.05, { pared: Math.PI / 2 });
  const bm = bombillaMat(); R.haloK = [];
  for (const x of [-13.0, -8.75]) aplique(r, x, 2.1, -10.6, 0, bm, R.haloK);
  light('K', -10.8, 2.7, -7.6, 0xffd2a0, 5, 8, { luz: 1 });
}

function salon() {
  const r = room('S'), h = 4.4, X = -10, w = 9.2;
  wall(r, M.papelS, X, -4.6, 0, w, h, { holes: [{ x: -2.25, w: 1.2, h: 2.15 }] });
  wall(r, M.papelS, -14.6, 0, Math.PI / 2, 9.2, h, { wins: [{ x: 0, y: 2.3, w: 2.2, h: 2.5 }] });
  wall(r, M.papelS, -5.4, 0, -Math.PI / 2, 9.2, h, { holes: [{ x: 0.75, w: 1.3, h: 2.2 }] });
  wall(r, M.papelS, X, 4.6, Math.PI, w, h, { wins: [{ x: 0.9, y: 2.3, w: 2.2, h: 2.5 }] });
  for (const [x, z, a] of [[X, -4.6, 0], [-14.6, 0, Math.PI / 2], [-5.4, 0, -Math.PI / 2], [X, 4.6, Math.PI]]) ao(r, x, z, a, 9.2);
  floor(r, M.parquet, X, 0, w, 9.2);
  techo(r, M.ceil, X, 0, w, 9.2, h, 0);
  for (const [a, b, m] of [[8.4, 0.08, 0.1], [6.6, 0.06, 0.08]]) for (const k of [-1, 1]) r.s.add(box(a, b, m, M.brassD, X, h - 0.03, k * a / 2, 0.01), box(m, b, a, M.brassD, X + k * a / 2, h - 0.03, 0, 0.01));
  marco(r, -12.25, -4.8, 0, 1.2, 2.15, 0.4);
  ventana(r, -14.6, 2.3, 0, Math.PI / 2, 2.2, 2.5, M.velvetG);
  ventana(r, -10.9, 2.3, 4.6, Math.PI, 2.2, 2.5, M.velvetG);
  for (let i = 1; i < 6; i++) r.s.add(box(0.025, 0.004, 9, M.brass, GX(i), 0.003, 0, 0), box(9, 0.004, 0.025, M.brass, X, 0.003, GZ(i), 0));
  R.colK = solid(-12.9, -11.6, -4.95, -4.65);
  R.colS = solid(-5.35, -5.05, 0.05, 1.45);
  const pk = hoja(1.2, 2.12, M.maho); pk.position.set(-12.85, 0, -4.8); r.d.add(pk); R.puertaK = pk;
  const ps = hoja(1.3, 2.17, M.maho); ps.position.set(-5.2, 0, 1.4); ps.rotation.y = Math.PI / 2; ROOMS.L.d.add(ps); R.puertaS = ps;
  R.puertaSHit = hit(0.24, 2.1, 1.25, -5.14, 1.1, 0.75); ROOMS.L.d.add(R.puertaSHit);
  R.puertaKHit = hit(1.15, 2.1, 0.24, -12.25, 1.1, -4.74); r.d.add(R.puertaKHit);

  R.muebles = SALON.piezas.map(p => { const g = mueble(p.t), b = blobMesh(p.n * 1.4, 0.9); g.add(b); r.d.add(g); return { g, col: solid(0, 0, 0, 0) }; });

  const pi = group(-7, 0, 2.7, Math.PI), S = new THREE.Group();
  S.add(box(1.7, 1.28, 0.34, M.lacquer, 0, 0.66, -0.2, 0.016), box(1.76, 0.05, 0.42, M.lacquer, 0, 1.32, -0.2, 0.014), box(1.7, 0.1, 0.4, M.lacquer, 0, 0.66, 0.14, 0.012), box(0.07, 0.24, 0.42, M.lacquer, -0.82, 0.74, 0.14, 0.016), box(0.07, 0.24, 0.42, M.lacquer, 0.82, 0.74, 0.14, 0.016), box(1.5, 0.3, 0.02, M.lacquer, 0, 0.98, -0.02, 0.006), box(0.7, 0.02, 0.04, M.lacquer, 0, 0.87, 0.02, 0.006), box(1.62, 0.5, 0.02, M.dark, 0, 0.35, -0.02, 0.006));
  for (const a of [-1, 1]) S.add(cyl(0.035, 0.025, 0.6, M.lacquer, a * 0.78, 0.3, 0.3, 12));
  for (const a of [-0.09, 0.09]) S.add(box(0.05, 0.015, 0.12, M.brass, a, 0.06, 0.08, 0.006));
  const N = 22, kw = 1.54 / N, blancas = new THREE.Group();
  for (let i = 0; i < N; i++) if (i < 7 || i > 14) blancas.add(box(kw - 0.004, 0.022, 0.21, M.white, -0.77 + (i + 0.5) * kw, 0.728, 0.21, 0.003));
  for (let i = 0; i < N - 1; i++) if (![2, 6].includes(i % 7)) blancas.add(box(kw * 0.52, 0.022, 0.125, M.lacquer, -0.77 + (i + 1) * kw, 0.748, 0.166, 0.004));
  S.add(blancas);
  pi.add(fundir(S));
  R.teclas = PIANO.formas.map((f, k) => { const i = 7 + k, g = group(-0.77 + (i + 0.5) * kw, 0.728, 0.21); g.add(box(kw - 0.004, 0.022, 0.21, M.white, 0, 0, 0, 0.003)); const p = pegatina(f, 0.05, '#7a1a24', 0, 0.0125, 0.068); p.rotation.x = -Math.PI / 2; g.add(p); const hh = hit(kw, 0.06, 0.1, 0, 0.01, 0.065); g.add(hh); pi.add(g); return { g, h: hh }; });
  const caj = group(0, 0.6, 0.12); caj.add(box(0.62, 0.075, 0.3, M.lacquer, 0, -0.005, 0, 0.006), box(0.56, 0.02, 0.24, M.velvet, 0, 0.036, 0.01, 0.004)); R.cajon = caj; pi.add(caj);
  const cb = new THREE.Group(); cb.add(box(0.085, 0.115, 0.075, M.maho, 0, 0, 0, 0.004), box(0.09, 0.008, 0.08, M.brass, 0, 0.06, 0, 0.002), box(0.028, 0.095, 0.004, M.brass, -0.016, -0.005, 0.039, 0.001), box(0.028, 0.095, 0.004, M.brass, 0.016, -0.005, 0.039, 0.001)); cb.position.set(0, 0.09, 0.05); caj.add(cb); R.cabina = cb; const cbh = hit(0.24, 0.22, 0.22); cb.add(cbh); R.cabina.userData.hit = cbh;
  r.d.add(pi);
  R.pianoHit = hit(1.75, 1.35, 0.8, -7, 0.75, 2.6); r.d.add(R.pianoHit);
  const pt = group(0, 0.995, 0.02); pt.add(hojaPapel(0.3, 0.21, 9)); const pth = hit(0.36, 0.28, 0.1); pt.add(pth); pt.rotation.x = -0.12; pi.add(pt); R.notas.piano = { h: pth, z: 'S', pri: 2 };
  vela(r, -7.6, 1.345, 2.9, 1); light('S', -7.5, 1.9, 2.3, 0xff9a48, 2, 6, { fl: 1 });
  const bq = group(-7, 0, 1.92); bq.add(cyl(0.18, 0.18, 0.06, M.velvet, 0, 0.5, 0, 24), cyl(0.03, 0.03, 0.4, M.brass, 0, 0.28, 0, 10), cyl(0.2, 0.22, 0.03, M.maho, 0, 0.05, 0, 24)); r.s.add(fundir(bq)); blob(r, -7, 1.92, 0.4, 0.4);
  solid(-8.5, -5.4, 2.32, 4.6);
  const ta = group(-7, 0, 3.75); ta.add(box(3, 0.22, 1.6, M.maho, 0, 0.11, 0, 0.012), box(3, 0.01, 1.6, M.alfG, 0, 0.225, 0, 0)); r.s.add(ta);
  for (const [x, z, a] of [[-7.8, 3.8, 0.3], [-6.3, 3.9, -0.4]]) { const s = silla(M.velvetG); s.position.set(x, 0.23, z); s.rotation.y = Math.PI + a; r.s.add(fundir(s)); const at = group(x + 0.1, 0.23, z - 0.6, Math.PI + a); at.add(cyl(0.012, 0.012, 1.0, M.brass, 0, 0.5, 0, 8), box(0.4, 0.28, 0.01, M.brassD, 0, 1.08, 0, 0.004)); at.children[1].rotation.x = -0.3; for (let k = 0; k < 3; k++) { const p = cyl(0.008, 0.008, 0.28, M.brass, Math.cos(k * 2.1) * 0.1, 0.03, Math.sin(k * 2.1) * 0.1, 6); p.rotation.z = Math.PI / 2; p.rotation.y = -k * 2.1; at.add(p); } r.s.add(fundir(at)); }
  const bm = bombillaMat(); R.haloS = [];
  arana(r, -12, 3.25, 0, bm, R.haloS, 8); arana(r, -8, 3.25, -0.6, bm, R.haloS, 8);
  for (const [x, z, a] of [[-10, -4.6, 0], [-6.8, -4.6, 0], [-14.6, -2.7, Math.PI / 2], [-14.6, 2.7, Math.PI / 2], [-13.3, 4.6, Math.PI], [-8.3, 4.6, Math.PI]]) aplique(r, x, 2.15, z, a, bm, R.haloS);
  light('S', -12, 3.2, 0, 0xffc88c, 5.5, 9, { luz: 1 }); light('S', -8, 3.2, -0.6, 0xffc88c, 5.5, 9, { luz: 1 });
  light('S', -13.4, 2.2, 0, 0x86aeea, 3, 6.5); light('S', -10.9, 2.2, 3.6, 0x86aeea, 2.6, 6);
}

export async function planta0(tick) {
  vestibulo(); await tick();
  salon(); await tick();
  cocina(); await tick();
  cabina('C0', 0, -4.9, 0);
  const tb = group(-0.68, 0, -6.35); tb.add(cyl(0.17, 0.17, 0.04, M.leather, 0, 0.5, 0, 22)); for (let i = 0; i < 3; i++) { const c = cyl(0.014, 0.018, 0.5, M.maho, Math.cos(i * 2.1) * 0.11, 0.25, Math.sin(i * 2.1) * 0.11, 8); tb.add(c); } ROOMS.C0.s.add(tb);
  nota(ROOMS.C0, 'grillo', -0.68, 0.526, -6.35, 0.5, { w: 0.17, h: 0.22 });
}
