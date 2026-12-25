import * as THREE from 'three';
import { V, M, rng, box, cyl, sph, tor, group, canvas, halo, glow, plane, tex, FONT } from './util.js';
import { ROOMS, U } from './level.js';
import { R, figura, lienzoDibujo, hojaPapel, fundir, caballo } from './muebles.js';
import { jardin, pintaTubos, cuarto17 } from './planta1.js';
import { pintaPlano, pintaFecha } from './planta3.js';
import { PIANO, FOTOS, COLUMNAS, SOL } from './logic.js';
import { TOUCH } from './touch.js';

export const IMG = {}, MINI = {};
const url = (c, q = 0.88) => c.toDataURL('image/jpeg', q);

function revela(c, W, H, seed, o = {}) {
  const im = c.getImageData(0, 0, W, H), d = im.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, g = (r() - 0.5) * (o.grano || 14);
    if (o.sepia) { const k = 28 + Math.pow(l / 255, 0.8) * 216; d[i] = k * 1.02 + g; d[i + 1] = k * 0.9 + g; d[i + 2] = k * 0.7 + g; }
    else { d[i] = l * 0.18 + d[i] * 0.86 + 10 + g; d[i + 1] = l * 0.2 + d[i + 1] * 0.78 + 7 + g; d[i + 2] = l * 0.25 + d[i + 2] * 0.66 + 12 + g; }
  }
  c.putImageData(im, 0, 0);
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.68);
  v.addColorStop(0, 'rgba(20,8,4,0)'); v.addColorStop(1, 'rgba(20,8,4,.5)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}

export function fotos({ renderer, scene, zona }) {
  const foto = (sc, cam, W, H, seed, o) => canvas(W, H, c => {
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    renderer.render(sc, cam);
    c.drawImage(renderer.domElement, 0, 0, W, H);
    revela(c, W, H, seed, o);
  });

  const s1 = new THREE.Scene(); s1.background = new THREE.Color(0xd8d2c4); s1.fog = new THREE.Fog(0xd8d2c4, 0.8, 1.9);
  const j = jardin(); j.userData.sombra(SOL.rumbo, SOL.altura); s1.add(j);
  const luz = new THREE.DirectionalLight(0xffffff, 2.4); luz.position.set(Math.sin(SOL.rumbo * Math.PI / 4), 1, -Math.cos(SOL.rumbo * Math.PI / 4)); s1.add(luz, new THREE.HemisphereLight(0xffffff, 0x9a9484, 1.7));
  const suelo = plane(4, 4, new THREE.MeshStandardMaterial({ color: 0xb8b29c, roughness: 1 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.021; s1.add(suelo);
  const q = rng(33), gm = [0x1c1a1a, 0x3a3432, 0x6a6258, 0xe8e2d4].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  for (let i = 0; i < 26; i++) { const x = -0.14 + q() * 0.28, z = 0.2 + q() * 0.08; j.add(cyl(0.0022, 0.0034, 0.015, gm[q() * 4 | 0], x, 0.0075, z, 6), sph(0.0022, gm[3], x, 0.017, z, 6)); }
  const c1 = new THREE.PerspectiveCamera(42, 1.4, 0.01, 5); c1.position.set(-0.06, 0.42, -0.74); c1.lookAt(0.06, 0.055, -0.02);
  const cf = foto(s1, c1, 1100, 786, 5, { sepia: 1, grano: 20 });
  IMG.inauguracion = url(cf);
  R.fotoMarco.add(plane(0.9, 0.64, new THREE.MeshStandardMaterial({ map: tex(cf), roughness: 0.6, emissive: 0xffffff, emissiveMap: tex(cf), emissiveIntensity: 0.12 }), 0, 0, 0.024));

  const g = new THREE.Group(); scene.add(g);
  const cam = new THREE.PerspectiveCamera(66, 1.46, 0.1, 40); cam.position.set(0.5, 1.72, 1.35); cam.lookAt(3.55, 1.42, -3.2);
  const vit = R.vit.visible; R.vit.visible = false; R.velaMos.u.visible = R.velaMos.f.visible = R.velaMos.h.visible = false;
  const L = new THREE.Group(); g.add(L);
  L.add(new THREE.HemisphereLight(0xffe2c0, 0x5a3a28, 0.7));
  const pl = (x, y, z, i, c = 0xffc890, d = 9) => { const p = new THREE.PointLight(c, i, d, 1.4); p.position.set(x, y, z); L.add(p); };
  pl(0, 3, 0.6, 7); pl(3.2, 2.7, -3.0, 3.2); pl(1.4, 2.5, 0.2, 2.2, 0xfff2e0, 6);
  const A = { h: 1.8, ropa: 0x2c2622, pelo: 0x2a1c14 }, gente = [
    [[{ ...A, sombrero: true }, 0.735, 0.42, 2.95], [{ falda: true, ropa: 0x6a2430, pelo: 0x7a5a34, h: 1.6 }, 2.35, -0.9, 1.9], [{ ...A, ropa: 0x3a3a44, pelo: 0x6a6460 }, 2.75, -1.6, -1.2]],
    [[{ ...A, sombrero: true, ropa: 0x37302a }, 0.735, 0.42, 2.7], [{ falda: true, ropa: 0x24463b, pelo: 0x1c120e, h: 1.66 }, 2.6, -2.7, -0.7]],
    [[{ ...A, sombrero: true }, 0.735, 0.42, 3.1], [{ falda: true, ropa: 0x4a4650, pelo: 0xb8b2a8, h: 1.55 }, 2.5, -1.4, 1.5], [{ ...A, ropa: 0x4a3426 }, 3.0, -3.2, -1.8]],
    [[{ ...A, sombrero: true, ropa: 0x2a2a30 }, 0.735, 0.42, 2.85], [{ falda: true, ropa: 0x3a2226, pelo: 0x7a5a34, h: 1.6 }, 2.3, -2.2, 2.8], [{ ...A, sombrero: true }, 2.9, -2.6, 0.4], [{ falda: true, ropa: 0x24463b, pelo: 0x1c120e, h: 1.66 }, 2.5, -3.5, 0.2]],
    [[{ ...A, sombrero: true }, 3.0, -3.0, 0.9], [{ falda: true, ropa: 0x3a2226, pelo: 0x7a5a34, h: 1.6 }, 2.55, -3.55, 1.9]]
  ];
  const W = TOUCH ? 1180 : 1536, H = Math.round(W / 1.46), as = R.asc[0], abre = k => as.puertas.forEach(p => p.position.x = p.userData.x0 + p.userData.k * 0.6 * k), clock = [23, 42];
  zona('L');
  const cajas = [];
  for (let i = 0; i < 5; i++) {
    const n = new THREE.Group(); g.add(n);
    for (const [o, x, z, a] of gente[i]) { const f = figura(o); f.position.set(x, 0, z); f.rotation.y = a; n.add(f); }
    const h = FOTOS.nieve[i] * 0.52;
    const sn = box(0.04, h, 1.7, new THREE.MeshStandardMaterial({ color: 0xdfe8f4, emissive: 0xaebfd8, emissiveIntensity: 0.75, roughness: 1 }), 5.075, 1.05 + h / 2, -2.8, 0); n.add(sn);
    for (let k = 0; k < 9; k++) { const b = sph(0.13, sn.material, 5.09, 1.05 + h - 0.05, -3.56 + k * 0.19, 10); b.scale.set(0.3, 0.8 + (k % 3) * 0.12, 1); n.add(b); }
    const vh = FOTOS.vela[i] * 0.05 + 0.015, vx = 3.36, vz = -0.72;
    n.add(cyl(0.085, 0.09, 0.02, M.brass, vx, 1.12, vz, 20), cyl(0.028, 0.03, vh, M.wax, vx, 1.13 + vh / 2, vz, 14)); const fl = sph(0.017, glow(0xffc060, 5), vx, 1.13 + vh + 0.035, vz, 10); fl.scale.y = 2; n.add(fl, halo(0xffa040, 0.34, 0.6, vx, 1.13 + vh + 0.04, vz));
    const pt = new THREE.PointLight(0xffa050, 1.2, 3); pt.position.set(vx - 0.1, 1.35 + vh, vz); n.add(pt);
    for (let k = 0; k < FOTOS.bandeja[i]; k++) n.add(cyl(0.03, 0.022, 0.1, M.pane, 3.45 + (k % 2) * 0.09, 1.16, 0.0 + k * 0.1, 12));
    if (i === 4) {
      abre(1); R.reloj.userData.pon(...clock); ROOMS.C0.g.visible = true;
      const e = figura({ h: 1.62, falda: true, delantal: true, ropa: 0x1a1c26, pelo: 0x3a2014, brazo: 1 }); e.position.set(0.28, 0, -5.45); e.rotation.y = 0.28; n.add(e);
      const l = new THREE.PointLight(0xffc070, 5, 4); l.position.set(0.35, 1.5, -4.9); n.add(l, sph(0.05, glow(0xffd090, 4), 0.5, 1.12, -5.05, 12), halo(0xffb060, 0.5, 0.8, 0.5, 1.12, -5.05));
    }
    const c = foto(scene, cam, W, H, 40 + i); cajas.push(c); IMG['d' + i] = url(c, 0.84);
    const p = canvas(512, 350, k => k.drawImage(c, 0, 0, 512, 350)), t = tex(p); R.diapo[i].im.material.map = t; R.diapo[i].im.material.emissiveMap = t; R.diapo[i].im.material.needsUpdate = true;
    g.remove(n);
  }
  abre(0); R.reloj.userData.pon(11, 52); scene.remove(g); R.vit.visible = vit; R.velaMos.u.visible = R.velaMos.f.visible = R.velaMos.h.visible = true;
  IMG.ultima = canvas(900, 616, c => c.drawImage(cajas[4], 0, 0, 900, 616));
  IMG.diapos = IMG.d4;

  const papel = (W2, H2, f) => url(canvas(W2, H2, c => { c.fillStyle = '#efe5cb'; c.fillRect(0, 0, W2, H2); const r = rng(W2 + H2); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(120,90,50,${r() * 0.05})`; c.fillRect(r() * W2, r() * H2, 2 + r() * 14, 1 + r() * 3); } f(c, W2, H2); }), 0.92);
  const dibuja = (c, id, x, y, s) => c.drawImage(lienzoDibujo(id, 200, '#26304a'), x - s / 2, y - s / 2, s, s);
  const cancion = fin => papel(1000, 460, (c, W2, H2) => {
    c.strokeStyle = 'rgba(60,40,30,.45)'; c.lineWidth = 3;
    for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) { const x = 40 + k * 480, y = 40 + f * 205; c.strokeRect(x, y, 440, 165); }
    c.fillStyle = c.strokeStyle = '#26304a';
    PIANO.compases.forEach((b, i) => b.forEach((n, k) => dibuja(c, PIANO.formas[n - 1], 95 + (i % 2) * 480 + k * 110, 122 + (i / 2 | 0) * 205, 78)));
    c.fillStyle = 'rgba(140,42,20,.75)'; c.font = `600 110px ${FONT.hand}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (fin) PIANO.fin.forEach((n, k) => dibuja(c, PIANO.formas[n - 1], 575 + k * 110, 327, 78)); else c.fillText('?', 740, 330);
  });
  IMG.piano = cancion(false); IMG.piano2 = cancion(true);
  IMG.tubos = papel(1000, 330, (c, W2, H2) => {
    [[1, 'El agua'], [2, 'La luz']].forEach(([k, t], i) => { const x = 90 + i * 480; c.save(); c.translate(x, 40); c.fillStyle = '#59694c'; c.fillRect(0, 0, 250, 250); c.beginPath(); c.rect(0, 0, 250, 250); c.clip(); pintaTubos(c, [0, k, 0, k], 250); c.restore(); c.fillStyle = '#26304a'; c.font = `600 54px ${FONT.hand}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x + 268, 165); });
  });
  IMG.columnas = papel(1000, 620, (c, W2, H2) => {
    c.fillStyle = c.strokeStyle = '#26304a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.font = `600 44px ${FONT.hand}`;
    c.textAlign = 'left'; c.fillText('Capiteles', 40, 46); c.fillText('Basas, vistas desde arriba', 40, 350); c.textAlign = 'center';
    COLUMNAS.capiteles.forEach((k, i) => { const x = 140 + i * 240; c.strokeRect(x - 82, 88, 164, 150); dibuja(c, k, x, 163, 112); c.font = `600 40px ${FONT.hand}`; c.fillText(k, x, 272); });
    COLUMNAS.basas.forEach((k, i) => { const x = 180 + i * 320, n = [4, 60, 8][i], a = [Math.PI / 4, 0, Math.PI / 8][i]; for (const r of [80, 54]) { c.beginPath(); for (let j = 0; j <= n; j++) { const t = a + j / n * Math.PI * 2; c[j ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, 470 + Math.sin(t) * r); } c.stroke(); } c.fillText(k, x, 586); });
  });
  IMG.plano = papel(900, 900, (c, W2) => { c.translate(40, 40); c.strokeStyle = '#26304a'; pintaPlano(c, 820); });
  IMG.fecha = papel(700, 460, (c, W2, H2) => { c.fillStyle = 'rgba(200,190,165,.6)'; c.fillRect(0, 0, W2, H2); pintaFecha(c, W2 / 2, H2 / 2, 640); });
  R.pantalla.userData.fotos = tex(IMG.ultima);

  const ms = new THREE.Scene(); ms.background = new THREE.Color(0x24161a); ms.add(new THREE.HemisphereLight(0xffe8d0, 0x402030, 1.6));
  const k1 = new THREE.DirectionalLight(0xffdcb0, 3.4), k2 = new THREE.DirectionalLight(0x9fc0ff, 1.8); k1.position.set(2, 3, 3); k2.position.set(-3, 1, 1); ms.add(k1, k2); ms.environment = scene.environment; ms.environmentIntensity = 1.3;
  const mc = new THREE.PerspectiveCamera(28, 1, 0.01, 60), cl = o => { const x = o.clone(); x.position.set(0, 0, 0); x.rotation.set(0, 0, 0); x.visible = true; return x; };
  const her = new THREE.Group(); her.add(cyl(0.006, 0.006, 0.17, M.oak, -0.04, 0, 0, 12), cyl(0.0025, 0.002, 0.08, M.steel, -0.04, 0.12, 0, 8), tor(0.04, 0.006, M.brass, 0.035, 0.05, 0), cyl(0.006, 0.006, 0.09, M.oak, 0.035, -0.04, 0, 12)); her.rotation.z = -0.35;
  const cn = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.11, -0.07); sh.lineTo(-0.11, -0.07); sh.closePath(); cn.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), M.stone));
  const ag = new THREE.Group(), a1 = box(0.012, 0.15, 0.004, M.brass, 0.03, 0, 0, 0.001), a2 = box(0.017, 0.1, 0.004, M.brass, -0.03, -0.01, 0, 0.001); a1.rotation.z = -0.5; a2.rotation.z = 0.5; ag.add(a1, a2);
  for (const [n, o] of Object.entries({ herramientas: her, cabina: cl(R.cabina), contrapeso: cl(R.plomo), agujas: ag, llave: cl(R.llave3), cuarto: cuarto17(), cuna: cn })) {
    const h = new THREE.Group(); h.add(o); h.rotation.set(0.25, -0.5, 0); ms.add(h); h.updateMatrixWorld(true);
    const b = new THREE.Box3(); h.traverse(x => { if (x.isMesh && x.material.visible !== false) b.expandByObject(x); });
    const e = b.getCenter(V()), r0 = b.getSize(V()).length() / 2; mc.position.copy(e).add(V(0, r0 * 0.7, r0 * 4.2)); mc.lookAt(e);
    renderer.setSize(300, 300, false); renderer.render(ms, mc); MINI[n] = renderer.domElement.toDataURL('image/jpeg', 0.9); ms.remove(h);
  }
}
