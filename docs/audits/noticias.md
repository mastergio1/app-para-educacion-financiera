# Aprende 07 · Contrastar una noticia

Implementación en `a5074fd` sobre el módulo 05. Están implementados los módulos 01 a 07 del pensum básico y el laboratorio bancario. El siguiente módulo es 08, Mi primera decisión informada.

## Comprobaciones

Antes de implementar, la prueba unitaria falló al importar el archivo de casos y la prueba de navegador falló al buscar el enlace al módulo. Los resultados finales corresponden a Node.js 24.22.3 y Chromium en Linux.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 44 pruebas unitarias aprobadas, salida 0 |
| `npm run build` | TypeScript estricto y compilación correctos, salida 0 |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 24 recorridos aprobados, salida 0 |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas reportadas, salida 0 |

Los ensayos cubren aciertos, desaciertos y respuestas incompletas, el origen y la independencia de los documentos, y la clasificación de un dato, una valoración y una inferencia. Se verificaron las tres variantes del reto, el reintento, la recuperación del progreso, el diagnóstico independiente y el acceso sin red a los casos tras la carga inicial. Se comprobaron portada, lecciones, práctica y reto a 320, 390, 768 y 1280 píxeles, con selección por teclado y movimiento reducido.

## Procedencia y límites

El 7 de diciembre de 2026 se contrastaron las cifras y fechas con los documentos originales. El informe del BLS registra una subida del 2,5 % del IPC-U general sin ajuste estacional en los doce meses hasta agosto de 2024. El comunicado del FOMC fija el recorte del 18 de septiembre en medio punto porcentual y consigna el voto disidente favorable a un recorte de un cuarto de punto. Las explicaciones en español son de elaboración propia sobre hechos públicos. Se enlaza al material original, sin reproducir tablas, fotografías ni textos de terceros. [BLS, 11 de septiembre de 2024](https://www.bls.gov/news.release/archives/cpi_09112024.htm) · [Reserva Federal, 18 de septiembre de 2024](https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm)

La comparación histórica integra el material de clase. Los cuatro expedientes evaluativos son ficticios y se identifican como tales. La entrega utiliza las dependencias existentes. Continúan pendientes la revisión pedagógica independiente y la prueba con participantes en teléfonos físicos.
