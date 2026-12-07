# Laboratorio bancario · Tasas de interés y devaluación

La implementación `2717140` incorpora los escenarios T01 y D01 sobre la rama del módulo 08. Junto con B01, el laboratorio cuenta con los tres escenarios guiados previstos en el currículo. Cada uno ofrece comparación de supuestos y un reto con variantes.

## Comprobación de los modelos

| Caso de referencia | Resultado esperado y obtenido |
| --- | --- |
| Bono con pago de US$110 en un año | US$100 al 10 % y US$88 al 25 % |
| Mismo pago a dos años | US$90,91 al 10 % y US$70,40 al 25 % |
| Activo de Bs 1.200, rendimiento local del 10 %, apertura a Bs 12 por US$1 | Bs 1.320 al cierre. A Bs 15 por dólar vale US$88, una pérdida del 12 % frente a los US$100 iniciales |
| Mismo activo, cierre a Bs 10 por US$1 | US$132, un rendimiento del 32 % en dólares |

Las pruebas contrastan los seis retos con importes calculados a mano. Cubren valores no finitos, límites del modelo, tasas iguales, apreciación, pérdida total y redondeo a la mitad de la unidad mínima. El material sobre la relación entre tasas y precios de bonos se contrastó con el boletín de Investor.gov el 7 de diciembre de 2026. Los casos, sus cifras y las pantallas son originales. [Boletín sobre el riesgo de tasa de interés](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-86)

## Verificación técnica

Antes de implementar, la prueba unitaria nueva falló al importar el motor y la prueba de navegador falló al buscar el enlace al escenario de tasas. Tras la implementación, en Node.js 24.22.3 y Chromium para Linux se obtuvieron estos resultados.

| Comando | Resultado |
| --- | --- |
| `npm test` | 54 pruebas unitarias aprobadas |
| `npm run build` | TypeScript estricto y compilación correctos |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 30 pruebas de navegador aprobadas |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas |

Se comprobó en navegador que los seis retos aceptan su importe y su explicación correspondientes. También se verificaron una explicación incorrecta con importe correcto, el reintento, los enlaces directos, el historial de navegación, la recarga sin conexión y la conservación del logro bancario anterior. La revisión de interfaz abarcó teclado y anchos de 320, 390, 768 y 1280 píxeles. [Tasas en móvil](../tasas-movil.png) · [Devaluación en móvil](../devaluacion-movil.png)

Quedan pendientes la revisión pedagógica y financiera independiente y la prueba en teléfonos físicos. El siguiente componente del roadmap es Radar de Carteras, con concentración, pérdida bajo un escenario adverso y caída desde el máximo previo.
