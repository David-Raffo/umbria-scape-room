import { abrir } from './navegador.mjs';
import * as L from '../public/logic.js';

const J = !!process.env.MANDO, M = !!process.env.MOVIL, W = M ? 844 : 960, H = M ? 390 : 540;
const { b, p, errs } = await abrir({ ancho: W, alto: H, movil: M });
const cdp = M ? await p.context().newCDPSession(p) : null;
const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
const ev = (f, a) => p.evaluate(f, a), sl = ms => ev(ms => new Promise(r => setTimeout(r, ms)), ms);
const S = () => ev(() => JSON.parse(JSON.stringify(G.S)));
const ok = (c, m) => { if (!c) throw Error('FALLO ' + m); console.log('ok', m); };
const pulsar = (x, y) => M ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
const run = n => ev(async n => { for (let k = 0; k < n; k++) { G.tick(0.04); if (k % 4 === 3) await new Promise(r => setTimeout(r, 1)); } }, n);
const settle = async () => { for (let i = 0, t = Date.now(); Date.now() - t < 30000; i++) { await run(6); if (!await ev(() => G.busy) && i > 0) return; await sl(8); } throw Error('ocupado'); };
let n = 0;
const snap = async t => { if (!process.env.CAPTURAS) return; await ev(() => { G.tick(0.001); G.render(); }); await p.screenshot({ path: `${process.env.CAPTURAS}/${String(++n).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 84 }); };

if (J) await ev(() => { const g = window.__m = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [g, null, null, null]; });
const btn = async i => { await ev(i => { if (i >= 0) __m.buttons[i] = { pressed: true, value: 1 }; G.poll(0.016); G.tick(0.001); if (i >= 0) __m.buttons[i] = { pressed: false, value: 0 }; G.poll(0.016); }, i); await p.waitForTimeout(8); };
const foco = async q => {
  await p.waitForFunction(q => [...document.querySelectorAll(q)].some(e => e.getBoundingClientRect().width > 4), q, { polling: 50 });
  await btn(-1);
  for (let i = 0; i < 20; i++) {
    const d = await ev(q => { const e = [...document.querySelectorAll(q)].find(e => e.getBoundingClientRect().width > 4), f = document.querySelector('.foc'); if (e === f) return 0; if (!f) return -1; const a = e.getBoundingClientRect(), b = f.getBoundingClientRect(), x = a.x + a.width / 2 - b.x - b.width / 2, y = a.y + a.height / 2 - b.y - b.height / 2; return Math.abs(x) > Math.abs(y) ? x > 0 ? 15 : 14 : y > 0 ? 13 : 12; }, q);
    if (!d) return btn(0);
    await btn(d);
  }
  throw Error('foco no llega a ' + q);
};
const boton = async q => J ? foco(q) : M ? p.tap(q) : p.click(q);
const volver = async () => { if (J) await btn(1); else await boton('#back'); await settle(); };
const salir = async () => { for (let i = 0; i < 3 && await ev(() => G.view); i++) await volver(); };
const cerrar = async () => { await sl(320); if (J) await btn(1); else if (M) await p.tap('.veil.on .x'); else await p.keyboard.press('Escape'); await run(4); if (await ev(() => G.overlay)) throw Error('no se cierra'); };

const andar = async (...pts) => {
  for (const [x, z] of pts) {
    await ev(() => { document.querySelector('#cta').hidden = true; });
    if (J) await ev(() => { __m.axes[1] = -1; G.poll(0.016); });
    else if (M) { await dedo('touchStart', 150, 280); await dedo('touchMove', 150, 200); }
    else await p.keyboard.down('KeyW');
    let hecho = false;
    for (let i = 0; i < 40 && !hecho; i++) hecho = await ev(([x, z]) => { for (let k = 0; k < 8; k++) { const dx = x - G.P.x, dz = z - G.P.z; if (Math.hypot(dx, dz) < 0.17) return true; G.P.yaw = Math.atan2(-dx, -dz); G.tick(0.03); } return false; }, [x, z]);
    if (J) await ev(() => { __m.axes[1] = 0; G.poll(0.016); }); else if (M) await dedo('touchEnd'); else await p.keyboard.up('KeyW');
    await run(5);
    if (!hecho) throw Error(`no llega a ${x},${z}; está en ${JSON.stringify(await ev(() => [G.P.x, G.P.z]))}`);
  }
};
const usar = async (expr, rot, o = [0, 0, 0]) => {
  const n = await ev(([e, o]) => { const R = G.R, x = eval(e); G.scene.updateMatrixWorld(true); const t = x.localToWorld(G.V(...o)), d = t.sub(G.cam.position); G.P.yaw = Math.atan2(-d.x, -d.z); G.P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); G.tick(0.001); G.tick(0.001); const h = G.cast(0, 0); return h ? G.nombre(h.h) : null; }, [expr, o]);
  if (!n || !n.includes(rot)) throw Error(`apunto a ${expr}: esperaba «${rot}», hay «${n}»`);
  await (J ? btn(0) : pulsar(W / 2, H / 2));
  await sl(15);
  await run(2);
};
const elegir = async expr => {
  for (let i = 0; i < 80; i++) { const s = await ev(e => { const R = G.R, o = eval(e); G.tick(0.001); G.poll(0.016); return G.pad.sel?.o === o; }, expr); if (s) return; await btn(5); }
  throw Error('el mando no puede elegir ' + expr);
};
const tocar = async (expr, rot, o = [0, 0, 0], giro = 0) => {
  if (J) {
    await elegir(expr);
    const n = await ev(() => G.nombre(G.pad.sel));
    if (rot && !n.includes(rot)) throw Error(`elegido «${n}», esperaba «${rot}»`);
    const ax = await ev(() => G.pad.sel.ax);
    await btn(giro ? ax === 'x' ? giro > 0 ? 15 : 14 : giro > 0 ? 13 : 12 : 0);
    return run(1);
  }
  const [x, y, n] = await ev(([e, o]) => { const R = G.R, m = eval(e); G.tick(0.001); G.scene.updateMatrixWorld(true); const v = m.localToWorld(G.V(...o)).project(G.cam), c = G.cast(v.x, v.y); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, c ? G.nombre(c.h) + (c.h.o === m ? '' : ' (otro)') : null]; }, [expr, o]);
  if (x < 0 || x > W || y < 0 || y > H) throw Error(`fuera de pantalla ${expr} ${x | 0},${y | 0}`);
  if (!n || n.includes('(otro)') || rot && !n.includes(rot)) throw Error(`${expr}: esperaba «${rot}», hay «${n}» en ${x | 0},${y | 0}`);
  await pulsar(x, y);
  await sl(8);
  await run(1);
};
const ruedas = async (arr, key, vals) => {
  for (let i = 0; i < vals.length; i++) for (let g = 0; g < 12; g++) {
    const c = (await S())[key][i];
    if (c === vals[i]) break;
    const N = await ev(([a, i]) => G.R[a][i].userData.n, [arr, i]), sube = (vals[i] - c + N) % N <= N / 2;
    await tocar(`R.${arr}[${i}].userData.hit`, 'Rueda', [0, sube ? 0.035 : -0.035, 0.0], sube ? 1 : -1);
    await run(7);
  }
  await settle();
};
const papel = async (id, desde) => { await andar(...desde); await usar(`R.notas.${id}.h`, ''); if (await ev(() => G.overlay) !== 'note') throw Error('papel ' + id); await snap('papel-' + id); await cerrar(); };
const poner = async (a, sl, i, k) => { await tocar(`R.${a}[${i}].h`, ''); await run(7); await tocar(`R.${sl}[${k}].h`, ''); await run(7); };

try {
  if (J) await btn(12);
  await boton('#start');
  await sl(200);
  await boton('#go');
  await run(8);
  await snap('inicio');
  if (J) await btn(2); else if (M) await p.tap('#tb [data-t=inv]'); else await p.keyboard.press('KeyF');
  await run(2);
  ok(await ev(() => G.overlay === 'panel' && document.querySelector('#idet').textContent.includes('Mateo Soler')), 'cuaderno con la carta');
  await snap('cuaderno');
  await cerrar();

  const reja = await ev(() => { const { x, z, yaw, pitch } = G.P, a = G.R.asc[0], t = []; Object.assign(G.P, { x: a.cx, z: a.zf + 0.75, yaw: 0, pitch: -0.15 }); G.tick(0.001); G.tick(0.001); G.scene.updateMatrixWorld(true); for (let i = -19; i < 20; i++) for (let k = -19; k < 20; k++) { const c = G.cast(i / 20, k / 20); if (c) t.push(c.h.z + ' ' + G.nombre(c.h)); } Object.assign(G.P, { x, z, yaw, pitch }); G.tick(0.001); return [...new Set(t)]; });
  ok(reja.includes('L Puerta del ascensor') && !reja.some(q => q.startsWith('C0')), 'ascensor cerrado');
  await papel('prensa', [[-1.4, 2.9], [-2.35, 2.75]]);
  await papel('inauguracion', [[-1.4, 2.2], [-1.4, -1.5], [-2.5, -3.2]]);
  await papel('damian', [[-1.2, -2.4], [1.6, -2.2], [2.6, -0.4], [2.75, 0.3]]);
  await papel('registro', [[2.75, 1.0]]);
  await usar('R.radioHit', 'Radio');
  await usar('R.casHit', 'Casillero'); await settle(); await snap('casillero'); await salir();
  await andar([2.0, -0.4], [1.9, -2.6]);
  await usar('R.relojHit', 'Reloj'); await settle(); await snap('reloj'); await salir();
  await andar([1.6, -1.8], [1.5, 1.9], [0, 2.1]);
  await usar('R.vitHit', 'Vitrina', [0, 0.1, 0.4]); await settle(); await snap('vitrina');
  await ruedas('vitW', 'vit', L.VITRINA);
  await sl(600); await settle();
  ok((await S()).vitO, 'vitrina abierta');
  await snap('maqueta');
  await tocar('R.miniA.hS', 'Puerta del salón'); await sl(950); await settle();
  ok((await S()).puertaS, 'puerta del salón desde la maqueta');
  await tocar('R.miniA.hSal', 'Salón', [1, 0, 1]); await settle();
  await snap('salon-maqueta');
  {
    const q = [[L.SALON.inicio, null]], v = new Set([L.SALON.inicio.join()]);
    let fin = null;
    for (let h = 0; h < q.length && !fin; h++) { const [o] = q[h]; if (L.hayPaso(o)) { fin = q[h]; break; } for (let i = 0; i < o.length; i++) for (const s of [-1, 1]) if (L.puedeMover(o, i, s)) { const m = o.slice(); m[i] += s; if (!v.has(m.join())) { v.add(m.join()); q.push([m, q[h], i, s]); } } }
    const pasos = [];
    for (let k = fin; k[1]; k = k[1]) pasos.unshift([k[2], k[3]]);
    for (const [i, s] of pasos) { const d = L.SALON.piezas[i].d, k = 0.3 * s; await tocar(`R.miniA.piezas[${i}].h`, '', [k * (L.SALON.piezas[i].n), 0.2, 0].map((v, j) => d && j === 0 ? -v : v), s); await run(6); }
    await sl(1300); await settle();
  }
  ok((await S()).salO, 'salón despejado');
  await snap('salon-resuelto');
  await salir();

  await andar([-2.2, 1.9], [-3.4, 0.75], [-4.6, 0.75], [-5.9, 0.75]);
  await snap('salon');
  await papel('piano', [[-7, 1.35]]);
  await usar('R.pianoHit', 'Piano', [0, -0.3, -0.3]); await settle();
  for (const k of [1, 2, 3, 4]) await tocar(`R.teclas[${k - 1}].h`, 'Tecla');
  await settle(); ok(!(await S()).piaO, 'melodía mala rechazada');
  for (const k of L.PIANO.fin) { await tocar(`R.teclas[${k - 1}].h`, 'Tecla'); await run(2); }
  await sl(750); await settle(); ok((await S()).piaO, 'piano');
  await snap('piano');
  await tocar('R.cabina.userData.hit', 'Ascensor'); ok((await S()).cab, 'cabina'); await salir();

  const ruta = await (async () => { const g = L.ocupado((await S()).sal), q = [[L.SALON.puerta]], v = new Set([L.SALON.puerta.join()]); while (q.length) { const c = q.shift(), [x, y] = c.at(-1); if (x === L.SALON.cocina[0] && y === L.SALON.cocina[1]) return c.map(([x, y]) => [-13.75 + x * 1.5, -3.75 + y * 1.5]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * 6 + X; if (X < 0 || Y < 0 || X > 5 || Y > 5 || g.has(k) || v.has([X, Y].join())) continue; v.add([X, Y].join()); q.push([...c, [X, Y]]); } } })();
  await andar([-6.25, 0.75], ...ruta, [-12.25, -4.4], [-12.25, -5.8]);
  await snap('cocina');
  await papel('benita', [[-12.4, -7.6], [-12.4, -8.7], [-10.9, -8.75]]);
  await usar('R.mpHit', 'Montaplatos'); await settle();
  await usarCena();
  await andar([-12.4, -8.7], [-12.5, -7.4]);
  await papel('electricista', [[-12.6, -6.2]]);
  await andar([-12.7, -7.1]); await usar('R.fusHit', 'Cuadro'); await settle(); await snap('fusibles');
  for (const [k, v] of [15, 14, 11, 13].entries()) await poner('fus', 'fusSl', L.FUSIBLES.hay.indexOf(v), k);
  await sl(800); await settle(); ok(!(await S()).luz, 'fusibles malos rechazados');
  for (let k = 0; k < 4; k++) await poner('fus', 'fusSl', L.FUSIBLES.hay.indexOf(L.consumo(k)), k);
  await sl(1200); await settle(); ok((await S()).luz, 'luz'); await salir(); await snap('cocina-luz');

  await andar([-12.25, -5.8], [-12.25, -4.4], ...ruta.slice().reverse(), [-5.2, 0.75], [-4.4, 0.75]);
  await snap('vestibulo-luz');
  await andar([-2.6, 2.0], [0, 2.1]);
  await usar('R.vitHit', 'Maqueta', [0, -0.1, 0.4]); await settle(); await tocar('R.miniA.hAsc', 'Hueco'); await settle();
  await tocar('R.miniA.w.children.at(-1)', 'Poner'); await run(25); await sl(950); await settle(); await snap('hueco'); await salir();
  ok(await ev(() => G.J.ascListo()), 'ascensor listo');
  await andar([1.3, 1.9], [1.3, -1.2], [0, -3.2], [0, -5.7]);
  await usar('R.notas.grillo.h', ''); await snap('papel-grillo'); await cerrar();
  await usar('R.asc[0].ph', 'Tablero'); await settle(); await snap('ascensor');
  for (const i of [2, 1, 3, 1, 0]) { await tocar(`R.asc[0].bots[${i}].h`, ''); await run(3); }
  await sl(1200); await settle(); ok(!(await S()).viaje, 'viaje malo rechazado');
  for (const i of L.VIAJE) { await tocar(`R.asc[0].bots[${i}].h`, ''); await run(3); }
  await sl(1500); await settle(); await sl(1700); await settle(); await sl(1100); await settle(); await settle();
  ok((await S()).viaje && await ev(() => G.P.x > 30 && !G.view), 'PRIMERA PLANTA');

  await andar([40, -3.0]); await snap('rellano');
  await andar([38.6, -2.2], [38.6, 1.4], [39.9, 1.5]);
  await usar('R.notas.plantas.h', ''); await snap('papel-plantas'); await cerrar();
  await andar([38.4, 1.5], [37.2, 0]);
  await usar('R.puertaHHit', 'Puerta de la 4'); await run(45);
  await andar([35.2, 0], [34.4, 0.5]);
  await papel('fabra', [[34.2, 1.1]]);
  await andar([33.5, 0]); await usar('R.fotoHit', 'Mesa'); await settle(); await tocar('R.diapo[0].h', 'Diapositiva'); await run(6); await snap('diapositivas'); await tocar('R.diapo[0].h', 'Diapositiva'); await run(6);
  for (let i = 0; i < 5; i++) await poner('diapo', 'fotoSl', i, i);
  await sl(700); await settle(); await sl(800); await settle(); ok((await S()).fotoO, 'fotos'); await snap('proyeccion'); await salir();
  await andar([35.2, 0], [37.2, 0], [38.6, 1.5], [39.5, 1.6]);
  await usar('R.blkHit', 'Maqueta de la planta', [0, -0.05, 0.25]); await settle(); await snap('bloques');
  for (const h of L.BLOQUES.huecos) { const s = (await S()).blk; if (s[h] === h) continue; await tocar(`R.blk[${h}].h`, 'Caja'); await run(7); await tocar(`R.blk[${s[h]}].h`, 'Caja'); await run(7); }
  await sl(700); await settle(); await sl(1500); await settle(); ok((await S()).blkO, 'bloques'); await salir(); await run(40);
  await andar([40.5, 1.7]); await usar('R.jarHit', 'La torre', [0, -0.05, 0.3]); await settle();
  for (let g = 0; g < 9 && (await S()).rum !== L.SOL.rumbo; g++) { await tocar('R.manR.h', 'Girar', [0.03, 0, 0], 1); await run(8); }
  for (let g = 0; g < 4 && (await S()).alt !== L.SOL.altura; g++) { await tocar('R.manA.h', 'Subir', [-0.03, 0, 0], -1); await run(8); }
  await snap('jardin'); await salir();

  await andar([41.8, 1.6], [42.6, 0], [45, 0], [45.4, 1.2], [48.2, 1.2], [48.6, 0.5]);
  await snap('ropero');
  await papel('timbres', [[48.7, 0.5]]);
  await andar([48.7, -0.3]); await usar('R.timHit', 'Cuadro'); await settle(); await snap('timbres');
  {
    let buena = 0;
    for (let m = 0; m < 64; m++) { let t = L.TIMBRES.inicio; for (let i = 0; i < 6; i++) if (m >> i & 1) t = L.tirar(t, i); if (t.join() === L.TIMBRES.fin.join()) buena = m; }
    for (let i = 0; i < 6; i++) if (buena >> i & 1) { await tocar(`R.cord[${i}].h`, 'Cordón'); await run(9); }
  }
  await sl(600); await settle(); ok((await S()).timO, 'timbres'); await salir();
  await andar([48.7, -1.4]); await usar('R.trampHit', 'agujas'); ok((await S()).ag, 'agujas');
  await andar([48.7, 1.0], [45.4, 1.1], [45, 0], [42.6, 0], [42.0, 1.8], [40, 2.6], [40, 4.6]);
  await snap('despacho');
  await papel('panel', [[42.6, 4.8]]);
  await papel('lista', [[42.2, 6.2], [40, 7.1]]);
  await papel('cunaNo', [[40.4, 7.1]]);
  await andar([41.9, 6.4], [42.2, 7.3]);
  await snap('sol');
  await usar('R.paneles.find(q=>q.c===2&&q.f===1).h', 'Panel'); await sl(50); await settle(); ok((await S()).panel, 'panel del sol');
  await usar('R.cajaHit', 'Caja fuerte'); await settle(); await snap('caja');
  await tocar('R.notas.placa.h', ''); await cerrar();
  await ruedas('cajW', 'caja', L.CAJA.bien);
  await tocar('R.cajB.userData.hit', 'Abrir'); await sl(500); await settle(); ok((await S()).cajaO, 'caja fuerte'); await snap('caja-abierta');
  await tocar('R.notas.confesion.h', ''); await snap('papel-confesion'); await cerrar();
  await tocar('R.llave3.userData.hit', 'Llave'); await tocar('R.c17h', 'Habitación'); ok((await S()).c17 && (await S()).llave, 'habitación y llave'); await salir();
  await andar([41.9, 5], [40, 4.6], [40, 2.6], [38.5, 1.6], [38.5, -1.8], [40, -2.8], [40, -4.8]);
  await usar('R.asc[1].ph', 'Tablero'); await settle(); await tocar('R.asc[1].bots[3].h', 'Tercera'); await sl(600); await settle(); await sl(1700); await settle(); await sl(1100); await settle(); await settle();
  ok(await ev(() => G.P.x > 70 && !G.view), 'TERCERA PLANTA');

  await andar([80, -3.4]); await snap('taller');
  await papel('nieve', [[77.9, -3.1]]);
  await andar([77.3, -2.9], [77, -1.9]); await usar('R.crHit', 'Mesa de luz'); await settle(); await snap('cristales');
  for (let i = 1; i < 4; i++) { const c = (await S()).cr[i]; if (c[1]) { await tocar(`R.crB[${(i - 1) * 2 + 1}].h`, 'vuelta'); await run(12); } for (let g = 0; g < 4 && (await S()).cr[i][0]; g++) { await tocar(`R.crB[${(i - 1) * 2}].h`, 'Girar'); await run(12); } }
  await sl(700); await settle(); ok((await S()).crO, 'cristales'); await snap('plano'); await salir();
  await andar([77, 0.6]); await papel('tubos', [[76, 2.6]]);
  await andar([77.4, 2.3]); await usar('R.silHit', 'Tubos'); await settle();
  await tocar('R.peH', 'Peana'); await run(4); await snap('tubos');
  for (const n of L.LLAMADA) { await tocar(`R.silb.find(s=>s.l===${n}).h`, 'Tubo'); await run(6); }
  await sl(700); await sl(1600); await settle(); ok((await S()).talk && await ev(() => G.overlay === 'note'), 'habla'); await snap('charla'); await cerrar(); await salir();
  await andar([78.2, 2.4], [81.6, 1.9]);
  await usar('R.notas.ausencias.h', ''); await cerrar();
  await papel('armario', [[83.2, 2.5]]);
  ok(await ev(() => G.R.silL.every((d, i) => d.findIndex(m => m.visible) + 1 === [4, 7, 5, 6][i])), 'dibujos de la llamada');
  ok(await ev(() => { G.J.hots.find(h => h.o === G.R.ladHit).act(); return !G.view && document.querySelector('#say').textContent.includes('cuña'); }), 'ladera cerrada sin la cuña');
  await andar([83.4, 0], [83.5, -2.6]); await usar('R.notas.reloj.h', 'El reloj'); await cerrar(); await andar([81.9, -2.6]); await usar('R.notas.columnas.h', 'Las columnas'); await snap('papel-columnas'); await cerrar();
  await andar([82.6, -2.5]); await usar('R.relHit', 'Reloj'); await settle(); await ruedas('relW', 'rel', L.RELOJ); await snap('reloj-ala'); await tocar('R.relB.userData.hit', 'Poner'); await sl(700); await settle(); await sl(200); await settle(); ok((await S()).relO && (await S()).ep === 1, 'aquella noche'); await salir();
  await andar([83.6, 0], [86, 0]); await snap('ala-noche');
  await andar([88.9, -0.3]); await usar('R.ropHit', 'Ropero'); await settle(); ok((await S()).rop === 1, 'ropero movido');
  await andar([86.4, -0.4]); await usar('R.relEHit', 'Reloj del ala'); await sl(300); await settle(); await sl(200); await settle(); ok((await S()).ep === 0, 'hoy'); await snap('ala-hoy');
  await andar([88.9, -0.3]); await usar('R.fechaHit', 'Pared'); await settle(); await sl(950); await snap('fecha'); ok((await S()).papers.includes('fecha'), 'fecha'); await salir();
  await andar([86.4, -0.4]); await usar('R.relEHit', 'Reloj del ala'); await sl(300); await settle(); await sl(200); await settle();
  await andar([87, 0.8]); await usar('R.armHit', 'Armario'); await settle(); await ruedas('armW', 'arm', L.ARMARIO); await snap('armario'); await tocar('R.armB.userData.hit', 'Abrir'); await run(20); await settle(); ok((await S()).armO, 'armario'); await tocar('R.cunaH', 'Cuña'); ok((await S()).cuna, 'cuña'); await salir();
  await andar([86, 0], [83.6, 0], [82, 1.6], [80.6, 1.75]); await usar('R.wingHit', 'Maqueta del ala', [0, -0.05, 0.3]); await settle(); await snap('columnas');
  for (const k of [0, 1, 2, 3, 4, 5]) await poner('cols', 'colSl', L.COLUMNAS.piezas.findIndex(c => c.join() === L.COLUMNAS.sitio[k].join()), k);
  await sl(500); await settle(); await sl(1800); await settle(); ok((await S()).colO, 'columnas'); await snap('columnas-bien'); await salir();
  await andar([79.4, 1.75]); await usar('R.ladHit', 'Maqueta de la ladera', [0, -0.05, 0.35]); await settle(); await snap('ladera');
  await tocar('R.suelta.h', 'Soltar'); await sl(200); await settle(); await sl(1600); await settle(); ok(!(await S()).ladO, 'ladera vacía rechazada');
  {
    const usados = [], tipo = { c: 'c', p: 'p', l: 'm', r: 'm' };
    for (const [k, v] of Object.entries(L.LADERA.bien)) { const i = L.LADERA.piezas.findIndex((t, i) => t === tipo[v] && !usados.includes(i)); usados.push(i); await tocar(`R.lad[${i}].h`, ''); await run(7); await tocar(`R.rocas[${k}].h`, 'Roca'); await run(7); if (v === 'r') { await tocar(`R.lad[${i}].h`, 'Muro'); await run(7); await tocar(`R.lad[${i}].h`, 'Muro'); await run(7); if (J) await btn(-1); await ev(() => G.J.bandejas.forEach(b => b.suelta())); } }
  }
  await snap('ladera-lista'); await tocar('R.suelta.h', 'Soltar'); for (let i = 0; i < 8; i++) { await sl(60); await run(12); } await settle(); ok((await S()).ladO, 'ladera'); await snap('ladera-bien'); await salir();
  await andar([80.6, 1.75]); await usar('R.wingHit', 'Maqueta del ala', [0, -0.05, 0.3]); await settle(); await tocar('R.hueco17', 'Poner'); await run(30); await sl(600); await settle(); ok((await S()).puesta, 'la 17 en su sitio'); await snap('puesta'); await salir();
  await andar([82, 1.6], [83.6, 0], [86, 0], [97.4, 0]); await snap('puerta17');
  await usar('R.p17Hit', 'Puerta de la 17'); await snap('charla2'); await (J ? btn(1) : cerrarNota()); await run(3); ok(await ev(() => G.overlay === 'elige'), 'decisión'); await snap('decision');
  const final = process.env.FINAL === 'aquella' ? '#eAyer' : '#eHoy';
  await boton(final);
  for (let i = 0; i < 90; i++) { await run(4); await sl(50); }
  await snap('final-puerta');
  for (let i = 0; i < 40; i++) { await run(4); await sl(60); }
  await snap('final-1');
  for (let i = 0; i < 330; i++) { await run(3); await sl(230); if (await ev(() => !!document.querySelector('#again')?.onclick)) break; }
  await snap('final-2');
  ok(await ev(() => !!document.querySelector('#again')?.onclick) && await ev(() => JSON.parse(localStorage.getItem('umbria-v1')).fin), 'FINAL');
} catch (e) {
  console.error(String(e.stack).slice(0, 900));
  await snap('error');
  process.exitCode = 1;
}
async function cerrarNota() { await sl(320); if (M) await p.tap('#note .x'); else await p.keyboard.press('Escape'); }
async function usarCena() {
  await snap('montaplatos');
  for (let k = 0; k < 5; k++) await poner('platos', 'cenaSl', k, k);
  await tocar('R.cenaPal.h', 'Palanca'); await run(16); await settle(); ok(!(await S()).cenaO, 'cena mala rechazada');
  for (let k = 0; k < 5; k++) { const c = (await S()).cena; if (c[k] === L.CENA.bien[k]) continue; await tocar(`R.platos[${L.CENA.bien[k]}].h`, ''); await run(7); const o = (await S()).cena[k]; await tocar(o === null ? `R.cenaSl[${k}].h` : `R.platos[${o}].h`, ''); await run(7); }
  await tocar('R.cenaPal.h', 'Palanca'); await run(45); await settle(); ok((await S()).cenaO, 'cena'); await tocar('R.plomo.userData.hit', 'plomo'); ok((await S()).con, 'plomo'); await salir();
}
if (errs.length) { console.error([...new Set(errs)].join('\n').slice(0, 2000)); process.exitCode = 1; }
await b.close();
