import { SALON, BLOQUES, TIMBRES, CRISTALES } from './logic.js';
import { vivo } from './text.js';
import { TOUCH } from './touch.js';

export const KEY = 'umbria-v1';
export const nuevo = () => ({
  papers: ['carta'], leidos: [], tut: [], vis: [], vistos: [], hints: {}, t: 0, pos: [0.0, 3.4, 0, 0],
  vit: [0, 0, 0, 0], vitO: false, puertaS: false, sal: [...SALON.inicio], salO: false,
  pia: [], piaO: false, cab: false, puestoC: false, fus: [null, null, null, null], luz: false,
  cena: [null, null, null, null, null], cenaO: false, con: false, puestoP: false, sec: [], viaje: false, subido: false, piso: 0,
  blk: [...BLOQUES.inicio], blkO: false, puertaH: false, foto: [null, null, null, null, null], fotoO: false, rum: 1, alt: 3, panel: false,
  tim: [...TIMBRES.inicio], timO: false, ag: false, caja: [1, 0, 0], cajaO: false, llave: false, c17: false, tercera: false,
  cr: CRISTALES.inicio.map(c => [...c]), crO: false, peana: false, sil: [], talk: false, puestaA: false, rel: [0, 0, 0, 0], relO: false, ep: 0,
  rop: 0, arm: [0, 0, 0, 0, 0, 0], armO: false, cuna: false, col: [null, null, null, null, null, null], colO: false,
  lad: Array(10).fill(null), gir: [0, 0, 0, 0, 0, 0], ladO: false, puesta: false, charla: false, fin: null
});
export const E = { S: nuevo(), guardado: null, prefs: { q: TOUCH ? 1 : 2, vol: 1, mute: false, sens: 1, marks: 2 } };
vivo.S = E.S;
export const pon = s => { E.S = s; vivo.S = s; };
try { E.guardado = JSON.parse(localStorage.getItem(KEY)); } catch { }
try { E.prefs = { ...E.prefs, ...JSON.parse(localStorage.getItem(KEY + '-p')) }; } catch { }
export const escribe = () => { try { localStorage.setItem(KEY, JSON.stringify(E.S)); } catch { } };
export const escribePrefs = () => { try { localStorage.setItem(KEY + '-p', JSON.stringify(E.prefs)); } catch { } };
