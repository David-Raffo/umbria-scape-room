import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, M, box, cyl, plane, group, mesh, canvas, tex, halo, glow, sph, tube, lathe } from './util.js';

export const U = { t: { value: 0 }, sol: { value: 0 } };
export const ROOMS = {}, SEG = [], BOXES = [], LIGHTS = [];
export const ZONES = [
  ['L', -5.2, 5, -4.7, 4.5], ['C0', -1, 1, -6.7, -4.7], ['S', -14.6, -5.2, -4.8, 4.6], ['K', -14, -7.6, -10.6, -4.8],
  ['G', 35.8, 44.2, -3.7, 3.7], ['C1', 39, 41, -5.7, -3.7], ['H', 29.4, 35.8, -3, 3], ['R', 44.2, 50, -3.2, 3.2], ['D', 36.4, 43.6, 3.7, 9.9],
  ['T', 75, 85.2, -4.2, 4], ['C3', 79, 81, -6.2, -4.2], ['E', 85.2, 99.6, -2.1, 2.1], ['X', 99.6, 104.6, -2.4, 2.4]
];
export const zoneOf = (x, z) => { for (const q of ZONES) if (x >= q[1] && x <= q[2] && z >= q[3] && z <= q[4]) return q[0]; return null; };

export function room(id) {
  const r = { id, s: new THREE.Group(), d: new THREE.Group(), g: new THREE.Group() };
  r.g.add(r.s, r.d);
  return ROOMS[id] = r;
}
export const light = (z, x, y, zz, color, i, dist = 7, o = {}) => { const l = { z, p: V(x, y, zz), c: new THREE.Color(color), i, dist, fl: 0, ...o }; LIGHTS.push(l); return l; };
export const solid = (x0, x1, z0, z1, on = true) => { const b = { x0, x1, z0, z1, on }; BOXES.push(b); return b; };
export const seg = (ax, az, bx, bz) => SEG.push({ ax, az, bx, bz });

const ptsRect = (s, x, w, h) => { s.lineTo(x - w / 2, 0); s.lineTo(x - w / 2, h); s.lineTo(x + w / 2, h); s.lineTo(x + w / 2, 0); };

export function wall(r, mat, x, z, ry, w, h, o = {}) {
  const { holes = [], zoc = M.maho, zh = 1.05, seg: sg = true, corn = true, wins = [], rail = M.brassD } = o;
  const c = [...holes].sort((a, b) => a.x - b.x), s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  for (const q of c) ptsRect(s, q.x, q.w, q.h);
  s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const q of wins) { const p = new THREE.Path(); p.moveTo(q.x - q.w / 2, q.y - q.h / 2); p.lineTo(q.x + q.w / 2, q.y - q.h / 2); p.lineTo(q.x + q.w / 2, q.y + q.h / 2); p.lineTo(q.x - q.w / 2, q.y + q.h / 2); p.closePath(); s.holes.push(p); }
  const g = group(x, 0, z, ry), m = mesh(new THREE.ShapeGeometry(s), mat);
  m.castShadow = false;
  g.add(m);
  const spans = [];
  let a = -w / 2;
  for (const q of c) { spans.push([a, q.x - q.w / 2]); a = q.x + q.w / 2; }
  spans.push([a, w / 2]);
  const cs = Math.cos(ry), sn = Math.sin(ry);
  for (const [p, q] of spans) {
    const L = q - p;
    if (L < 0.05) continue;
    const cx = (p + q) / 2;
    if (zoc) {
      g.add(box(L, zh, 0.03, zoc, cx, zh / 2, 0.015, 0), box(L, 0.16, 0.055, zoc, cx, 0.08, 0.028, 0.008), box(L, 0.07, 0.075, zoc, cx, zh, 0.036, 0.012));
      if (rail) g.add(box(L, 0.014, 0.012, rail, cx, zh + 0.045, 0.03, 0));
      const n = Math.max(1, Math.round(L / 0.85)), pw = L / n;
      if (zh > 0.7 && pw > 0.35) for (let i = 0; i < n; i++) {
        const X = p + pw * (i + 0.5), W = pw - 0.16, H = zh - 0.36, Y = 0.18 + H / 2 + 0.03;
        g.add(box(W, 0.035, 0.022, zoc, X, Y + H / 2, 0.036, 0.006), box(W, 0.035, 0.022, zoc, X, Y - H / 2, 0.036, 0.006), box(0.035, H, 0.022, zoc, X - W / 2, Y, 0.036, 0.006), box(0.035, H, 0.022, zoc, X + W / 2, Y, 0.036, 0.006), box(W - 0.13, H - 0.13, 0.016, zoc, X, Y, 0.034, 0.006));
      }
    }
    if (sg) seg(x + p * cs, z - p * sn, x + q * cs, z - q * sn);
  }
  if (corn) g.add(box(w, 0.1, 0.12, M.ceil, 0, h - 0.05, 0.06, 0.02), box(w, 0.06, 0.06, M.ceil, 0, h - 0.13, 0.03, 0.012));
  r.s.add(g);
  return g;
}

export function marco(r, x, z, ry, w, h, d, mat = M.maho, tope = true) {
  const g = group(x, 0, z, ry);
  for (const s of [-1, 1]) {
    g.add(box(0.05, h, d + 0.02, mat, s * (w / 2 - 0.02), h / 2, 0, 0.006));
    for (const k of [-1, 1]) g.add(box(0.13, h + 0.06, 0.05, mat, s * (w / 2 + 0.045), h / 2, k * (d / 2 + 0.02), 0.012));
  }
  g.add(box(w, 0.05, d + 0.02, mat, 0, h - 0.02, 0, 0.006), box(w, 0.02, d + 0.06, mat, 0, 0.004, 0, 0));
  for (const k of [-1, 1]) {
    g.add(box(w + 0.3, 0.15, 0.06, mat, 0, h + 0.07, k * (d / 2 + 0.025), 0.014));
    if (tope) g.add(box(w + 0.4, 0.045, 0.12, mat, 0, h + 0.165, k * (d / 2 + 0.05), 0.012));
  }
  r.s.add(g);
  const cs = Math.cos(ry), sn = Math.sin(ry), P = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs];
  for (const s of [-1, 1]) seg(...P(s * w / 2, -d / 2), ...P(s * w / 2, d / 2));
}

export function hoja(w, h, mat = M.maho, tirador = M.brass, cristal = false) {
  const p = new THREE.Group(), g = group(w / 2, 0, 0);
  p.add(g);
  const paneles = cristal ? [[0.24, 0.62]] : [[0.24, 0.62], [h / 2 + 0.28, h - 1.62]];
  if (cristal) {
    g.add(box(w, 0.95, 0.05, mat, 0, 0.475, 0, 0.006), box(0.12, h, 0.05, mat, -w / 2 + 0.06, h / 2, 0, 0.006), box(0.12, h, 0.05, mat, w / 2 - 0.06, h / 2, 0, 0.006), box(w, 0.12, 0.05, mat, 0, h - 0.06, 0, 0.006), box(0.03, h - 1, 0.04, mat, 0, h / 2 + 0.45, 0, 0.004));
    g.add(plane(w - 0.2, h - 1.05, M.pane, 0, h / 2 + 0.44, 0));
  } else g.add(box(w, h, 0.05, mat, 0, h / 2, 0, 0.006));
  for (const [y, k] of paneles) for (const s of [-1, 1]) g.add(box(w - 0.26, k, 0.016, mat, 0, y + k / 2, s * 0.03, 0.007), box(w - 0.4, k - 0.14, 0.016, mat, 0, y + k / 2, s * 0.038, 0.007));
  for (const s of [-1, 1]) {
    const t = sph(0.032, tirador, w / 2 - 0.08, 1.02, s * 0.075, 16), e = cyl(0.012, 0.012, 0.06, tirador, w / 2 - 0.08, 1.02, s * 0.045, 10);
    e.rotation.x = Math.PI / 2;
    g.add(t, e, box(0.05, 0.16, 0.008, tirador, w / 2 - 0.08, 1.0, s * 0.028, 0.003));
  }
  return p;
}

export function floor(r, mat, x, z, w, d, y = 0) {
  const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv;
  for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w + x, u.getY(i) * d + z);
  g.rotateX(-Math.PI / 2);
  const m = mesh(g, mat, x, y, z);
  m.castShadow = false;
  r.s.add(m);
  return m;
}
export function techo(r, mat, x, z, w, d, h, vigas = 0, viga = M.maho, along = 'z') {
  const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv;
  for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * d);
  g.rotateX(Math.PI / 2);
  const m = mesh(g, mat, x, h, z);
  m.castShadow = false;
  r.s.add(m);
  for (let i = 0; i < vigas; i++) {
    const k = ((i + 0.5) / vigas - 0.5);
    r.s.add(along === 'z' ? box(0.2, 0.2, d, viga, x + k * w, h - 0.09, z, 0.012) : box(w, 0.2, 0.2, viga, x, h - 0.09, z + k * d, 0.012));
  }
}

let aoM, blobM;
export function ao(r, x, z, ry, w, k = 0.6) {
  aoM ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x020203, opacity: 0.6, alphaMap: tex(canvas(8, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#222'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), { srgb: false }) });
  const g = group(x, 0, z, ry), b = plane(w, k, aoM, 0, 0.012, k / 2);
  b.rotation.x = -Math.PI / 2;
  b.receiveShadow = false;
  b.renderOrder = 1;
  const uv = b.geometry.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setY(i, 1 - uv.getY(i));
  g.add(b);
  r.s.add(g);
}
export function blobMesh(w, d) {
  blobM ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x020203, opacity: 0.7, alphaMap: tex(canvas(128, 128, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128); const g = c.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), { srgb: false }) });
  const m = plane(w * 1.45, d * 1.45, blobM, 0, 0.014, 0);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = false;
  m.renderOrder = 1;
  return m;
}
export function blob(r, x, z, w, d, y = 0) { const m = blobMesh(w, d); m.position.set(x, y + 0.014, z); r.s.add(m); }

export function freeze(r) {
  r.s.updateMatrixWorld(true);
  const by = new Map(), sp = [];
  r.s.traverse(o => {
    if (o.isSprite) sp.push(o);
    if (!o.isMesh) return;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join();
    by.has(k) ? by.get(k).push(o) : by.set(k, [o]);
  });
  const out = new THREE.Group();
  for (const L of by.values()) {
    const m = mergeGeometries(L.map(o => {
      let g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      if (g.index) g = g.toNonIndexed();
      for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
      if (!g.attributes.normal) g.computeVertexNormals();
      return g;
    }));
    const n = new THREE.Mesh(m, L[0].material);
    n.castShadow = L[0].castShadow;
    n.receiveShadow = L[0].receiveShadow;
    n.renderOrder = L[0].renderOrder;
    n.matrixAutoUpdate = false;
    out.add(n);
  }
  for (const q of sp) { const p = q.getWorldPosition(V()); out.attach(q); q.position.copy(p); }
  r.g.remove(r.s);
  r.s = out;
  r.g.add(out);
}

const RUIDO = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.25+n(p*4.3+7.)*.13+n(p*9.+1.)*.07;}';
export const CIELO = RUIDO + 'vec3 cielo(vec3 d,float t,float s){float e=max(d.y,0.),a=atan(d.x,-d.z);vec3 c=mix(vec3(.075,.11,.2),vec3(.012,.02,.055),smoothstep(0.,.55,e));vec2 g=vec2(a*46.,d.y*52.);vec2 i=floor(g);float r=h(i);float st=step(.93,r)*smoothstep(.5,.0,length(fract(g)-.5+vec2(h(i+3.)-.5,h(i+7.)-.5)*.6)*2.2)*(.6+.4*sin(t*1.5+r*90.));float cl=smoothstep(.45,.85,fb(vec2(a*2.2+t*.008,d.y*5.)));c+=vec3(.75,.85,1.)*st*smoothstep(.1,.35,e)*(1.-cl);c+=vec3(.05,.065,.1)*cl;vec3 L=normalize(vec3(.45,.42,-.79));float m=dot(d,L);c+=vec3(.95,.95,.86)*smoothstep(.9988,.9992,m)*1.6+vec3(.35,.42,.55)*pow(max(m,0.),180.)*.55;float mt=.16+.12*fb(vec2(a*2.6,1.))+.07*fb(vec2(a*9.,4.));float mm=smoothstep(mt+.004,mt-.004,d.y);vec3 mc=mix(vec3(.05,.075,.13),vec3(.24,.31,.44),smoothstep(.35,.75,fb(vec2(a*13.,d.y*17.)))*smoothstep(.02,.2,d.y));c=mix(c,mc,mm);return mix(c,c*.4+vec3(.95,.7,.42)*(.5+e),s);}';
const venMs = {};
export function ventana(r, x, y, z, ry, w, h, cort = M.velvet, o = {}) {
  const venM = venMs[o.sol ? 'sol' : 'n'] ||= new THREE.ShaderMaterial({
    uniforms: { t: U.t, s: o.sol ? U.sol : { value: 0 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'uniform float t,s;varying vec3 w;' + CIELO + 'void main(){vec3 d=normalize(w-cameraPosition);vec3 q=d;q.y+=.02;vec3 c=cielo(q,t,s);float a=atan(d.x,-d.z);if(d.y<.0)c=mix(vec3(.2,.27,.4),vec3(.09,.13,.22),smoothstep(-.02,-.5,d.y))*(.75+.5*fb(vec2(a*9.,1./(-d.y+.05))));for(int k=0;k<3;k++){float f=float(k)+1.;vec2 g=vec2(a*(16.+f*9.),d.y*(14.+f*8.)+t*(1.1-.22*f));g.x+=sin(t*.4+g.y*.5)*.3;vec2 i=floor(g);float v=h(i+f*17.);c+=vec3(.7,.8,.95)*step(.72,v)*smoothstep(.28,.05,length(fract(g)-.5+vec2(h(i+1.)-.5,h(i+2.)-.5)*.5))*.6;}gl_FragColor=vec4(c*1.5,1.);}'
  });
  const g = group(x, y, z, ry), v = plane(w, h, venM, 0, 0, -0.1);
  v.receiveShadow = false;
  g.add(v);
  for (const s of [-1, 1]) g.add(box(0.09, h + 0.18, 0.2, M.maho, s * (w / 2 + 0.03), 0, 0, 0.01), box(w + 0.24, 0.09, 0.2, M.maho, 0, s * (h / 2 + 0.03), 0, 0.01));
  const n = Math.max(2, Math.round(w / 0.55));
  for (let i = 1; i < n; i++) g.add(box(0.03, h, 0.05, M.maho, -w / 2 + i * w / n, 0, -0.05, 0.004));
  g.add(box(w, 0.03, 0.05, M.maho, 0, h * 0.18, -0.05, 0.004), box(w + 0.4, 0.05, 0.3, M.maho, 0, -h / 2 - 0.08, 0.08, 0.012));
  if (cort) for (const s of [-1, 1]) {
    const L = o.largo || y - 0.12 + h / 2, pts = [], G = new THREE.PlaneGeometry(0.5, L, 24, 6), p = G.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.5 + 0.5, k = 1 - Math.sin((p.getY(i) / L + 0.5) * Math.PI) * 0.12; p.setXYZ(i, p.getX(i) * k, p.getY(i), Math.sin(u * Math.PI * 7) * 0.045); }
    G.computeVertexNormals();
    g.add(mesh(G, cort, s * (w / 2 + 0.2), h / 2 + 0.16 - L / 2, 0.16));
  }
  if (cort) { const b = cyl(0.018, 0.018, w + 1.1, M.brass, 0, h / 2 + 0.19, 0.17, 10); b.rotation.z = Math.PI / 2; g.add(b, sph(0.035, M.brass, -w / 2 - 0.56, h / 2 + 0.19, 0.17, 12), sph(0.035, M.brass, w / 2 + 0.56, h / 2 + 0.19, 0.17, 12)); }
  r.s.add(g);
  return g;
}

export const BOMBILLA = { apagada: null, lista: [] };
export function bombillaMat(color = 0xffc27a, k = 4) { const m = new THREE.MeshStandardMaterial({ color: 0xf3e4c4, roughness: 0.3, emissive: color, emissiveIntensity: 0 }); BOMBILLA.lista.push({ m, k }); return m; }
export function aplique(r, x, y, z, ry, mat, halos) {
  const g = group(x, y, z, ry);
  g.add(box(0.1, 0.26, 0.025, M.brassD, 0, 0, 0.016, 0.01), tube([[0, -0.05, 0.03], [0, -0.09, 0.1], [0, 0.0, 0.16]], 0.011, M.brass, 12), cyl(0.035, 0.02, 0.03, M.brass, 0, 0.015, 0.16, 14), lathe([[0.045, 0], [0.075, 0.05], [0.07, 0.11], [0.1, 0.15]], mat, 0, 0.03, 0.16, 18));
  r.s.add(g);
  const h = halo(0xffb060, 0.8, 0.5);
  g.updateMatrixWorld(true);
  h.position.copy(g.localToWorld(V(0, 0.1, 0.2)));
  r.d.add(h);
  halos.push(h);
}
export function vela(r, x, y, z, k = 1) {
  const g = group(x, y, z);
  g.add(cyl(0.05, 0.055, 0.012, M.brassD, 0, 0.006, 0, 18), cyl(0.02, 0.021, 0.12 * k, M.wax, 0, 0.012 + 0.06 * k, 0, 12));
  const u = new THREE.Group();
  u.add(g);
  r.d.add(u);
  const f = sph(0.012, glow(0xffb850, 5), x, y + 0.035 + 0.12 * k, z, 10);
  f.scale.y = 2;
  f.castShadow = false;
  const h = halo(0xff9a3c, 0.5, 0.6, x, y + 0.04 + 0.12 * k, z);
  r.d.add(f, h);
  return { f, h, u };
}
