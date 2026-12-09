# Plan de implementación: todas las mejoras de Rubicon Educación para Mercosur Casa de Bolsa

> Hoja de ruta de 26 semanas. Cada mejora dice **qué** se hace, **cómo** (pasos y archivos), **por qué** (justificación), con **qué fuentes**, **cuándo está lista**, cuánto cuesta y de qué depende.
>
> Une en un solo plan tres documentos ya entregados:
>
> - **[R1]** la auditoría del commit `732a0eb` (`AUDITORIA-732a0eb.md`);
> - **[R2]** la revisión de la experiencia para principiantes (`REVISION-EXPERIENCIA-PRINCIPIANTES.md`);
> - **[R3]** la propuesta para Mercosur Casa de Bolsa (`PROPUESTA-MERCOSUR-CASA-DE-BOLSA.md`).

**Fecha:** 9 de diciembre de 2026 · **Código de partida:** commit `732a0eb` · **Mejoras:** 59, en 8 bloques · **Fases:** 6

---

## Índice

0. [Cómo leer este plan](#0-cómo-leer-este-plan)
1. [Resumen en una página](#1-resumen-en-una-página)
2. [Hoja de ruta](#2-hoja-de-ruta)
3. [Bloque A · Acuerdo con Mercosur](#3-bloque-a--acuerdo-con-mercosur)
4. [Bloque H · Los 15 hallazgos de la auditoría](#4-bloque-h--los-15-hallazgos-de-la-auditoría)
5. [Bloque U · Una app ligera para principiantes](#5-bloque-u--una-app-ligera-para-principiantes)
6. [Bloque D · Dólares primero, bolívares con fecha](#6-bloque-d--dólares-primero-bolívares-con-fecha)
7. [Bloque T · Las cuatro herramientas](#7-bloque-t--las-cuatro-herramientas)
8. [Bloque M · Backend, datos e integración con Mercosur](#8-bloque-m--backend-datos-e-integración-con-mercosur)
9. [Bloque Q · Calidad continua](#9-bloque-q--calidad-continua)
10. [Bloque P · Usuarios reales, piloto y lanzamiento](#10-bloque-p--usuarios-reales-piloto-y-lanzamiento)
11. [Lo que no haremos, y por qué](#11-lo-que-no-haremos-y-por-qué)
12. [Equipo](#12-equipo)
13. [Riesgos y planes B](#13-riesgos-y-planes-b)
14. [Lista de tareas por fase](#14-lista-de-tareas-por-fase)
15. [Fuentes](#fuentes)

---

## 0. Cómo leer este plan

Cada mejora tiene un código (A1, H1, U1…) y siempre la misma estructura:

| Campo | Qué contiene |
|---|---|
| **Fase · Esfuerzo · Prioridad · Depende de** | Cuándo se hace, cuánto cuesta, qué tan urgente es y qué necesita antes. |
| **Qué** | El cambio, en pocas palabras. |
| **Cómo** | Los pasos técnicos y los archivos que se tocan. |
| **Por qué** | El problema que resuelve y la evidencia que lo respalda. |
| **Fuentes** | Números de la lista final. [R1]–[R3] son los informes ya entregados. |
| **Listo cuando** | El criterio para darla por terminada. |

**Esfuerzo**, medido para una persona de desarrollo a tiempo completo:

- **S:** hasta 2 días.
- **M:** de 3 a 5 días.
- **L:** de 1 a 2 semanas.
- **XL:** más de 2 semanas.

**Prioridad:**

- **P0:** bloquea el piloto.
- **P1:** necesaria para el lanzamiento.
- **P2:** puede esperar a después del lanzamiento.

Las rutas de archivo y los números de línea son los del commit `732a0eb`. Cuando las ramas apiladas se integren en `main` (H15), las líneas pueden moverse; los nombres de archivo y de función siguen sirviendo.

---

## 1. Resumen en una página

### Punto de partida

**Lo que funciona y se mantiene:**

- El dinero se calcula en centavos enteros (BigInt donde hace falta), con pruebas unitarias.
- La app funciona sin conexión y sin crear cuenta.
- Ya trabaja en dólares: 911 menciones de USD frente a 33 de Bs.
- Equivocarse no castiga.
- Los retos de decidir, señalar el dato y decir qué cambiaría son buenos.
- Las ediciones de El Pulso pasan por un flujo de aprobación.

**Lo que hay que corregir:**

- **Un principiante se cansa** [R2]:
  - la portada mide 3.791 px y tres botones compiten;
  - las primeras lecciones son de solo lectura (unas 70 palabras y 0 interacciones);
  - el primer reto pide escribir un número que puede ser negativo;
  - no hay ningún motivo para volver mañana.
- **La auditoría encontró 15 hallazgos.** Los dos de prioridad alta [R1]:
  - la competencia se acredita después de ver la solución (H1);
  - cinco retos no piden el fundamento en la versión que usan los alumnos (H2).
- **Las herramientas no están listas** [R3]:
  - El Enjambre solo existe en la vista editorial;
  - El Pulso no tiene ninguna edición publicada;
  - el newsletter no existe.

**Por qué Mercosur lo necesita:**

- Mercosur ya tiene app de operaciones: la lanzó en junio de 2024 e hizo su primera operación en tiempo real el 7 de abril de 2025 [73][74].
- Lo que le falta es la escuela que lleve a un cliente nuevo hasta su primera inversión informada.

### Destino en la semana 26

- **Una pantalla de inicio con un solo botón,** «Continuar».
- **Lecciones de 4 minutos** con 8 a 10 toques y errores que enseñan.
- **Motivos para volver:** racha flexible, repaso espaciado y recordatorio a la hora que elige el usuario.
- **Dinero en dólares,** con el bolívar a la vista y la tasa BCV siempre fechada.
- **Las cuatro herramientas en un ciclo semanal:** El Pulso → El Enjambre → Radar → lección → newsletter.
- **Un piloto con 60 a 100 jóvenes de Mercosur,** medido con métricas acordadas desde el inicio.

### Cinco principios que guían cada decisión

1. **Practicar antes que leer.** La primera pantalla es una pregunta y cada pantalla pide una interacción. Respaldo: práctica de recuperación y efecto del pretest [1][3][4].
2. **Lograr de verdad.** La competencia se gana en un caso nuevo, sin haber visto la solución. Respaldo: modelo de dominio de Khan Academy [35].
3. **Volver sin culpa.** Racha flexible, recordatorio elegido y ningún castigo. Respaldo: Duolingo [29][30][31].
4. **Dólares primero, bolívares con fecha.** Respaldo: datos del BCV y de Finve [66][67][68].
5. **Educar, nunca recomendar.** Respaldo: normas de SUNAVAL [76].

---

## 2. Hoja de ruta

### 2.1 Fases

| Fase | Semanas | Objetivo | Mejoras | Criterio de salida |
|---|---|---|---|---|
| **0 · Acuerdo** | 1–2 | Firmar alcance, métricas, responsables y acceso a datos. | A1–A5, M4 (decisión) | Documento firmado con métricas y responsables. |
| **1 · Base sólida** | 1–6 | Arreglar lo que está roto, quitar peso y construir el motor de lecciones. | H1–H15, U1–U7, U8 (módulo piloto), D1, D2, T1 (primeras ediciones), Q1, Q3, P1 (ronda 1) | Pruebas unitarias, de extremo a extremo y de accesibilidad en verde. Un módulo convertido a 8–10 interacciones. |
| **2 · Niveles 1 y 2 y hábito** | 7–12 | Que un principiante complete el nivel 1 sin ayuda y quiera volver. | U8 (niveles 1 y 2), U9–U14, U15 (calendario), U16, D3, P1 (ronda 2) | De 5 a 8 jóvenes completan el nivel 1 en sus teléfonos sin ayuda. |
| **3 · Herramientas v2 y nivel 3** | 13–18 | Las cuatro herramientas vivas y conectadas. | T1 v2, T2, T3, T4, T6, D4, M1, U15 (Web Push), U8 (nivel 3) | Cumplimiento de Mercosur aprueba los textos. Cálculos del Radar verificados con el anuario. |
| **4 · Newsletter, panel y piloto** | 19–24 | Medir con usuarios reales. | T5, M2, M3, M4 (versión Mercosur), U8 (nivel 4), P2 | Métricas del piloto recogidas (P3). |
| **5 · Ajuste y lanzamiento** | 25–26 | Decidir con datos. | P4 | Mercosur aprueba el informe del piloto. |
| **Después** | — | Mejoras que necesitan usuarios o un pedido de Mercosur. | U17, M5, las 5 dimensiones restantes del Radar | — |
| **Continuo** | 1–26 | Accesibilidad. | Q2 | Sin violaciones graves en cada fase. |

La fase 0 corre en paralelo con el inicio de la fase 1, porque los arreglos de la auditoría no dependen del acuerdo.

### 2.2 Calendario

```
Semana             1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26
Fase 0 · Acuerdo  ██ ██
H · Auditoría     ██ ██ ██ ██ ██ ██
U1–U6 · Rápidos   ██ ██
U7 + D1 · Motor         ██ ██ ██ ██
U8 · Niveles 1–2              ██ ██ ██ ██ ██ ██ ██ ██
U9–U14 · Hábito                     ██ ██ ██ ██ ██ ██
P1 · Usabilidad                  ██                ██
T1–T4 · Herram.                                       ██ ██ ██ ██ ██ ██
Nivel 3                                               ██ ██ ██ ██ ██ ██
M1–M2 · Backend                                       ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██
U15 · Web Push                                              ██ ██ ██
T5 · Newsletter                                                         ██ ██ ██ ██
Nivel 4                                                                 ██ ██ ██ ██ ██ ██
P2 · Piloto                                                                   ██ ██ ██ ██
P4 · Ajuste                                                                               ██ ██
```

### 2.3 Dependencias principales (ruta crítica)

```
H15 (código en main + CI) ──► todo lo demás

H1 (variantes paramétricas) ──► U6 (pistas) ──► U14 (repaso espaciado)
                            └─► U10 (pruebas de dominio)

U7 (motor de tarjetas) ──► U8 (contenido) ──► U10 (diagnóstico y niveles) ──► P1 ──► P2

D1 (rate.ts) ──► D2 ──► D3
             └─► D4 ──► T3 (Radar Caracas) ──► T4 (cartera viva)
A4 (licencia de precios) ──► T3

M1 (backend) ──► U15 (Web Push), T5 (newsletter), M2 (panel)
A2 (dictamen regulatorio) ──► Q3, T1, T2, T3, M3, niveles 3 y 4
```

### 2.4 Si el equipo es más pequeño

El plan supone una persona de desarrollo front-end a tiempo completo y el contenido pedagógico escrito en paralelo (sección 12). Si falta capacidad, el recorte se hace en este orden:

1. **Primero salen las P2:** U16 (personaje), U17 (ligas) y M5 (inicio de sesión con Mercosur).
2. **Después se simplifican:**
   - T2 pasa de 12 a 6 escenarios;
   - T3 se queda solo con la dimensión de liquidez;
   - T5 sale solo por canal de WhatsApp.
3. **Las P0 no se recortan nunca.**

---

## 3. Bloque A · Acuerdo con Mercosur

### A1 · Alcance, métricas y responsables firmados

- **Fase:** 0 (semanas 1–2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** —
- **Qué:** un documento de una página, firmado por las dos partes, con el alcance, la marca, quién aprueba cada tipo de contenido y en qué plazo, y las métricas que definen «mejor que su plataforma».
- **Cómo:**
  1. **Recorrer la app y el contenido educativo de Mercosur** con la misma plantilla usada para Rubicon en [R2]: capturas, tiempos e interacciones por pantalla.
  2. **Copiar la tabla de métricas de P3,** con su línea base (A5) y su meta.
  3. **Nombrar responsables:**
     - Rubicon: producto y pedagogía.
     - Cumplimiento de Mercosur: textos de los niveles 3 y 4, El Pulso y el newsletter.
     - Plazo máximo de revisión, por ejemplo 5 días hábiles.
  4. **Fijar el calendario de entregas** con los criterios de salida de la sección 2.1.
- **Por qué:**
  - Si «mejor» no se define, se juzga por gusto. Es un riesgo ya identificado en [R3].
  - Acordar las métricas antes de construir permite comparar con experimentos y no con opiniones [63].
- **Fuentes:** [R3], [63].
- **Listo cuando:** el documento está firmado, con las métricas y con responsables con nombre.

### A2 · Dictamen regulatorio y reglas editoriales

- **Fase:** 0 · **Esfuerzo:** M (abogado y cumplimiento) · **Prioridad:** P0 · **Depende de:** A1
- **Qué:** confirmar con un abogado de mercado de valores y con cumplimiento de Mercosur que la app es educación y no asesoría de inversión, y fijar las reglas editoriales.
- **Cómo:**
  1. **Enviar el inventario** de contenidos y herramientas: Radar, El Enjambre, El Pulso y la cartera de práctica.
  2. **Escribir las reglas en `docs/reglas-editoriales.md`:**
     - no recomendar valores;
     - no personalizar decisiones de inversión;
     - en todo caso con empresas reales, el aviso «Ejercicio educativo con datos pasados. No es una recomendación»;
     - presentar las rentabilidades pasadas como pasadas;
     - usar activos ficticios en el modo de enseñanza.
  3. **Crear un componente `<AvisoEducativo>`** y una prueba que falle si un caso marcado con `empresaReal: true` no lo muestra.
- **Por qué:**
  - Las normas de SUNAVAL exigen autorización y registro para actuar como asesor de inversión [76], y SUNAVAL recuerda en público qué intermediarios deben estar autorizados [77].
  - Una app con la marca de una casa de bolsa y una cartera de práctica podría parecer asesoría si personaliza.
  - En Estados Unidos, Massachusetts acusó a Robinhood de convertir la inversión en un juego para atraer a jóvenes inexpertos, y el caso terminó con una multa de US$7,5 millones en 2024 [43][44].
- **Fuentes:** [43], [44], [76], [77].
- **Listo cuando:** hay un dictamen escrito, las reglas están aprobadas y la prueba del aviso pasa.

### A3 · Política de datos personales

- **Fase:** 0 · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** A2
- **Qué:** una política corta y clara: qué datos se guardan, dónde, para qué y cómo se borran.
- **Cómo:**
  1. **El progreso sigue guardado solo en el dispositivo** por defecto, como hoy.
  2. **Pedir consentimientos separados para:**
     - las estadísticas anónimas (M2);
     - los recordatorios (U15);
     - el newsletter (T5);
     - compartir datos con Mercosur (M3, M5).
  3. **Publicar la política** en una página `#privacidad` dentro de la app y en una página web con instrucciones de borrado.
  4. **Hacer una tabla de retención** para cada dato que guarde el backend (M1).
- **Por qué:**
  - Venezuela no tiene una ley general de protección de datos. El marco es el hábeas data del artículo 28 de la Constitución y la jurisprudencia del TSJ [78][79].
  - Google Play exige una ruta de borrado dentro de la app y una página web para pedirlo cuando hay cuentas [64]. Apple pide algo equivalente [65].
  - Adoptarlo desde ahora evita rehacer el trabajo si la app llega a las tiendas.
- **Fuentes:** [64], [65], [78], [79].
- **Listo cuando:** la política está publicada, enlazada desde «Yo» y revisada por cumplimiento.

### A4 · Precios de la Bolsa de Caracas y tasa BCV

- **Fase:** 0 · **Esfuerzo:** S (negociación) · **Prioridad:** P0 para T3 y T4 · **Depende de:** A1
- **Qué:** decidir de dónde salen los precios semanales de la BVC y con qué permiso, y fijar la fuente de la tasa BCV.
- **Cómo:**
  1. **Preguntar a Mercosur,** como miembro de la bolsa, si puede aportar precios de cierre semanales con permiso de uso educativo.
  2. **Alternativa:** una licencia con un proveedor, como Finve.
  3. **Plan B:** precios públicos con retraso, o el Radar solo en modo ficticio.
  4. **La tasa** es la que publica el BCV [72]. La carga un editor con su fecha y su fuente; la app no consulta al BCV desde el teléfono.
- **Por qué:**
  - El Radar en modo «bolsa de Caracas» y la cartera de práctica viva dependen de esos precios [R3].
  - En 2026 la BVC negoció US$99 millones, y el 52 % fue en una sola acción [68]. Los datos reales enseñan liquidez y concentración mejor que cualquier ejemplo inventado.
- **Fuentes:** [R3], [68], [72].
- **Listo cuando:** hay un permiso por escrito o un plan B elegido.

### A5 · Línea base antes de cambiar nada

- **Fase:** 0 · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** A1
- **Qué:** medir cómo están las cosas hoy para poder demostrar la mejora.
- **Cómo:**
  1. **Aplicar una prueba inicial de 8 preguntas** a 20–30 jóvenes de la audiencia de Mercosur. Son las mismas del diagnóstico (U10) e incluyen las 3 preguntas de Lusardi y Mitchell adaptadas a dólares.
  2. **Incluir el caso estrella:** «El IBC subió 322 % en 2026. ¿Ganaste 322 %?».
  3. **Hacer el mismo recorrido de 5 tareas** en la plataforma de Mercosur y en la versión actual de Rubicon, midiendo tiempo, abandonos y errores.
- **Por qué:**
  - Las 3 preguntas de Lusardi y Mitchell son la medida de alfabetización financiera más usada en el mundo, así que el resultado se puede comparar con otros países [23].
  - En la encuesta global de S&P (2014), solo el 25 % de los adultos venezolanos dominaba al menos 3 de los 4 conceptos básicos [24].
  - Sin línea base, cualquier meta es una opinión [63].
- **Fuentes:** [23], [24], [63].
- **Listo cuando:** los resultados están en una tabla compartida con Mercosur.

---

## 4. Bloque H · Los 15 hallazgos de la auditoría

Todos van en la fase 1. H15 va primero porque todo lo demás se apoya en él. El orden de los demás sigue la severidad que les dio la auditoría [R1].

### H15 · Integrar el código en `main` y montar la integración continua

- **Fase:** 1 (semana 1) · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** —
- **Qué:** hoy `main` está vacía y el código vive en PR apilados sin fusionar. Los informes internos citan axe-core, pero no está en `package.json` ni en las pruebas.
- **Cómo:**
  1. **Fusionar las ramas apiladas** en orden en `main` y etiquetar `v0.1.0`.
  2. **Crear un flujo de GitHub Actions con Node 24** que ejecute, en orden:
     1. `npm ci`;
     2. `npm run typecheck`;
     3. `npm test`;
     4. `npm run build`;
     5. `npm run build:editorial`;
     6. `npx playwright test` contra `vite preview` en el puerto 4173.
  3. **Añadir `@axe-core/playwright`** como dependencia de desarrollo. La prueba recorre las rutas principales a 390 px y falla con violaciones graves o críticas.
  4. **Fijar las versiones** en `package-lock.json`: Playwright 1.65.2 espera el Chromium 1255.
  5. **Proteger la rama:** no se fusiona nada sin la integración continua en verde.
- **Por qué:**
  - Sin una rama principal con pruebas automáticas, cada mejora de este plan puede romper otra.
  - Dos fallos de la auditoría (H2 y H7) solo aparecen en la compilación de producción, no en desarrollo [R1]. Por eso las pruebas deben correr contra lo que se publica [54].
  - axe detecta automáticamente una parte de los problemas de WCAG 2.2 y hace repetibles las comprobaciones que hoy solo están documentadas [48][53].
- **Fuentes:** [R1], [48], [53], [54].
- **Listo cuando:** `main` contiene el código y la integración continua corre en cada PR y bloquea las fusiones en rojo.

### H1 · La competencia se acredita después de ver la solución (severidad alta)

- **Fase:** 1 (semanas 2–4) · **Esfuerzo:** L · **Prioridad:** P0 · **Depende de:** H15
- **Qué:** al fallar, la app revela la solución completa. Los casos se reciclan, así que se puede lograr la competencia escribiendo la cifra que la app acaba de mostrar.
  - **Reproducido:** «999» cuatro veces, luego «−0,75», da «Competencia lograda».
  - **Archivos:** `main.tsx:873/884`, `content.ts:110-115`, `ReasoningPractice.tsx:384/395`, `MarketScenarios.tsx:464-465`, `RadarLab.tsx:259` y `CourseRunner.tsx:182-183`.
- **Cómo:**
  1. **Crear `src/practice/variants.ts`:** un generador con semilla (por ejemplo, mulberry32) que produce capital, tasas y comisiones dentro de rangos válidos. Calcula la respuesta con las mismas funciones de dinero que ya usan `fees.ts` (`netCents`) y `portfolio.ts`.
  2. **Cambiar los casos fijos por plantillas:** cada reto define una plantilla en lugar de 2 a 4 casos fijos. La semilla se guarda para poder repetir el caso exacto en el repaso.
  3. **Crear el registro `src/progress/attempts.ts`,** con clave `rubicon:intentos:v1:<retoId>`, que guarda:
     - el número de intentos;
     - si el primer intento fue correcto;
     - si se vio la solución;
     - las semillas ya vistas.
  4. **Nueva regla de dominio:** la competencia se acredita solo al acertar un caso nuevo (semilla no vista) sin haber abierto su solución. Un caso con la solución revelada queda como «visto» y la app genera otro.
  5. **Pruebas unitarias con 1.000 semillas por plantilla.** Comprueban dos cosas:
     - que la respuesta coincide con un cálculo independiente;
     - que no salen casos imposibles por accidente.
  6. **Prueba de extremo a extremo:** fallar, ver la solución, y comprobar que el siguiente caso trae otros números y que la competencia sigue pendiente.
- **Por qué:**
  - Si la competencia se gana copiando una solución recién vista, mide memoria inmediata, no aprendizaje. Además, infla la tasa de competencia, que es justo lo que mide el piloto [R1].
  - Khan Academy acredita el dominio con preguntas nuevas y lo baja si después se falla [35].
  - La práctica de recuperación funciona porque obliga a reconstruir la respuesta, no a reconocerla [1][2][3].
  - Las variantes también alimentan el repaso espaciado (U14). Mezclar tipos de problema mejora la transferencia [7].
- **Fuentes:** [R1], [1], [2], [3], [7], [35].
- **Listo cuando:** ninguna competencia se puede lograr con un caso cuya solución ya se vio, y las pruebas unitarias y de extremo a extremo pasan.

### H2 · Cinco retos no piden el fundamento en la versión de los alumnos (severidad alta)

- **Fase:** 1 (semana 2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** H15
- **Qué:** la línea `CaseEvidence.tsx:104` dice `const enabled = reviewMode && assessed;`. Como `reviewMode` es falso en la versión de los alumnos, no se pide el fundamento en:
  - comisiones (`main.tsx:252`);
  - saldos (`LedgerModule.tsx:272`);
  - compromisos (`CommitmentsModule.tsx:220`);
  - meta (`SavingsModule.tsx:268`);
  - imprevistos (`ReserveModule.tsx:224`);
  - la segunda voz de noticias (`NewsModule.tsx:194`).

  Aun así, la pantalla dice «Competencia lograda».
- **Cómo:**
  1. **Activar el fundamento en producción** con `const enabled = assessed;`, usando las opciones ya corregidas según H3. Si un reto no está listo, rotularlo «Cálculo logrado».
  2. **En el formato nuevo (U7),** el fundamento pasa a ser la tarjeta «Decisión con dato»: elegir y tocar el dato que decide. Es más ligero que leer tres frases largas.
  3. **Mover a la compilación habitual la prueba `pensum.spec.ts:201`,** que hoy corre contra la editorial. Debe correr contra `vite preview` en el puerto 4173.
- **Por qué:**
  - Hoy se puede lograr la competencia con una cifra correcta obtenida con un razonamiento equivocado, o tanteando [R1].
  - La versión que revisa el equipo y la que usan los alumnos se comportaban distinto, y por eso el fallo pasó desapercibido. Las pruebas deben ejecutarse contra lo que se publica [54].
- **Fuentes:** [R1], [54].
- **Listo cuando:** los seis puntos piden el fundamento en la versión de los alumnos, comprobado por una prueba de extremo a extremo.

### H3 · La respuesta correcta suele ser la opción más larga

- **Fase:** 1 (semanas 2–3) · **Esfuerzo:** M (pedagogía) · **Prioridad:** P0 · **Depende de:** —
- **Qué:** en `src/curriculum/courses.ts`, la respuesta correcta es la opción más larga en 67 de 96 preguntas (70 %). En el campo del fundamento llega a 28 de 32 (88 %). Por azar debería ser un 33 %.
- **Cómo:**
  1. **Añadir la prueba `tests/options.test.ts`.** Recorre todas las preguntas creadas con `q()` (`src/curriculum/model.ts`) y falla si la correcta es la más larga en más de un tercio de los casos, en total o por campo.
  2. **Reescribir las opciones:**
     - longitud y nivel de detalle parecidos (±20 %);
     - distractores que representen errores reales: restar el porcentaje a la comisión, olvidar que el día de liberación cuenta, usar la cotización de otra fecha.
  3. **Quitar las opciones que revelan el resultado,** como «Ganaste US$2,40 y pagaste US$3,00» en `reasoning.ts:78`.
  4. **Barajar el orden de las opciones** con la semilla del caso (H1).
- **Por qué:**
  - Las guías clásicas para redactar preguntas de opción múltiple piden opciones de longitud parecida, porque la más larga es una pista conocida [13].
  - Con estas proporciones, una persona puede aprobar el fundamento por la forma de las opciones sin entender el contenido [R1].
- **Fuentes:** [R1], [13].
- **Listo cuando:** la prueba pasa en todos los módulos y la correcta es la más larga como máximo en un tercio de las preguntas.

### H4 · La app muestra «1.050,00», pero rechaza esa misma respuesta

- **Fase:** 1 (semana 2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** —
- **Qué:** la expresión regular de `fees.ts:24` admite un solo separador, pero `fees.ts:41` muestra los montos con punto de miles («Bs 1.050,00»). Si el alumno escribe la respuesta correcta en ese mismo formato, se le dice «máximo de dos decimales» (`LedgerModule.tsx:404`).
- **Cómo:**
  1. **Aceptar en `parseCents` los grupos de miles válidos** con `^\d{1,3}(\.\d{3})+(,\d{1,2})?$`, además de `^\d+(,\d{1,2})?$`.
  2. **Seguir rechazando lo ambiguo,** como «1,200». Hoy no hay interpretaciones erróneas silenciosas y hay que conservarlo.
  3. **Unificar el texto de ayuda** en todos los campos: «Escribe el monto como en tu banco: 1.050,00».
  4. **Pruebas unitarias** de formatos aceptados y rechazados.
  5. **En el formato nuevo,** el teclado de montos (U4) evita escribir separadores.
- **Por qué:**
  - Frustra justo a quien escribe como en su banco, y afecta más a quien tiene menos práctica con los números [R1].
  - Una retroalimentación que explica mal el error es peor que ninguna: la efectiva informa sobre la tarea [10].
- **Fuentes:** [R1], [10].
- **Listo cuando:** «1.050» y «1.050,00» se aceptan en todos los campos y «1,200» se sigue rechazando.

### H5 · La portada invita a El Pulso, pero la página está vacía

- **Fase:** 1 (semanas 3–6) · **Esfuerzo:** S (desarrollo) y M (edición) · **Prioridad:** P0 · **Depende de:** H14, editor
- **Qué:** `approvedIssues = []` (`pulseApproved.ts:4`), pero la portada invita a El Pulso (`main.tsx:569`). Las cinco ediciones de `pulseDrafts.ts`, incluida la de MercadoLibre, tienen `approval: null`.
- **Cómo:**
  1. **Aprobar al menos 4 ediciones** con el flujo de `pulsePolicy.ts` (revisor y fecha) y pasarlas a `pulseApproved.ts`.
  2. **Mostrar la invitación de `main.tsx:569` solo si** `pulseCatalog` tiene ediciones.
  3. **Prueba:** la versión de los alumnos muestra al menos una edición, o no muestra la invitación.
- **Por qué:**
  - Un enlace destacado que lleva a una página vacía rompe la confianza [R1].
  - El Pulso es el paso del lunes del ciclo semanal (T6) [R3].
- **Fuentes:** [R1], [R3].
- **Listo cuando:** hay 4 ediciones aprobadas antes de la semana 6.

### H6 · No se pueden borrar los datos desde la app

- **Fase:** 1 (semana 2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** —
- **Qué:** en `src/` no hay ningún `removeItem` ni opción de reinicio. La app guarda:
  - los hitos `rubicon:*:v1:*`;
  - los diagnósticos;
  - la simulación de ahorro `rubicon:ahorro:v1:simulacion`, que un alumno puede llenar con sus cifras reales.
- **Cómo:**
  1. **Añadir el botón «Borrar mi progreso en este dispositivo»** en «Yo» (hoy en Progreso), con confirmación.
  2. **Borrar todas las claves que empiezan por `rubicon:`** y avisar a las otras pestañas con el evento `storage` o un `BroadcastChannel`.
  3. **Cuando existan U15 y M2,** el mismo botón cancela la suscripción de recordatorios y pide al backend borrar el identificador anónimo.
  4. **Prueba de extremo a extremo:** después de borrar, la app arranca como nueva.
- **Por qué:**
  - En el piloto habrá teléfonos compartidos. Un participante podría heredar el progreso y los montos de otro, y el diagnóstico guarda solo la primera respuesta [R1].
  - Borrar los propios datos es parte del control que protege el hábeas data [78], y las tiendas lo exigen [64][65].
- **Fuentes:** [R1], [64], [65], [78].
- **Listo cuando:** el botón borra todo y la prueba pasa.

### H7 · El service worker puede guardar un `index.html` viejo

- **Fase:** 1 (semana 3) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** H15
- **Qué:** en `scripts/offline.mjs`, `cache.addAll(assets)` descarga los archivos con el modo de caché por defecto. Si el servidor envía `Cache-Control` a `index.html`, el service worker nuevo puede guardar el HTML anterior junto a recursos con otro hash.
- **Cómo:**
  1. **En el evento `install`,** usar `cache.addAll(assets.map(u => new Request(u, { cache: "reload" })))`.
  2. **Servir `index.html` y `sw.js` con `Cache-Control: no-cache`** desde la configuración del servidor.
  3. **Probar una actualización** y una reapertura sin conexión en Playwright.
- **Por qué:**
  - Con `cache: "reload"`, la petición ignora la caché HTTP del navegador [56]. La caché del service worker y la caché HTTP deben coordinarse para no mezclar versiones [55].
  - Si se mezclan, la app puede quedarse en «Cargando el aula…» sin conexión [R1].
- **Fuentes:** [R1], [55], [56].
- **Listo cuando:** cada caché contiene una sola versión coherente, comprobado por la prueba.

### H8 · El service worker responde con la app a cualquier navegación

- **Fase:** 1 (semana 3) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** H7
- **Qué:** en `scripts/offline.mjs`, toda petición `navigate` recibe `index.html`. Sin conexión, abrir `/licenses/react.txt` devuelve la app y no la licencia.
- **Cómo:**
  1. **Usar `index.html` como respaldo solo** para la raíz o para rutas sin extensión: `!/\.[a-z0-9]+$/i.test(url.pathname)`.
  2. **Probar sin conexión** que `/licenses/react.txt` devuelve el texto.
- **Por qué:** los avisos de licencia de las dependencias deben poder leerse, y responder con la app a una ruta que no es suya confunde [R1].
- **Fuentes:** [R1].
- **Listo cuando:** la prueba pasa.

### H9 · Las versiones habitual y editorial comparten caché y datos

- **Fase:** 1 (semana 3) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** H7
- **Qué:** al activarse, cada service worker borra todas las cachés `rubicon-aula-*` que no son la suya. Si las dos versiones están en el mismo dominio, se borran entre sí y además comparten `localStorage`.
- **Cómo:**
  1. **Usar un prefijo por modo en `offline.mjs`:** `rubicon-aula-` y `rubicon-aula-editorial-`. Al activarse, cada versión borra solo las de su prefijo.
  2. **Publicar la versión editorial en otro dominio o subdominio.**
  3. **Aplicar lo mismo a la futura versión Mercosur (M4):** `rubicon-aula-mercosur-`.
- **Por qué:** cada visita a una versión dejaba a la otra sin caché sin conexión [R1].
- **Fuentes:** [R1].
- **Listo cuando:** las dos versiones conviven sin borrarse.

### H10 · Informe de MercadoLibre: las cifras de 2023 están reexpresadas y no se explica

- **Fase:** 1 (semana 4) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:** el 10-K de 2025 presenta para 2023 un margen operativo de 14,61 %. El 10-K original de 2023 informaba 12,60 %. Si el alumno usa el informe de 2023, se le califica «por revisar» sin explicarle por qué (`companyReport.ts:5-11`, `CompanyReport.tsx:200-204`).
- **Cómo:**
  1. **Añadir junto al ejercicio:** «MercadoLibre reexpresó las cifras de 2023; usa la columna 2023 del 10-K de 2025».
  2. **Dar una pista específica** si el alumno escribe 12,60.
  3. **Enlazar los informes oficiales en EDGAR** [81].
- **Por qué:**
  - Que las empresas reexpresen cifras comparativas es una lección real de lectura de informes.
  - Castigar a quien consultó la fuente original enseña lo contrario [R1].
- **Fuentes:** [R1], [81].
- **Listo cuando:** el ejercicio explica la reexpresión y da una pista para 12,60.

### H11 · Informe de MercadoLibre: la pregunta de riesgo se responde copiando

- **Fase:** 1 (semana 4) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** H3
- **Qué:** la opción correcta repite casi literalmente el párrafo anterior (`companyReport.ts:85-98` frente a `CompanyReport.tsx:430-438`).
- **Cómo:** plantear un caso nuevo, por ejemplo dos años con la misma provisión total y cohortes de distinta antigüedad, y preguntar qué dato falta.
- **Por qué:** así se evalúa la transferencia y no el reconocimiento. La práctica que obliga a reconstruir es la que fija lo aprendido [3][R1].
- **Fuentes:** [R1], [3].
- **Listo cuando:** la pregunta no se puede responder copiando texto de la misma pantalla.

### H12 · La convención cambiaria está escondida en un desplegable

- **Fase:** 1 (semana 4) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:** la explicación de «cuántos bolívares compran US$1» y la fórmula del retorno en dólares están dentro de un `<details>` cerrado (`MarketScenarios.tsx:331-337`).
- **Cómo:** mostrar una línea fija junto al resultado: «Cotización = Bs por cada US$1. Si sube, tus bolívares valen menos dólares». D2 la generaliza a toda la app.
- **Por qué:**
  - Es el concepto que más se necesita en Venezuela, porque más del 80 % de los pagos se hacen en bolívares [70].
  - Esconder información imprescindible obliga a buscarla y suma carga mental [8].
- **Fuentes:** [R1], [8], [70].
- **Listo cuando:** la convención se ve sin tocar nada.

### H13 · Radar: el caso 100→80→88 no dice que el saldo sigue por debajo del máximo

- **Fase:** 1 (semana 4) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:** se muestra «Caída máxima · 20 %», pero no que el último cierre sigue por debajo del máximo (`RadarLab.tsx:214-228`).
- **Cómo:**
  1. **Calcular, con las funciones de `portfolio.ts`,** la distancia actual al máximo además de la caída máxima.
  2. **Mostrar:** «El último cierre (US$88) sigue un 12 % por debajo del máximo de US$100».
- **Por qué:**
  - Confundir la recuperación con haber vuelto al punto de partida es un error común [R1].
  - Es contenido real: el IBC cayó 21,79 % en dólares solo en julio de 2026 [68].
- **Fuentes:** [R1], [68].
- **Listo cuando:** todos los casos del Radar muestran las dos cifras.

### H14 · El borrador del BLS no advierte que la cifra es preliminar

- **Fase:** 1 (semana 3) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:** el borrador de `pulseDrafts.ts:25-31` cita −6.000 empleos (publicación del 4 de diciembre de 2026) sin decir que el BLS los revisará el 8 de enero de 2027.
- **Cómo:**
  1. **Añadir al modelo de datos de El Pulso el campo** `estado: "preliminar" | "revisado" | "final"`, con la fecha de la próxima revisión.
  2. **Mostrar la etiqueta** «Estimación preliminar, sujeta a revisión».
  3. **Hacer que `pulsePolicy.ts` rechace la aprobación** de una cifra oficial sin estado.
- **Por qué:**
  - El BLS publica una primera estimación y la revisa dos veces en los dos meses siguientes [80].
  - En esa misma publicación corrigió septiembre en −57.000 y octubre en −21.000 [80][R1].
  - Enseñar que los datos se revisan es parte de leer noticias con criterio.
- **Fuentes:** [R1], [80].
- **Listo cuando:** ninguna cifra preliminar se publica sin su etiqueta.

---

## 5. Bloque U · Una app ligera para principiantes

### U1 · Portada provisional con un solo botón principal

- **Fase:** 1 (semanas 1–2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** —
- **Qué:** mientras llega la ruta completa (U11), la portada abre en el primer módulo del nivel 1 con un único botón grande. El diagnóstico, las repreguntas y los laboratorios pasan a enlaces secundarios.
- **Cómo:**
  1. **En la pantalla `home` de `src/main.tsx`,** dejar un solo botón primario, «Continuar», que lleva al primer hito pendiente de `milestoneKeys` en el orden de niveles de [R3].
  2. **Agrupar las otras 10 tarjetas** debajo, bajo «Más para practicar».
  3. **Cambiar el destino inicial:** hoy abre en el módulo 14 (rendimiento bruto). Debe abrir en «¿Dónde está mi plata?».
  4. **Prueba de extremo a extremo a 390 × 844:** un solo botón primario visible sin desplazar la pantalla.
- **Por qué:**
  - La portada mide 3.791 px y muestra 64 palabras, 8 elementos tocables y 3 llamados a la acción en la primera pantalla [R2].
  - Según la ley de Hick, cuantas más opciones, más se tarda en decidir [45]. Un principiante no sabe por dónde empezar.
  - Empezar por «rendimiento bruto» no es empezar de cero [R2].
- **Fuentes:** [R2], [45].
- **Listo cuando:** hay un único botón primario sin desplazar y el primer toque abre el nivel 1.

### U2 · Activar las 24 preguntas de comprobación que ya están escritas

- **Fase:** 1 (semana 1) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** H3
- **Qué:** `LegacyLesson.tsx` tiene 24 preguntas (3 por cada uno de los 8 módulos de la beta, claves «01» a «08»). La versión habitual las oculta por la condición de la línea 190: `if (!reviewMode || !question) return <>{children}</>;`.
- **Cómo:**
  1. **Cambiar la condición** por `if (!question)`.
  2. **Revisar las 24 preguntas** con la regla de H3 antes de activarlas.
  3. **Prueba de extremo a extremo:** cada lección de la beta muestra su pregunta en la versión habitual.
- **Por qué:**
  - Es la mejora más barata del plan: las lecciones actuales pasan de 0 a 1 interacción por pantalla [R2].
  - Responder mientras se aprende fija más que releer. La práctica de recuperación es una de las dos técnicas de «utilidad alta» en la revisión de Dunlosky [1], y el metaanálisis de Adesope lo confirma [2].
- **Fuentes:** [R2], [1], [2].
- **Listo cuando:** las 24 preguntas aparecen en la versión habitual y pasan la prueba de H3.

### U3 · Etiquetas en lenguaje simple y espacio indivisible antes de «%»

- **Fase:** 1 (semana 1) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:**
  - Renombrar las etiquetas de la interfaz:

    | Hoy | Propuesta |
    |---|---|
    | Microlección | Lección |
    | Reto práctico | Práctica |
    | Competencia lograda / pendiente | ¡Lo lograste! / Por practicar |
    | Pensum completo | Mi ruta |
    | Mi aula | Inicio |

  - Evitar que «10 %» se parta en dos líneas.
- **Cómo:**
  1. **Centralizar los textos de la interfaz** en `src/copy.ts` y reemplazarlos en los componentes.
  2. **Crear una función `pct()`** que ponga un espacio indivisible (` `) entre la cifra y el «%». Lo mismo entre «US$» y la cifra si van separados.
  3. **Añadir una prueba** que busque en los textos visibles un número seguido de un espacio normal y «%».
- **Por qué:**
  - «Pensum», «competencia» y «microlección» son palabras de escuela, no de la vida diaria. El lenguaje claro pide usar las palabras del lector [50].
  - La Fundéu recomienda separar el «%» de la cifra con un espacio [51]. Si ese espacio no es indivisible, el número queda en una línea y el símbolo en otra, como pasa hoy [R2].
- **Fuentes:** [R2], [50], [51].
- **Listo cuando:** ninguna de las 5 etiquetas antiguas aparece en la versión habitual y ningún «%» se separa de su cifra a 320 px.

### U4 · El signo con dos botones: «Gané» o «Perdí»

- **Fase:** 1 (semana 2) · **Esfuerzo:** S · **Prioridad:** P0 · **Depende de:** H4
- **Qué:** en los retos de resultado neto, el usuario elige primero si ganó o perdió y después escribe solo el monto.
- **Cómo:**
  1. **Crear el componente `<MontoConSigno>`:** dos botones grandes y un campo con `inputmode="decimal"`.
  2. **Componer la respuesta** como centavos con signo antes de calificarla, con las mismas funciones de `fees.ts`.
  3. **Si el monto está bien y el signo mal,** decirlo: «El monto está bien; revisa si ganaste o perdiste».
- **Por qué:**
  - Hoy la primera interacción exige escribir un número negativo con decimales sin ayuda, la tarea más difícil del recorrido [R2].
  - Separar el signo reduce la carga mental [8] y permite una retroalimentación sobre el error concreto, que es la más eficaz [10].
  - Duolingo Math también sube la dificultad de los números por etapas [32].
- **Fuentes:** [R2], [8], [10], [32].
- **Listo cuando:** ningún reto pide escribir el «−» a mano y una prueba cubre el error de signo.

### U5 · Una pantalla de cierre que celebra y orienta

- **Fase:** 1 (semana 2) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** —
- **Qué:** hoy, al terminar, la app muestra «Competencia lograda» y dos botones sin relación con lo aprendido («Ver mi progreso» y «Abrir laboratorio bancario»). El cierre nuevo muestra:
  - lo aprendido en una frase;
  - los puntos;
  - la racha, cuando exista (U13);
  - un solo paso siguiente.
- **Cómo:**
  1. **Crear el componente `<Cierre>`** con tres campos: `aprendiste`, `siguiente` (el próximo nodo de la ruta) y `repasoManana` (cuando exista U14).
  2. **Añadir una barra de progreso** arriba en lecciones y retos.
  3. **Dar a los logros nombres cotidianos,** como «Primera comisión descubierta».
  4. **Cuidar los efectos:**
     - la animación es corta y respeta `prefers-reduced-motion`;
     - la vibración es opcional y viene apagada.
- **Por qué:**
  - Notar el propio progreso es uno de los motores más fuertes de la motivación diaria [17].
  - Bien aplicada, la gamificación mejora el aprendizaje: un metaanálisis encontró un efecto de g = 0,49 en los resultados cognitivos [18].
  - Hoy el cierre ofrece dos caminos sin relación con lo que se acaba de aprender [R2].
- **Fuentes:** [R2], [17], [18].
- **Listo cuando:** todas las lecciones y retos terminan en `<Cierre>` con un único paso siguiente.

### U6 · Errores que enseñan: pistas en tres escalones, repetición y requisito previo

- **Fase:** 1 (semanas 2–3) · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** H1
- **Qué:** al fallar, la solución completa ya no aparece de inmediato.
- **Cómo:**
  1. **Primer escalón:** una pista corta que apunta al concepto, por ejemplo «¿Ganaste más o menos de lo que te cobraron?».
  2. **Segundo escalón:** un ejemplo resuelto parecido, con otros números generados por H1.
  3. **Tercer escalón:** la solución del caso. El caso queda «visto» (H1) y el ejercicio vuelve al final de la lección con números nuevos.
  4. **Requisito previo:** si alguien falla dos veces el mismo concepto, la app ofrece una tarjeta del requisito previo (campo `requiere` en el contenido).
  5. **Sin corazones ni bloqueos.**
- **Por qué:**
  - La retroalimentación funciona mejor cuando informa sobre la tarea y el proceso, no solo «correcto» o «incorrecto» [10].
  - Los ejemplos resueltos que se van retirando poco a poco ayudan a pasar de estudiar a resolver solo [9].
  - Mostrar la solución de entrada es justo lo que abre la puerta a H1 [R1].
  - Duolingo cambió los corazones por energía en 2025 porque los principiantes se quedaban sin poder seguir [31]. Brilliant devuelve al concepto previo cuando hace falta [34].
- **Fuentes:** [R1], [R2], [9], [10], [31], [34].
- **Listo cuando:** ningún error muestra la solución al primer fallo y el ejercicio fallado vuelve con otros números.

### U7 · Motor de tarjetas y reglas de lección comprobadas por código

- **Fase:** 1 (semanas 3–6) · **Esfuerzo:** XL · **Prioridad:** P0 · **Depende de:** H15, H1
- **Qué:** un formato único para todas las lecciones:
  - 4 minutos;
  - de 8 a 10 interacciones;
  - 25 palabras como máximo por pantalla;
  - una pregunta en la primera pantalla;
  - el término técnico solo después de entender la idea.
- **Cómo:**
  1. **`src/lesson/cards.ts` define los tipos de tarjeta,** como unión discriminada:
     - `pregunta`: elegir una opción;
     - `deslizar`: mover un control y ver el efecto;
     - `binaria`: Gané o Perdí, Verdadero o Falso;
     - `teclado`: monto con signo (U4);
     - `ordenar`;
     - `completar`;
     - `concepto`: 25 palabras como máximo y un botón «Entendido»;
     - `decision`: elegir y tocar el dato que decide (reemplaza el fundamento largo, H2);
     - `cierre` (U5).
  2. **`src/lesson/LessonPlayer.tsx` reproduce la lección:**
     - una tarjeta por pantalla, con barra de progreso;
     - respuesta inmediata en cada toque;
     - escalones de pista (U6);
     - cola de ejercicios fallados al final.
  3. **`src/lesson/lint.ts` revisa cada lección,** ejecutado por `tests/lessons.test.ts`. La compilación falla si:
     - la lección tiene menos de 8 o más de 10 interacciones;
     - una pantalla pasa de 25 palabras;
     - la primera tarjeta no es una pregunta;
     - un término del glosario aparece antes de su tarjeta `concepto`;
     - la respuesta correcta es la más larga en más de un tercio de las preguntas (H3);
     - hay un monto en bolívares sin fecha (D2).
  4. **El orden de las opciones se baraja** con la semilla del caso (H1).
  5. **`LegacyLesson` convive con el motor nuevo** hasta que se convierta cada módulo.
- **Por qué:**
  - Hoy cada lección son 3 pantallas de unas 70 palabras y 0 interacciones [R2].
  - La memoria de trabajo es limitada: una idea por pantalla reduce la carga [8].
  - Preguntar antes de explicar mejora lo que se aprende después (efecto del pretest) [4], y recuperar fija más que releer [1][3].
  - Brilliant y Duolingo piden una interacción en cada pantalla [32][34].
  - Las reglas se comprueban con código para que el contenido nuevo no vuelva a ser pesado.
- **Fuentes:** [R2], [1], [3], [4], [8], [32], [34].
- **Listo cuando:** el motor reproduce el módulo piloto (U8) y la revisión de lecciones corre en la integración continua.

### U8 · Contenido de los cuatro niveles en el formato nuevo

- **Fase:**
  - 1 (semanas 5–6): módulo piloto;
  - 2 (semanas 7–12): niveles 1 y 2;
  - 3: nivel 3;
  - 4: nivel 4.
- **Esfuerzo:** XL (pedagogía) · **Prioridad:** P0 (niveles 1–3) y P1 (nivel 4) · **Depende de:** U7, D1, Q3
- **Qué:** convertir los 24 módulos al formato de tarjetas, ordenados por dificultad. El nivel 1 empieza por «¿Dónde está mi plata?».
- **Cómo:**
  1. **Piloto:** el módulo 14, con las 9 tarjetas ya diseñadas en [R2] §5.4 (US$15 al 10 %, comisión de US$2, casa A con cobro fijo frente a casa B con 1 %).
  2. **Plantilla de cada módulo** [R3] §6.3:
     1. pregunta cotidiana;
     2. manipular algo;
     3. ejemplo resuelto en 3 pantallas;
     4. 6 ejercicios con números distintos;
     5. decisión con dato;
     6. cierre.
  3. **La dificultad sube dentro de la lección:** primero números enteros, luego decimales y al final dos monedas con tasa.
  4. **Reutilizar lo bueno de `courses.ts`:** los casos y distractores buenos, corregidos según H3.
  5. **Revisión y aprobación de cada módulo** (Q3) antes de llegar a la versión de los alumnos.
- **Por qué:**
  - El contenido actual es correcto, pero está escrito para leer [R2].
  - Ordenar por dificultad y no por tema permite que quien no sabe nada avance sin bloquearse [R3].
  - Mantener la dificultad en una franja donde se acierta casi siempre, pero no siempre, es lo que más acelera el aprendizaje [11].
- **Fuentes:** [R2], [R3], [11].
- **Listo cuando:** cada nivel está convertido, aprobado y pasa la revisión de lecciones, y de 5 a 8 jóvenes completan el nivel 1 sin ayuda (P1).

### U9 · El primer minuto: tres preguntas y a practicar

- **Fase:** 2 (semanas 7–8) · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** U7, U10
- **Qué:** sin crear cuenta, tres preguntas y la primera lección empieza al instante:
  1. **¿Qué quieres lograr?** Que me alcance la plata · Ahorrar en dólares · Empezar a invertir.
  2. **¿Cuánto sabes?** Nada · Algo · Ya invierto (busquemos tu nivel).
  3. **¿Cuánto tiempo al día?** 3 · 5 · 10 minutos.
- **Cómo:**
  1. **Mostrar la pantalla `#bienvenida`** solo si no existe `rubicon:perfil:v1`.
  2. **Guardar en el dispositivo** la meta, el nivel declarado, los minutos por día y la fecha.
  3. **La meta elige el primer caso:** un cobro, un ahorro o una comisión.
  4. **«Ya invierto» lanza el diagnóstico** (U10).
  5. **Todo se puede cambiar en «Yo».**
- **Por qué:**
  - Una meta concreta y elegida por la persona aumenta el esfuerzo y la persistencia [14].
  - Duolingo pregunta «¿empiezas de cero o buscamos tu nivel?» antes de la primera lección [33].
  - No pedir cuenta es un acierto de Rubicon que hay que mantener [R2].
- **Fuentes:** [R2], [14], [33].
- **Listo cuando:** de abrir la app a la primera interacción de una lección hay 4 toques y 60 segundos como máximo.

### U10 · Diagnóstico, cuatro niveles, pruebas de dominio y dominio que puede bajar

- **Fase:** 2 (semanas 7–12) · **Esfuerzo:** L · **Prioridad:** P0 · **Depende de:** U7, H1
- **Qué:**
  - **Un diagnóstico de 8 preguntas,** 2 por nivel, asigna el nivel inicial.
  - **Cada nivel termina con una prueba mixta.**
  - **El dominio puede bajar:** un módulo dominado vuelve a «practicado» si después se falla.
- **Cómo:**
  1. **Crear `src/levels.ts` con los 4 niveles de [R3]:**
     1. Mi dinero en dólares;
     2. Ahorrar y protegerme;
     3. Entender la bolsa de Caracas;
     4. Decidir e invertir.
  2. **Generalizar el diagnóstico** que ya guarda la primera respuesta en el módulo 14. Incluye las 3 preguntas de Lusardi y Mitchell (interés, inflación y diversificación) adaptadas a dólares.
  3. **Tres estados por módulo:** nuevo → practicado → dominado. Las pruebas mixtas vuelven a preguntar por módulos dominados, con variantes nuevas (H1).
  4. **Migrar las claves antiguas:** los hitos `rubicon:*:v1:mastered` pasan a «dominado» sin perder progreso.
- **Por qué:**
  - Khan Academy usa niveles de dominio que suben y bajan con preguntas nuevas [35], e informa que la cantidad de práctica predice el aprendizaje [36].
  - Las 3 preguntas son el estándar internacional, lo que permite comparar con otros países [23][24].
  - Mezclar módulos en una prueba enseña a distinguir qué tipo de problema se tiene delante [7].
- **Fuentes:** [R3], [7], [23], [24], [35], [36].
- **Listo cuando:**
  - el diagnóstico asigna un nivel;
  - cada nivel tiene su prueba;
  - las claves antiguas se migran sin perder progreso.

### U11 · Portada = ruta con un botón y cuatro pestañas

- **Fase:** 2 (semanas 8–10) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** U1, U10, U13
- **Qué:**
  - **Arriba:** racha, meta del día y nivel.
  - **En el centro:** un camino de nodos (lección → lección → repaso → prueba) con un solo botón, «Continuar».
  - **Abajo, cuatro pestañas:** Aprender · Practicar · El Pulso · Yo.
- **Cómo:**
  1. **Añadir rutas en `hashScreen()` de `src/main.tsx`:**
     - `#aprender`, la ruta por defecto;
     - `#practicar`;
     - la ruta actual de El Pulso;
     - `#yo`.

     Las rutas antiguas (`#pensum`, `#progreso` y las de los laboratorios) siguen funcionando y se asignan a su pestaña.
  2. **Repartir las 11 tarjetas de la portada:**
     - laboratorios, Radar, El Enjambre y repaso van a «Practicar»;
     - progreso, ajustes, privacidad y borrado van a «Yo».
  3. **La barra de pestañas** tiene etiquetas de texto (no solo iconos) y áreas táctiles de al menos 24 × 24 px (WCAG 2.5.8).
  4. **La portada cabe en 390 × 844** sin desplazar la pantalla.
- **Por qué:**
  - Material Design y Apple recomiendan una barra inferior de 3 a 5 destinos para las secciones principales [46][47]. Con 4 se cubre todo sin recargar.
  - Una sola acción principal reduce el tiempo de decisión [45].
  - La portada actual mide 3.791 px [R2].
- **Fuentes:** [R2], [45], [46], [47], [48].
- **Listo cuando:** la portada no necesita desplazamiento a 390 × 844 y una prueba confirma que los enlaces antiguos siguen funcionando.

### U12 · Glosario tocable y «primero la palabra de la calle»

- **Fase:** 2 (semanas 9–10) · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** U7
- **Qué:** cada término técnico va subrayado y, al tocarlo, muestra una definición de una línea con un ejemplo en dólares. Primero se explica la idea con palabras cotidianas y después se dice su nombre técnico.
- **Cómo:**
  1. **Crear `src/glossary.ts`.** Cada entrada tiene el término, una definición de 20 palabras como máximo, un ejemplo y la lección donde se presenta.
  2. **Empezar por los términos más frecuentes en el código:**
     - ETF (65 apariciones);
     - bono (62);
     - patrimonio (31);
     - vencimiento (29);
     - liquidez, rendimiento bruto y neto, comisión, tasa BCV e IBC.
  3. **Crear un componente `<Termino>` accesible:** un botón con `aria-expanded` que se cierra con Escape.
  4. **Añadir «Yo › Mis palabras»** con los términos aprendidos.
  5. **La revisión de lecciones (U7)** impide usar un término antes de su tarjeta `concepto`.
  6. **Reemplazar el enlace externo** de `InstrumentsModule` por el glosario interno.
- **Por qué:**
  - El criterio 3.1.3 de WCAG pide un mecanismo para conocer el significado de palabras inusuales y jerga [49].
  - La norma ISO de lenguaje claro pide que el lector entienda lo que encuentra a la primera [50].
  - Los textos en estilo conversacional enseñan mejor que los formales [12].
  - Hoy no hay glosario dentro de la app [R2].
- **Fuentes:** [R2], [12], [49], [50].
- **Listo cuando:** los 30 términos más frecuentes tienen definición y se pueden tocar en todas las lecciones.

### U13 · Racha flexible y meta diaria

- **Fase:** 2 (semanas 9–10) · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** U7
- **Qué:**
  - una lección o un repaso completo al día mantiene la racha;
  - 2 protectores gratis;
  - celebraciones a los 3, 7 y 30 días;
  - la meta diaria viene de U9.
- **Cómo:**
  1. **Crear `src/habit/streak.ts`.** Usa la fecha local del dispositivo y guarda en `rubicon:racha:v1` los días, la última fecha y los protectores.
  2. **Solo cuenta terminar una lección o un repaso,** no abrir la app.
  3. **Funciona sin conexión.**
  4. **Si la racha se pierde,** un mensaje sin culpa invita a empezar de nuevo y el récord se conserva.
  5. **Pruebas unitarias** de cambio de fecha, de zona horaria y de día saltado con protector.
- **Por qué:**
  - Duolingo, el referente en hábito, tenía 64,9 millones de usuarios diarios en el tercer trimestre de 2026 [28]. Allí, quien llega a 7 días de racha tiene 3,6 veces más probabilidad de terminar el curso [29].
  - Contar solo la práctica real evita una métrica vacía [R2].
  - Los protectores bajan la presión: si un día se va la luz o internet, no se pierde todo.
- **Fuentes:** [R2], [28], [29].
- **Listo cuando:** la racha sobrevive a un día sin conexión y no avanza solo por abrir la app.

### U14 · Repaso espaciado de 1 minuto

- **Fase:** 2 (semanas 10–12) · **Esfuerzo:** L · **Prioridad:** P0 · **Depende de:** H1, U7
- **Qué:** los ejercicios fallados, y una muestra de los acertados, vuelven a los 1, 3 y 7 días con números nuevos: «Tienes 3 tarjetas para repasar».
- **Cómo:**
  1. **Crear `src/habit/review.ts`** con cajas tipo Leitner de 1, 3, 7 y 21 días. Para cada tarjeta guarda en `rubicon:repaso:v1` el ejercicio, la semilla, la caja y la fecha de vencimiento.
  2. **Cada repaso genera una variante nueva** con H1.
  3. **Mostrar el repaso** como un nodo en la ruta (U11) y como aviso en la portada.
  4. **Después del piloto,** ajustar los intervalos con un modelo de «vida media» como el de Duolingo [6].
- **Por qué:**
  - Espaciar la práctica mejora la retención a largo plazo frente a concentrarla [5]. Es la otra técnica de «utilidad alta» según Dunlosky [1].
  - Los efectos de la educación financiera se desvanecen con el tiempo si no se refuerzan [22].
  - Hoy no hay ningún repaso [R2].
- **Fuentes:** [R2], [1], [5], [6], [22].
- **Listo cuando:** un error de hoy reaparece mañana con otros números y las pruebas unitarias del calendario pasan.

### U15 · Recordatorio a la hora que elige el usuario e invitación a instalar

- **Fase:** 2 (calendario, semanas 11–12) y 3 (Web Push, semanas 15–17) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** M1 (para Web Push), A3
- **Qué:** la app pregunta «¿A qué hora practicas?» y envía un recordatorio diario a esa hora, con mensajes que rotan y como máximo uno al día.
- **Cómo:**
  1. **Sin backend (fase 2):** un botón «Añadir a mi calendario» genera un archivo `.ics` con un evento diario (`RRULE:FREQ=DAILY`) a la hora elegida y un enlace a la app.
  2. **Con Web Push (fase 3):**
     - la suscripción se hace con la Push API y claves VAPID;
     - el backend (M1) guarda la suscripción y la hora, y envía una vez al día;
     - el service worker generado por `scripts/offline.mjs` incorpora los manejadores `push` y `notificationclick`.
  3. **Invitar a instalar la app** al terminar la primera lección: en Android, con `beforeinstallprompt`; en iPhone, con instrucciones para «Añadir a pantalla de inicio».
  4. **Rotar los mensajes:**
     - cada plantilla descansa antes de repetirse;
     - el envío se detiene si el usuario no abre la app en 7 días.
  5. **Apagar en un toque** desde «Yo». Borrar el progreso (H6) también cancela la suscripción.
- **Por qué:**
  - Decidir de antemano cuándo se hará algo («intención de implementación») aumenta mucho la probabilidad de hacerlo [15].
  - Un aviso en el momento justo es el disparador que convierte la intención en acción [16].
  - En Duolingo, un algoritmo que rota plantillas y las deja descansar subió un 2 % la retención de usuarios nuevos [30].
  - En iPhone, Web Push solo funciona con la app instalada en la pantalla de inicio (iOS 16.4 o posterior) [57][60]. Por eso se invita a instalarla y el calendario queda como alternativa.
- **Fuentes:** [15], [16], [30], [57], [58], [59], [60], [61].
- **Listo cuando:**
  - Android y un iPhone con la app instalada reciben el recordatorio a la hora elegida;
  - se puede apagar en un toque.

### U16 · Personaje con voz venezolana cercana (opcional)

- **Fase:** 2 (semanas 11–12) · **Esfuerzo:** M (diseño) · **Prioridad:** P2 · **Depende de:** U5
- **Qué:** un personaje original que acompaña los cierres, las pistas y los recordatorios. Es simpático sin ser infantil, porque el público tiene de 18 a 30 años.
- **Cómo:**
  1. **Escribir una guía de voz de una página:** tuteo, frases cortas, venezolanismos moderados y nunca culpa.
  2. **Ilustrar de 6 a 8 estados:** saluda, piensa, celebra, anima.
  3. **Usarlo solo en momentos clave,** nunca dentro de un ejercicio.
  4. **Diseñarlo desde cero,** sin parecerse a la mascota de ninguna otra app.
- **Por qué:**
  - El estilo conversacional y cercano mejora la comprensión y la transferencia frente al tono formal [12].
  - Da identidad propia frente a competidores con un tono más institucional [R3].
- **Fuentes:** [R3], [12].
- **Listo cuando:** Mercosur aprueba la guía de voz y el personaje aparece en cierres y recordatorios.

### U17 · Ligas opcionales (después del lanzamiento)

- **Fase:** después · **Esfuerzo:** L · **Prioridad:** P2 · **Depende de:** M1, M2
- **Qué:** grupos de unas 30 personas que puntúan la constancia (lecciones y repasos completos), no la velocidad ni los aciertos. Se pueden apagar.
- **Cómo:**
  1. **Requiere un seudónimo y el backend** (M1).
  2. **Se lanza como experimento A/B** sobre los usuarios del lanzamiento antes de activarlo para todos.
- **Por qué:**
  - Las tablas de clasificación pueden afectar el rendimiento de algunos grupos por comparación social [19].
  - Puntuar la velocidad induce a adivinar [20].
  - Por eso son opcionales, puntúan la constancia y se prueban con un experimento antes de generalizarlas [63].
- **Fuentes:** [19], [20], [63].
- **Listo cuando:** el experimento muestra que no baja la retención de quienes quedan abajo en la tabla.

---

## 6. Bloque D · Dólares primero, bolívares con fecha

### D1 · Módulo de tasas `src/money/rate.ts`

- **Fase:** 1 (semanas 3–5) · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** H15
- **Qué:** una tabla de tasas BCV por fecha y una conversión entre bolívares y dólares exacta y probada.
- **Cómo:**
  1. **Definir el tipo** `Tasa = { fecha: "AAAA-MM-DD"; bsPorUsd: { num: bigint; den: bigint }; fuente: string }`. Por ejemplo, 932,0864 se guarda como `num = 9320864n` y `den = 10000n`.
  2. **Crear `bsAUsdCents()` y `usdABsCents()`** con BigInt y una única regla de redondeo, documentada: al centavo más cercano.
  3. **Crear `tasaDelDia(fecha)`.** Si no hay tasa para ese día, usa la del día hábil anterior y lo dice.
  4. **Escribir pruebas con las cifras ya publicadas:**
     - Bs 2.600 a 932,0864 = US$2,79;
     - 932,0864 / 301,3709 = 3,0928, es decir, en 2026 el dólar subió 209 % y el bolívar perdió 67,7 % de su valor en dólares.
  5. **Convertir las series de precios sesión por sesión,** a la tasa de cada día.
- **Por qué:**
  - Entre enero y noviembre de 2026 la inflación acumulada fue de 258,2 %, y en el año el dólar subió 209 %. Con eso, un monto en bolívares sin fecha no significa nada [66][67].
  - Guardar la tasa como fracción de enteros mantiene la exactitud que la app ya tiene con centavos y BigInt [R1].
  - Finve convierte sesión por sesión a la tasa de cada día [68].
- **Fuentes:** [R1], [R3], [66], [67], [68].
- **Listo cuando:** las pruebas de conversión y redondeo pasan, incluidas las cifras de [R3].

### D2 · Dólares primero y bolívares con fecha en toda la interfaz

- **Fase:** 1–2 · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** D1, H12
- **Qué:**
  - Todo saldo, meta o resultado se muestra en dólares.
  - El bolívar aparece solo cuando el dinero se mueve de verdad en bolívares, y siempre con la tasa y su fecha.
- **Cómo:**
  1. **Crear el componente `<MontoBs>`,** que muestra por ejemplo: «Bs 2.600 · US$2,79 a la tasa BCV del 2 de diciembre de 2026 (932,0864)».
  2. **Poner una línea fija de convención** junto a cada resultado cambiario, que extiende H12: «Cotización = Bs por cada US$1. Si sube, tus bolívares valen menos dólares».
  3. **La revisión de lecciones (U7)** rechaza un monto en bolívares sin fecha.
- **Por qué:**
  - Más del 80 % de las transacciones en Venezuela se hacen en bolívares [70], aunque la gente piense y ahorre en dólares.
  - Las acciones de la BVC cotizan en bolívares [69].
  - Ignorar el bolívar sería irreal; mostrarlo sin fecha sería engañoso [R3].
- **Fuentes:** [R3], [69], [70].
- **Listo cuando:** ningún monto en bolívares aparece sin fecha, comprobado por la revisión de lecciones.

### D3 · Lecciones que solo se aprenden en Venezuela

- **Fase:** 2–3 · **Esfuerzo:** L (pedagogía) · **Prioridad:** P1 · **Depende de:** D1, D2, U7
- **Qué:** casos que enseñan el error más caro y más común: medir el rendimiento en bolívares.
- **Cómo:**
  1. **Caso estrella del nivel 3:** «El IBC subió 322 % en 2026. ¿Ganaste 322 %?». En dólares, a tasa BCV, fue un +35,93 %.
  2. **Nivel 1:** «Te pagaron en bolívares por pago móvil: ¿cuántos dólares tienes de verdad?».
  3. **Nivel 2:** el dividendo en bolívares que se come la inflación.
  4. **La brecha cambiaria:** qué tasa se usa para valorar, cuál para comprar dólares y cuánto cuesta la diferencia (12–15 % en agosto de 2026).
  5. **Todos los casos usan tasas fechadas** de D1.
- **Por qué:**
  - En 2026 el IBC subió 322 % en bolívares, pero 35,93 % en dólares [68][69]. La brecha bajó al 12–15 % [71].
  - Ningún competidor lo enseña con ejercicios [R3].
  - La educación financiera funciona mejor cuando está cerca de decisiones reales del alumno [22].
- **Fuentes:** [R3], [22], [68], [69], [71].
- **Listo cuando:** los casos están en los niveles 1 a 3, con tasas fechadas y aprobados por cumplimiento.

### D4 · Tasa al día, con fecha visible y sin conexión

- **Fase:** 3 (semanas 13–14) · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** D1, M1
- **Qué:** El Pulso, el Radar y la cartera de práctica usan la tasa semanal más reciente. Los ejercicios usan la tasa fija de la fecha del caso.
- **Cómo:**
  1. **Publicar `public/data/tasas.json`,** o servirlo desde M1, con fecha, numerador, denominador y fuente. El editor lo actualiza con la publicación del BCV [72].
  2. **El service worker guarda la tasa.** Sin conexión se muestra la última, con «tasa del <fecha>».
  3. **Si la tasa tiene más de 7 días,** se muestra un aviso visible.
  4. **El teléfono del usuario no consulta al BCV,** por privacidad y estabilidad.
- **Por qué:**
  - Con una inflación de 3,7 % en un solo mes (noviembre de 2026) [67], una semana cambia los números. La fecha visible evita conclusiones falsas.
  - La app ya funciona sin conexión y debe seguir así [R1].
- **Fuentes:** [R1], [67], [72].
- **Listo cuando:** la tasa se actualiza sin publicar una versión nueva de la app y su fecha se ve en todas partes.

---

## 7. Bloque T · Las cuatro herramientas

### T1 · El Pulso v2: publicado, fechado y con calendario

- **Fase:** 1 (primeras ediciones, semanas 3–6) y 3 (v2, semanas 13–18) · **Esfuerzo:** L · **Prioridad:** P0 · **Depende de:** H5, H14, A2, editor
- **Qué:** 2 o 3 ediciones diarias por semana y 1 dominical. Cada edición lleva fuente, fecha, un ejercicio y un enlace a su módulo.
- **Cómo:**
  1. **Llevar un calendario editorial** en `docs/calendario-pulso.md`, con un editor responsable y un revisor de Mercosur.
  2. **Ampliar el modelo de datos** con:
     - la fuente;
     - la fecha del dato;
     - el estado: preliminar, revisado o final (H14);
     - la tasa usada (D1).
  3. **La aprobación de `pulsePolicy.ts` sigue siendo obligatoria.** Una prueba falla si se publica una edición sin aprobación.
  4. **Usar fuentes venezolanas:**
     - los resúmenes semanales y hechos relevantes de la BVC [69];
     - la tasa y la inflación del BCV [72];
     - los estados financieros de los emisores.
  5. **Formato de cada edición:** 60 segundos de lectura, 1 pregunta y 1 enlace. Es el paso del lunes del ciclo (T6).
- **Por qué:**
  - Hoy no hay ninguna edición aprobada y la portada invita a una página vacía (H5) [R1].
  - Un dato real breve con una pregunta conecta la teoría con la semana del usuario. La educación «justo a tiempo», cerca de la decisión, funciona mejor que la lejana [22].
- **Fuentes:** [R1], [R3], [22], [69], [72].
- **Listo cuando:**
  - hay al menos 4 ediciones aprobadas antes de la semana 6 y al menos 8 antes del piloto;
  - el calendario se cumple 4 semanas seguidas.

### T2 · El Enjambre v2: en producción, con 12 escenarios y calibración

- **Fase:** 3 (semanas 13–18) · **Esfuerzo:** XL · **Prioridad:** P1 · **Depende de:** U7, A2, Q3
- **Qué:** hoy El Enjambre (`src/curriculum/Swarm.tsx`) tiene 2 escenarios (E01 y E02) y solo existe en la vista editorial. Pasa a producción con 12 escenarios, 3 por nivel, y mide la calibración.
- **Cómo:**
  1. **Sacarlo de la condición editorial** una vez aprobado su contenido (Q3).
  2. **Escribir escenarios venezolanos:**
     - el rumor de WhatsApp sobre una acción;
     - «subió 300 %» en bolívares;
     - el dividendo que se come la inflación;
     - la acción que nadie compra cuando quieres vender.
  3. **El flujo de cada escenario:**
     1. predecir;
     2. decir cuán seguro estás, de 50 a 100 %;
     3. ver la nueva evidencia de las 3 voces;
     4. actualizar la respuesta;
     5. «Cambiar una condición».
  4. **Medir la calibración** con la puntuación de Brier y mostrar un gráfico «tu seguridad frente a tus aciertos».
  5. **Guardar el progreso** con claves versionadas `rubicon:enjambre:v1:*`.
- **Por qué:**
  - El exceso de confianza es uno de los sesgos mejor documentados [26].
  - En inversión se paga caro: en datos de más de 35.000 hogares, los hombres operaron un 45 % más que las mujeres, y ese exceso les restó más rentabilidad [25].
  - Un entrenamiento breve en probabilidades mejoró la precisión y la calibración de los pronósticos en el torneo de Mellers y Tetlock [27].
  - Ninguna app del mercado venezolano mide la calibración [R3].
- **Fuentes:** [R3], [25], [26], [27].
- **Listo cuando:** los 12 escenarios están aprobados y en producción, y la calibración se muestra después de 5 escenarios.

### T3 · Radar v2: modo «bolsa de Caracas» con liquidez y riesgo cambiario

- **Fase:** 3 (semanas 13–18) · **Esfuerzo:** XL · **Prioridad:** P1 · **Depende de:** D1, D4, A4
- **Qué:** se mantiene el modo ficticio para enseñar (Cacao, Telar, Solar y Río) y se añade un modo con unas 10 acciones de la BVC, precios semanales en dólares y una cartera de US$100.
- **Cómo:**
  1. **Ampliar `src/portfolio.ts`,** que ya calcula la concentración (HHI), `shockImpact` y `maximumDrawdown`, con dos funciones:
     - `liquidezDias(posicion, volumenReciente)`: cuántos días de negociación harían falta para vender la posición;
     - `descomponerRetorno(...)`: cuánto del resultado en bolívares es inflación y cuánto es ganancia real en dólares.
  2. **Convertir los precios sesión por sesión** a la tasa BCV de cada fecha (D1).
  3. **Verificar los cálculos con el anuario de Finve:** el IBC subió +35,93 % en dólares en 2026.
  4. **Mostrar el aviso educativo** (A2) y la etiqueta «datos pasados».
  5. **Incluir la lección de H13:** la caída máxima y la distancia actual al máximo.
  6. **Las otras 5 dimensiones del Radar Plus** quedan para después del lanzamiento.
- **Por qué:**
  - En 2026 la BVC negoció US$99 millones y el 52 % fue en una sola acción [68]. Liquidez y concentración son el riesgo principal que un principiante no ve.
  - El IBC cayó 21,79 % en dólares solo en julio de 2026 [68]: las caídas son contenido real.
  - El riesgo cambiario es lo que separa +322 % de +36 % (D3).
- **Fuentes:** [R3], [68].
- **Listo cuando:** los cálculos coinciden con el anuario y cumplimiento aprueba los textos.

### T4 · Cartera de práctica viva

- **Fase:** 3 (semanas 15–18) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** T3, D4
- **Qué:** la cartera de US$100 del Radar sigue existiendo y cambia cada semana con precios reales: «¿Cómo le fue a tu cartera esta semana?».
- **Cómo:**
  1. **Guardar la cartera en el dispositivo,** en `rubicon:cartera:v1`.
  2. **Actualizarla cada lunes** con los precios semanales (D4).
  3. **Permitir rebalancear una vez por semana como máximo,** para no operar por impulso.
  4. **Sin dinero real, sin premios por ganar y sin confeti por operar.** Se celebra entender (por ejemplo, explicar por qué cayó), no el rendimiento.
  5. **Enlazar con El Enjambre del martes** (T6).
- **Por qué:**
  - eToro, Webull e Investopedia usan carteras virtuales para practicar sin riesgo [37][38][39].
  - Pero premiar la operación es peligroso: Massachusetts acusó a Robinhood de usar la gamificación para empujar a inexpertos a operar. Robinhood quitó el confeti en 2021 y pagó US$7,5 millones en 2024 [42][43][44].
  - Operar más se asocia con peores resultados [25].
- **Fuentes:** [25], [37], [38], [39], [42], [43], [44].
- **Listo cuando:** la cartera se actualiza cada semana y ninguna recompensa depende de operar.

### T5 · Newsletter «Radar Semanal» por correo y por canal de WhatsApp

- **Fase:** 4 (semanas 19–22) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** M1, A3, T1
- **Qué:** cada domingo llega:
  - un dato de la semana en dólares;
  - un resumen de «Empresa bajo la lupa»;
  - un ejercicio de 1 minuto;
  - un enlace de vuelta al punto exacto de la ruta.
- **Cómo:**
  1. **La suscripción (M1)** tiene doble confirmación, baja en un toque y registro del consentimiento.
  2. **Usar una plantilla fija de 4 bloques,** con la misma revisión editorial que El Pulso.
  3. **Publicar la versión corta en el canal de WhatsApp de Mercosur,** que es de difusión en un solo sentido.
  4. **Los enlaces llevan un parámetro de campaña** sin datos personales, por ejemplo `#aprender?origen=radar-semanal`.
  5. **El newsletter no lleva el progreso personal:** la personalización ocurre dentro de la app.
- **Por qué:**
  - Es el paso del domingo del ciclo semanal y recupera a quien no abrió la app esa semana [R3].
  - Mercosur ya atiende a sus clientes por WhatsApp [75], y los canales de WhatsApp permiten esa difusión en más de 150 países [82].
  - La educación cercana al momento de decidir funciona mejor [22].
- **Fuentes:** [R3], [22], [75], [82].
- **Listo cuando:** se han enviado 4 ediciones a tiempo y se miden las bajas y los clics.

### T6 · El ciclo semanal que une las cuatro herramientas

- **Fase:** 3–4 · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** T1–T5
- **Qué:**

  ```
  Lunes            El Pulso: un dato real de la BVC o del BCV, en dólares, con fuente
  Martes           El Enjambre: tres voces discuten ese dato
  Miércoles        Radar: el efecto sobre la cartera de práctica
  Jueves a sábado  Lección y repaso del nivel, con los errores de la semana
  Domingo          Newsletter: resumen, ejercicio y enlace para volver
  ```

- **Cómo:**
  1. **Una tarjeta «Esta semana»** en la portada muestra el paso del día.
  2. **Cada pieza enlaza a la siguiente** con enlaces directos por hash.
  3. **El calendario editorial fija un tema** por semana.
  4. **Si el usuario se salta un día,** el paso sigue disponible toda la semana.
- **Por qué:**
  - Conecta herramientas que hoy son islas [R3].
  - Volver al mismo tema varias veces en la semana, en formatos distintos, es práctica espaciada y variada [5][7].
- **Fuentes:** [R3], [5], [7].
- **Listo cuando:** el ciclo completo se publica 4 semanas seguidas.

---

## 8. Bloque M · Backend, datos e integración con Mercosur

### M1 · Backend mínimo

- **Fase:** 3 (semanas 13–16) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** A3
- **Qué:** un servicio pequeño con solo cuatro usos:
  - las suscripciones de Web Push (U15);
  - el newsletter (T5);
  - las estadísticas anónimas (M2);
  - los datos de tasas y precios (D4, T3).
- **Cómo:**
  1. **Una función sin servidor con una base Postgres pequeña** [R3].
  2. **Endpoints:**
     - `POST` y `DELETE /push`;
     - `POST /newsletter`, con doble confirmación;
     - `POST /eventos`, en lotes;
     - `GET /datos/tasas`;
     - `GET /datos/precios`.
  3. **No guardar nombres, correos ni teléfonos.** La única excepción es el correo del newsletter, que se guarda aparte.
  4. **Claves VAPID y secretos** fuera del repositorio.
  5. **Aplicar la política de retención** (A3) y el borrado por identificador (H6).
- **Por qué:**
  - Web Push necesita un servidor que envíe los mensajes firmados con claves VAPID [58][59].
  - El newsletter necesita suscripciones con consentimiento, y el panel de Mercosur necesita agregados.
  - Todo lo demás sigue en el dispositivo, como hoy [R1].
- **Fuentes:** [R1], [R3], [58], [59].
- **Listo cuando:**
  - los endpoints están desplegados y probados;
  - pasan una revisión básica de seguridad;
  - no hay datos personales en los registros.

### M2 · Estadísticas anónimas y panel para Mercosur

- **Fase:** 4 (semanas 19–22) · **Esfuerzo:** L · **Prioridad:** P1 · **Depende de:** M1, A3
- **Qué:** eventos anónimos, enviados solo con consentimiento, y un panel agregado para Mercosur. Los eventos son:
  - lección iniciada y terminada;
  - acierto al primer intento;
  - repaso hecho;
  - nivel dominado;
  - día de racha;
  - recordatorio activado.
- **Cómo:**
  1. **Un identificador aleatorio** generado en el dispositivo, sin relación con el nombre ni el correo. Se borra con H6.
  2. **Los eventos se guardan sin conexión** y se envían en lotes.
  3. **El panel muestra:**
     - usuarios activos por semana;
     - el embudo de la primera lección;
     - la retención a 1, 7 y 30 días;
     - el dominio por nivel;
     - el cambio entre la prueba inicial y la final.
  4. **No se muestra ningún grupo de menos de 20 personas.**
  5. **Sin consentimiento no se envía nada.**
- **Por qué:**
  - Sin datos no se puede demostrar que la app es mejor (A1) ni mejorar con experimentos [63].
  - El hábeas data protege el control de cada persona sobre sus datos [78][79]. Minimizar y agregar reduce el riesgo.
- **Fuentes:** [63], [78], [79].
- **Listo cuando:** el panel muestra las métricas de P3 sin datos individuales.

### M3 · Botón «Abrir mi cuenta en Mercosur»

- **Fase:** 4 · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** A2, U10
- **Qué:** al dominar el nivel 3, aparece un botón que lleva al portal de Mercosur.
- **Cómo:**
  1. **Un enlace externo** que avisa que se sale de la app y no transmite datos personales.
  2. **Aparece solo después del nivel 3, y en «Yo».** Nunca en medio de una lección.
  3. **El toque se cuenta solo con consentimiento** (M2).
- **Por qué:**
  - Es el valor de negocio para Mercosur [R3]. Ponerlo después del nivel 3 asegura que quien abre la cuenta entiende qué compra y cómo puede perder.
  - La app nunca recibe órdenes ni saldos, así que queda fuera de la intermediación [76].
- **Fuentes:** [R3], [76].
- **Listo cuando:** el botón aparece solo al dominar el nivel 3 y no transmite datos.

### M4 · Modelo comercial de la versión Mercosur

- **Fase:** 0 (decisión) y 4 (implementación) · **Esfuerzo:** S · **Prioridad:** P1 · **Depende de:** A1
- **Qué:** la app es gratis para el usuario y Mercosur paga una licencia institucional. La página de planes con Plus a US$2,99 (`src/PlansPage.tsx`) se oculta o se adapta en la versión Mercosur.
- **Cómo:**
  1. **Crear un modo de compilación `--mode mercosur`,** con la marca compartida y sin `PlansPage`.
  2. **Nada del núcleo de aprendizaje queda detrás de un pago.**
  3. **Si algún día hay suscripción,** cancelar debe ser tan fácil como suscribirse.
- **Por qué:**
  - Cobrar al alumno añade fricción justo con la audiencia que Mercosur quiere atraer. La versión institucional ya está prevista en `docs/planes.md` [R3].
  - Los cobros poco claros tienen costo legal: la FTC obligó a Cleo a pagar US$17 millones en 2025 [40].
- **Fuentes:** [R3], [40].
- **Listo cuando:** la versión Mercosur no muestra planes de pago.

### M5 · Inicio de sesión con Mercosur y certificado de nivel (después del piloto)

- **Fase:** después · **Esfuerzo:** L · **Prioridad:** P2 · **Depende de:** M1, A3, pedido de Mercosur
- **Qué:** entrar con la cuenta de Mercosur y obtener un certificado de nivel, solo con consentimiento explícito.
- **Cómo:**
  1. **Inicio de sesión con OpenID Connect,** si Mercosur tiene un proveedor de identidad.
  2. **Un certificado PDF verificable.**
  3. **Un consentimiento separado.**
- **Por qué:** solo tiene sentido si Mercosur lo pide. Mientras tanto, el progreso local evita pedir datos sin necesidad [R3][78].
- **Fuentes:** [R3], [78].
- **Listo cuando:** Mercosur lo solicita y cumplimiento lo aprueba.

---

## 9. Bloque Q · Calidad continua

### Q1 · Presupuesto de peso y pruebas en teléfonos de gama baja

- **Fase:** 1 (semanas 4–6) y continuo · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** H15
- **Qué:** hoy toda la app es un solo archivo JavaScript de 415 KB (124 KB comprimido). Cada herramienta nueva lo haría crecer.
- **Cómo:**
  1. **Dividir el código por rutas** con `React.lazy`: Radar, El Enjambre, El Pulso, el informe de empresa y los laboratorios.
  2. **Fijar el presupuesto en la integración continua:**
     - primera carga de 150 KB de JavaScript comprimido como máximo;
     - 3 segundos como máximo hasta la primera lección, en un Android de gama baja con 3G simulado.
  3. **Probar a mano en 2 o 3 Android de gama baja** con red intermitente, antes de cada ronda con usuarios.
- **Por qué:**
  - Los datos móviles son caros y la conexión es intermitente [R3].
  - Un presupuesto de rendimiento evita que la app se vuelva pesada sin que nadie lo note [62].
  - La auditoría pidió esta prueba antes del piloto [R1].
- **Fuentes:** [R1], [R3], [62].
- **Listo cuando:** la integración continua falla si se pasa el presupuesto.

### Q2 · Accesibilidad WCAG 2.2 AA

- **Fase:** continuo · **Esfuerzo:** M · **Prioridad:** P1 · **Depende de:** H15
- **Qué:** además de la prueba automática de axe (H15):
  - áreas táctiles de al menos 24 × 24 px;
  - foco visible y buen contraste;
  - animaciones que respetan `prefers-reduced-motion`;
  - retroalimentación que no depende solo del color (verde o rojo, más icono y texto);
  - tarjetas nuevas que funcionan con lector de pantalla.
- **Cómo:**
  1. **Una lista de comprobación por cada tipo de tarjeta** del motor (U7).
  2. **Una revisión manual con TalkBack y VoiceOver** en cada fase.
- **Por qué:**
  - WCAG 2.2 es el estándar de referencia [48].
  - Si el verde y el rojo de las tarjetas no van acompañados de texto, las personas con daltonismo no saben si acertaron.
- **Fuentes:** [48], [53].
- **Listo cuando:** axe no encuentra violaciones graves y la revisión manual de cada fase está aprobada.

### Q3 · Aprobación obligatoria de todo el contenido

- **Fase:** 1 · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** A2
- **Qué:** extender la aprobación que ya existe para El Pulso (`pulsePolicy.ts`) a las lecciones, los escenarios del Enjambre, los casos del Radar y el newsletter.
- **Cómo:**
  1. **Añadir a cada pieza el campo** `aprobacion: { revisor, fecha, version } | null`.
  2. **La versión de los alumnos excluye lo no aprobado,** como ya hace `approvedIssues`.
  3. **Una prueba falla** si un contenido con empresa real no tiene la aprobación de cumplimiento.
  4. **El contenido redactado con ayuda de IA** se marca y necesita revisión experta.
- **Por qué:**
  - La app enseña sobre inversión con la marca de una casa de bolsa regulada [76]. Un error, o una frase que suene a recomendación, tiene costo legal y de confianza.
  - El mecanismo ya existe y funciona en El Pulso [R1].
- **Fuentes:** [R1], [76].
- **Listo cuando:** ningún contenido sin aprobación llega a la versión de los alumnos.

---

## 10. Bloque P · Usuarios reales, piloto y lanzamiento

### P1 · Pruebas de usabilidad con 5 a 8 jóvenes

- **Fase:** 1 (semana 6) y 2 (semana 12) · **Esfuerzo:** S por ronda · **Prioridad:** P0 · **Depende de:** H6, U7
- **Qué:** observar a jóvenes de 18 a 30 años con poca experiencia financiera usando la app en sus propios teléfonos.
- **Cómo:**
  1. **Dar tareas fijas:**
     - empezar;
     - terminar la primera lección;
     - encontrar el repaso;
     - entender un monto en bolívares.
  2. **Pedir que piensen en voz alta** y medir el tiempo, los errores y los bloqueos.
  3. **Seguir el protocolo de `docs/piloto-beta.md`** y borrar los datos entre participantes (H6).
- **Por qué:**
  - Con 5 personas por ronda aparecen la mayoría de los problemas de usabilidad, y conviene hacer varias rondas pequeñas en lugar de una grande [52].
  - La auditoría lista las preguntas que solo se responden con alumnos reales [R1].
- **Fuentes:** [R1], [52].
- **Listo cuando:** en la ronda de la semana 12, de 5 a 8 personas completan el nivel 1 sin ayuda.

### P2 · Piloto con 60 a 100 jóvenes de Mercosur

- **Fase:** 4 (semanas 21–24) · **Esfuerzo:** L · **Prioridad:** P0 · **Depende de:** M2 y todas las mejoras P0
- **Qué:** 4 semanas de uso con prospectos y clientes jóvenes de Mercosur, con su consentimiento.
- **Cómo:**
  1. **Secuencia:** prueba inicial (A5), 4 semanas de uso, prueba final y un caso nuevo a los 7 días.
  2. **Un experimento A/B** donde sea ético y posible, por ejemplo recordatorio activado por defecto frente a desactivado.
  3. **Desplegar desde un commit fijado.**
  4. **Dar soporte por WhatsApp.**
- **Por qué:**
  - Un metaanálisis de 76 ensayos aleatorizados muestra que la educación financiera tiene efectos causales positivos en el conocimiento y la conducta, pero el tamaño depende de cada programa. Hay que medir el nuestro [21].
  - Los experimentos controlados separan el efecto de la app del ruido [63].
- **Fuentes:** [21], [63].
- **Listo cuando:** hay datos completos de al menos 60 personas.

### P3 · Métricas y metas

Las metas son hipótesis que el piloto debe validar, no promesas. Se firman en A1.

| Métrica | Cómo se mide | Meta inicial | Por qué | Fuente |
|---|---|---|---|---|
| Terminan la primera lección | Porcentaje de quienes la empiezan | 80 % o más | Mide si el arranque es ligero. | [R2] |
| Aciertos al primer intento | Ejercicios acertados sin pista | Entre 60 % y 85 % por lección | Más bajo frustra; más alto aburre. | [11] |
| Retención a 1, 7 y 30 días | Porcentaje que vuelve | Línea base en el piloto | Mide el hábito. | [63] |
| Llegan a 7 días de racha | Porcentaje de usuarios | Línea base | Es el mejor predictor según Duolingo. | [29] |
| Caso nuevo a los 7 días | Acierto en una variante nueva frente al acierto al terminar | 60 % o más | Mide retención real, no memoria. | [5], [R2] |
| Prueba inicial frente a final | 8 preguntas, incluidas las 3 de Lusardi y Mitchell | Mejora significativa | Se puede comparar con otros países. | [21], [23] |
| Caso estrella del IBC | Porcentaje que responde en dólares | Pasar de minoría a mayoría | Es el error más caro. | [R3] |
| Bloqueos por formato numérico | Personas que no avanzan por el formato | 0 | Corrige H4. | [R1] |
| Recordatorio activado | Porcentaje que lo elige | Línea base | Mide el compromiso con el hábito. | [30] |
| Calibración en El Enjambre | Puntuación de Brier antes y después de 5 escenarios | Mejora | Ataca el exceso de confianza. | [27] |
| Toques en «Abrir mi cuenta» | Porcentaje de quienes dominan el nivel 3, con consentimiento | Línea base | Mide el valor para Mercosur. | [R3] |
| Peso de la primera carga | KB de JavaScript comprimido | 150 KB como máximo | Los datos móviles son caros. | [62] |

### P4 · Informe, ajuste y lanzamiento

- **Fase:** 5 (semanas 25–26) · **Esfuerzo:** M · **Prioridad:** P0 · **Depende de:** P2
- **Qué:**
  - un informe del piloto con los resultados frente a las metas;
  - las correcciones de lo que falló;
  - la decisión de lanzamiento.
- **Cómo:**
  1. **Analizar cada métrica de P3.**
  2. **Priorizar una lista de ajustes.**
  3. **Obtener la aprobación de Mercosur.**
  4. **Definir el plan posterior al lanzamiento:** U17, M5 y las 5 dimensiones restantes del Radar.
- **Por qué:** es el criterio de salida acordado en [R3]. Lanzar sin mirar los datos repetiría el problema de juzgar por gusto.
- **Fuentes:** [R3], [63].
- **Listo cuando:** Mercosur aprueba el informe.

---

## 11. Lo que no haremos, y por qué

| No haremos | Por qué | Fuente |
|---|---|---|
| Puntuar por velocidad | Induce a adivinar en lugar de pensar. | [20] |
| Corazones o vidas que bloquean la lección | Los principiantes se quedan a mitad de camino. Duolingo los cambió por energía en 2025. | [31] |
| Notificaciones que culpan | La mejora de Duolingo vino de rotar plantillas, no de la culpa. Una marca financiera depende de la confianza. | [30] |
| Confeti o premios por operar en la cartera de práctica | Es la gamificación que sancionó el regulador de Massachusetts. | [42][43][44] |
| Dinero real o recompensas en cripto | Coinbase cerró su programa de recompensas por aprender. | [41] |
| Recomendar valores o personalizar inversiones | Requiere autorización de SUNAVAL. | [76] |
| Publicar contenido generado con IA sin revisión experta | Lo impide Q3. | [76] |
| Rachas que cuentan con solo abrir la app | Sería una métrica vacía. | [R2] |
| Ligas obligatorias | La comparación social puede perjudicar a quien queda abajo. | [19] |
| Pedir una cuenta antes de la primera lección | Añade fricción. Hoy no se pide y hay que mantenerlo. | [R2] |
| Consultar al BCV desde el teléfono del usuario | Por privacidad y estabilidad, la tasa llega desde el servidor (D4). | [72] |

---

## 12. Equipo

| Rol | Dedicación | Bloques |
|---|---|---|
| Producto y pedagogía (tú) | Tiempo completo | A, U8, D3, P |
| Desarrollo front-end | Tiempo completo, 26 semanas | H, U, D1–D2, T2–T4, Q |
| Backend | Medio tiempo, semanas 13–24 | M1, M2, U15 (Web Push), D4 |
| Editor financiero | Medio tiempo desde la semana 3 (primeras ediciones) y desde la semana 13 (calendario completo) | T1, T5, contenido de D3 |
| Diseño visual y personaje | Medio tiempo, semanas 3–14 | U5, U7, U11, U16 |
| Cumplimiento de Mercosur | Revisiones puntuales, con plazo fijado en A1 | A2, Q3, niveles 3 y 4, T1, T5 |
| Facilitador del piloto | Semanas 19–24 | P1, P2 |

No estimo costos porque dependen de tarifas que no conozco.

---

## 13. Riesgos y planes B

| Riesgo | Probabilidad | Impacto | Plan B |
|---|---|---|---|
| No se consigue licencia de precios de la BVC | Media | Alto | Precios públicos con retraso, o el Radar solo en modo ficticio [R3]. |
| No hay editor para El Pulso | Media | Alto | Mínimo de 1 edición dominical y 2 diarias por semana, con un analista de Mercosur como revisor [R3]. |
| Pocos usuarios de iPhone instalan la app y no reciben Web Push | Alta | Medio | Recordatorio por calendario (`.ics`), newsletter y canal de WhatsApp [57]. |
| El mercado cae durante el piloto | Media | Bajo | Convertirlo en lección con el Radar (H13, T3) [68]. |
| El alcance supera al equipo | Alta | Alto | Recortar primero las P2 (U16, U17, M5) y luego simplificar T2, T3 y T5 (sección 2.4). |
| Cumplimiento tarda en aprobar | Media | Alto | Plazos firmados en A1. Los niveles 1 y 2, menos sensibles, se aprueban primero. |
| Cortes de luz y conexión | Alta | Medio | App sin conexión, racha con protectores y lecciones de 4 minutos. |
| Que «mejor» se juzgue por gusto | Media | Alto | A1, A5 y P3: métricas firmadas y línea base. |

---

## 14. Lista de tareas por fase

Para copiar en el gestor de proyectos.

### Fase 0 · Acuerdo (semanas 1–2)

- [ ] A1 · Firmar el documento de alcance, métricas y responsables
- [ ] A2 · Obtener el dictamen regulatorio y escribir `docs/reglas-editoriales.md`
- [ ] A3 · Publicar la política de datos y definir los consentimientos
- [ ] A4 · Cerrar el acuerdo de precios de la BVC (o elegir el plan B) y la fuente de la tasa
- [ ] A5 · Aplicar la prueba inicial y el recorrido comparado con la plataforma de Mercosur
- [ ] M4 · Decidir el modelo comercial (licencia institucional)

### Fase 1 · Base sólida (semanas 1–6)

**Semana 1**

- [ ] H15 · Código en `main`, integración continua con Node 24, Playwright contra el puerto 4173 y axe
- [ ] U2 · Activar las 24 preguntas de `LegacyLesson.tsx` (línea 190)
- [ ] U3 · Etiquetas nuevas y espacio indivisible antes de «%»
- [ ] U1 · Portada con un botón que abre el nivel 1 (semanas 1–2)

**Semana 2**

- [ ] H2 · Fundamento activo en producción y prueba contra el puerto 4173
- [ ] H4 · `parseCents` acepta «1.050,00» y el mensaje de formato está unificado
- [ ] H6 · Botón «Borrar mi progreso en este dispositivo»
- [ ] U4 · Signo con botones «Gané» y «Perdí»
- [ ] U5 · Pantalla de cierre con un solo paso siguiente
- [ ] H1 · Variantes paramétricas, registro de intentos y nueva regla de dominio (semanas 2–4)
- [ ] H3 · Opciones reequilibradas y `tests/options.test.ts` (semanas 2–3)
- [ ] U6 · Pistas en tres escalones y ejercicio fallado que vuelve (semanas 2–3)

**Semanas 3 y 4**

- [ ] H7, H8, H9 · Correcciones del service worker
- [ ] H14 · Estado preliminar en El Pulso
- [ ] H10, H11, H12, H13 · Correcciones de contenido
- [ ] D1 · `src/money/rate.ts` con pruebas (semanas 3–5)
- [ ] U7 · Motor de tarjetas y revisión automática de lecciones (semanas 3–6)

**Semanas 3 a 6**

- [ ] H5 / T1 · 4 ediciones de El Pulso aprobadas
- [ ] Q1 · División del código por rutas y presupuesto de peso
- [ ] Q3 · Aprobación obligatoria de todo el contenido
- [ ] D2 · Componente `<MontoBs>` y regla de «sin Bs sin fecha»
- [ ] U8 · Módulo 14 en tarjetas (semanas 5–6)
- [ ] P1 · Primera ronda de usabilidad (semana 6)

### Fase 2 · Niveles 1 y 2 y hábito (semanas 7–12)

- [ ] U8 · 12 módulos de los niveles 1 y 2 convertidos y aprobados
- [ ] U9 · Primer minuto con 3 preguntas
- [ ] U10 · Diagnóstico de 8 preguntas, niveles, pruebas de dominio y migración de claves
- [ ] U11 · Portada en forma de ruta con 4 pestañas
- [ ] U12 · Glosario tocable con 30 términos
- [ ] U13 · Racha flexible y meta diaria
- [ ] U14 · Repaso espaciado
- [ ] U15 · Recordatorio por calendario (`.ics`)
- [ ] U16 · Personaje y guía de voz (opcional)
- [ ] D3 · Casos venezolanos de los niveles 1 y 2
- [ ] P1 · Segunda ronda de usabilidad: el nivel 1 se completa sin ayuda (semana 12)

### Fase 3 · Herramientas v2 y nivel 3 (semanas 13–18)

- [ ] M1 · Backend mínimo
- [ ] D4 · Tasa al día con fecha visible
- [ ] T1 · El Pulso v2 con calendario y 8 ediciones aprobadas
- [ ] T2 · El Enjambre en producción con 12 escenarios y calibración
- [ ] T3 · Radar en modo bolsa de Caracas (liquidez y riesgo cambiario)
- [ ] T4 · Cartera de práctica viva
- [ ] T6 · Tarjeta «Esta semana» y enlaces del ciclo
- [ ] U15 · Web Push e invitación a instalar
- [ ] U8 · Nivel 3 convertido y aprobado por cumplimiento

### Fase 4 · Newsletter, panel y piloto (semanas 19–24)

- [ ] T5 · Newsletter por correo y canal de WhatsApp
- [ ] M2 · Estadísticas anónimas y panel para Mercosur
- [ ] M3 · Botón «Abrir mi cuenta en Mercosur»
- [ ] M4 · Versión `--mode mercosur` sin planes de pago
- [ ] U8 · Nivel 4 convertido
- [ ] P2 · Piloto con 60 a 100 jóvenes (semanas 21–24)

### Fase 5 · Ajuste y lanzamiento (semanas 25–26)

- [ ] P4 · Informe del piloto, ajustes y aprobación de Mercosur

### Después del lanzamiento

- [ ] U17 · Ligas opcionales, como experimento
- [ ] M5 · Inicio de sesión con Mercosur y certificado de nivel
- [ ] T3 · Las 5 dimensiones restantes del Radar
- [ ] U14 · Intervalos de repaso ajustados con los datos del piloto

---

## Fuentes

Consultadas el 9 de diciembre de 2026, salvo que se indique otra fecha. Las cifras de terceros se citan tal como las publica cada fuente.

**Documentos del proyecto**

- [R1] Auditoría externa del commit `732a0eb`: [`AUDITORIA-732a0eb.md`](AUDITORIA-732a0eb.md)
- [R2] Revisión de la experiencia para principiantes: [`REVISION-EXPERIENCIA-PRINCIPIANTES.md`](REVISION-EXPERIENCIA-PRINCIPIANTES.md)
- [R3] Propuesta para Mercosur Casa de Bolsa: [`PROPUESTA-MERCOSUR-CASA-DE-BOLSA.md`](PROPUESTA-MERCOSUR-CASA-DE-BOLSA.md)

**Aprendizaje, evaluación y motivación**

1. Dunlosky, Rawson, Marsh, Nathan y Willingham, «Improving Students' Learning With Effective Learning Techniques», *Psychological Science in the Public Interest* (2013). https://journals.sagepub.com/doi/10.1177/1529100612453266
2. Adesope, Trevisan y Sundararajan, «Rethinking the Use of Tests: A Meta-Analysis of Practice Testing», *Review of Educational Research* (2017). https://journals.sagepub.com/doi/10.3102/0034654316689306
3. Roediger y Karpicke, «Test-Enhanced Learning», *Psychological Science* (2006). https://doi.org/10.1111/j.1467-9280.2006.01693.x
4. Richland, Kornell y Kao, «The Pretesting Effect: Do Unsuccessful Retrieval Attempts Enhance Learning?», *Journal of Experimental Psychology: Applied* (2009). https://doi.org/10.1037/a0016496
5. Cepeda, Pashler, Vul, Wixted y Rohrer, «Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis», *Psychological Bulletin* (2006). https://doi.org/10.1037/0033-2909.132.3.354
6. Settles y Meeder, «A Trainable Spaced Repetition Model for Language Learning», ACL (2016). https://aclanthology.org/P16-1174/
7. Rohrer y Taylor, «The Shuffling of Mathematics Problems Improves Learning», *Instructional Science* (2007). https://doi.org/10.1007/s11251-007-9015-8
8. Sweller, «Cognitive Load During Problem Solving: Effects on Learning», *Cognitive Science* (1988). https://doi.org/10.1207/s15516709cog1202_4
9. Renkl y Atkinson, «Structuring the Transition From Example Study to Problem Solving in Cognitive Skill Acquisition: A Cognitive Load Perspective», *Educational Psychologist* (2003). https://doi.org/10.1207/S15326985EP3801_3
10. Wisniewski, Zierer y Hattie, «The Power of Feedback Revisited: A Meta-Analysis of Educational Feedback Research», *Frontiers in Psychology* (2020). https://doi.org/10.3389/fpsyg.2019.03087
11. Wilson, Shenhav, Straccia y Cohen, «The Eighty Five Percent Rule for Optimal Learning», *Nature Communications* (2019). https://www.nature.com/articles/s41467-019-12552-4
12. Ginns, Martin y Marsh, «Designing Instructional Text in a Conversational Style: A Meta-analysis», *Educational Psychology Review* (2013). https://doi.org/10.1007/s10648-013-9228-0
13. Haladyna, Downing y Rodriguez, «A Review of Multiple-Choice Item-Writing Guidelines for Classroom Assessment», *Applied Measurement in Education* (2002). https://doi.org/10.1207/S15324818AME1503_5
14. Locke y Latham, «Building a Practically Useful Theory of Goal Setting and Task Motivation», *American Psychologist* (2002). https://doi.org/10.1037/0003-066X.57.9.705
15. Gollwitzer y Sheeran, «Implementation Intentions and Goal Achievement: A Meta-analysis of Effects and Processes», *Advances in Experimental Social Psychology* (2006). https://doi.org/10.1016/S0065-2601(06)38002-1
16. Fogg, «Fogg Behavior Model». https://www.behaviormodel.org/
17. Amabile y Kramer, «The Power of Small Wins», *Harvard Business Review* (2011). https://hbr.org/2011/05/the-power-of-small-wins
18. Sailer y Homner, «The Gamification of Learning: a Meta-analysis», *Educational Psychology Review* (2020). https://link.springer.com/article/10.1007/s10648-019-09498-w
19. Christy y Fox, «Leaderboards in a virtual classroom: A test of stereotype threat and social comparison explanations for women's math performance», *Computers & Education* (2014). https://www.sciencedirect.com/science/article/abs/pii/S0360131514001195
20. Wang y Tahir, «The effect of using Kahoot! for learning – A literature review», *Computers & Education* (2020). https://dl.acm.org/doi/10.1016/j.compedu.2020.103818

**Educación financiera y conducta del inversionista**

21. Kaiser, Lusardi, Menkhoff y Urban, «Financial Education Affects Financial Knowledge and Downstream Behaviors», NBER Working Paper 27057. https://www.nber.org/system/files/working_papers/w27057/w27057.pdf
22. Fernandes, Lynch y Netemeyer, «Financial Literacy, Financial Education, and Downstream Financial Behaviors», *Management Science* (2014). https://doi.org/10.1287/mnsc.2013.1849
23. Lusardi y Mitchell, «The Economic Importance of Financial Literacy: Theory and Evidence», *Journal of Economic Literature* (2014). https://doi.org/10.1257/jel.52.1.5
24. Klapper, Lusardi y van Oudheusden, «Financial Literacy Around the World: Insights from the Standard & Poor's Ratings Services Global Financial Literacy Survey» (2015). Venezuela: 25 %. https://gflec.org/wp-content/uploads/2015/11/Finlit_paper_16_F2_singles.pdf
25. Barber y Odean, «Boys Will Be Boys: Gender, Overconfidence, and Common Stock Investment», *Quarterly Journal of Economics* (2001). https://doi.org/10.1162/003355301556400
26. Moore y Healy, «The Trouble With Overconfidence», *Psychological Review* (2008). https://doi.org/10.1037/0033-295X.115.2.502
27. Mellers et al., «Psychological Strategies for Winning a Geopolitical Forecasting Tournament», *Psychological Science* (2014). https://pubmed.ncbi.nlm.nih.gov/24659192/

**Productos de referencia**

28. Duolingo, carta a accionistas del T3 2026 (SEC). https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm
29. Duolingo, «How Duolingo's streak builds habit». https://blog.duolingo.com/how-duolingo-streak-builds-habit/
30. Yancey y Settles, «A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications», KDD 2020 (Duolingo). https://research.duolingo.com/papers/yancey.kdd20.pdf
31. Duolingo, «Energy». https://blog.duolingo.com/duolingo-energy/
32. Duolingo, «Developing Duolingo Math». https://blog.duolingo.com/developing-math/
33. Descripción de «Start from scratch / Find my level» en Duolingo (fuente secundaria). https://getslova.com/blog/airlearn-vs-duolingo/
34. Brilliant, «How Brilliant teaches». https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/
35. Khan Academy, cómo funcionan los niveles de dominio. https://support.khanacademy.org/hc/en-us/articles/5548760867853--How-do-Khan-Academy-s-Mastery-levels-work
36. Khan Academy, estudios de eficacia. https://blog.khanacademy.org/multiple-studies-show-khan-academy-drives-learning-gains-evidence-for-our-platforms-effectiveness/
37. eToro, cuenta virtual. https://www.etoro.com/en-us/trading/demo-account/
38. Webull, paperTrade. https://www.webull.com/paper-trading
39. Investopedia Simulator. https://www.investopedia.com/simulator/
40. FTC, acuerdo con Cleo AI (marzo de 2025). https://www.ftc.gov/news-events/news/press-releases/2025/03/cash-advance-company-cleo-ai-agrees-pay-17-million-result-ftc-lawsuit-charging-it-deceives-consumers
41. Coinbase, fin de Learning Rewards. https://help.coinbase.com/coinbase/getting-started/getting-started-with-coinbase/learning-rewards-faq-and-terms
42. CNBC, «Robinhood gets rid of confetti feature amid scrutiny over gamification of investing» (31 de marzo de 2021). https://www.cnbc.com/2021/03/31/robinhood-gets-rid-of-confetti-feature-amid-scrutiny-over-gamification.html
43. Massachusetts Securities Division, demanda administrativa contra Robinhood Financial LLC, E-2020-0047 (2020). https://www.sec.state.ma.us/divisions/securities/download/MSD-Robinhood-Financial-LLC-Complaint-E-2020-0047.pdf
44. Reuters, «Robinhood settles Massachusetts regulators' trading case for $7.5 million» (18 de enero de 2024). https://www.reuters.com/legal/transactional/robinhood-settles-massachusetts-regulators-trading-case-75-million-2024-01-18/

**Diseño, accesibilidad y lenguaje**

45. Laws of UX, «Hick's Law». https://lawsofux.com/hicks-law/
46. Material Design 3, «Navigation bar: guidelines». https://m3.material.io/components/navigation-bar/guidelines
47. Apple, Human Interface Guidelines, «Tab bars». https://developer.apple.com/design/human-interface-guidelines/tab-bars
48. W3C, Web Content Accessibility Guidelines (WCAG) 2.2. https://www.w3.org/TR/WCAG22/
49. W3C, «Understanding Success Criterion 3.1.3: Unusual Words». https://www.w3.org/WAI/WCAG22/Understanding/unusual-words.html
50. ISO 24495-1:2023, «Plain language — Part 1: Governing principles and guidelines». https://www.iso.org/standard/78907.html
51. FundéuRAE, «El % se escribe separado de la cifra a la que acompaña». https://www.fundeu.es/recomendacion/el-se-escribe-separado-de-la-cifra-a-la-que-acompana-802/
52. Nielsen, «Why You Only Need to Test with 5 Users», Nielsen Norman Group (2000). https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/

**Técnica**

53. Deque, axe-core y @axe-core/playwright. https://github.com/dequelabs/axe-core · https://www.npmjs.com/package/@axe-core/playwright
54. Playwright, «Web server». https://playwright.dev/docs/test-webserver
55. web.dev, «Service worker caching and HTTP caching». https://web.dev/articles/service-worker-caching-and-http-caching
56. MDN, «Request: cache property». https://developer.mozilla.org/en-US/docs/Web/API/Request/cache
57. WebKit, «Web Push for Web Apps on iOS and iPadOS» (2023). https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
58. IETF, RFC 8292, «Voluntary Application Server Identification (VAPID) for Web Push». https://datatracker.ietf.org/doc/html/rfc8292
59. MDN, «Push API». https://developer.mozilla.org/en-US/docs/Web/API/Push_API
60. OneSignal, Web Push en iOS 16.4 para apps en la pantalla de inicio. https://onesignal.com/blog/how-ios16-mobile-web-push-updates-change-the-game-for-web-first-companies/
61. IETF, RFC 5545, «Internet Calendaring and Scheduling Core Object Specification (iCalendar)». https://datatracker.ietf.org/doc/html/rfc5545
62. web.dev, «Performance budgets 101». https://web.dev/articles/performance-budgets-101
63. Kohavi, Tang y Xu, *Trustworthy Online Controlled Experiments*, Cambridge University Press (2020). https://doi.org/10.1017/9781108653985
64. Google Play, «Understanding Google Play's app account deletion requirements». https://support.google.com/googleplay/android-developer/answer/13327111
65. Apple, App Review Guidelines, 5.1.1 (v). https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage

**Venezuela, mercado y regulación**

66. Finanzas Digital, «Tasa de Cambio BCV 02 de enero de 2026: 301,3709 Bs/USD». https://finanzasdigital.com/tasa-de-cambio-bcv-02-enero-2026/
67. Finanzas Digital, «BCV registra una inflación de 3,7 % en noviembre» (1 de diciembre de 2026) y tasa del 2 de diciembre de 2026 (932,0864 Bs/USD). https://finanzasdigital.com/inflacion-venezuela-noviembre-2026/ · https://finanzasdigital.com/tasa-de-cambio-bcv-02-diciembre-2026/
68. Finve, «Anuario 2026 de la bolsa de Caracas» (datos al 8 de diciembre de 2026). https://www.finve.net/anuario-2026
69. Bolsa de Valores de Caracas, «Resumen del mercado (30 de noviembre al 4 de diciembre de 2026)». https://www.bolsadecaracas.com/resumen-del-mercado-30-de-noviembre-al-4-de-diciembre-de-2026/
70. Bitácora Económica, «Transacciones en bolívares superan el 80 %», citando a Ecoanalítica (20 de mayo de 2025). https://bitacoraeconomica.com/transacciones-en-bolivares-supera-desdolarizacion/
71. News Digitales, «Venezuela reduce la brecha cambiaria al menor nivel de 2026». https://www.newsdigitales.com/internacionales/342147-venezuela-reduce-la-brecha-cambiaria-al-menor-nivel-de-2026/
72. Banco Central de Venezuela, sitio oficial (tipo de cambio de referencia e INPC). https://www.bcv.org.ve/
73. Bolsa de Valores de Caracas, «Mercosur Casa de Bolsa lanzó app para operaciones bursátiles» (28 de junio de 2024). https://www.bolsadecaracas.com/mercosur-casa-de-bolsa-lanzo-app-para-operaciones-bursatiles/
74. Con Café, «La casa de bolsa Mercosur realiza la primera operación en tiempo real desde su app móvil conectada a la BVC» (22 de abril de 2025). https://www.con-cafe.com/2025/04/22/la-casa-de-bolsa-mercosur-realiza-la-primera-operacion-en-tiempo-real-desde-su-app-movil-conectada-a-la-bvc/
75. Mercosur Casa de Bolsa, sitio oficial (fragmentos indexados; el 9 de diciembre de 2026 respondía con error 522). https://mercosur.com.ve/
76. Badell & Grau, «Normas Relativas a la Autorización y Registro de los Corredores Públicos de Valores y Asesores de Inversión». https://badellgrau.com/normas-relativas-a-la-autorizacion-y-registro-de-los-corredores-publicos-de-valores-y-asesores-de-inversion/
77. SUNAVAL, recordatorio al público sobre intermediarios autorizados (Instagram). https://www.instagram.com/p/DdzvBxqIfL6/
78. Acceso a la Justicia, «Hábeas data». https://accesoalajusticia.org/glossary/habeas-data/
79. Badell & Grau, «Sala Constitucional del TSJ estableció el Habeas Data como mecanismo para la protección de datos personales». https://badellgrau.com/sala-constitucional-del-tsj-establecio-el-habeas-data-como-mecanismo-para-la-proteccion-de-datos-personales/
80. U.S. Bureau of Labor Statistics, «Nonfarm Payroll Employment: Revisions between over-the-month estimates». https://www.bls.gov/web/empsit/cesnaicsrev.htm
81. SEC EDGAR, informes 10-K de MercadoLibre, Inc. (CIK 0001099590). https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001099590&type=10-K
82. Meta, «WhatsApp Channels Are Going Global» (septiembre de 2023). https://about.fb.com/news/2023/09/whatsapp-channels-global-launch/
