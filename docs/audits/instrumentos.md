# Aprende 05 · Comparar instrumentos

Implementación revisada localmente en `54d849f` sobre el módulo 04. La rama contiene seis de los ocho módulos básicos (01 a 06) y el laboratorio bancario. Quedan los módulos 07 y 08 del pensum básico.

El caso unitario y el recorrido de navegador se escribieron y ejecutaron antes de implementar. El primero falló por la ausencia del cálculo y el segundo al buscar el acceso al módulo. Los resultados finales corresponden a Node.js 24.22.3 y Chromium en Linux.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 41 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript estricto y compilación correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 21 recorridos aprobados, salida 0 |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas, salida 0 |

Se comprobaron a mano los importes de los cuatro escenarios y se probaron el impago, la pérdida total, el redondeo y los datos fuera de dominio. En navegador se verificaron la navegación, el guardado del diagnóstico, una respuesta incorrecta y el reintento con una variante, la conservación de logros anteriores y la evaluación sin conexión tras la carga inicial. La comprobación visual y de ancho incluyó 320, 390, 768 y 1280 píxeles y el selector de escenario con teclado.

Las definiciones se contrastaron con las fichas públicas de Investor.gov sobre [bonos](https://www.investor.gov/introduction-investing/investing-basics/investment-products/bonds-or-fixed-income-products/bonds), [acciones](https://www.investor.gov/introduction-investing/investing-basics/glossary/stock) y [ETF](https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-2), consultadas el 7 de diciembre de 2026. Los textos del módulo y las cifras de los escenarios son de elaboración propia. La implementación reutiliza las dependencias existentes.

Quedan pendientes la revisión pedagógica independiente y una prueba en teléfono físico. La revisión humana del PR precede a la integración.
