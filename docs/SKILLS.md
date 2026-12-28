# Skills: cómo usarlas en cada IA

Están en `.claude/skills/`, con copia idéntica en `.agents/skills/`.

| Skill | Para qué |
|---|---|
| `palabras-desarrollo` | Trabajar en este juego |
| `metodo-del-autor` | Cómo pide trabajar el autor |
| `motor-city-diseno-ui` | Revisar diseño de pantallas y portadas |
| `motor-city-web-moderna` | HTML, CSS y JS con buena compatibilidad |
| `motor-city-qa-playwright` | Pruebas en navegador de celular |

| IA | Cómo se instala |
|---|---|
| Claude Code | La carga sola. Para todos tus proyectos: `cp -r .claude/skills/* ~/.claude/skills/` |
| Codex, Antigravity y Gemini CLI | Leen `.agents/skills/` y `AGENTS.md` o `GEMINI.md` |
| Cursor | Lee `AGENTS.md`; si no toma la skill, copia su `SKILL.md` a `.cursor/rules/palabras.mdc` |
| Otra IA | Pega el `SKILL.md` al comienzo de la conversación |

Se edita en `.claude/skills/` y se copia con `cp -r .claude/skills/. .agents/skills/`.
