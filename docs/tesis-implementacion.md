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
| 7 | Capas de juego en pausa | El cofre, el emprendimiento, el evento semanal y la temporada no se muestran en ninguna pestaña (ver «Arreglos tras la revisión de la beta»). «Retos» queda con el reto del día, el repaso, el reto de la clase y las misiones. En «Yo», los logros muestran los ganados y el próximo, no la lista de 42. |
| 8 | «Yo» en 4 secciones | Mi resumen (nivel, racha, calendario), Mis logros, Ajustes (país, meta, recordatorio, descanso y clase) y Ayuda. «Mis datos del piloto» solo aparece para quien está en una clase o llega con el enlace del aula (`#yo/piloto`). |
| 9 | Monedas | Se agregó Chile (CLP, tasa ficticia de 1.000 por US$, CAE y CMF). Con otro país distinto de Venezuela, toda la ruta va en su moneda, también los módulos escritos en dólares. Con «Internacional», los módulos de dos monedas usan «pesos de ejemplo», escritos con la palabra, junto al dólar; nunca bolívares. Venezuela sigue igual. |
| 10 | Textos | Salen «aprobación editorial», «borradores», «Pendiente de publicación» y «Próximamente». La tarjeta institucional quedó en lenguaje simple. «24 módulos» pasa a la cifra que hoy se puede cursar (8 en la beta). La primera lección dice 7 tarjetas en todos lados. «Radar Diario» pasa a llamarse «El Pulso» para no chocar con el Radar de Carteras, y el detalle de progreso ya no dice «Mi aula». |

## Arreglos tras la revisión de la beta

Una revisión en vivo de la beta (versión d72a385) encontró cuatro problemas. Así quedaron:

1. **Progreso tras la primera lección.** La primera lección («¿Dónde está mi dinero?», 7 tarjetas) ahora cuenta como la lección 1 de 3 del módulo 1.1. Al terminarla, el inicio dice «Lección 2 de 3» y el botón «Continuar con la lección 2», en vez de pedir que se repita una lección con el mismo título. Quien ya la había hecho antes recibe el avance al abrir la app, sin sumar otra actividad.
2. **XP a la vista.** Salió de los avisos (ahora dicen «✓ Lección · …»), del cierre de la primera lección y de las rondas, y de «Misiones de hoy» (ahora «0 de 3»). Los puntos siguen calculándose por dentro y solo se ven en la liga, que compite por ellos.
3. **Capas de juego en pausa.** El cofre semanal, el emprendimiento, el evento de la semana y la temporada ya no aparecen en «Retos» ni en el inicio. Sus logros tampoco se sugieren como «próximo». La liga aparece en «Retos» solo desde la segunda semana de uso, igual que en el inicio. Todo está detrás de un solo interruptor (`src/game/layers.ts`): para traerlas de vuelta si la beta muestra que se usan, basta con cambiar `layersPaused` a `false`. El equipo puede verlas en `#retos/todo`.
4. **Monedas.** Los módulos 1.2, 2.1, 4.1 y 5.1, y el de comisiones, estaban escritos solo en dólares. Ahora, con un país distinto de Venezuela, salen en la moneda del país con su tasa ficticia (con Chile, «Tienes CLP 95.000…»), y el caso se responde escribiendo esa moneda. Con Venezuela e Internacional siguen en US$, la misma moneda de sus retos. En el módulo 1.1, que trata justamente de manejar dos monedas, Internacional muestra «800 pesos» junto a «US$10», con la palabra, para que no se confunda «$» con «US$».

### Opción de moneda: país o dólares

Los laboratorios (banco, tasas y Radar de Carteras) también pasan a la moneda del país. Además, cada persona puede elegir cómo ver los montos:

- Arriba de cada laboratorio y de cada módulo escrito en dólares (1.2, 2.1, 4.1, 5.1 y comisiones) hay dos botones: «CLP pesos chilenos» y «US$ dólares» (con el símbolo de cada país).
- La elección es una sola para todos esos casos y queda guardada en el teléfono (`rubicon:moneda-casos:v1`). Al cambiarla, la pantalla abierta se actualiza al instante.
- Las cuentas siguen haciéndose en centavos de dólar; solo cambia cómo se escriben y se leen los montos, así que las respuestas correctas no cambian.
- Con Venezuela e Internacional no aparece la elección: esos casos ya están en dólares. El laboratorio de devaluación no cambia, porque compara dos monedas.
- Pruebas nuevas en `tests/moneda-modulos.spec.ts`: Chile con la elección en el laboratorio de tasas, que se guarda y vale para el módulo 1.2; el reto de tasas respondido en pesos chilenos; banco y Radar sin dólares; Venezuela sin la elección.

## Qué medir en la beta

Lo que propone la tesis: cuántos tocan «Continuar» en los primeros 10 segundos, cuántos terminan la primera lección y cuántos vuelven al día 1 y al día 7. Las dos últimas ya están en «Mis datos del piloto». Conviene sumar 5 a 8 pruebas en persona.
