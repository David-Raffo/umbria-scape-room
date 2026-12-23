import * as THREE from 'three';
import { V, M, rng, box, cyl, sph, tor, tube, lathe, plane, group, mesh, pic, canvas, tex, glow, halo, FONT } from './util.js';
import { ROOMS, U, room, light, solid, wall, marco, hoja, floor, techo, ao, blob, ventana, aplique, vela, bombillaMat } from './level.js';
import { R, hit, fundir, silla, sillon, arana, nota, placaTx, figura, hojaPapel, caballo } from './muebles.js';
import { rueda, cifra, DIEZ, boton, cabina, arbol } from './planta0.js';
import { BLOQUES, SOL, TIMBRES, CAJA } from './logic.js';
import { PUNTOS, vivo } from './text.js';

export const CX = 40;
export const CELDA = 0.158;
export const TORRE = { h: 0.27, largo: [0.31, 0.22, 0.135, 0.065], r: 0.31 };

export function pintaTubos(c, t, W, o = {}) {
  const m = W / 2;
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([x, y], i) => {
    if (!t[i]) return;
    const L = (dx, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(m + dx * Math.abs(y), m + dx * Math.abs(x)); c.lineTo(m + x * m + dx * Math.abs(y), m + y * m + dx * Math.abs(x)); c.stroke(); };
    if (t[i] === 1) { L(0, W * 0.17, '#2b1208'); L(0, W * 0.125, '#c8743e'); L(-W * 0.02, W * 0.03, '#f0b684'); }
    else for (const k of [-1, 1]) { L(k * W * 0.055, W * 0.055, '#14110d'); L(k * W * 0.055, W * 0.028, '#e8dfc4'); }
  });
  if (t.includes(1)) { c.fillStyle = '#2b1208'; c.beginPath(); c.arc(m, m, W * 0.13, 0, 7); c.fill(); c.fillStyle = '#c8743e'; c.beginPath(); c.arc(m, m, W * 0.105, 0, 7); c.fill(); }
  if (t.includes(2)) { c.fillStyle = '#14110d'; c.fillRect(m - W * 0.085, m - W * 0.085, W * 0.17, W * 0.17); c.fillStyle = '#e8dfc4'; c.fillRect(m - W * 0.055, m - W * 0.055, W * 0.11, W * 0.11); }
}
const SUELOS = ['#7a4a34', '#59694c', '#6b5a78', '#8a6a3a', '#5a2a2c', '#47687a', '#7a6a58', '#4a5a50', '#8a5a5a'];

export function bloque(i) {
  const g = new THREE.Group(), W = CELDA * 0.965, t = i === 4 ? BLOQUES.centro : BLOQUES.sitio[i];
  g.add(box(W, 0.034, W, M.maho, 0, 0.017, 0, 0.003));
  const p = pic(W, W, 256, (c, w) => {
    c.fillStyle = SUELOS[i]; c.fillRect(0, 0, w, w);
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let k = 0; k < 8; k++) c.fillRect(0, k * w / 8, w, 2);
    pintaTubos(c, t, w);
    if (i === 3) { c.fillStyle = '#f2e6c8'; c.beginPath(); c.arc(w * 0.17, w * 0.17, w * 0.1, 0, 7); c.fill(); c.fillStyle = '#2a1608'; c.font = `600 ${w * 0.17}px ${FONT.body}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4', w * 0.17, w * 0.18); }
    else if (i !== 4) { c.fillStyle = '#f2e6c8'; for (let k = 0; k < PUNTOS[i]; k++) { c.beginPath(); c.arc(w * (0.09 + (k % 4) * 0.075), w * (0.09 + (k / 4 | 0) * 0.075), w * 0.026, 0, 7); c.fill(); } }
  }, { rough: 0.7, emi: 0.12 }, 0, 0.0345, 0);
  p.rotation.x = -Math.PI / 2;
  g.add(p);
  const H = 0.02, y = 0.034 + H / 2, e = W / 2 - 0.003;
  for (const [k, x, z, q] of [[0, 0, -e, 0], [1, e, 0, 1], [2, 0, e, 0], [3, -e, 0, 1]]) {
    if (t[k]) for (const s of [-1, 1]) { const L = W * 0.36, o = s * W * 0.32; g.add(q ? box(0.006, H, L, M.cream, x, y, o, 0.001) : box(L, H, 0.006, M.cream, o, y, z, 0.001)); }
    else g.add(q ? box(0.006, H, W, M.cream, x, y, 0, 0.001) : box(W, H, 0.006, M.cream, 0, y, z, 0.001));
  }
  const mu = [[0.27, 0.27], [-0.27, 0.27], [0.27, -0.27]];
  if (i !== 4) { g.add(box(0.034, 0.014, 0.024, M.linen, W * mu[0][0], 0.041, W * mu[0][1], 0.003), box(0.03, 0.02, 0.016, M.oak, W * mu[1][0], 0.044, W * mu[1][1], 0.002)); if (i % 2) g.add(cyl(0.01, 0.01, 0.018, M.copper, W * mu[2][0], 0.043, W * mu[2][1], 10)); }
  else g.add(box(0.05, 0.03, 0.03, M.maho, 0, 0.05, -W * 0.36, 0.002));
  return g;
}

export function jardin() {
  const g = new THREE.Group(), s = new THREE.Group();
  const ce = new THREE.MeshStandardMaterial({ color: 0x9aa682, roughness: 1 }), gr = new THREE.MeshStandardMaterial({ color: 0xcdbf9c, roughness: 1 }), cr = new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.8 });
  s.add(box(0.7, 0.02, 0.7, ce, 0, -0.01, 0, 0.004));
  const d = mesh(new THREE.CircleGeometry(0.115, 40), gr, 0.085, 0.0008, -0.085); d.rotation.x = -Math.PI / 2; s.add(d);
  const cam = mesh(new THREE.PlaneGeometry(0.05, 0.62), gr, 0, 0.0006, 0); cam.rotation.x = -Math.PI / 2; s.add(cam);
  const ca2 = mesh(new THREE.PlaneGeometry(0.62, 0.05), gr, 0, 0.0007, 0); ca2.rotation.x = -Math.PI / 2; s.add(ca2);
  s.add(box(0.074, TORRE.h - 0.055, 0.074, cr, 0, (TORRE.h - 0.055) / 2, 0, 0.002));
  const co = mesh(new THREE.ConeGeometry(0.062, 0.075, 4), M.copper, 0, TORRE.h - 0.018, 0); co.rotation.y = Math.PI / 4; s.add(co, cyl(0.002, 0.002, 0.03, M.brass, 0, TORRE.h + 0.03, 0, 6));
  for (let k = 0; k < 4; k++) for (let y = 0; y < 3; y++) { const w = group(0, 0.045 + y * 0.06, 0, k * Math.PI / 2); w.add(box(0.018, 0.03, 0.002, M.maho, -0.017, 0, 0.0375, 0), box(0.018, 0.03, 0.002, M.maho, 0.017, 0, 0.0375, 0)); s.add(w); }
  const fu = group(0.085, 0, -0.085); fu.add(cyl(0.032, 0.034, 0.013, M.stone, 0, 0.0065, 0, 24), cyl(0.028, 0.028, 0.002, new THREE.MeshStandardMaterial({ color: 0x7fb2c0, roughness: 0.1 }), 0, 0.0135, 0, 24), cyl(0.006, 0.008, 0.03, M.stone, 0, 0.026, 0, 10), cyl(0.014, 0.008, 0.005, M.stone, 0, 0.042, 0, 16)); s.add(fu);
  const ba = group(0.165, 0, -0.165, -Math.PI / 4); ba.add(box(0.07, 0.005, 0.02, M.oak, 0, 0.017, 0, 0.001), box(0.07, 0.018, 0.004, M.oak, 0, 0.03, -0.011, 0.001), box(0.005, 0.017, 0.02, M.iron, -0.028, 0.0085, 0, 0), box(0.005, 0.017, 0.02, M.iron, 0.028, 0.0085, 0, 0)); s.add(ba);
  const es = group(-0.155, 0, -0.155); es.add(box(0.03, 0.035, 0.03, M.stone, 0, 0.0175, 0, 0.002)); const cb = caballo(M.steel); cb.scale.setScalar(0.32); cb.position.y = 0.035; es.add(cb); s.add(es);
  const po = group(0.22, 0, 0.01); po.add(cyl(0.02, 0.022, 0.025, M.stone, 0, 0.0125, 0, 16), box(0.004, 0.05, 0.004, M.oak, -0.018, 0.035, 0, 0), box(0.004, 0.05, 0.004, M.oak, 0.018, 0.035, 0, 0), box(0.05, 0.005, 0.03, M.oak, 0, 0.061, 0, 0.001)); s.add(po);
  for (const [x, z, k] of [[-0.21, 0.02, 0.05], [0.14, 0.15, 0.045], [-0.13, 0.17, 0.055], [-0.26, -0.24, 0.04], [-0.09, -0.29, 0.045], [0.27, 0.25, 0.05]]) { const a = arbol(0, 0, 1); a.scale.setScalar(k * 0.75); a.position.set(x, 0, z); s.add(a); }
  const pu = group(0, 0, 0.3); for (const a of [-1, 1]) pu.add(box(0.016, 0.055, 0.016, M.stone, a * 0.035, 0.0275, 0, 0.001), sph(0.009, M.stone, a * 0.035, 0.062, 0, 10)); s.add(pu);
  g.add(fundir(s));
  const som = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x0b1018, transparent: true, opacity: 0.68, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  som.renderOrder = 2;
  som.position.y = 0.0022;
  g.add(som);
  g.userData.sombra = (r, a) => {
    const an = r * Math.PI / 4 + Math.PI, dx = Math.sin(an), dz = -Math.cos(an), L = TORRE.largo[a] + 0.02, w = Math.abs(dx * dz) > 0.1 ? 0.052 : 0.037, q = [], P = (l, s) => q.push(dx * l - dz * s, 0, dz * l + dx * s);
    const c = L * 0.76;
    P(0, w); P(0, -w); P(c, -w); P(0, w); P(c, -w); P(c, w);
    P(c, w * 1.25); P(c, -w * 1.25); P(L, 0);
    som.geometry.dispose();
    som.geometry = new THREE.BufferGeometry();
    som.geometry.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
    som.material.side = THREE.DoubleSide;
  };
  return g;
}

function rellano() {
  const r = room('G'), h = 3.5;
  wall(r, M.papelG, CX, -3.5, 0, 8, h, { holes: [{ x: 0, w: 1.36, h: 2.3 }] });
  wall(r, M.papelG, 36, 0, Math.PI / 2, 7, h, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  wall(r, M.papelG, 44, 0, -Math.PI / 2, 7, h, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  wall(r, M.papelG, CX, 3.5, Math.PI, 8, h, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  for (const [x, z, a, w] of [[CX, -3.5, 0, 8], [36, 0, Math.PI / 2, 7], [44, 0, -Math.PI / 2, 7], [CX, 3.5, Math.PI, 8]]) ao(r, x, z, a, w);
  floor(r, M.moqueta, CX, 0, 8, 7);
  techo(r, M.ceil, CX, 0, 8, 7, h, 3);
  marco(r, CX, -3.7, 0, 1.36, 2.3, 0.4);
  marco(r, 35.8, 0, Math.PI / 2, 1.1, 2.15, 0.4);
  marco(r, 44.2, 0, Math.PI / 2, 1.1, 2.15, 0.4);
  marco(r, CX, 3.7, 0, 1.1, 2.15, 0.4);
  const puerta = (x, z, ry, num) => { const p = hoja(1.1, 2.12); p.position.set(x, 0, z); p.rotation.y = ry; if (num) for (const s of [-1, 1]) { const t = placaTx(0.16, 0.09, 96, [{ t: num, s: num.length > 2 ? 0.24 : 0.55, y: 0.55 }]); t.position.set(0.55, 1.72, s * 0.045); if (s < 0) t.rotation.y = Math.PI; p.add(t); } r.d.add(p); return p; };
  R.puertaH = puerta(35.8, 0.55, Math.PI / 2, '4');
  R.puertaR = puerta(44.2, 0.55, Math.PI / 2, 'Ropero');
  R.puertaD = puerta(CX - 0.55, 3.7, 0, 'Director');
  const lad = pic(1.2, 2.2, 256, (c, W, H) => { c.fillStyle = '#4a3a32'; c.fillRect(0, 0, W, H); const q = rng(4); for (let y = 0; y < 22; y++) for (let x = -1; x < 5; x++) { const v = 0.8 + q() * 0.4; c.fillStyle = `rgb(${132 * v},${72 * v},${54 * v})`; c.fillRect(x * 62 + (y % 2) * 31 + 2, y * H / 22 + 2, 58, H / 22 - 4); } }, { rough: 1 });
  const l1 = lad, l2 = lad.clone(); l1.position.set(44.27, 1.08, 0); l1.rotation.y = -Math.PI / 2; l2.position.set(CX, 1.08, 3.77); l2.rotation.y = Math.PI; r.d.add(l1, l2); R.ladrillo = [l1, l2];
  R.colH = solid(35.7, 35.9, -0.6, 0.6); R.colR = solid(44.05, 44.35, -0.6, 0.6); R.colD = solid(CX - 0.6, CX + 0.6, 3.55, 3.85);
  R.puertaHHit = hit(0.24, 2.1, 1.1, 35.86, 1.1, 0); R.puertaRHit = hit(0.24, 2.1, 1.1, 44.14, 1.1, 0); R.puertaDHit = hit(1.1, 2.1, 0.24, CX, 1.1, 3.64); r.d.add(R.puertaHHit, R.puertaRHit, R.puertaDHit);

  const Y = 0.9, Z = 0.25, st = group(CX, 0, Z);
  st.add(box(1.66, 0.07, 0.92, M.maho, 0, 0.83, 0, 0.012), box(1.58, 0.12, 0.84, M.dark, 0, 0.74, 0, 0.012));
  for (const a of [-1, 1]) for (const b of [-1, 1]) st.add(lathe([[0.03, 0], [0.05, 0.05], [0.035, 0.12], [0.06, 0.4], [0.04, 0.6], [0.055, 0.7]], M.maho, a * 0.72, 0, b * 0.36, 14));
  r.s.add(st); solid(CX - 0.83, CX + 0.83, Z - 0.46, Z + 0.46); blob(r, CX, Z, 1.8, 1.1);
  const m = group(CX, 0.866, Z); r.d.add(m);
  const tr = group(-0.42, 0, 0.04); m.add(tr);
  const T = CELDA * 3 + 0.02;
  const ba = pic(0.68, 0.68, 512, (c, W) => {
    c.fillStyle = '#e4d6b6'; c.fillRect(0, 0, W, W);
    c.strokeStyle = '#7a2a22'; c.lineWidth = 4; c.strokeRect(14, 14, W - 28, W - 28);
    const px = W / 0.68, o = W / 2, C = CELDA * px;
    const tub = (x0, y0, x1, y1) => { for (const [w, k] of [[0.17, '#2b1208'], [0.125, '#c8743e'], [0.03, '#f0b684']]) { c.strokeStyle = k; c.lineWidth = C * w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } };
    tub(22, o + C, o - 1.5 * C, o + C); tub(o + 1.5 * C, o - C, W - 22, o - C);
    c.fillStyle = '#4a2a18'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 600 30px ${FONT.body}`;
    c.save(); c.translate(40, o + C - 60); c.rotate(-Math.PI / 2); c.fillText('caldera', 0, 0); c.restore();
    c.save(); c.translate(W - 38, o - C + 72); c.rotate(-Math.PI / 2); c.fillText('ala este', 0, 0); c.restore();
  }, { rough: 0.8, emi: 0.1 }, 0, 0.003, 0);
  ba.rotation.x = -Math.PI / 2; tr.add(ba);
  R.blkP = i => V((i % 3 - 1) * CELDA, 0.005, ((i / 3 | 0) - 1) * CELDA);
  R.blk = Array.from({ length: 9 }, (_, i) => { const g = fundir(bloque(i)), hh = hit(CELDA * 0.96, 0.07, CELDA * 0.96, 0, 0.035, 0); g.add(hh); g.position.copy(R.blkP(i)); tr.add(g); return { g, h: hh }; });
  R.blkHit = hit(0.7, 0.3, 0.72, CX - 0.42, 0.98, Z + 0.03); r.d.add(R.blkHit);

  const ja = group(0.42, 0.012, 0.0); m.add(ja);
  const J = jardin(); ja.add(J); R.jardin = J;
  const riel = tor(TORRE.r + 0.035, 0.005, M.brass, 0, 0.012, 0); riel.rotation.x = Math.PI / 2; ja.add(riel);
  const lam = new THREE.Group(); ja.add(lam);
  const arc = tor(0.345, 0.0035, M.brass, 0, 0.01, 0, Math.PI / 2); arc.rotation.y = Math.PI / 2; lam.add(arc);
  const cab = new THREE.Group(); lam.add(cab);
  const cp = lathe([[0.012, 0], [0.034, 0.035], [0.032, 0.035], [0.01, 0.003]], new THREE.MeshStandardMaterial({ color: 0x1f5046, roughness: 0.3, side: THREE.DoubleSide }), 0, 0, 0, 20), bo = sph(0.013, glow(0xffd090, 5), 0, 0.022, 0, 12); cab.add(cp, bo, halo(0xffb860, 0.16, 0.8, 0, 0.026, 0));
  const lhh = hit(0.1, 0.1, 0.1, 0, 0.02, 0); cab.add(lhh);
  R.lamp = { lam, cab, h: lhh };
  R.lampPon = (rr, a) => { const el = Math.atan2(TORRE.h, TORRE.largo[a]), an = rr * Math.PI / 4; lam.rotation.y = -an; cab.position.set(0, Math.sin(el) * 0.345 + 0.01, -Math.cos(el) * 0.345); cab.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0.05, 0).sub(cab.position).normalize()); };
  const man = (x, lab) => { const g = group(x, 0.004, 0.408), k = new THREE.Group(); k.add(cyl(0.032, 0.036, 0.024, M.brass, 0, 0.012, 0, 24), box(0.008, 0.012, 0.05, M.maho, 0, 0.028, 0, 0.002)); const t = placaTx(0.1, 0.028, 160, [{ t: lab, s: 0.17, y: 0.54 }], { sin: 1, emi: 0.2 }); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.002, 0.046); g.add(k, t); const hh = hit(0.12, 0.07, 0.09, 0, 0.02, 0); g.add(hh); ja.add(g); return { k, h: hh }; };
  R.manR = man(-0.1, 'girar'); R.manA = man(0.1, 'altura');
  R.jarHit = hit(0.78, 0.4, 0.86, CX + 0.42, 1.03, Z + 0.02); r.d.add(R.jarHit);
  nota(r, 'plantas', CX - 0.03, 0.872, Z + 0.33, 0.1, { w: 0.13, h: 0.17 });

  const bm = bombillaMat(); R.haloG = [];
  arana(r, CX, 2.6, 0.25, bm, R.haloG, 6);
  for (const [x, z, a] of [[37.6, -3.5, 0], [42.4, -3.5, 0], [37.6, 3.5, Math.PI], [42.4, 3.5, Math.PI]]) aplique(r, x, 2.1, z, a, bm, R.haloG);
  light('G', CX, 2.7, 0.25, 0xffcb94, 5.2, 9, { luz: 1 });
  for (const [x, z] of [[36.45, -3.0], [43.5, -3.0]]) { const g = group(x, 0, z); g.add(cyl(0.24, 0.2, 0.7, M.maho, 0, 0.35, 0, 20), lathe([[0, 0], [0.1, 0], [0.16, 0.18], [0.08, 0.34], [0.11, 0.4]], M.copper, 0, 0.7, 0, 22)); r.s.add(fundir(g)); blob(r, x, z, 0.6, 0.6); solid(x - 0.25, x + 0.25, z - 0.25, z + 0.25); }
  for (const [x, z, ry, k] of [[36.03, -2, Math.PI / 2, 1], [36.03, 2.1, Math.PI / 2, 2], [43.97, -2, -Math.PI / 2, 3], [43.97, 2.1, -Math.PI / 2, 4]]) { const q = cuadro(k); q.position.set(x, 1.95, z); q.rotation.y = ry; r.s.add(q); }
}
export function cuadro(k, w = 0.9, h = 0.66) {
  const g = new THREE.Group();
  g.add(box(w + 0.12, h + 0.12, 0.04, M.brassD, 0, 0, 0, 0.014));
  g.add(pic(w, h, 384, (c, W, H) => {
    const q = rng(k * 31), gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ['#5a7286', '#c89a6a', '#3a4a62', '#8a9a90'][k % 4]); gr.addColorStop(1, ['#c8c0a4', '#e8cfa0', '#8a94a4', '#d8d4bc'][k % 4]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let l = 0; l < 4; l++) { const b = H * (0.38 + l * 0.15); c.fillStyle = [`#7f8f98`, `#5f7470`, `#40564c`, `#26382f`][l]; c.beginPath(); c.moveTo(0, H); let y = b; for (let x = 0; x <= W; x += 8) { y += (q() - 0.5) * 16 + (b - y) * 0.06; c.lineTo(x, y); } c.lineTo(W, H); c.fill(); }
    for (let i = 0; i < 26; i++) { const x = q() * W, y = H * (0.82 + q() * 0.16), s = 8 + q() * 16; c.fillStyle = '#16241c'; c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.55, y); c.lineTo(x - s * 0.55, y); c.fill(); }
  }, { rough: 0.6 }, 0, 0, 0.022));
  return g;
}

function fotografo() {
  const r = room('H'), h = 3.2, X = 32.5;
  wall(r, M.papelG, X, -3, 0, 6.2, h); wall(r, M.papelG, 29.4, 0, Math.PI / 2, 6, h);
  wall(r, M.papelG, 35.6, 0, -Math.PI / 2, 6, h, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  wall(r, M.papelG, X, 3, Math.PI, 6.2, h, { wins: [{ x: 0.6, y: 1.95, w: 1.6, h: 1.7 }] });
  for (const [x, z, a, w] of [[X, -3, 0, 6.2], [29.4, 0, Math.PI / 2, 6], [35.6, 0, -Math.PI / 2, 6], [X, 3, Math.PI, 6.2]]) ao(r, x, z, a, w);
  floor(r, M.parquet, X, 0, 6.2, 6); techo(r, M.ceil, X, 0, 6.2, 6, h, 0);
  ventana(r, 31.9, 1.95, 3, Math.PI, 1.6, 1.7, M.velvetG, { largo: 2.6 });
  r.s.add(box(3, 0.01, 2.2, M.alfG, X, 0.006, 0, 0));
  const ca = group(34.55, 0, 2.0); ca.add(box(2, 0.28, 1.05, M.maho, 0, 0.28, 0, 0.02), box(1.94, 0.2, 1.0, M.linen, 0, 0.5, 0, 0.07), box(1.3, 0.12, 1.06, M.greenL, -0.33, 0.57, 0, 0.05), box(0.4, 0.14, 0.7, M.linen, 0.72, 0.65, 0, 0.06), box(0.07, 1.1, 1.1, M.maho, 1.0, 0.55, 0, 0.02), box(0.07, 0.72, 1.1, M.maho, -1.0, 0.36, 0, 0.02)); r.s.add(fundir(ca)); solid(33.5, 35.6, 1.45, 2.6); blob(r, 34.55, 2, 2.2, 1.2);
  const ma = group(34.0, 0.63, 1.95, 0.3); ma.add(box(0.6, 0.14, 0.42, M.leather, 0, 0.07, 0, 0.02), box(0.56, 0.02, 0.38, M.linen, 0, 0.145, 0, 0.006)); const ta = box(0.6, 0.42, 0.05, M.leather, 0, 0.33, -0.24, 0.02); ta.rotation.x = -0.25; ma.add(ta, box(0.2, 0.06, 0.16, M.blue, 0.12, 0.17, 0.03, 0.02), box(0.18, 0.05, 0.2, M.cream, -0.14, 0.17, 0, 0.02)); r.s.add(fundir(ma));
  const tr = group(30.4, 0, -2.0, 0.8); tr.add(box(0.2, 0.18, 0.22, M.black, 0, 1.42, 0, 0.02), cyl(0.06, 0.05, 0.12, M.brass, 0, 1.42, 0.16, 20), box(0.24, 0.02, 0.26, M.maho, 0, 1.31, 0, 0.004)); tr.children[1].rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = i * 2.1; tr.add(tube([[0, 1.3, 0], [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36]], 0.014, M.oak, 4)); } r.s.add(fundir(tr)); solid(30.1, 30.7, -2.3, -1.7); blob(r, 30.4, -2, 0.7, 0.7);
  const cu = tube([[29.5, 2.35, -2.7], [31, 2.2, -2.75], [33, 2.32, -2.8]], 0.005, M.linen, 20); r.s.add(cu); for (let i = 0; i < 7; i++) { const c = cuadro(i, 0.2, 0.15); c.scale.z = 0.2; c.position.set(29.9 + i * 0.44, 2.1 + Math.abs(i - 3) * 0.018, -2.78); c.rotation.z = (i % 3 - 1) * 0.05; r.s.add(c); }

  r.d.add(R.pantalla = pic(2.3, 1.55, 64, (c, W, H) => { c.fillStyle = '#e8e2d2'; c.fillRect(0, 0, W, H); }, { rough: 1 }, 29.46, 1.95, 0)); R.pantalla.rotation.y = Math.PI / 2;
  r.s.add(box(0.05, 0.05, 2.5, M.maho, 29.46, 2.75, 0, 0.01), box(0.04, 0.04, 2.4, M.maho, 29.47, 1.16, 0, 0.01));
  const me = group(32.3, 0, 0, Math.PI / 2); me.add(box(1.5, 0.05, 0.82, M.oak, 0, 0.78, 0, 0.012), box(1.4, 0.12, 0.72, M.maho, 0, 0.7, 0, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) me.add(box(0.06, 0.7, 0.06, M.maho, a * 0.68, 0.35, b * 0.34, 0.008)); r.s.add(fundir(me)); solid(31.88, 32.72, -0.76, 0.76); blob(r, 32.3, 0, 1, 1.7);
  const g = group(32.3, 0.805, 0, Math.PI / 2); r.d.add(g);
  const pr = new THREE.Group(); pr.add(box(1.04, 0.05, 0.13, M.enamel, 0, 0.025, -0.16, 0.012), box(1.04, 0.2, 0.05, M.enamel, 0, 0.14, -0.235, 0.012), cyl(0.05, 0.06, 0.12, M.brass, 0, 0.18, -0.31, 22), box(0.96, 0.02, 0.5, M.maho, 0, 0.005, 0.12, 0.004)); pr.children[2].rotation.x = Math.PI / 2; g.add(fundir(pr));
  R.luzPro = new THREE.MeshStandardMaterial({ color: 0xf4ead2, emissive: 0xffe2b0, emissiveIntensity: 0.5 });
  g.add(box(0.96, 0.16, 0.01, R.luzPro, 0, 0.135, -0.207, 0.002));
  R.fotoSl = [0, 1, 2, 3, 4].map(i => { const x = -0.38 + i * 0.19, hh = hit(0.18, 0.19, 0.06, x, 0.135, -0.18); g.add(hh); const t = placaTx(0.05, 0.03, 64, [{ t: `${i + 1}.ª`, s: 0.5, y: 0.55 }], { sin: 1, emi: 0.25 }); t.position.set(x, 0.026, -0.094); g.add(t); return { p: V(x, 0.135, -0.185), h: hh }; });
  R.diapo = [0, 1, 2, 3, 4].map(i => { const q = new THREE.Group(), im = plane(0.146, 0.1, new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.45 }), 0, 0.012, 0.004); q.add(box(0.172, 0.158, 0.006, M.white, 0, 0, 0, 0.004), im); const t = placaTx(0.032, 0.032, 64, [{ t: vivo.letras[i], s: 0.85, y: 0.55 }], { a: '#efe9da', b: '#e6dfcc', sin: 1, emi: 0.2 }); t.position.set(0, -0.058, 0.0036); q.add(t); const hh = hit(0.17, 0.16, 0.04); q.add(hh); g.add(q); return { g: q, h: hh, im, home: null, rx: -0.75 }; });
  const orden = vivo.letras.split('').map((l, i) => [l, i]).sort().map(q => q[1]); orden.forEach((i, k) => { R.diapo[i].home = V(-0.38 + k * 0.19, 0.07, 0.17); });
  R.fotoHit = hit(0.95, 0.5, 1.4, 32.3, 0.98, 0); r.d.add(R.fotoHit);
  nota(r, 'fabra', 34.75, 0.64, 1.75, 0.5);
  const mn = group(35.2, 0, 1.05); mn.add(box(0.42, 0.55, 0.42, M.maho, 0, 0.28, 0, 0.012)); r.s.add(mn); solid(34.98, 35.45, 0.84, 1.28); vela(r, 35.2, 0.56, 1.05, 0.5);
  const bm = bombillaMat(); R.haloH = []; for (const [x, z, a] of [[34.6, -3, 0], [35.6, -1.6, -Math.PI / 2]]) aplique(r, x, 2.05, z, a, bm, R.haloH);
  light('H', 34.3, 2.2, -1.6, 0xffc48a, 4.4, 8, { luz: 1 }); light('H', 31.8, 2, 2.2, 0x86aeea, 1.8, 5); R.luzPan = light('H', 30.4, 1.9, 0, 0xffe6c0, 0, 6);
}

function ropero() {
  const r = room('R'), h = 3.1, X = 47.2;
  wall(r, M.plaster, X, -3.2, 0, 5.6, h, { zoc: M.oak }); wall(r, M.plaster, 44.4, 0, Math.PI / 2, 6.4, h, { zoc: M.oak, holes: [{ x: 0, w: 1.1, h: 2.15 }] }); wall(r, M.plaster, 50, 0, -Math.PI / 2, 6.4, h, { zoc: M.oak }); wall(r, M.plaster, X, 3.2, Math.PI, 5.6, h, { zoc: M.oak });
  for (const [x, z, a, w] of [[X, -3.2, 0, 5.6], [44.4, 0, Math.PI / 2, 6.4], [50, 0, -Math.PI / 2, 6.4], [X, 3.2, Math.PI, 5.6]]) ao(r, x, z, a, w);
  floor(r, M.damero, X, 0, 5.6, 6.4); techo(r, M.ceil, X, 0, 5.6, 6.4, h, 3, M.oak, 'x');
  const q = rng(8), telas = [M.linen, M.white, M.cream, M.blue, M.velvetG];
  for (const [z, ry] of [[-2.88, 0], [2.88, Math.PI]]) {
    const g = group(X - 0.2, 0, z, ry);
    for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) {
      const x = -1.95 + c * 1.3, y = 0.22 + f * 0.56;
      g.add(box(1.3, 0.035, 0.52, M.oak, x, y - 0.03, 0, 0.004));
      const n = 2 + (q() * 2 | 0);
      for (let k = 0; k < n; k++) { const m = 2 + (q() * 5 | 0), w = 0.36 + q() * 0.05, X2 = x - 0.42 + k * 0.42, t = telas[q() * 5 | 0]; for (let j = 0; j < m; j++) g.add(box(w, 0.052, 0.4, t, X2 + (q() - 0.5) * 0.015, y + 0.015 + j * 0.054, 0.02 + (q() - 0.5) * 0.02, 0.02)); }
      if (f < 3) { const t = placaTx(0.14, 0.07, 96, [{ t: f * 4 + c + 1 + (ry ? 6 : 0) === 17 ? '' : String(((f * 4 + c + (ry ? 6 : 0)) % 16) + 1), s: 0.42, y: 0.55 }], { a: '#efe8d4', b: '#e2d8bc', sin: 1, emi: 0.1 }); t.position.set(x, y - 0.03, 0.268); g.add(t); }
    }
    for (let c = 0; c < 5; c++) g.add(box(0.05, 2.35, 0.54, M.oak, -2.6 + c * 1.3, 1.17, 0, 0.006));
    g.add(box(5.3, 0.06, 0.6, M.oak, 0, 2.36, 0, 0.01));
    r.s.add(fundir(g));
  }
  solid(44.4, 50, -3.2, -2.58); solid(44.4, 50, 2.58, 3.2);
  const me = group(46.9, 0, 0); me.add(box(1.7, 0.06, 0.78, M.oak, 0, 0.88, 0, 0.012), box(1.66, 0.03, 0.74, M.linen, 0, 0.92, 0, 0.012)); for (const a of [-1, 1]) for (const b of [-1, 1]) me.add(box(0.07, 0.86, 0.07, M.oak, a * 0.75, 0.43, b * 0.3, 0.008)); me.add(box(0.12, 0.09, 0.2, M.iron, 0.45, 0.98, 0.1, 0.03), tube([[0.45, 1.03, 0.02], [0.45, 1.09, 0.06], [0.45, 1.09, 0.14], [0.45, 1.03, 0.18]], 0.012, M.maho, 10)); for (let j = 0; j < 4; j++) me.add(box(0.42, 0.03, 0.34, M.white, -0.45, 0.95 + j * 0.032, 0, 0.014)); r.s.add(fundir(me)); solid(46.0, 47.8, -0.42, 0.42); blob(r, 46.9, 0, 1.9, 0.95);
  const ce = group(48.9, 0, 1.75); ce.add(lathe([[0.2, 0], [0.24, 0.02], [0.3, 0.52], [0.28, 0.52], [0.2, 0.04]], M.oak, 0, 0, 0, 20), sph(0.26, M.linen, 0, 0.42, 0, 14)); ce.children[1].scale.y = 0.5; r.s.add(fundir(ce)); solid(48.6, 49.2, 1.45, 2.05); blob(r, 48.9, 1.75, 0.7, 0.7);

  const t = group(49.94, 1.62, -0.35, -Math.PI / 2); r.d.add(t);
  t.add(box(1.36, 0.62, 0.05, M.maho, 0, 0.12, 0, 0.014), box(1.28, 0.42, 0.02, M.leather, 0, 0.17, 0.025, 0.006));
  R.band = TIMBRES.cuartos.map((n, i) => {
    const x = -0.5 + i * 0.2;
    if (n !== 17) { const p = placaTx(0.11, 0.065, 96, [{ t: n, s: 0.55, y: 0.55 }], { emi: 0.22 }); p.position.set(x, -0.135, 0.028); t.add(p); } else { t.add(cyl(0.005, 0.005, 0.006, M.iron, x - 0.045, -0.135, 0.027, 8), cyl(0.005, 0.005, 0.006, M.iron, x + 0.045, -0.135, 0.027, 8), box(0.11, 0.065, 0.002, M.dark, x, -0.135, 0.026, 0)); }
    const g = group(x, 0.105, 0.045), b = new THREE.Group(); b.add(box(0.008, 0.15, 0.006, M.steel, 0, 0.075, 0, 0.001), box(0.07, 0.06, 0.006, M.red, 0.038, 0.118, 0, 0.001)); g.add(b, sph(0.012, M.brass, 0, 0, 0.004, 10)); t.add(g); return b;
  });
  R.cord = [0, 1, 2, 3, 4, 5].map(i => { const x = -0.5 + i * 0.2, g = group(x, -0.19, 0.05); g.add(cyl(0.006, 0.006, 0.34, M.linen, 0, -0.17, 0, 8), lathe([[0, 0], [0.024, 0.01], [0.02, 0.05], [0.028, 0.06], [0.008, 0.085]], M.velvet, 0, -0.42, 0, 14)); const hh = hit(0.17, 0.42, 0.08, 0, -0.22, 0); g.add(hh); t.add(g); return { g, h: hh }; });
  R.timHit = hit(0.24, 1.15, 1.45, 49.88, 1.5, -0.35); r.d.add(R.timHit);
  nota(r, 'timbres', 49.96, 1.62, 0.62, -0.04, { pared: -Math.PI / 2 });
  const tr = group(49.95, 0.98, -1.6, -Math.PI / 2); tr.add(box(0.62, 0.62, 0.06, M.oak, 0, 0, 0, 0.012), box(0.5, 0.5, 0.03, M.black, 0, 0, 0.02, 0)); r.d.add(tr);
  const pt = group(-0.26, 0, 0.045); pt.add(box(0.52, 0.52, 0.03, M.maho, 0.26, 0, 0, 0.008), box(0.03, 0.12, 0.03, M.brass, 0.46, 0, 0.03, 0.008)); const tt = placaTx(0.3, 0.07, 160, [{ t: 'Ropa sucia', s: 0.17, y: 0.54 }], { emi: 0.15 }); tt.position.set(0.26, 0.14, 0.018); pt.add(tt); tr.add(pt); R.tramp = pt;
  R.trampHit = hit(0.2, 0.66, 0.66, 49.88, 0.98, -1.6); r.d.add(R.trampHit);
  const ag = group(0, -0.13, 0.1); ag.add(box(0.3, 0.05, 0.16, M.linen, 0, -0.06, -0.02, 0.02)); const a1 = box(0.012, 0.14, 0.004, M.brass, 0.02, 0.0, 0.02, 0.001), a2 = box(0.016, 0.09, 0.004, M.brass, -0.02, -0.01, 0.02, 0.001); a1.rotation.z = -0.9; a2.rotation.z = 0.8; ag.add(a1, a2); tr.add(ag); R.agujas = ag; const agh = hit(0.36, 0.26, 0.2); ag.add(agh); ag.userData.hit = agh;
  const bm = bombillaMat(); R.haloR = []; for (const [x, z, a] of [[44.4, -1.5, Math.PI / 2], [44.4, 1.6, Math.PI / 2], [50, 1.9, -Math.PI / 2]]) aplique(r, x, 2.2, z, a, bm, R.haloR);
  light('R', 47, 2.5, 0, 0xffd6a4, 5, 8, { luz: 1 });
}

export const PAN = { z: 7, y: 0.62, w: 0.92, h: 0.72 };
export const panelPos = (c, f) => [PAN.z + (c - 1.5) * PAN.w, PAN.y + (2 - f) * PAN.h + PAN.h / 2];
function despacho() {
  const r = room('D'), h = 3.3, Z = 6.9;
  wall(r, M.papelG, CX, 3.9, 0, 7.2, h, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  wall(r, M.papelG, 36.4, Z, Math.PI / 2, 6, h, { wins: [{ x: -0.1, y: 1.95, w: 2.2, h: 2 }] });
  wall(r, M.papelG, 43.6, Z, -Math.PI / 2, 6, h, { zoc: null }); wall(r, M.papelG, CX, 9.9, Math.PI, 7.2, h);
  for (const [x, z, a, w] of [[CX, 3.9, 0, 7.2], [36.4, Z, Math.PI / 2, 6], [43.6, Z, -Math.PI / 2, 6], [CX, 9.9, Math.PI, 7.2]]) ao(r, x, z, a, w);
  floor(r, M.parquet, CX, Z, 7.2, 6); techo(r, M.ceil, CX, Z, 7.2, 6, h, 4, M.maho, 'x');
  ventana(r, 36.4, 1.95, 7, Math.PI / 2, 2.2, 2, M.velvet, { sol: 1, largo: 2.7 });
  r.s.add(box(4.2, 0.012, 3, M.alfL, 40, 0.006, 7.1, 0));
  const me = group(CX, 0, 8.0); me.add(box(2.1, 0.06, 0.98, M.maho, 0, 0.8, 0, 0.014), box(1.7, 0.008, 0.6, M.greenL, 0, 0.834, 0, 0)); for (const a of [-1, 1]) { me.add(box(0.5, 0.76, 0.9, M.maho, a * 0.76, 0.4, 0, 0.012)); for (let i = 0; i < 3; i++) me.add(box(0.42, 0.2, 0.02, M.dark, a * 0.76, 0.18 + i * 0.24, 0.455, 0.006), sph(0.016, M.brass, a * 0.76, 0.18 + i * 0.24, 0.475, 10)); } me.add(box(1.1, 0.5, 0.03, M.dark, 0, 0.52, -0.4, 0.008), box(0.3, 0.02, 0.2, M.brass, 0.7, 0.84, -0.2, 0.004), cyl(0.03, 0.03, 0.05, M.black, 0.62, 0.87, -0.2, 14), cyl(0.03, 0.03, 0.05, M.black, 0.78, 0.87, -0.2, 14)); r.s.add(fundir(me)); solid(38.92, 41.08, 7.5, 8.5); blob(r, CX, 8, 2.3, 1.2);
  const lm = group(39.2, 0.83, 7.75); lm.add(cyl(0.08, 0.09, 0.02, M.brass, 0, 0.01, 0, 24), cyl(0.009, 0.009, 0.34, M.brass, 0, 0.18, 0, 10), box(0.3, 0.09, 0.12, new THREE.MeshStandardMaterial({ color: 0x1f6a55, roughness: 0.25, emissive: 0x2f8a68, emissiveIntensity: 0.4 }), 0, 0.37, 0, 0.04)); r.s.add(fundir(lm)); light('D', 39.3, 1.6, 7.6, 0xffcf96, 3.4, 6, { luz: 1 });
  const si = sillon(M.leather); si.scale.set(1.15, 1.55, 1.1); si.position.set(CX, 0, 9.1); si.rotation.y = Math.PI; r.s.add(fundir(si)); solid(39.4, 40.6, 8.65, 9.6);
  for (const x of [39.2, 40.8]) { const s = silla(M.velvet); s.position.set(x, 0, 6.75); s.rotation.y = 0.15 * (x - 40); r.s.add(fundir(s)); solid(x - 0.24, x + 0.24, 6.5, 7); blob(r, x, 6.75, 0.6, 0.6); }
  const re = group(CX, 2.15, 9.85, Math.PI); re.add(box(1.15, 1.45, 0.06, M.brassD, 0, 0, 0, 0.02)); re.add(pic(1, 1.3, 384, (c, W, H) => { const g = c.createRadialGradient(W * 0.5, H * 0.35, 20, W * 0.5, H * 0.4, H * 0.7); g.addColorStop(0, '#6a4a34'); g.addColorStop(1, '#1c120d'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#14100e'; c.beginPath(); c.moveTo(W * 0.1, H); c.quadraticCurveTo(W * 0.12, H * 0.6, W * 0.38, H * 0.54); c.lineTo(W * 0.62, H * 0.54); c.quadraticCurveTo(W * 0.88, H * 0.6, W * 0.9, H); c.fill(); c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(W * 0.42, H * 0.52); c.lineTo(W * 0.5, H * 0.74); c.lineTo(W * 0.58, H * 0.52); c.fill(); c.fillStyle = '#5a1a1c'; c.fillRect(W * 0.485, H * 0.55, W * 0.03, H * 0.17); c.fillStyle = '#c69a78'; c.beginPath(); c.ellipse(W / 2, H * 0.36, W * 0.15, H * 0.155, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a20'; c.beginPath(); c.ellipse(W / 2, H * 0.25, W * 0.15, H * 0.06, 0, Math.PI, 0); c.fill(); c.fillRect(W * 0.4, H * 0.4, W * 0.2, H * 0.022); c.fillStyle = '#1a120e'; for (const k of [-1, 1]) c.fillRect(W * (0.5 + k * 0.06) - 5, H * 0.345, 10, 5); }, { rough: 0.5 }, 0, 0, 0.035)); const pr = placaTx(0.6, 0.09, 256, [{ t: 'Anselmo Rey, director', s: 0.09, y: 0.54 }]); pr.position.set(0, -0.8, 0.02); re.add(pr); r.s.add(re);
  const li = group(37.3, 0, 4.2); li.add(box(1.5, 2.3, 0.05, M.maho, 0, 1.15, -0.15, 0.004)); const q = rng(12); for (let f = 0; f < 6; f++) { li.add(box(1.5, 0.035, 0.34, M.maho, 0, 0.04 + f * 0.44, 0, 0.004)); if (f < 5) { let x = -0.7; while (x < 0.62) { const w = 0.03 + q() * 0.035, hh = 0.24 + q() * 0.12; li.add(box(w - 0.003, hh, 0.22, [M.leather, M.greenL, M.dark, M.blue, M.cream][q() * 5 | 0], x + w / 2, 0.06 + f * 0.44 + hh / 2, 0, 0.004)); x += w; } } } for (const a of [-1, 1]) li.add(box(0.04, 2.3, 0.36, M.maho, a * 0.76, 1.15, 0, 0.006)); r.s.add(fundir(li)); solid(36.4, 38.1, 3.9, 4.45);
  const pa = group(38.05, 0, 9.35); pa.add(lathe([[0.13, 0], [0.17, 0.36], [0.16, 0.36], [0.12, 0.01]], M.leather, 0, 0, 0, 18)); for (const [x, z, a] of [[0.02, 0, 0.3], [-0.05, 0.05, 1.4]]) { const w = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 3), M.stone, x, 0.36, z); w.rotation.set(a, 0.5, 0.4); pa.add(w); } r.s.add(fundir(pa)); solid(37.85, 38.25, 9.15, 9.55); R.papelera = hit(0.4, 0.5, 0.4, 38.05, 0.3, 9.35); r.d.add(R.papelera);
  nota(r, 'lista', 40.1, 0.842, 7.9, 0.1); nota(r, 'cunaNo', 40.5, 0.842, 8.05, -0.25);
  nota(r, 'panel', 43.57, 1.6, 4.7, 0.04, { pared: -Math.PI / 2 });

  const W = group(43.58, 0, 0, -Math.PI / 2), pino = M.oak; R.paneles = [];
  const mar = new THREE.Group();
  for (let c = 0; c < 5; c++) mar.add(box(0.05, PAN.h * 3 + 0.1, 0.05, M.maho, PAN.z + (c - 2) * PAN.w, PAN.y + PAN.h * 1.5, 0.02, 0.006)); for (let f = 0; f < 4; f++) mar.add(box(PAN.w * 4 + 0.05, 0.05, 0.05, M.maho, PAN.z, PAN.y + f * PAN.h, 0.02, 0.006)); mar.add(box(PAN.w * 4 + 0.1, PAN.y, 0.04, M.maho, PAN.z, PAN.y / 2, 0.015, 0.006)); W.add(fundir(mar)); r.d.add(W);
  for (let f = 0; f < 3; f++) for (let c = 0; c < 4; c++) { const [z, y] = panelPos(c, f), g = group(z - PAN.w / 2 + 0.025, y, 0.012), b = new THREE.Group(); b.add(box(PAN.w - 0.05, PAN.h - 0.05, 0.02, pino, PAN.w / 2 - 0.025, 0, 0, 0.004), box(PAN.w - 0.22, PAN.h - 0.22, 0.016, pino, PAN.w / 2 - 0.025, 0, 0.012, 0.008)); g.add(fundir(b)); const hh = hit(PAN.w - 0.06, PAN.h - 0.06, 0.06, PAN.w / 2 - 0.025, 0, 0.02); g.add(hh); W.add(g); R.paneles.push({ g, h: hh, c, f }); }
  const [sz, sy] = panelPos(SOL.rumbo - 3, SOL.altura), S = group(43.55, sy, sz, -Math.PI / 2); r.d.add(S); R.cajaG = S; S.visible = false;
  S.add(box(0.8, 0.6, 0.02, M.black, 0, 0, -0.04, 0));
  const dentro = group(0, 0, -0.02); dentro.add(box(0.62, 0.46, 0.01, M.velvet, 0, 0, 0, 0)); S.add(dentro);
  const pu = group(-0.36, 0, 0.02); S.add(pu); R.cajaP = pu;
  pu.add(box(0.72, 0.56, 0.04, M.iron, 0.36, 0, 0, 0.01), box(0.66, 0.5, 0.012, M.enamel, 0.36, 0, 0.022, 0.008));
  const txt = ['¿Quién?', '¿Dónde?', '¿A qué hora?'], an = [0.24, 0.12, 0.17], xs = [0.18, 0.385, 0.565];
  const D = s => (c, v, x, y) => { c.fillStyle = '#2a1608'; c.save(); c.translate(x, y + 4); c.scale(s, 1); c.font = `600 58px ${FONT.body}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, 0, 0); c.restore(); };
  R.cajW = [CAJA.quien, CAJA.donde, CAJA.cuando].map((L, i) => { const g = rueda(L, 0.085, an[i], D([0.46, 0.84, 0.6][i])); g.position.set(xs[i], 0.0, -0.01); pu.add(g); const t = placaTx(an[i], 0.04, 192, [{ t: txt[i], s: i === 1 ? 0.24 : i ? 0.17 : 0.15, y: 0.54 }], { sin: 1, emi: 0.22 }); t.position.set(xs[i], 0.16, 0.03); pu.add(t); return g; });
  const bb = boton(M.red, 0.026); bb.position.set(0.36, -0.185, 0.03); pu.add(bb); R.cajB = bb;
  R.cajaHit = hit(0.12, 0.66, 0.86, 43.5, sy, sz); r.d.add(R.cajaHit);
  const pp = hojaPapel(0.12, 0.15, 5); pp.position.set(0.62, -0.17, 0.031); pp.rotation.z = 0.06; pu.add(pp); const pph = hit(0.14, 0.16, 0.05, 0.62, -0.17, 0.035); pu.add(pph); R.notas.placa = { h: pph, z: 'D', v: 'caja' };
  const co = group(-0.2, -0.05, 0.02); co.add(hojaPapel(0.15, 0.2, 21)); const coh = hit(0.2, 0.28, 0.06); co.add(coh); dentro.add(co); R.notas.confesion = { h: coh, z: 'D', v: 'caja', when: () => vivo.S.cajaO };
  const ll = group(0.02, -0.12, 0.03); ll.add(tor(0.022, 0.006, M.brass, 0, 0.05, 0), cyl(0.006, 0.006, 0.09, M.brass, 0, -0.01, 0, 8), box(0.026, 0.02, 0.006, M.brass, 0.013, -0.045, 0, 0.001)); const llh = hit(0.1, 0.2, 0.06); ll.add(llh); dentro.add(ll); R.llave3 = ll; ll.userData.hit = llh;
  const c17 = cuarto17(); c17.scale.setScalar(0.028); c17.position.set(0.2, -0.13, 0.06); dentro.add(c17); R.c17 = c17; const ch = hit(0.24, 0.24, 0.14, 0.2, -0.05, 0.06); dentro.add(ch); R.c17h = ch;
  const hz = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: U.t, k: { value: 0 } }, vertexShader: 'attribute float a;varying float l;varying vec3 w;void main(){l=a;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,k;varying float l;varying vec3 w;void main(){float q=.75+.25*sin(w.x*3.+w.z*5.+t*.4)*sin(w.y*7.-t*.3);gl_FragColor=vec4(vec3(1.,.72,.36)*k*q*mix(.10,.34,l)*.36,1.);}' })); hz.renderOrder = 6; hz.frustumCulled = false; r.d.add(hz);
  const mc = plane(PAN.w * 0.92, PAN.h * 0.92, new THREE.MeshBasicMaterial({ color: 0xffb860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); mc.rotation.y = -Math.PI / 2; mc.renderOrder = 5; r.d.add(mc);
  R.luzSol = light('D', 42.6, 1.6, 7, 0xffb860, 0, 5);
  R.haz = (c, f, on) => {
    hz.visible = mc.visible = on; hz.material.uniforms.k.value = on ? 1 : 0; R.luzSol.i = on ? 3.2 : 0; if (!on) return;
    const [z, y] = panelPos(c, f), A = [], L = [], E = [[-1, -1], [1, -1], [1, 1], [-1, 1]], w0 = 0.55, h0 = 0.55, w1 = PAN.w * 0.44, h1 = PAN.h * 0.44, p = (e, s) => s ? [43.5, y + e[1] * h1, z + e[0] * w1] : [36.5, 2.05 + e[1] * h0, 7 + e[0] * w0];
    for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4]; for (const [e, s] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { A.push(...p(e, s)); L.push(s); } }
    hz.geometry.dispose(); hz.geometry = new THREE.BufferGeometry(); hz.geometry.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); hz.geometry.setAttribute('a', new THREE.Float32BufferAttribute(L, 1));
    mc.position.set(43.53, y, z); mc.material.opacity = 0.42; R.luzSol.p.set(42.6, y, z);
  };
  const bm = bombillaMat(); R.haloD = []; for (const [x, z, a] of [[41.9, 3.9, 0], [42.4, 9.9, Math.PI], [37.4, 9.9, Math.PI]]) aplique(r, x, 2.1, z, a, bm, R.haloD);
  light('D', 41.6, 2.6, 5.2, 0xffc48a, 4, 8, { luz: 1 });
}

export function cuarto17() {
  const g = new THREE.Group(), s = new THREE.Group();
  const pap = new THREE.MeshStandardMaterial({ color: 0x33506e, roughness: 0.8 }), ex = new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.8 });
  s.add(box(4.8, 0.2, 4.8, M.maho, 0, 0.1, 0, 0), box(0.2, 3, 4.8, ex, -2.4, 1.6, 0, 0), box(0.2, 3, 4.8, ex, 2.4, 1.6, 0, 0), box(4.8, 3, 0.2, pap, 0, 1.6, -2.4, 0), box(5, 0.2, 5, M.copper, 0, 3.15, 0, 0), box(1.6, 3, 0.2, ex, -1.6, 1.6, 2.4, 0), box(1.6, 3, 0.2, ex, 1.6, 1.6, 2.4, 0), box(1.6, 0.9, 0.2, ex, 0, 0.55, 2.4, 0), box(1.6, 0.7, 0.2, ex, 0, 2.75, 2.4, 0));
  const t = mesh(new THREE.ConeGeometry(3.7, 1.7, 4), M.copper, 0, 4.05, 0); t.rotation.y = Math.PI / 4; s.add(t);
  g.add(fundir(s));
  const v = plane(1.6, 1.4, glow(0xffc070, 2.6), 0, 1.7, 2.42); g.add(v, box(0.08, 1.4, 0.08, M.maho, 0, 1.7, 2.46, 0), box(1.6, 0.08, 0.08, M.maho, 0, 1.7, 2.46, 0));
  g.add(halo(0xffb060, 6, 0.55, 0, 1.7, 3));
  return g;
}

export async function planta1(tick) {
  rellano(); await tick(); fotografo(); await tick(); ropero(); despacho(); await tick();
  cabina('C1', CX, -3.9, 1);
}
