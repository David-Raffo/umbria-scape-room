import * as THREE from 'three';
import { V, clamp, lerp, smooth, M } from './util.js';
import { BOMBILLA, LIGHTS, U } from './level.js';
import { R } from './muebles.js';
import { posMueble, PLATO_N } from './planta0.js';
import { CX, panelPos } from './planta1.js';
import { TX, ROPX } from './planta3.js';
import * as L from './logic.js';
import { E } from './estado.js';
import { IMG } from './fotos.js';
import { PAPELES } from './text.js';
import { TOUCH } from './touch.js';

const igual = (a, b) => a.join() === b.join();

export function cablear(J) {
  const { hot, zoom, go, leave, say, tw, wait, sfx, read, save, busy, visto, nuevo, tomar } = J;
  const S = () => E.S;

  function bandeja({ v, z, fichas, sitios, get, fijo = () => false, cuando = () => true, cambia, alza = V(0, 0, 0.05), rapido = false, sel }) {
    const B = { sel: null, v };
    const destino = i => { const k = get().indexOf(i); return k >= 0 ? sitios[k].p : fichas[i].home; };
    B.pinta = q => fichas.forEach((f, i) => {
      const d = destino(i), p = d.clone(), en = get().includes(i), rx = en ? 0 : f.rx || 0, k = f.k = (f.k || 0) + 1;
      if (B.sel === i) p.add(alza);
      f.gira?.(q);
      if (q) { f.g.position.copy(p); f.g.rotation.x = rx; return; }
      const a = f.g.position.clone(), r = f.g.rotation.x;
      tw(0.22, t => { if (f.k === k) { f.g.position.lerpVectors(a, p, t); f.g.rotation.x = lerp(r, rx, t); } });
    });
    B.suelta = () => { if (B.sel !== null) { B.sel = null; sel?.(null); B.pinta(); } };
    const elige = i => { B.sel = i; sfx('coge'); sel?.(i); B.pinta(); };
    const pone = k => {
      const A = get(), i = B.sel, de = A.indexOf(i), otra = A[k];
      if (de === k) return B.suelta();
      A[k] = i;
      if (de >= 0) A[de] = otra;
      B.sel = null;
      sel?.(null);
      sfx('pone');
      B.pinta();
      save();
      cambia?.(k, i);
    };
    fichas.forEach((f, i) => {
      f.hot = hot(f.h, z, () => typeof f.name === 'function' ? f.name() : f.name, () => {
        if (busy()) return;
        if (B.sel === i) { if (f.alt) { f.alt(); sfx('tick'); save(); B.pinta(); cambia?.(null, i); } else B.suelta(); return; }
        const k = get().indexOf(i);
        if (B.sel !== null && k >= 0) return pone(k);
        elige(i);
      }, { v, pri: 1, when: () => cuando() && !fijo(i) && (f.hay ? f.hay() : true) });
    });
    sitios.forEach((s, k) => { s.hot = hot(s.h, z, s.name, () => { if (busy()) return; if (B.sel !== null) pone(k); else if (get()[k] === null) say(s.vacio || 'Está vacío.', 1800); }, { v, when: () => cuando() && get()[k] === null }); });
    J.bandejas.push(B);
    return B;
  }
  const bien = (t, ms) => { sfx('solve'); if (t) say(t, ms); };
  const mal = (t, ms) => { sfx('wrong'); if (t) say(t, ms); };
  const pulsa = b => tw(0.25, t => { b.userData.b.position.z = 0.016 - Math.sin(t * Math.PI) * 0.009; });
  const ruedas = (W, key, v, z, cuando, r) => W.forEach((w, i) => {
    const t = s => { const A = S()[key], n = w.userData.n; A[i] = (A[i] + s + n) % n; sfx('tick'); J.giraRueda(w, A[i], s); save(); r?.(); };
    hot(w.userData.hit, z, 'Rueda', p => t(p.point.y >= w.userData.hit.getWorldPosition(V()).y ? 1 : -1), { v, ax: 'y', turn: t, when: cuando });
  });

  zoom('vit', [0, 1.13, 1.85], [0, 0.97, 1.02], 48);
  zoom('maqA', [0, 2.35, 1.32], [0, 0.86, 0.46], 40);
  zoom('maqS', [-0.26, 1.72, 0.98], [-0.26, 0.88, 0.63], 40, 'maqA');
  zoom('maqL', [0.24, 1.42, 0.98], [0.25, 0.98, 0.38], 38, 'maqA');
  zoom('reloj', [1.95, 2.35, -3.05], [1.95, 2.4, -4.4], 44);
  zoom('cas', [2.75, 1.95, 0.9], [4.95, 1.92, 0.9], 48);
  zoom('piano', [-7, 1.42, 1.72], [-7, 0.79, 2.55], 44);
  zoom('partitura', [-7, 1.2, 1.9], [-7, 0.98, 2.7], 40);
  zoom('cena', [-10.8, 1.66, -8.45], [-10.8, 1.42, -10.4], 54);
  zoom('fus', [-12.75, 1.62, -7.1], [-13.95, 1.56, -7.1], 46);
  for (const a of R.asc) zoom('asc' + a.piso, [a.cx + 0.12, 1.36, a.zf - 0.9], [a.cx + 0.95, 1.31, a.zf - 0.9], 50);
  zoom('blk', [CX - 0.42, 1.72, 0.78], [CX - 0.42, 0.87, 0.27], 42);
  zoom('jar', [CX + 0.42, 1.52, 1.18], [CX + 0.42, 0.94, 0.32], 46);
  zoom('fotos', [33.4, 1.62, -0.5], [32.3, 0.86, -0.5], 52);
  zoom('pan', [33.6, 1.7, 0], [29.5, 1.95, 0], 44);
  zoom('tim', [48.6, 1.52, -0.35], [49.95, 1.52, -0.35], 48);
  zoom('caja', [42.62, panelPos(2, 1)[1] + 0.05, panelPos(2, 1)[0]], [43.6, panelPos(2, 1)[1], panelPos(2, 1)[0]], 50);
  zoom('cr', [76.25, 1.95, -1.98], [75.82, 0.86, -1.99], 46);
  zoom('sil', [76.8, 1.52, 2.05], [76.8, 1.45, 3.95], 52);
  zoom('rel', [82.7, 1.42, -2.35], [82.7, 1.36, -3.6], 52);
  zoom('lad', [TX - 0.5, 2.02, 1.12], [TX - 0.5, 0.98, 0.3], 50);
  zoom('ala', [TX + 0.53, 1.44, 0.98], [TX + 0.53, 0.915, 0.34], 45);
  zoom('fecha', [ROPX[0], 1.55, -0.55], [ROPX[0], 1.5, -2.1], 46);
  zoom('arm', [87, 1.5, 0.85], [87, 1.42, 2.05], 50);

  for (const id in R.notas) {
    const n = R.notas[id];
    hot(n.h, n.z, () => PAPELES[id].t, () => { if (id === 'inauguracion') J.mira(); read(id); }, { v: n.v, pri: n.pri || (n.v ? 2 : 0), r: 3, when: n.when });
  }

  hot(R.salidaHit, 'L', 'Puerta de la calle', () => say('Ahí fuera nieva cada vez más fuerte. Hasta mañana no viene nadie a buscarme, así que más me vale hacerme amiga del hotel.'), { r: 2.4, nm: 1 });
  hot(R.radioHit, 'L', 'Radio', () => { sfx('click'); say(S().luz ? '«…y a todos los que esta noche están lejos de casa, feliz Navidad de parte de…» Se va la emisora. Casi mejor.' : 'Una radio de válvulas, como la de mi abuela. Giro el botón por costumbre, pero sin corriente no dice nada.'); });
  hot(R.relojHit, 'L', 'Reloj del vestíbulo', () => { visto('vitrina'); go('reloj'); }, { r: 3.6 });
  hot(R.casHit, 'L', 'Casillero', () => { go('cas'); if (!J.dicho('cas')) say('Seis cuartos por planta, cada uno con su gancho. Faltan las llaves de los que estaban ocupados aquella noche. No las devolvió nadie.'); }, { r: 3.4 });
  hot(R.vitHit, 'L', () => S().vitO ? 'Maqueta' : 'Vitrina de la maqueta', () => { if (!S().vitO) { visto('vitrina'); go('vit'); } else { go('maqA'); } }, { r: 2.6 });

  ruedas(R.vitW, 'vit', 'vit', 'L', () => !S().vitO, async () => {
    if (!igual(S().vit, L.VITRINA) || S().vitO) return;
    S().vitO = true; save(); busy(1); await wait(500); bien('Algo hace clic debajo de la mesa, y la vitrina se levanta despacio, sin que yo la toque.'); sfx('glass');
    await tw(1.6, t => J.vitrina(t)); await go('maqA', 1.1); busy(-1);
  });
  J.vitrina = t => { R.vit.position.y = 0.86 + t * 1.1; R.vit.visible = t < 0.999; };

  const mA = R.miniA;
  hot(mA.hS, 'L', 'Puerta del salón', async () => {
    if (S().puertaS) return say('Ya está abierta.', 1800);
    S().puertaS = true; save(); sfx('tick'); busy(1);
    await tw(0.7, t => { mA.pS.rotation.y = Math.PI / 2 + t * 1.7; });
    sfx('creak'); tw(1.6, t => { R.puertaS.rotation.y = Math.PI / 2 + t * 1.75; }); R.colS.on = false;
    await wait(900); busy(-1); say('He empujado la puertecita con un dedo. Y a mi espalda, a cinco metros, acaba de abrirse la de verdad.', 6000);
  }, { v: 'maqA', pri: 2, when: () => !S().puertaS });
  hot(mA.hSal, 'L', 'Salón', () => { visto('salon'); go('maqS', 0.6); }, { v: 'maqA' });
  hot(mA.hAsc, 'L', 'Hueco del ascensor', () => { visto('ascensor'); go('maqL', 0.6); }, { v: 'maqA', pri: 1 });

  const muebleN = { aparador: 'Aparador', bancoLargo: 'Banco largo', vitrinaCopas: 'Vitrina de copas', sofa: 'Sofá', mesaBuffet: 'Mesa del bufé', sillas: 'Sillas' };
  J.muebles = q => L.SALON.piezas.forEach((p, i) => {
    const [x, z, ry] = posMueble(p, S().sal[i]);
    for (const g of [mA.piezas[i].g, R.muebles[i].g]) {
      g.rotation.y = ry;
      const y = g === mA.piezas[i].g ? 0.06 : 0;
      if (q) g.position.set(x, y, z);
      else { const a = g.position.clone(), b = V(x, y, z), k = g.userData.k = (g.userData.k || 0) + 1; if (a.distanceTo(b) > 0.01) tw(g === R.muebles[i].g ? 0.5 : 0.2, t => { if (g.userData.k === k) g.position.lerpVectors(a, b, t); }); }
    }
    const w = p.d ? 0.42 : p.n * 0.75 - 0.1, d = p.d ? p.n * 0.75 - 0.1 : 0.42, c = R.muebles[i].col;
    c.x0 = x - w; c.x1 = x + w; c.z0 = z - d; c.z1 = z + d; c.on = true;
  });
  J.recoloca = () => { if (busy() || S().salO || igual(S().sal, L.SALON.inicio)) return; S().sal = [...L.SALON.inicio]; save(); sfx('arrastra'); J.muebles(); J.recoVe(); };
  mA.piezas.forEach((o, i) => {
    const p = L.SALON.piezas[i];
    const t = s => {
      if (busy() || S().salO) return;
      if (!L.puedeMover(S().sal, i, s)) { sfx('metal'); const g = o.g, a = g.position.clone(); tw(0.2, k => { g.position[p.d ? 'z' : 'x'] = a[p.d ? 'z' : 'x'] + Math.sin(k * Math.PI) * 0.12 * s; }); return; }
      S().sal[i] += s; save(); sfx('arrastra'); J.muebles(); J.recoVe();
      if (L.hayPaso(S().sal)) { S().salO = true; save(); J.recoVe(); busy(1); wait(550).then(async () => { bien(); tw(0.6, k => { mA.pK.rotation.y = k * 1.8; }); sfx('creak'); tw(1.5, k => { R.puertaK.rotation.y = k * 1.8; }); R.colK.on = false; await wait(700); busy(-1); say('Al otro lado de la pared se oye arrastrar el último mueble. Ya se puede cruzar el salón, y la puerta del fondo se ha abierto.'); }); }
    };
    hot(o.h, 'L', muebleN[p.t], q => { const c = o.h.getWorldPosition(V()); t((p.d ? q.point.z >= c.z : q.point.x >= c.x) ? 1 : -1); }, { v: 'maqS', ax: p.d ? 'y' : 'x', turn: t, paso: 44, when: () => !S().salO });
  });

  const maqL = () => {
    const f = [];
    if (S().cab && !S().puestoC) { S().puestoC = true; f.push(1); mA.cab.visible = true; const y = 0.06; tw(0.8, t => { mA.cab.position.y = y + (1 - t) * 4; }); }
    if (S().con && !S().puestoP) { S().puestoP = true; f.push(1); mA.con.visible = true; tw(0.8, t => { mA.con.position.y = 2.6 + (1 - t) * 4; }); }
    if (!f.length) return say(S().puestoC && S().puestoP ? S().luz ? 'No le falta nada. Da gusto verlo moverse.' : 'Las dos piezas encajan y se equilibran solas, pero no se mueve nada.' : S().puestoC ? 'La cabina entra bien, pero en cuanto la suelto se va al fondo. Del otro lado del cable no tira nada.' : S().puestoP ? 'He colgado el peso de la polea. Al otro lado del cable no hay nada que subir.' : 'El hueco está vacío. Arriba hay una polea, y un cable con un gancho en cada punta.');
    save(); sfx('pone'); J.cuaderno(); J.asc();
    wait(900).then(() => { if (J.ascListo()) { bien('En la pared del fondo arranca un motor que llevaba cuarenta años callado. El ascensor me está esperando.'); J.puertas(0, 1); } else say(S().puestoC && S().puestoP ? 'Las dos piezas encajan y se equilibran solas, pero no se mueve nada.' : 'Encaja a la primera, como si la hubieran quitado ayer. Pero aquí falta algo más.'); });
  };
  mA.hAsc2 = R.miniA.hAsc;
  const h2 = mA.hAsc.clone(); mA.w.add(h2);
  hot(h2, 'L', () => S().cab && !S().puestoC || S().con && !S().puestoP ? 'Poner la pieza' : 'Hueco del ascensor', maqL, { v: 'maqL' });
  J.ascListo = () => S().puestoC && S().puestoP && S().luz;

  hot(R.pianoHit, 'S', 'Piano', () => { visto('piano'); go('piano'); }, { r: 2.8 });
  R.teclas.forEach((t, i) => hot(t.h, 'S', 'Tecla ' + { luna: 'de la luna', pino: 'del pino', llave: 'de la llave', copa: 'de la copa', pez: 'del pez', sol: 'del sol', casa: 'de la casa', hoja: 'de la hoja' }[L.PIANO.formas[i]], () => {
    J.nota(i); const k = t.k = (t.k || 0) + 1; tw(0.22, q => { if (t.k === k) t.g.rotation.x = Math.sin(q * Math.PI) * 0.05; });
    if (S().piaO) return;
    const p = S().pia; p.push(i + 1); if (p.length > 4) p.shift();
    if (igual(p, L.PIANO.fin)) { S().piaO = true; save(); busy(1); wait(700).then(async () => { bien('La última nota se queda en el aire, y debajo de las teclas se suelta un cajón. Apunto en la hoja el compás que faltaba.', 5000); sfx('wood'); await tw(0.8, q => J.cajon(q)); busy(-1); }); }
  }, { v: 'piano' }));
  J.cajon = q => { R.cajon.position.z = 0.12 + q * 0.2; R.cajon.position.y = 0.6; R.cabina.visible = !S().cab && q > 0.02; };
  hot(R.cabina.userData.hit, 'S', 'Ascensor en miniatura', () => { S().cab = true; R.cabina.visible = false; tomar('cabina', 'Un ascensor del tamaño de una caja de cerillas. Esta es una de las piezas que faltaban.'); }, { v: 'piano', pri: 3, when: () => S().piaO && !S().cab });

  hot(R.puertaKHit, 'S', 'Puerta del fondo', () => say(L.ocupado(S().sal).has(L.SALON.cocina[1] * L.SALON.n + L.SALON.cocina[0]) ? 'Hay una puerta ahí detrás, pero con tanto mueble delante no la abro ni con mi hermano empujando.' : 'La puerta ya está despejada, pero sigue atrancada. Falta dejar un pasillo libre entre los muebles, desde la entrada del salón hasta aquí. Eso se hace en la maqueta.'), { r: 2.4, when: () => !S().salO });
  hot(R.puertaSHit, 'L', 'Puerta del salón', () => say('Ni pomo ni cerradura. La empujo con el hombro y no se entera.'), { r: 2.6, when: () => !S().puertaS });
  hot(R.hornoHit, 'K', 'Cocina eléctrica', () => say('Cuatro fuegos y dos hornos, y todo limpio como una patena. Benita no dejaba nada para mañana.')); hot(R.neveraHit, 'K', 'Nevera', () => say('Lleva cuarenta años cerrada, y por mí puede seguir así otros cuarenta.'));

  hot(R.fusHit, 'K', 'Cuadro de la luz', () => { visto('fusibles'); go('fus'); }, { r: 2.8 });
  bandeja({
    v: 'fus', z: 'K', fichas: R.fus.map((f, i) => ({ ...f, name: 'Fusible de ' + L.FUSIBLES.hay[i] })), sitios: R.fusSl.map((s, i) => ({ ...s, name: L.FUSIBLES.lineas[i] })), get: () => S().fus, cuando: () => !S().luz, alza: V(0, 0.03, 0.05),
    cambia() {
      J.fusLed();
      if (S().fus.includes(null)) return;
      if (L.fusiblesBien(S().fus)) { S().luz = true; save(); busy(1); wait(400).then(async () => { sfx('power'); for (let i = 0; i < 4; i++) { R.fusL[i].emissiveIntensity = 4; sfx('tick'); await wait(160); } J.luz(); bien('Se encienden todas a la vez, y el hotel entero hace un ruido, como quien se despereza.', 5000); J.asc(); busy(-1); if (J.ascListo()) J.puertas(0, 1); }); }
      else { busy(1); wait(350).then(async () => { sfx('chispa'); mal('Un chispazo, y a oscuras otra vez. Con que uno solo no sea el suyo, saltan todos.'); await wait(300); S().fus.fill(null); J.fusB.pinta(); J.fusLed(); save(); busy(-1); }); }
    }
  });
  J.fusB = J.bandejas.at(-1);
  J.fusLed = () => R.fusL.forEach((m, i) => { m.emissiveIntensity = S().luz ? 4 : S().fus[i] !== null ? 0.5 : 0; });

  hot(R.mpHit, 'K', 'Montaplatos', () => { visto('cena'); go('cena'); }, { r: 2.8 });
  J.cenaB = bandeja({ v: 'cena', z: 'K', fichas: R.platos.map((p, i) => ({ ...p, name: PLATO_N[i], rx: 0 })), sitios: R.cenaSl.map((s, i) => ({ ...s, name: `Hueco del ${L.CENA.cuartos[i]}` })), get: () => S().cena, cuando: () => !S().cenaO, alza: V(0, 0.02, 0.08), cambia() { } });
  hot(R.cenaPal.h, 'K', 'Palanca', async () => {
    if (busy()) return; sfx('lever'); tw(0.5, t => { R.cenaPal.br.rotation.x = 0.4 + Math.sin(t * Math.PI) * 0.9; });
    if (S().cena.includes(null)) return say('No se mueve. Aquí todavía hay alguien sin cenar.');
    if (!igual(S().cena, L.CENA.bien)) { const y = R.platos.map(p => p.g.position.y); tw(0.5, t => R.platos.forEach((p, i) => { if (S().cena.includes(i)) p.g.position.y = y[i] + Math.sin(t * Math.PI * 2) * 0.012; })); return mal('Sube un dedo, se lo piensa y vuelve a bajar. A alguien le estoy mandando la cena de otro.'); }
    S().cenaO = true; save(); busy(1); sfx('crank'); const y = R.platos.map(p => p.g.position.y); await tw(1.6, t => R.platos.forEach((p, i) => { if (S().cena.includes(i)) { p.g.position.y = y[i] + t * 0.9; p.g.visible = t < 0.75; } })); J.plomo(); bien('La bandeja sube traqueteando y se pierde en la pared. Debajo había algo escondido.'); busy(-1);
  }, { v: 'cena', when: () => !S().cenaO });
  J.plomo = () => { R.plomo.visible = S().cenaO && !S().con; R.platos.forEach((p, i) => p.g.visible = !(S().cenaO && S().cena.includes(i))); };
  hot(R.plomo.userData.hit, 'K', 'Pieza de plomo', () => { S().con = true; J.plomo(); tomar('contrapeso', 'Una pieza de plomo con una argolla. Casi se me cae, de lo que pesa.'); }, { v: 'cena', pri: 3, when: () => S().cenaO && !S().con });

  J.puertas = (piso, k, q) => { const a = R.asc.find(o => o.piso === piso); a.col.on = !k; a.ab = !!k; const m = t => a.puertas.forEach(p => { p.position.x = p.userData.x0 + p.userData.k * 0.6 * t; }); if (q) return m(k); sfx('reja'); const d = a.puertas[0].position.x === a.puertas[0].userData.x0 ? 0 : 1; return tw(0.9, t => m(lerp(d, k, t))); };
  J.asc = () => { for (const a of R.asc) { const on = S().luz; a.bots.forEach((b, i) => { b.lm.emissiveIntensity = !on ? 0 : S().viaje ? i === a.piso ? 4 : 0 : 0; }); } };
  hot(R.asc.find(a => !a.piso).reja, 'L', 'Puerta del ascensor', () => { visto('ascensor'); sfx('metal'); say('La reja está cerrada y no cede ni un dedo. Con las manos no la abro.', 3000); }, { when: () => !R.asc.find(a => !a.piso).ab });
  for (const a of R.asc) {
    const id = 'C' + a.piso, v = 'asc' + a.piso;
    hot(a.ph, id, 'Tablero del ascensor', () => { if (!S().viaje) visto('ascensor'); go(v); }, { r: 2.2 });
    a.bots.forEach((b, i) => hot(b.h, id, ['Planta baja', 'Primera', 'Segunda', 'Tercera'][i], async () => {
      if (busy()) return; pulsa(b.g); sfx('click');
      if (!S().viaje) {
        const s = S().sec; if (!s.length && i === 0) return say('En la planta baja ya estoy. El viaje empieza desde aquí.', 2600);
        s.push(i); b.lm.emissiveIntensity = 4;
        if (s.length < 5) { wait(450).then(() => { if (!S().viaje) b.lm.emissiveIntensity = 0; }); return; }
        busy(1); await wait(500);
        if (igual(s, L.VIAJE)) { S().viaje = true; S().sec = []; save(); bien('El suelo da un tirón. Parece que ya soy de la casa.'); await wait(900); busy(-1); await J.viaja(1); return; }
        S().sec = []; for (let k = 0; k < 2; k++) { a.bots.forEach(o => o.lm.emissiveIntensity = 3); await wait(160); a.bots.forEach(o => o.lm.emissiveIntensity = 0); await wait(120); } busy(-1); return mal('Las luces parpadean y se apagan todas. Ese no fue el último viaje.');
      }
      if (i === a.piso) return say('En esta planta ya estoy.', 1800);
      if (i === 2) return say('El motor lo intenta y se rinde. La segunda planta debe de llevar cerrada desde entonces.');
      if (i === 3 && !S().tercera) { if (!S().llave) return say('No hace ni caso. Al lado del botón hay una cerradura pequeña.'); S().tercera = true; save(); sfx('metal'); say('La llave entra sola, como si la usaran a diario.', 2200); await wait(500); }
      await J.viaja(i);
    }, { v }));
  }
  J.viaja = async i => {
    busy(1); const a = R.asc.find(o => o.piso === J.piso()), b = R.asc.find(o => o.piso === i);
    await J.puertas(a.piso, 0); a.bots.forEach((o, k) => o.lm.emissiveIntensity = k === i ? 4 : 0); sfx('motor');
    J.tiembla(2.6); await wait(1500); J.mueve(b.cx - a.cx, b.zf - a.zf, i); S().piso = i; if (i) S().subido = true; J.puertas(i, 0, 1); J.asc(); await wait(1000); sfx('campana'); await J.puertas(i, 1); busy(-1); await leave(1); save();
  };

  const mover = (o, ry, d = 1.5) => { const a = o.rotation.y; return tw(d, t => { o.rotation.y = lerp(a, ry, t); }); };
  hot(R.puertaHHit, 'G', 'Puerta de la 4', () => { S().puertaH = true; save(); sfx('creak'); mover(R.puertaH, Math.PI / 2 + 1.75); R.colH.on = false; }, { r: 2.6, when: () => !S().puertaH });
  const tapiada = async (p, ry, k) => { if (busy()) return; visto('bloques'); busy(1); sfx('creak'); await mover(p, ry + k, 0.9); say('Abro la puerta y detrás hay ladrillo. Alguien ha tapiado esto, o el cuarto se ha ido a otro sitio.'); await wait(1300); await mover(p, ry, 0.9); sfx('wood'); busy(-1); };
  hot(R.puertaRHit, 'G', 'Puerta del ropero', () => tapiada(R.puertaR, Math.PI / 2, 1.3), { r: 2.6, when: () => !S().blkO }); hot(R.puertaDHit, 'G', 'Puerta del director', () => tapiada(R.puertaD, 0, 1.3), { r: 2.6, when: () => !S().blkO });

  hot(R.blkHit, 'G', 'Maqueta de la planta', () => { visto('bloques'); go('blk'); }, { r: 2.6 });
  J.blkB = bandeja({
    v: 'blk', z: 'G', fichas: R.blk.map((b, i) => ({ ...b, name: i === 4 ? 'Centro' : i === 3 ? 'La 4, pegada' : 'Caja', home: R.blkP(i) })), sitios: Array.from({ length: 9 }, (_, i) => ({ p: R.blkP(i), h: new THREE.Mesh(R.blk[0].h.geometry, M.hit), name: '' })), get: () => S().blk.map((b, i) => i === 4 ? 4 : b), fijo: i => i === 4 || i === 3, cuando: () => !S().blkO, alza: V(0, 0.05, 0)
  });
  {
    const get = () => S().blk, F = R.blk; let sel = null; const B = J.blkB;
    B.pinta = q => F.forEach((f, i) => { const k = i === 4 ? 4 : get().indexOf(i), p = R.blkP(k).add(V(0, sel === i ? 0.045 : 0, 0)); const n = f.k = (f.k || 0) + 1; if (q) return f.g.position.copy(p); const a = f.g.position.clone(); tw(0.25, t => { if (f.k === n) f.g.position.lerpVectors(a, p, t); }); });
    B.suelta = () => { if (sel !== null) { sel = null; B.pinta(); } };
    for (const h of J.hots.filter(h => h.v === 'blk')) { const i = F.findIndex(f => f.h === h.o); if (i < 0) { h.when = () => false; continue; } h.act = () => { if (busy()) return; if (i === 3 || i === 4) return; if (sel === null) { sel = i; sfx('coge'); return B.pinta(); } if (sel !== i) { const A = get(), a = A.indexOf(sel), b = A.indexOf(i); A[a] = i; A[b] = sel; sfx('pone'); save(); } sel = null; B.pinta(); if (!L.bloquesFallos(A9()) && !S().blkO) { S().blkO = true; save(); busy(1); wait(500).then(async () => { sfx('stone'); J.tiembla(1.6); await wait(1300); bien('El agua echa a correr debajo de mis pies, y noto cómo el edificio entero se acomoda, igual que alguien que cambia de postura.', 5000); J.puertasG(); busy(-1); }); } }; }
    const A9 = () => get().map((b, i) => i === 4 ? null : b);
  }
  J.puertasG = q => { const o = S().blkO; R.ladrillo.forEach(l => l.visible = !o); R.colR.on = R.colD.on = !o; if (q) { R.puertaR.rotation.y = Math.PI / 2 - (o ? 1.75 : 0); R.puertaD.rotation.y = o ? -1.75 : 0; } else if (o) { sfx('creak'); mover(R.puertaR, Math.PI / 2 - 1.75); mover(R.puertaD, -1.75); } };

  hot(R.jarHit, 'G', 'La torre y el jardín', () => { visto('luz'); go('jar'); }, { r: 2.6 });
  J.lampara = q => { const { rum, alt } = S(); R.jardin.userData.sombra(rum, alt); const p = L.panelDeSol(rum, alt); J.hazP = p; R.haz(p?.col ?? 0, p?.fila ?? 0, !!p && !S().panel); U.sol.value = p && !S().panel ? 0.8 : S().panel ? 0.25 : 0; R.manR.k.rotation.y = -rum * Math.PI / 4; R.manA.k.rotation.y = -alt * 0.7; if (q) return R.lampPon(rum, alt); const c = R.lamp, a = c.lam.rotation.y, y = c.cab.position.clone(); R.lampPon(rum, alt); const b = c.lam.rotation.y, e = c.cab.position.clone(), k = c.k = (c.k || 0) + 1; let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; tw(0.3, t => { if (c.k === k) { c.lam.rotation.y = a + d * t; c.cab.position.lerpVectors(y, e, t); } }); };
  const gR = s => { S().rum = (S().rum + s + 8) % 8; sfx('tick'); save(); J.lampara(); }, gA = s => { const n = clamp(S().alt + s, 0, 3); if (n === S().alt) return sfx('metal'); S().alt = n; sfx('tick'); save(); J.lampara(); };
  const mitad = (o, f) => p => f(p.point.x >= o.getWorldPosition(V()).x ? 1 : -1);
  hot(R.manR.h, 'G', 'Girar la lámpara', mitad(R.manR.h, gR), { v: 'jar', ax: 'x', turn: gR }); hot(R.manA.h, 'G', 'Subir o bajar la lámpara', mitad(R.manA.h, gA), { v: 'jar', ax: 'x', turn: gA });

  hot(R.fotoHit, 'H', 'Mesa del proyector', () => { visto('fotos'); go(S().fotoO ? 'pan' : 'fotos'); }, { r: 2.6 });
  J.fotoB = bandeja({
    v: 'fotos', z: 'H', fichas: R.diapo.map((d, i) => ({ ...d, name: () => TOUCH ? 'Diapositiva' : 'Diapositiva', img: 'd' + i })), sitios: R.fotoSl.map((s, i) => ({ ...s, name: `Hueco ${i + 1}` })), get: () => S().foto, cuando: () => !S().fotoO, alza: V(0, 0.03, 0.02), sel: i => J.lupa(i === null ? null : IMG['d' + i]),
    cambia() {
      if (S().foto.includes(null)) return;
      if (igual(S().foto, [0, 1, 2, 3, 4])) { S().fotoO = true; save(); busy(1); wait(600).then(async () => { J.lupa(null); sfx('motor2'); J.pantalla(); bien(); await go('pan', 1.2); await wait(700); busy(-1); nuevo('diapos'); say('El proyector arranca con un ruido de tractor, pasa las cinco y se para en la última.', 5000); }); }
      else mal('El proyector carraspea y no enciende.', 2600);
    }
  });
  J.pantalla = () => { const m = R.pantalla.material, o = S().fotoO; m.map = o ? R.pantalla.userData.fotos : R.pantalla.userData.blanco ||= m.map; m.emissiveMap = m.map; m.emissive.setHex(o ? 0xffffff : 0); m.emissiveIntensity = o ? 0.7 : 0; m.needsUpdate = true; R.luzPan.i = o ? 2.6 : 0; };

  hot(R.timHit, 'R', 'Cuadro de timbres', () => { visto('timbres'); go('tim'); }, { r: 2.8 });
  J.bander = q => R.band.forEach((b, i) => { const a = b.rotation.z, d = S().tim[i] ? 0 : -Math.PI; if (q) b.rotation.z = d; else { const k = b.userData.k = (b.userData.k || 0) + 1; tw(0.25, t => { if (b.userData.k === k) b.rotation.z = lerp(a, d, t); }); } });
  R.cord.forEach((c, i) => hot(c.h, 'R', 'Cordón', () => {
    if (busy()) return; tw(0.3, t => { c.g.position.y = -0.19 - Math.sin(t * Math.PI) * 0.05; }); sfx('timbre'); S().tim = L.tirar(S().tim, i); save(); J.bander();
    if (igual(S().tim, L.TIMBRES.fin)) { S().timO = true; save(); busy(1); wait(500).then(async () => { bien('A mi derecha se abre de golpe la trampilla de la ropa sucia. Del susto casi arranco un cordón.'); sfx('wood'); await tw(0.7, t => J.trampa(t)); busy(-1); }); }
  }, { v: 'tim', when: () => !S().timO }));
  J.trampa = t => { R.tramp.rotation.y = -t * 1.9; R.agujas.visible = t > 0.02 && !S().ag; };
  hot(R.trampHit, 'R', () => S().timO ? S().ag ? 'Trampilla' : 'Dos agujas de reloj' : 'Trampilla de la ropa sucia', () => { if (!S().timO) return say('Está cerrada por dentro. Hay un cable que sale de aquí y va hasta el cuadro de los timbres.'); if (S().ag) return say('Dentro ya no queda nada.', 1800); S().ag = true; R.agujas.visible = false; tomar('agujas', 'Dos agujas de reloj, finas como alfileres, envueltas en una funda de almohada.'); }, { r: 2.6 });

  hot(R.papelera, 'D', 'Papelera', () => say('Hay dos cuñas de piedra partidas por la mitad. Se tomó la molestia de romperlas antes de tirarlas.'));
  R.paneles.forEach(p => hot(p.h, 'D', 'Panel de madera', async () => {
    visto('luz'); if (busy()) return;
    const da = J.hazP && !S().panel && J.hazP.col === p.c && J.hazP.fila === p.f;
    if (!da) { sfx('wood'); return say(J.hazP ? 'Le doy con los nudillos. Madera maciza.' : 'Pino barnizado, y está helado. No se mueve.', 2600); }
    if (p.c !== L.SOL.rumbo - 3 || p.f !== L.SOL.altura) { sfx('wood'); return say('Está templado, da gusto tocarlo. Pero detrás solo hay pared.', 3200); }
    S().panel = true; save(); busy(1); bien('La madera cruje, se abomba un poco y se abre sola. Igual que una piña.'); await tw(1.4, t => J.panel(t)); busy(-1); J.lampara();
  }, { r: 3, nm: 1, when: () => !(S().panel && p.c === L.SOL.rumbo - 3 && p.f === L.SOL.altura) }));
  J.panel = t => { const p = R.paneles.find(q => q.c === L.SOL.rumbo - 3 && q.f === L.SOL.altura); p.g.rotation.y = -t * 2.3; R.cajaG.visible = t > 0.01; };
  hot(R.cajaHit, 'D', 'Caja fuerte', () => { visto('caja'); go('caja'); }, { r: 2.8, when: () => S().panel });
  ruedas(R.cajW, 'caja', 'caja', 'D', () => !S().cajaO);
  hot(R.cajB.userData.hit, 'D', 'Abrir', async () => {
    if (busy()) return; pulsa(R.cajB); sfx('click');
    if (!igual(S().caja, L.CAJA.bien)) return mal('No se abre. Alguna de las tres respuestas no es verdad, y la caja no me va a decir cuál.');
    S().cajaO = true; save(); busy(1); await wait(400); sfx('lever'); bien(); await tw(1.4, t => J.cajaP(t)); busy(-1); say('Hay una carta, una llave y una casita con la luz encendida. ¿Quién deja una luz encendida cuarenta años dentro de una caja fuerte?', 5500);
  }, { v: 'caja', when: () => !S().cajaO });
  J.cajaP = t => { R.cajaP.rotation.y = -t * 1.95; R.c17.visible = t > 0.02 && !S().c17; R.llave3.visible = t > 0.02 && !S().llave; };
  hot(R.llave3.userData.hit, 'D', 'Llave', () => { S().llave = true; R.llave3.visible = false; tomar('llave', 'Una llave pequeña, con su etiqueta: «3.ª. Solo personal».'); }, { v: 'caja', pri: 3, when: () => S().cajaO && !S().llave });
  hot(R.c17h, 'D', 'Habitación en miniatura', () => { S().c17 = true; R.c17.visible = false; tomar('cuarto', S().papers.includes('confesion') ? 'La cojo por abajo, con las dos manos. Dentro hay alguien tarareando, y yo dejo de respirar.' : 'Es un cuarto de la maqueta, y pesa más de lo que debería. Me lo acerco a la cara. Dentro hay alguien tarareando.'); }, { v: 'caja', pri: 3, when: () => S().cajaO && !S().c17 });

  hot(R.crHit, 'T', 'Mesa de luz', () => { visto('cristales'); go('cr'); }, { r: 2.6 });
  const mz = new THREE.Matrix4(), eje = V(0, 1, 0);
  J.cristal = (i, q) => { const [g, f] = S().cr[i], o = R.crist[i], qf = new THREE.Quaternion().setFromAxisAngle(eje, -g * Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), f * Math.PI)); if (q) return o.quaternion.copy(qf); const a = o.quaternion.clone(), y = 0.006 + i * 0.003, k = o.userData.k = (o.userData.k || 0) + 1; tw(0.35, t => { if (o.userData.k === k) { o.quaternion.slerpQuaternions(a, qf, t); o.position.y = y + Math.sin(t * Math.PI) * 0.06; } }); };
  R.crB.forEach(b => hot(b.h, 'T', b.k === 'g' ? `Girar el cristal ${b.i + 1}` : `Dar la vuelta al cristal ${b.i + 1}`, () => {
    if (busy()) return; const c = S().cr[b.i]; if (b.k === 'g') c[0] = (c[0] + 1) % 4; else { c[0] = (4 - c[0]) % 4; c[1] ^= 1; } sfx('glass'); save(); J.cristal(b.i);
    if (L.cristalesBien(S().cr)) { S().crO = true; save(); busy(1); wait(600).then(() => { busy(-1); bien('Las líneas casan por fin. Es la montaña vista desde arriba, y está llena de cruces.', 5000); nuevo('plano'); J.cruces(); }); }
  }, { v: 'cr', when: () => !S().crO }));
  J.cruces = () => { R.cruces.visible = S().crO; R.mesaLuz.color.setHex(S().crO ? 0xfff2cc : 0xe6dabf); };

  hot(R.silHit, 'T', 'Tubos para hablar', () => { visto('silbatos'); go('sil'); }, { r: 2.8 });
  hot(R.peH, 'T', () => S().peana ? 'Peana' : 'Peana vacía', () => { if (S().peana) return say('Está bien puesta. La luz de la ventana ni ha parpadeado.', 2400); if (!S().c17) return say('Una peana vacía con un tubo que acaba justo encima. Aquí se ponía algo del tamaño de una habitación pequeña.'); S().peana = true; save(); sfx('pone'); J.peana(); say('La dejo en la peana con mucho cuidado. El tubo le queda justo encima del tejado.'); }, { v: 'sil', when: () => !S().puesta });
  J.peana = () => { R.pe17.visible = S().peana && !S().puesta; J.cuaderno(); };
  J.silV = () => R.silL.forEach((d, i) => d.forEach((m, k) => { m.visible = (S().talk ? L.LLAMADA : S().sil)[i] === k + 1; }));
  const TB = { luna: 'de la luna', pino: 'del pino', llave: 'de la llave', copa: 'de la copa', pez: 'del pez', sol: 'del sol', casa: 'de la casa', hoja: 'de la hoja' };
  R.silb.forEach(s => hot(s.h, 'T', 'Tubo ' + TB[L.PIANO.formas[s.l - 1]], async () => {
    if (busy()) return; J.silba(s.l); tw(0.2, t => { s.g.position.z = 0.06 + Math.sin(t * Math.PI) * 0.02; });
    if (S().talk) return; const p = S().sil; p.push(s.l); J.silV(); if (p.length < 4) return;
    busy(1); await wait(600); const ok = igual(p, L.LLAMADA); S().sil = [];
    if (!ok) { busy(-1); J.silV(); return mal('Espero con la oreja pegada al tubo. No contesta nadie. Pruebo otra vez desde el principio.', 2800); }
    if (!S().peana) { busy(-1); J.silV(); return say('La llamada es esta, seguro. Pero el tubo del 17 acaba en una peana vacía, y ahí falta el cuarto.', 5500); }
    S().talk = true; save(); bien(); await wait(1500); busy(-1); nuevo('charla'); read('charla');
  }, { v: 'sil' }));

  hot(R.relHit, 'T', 'Reloj de pie', () => { visto('reloj'); if (S().colO) return say('Este reloj ya ha hecho todo lo que tenía que hacer.', 3000); if (S().relO) return say('Las agujas se han quedado en las doce menos veinte y ya no se mueven. Para ir y volver entre hoy y aquella noche está el reloj pequeño, en la pared del ala, a la izquierda según se entra.', 6500); if (S().ag && !S().puestaA) { S().puestaA = true; save(); sfx('pone'); J.relojT(); J.cuaderno(); say('Contengo la respiración, como siempre con las cosas así de finas, y las dos agujas entran a la primera.'); } go('rel'); }, { r: 2.6 });
  J.relojT = () => { R.relC.visible = S().puestaA; const r = S().rel, h = r[0] * 10 + r[1], m = r[2] * 10 + r[3]; R.relC.userData.pon(h, m); R.relE.userData.pon(...(S().ep ? [23, 40] : [9, 15])); };
  ruedas(R.relW, 'rel', 'rel', 'T', () => !S().relO, () => J.relojT());
  hot(R.relB.userData.hit, 'T', 'Poner en hora', async () => {
    if (busy()) return; pulsa(R.relB); sfx('click'); if (!S().puestaA) return say('Un reloj sin agujas. Así no hay hora que valga.');
    const r = S().rel, h = r[0] * 10 + r[1], m = r[2] * 10 + r[3]; if (h > 23 || m > 59) return mal('Esa hora no la tiene ningún reloj.', 2200);
    if (!igual(r, L.RELOJ)) { sfx('campana'); return say('Da la hora con mucha solemnidad. Miro por la puerta del ala y todo sigue igual. A esa hora no pasó nada que haya que recordar.', 4500); }
    S().relO = true; S().ep = 1; save(); busy(1); sfx('campana'); await wait(500); await J.epoca(1); bien('Ha dejado de entrar viento por la puerta del ala. Donde antes había monte ahora hay un pasillo, con su papel pintado y sus cortinas.', 6000); busy(-1);
  }, { v: 'rel', when: () => !S().relO });

  J.alaVis = () => { const s = S(), entera = s.colO, noche = !entera && s.ep === 1; R.ala.I.visible = entera || noche; R.ala.N.visible = noche; R.ala.D.visible = !entera && !noche; R.colFinD.on = R.ala.D.visible; R.colFinN.on = noche; R.colFinI.on = true; R.armG.visible = !R.ala.D.visible; R.vacio.visible = !s.puesta && !R.ala.D.visible; R.vacio.material.color.setHex(noche ? 0xc8d8ea : 0x05070c); R.p17.visible = s.puesta; R.rendija.visible = s.puesta; R.fecha.visible = R.ala.D.visible || entera && s.rop === 1; const x = ROPX[s.rop]; R.rop.position.x = R.ropC.position.x = x; R.colRop.x0 = x - 0.7; R.colRop.x1 = x + 0.7; R.colRop.on = true; R.cunaM.visible = s.armO && !s.cuna; const c = entera ? 0xffc890 : noche ? 0x9db8e8 : 0x8fb0e8; R.lE.forEach(l => { l.c.setHex(c); l.i = entera ? 3.6 : noche ? 3.2 : 1.8; }); R.haloE.forEach(h => h.visible = entera); J.relojT(); };
  J.epoca = async n => { sfx('epoca'); await J.fundido(0.45, 1, '#dce8f8'); S().ep = n; save(); J.alaVis(); J.vis(); await wait(120); await J.fundido(0.9, 0); };
  hot(R.relEHit, 'E', 'Reloj del ala', async () => { if (busy()) return; if (!S().relO) return say('Está parado en las nueve y cuarto. En el taller hay uno igual, pero mucho más grande.'); if (S().colO) return say('Se ha parado, esta vez del todo. Creo que ya ha dicho lo que tenía que decir.'); busy(1); await J.epoca(S().ep ^ 1); busy(-1); if (!J.dicho('ep' + S().ep)) say(S().ep ? 'Aquella noche. Los copos se han quedado quietos en el aire, y al fondo la nieve entra por la pared sin acabar de entrar.' : 'Hoy, otra vez. El viento, las ruinas y mis manos heladas.', 3500); }, { r: 2.6 });
  const enD = () => !S().colO && S().ep === 0, enN = () => !S().colO && S().ep === 1;
  hot(R.ropHit, 'E', 'Ropero', async () => { if (busy()) return; visto('armario'); if (S().rop) return say('No da más de sí. Pega contra la columna.'); S().rop = 1; save(); busy(1); sfx('arrastra'); const a = ROPX[0], b = ROPX[1]; await tw(1.3, t => { R.rop.position.x = lerp(a, b, t); }); J.alaVis(); busy(-1); say(S().colO ? 'Empujo con la espalda y acaba corriendo. Detrás se ha soltado el papel, y debajo hay algo escrito a lápiz.' : 'Empujo con la espalda y acaba corriendo. Detrás solo hay papel pintado, impecable.'); }, { r: 2.6, when: () => enN() || S().colO });
  hot(R.ropCHit, 'E', 'Ropero caído', () => { visto('armario'); say(S().rop ? 'Está hinchado de agua y encajado contra la pared, justo donde lo dejé yo hace cuarenta años. O hace un rato.' : 'Se cayó contra la pared y el hielo ha hecho el resto. No lo muevo ni con una palanca.'); }, { r: 2.6, when: enD });
  hot(R.fechaHit, 'E', 'Pared', () => { go('fecha'); if (!S().papers.includes('fecha')) wait(900).then(() => nuevo('fecha')); }, { r: 2.6, when: () => (enD() || S().colO) && S().rop === 1 });
  hot(R.armHit, 'E', () => 'Armario de incendios', () => { visto('armario'); if (enD()) return say('La nieve lo dejó como una lata pisada. Aquí ya no queda nada que abrir.'); go('arm'); }, { r: 2.6 });
  ruedas(R.armW, 'arm', 'arm', 'E', () => !S().armO);
  hot(R.armB.userData.hit, 'E', 'Abrir', async () => { if (busy()) return; pulsa(R.armB); sfx('click'); if (!igual(S().arm, L.ARMARIO)) return mal('Sigue cerrado.', 1800); S().armO = true; save(); busy(1); bien(); sfx('metal'); await tw(1.1, t => J.armario(t)); busy(-1); }, { v: 'arm', when: () => !S().armO });
  J.armario = t => { R.armP.rotation.y = -t * 1.95; R.cunaM.visible = t > 0.02 && !S().cuna; };
  hot(R.cunaH, 'E', 'Cuña de piedra', () => { S().cuna = true; R.cunaM.visible = false; tomar('cuna', 'La cuña de don Evaristo. Le doy la vuelta y debajo pone, a lápiz: «La buena. No tirar».'); J.ladB.pinta(1); J.ladV(); }, { v: 'arm', pri: 3, when: () => S().armO && !S().cuna });

  hot(R.wingHit, 'T', 'Maqueta del ala este', () => { visto('columnas'); go('ala'); }, { r: 2.6 });
  J.colB = bandeja({
    v: 'ala', z: 'T', fichas: R.cols.map((c, i) => ({ ...c, name: () => `Columna de ${L.COLUMNAS.capiteles[L.COLUMNAS.piezas[i][0]]}, basa ${L.COLUMNAS.basas[L.COLUMNAS.piezas[i][1]]}` })), sitios: R.colSl.map((s, i) => ({ ...s, name: `Sitio de la columna ${i + 1}` })), get: () => S().col, cuando: () => !S().colO, alza: V(0, 0.035, 0),
    cambia() {
      if (S().col.includes(null)) return;
      if (!L.columnasBien(S().col)) { sfx('stone2'); const w = R.cols.map(c => c.g.rotation.z); tw(0.5, t => R.cols.forEach((c, i) => { if (S().col.includes(i)) c.g.rotation.z = w[i] + Math.sin(t * Math.PI * 4) * 0.05 * (1 - t); })); return mal('La maqueta tiembla y cruje, y yo aparto las manos. Alguna columna no va donde la he puesto.'); }
      S().colO = true; S().ep = 0; save(); busy(1); wait(400).then(async () => { sfx('stone'); J.tiembla(2.2); await wait(1700); J.alaVis(); J.vis(); bien('El suelo retumba, y luego se hace un silencio enorme. Por la puerta del ala entra luz de pasillo.', 5500); busy(-1); });
    }
  });
  const pie17 = () => {
    if (S().puesta) return;
    if (!S().c17) return say('Al final del pasillo hay un hueco cuadrado, muy limpio. Aquí falta una habitación entera.');
    if (!S().colO) return say('Todavía no. El ala no se tiene en pie, y si la pongo ahora se cae con ella dentro.');
    if (!S().ladO) return say('El ala aguanta, pero la nieve sigue ahí arriba, esperando a que alguien se despiste. Si la pongo ahora vuelve a pasar lo mismo.', 5500);
    if (!S().talk) return say('No pienso moverla sin hablar antes con quien esté ahí dentro.');
    S().puesta = true; save(); busy(1); sfx('pone'); R.m17.visible = true; J.peana(); J.cuaderno(); tw(1, t => { R.m17.position.y = 0.014 + (1 - t) * 0.2; }).then(async () => { sfx('stone2'); await wait(500); bien('Por abajo, Nuria, por abajo. La dejo en su hueco y no se me cae. Al final del pasillo hay una puerta que antes no estaba.', 6500); J.alaVis(); J.vis(); busy(-1); });
  };
  hot(R.hueco17, 'T', () => S().puesta ? 'La 17' : S().c17 ? 'Poner la habitación' : 'Hueco vacío', pie17, { v: 'ala', when: () => !S().puesta });

  hot(R.ladHit, 'T', 'Maqueta de la ladera', () => { visto('ladera'); if (!S().cuna) { visto('armario'); return say('Aquí falta la cuña de piedra, y sin ella da igual cómo ponga lo demás. Don Evaristo la guardó en el armario de incendios del ala este. Primero la cuña.', 6000); } go('lad'); }, { r: 2.6 });
  const RK = L.LADERA.rocas, nomL = { c: 'Cuña', p: 'Pinar', m: 'Muro' };
  const orient = i => { const f = R.lad[i]; return f.t === 'm' ? S().gir[i] ? 'r' : 'l' : f.t; };
  J.ladB = bandeja({
    v: 'lad', z: 'T', fichas: R.lad.map((f, i) => ({ ...f, name: () => { const en = J.ladB?.sel === i; return nomL[f.t] + (f.t === 'm' && en ? ' (otra vez para girarlo)' : ''); }, hay: () => f.t !== 'c' || S().cuna, alt: f.t === 'm' ? () => { S().gir[i] ^= 1; } : null, gira: q => { const en = S().lad.includes(i), b = f.t === 'm' ? (S().gir[i] ? -1 : 1) * 0.6 : 0, a = f.v.rotation.y; f.v.rotation.x = en ? 0.4 : 0; f.v.rotation.order = 'XYZ'; if (q) f.v.rotation.y = b; else tw(0.2, t => { f.v.rotation.y = lerp(a, b, t); }); } })),
    sitios: RK.map(k => ({ p: R.rocas[k].p, h: R.rocas[k].h, name: 'Roca' })), get: () => S().lad, cuando: () => !S().ladO && S().crO, alza: V(0, 0.045, 0.01)
  });
  J.ladV = () => { R.lad.forEach(f => f.g.visible = f.t !== 'c' || S().cuna); };
  const puesto = () => { const o = {}; S().lad.forEach((i, k) => { if (i !== null) o[RK[k]] = orient(i); }); return o; };
  const arriba = () => { const p = []; L.LADERA.nieve.forEach((n, x) => { for (let k = 0; k < n; k++) p.push([x, k]); }); return p; };
  const alto = (x, y, k) => R.sup(x, y).add(V((k - 0.5) * 0.03 * (k % 2 ? 1 : 1), 0.02, k > 1 ? -0.028 : 0));
  J.bolas = fin => { const p = arriba(); R.bolas.forEach((b, i) => { b.visible = true; b.scale.setScalar(1); if (fin) { const q = [0, 0, 0, 6, 6, null, null][i]; if (q === null) { b.visible = false; return; } const k = i < 3 ? i - 1 : i - 3.5; b.position.set((q - 3) * 0.108 + k * 0.032, 0.036, 0.255); return; } b.position.copy(alto(p[i][0], -0.75, p[i][1])); }); };
  hot(R.suelta.h, 'T', 'Soltar la nieve', async () => {
    if (busy()) return; J.ladB.suelta(); if (!S().crO) return say('No sé dónde hay roca y dónde solo hay nieve. Sin un plano de la ladera, esto es jugar a adivinar.');
    busy(1); sfx('lever'); tw(0.5, t => { R.suelta.br.rotation.x = -0.5 + Math.sin(t * Math.PI) * 1; }); const o = puesto(), r = L.alud(o); let B = arriba().map(([x, k], i) => ({ x, k, b: R.bolas[i] })); sfx('alud');
    for (let y = 0; y < 7; y++) { const sal = [], cu = {}; for (const [a, d, q] of r.pasos[y]) { const de = B.filter(b => b.x === a && !b.y).slice(0, q); de.forEach(b => { b.y = 1; sal.push([b, d]); }); } const fuera = B.filter(b => !b.y); fuera.forEach(b => { b.b.visible = false; }); B = sal.map(([b, d]) => { const k = cu[d] = (cu[d] ?? -1) + 1; const a = b.b.position.clone(), z = R.sup(d, y + (y === 6 ? 0.6 : 0.35)).add(V((k % 3 - 1) * 0.026 * (r.pasos[y].length ? 1 : 1), 0.02 + (k / 3 | 0) * 0.024, 0)); return { x: d, k, b: b.b, a, z }; }); await tw(0.34, t => B.forEach(b => b.b.position.lerpVectors(b.a, b.z, t)), t => t); }
    const cu = {}; B.forEach(b => { const k = cu[b.x] = (cu[b.x] ?? -1) + 1; b.a = b.b.position.clone(); b.z = V((b.x - 3) * 0.108 + (k % 3 - 1) * 0.03, 0.036 + (b.x > 0 && b.x < 6 ? 0.045 : 0) + (k / 3 | 0) * 0.03, 0.255); }); await tw(0.3, t => B.forEach(b => b.b.position.lerpVectors(b.a, b.z, t)));
    if (r.bien) { S().ladO = true; save(); bien('La nieve se aparta, pasa por los dos lados y se pierde en los barrancos. Tenía usted razón, don Evaristo. La tuvo siempre.', 6000); busy(-1); return; }
    const hot0 = r.mal.filter(x => x > 0 && x < 6).length, bar = r.mal.filter(x => x === 0 || x === 6).length, imp = r.choques.some(c => c[2] === 'impar'), fu = r.choques.some(c => c[2] === 'fuera'); sfx('stone2');
    mal(imp ? 'La cuña ha reventado. Le ha llegado un montón que no se podía partir por la mitad.' : hot0 ? 'La nieve ha caído encima del hotel. Es solo una maqueta, y aun así me tapo la boca.' : bar ? 'El hotel se ha salvado por los pelos, pero uno de los barrancos se ha desbordado.' : fu ? 'La nieve se ha salido por un lado de la ladera.' : 'No ha salido bien.', 4200); await wait(1500); J.bolas(); busy(-1);
  }, { v: 'lad', when: () => !S().ladO });

  hot(R.p17Hit, 'E', 'Puerta de la 17', () => { if (busy()) return; if (!S().charla) { S().charla = true; save(); nuevo('charla2'); return read('charla2', () => J.decide()); } J.decide(); }, { r: 3, when: () => S().puesta });

  J.luz = q => { const o = S().luz; BOMBILLA.lista.forEach(({ m, k }) => { m.emissiveIntensity = o ? k : 0; }); for (const h of [...R.haloL, ...R.haloS, ...R.haloK, ...R.haloG, ...R.haloH, ...R.haloR, ...R.haloD]) h.visible = o; mA.lz.material.emissiveIntensity = o ? 3 : 0; LIGHTS.forEach(l => { if (l.luz) l.off = !o; }); J.fusLed(); };
  J.sync = () => {
    const s = S(); J.vitrina(s.vitO ? 1 : 0); mA.pS.rotation.y = Math.PI / 2 + (s.puertaS ? 1.7 : 0); R.puertaS.rotation.y = Math.PI / 2 + (s.puertaS ? 1.75 : 0); R.colS.on = !s.puertaS; mA.pK.rotation.y = s.salO ? 1.8 : 0; R.puertaK.rotation.y = s.salO ? 1.8 : 0; R.colK.on = !s.salO; J.muebles(1);
    mA.cab.visible = s.puestoC; mA.con.visible = s.puestoP; J.cajon(s.piaO ? 1 : 0); J.luz(); J.plomo(); s.sec = []; s.sil = []; s.pia = []; J.silV();
    for (const a of R.asc) J.puertas(a.piso, a.piso === 0 && !s.viaje ? +J.ascListo() : a.piso === s.piso ? 1 : 0, 1); J.asc();
    R.puertaH.rotation.y = Math.PI / 2 + (s.puertaH ? 1.75 : 0); R.colH.on = !s.puertaH; J.puertasG(1); J.lampara(1); J.pantalla(); J.bander(1); J.trampa(s.timO ? 1 : 0); J.panel(s.panel ? 1 : 0); J.cajaP(s.cajaO ? 1 : 0);
    for (let i = 0; i < 4; i++) J.cristal(i, 1); J.cruces(); J.peana(); J.relojT(); J.armario(s.armO ? 1 : 0); R.m17.visible = s.puesta; J.alaVis(); J.ladV(); J.bolas(s.ladO); J.bandejas.forEach(b => { b.sel = null; b.pinta(1); });
    for (const [W, k] of [[R.vitW, 'vit'], [R.cajW, 'caja'], [R.relW, 'rel'], [R.armW, 'arm']]) W.forEach((w, i) => { w.userData.spin.rotation.x = w.userData.angle(s[k][i]); });
  };
}
