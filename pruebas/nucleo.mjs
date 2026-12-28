// Pruebas cortas del corazón: vocabulario, tableros de cien niveles en cada lengua, repaso y textos.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(import.meta.url); const N = req('../src/1-nucleo.js'); const raiz = new URL('../', import.meta.url);
N.Lexico.crudo = (n) => readFileSync(new URL(`datos/lexico/${n}.txt`, raiz), 'utf8');
for (const l of Object.keys(N.LENGUAS)) test(`tableros en ${l}`, () => {
  const sr = {}; let peor = 99, suma = 0, lento = 0;
  for (let n = 0; n < 200; n += 5) {
    const t0 = performance.now(); const T = N.tablero(l, n, `${l}-${n}`, N.pesoDe(sr)); lento = Math.max(lento, performance.now() - t0);
    assert.ok(T, `${l} ${n} sin tablero`); const celdas = {}; const m = N.contar(T.rueda);
    for (const p of T.palabras) { const e = N.Lexico.de(l).porClave.get(p.k); assert.ok(e && N.cabe(e.t, m), `${p.w} no sale de la rueda`); e.t.forEach((c, i) => { const k = `${p.x + (p.v ? 0 : i)},${p.y + (p.v ? i : 0)}`; assert.ok(!celdas[k] || celdas[k] === c); celdas[k] = c; }); N.repasar(sr, p.w, true); }
    assert.equal(new Set(T.palabras.map((p) => p.k)).size, T.palabras.length); peor = Math.min(peor, T.palabras.length); suma += T.palabras.length;
  }
  if (process.env.VER) { console.log(l, 'mín', peor, 'media', suma / 40, 'más lento', lento.toFixed(0), 'ms'); for (const n of [0, 40, 180]) { const T = N.tablero(l, n, 'v' + n); console.log('  ', T.rueda.join(' '), '→', T.palabras.map((p) => p.w).join(', ')); } }
  assert.ok(peor >= 3);
});
test('lecturas', () => { assert.equal(N.lectura('ja', { w: '学校', lec: 'がっこう' }), 'gakkou'); assert.equal(N.lectura('ja', { w: 'x', lec: 'きょう' }), 'kyou'); assert.equal(N.lectura('ko', { w: '나무' }), 'namu'); assert.equal(N.suena('hi', 'की'), 'kī'); assert.equal(N.lectura('ru', { w: 'вода', lec: 'вода́' }), 'vodá'); });
test('repaso', () => { const s = {}; N.repasar(s, 'a', true, 0); assert.deepEqual(s.a, [1, 1, 1]); N.repasar(s, 'a', true, 864e5); assert.equal(s.a[1], 4); N.repasar(s, 'a', false, 0); assert.equal(s.a[0], 1); });
if (existsSync(new URL('textos/es.txt', raiz))) test('textos completos en los diez idiomas', async () => {
  const { leerTextos } = await import('../tools/textos.mjs'); const T = leerTextos(); const es = T.es;
  for (const [l, t] of Object.entries(T)) { if (l !== 'ko') { for (const k of Object.keys(es.ui)) assert.ok(t.ui[k], `${l}: falta «${k}»`); for (const k of Object.keys(t.ui)) assert.ok(k in es.ui, `${l}: sobra «${k}»`); for (const s of ['ciudades', 'paginas', 'cartas']) assert.equal(t[s].length, es[s].length, `${l}: ${s}`); assert.ok(t.paginas.every((p) => p[0] && p[1])); assert.ok(t.ciudades.every((c) => c.length === 4), `${l}: ciudades`); for (const [k, v] of Object.entries(es.ui)) assert.equal((t.ui[k].match(/\{\w+\}/g) || []).sort().join(), (v.match(/\{\w+\}/g) || []).sort().join(), `${l}: huecos de «${k}»`); } assert.equal(t.frases.length, 100, `${l}: frases ${t.frases.length}`); t.frases.forEach((f, i) => assert.ok(f.split(' ').length > 1, `${l}: frase ${i + 1}`)); }
});
