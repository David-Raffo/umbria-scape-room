import assert from 'node:assert/strict';
import * as L from '../public/logic.js';

const informe = [];
const anota = (t, x) => informe.push(`${t}: ${x}`);
const variaciones = function* (n, k, previo = []) {
  if (previo.length === k) { yield previo; return; }
  for (let i = 0; i < n; i++) if (!previo.includes(i)) yield* variaciones(n, k, [...previo, i]);
};

{
  const q = [[L.SALON.inicio, 0]], v = new Set([L.SALON.inicio.join()]);
  let min = null, vistos = 0;
  while (q.length) {
    const [o, d] = q.shift();
    vistos++;
    if (L.hayPaso(o)) { min = d; break; }
    for (let i = 0; i < o.length; i++) for (const s of [-1, 1]) if (L.puedeMover(o, i, s)) {
      const n = o.slice();
      n[i] += s;
      if (!v.has(n.join())) { v.add(n.join()); q.push([n, d + 1]); }
    }
  }
  assert.ok(min >= 15);
  anota('Salón', `${min} movimientos como mínimo, ${vistos} posiciones exploradas`);
}
{
  const [a, b, c] = L.PIANO.compases, otra = x => x.slice().reverse().map(v => v + 1);
  assert.deepEqual(otra(a), b);
  assert.deepEqual(otra(b), c);
  assert.deepEqual(otra(c), L.PIANO.fin);
  assert.deepEqual(b.map(v => v + 2), L.PIANO.fin);
  anota('Piano', 'las dos formas de ver la serie dan el mismo final');
}
{
  const n = [...variaciones(L.FUSIBLES.hay.length, 4)].filter(L.fusiblesBien);
  assert.equal(n.length, 1);
  anota('Fusibles', `1 solución entre ${[...variaciones(7, 4)].length}`);
}
{
  const C = L.CENA.cuartos, sol = [];
  for (const g of variaciones(5, 5)) {
    const [an, fa, ur, qu, ll] = g.map(i => C[i]), P = L.planta;
    if (P(ur) !== 2 || P(qu) !== 2 || qu < ur) continue;
    if ([an, fa, ur, qu].some(x => P(x) === P(ll))) continue;
    if (an > Math.min(fa, ur, qu, ll)) continue;
    for (const p of variaciones(6, 5)) {
      const [pan, pfa, pur, pqu, pll] = p;
      if (pan !== 0) continue;
      const seg = [pur, pqu].sort().join();
      if (seg !== '1,2' || pqu === 1) continue;
      if (pll !== 4) continue;
      if (p.includes(5)) continue;
      const porCuarto = C.map(c => [an, fa, ur, qu, ll].indexOf(c)).map(i => p[i]);
      sol.push(porCuarto.join());
    }
  }
  assert.deepEqual(sol, [L.CENA.bien.join()]);
  anota('Cena', '1 solución entre 86400 repartos');
}
assert.deepEqual(L.VIAJE, [2, 1, 3, 2, 0]);
anota('Ascensor', `1 solución entre ${4 ** 5}`);
{
  let n = 0;
  const libres = L.BLOQUES.huecos.filter(i => i !== L.BLOQUES.fijo);
  for (const v of variaciones(7, 7)) {
    const p = Array(9).fill(null);
    p[3] = 3;
    libres.forEach((h, i) => p[h] = libres[v[i]]);
    if (!L.bloquesFallos(p)) { n++; assert.deepEqual(p, [0, 1, 2, 3, null, 5, 6, 7, 8]); }
  }
  assert.equal(n, 1);
  assert.ok(L.bloquesFallos(L.BLOQUES.inicio) > 4);
  anota('Bloques', '1 solución entre 5040');
}
{
  const F = L.FOTOS;
  const n = [...variaciones(5, 5)].filter(o => o.every((f, i) => {
    if (!i) return true;
    const a = o[i - 1];
    return F.nieve[a] < F.nieve[f] || F.nieve[a] === F.nieve[f] && F.vela[a] > F.vela[f];
  }));
  assert.equal(n.length, 1);
  assert.deepEqual(n[0], [0, 1, 2, 3, 4]);
  anota('Fotos', '1 orden posible entre 120');
}
{
  let n = 0;
  const usos = [];
  for (let m = 0; m < 64; m++) {
    let b = L.TIMBRES.inicio;
    for (let i = 0; i < 6; i++) if (m >> i & 1) b = L.tirar(b, i);
    if (b.join() === L.TIMBRES.fin.join()) { n++; usos.push(m.toString(2).split('1').length - 1); }
  }
  assert.equal(n, 1);
  assert.ok(usos[0] >= 3);
  anota('Timbres', `1 combinación entre 64, con ${usos[0]} cordones`);
}
{
  let n = 0;
  for (let r = 0; r < L.SOL.rumbos; r++) for (let a = 0; a < L.SOL.alturas; a++) if (r === L.SOL.rumbo && a === L.SOL.altura) { n++; assert.ok(L.panelDeSol(r, a)); }
  assert.equal(n, 1);
  anota('Luz', '1 posición entre 32');
}
{
  const h = '23:42'.split(':').map(Number), t = h[0] * 60 + h[1] - L.RELOJ_ADELANTA;
  assert.equal(L.CAJA.cuando[L.CAJA.bien[2]], `${t / 60 | 0}:${t % 60}`);
  assert.equal(L.CAJA.quien[L.CAJA.bien[0]], 'Elisa');
  assert.equal(L.CAJA.donde[L.CAJA.bien[1]], '17');
  anota('Caja fuerte', `1 solución entre ${8 * 6 * 8}`);
}
assert.deepEqual(L.LLAMADA, [4, 7, 5, 6]);
anota('Silbatos', `1 solución entre ${8 ** 4}`);
{
  let n = 0;
  for (const v of variaciones(9, 6)) if (L.columnasBien(v)) n++;
  assert.equal(n, 1);
  const soloCapitel = [...variaciones(9, 6)].filter(v => v.every((k, i) => L.COLUMNAS.piezas[k][0] === L.COLUMNAS.sitio[i][0])).length;
  const soloBasa = [...variaciones(9, 6)].filter(v => v.every((k, i) => L.COLUMNAS.piezas[k][1] === L.COLUMNAS.sitio[i][1])).length;
  assert.ok(soloCapitel > 1 && soloBasa > 1);
  anota('Columnas', `1 solución entre 60480; con una sola época quedan ${soloCapitel} o ${soloBasa}`);
}
{
  let n = 0, total = 0;
  const c = {}, A = L.LADERA.rocas;
  (function pon(i, cu, pi, mu) {
    if (!cu && !pi && !mu || i === A.length) { total++; if (L.alud(c).bien) { n++; assert.deepEqual({ ...c }, L.LADERA.bien); } return; }
    const k = A[i];
    pon(i + 1, cu, pi, mu);
    if (cu) { c[k] = 'c'; pon(i + 1, 0, pi, mu); }
    if (pi) { c[k] = 'p'; pon(i + 1, cu, 0, mu); }
    if (mu) for (const d of ['l', 'r']) { c[k] = d; pon(i + 1, cu, pi, mu - 1); }
    delete c[k];
  })(0, 1, 1, 4);
  assert.equal(n, 1);
  anota('Ladera', `1 solución entre ${total} montajes`);
}
console.log(informe.join('\n'));
