# Fundamentos de Organiza y Ahorra

Al añadir el módulo 04, los cuatro módulos de la etapa S1 tienen una implementación revisable. En conjunto incluyen doce microlecciones y cuatro retos con variantes.

| Módulo | Competencia evaluada | Commit de implementación |
| --- | --- | --- |
| 01 · Saldos | Reconstruir el saldo bancario y el total equivalente | ba90f71 |
| 02 · Compromisos | Priorizar el pago necesario y calcular el margen semanal | 9bf020e |
| 03 · Meta de ahorro | Calcular el aporte y adaptar el plan al margen semanal | 0fb663d |
| 04 · Imprevistos | Actualizar el precio, calcular el faltante y resolver el pago al vencimiento | 6e1e279 |

## Verificación del módulo 04

Pruebas ejecutadas en Node.js 24.22.3 y Chromium en Linux. Antes de implementar, el caso unitario falló porque faltaba el motor de cálculo y el recorrido de navegador falló al buscar el acceso al módulo.

| Comando | Resultado |
| --- | --- |
| `npm test` | 37 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript estricto y compilación correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 18 pruebas de navegador aprobadas, salida 0 |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas, salida 0 |

Se probaron la liberación en el día del vencimiento, una reserva que alcanza exactamente, un déficit aun después de la liberación, valores inválidos y el redondeo a céntimos. El recorrido incluye reintento con otro caso, controles por teclado, persistencia y recarga sin red tras la primera carga. Se comprobó la portada, las lecciones, la práctica y el reto a 320, 390, 768 y 1280 píxeles.

La entrega reutiliza las dependencias existentes. Sigue pendiente la revisión pedagógica independiente y la validación con participantes en teléfonos físicos. La integración y la publicación esperan la aprobación del responsable.
