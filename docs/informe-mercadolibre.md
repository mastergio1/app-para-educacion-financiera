# Empresa bajo la lupa · MercadoLibre

Muestra propuesta para el domingo 13 de diciembre de 2026. El resumen gratuito presenta el informe anual y tres cifras. La práctica adicional pide localizar la evidencia en el estado financiero, comparar períodos y explicar qué dato falta para evaluar el riesgo de crédito.

En la compilación editorial, `/#planes` enlaza el resumen en `/#el-pulso/mercadolibre` y la muestra Plus en `/#el-pulso/mercadolibre/informe`. La muestra se distribuye para revisión. El ejercicio se puede repetir y la evaluación de los 24 módulos sigue teniendo su propio registro. Una suscripción individual y el acceso financiado por una institución siguen siendo propuestas.

## Fuente y cálculos

Se consultó el 7 de diciembre de 2026 el Form 10-K de MercadoLibre, Inc., presentado el 25 de febrero de 2026, expediente 0001099590-26-000006. Los importes corresponden al grupo consolidado y se expresan en millones de dólares estadounidenses. Los ejercicios terminan el 31 de diciembre. Los datos de 2023 y 2024 se toman de las columnas comparativas de la misma presentación. El texto explicativo es propio y las referencias llevan al documento original. [Informe en la SEC](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm)

| Ejercicio | Ingresos netos e ingresos financieros | Resultado operativo | Ganancia neta | Margen operativo calculado |
| --- | ---: | ---: | ---: | ---: |
| 2023 | 15.107 | 2.207 | 987 | 14,61 % |
| 2024 | 20.777 | 2.631 | 1.911 | 12,66 % |
| 2025 | 28.893 | 3.201 | 1.997 | 11,08 % |

El margen divide el resultado operativo entre los ingresos del mismo año y multiplica por cien. Los resultados se redondean al mostrarlos. La ganancia en dólares aumentó entre 2024 y 2025 y el margen disminuyó 1,58 puntos porcentuales. [Estado consolidado de resultados, Item 8](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm#if73efadc2dc34d5f92d093661c4e713b_229)

Al cierre de 2025, US$42.667 millones de activos menos US$35.919 millones de pasivos dejaban US$6.748 millones de patrimonio. El saldo de fondos por pagar a clientes de US$13.029 millones ya está incluido en los pasivos. El estado de flujos registra US$12.116 millones de efectivo neto de actividades operativas y una contribución de US$5.341 millones por la variación de fondos por pagar a clientes. Son flujos del año, mientras que el balance mide saldos en una fecha. [Balance](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm#if73efadc2dc34d5f92d093661c4e713b_226) · [Flujos de efectivo](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm#if73efadc2dc34d5f92d093661c4e713b_238)

La provisión para cuentas de cobro dudoso subió de US$1.858 millones a US$3.091 millones. La dirección atribuye el aumento principalmente al mayor otorgamiento de crédito. Rubicon propone contrastar esa explicación con la morosidad de grupos comparables de préstamos a igual antigüedad. Esa comparación es una pregunta para investigar. [Análisis de la dirección, Item 7](https://www.sec.gov/Archives/edgar/data/1099590/000109959026000006/meli-20251231.htm#if73efadc2dc34d5f92d093661c4e713b_82)

## Qué observar en la revisión

1. Pedir al lector que anticipe qué ocurre por cada US$100 de ingresos cuando sube la ganancia en dólares. Registrar si necesita el cálculo guiado.
2. Pedirle que use un período distinto, 2023, y señale los dos renglones que utilizó. La aplicación evalúa por separado cálculo, fuente, interpretación y dato necesario para investigar el riesgo. Permite revisar una respuesta conservando las otras.
3. Comparar qué puede explicar después del resumen y después del informe. Preguntar qué actividad adicional volvería a usar. La revisión editorial independiente, la prueba con lectores y la disposición a pagar siguen pendientes.

[Portada en móvil](informe-mercadolibre-movil.png) · [Cálculo guiado](informe-mercadolibre-calculo.png)

## Verificación del candidato

El candidato `03a2d5b089d466971deea79840a2b351f1ab21a3` parte del catálogo de planes `53d9e65`. Las primeras pruebas nuevas detectaron la ausencia de la muestra y de sus enlaces. Una prueba posterior reprodujo la pérdida de foco al enviar la práctica vacía. La versión aquí descrita devuelve el foco al primer campo pendiente.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 82 pruebas aprobadas, salida 0. Incluyen márgenes, identidad del balance, cifras comunes al resumen y evaluación independiente de las respuestas. |
| `npm run build` | TypeScript y compilación habitual correctos, salida 0. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | 78 pruebas aprobadas, salida 0. El segundo servidor compiló la distribución editorial. |
| Separación de distribuciones | El enlace directo en la compilación habitual lleva al archivo de El Pulso. Se examinó el JavaScript precargado. El texto del informe y los enlaces a sus partidas aparecen solo en la distribución editorial. |
| Conectividad y navegación | Se probaron el formulario tras recargar sin red, la navegación por Planes y el resumen, el progreso previo y el enlace a la fuente. En el HTML portátil se verificaron además el acceso al Radar, el proyecto final y la recarga del progreso con la red desactivada. |
| Accesibilidad | En Chromium se comprobaron lectura, explicación y corrección a 320, 390 y 1280 px. Se verificó el foco y la activación por teclado. Axe-core no registró infracciones en las reglas WCAG 2 y 2.1 A y AA ejecutadas en las nueve vistas. Ninguna mostró desbordamiento horizontal. |
| Dependencias | Se conservaron las dependencias y licencias existentes. `npm audit --audit-level=high` informó cero vulnerabilidades conocidas. La consulta de incidencias abiertas en GitHub devolvió cero. |

Se puede descartar el PR en borrador o revertir su integración para volver al catálogo anterior. La práctica del informe opera en memoria. No requiere migrar datos ni progreso.
