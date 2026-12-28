# Llaves, secretos y archivo privado

**Aquí no hay ningún valor secreto.** Este documento dice qué existe, dónde va y qué pasa si se pierde.

## 1. Llaves
| Qué | Dónde se guarda | Para qué | Si se pierde |
|---|---|---|---|
| `palabras-subida.jks` y su contraseña | Archivo privado y copia sin conexión. En el equipo que compila: `android/keystore.properties` | Firmar la app de Android | Con la firma de Google Play se puede pedir otra llave de subida; fuera de Play no hay reemplazo |
| Identificadores de AdMob | `android/publicidad.properties` | Anuncios reales. Sin el archivo se usan los de prueba de Google | Se copian otra vez de la consola |
| Cuenta de Google Play, Apple, Steam y otras | Gestor de contraseñas con doble verificación | Publicar y cobrar | Recuperación de cada tienda |
| Certificados de Apple | Llavero del Mac o Xcode | Firmar en iPhone | Se generan otra vez |
| Certificado de Windows y notarización de Apple | Archivo privado | Quitar el aviso de «editor desconocido» | Se vuelven a comprar o generar |
| Enlace de donación | `datos/enlaces.json` | No es secreto | — |

`.gitignore` ya excluye `*.jks`, `keystore.properties`, `publicidad.properties` y `llave-privada/`. Si una llave llega a un repositorio público, hay que darla por perdida y cambiarla: borrar el archivo no basta.

**Conectar la llave:** copia `android/keystore.properties.ejemplo` como `android/keystore.properties`, escribe la ruta y la contraseña, y corre `gradle -p android bundleRelease`.

## 2. Qué es el archivo privado
Es un repositorio privado, `palabras-privado`, con lo que no conviene mostrar. El público conserva lo que la gente puede jugar y leer.

| Público (`palabras`) | Privado (`palabras-privado`) |
|---|---|
| Página, juego publicado y privacidad | Negocio, simulación y cifras de ventas |
| Créditos y licencias de los datos | Propiedad, contratos, permisos y certificados |
| Versiones para descargar | Biblia con el final e historia completa |
| Guía para reportar fallas | Llaves **cifradas**, o mejor solo en el gestor de contraseñas |

**Cómo mudarse:** crea el repositorio privado, copia este completo con su historia (`git push --mirror`) y sigue el trabajo allí. En el público deja solo lo que genera `dist/web/`. **Lo que ya fue público pudo ser copiado:** mudarlo no lo vuelve secreto.
