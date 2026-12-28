// El corazón del juego, sin pantalla: vocabulario, letras de cada escritura, tableros, repaso y niveles.
'use strict';
const LENGUAS = {
  es: { n: 'Español', voz: 'es-CO' }, en: { n: 'English', voz: 'en-US' }, fr: { n: 'Français', voz: 'fr-FR' }, pt: { n: 'Português', voz: 'pt-BR' }, it: { n: 'Italiano', voz: 'it-IT' },
  de: { n: 'Deutsch', voz: 'de-DE' }, ru: { n: 'Русский', voz: 'ru-RU' }, ja: { n: '日本語', voz: 'ja-JP' }, zh: { n: '中文', voz: 'zh-CN' }, hi: { n: 'हिन्दी', voz: 'hi-IN' }, ko: { n: '한국어', voz: 'ko-KR' },
};
const CON_ALFABETO = (l) => !['ja', 'zh', 'hi', 'ko'].includes(l);

function semilla(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
function azar(s) { let a = typeof s === 'number' ? s : semilla(s); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const revolver = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uno = (a, r = Math.random) => a[Math.floor(r() * a.length)];

// ---- Letras: en qué piezas se parte una palabra ----
const SILABA = /[\u0915-\u0939\u0958-\u095f]\u093c?(?:\u094d[\u0915-\u0939]\u093c?)*[\u093e-\u094c]?[\u0901-\u0903]?\u094d?|[\u0905-\u0914][\u0901-\u0903]?|./gu;
const aHira = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
const GUARDA = { es: 'ñ', de: 'äöüß', ru: 'й' };
function partir(l, w) {
  if (l === 'hi') return w.normalize('NFC').match(SILABA) || [];
  if (l === 'ja') return [...aHira(w)];
  if (l === 'zh' || l === 'ko') return [...w];
  const g = GUARDA[l] || ''; let r = '';
  for (const c of w.toLowerCase().normalize('NFC')) r += g.includes(c) ? c : c === 'œ' ? 'oe' : c === 'æ' ? 'ae' : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return [...r];
}
const mostrar = (c) => (c === 'ß' ? 'ß' : c.toUpperCase());

// ---- Cómo suena, en letras latinas ----
const ROMA = {}; 'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゃya ゅyu ょyo っ· ー— ぁa ぃi ぅu ぇe ぉo ゔvu'.split(' ').forEach((x) => { ROMA[x[0]] = x.slice(1); });
const CIR = {}; 'аa бb вv гg дd еe ёyo жzh зz иi йy кk лl мm нn оo пp рr сs тt уu фf хj цts чch шsh щsch ъ- ыy ь\' эe юyu яya'.split(' ').forEach((x) => { CIR[x[0]] = x.slice(1); });
const DEVA = {}; 'कk खkh गg घgh ङn चch छchh जj झjh ञñ टṭ ठṭh डḍ ढḍh णṇ तt थth दd धdh नn पp फph बb भbh मm यy रr लl वv शsh षsh सs हh क़q ख़kh ग़g ज़z ड़ṛ ढ़ṛh फ़f'.split(' ').forEach((x) => { const c = x.normalize('NFC').match(/^([\u0915-\u0939]\u093c?)(.*)$/); DEVA[c[1]] = c[2]; });
const MATRA = { 'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ः': 'h', 'ॉ': 'o', 'ॅ': 'e', अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o' };
const KI = 'g kk n d tt r m b pp s ss - j jj ch k t p h'.split(' '), KV = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' '), KF = '- k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ');
function suena(l, c) {
  if (l === 'ja') return ROMA[c] || '';
  if (l === 'ru') return CIR[c] || '';
  if (l === 'ko') { const n = c.charCodeAt(0) - 0xac00; if (n < 0 || n > 11171) return ''; const v = (x) => (x === '-' ? '' : x); return v(KI[Math.floor(n / 588)]) + KV[Math.floor((n % 588) / 28)] + v(KF[n % 28]); }
  if (l === 'hi') { let r = '', falta = false; for (const x of c.normalize('NFC').match(/[\u0915-\u0939]\u093c?|./gu) || []) { if (DEVA[x]) { if (falta) r += 'a'; r += DEVA[x]; falta = true; } else if (x === '\u094d') falta = false; else if (MATRA[x]) { if (falta && 'ँंः'.includes(x)) r += 'a'; r += MATRA[x]; falta = false; } } return falta ? r + 'a' : r; }
  return '';
}
/** La lectura de una palabra para quien todavía no lee esa escritura. */
function lectura(l, e) {
  if (l === 'zh' || l === 'hi') return e.lec;
  if (l === 'ru') return [...(e.lec || e.w).normalize('NFC')].map((c) => (c === '\u0301' ? '\u0301' : /[а-яё]/i.test(c) ? CIR[c.toLowerCase()] ?? c : c)).join('').normalize('NFC');
  if (l === 'ja') { const k = aHira(e.lec || e.w); let r = ''; for (let i = 0; i < k.length; i++) { const c = k[i], s = ROMA[c] ?? c; if (c === 'っ') { const n = ROMA[k[i + 1]] || ''; r += n.startsWith('ch') ? 't' : n[0] || ''; } else if ('ゃゅょぁぃぅぇぉ'.includes(c) && r) r = r.slice(0, -1) + (/(sh|ch|j)i$/.test(r) || 'ぁぃぅぇぉ'.includes(c) ? s.slice(-1) : s); else if (c === 'ー') r += r.slice(-1); else r += s; } return r; }
  if (l === 'ko') return [...e.w].map((c) => (c === ' ' ? ' ' : suena('ko', c))).join('');
  return '';
}

// ---- El vocabulario ----
const Lexico = { cache: {}, crudo: null };
Lexico.leer = (n) => Lexico.crudo(n);
/** Significados: la palabra de cada idea en una lengua. */
Lexico.columna = (l) => (Lexico.cache['c' + l] ??= Lexico.leer(l).split('\n').map((r) => { const [w, lec, g, f, def] = r.split('|'); return w ? { w, lec: lec || '', g: g || '', f: +f || 0, def: def || '' } : null; }));
Lexico.de = (l) => {
  if (Lexico.cache[l]) return Lexico.cache[l];
  const clases = Lexico.leer('clases'); const lista = [];
  Lexico.columna(l).forEach((e, i) => { if (!e || !e.f) return; const t = partir(l, l === 'ja' ? e.lec || e.w : e.w); lista.push({ ...e, i, cl: clases[i], t, k: t.join('') }); });
  lista.sort((a, b) => b.f - a.f || a.i - b.i);
  const vistos = new Set(); const todas = lista.filter((e) => !vistos.has(e.k) && vistos.add(e.k)); const por = new Map(); const porClave = new Map(); lista.forEach((e) => por.set(e.w, e)); todas.forEach((e, n) => { e.n = n; porClave.set(e.k, e); });
  return (Lexico.cache[l] = { l, todas, por, porClave });
};
/** Las palabras que se aceptan aunque no estén en el tablero. */
Lexico.extra = (l) => {
  if (Lexico.cache['x' + l]) return Lexico.cache['x' + l];
  const s = new Set(); let a = ''; for (const m of Lexico.leer('extra-' + l).matchAll(/(\d)([^\d]*)/g)) { a = a.slice(0, +m[1]) + m[2]; s.add(partir(l, a).join('')); }
  return (Lexico.cache['x' + l] = s);
};
/** Qué quiere decir la palabra, en la lengua de la persona. En la propia lengua, su definición. */
function significado(l, ui, e) {
  if (l === ui) return e.def || (l === 'en' ? '' : (Lexico.columna('en')[e.i] || {}).w || '');
  const g = Lexico.columna(ui)[e.i]; const r = g ? g.w : ''; return r || (Lexico.columna('en')[e.i] || {}).w || e.def || '';
}
const ART = { es: { m: 'el', f: 'la' }, fr: { m: 'le', f: 'la' }, pt: { m: 'o', f: 'a' }, it: { m: 'il', f: 'la' }, de: { m: 'der', f: 'die', n: 'das' } };
function articulo(l, e) {
  let a = ART[l]?.[e.g]; if (!a) return '';
  const v = /^[aeiouhàâéèêîôûœ]/i.test(e.w);
  if (l === 'fr' && v) return ''; // con vocal o hache no se ve el género: se dice aparte
  if (l === 'es' && e.g === 'f' && /^(h?[aá])/i.test(e.w) && /^(agua|águila|alma|arma|hambre|área|ala|aula|hacha|ancla|arpa|ave|haba|habla|ama|alza|acta)$/i.test(e.w)) a = 'el';
  if (l === 'it') { if (/^[aeiouàèéìòù]/i.test(e.w)) return "l’"; if (e.g === 'm' && /^(s[^aeiou]|z|gn|ps|x|y)/i.test(e.w)) a = 'lo'; }
  return a + ' ';
}

// ---- Tableros ----
const contar = (t) => { const m = new Map(); for (const c of t) m.set(c, (m.get(c) || 0) + 1); return m; };
const cabe = (t, m) => { const q = new Map(); for (const c of t) { const n = (q.get(c) || 0) + 1; if (n > (m.get(c) || 0)) return false; q.set(c, n); } return true; };
/** Letras que le faltan a la rueda para poder armar esa palabra. */
const faltan = (t, m) => { const q = new Map(), f = []; for (const c of t) { const n = (q.get(c) || 0) + 1; q.set(c, n); if (n > (m.get(c) || 0)) f.push(c); } return f; };

function acomodar(palabras, r, max, tope) {
  const celdas = new Map(); const k = (x, y) => x + ',' + y; const puestas = []; let a = 0, b = 0, c = 0, d = 0;
  const poner = (e, x, y, v) => { e.t.forEach((q, i) => { const X = x + (v ? 0 : i), Y = y + (v ? i : 0); celdas.set(k(X, Y), { q, h: celdas.get(k(X, Y))?.h || !v, v: celdas.get(k(X, Y))?.v || v }); a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); }); puestas.push({ e, x, y, v }); };
  poner(palabras[0], 0, 0, false);
  for (const e of palabras.slice(1)) {
    if (puestas.length >= tope) break;
    let mejor = null;
    for (const [pos, cel] of celdas) {
      const [cx, cy] = pos.split(',').map(Number);
      e.t.forEach((q, i) => {
        if (q !== cel.q || (cel.h && cel.v)) return;
        const v = cel.h; const x = cx - (v ? 0 : i), y = cy - (v ? i : 0); const fx = x + (v ? 0 : e.t.length - 1), fy = y + (v ? e.t.length - 1 : 0);
        const w = Math.max(b, fx) - Math.min(a, x) + 1, h = Math.max(d, fy) - Math.min(c, y) + 1; if (w > max || h > max) return;
        if (celdas.has(k(x - (v ? 0 : 1), y - (v ? 1 : 0))) || celdas.has(k(fx + (v ? 0 : 1), fy + (v ? 1 : 0)))) return;
        let cruces = 0;
        for (let j = 0; j < e.t.length; j++) {
          const X = x + (v ? 0 : j), Y = y + (v ? j : 0), o = celdas.get(k(X, Y));
          if (o) { if (o.q !== e.t[j] || (v ? o.v : o.h)) return; cruces++; } else if (v ? celdas.has(k(X - 1, Y)) || celdas.has(k(X + 1, Y)) : celdas.has(k(X, Y - 1)) || celdas.has(k(X, Y + 1))) return;
        }
        const nota = cruces * 3 - Math.abs(w - h) * 0.5 - w * h * 0.06 + r(); if (!mejor || nota > mejor.nota) mejor = { nota, x, y, v };
      });
    }
    if (mejor) poner(e, mejor.x, mejor.y, mejor.v);
  }
  return { ancho: b - a + 1, alto: d - c + 1, puestas: puestas.map((p) => ({ ...p, x: p.x - a, y: p.y - c })) };
}
/** Qué tan difícil es el tablero número n de una lengua. Crece despacio y deja de crecer. */
function dificultad(l, n) {
  const s = Math.min(1, n / 160), alfa = CON_ALFABETO(l);
  return { rango: Math.round((alfa ? 420 : 700) + 2700 * s), piezas: Math.round(alfa ? 5 + 2.4 * Math.sqrt(s) : 5 + 2 * s), palabras: Math.round((alfa ? 4 : 3) + (alfa ? 5 : 3) * s), largo: Math.round(5 + 3 * s) };
}
/** Un tablero: letras en la rueda y palabras cruzadas. `peso(e)` dice cuánto conviene que salga cada palabra. */
function tablero(l, n, clave, peso = () => 1) {
  const r = azar(clave), D = dificultad(l, n), lx = Lexico.de(l); const pozo = lx.todas.filter((e) => e.n < D.rango && e.t.length <= D.largo && new Set(e.t).size > 1); let mejor = null;
  for (let vez = 0; vez < 60; vez++) {
    let base = null, alto = -1; for (let i = 0; i < 14; i++) { const e = uno(pozo, r), v = peso(e) * (0.5 + r()) * (e.t.length >= Math.min(4, D.piezas - 1) || !CON_ALFABETO(l) ? 1 : 0.2); if (e.t.length <= D.piezas && v > alto) { alto = v; base = e; } } if (!base) continue;
    const m = contar(base.t); let piezas = base.t.length; const elegidas = [base];
    // La rueda crece con palabras que comparten letras, hasta llenarse.
    for (let g = 0; g < 5 && piezas < D.piezas; g++) {
      let q = null, nota = -1; for (let i = 0; i < 260; i++) { const e = uno(pozo, r); if (elegidas.includes(e)) continue; const f = faltan(e.t, m); if (!f.length || f.length > D.piezas - piezas || f.length === e.t.length) continue; const v = (peso(e) * (1 + r())) / f.length; if (v > nota) { nota = v; q = [e, f]; } }
      if (!q) break; for (const c of q[1]) m.set(c, (m.get(c) || 0) + 1); piezas += q[1].length; elegidas.push(q[0]);
    }
    const hay = pozo.filter((e) => cabe(e.t, m)); if (hay.length < Math.min(3, D.palabras)) continue;
    const orden = hay.map((e) => [e.t.length * 1.2 + peso(e) * 2.2 + r() * 1.5 + (e === base ? 9 : 0), e]).sort((x, y) => y[0] - x[0]).slice(0, D.palabras + 6).map((x) => x[1]);
    const T = acomodar(orden, r, CON_ALFABETO(l) ? 9 : 7, D.palabras); const nota = T.puestas.length * 4 + T.puestas.reduce((s, p) => s + Math.min(2, peso(p.e)), 0) - T.ancho * T.alto * 0.04;
    if (T.puestas.length >= Math.min(3, D.palabras) && (!mejor || nota > mejor.nota)) { const rueda = []; for (const p of T.puestas) for (const c of faltan(p.e.t, contar(rueda))) rueda.push(c); mejor = { nota, ancho: T.ancho, alto: T.alto, rueda: revolver(rueda, r), palabras: T.puestas.map((p) => ({ k: p.e.k, w: p.e.w, x: p.x, y: p.y, v: p.v })) }; if (T.puestas.length >= D.palabras && vez > 5) break; }
  }
  return mejor;
}

// ---- Repaso espaciado: cada acierto aleja la próxima vez ----
const CAJAS = [0, 1, 3, 7, 16, 35, 90]; const DIA = 864e5;
function repasar(sr, w, bien, hoy = Date.now()) { const [c = 0, , n = 0] = sr[w] || []; const k = bien ? Math.min(6, c + 1) : Math.max(1, c - 2); sr[w] = [k, Math.floor((hoy + CAJAS[k] * DIA) / DIA), n + 1]; return sr[w]; }
const vencida = (x, hoy = Date.now()) => x && x[1] <= Math.floor(hoy / DIA);
/** Conviene lo que toca repasar y lo nuevo; lo que se acaba de ver, no. */
const pesoDe = (sr, hoy) => (e) => { const x = sr[e.w]; return !x ? 1.4 : vencida(x, hoy) ? 1.9 : x[0] >= 4 ? 0.25 : 0.45; };

/** La errata: la misma palabra con una letra mal puesta. */
function dañar(l, e, r = Math.random) {
  const t = [...e.t]; if (t.length < 2) return null; const lx = Lexico.de(l), ex = Lexico.extra(l);
  for (let i = 0; i < 30; i++) {
    const q = [...t]; const a = Math.floor(r() * (t.length - 1));
    if (r() < 0.5 && q[a] !== q[a + 1]) [q[a], q[a + 1]] = [q[a + 1], q[a]]; else { const o = uno(uno(lx.todas.slice(0, 600), r).t, r), b = Math.floor(r() * t.length); if (o === q[b]) continue; q[b] = o; }
    const k = q.join(''); if (k !== e.k && !lx.porClave.has(k) && !ex.has(k)) return q;
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = { LENGUAS, Lexico, partir, suena, lectura, tablero, dificultad, repasar, vencida, pesoDe, dañar, azar, revolver, significado, articulo, contar, cabe };
