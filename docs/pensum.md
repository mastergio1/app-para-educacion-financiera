# Inventario curricular

Base inspeccionada: `e5e5df5`, PR #14. Se cruzaron las competencias, lecciones, ejercicios y claves en el código con el pensum de 24 módulos indicado por el titular del proyecto. Los títulos de la propuesta son referencias de edición. Los enlaces y registros históricos de la beta siguen siendo válidos.

| Referencia | Módulo | Estado inicial y evidencia |
| --- | --- | --- |
| 1 | ¿Dónde está mi plata? | Implementado. Saldos, transferencia y conversión fechada en LedgerModule. |
| 2 | ¿Qué plata no debo comprometer? | Implementado. Plan semanal, selección de pagos y margen en CommitmentsModule. Revisar la distinción entre gastos fijos y variables. |
| 3 | Mi presupuesto mensual | Pendiente. El plan semanal existente no construye un presupuesto mensual. |
| 4 | Entendiendo las deudas | Pendiente. |
| 5 | Mi patrimonio | Pendiente. |
| 6 | Finanzas digitales seguras | Pendiente. |
| 7 | Una meta que sí puedo sostener | Implementado. Beta 3, meta de US$60, aporte y plazo en SavingsModule. |
| 8 | Imprevistos, inflación y acceso al dinero | Implementado. Beta 4, reserva accesible y poder de compra en ReserveModule. |
| 9 | El tiempo y el dinero | Pendiente. |
| 10 | Ahorrar en distintas monedas | Pendiente. El laboratorio bancario de devaluación ejercita otra competencia. |
| 11 | Construir disciplina financiera | Pendiente. |
| 12 | Planificar mi futuro | Pendiente. |
| 13 | Qué estoy comprando y cómo podría perder | Implementado. Beta 5, deuda, acción y fondo en InstrumentsModule. |
| 14 | Lo que ganas no siempre es lo que te queda | Implementado. Beta 6, comisiones y práctica con repreguntas. |
| 15 | Cómo funciona una bolsa de valores | Pendiente. |
| 16 | Renta fija y renta variable | Pendiente. |
| 17 | Fondos, ETF y diversificación | Pendiente. |
| 18 | Entender la economía | Pendiente. |
| 19 | Una noticia no es una orden de compra | Implementado. Beta 7, lecturas de documentos y práctica con repreguntas. Reubicar en Practica y enlazar los laboratorios. |
| 20 | Mi primera decisión informada | Implementado. Beta 8, pregunta, decisión y fundamento en DecisionModule. |
| 21 | Analizar una empresa | Pendiente. |
| 22 | Psicología del inversionista | Pendiente. |
| 23 | Construir y evaluar una cartera | Pendiente. RadarLab ya simula choques y caídas, pero carece de las tres lecciones del módulo. |
| 24 | Proyecto final | Pendiente. |

## Entregas y criterio de salida

Construir cuatro módulos por pilar en la rama de revisión. Cada alta necesita tres microlecciones con un problema concreto, ayuda para retomar el razonamiento y explicación, y un reto con al menos dos casos equivalentes. El reto separa decisión, dato que la sustenta y condición que podría cambiarla. Los ejercicios cuantitativos exigen además un importe o cantidad calculada. La lectura no acredita la competencia.

Conservar las claves, rutas y logros históricos. Verificar el catálogo, acceso directo, uso sin red tras la primera carga, recarga, lectura por teclado, formato numérico y convivencia de logros nuevos y anteriores. La revisión privada permite recorrer las cuatro entregas. La distribución habitual distingue los módulos de la beta de los que aguardan aprobación para publicación. La decisión de publicar y el piloto con participantes corresponden a revisiones posteriores.

## Estado del candidato completo

| Pilar | Referencias de la beta que conservan ruta y progreso | Referencias incorporadas | Entrega de contenido |
| --- | --- | --- | --- |
| Organiza | 1, 2 | 3, 4, 5, 6 | [Presupuesto, deudas, patrimonio y pagos seguros](../src/curriculum/organiza.ts) |
| Ahorra | 7, 8 | 9, 10, 11, 12 | [Interés, monedas, disciplina y plan anual](../src/curriculum/ahorra.ts) |
| Aprende | 13, 14 | 15, 16, 17, 18 | [Bolsa, instrumentos, fondos y economía](../src/curriculum/aprende.ts) |
| Practica | 19, 20 | 21, 22, 23, 24 | [Empresa, sesgos, carteras y proyecto final](../src/curriculum/practica.ts) |

El candidato de aplicación `a1d1171` reúne las cuatro entregas. Los 24 módulos están implementados y se pueden cursar en la versión de revisión. Cada uno tiene tres microlecciones y un reto con variantes. Los 16 incorporados esperan aprobación editorial y financiera independiente. La distribución habitual mantiene ocho módulos cursables. El catálogo muestra el estado de publicación y calcula el progreso a partir de las mismas claves que los ejercicios. [Catálogo y claves locales](../src/curriculum/catalog.ts)

En el módulo 2 se añadió la distinción entre un gasto fijo y uno variable. El 19 se encuentra en Practica y su enlace histórico sigue funcionando. En la revisión sus expedientes añaden una segunda interpretación para contrastar con los documentos. El 22 enlaza las voces ficticias de El Enjambre con las fuentes de El Pulso. El 23 distingue la pérdida bajo un choque del efectivo disponible a tiempo y permite explorar los pesos en el Radar.

## Cómo comprobar una competencia

En la versión editorial entra en Pensum completo y elige el módulo 24. El caso de Valeria pide calcular cuánto queda después de un pago en bolívares y una reserva en dólares. Cambiar la fecha de retiro obliga a reconsiderar la decisión después de descontar la comisión. El caso de Mario permite volver a demostrar esa habilidad con otro plazo, otra tasa de cambio y otro resultado neto. Puedes defender la decisión de esperar en ambos casos. Mi progreso conserva por separado las microlecciones completadas y la competencia demostrada.

[Verificaciones y límites de la entrega](audits/pensum-completo.md) · [Catálogo en móvil](pensum-movil.png) · [Proyecto final en móvil](proyecto-final-movil.png)
