# Prácticas con repreguntas · 7 de diciembre de 2026

Se verificó la implementación `dd509d5` sobre la beta `685fbc7`. El cambio afecta a Comisiones y Lectura de noticias. La portada de cada tema ofrece acceso al recorrido habitual y al nuevo. Los contenidos, expedientes y repreguntas son originales y están incluidos en la compilación. [Protocolo comparativo](../piloto-razonamiento.md)

## Qué se observó

En comisiones, predecir una pérdida porque «siempre se pierde cuando hay comisión» abre un caso en que baja únicamente la comisión. Predecirla comparando correctamente US$1,50 y US$2 conduce a calcular y explicar el punto de equilibrio. La opción de ayuda descompone el 10 % de US$15 en dos cantidades y deja retomar la comparación. En noticias se pregunta cuántos registros sustentan dos titulares o cómo cambiaría la conclusión con una segunda comprobación independiente. [Comisiones en móvil](../repregunta-comisiones-movil.png) · [Noticias en móvil](../repregunta-noticias-movil.png)

Cada tema incluye dos casos nuevos. En el primer caso de noticias se aceptan tanto compartir las inscripciones atribuidas a la planilla como reservarse el titular sobre asistencia. El alumno confirma su decisión antes de ver las opciones de fundamento. La corrección llega tras responder qué dato nuevo permitiría revisar su conclusión. El resumen distingue los tres criterios y conserva el resultado del primer caso mientras dure esa visita. Un caso coherente en los tres criterios guarda el logro en Progreso mediante las claves existentes.

## Pruebas

La prueba unitaria nueva y los cuatro primeros recorridos de navegador fallaron con la compilación anterior. Otra prueba reprodujo que faltaba la opción de cambiar la ayuda antes de responder el caso difícil. Se añadió esa opción y se volvió a ejecutar la suite.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 69 pruebas unitarias aprobadas, salida 0. Incluye las ramas por razonamiento y el contraste de los importes con la función de cálculo de la beta. |
| `npm run build` | TypeScript y compilación de distribución correctos, salida 0. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` | 48 pruebas de navegador aprobadas, salida 0. Playwright compila también la versión de revisión editorial. |
| axe-core 4.10.3, reglas WCAG 2 A/AA y 2.1 A/AA | Entrada, predicción, repregunta y caso nuevo en los dos temas a 320, 390 y 1280 píxeles. En las 24 comprobaciones hubo cero infracciones automáticas y cero desbordamientos horizontales. |
| `npm audit --audit-level=high` | 0 vulnerabilidades conocidas notificadas, salida 0. |

Se comprobó en Chromium la entrada por teclado y la continuación sin red después de activar la caché. En noticias se resolvió un caso y se justificó la decisión tras desconectar el navegador. Se verificó que reintentar y luego aprobar conserva en la vista el resultado del primer caso, y que los diagnósticos de los dos temas sugieren ayudas independientes. Las dependencias y licencias de la app siguen siendo las de la beta.

## Alcance del piloto

El resumen de la práctica dura hasta salir de ella o recargar. La guía usa una ficha por participante, tema y momento para registrar primera explicación oral, ayuda, abandonos y repaso a siete días. El logro acreditado permanece en el navegador. El seguimiento y sus fichas quedan a cargo de quien facilite el piloto. A la fecha constan cero sesiones con jóvenes del público objetivo. La comparación de eficacia, la experiencia con lector de pantalla en teléfonos físicos y la decisión de extender el diseño a otros módulos están pendientes.

La revisión puede volver a la base del PR anterior cerrando el borrador. Si se integra, revertir el cambio de implementación y recompilar. Los logros y diagnósticos de los ocho módulos conservan las claves previas.
