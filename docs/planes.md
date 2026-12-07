# Planes de Rubicon Educación

La beta implementa el catálogo de Gratis, Plus e Institucional en `/#planes`. Se puede abrir desde Mi aula o desde el pensum. El precio individual de US$2,99 por mes es una hipótesis del documento de producto. Institucional tiene precio propio, según alcance, volumen y soporte.

## Acceso y estado editorial

| Componente | En la beta | Ampliación propuesta |
| --- | --- | --- |
| Pensum | Los 24 módulos fundamentales, 72 microlecciones, 24 retos y el seguimiento corresponden a Gratis. Los ocho habilitados en la compilación habitual y los 16 nuevos conservan sus rutas y claves. | Plus añadiría formación especializada en conducta financiera y gestión de carteras. |
| Presupuesto y metas | Meta de ahorro en la beta. El presupuesto mensual se puede recorrer en la vista editorial. | Planificación avanzada por definir. |
| Actualidad | Radar Diario pertenece a Gratis. Las noticias tienen fuentes, ejercicios y enlaces al aula. La vista editorial muestra borradores. | Radar Semanal gratuito con resumen, contexto, ejercicio y lección relacionada. Plus añadiría la biblioteca de investigaciones. |
| Empresa bajo la lupa | Resumen dominical de Gratis. Se puede probar el borrador con los estados financieros de MercadoLibre y su enlace a la fuente primaria. | El informe completo sería la pieza principal de Plus. Incluiría modelo de negocio, estados financieros, riesgos y preguntas abiertas sobre emisores venezolanos o internacionales. |
| El Enjambre | Escenarios básicos y ejercicios guiados gratuitos en revisión. | Más escenarios y comparaciones para Plus. |
| Radar de Carteras | Simulación básica gratuita, con concentración, pérdidas por choque y caída desde un máximo. | Laboratorio Plus de siete dimensiones, con concentración, diversificación, pérdidas extremas, resistencia a choques, secuencia de rendimientos, exposición a factores y riesgo cambiario. |
| Tutor | Las lecciones y retos usan pistas y casos locales. | Posible ampliación de Plus, sujeta a disponibilidad autorizada. |

Cada módulo fundamental lleva el atributo `access: "gratis"` en el registro curricular. Su estado editorial determina si se puede abrir en la distribución habitual. El catálogo de planes usa la misma selección de ediciones que El Pulso. Solo enlaza un borrador en la compilación editorial. Los laboratorios y retos guardan el progreso con sus claves existentes.

La financiación institucional es una modalidad de acceso grupal. Una entidad podría cubrir Plus para sus alumnos sin suscripciones individuales. La propuesta conserva la titularidad del código y la posibilidad de atender a otras instituciones.

## Orden de implementación propuesto

1. **Validar Empresa bajo la lupa con una misma empresa.** Preparar un resumen gratuito y un informe completo como borradores independientes vinculados a las mismas fuentes. Usar el resumen para explicar el negocio y una cifra. En el informe, dejar que el alumno siga el dato hasta el estado financiero, compare dos períodos e indique qué información le falta. Observar qué parte de ese trabajo adicional valora.
2. **Completar el Radar Semanal gratuito.** Probar una edición manual que conecte noticias ya revisadas con una microlección y un ejercicio. Mantener el flujo de aprobación antes de publicar.
3. **Ampliar los laboratorios por dimensión.** Reutilizar el simulador básico y ensayar primero la secuencia de rendimientos con dos recorridos reproducibles. Verificar los cálculos y cómo cambia la decisión antes de anunciar cada dimensión de Plus.
4. **Probar la propuesta institucional y el precio individual por separado.** Acordar con una entidad de prueba qué grupo cubriría, durante cuánto tiempo y qué soporte requeriría. Si se aprueba el servicio, una entidad o un suscriptor podrían habilitar las mismas funciones adicionales. Para entregar informes privados, la comprobación de ese derecho se realizaría en el servidor. El catálogo actual no administra cuentas, beneficiarios ni pagos.

El primer entregable comercial verificable sería el par de piezas de Empresa bajo la lupa. La decisión pendiente es si el valor adicional del informe y de la práctica avanzada justifica US$2,99 al mes. El tutor queda como posibilidad futura.

[Reglas del catálogo de planes](../src/PlansPage.tsx) · [Pruebas de los dos modos de distribución](../tests/planes.spec.ts)

## Verificación del candidato

El candidato de aplicación `302d97deed09988d50289eaf1ce28a75969455a0` parte de `31c2297`. Antes de añadir la página, las pruebas nuevas detectaron la ausencia de la clasificación gratuita y de los enlaces a Planes en ambas distribuciones.

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 79 pruebas aprobadas, salida 0. |
| `npm run build` | TypeScript y compilación habitual correctos, salida 0. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` | 75 pruebas aprobadas, salida 0. El servidor de revisión compiló la versión editorial. |
| Navegación real | Entrada desde el aula y el pensum, foco por teclado, enlaces básicos, regreso, recarga sin red y conservación de un logro anterior. |
| Accesibilidad y diseño adaptable | Se comprobaron las secciones inicialmente visibles y todas desplegadas a 320, 390 y 1280 px con axe-core. No se detectaron infracciones de las reglas WCAG 2/2.1 A y AA ejecutadas ni desbordamiento horizontal en esas seis vistas. |
| Dependencias | Se conservaron las dependencias y licencias existentes. npm audit informó cero vulnerabilidades conocidas. La consulta de incidencias abiertas del repositorio devolvió cero. |

Las pruebas cubren el comportamiento del catálogo. La disposición a pagar y el interés de las instituciones siguen sin medirse. Para revertir el candidato se puede cerrar el PR en borrador o revertir su integración. Las claves del progreso son compatibles con la versión anterior.
