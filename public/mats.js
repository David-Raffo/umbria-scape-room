import * as THREE from 'three';
import { M, canvas, tex, pixels, fbm, wood, rng, lerp, clamp, smooth, glassMat, hex } from './util.js';

THREE.ShaderChunk.bumpmap_pars_fragment = THREE.ShaderChunk.bumpmap_pars_fragment.replace('normalize( abs( fDet ) * surf_norm - vGrad )', 'normalize( abs( fDet ) * surf_norm - vGrad + surf_norm * 1e-9 )');
THREE.ShaderChunk.opaque_fragment = 'if ( ! ( dot( outgoingLight, vec3( 1.0 ) ) >= 0.0 ) ) outgoingLight = vec3( 0.0 );\noutgoingLight = min( outgoingLight, vec3( 60.0 ) );\n' + THREE.ShaderChunk.opaque_fragment;

const std = o => new THREE.MeshStandardMaterial(o);

function damask(c, W, H, a, b) {
  c.fillStyle = a;
  c.fillRect(0, 0, W, H);
  c.fillStyle = c.strokeStyle = b;
  const motif = (x, y, s) => {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    for (const k of [1, -1]) {
      c.save();
      c.scale(k, 1);
      c.beginPath();
      c.moveTo(0, -92);
      c.bezierCurveTo(30, -66, 34, -40, 8, -22);
      c.bezierCurveTo(26, -34, 22, -54, 0, -66);
      c.fill();
      c.beginPath();
      c.moveTo(4, -14);
      c.bezierCurveTo(46, -34, 66, -4, 44, 20);
      c.bezierCurveTo(54, -2, 34, -14, 18, 0);
      c.bezierCurveTo(30, 12, 18, 30, 4, 22);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(2, 28);
      c.bezierCurveTo(34, 34, 34, 66, 2, 88);
      c.bezierCurveTo(16, 62, 14, 48, 2, 44);
      c.fill();
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(48, 30);
      c.bezierCurveTo(74, 46, 60, 78, 36, 70);
      c.stroke();
      c.beginPath();
      c.arc(36, 64, 6, 0, 7);
      c.fill();
      c.restore();
    }
    c.beginPath();
    c.arc(0, 2, 7, 0, 7);
    c.fill();
    c.restore();
  };
  const s = W / 256;
  motif(W / 2, H / 4, s);
  for (const [x, y] of [[0, H * 0.75], [W, H * 0.75]]) motif(x, y, s);
  c.globalAlpha = 0.35;
  for (let x = 0; x < W; x += W / 32) c.fillRect(x, 0, 1, H);
  c.globalAlpha = 1;
}

function paper(a, b, rough, wear) {
  const col = canvas(512, 1024, (c, W, H) => damask(c, W, H, a, b));
  const n = fbm(512, 1024, 3, 6, 5, wear);
  const c = col.getContext('2d'), im = c.getImageData(0, 0, 512, 1024), d = im.data;
  for (let i = 0; i < n.length; i++) {
    const v = 0.8 + n[i] * 0.42;
    for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, d[i * 4 + k] * v);
  }
  c.putImageData(im, 0, 0);
  const bump = canvas(512, 1024, (q, W, H) => damask(q, W, H, '#606060', '#9a9a9a'));
  return std({ map: tex(col, { rep: [1 / 1.1, 1 / 2.2] }), bumpMap: tex(bump, { srgb: false, rep: [1 / 1.1, 1 / 2.2] }), bumpScale: 0.7, roughness: rough });
}

export async function buildMaterials(tick) {
  const S = 1024;
  const maho = wood(0x2a0f09, 0x7c3a20, 11), oak = wood(0x553820, 0xa9793f, 21), dark = wood(0x1c0f0a, 0x4a2a1b, 31), gris = wood(0x4b463e, 0x938a7a, 41);
  await tick();
  const wm = (w, rough, extra = {}) => std({ map: tex(w.map, { rep: [1, 1] }), bumpMap: tex(w.bump, { srgb: false, rep: [1, 1] }), bumpScale: 0.7, roughness: rough, ...extra });
  M.maho = wm(maho, 0.36);
  M.oak = wm(oak, 0.5);
  M.dark = wm(dark, 0.42);
  M.gray = wm(gris, 0.9);
  M.walnut = M.maho;

  const n = 8, pw = S / n, pl = pw * 4;
  const herr = base => canvas(S, S, c => {
    c.fillStyle = '#1d0f08';
    c.fillRect(0, 0, S, S);
    for (let k = -2; k < 3; k++) for (let i = -8; i < 18; i++) for (let d = 0; d < 2; d++) {
      const bx = i * pw + k * pl * 2 + (d ? pl : 0), by = i * pw;
      for (const oy of [-S, 0, S]) for (const ox of [-S, 0, S]) {
        const x = bx + ox, y = by + oy;
        if (x > S + pl || x < -pl * 1.2 || y > S + pl || y < -pl * 1.2) continue;
        c.save();
        c.beginPath();
        const sd = ((i * 7 + k * 13 + d * 3) % 16 + 16) % 16;
        if (d) { c.translate(x + pw, y - pl + pw); c.rotate(Math.PI / 2); } else c.translate(x, y);
        c.rect(1, 1, pl - 2, pw - 2);
        c.clip();
        c.drawImage(base, 0, (sd * 131) % 400, 512, 100, 0, 0, pl, pw);
        c.fillStyle = `rgba(${sd % 3 ? '60,24,10' : '22,10,4'},${0.1 + (sd / 16) * 0.34})`;
        c.fillRect(0, 0, pl, pw);
        c.strokeStyle = 'rgba(10,4,2,.8)';
        c.lineWidth = 3;
        c.strokeRect(0, 0, pl, pw);
        c.restore();
      }
    }
  });
  const hm = herr(oak.map);
  await tick();
  const scuff = fbm(512, 512, 6, 6, 5, 8);
  const rgh = pixels(512, 512, (x, y, o) => { o[0] = o[2] = 0; o[1] = 70 + scuff[y * 512 + x] * 130; });
  M.parquet = std({ map: tex(hm, { rep: [0.55, 0.55] }), bumpMap: tex(hm, { srgb: false, rep: [0.55, 0.55] }), bumpScale: 0.9, roughnessMap: tex(rgh, { srgb: false, rep: [0.3, 0.3] }), roughness: 0.72 });

  const v1 = fbm(S, S, 3, 3, 6, 51), v2 = fbm(S, S, 5, 5, 6, 52);
  const mar = pixels(S, S, (x, y, o) => {
    const i = y * S + x, u = x % 512, w = y % 512, q = (x >> 9) + (y >> 9) & 1, e = Math.min(u, 512 - u, w, 512 - w);
    const vein = Math.pow(1 - Math.abs(v1[i] - 0.5) * 2, 14) * 0.7 + Math.pow(1 - Math.abs(v2[i] - 0.5) * 2, 22) * 0.5, j = smooth(1, 4, e);
    const a = q ? [72, 22, 24] : [214, 202, 180], b = q ? [168, 110, 96] : [150, 128, 112];
    for (let k = 0; k < 3; k++) o[k] = lerp(40, clamp(lerp(a[k], b[k], vein) * (0.85 + v2[i] * 0.3), 0, 255), j);
  });
  M.marble = std({ map: tex(mar, { rep: [0.62, 0.62] }), roughness: 0.2, metalness: 0 });
  await tick();

  M.papelL = paper('#6d1d26', '#88303a', 0.78, 71);
  M.papelS = paper('#d9c69c', '#c2a566', 0.72, 72);
  await tick();
  M.papelG = paper('#2f5a50', '#46766a', 0.78, 73);
  M.papelE = paper('#33506e', '#5a7a96', 0.8, 74);
  await tick();

  const pn = fbm(512, 512, 40, 40, 3, 9), st = fbm(512, 512, 3, 3, 4, 77);
  const pb = pixels(512, 512, (x, y, o) => { o[0] = o[1] = o[2] = 100 + pn[y * 512 + x] * 100; });
  const pc = pixels(512, 512, (x, y, o) => { const v = 0.78 + st[y * 512 + x] * 0.3; o[0] = 218 * v; o[1] = 206 * v; o[2] = 184 * v; });
  M.plaster = std({ map: tex(pc, { rep: [0.35, 0.35] }), bumpMap: tex(pb, { srgb: false, rep: [1.2, 1.2] }), bumpScale: 0.6, roughness: 0.95 });
  M.ceil = std({ map: tex(pc, { rep: [0.3, 0.3] }), roughness: 0.95, color: 0xe6dcc6 });
  M.ceilD = std({ map: tex(pc, { rep: [0.3, 0.3] }), roughness: 0.95, color: 0x8d8578 });
  M.stone = std({ map: tex(pc, { rep: [0.5, 0.5] }), bumpMap: tex(pb, { srgb: false, rep: [0.8, 0.8] }), bumpScale: 1.6, roughness: 0.92, color: 0x7f8588 });
  M.snow = std({ color: 0xdfe9f5, roughness: 0.86, bumpMap: tex(pb, { srgb: false, rep: [1.4, 1.4] }), bumpScale: 1.1 });

  M.nieveM = M.snow.clone();
  M.nieveM.color.setHex(0xa4adb8);

  const T = 8, ts = S / T, tr = rng(7), tn = Array.from({ length: T * T }, () => 0.86 + tr() * 0.18);
  const azu = pixels(S, S, (x, y, o) => {
    const c = tn[(y / ts | 0) * T + (x / ts | 0)], u = x % ts, w = y % ts, e = Math.min(u, ts - u, w, ts - w), m = smooth(1.5, 4, e), q = m * c + (1 - m) * 0.42;
    o[0] = 226 * q; o[1] = 220 * q; o[2] = 202 * q;
  });
  const azb = pixels(S, S, (x, y, o) => { const u = x % ts, w = y % ts, e = Math.min(u, ts - u, w, ts - w); o[0] = o[1] = o[2] = smooth(0.5, 7, e) * 180 + v2[y * S + x] * 40; });
  M.tile = std({ map: tex(azu, { rep: [0.8, 0.8] }), bumpMap: tex(azb, { srgb: false, rep: [0.8, 0.8] }), bumpScale: 1.2, roughness: 0.22 });
  const dam = pixels(S, S, (x, y, o) => {
    const k = (x >> 7) + (y >> 7) & 1, u = x % 128, w = y % 128, e = Math.min(u, 128 - u, w, 128 - w), m = smooth(0.5, 3, e), g = 0.8 + v1[y * S + x] * 0.35, c = k ? [38, 58, 54] : [206, 194, 168];
    for (let i = 0; i < 3; i++) o[i] = lerp(50, c[i] * g, m);
  });
  M.damero = std({ map: tex(dam, { rep: [0.42, 0.42] }), roughness: 0.34 });
  await tick();

  const alf = (a, b, g) => tex(canvas(256, 256, c => {
    c.fillStyle = a; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = b; c.lineWidth = 9;
    for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) { c.beginPath(); c.moveTo(i * 128 + 64, j * 128); c.lineTo(i * 128 + 128, j * 128 + 64); c.lineTo(i * 128 + 64, j * 128 + 128); c.lineTo(i * 128, j * 128 + 64); c.closePath(); c.stroke(); }
    c.fillStyle = g;
    for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192], [0, 0], [256, 0], [0, 256], [256, 256], [128, 0], [0, 128], [128, 128], [256, 128], [128, 256]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
    const im = c.getImageData(0, 0, 256, 256), r = rng(3);
    for (let i = 0; i < im.data.length; i += 4) { const v = 0.82 + r() * 0.3; for (let k = 0; k < 3; k++) im.data[i + k] = Math.min(255, im.data[i + k] * v); }
    c.putImageData(im, 0, 0);
  }), { rep: [1.4, 1.4] });
  M.alfL = std({ map: alf('#5c1620', '#a8834a', '#d8c08a'), roughness: 1 });
  M.alfG = std({ map: alf('#1f4a42', '#b08a52', '#d8c08a'), roughness: 1 });
  M.alfE = std({ map: alf('#274460', '#8ea6b8', '#d6dde0'), roughness: 1 });
  M.moqueta = M.alfG.clone();
  M.moqueta.map = M.alfG.map.clone();
  M.moqueta.map.repeat.set(0.62, 0.62);

  const br = fbm(256, 256, 4, 120, 2, 14), sm = fbm(256, 256, 5, 5, 4, 15), ver = fbm(512, 512, 6, 6, 6, 16);
  const brt = tex(pixels(256, 256, (x, y, o) => { const i = y * 256 + x; o[1] = 70 + br[i] * 70 + sm[i] * 80; o[0] = 0; o[2] = 255; }), { srgb: false, rep: [1, 1] });
  M.brass = std({ color: 0xc99a4e, emissive: 0x3a2208, emissiveIntensity: 0.5, metalness: 0.9, roughness: 0.58, roughnessMap: brt });
  M.brassD = std({ color: 0x80602f, metalness: 1, roughness: 0.8, roughnessMap: brt });
  M.steel = std({ color: 0xaab4ba, metalness: 1, roughness: 0.6, roughnessMap: brt });
  const A = hex(0xb4683c), B = hex(0x4f9a86);
  M.copper = std({ map: tex(pixels(512, 512, (x, y, o) => { const v = smooth(0.5, 0.68, ver[y * 512 + x]); for (let k = 0; k < 3; k++) o[k] = lerp(A[k], B[k], v); }), { rep: [1, 1] }), metalness: 0.75, roughness: 0.5, emissive: 0x2a1208, emissiveIntensity: 0.4 });
  M.cream = std({ color: 0xd9cdaf, roughness: 0.4 });
  M.white = std({ color: 0xece6d8, roughness: 0.3 });
  M.enamel = std({ color: 0x2f6a5e, roughness: 0.28 });
  M.red = std({ color: 0xa02f24, roughness: 0.4 });
  M.black = std({ color: 0x15130f, roughness: 0.35 });
  M.lacquer = std({ color: 0x0c0a0a, roughness: 0.12 });
  M.iron = std({ color: 0x3a3a3c, roughness: 0.55, metalness: 0.7 });
  M.paperM = std({ color: 0xe9dfc6, roughness: 0.9 });
  M.leather = std({ color: 0x5a1f1c, roughness: 0.5, bumpMap: tex(pb, { srgb: false, rep: [3, 3] }), bumpScale: 0.8 });
  M.greenL = std({ color: 0x24463b, roughness: 0.55, bumpMap: tex(pb, { srgb: false, rep: [3, 3] }), bumpScale: 0.6 });
  M.velvet = new THREE.MeshPhysicalMaterial({ color: 0x7a1722, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xd06070), sheenRoughness: 0.5, side: THREE.DoubleSide });
  M.velvetG = new THREE.MeshPhysicalMaterial({ color: 0x1f5046, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0x70b8a0), sheenRoughness: 0.5, side: THREE.DoubleSide });
  M.linen = std({ color: 0xddd2bc, roughness: 0.95, side: THREE.DoubleSide });
  M.blue = std({ color: 0x2d4a66, roughness: 0.8 });
  M.pine = std({ color: 0x23412f, roughness: 0.9, flatShading: true });
  M.wax = std({ color: 0xf0e2c0, roughness: 0.55, emissive: 0xffa850, emissiveIntensity: 0.16 });
  M.glass = glassMat();
  M.pane = glassMat(0xbcd4e6, 0.1, 1.2);
  M.hit = new THREE.MeshBasicMaterial({ visible: false });
}
