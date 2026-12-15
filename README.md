# Rubicon Educación

PWA de educación financiera para jóvenes adultos en Venezuela. El pensum reúne **24 módulos, 72 microlecciones y 24 retos con variantes**. Organiza, Ahorra, Aprende y Practica tienen seis módulos cada uno.

Para probar los 24, abre **Pensum completo** desde Mi aula en la vista editorial. Desde allí puedes ir directo a una lección, resolver un reto, cambiar un supuesto o consultar el progreso guardado en el dispositivo. El módulo 23 enlaza al Radar de Carteras. La distribución habitual ofrece los ocho módulos de la beta y muestra los 16 nuevos como pendientes de publicación.

```sh
npm ci
npm run build:editorial
npm run preview -- --outDir dist-editorial
```

Abre la dirección que muestre Vite y entra en `/#pensum`. Para ir al proyecto final, usa `/#curso/proyecto-final`. Para abrir el simulador desde cualquiera de las distribuciones, usa `/#radar-carteras`. [Inventario por módulo](docs/pensum.md) · [Verificación y revisión pendiente](docs/audits/pensum-completo.md)

## Rubicon se juega: racha, logros y retos

La app tiene un sistema de juego que funciona sin cuenta y sin servidor. Todo se guarda en el dispositivo, en la clave `rubicon:juego:v1`. El diseño y su justificación están en [la propuesta](PROPUESTA-ENGANCHE-E-INTERNACIONAL.md), y la comparación de cada fase con las apps de referencia, en [docs/juego.md](docs/juego.md).

- **Tu día** (inicio): racha, meta diaria, misiones de hoy, reto del día, siguiente módulo de la ruta, repaso pendiente, Cofre semanal y evento de la semana.
- **Primera lección** (`/#empieza`): la primera visita propone «¿Dónde está mi dinero?» en 7 tarjetas y unos 4 minutos, sin registro. Antes de empezar se eligen el país (viene propuesto según la zona horaria o el idioma del teléfono) y la meta diaria. Si sales a mitad, la lección sigue donde ibas. El cierre enciende la racha, ofrece el recordatorio del día 2 e invita a instalar la app.
- **Racha flexible:** una actividad completa al día la mantiene: una lección, un caso, un laboratorio o un reto. Abrir la app no cuenta. Se empieza con 1 protector y se pueden tener hasta 2: se gana uno cada 7 días de racha o abriendo el cofre. Hay hasta 7 días de descanso al año.
- **Puntos y niveles:** de «Curioso» a «Mentor». Nunca premian la velocidad.
- **Misiones de hoy:** el reto del día y dos misiones más, iguales para todos ese día. Las tres juntas dan 15 XP de bono, una vez al día.
- **Reto del día** (`/#reto`): un formato por día de la semana: Ordena el dinero, Carrito al límite, Imprevisto del día, Duelo de ofertas, Caza la comisión, ¿Estafa o no? y ¿Mito o realidad? Los formatos con números cambian las cifras en cada partida. Desde el cierre se puede retar a un amigo con un enlace que abre la misma ronda.
- **Repaso exprés** (`/#repaso`): los errores vuelven a 1, 3, 7, 14 y 30 días, con otra tarjeta del mismo módulo u otras cifras.
- **Cofre semanal** (`/#cofre`): 10 preguntas mezcladas. Con 8 aciertos se abre y regala un protector.
- **Temporadas** (`/#temporada`): un tema por mes, como «Cuesta de enero», «Mes del consumidor» o «Pago extra con cabeza». Cada semana trae un reto de temporada de 4 tarjetas, y la insignia del mes se gana con 5 retos del día y ese reto.
- **Evento de la semana** (`/#evento`): un imprevisto, una comisión y una oferta del proveedor de tu emprendimiento. Con 2 de 3 aciertos gana un trofeo.
- **Yo** (`/#yo`): nivel, calendario de la racha, meta, modo descanso, recordatorio en el calendario del teléfono, «Mi emprendimiento» (crece con cada pilar dominado y con los días de actividad) y logros. Hay 37 que ya se pueden ganar y 5 marcados como próximamente.
- **Paquetes de país:** Internacional (retos en US$), Venezuela, Colombia, México, Argentina, Perú y España. Definen la moneda de los retos, de todos los módulos (también los que están en revisión) y del laboratorio de devaluación, con una tasa ficticia de ejemplo, y los nombres locales del pago instantáneo, del costo anual del crédito y del supervisor bancario.

Para probar varios días seguidos sin esperar, agrega `?hoy=AAAA-MM-DD` a la dirección; por ejemplo, `/?hoy=2026-12-14#reto`.

## Planes y acceso al pensum

Mi aula y el pensum enlazan a **Comparar planes** en `/#planes`. Los 24 módulos fundamentales, sus retos y el progreso pertenecen a Gratis. La disponibilidad de cada contenido depende de su revisión editorial. Plus presenta herramientas y formación propuestas a un precio hipotético de US$2,99 al mes. Institucional describe el acceso financiado por una entidad para su grupo. La beta permite consultar la comparación sin contratar servicios.

En la vista editorial, **Empresa bajo la lupa** ofrece el resumen gratuito de MercadoLibre en `/#el-pulso/mercadolibre` y el informe Plus de muestra en `/#el-pulso/mercadolibre/informe`. Los dos se abren desde Planes. En el informe puedes comparar el resultado de 2024 con el de 2025 y comprobar tu lectura con los datos de 2023. [Fuente, cálculos y guía de revisión](docs/informe-mercadolibre.md)

[Alcance, estado y siguientes entregas](docs/planes.md) · [Catálogo en móvil](docs/planes-movil.png)

## Aprende · Lo que ganas y lo que te queda

El módulo 14 se abre en la portada. Antes de estudiar se puede resolver un diagnóstico opcional. La app guarda la primera respuesta numérica válida como punto de partida. Tres microlecciones explican el rendimiento bruto, la comisión fija y el resultado neto. El alumno demuestra la competencia al resolver un caso con importes y resultado distintos a los del ejemplo. Una respuesta incorrecta muestra el cálculo y permite practicar con otra variante.

El ejemplo usa US$15 ficticios, rendimiento del 10 % por un período y una sola comisión de US$2. El resultado neto es −US$0,50 y el saldo final es US$14,50. Los ejercicios excluyen impuestos, inflación y variaciones cambiarias. El cálculo opera en centavos y puntos básicos. Redondea el rendimiento bruto al centavo más próximo, con los empates alejándose de cero.

## Ejecutar en local

Con Node.js 24 o superior:

```sh
npm ci
npm run dev
```

## Verificar el cambio

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

El build comprueba TypeScript. Si Chromium ya está instalado, se puede indicar su ejecutable con la variable de entorno CHROMIUM_PATH. Las pruebas de navegador sirven la distribución habitual en el puerto 4173 y la editorial en el 4174. Simulan una pantalla móvil de 390 × 844.

## Progreso y uso sin conexión

El progreso se guarda en el navegador, por versión de contenido, y se consulta directamente en `/#progreso`. Leer las tres lecciones y superar el reto son hitos independientes. Borrar los datos del sitio elimina el progreso. Si falla el guardado, un aviso indica que el avance permanece en la pestaña. El siguiente hito reintenta los guardados pendientes. Cerrar o recargar antes de que se guarden puede perderlos.

La primera visita requiere conexión. Si llega la página pero se interrumpe la descarga de la aplicación, «Volver a cargar el aula» permite reintentar en la misma dirección. Después de completar la primera carga y activar la caché en HTTPS o localhost, se puede reabrir Progreso y continuar los ejercicios sin red.

## Piloto de la beta

Comisiones y Lectura de noticias ofrecen «Practicar con repreguntas» en sus portadas. Los enlaces directos terminan en `/#practica-comisiones` y `/#practica-noticias`. El alumno puede pedir un ejemplo, predecir el resultado o pasar al caso nuevo. La pregunta siguiente usa tanto la predicción como su fundamento. En el caso nuevo, la app pide la decisión, el dato que la respalda y el cambio que permitiría revisarla antes de mostrar la explicación. La competencia se guarda en Progreso al acertar los tres criterios. El recorrido habitual sigue disponible para comparar los dos métodos. [Protocolo comparativo con jóvenes de 18 a 30 años](docs/piloto-razonamiento.md)

El recorrido común del piloto usa el módulo de comisiones para observar la primera respuesta antes y después de estudiar. La guía incluye consentimiento, ficha de sesión, criterios de puntuación y repaso opcional a siete días. Aún se necesitan sesiones con adultos en teléfonos físicos. [Guía para el facilitador](docs/piloto-beta.md) · [Resultados de la validación técnica](docs/audits/validacion-beta.md)

## Comunidad con servidor (opcional)

Sin servidor, la app funciona completa y sin conexión. Con el servidor de `server/` se suman la liga de la semana, los amigos con racha juntos y los avisos diarios en `/#comunidad`:

```bash
npm run build:comunidad
PORT=8787 STATIC_DIR=dist-comunidad npm run servidor
```

Las claves de los avisos se generan con `npm run servidor:claves`. Qué datos guarda, variables, despliegue y seguridad: `docs/servidor.md`.

## Alcance de esta entrega

La aplicación y la ilustración son originales. React y las tipografías se sirven localmente. Sus avisos de licencia se incluyen en `public/licenses/`. Los casos son sintéticos. Esta versión funciona sin backend, cuentas ni servicios financieros. La revisión pedagógica con usuarios y las pruebas en teléfonos físicos quedan pendientes.

[Captura de la pantalla inicial en móvil](docs/aula-movil.png)

## Laboratorio bancario

Disponible desde el aula, desde Progreso o al aprobar el reto de comisiones. El enlace directo termina en `/#laboratorio-bancario`. La simulación B01 permite variar retiros, financiación y pérdida en créditos, y comparar cada ajuste con un banco que recibe los mismos pedidos de retiro. Cada control recalcula un único día a partir del balance de apertura.

El efectivo disponible es la caja inicial más la financiación recibida. El banco paga hasta agotar la caja o satisfacer los retiros. Solo lo pagado reduce los depósitos. La financiación aumenta la deuda y la pérdida en créditos reduce el patrimonio. Los datos son ficticios, expresados en dólares enteros. El modelo mide la capacidad de pago del día y el patrimonio contable.

El reto utiliza tres balances distintos al del simulador. Para acreditar el diagnóstico deben coincidir ambos resultados, retiros pendientes y patrimonio final. El logro bancario se guarda en su propia clave local versionada. La aplicación conserva el avance previo de comisiones. El simulador y los casos funcionan sin conexión después de cargar la versión compilada.

[Captura del laboratorio en móvil](docs/banco-movil.png)

### Tasas de interés

En `/#laboratorio-tasas` se valora un bono que paga US$110 al vencimiento. Para cobrar dentro de un año, el precio de hoy es US$100 si el mercado exige un 10 % anual y US$88 si exige un 25 %. El alumno puede variar la tasa y el plazo. Con dos años hasta el pago, esos precios pasan a US$90,91 y US$70,40.

La semilla T01 fija el 7 de diciembre de 2026 como fecha de valoración. El precio es el pago pactado dividido entre `(1 + tasa anual) ^ años`. Se supone pago íntegro, sin cupones, comisiones ni impuestos. [Boletín educativo sobre el riesgo de tasa de interés](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-86) · [Captura en móvil](docs/tasas-movil.png)

### Devaluación

En `/#laboratorio-devaluacion` el banco mantiene un activo de Bs 1.200, equivalente a US$100 a la cotización inicial de Bs 12 por dólar. Con un rendimiento local del 10 % termina con Bs 1.320. A Bs 15 por dólar, el saldo vale US$88 y el rendimiento en dólares es −12 %. Si el dólar cierra a Bs 10, el mismo saldo vale US$132.

La semilla D01 abarca un año ficticio. El valor del activo en dólares se obtiene dividiendo el saldo en bolívares entre la cotización en Bs por dólar. Se supone conversión disponible, sin costos ni flujos intermedios. Las tasas y las cotizaciones son sintéticas. [Captura en móvil](docs/devaluacion-movil.png)

Cada escenario ofrece tres variantes de evaluación. Para acreditar el reto hay que calcular el importe y explicar el efecto de la tasa o del cambio en el mismo caso. Los logros se guardan por separado en Progreso. Tras la primera carga completa, se puede ajustar los escenarios, resolver los retos y consultar el progreso sin conexión.

## Organiza · ¿Dónde está mi plata?

El módulo 01 se abre desde Mi aula o Progreso y admite el enlace directo `/#organiza-saldos`. Incluye un diagnóstico inicial opcional, tres microlecciones, una práctica con registro manual y un reto con tres variantes.

El cuaderno comienza con Bs 800 en el banco, Bs 200 en efectivo y US$10. A la tasa ficticia de Bs 50 por US$1 del 7 de diciembre de 2026, el total inicial equivale a US$30. Tras un gasto en efectivo de Bs 100, equivale a US$28. Mover Bs 250 del banco a la cartera conserva ese total. Las tasas y fechas se incluyen en cada caso y sirven exclusivamente para estos ejercicios.

El cálculo usa unidades monetarias menores enteras. Se suman primero los bolívares, se convierte el subtotal con una única tasa del caso y se redondea al centavo de dólar más cercano, con los empates hacia arriba. Los movimientos manuales permiten ingresos, gastos y transferencias entre las dos cuentas en bolívares, sin comisión ni sobregiro. El saldo y cada movimiento admiten hasta un millón en su moneda.

La competencia requiere acertar el saldo bancario y el total equivalente en el mismo caso nuevo. El navegador guarda el diagnóstico, las lecciones completadas y la competencia del módulo en claves versionadas. La práctica manual es temporal. Se conserva el progreso previo de comisiones y del laboratorio bancario.

[Captura del módulo de saldos en móvil](docs/saldos-movil.png)

## Organiza · ¿Qué plata no debo comprometer?

El módulo 02 está disponible desde Mi aula, Progreso o `/#organiza-compromisos`. Incluye un diagnóstico opcional, tres microlecciones, una práctica comparativa y un reto con tres variantes. El diagnóstico y las lecciones completadas se guardan localmente por separado de la competencia final.

El hogar ficticio planifica del 7 al 13 de diciembre de 2026. Tiene US$95 antes del cobro por su trabajo y US$105 de pagos necesarios pendientes. Si el cobro se retrasa, faltan US$10. Si llegan US$25, quedan US$15 libres para esa semana. Si llegan los US$60 previstos, quedan US$50 libres.

Cada caso especifica qué pagos considera necesarios la familia. El cálculo incluye los pendientes que vencen hasta el cierre inclusive, también los atrasados. Los importes pagados ya se descontaron del saldo de partida. El margen es la suma del saldo inicial y el importe recibido menos lo necesario. Un margen negativo mide el déficit. La reserva se limita al dinero efectivamente disponible. Las cantidades se calculan en centavos enteros de dólar.

Para aprobar, el alumno debe elegir el pago necesario pendiente de fecha más temprana y calcular el margen con su signo en el mismo caso. Ante dos vencimientos prioritarios iguales, cualquiera de los dos cumple ese criterio. La práctica compara escenarios y vuelve al caso base al salir.

[Captura del módulo de compromisos en móvil](docs/compromisos-movil.png)

## Ahorra · Una meta que sí puedo sostener

El módulo 7 está disponible desde Mi aula, Progreso y `/#ahorra-meta`. Incluye diagnóstico inicial opcional, tres microlecciones, un simulador editable y un reto con tres variantes. Para acreditar la competencia hay que calcular el aporte semanal necesario para la fecha original y elegir una decisión compatible con el margen disponible en el mismo caso nuevo.

El ejemplo del 7 de diciembre de 2026 parte de una meta ficticia de US$60, con US$12 ya apartados y cuatro aportes semanales previstos. Si al finalizar la primera semana solo se aportan US$6, quedan US$42 por reunir. Mantener la fecha requiere US$14 por semana. Al disponer de US$12 semanales, el plazo mínimo pasa a cuatro semanas adicionales. El último aporte sería de US$6.

La simulación permite modificar meta, ahorro inicial, plazo (1 a 52 semanas), primer aporte realizado y margen semanal posterior a los gastos necesarios. El cálculo usa centavos enteros, precio fijo, aportes al cierre de cada semana y una única moneda. Redondea hacia arriba el aporte requerido. Distingue plazo agotado, meta alcanzada y pausa cuando el margen es cero. Los importes admitidos van de cero a un millón de dólares ficticios, con una meta estrictamente positiva.

El botón de guardado conserva la simulación en el navegador. Los resultados del diagnóstico y la evaluación tienen claves locales separadas. La referencia de prueba para el simulador se encuentra en `tests/savings.test.ts` y los recorridos del módulo en `tests/meta.spec.ts`.

[Captura de la meta de ahorro en móvil](docs/meta-movil.png)

## Ahorra · Imprevistos, inflación y acceso a mi dinero

El módulo 8 se abre desde Mi aula, Progreso o `/#ahorra-imprevistos`. Tres microlecciones y un simulador permiten comparar el precio anterior de una reparación con el precio actualizado y decidir qué parte de la reserva está disponible al vencer el pago. En la práctica se puede cambiar el aumento de precio y la fecha límite.

En el ejemplo, una reparación presupuestada en Bs 1.000 en noviembre cuesta Bs 1.200 el 7 de diciembre de 2026 tras un aumento ficticio del 20 %. De la reserva familiar de Bs 1.500 solo se pueden usar Bs 900 ese día, por lo que faltan Bs 300. El 10 de diciembre se liberan Bs 600. Si el taller acepta ese plazo, después del pago quedan Bs 300.

Todos los importes y porcentajes son sintéticos. El precio de un servicio ilustra el poder adquisitivo frente a ese gasto. El ejercicio no estima la inflación de Venezuela. La subida se aplica una sola vez, el precio permanece fijo hasta el pago y la segunda parte de la reserva está disponible desde el inicio del día indicado. El cálculo usa céntimos de bolívar y redondea al céntimo más próximo, con los empates hacia arriba.

El diagnóstico es opcional. Para demostrar la competencia hay que acertar en un mismo caso nuevo el precio actualizado, el monto que falta al vencer y una decisión compatible con la reserva y el plazo. Hay tres variantes con explicaciones. Los resultados del diagnóstico, la lectura y la competencia se conservan por separado en el navegador. Las condiciones de la práctica vuelven al ejemplo al salir.

[Captura del módulo de imprevistos en móvil](docs/imprevistos-movil.png)

## Aprende · Qué estoy comprando y cómo podría perder

El módulo 13 está disponible desde Mi aula, Progreso y `/#aprende-instrumentos`. Tres microlecciones explican el derecho de cobro de un bono, la participación directa en una empresa mediante una acción y la participación en las tenencias de un fondo cotizado (ETF).

La práctica compara tres colocaciones independientes de US$100 ficticios entre el 7 de diciembre de 2026 y el 7 de diciembre de 2027. El bono del Taller Ceiba pacta un solo pago de US$104 al vencer. Una acción de Cacao cuesta US$100 al abrir. Cada participación del ETF equivale a media acción de Cacao y media de Telar, ambas con precio inicial de US$100. Las cantidades de acciones permanecen fijas durante el ejercicio.

| Escenario al cierre | Bono | Acción de Cacao | ETF |
| --- | ---: | ---: | ---: |
| Pago pactado y precios sin cambios | US$104 | US$100 | US$100 |
| El taller liquida la deuda con un pago final de US$70 | US$70 | US$100 | US$100 |
| Cacao cae un 40 % y Telar conserva su precio | US$104 | US$60 | US$80 |
| Cacao y Telar caen un 40 % | US$104 | US$60 | US$60 |

El modelo usa céntimos de dólar. La participación del ETF se valora a partir de sus tenencias, con un único redondeo al céntimo más próximo y los empates hacia arriba. El pago del bono admite de cero al importe pactado. Los precios de las acciones admiten de cero a un millón de dólares. El ejercicio excluye comisiones, impuestos, dividendos, inflación y fluctuaciones cambiarias.

El reto exige identificar el instrumento de una ficha nueva, relacionarlo con su riesgo y elegir la alternativa que cumple el objetivo descrito. Una variante requiere conservar el efectivo para un pago cercano. El diagnóstico, las tres lecciones y la competencia se guardan por separado en el dispositivo. Los enlaces a las fuentes conceptuales aparecen dentro de la práctica. Los casos y las cifras son originales y ficticios.

[Captura de la práctica en móvil](docs/instrumentos-movil.png)

## Practica · Una noticia no es una orden de compra

El módulo 19 se abre desde Mi aula, Progreso o `/#aprende-noticias`. Tres microlecciones enseñan a identificar un hecho verificable, rastrear el origen de dos publicaciones y formular una pregunta que la información disponible deja abierta.

La práctica usa dos fuentes históricas de Estados Unidos. El 11 de septiembre de 2024 se publicó la variación interanual del IPC urbano hasta agosto. El 18 de septiembre, la Reserva Federal anunció un recorte de medio punto porcentual en el rango objetivo de la tasa de fondos federales. El alumno puede consultar qué votó la mayoría, qué prefería la integrante disidente y clasificar tres afirmaciones con explicación inmediata. Los resúmenes son originales y las fichas enlazan a los documentos oficiales. [Informe del BLS](https://www.bls.gov/news.release/archives/cpi_09112024.htm) · [Comunicado de la Fed](https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm)

El diagnóstico y los tres retos equivalentes emplean expedientes ficticios con dos documentos fechados y una interpretación atribuida. Para acreditar la competencia, el alumno debe identificar un hecho, explicar qué aporta la segunda fuente y reconocer qué información adicional permitiría evaluar la interpretación. Tras un intento fallido se explica cada criterio y se ofrece otro expediente. El diagnóstico, la lectura y el logro se guardan por separado en el dispositivo.

Tras la primera carga completa, las fichas, los ejercicios y el guardado local funcionan sin conexión. Consultar las páginas oficiales externas requiere acceso a Internet.

[Captura de la práctica de contraste en móvil](docs/noticias-movil.png)

## Practica · Mi primera decisión informada

El módulo 20 se abre desde Mi aula, Progreso o `/#practica-decision`. Incluye diagnóstico opcional, tres microlecciones, una práctica interactiva y un reto con tres variantes. Se trabaja con expedientes ficticios, sin pedir datos financieros al alumno.

En la práctica, Sofía aparta US$90 para una herramienta. El primer retiro es el día 90. Si necesita comprar el día 21, el dinero llegaría 69 días tarde. Al mover la compra al día 120, puede retirar 30 días antes. La pérdida de valor sigue siendo posible. En el ejemplo, US$72 menos US$2 de comisión dejan US$70 de los US$90 iniciales.

El diagnóstico plantea una comisión sin documentar. Los retos presentan una oferta con señales de fraude, una fecha de retiro incompatible con una reparación y una oferta con plazo, costos y riesgos documentados. En cada uno hay que elegir la pregunta prioritaria, una acción compatible con la situación y una justificación que respalde esa acción. Todos admiten no invertir con una razón basada en el caso. En la última variante también se puede seguir comparando si se explica el riesgo.

La app guarda por separado diagnóstico, lectura y competencia en el dispositivo. Tras una primera carga completa, las fichas y la evaluación pueden usarse sin conexión. La guía externa sobre alertas requiere Internet. [Guía educativa de Investor.gov](https://www.investor.gov/protect-your-investments/fraud/how-avoid-fraud/red-flags-investment-fraud-checklist)

[Captura de la práctica en móvil](docs/decision-movil.png)

## Practica · Radar de Carteras

Disponible en Mi aula, Progreso y `/#radar-carteras`. En el caso ficticio R01, el alumno reparte US$100 entre cuatro activos, cambia las variaciones de precio del escenario y observa cómo cambian la concentración y el saldo final. Los pesos se pueden editar con hasta dos decimales. Si la suma difiere del 100 % o falta un peso, la app indica qué debe completarse antes de valorar la cartera.

Con pesos del 25 % el índice de concentración HHI es 0,25. Si solo Cacao cae un 40 %, la cartera pierde US$10. Con un 70 % en Cacao y un 10 % en cada uno de los otros tres activos, el HHI alcanza 0,52 y la pérdida bajo el mismo escenario llega a US$28. Los cálculos utilizan los pesos iniciales y agregan las variaciones antes de redondear el cambio total al centavo.

Un segundo ejercicio permite explorar la mayor caída desde un máximo previo. Se incluye la apertura como primera observación. El recorrido US$100 → US$80 → US$88 conserva una caída máxima del 20 %. Si falta un cierre se indica que el resultado se desconoce. Los recorridos mensuales son independientes del shock instantáneo.

El reto ofrece tres casos. Para acreditar la competencia en el dispositivo hay que acertar en el mismo caso la comparación de concentración, la pérdida en dólares y la caída máxima en porcentaje. Los controles vuelven a R01 al salir. Los ejercicios funcionan sin conexión tras la primera carga completa. [Captura en móvil](docs/radar-carteras-movil.png)

## El Pulso · Radar Diario

Mi aula enlaza a `/#el-pulso`. Cada edición tiene enlace directo, documento primario fechado, cifras con unidad y período, una lectura de Rubicon, una pregunta abierta y un ejercicio que explica la respuesta. La portada distingue la fecha de la fuente de la fecha editorial. La selección del 7 de diciembre de 2026 incluye cuatro noticias y un análisis empresarial propuesto para el domingo 13.

Para revisar los originales en local, ejecutar `npm run build:editorial` y `npm run preview -- --outDir dist-editorial`. Abrir la ruta `/#el-pulso` en la dirección que imprima Vite. El archivo y los ejercicios funcionan sin conexión después de la primera carga completa. Los documentos externos requieren conexión.

El build habitual `npm run build` distribuye el catálogo de `src/pulseApproved.ts`. En esta entrega sigue vacío. Los originales se mantienen en `src/pulseDrafts.ts`. Para publicar una edición, una persona responsable debe revisar la versión exacta, registrar su nombre y la fecha, y mover el original al catálogo aprobado mediante un cambio revisado. Una edición con datos incompletos o sintéticos se excluye. El cambio de fecha del calendario no publica un borrador.

[Portada en móvil](docs/pulso-movil.png) · [Análisis dominical en móvil](docs/pulso-dominical-movil.png)
