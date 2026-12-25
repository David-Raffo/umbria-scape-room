import * as THREE from 'three';
import { V, M, rng, box, cyl, sph, tor, tube, lathe, plane, group, mesh, pic, canvas, tex, glow, halo, FONT, fbm } from './util.js';
import { ROOMS, U, CIELO, room, light, solid, seg, wall, marco, hoja, floor, techo, ao, blob, ventana, aplique, vela, bombillaMat } from './level.js';
import { R, hit, fundir, silla, sillon, nota, placaTx, pegatina, dibuja, figura, caballo } from './muebles.js';
import { rueda, cifra, DIEZ, boton, cabina, arbol } from './planta0.js';
import { cuarto17, cuadro } from './planta1.js';
import { PIANO, COLUMNAS, LADERA } from './logic.js';

export const TX = 80;
export const LARGOS = [5, 2, 8, 1, 7, 4, 6, 3];

export function trazosPlano(W) {
  const T = [], q = rng(17), k = W / 512, G = 70, C = 52;
  const P = (x, y) => [x * k, y * k];
  for (let i = 0; i < 9; i++) {
    const p = [], f = 0.7 + q() * 1.1, o = q() * 6, y0 = 40 + i * 47;
    for (let x = 20; x <= 492; x += 6) p.push(P(x, y0 + Math.sin(x / 60 * f + o) * (12 + i * 1.6) + Math.sin(x / 23 + o * 2) * 4 + (x - 250) * 0.05));
    T.push(p);
  }
  for (let i = 0; i < 4; i++) { const p = [], cx = 90 + q() * 330, cy = 90 + q() * 290, r = 22 + q() * 26; for (let a = 0; a <= 6.4; a += 0.16) p.push(P(cx + Math.cos(a) * r * (1.5 + Math.sin(a * 2 + i) * 0.2), cy + Math.sin(a) * r)); T.push(p); }
  T.push([P(118, 448), P(394, 448), P(394, 492), P(118, 492), P(118, 448)]);
  T.push([P(16, 16), P(496, 16)], [P(496, 16), P(496, 496)], [P(496, 496), P(16, 496)], [P(16, 496), P(16, 16)]);
  return { T, cruz: (i) => P(G + (i % 7) * 62, C + (i / 7 | 0) * 58) };
}
export function pintaPlano(c, W, solo = null) {
  const { T, cruz } = trazosPlano(W);
  c.lineCap = 'round'; c.lineJoin = 'round';
  T.forEach((p, i) => {
    const n = p.length > 6 ? 13 : p.length - 1;
    c.lineWidth = W * (i > 12 ? 0.011 : 0.0075);
    for (let s = 0; s < p.length - 1; s += n) {
      if (solo !== null && ((s / n | 0) * 3 + i * 5 + ((s / n | 0) >> 1)) % 4 !== solo) continue;
      c.beginPath(); c.moveTo(...p[s]);
      for (let j = s + 1; j <= Math.min(s + n, p.length - 1); j++) c.lineTo(...p[j]);
      c.stroke();
    }
  });
  LADERA.rocas.forEach((r, i) => {
    if (solo !== null && i % 4 !== solo) return;
    const [x, y] = cruz(r), s = W * 0.021;
    c.lineWidth = W * 0.013;
    c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
  });
}

const capMat = () => R.capM ||= new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.7 });
export function basa(k, s, mat) { const g = new THREE.Group(), n = [4, 40, 8][k], a = [Math.PI / 4, 0, Math.PI / 8][k], f = [Math.SQRT2, 1, 1.08][k]; for (const [r, h, y] of [[0.24, 0.13, 0.065], [0.195, 0.09, 0.175]]) { const c = mesh(new THREE.CylinderGeometry(r * f * s * 0.97, r * f * s, h * s, n, 1), mat, 0, y * s, 0); c.rotation.y = a; if (k !== 1) { c.geometry = c.geometry.toNonIndexed(); c.geometry.computeVertexNormals(); } g.add(c); } return g; }
export function capitel(k, s, mat, tinta = '#6a2a1c') { const g = new THREE.Group(); g.add(lathe([[0.12, 0], [0.135, 0.04], [0.19, 0.12]], mat, 0, 0, 0, 24), box(0.44, 0.36, 0.44, mat, 0, 0.28, 0, 0.02), box(0.52, 0.07, 0.52, mat, 0, 0.49, 0, 0.014)); g.scale.setScalar(s); for (let i = 0; i < 4; i++) { const q = group(0, 0, 0, i * Math.PI / 2); q.add(pegatina(COLUMNAS.capiteles[k], 0.34, tinta, 0, 0.28, 0.223)); g.add(q); } return g; }
function columna(c, b, h = 3.1) { const g = new THREE.Group(), m = capMat(); g.add(basa(b, 1, m), cyl(0.125, 0.14, h - 0.22 - 0.53, m, 0, 0.22 + (h - 0.75) / 2, 0, 20)); const k = capitel(c, 1, m); k.position.y = h - 0.53; g.add(k); return g; }
export const COLX = [88, 91.5, 95, 88, 91.5, 95], COLZ = i => i < 3 ? -1.72 : 1.72;

function taller() {
  const r = room('T'), o = { zoc: M.gray, rail: null, zh: 0.9 };
  wall(r, M.plaster, TX, -4, 0, 10, 3.7, { ...o, holes: [{ x: 0, w: 1.36, h: 2.3 }] });
  wall(r, M.plaster, 75, 0, Math.PI / 2, 8, 3.7, { ...o, wins: [{ x: -0.4, y: 1.75, w: 1.4, h: 1.1 }] });
  wall(r, M.plaster, 85, 0, -Math.PI / 2, 8, 3.7, { ...o, holes: [{ x: 0, w: 1.3, h: 2.2 }] });
  wall(r, M.plaster, TX, 4, Math.PI, 10, 3.7, o);
  for (const [x, z, a, w] of [[TX, -4, 0, 10], [75, 0, Math.PI / 2, 8], [85, 0, -Math.PI / 2, 8], [TX, 4, Math.PI, 10]]) ao(r, x, z, a, w);
  floor(r, M.parquet, TX, 0, 10, 8);
  const te = group(TX, 2.95, 0); te.rotation.x = 0.165; const cl = plane(10, 8.3, M.gray, 0, 0, 0); cl.rotation.x = Math.PI / 2; te.add(cl); for (let i = 0; i < 6; i++) te.add(box(0.16, 0.18, 8.3, M.dark, -4.4 + i * 1.76, -0.08, 0, 0.012)); for (const z of [-2.4, 1.6]) te.add(box(10, 0.14, 0.14, M.dark, 0, -0.2, z, 0.012)); r.s.add(te);
  marco(r, TX, -4.2, 0, 1.36, 2.3, 0.4); marco(r, 85.2, 0, Math.PI / 2, 1.3, 2.2, 0.4);
  ventana(r, 75, 1.75, 0.4, Math.PI / 2, 1.4, 1.1, null);
  const pe = hoja(1.3, 2.17, M.gray, M.iron); pe.position.set(85.2, 0, 0.65); pe.rotation.y = -0.15; r.s.add(pe);
  r.s.add(box(3.4, 0.01, 2.8, M.alfE, TX, 0.006, 0.4, 0));

  const Z = 0.35, st = group(TX, 0, Z);
  st.add(box(2.08, 0.07, 1.16, M.maho, 0, 0.83, 0, 0.012), box(2.0, 0.12, 1.08, M.dark, 0, 0.74, 0, 0.012));
  for (const a of [-1, 1]) for (const b of [-1, 1]) st.add(lathe([[0.03, 0], [0.05, 0.05], [0.035, 0.12], [0.06, 0.4], [0.04, 0.6], [0.055, 0.7]], M.maho, a * 0.92, 0, b * 0.47, 14));
  r.s.add(st); solid(TX - 1.04, TX + 1.04, Z - 0.58, Z + 0.58); blob(r, TX, Z, 2.3, 1.4);
  const m = group(TX, 0.866, Z); r.d.add(m);

  const L = group(-0.5, 0, -0.06), C = 0.108, RH = 0.082; m.add(L);
  const sup = (x, y) => { const t = (y + 0.5) / 7; return V((x - 3) * C, 0.36 - t * 0.29, -0.42 + t * 0.6); };
  R.sup = sup;
  const nieve = new THREE.BufferGeometry(), A = [], q = rng(6), nx = 28, ny = 28, alt = Array.from({ length: (nx + 1) * (ny + 1) }, () => (q() - 0.5) * 0.004);
  const pt = (i, j) => { const x = i / nx * 7.4 - 0.7 - 0.5 + 0.5, y = j / ny * 7.4 - 0.7, p = sup(x - 0.0, y), k = (j * (nx + 1) + i); p.y += alt[k] - 0.006; return p; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); for (const p of [a, d, b, b, d, c]) A.push(p.x, p.y, p.z); }
  nieve.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); nieve.setAttribute('uv', new THREE.Float32BufferAttribute(A.map((v, i) => i % 3 === 1 ? null : v * 6).filter(v => v !== null), 2)); nieve.computeVertexNormals();
  const base = new THREE.Group(); base.add(mesh(nieve, new THREE.MeshStandardMaterial({ color: 0x66788f, roughness: 0.95 }))); base.add(box(0.82, 0.02, 0.92, M.maho, 0.0, 0.0, 0.02, 0.004), box(0.8, 0.36, 0.03, M.gray, 0, 0.18, -0.47, 0.004));
  for (const a of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-0.46, 0); s.lineTo(-0.46, 0.37); s.lineTo(-0.4, 0.36); s.lineTo(0.22, 0.055); s.lineTo(0.22, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); const e = mesh(g, M.maho, a * 0.4 + (a > 0 ? 0.0 : -0.014), 0, 0); e.rotation.y = -Math.PI / 2; e.scale.x = 1; e.position.x = a * 0.4 + 0.007; base.add(e); }
  for (let x = 0; x < 8; x++) { const a = sup(x - 0.5, -0.45), b = sup(x - 0.5, 6.5), k = box(0.0025, 0.002, a.distanceTo(b), M.blue, 0, 0, 0, 0); k.position.lerpVectors(a, b, 0.5); k.position.y += 0.001; k.rotation.x = Math.atan2(a.y - b.y, b.z - a.z); base.add(k); }
  const ho = group(0, 0.02, 0.255), cr = new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.8 });
  for (let i = 1; i < 6; i++) { const x = (i - 3) * C, h = i === 3 ? 0.075 : 0.045; ho.add(box(C * 0.94, h, 0.075, cr, x, h / 2, 0, 0.002), box(C * 0.98, 0.012, 0.084, M.copper, x, h + 0.005, 0, 0.003)); for (const k of [-0.03, 0, 0.03]) ho.add(box(0.012, 0.018, 0.002, glow(0xffb860, 1.3), x + k, h * 0.5, 0.0385, 0)); }
  base.add(ho);
  for (const [i, n] of [[0, 3], [6, 2]]) { const x = (i - 3) * C; base.add(box(C * 0.9, 0.012, 0.09, M.black, x, 0.016, 0.255, 0.004)); for (let k = 0; k < n; k++) base.add(tor(0.0145, 0.002, M.snow, x + (k - (n - 1) / 2) * 0.032, 0.0235, 0.255)); }
  base.children.filter(o => o.geometry?.type === 'TorusGeometry').forEach(o => o.rotation.x = Math.PI / 2);
  L.add(fundir(base));
  const eti = (t, x, z, w = 0.1) => { const p = placaTx(w, 0.03, 192, [{ t, s: Math.min(0.2, 1.75 / t.length), y: 0.54 }], { sin: 1, emi: 0.2, a: '#efe6d0', b: '#e4d8bc' }); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); return p; };
  L.add(eti('barranco oeste', -2.85 * C, 0.325, 0.15), eti('barranco este', 2.85 * C, 0.325, 0.15), eti('hotel', 0, 0.325, 0.1));
  R.cruces = new THREE.Group(); L.add(R.cruces);
  R.rocas = {};
  const crM = new THREE.MeshBasicMaterial({ color: 0x2a0f10 });
  for (const k of LADERA.rocas) { const p = sup(k % 7, k / 7 | 0), g = new THREE.Group(); g.position.copy(p); g.rotation.x = 0.45; for (const a of [-1, 1]) { const b = box(0.046, 0.002, 0.008, crM, 0, 0.004, 0, 0); b.rotation.y = a * Math.PI / 4; b.castShadow = false; g.add(b); } const hh = hit(C * 0.96, 0.05, RH, 0, 0.02, 0); g.add(hh); R.cruces.add(g); R.rocas[k] = { p, h: hh }; }
  const pie = {
    c() { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, -0.034); s.lineTo(0.036, 0.022); s.lineTo(-0.036, 0.022); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }); e.rotateX(Math.PI / 2); g.add(mesh(e, M.stone, 0, 0.038, 0)); return g; },
    p() { const g = new THREE.Group(); for (const [x, z, k] of [[-0.022, 0.006, 1], [0.022, 0.008, 0.9], [0, -0.014, 1.15], [0.006, 0.02, 0.75]]) { const a = arbol(0, 0, 1); a.scale.setScalar(0.021 * k); a.position.set(x, 0, z); g.add(a); } return g; },
    m() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) g.add(box(0.026, 0.036, 0.018, M.stone, -0.036 + i * 0.024, 0.018, 0, 0.003)); g.add(box(0.1, 0.006, 0.022, M.snow, 0, 0.037, 0, 0.002)); return g; }
  };
  R.lad = LADERA.piezas.map((t, i) => { const g = new THREE.Group(), v = fundir(pie[t]()); g.add(v); const hh = hit(0.1, 0.07, 0.075, 0, 0.03, 0); g.add(hh); L.add(g); return { g, v, h: hh, t, home: V((i - 2.5) * 0.115, 0.012, 0.4) }; });
  R.bolas = Array.from({ length: 7 }, () => { const b = sph(0.0215, new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.8, emissive: 0x9fb4d0, emissiveIntensity: 0.35 }), 0, 0, 0, 14); L.add(b); return b; });
  const pl = group(0.37, 0.012, 0.4); pl.add(box(0.06, 0.02, 0.05, M.brass, 0, 0.01, 0, 0.004)); const br = group(0, 0.015, 0); br.add(cyl(0.005, 0.005, 0.07, M.steel, 0, 0.035, 0, 10), sph(0.012, M.red, 0, 0.074, 0, 12)); br.rotation.x = -0.5; pl.add(br); const plh = hit(0.09, 0.11, 0.09, 0, 0.045, 0); pl.add(plh); L.add(pl); R.suelta = { br, h: plh };
  R.ladHit = hit(0.9, 0.55, 1.05, TX - 0.52, 1.1, Z); r.d.add(R.ladHit);

  const W = group(0.52, 0, 0); m.add(W);
  const wb = new THREE.Group(); wb.add(box(0.92, 0.014, 0.44, M.maho, 0, 0.006, -0.2, 0.004), box(0.62, 0.01, 0.23, M.parquet, -0.12, 0.018, -0.2, 0), box(0.62, 0.003, 0.09, M.alfE, -0.12, 0.024, -0.2, 0));
  const pw = new THREE.MeshStandardMaterial({ color: 0x33506e, roughness: 0.85 }); for (const s of [-1, 1]) wb.add(box(0.62, 0.05, 0.006, pw, -0.12, 0.045, -0.2 + s * 0.116, 0.001), box(0.62, 0.01, 0.01, M.maho, -0.12, 0.072, -0.2 + s * 0.116, 0.001)); wb.add(box(0.8, 0.012, 0.09, M.maho, -0.01, 0.006, 0.16, 0.004));
  W.add(fundir(wb));
  const e1 = eti('taller', -0.445, -0.2, 0.09); e1.rotation.z = Math.PI / 2; e1.position.y = 0.016; W.add(e1);
  R.colSl = [0, 1, 2, 3, 4, 5].map(i => { const x = -0.33 + (i % 3) * 0.2, z = -0.2 + (i < 3 ? -0.075 : 0.075), c = mesh(new THREE.RingGeometry(0.014, 0.021, 28), new THREE.MeshBasicMaterial({ color: 0xe8c88a }), x, 0.0262, z); c.rotation.x = -Math.PI / 2; c.castShadow = false; W.add(c); const hh = hit(0.1, 0.12, 0.07, x, 0.07, z); W.add(hh); return { p: V(x, 0.024, z), h: hh }; });
  R.cols = COLUMNAS.piezas.map(([c, b], i) => { const g = new THREE.Group(), mt = capMat(), s = 0.085; const ba = basa(b, s * 1.42, mt); g.add(ba, cyl(0.0105, 0.012, 0.075, mt, 0, 0.0575, 0, 14)); const k = capitel(c, s * 1.5, mt, '#4a140e'); k.position.y = 0.078;  g.add(k); const hh = hit(0.07, 0.17, 0.07, 0, 0.08, 0); g.add(hh); W.add(g); return { g, h: hh, home: V(-0.355 + i * 0.086, 0.012, 0.16) }; });
  const sl = group(0.32, 0.012, -0.2); sl.add(box(0.25, 0.003, 0.25, M.velvet, 0, 0.002, 0, 0)); for (const a of [-1, 1]) sl.add(box(0.255, 0.008, 0.006, M.brass, 0, 0.004, a * 0.126, 0), box(0.006, 0.008, 0.255, M.brass, a * 0.126, 0.004, 0, 0)); W.add(sl);
  const slh = hit(0.26, 0.16, 0.26, 0.32, 0.08, -0.2); W.add(slh); R.hueco17 = slh;
  R.m17 = cuarto17(); R.m17.scale.setScalar(0.05); R.m17.position.set(0.32, 0.014, -0.2); R.m17.visible = false; W.add(R.m17);
  R.wingHit = hit(1, 0.4, 0.95, TX + 0.5, 1.0, Z - 0.05); r.d.add(R.wingHit);

  const rl = group(0.3, 0.004, 0.36); m.add(rl); rl.position.set(0.0, 0.004, 0.44);
  const rc = group(TX + 2.3, 0, 0.35, -Math.PI / 2 * 0); 
  const cg = group(82.7, 0, -3.7); r.d.add(cg);
  const cs = new THREE.Group(); cs.add(box(0.62, 1.9, 0.36, M.maho, 0, 0.95, 0, 0.02), box(0.74, 0.12, 0.46, M.dark, 0, 1.94, 0, 0.02), box(0.74, 0.14, 0.46, M.dark, 0, 0.07, 0, 0.02), box(0.4, 0.6, 0.02, M.black, 0, 0.55, 0.18, 0.01), cyl(0.07, 0.07, 0.015, M.brass, 0, 0.45, 0.2, 24), cyl(0.006, 0.006, 0.4, M.brass, 0, 0.65, 0.2, 8), tor(0.215, 0.018, M.brass, 0, 1.55, 0.185)); cs.children[4].rotation.x = Math.PI / 2; cg.add(fundir(cs)); solid(82.35, 83.05, -4, -3.45); blob(r, 82.7, -3.7, 0.8, 0.6);
  const ca = pic(0.42, 0.42, 384, (c, S) => { c.fillStyle = '#ece0c4'; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 3, 0, 7); c.fill(); c.translate(S / 2, S / 2); c.strokeStyle = c.fillStyle = '#23140a'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.lineWidth = i % 5 ? 2 : 7; c.beginPath(); c.moveTo(0, -S / 2 + 14); c.lineTo(0, -S / 2 + (i % 5 ? 24 : 30)); c.stroke(); c.restore(); } c.font = `600 40px ${FONT.body}`; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(i, Math.sin(a) * S * 0.35, -Math.cos(a) * S * 0.35 + 3); } }, { alpha: 1 }, 0, 1.55, 0.187); cg.add(ca);
  R.relC = group(0, 1.55, 0.195); const h1 = group(), h2 = group(); h1.add(box(0.02, 0.11, 0.004, M.black, 0, 0.045, 0, 0.001)); h2.add(box(0.013, 0.17, 0.004, M.black, 0, 0.075, 0.005, 0.001)); R.relC.add(h1, h2, sph(0.01, M.brass, 0, 0, 0.008, 10)); R.relC.userData.pon = (H, mm) => { h1.rotation.z = -((H % 12) + mm / 60) * Math.PI / 6; h2.rotation.z = -mm * Math.PI / 30; }; cg.add(R.relC);
  const pz = group(0, 1.14, 0.2); pz.add(box(0.44, 0.15, 0.04, M.brass, 0, 0, 0, 0.01)); R.relW = []; for (let i = 0; i < 4; i++) { const w = rueda(DIEZ, 0.055, 0.066, cifra()); w.position.set(-0.13 + i * 0.075 + (i > 1 ? 0.03 : 0), 0, 0); pz.add(w); R.relW.push(w); } for (const y of [-0.015, 0.015]) pz.add(sph(0.005, M.black, -0.002, y, 0.045, 8)); cg.add(pz);
  const rb = boton(M.red, 0.022); rb.position.set(0, 1.0, 0.185); cg.add(rb); R.relB = rb;
  R.relHit = hit(0.7, 1.2, 0.36, 82.7, 1.4, -3.7); r.d.add(R.relHit);

  const ml = group(75.75, 0, -1.9, Math.PI / 2); ml.add(box(1.5, 0.08, 1.05, M.gray, 0, 0.82, 0, 0.01), box(1.4, 0.1, 0.95, M.dark, 0, 0.74, 0, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) ml.add(box(0.07, 0.8, 0.07, M.dark, a * 0.66, 0.4, b * 0.42, 0.008)); r.s.add(fundir(ml)); solid(75.2, 76.3, -2.7, -1.1); blob(r, 75.75, -1.9, 1.3, 1.7);
  const lz = group(75.75, 0.865, -1.9, Math.PI / 2); r.d.add(lz);
  R.mesaLuz = new THREE.MeshBasicMaterial({ color: 0xf2e6cc }); const pn = plane(0.66, 0.66, R.mesaLuz, -0.28, 0.002, 0); pn.rotation.x = -Math.PI / 2; lz.add(pn, box(0.74, 0.02, 0.04, M.brass, -0.28, 0.006, 0.35, 0.004), box(0.74, 0.02, 0.04, M.brass, -0.28, 0.006, -0.35, 0.004), box(0.04, 0.02, 0.74, M.brass, 0.09, 0.006, 0, 0.004), box(0.04, 0.02, 0.74, M.brass, -0.65, 0.006, 0, 0.004));
  R.crist = [0, 1, 2, 3].map(i => { const t = tex(canvas(768, 768, c => { c.strokeStyle = ['#1c1a26', '#5c1a22', '#1d4a3c', '#2a3a66'][i]; pintaPlano(c, 768, i); })), g = group(-0.28, 0.006 + i * 0.003, 0), p = plane(0.62, 0.62, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); p.rotation.x = -Math.PI / 2; p.renderOrder = 3 + i; g.add(p); lz.add(g); return g; });
  R.crB = [];
  for (let i = 1; i < 4; i++) { const z = -0.24 + (i - 1) * 0.24, e = placaTx(0.24, 0.055, 192, [{ t: `Cristal ${i + 1}`, s: 0.17, y: 0.54 }], { emi: 0.25, sin: 1 }); e.rotation.x = -Math.PI / 2; e.position.set(0.41, 0.004, z - 0.068); lz.add(e); ['g', 'v'].forEach((k, j) => { const b = group(0.34 + j * 0.14, 0, z + 0.015), t = pic(0.1, 0.1, 128, (c, S) => { c.fillStyle = '#e9dfc6'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#4a1a1a'; c.lineWidth = 9; c.lineCap = 'round'; if (!j) { c.beginPath(); c.arc(64, 64, 31, -1.2, 3.6); c.stroke(); c.beginPath(); c.moveTo(64, 20); c.lineTo(92, 36); c.lineTo(64, 52); c.fill(); } else { c.setLineDash([10, 12]); c.beginPath(); c.moveTo(64, 26); c.lineTo(64, 102); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(50, 40); c.lineTo(50, 88); c.lineTo(20, 64); c.fill(); c.beginPath(); c.moveTo(78, 40); c.lineTo(78, 88); c.lineTo(108, 64); c.closePath(); c.stroke(); } }, { alpha: 1, emi: 0.15 }); t.rotation.x = -Math.PI / 2; t.position.y = 0.012; b.add(cyl(0.052, 0.056, 0.01, M.brass, 0, 0.005, 0, 26), t); const hh = hit(0.125, 0.05, 0.12, 0, 0.02, 0); b.add(hh); lz.add(b); R.crB.push({ h: hh, i, k }); }); }
  { const e = placaTx(0.24, 0.05, 256, [{ t: 'El 1 está atornillado', s: 0.092, y: 0.54 }], { emi: 0.25, sin: 1 }); e.rotation.x = -Math.PI / 2; e.position.set(0.41, 0.004, 0.36); lz.add(e); }
  R.crHit = hit(1.1, 0.4, 1.5, 75.75, 0.95, -1.9); r.d.add(R.crHit);
  light('T', 75.9, 1.5, -1.9, 0xffe8c4, 1.6, 4);

  const tu = group(77.2, 1.55, 3.95, Math.PI); r.d.add(tu);
  const ts = new THREE.Group(); ts.add(box(1.8, 0.1, 0.06, M.maho, 0, 0.56, 0.02, 0.01), box(1.8, 1.24, 0.03, M.dark, 0, -0.05, 0, 0.01)); R.silb = [];
  LARGOS.forEach((l, i) => { const x = -0.77 + i * 0.22, h = 0.2 + (9 - l) * 0.095, g = group(x, 0, 0); ts.add(cyl(0.03, 0.03, h, M.copper, x, 0.5 - h / 2, 0.06, 18), cyl(0.036, 0.036, 0.03, M.brass, x, 0.5, 0.06, 18)); const bo = group(x, 0.5 - h - 0.03, 0.06); bo.add(lathe([[0.03, 0.06], [0.034, 0.02], [0.05, -0.02], [0.046, -0.02], [0.02, 0.02]], M.brass, 0, 0, 0, 20)); tu.add(bo); const hh = hit(0.2, h + 0.18, 0.16, 0, h / 2, 0); bo.add(hh); const pl = group(x, 0.41, 0.1); pl.add(box(0.15, 0.15, 0.012, M.brass, 0, 0, 0, 0.006), box(0.132, 0.132, 0.006, M.cream, 0, 0, 0.006, 0.003), pegatina(PIANO.formas[l - 1], 0.115, '#7a1a24', 0, 0, 0.0105)); tu.add(pl); R.silb.push({ g: bo, h: hh, l }); });
  tu.add(fundir(ts)); R.silL = [0, 1, 2, 3].map(i => { const q = group(0.21 + i * 0.16, -0.56, 0.03); q.add(box(0.14, 0.14, 0.014, M.brass, 0, 0, 0, 0.006), box(0.122, 0.122, 0.006, M.black, 0, 0, 0.007, 0.003)); const d = PIANO.formas.map(f => { const m = pegatina(f, 0.1, '#ffd58a', 0, 0, 0.0115, { emissive: 0xffb050, emissiveIntensity: 0.5 }); m.visible = false; q.add(m); return m; }); tu.add(q); return d; });
  const p17 = placaTx(0.16, 0.08, 96, [{ t: '17', s: 0.48, y: 0.55 }]); p17.position.set(1.12, 0.05, 0.03);
  const pea = group(1.12, -0.35, 0.16); pea.add(box(0.36, 0.05, 0.34, M.maho, 0, 0, 0, 0.012), tube([[0, 0.02, -0.14], [0, 0.2, -0.13], [-0.1, 0.3, -0.12], [-0.22, 0.32, -0.12]], 0.018, M.copper, 14), box(0.05, 0.24, 0.05, M.maho, 0, -0.13, -0.1, 0.01)); tu.add(p17, fundir(pea)); R.peH = hit(0.42, 0.5, 0.4, 1.12, -0.18, 0.16); tu.add(R.peH);
  R.pe17 = cuarto17(); R.pe17.scale.setScalar(0.05); R.pe17.position.set(1.12, -0.32, 0.18); R.pe17.visible = false; tu.add(R.pe17);
  R.silHit = hit(2.7, 1.5, 0.5, 76.95, 1.5, 3.75); r.d.add(R.silHit);

  const bn = group(82.6, 0, 3.5, Math.PI); bn.add(box(3, 0.08, 0.85, M.oak, 0, 0.86, 0, 0.014), box(2.8, 0.1, 0.7, M.dark, 0, 0.76, 0, 0.01)); for (const a of [-1, 0, 1]) bn.add(box(0.1, 0.82, 0.6, M.dark, a * 1.35, 0.41, 0, 0.01)); const q2 = rng(9); for (let i = 0; i < 5; i++) { const w = 0.12 + q2() * 0.12, h = 0.12 + q2() * 0.2, g = group(-1.2 + i * 0.36, 0.9, -0.2 + q2() * 0.1, q2()); g.add(box(w, h, w, cr, 0, h / 2, 0, 0.003), mesh(new THREE.ConeGeometry(w * 0.8, w * 0.7, 4), M.copper, 0, h + w * 0.34, 0)); g.children[1].rotation.y = Math.PI / 4; bn.add(g); } for (let i = 0; i < 6; i++) { const h = 0.14 + q2() * 0.08; bn.add(cyl(0.006, 0.008, h, i % 2 ? M.steel : M.oak, 0.95 + i * 0.05, 0.98, 0.18 - (i % 3) * 0.05, 8)); } bn.add(cyl(0.12, 0.1, 0.12, M.copper, 1.07, 0.95, 0.12, 18), box(0.5, 0.02, 0.34, M.linen, 0.35, 0.91, 0.1, 0.004)); r.s.add(fundir(bn)); solid(81.1, 84.1, 3.05, 4);
  nota(r, 'ausencias', 82.25, 0.93, 3.4, -0.2); nota(r, 'armario', 83.2, 0.91, 3.35, 0.35); vela(r, 81.6, 0.9, 3.3, 0.9); light('T', 81.8, 1.6, 3.1, 0xff9a48, 2.2, 5, { fl: 1 });
  nota(r, 'tubos', 75.03, 1.55, 2.7, 0.05, { pared: Math.PI / 2 }); nota(r, 'nieve', 77.7, 1.6, -3.97, -0.04, { pared: 0 }); nota(r, 'reloj', 83.75, 1.5, -3.97, 0.05, { pared: 0 }); nota(r, 'columnas', 81.5, 1.5, -3.97, -0.05, { pared: 0 });
  const et = group(76.5, 0, -3.75); for (let f = 0; f < 5; f++) { et.add(box(1.9, 0.035, 0.42, M.gray, 0, 0.2 + f * 0.5, 0, 0.004)); for (let i = 0; i < 5; i++) { const w = 0.12 + q2() * 0.16, h = 0.1 + q2() * 0.24; et.add(q2() > 0.4 ? box(w, h, 0.26, [M.oak, M.leather, M.cream, M.greenL][q2() * 4 | 0], -0.74 + i * 0.37, 0.22 + f * 0.5 + h / 2, 0, 0.006) : cyl(0.03, 0.03, 0.34, M.cream, -0.74 + i * 0.37, 0.25 + f * 0.5, 0, 12)); } } for (const a of [-1, 1]) et.add(box(0.05, 2.35, 0.44, M.gray, a * 0.95, 1.18, 0, 0.006)); r.s.add(fundir(et)); solid(75.5, 77.5, -4, -3.5);
  const s1 = silla(M.leather); s1.position.set(82.4, 0, 2.55); s1.rotation.y = 0.3; r.s.add(fundir(s1)); solid(82.15, 82.65, 2.3, 2.8);
  const lp = group(TX, 2.55, 0.35); lp.add(cyl(0.008, 0.008, 0.7, M.black, 0, 0.35, 0, 8), lathe([[0.03, 0.16], [0.26, 0], [0.25, 0], [0.02, 0.15]], new THREE.MeshStandardMaterial({ color: 0x1f5046, roughness: 0.3, side: THREE.DoubleSide }), 0, -0.1, 0, 26), sph(0.045, bombillaMat(0xffd8a0, 6), 0, -0.07, 0, 14)); r.s.add(lp); light('T', TX, 2.75, 0.9, 0xffdcae, 3.6, 9, { luz: 1 });
}

function ropero2() {
  const g = new THREE.Group(); g.add(box(1.3, 2.15, 0.55, M.maho, 0, 1.12, 0, 0.014), box(1.42, 0.1, 0.64, M.dark, 0, 2.22, 0, 0.02), box(1.38, 0.12, 0.6, M.dark, 0, 0.07, 0, 0.014)); for (const a of [-1, 1]) g.add(box(0.58, 1.8, 0.02, M.dark, a * 0.31, 1.15, 0.28, 0.01), sph(0.022, M.brass, a * 0.06, 1.1, 0.3, 10)); return fundir(g);
}
export const ROPX = [88.95, 90.52];

function ala() {
  const r = room('E'), I = new THREE.Group(), N = new THREE.Group(), D = new THREE.Group(); r.d.add(I, N, D); R.ala = { I, N, D };
  const t = id => { const q = { s: new THREE.Group(), d: new THREE.Group(), id }; return q; };
  const i = t('I'), h = 3.1, X = 92.4;
  wall(i, M.papelE, X, -2.1, 0, 14.4, h, { seg: false }); wall(i, M.papelE, X, 2.1, Math.PI, 14.4, h, { seg: false, wins: [{ x: 2.6, y: 1.9, w: 1.5, h: 1.5 }, { x: -0.9, y: 1.9, w: 1.5, h: 1.5 }] });
  wall(i, M.papelE, 99.6, 0, -Math.PI / 2, 4.2, h, { seg: false, holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  wall(i, M.papelE, 85.39, 0, Math.PI / 2, 4.2, h, { seg: false, holes: [{ x: 0, w: 1.3, h: 2.2 }] });
  techo(i, M.ceilD, X, 0, 14.4, 4.2, h, 0); floor(i, M.parquet, X, 0, 14.4, 4.2, 0.001); i.s.add(box(14.2, 0.01, 1.7, M.alfE, X, 0.006, 0, 0));
  ventana(i, 89.8, 1.9, 2.1, Math.PI, 1.5, 1.5, M.velvetG, { largo: 2.6 }); ventana(i, 93.3, 1.9, 2.1, Math.PI, 1.5, 1.5, M.velvetG, { largo: 2.6 });
  for (let k = 0; k < 6; k++) { const [c, b] = COLUMNAS.sitio[k], q = columna(c, b); q.position.set(COLX[k], 0, COLZ(k)); i.s.add(q); }
  marco(i, 99.7, 0, Math.PI / 2, 1.1, 2.15, 0.3); 
  const bm = bombillaMat(0xffc890, 2.6); R.haloE = []; for (const [x, z, a] of [[86.4, 2.1, Math.PI], [97, -2.1, 0], [97, 2.1, Math.PI]]) aplique({ s: i.s, d: I }, x, 2.1, z, a, bm, R.haloE);
  I.add(fundir(i.s));
  R.rop = ropero2(); R.rop.position.set(ROPX[0], 0, -1.8); I.add(R.rop); R.ropHit = hit(1.35, 2.2, 0.7, 0, 1.1, 0); R.rop.add(R.ropHit);

  const ar = group(87.0, 1.45, 2.06, Math.PI); r.d.add(ar);
  ar.add(box(0.94, 0.78, 0.1, M.red, 0, 0, 0, 0.014)); const den = group(0, 0, 0.055); den.add(box(0.84, 0.68, 0.01, M.black, 0, 0, 0, 0)); ar.add(den); const cu = group(0.05, -0.18, 0.05); { const s = new THREE.Shape(); s.moveTo(0, 0.12); s.lineTo(0.11, -0.05); s.lineTo(-0.11, -0.05); s.closePath(); cu.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), M.stone, 0, 0, -0.03)); } const cuh = hit(0.3, 0.3, 0.2); cu.add(cuh); den.add(cu); R.cunaM = cu; R.cunaH = cuh;
  const ap = group(-0.45, 0, 0.085); ap.add(box(0.9, 0.74, 0.03, M.red, 0.45, 0, 0, 0.01), box(0.8, 0.03, 0.01, M.cream, 0.45, 0.3, 0.018, 0), box(0.8, 0.03, 0.01, M.cream, 0.45, -0.3, 0.018, 0)); const inc = placaTx(0.6, 0.09, 256, [{ t: 'Armario de incendios', s: 0.095, y: 0.54 }], { a: '#ece2c8', b: '#e0d4b4', sin: 1 }); inc.position.set(0.45, 0.2, 0.018); ap.add(inc);
  R.armW = []; ['día', 'mes', 'año'].forEach((l, k) => { const e = placaTx(0.12, 0.045, 96, [{ t: l, s: 0.3, y: 0.52 }], { a: '#ece2c8', b: '#e0d4b4', sin: 1, emi: 0.2 }); e.position.set(0.21 + k * 0.24, 0.105, 0.018); ap.add(e); for (let j = 0; j < 2; j++) { const w = rueda(DIEZ, 0.07, 0.08, cifra()); w.position.set(0.166 + k * 0.24 + j * 0.088, -0.01, -0.01); ap.add(w); R.armW.push(w); } }); const ab = boton(M.brass, 0.026); ab.position.set(0.45, -0.19, 0.02); ap.add(ab); R.armB = ab; ar.add(ap); R.armP = ap; R.armG = ar;
  R.armHit = hit(1.0, 0.9, 0.4, 87.0, 1.45, 1.95); r.d.add(R.armHit);
  R.armRoto = group(87.0, 1.2, 2.0, Math.PI); { const g = new THREE.Group(); g.add(box(0.94, 0.5, 0.14, M.iron, 0, 0, 0, 0.02), box(0.86, 0.4, 0.05, M.red, 0.03, -0.02, 0.09, 0.02), box(0.5, 0.16, 0.12, M.snow, -0.1, 0.27, 0.03, 0.06)); g.rotation.z = -0.12; R.armRoto.add(g); } D.add(fundir(R.armRoto));

  const rl = group(86.1, 1.75, -2.04); rl.add(box(0.34, 0.5, 0.07, M.maho, 0, 0, 0, 0.02), tor(0.12, 0.012, M.brass, 0, 0.06, 0.04)); const rf = pic(0.23, 0.23, 192, (c, S) => { c.fillStyle = '#ece0c4'; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 2, 0, 7); c.fill(); c.translate(S / 2, S / 2); c.strokeStyle = '#23140a'; for (let k = 0; k < 12; k++) { c.save(); c.rotate(k * Math.PI / 6); c.lineWidth = 5; c.beginPath(); c.moveTo(0, -S / 2 + 10); c.lineTo(0, -S / 2 + 24); c.stroke(); c.restore(); } }, { alpha: 1 }, 0, 0.06, 0.043); rl.add(rf); R.relE = group(0, 0.06, 0.047); const a1 = group(), a2 = group(); a1.add(box(0.012, 0.06, 0.003, M.black, 0, 0.025, 0, 0)); a2.add(box(0.008, 0.095, 0.003, M.black, 0, 0.042, 0.003, 0)); R.relE.add(a1, a2); R.relE.userData.pon = (H, m) => { a1.rotation.z = -((H % 12) + m / 60) * Math.PI / 6; a2.rotation.z = -m * Math.PI / 30; }; rl.add(R.relE); r.d.add(rl); R.relEHit = hit(0.42, 0.6, 0.24, 86.1, 1.75, -1.98); r.d.add(R.relEHit);

  const q = rng(23), nv = new THREE.Group();
  const monton = (x, z, w, hh, d, g = nv) => { const s = sph(1, M.snow, x, 0, z, 18); s.scale.set(w, hh, d); g.add(s); };
  for (let k = 0; k < 6; k++) { monton(COLX[k], COLZ(k), 0.52, 0.42, 0.5); monton(COLX[k] + 0.35, COLZ(k) * 1.12, 0.8, 0.3, 0.5); }
  for (let k = 0; k < 16; k++) { const s = q() > 0.5 ? 1 : -1; monton(88 + q() * 9, s * 2.05, 0.7 + q() * 0.7, 0.16 + q() * 0.22, 0.35 + q() * 0.2); }
  for (let k = 0; k < 40; k++) { const u = q(), y = q() * 3, s = sph(0.35 + q() * 0.75, M.snow, 97.3 + u * 2.4 + (3 - y) * 0.12, y, (q() - 0.5) * 4, 12); s.scale.y = 0.75; nv.add(s); }
  for (let k = 0; k < 46; k++) { const s = sph(0.03 + q() * 0.12, M.snow, 95 + q() * 2.4, 0.3 + q() * 2.5, (q() - 0.5) * 3.6, 8); nv.add(s); }
  N.add(fundir(nv));
  const pts = (n, x0, x1, y1, z1, sz, op, mov) => { const p = new Float32Array(n * 3); for (let k = 0; k < n; k++) p.set([x0 + q() * (x1 - x0), q() * y1, (q() - 0.5) * z1], k * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.t, y1: { value: y1 }, v: { value: mov }, h: R.altoPx ||= { value: 700 }, o: { value: op } }, vertexShader: 'uniform float t,y1,v,h;varying float a;void main(){vec3 p=position;float s=p.x*17.+p.z*31.;p.y=mod(p.y-t*v*(.6+.4*fract(s)),y1);p.x+=sin(t*.5*v+s)*.25*step(.01,v);vec4 m=viewMatrix*vec4(p,1.);a=smoothstep(.2,.8,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=h*' + sz + '/-m.z;}', fragmentShader: 'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.85,.92,1.,smoothstep(.5,.1,d)*a*o);}' })); m.frustumCulled = false; m.renderOrder = 8; return m; };
  N.add(pts(420, 85.4, 98, 3, 4, '.012', 0.8, 0));

  const z = t('D'), dg = new THREE.Group();
  wall({ s: dg }, M.papelE, 85.39, 0, Math.PI / 2, 4.2, 3.1, { seg: false, corn: false, holes: [{ x: 0, w: 1.3, h: 2.2 }] }); wall({ s: dg }, M.gray, 85.36, 0, Math.PI / 2, 9, 4.1, { seg: false, corn: false, zoc: null, holes: [{ x: 0, w: 1.3, h: 2.2 }] });
  const rota = (x0, x1, zz, ry, f, mat) => { const s = new THREE.Shape(), L = x1 - x0, k = ry ? -1 : 1; s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); const n = 30, p = []; for (let j = 0; j <= n; j++) { const u = j / n, xr = ry ? 1 - u : u; p.push([L / 2 - u * L, Math.max(0.05, f(ry ? u : 1 - u) + (q() - 0.5) * 0.16)]); } p.forEach(e => s.lineTo(...e)); s.closePath(); const e = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false }), mat, (x0 + x1) / 2, 0, zz + (ry ? 0.18 : -0.18)); e.rotation.y = ry; dg.add(e); const e2 = mesh(new THREE.ShapeGeometry(s), mat, (x0 + x1) / 2, 0, zz); e2.rotation.y = ry; };
  rota(85.2, 98, -2.1, 0, u => u < 0.5 ? 3.1 - Math.max(0, u - 0.42) * 6 : u < 0.8 ? 1.7 - (u - 0.5) * 3 : 0.7 - (u - 0.8) * 3, M.papelE); rota(85.2, 98, 2.1, Math.PI, u => u < 0.18 ? 2.9 - u * 3 : 1.5 + Math.sin(u * 17) * 0.45 - u * 1.2, M.papelE);
  for (let k = 0; k < 24; k++) { const x = 85.5 + k * 0.52, l = 4.1 - (k > 18 ? q() * 1.6 : 0); dg.add(box(0.5, 0.05, l, M.gray, x, -0.025 - (k > 20 ? (k - 20) * 0.03 : 0), (4.1 - l) / 2 * (k % 2 ? 1 : -1), 0.004)); }
  for (let k = 0; k < 6; k++) { const b = COLUMNAS.sitio[k][1], hh = 0.75 + ((k * 7) % 5) * 0.17, g = group(COLX[k], 0, COLZ(k), k), g2 = basa(b, 1, capMat()); g2.rotation.y = -k; g.add(g2, cyl(0.125, 0.14, hh, capMat(), 0, 0.22 + hh / 2, 0, 18)); const c = mesh(new THREE.CylinderGeometry(0.02, 0.125, 0.16, 7), capMat(), 0.02, 0.22 + hh + 0.07, 0); c.rotation.z = 0.25; g.add(c); const sn = sph(0.12, M.snow, 0, 0.24 + hh, 0, 12); sn.scale.y = 0.45; g.add(sn); dg.add(g); }
  for (let k = 0; k < 14; k++) { const s = q() > 0.5 ? 1 : -1, x = 86.4 + q() * 9.5; if (COLX.some(c => Math.abs(c - x) < 0.75) || s < 0 && x > 88 && x < 91.4) continue; monton(x, s * 1.98, 0.5 + q() * 0.4, 0.1 + q() * 0.2, 0.3, dg); }
  for (let k = 0; k < 10; k++) { const b = box(0.12 + q() * 0.1, 0.1, 1 + q() * 1.6, M.dark, 93 + q() * 3.4, 0.08 + q() * 0.2, (q() - 0.5) * 2.4, 0.01); b.rotation.set(q() * 0.3, q() * 3, q() * 0.3); if (Math.abs(b.position.z) < 0.6) b.position.z += 1.1; dg.add(b); }
  for (const [x, zz, s] of [[104, -14, 1.6], [109, 9, 1.4], [99, 16, 1.2], [96, -18, 1.5], [116, -4, 1.9], [90, 20, 1.3], [87, -15, 1.1]]) dg.add(arbol(x, zz, s * 1.4, -1.4));
  const mt = new THREE.PlaneGeometry(90, 90, 44, 44), mp = mt.attributes.position; mt.rotateX(-Math.PI / 2); for (let k = 0; k < mp.count; k++) { const x = mp.getX(k), zz = mp.getZ(k), d = Math.hypot(x, zz); if (x < -11) { mp.setY(k, -4); continue; } mp.setY(k, -1.6 - Math.max(0, 9 - d) * 0.35 + Math.sin(x * 0.4) * 0.35 + Math.cos(zz * 0.33 + x * 0.1) * 0.5 + Math.max(0, d - 14) * (zz < 0 ? 0.42 : 0.07)); } mt.computeVertexNormals(); dg.add(mesh(mt, M.snow, 96, 0, 0));
  D.add(fundir(dg));
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: U.t }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec3 d;' + CIELO + 'void main(){gl_FragColor=vec4(cielo(normalize(d),t,0.)*1.5,1.);}' })); cielo.position.set(92, 0, 0); cielo.renderOrder = -5; D.add(cielo);
  D.add(pts(700, 84, 104, 8, 14, '.011', 0.75, 0.55));
  R.fecha = pic(1.15, 1.3, 512, (c, W, H) => { const n = rng(5); c.fillStyle = '#c9bfa8'; c.beginPath(); for (let k = 0; k <= 46; k++) { const a = k / 46 * Math.PI * 2, rr = 0.42 + n() * 0.055; c.lineTo(W / 2 + Math.cos(a) * W * rr, H / 2 + Math.sin(a) * H * rr); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,70,50,.5)'; c.lineWidth = 6; c.stroke(); for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(110,95,75,${n() * 0.16})`; c.fillRect(W * 0.12 + n() * W * 0.76, H * 0.12 + n() * H * 0.76, 2 + n() * 5, 2 + n() * 5); } pintaFecha(c, W / 2, H / 2, W); }, { alpha: 1, rough: 0.95 }, ROPX[0], 1.5, -2.055); r.d.add(R.fecha);
  for (const a of [-1, 1]) { const g = new THREE.PlaneGeometry(0.3, 0.8, 4, 12), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = (0.4 - p.getY(k)) / 0.8; p.setZ(k, Math.sin(u * 2.4) * 0.16); p.setY(k, p.getY(k) + u * u * 0.18); } g.computeVertexNormals(); const m2 = M.papelE.clone(); m2.side = THREE.DoubleSide; R.tiras ||= []; const m = mesh(g, m2, ROPX[0] + a * 0.45, 0.62, -2.05); D.add(m); }
  R.fechaHit = hit(1.2, 1.4, 0.3, ROPX[0], 1.5, -2.0); r.d.add(R.fechaHit);
  R.ropC = group(ROPX[0], 0, -1.72); { const g = ropero2(); g.rotation.set(-0.06, 0, 0.13); g.position.set(0.1, -0.09, 0.02); R.ropC.add(g); const s = sph(0.6, M.snow, 0.1, 2.27, 0, 14); s.scale.set(1, 0.2, 0.4); R.ropC.add(s); } D.add(R.ropC); R.ropCHit = hit(1.35, 2.2, 0.7, 0, 1.1, 0); R.ropC.add(R.ropCHit);

  seg(85.2, -2.1, 99.6, -2.1); seg(85.2, 2.1, 99.6, 2.1);
  for (let k = 0; k < 6; k++) solid(COLX[k] - 0.2, COLX[k] + 0.2, COLZ(k) - 0.25, COLZ(k) + 0.25);
  R.colRop = solid(0, 0, -2.1, -1.5); R.colD = R.colD; R.colFinD = solid(96, 97, -2.1, 2.1); R.colFinN = solid(96.3, 97.3, -2.1, 2.1); R.colFinI = solid(99.45, 99.8, -2.1, 2.1);
  R.p17 = hoja(1.1, 2.12, M.maho); R.p17.position.set(99.7, 0, 0.55); R.p17.rotation.y = Math.PI / 2; const n17 = placaTx(0.16, 0.09, 96, [{ t: '17', s: 0.55, y: 0.55 }]); n17.position.set(0.55, 1.72, -0.045); n17.rotation.y = Math.PI; R.p17.add(n17); r.d.add(R.p17); R.p17Hit = hit(0.3, 2.1, 1.1, 99.6, 1.1, 0); r.d.add(R.p17Hit);
  R.vacio = plane(1.4, 2.4, new THREE.MeshBasicMaterial({ color: 0x05070c }), 99.85, 1.1, 0); R.vacio.rotation.y = -Math.PI / 2; r.d.add(R.vacio);
  const rx = plane(0.9, 0.05, glow(0xffc070, 2.2), 99.52, 0.02, 0); rx.rotation.set(-Math.PI / 2, 0, Math.PI / 2); r.d.add(rx); R.rendija = rx;
  R.lE = [light('E', 87, 2.4, 0, 0x9db8e8, 3, 7), light('E', 91.5, 2.5, 0, 0x9db8e8, 3.4, 8), light('E', 95.8, 2.3, 0, 0x9db8e8, 3, 8)];
}
export function pintaFecha(c, x, y, W) { c.save(); c.translate(x, y); c.rotate(-0.05); c.fillStyle = '#3a3630'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${W * 0.075}px ${FONT.hand}`; c.fillText('Aquí di el primer golpe.', 0, -W * 0.14); c.font = `600 ${W * 0.2}px ${FONT.hand}`; c.fillText('14-3-21', 0, W * 0.02); c.font = `600 ${W * 0.085}px ${FONT.hand}`; c.fillText('E. Luna', W * 0.14, W * 0.17); c.restore(); }

function diecisiete() {
  const r = room('X'), X = 102.2;
  wall(r, M.papelE, X, -2.4, 0, 4.8, 2.8); wall(r, M.papelE, X, 2.4, Math.PI, 4.8, 2.8); wall(r, M.papelE, 104.6, 0, -Math.PI / 2, 4.8, 2.8, { wins: [{ x: 0, y: 1.65, w: 1.5, h: 1.3 }] }); wall(r, M.papelE, 99.8, 0, Math.PI / 2, 4.8, 2.8, { holes: [{ x: 0, w: 1.1, h: 2.15 }] });
  floor(r, M.parquet, X, 0, 4.8, 4.8); techo(r, M.ceil, X, 0, 4.8, 4.8, 2.8, 0); ventana(r, 104.6, 1.65, 0, -Math.PI / 2, 1.5, 1.3, M.velvet, { largo: 1.9 }); r.s.add(box(2.4, 0.01, 1.8, M.alfL, 101.9, 0.006, 0, 0));
  for (const s of [-1, 1]) { const c = group(103.4, 0, s * 1.75); c.add(box(2, 0.26, 0.9, M.maho, 0, 0.27, 0, 0.02), box(1.94, 0.18, 0.86, M.linen, 0, 0.47, 0, 0.06), box(1.4, 0.1, 0.92, s > 0 ? M.blue : M.velvet, -0.25, 0.54, 0, 0.05), box(0.36, 0.12, 0.6, M.linen, 0.74, 0.6, 0, 0.05), box(0.06, 0.95, 0.94, M.maho, 1, 0.48, 0, 0.02)); r.s.add(fundir(c)); }
  const m = group(104.15, 0, 0); m.add(box(0.55, 0.05, 0.7, M.maho, 0, 0.66, 0, 0.012)); for (const a of [-1, 1]) for (const b of [-1, 1]) m.add(cyl(0.02, 0.015, 0.64, M.maho, a * 0.22, 0.32, b * 0.28, 8)); m.add(cyl(0.05, 0.06, 0.12, M.brass, 0, 0.75, 0.18, 16), sph(0.05, glow(0xffc880, 4), 0, 0.88, 0.18, 14)); r.s.add(fundir(m)); r.d.add(halo(0xffb060, 0.9, 0.7, 104.15, 0.88, 0.18)); light('X', 103.9, 1.4, 0.2, 0xffb868, 6, 8, { fl: 1 });
  R.elisa = figura({ h: 1.62, falda: true, delantal: true, ropa: 0x1a1c26, pelo: 0x3a2014, brazo: 1 }); R.elisa.position.set(102.2, 0, 0); R.elisa.rotation.y = -Math.PI / 2; const cb = caballo(); cb.position.set(0.14, 1.06, 0.36); cb.rotation.y = 0.4; cb.scale.multiplyScalar(1.0); R.elisa.add(cb); r.d.add(R.elisa);
}

export async function planta3(tick) { taller(); await tick(); ala(); await tick(); diecisiete(); cabina('C3', TX, -4.4, 3); await tick(); }
