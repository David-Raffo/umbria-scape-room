import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function rng(s) {
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function fbm(w, h, fx, fy, oct, seed = 1) {
  const out = new Float32Array(w * h);
  const r = rng(seed);
  let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) {
    const gx = Math.max(1, Math.round(fx * 2 ** o)), gy = Math.max(1, Math.round(fy * 2 ** o));
    if (gx > w || gy > h) break;
    const g = new Float32Array(gx * gy);
    for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < h; y++) {
      const v = y / h * gy, y0 = v | 0, y1 = (y0 + 1) % gy;
      let ty = v - y0; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const u = x / w * gx, x0 = u | 0, x1 = (x0 + 1) % gx;
        let tx = u - x0; tx = tx * tx * (3 - 2 * tx);
        const a = g[y0 * gx + x0], b = g[y0 * gx + x1], c = g[y1 * gx + x0], d = g[y1 * gx + x1];
        out[y * w + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
    sum += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d', { willReadFrequently: false }), w, h, c);
  return c;
}

const LIGERO = matchMedia('(pointer:coarse)').matches;
export function tex(c, { srgb = true, rep, aniso = 8 } = {}) {
  if (LIGERO && c.width >= 1024) { const g = c; c = canvas(g.width >> 1, g.height >> 1, k => k.drawImage(g, 0, 0, g.width >> 1, g.height >> 1)); }
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}

export function pixels(w, h, fn) {
  return canvas(w, h, ctx => {
    const im = ctx.createImageData(w, h), d = im.data, o = [0, 0, 0];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      fn(x, y, o); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  });
}

export const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255];

export function wood(dark, light, seed, w = 512, h = 512) {
  const A = hex(dark), B = hex(light);
  const warp = fbm(w, h, 2, 5, 4, seed), fine = fbm(w, h, 3, 128, 2, seed + 1), big = fbm(w, h, 1, 4, 3, seed + 2);
  const v = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const ring = 0.5 + 0.5 * Math.sin((y / h * 6 + warp[i] * 3.2) * Math.PI * 4);
    v[i] = clamp(0.2 + ring * 0.32 + (fine[i] - 0.5) * 0.75 + (big[i] - 0.5) * 0.7);
  }
  const map = pixels(w, h, (x, y, o) => { const t = v[y * w + x]; for (let k = 0; k < 3; k++) o[k] = lerp(A[k], B[k], t); });
  const bump = pixels(w, h, (x, y, o) => { o[0] = o[1] = o[2] = 120 + v[y * w + x] * 110; });
  return { map, bump };
}

export const M = {};
export const FONT = { body: 'Alegreya, Georgia, serif', sans: 'Marcellus, Georgia, serif', hand: 'Caveat, cursive' };

export function glassMat(color = 0xdff2ff, base = 0.06, gain = 1.4, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.04, metalness: 0, transparent: true, opacity: base, depthWrite: false, envMapIntensity: 1.6, ...extra });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      `float gl = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.333));
       float fr = pow(clamp(1.0 - abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0);
       diffuseColor.a = clamp(opacity + gl * ${gain.toFixed(2)} + fr * 0.28, 0.0, 1.0);
       #include <opaque_fragment>`);
  };
  return m;
}

export const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

export function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true;
  return m;
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0, r = 0.008) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, r > 0.03 ? 2 : 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
  if (mat && mat.map && r > 0) boxUV(g);
  return mesh(g, mat, x, y, z);
}
export function boxUV(g, s = 0.8) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  g.computeBoundingBox();
  const b = g.boundingBox.getSize(new THREE.Vector3());
  const o = (b.x * 7.13 + b.y * 3.7 + b.z * 1.9) % 1;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let a, c;
    if (ax > ay && ax > az) { a = p.getZ(i); c = p.getY(i); if (b.y > b.z) [a, c] = [c, a]; }
    else if (ay > az) { a = p.getX(i); c = p.getZ(i); if (b.z > b.x) [a, c] = [c, a]; }
    else { a = p.getX(i); c = p.getY(i); if (b.y > b.x) [a, c] = [c, a]; }
    u.setXY(i, a * s + o, c * s * 1.6 + o * 2.3);
  }
}
export const cyl = (r1, r2, h, mat, x = 0, y = 0, z = 0, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
export const sph = (r, mat, x = 0, y = 0, z = 0, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7)), mat, x, y, z);
export const tor = (R, r, mat, x = 0, y = 0, z = 0, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 48, arc), mat, x, y, z);
export const lathe = (pts, mat, x = 0, y = 0, z = 0, seg = 40) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mat, x, y, z);
export const tube = (pts, r, mat, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 10), mat);
export const plane = (w, h, mat, x = 0, y = 0, z = 0) => mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, false);
export function group(x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; return g; }
export const pic = (w, h, px, draw, o = {}, x = 0, y = 0, z = 0) => {
  const c = canvas(px, Math.round(px * h / w), draw);
  const m = plane(w, h, new THREE.MeshStandardMaterial({ map: tex(c), roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, transparent: !!o.alpha, emissive: o.emi ? 0xffffff : 0, emissiveMap: o.emi ? tex(c) : null, emissiveIntensity: o.emi ?? 0 }), x, y, z);
  m.userData.canvas = c;
  return m;
};

let puffT;
export function puffTex() {
  if (puffT) return puffT;
  const s = 128, n = fbm(s, s, 4, 4, 4, 41);
  const c = canvas(s, s, ctx => {
    const im = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const i = y * s + x, d = Math.hypot(x - 64, y - 64) / 64;
      const a = smooth(1, 0.15, d + (n[i] - 0.5) * 0.7);
      im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 190 + n[i] * 65; im.data[i * 4 + 3] = a * 255 * smooth(1, 0.8, d);
    }
    ctx.putImageData(im, 0, 0);
  });
  return puffT = tex(c);
}
let glowT;
export function glowTex() {
  return glowT ||= tex(canvas(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,.45)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  }));
}
export function halo(color, size, op = 1, x = 0, y = 0, z = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op }));
  s.scale.setScalar(size); s.position.set(x, y, z); return s;
}
export function puff(color, size, op, x, y, z) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color, depthWrite: false, transparent: true, opacity: op, rotation: (x * 97 + y * 31 + z * 57) % 6 }));
  s.scale.setScalar(size); s.position.set(x, y, z); return s;
}

export function wheel(cells, r, w, draw, bg = '#ece2c8') {
  const g = new THREE.Group(), n = cells.length;
  const hh = 2 * r * Math.tan(Math.PI / n), spin = new THREE.Group();
  const atlas = canvas(128 * n, 128, c => cells.forEach((v, i) => {
    c.save(); c.translate(i * 128, 0); c.beginPath(); c.rect(0, 0, 128, 128); c.clip();
    const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#b7a98a'); gr.addColorStop(0.15, bg); gr.addColorStop(0.85, bg); gr.addColorStop(1, '#b7a98a');
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128); draw(c, v, 64, 64); c.restore();
  }));
  const mat = new THREE.MeshStandardMaterial({ map: tex(atlas), roughness: 0.5, emissive: 0xffffff, emissiveMap: tex(atlas), emissiveIntensity: 0.2 });
  for (let i = 0; i < n; i++) {
    const p = new THREE.PlaneGeometry(w, hh), u = p.attributes.uv;
    for (let k = 0; k < 4; k++) u.setX(k, (i + u.getX(k) * 0.96 + 0.02) / n);
    const m = mesh(p, mat, 0, 0, 0, false), a = i * Math.PI * 2 / n;
    m.position.set(0, Math.sin(a) * r, Math.cos(a) * r); m.rotation.x = -a; spin.add(m);
  }
  for (const s of [-1, 1]) { const e = cyl(r * 1.03, r * 1.03, 0.006, M.brass, s * (w / 2 + 0.002), 0, 0, 40); e.rotation.z = Math.PI / 2; spin.add(e); }
  g.add(spin);
  g.userData = { spin, n, cur: 0 };
  g.userData.angle = i => i * Math.PI * 2 / n;
  spin.rotation.x = 0;
  return g;
}
