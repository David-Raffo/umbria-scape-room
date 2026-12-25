import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { V, clamp, lerp, rng, box, group } from './util.js';
import { buildMaterials } from './mats.js';
import { SALON } from './logic.js';
import { U, ROOMS, SEG, BOXES, LIGHTS, ZONES, zoneOf, freeze } from './level.js';
import { R, figura, caballo } from './muebles.js';
import { planta0 } from './planta0.js';
import { planta1 } from './planta1.js';
import { planta3 } from './planta3.js';
import { fotos, IMG, MINI } from './fotos.js';
import { cablear } from './puzles.js';
import { E, KEY, nuevo, pon, escribe, escribePrefs } from './estado.js';
import * as A from './audio.js';
import { TOUCH, TIPS, joy, eye, setupTouch, wide } from './touch.js';
import { pad, padTip, setupPad } from './pad.js';
import { PAPELES, PROLOGO, LUGAR, MOMENTOS, PENSAR, OBJETOS, FINAL, PISTAS, resumen } from './text.js';

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const S = () => E.S, prefs = E.prefs;
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07060a);
scene.fog = new THREE.FogExp2(0x120c10, 0.02);
const cam = new THREE.PerspectiveCamera(66, 1, 0.05, 160);
cam.rotation.order = 'YXZ';
scene.add(cam);

const tweens = [], hots = [], VW = {};
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const tw = (d, fn, e = ease) => new Promise(res => tweens.push({ t: 0, d, fn, e, res }));
const P = { x: 0, z: 3.4, y: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, bob: 0, st: 0 };
const keys = {}, cur = { p: V(), q: new THREE.Quaternion(), f: 66 };
let playing = false, view = null, busy = 0, ending = 0, comp, rpass, bloom, scale = 1, zone = 'L', temblor = 0, envs = {}, finCam = null;

const prog = async (p, s) => { $('#lv').setAttribute('y', 80 - p * 80); if (s) $('#lt').textContent = s; await new Promise(r => setTimeout(r, 0)); };
const save = () => { if (playing && !ending) S().pos = [P.x, P.z, P.yaw, P.pitch]; escribe(); };

const pool = [], spot = new THREE.SpotLight(0xffe2ba, 0, 13, 0.92, 0.95, 1.3), near = new THREE.PointLight(0xffdcb0, 0, 4, 1.4);
let hemi, dust;
function luces() {
  scene.add(hemi = new THREE.HemisphereLight(0x8a94b0, 0x4a3028, 0.4));
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffffff, 0, 7, 1.5); pool.push({ l, s: null, k: 0 }); scene.add(l); }
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0008;
  spot.shadow.normalBias = 0.03;
  spot.shadow.camera.near = 0.15;
  spot.shadow.camera.far = 13;
  scene.add(spot, spot.target, near);
}
const flick = (s, t) => s.fl ? 0.9 + 0.07 * Math.sin(t * 9 + s.p.x * 7) + 0.05 * Math.sin(t * 21 + s.p.z * 3) : 1;
const oscuro = () => !S().luz && (zone === 'L' || zone === 'S' || zone === 'K' || zone === 'C0');
function lampTick(dt, snap) {
  const vis = visible(zone), t = U.t.value, ojo = cam.position;
  const L = LIGHTS.filter(s => s.i > 0 && !s.off && vis.includes(s.z)).map(s => ({ s, d: s.p.distanceTo(ojo) - (s.z === zone ? 3 : 0) - s.i * 0.15 })).sort((a, b) => a.d - b.d).slice(0, pool.length).map(o => o.s);
  for (const p of pool) if (p.s && !L.includes(p.s)) { p.k = snap ? 0 : p.k - dt * 3; if (p.k <= 0) { p.k = 0; p.s = null; } }
  for (const s of L) if (!pool.some(p => p.s === s)) { const f = pool.find(p => !p.s); if (f) { f.s = s; f.k = 0; f.l.distance = s.dist; } }
  for (const p of pool) {
    if (p.s && L.includes(p.s)) p.k = Math.min(1, snap ? 1 : p.k + dt * 3);
    if (p.s) { p.l.position.copy(p.s.p); p.l.color.copy(p.s.c); }
    p.l.intensity = p.s ? p.s.i * 1.7 * p.k * flick(p.s, t) : 0;
  }
  const h = finCam ? 1.15 : zone === 'E' && !S().colO ? 0.75 : oscuro() ? 0.3 : 0.62;
  hemi.intensity += (h - hemi.intensity) * (snap ? 1 : Math.min(1, dt * 3));
}

const abierto = p => R.asc.find(a => a.piso === p)?.ab;
const cerrado = h => /^C\d$/.test(h.z) && h.z !== zone && !abierto(+h.z[1]);
function visible(z) {
  const s = S(), o = {
    L: ['L'], S: ['S', 'L'], K: ['K', 'S'], C0: ['C0', 'L'],
    G: ['G', 'C1'], H: ['H', 'G'], R: ['R', 'G'], D: ['D', 'G'], C1: ['C1', 'G'],
    T: ['T', 'C3', 'E'], C3: ['C3', 'T'], E: ['E', 'T'], X: ['X', 'E']
  }[z];
  if (z === 'L') { if (s.puertaS) o.push('S'); o.push('C0'); }
  if (z === 'S' && s.salO) o.push('K');
  if (z === 'C0' && s.puertaS) o.push('S');
  if (z === 'G' || z === 'C1') { if (s.puertaH) o.push('H'); if (s.blkO) o.push('R', 'D'); }
  if (z === 'E' && ending) o.push('X');
  return o;
}
let visKey = '';
function vis() {
  const v = visible(zone), k = v.join();
  if (k !== visKey) { visKey = k; for (const id in ROOMS) ROOMS[id].g.visible = v.includes(id); }
  const e = envs[zone] || envs.L;
  if (e && scene.environment !== e) scene.environment = e;
  scene.environmentIntensity = zone === 'E' && !S().colO ? 0.4 : oscuro() ? 0.3 : 0.7;
}

const Grade = { uniforms: { tDiffuse: { value: null }, t: U.t }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;uniform float t;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t)*43758.54);}void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c=mix(c,c*vec3(1.02,.95,1.04)+vec3(.010,.003,.008),(1.-l)*.55);c=mix(c,c*vec3(1.05,1.,.92),l*.6);vec2 d=(u-.5)*vec2(1.05,1.);c*=1.-smoothstep(.36,.9,length(d))*.5;c+=(h(gl_FragCoord.xy)-.5)*.016;gl_FragColor=vec4(c,1.);}' };
function setupPost() {
  const q = prefs.q, base = (TOUCH ? [1, 1.35, 1.8] : [0.8, 1, 1.5])[q], pr = Math.min(window.devicePixelRatio || 1, base) * (q === 0 ? 0.85 : 1) * scale, w = innerWidth, h = innerHeight;
  comp?.passes.forEach(p => p.dispose?.());
  comp?.dispose();
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  if (dust) dust.material.uniforms.h.value = h * pr;
  if (R.altoPx) R.altoPx.value = h * pr;
  comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(Math.max(2, w * pr), Math.max(2, h * pr), { type: THREE.HalfFloatType, samples: [0, 2, 4][q] }));
  comp.setPixelRatio(pr);
  comp.setSize(w, h);
  comp.addPass(rpass = new RenderPass(scene, cam));
  bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.38, 0.6, 1.0);
  const HP = bloom.materialHighPassFilter;
  HP.fragmentShader = HP.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/, 'vec4 texel = texture2D( tDiffuse, vUv ); if (!(dot(texel.rgb, vec3(1.0)) >= 0.0)) texel = vec4(0.0); texel = min(texel, vec4(30.0));');
  const ss = bloom.setSize.bind(bloom);
  bloom.setSize = (a, b) => ss(a / 2, b / 2);
  bloom.setSize(w * pr, h * pr);
  comp.addPass(bloom);
  comp.addPass(new OutputPass());
  comp.addPass(new ShaderPass(Grade));
  spot.castShadow = q === 2;
  $('#qual').textContent = 'Gráficos: ' + ['básicos', 'medios', 'altos'][q];
  $('#qual2').textContent = ['Básica', 'Media', 'Alta'][q];
}

function polvo() {
  const n = 200, p = new Float32Array(n * 3), r = rng(9);
  for (let i = 0; i < n; i++) p.set([r() * 8, r() * 4, r() * 8], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.t, h: { value: 700 }, o: { value: V() } }, vertexShader: 'uniform float t,h;uniform vec3 o;varying float a;void main(){vec3 p=position;float s=p.x*17.+p.z*31.;p+=vec3(sin(t*.11+s),t*.03+sin(t*.08+s*1.7)*.4,cos(t*.09+s*.7))*.3;p=mod(p-o,vec3(8.,4.,8.))+o-vec3(4.,1.7,4.);vec4 m=viewMatrix*vec4(p,1.);a=(.5+.5*sin(t*.5+s*3.))*smoothstep(.3,1.,-m.z)*smoothstep(4.,2.5,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=h*.0042/-m.z;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.9,.78,.62)*smoothstep(.5,.05,d)*a*.3,1.);}' }));
  dust.frustumCulled = false;
  dust.renderOrder = 10;
  scene.add(dust);
}

const envAt = { L: [0, 2.2, 2.6], S: [-10, 1.9, 0], K: [-10.8, 1.7, -6], G: [40, 1.9, -1.8], H: [32.6, 1.8, -1.4], R: [47, 1.8, 1.4], D: [40, 1.8, 5.6], T: [79, 1.9, 2.2], E: [90, 1.7, 0] };
function entornos() {
  const pm = new THREE.PMREMGenerator(renderer), rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(0.1, 60, rt);
  dust.visible = false;
  for (const id in envAt) {
    zone = id;
    cam.position.set(...envAt[id]);
    cam.updateMatrixWorld();
    scene.environment = null;
    visKey = '';
    const v = visible(id);
    for (const k in ROOMS) ROOMS[k].g.visible = v.includes(k);
    lampTick(1, true);
    lampTick(1, true);
    cc.position.copy(cam.position);
    cc.update(renderer, scene);
    envs[id] = pm.fromCubemap(rt.texture).texture;
  }
  Object.assign(envs, { C0: envs.L, C1: envs.G, C3: envs.T, X: envs.T });
  rt.dispose();
  pm.dispose();
  dust.visible = true;
  visKey = '';
}

const hot = (o, z, name, act, x = {}) => { const h = { o, z, name, act, ...x }; hots.push(h); return h; };
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
let mx = innerWidth / 2, my = innerHeight / 2;
function cast(cx, cy, lejos) {
  nd.set(cx, cy);
  ray.setFromCamera(nd, cam);
  let b = null;
  const v = visible(zone);
  for (const h of hots) {
    if (view ? h.v !== view : h.v || !v.includes(h.z)) continue;
    if (h.when && !h.when() || !view && cerrado(h)) continue;
    const i = ray.intersectObject(h.o, false)[0];
    if (!i || !view && i.distance > (lejos ? 12 : h.r || 2.7)) continue;
    if (!view && SEG.some(g => cruza(cam.position.x, cam.position.z, i.point.x, i.point.z, g))) continue;
    if (!b || (h.pri || 0) > (b.h.pri || 0) || (h.pri || 0) === (b.h.pri || 0) && i.distance < b.i.distance) b = { h, i };
  }
  return b;
}
const nombre = h => typeof h.name === 'function' ? h.name() : h.name;

let sayT;
function say(t, ms) {
  const e = $('#say');
  e.textContent = t;
  e.classList.toggle('on', !!t);
  clearTimeout(sayT);
  sayT = setTimeout(() => e.classList.remove('on'), Math.max(ms || 3200, t.length * 60));
}
const dichos = new Set(), dicho = k => dichos.has(k) || (dichos.add(k), false);

let drag = TOUCH, everLock = false, expect = false, unlockAt = 0;
const overlay = () => document.querySelector('.veil.on');
const locked = () => document.pointerLockElement === $('#gl');
function lock() {
  if (drag || pad.on || !playing || view || overlay() || ending) return;
  $('#cta').hidden = true;
  try { $('#gl').requestPointerLock()?.catch?.(lockFail); } catch { lockFail(); }
}
function lockFail() {
  if (locked() || pad.on) return;
  if (!everLock && performance.now() - unlockAt > 2500) { drag = true; $('#cta').hidden = true; say('Tu navegador no deja usar el ratón para mirar. Mantén pulsado el botón y arrastra.', 7000); hud(); }
  else if (playing && !view && !overlay() && !ending) $('#cta').hidden = false;
}
function free() { if (locked()) { expect = true; document.exitPointerLock(); } }
document.addEventListener('pointerlockerror', lockFail);
document.addEventListener('pointerlockchange', () => {
  if (locked()) { everLock = true; $('#cta').hidden = true; hud(); return; }
  unlockAt = performance.now();
  for (const k in keys) keys[k] = false;
  if (!expect && playing && !view && !overlay() && !ending) panel('set');
  expect = false;
  hud();
});

const recoVe = () => { $('#reco').hidden = !playing || view !== 'maqS' || S().salO || S().sal.join() === SALON.inicio.join(); };
function hud() {
  $('#back').hidden = !view || !VW[view];
  recoVe();
  document.body.classList.toggle('mira', !!view);
  const w = playing && !view && !ending;
  $('#ret').hidden = !w || drag && !pad.on;
  if (!w) $('#rl').classList.remove('on');
  $('#leg').hidden = !playing;
  document.body.style.cursor = '';
  tip(null);
}
function lupa(src) { const e = $('#lupa'); if (src) e.firstChild.src = src; e.classList.toggle('on', !!src); }

function zoom(id, p, l, f = 50, padre = null) { const m = new THREE.Matrix4().lookAt(V(...p), V(...l), V(0, 1, 0)); VW[id] = { p: V(...p), q: new THREE.Quaternion().setFromRotationMatrix(m), f, padre }; }
const suelta = () => J.bandejas.forEach(b => b.suelta());
function go(id, d = 0.85) {
  const v = VW[id], a = cur.p.clone(), q = cur.q.clone(), f = cur.f;
  suelta();
  view = id;
  busy++;
  free();
  hud();
  A.sfx('move');
  return tw(d, t => { cur.p.lerpVectors(a, v.p, t); cur.q.slerpQuaternions(q, v.q, t); cur.f = lerp(f, v.f, t); }).then(() => { busy--; });
}
const ojos = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch, P.yaw, 0, 'YXZ'));
function leave(todo) {
  if (!view || busy) return Promise.resolve();
  if (todo !== 1 && VW[view]?.padre) return go(VW[view].padre, 0.55);
  suelta();
  lupa(null);
  const a = cur.p.clone(), q = cur.q.clone(), f = cur.f, e = V(P.x, 1.62, P.z), eq = ojos();
  busy++;
  view = 'fuera';
  hud();
  A.sfx('move');
  lock();
  return tw(0.6, t => { cur.p.lerpVectors(a, e, t); cur.q.slerpQuaternions(q, eq, t); cur.f = lerp(f, 66, t); }).then(() => { busy--; view = null; hud(); save(); lock(); });
}

let alCerrar = null, sobre = null;
function open(id) { $$('.veil.on').forEach(e => e.classList.remove('on')); $('#' + id).classList.add('on'); free(); hud(); }
function close() {
  const o = overlay();
  if (!o) return;
  if (o.id === 'visor' && sobre) { o.classList.remove('on'); $('#' + sobre).classList.add('on'); sobre = null; return; }
  $$('.veil.on').forEach(e => e.classList.remove('on'));
  A.sfx('paper');
  hud();
  const f = alCerrar;
  alCerrar = null;
  if (f) f(); else if (!view) lock();
  const t = pienso;
  pienso = null;
  if (t && !f) setTimeout(() => { if (playing && !overlay() && !ending) say(t); }, 350);
}
function visor(src) { const o = overlay(); sobre = o?.id; o?.classList.remove('on'); $('#visor img').src = src; $('#visor').classList.add('on'); }
const raya = x => x.replace(/(\S)—/g, '$1\u2060—').replace(/—(\S)/g, '—\u2060$1');
const cuerpo = id => { const n = PAPELES[id]; return `<h3>${n.t}</h3><div class="tx">${n.img ? `<img class="fo" src="${IMG[id === 'piano' && S().piaO ? 'piano2' : n.img]}" alt="${n.t}">` : ''}${n.b.map(x => `<p>${raya(x)}</p>`).join('')}</div>`; };
const ata = e => e.querySelectorAll('.fo').forEach(i => i.onclick = ev => { ev.stopPropagation(); visor(i.src); });
let pienso = null;
function leido(id) { if (!S().leidos.includes(id)) { S().leidos.push(id); if (PENSAR[id]) pienso = PENSAR[id]; save(); } if (!S().papers.some(p => !S().leidos.includes(p))) $('#leg [data-open=inv]').classList.remove('new'); }
function apunta(id) { if (S().papers.includes(id)) return; S().papers.push(id); save(); $('#leg [data-open=inv]').classList.add('new'); }
function read(id, luego) {
  const sh = $('#note .sheet'), mas = () => sh.parentNode.classList.toggle('mas', sh.scrollHeight - sh.clientHeight - sh.scrollTop > 14);
  apunta(id);
  leido(id);
  isel = id;
  sh.innerHTML = cuerpo(id);
  ata(sh);
  sh.scrollTop = 0;
  sh.onscroll = mas;
  requestAnimationFrame(mas);
  setTimeout(mas, 80);
  $('#note').classList.toggle('imp', !!PAPELES[id].imp);
  A.sfx('paper');
  open('note');
  alCerrar = luego || null;
}
const TENGO = {
  herramientas: () => true, cabina: s => s.cab && !s.puestoC, contrapeso: s => s.con && !s.puestoP, agujas: s => s.ag && !s.puestaA,
  llave: s => s.llave && !s.tercera, cuarto: s => s.c17 && !s.puesta, cuna: s => s.cuna && !s.ladO
};
function tomar(id, t) { A.sfx('pick'); save(); $('#leg [data-open=inv]').classList.add('new'); isel = id; say(t, 5500); }

let isel = null, tabNow = 'set';
const ACTO = ['', 'Planta baja', 'Primera planta', 'Tercera planta'];
function cuaderno() {
  const g = $('#igrid'), p = $('#ipap'), s = S(), own = Object.keys(TENGO).filter(k => TENGO[k](s));
  g.innerHTML = p.innerHTML = '';
  if (!isel || !(own.includes(isel) || s.papers.includes(isel))) isel = s.papers.at(-1) || own[0];
  for (const k of own) { const b = document.createElement('button'); b.style.backgroundImage = `url(${MINI[k]})`; b.title = OBJETOS[k].n; b.setAttribute('aria-label', OBJETOS[k].n); b.className = isel === k ? 'on' : ''; b.onclick = () => { isel = k; A.sfx('click'); cuaderno(); }; g.append(b); }
  for (let i = own.length; i < (TOUCH ? 3 : 3); i++) g.append(document.createElement('div'));
  for (const a of [3, 2, 1]) {
    const L = s.papers.filter(k => PAPELES[k].a === a);
    if (!L.length) continue;
    const h = document.createElement('h5');
    h.textContent = ACTO[a];
    p.append(h);
    for (const k of L) { const b = document.createElement('button'); b.textContent = PAPELES[k].t; b.className = (isel === k ? 'on ' : '') + (s.leidos.includes(k) ? '' : 'sin'); b.onclick = () => { isel = k; A.sfx('paper'); cuaderno(); if (TOUCH && innerHeight > innerWidth) $('#idet').scrollIntoView({ behavior: 'smooth', block: 'start' }); }; p.append(b); }
  }
  const d = $('#idet');
  d.scrollTop = 0;
  if (OBJETOS[isel]) d.innerHTML = `<div class="im" style="background-image:url(${MINI[isel]})"></div><h3>${OBJETOS[isel].n}</h3><p>${OBJETOS[isel].d}</p>`;
  else { d.innerHTML = `<div class="pap${PAPELES[isel].imp ? ' imp' : ''}">${cuerpo(isel)}</div>`; ata(d); leido(isel); p.querySelector('.on')?.classList.remove('sin'); }
}
function panel(t) {
  tabNow = t;
  const first = !$('#panel').classList.contains('on');
  $$('.tab').forEach(e => { e.classList.toggle('on', e.id === 't' + t); e.hidden = e.id !== 't' + t; });
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  if (t === 'inv') { if (first && S().papers.includes('carta') && !S().tut.includes('inv')) isel = 'carta'; cuaderno(); learn('inv'); }
  if (t === 'hint') pistas();
  if (first) open('panel');
}

const HECHO = { vitrina: s => s.vitO, salon: s => s.salO, piano: s => s.piaO, fusibles: s => s.luz, cena: s => s.cenaO, ascensor: s => s.viaje, bloques: s => s.blkO, fotos: s => s.fotoO, timbres: s => s.timO, luz: s => s.panel, caja: s => s.cajaO, cristales: s => s.crO, silbatos: s => s.talk, reloj: s => s.relO, armario: s => s.cuna, columnas: s => s.colO, ladera: s => s.ladO };
function visto(id) { if (!S().vistos.includes(id)) { S().vistos.push(id); save(); } }
function pistas() {
  const e = $('#hl'), s = S(), L = PISTAS.filter(h => s.vistos.includes(h.id) && !HECHO[h.id](s));
  e.innerHTML = L.length ? '' : '<p class="nada">Aquí aparecen los mecanismos que hayas encontrado y no hayas resuelto. Ahora mismo no hay ninguno.</p>';
  for (const h of L) {
    const n = s.hints[h.id] || 0, d = document.createElement('div');
    d.className = 'th';
    d.innerHTML = `<h4>${h.t}</h4>` + h.h.slice(0, n).map(x => `<p>${typeof x === 'function' ? x() : x}</p>`).join('');
    if (n < 3) { const b = document.createElement('button'); b.textContent = ['Un empujón', 'Una ayuda clara', 'La solución'][n]; b.onclick = () => { s.hints[h.id] = n + 1; save(); A.sfx('paper'); pistas(); }; d.append(b); }
    e.append(d);
  }
}

const MOUSE = '<svg viewBox="0 0 30 42"><rect x="2" y="2" width="26" height="38" rx="13"/>', LC = MOUSE + '<path class="f" d="M4 17V15A11 11 0 0 1 14 4v13z"/><path d="M15 2v16M2 18h26"/></svg>', RC = MOUSE + '<path class="f" d="M26 17V15A11 11 0 0 0 16 4v13z"/><path d="M15 2v16M2 18h26"/></svg>', MV = MOUSE + '<path d="M15 9v7"/></svg>', kb = k => `<kbd>${k}</kbd>`;
const tu = { yaw: 0, d: 0, sp: 0, z: 0, c: 0, cur: null, gap: 1.2 };
const TUT = [
  { id: 'look', on: () => !view, h: MV + '<span>Mueve el ratón para mirar</span>', p: () => tu.yaw / 2.2 },
  { id: 'walk', on: () => !view, h: '<span class="k"><i style="visibility:hidden;position:static"></i><kbd>W</kbd><i style="visibility:hidden;position:static"></i><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>Camina. Con <kbd>Mayús</kbd> vas más rápido</span>', p: () => tu.d / 2 },
  { id: 'inv', on: () => !view, h: kb('F') + '<span>Abre el cuaderno y lee la carta del encargo</span>', p: () => 0 },
  { id: 'use', on: () => !view && prefs.marks > 0, h: LC + '<span>Acércate a algo, apunta con el punto del centro y haz clic</span>', p: () => S().papers.length > 1 || S().vistos.length ? 1 : 0 },
  { id: 'spot', on: () => !view && prefs.marks > 0, h: kb('Espacio') + '<span>Mantén pulsado para ver lo que se puede usar</span>', p: () => tu.sp / 0.7 },
  { id: 'zoom', on: () => view && VW[view], h: LC + '<span>Haz clic en las piezas</span>' + RC + '<span>o ' + kb('Q') + ' para alejarte</span>', p: () => tu.z / 9 },
  { id: 'coge', on: () => ['fus', 'cena', 'blk', 'fotos'].includes(view), h: LC + '<span>Haz clic en una pieza para cogerla y luego en el sitio donde quieres ponerla</span>', p: () => tu.c / 7 }
];
function learn(id) { if (S().tut.includes(id)) return; S().tut.push(id); save(); if (tu.cur === id) { tu.gap = 0.7; tu.cur = null; $('#tut').classList.remove('on'); } }
function tutor(dt) {
  if (overlay() || busy || ending) { if (tu.cur) { $('#tut').classList.remove('on'); tu.cur = null; tu.gap = 0.25; } return; }
  if (view && VW[view]) { if (S().tut.includes('zoom')) tu.c += dt; else tu.z += dt; }
  if (keys.Space || eye.t > 0) tu.sp += dt;
  tu.gap -= dt;
  const q = TUT.find(t => !S().tut.includes(t.id) && t.on()), e = $('#tut');
  if (!q) { if (tu.cur) { e.classList.remove('on'); tu.cur = null; } return; }
  if (q.p() >= 1) return learn(q.id);
  if (tu.cur !== q.id) {
    if (tu.cur) { e.classList.remove('on'); tu.cur = null; tu.gap = 0.3; }
    if (tu.gap > 0) return;
    tu.cur = q.id;
    e.innerHTML = (pad.on ? padTip(q.id) : TOUCH ? TIPS[q.id] : q.h) + '<i class="b"></i>';
    e.classList.add('on');
  }
  e.querySelector('.b').style.width = Math.min(100, q.p() * 100) + '%';
}

const mkE = [], mp = V(), mq = V();
const cruza = (ax, az, bx, bz, g) => { const d = (bx - ax) * (g.bz - g.az) - (bz - az) * (g.bx - g.ax); if (Math.abs(d) < 1e-6) return false; const t = ((g.ax - ax) * (g.bz - g.az) - (g.az - az) * (g.bx - g.ax)) / d, u = ((g.ax - ax) * (bz - az) - (g.az - az) * (bx - ax)) / d; return t > 0.02 && t < 0.94 && u > 0 && u < 1; };
function marcas() {
  const all = (!!keys.Space || eye.t > 0) && !overlay() && prefs.marks > 0, show = playing && !busy && !ending && !overlay() && (all || prefs.marks === 2 && !view);
  let n = 0;
  if (show) for (const h of hots) {
    if (h.nm || (view ? h.v !== view : h.v || h.z !== zone) || h.when && !h.when() || !view && cerrado(h)) continue;
    h.o.getWorldPosition(mp);
    mq.copy(mp);
    const d = mq.distanceTo(cam.position);
    if (!view) {
      if (d > (all ? 14 : Math.min(3.1, (h.r || 2.7) + 0.4))) continue;
      if (!all && hov && hov.h === h) continue;
      if (SEG.some(g => cruza(cam.position.x, cam.position.z, mp.x, mp.z, g))) continue;
    }
    mq.project(cam);
    if (mq.z > 1 || Math.abs(mq.x) > 1 || Math.abs(mq.y) > 1) continue;
    if (n >= 24) break;
    let e = mkE[n];
    if (!e) { e = document.createElement('div'); e.append(document.createElement('span')); $('#mk').append(e); mkE.push(e); }
    const t = nombre(h), tx = view && h.ax ? '' : t;
    if (e.n !== tx) { e.n = tx; e.firstChild.textContent = tx; e.firstChild.style.display = tx ? '' : 'none'; }
    if (e.a !== all) { e.a = all; e.className = all ? 'all' : ''; }
    e.style.transform = `translate(${((mq.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - mq.y) / 2 * innerHeight).toFixed(1)}px)`;
    e.style.opacity = all ? 1 : clamp((3.3 - d) / 0.8) * 0.85;
    n++;
  }
  for (let i = n; i < mkE.length; i++) if (mkE[i].style.opacity !== '0') mkE[i].style.opacity = 0;
}

function giraRueda(w, i, dir) {
  const s = w.userData.spin.rotation, a = s.x, n = Math.PI * 2;
  let d = (w.userData.angle(i) - a) % n;
  if (dir > 0) d = (d + n) % n; else if (dir < 0) d = -((n - d % n) % n);
  const k = w.userData.turn = (w.userData.turn || 0) + 1;
  return tw(0.24, t => { if (w.userData.turn === k) s.x = a + d * t; });
}

const J = {
  hot, hots, zoom, go, leave, say, tw, wait, sfx: A.sfx, nota: A.nota, silba: A.silba, read, save, visto, giraRueda, dicho, lupa, recoVe, bandejas: [],
  busy: n => { if (n) busy += n; return busy; }, nuevo: id => apunta(id), tomar, cuaderno: () => { if (overlay()) cuaderno(); }, vis: () => { visKey = ''; vis(); }, mira() { },
  piso: () => P.x < 20 ? 0 : P.x < 60 ? 1 : 3,
  mueve(dx, dz) { P.x += dx; P.z += dz; cur.p.x += dx; cur.p.z += dz; const v = view?.replace(/\d$/, '') + J.piso(); if (VW[v]) view = v; zone = zoneOf(P.x, P.z) || zone; visKey = ''; vis(); lampTick(1, true); lampTick(1, true); },
  tiembla: s => { temblor = s; },
  async fundido(d, k, color) { const f = $('#flash'); if (color) f.style.background = color; const a = +f.style.opacity || 0; await tw(d, t => { f.style.opacity = lerp(a, k, t); }); },
  decide() { open('elige'); }
};

function gente(op) {
  const g = new THREE.Group();
  if (op === 'hoy') {
    const m = figura({ h: 1.76, ropa: 0x3a332e, pelo: 0xb4aca4 }); m.position.set(1.55, 0, -1.2); m.rotation.y = -0.95; g.add(m);
    for (const s of [-1, 1]) { const n = box(0.16, 0.02, 0.13, new THREE.MeshStandardMaterial({ color: 0xe8eef6, roughness: 1 }), 0, 1.4, 0, 0.01); n.position.set(1.55 + s * 0.1, 1.41, -1.2 + s * 0.09); n.rotation.y = -0.95; g.add(n); }
    const e = R.elisa.clone(true); e.position.set(0.35, 0, -2.0); e.rotation.y = 0.95; g.add(e);
  } else {
    const L = [[{ h: 1.6, falda: true, ropa: 0x4a2a34, pelo: 0xeae6e0 }, 2.35, 0.25, -1.25], [{ ropa: 0x5a1a24, pelo: 0x3a2a20 }, 4.3, 1.3, -1.6], [{ ropa: 0x2f3b4c, pelo: 0x5a4030 }, -2.6, -2.2, 0.6], [{ falda: true, ropa: 0x7a4a2a, pelo: 0x2a1810, h: 1.65 }, -1.9, -2.7, -0.7], [{ falda: true, ropa: 0x2f5a50, pelo: 0x8a6a3a, h: 1.6 }, -3.2, 1.0, 1.2], [{ ropa: 0x44403c, pelo: 0x1c1410 }, 2.6, -3.1, 0.3], [{ falda: true, ropa: 0x8a8478, pelo: 0x3a2014, h: 1.2 }, 1.2, -2.6, 2.4], [{ ropa: 0x35404a, pelo: 0x4a3426, h: 1.78 }, -2.2, 3.4, 2.6]];
    for (const [o, x, z, a] of L) { const f = figura(o); f.position.set(x, 0, z); f.rotation.y = a; g.add(f); }
  }
  return g;
}
async function finale(op) {
  if (ending) return;
  const previo = JSON.stringify(S());
  ending = 1;
  busy++;
  $('#elige').classList.remove('on');
  free();
  hud();
  $('#hud').classList.remove('on');
  A.finaleMusic();
  R.elisa.visible = op === 'hoy';
  visKey = '';
  vis();
  view = 'fin';
  const a = cur.p.clone(), q = cur.q.clone(), m = new THREE.Matrix4().lookAt(V(96.9, 1.5, 0), V(101, 1.3, 0), V(0, 1, 0)), qf = new THREE.Quaternion().setFromRotationMatrix(m);
  await tw(1.8, t => { cur.p.lerpVectors(a, V(96.9, 1.5, 0), t); cur.q.slerpQuaternions(q, qf, t); });
  A.sfx('creak');
  R.vacio.visible = R.rendija.visible = false;
  if (op === 'aquella') { A.sfx('epoca'); J.fundido(2.6, 1, '#fff4dc'); }
  await tw(2.4, t => { R.p17.rotation.y = Math.PI / 2 + t * 1.75; cur.p.x = 96.9 + t * 0.7; });
  await wait(op === 'hoy' ? 2600 : 900);
  await J.fundido(1.4, 1, op === 'hoy' ? '#0d0607' : '#fff4dc');
  const g = gente(op);
  scene.add(g);
  P.x = 0; P.z = 2; zone = 'L'; S().luz = true; R.vit.visible = false;
  if (op === 'aquella') U.sol.value = 0;
  finCam = { t: 0, op };
  visKey = '';
  vis();
  lampTick(1, true);
  lampTick(1, true);
  await wait(300);
  await J.fundido(2.2, 0);
  await wait(1600);
  const e = $('#fin'), s = JSON.parse(previo), mm = Math.max(1, Math.round(s.t / 60)), nh = Object.values(s.hints).reduce((x, y) => x + y, 0);
  e.classList.add('claro');
  e.innerHTML = FINAL[op].map(p => `<p>${raya(p)}</p>`).join('') + `<h2>Umbría</h2><p>Has tardado ${mm} ${mm === 1 ? 'minuto' : 'minutos'}, ${nh ? `con ${nh} ${nh === 1 ? 'pista' : 'pistas'}` : 'sin pedir ni una pista'}.</p><p class="fila"><button class="main" id="again">Volver a empezar</button><button class="pill" id="otro">Volver a la puerta</button></p>`;
  e.querySelector('h2').style.cssText = 'opacity:0;transition:opacity 2s';
  e.classList.add('on');
  s.fin = op;
  E.S = s;
  escribe();
  for (const c of e.children) { c.style.opacity = 1; c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await wait(c.tagName === 'P' ? clamp(c.textContent.length * 36, 1800, 9000) : 1200); }
  $('#again').onclick = reset;
  $('#otro').onclick = () => location.reload();
  busy--;
}
function reset() { playing = false; try { localStorage.removeItem(KEY); } catch { } location.reload(); }

let lugT = 0;
function lugar(dt) {
  const m = S().vis.includes(zone) || !LUGAR[zone] ? MOMENTOS.find(k => k.z === zone && !S().vis.includes(k.id) && k.on(S())) : null, l = m ? m.t : LUGAR[zone], id = m ? m.id : zone;
  if (!l || S().vis.includes(id) || view || busy || overlay() || ending || $('#say').classList.contains('on')) { lugT = 0; return; }
  if ((lugT += dt) < (m ? 1.6 : 0.6)) return;
  S().vis.push(id);
  save();
  say(l);
}
function prologo() {
  const e = $('#pro'), t = $('#protxt');
  A.initAudio(); A.setSound(prefs.mute ? 0 : prefs.vol); A.startMusic(); A.sea(0.3);
  t.innerHTML = PROLOGO.map((p, i) => `<p style="transition-delay:${calma ? 0 : 0.3 + i * 1.5}s">${p}</p>`).join('');
  e.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on')));
  setTimeout(() => t.classList.add('on'), 60);
  e.onclick = ev => { if (!ev.target.closest('button')) t.classList.add('ya'); };
  $('#go').onclick = () => { e.classList.remove('on'); begin(false); };
}
function sigue() {
  $('#restxt').innerHTML = resumen({ ...nuevo(), ...E.guardado }).map(p => `<p>${p}</p>`).join('');
  $('#res').classList.add('on');
  $('#seguir').onclick = () => { $('#res').classList.remove('on'); begin(true); };
}
function begin(c) {
  if (playing) return;
  pon(c && E.guardado ? { ...nuevo(), ...E.guardado } : nuevo());
  J.sync();
  [P.x, P.z, P.yaw, P.pitch] = S().pos;
  if (!zoneOf(P.x, P.z)) [P.x, P.z] = [0, 3.4];
  const a = R.asc.find(o => o.piso === J.piso());
  if (S().viaje && a && !a.ab) J.puertas(a.piso, 1, 1);
  playing = true;
  A.initAudio(); A.setSound(prefs.mute ? 0 : prefs.vol); A.startMusic(); A.sea(0.12);
  $('#menu').classList.add('out');
  $('#hud').classList.add('on');
  view = null;
  cur.f = 66;
  zone = zoneOf(P.x, P.z);
  visKey = '';
  lampTick(1, true); lampTick(1, true);
  hud();
  lock();
  save();
}

function move(dt) {
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (joy.on) { f = -joy.y; s = joy.x; }
  if (view || overlay() || busy || !$('#cta').hidden) f = s = 0;
  const n = Math.hypot(f, s) || 1, sp = joy.on ? n > 0.94 ? 4.3 : 3 : keys.ShiftLeft || keys.ShiftRight ? 4.8 : 3, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), tn = joy.on ? 1 : n, k = 1 - Math.exp(-dt * 11);
  P.vx += ((-sn * f + cs * s) / tn * sp - P.vx) * k;
  P.vz += ((-cs * f - sn * s) / tn * sp - P.vz) * k;
  const steps = Math.max(1, Math.ceil(Math.hypot(P.vx, P.vz) * dt / 0.12)), ox = P.x, oz = P.z;
  for (let i = 0; i < steps; i++) { P.x += P.vx * dt / steps; P.z += P.vz * dt / steps; choca(); }
  const d = Math.hypot(P.x - ox, P.z - oz);
  P.bob += d; P.st += d; tu.d += d;
  if (P.st > 1.3) { P.st = 0; A.sfx('step'); }
}
const RAD = 0.27;
function choca() {
  for (let it = 0; it < 3; it++) {
    for (const g of SEG) {
      if (Math.abs(g.ax - P.x) > 16 && Math.abs(g.bx - P.x) > 16) continue;
      const dx = g.bx - g.ax, dz = g.bz - g.az, t = clamp(((P.x - g.ax) * dx + (P.z - g.az) * dz) / (dx * dx + dz * dz)), qx = P.x - g.ax - dx * t, qz = P.z - g.az - dz * t, d2 = qx * qx + qz * qz;
      if (d2 < RAD * RAD && d2 > 1e-9) { const d = Math.sqrt(d2), m = (RAD - d) / d; P.x += qx * m; P.z += qz * m; }
    }
    for (const b of BOXES) {
      if (!b.on) continue;
      const cx = clamp(P.x, b.x0, b.x1), cz = clamp(P.z, b.z0, b.z1), qx = P.x - cx, qz = P.z - cz, d2 = qx * qx + qz * qz;
      if (d2 >= RAD * RAD) continue;
      if (d2 > 1e-9) { const d = Math.sqrt(d2), m = (RAD - d) / d; P.x += qx * m; P.z += qz * m; }
      else { const l = P.x - b.x0, r = b.x1 - P.x, u = P.z - b.z0, w = b.z1 - P.z, m = Math.min(l, r, u, w); if (m === l) P.x = b.x0 - RAD; else if (m === r) P.x = b.x1 + RAD; else if (m === u) P.z = b.z0 - RAD; else P.z = b.z1 + RAD; }
    }
  }
}

const tmp = V(), par = { x: 0, y: 0 };
let hov = null, tk = 0;
function tick(dt) {
  U.t.value += dt;
  const t = U.t.value;
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; if (!w) continue; w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(w.e(k)); if (k === 1) { tweens.splice(tweens.indexOf(w), 1); w.res(); } }
  if (playing && !overlay() && !ending) S().t += dt;
  if (playing && !ending) move(dt);
  if (finCam) { finCam.t += dt; const a = finCam.op === 'hoy' ? 0.45 + finCam.t * 0.006 : 1.0 + finCam.t * 0.006, r = finCam.op === 'hoy' ? 4.2 : 4.8, c = finCam.op === 'hoy' ? V(0.9, 1.1, -1.6) : V(1.2, 1.15, -0.6); cam.position.set(c.x - Math.sin(a) * r, 1.75, c.z + Math.cos(a) * r); cam.lookAt(c.x - 0.6, c.y + 0.1, c.z); cur.f = 52; }
  else if (!playing) { cam.position.set(-2.35 + Math.sin(t * 0.1) * 0.12, 1.68, 3.05); cam.rotation.set(-0.12, -0.72 + Math.sin(t * 0.08) * 0.03, 0); cur.f = 58; zone = 'L'; }
  else if (view) {
    par.x += ((mx / innerWidth - 0.5) * 2 - par.x) * Math.min(1, dt * 4);
    par.y += ((my / innerHeight - 0.5) * 2 - par.y) * Math.min(1, dt * 4);
    if (TOUCH || pad.on) par.x = par.y = 0;
    const k = VW[view] ? 1 : 0;
    cam.position.copy(cur.p); cam.quaternion.copy(cur.q);
    cam.rotateY(-par.x * 0.03 * k); cam.rotateX(-par.y * 0.022 * k);
  } else {
    const b = calma ? 0 : Math.min(1, Math.hypot(P.vx, P.vz) / 2.7);
    cam.position.set(P.x, 1.62 + Math.sin(P.bob * 5) * 0.02 * b, P.z);
    cam.rotation.set(P.pitch, P.yaw, 0);
    cur.p.copy(cam.position); cur.q.copy(cam.quaternion); cur.f = 66;
  }
  if (temblor > 0) { temblor -= dt; if (!calma) { const k = Math.min(1, temblor) * 0.012; cam.position.x += Math.sin(t * 61) * k; cam.position.y += Math.sin(t * 73) * k; } }
  cam.fov = view && cam.aspect < 1.7 ? Math.min(112, 2 * Math.atan(Math.tan(cur.f * Math.PI / 360) * 1.7 / cam.aspect) * 180 / Math.PI) : cam.aspect < 1.2 ? Math.min(88, cur.f * 1.25) : cur.f;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  if (playing && !ending) zone = zoneOf(P.x, P.z) || zone;
  vis();
  const k = 1 - Math.exp(-dt * 6), I = !playing ? 5 : view ? oscuro() ? 3.2 : 0.8 : oscuro() ? 11 : zone === 'E' ? 11 : 4.2;
  tmp.set(view ? 0.42 : 0.18, view ? 0.5 : 0.12, 0).applyQuaternion(cam.quaternion).add(cam.position);
  spot.position.copy(tmp);
  cam.getWorldDirection(spot.target.position).multiplyScalar(4).add(cam.position);
  spot.target.updateMatrixWorld();
  near.position.copy(tmp);
  spot.intensity += ((ending ? 0 : I) - spot.intensity) * k;
  near.intensity += ((ending ? 0 : view ? 0.25 : oscuro() ? 1 : 0.5) - near.intensity) * k;
  lampTick(dt);
  dust.material.uniforms.o.value.copy(cam.position);
  dust.visible = zone !== 'E';
  if (playing) { lugar(dt); eye.t = Math.max(0, eye.t - dt); marcas(); tutor(dt); }
  if (playing && !view && (!drag || pad.on) && ++tk % 2 === 0) {
    const c = !overlay() && !busy ? pad.on ? apunta2() : cast(0, 0) : null;
    hov = c;
    $('#ret').classList.toggle('on', !!c && prefs.marks > 0);
    const r = $('#rl');
    if (c) r.textContent = nombre(c.h);
    r.classList.toggle('on', !!c && prefs.marks > 0);
  }
  A.sea(zone === 'E' && playing && !S().colO && S().ep === 0 ? 0.55 : playing ? 0.12 : 0.2);
}
function apunta2() { let c = cast(0, 0); for (const r of [0.05, 0.1]) for (let k = 0; k < 8 && !c; k++) c = cast(Math.cos(k * Math.PI / 4) * r / cam.aspect, Math.sin(k * Math.PI / 4) * r); return c; }

let poll = null, last = 0, acc = [], cool = 0, nf = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000 || 0.016, dt = Math.min(0.05, raw);
  last = now;
  poll?.(dt);
  if (overlay() && playing && !ending && ++nf % 3) return;
  tick(dt);
  comp.render(dt);
  if (!playing || raw > 1.5 || document.visibilityState !== 'visible' || overlay()) return;
  cool -= raw;
  if (cool > 0) return;
  acc.push(raw);
  if (acc.length < 70 && !(acc.length >= 8 && acc.reduce((a, b) => a + b, 0) > 2.5)) return;
  const m = acc.sort((a, b) => a - b)[acc.length >> 1];
  acc = [];
  if (m <= (TOUCH ? 0.027 : 0.0195)) return;
  if (scale > 0.62) scale = Math.max(0.6, scale * 0.84); else if (prefs.q > 0) { prefs.q--; scale = 0.85; } else if (scale > 0.45) scale *= 0.85; else return;
  setupPost();
  cool = 1.2;
}

const tipE = $('#tip');
function tip(t) { if (t) tipE.textContent = t; tipE.style.opacity = t ? 1 : 0; }
function ui() {
  const cv = $('#gl');
  let dn = null;
  addEventListener('mousemove', e => {
    if (locked()) {
      const s = 0.0021 * prefs.sens;
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400 || view || ending) return;
      P.yaw -= e.movementX * s; tu.yaw += Math.abs(e.movementX * s); P.pitch = clamp(P.pitch - e.movementY * s, -1.45, 1.45);
      return;
    }
    mx = e.clientX; my = e.clientY;
    if (dn && drag && !view) { const s = 0.0042 * prefs.sens, dx = e.clientX - dn.x, dy = e.clientY - dn.y; P.yaw += dx * s; tu.yaw += Math.abs(dx) * 0.0042; P.pitch = clamp(P.pitch + dy * s, -1.45, 1.45); dn.m += Math.abs(dx) + Math.abs(dy); dn.x = e.clientX; dn.y = e.clientY; }
    tipE.style.transform = `translate(${Math.min(mx + 18, innerWidth - tipE.offsetWidth - 8)}px,${Math.max(4, my - 34)}px)`;
    if (e.target === cv && playing && !busy && (view || drag)) { const c = cast(mx / innerWidth * 2 - 1, 1 - my / innerHeight * 2); tip(c ? nombre(c.h) : null); document.body.style.cursor = c ? 'pointer' : ''; } else tip(null);
  });
  cv.addEventListener('mousedown', e => { if (e.button === 0) dn = { x: e.clientX, y: e.clientY, m: 0 }; });
  addEventListener('mouseup', () => setTimeout(() => dn = null));
  cv.addEventListener('click', e => {
    if (!playing || ending || busy) return;
    if (!view && !drag && !locked()) return lock();
    if (drag && dn && dn.m > 6) return;
    const c = view || drag ? cast(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2) : cast(0, 0);
    if (c) { c.h.act(c.i); tip(null); } else if (view) suelta();
  });
  addEventListener('contextmenu', e => { e.preventDefault(); if (overlay()) close(); else if (playing) leave(); });
  $('#back').onclick = () => leave();
  $('#reco').onclick = () => J.recoloca();
  $('#cta').onclick = () => { $('#cta').hidden = true; lock(); };
  addEventListener('keydown', e => {
    if (!playing || ending || e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code, o = overlay(), P2 = $('#panel').classList.contains('on');
    if (/^(Arrow|Space|Tab)/.test(c) && e.target.type !== 'range') e.preventDefault();
    if (e.repeat) return;
    if (c === 'KeyR' && view === 'maqS' && !overlay()) { J.recoloca(); return; }
    if (c === 'KeyM') { prefs.mute = !prefs.mute; vol(); return; }
    if (c === 'Escape') { if (performance.now() - unlockAt < 300) return; if (o) close(); else if (!busy) panel('set'); return; }
    if (c === 'KeyF' || c === 'KeyI' || c === 'KeyH') { const t = c === 'KeyH' ? 'hint' : 'inv'; if (P2 && tabNow === t) close(); else if (!busy && !(o && o.id !== 'panel' && o.id !== 'note')) { alCerrar = null; panel(t); } return; }
    if (o) { if ((c === 'KeyE' || c === 'Enter') && !P2 && o.id !== 'elige') close(); return; }
    keys[c] = true;
    if (busy) return;
    if (view) { if (/^Key[QWASD]$/.test(c)) leave(); return; }
    if (c === 'KeyE') { const q = cast(0, 0); q && q.h.act(q.i); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  $$('[data-close]').forEach(b => b.onclick = close);
  $$('.veil').forEach(v => v.addEventListener('click', e => { if (e.target === v || v.id === 'visor' && e.target.tagName === 'IMG') close(); }));
  $$('[data-open]').forEach(b => b.onclick = () => { if (!busy) panel(b.dataset.open); });
  $$('[data-tab]').forEach(b => b.onclick = () => { A.sfx('click'); panel(b.dataset.tab); });
  $('#eHoy').onclick = () => finale('hoy');
  $('#eAyer').onclick = () => finale('aquella');
  const vol = () => { A.setSound(prefs.mute ? 0 : prefs.vol); $('#vol').value = prefs.mute ? 0 : prefs.vol * 100; escribePrefs(); };
  $('#vol').value = prefs.mute ? 0 : prefs.vol * 100;
  $('#vol').oninput = e => { prefs.vol = e.target.value / 100; prefs.mute = false; vol(); };
  $('#sens').value = prefs.sens * 100;
  $('#sens').oninput = e => { prefs.sens = e.target.value / 100; escribePrefs(); };
  const mk = () => { $('#marks').textContent = ['Nunca', 'Solo si lo pido', 'Siempre'][prefs.marks]; $('#mexp').textContent = ['Sin puntos, sin nombres y sin ayuda. Más difícil.', TOUCH ? 'Se ve al tocar el ojo.' : 'Se ve al mantener Espacio.', 'Lo que tienes cerca lleva un punto.'][prefs.marks]; };
  mk();
  $('#marks').onclick = () => { prefs.marks = (prefs.marks + 2) % 3; mk(); escribePrefs(); };
  const nofs = () => { $('#bFull').textContent = 'No disponible'; };
  if (!document.fullscreenEnabled) nofs();
  document.addEventListener('fullscreenchange', () => { const f = !!document.fullscreenElement; $('#bFull').textContent = f ? 'Desactivar' : 'Activar'; if (f) navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => { }); });
  $('#bFull').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()?.catch(nofs); } catch { nofs(); } };
  const q = () => { prefs.q = (prefs.q + 2) % 3; scale = 1; cool = 1; escribePrefs(); setupPost(); };
  $('#qual').onclick = $('#qual2').onclick = q;
  let seguro = false;
  $('#reset').onclick = e => { if (!seguro) { seguro = true; e.target.textContent = '¿Seguro? Se borra todo'; return; } reset(); };
  if (E.guardado && E.guardado.t > 5) { $('#cont').hidden = false; const s = $('#start'); s.className = 'alt'; s.textContent = 'Empezar de cero'; }
  $('#cont').onclick = () => { if (TOUCH) wide(); sigue(); };
  $('#start').onclick = () => { if (TOUCH) wide(); prologo(); };
  poll = setupPad({
    playing: () => playing, ending: () => ending, busy: () => busy, view: () => view, tab: () => tabNow, sfx: A.sfx, panel, close, leave, recoloca: () => J.recoloca(),
    mode(v) { if (v) { free(); $('#cta').hidden = true; } else { hov = null; $('#ret').classList.remove('on'); $('#rl').classList.remove('on'); } if (tu.cur) { $('#tut').classList.remove('on'); tu.cur = null; tu.gap = 0.2; } for (const e of mkE) e.a = null; hud(); if (playing) A.initAudio(); },
    wake() { if (playing || $('#pro').classList.contains('on')) A.initAudio(); },
    found() { if (playing && !ending) say('Mando conectado.', 2400); else $('#menu .how').textContent = 'Mando conectado. Pulsa cualquier botón.'; },
    gone() { if (playing && !ending && !overlay()) panel('set'); },
    look(x, y, dt) { const s = 2.7 * prefs.sens * (hov ? 0.6 : 1) * dt; P.yaw -= x * s; P.pitch = clamp(P.pitch - y * s * 0.75, -1.45, 1.45); tu.yaw += Math.abs(x * s); },
    aim() { const c = apunta2(); if (c) c.h.act(c.i); return !!c; },
    items() { const o = []; cam.updateMatrixWorld(); for (const h of hots) { if (h.v !== view || h.when && !h.when()) continue; h.o.getWorldPosition(mq).project(cam); if (Math.abs(mq.x) > 1.02 || Math.abs(mq.y) > 1.02) continue; o.push({ h, name: nombre(h), x: (mq.x + 1) / 2 * innerWidth, y: (1 - mq.y) / 2 * innerHeight }); } return o; },
    use(h) { h.act({ point: h.o.getWorldPosition(V()) }); }
  });
  if (TOUCH) {
    const at = (x, y, far) => cast(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, far), reach = (x, y) => { let c = at(x, y); for (const q of view ? [12, 22] : [16, 32]) for (let k = 0; k < 8 && !c; k++) c = at(x + Math.cos(k * Math.PI / 4) * q, y + Math.sin(k * Math.PI / 4) * q); return c; };
    setupTouch({
      busy: () => busy, live: () => playing && !ending && !overlay(), near: () => !!view, sfx: A.sfx, panel, pick: reach,
      look(dx, dy) { if (view) return; const s = 0.0052 * prefs.sens * (cam.fov / 66); P.yaw -= dx * s; P.pitch = clamp(P.pitch - dy * s, -1.45, 1.45); tu.yaw += Math.abs(dx * s) * 1.6; },
      tap(x, y) { if (busy) return; const c = reach(x, y); if (c) { navigator.vibrate?.(8); c.h.act(c.i); return; } if (view) return suelta(); const q = at(x, y, true); if (q && !q.h.nm) say('Desde aquí no llego.', 2400); },
      hidden(h) { if (!playing) return; if (h) { save(); A.setSound(0); } else { A.initAudio(); A.setSound(prefs.mute ? 0 : prefs.vol); } },
      lost() { save(); const l = $('#load'); l.classList.remove('out'); $('#lt').textContent = 'El móvil ha cerrado los gráficos para ahorrar memoria. Toca para seguir donde estabas.'; l.onclick = () => location.reload(); }
    });
  }
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(setupPost, 120); });
  setInterval(() => { if (playing && !ending) save(); }, 8000);
}

async function boot() {
  await prog(0.04);
  await Promise.race([Promise.all(['40px Alegreya', 'italic 40px Alegreya', '600 40px Alegreya', '600 40px Caveat', '40px Caveat', '40px Marcellus'].map(f => document.fonts.load(f, 'aáñ0'))).catch(() => { }), wait(5000)]);
  let k = 0.08;
  await prog(k, 'Quitando el polvo');
  await buildMaterials(() => prog(k += 0.03));
  await prog(k, 'Colocando los muebles');
  const paso = () => prog(k = Math.min(0.68, k + 0.035));
  await planta0(paso);
  await planta1(paso);
  await planta3(paso);
  for (const id in ROOMS) { freeze(ROOMS[id]); scene.add(ROOMS[id].g); }
  scene.updateMatrixWorld(true);
  luces();
  polvo();
  cablear(J);
  const real = E.S;
  pon({ ...nuevo(), luz: true, colO: true });
  J.sync();
  await prog(0.7, 'Encendiendo las lámparas');
  entornos();
  await prog(0.78, 'Revelando las fotos');
  fotos({ renderer, scene, zona(z) { zone = z; visKey = ''; vis(); hemi.intensity = 0; for (const p of pool) p.l.intensity = 0; spot.intensity = near.intensity = 0; } });
  pon(real);
  J.sync();
  setupPost();
  await prog(0.86, 'Dando cuerda a los relojes');
  for (const id in ROOMS) ROOMS[id].g.visible = true;
  scene.environment = envs.L;
  const ocultos = [];
  scene.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) { if (o.frustumCulled) { ocultos.push(o); o.frustumCulled = false; } } });
  try { await renderer.compileAsync(scene, cam); } catch { }
  await prog(0.94);
  comp.render(0.016);
  ocultos.forEach(o => o.frustumCulled = true);
  visKey = '';
  ui();
  tick(0.016);
  lampTick(1, true); lampTick(1, true);
  comp.render(0.016);
  await prog(1);
  $('#load').classList.add('out');
  last = performance.now();
  requestAnimationFrame(frame);
}
boot().catch(e => { console.error(e); $('#lt').textContent = 'Tu navegador no ha podido iniciar los gráficos 3D. Prueba con Chrome, Edge o Firefox actualizados.'; });
