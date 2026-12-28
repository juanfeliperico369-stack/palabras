# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Palabras

> El protocolo del autor, `PROTOCOLO-AUTOR.md`, vale para toda IA.

Lee en este orden:
1. `docs/RELEVO.md`: el prompt, las reglas y qué sigue;
2. `docs/PLAN-VIVO.md`: cada pedido con su estado;
3. la skill `palabras-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`): el mapa del código.

- **Comprobar:** `npm run -s construir && npm run -s prueba`. Las pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`.
- **Nunca** llaves, datos personales ni material ajeno en el repositorio.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
