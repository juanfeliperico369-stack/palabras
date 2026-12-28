# Palabras

**Un viaje por las palabras que no se dejan traducir.** Un juego de rueda de letras y crucigramas para aprender once lenguas, con una historia de cien páginas y un mundo libre que no se acaba. Sin internet, sin cuenta y sin prisa.

![Palabras](web/tarjeta.png)

- **Página y juego:** https://juanfeliperico369-stack.github.io/palabras/ (se publica al unir a `main`)
- **Interfaz:** español, inglés, francés, portugués, italiano, alemán, ruso, japonés, chino e hindi. **Para aprender:** esas y coreano.

## Armarlo
Necesitas Node 22. No hay dependencias.
```bash
npm run construir   # dist/web, dist/normal.html y dist/completo.html
npm run prueba
```
Android: `gradle -p android assembleRelease`. Computador: `escritorio/armar.py`. iPhone: `ios/project.yml` con XcodeGen.

## Documentos
| | |
|---|---|
| [Relevo](docs/RELEVO.md) · [Plan vivo](docs/PLAN-VIVO.md) · [Estado](docs/ESTADO.md) · [Bitácora](docs/BITACORA.md) | Cómo va y qué sigue |
| [Biblia](docs/BIBLIA.md) · [Historia](docs/HISTORIA.md) · [Arte](docs/ARTE.md) · [Investigación](docs/INVESTIGACION.md) | El juego (**cuentan el final**) |
| [Negocio y lanzamiento](docs/NEGOCIO-Y-LANZAMIENTO.md) · [Simulación](docs/SIMULACION.md) · [Propiedad](docs/PROPIEDAD.md) · [Llaves](docs/LLAVES.md) | Publicar y proteger |
| [Propuestas](docs/PROPUESTAS.md) · [Preguntas](docs/PREGUNTAS.md) · [Auditoría](docs/AUDITORIA.md) · [Skills](docs/SKILLS.md) | Decidir y seguir |

## Créditos
Historia, arte, música y código: OneZero · Infinite Tree. Todos los derechos reservados, salvo lo que sigue.
El léxico de `datos/lexico/` deriva de [Wikcionario](https://www.wiktionary.org) por medio de [kaikki.org](https://kaikki.org) y de [wordfreq](https://github.com/rspeer/wordfreq), y se comparte con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Las letras Alfa Slab One, Bitter y Atkinson Hyperlegible tienen licencia OFL (`letras/`).
