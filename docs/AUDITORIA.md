# Prompt maestro de auditoría

Copia lo que sigue y pégalo en la otra IA, con acceso al repositorio.

---

Vas a auditar **Palabras** (`juanfeliperico369-stack/palabras`), un juego para aprender lenguas en un solo HTML con apps para Android, computador e iPhone. Lee `CLAUDE.md`, `docs/BIBLIA.md`, `docs/ESTADO.md` y `docs/PLAN-VIVO.md`. **No cambies nada en esta pasada.**

**1. Corre:** `npm run -s construir && npm run -s prueba`, y `node pruebas/recorrido.mjs es en` (cambia lengua, ancho y alto).

**2. Revisa, en este orden:**
1. **Partida:** ¿se puede perder el avance al cerrar, actualizar, importar un archivo dañado o llenarse el almacenamiento?
2. **Tableros:** genera 500 por lengua con semillas y niveles distintos. ¿Todos se pueden resolver con la rueda? ¿Alguno repite palabra o pide una ofensiva?
3. **Dinero:** en la edición normal, ¿un anuncio por nivel y ninguno con `todo`? ¿Qué pasa con una compra pendiente, devuelta o hecha sin internet? ¿Las ediciones web y completa quedan libres de anuncios de terceros?
4. **Seguridad:** todo lo que entra (archivo importado, texto del micrófono, respuesta de la tienda) debe tratarse como ajeno. Revisa el puente de Android, la política de contenido y que no haya llaves en la historia de Git.
5. **Lenguas:** toma 50 palabras y 10 páginas por lengua. Marca significados raros, romanización equivocada, frases poco naturales y datos culturales dudosos, con fuente.
6. **Accesibilidad:** teclado, un solo botón, contraste, texto a 150 %, menos movimiento y lector de pantalla.
7. **Rendimiento:** arranque, memoria y fluidez con CPU cuatro veces más lenta.
8. **Originalidad y licencias:** parecido con juegos existentes, créditos y CC BY-SA del léxico.
9. **Documentos:** ¿dicen algo que el código no hace?

**3. Entrega** una tabla: gravedad (grave, media, leve), archivo y línea, cómo repetirlo, qué ve la persona y arreglo propuesto. Pon aparte lo que comprobaste, lo que solo sospechas y lo que no pudiste probar. Cierra con las cinco cosas que harías primero. No rellenes: si algo está bien, basta una línea.
