# Informe de estado · 1.2.0 · 29 de diciembre de 2026

## Comprobado
| Qué | Resultado |
|---|---|
| Textos completos y tableros posibles en las once lenguas | 14 pruebas de 14 |
| Recorridos en navegador: dos niveles completos y todas las pantallas | Sin errores en 16 combinaciones de lengua y tamaño, de 360 × 640 a 1280 × 800 |
| Android normal y completo, APK y AAB | Compilan y quedan firmados |
| Computador | Abre en Windows, Mac (Apple Silicon) y Linux de verdad |
| iPhone | Las dos ediciones compilan; la gratuita abre en el simulador |
| Página oficial | Celular y computador, sin desbordes |
| Diez giros, duelo, reto, encargos y pasaporte | Jugados completos por `pruebas/giros.mjs` en inglés, vertical y acostado, sin errores |
| Luz de las diez ciudades | Vista en imágenes de día, tarde y noche; cambios de ajustes y pérdida de la tarjeta gráfica sin errores |

## Sin comprobar
- Los giros en japonés, chino, hindi y coreano, y si su dificultad resulta justa para una persona.
- La marea en movimiento y la pista sonora con una voz de verdad.
- La fluidez y el gasto de batería de la luz en una tarjeta gráfica real: aquí se probó por software.
- Las apps de Android instaladas: compilan y tienen firma válida, pero no se han abierto en un equipo.
- Celulares reales: rendimiento, voz, micrófono, gestos y vibración.
- Compras y anuncios verdaderos. Hacen falta las cuentas.
- Lectura de los textos por personas nativas.
- Los cien niveles seguidos a mano.
- Lectores de pantalla y la edición para ARM y Mac Intel.

## Limitaciones conocidas
- La voz depende de las que tenga instaladas cada equipo.
- En iPhone el micrófono no está disponible y no hay anuncios todavía.
- Windows y Mac avisan que el programa no está firmado; la solución está en `LEEME.txt`.
- El léxico viene de Wikcionario: puede haber un significado poco usual. Se corrige en `SALTA`, `SENTIDO` o `PREFIERE` de `tools/lexico.py`.
