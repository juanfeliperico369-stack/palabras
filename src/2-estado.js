// La partida: vive solo en el equipo de la persona. Aquí se carga, se guarda, se cuida y se decide qué está abierto.
const EDICION = document.documentElement.dataset.edicion || 'web'; // web · normal (tiendas gratis, con anuncios) · completo (de pago)
const puente = window.AndroidBridge || null, iosP = window.webkit?.messageHandlers?.palabras || null;
const LLAVE = 'palabras.v1'; const UIS = ['es', 'en', 'fr', 'pt', 'it', 'de', 'ru', 'ja', 'zh', 'hi'];
const nuevo = () => ({ v: 1, ui: '', ap: '', nivel: 1, paso: 0, curso: null, tipos: 30, baul: [], puesto: {}, compras: [], lenguas: {}, postal: {}, vistos: {}, enc: { f: '', v: {}, ok: [] }, fin: false, aj: { sonido: 0.8, musica: 0.35, voz: 0.9, texto: 1, contraste: false, legible: false, quieto: matchMedia('(prefers-reduced-motion: reduce)').matches, zurda: false, barrido: false, vibrar: true, lectura: true, efectos: 0, cielo: 0 } });
let S = nuevo();
/** Acepta solo una partida con la forma correcta; lo que falte o venga raro toma su valor de fábrica. */
function sanar(d) {
  if (!d || typeof d !== 'object' || d.v !== 1 || !UIS.includes(d.ui) || !LENGUAS[d.ap]) return null;
  const n = nuevo(), ent = (x, a, b, z) => (Number.isFinite(x) ? Math.min(b, Math.max(a, Math.floor(x))) : z);
  n.ui = d.ui; n.ap = d.ap; n.nivel = ent(d.nivel, 1, 101, 1); n.paso = ent(d.paso, 0, 5, 0); n.tipos = ent(d.tipos, 0, 1e7, 0); n.fin = !!d.fin;
  if (Array.isArray(d.baul)) n.baul = [...new Set(d.baul.filter((x) => Number.isInteger(x) && x >= 0 && x < 100))]; if (Array.isArray(d.compras)) n.compras = d.compras.filter((x) => typeof x === 'string' && /^[a-z0-9_]{1,30}$/.test(x));
  for (let c = 0; c < 10; c++) { const x = d.puesto?.[c]; if (Number.isInteger(x) && x >= -1 && x < 10) n.puesto[c] = x; }
  for (const l of Object.keys(LENGUAS)) { const q = d.lenguas?.[l]; if (!q || typeof q !== 'object') continue; const sr = {}; for (const [w, v] of Object.entries(q.sr || {})) if (w.length < 40 && Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) sr[w] = v; n.lenguas[l] = { t: ent(q.t, 0, 1e6, 0), sr, of: Array.from({ length: 10 }, (_, i) => ent(q.of?.[i], 0, 1e6, 0)) }; }
  for (const k in n.aj) if (typeof d.aj?.[k] === typeof n.aj[k]) n.aj[k] = d.aj[k]; if (typeof d.postal === 'object' && d.postal) for (const [k, v] of Object.entries(d.postal).slice(-20)) if (/^[a-z]{2}\d{4}-\d\d-\d\d$/.test(k) && Number.isFinite(v)) n.postal[k] = v;
  const c = d.curso; if (c && c.l === n.ap && c.T && Array.isArray(c.T.palabras) && Array.isArray(c.T.rueda) && c.T.palabras.every((p) => Lexico.de(c.l).porClave.has(p.k) && p.x >= 0 && p.y >= 0 && p.x < 12 && p.y < 12)) n.curso = { l: c.l, id: String(c.id), T: c.T, hechas: Array.isArray(c.hechas) ? c.hechas.map(String) : [], vistas: Array.isArray(c.vistas) ? c.vistas.map(String) : [], ayudas: ent(c.ayudas, 0, 999, 0), extras: Array.isArray(c.extras) ? c.extras.map(String) : [], reg: Array.isArray(c.reg) ? c.reg.map(String) : [] };
  if (d.vistos && typeof d.vistos === 'object') for (const k of ['rueda', 'casilla', ...Array.from({ length: 10 }, (_, i) => 'g' + i)]) if (d.vistos[k]) n.vistos[k] = 1;
  const q = d.enc; if (q && typeof q === 'object' && /^\d{4}-\d\d-\d\d$/.test(q.f) && Array.isArray(q.ok)) { n.enc = { f: q.f, v: {}, ok: [...new Set(q.ok.filter((x) => Number.isInteger(x) && x >= 0 && x < 6))] }; for (let i = 0; i < 6; i++) n.enc.v[i] = ent(q.v?.[i], 0, 99, 0); } return n;
}
const guardarYa = () => { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch { /* sin espacio o en privado: se sigue jugando */ } };
let _g = 0; const guardar = () => { clearTimeout(_g); _g = setTimeout(guardarYa, 250); };
function cargar() { try { const d = localStorage.getItem(LLAVE); const s = d && sanar(JSON.parse(d)); if (s) S = s; } catch { S = nuevo(); } }
const lengua = () => (S.lenguas[S.ap] ??= { t: 0, sr: {}, of: Array(10).fill(0) });
const abierto = () => EDICION !== 'normal' || S.compras.includes('todo');
const pieza = (ciudad, cat) => ciudad * 10 + cat; const tiene = (id) => abierto() || S.baul.includes(id) || S.compras.includes('pieza_' + String(id + 1).padStart(3, '0'));
const CATS = ['tinta', 'papel', 'sombrero', 'ficha', 'mancha', 'melodia', 'morral', 'tintero', 'abrigo', 'marco']; const puesto = (cat) => { const c = CATS.indexOf(cat), x = S.puesto[c]; return x === undefined || x < 0 || !tiene(pieza(x, c)) ? -1 : x; };
const PRECIO_TIPOS = 160;
const rango = (n) => (n >= 60 ? 2 : n >= 20 ? 1 : 0);
/** Los textos en la lengua de la persona. */
let TX = null; const t = (k, d) => { let s = TX.ui[k] ?? k; if (d) for (const x in d) s = s.replace('{' + x + '}', d[x]); return s; };
const leerTX = (l) => JSON.parse(document.getElementById('tx-' + l).textContent); const ponerTX = () => { TX = leerTX(S.ui || 'es'); document.documentElement.lang = S.ui || 'es'; };
const FRASES = () => JSON.parse(document.getElementById('frases').textContent); let _fr = null; const frases = (l) => (_fr ??= FRASES())[l];
