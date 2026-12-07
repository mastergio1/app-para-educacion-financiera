# Validación de la beta · 7 de diciembre de 2026

Implementación verificada en `c1cfc94612534ea3ab10a06ecd37a7928993c3dd`, sobre la revisión editorial `ada2a0d`. La comprobación técnica de S3 cubre el recorrido del aula al reto final, la caché sin conexión y el guardado local. El piloto con adultos y la revisión en teléfonos físicos siguen pendientes. [Protocolo y ficha de sesión](../piloto-beta.md)

## Problemas reproducidos y cambios

| Situación observada antes del cambio | Comportamiento comprobado en la nueva revisión |
| --- | --- |
| Llegaba el HTML y se interrumpía el archivo JavaScript de la primera visita. Quedaba la pantalla vacía. | La página ofrece una acción de recarga que recupera la ruta original al volver la conexión. |
| En comisiones faltaba el diagnóstico previo. El primer reto admitía el mismo resultado que el ejemplo resuelto. | El diagnóstico guarda el primer importe válido y se registra aparte del logro. El ejemplo da −US$0,50 y el primer reto da −US$0,75. Copiar el resultado del ejemplo activa la explicación. |
| Al recargar Progreso se volvía al aula. | El enlace `/#progreso` sobrevive a la recarga, al cierre de pestaña y a la navegación hacia atrás. |
| Tras un fallo temporal de almacenamiento, el siguiente guardado ocultaba el aviso aunque faltara la primera lección. | Se reintentan los hitos pendientes. Dos lecciones estudiadas aparecen completas tras recargar. Si otra pestaña guarda el diagnóstico pendiente, ambas pasan a mostrar el valor persistido. |

Los seis casos de regresión se reprodujeron antes de sus respectivas correcciones. Una prueba recorre el módulo 08 desde el aula, interrumpe la conexión después de instalar la caché, completa las lecciones y el reto y reabre Progreso en otra pestaña sin red. [Pruebas de regresión](../../tests/validacion-beta.spec.ts) · [Diagnóstico en móvil](../diagnostico-comisiones-movil.png)

## Ejecución reproducible

Desde la raíz de la rama, con Node.js 24.22.3, Chromium 156 para Linux y las dependencias del archivo de bloqueo, se obtuvieron estos resultados. El proyecto comprueba tipos en ambos builds.

| Comando | Resultado |
| --- | --- |
| `npm test` | 65 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript y compilación de distribución correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 42 recorridos aprobados, salida 0. Playwright también compila y sirve la versión privada de revisión editorial. |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas notificadas, salida 0 |
| `gh issue list --state open --limit 100` | Lista vacía el día de la verificación |

Entre las regresiones matemáticas pasaron el rendimiento neto de −US$0,50, el HHI de 0,25 con cuatro pesos iguales, la caída máxima del 20 % en la serie 100 → 80 → 88 y el rendimiento en dólares del 32 % con retorno local del 10 % y apreciación de la moneda local del 20 %.

## Conexión lenta y recarga

Se sirvió el build de distribución con Vite en localhost. Se abrieron tres contextos de Chromium con caché vacía y pantalla de 390 × 844. Para cada uno se fijó una latencia de 300 ms, una descarga de 800 kb/s y una subida de 400 kb/s con la emulación de red de Chromium. Se midieron el tiempo desde la navegación hasta que apareció «Comenzar módulo», el tiempo hasta que el *service worker* tomó control y, después de resolver el diagnóstico y desconectarse, el tiempo de recarga hasta ver su resultado en Progreso.

| Observación | Aula visible | Caché activa | Progreso visible al recargar sin red |
| --- | ---: | ---: | ---: |
| 1 | 2.354 ms | 2.647 ms | 90 ms |
| 2 | 2.315 ms | 2.359 ms | 75 ms |
| 3 | 2.380 ms | 2.415 ms | 69 ms |

En las tres ejecuciones el navegador solo pidió recursos al origen de la app. Los tiempos corresponden al servidor y equipo de prueba. La primera visita necesita red para descargar la página y los archivos. Si el navegador bloquea el almacenamiento, los avances pendientes permanecen en la pestaña hasta el siguiente guardado satisfactorio. Recargar o cerrar antes puede perderlos.

## Accesibilidad, dependencias y revisión pendiente

Con axe-core 4.10.3, pantalla de 390 × 844 y movimiento reducido, se ejecutaron las reglas etiquetadas WCAG 2 A/AA y 2.1 A/AA sobre 14 pantallas de entrada. Se incluyeron Mi aula, Progreso, los siete módulos con ruta propia, los tres laboratorios bancarios, Radar de Carteras y la portada de distribución de El Pulso. También se revisaron cuatro estados del módulo de comisiones: diagnóstico, error de entrada, explicación y reto posterior. La herramienta informó cero infracciones en las 18 vistas. Algunas comprobaciones de contraste en las portadas quedaron indeterminadas. Quedan la revisión manual de esas combinaciones y los recorridos con lector de pantalla en teléfonos físicos.

Se revisaron los accesos al almacenamiento y a la red en el código del cliente y en el generador de la caché. El recorrido observado funciona con recursos locales y sin IA en vivo. El cambio conserva las dependencias y licencias de la aplicación. axe-core solo se usó como herramienta externa de comprobación. La versión de distribución de El Pulso continúa con el catálogo aprobado vacío. Cinco originales están pendientes de revisión humana. [Auditoría editorial](el-pulso.md)

No se observaron defectos que bloquearan los recorridos probados ni había incidencias abiertas en GitHub al comprobar el repositorio. La cobertura se limita a los casos descritos. Para revisar el candidato de entrega aún faltan el piloto, las comprobaciones manuales indicadas y la decisión editorial. Al cierre se registran **0 participantes**. La finalización, los aciertos, la experiencia móvil real y la retención a siete días quedan sin datos.

## Reversión

Mientras el PR esté en borrador, puede cerrarse para conservar la base del PR anterior. Si el cambio llega a integrarse, revertir su commit de implementación y compilar de nuevo. Las claves existentes de progreso se mantienen y las versiones anteriores ignoran la nueva clave del diagnóstico.
