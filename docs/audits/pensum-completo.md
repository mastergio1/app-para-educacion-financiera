# Verificación del pensum completo

7 de diciembre de 2026. Base examinada `e5e5df5` (PR #14). Candidato de aplicación `a1d1171c77da0e3b541bad528e6105e61c036852`. El alcance curricular sigue la propuesta del titular de 24 módulos. La hoja de ruta v1 fijaba ocho como entrega inicial. [Inventario inicial y estado por pilar](../pensum.md)

## Recorrido disponible

| Distribución | Qué se puede cursar | Qué cuenta en Mi progreso |
| --- | --- | --- |
| Habitual | Los ocho módulos de la beta. Los otros 16 llevan una indicación de revisión y sus rutas directas remiten al pensum. | Hasta 24 microlecciones y ocho competencias. |
| Editorial | Los 24 módulos, 72 microlecciones, retos con variantes y laboratorios relacionados. | Hasta 72 microlecciones y 24 competencias. Los logros de los laboratorios tienen registros independientes. |

Los nuevos ejercicios piden una decisión antes de mostrar los fundamentos. Entre las 48 microlecciones nuevas hay 96 repreguntas asociadas a errores concretos. Se puede solicitar una pista, consultar el ejemplo resuelto o ir directo al reto. Los 16 retos nuevos tienen dos casos cada uno. Cada caso comprueba la decisión, su evidencia y la revisión de una condición. Los 28 casos cuantitativos puntúan además la cifra con su unidad. Cada módulo nuevo incluye un ejercicio de profundización que no altera el registro de competencias.

Las tres lecciones de cada módulo histórico también tienen una predicción en la distribución editorial. Se conserva su explicación y su identificador original. El catálogo y el guardado admiten datos previos. Los ocho módulos históricos corresponden a las referencias 1, 2, 7, 8, 13, 14, 19 y 20.

## Revisión financiera y editorial del candidato

| Módulo incorporado | Comprobación de los dos casos |
| --- | --- |
| 3. Presupuesto | Con los gastos y reservas del caso, quedan US$8 para ocio y US$10 para materiales. |
| 4. Deudas | A devuelve US$110 incluyendo el cargo final. En el segundo caso el costo de B por encima del capital es Bs 120. |
| 5. Patrimonio | Activos propios menos deudas dan US$75 y −Bs 300. Pagar una deuda con efectivo propio reduce los dos lados del balance. |
| 6. Pagos seguros | Una captura no confirma el abono. Para devolver un duplicado hay que contrastar los movimientos y el procedimiento con la entidad. |
| 9. Tiempo | US$100 al 10 % compuesto anual dan US$121 en dos años. US$200 al 5 % simple dan US$220. |
| 10. Monedas | En los escenarios fechados, Bs 6.000 ÷ 60 − US$1 dejan US$99 y Bs 9.000 ÷ 75 − US$2 dejan US$118. |
| 11. Disciplina | Tras gastos y reserva se pueden separar US$10 y US$6. |
| 12. Plan anual | US$240 en ocho aportes exigen US$30 al mes. Restan US$240 de otra meta en seis meses, a US$40 al mes. |
| 15. Bolsa | La ejecución cruza cantidades y precios compatibles. Los importes realmente intercambiados son Bs 48 y Bs 45. |
| 16. Renta | Al vencimiento y bajo cumplimiento, el papel paga US$106 y el bono US$84. Las fechas y el riesgo del emisor siguen interviniendo en la decisión. |
| 17. Fondos | Al ponderar las tenencias, la exposición subyacente es 30 % en Cacao y 20 % en Solar. |
| 18. Economía | Las variaciones de índice son 10 % y 5 %. Los datos disponibles permiten describir cambios, y faltan observaciones para atribuir causas. |
| 21. Empresa | Ventas menos los gastos indicados dan US$35 y US$40 de ganancia. La caja depende de cuándo se cobró. |
| 22. Sesgos | La cadena repite una fuente. Proteger una obligación o recibir otro ingreso cambia el riesgo que se puede afrontar. Una racha de aciertos no verifica la predicción. |
| 23. Cartera | El choque afecta solo los activos expuestos. Las pérdidas de A son US$18 y US$20. El efectivo disponible se compara con el vencimiento por separado. |
| 24. Proyecto | Tras convertir, pagar y reservar quedan US$25 para Valeria y US$60 para Mario. Los resultados netos condicionales de sus ofertas son −US$0,75 y +US$2. |

La revisión del desarrollo comprobó unidades, redondeo, supuestos, plazos, relación entre el dato disponible y la conclusión, y concordancia entre pregunta y solución. Los tipos de cambio de estos ejercicios son ficticios y se presentan con fecha y condiciones. El Enjambre emplea dos escenarios locales con voces preescritas y remite a las simulaciones bancarias. Las ediciones de El Pulso conservan sus documentos y el control de publicación previo. [Cálculos independientes por pilar](../../tests/pilares.test.ts) · [Catálogo y criterios de evaluación](../../tests/pensum.test.ts)

## Pruebas técnicas

Pasaron 78 pruebas unitarias y 72 pruebas de navegador. Las dos compilaciones finalizaron con código de salida 0.

Se comprobó primero que el catálogo, la navegación y las repreguntas nuevas fallaban en su ausencia. La prueba de móvil detectó un desbordamiento en las respuestas largas del módulo de noticias. Se reemplazó el selector por opciones de texto que se ajustan al ancho y se añadió una regresión a 320 px.

- `npm test` verificó cálculos, límites, criterios independientes, las 96 repreguntas y las claves históricas.
- `npm run build` y `npm run build:editorial` comprobaron TypeScript y generaron las dos PWA con caché local. El bloque de contenido de los 16 módulos nuevos se incluye en el paquete editorial.
- `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` recorrió las 48 lecciones y ambas variantes de cada reto nuevo. También cubrió recuperación tras una descarga interrumpida, recarga sin red, compatibilidad con las rutas de la beta, fundamento incorrecto con cifra correcta y contraste de las dos interpretaciones de noticias.
- axe-core comprobó siete pantallas del pensum y seis evaluaciones históricas a 320, 390 y 1280 px. En esas 39 combinaciones no se detectaron infracciones de las reglas WCAG 2/2.1 A y AA ejecutadas ni desbordamiento horizontal. En Mi progreso, axe dejó sin dictamen de contraste una flecha decorativa oculta a lectores de pantalla. La revisión visual incluyó el catálogo y el proyecto final en formato móvil. [Catálogo](../pensum-movil.png) · [Proyecto final](../proyecto-final-movil.png)
- `npm audit --audit-level=high` informó cero vulnerabilidades conocidas en el árbol instalado. La entrega conserva las dependencias y licencias de la base. El contenido y las simulaciones nuevas son originales. En la consulta del repositorio no había incidencias abiertas.

## Publicación y reversión

La publicación requiere revisión financiera y editorial independiente del contenido exacto. Sigue pendiente probar con jóvenes de 18 a 30 años en teléfonos físicos y medir la transferencia a un caso nuevo una semana después. El protocolo previo describe el reclutamiento, los dos recorridos y la ficha de observación. [Guía del piloto](../piloto-razonamiento.md)

La rama parte del PR #14. Para retirar este candidato antes de integrarlo, basta cerrar su PR. Si ya se integró, se puede revertir el cambio de integración. Las claves de la beta conservan su significado. Una versión anterior ignora las claves nuevas.
