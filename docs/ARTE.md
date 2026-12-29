# Arte de Palabras

**Idea:** cada ciudad se dibuja con la técnica de impresión de su oficio. El juego trata de letras impresas, así que todo parece salido de una imprenta que cambia de país.

| Ciudad | Técnica que inspira | Color que manda |
|---|---|---|
| Medellín | Tipos de madera y cartel popular | Amarillo guayacán, rojo |
| Nueva Orleans | Linóleo | Noche violeta, naranja |
| Lisboa | Azulejo | Azul cobalto |
| Lyon | Telar y tarjeta perforada | Vino y rosa |
| Nápoles | Cartel de calle | Turquesa y tomate |
| Leipzig | Xilografía a dos tintas | Negro y rojo |
| Irkutsk | Hielo y grabado claro | Celeste y durazno |
| Jaipur | Estampado con bloque | Rosa y añil |
| Suzhou | Tinta aguada | Gris verdoso y sello rojo |
| Kanazawa | Estampa y reparación con oro | Índigo y oro |

## Reglas
- Contorno grueso, irregular y a mano. Nada de degradados brillantes, plástico ni sombras de caja.
- Personajes tiernos y toscos: pocas líneas, ojos grandes y gesto claro.
- Pantallas como viñetas: marcos, cajas de texto rectas y letrero inclinado.
- Letras: **Alfa Slab One** para títulos, **Bitter** para leer y **Atkinson Hyperlegible** como opción más legible. Las tres tienen licencia OFL.
- El color de cada ciudad nunca es la única señal: siempre hay forma, texto o ícono.
- Ningún monumento, logo ni personaje ajeno se copia. Las técnicas son tradicionales y de dominio público.

## Baúl
Diez clases: tinta, papel, letras, tintero, abrigo, sombrero, morral, Errata, melodía y marco. Cada clase tiene una pieza por ciudad, porque lo que Nilo se pone cuenta por dónde ha pasado.

## Cómo se dibuja
Todo es SVG hecho por `src/4-arte.js`: panoramas de 2400 × 1000 con capas y ruido de papel. Los íconos, la portada de tiendas y las láminas salen de `node tools/iconos.mjs`. No hay imágenes externas.

## La luz (`src/4b-luz.js`)
Cada ciudad se ilumina como una maqueta de papel recortado. El dibujo no se cambia: el orden en que se pinta cada pieza da su altura, y de ahí sale lo demás. Con luz neutra, el color es el de la tinta original.

| Recurso | Cómo se ve aquí |
|---|---|
| Ruido y texturas procedurales | Fibra del papel, bordes de las nubes, niebla y agua |
| Mapas de normales, rugosidad y oclusión; materiales PBR | Relieve de las capas; la tinta oscura brilla más que el papel; el oro de Kanazawa es metálico |
| Cielo panorámico de alto rango | Se calcula con la paleta de la ciudad y alimenta la luz ambiente y los reflejos. No es una foto |
| Sombras direccionales suaves | Salen del sol impreso y se alargan al atardecer |
| Dispersión subsuperficial | Guayacanes, velas, ropa, cometas, hojas y nieve a contraluz |
| Reflejos planares y cáusticas | Ríos, mar, hielo y la calle mojada de Nueva Orleans |
| Borde de Fresnel | Filo frío en el lado opuesto al sol |
| Dispersión atmosférica, nubes, niebla y rayos volumétricos | Por capas y en tonos planos, como papel |
| Geometría procedural y partículas | Papelitos doblados: pétalos, aves, chispas o nieve según la ciudad |
| Resplandor emisivo | Ventanas, faroles y lotos de noche |
| Desenfoque de movimiento | Solo al recorrer el panorama |
| ACES y etalonaje | Sombras hacia la tinta y luces hacia el papel de cada ciudad |

**Hora del cielo:** con el viaje (los diez niveles de una ciudad van de la mañana al alba siguiente), con el reloj del equipo o pasando sola en seis minutos.
**Calidad:** automática, suave, completa o apagada. La automática baja sola si el equipo se esfuerza. Con «Menos movimiento» queda una imagen quieta; con «Alto contraste», o sin WebGL 2, vuelve el dibujo plano.
**Al cambiar una escena:** revisar `NCIELO` (cuántas piezas son cielo), `ORILLA`, `BRILLA`, `AGUA` y `TRASLUZ`.

## Música
Melodías sintetizadas en el momento, con la escala y el pulso de cada ciudad. No se usan grabaciones ni obras existentes.
