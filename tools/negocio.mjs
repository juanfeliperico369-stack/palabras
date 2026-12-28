// Simulación del primer año. Cambia los supuestos y corre: node tools/negocio.mjs  (escribe docs/SIMULACION.md)
import { writeFileSync } from 'node:fs';
const PRECIO = 4.99, PIEZA = 0.49, NETO = { movil: 0.85, pc: 0.7 * 0.85 }; // tienda móvil 15 %; PC 30 % y otro 15 % entre devoluciones e impuestos
const COSTO = { 'Google Play (una vez)': 25, 'Apple Developer (al año)': 99, 'Steam (una vez)': 100, 'Epic (una vez)': 100 };
const E = {
  Prudente: { inst: 5000, niveles: 8, lleno: 0.8, ecpm: 1.5, todo: 0.004, piezas: 0.004, apoyo: 0.0005, pc: 120, web: 20 },
  Media: { inst: 60000, niveles: 12, lleno: 0.85, ecpm: 2.2, todo: 0.008, piezas: 0.008, apoyo: 0.001, pc: 1200, web: 150 },
  Alta: { inst: 800000, niveles: 18, lleno: 0.9, ecpm: 3.2, todo: 0.014, piezas: 0.015, apoyo: 0.0015, pc: 12000, web: 2000 },
};
const f = (n) => Math.round(n).toLocaleString('es-CO'), costo = Object.values(COSTO).reduce((a, b) => a + b);
const R = Object.fromEntries(Object.entries(E).map(([k, e]) => { const o = { anuncios: e.inst * e.niveles * e.lleno / 1000 * e.ecpm, todo: e.inst * e.todo * PRECIO * NETO.movil, piezas: e.inst * e.piezas * 2 * PIEZA * NETO.movil, apoyo: e.inst * e.apoyo * 3 * NETO.movil, pc: e.pc * PRECIO * NETO.pc, web: e.web }; o.total = Object.values(o).reduce((a, b) => a + b); o.queda = o.total - costo; return [k, o]; }));
const fila = (n, g) => `| ${n} | ${Object.keys(E).map(g).join(' | ')} |`, cab = `| | ${Object.keys(E).join(' | ')} |\n|---|--:|--:|--:|`;
const media = E.Media, porPersona = R.Media.total - R.Media.pc - R.Media.web, llega = Math.ceil(costo / (porPersona / media.inst));
writeFileSync(new URL('../docs/SIMULACION.md', import.meta.url), `# Simulación de ganancias del primer año

> Son **supuestos, no una promesa**. Los anuncios parten de los rangos de \`INVESTIGACION.md\`; las instalaciones y el porcentaje que compra son hipótesis que hay que cambiar por datos reales tras el primer mes. Se cambian en \`tools/negocio.mjs\` y se corre de nuevo. En dólares, antes de tus impuestos.

## Resultado
${cab}
${fila('Anuncios', (k) => f(R[k].anuncios))}
${fila('Abrir todo (USD 4,99)', (k) => f(R[k].todo))}
${fila('Piezas sueltas (USD 0,49)', (k) => f(R[k].piezas))}
${fila('Apoyos en la app', (k) => f(R[k].apoyo))}
${fila('Edición completa en PC', (k) => f(R[k].pc))}
${fila('Donaciones en la web', (k) => f(R[k].web))}
${fila('**Entra**', (k) => `**${f(R[k].total)}**`)}
${fila('Cuentas de las tiendas', () => '−' + f(costo))}
${fila('**Queda**', (k) => `**${f(R[k].queda)}**`)}

## Supuestos
${cab}
${fila('Instalaciones en celular', (k) => f(E[k].inst))}
${fila('Niveles que termina cada persona', (k) => E[k].niveles)}
${fila('Veces que sí hay anuncio', (k) => Math.round(E[k].lleno * 100) + ' %')}
${fila('Pago por mil anuncios', (k) => 'USD ' + String(E[k].ecpm).replace('.', ','))}
${fila('Compra «Abrir todo»', (k) => String(+(E[k].todo * 100).toFixed(2)).replace('.', ',') + ' %')}
${fila('Compra dos piezas', (k) => String(+(E[k].piezas * 100).toFixed(2)).replace('.', ',') + ' %')}
${fila('Copias en PC', (k) => f(E[k].pc))}

Descuentos: 15 % de la tienda en celular; 30 % en PC y otro 15 % entre devoluciones e impuestos de venta. Cuentas: ${Object.entries(COSTO).map(([k, v]) => `${k}, USD ${v}`).join('; ')}.

## Qué dice
- **Las cuentas de las tiendas se pagan con unas ${f(llega)} instalaciones**, con los porcentajes del caso medio y sin contar PC.
- **Un anuncio por nivel gana poco a propósito.** Una persona que termina los cien niveles deja unos USD ${(100 * media.lleno / 1000 * media.ecpm).toFixed(2).replace('.', ',')} en anuncios. «Abrir todo» deja USD ${(PRECIO * NETO.movil).toFixed(2).replace('.', ',')}: vale más un jugador contento que diez cansados.
- **Lo que más mueve el resultado es cuántas personas llegan y siguen.** Antes de gastar en publicidad hay que medir en las consolas de las tiendas cuántas vuelven al día siguiente y a la semana.
- No incluye sueldos, impuestos de renta, publicidad pagada ni revisores nativos.
`);
console.log(Object.entries(R).map(([k, o]) => `${k}: entra ${f(o.total)}, queda ${f(o.queda)}`).join(' · '), '· se paga con', f(llega));
