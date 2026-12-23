export const VITRINA = [2, 3, 4, 0];

export const SALON = {
  n: 6,
  puerta: [5, 3],
  cocina: [1, 0],
  fijo: [[4, 4], [5, 4], [4, 5], [5, 5]],
  piezas: [
    { t: 'aparador', d: 0, f: 0, n: 2 },
    { t: 'bancoLargo', d: 1, f: 2, n: 3 },
    { t: 'vitrinaCopas', d: 1, f: 5, n: 2 },
    { t: 'sofa', d: 1, f: 3, n: 2 },
    { t: 'mesaBuffet', d: 0, f: 5, n: 2 },
    { t: 'sillas', d: 0, f: 3, n: 2 },
    { t: 'aparador', d: 0, f: 0, n: 2 },
    { t: 'sofa', d: 1, f: 1, n: 2 }
  ],
  inicio: [0, 1, 1, 3, 1, 0, 3, 1]
};

export const celdas = (p, o) => Array.from({ length: p.n }, (_, i) => p.d ? [p.f, o + i] : [o + i, p.f]);

export function ocupado(pos) {
  const g = new Map(), k = (x, y) => y * SALON.n + x;
  for (const [x, y] of SALON.fijo) g.set(k(x, y), 'fijo');
  g.set(k(...SALON.puerta), 'puerta');
  SALON.piezas.forEach((p, i) => celdas(p, pos[i]).forEach(([x, y]) => g.set(k(x, y), i)));
  return g;
}

export function puedeMover(pos, i, s) {
  const p = SALON.piezas[i], e = s < 0 ? pos[i] - 1 : pos[i] + p.n;
  if (e < 0 || e >= SALON.n) return false;
  const [x, y] = p.d ? [p.f, e] : [e, p.f];
  return !ocupado(pos).has(y * SALON.n + x);
}

export function hayPaso(pos) {
  const g = ocupado(pos), n = SALON.n, cola = [SALON.puerta], vistos = new Set([SALON.puerta[1] * n + SALON.puerta[0]]);
  while (cola.length) {
    const [x, y] = cola.shift();
    if (x === SALON.cocina[0] && y === SALON.cocina[1]) return true;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + a, Y = y + b, k = Y * n + X;
      if (X < 0 || Y < 0 || X >= n || Y >= n || vistos.has(k) || g.has(k)) continue;
      vistos.add(k);
      cola.push([X, Y]);
    }
  }
  return false;
}

export const PIANO = {
  formas: ['luna', 'pino', 'llave', 'copa', 'pez', 'sol', 'casa', 'hoja'],
  compases: [[1, 4, 2, 3], [4, 3, 5, 2], [3, 6, 4, 5]],
  fin: [6, 5, 7, 4]
};

export const FUSIBLES = {
  lineas: ['Vestíbulo', 'Salón', 'Cocina', 'Ascensor'],
  hay: [8, 10, 11, 12, 13, 14, 15],
  gasto: { aplique: 1, arana: 4, radio: 2, nevera: 3, horno: 6, motor: 12, bombilla: 1 },
  aparatos: [{ arana: 1, aplique: 4, radio: 1 }, { arana: 2, aplique: 6 }, { nevera: 1, horno: 1, aplique: 2 }, { motor: 1, bombilla: 1 }]
};
export const consumo = i => Object.entries(FUSIBLES.aparatos[i]).reduce((s, [k, n]) => s + FUSIBLES.gasto[k] * n, 0);
export const fusiblesBien = puestos => puestos.every((f, i) => f !== null && FUSIBLES.hay[f] === consumo(i));

export const CENA = {
  cuartos: [2, 4, 9, 11, 14],
  platos: ['cordero', 'trucha', 'sopa', 'tortilla', 'manzana', 'caldo'],
  bien: [0, 3, 1, 2, 4],
  gente: { ansurez: 2, fabra: 4, urrutia: 9, quintela: 11, lledo: 14 }
};
export const planta = c => c <= 6 ? 1 : c <= 12 ? 2 : 3;
export const VIAJE = [planta(CENA.gente.quintela), planta(CENA.gente.fabra), planta(CENA.gente.lledo), planta(CENA.gente.urrutia), 0];

export const BLOQUES = {
  centro: [1, 1, 1, 1],
  sitio: [[0, 1, 0, 0], [0, 0, 1, 1], [0, 1, 1, 0], [0, 1, 2, 0], null, [1, 0, 1, 1], [2, 1, 0, 1], [1, 1, 0, 1], [1, 0, 0, 1]],
  borde: { '6O': 1, '2E': 1 },
  huecos: [0, 1, 2, 3, 5, 6, 7, 8],
  fijo: 3,
  inicio: [7, 5, 0, 3, null, 8, 1, 2, 6]
};
export function bloquesFallos(p) {
  const T = p.map((b, i) => i === 4 ? BLOQUES.centro : b === null ? null : BLOQUES.sitio[b]);
  let mal = 0;
  for (let i = 0; i < 9; i++) {
    if (!T[i]) { mal++; continue; }
    const x = i % 3, y = i / 3 | 0;
    if (x < 2) { if (T[i + 1] && T[i][1] !== T[i + 1][3]) mal++; } else if (T[i][1] !== (BLOQUES.borde[i + 'E'] || 0)) mal++;
    if (y < 2) { if (T[i + 3] && T[i][2] !== T[i + 3][0]) mal++; } else if (T[i][2]) mal++;
    if (x === 0 && T[i][3] !== (BLOQUES.borde[i + 'O'] || 0)) mal++;
    if (y === 0 && T[i][0]) mal++;
  }
  return mal;
}

export const FOTOS = {
  nieve: [1, 1, 2, 3, 3],
  vela: [2, 1, 5, 4, 3],
  bandeja: [2, 0, 4, 1, 3]
};

export const SOL = { rumbos: 8, alturas: 4, rumbo: 5, altura: 1 };
export const panelDeSol = (r, a) => r >= 3 && r <= 6 && a <= 2 ? { col: r - 3, fila: a } : null;

export const TIMBRES = {
  cuartos: [2, 4, 9, 11, 14, 17],
  tira: [[2, 5], [0, 3, 4], [1, 5], [0, 2], [0, 4, 5], [1, 2, 3]],
  inicio: [0, 1, 0, 1, 1, 0],
  fin: [0, 0, 1, 1, 0, 1]
};
export const tirar = (b, i) => b.map((v, k) => TIMBRES.tira[i].includes(k) ? v ^ 1 : v);

export const CAJA = {
  quien: ['Urrutia', 'Fabra', 'Quintela', 'Lledó', 'Ansúrez', 'Damián', 'Benita', 'Elisa'],
  donde: ['2', '4', '9', '11', '14', '17'],
  cuando: ['23:12', '23:18', '23:24', '23:30', '23:36', '23:42', '23:48', '23:54'],
  bien: [7, 5, 3]
};
export const RELOJ_ADELANTA = 12;

export const CRISTALES = { inicio: [[0, 0], [1, 1], [2, 0], [3, 1]] };
export const cristalesBien = c => c.every(([g, v]) => g === 0 && v === 0);

export const LLAMADA = [...PIANO.fin].reverse();

export const RELOJ = [2, 3, 4, 0];
export const ARMARIO = [1, 4, 0, 3, 2, 1];

export const COLUMNAS = {
  capiteles: ['hoja', 'concha', 'estrella', 'piña'],
  basas: ['cuadrada', 'redonda', 'ochavada'],
  piezas: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2], [3, 0], [3, 2]],
  sitio: [[2, 1], [0, 0], [3, 2], [1, 1], [0, 2], [3, 0]]
};
export const columnasBien = p => p.every((k, i) => k !== null && COLUMNAS.piezas[k][0] === COLUMNAS.sitio[i][0] && COLUMNAS.piezas[k][1] === COLUMNAS.sitio[i][1]);

export const LADERA = {
  w: 7,
  h: 7,
  rocas: [11, 20, 24, 25, 29, 30, 34, 39, 47, 48],
  nieve: [1, 2, 0, 3, 1, 0, 0],
  caben: [3, 0, 0, 0, 0, 0, 2],
  piezas: ['c', 'p', 'm', 'm', 'm', 'm'],
  bien: { 11: 'l', 24: 'c', 29: 'l', 30: 'p', 39: 'r', 47: 'r' }
};
export function alud(puesto) {
  const { w, h, nieve } = LADERA;
  let f = nieve.slice();
  const pasos = [], choques = [];
  for (let y = 0; y < h; y++) {
    const n = Array(w).fill(0), mov = [];
    for (let x = 0; x < w; x++) {
      const v = f[x], p = puesto[y * w + x];
      if (!v) continue;
      const a = (d, q) => {
        if (d < 0 || d >= w) { choques.push([x, y, 'fuera']); return; }
        n[d] += q;
        mov.push([x, d, q]);
      };
      if (p === 'r') a(x + 1, v);
      else if (p === 'l') a(x - 1, v);
      else if (p === 'c') { if (v % 2) { choques.push([x, y, 'impar']); a(x, v); } else { a(x - 1, v / 2); a(x + 1, v / 2); } }
      else if (p === 'p') { if (v > 2) a(x, v - 2); }
      else a(x, v);
    }
    pasos.push(mov);
    f = n;
  }
  const mal = f.map((v, x) => v > LADERA.caben[x] ? x : -1).filter(x => x >= 0);
  return { pasos, fin: f, mal, choques, bien: !mal.length && !choques.length };
}
