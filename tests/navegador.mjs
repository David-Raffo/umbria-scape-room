import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '../public');
const TIPOS = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
const CSP = /Content-Security-Policy "([^"]+)"/.exec(fs.readFileSync(path.resolve(RAIZ, '../nginx.conf'), 'utf8'))[1];
const HILO = `
window.G = {
  get S() { return E.S; }, R, P, VW, cur, cam, tick, hots, scene, J, V, pad, IMG, renderer, LIGHTS,
  poll: dt => poll(dt), get overlay() { return overlay()?.id || null; }, get view() { return view; }, get busy() { return busy; }, get zone() { return zone; }, get ending() { return ending; }, cast,
  render() { comp.render(0.016); }, nombre, begin, visor,
  at(x, z, yaw, pitch = 0) { P.x = x; P.z = z; P.yaw = yaw; P.pitch = pitch; P.vx = P.vz = 0; zone = zoneOf(x, z); view = null; visKey = ''; tick(0.05); lampTick(1, true); lampTick(1, true); for (let i = 0; i < 12; i++) tick(0.05); },
  ver(id) { const v = VW[id]; view = id; cur.p.copy(v.p); cur.q.copy(v.q); cur.f = v.f; hud(); for (let i = 0; i < 12; i++) tick(0.05); },
  pon(s) { pon({ ...nuevo(), ...s }); J.sync(); visKey = ''; vis(); }
};
window.requestAnimationFrame = () => 0;`;

export async function abrir({ ancho = 960, alto = 540, calidad = 0, partida = null, movil = false, dpr = 1 } = {}) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: dpr, ...(movil && { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }) }), errs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|parallel_shader/.test(m.text())) errs.push(m.text().slice(0, 900)); });
  p.on('pageerror', e => errs.push(e.stack));
  await p.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue();
    const f = path.join(RAIZ, u.pathname === '/' ? 'index.html' : u.pathname);
    if (u.hostname !== 'umbria.test') { errs.push('petición externa: ' + u.href); return r.abort(); }
    if (!fs.existsSync(f)) { errs.push('falta ' + u.pathname); return r.fulfill({ status: 404, body: '' }); }
    let body = fs.readFileSync(f);
    if (u.pathname === '/main.js') body = body + HILO;
    r.fulfill({ body, contentType: TIPOS[path.extname(f)] || 'application/octet-stream', headers: { 'content-security-policy': CSP } });
  });
  await p.addInitScript(([q, s]) => { localStorage.setItem('umbria-v1-p', JSON.stringify({ q, vol: 1 })); if (s) localStorage.setItem('umbria-v1', JSON.stringify(s)); }, [calidad, partida]);
  await p.goto('https://umbria.test/');
  await p.waitForFunction(() => document.querySelector('#load').classList.contains('out') || /no ha podido|No se ha podido|no tiene activados/.test(document.querySelector('#lt').textContent), null, { timeout: 400000, polling: 300 }).catch(e => { console.error(errs.join('\n')); throw e; });
  return { b, p, errs };
}
