# Practica 08 · Mi primera decisión informada

Implementación en `07696d1`, sobre la rama del módulo 07. En la versión compilada se abrieron desde Mi aula los ocho módulos del núcleo y se contaron 24 microlecciones. Cada módulo tiene un reto con variantes. Las entregas están en ramas de revisión. Para la etapa de laboratorios quedan los escenarios de tasas y devaluación, junto con las demás entregas de la beta.

## Evidencia de pruebas

En Node.js 24.22.3 y Chromium en Linux, la prueba unitaria nueva falló primero por la ausencia del evaluador. La prueba de navegador falló al buscar el enlace del módulo. Con la implementación terminada se obtuvieron estos resultados.

| Comando | Resultado |
| --- | --- |
| `npm test` | 47 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript estricto y compilación correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 27 recorridos aprobados, salida 0 |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas, salida 0 |

Se probaron las tres decisiones de no invertir, las explicaciones incompatibles con la acción elegida, el rechazo de respuestas incompletas y las dos formas de aprobar la oferta documentada. En navegador se verificaron diagnóstico independiente, reintento, persistencia, recarga sin conexión y conservación de logros anteriores. La revisión de la interfaz incluyó 320, 390, 768 y 1280 píxeles, teclado, movimiento reducido y acceso visible a la fuente.

Las situaciones son ficticias. Se contrastaron las señales de alerta con el material educativo de Investor.gov el 7 de diciembre de 2026. La app presenta explicaciones propias y enlaza la fuente. Los ejercicios no verifican proveedores reales. [Señales de fraude](https://www.investor.gov/protect-your-investments/fraud/how-avoid-fraud/red-flags-investment-fraud-checklist)

La entrega utiliza las dependencias existentes. Siguen pendientes la revisión pedagógica independiente y la prueba en teléfonos físicos antes de integrar y publicar.
