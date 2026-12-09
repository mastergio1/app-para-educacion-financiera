# Rubicon para Mercosur Casa de Bolsa

**Propuesta de producto y plan de implementación**

Fecha: 9 de diciembre de 2026

Base: el código de Rubicon en el commit `732a0eb` y fuentes públicas consultadas ese día.

---

## 0. Antes de empezar: dos correcciones al informe anterior

1. **El cliente es Mercosur Casa de Bolsa, S.A., no el bloque Mercosur.** Es una casa de bolsa venezolana con sede en Caracas, miembro 32 de la Bolsa de Valores de Caracas (BVC) [1][2]. El informe anterior proponía vender país por país en el Cono Sur, y esa parte ya no aplica.
2. **Rubicon ya trabaja en dólares.** El informe anterior decía «solo en español, con bolívares», y eso era incorrecto:
   - En el código aparecen 911 menciones de importes en dólares (`US$`, `USD`, «dólar») y 33 de bolívares.
   - Los bolívares solo salen en los ejercicios de tipo de cambio: `ReserveModule`, `LedgerModule` y `MarketScenarios`.
   - Los cálculos usan centavos de dólar enteros y puntos básicos (`src/portfolio.ts`, `src/fees.ts`).

   El requisito de trabajar en dólares ya está resuelto en la base. Lo que falta es tratar bien la conversión a bolívares (sección 3).

---

## 1. Resumen

**Qué pidió Mercosur.** Una app educativa mejor que su plataforma, construida con tus herramientas: El Enjambre, el Radar de Carteras, El Pulso y el newsletter. Dirigida a venezolanos y en dólares.

**Qué propongo.** Convertir Rubicon en la escuela de inversión de Mercosur: una app de marca compartida que enseña a decidir antes de operar. La app no reemplaza la plataforma de operaciones de Mercosur, sino que lleva a ella a clientes mejor preparados.

**Por qué esto es «mejor que su plataforma».** Hoy Mercosur ofrece:

- una app para operar (comprar, vender, depositar por pago móvil y retirar) [3];
- un perfil de inversionista («ADN del Inversionista») [1];
- contenido en redes sociales y conversatorios en YouTube [4][5].

Esa educación es contenido suelto: no tiene una ruta, no verifica qué se aprendió y no mide resultados. Rubicon puede ofrecer las tres cosas, con evidencia que Mercosur pueda mostrar.

**Las cinco decisiones que sostienen la propuesta:**

| # | Decisión | Por qué, en una línea |
|---|---|---|
| 1 | Todo en dólares, con su equivalente en bolívares a la tasa BCV y con fecha cuando el flujo real ocurre en bolívares | El dólar es la unidad de cuenta y de ahorro, pero más del 80 % de los pagos se hacen en bolívares [9]. |
| 2 | Cuatro niveles de dificultad, con un diagnóstico que asigna el nivel de entrada | Un joven que nunca invirtió y un cliente activo no pueden recibir la misma lección. |
| 3 | Lecciones de 4 minutos con 8 a 10 interacciones, repaso espaciado y racha flexible | Hoy cada microlección tiene una sola pregunta. La práctica de recuperación y el repaso espaciado son las técnicas con más evidencia [17]. |
| 4 | Las cuatro herramientas conectadas en un ciclo semanal: El Pulso → El Enjambre → Radar → lección → newsletter | Hoy son piezas sueltas. Juntas forman un hábito con un motivo para volver cada semana. |
| 5 | La app no recomienda valores ni personaliza inversiones | En Venezuela, asesorar inversiones requiere autorización de SUNAVAL [14]. La app enseña; Mercosur, que está autorizada, opera. |

**Plazo.** 26 semanas hasta el lanzamiento, con un piloto medido en las semanas 19 a 24 (sección 8).

---

## 2. El cliente y su competencia

### 2.1 Mercosur Casa de Bolsa

| Dato | Fuente |
|---|---|
| Miembro 32 de la BVC. RIF J-30455414-1. Sede en la Torre JWM, El Rosal, Caracas. | [2][6] |
| Cumplió 27 años de operaciones en 2024. Su presidenta ejecutiva es María Emperatriz Salazar. | [3][7] |
| Se presenta como «la primera casa de bolsa digital de Venezuela» y aspira a ser «la casa de bolsa digital líder». | [1][8] |
| En junio de 2024 lanzó una app web para ver la cartera en tiempo real, comprar y vender sin esperar a un corredor, retirar fondos y abonar por pago móvil. | [3] |
| El 7 de abril de 2025 hizo la primera operación en tiempo real desde una app móvil conectada a la BVC. | [21] |
| Tiene atención por WhatsApp (dice responder en menos de 5 minutos), un cuestionario de perfil llamado «ADN del Inversionista» y un portal de clientes. | [1] |
| Tiene unos 65.000 seguidores en Instagram, además de TikTok y YouTube, con contenido como «¿Listo para comprar tu primera acción?». | [4][5] |
| Ha estructurado emisiones de empresas como Cargill (hoy Grupo Mi Mesa), Alimentos Mida y Woara. | [3] |

**Lo que su plataforma hace bien:** operar fácil y rápido desde el teléfono.

**Lo que no hace:**

- enseñar con una secuencia;
- comprobar que el cliente entiende lo que compra;
- crear un hábito;
- medir si su educación cambia decisiones.

El «ADN del Inversionista» clasifica al cliente (por ejemplo, «El Constructor · Crecimiento de capital 85 %») [1], pero no le enseña nada.

> **Límite:** el 9 de diciembre su sitio respondía con error 522, así que estos datos salen de fragmentos indexados, notas de prensa y redes sociales. **Necesito ver su plataforma por dentro** para confirmar qué entienden por «mejor» (sección 9).

### 2.2 Competencia directa en Venezuela

| Actor | Qué ofrece | Qué significa para Rubicon |
|---|---|---|
| **Per Capital** | Casa de bolsa con app en App Store: «invierte en tres pasos» [10] | Compite en operar, no en enseñar. |
| **Rendivalores** | Apertura de cuenta digital, sin montos mínimos, con asesoría [11] | Igual que Per Capital. |
| **Finve** | Datos de la BVC en bolívares, dólares y USDT, un anuario 2026, listas de favoritas y un asistente llamado «Finvecito» [12] | **El competidor más cercano en información.** Ya publica el IBC en dólares. Rubicon no debe competir en datos, sino en práctica y evaluación. |
| **Asobanca** | Iniciativas de educación financiera para jóvenes [13] | Posible aliado o aval. |

Ninguno combina una ruta por niveles, práctica con evaluación, simulación de cartera y una edición semanal que conecte la actualidad con la lección. Ese es el hueco que puede ocupar Rubicon.

---

## 3. Por qué en dólares, y cómo hacerlo bien

### 3.1 La evidencia

| Hecho | Dato | Fuente |
|---|---|---|
| Tasa BCV al 2 de enero de 2026 | 301,3709 Bs/USD | [15] |
| Tasa BCV al 2 de diciembre de 2026 | 932,0864 Bs/USD | [16] |
| Variación en 2026 | El dólar sube **209 %**; el bolívar pierde **67,7 %** de su valor en dólares | cálculo propio con [15][16] |
| Inflación (INPC) de noviembre de 2026 | 3,7 % mensual, la menor en 26 meses; **258,2 %** acumulada enero–noviembre; **306,8 %** interanual | BCV vía [16] |
| Índice Bursátil Caracas (IBC) en 2026 | **+322 %** en bolívares (al 4 de diciembre) frente a **+35,93 %** en dólares a tasa BCV (al 8 de diciembre) | [18][12] |
| Monto negociado en la BVC en 2026 | US$99 millones (74.292 millones de Bs) en 483.730 operaciones y 224 sesiones | [12] |
| Concentración del mercado | 52 de cada 100 dólares negociados fueron en acciones del Banco Nacional de Crédito | [12] |
| Medio de pago | Más del 80 % de las transacciones se hacen en bolívares (mayo de 2025, frente al 75 % de diciembre de 2024) | Ecoanalítica vía [9] |
| Régimen cambiario 2026 | Flexibilización y libre tenencia de divisas. La brecha entre la tasa oficial y la paralela bajó al 12–15 % en agosto, su rango más bajo de 2026 | [19][20] |

### 3.2 Qué significa para el diseño

El venezolano **piensa y ahorra en dólares, pero paga en bolívares** (pago móvil). Las acciones de la BVC **cotizan en bolívares**. Por eso «trabajar en dólares» no puede significar ignorar el bolívar. Significa esto:

1. **El dólar es la unidad principal.** Todo saldo, meta, ganancia o pérdida se muestra primero en dólares. Rubicon ya lo hace.
2. **El bolívar se muestra cuando el flujo real ocurre en bolívares:** un depósito por pago móvil, el precio de una acción de la BVC o un dividendo. Se muestra así: *«Bs 2.600 · US$2,79 a la tasa BCV del 2 de diciembre de 2026 (932,0864)»*.
3. **La tasa siempre lleva fecha.** Un monto en bolívares sin fecha no significa nada con 306,8 % de inflación interanual.
4. **El rendimiento se mide en dólares, y la app explica la diferencia.** El caso estrella del nivel 3 es este: *«El IBC subió 322 %. ¿Ganaste 322 %?»* La respuesta es no: en dólares fue cerca de 36 %. Este error es caro y común, y ningún competidor lo enseña con ejercicios.
5. **La brecha cambiaria también se enseña:** qué tasa se usa para valorar, cuál para comprar dólares y cuánto cuesta la diferencia.

### 3.3 Cambio técnico

- Un módulo `src/money/rate.ts` con una tabla de tasas BCV por fecha (fecha, Bs/USD y fuente). El BCV publica una tasa diaria de referencia. En los ejercicios, la tasa queda fija en la fecha del caso. En El Pulso y el Radar se actualiza cada semana, con su fecha visible.
- La conversión de bolívares a dólares se hace sesión por sesión, a la tasa de ese día, como en el anuario de Finve [12].
- Todo sigue en centavos enteros. Las tasas se guardan como numerador y denominador enteros, no como número decimal.
- Pruebas unitarias para el redondeo de la conversión, igual que las de comisiones que ya existen.

---

## 4. Lo que ya tienes: inventario en el código

| Herramienta | Estado en `732a0eb` | Qué le falta para venderla |
|---|---|---|
| **El Enjambre** (`src/curriculum/Swarm.tsx`) | 2 escenarios (E01: seis reenvíos de un mismo dato; E02: caída con el dinero apartado). Tres voces escritas de antemano y un botón «Cambiar una condición». Solo aparece en la vista editorial. | No puntúa, no guarda progreso y no pide al usuario predecir ni decir cuán seguro está. Con dos escenarios no alcanza para un hábito. |
| **Radar de Carteras** (`src/RadarLab.tsx`, `src/portfolio.ts`) | Cuatro activos ficticios (Cacao, Telar, Solar, Río) para repartir US$100. Mide la concentración, la pérdida ante un choque y la caída desde un máximo. Tiene un reto de 3 casos y funciona sin conexión. Cálculo verificado con BigInt. | No usa acciones reales de la BVC ni mide la liquidez, que es el riesgo principal de una bolsa donde un solo título concentra el 52 % del volumen [12]. Plus propone 7 dimensiones, pero ninguna está implementada (`docs/planes.md`). |
| **El Pulso** (`src/PulsePage.tsx`, `src/pulsePolicy.ts`) | Ediciones diarias («Radar Diario») y dominicales («Empresa bajo la lupa»). Cada una tiene fuente primaria, datos, análisis, límites, un ejercicio y un enlace a un módulo. Tiene un flujo de aprobación con revisor y fecha. **Hay 5 borradores y 0 ediciones aprobadas**, así que el público ve la sección vacía (hallazgo H5 de la auditoría). | Editor responsable, calendario y temas de la BVC y del BCV. Las ediciones actuales hablan de la Reserva Federal, el empleo en EE. UU. y MercadoLibre. |
| **Newsletter** | **No existe como canal.** `docs/planes.md` propone un «Radar Semanal», pero la app no tiene backend, cuentas ni envío. | Lista con consentimiento, envío semanal por correo y por canal de WhatsApp, y una plantilla. |
| **Pensum** | 24 módulos, 72 microlecciones y 24 retos. Ocho están en la beta y 16 en revisión. Incluye el laboratorio bancario, tasas y devaluación. | Niveles, más interacción por lección, repaso y hábito (sección 5). |

---

## 5. Diagnóstico pedagógico

Datos medidos en el código (16 módulos en revisión más el de comisiones):

- 63 palabras por microlección de media (entre 42 y 88);
- una sola pregunta por microlección;
- 153 palabras por reto, con 3 preguntas de opción múltiple;
- índice de lectura Szigriszt de 79 («bastante fácil»);
- **cero** niveles, rachas, puntos o repasos programados.

**Fortalezas que no hay que perder:**

- La competencia está bien definida: decidir, señalar el dato que sostiene la decisión y decir qué la cambiaría.
- Los casos son venezolanos: cobros irregulares, dos monedas e inflación.
- Los cálculos están verificados.
- Funciona sin conexión y no recoge datos personales.

**Lo que frena la adopción:**

- No hay niveles.
- Hay muy poca práctica: si el alumno acierta, no consolida; si falla, no tiene una segunda oportunidad con otros números.
- No hay motivo para volver al día siguiente.
- El tono es de manual.
- Hay dos interfaces distintas: la de los 8 módulos de la beta y la de los 16 en revisión.

**Lo que dice la evidencia:**

- **Repaso.** La práctica de recuperación y el repaso espaciado tienen utilidad alta; releer y subrayar, baja [17].
- **Educación financiera.** Un metaanálisis de 76 ensayos aleatorizados encuentra efectos en conocimiento y en conducta. Hay que medir la conducta, no solo los aciertos [22].
- **Gamificación.** Mejora el aprendizaje de forma moderada (g = 0,49) y tiene menos efecto en la motivación y la conducta [23]. Sirve como apoyo, no como base.
- **Hábito.** En Duolingo, quien llega a 7 días de racha tiene 3,6 veces más probabilidad de terminar el curso. Desde 2025 la app usa «energía» en lugar de castigar los errores [24][25].
- **Dominio.** Khan Academy confirma el dominio con pruebas mixtas, y el dominio puede bajar. Un estudio de 2026 con unos 200.000 alumnos mide ganancias de 0,09 a 0,18 desviaciones estándar [26][27].

---

## 6. La propuesta: Rubicon × Mercosur

### 6.1 Posicionamiento

> **La escuela de inversión de Mercosur Casa de Bolsa.** Aprende a decidir con tu dinero en dólares, practica con la bolsa de Caracas sin arriesgar nada y llega a tu primera inversión sabiendo qué compras y cómo podrías perder.

La app tiene marca compartida, la propiedad del código sigue siendo tuya y funciona sola o enlazada con Mercosur. Este enfoque coincide con lo que ya plantea `docs/planes.md` para el plan Institucional.

### 6.2 Los cuatro niveles

Los 24 módulos que ya existen se reordenan por dificultad, no por tema. Los marcados con ★ son los de la beta actual.

| Nivel | Meta del alumno | Módulos | Prueba de dominio |
|---|---|---|---|
| **1 · Mi dinero en dólares** | No quedarme sin plata antes del próximo cobro. | ★ ¿Dónde está mi plata? · ★ ¿Qué plata no debo comprometer? · Mi presupuesto mensual · ★ Imprevistos, inflación y acceso al dinero · Finanzas digitales seguras · Construir disciplina financiera | Caso mixto: una quincena con cobros en dólares y pagos en bolívares a una tasa con fecha. |
| **2 · Ahorrar y protegerme** | Que el dinero dure y no pierda valor. | ★ Una meta que sí puedo sostener · El tiempo y el dinero · Ahorrar en distintas monedas · Entendiendo las deudas · Mi patrimonio · ★ Lo que ganas no siempre es lo que te queda | Comparar tres opciones de ahorro en dólares netas de comisiones y de inflación en dólares. |
| **3 · Entender la bolsa de Caracas** | Saber qué compro, cuánto cuesta y cómo podría perder. | ★ Qué estoy comprando y cómo podría perder · Cómo funciona una bolsa de valores · Renta fija y renta variable · Fondos, ETF y diversificación · Entender la economía · ★ Una noticia no es una orden de compra | «El IBC subió 322 %: ¿cuánto ganaste en dólares?» más una pregunta sobre la liquidez de una acción poco negociada. |
| **4 · Decidir e invertir** | Defender una decisión con datos. | ★ Mi primera decisión informada · Analizar una empresa · Psicología del inversionista · Construir y evaluar una cartera · Planificar mi futuro · Proyecto final | Proyecto final: tesis de una empresa de la BVC con datos de su informe, riesgo, liquidez y qué cambiaría la decisión. **No es una recomendación.** |

- **Diagnóstico de entrada.** Son 8 preguntas, 2 por nivel, y asignan el nivel inicial. El diagnóstico actual del módulo 14 ya guarda la primera respuesta; se generaliza.
- **Dificultad dentro de cada módulo.** Se gradúa de tres formas: los números (enteros → decimales → dos monedas con tasa), la cantidad de datos del caso (3 → 8) y las pistas (con pista → sin pista).
- **Dominio que puede bajar.** Un módulo dominado vuelve a aparecer en las pruebas mixtas. Si el alumno falla, el módulo baja a «practicado», como en Khan [26].

### 6.3 Formato de lección: 4 minutos y 8 a 10 toques

| Minuto | Paso | Ejemplo |
|---|---|---|
| 0:00 | Una pregunta antes de explicar | «Te pagaron US$120 por pago móvil en bolívares. ¿Cuántos dólares tienes de verdad?» |
| 0:30 | Manipular algo | Mover la tasa y ver cuántos dólares quedan. |
| 1:00 | Ejemplo resuelto en 3 pantallas | Una idea por pantalla. |
| 1:30 | Seis ejercicios cortos con números distintos | Tocar, ordenar, completar la cifra o elegir. Equivocarse no penaliza; solo hay que repetir. |
| 3:00 | Decisión con dato | El reto de Rubicon en pequeño: decidir, marcar el dato que la sostiene y decir qué la cambiaría. |
| 3:45 | Cierre | Lo que lograste, un error para repasar mañana y el siguiente paso en la ruta. |

**Mecánicas que sí:**

- racha flexible: una lección al día, con 2 protectores de racha gratis;
- repaso espaciado de errores a los 1, 3 y 7 días con números nuevos;
- ligas opcionales de unas 30 personas que puntúan la constancia;
- un personaje con voz venezolana cercana.

**Mecánicas que no:**

- puntuar por velocidad;
- corazones que castigan el error;
- dinero real;
- recomendar valores.

### 6.4 Las cuatro herramientas en un ciclo semanal

```
Lunes      El Pulso: un dato real de la BVC o del BCV, en dólares, con fuente
  ↓
Martes     El Enjambre: tres voces discuten ese dato. ¿A cuál pondrías a prueba?
  ↓
Miércoles  Radar: simula el efecto sobre una cartera de práctica con acciones de la BVC en dólares
  ↓
Jueves–    Lección y repaso del nivel, con los errores de la semana
sábado
  ↓
Domingo    Newsletter: resumen, «Empresa bajo la lupa», un ejercicio y el enlace para volver
```

Cada herramienta mejora así:

**El Pulso v2**

- 3 ediciones diarias por semana y 1 dominical, con un editor responsable y la aprobación que ya existe en `pulsePolicy.ts`.
- Fuentes: hechos de importancia y resúmenes semanales de la BVC [18], tasa e inflación del BCV, y estados financieros de los emisores.
- Cada edición termina con un ejercicio y un enlace a su módulo (ya lo hace).
- Primer paso inmediato: aprobar y publicar al menos 4 ediciones antes del piloto (H5).

**El Enjambre v2**

- Pasar de 2 a 12 escenarios, 3 por nivel, sacados de situaciones venezolanas:
  - el rumor de WhatsApp sobre una acción;
  - «subió 300 %» en bolívares;
  - el dividendo en bolívares que se lleva la inflación;
  - la acción que nadie compra cuando quieres vender.
- El alumno predice, indica cuán seguro está (de 50 a 100 %), ve la nueva evidencia y actualiza su respuesta.
- La app mide la **calibración**, es decir, si su seguridad coincide con sus aciertos. Ninguna app del mercado venezolano mide esto, y es el corazón de la «Psicología del inversionista».
- El progreso se guarda con claves versionadas, igual que el resto.

**Radar de Carteras v2**

- Mantener el modo ficticio para enseñar y añadir un **modo «bolsa de Caracas»**:
  - unas 10 acciones de la BVC;
  - precios semanales convertidos a dólares a la tasa BCV de cada fecha;
  - cartera de práctica de US$100.
- Priorizar 2 de las 7 dimensiones de Plus, las más importantes en Venezuela:
  - **Liquidez:** días de negociación necesarios para vender la posición según el volumen reciente.
  - **Riesgo cambiario:** cuánto del resultado en bolívares es inflación y cuánto es ganancia real en dólares.
- Las otras 5 dimensiones vienen después.
- Los datos de precios requieren permiso o licencia: de la BVC, de Mercosur como miembro de la bolsa, o de un proveedor como Finve. Se negocia en la fase 0.

**Newsletter (nuevo)**

- Edición dominical por correo y por **canal de WhatsApp**, que es como Mercosur ya habla con sus clientes [1].
- Contenido:
  - un dato de la semana en dólares (por ejemplo, el IBC en bolívares frente al IBC en dólares);
  - un resumen de «Empresa bajo la lupa»;
  - un ejercicio de 1 minuto;
  - un enlace de vuelta al nivel del lector.
- Requiere un backend mínimo: suscripción con doble confirmación, baja en un toque y registro del consentimiento.
- El newsletter no lleva datos personales de progreso. La personalización ocurre dentro de la app.

### 6.5 Integración con Mercosur

| Etapa | Qué se integra | Cuándo |
|---|---|---|
| 1 | Marca compartida y un botón «Abrir mi cuenta en Mercosur» al terminar el nivel 3, que lleva a su portal [1] | Lanzamiento |
| 2 | Panel agregado para Mercosur: alumnos activos, dominio por nivel, cambio entre la prueba inicial y la final, retención. Sin datos personales. | Lanzamiento |
| 3 | Inicio de sesión único con la cuenta de Mercosur y certificado de nivel, solo con consentimiento explícito | Después del piloto, si Mercosur lo pide |

La app nunca recibe órdenes, saldos ni datos de cartera reales. Así queda fuera de la intermediación.

---

## 7. Regulación, datos y riesgos

**Asesoría de inversión.**

- Las normas de SUNAVAL (antes Comisión Nacional de Valores) exigen autorización y registro para actuar como asesor de inversión o corredor público de valores [14].
- SUNAVAL recuerda públicamente qué intermediarios deben estar autorizados [28].
- Reglas para la app:
  - No recomienda valores.
  - No personaliza decisiones de inversión.
  - Los casos con empresas reales llevan el aviso «Ejercicio educativo con datos pasados. No es una recomendación».
  - Las rentabilidades pasadas se presentan como tales, como hace el anuario de Finve [12].
- El área de cumplimiento de Mercosur revisa los textos de los niveles 3 y 4 y de El Pulso.

**Datos personales.**

- Venezuela no tiene una ley general de protección de datos. El marco es el hábeas data del artículo 28 de la Constitución y la jurisprudencia del Tribunal Supremo de Justicia [29][30].
- Propongo aplicar buenas prácticas internacionales:
  - minimización de datos;
  - progreso guardado en el dispositivo por defecto (Rubicon ya lo hace);
  - consentimiento separado para el newsletter y para compartir datos con Mercosur;
  - borrado en un toque.

**Riesgos principales:**

| Riesgo | Mitigación |
|---|---|
| El mercado cae durante el piloto (el IBC bajó 21,79 % en dólares en julio de 2026 [12]) | Tratarlo como contenido: una lección sobre caídas desde un máximo usando el propio Radar. |
| No se consigue licencia de precios | Lanzar el Radar con precios semanales públicos y con retraso, o solo en modo ficticio. |
| No hay editor para El Pulso | Calendario mínimo de 1 edición dominical semanal y 2 diarias. Mercosur podría aportar un analista revisor. |
| Conectividad y datos móviles caros | Ya es una PWA que funciona sin conexión. Hay que medir el peso de la primera carga en teléfonos de gama baja. |
| Que «mejor que su plataforma» se juzgue por gusto | Acordar métricas en la fase 0 (sección 8.3). |

---

## 8. Plan de implementación: cómo lo haría yo

### 8.1 Fases (26 semanas)

| Fase | Semanas | Entregables | Criterio de salida |
|---|---|---|---|
| **0 · Acuerdo** | 1–2 | Alcance y marca. Responsables de aprobar contenidos (Rubicon y cumplimiento de Mercosur). Acceso a datos de precios. Métricas del piloto. Recorrido documentado de la plataforma de Mercosur. | Documento firmado con métricas y responsables. |
| **1 · Base** | 1–6 (en paralelo con la fase 0) | Corregir H1–H4 de la auditoría. Un solo formato de lección para los 24 módulos. Módulo `rate.ts` con tasas BCV fechadas. Motor de ejercicios (tocar, ordenar, completar, elegir y decidir con dato). | Pruebas unitarias y de extremo a extremo en verde. Un módulo piloto convertido a 8–10 interacciones. |
| **2 · Niveles 1 y 2 y hábito** | 7–12 | Doce módulos convertidos. Diagnóstico de 8 preguntas. Repaso espaciado guardado en el dispositivo. Racha flexible. Personaje. Pruebas de dominio de los niveles 1 y 2. | 5 a 8 jóvenes completan el nivel 1 en teléfonos reales sin ayuda. |
| **3 · Herramientas v2 y nivel 3** | 13–18 | El Pulso con calendario y al menos 8 ediciones aprobadas. El Enjambre con 12 escenarios y calibración. Radar con modo bolsa de Caracas (liquidez y riesgo cambiario). Nivel 3 completo. | Cumplimiento de Mercosur aprueba los textos. Cálculos del Radar verificados con datos del anuario. |
| **4 · Newsletter, panel y piloto** | 19–24 | Backend mínimo (suscripciones, envío y eventos agregados). Newsletter dominical. Panel para Mercosur. Nivel 4. **Piloto con 60 a 100 jóvenes** de 18 a 30 años entre prospectos y clientes de Mercosur. | Métricas del piloto recogidas (sección 8.3). |
| **5 · Ajuste y lanzamiento** | 25–26 | Informe del piloto, ajustes y lanzamiento público con Mercosur. | Mercosur aprueba el informe del piloto. |

### 8.2 Arquitectura

- **Cliente:** se mantiene la PWA en React, Vite y TypeScript, con progreso local versionado. No hace falta reescribirla.
- **Contenido:** los módulos, los escenarios del Enjambre y las ediciones de El Pulso siguen como datos tipados en TypeScript, con el flujo de aprobación de `pulsePolicy.ts`, que se extiende a todo el contenido nuevo.
- **Backend mínimo (nuevo), solo para:**
  1. suscripciones al newsletter y su envío;
  2. eventos anónimos agregados para el panel de Mercosur (por ejemplo, «nivel 2 dominado»), sin identificadores personales;
  3. tabla de tasas BCV y precios semanales de la BVC.

  Puede ser una función sin servidor con una base Postgres pequeña.
- **Pruebas:** se mantienen las unitarias de dinero (centavos, puntos básicos, BigInt) y las de Playwright en 390 px, y se añaden pruebas de conversión de tasas y de las pruebas de dominio.

### 8.3 Cómo demostrar que es mejor

Las cifras objetivo son **hipótesis a validar**, no promesas.

| Métrica | Cómo se mide | Meta inicial |
|---|---|---|
| Comprensión del rendimiento real | Caso de prueba inicial y final: «el IBC subió 322 %, ¿cuánto en dólares?» | Pasar de una minoría que acierta a una mayoría. Se fija con la línea base de la fase 0. |
| Decisión con dato | Porcentaje que decide, señala el dato y dice qué la cambiaría al primer intento, en un caso nuevo | Mejora significativa frente a la prueba inicial. |
| Transferencia | Caso nuevo a los 7 días | Al menos el 60 % de lo logrado al final del módulo. |
| Hábito | Retención a 7 y a 30 días. Porcentaje con 7 días de racha | Se compara con el contenido actual de Mercosur, que Mercosur debe medir. |
| Valor para Mercosur | Porcentaje de quienes terminan el nivel 3 y tocan «Abrir mi cuenta», con consentimiento | Línea base del piloto. |

### 8.4 Equipo y esfuerzo

| Rol | Dedicación |
|---|---|
| Producto y pedagogía (tú) | Tiempo completo |
| Desarrollo front-end | Tiempo completo, 26 semanas |
| Backend | Medio tiempo, semanas 13–24 |
| Editor financiero para El Pulso y el newsletter | Medio tiempo desde la semana 13 |
| Diseño visual y personaje | Medio tiempo, semanas 3–14 |
| Cumplimiento de Mercosur | Revisiones puntuales |
| Facilitador del piloto | Semanas 19–24 |

No estimo costos: dependen de tarifas que no conozco.

---

## 9. Lo que necesito para afinar esta propuesta

1. **Acceso a la plataforma de Mercosur** (app de clientes y contenido educativo) y su definición de «mejor».
2. **Si Mercosur puede aportar datos de precios de la BVC** como miembro de la bolsa, o si hay que licenciarlos.
3. **Quién aprueba los contenidos en Mercosur** y en qué plazo.
4. **Si el newsletter usará su canal de WhatsApp y su lista de correo**, con sus consentimientos.
5. **El modelo comercial:** licencia institucional, financiación de Plus para sus clientes u otro.

---

## Fuentes

Todas las fuentes se consultaron el 9 de diciembre de 2026. Las cifras de terceros se citan tal como las publica cada fuente.

1. Mercosur Casa de Bolsa, sitio oficial (fragmentos indexados; el sitio respondía con error 522 el 9 de diciembre de 2026). https://mercosur.com.ve/
2. Cámara Nacional de Mercado de Valores (CANIMEV), ficha de miembro. https://canimev.com/en/members/mercosur-casa-de-bolsa/
3. Bolsa de Valores de Caracas, «Mercosur Casa de Bolsa lanzó app para operaciones bursátiles» (28 de junio de 2024). https://www.bolsadecaracas.com/mercosur-casa-de-bolsa-lanzo-app-para-operaciones-bursatiles/
4. Mercosur Casa de Bolsa en Instagram. https://www.instagram.com/mercosur.cdb/
5. Mercosur Casa de Bolsa en YouTube, «Conoce la App de Mercosur Casa de Bolsa». https://www.youtube.com/watch?v=syOG6FnQjoc
6. Mercosur Casa de Bolsa en LinkedIn. https://ve.linkedin.com/company/mercosurcasadebolsa
7. HispanoPost, «Mercosur Casa de Bolsa lleva el mercado de valores al alcance de todos con su nueva app» (28 de junio de 2024). https://hispanopost.com/mercosur-casa-de-bolsa-lleva-el-mercado-de-valores-al-alcance-de-todos-con-su-nueva-app/
8. Mercosur Casa de Bolsa en TikTok. https://www.tiktok.com/@mercosur.cdb
9. Bitácora Económica, «Transacciones en bolívares superan el 80 %», citando a Ecoanalítica (20 de mayo de 2025). https://bitacoraeconomica.com/transacciones-en-bolivares-supera-desdolarizacion/
10. Per Capital Casa de Bolsa. https://www.per-capital.com/ · App: https://apps.apple.com/us/app/percapital-app/id6463427565
11. Rendivalores Casa de Bolsa. https://rendivalores.com/
12. Finve, «Anuario 2026 de la bolsa de Caracas» (datos al 8 de diciembre de 2026). https://www.finve.net/anuario-2026
13. Asociación Bancaria de Venezuela, educación financiera. https://asobanca.com.ve/la-asociacion-bancaria-de-venezuela-impulsa-la-educacion-financiera/
14. Badell & Grau, «Normas Relativas a la Autorización y Registro de los Corredores Públicos de Valores y Asesores de Inversión». https://badellgrau.com/normas-relativas-a-la-autorizacion-y-registro-de-los-corredores-publicos-de-valores-y-asesores-de-inversion/
15. Finanzas Digital, «Tasa de Cambio BCV 02 de enero de 2026: 301,3709 Bs/USD». https://finanzasdigital.com/tasa-de-cambio-bcv-02-enero-2026/
16. Finanzas Digital, «BCV registra una inflación de 3,7 % en noviembre» (1 de diciembre de 2026), con la tasa del 2 de diciembre de 2026 (932,0864 Bs/USD). https://finanzasdigital.com/inflacion-venezuela-noviembre-2026/ · https://finanzasdigital.com/tasa-de-cambio-bcv-02-diciembre-2026/
17. Dunlosky et al., «Improving Students' Learning With Effective Learning Techniques», *Psychological Science in the Public Interest* (2013). https://journals.sagepub.com/doi/10.1177/1529100612453266
18. Bolsa de Valores de Caracas, «Resumen del mercado (30 de noviembre al 4 de diciembre de 2026)». https://www.bolsadecaracas.com/resumen-del-mercado-30-de-noviembre-al-4-de-diciembre-de-2026/
19. Grant Thornton Venezuela, «Hacer negocios en Venezuela 2026». https://www.grantthornton.com.ve/globalassets/1.-member-firms/venezuela/2026/hacer-negocios-en-venezuela-2026.pdf
20. News Digitales, «Venezuela reduce la brecha cambiaria al menor nivel de 2026». https://www.newsdigitales.com/internacionales/342147-venezuela-reduce-la-brecha-cambiaria-al-menor-nivel-de-2026/
21. Con Café, «La casa de bolsa Mercosur realiza la primera operación en tiempo real desde su app móvil conectada a la BVC» (22 de abril de 2025). https://www.con-cafe.com/2025/04/22/la-casa-de-bolsa-mercosur-realiza-la-primera-operacion-en-tiempo-real-desde-su-app-movil-conectada-a-la-bvc/
22. Kaiser, Lusardi, Menkhoff y Urban, metaanálisis de educación financiera, NBER Working Paper 27057. https://www.nber.org/system/files/working_papers/w27057/w27057.pdf
23. Sailer y Homner, «The Gamification of Learning: a Meta-analysis», *Educational Psychology Review* (2020). https://link.springer.com/article/10.1007/s10648-019-09498-w
24. Duolingo, «How Duolingo's streak builds habit». https://blog.duolingo.com/how-duolingo-streak-builds-habit/
25. Duolingo, «Energy». https://blog.duolingo.com/duolingo-energy/
26. Khan Academy, cómo funcionan los niveles de dominio. https://support.khanacademy.org/hc/en-us/articles/5548760867853--How-do-Khan-Academy-s-Mastery-levels-work
27. Khan Academy, estudios de eficacia. https://blog.khanacademy.org/multiple-studies-show-khan-academy-drives-learning-gains-evidence-for-our-platforms-effectiveness/
28. SUNAVAL, recordatorio al público sobre intermediarios autorizados (Instagram). https://www.instagram.com/p/DdzvBxqIfL6/
29. Acceso a la Justicia, «Hábeas data». https://accesoalajusticia.org/glossary/habeas-data/
30. Badell & Grau, «Sala Constitucional del TSJ estableció el Habeas Data como mecanismo para la protección de datos personales». https://badellgrau.com/sala-constitucional-del-tsj-establecio-el-habeas-data-como-mecanismo-para-la-proteccion-de-datos-personales/

**Datos del código de Rubicon:** commit `732a0eb`.

- Archivos: `src/curriculum/Swarm.tsx`, `src/RadarLab.tsx`, `src/portfolio.ts`, `src/PulsePage.tsx`, `src/pulsePolicy.ts`, `src/pulseDrafts.ts`, `src/PlansPage.tsx`, `docs/planes.md`.
- Auditoría: [`AUDITORIA-732a0eb.md`](AUDITORIA-732a0eb.md).
