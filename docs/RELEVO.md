# Relevo · Palabras 1.2.0

> **Entrega a la IA central (29‑dic): empieza por `docs/ENTREGA-2026-12-29.md`.** Trae lo hecho, lo comprobado y lo que falta. La 1.1.0 y la 1.2.0 siguen sin unir a `main`.

## Prompt para la IA que sigue

---

Continúas **Palabras** (`juanfeliperico369-stack/palabras`), de OneZero · Infinite Tree. Es un juego y app para aprender once lenguas: crucigrama con rueda de letras, cinco tipos de ejercicio, cien páginas de historia y un mundo libre sin fin.

**Lee en orden:** `CLAUDE.md` → este archivo → `docs/PLAN-VIVO.md` → `docs/BIBLIA.md` → la skill `palabras-desarrollo`. Si tocas dibujo, `docs/ARTE.md`.

**Cómo trabaja el autor**
- Cada versión sale profesional y completa. El diseño es original: los parecidos se estudian, nunca se copian.
- Trabaja de forma quirúrgica: poco chat, sin capturas innecesarias, pruebas cortas. Las largas, solo cuando él las pida.
- Propón ideas, toma decisiones y anótalas en `docs/PREGUNTAS.md` si le corresponden.
- No audites a otras IA salvo que lo pida. Lo que él reporte se corrige de inmediato.
- Cada pedido queda en `docs/PLAN-VIVO.md` con su estado.

**Lo que no se negocia**
- Un anuncio por nivel y ninguno más. Todo se consigue jugando.
- Sin internet, sin cuenta y sin romper la partida `palabras.v1`.
- Nada de llaves, datos personales ni material ajeno en el repositorio.
- Rama y PR: nadie sube directo a `main` y nunca se fuerza un push.

**Comandos**
- `npm run -s construir` arma `dist/`; `npm run -s prueba` corre las pruebas (menos de un minuto).
- `node pruebas/recorrido.mjs [interfaz] [lengua] [carpeta] [ancho] [alto]` juega en el navegador.
- `gradle -p android assembleRelease bundleRelease` compila Android.
- `python3 escritorio/armar.py <zips de Electron> <html> escritorio/icono.png <salida> [completo]` arma computador.
- `node tools/todo.mjs` arma la historia ilustrada y el proyecto entero en un HTML.

**Sigue, en este orden**
1. Lo que reporte el autor al jugar en su celular.
2. La página ya está publicada. Cada unión a `main` la actualiza.
3. Versión `v1.2.0`, que el autor ya aprobó: él la crea en la página de Releases (la sesión en la nube no puede subir etiquetas). El flujo `Escritorio` le agrega los seis paquetes; el APK firmado se adjunta a mano.
4. Compras y anuncios reales en la prueba cerrada de Google Play.
5. Revisión nativa, una lengua a la vez.
6. AdMob en iPhone (`ios/Palabras/Tienda.swift`, caso `anuncio`).

---

## Decisiones que conviene conocer
- **El léxico se genera, no se edita a mano.** Los arreglos van en `tools/lexico.py`, que necesita las descargas de kaikki.org y `wordfreq`.
- **La palabra corta no se cierra sola** si es el comienzo de una más larga por hallar (`sirve` en `jugarTablero`).
- **La página oficial usa los textos del juego**, así sale en diez idiomas sin traducir dos veces.
- **La edición web de computador es la gratuita.** La completa se vende: no la subas a Releases.
- **Cada publicación en tiendas sube** `version` en `package.json`, `versionCode` y `versionName` en `android/app/build.gradle`, y los dos números de `ios/project.yml`.
