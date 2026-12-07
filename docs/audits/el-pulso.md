# El Pulso · Verificación del 7 de diciembre de 2026

La implementación `3cbcaac` parte del PR #11. La selección contiene cuatro noticias de archivo y un análisis de MercadoLibre propuesto para el domingo 13 de diciembre. Los cinco textos están en revisión privada. La fecha dominical identifica la edición propuesta y el catálogo de distribución sigue vacío.

## Evidencia editorial

| Original | Cifra contrastada | Documento primario y localizador |
| --- | --- | --- |
| Empleo en EE. UU. | −6.000 puestos en nóminas no agrícolas en noviembre de 2026 frente a octubre. Desempleo del 4,0 % en noviembre. | Informe del 4 de diciembre de 2026, introducción y apartados sobre hogares y establecimientos. [BLS](https://www.bls.gov/news.release/archives/empsit_12042026.htm) |
| Decisión de tasas | El comité mantuvo el rango objetivo en el 3,75–4,00 % anual. | Comunicado del 28 de octubre de 2026, primera decisión. [FOMC](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm) |
| Remesas regionales | América Latina y el Caribe recibió US$156.000 millones en 2023. Variación interanual del 7,7 %. | Nota del 26 de junio de 2024, sección regional. [Banco Mundial](https://www.worldbank.org/en/news/press-release/2024/06/26/remittances-slowed-in-2023-expected-to-grow-faster-in-2024) |
| Petróleo venezolano | Producción de crudo de 742.000 barriles diarios en 2023. | Informe actualizado el 8 de febrero de 2024, página numerada 5. [EIA](https://www.eia.gov/international/content/analysis/countries_long/Venezuela/pdf/venezuela_2024.pdf) |
| Análisis dominical | US$28.893 millones de ingresos netos e ingresos financieros, US$3.201 millones de resultado operativo y US$1.997 millones de ganancia neta del grupo en 2025. | Form 10-K presentado el 25 de febrero de 2026, Part II, Items 7 y 8, importes consolidados reportados para 2025. [MercadoLibre ante la SEC](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm) |

Los originales atribuyen las cifras a sus emisores y enlazan al documento. Las interpretaciones y los ejercicios son de redacción propia. La aplicación utiliza cifras puntuales y referencias bibliográficas. El material de terceros, incluidas imágenes, tablas originales y textos extensos, permanece en sus sitios de origen. El informe empresarial se atribuye al emisor que lo presentó ante la SEC. El contraste de cifra y período se completó en esta fecha. La aprobación económica y editorial independiente sigue pendiente.

Se consultaron como antecedentes `docs/el-pulso.md` de `mastergio1/ENJAMBRE-AI-AGENTS` en `fc795b885c989d59061ea8e98493e1d589e755b5` y `editions/PLANTILLA.md` de `mastergio1/newsletter` en `8b932dceea35b13e37937a0c0c96bc8a731dbfc4`. Esta entrega usa código, estilos y ejercicios originales. La revisión funciona con contenido estático y las dependencias ya presentes.

## Pruebas ejecutadas

Antes de implementar, la prueba unitaria falló al importar el módulo editorial y la prueba de navegador falló al buscar la portada de El Pulso. Tras incorporar el módulo, se obtuvieron los siguientes resultados en Node.js 24 y Chromium para Linux.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 65 pruebas unitarias aprobadas |
| `npm run build` y `npm run build:editorial` | TypeScript estricto y ambos bundles compilados |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 36 recorridos aprobados |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas |

Se probaron la navegación desde el aula y entre ediciones, los enlaces a los módulos y la recarga sin conexión del dominical en la versión de revisión. Los títulos y las URL de los cinco originales están ausentes de los archivos JavaScript que genera el build de distribución. Las cinco fuentes y las cinco respuestas correctas se comprobaron también con anchos de 320, 390, 768 y 1280 píxeles, navegación por teclado y movimiento reducido. La vista de lectura para el chat se probó sin red en un marco de navegador aislado.

Pendientes de esta entrega quedan la revisión humana, la decisión de qué ediciones publicar y las pruebas en teléfonos físicos. [Portada](../pulso-movil.png) · [Dominical](../pulso-dominical-movil.png)
