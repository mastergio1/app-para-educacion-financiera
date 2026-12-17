# Rubicon Educación: tesis de monetización y orden de la app

Dec 17, 2026 · Revisión de la beta en rubicon-beta.ample.run y del código de la rama feat/rubicon-se-juega (versión 258984b). Solo análisis: no se cambió nada.

## La tesis en tres frases

1. **Hoy Rubicon le cobra a la persona equivocada por lo equivocado.** Plus se vende a un público juvenil que no puede pagar, y lo único que desbloquea hoy es una insignia. El problema no es el precio, es qué se vende y a quién.
2. **El dinero de esta categoría viene de instituciones, no de estudiantes.** Las apps de educación financiera que funcionan son gratis para el alumno y las paga un banco, una cooperativa o un colegio. Tus propios documentos ya lo dicen, y en Chile la CMF acaba de crear una razón nueva para que las entidades busquen programas medibles.
3. **La app no se ordena agregando, se ordena quitando.** El inicio de la primera visita está bien. El desorden aparece después: unas 18 capas de juego, tres índices del mismo contenido, monedas mezcladas y Plus en cuatro lugares. La propuesta es dejar una sola acción principal y mover o apagar lo demás.

**Recomendación principal:** quita Plus de la vista del estudiante hasta que tenga valor real, arma un piloto gratuito con una institución usando el modo aula, y cuando exista «Mis finanzas», vende Plus como pase prepagado al adulto, no al adolescente.

---

## 1. Diagnóstico: lo que se ve hoy

### 1.1 La primera visita está bien resuelta

Al entrar por primera vez, la pantalla muestra una tarjeta «¿Por dónde empiezas?» con dos opciones claras: «Empieza aquí: ¿Dónde está mi dinero?» (4 minutos) y «Ya sé algo: test de ubicación». Lo demás va escondido en «Prefiero explorar». La primera lección empieza con una pregunta concreta y sin pedir cuenta. Eso coincide con lo que recomienda la evidencia: mostrar valor antes de pedir registro ([Appcues sobre Duolingo](https://goodux.appcues.com/blog/duolingo-user-onboarding), [Appcues, time to value](https://www.appcues.com/blog/time-to-value)).

Aun así, en esa misma pantalla ya compiten cosas que todavía no significan nada (visto en vivo el 17 de diciembre de 2026):

- **Tres indicadores de juego en cero en la cabecera:** racha 🔥 0, puntos ⚡ 0 y anillo de meta 0/2.
- **La meta aparece tres veces:** en el anillo, en una barra y en el texto «Meta de hoy: 0/2 · 🛡️ 1 protector · Rango Curioso».
- **«Protector» y «Rango» antes de la primera lección.** Son conceptos del juego que el usuario aún no entiende.
- **Un pie con 4 enlaces, dos de ellos para vender:** «Mi ruta · Módulos por pilar · Comparar planes · Rubicon Plus». «Mi ruta» ya está en la cabecera.
- **Faltan países:** el selector ofrece Internacional, Venezuela, Colombia, México, Argentina, Perú y España. Chile no está, y quien elige Internacional ve retos en dólares y módulos en bolívares de ejemplo (src/game/locale.ts:38-134; la app lo dice en la pantalla «Yo»).

### 1.2 El desorden llega en la segunda visita

Según el código (src/game/GameUI.tsx:172-382), después de la primera lección el inicio apila en una sola columna: encabezado de racha, barra de meta, bloque «Tú estás aquí» con nivel y una segunda barra, «Continuar mi ruta», Reto del día, Repaso exprés, Reto de tu clase, Liga, «Más de hoy: misiones, cofre y emprendimiento», franja de temporada e invitación a instalar. Son unas 6 a 8 tarjetas de ancho completo, 3 indicadores de progreso y **dos sistemas de nivel distintos** (Nivel del currículo y Rango del juego).

La memoria de trabajo retiene unos 4 bloques de información a la vez ([Cowan 2001](https://pubmed.ncbi.nlm.nih.gov/11515286/)). Un principiante en finanzas no sabe qué le conviene, y esas son justo las condiciones en que demasiadas opciones paralizan ([Chernev y otros 2015](https://chernev.com/wp-content/uploads/2017/02/ChoiceOverload_JCP_2015.pdf)). Esa es la sensación de «mucha información junta» que describes.

### 1.3 Lo que más confunde, con su origen en el código

| Problema | Dónde está |
| --- | --- |
| 37 pantallas y solo 2 botones de navegación («Inicio» y «Mi ruta»); lo demás son enlaces sueltos | src/main.tsx:87-124 y 493-531 |
| Tres índices del mismo contenido: Mi ruta (5 niveles), Pensum (4 pilares) y Detalle de mi progreso | RoutePage.tsx, Curriculum.tsx, #progreso |
| Unas 18 capas de juego: XP, rango, nivel, racha, protectores, descanso, meta, misiones, reto del día, repaso, cofre, evento, emprendimiento, temporadas, 42 logros, ligas, aula, insignia Plus | engine.ts, daily.ts, achievements.ts, communityRules.ts |
| La pantalla «Yo» apila 14 secciones, entre ellas «Mis datos del piloto», que es interna | GameUI.tsx:685-923 y 956 |
| Monedas mezcladas: solo 4 módulos usan la moneda del país; Compromisos, Meta, Instrumentos, Decisión, Comisiones, BankLab y Radar van solo en dólares | main.tsx:744-813 |
| Palabras internas a la vista: «aprobación editorial», «borradores», «Pendiente de publicación» | PlansPage.tsx:76-79 y 133-138 |
| Promesas que no calzan: «24 módulos gratis» cuando hoy se pueden cursar 8; la lección dice 7 tarjetas y otro archivo dice 8 | PlansPage.tsx, Curriculum.tsx:80-87, firstRun.ts:2 |
| Choques de nombres: «Radar de Carteras» y «Radar Diario»; «Aula» como etiqueta y «Mi aula» como clase | PlansPage.tsx:186 y 228, Curriculum.tsx:75 |

### 1.4 El modelo de cobro actual

- **Gratis:** todo el pensum, ligas, retos y laboratorios básicos (docs/planes.md).
- **Plus:** US$2,99 al mes o US$19,99 al año en Venezuela (en bolívares a tasa BCV) y US$3,99 al mes en otros países. Dura 30 o 365 días, sin renovación automática, con prueba de 7 días.
- **Cómo se paga:** pago móvil, transferencia, Zelle o Binance Pay, con confirmación manual y un código que llega por WhatsApp (PlusScreen.tsx:188-211).
- **Institucional:** «A convenir», con paquetes propuestos de US$4 a 6 por alumno al año para colegios y de US$1.500 a US$80.000 para patrocinio bancario (docs/monetizacion/institucional.md:113-146).
- **Lo que Plus desbloquea hoy:** solo la insignia en el perfil. Es el único beneficio marcado como listo; los otros 4 dicen «Próximamente» (PlusScreen.tsx:22-53). El propio plan lo admite: «Ya se puede cobrar con códigos; el valor llega con la fase 2» (docs/planes.md:114).

**Por qué no te convence, y con razón:**

1. **Se cobra antes de que haya valor.** La prueba de 7 días se gasta en una insignia.
2. **El que usa no es el que paga.** La app parece un juego juvenil (ligas, cafetería, emojis), pero lo que Plus promete (presupuesto real, informe de empresas) sirve a adultos. Tu propio documento dice que el informe de empresas interesa a adultos, no a adolescentes (docs/monetizacion/modelos.md:92 y 122).
3. **Tus documentos ya apuntan a otro lado:** «el grueso del ingreso debería venir de Institucional y patrocinio, no de Plus» (docs/monetizacion/modelos.md:153). Aun así, lo primero que se construyó fue Plus.
4. **Precios que no coinciden:** «Planes» muestra siempre el precio de Venezuela y la pantalla Plus usa el del país; un documento recomienda US$24 al año y el código usa US$19,99 (PlansPage.tsx:88, PlusScreen.tsx:294, docs/monetizacion/venezuela.md:24).
5. **La prueba se puede repetir:** sin clave, cada prueba crea una cuenta nueva, así que basta con borrar los datos (server/plus.ts:150-152).
6. **Temas legales sin cerrar en Venezuela:** RIF, facturación SENIAT, IVA de 16 % e IGTF de 3 % en divisas (docs/monetizacion/venezuela.md:193-209). Conviene llevarlos a la llamada con el abogado.

---

## 2. Lo que dicen los datos sobre cobrar en apps educativas

- **El freemium convierte poco.** Al día 35, la mediana de descarga a pago es 2,1 % en apps freemium y 10,7 % con muro de pago estricto ([RevenueCat 2026](https://www.revenuecat.com/state-of-subscription-apps)).

- **LATAM convierte menos.** Las apps de desarrolladores latinoamericanos tienen una mediana de 1,5 % de descarga a pago, y la prueba a pago en LATAM ronda 20 a 23 %, frente a 34 % en Norteamérica ([RevenueCat 2026](https://www.revenuecat.com/state-of-subscription-apps)).
- **La duración de la prueba importa.** Con pruebas de 5 a 9 días, la mediana de prueba a pago es 37,4 %; con 4 días o menos baja a 25,5 % (misma fuente).
- **Duolingo, el techo:** en el tercer trimestre de 2026 tuvo 13,1 millones de suscriptores pagos sobre 153,1 millones de usuarios mensuales, y las suscripciones fueron el 87 % de sus ingresos; la publicidad fue cerca del 7 % ([carta a accionistas en la SEC](https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm)). Duolingo da «el mismo contenido de lecciones a todos los usuarios» y cobra por comodidad ([ayuda de Super Duolingo](https://www.duolingo.com/help/super-duolingo)).
- **Limitar el aprendizaje genera rechazo.** Cuando Duolingo cambió las vidas por «energía» en 2025, los usuarios lo llamaron castigo por usar la app ([Duolingo](https://blog.duolingo.com/duolingo-energy/), [Class Central](https://www.classcentral.com/report/duolingo-breaks-hearts-for-energy/)).

- **Cobrar en Venezuela:** las tarjetas de débito venezolanas casi no funcionan fuera del país, y Pago Móvil concentra cerca del 63 % de las operaciones comerciales ([NORBr](https://www.norbr.com/payworldtour/payment-methods-in-venezuela)). El 84,2 % de las transacciones minoristas de 2025 fue en bolívares ([Finanzas Digital](https://finanzasdigital.com/uso-bolivar-comercio-electronico-venezuela-2025-igtf-kit-digital/)). Conclusión: la renovación automática por tienda de apps es casi inviable allí, y **tu mecanismo de códigos prepagados va bien encaminado**. Lo que falla es lo que desbloquea.
- **La cuenta realista:** con 1.000 usuarios activos y 1,5 a 2 % de conversión, serían 15 a 20 pagadores. A US$2 a 3 al mes, eso es **US$30 a 60 al mes**. Es una estimación a partir de las medianas de arriba, no un dato.
- **Un argumento nuevo en Chile:** el 26 de noviembre de 2026 la CMF puso en consulta una norma que extiende a aseguradoras, entidades del mercado de valores y fintech el reporte anual de sus programas de educación financiera, que hoy solo reportan bancos, cooperativas y emisores de tarjetas. No obliga a tener programas, pero quien los tenga debe evaluarlos con seis principios, entre ellos que estén separados de la venta de productos. El primer reporte sería en enero de 2028 ([CMF](https://www.cmfchile.cl/portal/prensa/625/w4-article-115206.html)).
- **La educación financiera sí funciona, y eso se puede vender:** un meta-análisis de 76 experimentos con más de 160.000 personas encontró efectos positivos en conocimiento y comportamiento ([Kaiser, Lusardi, Menkhoff y Urban 2022](https://www.nber.org/system/files/working_papers/w27057/w27057.pdf)).

---

## 3. Cinco opciones de monetización premium

### Opción A. Núcleo gratis y Pase Plus prepagado, que vende herramientas y no lecciones

**Cómo sería:** todas las lecciones siguen gratis. Plus vende lo que sirve para el dinero propio: «Mis finanzas» (presupuesto, metas, fondo de emergencia), «Repasa mis errores» y simuladores. Se paga por 1, 3 o 12 meses con Pago Móvil, USDT o Zelle, como hoy, mostrando el plan anual como precio mensual.

- **Ejemplos:** Duolingo Super ([Duolingo](https://www.duolingo.com/help/super-duolingo)); Platzi vende su plan anual también en cuotas ([Platzi](https://platzi.com/precios/)).
- **Por qué sí:** casi no agrega pantallas, respeta la misión educativa y encaja con cómo se paga en Venezuela. Mostrar el anual como precio mensual subió 30 % las pruebas iniciadas en un caso citado por RevenueCat ([RevenueCat 2026](https://www.revenuecat.com/state-of-subscription-apps)).
- **Por qué no:** con conversiones de 1,5 a 2 %, el ingreso es chico hasta tener miles de usuarios. Y no sirve mientras «Mis finanzas» no exista.
- **Ajuste clave:** dirigirlo al adulto. El adolescente aprende gratis; el adulto (o el representante) paga por herramientas para su propio dinero.

### Opción B. Patrocinio institucional (el alumno no paga, paga una entidad)

**Cómo sería:** una cooperativa, caja de compensación, fintech o broker financia el acceso completo para sus usuarios o para un colegio, con su marca al lado de la tuya.

- **Ejemplos:** Zogo es gratis para el usuario y lo pagan más de 200 instituciones financieras ([Zogo](https://zogo.com/), [The Credit Union Connection](https://thecreditunionconnection.com/gen-z-targeted-zogo-app-reaches-milestone-signing-200-financial-institution-partners/)). EVERFI ofrece cursos gratis a colegios gracias al patrocinio de empresas ([EVERFI](https://everfi.com/courses/k-12/financial-literacy-high-school/)). Capital One financia el curso de Khan Academy ([Capital One](https://www.capitalone.com/learn-grow/money-management/khan-academy-financial-literacy-course/)).
- **Por qué sí:** un contrato vale más que cientos de suscripciones, y el usuario no paga nada. En Chile, la norma de la CMF pide programas separados de la venta: un tercero neutral como Rubicon calza con eso. Tu modo aula ya existe.
- **Por qué no:** las ventas a instituciones son lentas, y sin datos de un piloto cuesta cerrar. Hay que cuidar que el patrocinador no empuje sus productos dentro de las lecciones.

### Opción C. Licencias para colegios, universidades y ONG

**Cómo sería:** el modo aula básico sigue gratis, y el colegio paga por funciones de docente (reportes de avance, evaluaciones, varias clases). Tus documentos proponen US$4 a 6 por alumno al año (docs/monetizacion/institucional.md).

- **Ejemplos:** Platzi vende un plan para grupos ([Platzi](https://platzi.com/precios/)); Crehana pasó de vender cursos a personas a vender a más de 1.200 empresas en LATAM ([Crehana](https://www.crehana.com/partners-crehana/)).
- **Por qué sí:** llega a muchos alumnos de una vez, sin pagar publicidad, y la licencia la puede pagar el patrocinador de la opción B.

- **Por qué no:** hay que dar soporte a docentes, y los colegios tienen presupuestos chicos y ciclos anuales.

### Opción D. Rubicon como puerta de entrada a tu WealthTech

**Cómo sería:** el aprendizaje es gratis y el dinero se gana más adelante en el producto de ahorro e inversión para venezolanos que estás preparando.

- **Ejemplo:** Greenlight cobra por la cuenta y la tarjeta para jóvenes, y la educación va incluida ([Greenlight](https://greenlight.com/plans)).
- **Por qué sí:** es donde está el margen real, y cada estudiante que aprende a ahorrar es un futuro cliente.
- **Por qué no:** hoy no da caja, depende de que el WealthTech exista y de la opinión legal en Venezuela. Recomendar productos propios dentro de la app puede leerse como asesoría (en Chile, la Ley Fintec exige registro para asesorar inversiones: [CMF](https://www.cmfchile.cl/portal/prensa/625/w4-article-82812.html)).

### Opción E. Certificado con respaldo de un socio

**Cómo sería:** al terminar una ruta, el estudiante paga un monto único por un certificado firmado con una institución.

- **Por qué sí:** es un pago puntual, fácil de entender, y útil para el currículum de un estudiante.
- **Por qué no:** no encontré datos de conversión en apps de finanzas. Sin una institución detrás, el certificado vale poco. Es una hipótesis para probar después de la opción B.

### Lo que no recomiendo

- **Vidas o energía que limiten las lecciones:** es lo que más rechazo genera (ver Duolingo arriba).
- **Muro de pago estricto:** convierte más (10,7 % frente a 2,1 %), pero con jóvenes de bajo poder de compra mataría la adopción antes de que exista. Habría que probarlo, no suponerlo.

- **Publicidad:** incluso en Duolingo es cerca del 7 % de los ingresos; con pocos usuarios no rinde, y en finanzas un anuncio de un producto riesgoso daña la confianza (esto último es inferencia, no encontré un estudio).
- **Afiliados de brokers o productos:** riesgo regulatorio en Chile y en Venezuela; solo con visto bueno del abogado.

### Mi recomendación, en orden

1. **Ahora:** saca Plus y «Planes» de la vista del estudiante mientras Plus solo dé una insignia. No gastes la prueba de 7 días ni la confianza en algo vacío.
2. **Próximos meses:** arma un piloto gratuito con una cooperativa, colegio o fintech (opciones B y C juntas), usando el modo aula, y mide retención y aprendizaje. Esos datos son lo que vende el patrocinio.
3. **Cuando «Mis finanzas» exista:** vuelve a abrir Plus como pase prepagado para adultos (opción A), con prueba de 7 a 9 días o una primera semana a precio bajo.
4. **En paralelo, sin recomendar productos:** mide dentro de la app la intención de ahorrar e invertir, como puente al WealthTech (opción D).

---

## 4. Cómo ordenar la app: quitar antes de agregar

### 4.1 Principios, con su porqué sí y porqué no

1. **Una sola acción principal en el inicio.** Más opciones visibles hacen más lenta la decisión ([Ley de Hick](https://lawsofux.com/hicks-law/)). Por qué no: un usuario avanzado quiere el catálogo completo; va en otra pestaña.

2. **Un camino, no un menú de módulos.** Duolingo cambió su árbol por un camino único en 2022 para dar «la lección correcta en el momento correcto» ([Duolingo](https://blog.duolingo.com/new-duolingo-home-screen-design/)). Por qué no: quita libertad; hubo quejas de usuarios avanzados ([Reddit](https://www.reddit.com/r/duolingo/comments/ujyot4/introducing_the_new_duolingo_learning_path/)).
3. **Lo avanzado, solo cuando hace falta.** Nielsen Norman Group recomienda llevar lo poco usado a una pantalla secundaria ([NN/g](https://www.nngroup.com/articles/progressive-disclosure/)). Por qué no: esconder lo que se usa a diario obliga a buscarlo; hay que medir antes.
4. **El juego debe premiar aprender, no sumar tareas.** La gamificación ayuda de forma pequeña a media, y lo que más se sostiene es su efecto en lo aprendido ([Sailer y Homner 2020](https://psycnet.apa.org/record/2019-48906-001)). Las ligas de Duolingo funcionaron porque no agregaron tareas extra ([Lenny’s Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)). Por qué no: con jóvenes competitivos, ligas y logros pueden sumar, siempre que suban con la actividad normal.
5. **Cuidado con los premios canjeables.** Los premios tangibles y esperados reducen el interés propio, sobre todo en niños ([Deci, Koestner y Ryan 1999](https://psycnet.apa.org/record/1999-01567-001)). Por qué no: al inicio ayudan a crear el hábito, si hay un plan para retirarlos.

6. **De 3 a 5 destinos de navegación, sin repetir entradas.** Es la guía de Material Design ([Google](https://m3.material.io/components/navigation-bar/guidelines)); Apple desaconseja más de seis pestañas ([Apple](https://developer.apple.com/design/human-interface-guidelines/tab-views)). Por qué no: «Continuar lección» puede repetirse, porque es la acción principal.
7. **Una sola moneda en cada vista, la del usuario.** Los usuarios con menos lectura no entienden un texto de un vistazo, y simplificar ayuda a todos ([NN/g](https://www.nngroup.com/articles/writing-for-lower-literacy-users/)). Por qué no: si la lección trata del tipo de cambio, las dos monedas son el contenido.
8. **La oferta de pago en momentos naturales, nunca a mitad de lección.** RevenueCat reporta que un muro antes de entender el contexto «se siente brusco», y que mostrar la oferta una vez por semana al abrir la app generó el 15 % de los ingresos nuevos sin quejas ([RevenueCat](https://www.revenuecat.com/state-of-subscription-apps)). Por qué no: estos datos favorecen cobrar temprano; con tu público conviene probarlo.

### 4.2 Diez cambios concretos (la mayoría quita cosas)

1. **Cabecera:** deja solo la racha. Quita el chip de puntos y el anillo de meta, que repiten lo que ya está en la tarjeta.
2. **Inicio:** una tarjeta «Tu siguiente lección» con un solo botón «Continuar», la meta del día en una línea y un vistazo a los próximos 3 pasos del camino. Reto del día y repaso entran como pasos del camino, no como tarjetas aparte.
3. **Una sola tarjeta contextual a la vez,** que se puede cerrar: liga (solo desde la segunda semana), clase del docente o, más adelante, la oferta de Plus al terminar una unidad.

4. **Navegación inferior con 4 pestañas:** Inicio, Aprender (una sola ruta con el catálogo y el test de ubicación), Retos (reto del día, cofre, liga) y Yo.
5. **Un solo índice del contenido:** une Mi ruta, Pensum por pilares y Detalle de mi progreso en «Aprender». Los pilares pueden ser un filtro dentro de la ruta.
6. **Un solo sistema de nivel:** junta Rango (del juego) y Nivel (del currículo), o esconde el Rango.
7. **Pausa capas de juego:** emprendimiento, temporadas y cofre salen del inicio y vuelven solo si los datos de la beta muestran que se usan. En logros, muestra los ganados y el próximo, no la lista de 42.
8. **«Yo» de 14 secciones a 4:** mi resumen, mis logros, ajustes (país, meta, recordatorio, descanso) y ayuda. «Mis datos del piloto» sale de la vista del usuario.
9. **Monedas:** agrega Chile, y mientras no estén localizados todos los módulos, muestra cada módulo en la moneda del país elegido o en una sola moneda neutral. Nunca dólares y bolívares en la misma ruta para quien no es de Venezuela.
10. **Textos:** quita «aprobación editorial», «borradores», «Próximamente» y el lenguaje legal de la tarjeta institucional; corrige «24 módulos» a lo que hoy se puede cursar, y deja una sola cifra de tarjetas por lección.

### 4.3 Así quedaría el inicio, de arriba hacia abajo

1. Barra delgada: logo, racha 🔥 y avatar que lleva a «Yo».
2. Tarjeta principal: «Tu siguiente lección», título simple, duración, barra de la unidad y el botón «Continuar».
3. Meta del día en una línea.
4. Los próximos 3 pasos del camino, en gris.
5. Una tarjeta contextual que se puede cerrar.
6. Barra inferior: Inicio, Aprender, Retos, Yo.

**Qué medir para saber si funcionó:** cuántos tocan «Continuar» en los primeros 10 segundos, cuántos terminan la primera lección, y cuántos vuelven al día 1 y al día 7. Con pocos usuarios, complementa con 5 a 8 pruebas en persona.

---

## 5. Lo que no pude verificar

- Precios de Mimo y Finimize, cifras actuales de Zogo y montos de sus contratos.
- Pasarelas de pago en Chile.
- Si las apps de finanzas con anuncios pierden confianza: no encontré un estudio, es una inferencia.
- Las sanciones vigentes en Venezuela para cobros en divisas: conviene confirmarlas con el abogado.
- No completé la primera lección en vivo, así que la descripción del inicio en la segunda visita viene del código, no de la pantalla.
