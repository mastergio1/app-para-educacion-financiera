# Auditoría externa de Rubicon Educación

**Commit revisado:** `732a0eb436cc7665dc2d429bcb1dcde154748d8f` (cabeza del PR #17, abierto y sin fusionar, apilado sobre `feat/catalogo-planes`; `main` sigue vacía).
**Fecha:** 8 de diciembre de 2026.
**Método:** lectura del código, ejecución de las pruebas del repositorio, recorridos propios con Playwright sobre las dos compilaciones, comprobación de los cálculos con las funciones reales y contraste de cifras con fuentes primarias. Cuando una afirmación se apoya solo en la documentación del proyecto, se indica con **[solo documentación]**.

---

## Dictamen

**Los cálculos son correctos, pero la evaluación de la competencia no es todavía fiable.**

- **Listo para:** un piloto de **usabilidad y comprensión** con facilitador, sobre los ocho módulos de la distribución habitual. No encontré ningún cálculo que enseñe algo incorrecto. Los seis casos de control coinciden con las funciones de la app. Las cifras de MercadoLibre, de la Fed y del BLS coinciden con sus fuentes.
- **No listo para:** un piloto que use «Competencia lograda» como evidencia de que el alumno sabe decidir y justificar. Hoy la app concede ese logro:
  1. a quien copia una respuesta que la propia app le acaba de revelar (H1, comprobado en navegador);
  2. sin pedir el fundamento en cinco de los ocho módulos de la beta, porque esa pregunta solo existe en la compilación editorial (H2).

**Condiciones para pasar a un piloto que mida competencia:**
1. Corregir H1 y H2.
2. Corregir el rechazo de importes con separador de miles (H4).
3. Prever cómo borrar los datos entre participantes (H6).
4. Desplegar desde un commit fijo.
5. Hacer una prueba previa en dos o tres teléfonos físicos de gama baja.

Mientras tanto, el facilitador debe puntuar **D/F/C en el primer intento** con su propia ficha, como ya propone `docs/piloto-razonamiento.md`, y no fiarse del indicador de la app.

---

## Hallazgos

Prioridades:
- **Alta:** invalida la medición o puede enseñar algo incorrecto.
- **Media:** conviene corregirla antes del piloto.
- **Baja:** mejora o riesgo acotado.

### H1 · Alta · La competencia se concede tras revelar la solución y reciclar el mismo caso

- **Archivos:**
  - `src/main.tsx:873` revela la solución y `src/main.tsx:884` pasa a `openCase(variant + 1)`, que es circular sobre las 4 variantes de `src/content.ts:110-115`.
  - `src/ReasoningPractice.tsx:384` muestra la explicación y `:395` repite el ciclo `(caseIndex + 1) % 2`.
  - `src/MarketScenarios.tsx:464-465` (tasas y cambio, 3 casos), `src/RadarLab.tsx:259` (3 casos) y `src/curriculum/CourseRunner.tsx:182-183` (2 variantes por módulo en revisión).
- **Recorrido reproducido** (distribución habitual, Chromium):
  1. `#progreso` → «Practicar el reto».
  2. Responder «999» cuatro veces. Cada fallo muestra «El rendimiento bruto es US$1,00… el resultado neto es −US$0,50…» del caso en curso.
  3. Tras «Probar otro caso» cuatro veces, vuelve «CASO 01».
  4. Escribir la cifra que la app reveló (−0,75).
- **Observado:** «Competencia lograda», y Progreso la registra. En Repreguntas basta con fallar los dos casos, leer ambas explicaciones y volver al primero.
- **Esperado:** acreditar solo con un caso cuya solución el alumno no haya visto en la sesión, o al menos distinguir «resuelto al primer intento» de «resuelto tras ver la solución».
- **Impacto en el alumno:** confunde «recordar la respuesta» con «saber calcular». Para el proyecto, infla la tasa de competencia, que es justo la medida del piloto.
- **Corrección propuesta:**
  - Generar variantes paramétricas (capital, tasa y comisión con el mismo dominio validado por `netCents`) o ampliar el banco de casos.
  - Marcar como «vistos» los casos con solución revelada y no acreditar con ellos.
  - Guardar el primer intento y el número de intentos junto al logro.

### H2 · Alta · En la beta habitual no se pide el fundamento en cinco retos

- **Archivo:** `src/curriculum/CaseEvidence.tsx:104`, `const enabled = reviewMode && assessed;`. `reviewMode` solo es verdadero en desarrollo o en la compilación editorial (`src/curriculum/Curriculum.tsx:7-8`).
- **Módulos afectados:** comisiones (`main.tsx:252`), saldos (`LedgerModule.tsx:272`), compromisos (`CommitmentsModule.tsx:220`), meta (`SavingsModule.tsx:268`), imprevistos (`ReserveModule.tsx:224`) y la segunda voz de noticias (`NewsModule.tsx:194`).
- **Observado:** en el reto de comisiones de la distribución habitual hay 0 `fieldset`; solo se pide la cifra. La prueba `pensum.spec.ts:201` («una cifra acertada y un fundamento equivocado tienen resultados distintos») se ejecuta contra la compilación editorial, no contra la que verán los alumnos.
- **Esperado:** según el objetivo pedagógico, decidir, señalar el dato y explicar qué cambiaría. Decisión, Instrumentos y Noticias sí emparejan acción y razón en la beta. Estos cinco no.
- **Impacto:** se puede lograr la competencia en saldos o comisiones con una cifra correcta obtenida por un razonamiento equivocado, o tanteando.
- **Corrección propuesta:** activar `useCaseEvidence` también en producción para esos módulos, con la rúbrica revisada según H3, o rotularlos como «cálculo logrado» y no como competencia. Añadir una prueba e2e del mismo caso sobre el puerto 4173.

### H3 · Media · La respuesta correcta suele ser la opción más larga

- **Evidencia:** script propio sobre `src/curriculum/courses.ts`. En las 96 preguntas de los 32 casos en revisión, la correcta es estrictamente la más larga en **67** (70 %). Por campo: decisión 18/32, **fundamento 28/32 (88 %)** y cambio 21/32. Con tres opciones, el azar daría un 33 %.
- **Ejemplos de distractores que se descartan sin razonar:**
  - «Confundir el saldo final con la ganancia» (`CaseEvidence.tsx:48`);
  - «Los cambios no tienen comisión», que contradice el enunciado (`ahorra.ts`, caso del repuesto).
- **Ejemplo de opción que revela el resultado:** «Ganaste US$2,40 y pagaste US$3,00» (`reasoning.ts:78`) aparece antes de que el alumno calcule.
- **Impacto:** una persona puede aprobar el fundamento por la forma de las opciones, sin entender el contenido.
- **Corrección propuesta:**
  - Igualar la longitud y la especificidad de las opciones.
  - Usar distractores que representen errores reales: restar el porcentaje a la comisión, olvidar que el día de liberación cuenta, usar la cotización de otra fecha.
  - Añadir una prueba unitaria que alerte si la correcta es la más larga en más de un tercio de los casos.
  - En el piloto, registrar si el fundamento se dijo en voz alta antes de verlo entre opciones (el protocolo ya lo prevé).

### H4 · Media · La app muestra importes con punto de miles, pero los rechaza con un mensaje engañoso

- **Archivos:** `src/fees.ts:24` (la expresión regular admite un solo separador y como máximo 2 decimales); `src/fees.ts:41` (`bs()` muestra «Bs 1.050,00»); mensaje de `src/LedgerModule.tsx:404`: «Introduce los dos saldos con un máximo de dos decimales».
- **Entrada:** reto de saldos, caso 3. El saldo bancario correcto es Bs 1.050,00 (calculado con `closingBalances`).
  - `parseCents("1.050")` y `parseCents("1.050,00")` devuelven `null`;
  - solo `1050` o `1050,00` funcionan.
  - En imprevistos, los precios correctos son Bs 1.050 y Bs 1.320. Allí el mensaje sí advierte «sin separadores de miles».
- **Observado:** una respuesta correcta, escrita en el mismo formato que usa la app, se califica como formato inválido, con una explicación que habla de decimales.
- **Esperado:** aceptar «1.050» y «1.050,00» (formato es-VE), o al menos explicar el formato antes de enviar.
- **Impacto:** frustra justo a quien escribe como en su banco, y afecta más a quien tiene menos experiencia con los números.
- **Corrección propuesta:** aceptar en `parseCents` los grupos de miles válidos (`^\d{1,3}(\.\d{3})+(,\d{1,2})?$`) y unificar el texto de ayuda en todos los campos. Hoy no hay interpretaciones silenciosas erróneas: «1,200» también se rechaza. Hay que conservar esa propiedad.

### H5 · Media · La portada promete El Pulso, pero en la beta habitual está vacío

- **Archivos:** `src/pulseApproved.ts:4` (`approvedIssues = []`) y la invitación en `src/main.tsx:569`.
- **Observado en `#el-pulso` (habitual):** «Todavía no hay ediciones aprobadas». Las cinco ediciones, incluida MercadoLibre, son borradores con `approval: null` y solo aparecen en la compilación editorial.
- **Impacto:** el alumno sigue un enlace destacado y encuentra una página vacía. El objetivo de leer datos reales con su fuente no está disponible en el piloto.
- **Corrección propuesta:** aprobar al menos una edición, con su revisor y su fecha, antes del piloto, u ocultar la invitación mientras `pulseCatalog` esté vacío.

### H6 · Media · No se pueden borrar los datos desde la app

- **Datos que guarda la app (solo en `localStorage`, sin ninguna solicitud a otros dominios):**
  - hitos `rubicon:*:v1:*` con valor `1`;
  - diagnósticos `right`/`wrong`;
  - la simulación de ahorro `rubicon:ahorro:v1:simulacion` (meta, ahorrado, semanas, margen y aporte), que un alumno puede llenar con sus cifras reales.
- **Observado:** no hay ningún `removeItem` ni opción de reinicio en `src/`. La guía del piloto exige un perfil limpio por participante en teléfonos compartidos.
- **Impacto:** un participante puede heredar el progreso o los montos de otro, y el diagnóstico guarda solo la primera respuesta, que sería la de otra persona.
- **Corrección propuesta:** añadir «Borrar mi progreso en este dispositivo» en Progreso (eliminar las claves `rubicon:` y avisar a las otras pestañas), o exigir en el protocolo el borrado de los datos del sitio entre sesiones.

### H7 · Baja-Media · La instalación del service worker puede guardar un `index.html` viejo

- **Archivo:** `scripts/offline.mjs:30`. `cache.addAll(assets)` descarga con el modo de caché por defecto. Si el servidor envía `Cache-Control` a `index.html` o al manifiesto, el service worker nuevo puede guardar el HTML anterior junto a los recursos nuevos, que tienen otro hash.
- **Impacto:** tras una actualización, la reapertura sin conexión podría cargar un HTML que apunta a un JS que ya no está en la caché. Se ve una pantalla «Cargando el aula…» sin red. El progreso no se pierde, porque vive en `localStorage` con claves estables.
- **Esperado:** cada caché contiene una sola versión coherente.
- **Corrección propuesta:** `cache.addAll(assets.map(u => new Request(u, { cache: "reload" })))` y servir `index.html` y `sw.js` con `no-cache`. Lo verifiqué en el código. No dispuse del servidor de producción para reproducirlo.

### H8 · Baja · El service worker responde con la app a cualquier navegación

- **Archivo:** `scripts/offline.mjs:39`. Todas las peticiones `navigate` reciben `index.html`.
- **Observado:** sin red, al abrir `/licenses/react.txt` se recibe el HTML de la app y no el aviso de licencia.
- **Corrección propuesta:** usar `index.html` como respaldo solo para la raíz o para rutas sin extensión.

### H9 · Baja · Las compilaciones habitual y editorial comparten caché y datos si están en el mismo dominio

- **Archivo:** `scripts/offline.mjs:33`. Al activarse, cada service worker borra todas las cachés `rubicon-aula-*` que no son la suya.
- **Impacto:** si ambas versiones se publican bajo el mismo dominio, cada visita a una deja a la otra sin caché sin conexión. Además, comparten `localStorage`.
- **Corrección propuesta:** usar un prefijo distinto por modo (`rubicon-aula-editorial-`) y publicar la versión editorial en otro dominio.

### H10 · Baja · Informe MercadoLibre: las cifras de 2023 están reexpresadas y no se explica por qué

- **Archivos:** `src/companyReport.ts:5-11` y `src/CompanyReport.tsx:200-204`.
- **Dato:** según XBRL de la SEC, el 10-K de 2025 presenta para 2023 ingresos de 15.107 y resultado operativo de 2.207 (margen 14,61 %). El 10-K original de 2023 informó 14.473 y 1.823 (margen 12,60 %).
- **Observado:** la app pide «usa los importes comparativos que presenta ese informe», lo cual es correcto. Pero si el alumno consulta el informe de 2023, obtiene 12,60, se le califica «por revisar» y la pista solo le sugiere repetir la división.
- **Corrección propuesta:** añadir una frase como «MercadoLibre reexpresó las cifras de 2023; usa la columna 2023 del 10-K de 2025». Si el alumno escribe 12,60, mostrar una pista específica, como ya se hace con el margen neto.

### H11 · Baja · Informe MercadoLibre: la pregunta de riesgo se responde copiando el texto anterior

- **Archivos:** `src/companyReport.ts:85-98` frente a `src/CompanyReport.tsx:430-438`.
- **Observado:** la opción correcta («morosidad por cohorte de créditos a igual antigüedad») repite casi literalmente el párrafo que el alumno acaba de leer.
- **Impacto:** se evalúa reconocimiento y no transferencia.
- **Corrección propuesta:** plantear un caso nuevo. Por ejemplo, dos años con la misma provisión total y cohortes de distinta antigüedad, y preguntar qué dato falta.

### H12 · Baja · La convención cambiaria está dentro de un desplegable

- **Archivo:** `src/MarketScenarios.tsx:331-337`. «Cuántos bolívares compran US$1» y la fórmula del retorno en dólares aparecen en un `<details>` cerrado. A la vista solo queda la etiqueta «Bs por US$1 al cierre» (línea 283).
- **Comprobado:** con 12→15 Bs y +10 % local, la app muestra −12,00 % en US$ y una baja del 20 % del bolívar. Es correcto.
- **Corrección propuesta:** mostrar una línea fija junto al resultado: «Cotización = Bs por cada US$1. Si sube, tu saldo en Bs vale menos dólares».

### H13 · Baja · Radar: el caso 100→80→88 no dice que el último saldo sigue por debajo del máximo

- **Archivo:** `src/RadarLab.tsx:214-228`. Muestra «Caída máxima · 20 %» y «Una recuperación posterior conserva ese registro».
- **Corrección propuesta:** añadir «El último cierre (US$88) sigue un 12 % por debajo del máximo de US$100».

### H14 · Baja · Borrador del BLS: falta advertir que la cifra es preliminar

- **Archivo:** `src/pulseDrafts.ts:25-31`. Los −6.000 puestos coinciden con la publicación del 4 de diciembre de 2026, pero el BLS los revisará el 8 de enero de 2027. En esa misma nota corrigió septiembre en −57.000 y octubre en −21.000.
- **Corrección propuesta:** rotular «estimación preliminar, sujeta a revisión».

### H15 · Baja · Proceso y reproducibilidad

- `main` está vacía. El código vive en PR apilados sin fusionar, y el piloto se desplegaría desde una rama.
- Los informes internos citan **axe-core**, que no está en `package.json` ni en las pruebas: esas comprobaciones no son reproducibles desde el repositorio **[solo documentación]**.
- `engines` exige Node 24. Playwright 1.65.2 espera el Chromium 1255.

---

## Exactitud financiera: comprobaciones realizadas

| Caso | Resultado de la app (funciones reales) | Estado |
| --- | --- | --- |
| US$15, +10 %, comisión de US$2 | `netCents(1500,1000,200)` = −50. Saldo de 1.450 céntimos | ✔ |
| 25/25/25/25, −40 % en un activo | HHI 0,25; cambio −1.000, cierre 9.000 céntimos | ✔ |
| 70/10/10/10, −40 % en el mayor | HHI 0,52; cierre 7.200 céntimos | ✔ |
| 100→80→88 | Caída máxima 0,20 (máximo en el índice 0, mínimo en el 1) | ✔ (ver H13) |
| +10 % local, 12→15 Bs/US$ | Retorno en US$ −1.200 pb; bolívar −2.000 pb; US$100→US$88 | ✔ (ver H12) |
| Margen operativo MELI | 12,6630 % (2024), 11,0788 % (2025), caída de 1,5842 pp. La app muestra 1,58 | ✔ |

- **Cifras del informe frente a XBRL de la SEC** (accesión 0001099590-26-000006): coinciden ingresos, ganancia bruta, resultado operativo y ganancia neta de 2023 a 2025; activos, pasivos y patrimonio de 2024 y 2025; provisión para incobrables de 2023 a 2025; y flujo operativo de 2024 y 2025. No verifiqué los fondos por pagar a clientes ni su variación.
- **El Pulso:**
  - Fed del 28 de octubre de 2026: mantuvo el rango de 3¾ a 4 %. ✔
  - BLS de noviembre de 2026: −6.000 puestos y 4,0 % de desempleo. ✔
  - No verifiqué externamente la cifra del Banco Mundial (US$156.000 millones y +7,7 %) ni la de la EIA (742.000 barriles diarios).
- **Unidades y redondeo:** todo se calcula con enteros (céntimos y puntos básicos). Los redondeos de medio céntimo se alejan de cero. El retorno cambiario se calcula sobre el valor sin redondear. `shockImpact` usa BigInt para evitar desbordes.
- **Datos que faltan:** `maximumDrawdown` devuelve `null` y la interfaz dice que la caída es desconocida. Ahorro con margen 0 lleva a «pausar».
- **Dos decisiones razonables:** Decisión acepta pausar o rechazar con su razón correspondiente. En imprevistos, «se libera al inicio del día» resuelve el caso del mismo día y queda explícito.
- **Casos en revisión:** los 32 montos están fijados como enteros (no hay riesgo de coma flotante en la comparación exacta). Comprobé a mano los dos casos de «Ahorrar en distintas monedas». El resto lo verifica `tests/pilares.test.ts`. No hice una revisión manual completa de los 16 módulos.

## Pruebas: qué repetí

| Comprobación | Resultado | Notas |
| --- | --- | --- |
| `npm ci` | OK, 0 vulnerabilidades | |
| `npm test` | **82/82** | En Node 22.23.5; no pude usar Node 24 |
| `npm run build` y `build:editorial` | OK | Paquete habitual de 415 kB de JS (126 kB comprimido), sin fragmentos diferidos |
| `npm run test:e2e -- --workers=2` | **78/78** en 44 s | Con `CHROMIUM_PATH` apuntando al Chromium 1243. El primer intento falló entero porque faltaba el 1255: es un problema del entorno, no de la app |
| Barrido propio a 320 px (21 rutas habituales y 26 editoriales) | 0 desbordamientos, 0 campos sin etiqueta, 0 botones o enlaces sin nombre, 0 errores de consola, **0 solicitudes a otros dominios** | Chromium con emulación móvil |
| Reapertura sin red tras la primera carga | `/`, Radar, Saldos y Planes abren sin conexión | Chromium; sin teléfono físico |
| Borradores en el paquete habitual | No aparecen el informe, el resumen de MELI, las 5 ediciones ni `CourseRunner`. Sí aparecen los títulos del catálogo y los textos de las preguntas de fundamento, que nunca se muestran | `grep` sobre `dist/` |

- **Qué cubren las pruebas e2e:** pantalla móvil de 390×844 en Chromium; leer no acredita; acreditar con otra variante; diagnóstico separado; conservación en otra pestaña; fallo temporal de guardado y recarga; reapertura sin red en varios módulos; informe ausente del paquete habitual; 320 px y teclado en algunas pantallas; recorridos editoriales del pensum.
- **Qué no cubren:**
  - la habitual con fundamento (H2);
  - el reciclaje de casos (H1);
  - el formato con miles (H4);
  - WebKit o Safari;
  - lectores de pantalla;
  - red lenta real;
  - actualización de versión del service worker.

## Licencias y procedencia

React, react-dom y scheduler tienen licencia MIT; DM Sans e IBM Plex Mono, OFL-1.1. Sus avisos están en `public/licenses/`. Fuentes y código se sirven desde el mismo origen. Las cifras de terceros están atribuidas con enlace. El repositorio no declara una licencia propia, lo que concuerda con «Rubicon conserva la propiedad del código».

---

## Qué funciona, y con qué evidencia

- **Cálculos financieros:** los seis casos de control coinciden ejecutando las funciones. Las cifras de MELI coinciden con XBRL de la SEC; Fed y BLS, con sus comunicados.
- **Separación entre leer y lograr la competencia, y diagnóstico independiente:** e2e `aula.spec`, `compromisos.spec`, `imprevistos.spec` y otras, repetidas 78/78.
- **Persistencia:** claves históricas `v1` conservadas, otra pestaña y fallo de guardado con reintento (e2e `validacion-beta.spec` y `aula.spec`).
- **Sin conexión tras la primera carga:** comprobado en Chromium.
- **Control editorial:** los borradores no llegan al paquete habitual (`grep` en `dist/` y e2e `informe.spec`). `canReadIssue` exige aprobación con fecha para el modo público.
- **Privacidad:** no hay solicitudes a otros dominios ni dependencias externas en ejecución; los datos se guardan solo en el dispositivo.
- **Pantalla estrecha y etiquetas:** barrido automático a 320 px sin incidencias.
- **Honestidad comercial:** Planes declara que Plus es una hipótesis sin cobro y que los 16 módulos son gratis y están en revisión.

## Qué corregir antes del piloto

1. **H1:** no acreditar con casos cuya solución ya se vio; guardar el primer intento.
2. **H2:** pedir el fundamento en la beta habitual (o no llamarlo competencia) y probarlo contra el puerto 4173.
3. **H4:** aceptar «1.050,00» y unificar el mensaje de formato.
4. **H6:** botón o protocolo para borrar los datos entre participantes.
5. **H5:** aprobar al menos una edición de El Pulso u ocultar la invitación.
6. **H3:** reequilibrar las opciones de los fundamentos, al menos en los ocho módulos de la beta.
7. Desplegar desde un commit fijado y hacer una prueba previa en 2 o 3 teléfonos Android de gama baja con red intermitente. H7 y H10 a H14 pueden ir en la misma tanda si hay tiempo.

## Qué solo se puede resolver con alumnos reales

- ¿Una persona de 18 a 30 años con poca experiencia con los números produce el fundamento por sí misma, o solo lo reconoce entre opciones?
- ¿Las repreguntas según el razonamiento ayudan a retomar el problema mejor que el recorrido lineal (comparación A/B del protocolo)?
- ¿Quien acierta un caso nuevo hoy lo resuelve **una semana después** con otro contexto?
- ¿Se entiende la convención Bs/US$ y la diferencia entre puntos porcentuales y porcentaje sin ayuda del facilitador?
- ¿Cuántas personas se bloquean por formato numérico, navegación o carga en teléfonos y redes reales?
- ¿El informe Plus aporta lo suficiente para justificar US$2,99 al mes? Esto es una decisión comercial y requiere aprobación editorial independiente.

## Áreas no revisadas o revisadas parcialmente

- Dispositivos físicos, TalkBack y VoiceOver, Safari o WebKit, y red 3G real: **no comprobados**.
- El Enjambre y los textos completos de los 16 módulos en revisión: solo muestreo y pruebas automáticas.
- Rúbricas internas de Banco, Instrumentos y Noticias: lectura parcial.
- Cifras del Banco Mundial y de la EIA, y fondos de clientes de MELI: no verificados externamente.
- Comportamiento del servidor de producción (cabeceras de caché, HTTPS): no disponible.
