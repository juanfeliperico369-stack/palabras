// Lee textos/*.txt: interfaz, ciudades, páginas, cartas y frases de cada idioma. Un renglón por texto, en el mismo orden en todos.
import { readFileSync, readdirSync } from 'node:fs';
const dir = new URL('../textos/', import.meta.url);
export function leerTextos() {
  const T = {};
  for (const f of readdirSync(dir)) {
    const m = f.match(/^([a-z]{2})\.txt$/); if (!m) continue; const o = { ui: {}, ciudades: [], paginas: [], cartas: [], frases: [] }; let s = '';
    for (const r of readFileSync(new URL(f, dir), 'utf8').normalize('NFC').split('\n')) { if (!r.trim()) continue; if (r.startsWith('# ')) { s = r.slice(2).trim(); if (!(s in o)) throw new Error(`${f}: sección «${s}»`); continue; } if (s === 'ui') { const i = r.indexOf('='); o.ui[r.slice(0, i)] = r.slice(i + 1); } else o[s].push(s === 'ciudades' || s === 'paginas' ? r.split('|') : r); }
    T[m[1]] = o;
  }
  return T;
}
export const mundo = () => readFileSync(new URL('mundo.txt', dir), 'utf8').trim().split('\n').map((r) => r.split('|'));
