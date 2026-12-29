// Lo que da razones para volver y para jugar con otros: encargos del día, de a dos, retos con código, pasaporte y cuaderno para llevar.
const nombreNilo = () => ({ ru: 'Нило', ja: 'ニロ', zh: '尼洛', hi: 'नीलो' })[S.ui] || 'Nilo';
/** Nombre y regla del giro que cada oficio le da al tablero. */
const giro = (g) => t('g' + g).split('|');
function avisarGiro(g) { const [n, x] = giro(g); cuadro(`<div class="casa">${mancha('mira')}<h2>${esc(n)}</h2><p>${esc(x)}</p></div>${boton('cerrar', 'listo', t('listo'), 'con prin')}`); }

// ---- Encargos: tres al día, los mismos para todo el mundo ----
const ENC = [['tablero', 2], ['extra', 4], ['solo', 1], ['repaso', 10], ['voz', 2], ['larga', 3]];
function encargos() { const f = fechaHoy(); if (S.enc.f !== f) S.enc = { f, v: {}, ok: [] }; return revolver([0, 1, 2, 3, 4, 5], azar('encargos' + f)).slice(0, 3); }
function cuenta(que, n = 1) {
  const hoy = encargos(), i = ENC.findIndex((x) => x[0] === que); if (!hoy.includes(i) || S.enc.ok.includes(i)) return; S.enc.v[i] = Math.min(ENC[i][1], (S.enc.v[i] || 0) + n);
  if (S.enc.v[i] >= ENC[i][1]) { S.enc.ok.push(i); gana(S.enc.ok.length === 3 ? 35 : 15); setTimeout(() => { suene('extra'); avisar(t('encya')); }, 900); } guardar();
}
const encChapa = () => { const h = encargos(); return `<button data-a="enc" class="enc"><span>${esc(t('encargos'))}</span><i aria-label="${S.enc.ok.length} / 3">${h.map((i) => `<b class="${S.enc.ok.includes(i) ? 'ya' : ''}"></b>`).join('')}</i></button>`; };
const verEncargos = () => { const h = encargos(); cuadro(`<h2>${esc(t('encargos'))}</h2><ul class="encs">${h.map((i) => `<li class="${S.enc.ok.includes(i) ? 'ya' : ''}"><span>${esc(t('enc' + i, { n: ENC[i][1] }))}</span><b>${S.enc.v[i] || 0} / ${ENC[i][1]}</b></li>`).join('')}</ul><p class="chico">${esc(t(S.enc.ok.length === 3 ? 'encotro' : 'encpago'))}</p>${boton('cerrar', 'listo', t('listo'), 'con prin')}`); };

// ---- De a dos, en el mismo celular ----
function deADos() { const c = Math.floor(Math.random() * (ciudadDe(S.nivel) + 1)), k = Date.now().toString(36), L = lengua(); jugarTablero({ ciudad: c, x: Math.random(), titulo: esc(t('duo')), sub: esc(TX.ciudades[c][0]), id: 'duo-' + k, dif: Math.min(L.t, 120), clave: 'duo' + k, duo: true, atras: () => general(true), sigue: t('otra'), nota: (r) => { const [a, b] = r.p; return a === b ? t('empate') : t('ganador', { n: a > b ? nombreNilo() : t('mancha') }) + ` ${Math.max(a, b)}–${Math.min(a, b)}`; }, fin: deADos }); }
const jugadores = (C) => `<div class="marca" aria-live="polite">${[nombreNilo(), t('mancha')].map((n, i) => `<span class="${C.tur === i ? 'va' : ''}">${i ? mancha('mira') : nilo(ropa(), 'feliz')}<em>${esc(n)}</em><b>${C.pts[i]}</b></span>`).join('')}</div>`;

// ---- Retos: un código da el mismo tablero en cualquier equipo, sin cuentas ni internet ----
const SIGNOS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function leerReto(x) { const m = /^([A-Z]{2})(\d)([A-Z2-9]{4})$/.exec(String(x).toUpperCase().replace(/[^A-Z0-9]/g, '')); const l = m && m[1].toLowerCase(); return m && LENGUAS[l] ? { l, d: +m[2], c: `${m[1]}${m[2]}-${m[3]}` } : null; }
function reto(cod) {
  const q = leerReto(cod); if (!q) return avisar(t('retomal'), true); if (S.ap !== q.l) { S.ap = q.l; S.curso = null; guardar(); avisar(t('retolen', { l: LENGUAS[q.l].n })); } const c = semilla(q.c) % 10, g = [-1, 0, 3, 5, 6, 7, 9][semilla(q.c + 'g') % 7];
  const o = { ciudad: c, x: 0.5, titulo: q.c, sub: esc(t('reto')), id: 'reto-' + q.c, dif: q.d * 20, clave: 'reto' + q.c, fijo: true, giro: g, atras: () => general(true), fin: () => general(true) }; o.nota = (r) => t('retores', { c: q.c, n: r.n, a: r.a, x: r.x }); o.compartir = () => comparte(`Palabras · ${LENGUAS[q.l].n}\n${o.nota(o.res)}\n${ENLACES.web}`); jugarTablero(o);
}
const comparte = (x) => { if (puente?.compartir) puente.compartir(x); else if (navigator.share) navigator.share({ text: x }).catch(() => {}); else navigator.clipboard?.writeText(x).then(() => avisar(t('compartido'))); };
function pedirReto() {
  const d = cuadro(`<h2>${esc(t('reto'))}</h2><p>${esc(t('reto2'))}</p><input id="cod" type="text" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="EN0-K7QD" aria-label="${esc(t('retocod'))}">${boton('ir', 'sigue', t('retocod'), 'con prin')}${boton('nuevo', 'mezclar', t('retonuevo'), 'con')}${boton('cerrar', '', t('cerrar'), 'con')}`, { ir: () => reto($('#cod', d).value), nuevo: () => reto(`${S.ap}${Math.min(9, Math.floor(lengua().t / 20))}${Array.from({ length: 4 }, () => uno([...SIGNOS])).join('')}`) });
  $('#cod', d).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('[data-a=ir]', d).click(); } };
}

// ---- Pasaporte: un sello por ciudad, que crece con el oficio ----
function pasaporte() {
  const L = lengua(), voy = S.nivel; return `<div class="resu"><b>${esc(t('compuestas', { n: L.t }))}</b><b>${esc(t('sellos', { n: L.of.filter(Boolean).length }))}</b></div><ul class="pasa">${TX.ciudades.map((T, c) => { const n = L.of[c], r = rango(n), P = PALETA[c], tope = [20, 60, 60][r]; return `<li style="--px:${P.x};--pt:${P.t};--pp:${P.p}">${n ? `<svg viewBox="0 0 120 120" class="sello" style="--giro:${((c * 47) % 25) - 12}deg"><circle cx="60" cy="60" r="54" fill="none" stroke="${P.x}" stroke-width="6" ${r ? '' : 'stroke-dasharray="9 5"'}/>${r ? `<circle cx="60" cy="60" r="45" fill="${r > 1 ? P.x : 'none'}" stroke="${P.x}" stroke-width="3"/>` : ''}<g transform="translate(24 22) scale(.36)" >${SOMBREROS[c](P.a, P.x, `stroke="${P.t}" stroke-width="5"`)}</g><path d="M14 74H106V96H14Z" fill="${P.t}"/><text x="60" y="90" text-anchor="middle" font-size="${T[0].length > 9 ? 11 : 15}" fill="${P.p}">${esc(T[0])}</text></svg>` : `<span class="hueco">${c * 10 + 1 <= voy ? '…' : c * 10 + 1}</span>`}<b>${esc(T[0])}</b><small>${esc(T[1])} · ${esc(t('rango' + r))}</small><i class="caja" style="--k:${Math.min(6, (n / tope) * 6)}" title="${n} / ${tope}"></i></li>`; }).join('')}</ul>`;
}

/** El cuaderno en un archivo de texto con tabuladores: sirve para imprimir, para una hoja de cálculo o para tarjetas de estudio. */
function llevarCuaderno() {
  const l = S.ap, lx = Lexico.de(l), x = Object.keys(lengua().sr).map((w) => lx.por.get(w)).filter(Boolean).sort((a, b) => a.w.localeCompare(b.w, l)).map((e) => { const a = articulo(l, e), r = lectura(l, e); return [(a ? a + ' ' : '') + e.w, r === e.w ? '' : r, significado(l, S.ui, e)].map((s) => String(s || '').replace(/[\t\n]/g, ' ')).join('\t'); }).join('\n');
  const n = `palabras-${l}-${fechaHoy()}.txt`; if (puente?.guardar) return puente.guardar(n, 'text/plain', x); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + x], { type: 'text/plain' })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
