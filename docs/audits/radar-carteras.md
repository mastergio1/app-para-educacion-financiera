# Radar de Carteras

Implementación `09fbeb1`, sobre el laboratorio bancario del PR #10. El componente de Radar previsto en S2 incluye concentración, pérdida por un shock y caída máxima. Todos sus datos son ficticios. El siguiente entregable previsto en S2 es El Pulso / Radar Diario.

## Criterios verificados

| Ejercicio de control | Resultado obtenido |
| --- | --- |
| US$100 con cuatro pesos iguales y una caída del 40 % solo en Cacao | HHI de 0,25 y saldo final de US$90 |
| US$100 con pesos de 70/10/10/10 y la misma caída en Cacao | HHI de 0,52 y saldo final de US$72 |
| Apertura de US$100, primer cierre a US$80 y segundo cierre a US$88 | Caída máxima del 20 % entre la apertura y el primer cierre |
| Apertura de US$100, máximo posterior de US$125 y cierre a US$75 | Caída máxima del 40 % |
| Falta un peso, los pesos suman 99 % o se desconoce un cierre | La pantalla explica qué dato impide calcular el indicador correspondiente |

El 7 de diciembre de 2026 se revisaron en modo de lectura los conceptos del repositorio `mastergio1/portfolio-radar` en `66f441892c8284da5b660e175cf3f1857994a3ff`, en particular `core/concentration.py`, `core/shock_resistance.py` y `core/sequence_risk.py` bajo `radar_cartera/`. Ese árbol carece de un archivo de licencia identificado. El motor TypeScript, la interfaz y las series del ejercicio se escribieron para Rubicon Educación. Se contrastó la definición del HHI con la publicación del Departamento de Justicia de EE. UU. El ejercicio usa pesos entre cero y uno. [Definición del HHI](https://www.justice.gov/atr/herfindahl-hirschman-index)

## Ejecución

Las pruebas se escribieron primero. La prueba del motor falló al importar el módulo ausente. La de navegador falló al intentar abrir Radar desde el aula. Con la implementación terminada se ejecutó lo siguiente en Node.js 24.22.3 y Chromium para Linux.

| Comando | Resultado |
| --- | --- |
| `npm test` | 61 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript estricto y compilación correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 33 recorridos aprobados, salida 0 |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas, salida 0 |

Se probaron pesos inválidos y fraccionarios, compensación entre pérdidas y ganancias, pérdida total, redondeo y ausencia de datos. En navegador se comprobaron las tres variantes del reto, el rechazo de respuestas incompletas o erróneas, la persistencia del logro y la recarga sin conexión. En anchos de 320, 390, 768 y 1280 píxeles se comprobaron el teclado, la fuente visible y la ausencia de desbordamiento horizontal con movimiento reducido. [Captura móvil](../radar-carteras-movil.png)

La implementación usa las dependencias existentes. Quedan pendientes la revisión independiente pedagógica y financiera y las pruebas en teléfonos físicos.
