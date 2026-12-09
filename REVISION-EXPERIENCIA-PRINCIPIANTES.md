# Rubicon frente a los mejores: cómo hacerla ligera y que la gente quiera volver

Fecha: 9 de diciembre de 2026

Base: el código de Rubicon en el commit `732a0eb`, recorrido como un usuario nuevo, comparado con apps internacionales de finanzas y de educación.

---

## 0. Cómo lo hice

1. **Recorrí la app como un principiante.** Usé la distribución habitual, que es la que verá un usuario real, en una pantalla de teléfono de 390 × 844. No elegí nada antes de entrar: toqué el botón principal y seguí el camino que propone la app.
2. **Medí cada pantalla:** palabras, toques hasta la primera interacción, tipo de interacción, qué pasa al fallar, qué pasa al acertar y qué invita a volver.
3. **Revisé el contenido de los 24 módulos en el código:** jerga, cantidad de preguntas por lección y mecánicas de hábito.
4. **Comparé con 14 referentes** investigados por tres agentes y verificados en sus fuentes:
   - **Educación:** Duolingo, Brilliant, Khan Academy, Mimo, Sololearn y Kahoot.
   - **Finanzas:** Zogo, Cleo, Acorns Early, Greenlight, Investopedia Simulator, eToro, Robinhood y Webull.

No hice pruebas con usuarios reales. Las puntuaciones de 0 a 5 son una valoración propia.

---

## 1. Veredicto

**El contenido es bueno; el problema está en el formato.** Rubicon es más riguroso y más venezolano que cualquier referente. Pero hoy se siente como un cuaderno de ejercicios:

1. **Se lee antes de hacer.** Al tocar «Comenzar», el usuario lee 3 pantallas seguidas (208 palabras) sin poder tocar nada. La primera interacción llega al cuarto toque y es la más difícil posible: escribir a mano un número que puede ser negativo.
2. **Empieza por el medio.** La portada abre en el módulo 14 («rendimiento bruto», «comisión»), no en el 1. No pregunta qué sabe ni qué quiere el usuario.
3. **No celebra.** Al acertar aparece «Competencia lograda» en texto plano, sin barra de progreso, puntos ni cierre.
4. **No hay ningún motivo para volver mañana:** ni racha, ni recordatorio, ni repaso, ni meta diaria. En el código no existen notificaciones ni rachas.
5. **Habla como un manual.** Se lee fácil (índice Szigriszt de 79), pero los títulos y botones usan términos técnicos y pedagógicos que un principiante no usa: «rendimiento bruto», «competencia», «microlección», «reto práctico».

Lo bueno que no hay que perder:

- casos venezolanos en dólares y bolívares;
- cálculos verificados;
- dinero ficticio;
- funciona sin conexión y sin crear cuenta;
- no castiga el error;
- El Pulso y El Enjambre, que ningún competidor tiene.

---

## 2. El recorrido real de un principiante

Distribución habitual, a 390 × 844, el 9 de diciembre de 2026:

| Paso | Lo que ve | Medida | Problema para un principiante |
|---|---|---|---|
| 1. Portada | «APRENDE · MÓDULO 14 — Lo que ganas y lo que te queda». Debajo, 11 tarjetas de módulos y laboratorios. | 64 palabras y **8 elementos tocables** en la primera pantalla. **3.791 px** de alto (unas 4,5 pantallas). | Tres botones compiten: «Comenzar módulo», «Hacer diagnóstico inicial» y «Practicar con repreguntas». Empieza en el módulo 14, no en el 1. Nadie le pregunta nada. |
| 2. Microlección 1 | «Calcula el rendimiento bruto»: párrafo, ecuación y definición. | 70 palabras. **0 interacciones.** Un botón: «Siguiente lección». | Primero se explica y después no se pregunta. El título es un término técnico. «10 %» se corta en dos líneas. |
| 3. Microlección 2 | «Descuenta la comisión». | 70 palabras. **0 interacciones.** | Más lectura. |
| 4. Microlección 3 | «Interpreta el resultado». | 68 palabras. **0 interacciones.** Advierte: «usa un signo negativo». | Más lectura. |
| 5. Reto | «¿Cuánto te queda después de la comisión?» Capital, % y comisión, con un campo de texto. | Primera interacción tras **4 toques y 208 palabras.** | Hay que calcular a mano y escribir, por ejemplo, «−0,75». Es la interacción más difícil posible como primera experiencia. |
| 6a. Si falla | «Revisa el cálculo» y la solución completa, luego «Probar otro caso». | Sin pista intermedia ni paso a paso. | Ve la respuesta, pero no aprende a llegar a ella. Al menos no lo castiga. |
| 6b. Si acierta | «Competencia lograda», con «Ver mi progreso» o «Abrir laboratorio bancario». | Sin animación, sin puntos, sin siguiente paso claro. | El logro no se siente. La segunda opción lo manda a un laboratorio de solvencia bancaria, que es contenido avanzado. |
| 7. Progreso | «0 de 8 competencias logradas · 3 de 24 microlecciones». | Una lista de módulos. | No muestra racha, nivel ni meta. «24» suena a mucho trabajo pendiente. |
| 8. Al día siguiente | Nada. | Sin notificación, sin racha, sin repaso. | Para volver, tiene que acordarse solo. |

**Módulo 1 («¿Dónde está mi plata?»):** es más amable porque empieza con un ejemplo de cuaderno con saldos. Tiene el mismo patrón: 3 lecciones de lectura sin interacción y un reto al final.

**Vista editorial:** en los 16 módulos nuevos, cada microlección tiene **una** pregunta. Los 8 módulos de la beta también tienen ya una pregunta por lección (24 en total), pero la distribución habitual las oculta. Es mejor, pero sigue lejos de las 8 a 15 interacciones por lección de Duolingo o Brilliant.

---

## 3. Comparación con los referentes

### 3.1 Qué hace cada uno que Rubicon no hace

| Referente | Qué hace bien | Dato verificable | Qué tomar |
|---|---|---|---|
| **Duolingo** | Ruta lineal con unidades. Lección de 3 a 5 minutos con interacción en cada pantalla. Pregunta «¿empiezas de cero o buscamos tu nivel?». Racha, recordatorios, ligas. Desde 2025 usa energía en lugar de corazones. | 64,9 M de usuarios diarios (T3 2026) [1]. Con 7 días de racha, la probabilidad de terminar el curso es 3,6 veces mayor [2]. Su algoritmo de recordatorios subió 0,5 % los usuarios diarios y 2 % la retención de nuevos [3]. | Ruta, primer minuto, racha flexible, recordatorio inteligente y no castigar el error. |
| **Brilliant** | Primero haces y después te explican. Diagramas que se manipulan. Si fallas, repasa el requisito previo. Tutor que guía sin dar la respuesta. | US$20/mes, con límite diario gratis [4]. | Preguntar antes de explicar y simuladores dentro de la lección. |
| **Khan Academy** | Niveles de dominio (Familiar → Competente → Dominado) que se confirman en pruebas mixtas y pueden bajar. | Ganancias de 0,09 a 0,18 desviaciones estándar en un estudio de 2026 con unos 200.000 alumnos [5][6]. | Dominio verificable y repaso mezclado. |
| **Mimo / Sololearn** | Lecciones muy cortas con interacción en cada paso. Sololearn usa 5 corazones que se recargan en 5 horas. | Mimo dice tener más de 40 M de usuarios (dato propio) [7]. | El ritmo: una idea y una acción por pantalla. |
| **Kahoot** | Competencia en clase. | Una revisión de 93 estudios advierte que puntuar por velocidad induce a adivinar [8]. | **Lo que no hay que copiar:** premiar la rapidez. |
| **Cleo** | Personalidad con humor (modos «Roast» y «Hype»). Un quiz semanal sobre los gastos propios del usuario (MoneyIQ). | 1,1 M de suscriptores pagos. MoneyIQ trajo 1 de cada 8 altas [9]. Pagó US$17 M a la FTC por prácticas engañosas con adelantos de dinero [10]. | El tono y los números propios del usuario. **No** el crédito. |
| **Zogo** | Módulos cortos, puntos canjeables y marca blanca para bancos. | Más de 200 bancos y cooperativas; más de 2 M de usuarios (dato propio) [11]. | Vender educación a una institución financiera con métricas para ella (encaja con Mercosur Casa de Bolsa). |
| **Acorns Early / Greenlight** | Misiones en 3 niveles, videos y minijuegos. | Acorns tiene 110 «Money Missions» [12]. | Niveles claros y formatos variados. |
| **eToro** | Academia más una cartera virtual de US$100.000 para practicar. | La cartera de práctica está en la app principal [13]. | **Practicar con una cartera que sigue viva semana a semana.** |
| **Robinhood** | Módulos «Learn the Basics» dentro de la app, antes del primer trade. | Anunciado en su sala de prensa [14]. | Enseñar justo antes de la primera decisión real. |
| **Webull** | «paperTrade» con datos de mercado reales y competencias. | Página oficial [15]. | Simulación con precios reales. |
| **Investopedia Simulator** | Dinero ficticio con más de 6.000 acciones y competencias entre usuarios. | Dice tener más de 3 M de usuarios (dato propio) [16]. | Competencias opcionales entre amigos. |

### 3.2 Puntuación por dimensión (0–5)

| Dimensión | Rubicon hoy | Mejor referente | Brecha |
|---|---|---|---|
| Primer minuto: saber qué quiere y qué sabe el usuario | 1 | 5 (Duolingo) | Grande |
| Ruta clara: saber qué sigue | 1 | 5 (Duolingo) | Grande |
| Interacción en cada pantalla | 0,5 | 5 (Brilliant, Duolingo) | **La mayor** |
| Errores que enseñan | 2,5 | 5 (Brilliant) | Media |
| Celebración y progreso visible | 1 | 5 (Duolingo) | Grande |
| Motivos para volver (racha, recordatorio, repaso) | 0 | 5 (Duolingo) | **La mayor** |
| Lenguaje sencillo y con personalidad | 2,5 | 5 (Cleo) | Media |
| Personalización | 1 | 5 (Duolingo, Cleo) | Grande |
| Simulación de inversión | 3 | 5 (eToro, Webull) | Media |
| Actualidad conectada con la lección | 1,5 (El Pulso existe, pero no tiene ediciones aprobadas) | 4 (Finimize) | Media |
| **Rigor y exactitud** | **5** | 4 (Khan) | **Rubicon gana** |
| **Contexto venezolano: dólares, bolívares, inflación, cobros irregulares** | **5** | 1 (nadie) | **Rubicon gana** |

---

## 4. Por qué se siente pesada (aunque los textos sean cortos)

1. **El orden está al revés.** Explica, explica, explica y al final evalúa. Los referentes preguntan primero y explican después (Brilliant) o alternan una idea y una acción (Duolingo, Mimo). La práctica de recuperación es de las técnicas con más evidencia [17][18].
2. **La primera interacción es la más difícil.** Escribir un número con signo y decimales exige calcular sin ayuda. Duolingo Math sube la dificultad por rangos: primero números hasta 10, luego hasta 100 y luego hasta 500 [19].
3. **Demasiadas puertas.** La portada ofrece 3 botones principales y 11 tarjetas. Un principiante no sabe por dónde empezar, y elegir cansa.
4. **No hay sensación de avance.** No hay barra que se llene, puntos ni una pantalla de cierre. «3 de 24 microlecciones» se siente como deuda, no como logro.
5. **Vocabulario técnico al frente.** En el código aparecen «patrimonio» 31 veces, «ETF» 65, «bono» 62 y «vencimiento» 29. No hay glosario dentro de la app: el único es un enlace externo en el módulo de instrumentos. Las etiquetas de la interfaz usan lenguaje de docente: «competencia», «microlección», «reto práctico».
6. **Nada te espera mañana.** Sin racha, recordatorio ni repaso, la app depende de la fuerza de voluntad del usuario.

---

## 5. Cómo la mejoraría

### 5.1 El primer minuto: 3 preguntas y a jugar

Sin crear cuenta (Rubicon ya funciona así y hay que mantenerlo):

1. **¿Qué quieres lograr?** «Que me alcance la plata» · «Ahorrar en dólares» · «Empezar a invertir».
2. **¿Cuánto sabes?** «Nada, empiezo de cero» · «Algo» · «Ya invierto (buscar mi nivel)». La última opción lanza el diagnóstico de 8 preguntas, como «Find my level» de Duolingo [20].
3. **¿Cuánto tiempo al día?** 3 · 5 · 10 minutos. Eso define la meta diaria.

Con esas respuestas, la **primera lección empieza al instante**, en el nivel que corresponde. Según la primera respuesta, el primer caso es un cobro, un ahorro o una comisión de casa de bolsa.

### 5.2 Portada = ruta con un solo botón

- **Arriba:** racha 🔥, meta del día (por ejemplo, «2/5 min») y nivel.
- **En el centro:** un camino de nodos (lección → lección → repaso → prueba del nivel). El nodo actual tiene un solo botón grande: **«Continuar»**.
- **Abajo, cuatro pestañas:** **Aprender** (ruta) · **Practicar** (Radar, Enjambre, laboratorios, repaso) · **El Pulso** (actualidad) · **Yo** (progreso, racha, ajustes).
- Las 11 tarjetas actuales se reparten entre esas pestañas. La portada deja de medir 3.791 px y entra en una pantalla.

### 5.3 Una lección ligera: reglas

| Regla | Hoy | Propuesta |
|---|---|---|
| Duración | 3 pantallas de lectura más un reto aparte | 4 minutos en total |
| Palabras por pantalla | ~70 | **25 como máximo** |
| Interacciones | 0 en la distribución habitual (1 en la editorial) | **8 a 10:** tocar, deslizar, ordenar, completar, verdadero o falso |
| Primera pantalla | Explicación | **Una pregunta** sobre una situación cotidiana |
| Números | El usuario los escribe | Primero elige entre opciones, luego usa un teclado con botón ganancia/pérdida y al final los escribe libre |
| Término técnico | En el título | **Después** de entender la idea: «eso se llama rendimiento bruto» |
| Dificultad | Fija | Sube dentro de la lección: números enteros → decimales → dos monedas |

### 5.4 Ejemplo: el módulo 14, reescrito pantalla por pantalla

**Hoy:** 3 pantallas de 70 palabras más un campo de texto.

**Propuesta:** 9 tarjetas, unos 4 minutos y 9 toques.

| # | Tarjeta | Interacción |
|---|---|---|
| 1 | «Pones US$15 y ganas 10 %. ¿Cuánto ganaste?» | Elegir: **US$1,50** · US$10 · US$15 |
| 2 | «Mueve la barra y mira tu ganancia.» | Deslizar entre 5 %, 10 % y 20 % |
| 3 | «Lo que ganas antes de pagar nada se llama **rendimiento bruto**.» (13 palabras) | Tocar «Entendido». La palabra queda subrayada y tocable en todas las lecciones. |
| 4 | «La casa de bolsa te cobra US$2 de comisión. ¿Ganaste o perdiste?» | Dos botones: Gané · **Perdí** |
| 5 | «US$1,50 − US$2,00 = ?» | Elegir: **−US$0,50** · US$0,50 · US$3,50 |
| 6 | «Ganar 10 % puede terminar en pérdida si la comisión es mayor que la ganancia.» | Verdadero / falso sobre un caso nuevo |
| 7 | «Pones US$40 al 5 % y te cobran US$1.» | Teclado con botón ganancia/pérdida: **+US$1,00** |
| 8 | **Decisión con dato:** «La casa A cobra US$2 fijos; la B cobra 1 %. Tienes US$15. ¿Cuál te conviene?» | Elegir **B** y tocar el dato que lo decide. Luego: «¿Y con US$500?» → **A**, porque el 1 % serían US$5. |
| 9 | **Cierre:** «Aprendiste que la comisión puede comerse tu ganancia. +20 puntos · 🔥 1 día. Mañana repasamos 2 tarjetas.» | «Continuar» |

La tarjeta 8 conserva lo mejor de Rubicon (decidir, señalar el dato y decir qué lo cambiaría), pero en pequeño, al final y después de haber practicado.

### 5.5 Errores que enseñan

- **Pista en tres escalones:** primero una pista corta («¿Ganaste más o menos de lo que te cobraron?»), después el paso a paso y, solo al final, la solución.
- **El ejercicio fallado vuelve** al final de la lección con otros números, como en Duolingo.
- **Sin corazones ni castigo.** Rubicon ya acierta en esto y hay que mantenerlo. Duolingo abandonó los corazones en 2025 porque los principiantes se quedaban sin ellos a mitad de lección [21].
- Si alguien falla dos veces el mismo concepto, la app le ofrece una tarjeta del requisito previo, como hace Brilliant [4].

### 5.6 Celebrar el progreso

- Una barra arriba que se llena con cada tarjeta.
- Una respuesta inmediata en cada toque: verde o rojo, con vibración suave opcional.
- **Pantalla de cierre:** lo aprendido en una frase, puntos ganados, racha y el siguiente paso.
- **Logros con nombre cotidiano:** «Primera comisión descubierta», «Semana sin tocar el alquiler».
- Cambiar «Competencia lograda» por «¡Lo lograste! Ya sabes calcular cuánto te queda».

### 5.7 Motivos para volver

| Mecánica | Cómo funciona en Rubicon | Referente y evidencia |
|---|---|---|
| **Racha flexible** | Una lección al día la mantiene. Dos protectores gratis. Celebra los 3, 7 y 30 días. | Duolingo: 3,6 veces más probabilidad de terminar con 7 días de racha [2]. |
| **Recordatorio** | Notificación a la hora que elija el usuario, con mensajes que rotan. En iPhone requiere instalar la app en la pantalla de inicio (iOS 16.4 o posterior), así que se invita a instalarla al terminar la primera lección. | Duolingo: +2 % de retención de nuevos usuarios [3]. Web Push en iOS [22]. |
| **Repaso de 1 minuto** | Los errores vuelven a los 1, 3 y 7 días con otros números: «Tienes 3 tarjetas para repasar». | El repaso espaciado tiene utilidad alta [17]. |
| **Cartera de práctica viva** | En el Radar, la cartera de US$100 sigue existiendo y cambia cada semana con precios reales de la Bolsa de Caracas en dólares: «¿Cómo le fue a tu cartera esta semana?». | eToro (US$100.000 virtuales) [13] y Webull paperTrade [15]. |
| **El Pulso diario corto** | Un dato real en 60 segundos con una pregunta. Hoy no hay ninguna edición aprobada (hallazgo H5 de la auditoría). | Finimize y Cleo MoneyIQ [9]. |
| **Newsletter dominical** | Resumen de la semana, un ejercicio y un enlace para volver al punto exacto de la ruta. | Ver `PROPUESTA-MERCOSUR-CASA-DE-BOLSA.md`. |
| **Ligas opcionales** (fase 2) | Grupos de unas 30 personas que puntúan la constancia, no la velocidad. Se pueden apagar. | Duolingo [1]; trampa de Kahoot [8]. |

### 5.8 Lenguaje sin jerga

- **Primero la palabra de la calle, después el término técnico:** «lo que ganas antes de pagar» → «rendimiento bruto».
- **Glosario tocable:** cada término técnico va subrayado y al tocarlo muestra una definición de una línea con un ejemplo en dólares. Sirve para «patrimonio», «ETF», «bono», «liquidez», «vencimiento» y el resto.
- **Renombrar las etiquetas de la interfaz:**

  | Hoy | Propuesta |
  |---|---|
  | Microlección | Lección |
  | Reto práctico | Práctica |
  | Competencia lograda / pendiente | ¡Lo lograste! / Por practicar |
  | Pensum completo | Mi ruta |
  | Mi aula | Inicio |

- **Personaje con voz venezolana cercana** que acompañe los cierres y recordatorios. Que sea simpático sin ser infantil, porque el público tiene de 18 a 30 años.
- Mantener el índice de lectura actual, que es bueno, y revisar que ningún título use un término técnico sin explicar.

### 5.9 Niveles

Se mantienen los 4 niveles propuestos en `PROPUESTA-MERCOSUR-CASA-DE-BOLSA.md`:

1. Mi dinero en dólares
2. Ahorrar y protegerme
3. Entender la bolsa de Caracas
4. Decidir e invertir

Para quien no sabe nada, lo clave es que **el nivel 1 empiece de verdad desde cero**. El primer módulo debería ser «¿Dónde está mi plata?», no «rendimiento bruto».

### 5.10 Lo que no haría

- Puntuar por velocidad.
- Corazones o vidas que bloqueen la lección.
- Notificaciones culposas («Duo está triste»).
- Rachas tan baratas que midan solo si se abre la app.
- Dinero real o recompensas en cripto: Coinbase cerró su programa en 2025 [11].
- Recomendar acciones.
- Contenido generado con IA sin revisión experta.

---

## 6. Prioridades

### Cambios rápidos (2 semanas)

1. La portada abre en el módulo 1 del nivel 1, con **un solo** botón principal. El diagnóstico y las repreguntas pasan a un enlace secundario.
2. Activar en la distribución habitual las 24 preguntas de comprobación que ya están escritas en `LegacyLesson.tsx` (3 por cada uno de los 8 módulos de la beta). Hoy solo aparecen en la vista editorial, por la condición `!reviewMode` de la línea 190.
3. Cambiar las etiquetas de la interfaz (5.8) y poner un espacio indivisible entre el número y el «%».
4. En el reto, elegir el signo con dos botones (Gané / Perdí) y escribir solo el monto.
5. Pantalla de cierre con lo aprendido y el siguiente paso, en lugar de «Abrir laboratorio bancario».
6. Aprobar y publicar al menos 4 ediciones de El Pulso.

### Fase 2 (6 semanas)

7. Motor de tarjetas: tocar, deslizar, ordenar, completar, verdadero o falso y decisión con dato.
8. Reescribir los 6 módulos del nivel 1 con el patrón de 5.4.
9. Primer minuto con 3 preguntas, ruta en la portada y cuatro pestañas.
10. Racha flexible, meta diaria y repaso espaciado de errores, guardados en el dispositivo.
11. Glosario tocable y personaje.

### Fase 3 (8 semanas)

12. Niveles 2 a 4 reescritos y pruebas de nivel.
13. Recordatorios Web Push e invitación a instalar la app.
14. Cartera de práctica viva con precios semanales de la Bolsa de Caracas en dólares.
15. Ligas opcionales y newsletter dominical.

---

## 7. Cómo saber si funcionó

Las metas son hipótesis a validar con 30 a 60 jóvenes en teléfonos reales. Ver `docs/piloto-beta.md`.

| Métrica | Qué mide | Meta inicial |
|---|---|---|
| Terminan la primera lección | Si el arranque es ligero | 80 % o más de quienes la empiezan |
| Vuelven al día siguiente (D1) | Si el primer día engancha | Línea base en el piloto; mejorarla en cada versión |
| Llegan a 7 días de racha | Si se forma el hábito | Línea base; es el mejor predictor según Duolingo [2] |
| Aciertos al primer intento | Si la dificultad está bien calibrada | Entre 60 % y 85 %: ni tan fácil que aburra ni tan difícil que frustre |
| Caso nuevo a los 7 días | Si lo aprendido se retiene | 60 % o más de lo logrado al terminar |
| Minutos por semana | La dosis, que según Khan es lo que más importa [6] | Línea base |

---

## Fuentes

Consultadas el 9 de diciembre de 2026, salvo que se indique otra fecha. Las cifras de cada empresa son las que ella publica.

1. Duolingo, carta a accionistas del T3 2026 (SEC). https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm
2. Duolingo, «How Duolingo's streak builds habit». https://blog.duolingo.com/how-duolingo-streak-builds-habit/
3. Yancey y Settles, «A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications», KDD 2020 (Duolingo). https://research.duolingo.com/papers/yancey.kdd20.pdf
4. Brilliant, «How Brilliant teaches». https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/
5. Khan Academy, niveles de dominio. https://support.khanacademy.org/hc/en-us/articles/5548760867853--How-do-Khan-Academy-s-Mastery-levels-work
6. Khan Academy, estudios de eficacia. https://blog.khanacademy.org/multiple-studies-show-khan-academy-drives-learning-gains-evidence-for-our-platforms-effectiveness/
7. Mimo. https://mimo.org/ · Sololearn, planes. https://www.sololearn.com/en/plans
8. Wang y Tahir, «The effect of using Kahoot! for learning», *Computers & Education* (2020). https://dl.acm.org/doi/10.1016/j.compedu.2020.103818
9. Cleo, informe anual 2025. https://web.meetcleo.com/2025-annual-report
10. FTC sobre Cleo AI (marzo de 2025). https://www.ftc.gov/news-events/news/press-releases/2025/03/cash-advance-company-cleo-ai-agrees-pay-17-million-result-ftc-lawsuit-charging-it-deceives-consumers
11. Zogo. https://zogo.com/ · Coinbase, fin de Learning Rewards. https://help.coinbase.com/coinbase/getting-started/getting-started-with-coinbase/learning-rewards-faq-and-terms
12. Acorns, Money Missions. https://www.acorns.com/learn/money-missions-on-youtube/
13. eToro, cartera virtual y academia. https://www.etoro.com/en-us/trading/demo-account/ · https://www.etoro.com/en-us/academy/
14. Robinhood, «Learn and Grow with Robinhood». https://robinhood.com/newsroom/learn-and-grow-with-robinhood/
15. Webull, paperTrade. https://www.webull.com/paper-trading
16. Investopedia Simulator. https://www.investopedia.com/simulator/
17. Dunlosky et al., *Psychological Science in the Public Interest* (2013). https://journals.sagepub.com/doi/10.1177/1529100612453266
18. Adesope et al., metaanálisis de la práctica de recuperación, *Review of Educational Research* (2017). https://journals.sagepub.com/doi/10.3102/0034654316689306
19. Duolingo, «Developing Duolingo Math». https://blog.duolingo.com/developing-math/
20. Descripción de «Start from scratch / Find my level» en Duolingo (fuente secundaria). https://getslova.com/blog/airlearn-vs-duolingo/
21. Duolingo, «Energy». https://blog.duolingo.com/duolingo-energy/
22. OneSignal, Web Push en iOS 16.4 para apps en la pantalla de inicio. https://onesignal.com/blog/how-ios16-mobile-web-push-updates-change-the-game-for-web-first-companies/

**Evidencia general de educación financiera y gamificación:**

- NBER w27057, 76 ensayos aleatorizados. https://www.nber.org/system/files/working_papers/w27057/w27057.pdf
- Sailer y Homner (2020), g = 0,49. https://link.springer.com/article/10.1007/s10648-019-09498-w

**Datos de Rubicon:** commit `732a0eb`.

- Distribución habitual recorrida con Playwright a 390 × 844.
- Archivos: `src/main.tsx`, `src/Course.tsx`, `src/content.ts`, `src/curriculum/LegacyLesson.tsx`, `src/curriculum/Swarm.tsx`, `src/RadarLab.tsx` y `src/PulsePage.tsx`.
