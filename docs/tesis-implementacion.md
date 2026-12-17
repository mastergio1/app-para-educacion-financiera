# Tesis de Rubicon: qué se implementó

Diciembre de 2026 · Rama `feat/rubicon-se-juega`, sin fusionar a `main`. Este documento acompaña a [tesis-monetizacion-orden.md](tesis-monetizacion-orden.md) y dice, punto por punto, qué cambió en la app.

## Recomendación 1: Plus y Planes fuera de la vista del estudiante

- El inicio ya no enlaza a «Comparar planes» ni a «Rubicon Plus». «Yo» ya no muestra la vista previa de la insignia Plus. «Aprender», el pensum y el informe de empresas tampoco enlazan a Planes.
- Las páginas `#plus` y `#planes` siguen funcionando para quien llega con el enlace, por ejemplo un adulto o un docente. Quien ya tiene Plus sigue viendo su insignia en «Yo».
- «Planes» ahora usa el precio del país, igual que la pantalla Plus: US$3,99 fuera de Venezuela y US$2,99 en Venezuela.
- **Prueba gratis:** el teléfono recuerda que ya usó su prueba, aunque se quite Plus. El servidor acepta hasta 15 pruebas nuevas por día y por conexión (antes, 40 por hora). Borrar todos los datos del navegador todavía permite otra prueba; para cerrarlo del todo haría falta una cuenta con correo o teléfono, que no conviene pedir a menores.

Las recomendaciones 2 a 4 (piloto con una institución, Plus para adultos cuando exista «Mis finanzas» y medir la intención de ahorrar) son decisiones de negocio y no cambian código por ahora.

## Los diez cambios de la sección 4.2

| # | Cambio | Qué se hizo |
| --- | --- | --- |
| 1 | Cabecera solo con la racha | Quedan solo el logo y 🔥, que lleva a «Yo». Salen los puntos y el anillo de meta. |
| 2 | Inicio con una acción | Tarjeta «Tu siguiente lección» con el título del módulo, el nivel, la barra del nivel y un solo botón «Continuar». La meta va en una línea. Debajo, «Lo que sigue»: 3 pasos en gris, y el reto del día y el repaso entran como pasos. |
| 3 | Una tarjeta contextual a la vez | Se muestra una sola, en este orden: personalizar (después de la primera actividad), el reto de la clase, instalar la app o la liga (solo desde la segunda semana). La de la clase y la de la liga se cierran por 7 días. |
| 4 | Cuatro pestañas abajo | Inicio, Aprender, Retos y Yo. En las rondas, el test y la primera lección no hay pestañas: solo la tarea. |
| 5 | Un solo índice | «Aprender» reúne la ruta por niveles, el test de ubicación, el avance de cada módulo y los pilares como filtro. Solo muestra lo que hoy se puede cursar. `#pensum` y `#progreso` siguen abriendo desde enlaces antiguos, pero ya no están en la navegación. |
| 6 | Un solo sistema de nivel | El Rango ya no se ve: no aparece en la cabecera, en «Yo», en los avisos ni en el cierre de las rondas. Queda el Nivel de la ruta. Los puntos siguen existiendo para la liga. |
| 7 | Capas de juego fuera del inicio | El cofre, el emprendimiento, el evento, la temporada y las misiones viven en «Retos». En «Yo», los logros muestran los ganados y el próximo, no la lista de 42. |
| 8 | «Yo» en 4 secciones | Mi resumen (nivel, racha, calendario), Mis logros, Ajustes (país, meta, recordatorio, descanso y clase) y Ayuda. «Mis datos del piloto» solo aparece para quien está en una clase o llega con el enlace del aula (`#yo/piloto`). |
| 9 | Monedas | Se agregó Chile (CLP, tasa ficticia de 1.000 por US$, CAE y CMF). Con «Internacional», los módulos usan pesos de ejemplo ($) junto al dólar, nunca bolívares. Venezuela sigue igual. |
| 10 | Textos | Salen «aprobación editorial», «borradores», «Pendiente de publicación» y «Próximamente». La tarjeta institucional quedó en lenguaje simple. «24 módulos» pasa a la cifra que hoy se puede cursar (8 en la beta). La primera lección dice 7 tarjetas en todos lados. «Radar Diario» pasa a llamarse «El Pulso» para no chocar con el Radar de Carteras, y el detalle de progreso ya no dice «Mi aula». |

## Qué medir en la beta

Lo que propone la tesis: cuántos tocan «Continuar» en los primeros 10 segundos, cuántos terminan la primera lección y cuántos vuelven al día 1 y al día 7. Las dos últimas ya están en «Mis datos del piloto». Conviene sumar 5 a 8 pruebas en persona.
