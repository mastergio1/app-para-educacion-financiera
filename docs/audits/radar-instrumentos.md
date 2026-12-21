# Radar de Carteras · cuatro instrumentos en una simulación

El ejercicio usa nombres de instrumentos reales y 252 jornadas inventadas en dólares. Las cifras ilustran cómo influyen el plazo, la concentración y los movimientos compartidos en una cartera. Se eligieron para enseñar esos efectos. No se descargaron cotizaciones ni se midió el comportamiento histórico de Apple, VTI o el Tesoro. El ejercicio no predice rentabilidades ni recomienda una cartera.

## Cómo se construye el caso

El generador usa cuatro factores normales independientes con semilla 1986. Una unidad del factor de mercado mueve el ETF un 1,05 %. La acción combina 1,2 veces ese cambio con un factor específico de la empresa de escala 1 %. El ejercicio mide concentración por instrumento. Un ETF puede incluir acciones que el alumno ya tiene por separado. Esta simulación omite la composición interna del fondo y cualquier peso real de Apple en él.

Para los dos títulos del Tesoro se aproxima el cambio porcentual de precio multiplicando el cambio de tasa por la duración modificada con signo opuesto. A modo de ejemplo, una subida de 0,10 puntos porcentuales equivale a 0,001. Con duración 8, el precio bajaría cerca del 0,8 %. Con duración 0,24, bajaría cerca del 0,024 %. Se mantienen los plazos constantes mediante renovación. El modelo omite convexidad, calendario de cupones y liquidación al vencimiento. La tasa larga varía con un factor de escala 6 puntos básicos y la corta comparte 3 puntos básicos del mismo factor más otro independiente de escala 5 puntos básicos.

En la jornada 112 se restan 7,5, 4,5, 1,2 y 0,036 puntos porcentuales a los cambios respectivos antes de centrar las series en las medias elegidas. El escenario de choque aislado de la pantalla principal se calcula por separado. Los gráficos suponen rebalanceo diario y omiten costos, impuestos, aportes, retiros y riesgo cambiario.

| Orden del motor | Media anualizada impuesta | Volatilidad anual calculada |
| --- | ---: | ---: |
| Acción Apple (AAPL) | 13 % | 29,64 % |
| ETF de acciones VTI | 7,8 % | 18,42 % |
| Tesoro de EE. UU. a 10 años (UST10Y) | 4,3 % | 7,96 % |
| Letra del Tesoro de EE. UU. a 3 meses (UST3M) | 3 % | 0,23 % |

UST10Y y UST3M son identificadores internos de plazos. La correlación diaria de AAPL con VTI da 0,79 y con la letra, 0,06. La de los dos títulos del Tesoro da 0,60. La tabla de correlaciones usa los rendimientos sin ajustar. La volatilidad, el Sharpe y la frontera usan la covarianza ajustada por Ledoit y Wolf. El Sharpe toma una referencia ficticia del 3 % anual. En la letra resulta prácticamente cero por construcción. El reparto de mayor Sharpe varió en promedio un 56,13 % al repetir la estimación en 200 remuestreos, una señal de inestabilidad.

## Resultados reproducibles sobre US$100

| Reparto | Saldo en la jornada 252 | Caída máxima | CVaR diario al 95 % | Franja central del 90 % en la jornada 63 |
| --- | ---: | ---: | ---: | ---: |
| Partes iguales | US$106,53 | 8,35 % | 1,68 % | US$89,32 a US$109,28 |
| 70 % AAPL y 10 % en cada otro instrumento | US$108,42 | 17,66 % | 3,12 % | US$79,88 a US$118,28 |
| Solo letra | US$103,04 | 0,035 % | 0,017 % | US$99,81 a US$100,20 |

La franja proviene de 400 trayectorias de Monte Carlo de 63 jornadas. Se resta la media diaria antes de remuestrear para estudiar dispersión. Por eso la franja y el saldo de las 252 jornadas responden a preguntas distintas. El CVaR promedia las pérdidas diarias que alcanzan o superan el umbral VaR de la muestra. Puede haber pérdidas mayores en otros casos.

## Reproducción local

Con el repositorio original disponible localmente, NumPy 2.3.5, SciPy 1.17.0, pandas 2.2.3 y Node.js 24.22.3, desde la raíz de Rubicon se puede ejecutar lo siguiente.

```sh
motor=$(mktemp -d)
git -C /ruta/portfolio-radar archive 66f441892c8284da5b660e175cf3f1857994a3ff radar_cartera | tar -x -C "$motor"
PYTHONPATH="$motor" python3 scripts/radar.py
node --test tests/radarModel.test.ts
npm run typecheck
```

Se cotejaron los archivos de laboratorio, riesgo de cola y proyecciones con ese commit y se regeneraron dos veces los datos y controles con resultados idénticos byte a byte en este entorno. Las pruebas comparan siete medidas en ocho repartos con Python, con diferencia absoluta menor que 10⁻¹⁰. También revisan los 25.200 índices de las trayectorias, los cuatro extremos individuales y los 1.771 repartos posibles en pasos de cinco puntos porcentuales. Esta última prueba comprueba las series diarias y las métricas del motor. La comparación con Python acredita el cálculo bajo estos supuestos. Queda por revisar con una persona el valor pedagógico de los supuestos y su presentación.

## Hechos históricos y cálculo de exposición

Consulta del 20 de diciembre de 2026. [Vanguard, desglose de VTI](https://advisors.vanguard.com/investments/products/vti/vanguard-total-stock-market-etf?source=autosugg), sección «Holdings details», 31 de octubre de 2026, muestra un 6,90 % en Apple. El desglose es dinámico. Hay que seleccionar la fecha indicada para comparar. [Apple ante la SEC, informe al 28 de septiembre de 2024](https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm) identifica la acción ordinaria AAPL. El Tesoro estadounidense describe la [nota a 10 años con pagos semestrales](https://www.treasurydirect.gov/marketable-securities/treasury-notes/) y la [letra a 13 semanas](https://www.treasurydirect.gov/marketable-securities/treasury-bills/).

El dato del 6,90 % se usa solo en el cálculo didáctico de exposición directa e indirecta. No se añade a los rendimientos de VTI ni a la suma de los pesos. Para 25 % directo y 25 % en VTI se obtiene 25 + 25 × 0,069 = 26,725 %. Para la matrícula de Ana resulta 10 + 20 × 0,069 = 11,38 %. La simulación separada del Enjambre usa 20 × 0,90 + 50 × 0,96 + 30 × 1,05 = 97,50. Ningún precio o retorno de esos ejercicios es una cotización real.
