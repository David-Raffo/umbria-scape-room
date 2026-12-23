import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, M, rng, box, cyl, sph, tor, tube, lathe, plane, group, mesh, pic, canvas, tex, glow, halo, FONT } from './util.js';
import { bombillaMat } from './level.js';

export const R = { anim: [] };
export const hit = (w, h, d, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); return m; };

export function fundir(g) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group();
  g.traverse(o => {
    if (!o.isMesh) return;
    const k = o.material.uuid + o.castShadow + o.renderOrder;
    by.has(k) ? by.get(k).push(o) : by.set(k, [o]);
  });
  for (const L of by.values()) {
    const m = new THREE.Mesh(mergeGeometries(L.map(o => {
      let q = o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      if (q.index) q = q.toNonIndexed();
      for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a);
      return q;
    })), L[0].material);
    m.castShadow = L[0].castShadow;
    m.receiveShadow = true;
    m.renderOrder = L[0].renderOrder;
    out.add(m);
  }
  out.position.copy(g.position);
  out.quaternion.copy(g.quaternion);
  out.scale.copy(g.scale);
  return out;
}

export function silla(tap = M.velvet) {
  const g = new THREE.Group();
  g.add(box(0.44, 0.07, 0.42, tap, 0, 0.47, 0, 0.03), box(0.44, 0.03, 0.42, M.maho, 0, 0.42, 0, 0.01));
  for (const a of [-1, 1]) {
    g.add(cyl(0.02, 0.013, 0.42, M.maho, a * 0.18, 0.21, 0.17, 8), box(0.035, 0.95, 0.035, M.maho, a * 0.19, 0.475, -0.19, 0.008));
  }
  g.add(box(0.36, 0.3, 0.04, tap, 0, 0.76, -0.185, 0.016), box(0.42, 0.05, 0.04, M.maho, 0, 0.94, -0.19, 0.014));
  return g;
}
export function sillon(tap = M.leather) {
  const g = new THREE.Group();
  g.add(box(0.86, 0.3, 0.82, tap, 0, 0.25, 0, 0.06), box(0.58, 0.16, 0.6, tap, 0, 0.45, 0.07, 0.06), box(0.86, 0.72, 0.2, tap, 0, 0.7, -0.32, 0.08));
  for (const a of [-1, 1]) g.add(box(0.17, 0.42, 0.78, tap, a * 0.36, 0.45, 0.01, 0.07), cyl(0.03, 0.02, 0.1, M.maho, a * 0.34, 0.05, 0.33, 10), cyl(0.03, 0.02, 0.1, M.maho, a * 0.34, 0.05, -0.33, 10));
  return g;
}

const MUEBLE = {
  aparador() {
    const g = new THREE.Group();
    g.add(box(2.7, 0.92, 0.75, M.maho, 0, 0.56, 0, 0.012), box(2.82, 0.06, 0.84, M.dark, 0, 1.05, 0, 0.015), box(2.6, 0.5, 0.06, M.maho, 0, 1.33, -0.34, 0.015));
    for (let i = 0; i < 3; i++) g.add(box(0.8, 0.6, 0.03, M.dark, -0.88 + i * 0.88, 0.46, 0.38, 0.012), box(0.8, 0.17, 0.03, M.dark, -0.88 + i * 0.88, 0.89, 0.38, 0.01), sph(0.03, M.brass, -0.88 + i * 0.88, 0.89, 0.41, 10), sph(0.03, M.brass, -0.55 + i * 0.88, 0.5, 0.41, 10));
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cyl(0.05, 0.035, 0.12, M.maho, a * 1.25, 0.06, b * 0.3, 10));
    g.add(lathe([[0, 0], [0.12, 0], [0.09, 0.05], [0.14, 0.22], [0.07, 0.36], [0.1, 0.42]], M.copper, -0.9, 1.08, 0, 18), lathe([[0, 0], [0.12, 0], [0.09, 0.05], [0.14, 0.22], [0.07, 0.36], [0.1, 0.42]], M.copper, 0.9, 1.08, 0, 18));
    return g;
  },
  bancoLargo() {
    const g = new THREE.Group();
    g.add(box(4.2, 0.14, 0.7, M.velvet, 0, 0.5, 0, 0.05), box(4.24, 0.1, 0.74, M.maho, 0, 0.4, 0, 0.02), box(4.2, 0.5, 0.12, M.velvet, 0, 0.82, -0.3, 0.05), box(4.24, 0.06, 0.1, M.maho, 0, 1.09, -0.32, 0.02));
    for (let i = 0; i < 4; i++) for (const b of [-1, 1]) g.add(cyl(0.04, 0.025, 0.36, M.maho, -1.95 + i * 1.3, 0.18, b * 0.28, 10));
    return g;
  },
  vitrinaCopas() {
    const g = new THREE.Group();
    g.add(box(2.5, 0.5, 0.75, M.maho, 0, 0.3, 0, 0.012), box(2.56, 0.08, 0.82, M.dark, 0, 1.82, 0, 0.02), box(2.5, 1.26, 0.04, M.dark, 0, 1.16, -0.34, 0.006));
    for (const a of [-1.22, 0, 1.22]) g.add(box(0.06, 1.26, 0.06, M.maho, a, 1.16, 0.33, 0.008), box(0.06, 1.26, 0.06, M.maho, a, 1.16, -0.33, 0.008));
    for (const y of [0.92, 1.32]) {
      g.add(box(2.4, 0.025, 0.66, M.maho, 0, y, 0, 0.004));
      for (let i = 0; i < 9; i++) g.add(lathe([[0.05, 0], [0.012, 0.01], [0.01, 0.09], [0.05, 0.13], [0.045, 0.2]], M.pane, -1.05 + i * 0.26, y + 0.014, 0.05 * (i % 3 - 1), 12));
    }
    for (const a of [-0.62, 0.62]) g.add(box(1.05, 0.32, 0.03, M.dark, a, 0.31, 0.38, 0.01), sph(0.025, M.brass, a, 0.31, 0.41, 10));
    return g;
  },
  sofa() {
    const g = new THREE.Group();
    g.add(box(2.6, 0.32, 0.95, M.velvetG, 0, 0.3, 0, 0.07), box(2.6, 0.62, 0.24, M.velvetG, 0, 0.72, -0.36, 0.09));
    for (const a of [-1, 1]) g.add(box(0.24, 0.42, 0.9, M.velvetG, a * 1.2, 0.5, 0, 0.09), box(1.02, 0.17, 0.7, M.velvetG, a * 0.53, 0.52, 0.08, 0.06));
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cyl(0.035, 0.025, 0.14, M.maho, a * 1.15, 0.07, b * 0.36, 10));
    return g;
  },
  mesaBuffet() {
    const g = new THREE.Group();
    g.add(box(2.7, 0.05, 0.95, M.linen, 0, 0.8, 0, 0.012), box(2.7, 0.52, 0.02, M.linen, 0, 0.54, 0.47, 0.004), box(2.7, 0.52, 0.02, M.linen, 0, 0.54, -0.47, 0.004), box(0.02, 0.52, 0.95, M.linen, 1.34, 0.54, 0, 0.004), box(0.02, 0.52, 0.95, M.linen, -1.34, 0.54, 0, 0.004));
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cyl(0.03, 0.025, 0.3, M.maho, a * 1.2, 0.15, b * 0.38, 10));
    g.add(lathe([[0.24, 0], [0.26, 0.02], [0.2, 0.14], [0.04, 0.2], [0.03, 0.24], [0, 0.25]], M.steel, 0, 0.83, 0, 24));
    for (const a of [-0.8, -0.55, 0.55, 0.8]) g.add(cyl(0.12, 0.08, 0.015, M.white, a, 0.835, 0.12, 20));
    return g;
  },
  sillas() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) { const s = silla(); s.position.set(-0.96 + i * 0.64, 0, i % 2 ? 0.05 : -0.08); s.rotation.y = (i - 1.5) * 0.12; g.add(s); const q = silla(); q.position.set(-0.96 + i * 0.64, 0.98, i % 2 ? 0.05 : -0.08); q.rotation.set(Math.PI, 0.1 * i, 0); if (i % 2) g.add(q); }
    return g;
  }
};
export const mueble = t => fundir(MUEBLE[t]());

export function figura(o = {}) {
  const { h = 1.7, ropa = 0x2a2624, piel = 0xc99a7a, pelo = 0x2a1a12, falda = false, delantal = false, sombrero = false, brazo = 0 } = o;
  const s = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }), g = new THREE.Group(), k = h / 1.7, tela = s(ropa), P = s(piel), C = s(pelo);
  if (falda) g.add(lathe([[0.2, 0.42], [0.255, 0.44], [0.2, 0.75], [0.145, 1.0]], tela, 0, 0, 0, 22), cyl(0.045, 0.035, 0.42, P, -0.07, 0.24, 0, 12), cyl(0.045, 0.035, 0.42, P, 0.07, 0.24, 0, 12), box(0.075, 0.06, 0.2, M.black, -0.07, 0.03, 0.03, 0.02), box(0.075, 0.06, 0.2, M.black, 0.07, 0.03, 0.03, 0.02));
  else g.add(lathe([[0.15, 0.38], [0.235, 0.4], [0.205, 0.8], [0.175, 1.0]], tela, 0, 0, 0, 22), cyl(0.06, 0.05, 0.4, M.black, -0.085, 0.22, 0, 12), cyl(0.06, 0.05, 0.4, M.black, 0.085, 0.22, 0, 12), box(0.09, 0.07, 0.24, M.black, -0.085, 0.035, 0.03, 0.02), box(0.09, 0.07, 0.24, M.black, 0.085, 0.035, 0.03, 0.02));
  const t = lathe([[0.15, 0.98], [0.175, 1.15], [0.185, 1.3], [0.13, 1.4], [0.05, 1.44], [0.048, 1.5]], tela, 0, 0, 0, 22);
  t.scale.z = 0.7;
  g.add(t, cyl(0.045, 0.05, 0.1, P, 0, 1.46, 0, 14));
  const c = sph(0.1, P, 0, 1.59, 0.005, 22);
  c.scale.set(0.88, 1.15, 0.98);
  const p = sph(0.108, C, 0, 1.615, -0.018, 22);
  p.scale.set(0.93, 1.05, 0.98);
  g.add(c, p);
  if (falda) g.add(sph(0.055, C, 0, 1.63, -0.12, 14));
  for (const a of [-1, 1]) {
    const f = a > 0 ? brazo : 0;
    const b = tube([[a * 0.145, 1.36, 0], [a * 0.225, 1.12, 0.01 + f * 0.08], [a * (0.24 - f * 0.05), 0.92 + f * 0.16, 0.05 + f * 0.26]], 0.043, tela, 12);
    g.add(b, sph(0.042, P, a * (0.24 - f * 0.05), 0.9 + f * 0.17, 0.06 + f * 0.28, 12));
  }
  if (delantal) { const D = mesh(new THREE.LatheGeometry([[0.262, 0.52], [0.214, 0.75], [0.156, 1.0]].map(p => new THREE.Vector2(...p)), 10, -0.62, 1.24), M.linen); g.add(D, box(0.17, 0.24, 0.012, M.linen, 0, 1.13, 0.124, 0.004), box(0.12, 0.03, 0.02, M.linen, 0, 1.37, 0.09, 0.008)); }
  if (sombrero) g.add(cyl(0.18, 0.18, 0.015, tela, 0, 1.68, 0, 24), cyl(0.1, 0.108, 0.12, tela, 0, 1.74, 0, 22));
  g.scale.setScalar(k);
  return fundir(g);
}
export function caballo(mat = M.oak) {
  const g = new THREE.Group();
  const cu = sph(0.05, mat, 0, 0.1, 0, 16); cu.scale.set(1.5, 0.85, 0.7);
  const cl = cyl(0.022, 0.034, 0.1, mat, 0.075, 0.155, 0, 12); cl.rotation.z = -0.5;
  const ca = box(0.075, 0.036, 0.034, mat, 0.12, 0.196, 0, 0.012); ca.rotation.z = -0.35;
  g.add(cu, cl, ca, box(0.012, 0.022, 0.01, mat, 0.095, 0.225, 0.01, 0.003), box(0.012, 0.022, 0.01, mat, 0.095, 0.225, -0.01, 0.003));
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cyl(0.011, 0.009, 0.09, mat, a * 0.05, 0.045, b * 0.02, 8));
  g.add(box(0.17, 0.01, 0.06, M.red, 0, 0.004, 0, 0.003), tube([[-0.07, 0.115, 0], [-0.1, 0.1, 0], [-0.105, 0.05, 0]], 0.008, M.dark, 8));
  return fundir(g);
}

export function arana(r, x, y, z, mat, halos, n = 8) {
  const g = group(x, y, z);
  g.add(cyl(0.012, 0.012, 0.7, M.brassD, 0, 0.55, 0, 8), lathe([[0, 0], [0.05, 0.02], [0.03, 0.08], [0.09, 0.14], [0.03, 0.24], [0.02, 0.3]], M.brass, 0, -0.05, 0, 20));
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    g.add(tube([[c * 0.03, 0.1, s * 0.03], [c * 0.25, -0.04, s * 0.25], [c * 0.48, 0.02, s * 0.48], [c * 0.52, 0.1, s * 0.52]], 0.011, M.brass, 10), cyl(0.032, 0.018, 0.02, M.brass, c * 0.52, 0.11, s * 0.52, 10), lathe([[0.03, 0], [0.055, 0.05], [0.045, 0.11]], mat, c * 0.52, 0.12, s * 0.52, 12));
    for (let k = 0; k < 3; k++) g.add(sph(0.014, M.pane, c * (0.14 + k * 0.13), -0.09 + k * 0.004, s * (0.14 + k * 0.13), 6));
  }
  r.s.add(fundir(g));
  const h = halo(0xffb060, 2.6, 0.45, x, y + 0.12, z);
  r.d.add(h);
  halos.push(h);
}

export const hojaPapel = (w, h, seed, tinta = 'rgba(38,40,62,.75)') => pic(w, h, 256, (c, W, H) => {
  c.fillStyle = '#e8dcc0';
  c.fillRect(0, 0, W, H);
  const r = rng(seed);
  c.strokeStyle = tinta;
  c.lineWidth = 2.5;
  for (let y = 30; y < H - 20; y += 21) {
    c.beginPath();
    let x = 22;
    c.moveTo(x, y);
    const e = W - 24 - r() * 70;
    while (x < e) { x += 4; c.lineTo(x, y + (r() - 0.5) * 7); }
    c.stroke();
  }
});
export function nota(r, id, x, y, z, ry = 0, o = {}) {
  const g = group(x, y, z, o.pared !== undefined ? o.pared : 0), p = hojaPapel(o.w || 0.22, o.h || 0.3, id.length * 7 + 3);
  if (o.pared === undefined) p.rotation.set(-Math.PI / 2, 0, ry); else p.rotation.z = ry;
  g.add(p);
  const h = o.pared === undefined ? hit(0.36, 0.16, 0.4) : hit(0.36, 0.42, 0.14);
  g.add(h);
  r.d.add(g);
  (R.notas ||= {})[id] = { h, z: r.id, v: o.v, g };
}
export const placaTx = (w, h, px, lines, o = {}) => pic(w, h, px, (c, W, H) => {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, o.a || '#d9b46c');
  g.addColorStop(1, o.b || '#c1954c');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = c.fillStyle = o.tinta || '#2a1905';
  c.lineWidth = Math.max(2, W * 0.008);
  if (!o.sin) c.strokeRect(W * 0.03, W * 0.03, W * 0.94, H - W * 0.06);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const l of lines) { c.font = `${l.w || 600} ${l.s * W}px ${l.f || FONT.body}`; c.fillText(l.t, W * (l.x ?? 0.5), l.y * H); }
}, { rough: 0.5, emi: o.emi ?? 0.14 });

export function dibuja(c, id, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s / 100, s / 100);
  c.lineWidth = 8;
  c.lineCap = c.lineJoin = 'round';
  const L = (...a) => { c.beginPath(); a.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](p[0], p[1])); };
  ({
    luna() { c.beginPath(); c.arc(0, 0, 38, 0.6, Math.PI * 2 - 0.6); c.arc(17, 0, 25, Math.PI * 2 - 1.05, 1.05, true); c.closePath(); c.fill(); },
    pino() { L([0, -44], [22, -14], [10, -14], [30, 14], [-30, 14], [-10, -14], [-22, -14]); c.closePath(); c.fill(); L([0, 14], [0, 40]); c.lineWidth = 12; c.stroke(); },
    llave() { c.beginPath(); c.arc(-22, 0, 17, 0, 7); c.stroke(); L([-5, 0], [42, 0], [42, 18]); c.stroke(); L([26, 0], [26, 14]); c.stroke(); },
    copa() { L([-26, -40], [26, -40]); c.stroke(); c.beginPath(); c.moveTo(-26, -40); c.bezierCurveTo(-26, 4, 26, 4, 26, -40); c.fill(); L([0, 0], [0, 36]); c.stroke(); L([-20, 38], [20, 38]); c.stroke(); },
    pez() { c.beginPath(); c.moveTo(-42, 0); c.quadraticCurveTo(-8, -36, 20, 0); c.quadraticCurveTo(-8, 36, -42, 0); c.fill(); L([16, 0], [44, -22], [44, 22]); c.closePath(); c.fill(); },
    sol() { c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L([Math.cos(a) * 29, Math.sin(a) * 29], [Math.cos(a) * 43, Math.sin(a) * 43]); c.stroke(); } },
    casa() { L([-40, -2], [0, -40], [40, -2]); c.stroke(); L([-27, -2], [-27, 36], [27, 36], [27, -2]); c.closePath(); c.fill(); },
    hoja() { c.beginPath(); c.moveTo(-34, 34); c.bezierCurveTo(-44, -20, 0, -42, 38, -38); c.bezierCurveTo(42, 4, 16, 44, -34, 34); c.fill(); c.save(); c.globalCompositeOperation = 'destination-out'; L([-30, 30], [24, -24]); c.lineWidth = 5; c.stroke(); c.restore(); },
    concha() { for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.42; L([0, 34], [Math.cos(a) * 66, 34 + Math.sin(a) * 66]); c.lineWidth = 15; c.stroke(); } c.lineWidth = 13; L([-18, 36], [18, 36]); c.stroke(); },
    estrella() { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 18 : 44; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
    'piña'() { c.beginPath(); c.ellipse(0, 8, 26, 34, 0, 0, 7); c.fill(); L([0, -24], [0, -44]); c.stroke(); L([0, -28], [-20, -42]); c.stroke(); L([0, -28], [20, -42]); c.stroke(); c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 4; for (const k of [-24, -8, 8, 24]) { L([k - 26, 40], [k + 26, -26]); c.stroke(); L([k + 26, 40], [k - 26, -26]); c.stroke(); } c.restore(); }
  })[id]();
  c.restore();
}
export const lienzoDibujo = (id, px = 128, color = '#fff') => canvas(px, px, c => { c.fillStyle = c.strokeStyle = color; dibuja(c, id, px / 2, px / 2, px * 0.86); });
const pegM = {};
export function pegatina(id, s, color, x = 0, y = 0, z = 0, extra = {}) {
  const k = id + color;
  pegM[k] ||= new THREE.MeshStandardMaterial({ map: tex(lienzoDibujo(id, 128, color)), transparent: true, alphaTest: 0.35, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, ...extra });
  const m = plane(s, s, pegM[k], x, y, z);
  return m;
}
export { bombillaMat };
