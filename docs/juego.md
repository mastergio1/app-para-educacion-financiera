# Rubicon se juega: qué se construyó y cómo se compara con las apps de referencia

Rama: `feat/rubicon-se-juega`. Parte de la pila completa de PRs (#1 a #17, cabeza `732a0eb`) más la propuesta `PROPUESTA-ENGANCHE-E-INTERNACIONAL.md`.

## Qué incluye cada fase

| Fase de la propuesta | Qué se construyó | Archivos |
|---|---|---|
| **0 · Ordenar el repositorio** | Una sola rama con los 17 PRs apilados y la propuesta. Las 82 pruebas unitarias y las 78 de navegador seguían en verde antes de tocar nada. | — |
| **1 · Primer gancho** | Racha flexible con 2 protectores y modo descanso (7 días al año), puntos y 8 niveles con nombre, meta diaria (1, 2 o 3 actividades), tarjeta «Tu día», barra de juego en la cabecera, avisos de recompensa que no bloquean la pantalla, pantalla de cierre festiva y pantalla «Yo». Las etiquetas de docente pasan a lenguaje cotidiano y «plata» y «vuelto» a «dinero» y «cambio». | `src/game/engine.ts`, `useGame.ts`, `GameUI.tsx`, `game.css`, `src/main.tsx` |
| **2 · Juego y repaso** | Los 8 formatos de la propuesta: 7 retos del día, uno por día de la semana (lunes Ordena el dinero, martes Carrito al límite, miércoles Imprevisto del día, jueves Duelo de ofertas, viernes Caza la comisión, sábado ¿Estafa o no?, domingo ¿Mito o realidad?), más el Cofre semanal (10 tarjetas, se abre con 8 y regala un protector). Segunda oportunidad en la misma ronda con lo que fallaste. Repaso exprés a 1, 3, 7, 14 y 30 días: desde el segundo paso trae otra tarjeta del mismo módulo y, si hay números, otras cifras. Puntos por acierto; las rondas extra cuentan como práctica y no inflan la temporada. 30 logros con barra de avance (5 más marcados como próximamente). Banco de 25 mensajes, 30 mitos y 30 preguntas con el porqué de cada respuesta equivocada. 7 paquetes de país: Internacional, Venezuela, Colombia, México, Argentina, Perú y España. | `src/game/daily.ts`, `bank.ts`, `achievements.ts`, `locale.ts`, `GameUI.tsx` |
| **3 · Mundo y comunidad** | «Mi emprendimiento» (cafetería, tienda de ropa, taller de bicicletas o estudio de diseño): gana una parte por cada pilar dominado y una decoración nueva con los días de actividad (1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 180 y 365). **Evento semanal** del negocio: un imprevisto, una comisión y una oferta del proveedor; con 2 de 3 aciertos gana un trofeo para la vitrina; si no, se puede intentar otra vez con otras cifras. **Misiones de hoy**: el reto del día y dos misiones más, iguales para todos ese día, con 15 XP de bono una vez al día. Reto a un amigo con enlace: quien lo abre juega la misma ronda y ve el puntaje del otro. Recordatorio diario en el calendario del teléfono, sin servidor ni permisos. Los módulos de saldos, imprevistos y noticias muestran la moneda del país elegido. | `GameUI.tsx`, `engine.ts`, `daily.ts`, `src/game/social.ts`, `src/localMoney.ts` |
| **4 · Temporadas** | Un tema por mes, de «Cuesta de enero» a «Pago extra con cabeza», con una franja propia en «Tu día». Cada semana, un **reto de temporada**: 3 preguntas del tema (48 en total, 4 por mes) y una tarjeta del formato destacado del mes; +15 XP. 12 **insignias de temporada**: se ganan en su mes con 5 retos del día y el reto de temporada con 2 de 4 aciertos. Las preguntas del tema vuelven en el repaso. Las decoraciones del emprendimiento van en la fachada o en la acera del local. | `src/game/seasons.ts`, `daily.ts`, `achievements.ts`, `GameUI.tsx` |
| **5 · Primer minuto** | Quien entra por primera vez ve arriba «Empieza aquí: ¿Dónde está mi dinero?» (`/#empieza`), una **primera lección** de 7 tarjetas en unos 4 minutos y sin registro. Antes de empezar se elige el país (viene propuesto según la zona horaria o el idioma del teléfono, sin que nada salga del dispositivo) y la meta diaria. Las tarjetas: una apuesta sin respuesta mala, ordenar tres saldos en dos monedas (solo se acierta convirtiendo), ver qué saldo cambia al pagar, descubrir que retirar del cajero no te hace ganar ni perder, el término «transferencia entre cuentas propias», un mito y un primer caso con el total en dólares. Si sales a mitad, la lección sigue donde ibas. El cierre da XP, enciende la racha y el logro «Primer paso», muestra si cumpliste la meta, anuncia el reto de mañana con el botón del recordatorio, invita a instalar la app y lleva al módulo 1 completo (o al reto del día, si falta una actividad para la meta). Si respondes «Ahora no» a la instalación, el inicio la ofrece otra vez 3 días después, como máximo dos veces. | `src/game/FirstLesson.tsx`, `src/game/firstRun.ts`, `GameUI.tsx`, `engine.ts` |
| **6 · Internacional y moderno en todos los módulos** | Los 16 módulos en revisión, sus preguntas para profundizar y las preguntas de las lecciones beta muestran la moneda del país elegido: cada «Bs N» se multiplica por la tasa del país ÷ 50 y las tasas dentro de una operación se marcan como `{tasa:N}`, así las cuentas siguen cuadrando. Las respuestas numéricas pedidas en moneda local se escalan y se leen con los separadores y decimales del país. El laboratorio de devaluación habla de pesos, soles o euros. Con Venezuela e Internacional los textos no cambian. **Cinco lecciones nuevas** con los ejemplos de la tabla 4.1 de la propuesta: «Las suscripciones hormiga» (módulo 3), «Cuotas sin interés que sí cuestan» y «El pago mínimo de la tarjeta» (módulo 4), «El costo real de enviar dinero», con el margen escondido en la tasa (módulo 10), y «Presupuestar con ingresos de apps» (módulo 11). | `src/curriculum/localize.ts`, `CourseRunner.tsx`, `organiza.ts`, `ahorra.ts`, `MarketScenarios.tsx` |
| **7 · Lecciones que se ven y primer día enfocado** | Las 5 lecciones nuevas dibujan su caso antes de la pregunta: el estado de cuenta de las suscripciones, las cuotas de cada mes frente a lo libre, un estado de cuenta de la tarjeta para completar, los dos servicios de cambio lado a lado y los ingresos de tres meses con barras frente al gasto necesario. Después del ejemplo resuelto, una **cifra final** grande: «US$312 al año», «US$127», «US$8» o **«26 meses» frente a «12 meses»** para pagar la tarjeta con el mínimo o con el doble (calculado mes a mes con `payoff()`). La lección de remesas ahora trata de **recibir** dinero del exterior, así sirve en los 6 países. Las páginas que convierten muestran la tasa de referencia en una línea fija. **Primera visita:** «Tu día» es el título de la página y solo muestra «Empieza aquí»; lo demás está en «Prefiero explorar: ver todo lo de hoy». **Primera lección:** el caso final se escribe (no se elige), con una pista y otro intento si fallas y un mensaje para cada error típico; el cierre va en dos pantallas (lo ganado y lo que sigue). | `src/curriculum/model.ts`, `projection.ts`, `CourseRunner.tsx`, `organiza.ts`, `ahorra.ts`, `src/game/FirstLesson.tsx`, `GameUI.tsx` |
| **8 · Medir el piloto y preguntas más justas** | **«Mis datos del piloto»** en «Yo» (y en el enlace directo `/#yo/piloto` para un cartel o un QR del aula): primera lección, días con actividad, regreso al día siguiente, la segunda semana y al mes, mejor racha, **aciertos al primer intento** (en retos, primera lección y diagnósticos; el rango ideal es de 60 % a 85 %) y si se seguía jugando una semana después de un protector o un descanso. Todo se calcula en el teléfono, sin servidor, y a cada persona solo se le muestra lo suyo, en positivo. **Exportación anónima:** «Copiar mis datos» o «Descargar archivo» da una fila CSV sin nombre ni fechas, con un código al azar (`R-7K3Q`) para no contar dos veces a nadie; `npm run piloto -- carpeta` junta las filas y arma la tabla de la sección 7 de la propuesta (guía en `docs/piloto.md`). **Opciones justas:** una prueba marca las preguntas donde la correcta es claramente la más larga o la única con cifras; se reescribieron 68 de 193 con distractores del mismo largo y forma, y con cifras sacadas del propio caso. **Tabla para completar:** en el estado de cuenta de Valeria se teclean los intereses y el nuevo saldo, con corrección casilla por casilla. | `src/game/metrics.ts`, `GameUI.tsx`, `engine.ts`, `src/curriculum/fairness.ts`, `CourseRunner.tsx`, `organiza.ts`, `ahorra.ts`, `aprende.ts`, `practica.ts`, `deepen.ts`, `src/game/bank.ts`, `scripts/piloto-resumen.mjs` |
| **9 · Modo aula sin servidor** | **Modo docente** (`/#docente`): se crea la clase con un nombre y la app da un código (`AULA-7K3Q`) y un enlace para compartir por WhatsApp o escribir en la pizarra. **Unirse** (`/#unirse`): el enlace muestra la clase y qué se comparte; nada se guarda hasta tocar «Unirme a la clase», y se puede salir desde «Yo». **Reto de clase semanal:** las mismas tarjetas para toda la clase, fijas en «Tu día», en «Yo → Mi clase» y en `/#reto-clase`; el primer intento de la semana es el que cuenta, después es práctica, y el estudiante puede enviar su resultado al docente por WhatsApp con su fila lista para pegar. **Resumen del grupo dentro de la app:** el docente pega las filas recibidas (aunque vengan con la fecha y el nombre de WhatsApp) o elige los archivos; lo pegado se guarda en el teléfono hasta borrarlo, y ve la tabla de la sección 7 solo con su clase, sin contar dos veces a nadie, y cuántos jugaron el reto de la semana con sus aciertos. El script `npm run piloto` usa el mismo cálculo (`--aula` filtra una clase). | `src/game/classroom.ts`, `Classroom.tsx`, `GameUI.tsx`, `metrics.ts`, `engine.ts`, `src/main.tsx`, `scripts/piloto-resumen.mjs` |
| **10 · Comunidad con servidor propio** | Un servidor opcional (`server/`, Node con `node:sqlite` y Web Push) sirve la app y la comunidad en `/api`; sin él, la app queda igual y sin conexión. **Liga de la semana** (`/#comunidad`): grupos de hasta 15 personas por XP de lunes a domingo, seis ligas (Bronce a Diamante), sube 1 de cada 3 (hasta 3) y bajan los 3 últimos en grupos de 10 o más; «Tu día» muestra «Liga Bronce · Vas 3.º de 8 · te faltan 20 XP para subir». **Amigos por solicitud**: se pide con un código (`AMIGO-K7M2Q9XB`) o un enlace de WhatsApp y la otra persona acepta, rechaza o bloquea; los amigos ven la racha del otro, si ya jugó hoy, la **racha juntos** y pueden «Animar» una vez por día a quien todavía no jugó. **Avisos** diarios a la hora elegida, solo si ese día no se jugó, y los ánimos de amigos. El apodo se elige de dos listas cerradas («Colibrí Constante»): sin nombres, correos ni texto libre; «Salir y borrar mis datos» elimina todo del servidor. Guía de despliegue en `docs/servidor.md`. | `server/`, `src/game/communityRules.ts`, `communityApi.ts`, `Community.tsx`, `GameUI.tsx`, `src/main.tsx`, `scripts/offline.mjs` |

**Qué sigue:** las 10 fases de la propuesta están construidas. Antes del lanzamiento público vienen una fase de pruebas con personas reales (piloto en aulas y beta cerrada con el servidor), la corrección de lo que aparezca y el lanzamiento: dominio con HTTPS, política de privacidad para menores, copias de seguridad y monitoreo (ver `docs/servidor.md`). El modo aula sigue funcionando sin servidor.

## Cómo se conecta con lo que ya existía

Todos los módulos guardaban su avance con una sola función, `save()` en `src/main.tsx`. El juego se engancha ahí: cada lección leída, caso superado, diagnóstico o laboratorio nuevo se convierte en una actividad que suma puntos, mantiene la racha y evalúa los logros. No hubo que tocar los 24 módulos, y sus claves de progreso no cambian.

## Comparación con las apps de referencia

Dos agentes revisores recorrieron la app en un teléfono simulado de 390 × 844 y la compararon con las apps del análisis de mercado. Uno revisó el ciclo de hábito: Duolingo, Long Game, Fortune City, Greenlight y Brilliant. El otro revisó los retos, la exactitud del contenido y lo internacional: Zogo, Fútbol Financiero de Visa, NGPF, Investopedia/eToro y Finimize. Sus hallazgos y lo que se corrigió están abajo.

### Primera revisión (después de la fase 1)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| Una ronda con 0 aciertos, un cofre fallido o un repaso sin rescates no contaban para la racha | Duolingo: toda lección terminada cuenta | Toda ronda terminada cuenta. El cofre fallido y las rondas extra cuentan como práctica |
| Repetir rondas inflaba los puntos y las temporadas | Duolingo limita los puntos por práctica repetida | 2 puntos por acierto. Las rondas extra no suman a la temporada |
| El cierre de ronda no celebraba lo que pasó | Duolingo y Brilliant: pantalla final con racha y semana | El cierre muestra la semana, los logros, los protectores y el formato de mañana. El título cambia con un hito de racha o una subida de nivel. Sin confeti con 0 aciertos |
| La personalización aparecía antes de jugar | Duolingo pide la meta después de la primera lección | Aparece después de la primera actividad |
| Con el reto hecho, el botón principal seguía siendo el reto | Duolingo pasa a la siguiente lección | El botón principal pasa a «Continuar mi ruta» |
| En el Duelo, la correcta solía ser la opción más alta | Zogo y NGPF evitan pistas de posición | La correcta cae al azar abajo, en medio o arriba, con opciones en orden creciente |
| En el Carrito bastaba con tocar lo marcado «necesario» | Visa Fútbol Financiero: decisiones con costo real | Lista de compras sin etiquetas. Cada producto viene en marca conocida o del súper y el presupuesto no alcanza para todas las conocidas |
| «Sin interés» dejaba un dólar de redondeo | — | El precio se divide exacto entre las cuotas |
| El cofre repetía las mismas preguntas al reintentar | Duolingo cambia la práctica | Cada intento trae otras |
| El repaso repetía la misma tarjeta | NGPF y Brilliant: transferir la idea | Desde el segundo paso trae otra del mismo módulo, con intervalos hasta 30 días |
| Faltaban 3 formatos de la propuesta | — | Ordena el dinero, Imprevisto del día (antes Ruleta de imprevistos) y Caza la comisión |
| Mitos con pistas de redacción y mensajes con remitentes que delataban la respuesta | Zogo | Banco revisado: frases absolutas y prudentes en verdades y mitos, remitentes neutros, contexto al inicio del mensaje |
| Avisos tapaban el botón «Siguiente» | — | Avisos arriba, más cortos y se cierran al tocarlos |
| Calendario sin días de la semana | Duolingo: semana de lunes a domingo | Calendario por semanas con encabezados |
| «1 días», sin aviso cuando los protectores están llenos, «Así se aprenden» | — | Corregidos |
| El calendario desbordaba la pantalla del teléfono y desplazaba los toques | — | Corregido; una prueba de navegador lo cubre |

### Segunda revisión (después de la fase 2)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| El cierre de ronda tenía avisos encima y demasiados botones | Duolingo: un cierre limpio con un solo «Continuar» | Sin avisos en el cierre; un botón principal, una sola «Otra ronda» con formatos de días anteriores y el reto por WhatsApp |
| La personalización aparecía más de una vez | Duolingo la pide una vez | Aparece una sola vez, en el cierre de la primera ronda |
| Empezar sin protectores castigaba la primera semana | Duolingo regala un protector al inicio | Se empieza con 1. El cofre da otro, o 20 puntos si ya hay 2 |
| El Duelo solo tenía cuotas con recargo | Lo común en la región es «descuento de contado o cuotas sin interés» | Dos variantes, con el costo anual y su nombre local (CAT, TAE, CFT, TCEA) |
| El alquiler aparecía como imprevisto | NGPF separa lo previsible de lo imprevisto | «Imprevisto del día» sin gastos fijos |
| El botón «Siguiente» quedaba fuera de la pantalla | — | Fijo abajo, con el total del carrito siempre visible |
| Retar a un amigo era solo un mensaje | Duolingo y Zogo: retos con el mismo contenido | El enlace abre la misma ronda y muestra el puntaje del amigo |
| Los módulos publicados seguían en bolívares | — | Saldos, imprevistos y noticias usan la moneda del país elegido |

### Tercera revisión (después de la fase 3)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| El evento daba el trofeo aunque fallaras todo | Long Game y Fortune City atan la recompensa al resultado | Trofeo con 2 de 3. Si no, cuenta como práctica, el cierre dice «El imprevisto le costó caro a tu negocio» y se puede intentar otra vez con otras cifras |
| La comisión y la oferta del evento eran de la vida personal (un televisor, auriculares) | Investopedia y la guía para emprendedores de la SBA | Comisiones del negocio (terminal de cobro, cuenta empresarial, factura del proveedor) y oferta del proveedor: descuento por pagar hoy o el pedido en cuotas |
| La segunda oportunidad y el repaso perdían el negocio | — | El negocio va en el id de la tarjeta y vuelve como tarjeta del negocio |
| 4 de 8 imprevistos eran gastos previsibles o reclamos al proveedor | Zogo y NGPF separan lo imprevisto de lo previsible | Cambiados por imprevistos reales: corte de luz con mercadería perdida, gotera sobre un lote de camisetas, motor del compresor quemado, computadora del estudio dañada |
| La explicación del negocio era la misma que la personal | La lección más útil para un emprendedor es separar el dinero personal del negocio | Textos propios: la reserva cubre de 3 a 6 meses de gastos fijos del negocio; lo que falta no se paga con el fondo ni con la tarjeta personal |
| Montos de negocio poco creíbles (reserva de US$110) | — | Costos, reserva y ahorro mensual más altos para el negocio |
| La tarjeta «Tu día» era más alta que la pantalla del teléfono | Duolingo pone las misiones en su propio panel | Las misiones caben en una línea que se abre. Se quitó «Completa 3 actividades», que repetía la meta. El evento aparece arriba del cofre solo cuando está disponible |
| «Acierta 10 respuestas» casi nunca se completaba y el cofre perfecto no contaba | Duolingo calibra las misiones para cumplirse en un día normal | Ahora son 6 aciertos y el cofre perfecto cuenta como ronda sin errores |
| El bono de misiones se celebraba poco | Duolingo celebra el cofre de misiones | Título «¡3 de 3 misiones!», el XP dice cuánto es del bono y el aviso sale grande |
| Decoraciones que se acababan en 60 días e íconos repetidos | Fortune City | 12 hitos hasta 365 días; los trofeos del evento se ven en un estante de la escena con 🏆 y ya no chocan con otros íconos |
| «la CAT», «la CFT» y paréntesis dobles | — | Cada país guarda el nombre con su artículo: «el CAT», «la TAE» |
| «Luces en la vidriera», «Café», «Taller de bicis», «ronda extra» | — | «Luces en la fachada», «Cafetería», «Taller de bicicletas», «otra ronda» |
| El estado de cada misión solo se veía por un emoji | — | Texto para lectores de pantalla: «completada» o «pendiente» |
| «Internacional (solo US$)» mostraba bolívares en los módulos | — | La etiqueta dice «retos en US$» y «Mi país» explica que los módulos usan bolívares de ejemplo |

### Cuarta revisión (después de la fase 4)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| El reto de temporada prometía «preguntas nuevas» cada lunes, pero con 4 por mes se repiten | Duolingo y Brilliant no anuncian como nuevo lo repetido | El texto dice «otra ronda del tema, con otra mezcla y otras cifras» |
| La franja de temporada empujaba el «Reto del día» hacia abajo y competía con él | Duolingo pone el desafío del mes en su panel, no sobre «Empezar» | Franja más baja, debajo de las acciones del día |
| La meta de la insignia solo se veía después de jugar y el tema no se presentaba | Duolingo muestra el avance del desafío mensual desde el inicio | La franja muestra «insignia: x/5 retos + este reto» y la ronda empieza con el tema del mes |
| En «Yo», la insignia del mes quedaba al fondo | Duolingo muestra arriba el desafío del mes | Las insignias de temporada empiezan por la del mes en curso |
| La insignia se ganaba con cualquier puntaje | Long Game y el evento de la app | El reto cuenta con 2 de 4; si no, se reintenta con otra mezcla |
| El cierre no celebraba la insignia | Duolingo le dedica una pantalla | Título «¡Insignia de diciembre!» |
| El reto de temporada no contaba para la misión de jugar otra ronda | — | Cuentan el evento y la temporada |
| Un reto jugado el lunes 30 bloqueaba el del mes nuevo hasta el lunes siguiente | — | El mes nuevo abre su reto el día 1 |
| Decoraciones que tapaban las piezas del local y 🎨 repetido | Fortune City | Decoraciones en la fachada o en la acera; mural con 🖌️ y vitrina con 🪟 |
| Un «mínimo que solo cubre intereses» y tasas de 48 % a 60 % que no son legales en todos los países | Banxico y la SBS exigen que el mínimo incluya capital; Colombia y España tienen tope de tasa | Casos al 2 % mensual o entre 15 % y 30 % anual, sin afirmar cómo calcula el banco el mínimo |
| Preguntas del mismo mes que se respondían entre sí (abril, mayo, octubre, noviembre, junio) | — | Se reescribieron 04-4, 05-4, 06-2, 10-4 y 11-2 |
| Enunciados ambiguos (precio original, precio con descuento y envío) | NGPF | Reescritos con la base del cálculo explícita |
| Inflación de 10 % contra aumento de 4 %: «cerca de 5 %» | — | «Cerca de 5,5 %», con 1,04 ÷ 1,10 en la explicación |
| La pregunta de interés compuesto se respondía sin interés compuesto | NGPF (empezar temprano) | Versión clásica: Ana aporta 10 años y termina con más que Beto, que aporta 30 |
| La correcta solía ser la cifra menor | Zogo evita pistas de posición | En 6 preguntas ahora hay distractores menores que la correcta |
| «Regreso a clases» en agosto, «Bono inteligente», «letra chica», «tarifario» | Las clases empiezan en meses distintos según el país; en España «bono» no es la paga extra | «Estudios con presupuesto», «Pago extra con cabeza», «letra pequeña», «lista de tarifas» |

**Quedan señalados para una próxima fase:** las tasas de ejemplo son ficticias (Bs 50 por dólar, cuando la oficial está muy por encima, y 1 € = US$1 en España, que vuelve trivial la lección de conversión); hace falta un multiplicador de cifras por país. Las insignias de temporada se ganan una sola vez: el mismo mes del año siguiente muestra el avance, pero no otorga otra. Cada mes tiene 4 preguntas de temporada, así que las rondas de un mismo mes repiten algunas.

### Quinta revisión (después de la fase 5)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| Ordenar los saldos se acertaba sin convertir: la cifra más grande en moneda local también era la mayor en dólares | Zogo y NGPF: el ejercicio debe fallar si se salta el paso que enseña | La billetera tiene US$30 y el efectivo US$20: en bolívares o pesos, la cifra del efectivo es mayor, pero vale menos |
| Salir a mitad de la lección o recargar la página la reiniciaba sin avisar | Duolingo conserva la lección o avisa antes de perderla | El avance se guarda en la pestaña y la lección sigue donde ibas |
| El día 1 terminaba con la meta a medias (1 de 2) | Duolingo y Mimo piden la meta antes de la primera lección | La meta se elige junto con el país; si falta una actividad, el cierre lleva al reto del día |
| El cierre solo decía «Vuelve mañana» | Duolingo pide la hora del recordatorio al terminar la primera lección | «Mañana, día 2 de tu racha: Carrito al límite» y el botón del recordatorio en el calendario |
| La invitación a instalar aparecía una vez, sin su mejor argumento, y no llegaba al iPad | Duolingo vuelve a ofrecerla en momentos de logro | «Instala Rubicon para no perder tu racha» (Safari puede borrar los datos de las páginas que no se usan), iPad reconocido, texto «Agregar a pantalla de inicio» y una segunda oferta en el inicio |
| Quien elegía «Internacional» veía otra vez el país sugerido al volver | — | El país se sugiere una sola vez |
| En «Ordena», un toque equivocado no se podía deshacer y el foco se perdía | Duolingo: la ficha se quita con otro toque y se califica con «Comprobar» | Otro toque quita el saldo; se califica con «Comprobar»; los botones no se deshabilitan |
| En el caso final, la correcta siempre era la del medio, y un distractor no correspondía a ningún error | Zogo evita pistas de posición | Distractores por olvidar el pago o contar dos veces el retiro; la correcta va al final |
| «No cambia el total» al retirar del cajero, aunque la tarjeta del mito habla de comisiones | NGPF | «… si el cajero no te cobra comisión», y el resumen menciona las comisiones |
| El término «transferencia entre cuentas propias» no describía el ejemplo del cajero | — | Mover dinero entre tus lugares no cambia cuánto tienes; si va de una cuenta tuya a otra, es una transferencia entre cuentas propias |
| Con «Internacional» o España (1 € = US$1), los textos hablaban de convertir monedas | — | Sin conversión que enseñar, los textos no la mencionan y no se muestra la tasa |
| «8 tarjetas» anunciadas y «N de 7» en el contador | — | 7 tarjetas en todos lados, con `aria-valuetext` en la barra |
| Zonas horarias antiguas que devuelven algunos navegadores (Rosario, Catamarca, Jujuy, Ensenada, Mexico/General…) | — | Reconocidas como Argentina y México |

**Quedan para una próxima fase:** el inicio de la primera visita todavía muestra el cofre, las misiones y el plan de la semana además de «Empieza aquí» (Duolingo y Brilliant abren directo en la lección); el caso final usa opciones en vez del teclado numérico que pedía la propuesta; el cierre sigue siendo una sola pantalla larga en vez de 2 o 3 pasos.

### Sexta revisión (después de la fase 6)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| El laboratorio de devaluación partía de Bs 12 por US$ y se escalaba como los módulos: COP 960, MX$ 4.80, 0,24 € por dólar; en el caso D04 la división mostrada no daba el resultado | Finimize ancla los ejemplos a una tasa verosímil | El laboratorio usa su propia escala: COP 4.800, MX$ 24, ARS 1.200, S/ 4.80, 1,20 €, y todas las cuentas son exactas |
| En México y Perú se mezclaban «MX$ 4.80», «US$110,00» y «1,20 × 1,10» | — | Dólares, porcentajes y decimales sueltos con los separadores del país |
| Importes ridículos en España, Perú y México cuando el caso no tiene dólares (acciones a 0,18 €, billetes de 4 €) | Propuesta, sección 4.2: cifras creíbles | Si una lección, caso o pregunta no menciona US$ ni una tasa, sus importes no bajan de la escala de Venezuela |
| Un promedio de Bs 10,33 se redondeaba en silencio (COP 826 en vez de 827) | — | Un importe que no se puede escribir exacto ahora es un error que detecta la prueba; la pregunta usa precios con promedio exacto (Bs 11) |
| Dos distractores perdían su sentido al cambiar de país («Bs 4.997», «US$180.000») | NGPF: cada distractor es un error concreto | «Bs 5.000» (olvidar la comisión) y «US$0,02» (dividir al revés), iguales en todos los países |
| «$9.600», «2,40 €» o «1,048.00» se rechazaban; el error mezclaba la decisión con la cifra | Brilliant y Duolingo aceptan la cifra como se ve | Se aceptan símbolo, espacios y miles del país; un mensaje por problema, con un ejemplo de formato |
| Teclado completo en el móvil, sin unidad junto al campo | Brilliant muestra la unidad pegada al campo | `inputMode` numérico, símbolo al lado del campo y botón ± para las cifras negativas |
| Al fallar el cálculo no se veía la cifra esperada | Zogo y Brilliant muestran ambas | «Escribiste COP 9.000 · Esperado COP 9.600» |
| «Conservar los pesos colombianos para el gasto en pesos colombianos» | — | El nombre largo va una vez por frase; después, «pesos» |
| Se quitó la lección de capital pero los casos usan la palabra; «el saldo paga 2 %»; «audífonos»; ingresos de apps sin impuestos | — | «Lo que recibes hoy es el capital…»; «genera un interés de 2 % mensual, sin impuestos ni otros cargos»; «auriculares inalámbricos»; «lo que aparta para impuestos o aportes» |
| Devaluación del euro de 20 % en un año | — | Nota de «escenario extremo» en el laboratorio para España |

**Quedan para una próxima fase:** las lecciones nuevas todavía son párrafos; Zogo y NGPF dibujan el estado de cuenta o el cronograma de cuotas y cierran con una proyección (cuántos meses tarda la deuda pagando el mínimo). En España la remesa va en sentido contrario (desde España se envía, no se recibe). La tasa ficticia del caso no aparece en una línea fija aparte del texto.

### Séptima revisión (después de la fase 7)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| La lección de remesas decía «14 de diciembre» con Bs 50, cuando el resto del módulo usa Bs 60 ese día | — | La simulación es del 7 de diciembre, con Bs 50; queda claro quién envía, quién recibe y de dónde sale la comisión |
| La proyección del pago mínimo no decía que el pago sigue fijo | NGPF | «si sigue pagando US$10 cada mes», los intereses en cifras y la advertencia de que el mínimo suele ser un % del saldo y tarda mucho más |
| «Te falta una actividad» aunque falten dos (meta de 3) | — | El número sale de la meta elegida |
| El botón fijo «Ver resultado» tapaba la corrección del caso final | Duolingo: la corrección queda visible junto a «Continuar» | Al calificar, la corrección se desplaza por encima del botón (prueba de posición incluida) |
| La cifra final salía a 19 px por un estilo más general | Finimize: la cifra ancla es grande | Selector propio: 1,9 rem (1,6 rem en la comparación lado a lado) |
| El módulo 14 era el título de la página en la primera visita | Duolingo y Brilliant abren con un solo llamado | «Tu día» es el h1 en la primera visita y el módulo 14 baja a sección, más pequeño. El catálogo se queda a la vista: en el modo aula los estudiantes entran por esos enlaces |
| El cierre pedía el recordatorio aunque faltara la meta de hoy | Duolingo lo pide con la meta cumplida | Si falta la meta, la segunda pantalla solo lleva al reto del día; el recordatorio llega al cerrar ese reto |
| Un solo intento en el caso final; el error típico local (sumar pesos y dólares) no tenía mensaje | Brilliant da una pista antes de la solución | Primer error: pista y otro intento. Mensajes para sumar sin convertir, dar el total en moneda local, olvidar el pago o contar dos veces el retiro. `aria-invalid` y `enterKeyHint` |
| La fila atenuada de la plataforma sin uso señalaba la respuesta | Zogo y NGPF | Sin tono especial; «sin usar desde hace 2 meses» |
| El cronograma repetía 4 meses iguales y no cabía en 320–360 px | NGPF | Dos columnas: «Cada mes, durante 4 meses». En la remesa, la tasa va en el encabezado de la fila («por US$») y las tablas con celdas largas usan la versión compacta |
| El estado de cuenta de Valeria repetía la escena | NGPF y Zogo: estado de cuenta para completar | «Saldo anterior · Intereses del mes (2 %) ? · Pago mínimo · Nuevo saldo ?», y en el cierre «26 meses» frente a «12 meses» |
| Las barras de Inés vivían dentro de la celda y el gasto tenía el mismo color | Brilliant | Barras a todo el ancho de la fila; el gasto necesario en otro color, como umbral |
| «US$1 = 1 €» en España y «Bs 50» en Internacional | — | Sin línea cuando la tasa es 1; en Internacional dice «bolívares de ejemplo»; espacios de no separación alrededor del «=» |
| La tabla se anunciaba dos veces y era una parada de foco aunque no desbordara; botones de 25–41 px; «Pedir una pista» y «Ver ejemplo guiado» parecían texto; acertar no decía «¡Bien!» | — | `aria-labelledby` al título de la tabla y foco solo si hay que desplazarla; 44 px mínimos; botones con borde; «✓ ¡Bien!» antes del ejemplo resuelto |
| Encabezados que no correspondían a todas las filas; «US$210 es el colchón» sin decir que lo apartó; «de afuera»; «unos US$8» | — | Encabezados «Concepto»/«Monto»; «Si aparta lo que pase de la base…»; «recibir dinero del exterior»; «es decir, US$8» |

**Quedan para una próxima fase:** en varias lecciones la opción correcta sigue siendo la más larga o la única con cifras (Zogo iguala la forma de las opciones). Las tablas no tienen todavía una versión interactiva para completar con el teclado (Brilliant).

### Octava revisión (después de la fase 8)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| Dos distractores reescritos se podían defender como correctos: «no lleva el logotipo conocido» (una señal real de alerta) y «US$20 durante los doce meses», que da justo US$240 | — | «Trae el logotipo conocido, igual que los oficiales» y «US$25 de mayo a diciembre» (US$200, no alcanza) |
| Palabras absolutas («siempre») solo en los distractores; dos preguntas donde los dos distractores empiezan igual («Sí…/Sí…», «Basta con…») | Zogo y NGPF evitan pistas de forma | Sin «siempre»; los distractores varían el comienzo y uno dice «No» con una razón falsa |
| El panel juzgaba («Volviste: No») y mostraba metas del grupo («8 de cada 10») a una persona | Duolingo y Zogo solo muestran el avance propio y celebran | Solo lo propio, en positivo: «Sí ✓», «Esa vez no», «Tu mejor racha: 3 días · la próxima medalla, a los 7». Las metas del grupo quedan en `docs/piloto.md` |
| Las filas no se podían deduplicar si alguien enviaba dos veces | Duolingo for Schools y NGPF usan un tablero con servidor | Código anónimo al azar en cada fila; el resumen se queda con la más reciente |
| «3 de 10 preguntas» parecía una nota | — | «Llevas 3 preguntas · se calcula a partir de 10, en retos y diagnósticos» |
| Se podía exportar una fila vacía | — | Sin actividad, el panel dice «Aún no hay datos que enviar» |
| El panel quedaba al final de una página de 8 pantallas | — | Enlace directo `/#yo/piloto`, que abre el panel y lo muestra |
| El botón «Comprobar la tabla» salía sin estilo | — | Mismo botón que el resto |
| Al comprobar con la tabla vacía aparecía la fórmula completa | Brilliant: corrige un paso a la vez y la pista llega después de un intento | Se corrige solo lo escrito: «✓ Intereses del mes: correcto. Ahora completa «Nuevo saldo»»; la pista solo aparece si la cifra está mal, con la casilla marcada (`aria-invalid`) |
| «Ver ejemplo guiado» ponía ✓ en cifras que no se escribieron | — | Las cifras reveladas dicen «(resuelto)», sin ✓ |
| La flecha del panel se leía en voz alta y los botones medían 43 px | WCAG 2.5.8 | Flecha decorativa con texto alternativo vacío; botones de 44 px |
| Quedaba pendiente: la pregunta de Valeria se responde restando las cifras de la tabla | Brilliant: la pregunta final amplía el paso anterior | Se deja así a propósito (la tabla es un andamio opcional); otra pregunta que amplíe el paso queda para la fase de contenido |

### Novena revisión (después de la fase 9)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| Las filas pegadas desde WhatsApp traen la fecha y el nombre delante, y una hoja de cálculo las guarda entre comillas o con punto y coma: el resumen las perdía | — | Se lee la fila aunque venga con prefijo, comillas, BOM, `;` o tabulador; una fila con el reto en 0 no rompe el promedio |
| Al cambiar de clase, el resultado del reto de la clase anterior aparecía como si fuera de la nueva | — | El resultado guarda el código de la clase; en otra clase el reto queda pendiente, y al volver se recupera sin dar otro primer intento |
| El docente podía unirse a su propia clase y su prueba contaba como la de un estudiante | Duolingo for Schools separa la cuenta docente | «Esta es tu clase» en vez de unirse; la prueba del docente dice «no cuenta para la clase» |
| Para enviar el resultado había que ir a «Yo», abrir el panel y copiar | Duolingo for Schools y Kahoot: el resultado llega solo al docente | «💬 Enviar mi resultado a mi docente» al terminar el reto: WhatsApp con el resultado y la fila lista para pegar |
| El reto de clase se perdía entre las tarjetas de «Tu día» | Kahoot y Quizizz: la tarea de clase va primero | Tarjeta fija en «Tu día» (destacada mientras está pendiente, «✓ 4/5 esta semana» al terminar) y acceso desde «Yo → Mi clase» |
| Al cerrar el reto no se veía si contaba ni cuánto quedaba | Duolingo: el cierre dice qué se logró | «¡Reto de la clase listo!», «acertaste 4 de 5 en tu primer intento» y los días que faltan hasta el domingo |
| Lo pegado en el resumen se perdía al recargar | — | Las filas quedan guardadas en el teléfono del docente, con «Borrar filas» |
| Tras unirse, crear o salir, el foco quedaba en un botón que ya no existía; el enlace dejaba `?aula=` en la dirección | WCAG 2.4.3 | El foco va al título nuevo y la dirección se limpia al unirse |
| El texto de privacidad no decía qué ve el docente | NGPF y Zogo explican qué se comparte | «…verá tus números (días de juego, aciertos, tu resultado del reto), no tus respuestas» |
| El script aceptaba cualquier `--aula` y no veía archivos `.CSV` | — | El código se normaliza (`7k3q` → `AULA-7K3Q`) y uno inválido da error; `.csv` en mayúsculas o minúsculas |
| Queda pendiente: código QR del enlace, número de estudiantes esperados y una vista en tarjetas del resumen para pantallas de 320 px | Kahoot muestra un QR; Duolingo for Schools, la lista de la clase | Sin servidor no hay lista de la clase; el QR y la vista en tarjetas quedan para la fase 10 |

### Décima revisión (después de la fase 10)

| Lo que señalaron | Comparado con | Qué se hizo |
|---|---|---|
| Una dirección mal formada (`//`) tiraba el servidor | — | Responde 400 y el servidor sigue; cualquier error inesperado responde 500 sin cortar el proceso (prueba con un socket crudo) |
| La liga sumaba actividades, no XP: una lección de 40 XP valía lo mismo que una pregunta suelta | Duolingo: la liga es por XP | La app guarda la XP de cada día (`xpDay`) y eso es lo que se envía |
| Con un código de 5 letras y sin aceptar, cualquiera podía agregar a un menor y ver si jugó hoy | Duolingo y Kahoot: amistad con aceptación, menores protegidos | **Solicitud y aceptación**, «Rechazar» y «Bloquear» silenciosos, código de 8 caracteres que se puede cambiar, 10 códigos fallidos y 20 solicitudes por día |
| Un aula detrás de un mismo router chocaba con el límite por dirección | — | Límite por perfil; 60 perfiles nuevos por hora por dirección; IPv6 por /64; `TRUST_PROXY` para hostings con proxy |
| Suben 3 aunque el grupo tenga 4 personas; quien se saltaba una semana no subía; los días que llegaban tarde cambiaban el resultado | Duolingo: zonas proporcionales y resultado cerrado | Sube 1 de cada 3 (hasta 3); el resultado se guarda al cerrar la semana y se aplica aunque se salten semanas |
| Un 401 de la red del colegio borraba la sesión | — | Solo `sesion_invalida` (perfil borrado) la borra, con un aviso |
| Rasgos como «Generoso» no sirven para todas | — | Rasgos que no cambian con el género: Constante, Valiente, Sagaz, Tenaz… |
| Animar a quien ya jugó; un aviso por cada ánimo | Duolingo: «nudge» solo a quien falta | 409 «Ya jugó hoy»; como mucho un aviso de ánimo por día |
| Los perfiles abandonados quedaban para siempre; el texto de privacidad no decía qué ve quién | — | Perfil sin uso en 6 meses se borra; «En la liga, los demás ven tu apodo, tu país y tu XP… Solo quienes aceptes como amigos ven además tu racha»; aviso para menores |
| Los errores salían arriba de la pantalla, fuera de la vista | Duolingo: aviso flotante | Aviso fijo abajo, con «Cerrar el aviso» |
| La liga no decía cuánto faltaba para subir ni cuándo cierra | Duolingo: «te faltan N XP», cuenta regresiva | «te faltan N XP para subir», «Cierra el domingo a medianoche», «quedan N días», regla de empate |
| No se celebraba el ascenso | Duolingo: pantalla de ascenso | «¡Subiste a Plata! 🎉» en «Tu día» y en la comunidad, con su insignia |
| «Quitar» y «Bloquear» al lado de «Animar»; la lista de amigos sin orden | Duolingo: acción principal visible, lo demás en un menú | «🔥 Animar» como botón principal, lo demás en «Más opciones»; primero quien no jugó hoy, se ven 5 y «Ver los N amigos» |
| Los ánimos de los amigos no se veían en «Tu día» | Duolingo: «X te animó» en el inicio | «Ana te animó hoy» en la tarjeta de la liga |
| El tamaño de los enlaces, las flechas ▲ sin texto alternativo y la fila propia sin marcar | WCAG 2.5.8 y 1.1.1 | Enlaces de 44 px, ▲ con texto vacío para el lector, `aria-current` en la fila propia |
| Queda pendiente: cargar la comunidad solo cuando se abre, cola de acciones sin conexión, distinguir apodos repetidos en un grupo, cuenta regresiva en horas el domingo, y el QR y la vista en tarjetas del aula (fase 9) | Duolingo | El nombre de quien invita no se muestra a propósito: sería una forma de averiguar el apodo de cualquier código sin entrar |

<!-- RESULTADOS -->

## Pruebas internas (diciembre de 2026)

Hubo tres probadores automáticos:
- una estudiante de 14 años con un emprendedor colombiano (recorrido completo en 320, 360 y 390 px y en horizontal, con días simulados);
- una auditoría técnica y de accesibilidad (axe, teclado, estado dañado y red lenta);
- pruebas de carga y abuso del servidor (3000 y 20 000 jugadores, SSRF, enumeración de códigos, relojes falsos, `kill -9`).

| Hallazgo | Gravedad | Qué se hizo | Prueba que lo cuida |
| --- | --- | --- | --- |
| La liga se congelaba cuando alguien del grupo ya estaba en lunes; la XP del domingo de Venezuela no contaba | Alta | La semana cierra a la misma hora para todos: lunes 06:00 UTC (domingo 02:00 en Caracas) | `servidor.test.ts`: «la semana cierra a la misma hora para todos» |
| «Descansar N días» después de jugar hoy cubría un día menos y la racha se rompía | Alta | El descanso empieza mañana si hoy ya jugaste y se muestra «Descansas hasta el…» | `juego.test.ts` |
| Recargar la primera lección volvía a sumar el acierto («7/5 correctas») | Alta | La tarjeta respondida se guarda y se restaura respondida | `juego.spec.ts` |
| Un estado guardado dañado dejaba la pantalla en blanco | Alta | Validación campo por campo, más una pantalla de rescate con «Guardar una copia y empezar de nuevo» | `estado.test.ts` |
| Una versión futura del guardado se sobrescribía | Alta | No se sobrescribe y se avisa que el guardado falló | `estado.test.ts` |
| El guardado podía fallar sin aviso | Alta | Aviso «Tu navegador bloqueó el guardado» | `validacion-beta.spec.ts` |
| El servidor no comprimía (16 s de carga con red mala) | Alta | brotli o gzip con caché en memoria y `Vary: Accept-Encoding` | `servidor.test.ts` |
| La corrección de las rondas quedaba bajo el botón fijo «Siguiente» | Media | Se desplaza a la vista y se anuncia en una región fija para lectores de pantalla | `juego.spec.ts` |
| El botón «Volver a cargar» lo bloqueaba la CSP | Media | `recargar.js` externo | `validacion-beta.spec.ts` |
| El primer intento del reto de clase o del día se podía rehacer saliendo a mitad | Media | Cada respuesta se guarda hasta terminar la ronda | `juego.spec.ts`: «salir del reto del día…» |
| Botones de la cabecera de 20 px de alto | Media | Mínimo 44 px en la cabecera y en «Tengo»/«Debo» | revisión visual |
| El país solo se sugería en «Empieza aquí» | Media | Un teléfono nuevo toma el país de su zona horaria, entre por donde entre | revisión manual |
| La actualización llegaba recién en la tercera apertura | Media | Aviso «Hay una versión nueva · Actualizar» | revisión manual |
| Contraste 3,4:1 en los días de la semana | Media | Texto en `#56635f` (más de 4,5:1) | axe |
| Textos: «1 días», «quedan 1 día», «financiación», clase «AULA-X · AULA-X», título del módulo 08, «Ordenado» repetido, insignia del mes, cofre fallido que celebraba | Baja | Corregidos | `juego.spec.ts` |
| Barra de nivel sin rol, aviso de recompensa que ocultaba su contenido y duraba 3,2 s, mismo título en todas las pantallas, 401 al salir de la comunidad | Baja | `role="progressbar"`, el aviso dura 5 s y se lee completo, título por pantalla, sin pedidos sin perfil | revisión manual |

| Un servicio de avisos que no responde dejaba colgados todos los avisos y la limpieza | Bloqueante | Tiempo máximo por envío, 20 envíos a la vez y la limpieza antes de los envíos | `servidor.test.ts`: «un servicio de avisos colgado…» |
| SSRF: el servidor enviaba avisos a cualquier URL https | Alta | Solo hosts de servicios de los navegadores, puerto 443 y sin credenciales | `servidor.test.ts`: «los avisos solo van a servicios…» |
| La IP se falsificaba con `X-Forwarded-For` o `Fly-Client-IP` | Alta | Se usa la que agrega el proxy al final; `Fly-Client-IP` solo en Fly | `servidor.test.ts`: «detrás del proxy…» |
| El tope de códigos fallidos se saltaba con animar, aceptar o bloquear | Alta | Misma respuesta exista o no el código, y el contador no se vacía de golpe | `servidor.test.ts`: «animar, aceptar y bloquear…» |
| Una liga cerrada se reabría; un grupo podía pasar de 15 | Media | No se coloca a nadie en una semana cerrada, lo cerrado no se reescribe y los nombres de grupo no se repiten | `servidor.test.ts`: «una semana cerrada…» |
| Bandeja de solicitudes sin tope; el código nuevo le aparecía a quien ya había pedido | Media | Tope de 30 y cambiar el código borra las pendientes | `servidor.test.ts`: «cambiar el código…» |
| Purga lenta, dos procesos con 41 % de errores, conexiones lentas de 5 min | Media | Índices, `busy_timeout`, transacciones inmediatas y tiempos máximos de conexión | carga medida del probador |
| El aviso de las 23:00 se cortaba a medianoche | Baja | La ventana de 3 horas sigue el día siguiente | `servidor.test.ts` |

**Pendientes (decisiones de diseño o trabajo mayor):**
- Monedas mezcladas según el país (módulos 02, 07, 13 y 20 solo en US$) y tasas distintas entre el laboratorio y el resto.
- Un emprendimiento de comida o puesto callejero.
- Unificar los dos recordatorios (calendario y aviso push).
- Que los aciertos de la primera lección cuenten para la misión del día.
- Contar la primera lección en «Mi progreso».
- Si «Planes» debe verse en la versión para estudiantes.
- Elementos fijos que tapan contenido en horizontal.
- Dividir el paquete de JavaScript (639 KB, ~326 KB se pueden cargar después).
- Emojis dentro de las etiquetas de botones.
- Confirmar con Ample que su proxy agrega la IP real al final de `X-Forwarded-For`.
- Avisos con la zona IANA (hoy el cambio de hora corre el aviso una hora hasta que la persona abre la app).
- Que un bloqueado no note el bloqueo (hoy su solicitud desaparece de «pendientes»).
- Copias de seguridad fuera del mismo disco.

## Niveles, test de ubicación y «Mi ruta» (diciembre de 2026)

Motivo: en la prueba del dueño, la app no decía a nadie en qué nivel estaba y el inicio tenía unas 28 acciones (el módulo 14 hacía de portada). Tres agentes revisaron el recorrido de una persona nueva, la competencia (Duolingo, Khan Academy, Brilliant, Busuu, Zogo, Greenlight) y la arquitectura. Ninguna app de finanzas ubica por nivel: aquí es una diferencia.

- **5 niveles** como capa nueva (`src/curriculum/levels.ts`), sin cambiar números, rutas ni claves de los 24 módulos:
  1. Mi dinero hoy (1, 2, 3, 6) · 2. Ahorro sin sustos (7, 8, 10, 11, 12) · 3. Lo que cuesta el dinero (9, 4, 14, 5) · 4. Invertir con criterio (13, 15, 16, 17, 18, 19) · 5. Decido con datos (20 a 24).
  El orden corrige dos saltos: el interés (9) va antes que las deudas (4) y el antifraude (6) sube al nivel 1. Cada nivel tiene al menos un módulo publicado.
- **Test de ubicación** (`#ubicacion`, `src/curriculum/placement.ts`): 4 preguntas por nivel, de abajo hacia arriba; pasa con 3 aciertos (sin hacer la cuarta) y se corta con 2 fallos. «No lo sé» siempre al final y cuenta como fallo. Sin corrección pregunta a pregunta. Entre 2 y 15 preguntas.
  Guarda solo `rubicon:ubicacion:v1` (`{version, date, level, skipped, byLevel, start}`). **Nunca** escribe marcas de lección, diagnóstico ni dominio, y no cuenta en las métricas del piloto; da una sola actividad (5 XP) para encender la racha.
- **Inicio**: primera visita con dos caminos («Empieza aquí» desde cero o «Ya sé algo: test de ubicación»). Después, un bloque «Tú estás aquí» con el nivel, su barra y un solo «Continuar mi ruta»; el reto del día, el repaso, la clase y la comunidad debajo; misiones, semana, cofre y emprendimiento en «Más de hoy».
- **Mi ruta** (`#ruta`) reemplaza a «Progreso» en el menú: los 5 niveles plegables, el actual abierto, estados por módulo («¡Lo lograste!», «N de 3 lecciones», «Saltado por test», «Próximamente»), prácticas por nivel y enlaces a «Módulos por pilar» (`#pensum`) y «Detalle de mi progreso» (`#progreso`), que siguen existiendo.
- El **módulo 14** salió de la portada a `#aprende-comisiones` (misma clave `rubicon:comisiones:v1:`).
- El nivel de puntos pasa a llamarse **rango** («Rango 1: Curioso»), para no confundirlo con el nivel del temario.
- El reto del día alcanza hasta el nivel ubicado (`reachOf`), sin cambiar el formato de los duelos.

**Segundo juego de preguntas.** El test tiene dos juegos equivalentes de 20 preguntas: los mismos módulos, en el mismo orden y con dificultad parecida, pero con otros casos y otras cifras. La primera vez toca el primero; cada vez que se repite, se alterna, también después de recargar o en otro día. Así nadie se ubica solo por recordar las respuestas. El resultado guarda qué juego se usó (`set`); los resultados guardados antes cuentan como el primero. Los textos de la pantalla avisan que al repetir salen otras preguntas. Pruebas: `tests/niveles.test.ts` (ambos juegos, alternancia) y `tests/juego.spec.ts` («al repetir el test de ubicación salen otras preguntas»).

**Prueba para saltar un nivel.** En Aprender, dentro del nivel actual, aparece «¿Ya dominas este nivel? Haz la prueba y salta al Nivel N+1» (pantalla `#saltar-nivel`). Son las 4 preguntas de ese nivel del test, con la misma regla: 3 aciertos pasan y 2 fallos cierran la prueba. Si aprueba, la ubicación sube un nivel y el nivel queda como «saltado por test», sin perder lo que ya tenía. Si no, sigue donde estaba, sin perder nada, y se le sugiere el primer módulo que falló; puede intentarlo de nuevo con el otro juego de preguntas. Como el test, no marca lecciones ni logros de módulo. En el Nivel 5 no aparece, porque no hay un nivel siguiente. Pruebas: `tests/niveles.test.ts` y `tests/juego.spec.ts` («desde Aprender se puede saltar el nivel actual…»).

**Ubicación en el CSV del piloto.** La fila exportada suma la columna `ubicacion_nivel` (formato 3) y el resumen del grupo, en la app y en `scripts/piloto-resumen.mjs`, cuenta cuántas personas quedaron en cada nivel. Ver `docs/piloto.md`.

**El docente elige cómo empieza la clase.** Al crear la clase (y después, en «Invita a tu clase») el docente elige entre «Todos juntos desde el Nivel 1» (opción marcada al inicio) y «Cada quien en su nivel, con el test de ubicación». La opción viaja en el enlace para unirse (`inicio=junta` o `inicio=test`), sin servidor; los enlaces anteriores no indican nada y la app se comporta como antes.

- **Por test:** al unirse, el estudiante ve «Tu docente pidió que empieces con el test de ubicación» con el botón para hacerlo, y en su primer inicio el test va primero.
- **Todos juntos:** no se ofrece el test ni la prueba para saltar niveles en el inicio ni en Aprender. Si la persona ya se había ubicado más arriba, se le ofrece «Empezar desde el Nivel 1 con mi clase»; nada se borra sin que lo toque.
- Si el docente cambia la opción, la app le pide compartir el enlace de nuevo; quien ya estaba en la clase toma la opción nueva al abrirlo.

Pruebas: `tests/aula.test.ts` (enlace y opción) y `tests/modo-aula.spec.ts` (por test, y todos juntos con alguien ya ubicado).
