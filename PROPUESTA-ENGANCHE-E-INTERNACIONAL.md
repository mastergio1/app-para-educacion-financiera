# Rubicon Educación: que enganche y que se entienda en cualquier país

**Fecha:** 14 de diciembre de 2026
**Código revisado:** rama `feat/empresa-bajo-la-lupa` (commit `732a0eb`, cabeza del PR #17). Es la versión más completa: `main` sigue vacía y el trabajo vive en 17 PRs apilados.
**Documentos previos que esta propuesta continúa** (rama `claude/elegant-turing-hgojbv`): `REVISION-EXPERIENCIA-PRINCIPIANTES.md`, `AUDITORIA-732a0eb.md` y `PLAN-IMPLEMENTACION-MEJORAS.md`. Allí ya se propuso una ruta tipo Duolingo, lecciones de 8 a 10 toques y una racha básica. Aquí no repito eso: me concentro en las dos preguntas nuevas.

1. **¿Cómo la hacemos adictiva en el buen sentido?** Rachas, logros y retos divertidos que hagan volver.
2. **¿Los ejemplos son demasiado venezolanos?** ¿Se entienden fuera de Venezuela y cómo los volvemos internacionales sin perder lo que la hace única?

---

## 0. Resumen en 10 líneas

1. **El contenido es bueno y riguroso.** Tiene 4 pilares (Organiza, Ahorra, Aprende y Practica), 24 módulos y 72 lecciones. Hoy se publican 8 módulos y 16 esperan revisión.
2. **No tiene ninguna mecánica de juego.** No hay racha, puntos, logros, niveles ni recordatorios. La única «racha» que aparece en el código es la de un personaje que apuesta en una lección sobre sesgos.
3. **El mercado ya demostró qué funciona:** lección corta, racha con protector, recompensa por conducta real (no por abrir la app), un mundo visual que crece, retos con amigos y simulación con dinero ficticio.
4. **En español casi no hay competencia seria.** No encontré ninguna app grande de educación financiera gamificada hecha para Latinoamérica. Existen proyectos piloto (PNUD en Argentina) y juegos de marca (Fútbol Financiero de Visa).
5. **Propuesta de juego:** un ciclo diario de 3 a 5 minutos, una racha flexible, 30 logros con nombre divertido, 8 formatos de reto y un metajuego, **«Mi Emprendimiento»**: un puesto que el usuario hace crecer con lo que aprende.
6. **Sobre lo venezolano: la app es menos venezolana de lo que parece.** Hay 961 menciones de US$ y unas 255 de Bs. No aparecen el BCV, Caracas, bancos locales ni jerga, salvo la palabra «plata» (16 veces), una mención de «pago móvil» y una de «vuelto».
7. **Lo venezolano no está en las palabras, está en la estructura:** dos monedas, inflación, devaluación y cobros irregulares. **Eso no hay que quitarlo:** es la realidad de media Latinoamérica y de millones de migrantes.
8. **El problema real es otro: los ejemplos son abstractos.** Hablan de panaderías, arreglos y materiales. Faltan las situaciones de alguien de 18 a 30 años: suscripciones, delivery, tarjeta de crédito, compra en cuotas, remesas, trabajo por apps y cripto.
9. **Recomendación: «núcleo neutro + paquete de país».** El 80 % del contenido se escribe en español neutro y en US$. La moneda local, los medios de pago y la tasa del caso salen de un paquete por país. Venezuela es el primero; después se pueden sumar otros.
10. **Orden:** integrar la pila de PRs en `main` → racha, puntos y cierre de lección (3 semanas) → logros, retos y repaso (6 semanas) → metajuego, ligas y paquetes de país (8 semanas).

---

## 1. Lo que encontré en la app

### 1.1 Estructura

| Pilar | Módulos | Publicados hoy (beta) | En revisión |
|---|---|---|---|
| **Organiza** | 1–6: saldos, compromisos, presupuesto, deudas, patrimonio y pagos seguros | 1, 2 | 3–6 |
| **Ahorra** | 7–12: meta, imprevistos, tiempo y dinero, monedas, disciplina y plan anual | 7, 8 | 9–12 |
| **Aprende** | 13–18: instrumentos, comisiones, bolsa, renta fija y variable, fondos y economía | 13, 14 | 15–18 |
| **Practica** | 19–24: noticias, decisión, empresa, sesgos, cartera y proyecto final | 19, 20 | 21–24 |

Además tiene laboratorios (bancario, tasas y devaluación), el Radar de Carteras, El Pulso (noticias con fuentes), El Enjambre (voces ficticias para entrenar el criterio) y un informe de empresa (MercadoLibre).

Cada módulo sigue el mismo molde (`src/curriculum/model.ts`): 3 lecciones con una pregunta cada una y un caso con 3 preguntas (decisión, dato que la respalda y qué la cambiaría), más un cálculo opcional.

### 1.2 Mecánicas de enganche: hoy no hay ninguna

| Mecánica | ¿Existe? | Evidencia |
|---|---|---|
| Racha diaria | No | «racha» aparece 5 veces, todas en el caso «La racha de Daniel» (módulo 22, sesgos) |
| Puntos o experiencia | No | — |
| Logros o insignias | No | Solo «Competencia lograda», en texto plano |
| Niveles | No | — |
| Recordatorios o notificaciones | No | La app no tiene backend ni Web Push |
| Repaso de errores | No | Al fallar se muestra la solución y se ofrece otro caso |
| Meta diaria | No | — |
| Social (amigos, ligas) | No | — |
| Progreso visible | Parcial | «0 de 8 competencias · 3 de 24 microlecciones» |

**Lo que sí está bien y hay que cuidar:** no castiga el error, funciona sin conexión y sin cuenta, usa dinero ficticio y los cálculos están verificados con pruebas.

### 1.3 ¿Qué tan venezolano es el contenido?

Conteo en `src/` (código y contenido):

| Término | Menciones | Lectura |
|---|---|---|
| US$ / USD | **961** | El dólar es la moneda principal |
| Bs | ~255 | Casi todo en los módulos con dos monedas (1, 8, 10, 24 y laboratorios) |
| bolívar | 33 | — |
| BCV, Caracas, Banesco, Mercantil, Zelle, Binance, Cashea | **0** | No hay referencias institucionales venezolanas |
| «plata» | 16 | Sobre todo en títulos: «¿Dónde está mi plata?» |
| «pago móvil» | 1 | Organiza, pagos seguros |
| «vuelto» | 2 | Se dice «cambio» en México y España |
| arepas | 1 | Un caso de El Enjambre |
| Nombres de personajes | — | Ana, Luis, Mar, Leo, Eva, Sara, Rosa, Marta, Inés, Tania, Valeria, Mario: neutros |
| tarjeta de crédito, delivery, remesa, freelance | **0** | Faltan situaciones cotidianas modernas |
| suscripción | 2 | — |

**Conclusión:** un colombiano, un argentino o un mexicano entienden hoy casi todo. Lo que les resultaría raro es:

- el símbolo **Bs** en los casos con dos monedas;
- tres o cuatro palabras regionales («plata» en títulos, «vuelto», «pago móvil»);
- que los ejemplos no se parecen a su vida diaria: casi no hay tarjetas, apps, suscripciones ni cuotas.

El tercer punto pesa más que los dos primeros, y además afecta igual a los venezolanos jóvenes.

---

## 2. El mercado: apps de educación financiera que llevan años

Busqué apps que lleven tiempo en el mercado y que combinen aprendizaje con juego. Las cifras son las que publica cada empresa, salvo que se indique otra cosa.

### 2.1 Comparación

| App | Qué es | Qué la hace enganchar | Dato | Qué tomar para Rubicon | Qué evitar |
|---|---|---|---|---|---|
| **Duolingo** (idiomas, el modelo a seguir) | Lecciones de 3 a 5 min en una ruta | Racha, protector de racha (hasta 2 equipados), racha con amigos, ligas, recordatorios | Con 7 días de racha, 2,4 veces más probabilidad de volver al día siguiente [1]. Con al menos una racha con amigos, un 22 % más de probabilidad de hacer la lección diaria [2]. 64,9 M de usuarios diarios (T3 2026) [3] | Racha flexible, racha con un amigo, cierre de lección festivo | Notificaciones culposas; vidas o corazones que bloquean la lección |
| **Zogo** | Educación gamificada que bancos y cooperativas regalan a sus clientes | Módulos cortos, puntos canjeables por premios que paga el banco patrocinador | 200+ cooperativas, 36 M+ lecciones completadas y 1.200+ módulos [4][5] | **El modelo de negocio:** una institución financiera paga para que sus clientes aprendan | Puntos que solo sirven para tarjetas de regalo |
| **Long Game** (de Truist desde 2022) | Ahorro con juegos y sorteos | Monedas por ahorrar, racha de ahorro semanal (depositar US$20 o más), trivia y sorteos | Truist la compró en 2022 y la relanzó en 2023. Su piloto de 2021 generó US$37 M en ahorro nuevo en 6 meses [6][7] | **Premiar la conducta real** (ahorrar, revisar el presupuesto), no solo abrir la app | Sorteos con dinero real: requieren licencia y rozan el juego de azar |
| **Fortune City** | Registro de gastos convertido en ciudad | Cada gasto que anotas construye un edificio. Gato mascota | Premio Red Dot 2018. Gratis con plan pago [8][9] | **Un mundo visual que crece con lo que haces:** base del metajuego «Mi Emprendimiento» | Que el juego tape el aprendizaje: una reseña dijo que confunde [10] |
| **Greenlight Level Up** | Juego de educación financiera dentro de una app bancaria para menores | 100+ lecciones interactivas por niveles; los padres siguen el avance | Lanzado en enero de 2023; gratis [11][12] | Niveles con nombre claro; alguien más ve tu avance (un tutor, un docente o una institución) | — |
| **Visa Fútbol Financiero** | Juego de preguntas de finanzas con forma de partido | Tema deportivo, torneos en vivo, en inglés y español | Jugado 20 M de veces según Visa. Eventos en México, Argentina y Brasil [13] | **Retos con forma de deporte o juego conocido:** atractivo en toda Latinoamérica | Preguntas de memoria sin contexto |
| **NGPF Arcade** | 11 juegos gratis de finanzas para escuelas | Simulaciones cortas: invertir, pagar la universidad, presupuesto | Más de 10 M de partidas al año según NGPF [14] | **Simulaciones de 5 minutos** con decisiones y consecuencias | — |
| **Investopedia Simulator / eToro / Webull** | Cartera ficticia con precios reales | Competencias entre usuarios; ver tu cartera cada semana | eToro da US$100.000 virtuales [15] | Cartera de práctica que sigue viva semana a semana (el Radar ya tiene la base) | Premiar al que más arriesga |
| **Finimize** | Noticias financieras diarias, breves | Dos noticias al día explicadas en lenguaje simple | Plan anual de US$79,99 [16] | **El Pulso como hábito diario de 1 minuto** | Contenido pago para lo básico |
| **Brilliant** | Aprender haciendo (matemática, ciencia) | Primero interactúas y después te explican | [17] | Preguntar antes de explicar | — |
| **Investmate, Finelo y otros «Duolingo de finanzas»** | Copias recientes del formato Duolingo | Racha, XP, lecciones cortas | Una reseña de Motley Fool criticó a Investmate por lecciones sin contexto y errores [18] | — | **Lección clave:** el formato ya es fácil de copiar; lo que diferencia es la calidad del contenido. Ahí Rubicon gana |

### 2.2 Lo que hay en Latinoamérica

- **No encontré una app de consumo masivo de educación financiera gamificada hecha para la región.** Hay prototipos académicos en Colombia, un proyecto del PNUD en Argentina que concluye que la gamificación funciona con jóvenes [19] y material de blogs de bancos y fintech (Mercado Pago) [20].
- Los grandes (Nubank, Mercado Pago, Ualá) tienen contenido educativo, pero como blog, no como juego.
- **Oportunidad:** una app en español, con dos monedas e inflación como algo normal (no como excepción), que enganche como Duolingo y sea tan rigurosa como Khan Academy.

### 2.3 Los 7 patrones que se repiten en las apps que duran

1. **Sesión corta y diaria** (3 a 5 min) con una meta clara.
2. **Racha con red de seguridad:** protectores, pausa o modo fin de semana. Una racha frágil desmotiva más de lo que engancha.
3. **Recompensar la conducta, no la visita:** Long Game premia ahorrar; Zogo, completar lecciones. Abrir la app no cuenta.
4. **Un mundo que crece:** la ciudad de Fortune City o el árbol de habilidades. El progreso se ve.
5. **Lo social, opcional y amable:** rachas con amigos y ligas por constancia, no por velocidad.
6. **Simular con consecuencias:** cartera ficticia, decisiones con efectos y eventos sorpresa.
7. **Alguien paga para que el usuario aprenda gratis:** bancos, casas de bolsa, escuelas o empleadores (Zogo, Greenlight, NGPF).

---

## 3. Propuesta de juego: «Rubicon se juega»

### 3.1 El ciclo diario (3 a 5 minutos)

```
Abrir ──► Reto del día (1 min) ──► Lección corta (3–4 min) ──► Cierre con puntos y racha
             │                                                     │
             └──── o «Repaso exprés» si hay errores pendientes ◄───┘
                                     │
                     Mañana: recordatorio a la hora que elegiste
```

**Meta diaria a elección:** Relajado (1 lección), Normal (2) o Intenso (3). La racha se mantiene con **una actividad completa** al día: lección, reto del día o repaso. Abrir la app no cuenta.

### 3.2 Racha flexible

| Elemento | Regla |
|---|---|
| **Racha** 🔥 | Días seguidos con al menos una actividad completa |
| **Protector de racha** 🛡️ | Empiezas con 2. Ganas 1 más cada 7 días de racha (máximo 2 equipados, como Duolingo) |
| **Modo descanso** | Pausa la racha hasta 7 días al año (viajes, exámenes). Sin culpa |
| **Racha con un amigo** | Dos personas mantienen una racha compartida; si una falla, la otra puede «cubrirla» una vez por semana |
| **Celebraciones** | 3, 7, 14, 30, 50, 100 y 365 días, con animación y frase propia |
| **Racha perdida** | Mensaje amable: «Pasa. Tu récord fue 12 días. ¿Arrancamos otra?». Nunca «Rubi está triste» |

**Por qué:** con 7 días de racha la probabilidad de volver al día siguiente es 2,4 veces mayor [1]. Los protectores bajan el abandono de quien está a punto de perder la racha [1].

### 3.3 Puntos, niveles y monedas

Para no confundir el juego con dinero real (es una app de finanzas), los puntos **no** se llaman «dólares» ni «monedas».

| Acción | Puntos (XP) |
|---|---|
| Lección completa | 10 |
| Lección sin errores | +5 |
| Reto del día | 15 |
| Repaso exprés | 5 por tarjeta rescatada |
| Caso del módulo superado (decisión + dato + cambio) | 30 |
| Cofre semanal superado | 50 |
| Ayudar a un amigo a mantener la racha | 10 |

**Niveles con nombre**, en lugar de números sueltos (cada uno exige más XP que el anterior):

1. Curioso · 2. Ordenado · 3. Ahorrador · 4. Previsor · 5. Analista · 6. Estratega · 7. Inversor informado · 8. Mentor

**Regla de oro:** los puntos nunca premian la velocidad (una revisión de 93 estudios advierte que puntuar por rapidez lleva a adivinar [21]) ni se pueden comprar.

### 3.4 Logros (30 propuestos)

Cuatro familias. Los marcados con 🔒 son secretos: el usuario descubre que existían al ganarlos.

**Hábito**

| Logro | Cómo se gana |
|---|---|
| Primer paso | Terminar la primera lección |
| Semana redonda | 7 días de racha |
| Mes de hierro | 30 días de racha |
| Madrugador 🔒 | Terminar una lección antes de las 7:00 |
| Domingo productivo | 4 domingos seguidos con el Cofre semanal |
| Nunca solo | Mantener 14 días una racha con un amigo |

**Dominio (uno por pilar, más los especiales)**

| Logro | Cómo se gana |
|---|---|
| Ordenado | Superar los 6 casos de Organiza |
| Colchón listo | Superar los 6 casos de Ahorra |
| Lector de letra chica | Superar los 6 casos de Aprende |
| Mano firme | Superar los 6 casos de Practica |
| Detective de comisiones | Encontrar la comisión oculta en 5 retos |
| Calculadora humana | 10 cálculos seguidos sin errores |
| Ni un centavo perdido | Superar un caso con dos monedas sin errores |
| Sabio | Rescatar 20 errores en el repaso (aprender de lo fallado vale más que acertar de entrada) |

**Criterio (los más propios de Rubicon)**

| Logro | Cómo se gana |
|---|---|
| No caí 🔒 | Detectar las 3 estafas en «¿Estafa o no?» |
| Sangre fría 🔒 | En el Radar, no vender en una caída simulada y explicar por qué |
| Antichisme | En El Enjambre, señalar la fuente que falta en 5 rumores |
| Lupa | Leer un informe completo de «Empresa bajo la lupa» |
| Abogado del diablo | Responder bien 10 preguntas de «¿Qué cambiaría tu decisión?» |
| Sin FOMO 🔒 | Elegir «esperar y comparar» en 3 ofertas «por tiempo limitado» |

**Explorador y social**

| Logro | Cómo se gana |
|---|---|
| Curioso de laboratorio | Probar los tres laboratorios |
| Cartera viva | Mantener la cartera del Radar 4 semanas |
| Glosario andante | Abrir 25 términos del glosario |
| Profe por un día | Invitar a un amigo que termine su primera lección |
| Liga oro | Terminar entre los primeros 5 de tu liga (opcional) |
| Proyecto final | Terminar el módulo 24 |

Más 4 logros de **temporada** (ver 3.7).

**Diseño del logro:** cada uno tiene un ícono, una frase con humor y un dato de lo aprendido. Por ejemplo: **«Detective de comisiones** — Ya ves lo que otros no: una comisión de US$2 se come una ganancia del 10 % sobre US$15». Se pueden compartir como imagen (sin datos personales).

### 3.5 Ocho formatos de reto divertidos

Cada formato se reutiliza en muchos módulos y cambia los números en cada partida (las variantes paramétricas que pidió la auditoría, hallazgo H1). Así nadie puede copiar la respuesta.

| Formato | Mecánica | Módulos | Ejemplo |
|---|---|---|---|
| **¿Estafa o no?** | Deslizar a la izquierda (estafa) o a la derecha (seguro) 8 mensajes, correos o llamadas | 6 Pagos seguros, 19 Noticias | «Tu banco: confirma tu clave en este enlace para evitar el bloqueo». → Estafa. Toca la pista que lo delata |
| **Carrito al límite** | Llenar un carrito de supermercado con un presupuesto; hay ofertas trampa («3×2» en algo que no necesitas) | 2 Compromisos, 3 Presupuesto | US$40 para la semana: ¿llegas con comida para 7 días? |
| **Caza la comisión** | Tocar en un contrato o pantalla de app la línea que esconde el costo | 4 Deudas, 14 Comisiones, 17 Fondos | Un préstamo «sin intereses» con «cargo de gestión de US$8» |
| **Duelo de ofertas** | Dos opciones en pantalla dividida y elegir la que gana. Luego cambia un dato y vuelve a decidir | 4 Deudas, 9 Tiempo y dinero, 10 Monedas | Pagar US$300 de contado o 6 cuotas de US$55: ¿cuánto pagas de más? |
| **La ruleta de imprevistos** | Girar una ruleta (sin dinero real): se rompe el teléfono, una consulta médica, sube el alquiler. ¿Tu plan aguanta? | 7 Meta, 8 Imprevistos, 12 Plan anual | «Se rompió la pantalla: US$60. Tu fondo tiene US$45. ¿Qué haces?» |
| **¿Mito o realidad?** | Verdadero o falso rápido con explicación de una línea | Todos | «Si una acción bajó 5 días seguidos, mañana sube». → Mito (falacia del jugador) |
| **Ordena el dinero** | Arrastrar movimientos al orden correcto o a su categoría | 1 Saldos, 3 Presupuesto, 5 Patrimonio | Arrastrar «celular», «préstamo» y «ahorro» a «lo que tengo» o «lo que debo» |
| **Cofre semanal** (jefe final) | 10 preguntas que mezclan todo lo de la semana. Si superas 8, abres el cofre (XP y un protector de racha) | Mezcla | Cada domingo, junto con El Pulso |

**Reto del día:** una ronda corta (1 minuto) de uno de estos formatos, sobre algo ya aprendido. Mantiene la racha en días sin tiempo y sirve como repaso espaciado.

### 3.6 Metajuego: «Mi Emprendimiento»

Un mundo visual que crece con lo que el usuario aprende, como la ciudad de Fortune City [8], pero ligado al pensum:

- Al empezar, el usuario elige un puesto: **café, tienda de ropa, taller de bicis o estudio de diseño**. Es el mismo juego con otra apariencia.
- **Cada pilar desbloquea una parte del negocio:**
  - **Organiza → la caja:** registra ventas y gastos. El puesto deja de «perder plata sin saber dónde».
  - **Ahorra → la bóveda:** fondo para imprevistos. Ahora aguanta la ruleta de imprevistos.
  - **Aprende → la oficina:** puede invertir el excedente y entender lo que le ofrecen.
  - **Practica → la expansión:** decide si abrir una segunda sede con datos y no con corazonadas.
- **Eventos semanales** que ponen a prueba lo aprendido: «Llegó un proveedor con precio en otra moneda», «Subió el alquiler 15 %», «Te ofrecen un préstamo exprés». Si el usuario completó el módulo, ve cómo responder; si no, el evento lo lleva a la lección.
- **Decoración y mejoras** que se compran con XP: un letrero, una planta, un mostrador. Son cosméticos: no dan ventaja ni cuestan dinero real.

**Por qué un emprendimiento:** funciona igual en Caracas, Bogotá, Lima, Ciudad de México o Madrid. Además, en la región muchos jóvenes tienen o tendrán un negocio propio o ingresos por cuenta propia. Es una metáfora más universal que «tu cartera de inversión».

**Versión mínima** (si hay poco tiempo): una ilustración del puesto que gana piezas al completar cada pilar. Sin eventos ni tienda.

### 3.7 Temporadas y eventos

Un tema por mes, con 1 logro de temporada y retos especiales:

| Mes | Temporada | Idea |
|---|---|---|
| Enero | «Cuesta de enero» | Reconstruir el presupuesto después de las fiestas |
| Marzo | «Mes del consumidor» | ¿Estafa o no? edición especial |
| Mayo | «Ofertas de mitad de año» (Hot Sale, CyberDay) | Carrito al límite con ofertas trampa |
| Junio–julio | «Copa del dinero» | Torneo de preguntas por equipos, con forma de mundial (como el Fútbol Financiero de Visa [13]) |
| Noviembre | «Black Friday» | Duelo de ofertas: contado contra cuotas |
| Diciembre | «Aguinaldo inteligente» | Repartir el bono de fin de año entre deudas, ahorro y gustos |

### 3.8 Ligas y social (opcional)

- **Ligas semanales** de unas 30 personas que suben o bajan por **XP de constancia**, no por velocidad. Se pueden apagar en Ajustes.
- **Racha con amigos** (3.2) y **reto a un amigo:** mandas un «Duelo de ofertas» por WhatsApp y comparan resultados.
- **Modo aula o institución:** un docente o una casa de bolsa crea un grupo, ve el avance agregado (sin datos individuales sensibles) y lanza retos al grupo, como Greenlight para padres o Zogo para bancos.

### 3.9 Recordatorios que no molestan

- **Uno al día como máximo**, a la hora que elige el usuario.
- **Mensajes que rotan,** con humor y nunca con culpa: «Tu café abrió hoy. ¿Revisamos la caja? (2 min)», «Te quedan 2 tarjetas para rescatar».
- **Si no vuelve en 3 días,** el recordatorio se espacia: el algoritmo de Duolingo aprendió qué mensaje y qué momento funcionan [22].
- **En iPhone** las notificaciones web requieren instalar la app en la pantalla de inicio (iOS 16.4 o posterior). Se invita a instalarla después de la primera lección, no antes.

### 3.10 Límites éticos (lo que no haremos)

| No | Por qué |
|---|---|
| Cajas sorpresa, ruletas o sorteos con dinero o compras | Es una app que enseña a no apostar |
| Vidas o corazones que bloqueen la lección | Duolingo los reemplazó en 2025 porque frustraban a los principiantes [23] |
| Puntuar por rapidez | Induce a adivinar [21] |
| Notificaciones culposas o más de una al día | Queman la confianza |
| Recompensas en dinero real o cripto | Cambian el motivo para aprender y tienen riesgo regulatorio |
| Recomendar productos o acciones | Educar, nunca asesorar |
| Rankings con datos personales | Privacidad; las ligas usan alias |

---

## 4. Internacional sin perder el alma

### 4.1 Diagnóstico: el problema no es lo venezolano, es lo abstracto

**Lo que hay que conservar:** las dos monedas, la inflación y la devaluación. **No son «cosas de Venezuela»:**

- Argentina, Bolivia, Perú, Uruguay, Paraguay y Cuba conviven con el dólar en el ahorro o en los precios.
- Ecuador, Panamá y El Salvador usan el dólar.
- Millones de migrantes ganan en una moneda y envían o gastan en otra.

Enseñar a pensar en dos monedas es una **ventaja internacional**, no una limitación. Ninguna app de la comparación lo hace.

**Lo que hay que cambiar:**

1. **El símbolo Bs fijo en el texto.** Debe salir de un paquete de país.
2. **Unas pocas palabras regionales en la interfaz:** «plata» en títulos, «vuelto» y «pago móvil».
3. **Ejemplos poco cercanos.** Panaderías, arreglos, materiales y hornos. Un joven de 18 a 30 años piensa en otras cosas:

| Hoy en la app | Propuesta universal |
|---|---|
| «Le pagaron US$55 por arreglos» | «Te pagaron US$55 por un trabajo freelance en una plataforma» |
| «Copropietario de una panadería» | Seguir con la panadería en un caso, pero sumar ejemplos con marcas de la vida diaria: una app de música, una cadena de comida o una empresa de videojuegos (ficticias o genéricas) |
| Compra en una feria con efectivo | Pagar con QR, con transferencia instantánea o en cuotas en una tienda en línea |
| Sin tarjeta de crédito (0 menciones) | Módulo 4: tarjeta, pago mínimo e intereses del saldo pendiente |
| Sin suscripciones | Módulo 3: «las suscripciones hormiga» (streaming, música, nube) |
| Sin remesas (0 menciones) | Módulo 10: enviar dinero a la familia y la comisión por el tipo de cambio |
| Sin trabajo por apps | Módulo 2: ingresos variables de reparto o transporte por app |
| Sin «compra ahora, paga después» | Módulo 4: cuotas sin interés que sí tienen costo |
| Cripto solo de pasada | Módulo 13: dólar digital (stablecoin), qué es y cómo podrías perder |

### 4.2 Modelo recomendado: «núcleo neutro + paquete de país»

```
┌──────────────────────────────────────────────────────────────┐
│ 1. NÚCLEO UNIVERSAL (~80 % del contenido)                    │
│    Español neutro · US$ · nombres diversos · situaciones     │
│    cotidianas modernas · sin marcas ni instituciones reales  │
├──────────────────────────────────────────────────────────────┤
│ 2. CAPA «DOS MONEDAS» (~15 %)                                │
│    Casos con moneda local y dólar. La moneda local es una    │
│    variable: {local}. La tasa del caso, un parámetro.        │
├──────────────────────────────────────────────────────────────┤
│ 3. PAQUETE DE PAÍS (~5 %)                                    │
│    Símbolo y nombre de la moneda · escala de la tasa del     │
│    caso · medios de pago · regulador · palabras locales      │
│    · temporadas (aguinaldo, utilidades, decimotercer sueldo) │
└──────────────────────────────────────────────────────────────┘
```

**Ejemplo de paquetes:**

| Campo | Venezuela | Colombia | México | Argentina | Neutro (sin país) |
|---|---|---|---|---|---|
| Moneda local | Bs (bolívar) | COP (peso) | MXN (peso) | ARS (peso) | Solo US$ |
| Escala de la tasa del caso | 50 por US$ | 4.000 por US$ | 20 por US$ | 1.000 por US$ | — |
| Pago instantáneo | Pago Móvil | Nequi / Bre-B | SPEI / CoDi | Transferencia / QR | «transferencia instantánea» |
| Bono de fin de año | Utilidades | Prima | Aguinaldo | Aguinaldo | «bono de fin de año» |
| Regulador de valores | SUNAVAL | SFC | CNBV | CNV | «el regulador de tu país» |
| Palabra para «dinero» en la interfaz | dinero | dinero | dinero | dinero | dinero |

Las escalas son **de ejemplo**, para que las cifras parezcan creíbles en cada país. Los casos siguen usando tasas ficticias fechadas, como hoy.

**Cómo se elige el paquete:** en la primera pantalla, «¿Dónde vives?», con el país detectado por idioma o zona horaria como sugerencia. Se puede cambiar en Ajustes. Para el lanzamiento bastan **Venezuela + Neutro**. Los demás se suman cuando haya un socio o usuarios en ese país.

### 4.3 Cómo se hace en el código

Hoy los importes están escritos dentro del texto (`"Luis recibe Bs 900 y acuerda devolver Bs 990"`) y las respuestas son números fijos (`amount("Límite para ocio en US$", 8, …)`).

1. **Plantillas en el texto:** `"Luis recibe {L:900} y acuerda devolver {L:990}"`. Una función `formatLocal(valorBase, paquete)` aplica el símbolo y la escala.
2. **Casos paramétricos:** cada caso define sus datos (`ingreso`, `gastos`, `tasa`) y una función que calcula la respuesta. Esto resuelve a la vez:
   - la internacionalización (la escala cambia por país);
   - el hallazgo H1 de la auditoría (cada intento trae números nuevos y no se puede copiar);
   - los formatos de reto de 3.5, que necesitan números variables.
3. **Diccionario de interfaz** (`src/i18n/es-neutro.ts`, `src/i18n/es-VE.ts`) para las etiquetas y las pocas palabras regionales.
4. **Pruebas:** una prueba por caso que verifique que la respuesta sigue siendo correcta con cada paquete y que no queda ningún «Bs» suelto fuera de las plantillas.

### 4.4 Guía rápida de español neutro para quien escribe contenido

| Evitar en la interfaz | Usar |
|---|---|
| plata, lana, pasta, guita | dinero |
| vuelto | cambio |
| carro, coche | auto o vehículo (o evitarlo) |
| celular, móvil | teléfono |
| bodega, abasto, colmado | tienda |
| pana, parcero, cuate, chamo | amigo, amiga |
| vos, ustedes como trato principal | tú |

Dentro de un **paquete de país** sí se pueden usar palabras locales (por ejemplo, «pago móvil» en Venezuela).

### 4.5 Cómo comprobar que se entiende

Antes de publicar un módulo, prueba de comprensión con **5 personas de al menos 3 países** (por ejemplo, Venezuela, Colombia y México):

- Leen el caso y explican con sus palabras qué pasa.
- Marcan cualquier palabra que no usarían.
- **Criterio:** 4 de 5 entienden el caso sin preguntar y ninguna palabra queda marcada por más de una persona.

---

## 5. Ejemplo: el módulo 1, gamificado e internacional

**Hoy:** «¿Dónde está mi plata?». 3 pantallas de lectura con saldos en Bs y US$ y un reto al final.

**Propuesta:** «¿Dónde está mi dinero?». 8 tarjetas, unos 4 minutos.

| # | Tarjeta | Interacción |
|---|---|---|
| 1 | «Tienes dinero en 3 lugares: tu cuenta del banco, una billetera digital y efectivo. ¿Dónde crees que tienes más?» | Elegir uno (no hay respuesta mala: es para despertar curiosidad) |
| 2 | Aparecen los saldos: banco {L:800}, billetera US$15 y efectivo {L:100} | **Ordena el dinero:** arrastrar de mayor a menor (la tasa del caso está a la vista) |
| 3 | «Pagaste {L:100} en efectivo por la comida de la semana. ¿Qué saldo cambia?» | Tocar la caja «efectivo» |
| 4 | «Pasas {L:250} del banco a tu billetera. ¿Ganaste o perdiste dinero?» | Gané · Perdí · **Ninguna: solo lo moví** |
| 5 | «Eso se llama **transferencia entre cuentas propias**.» (el término llega después de entender la idea) | Tocar «Entendido». El término queda en el glosario |
| 6 | «¿Mito o realidad? Si muevo dinero entre mis cuentas, tengo más dinero.» | Mito |
| 7 | **Mini caso:** «Te llega un pago de US$20 por un trabajo freelance. ¿Cuánto tienes en total, en dólares?» | Teclado numérico con la tasa a la vista |
| 8 | **Cierre:** «Ya sabes dónde está tu dinero. +15 XP · 🔥 Día 1 · Logro: Primer paso. Tu café ya tiene caja registradora.» | Continuar |

`{L:…}` se muestra como **Bs 800** en Venezuela, **COP 64.000** en Colombia o se reemplaza por dólares en el paquete Neutro.

---

## 6. Hoja de ruta

**Paso 0 (antes de todo, 1 semana): ordenar el repositorio.** Integrar la pila de 17 PRs en `main` (hallazgo H15). Sin eso, cada mejora nueva se apila sobre la anterior y es difícil de revisar.

| Fase | Semanas | Qué se entrega | Listo cuando |
|---|---|---|---|
| **1 · Primer gancho** | 1–3 | Racha con 2 protectores y modo descanso · XP y niveles con nombre · pantalla de cierre festiva · meta diaria · los 6 primeros logros de hábito · guía de español neutro aplicada a la interfaz | Un usuario termina una lección y ve racha, XP y siguiente paso. Todo guardado en el dispositivo |
| **2 · Juego y repaso** | 4–9 | Motor de tarjetas con los 8 formatos de reto · reto del día · repaso exprés de errores (1, 3 y 7 días) · cofre semanal · los 30 logros · casos paramétricos (`{L:…}` y respuesta calculada) en los 8 módulos publicados · paquetes Venezuela y Neutro | 5 a 8 jóvenes de al menos 2 países completan el nivel 1 sin ayuda y vuelven al día siguiente sin que se les pida |
| **3 · Mundo y comunidad** | 10–17 | «Mi Emprendimiento» (versión mínima, luego eventos) · recordatorios Web Push · racha con amigos · reto por WhatsApp · ligas opcionales · temporadas · modo aula o institución · ejemplos modernos en los 16 módulos en revisión | Piloto de 4 semanas con métricas (sección 7) |

**Por dónde empezar en el código:**

- `src/progress.ts` ya guarda el avance por versión; ahí se suman racha, XP y logros.
- `src/curriculum/model.ts` define el molde de lección; ahí se agregan los formatos de tarjeta y los casos paramétricos.
- `src/curriculum/CourseRunner.tsx` y `LegacyLesson.tsx` muestran las lecciones; ahí va la pantalla de cierre.

---

## 7. Cómo sabremos si funciona

| Métrica | Qué mide | Meta inicial (hipótesis para el piloto) |
|---|---|---|
| Terminan la primera lección | Si el arranque engancha | 80 % o más |
| Vuelven al día siguiente (D1) | Primer gancho | Medir la línea base y subirla en cada versión |
| Vuelven a los 7 días (D7) y a los 30 (D30) | Hábito | Línea base |
| Llegan a 7 días de racha | Hábito formado | 25 % de quienes terminan la primera lección |
| Usan un protector o el modo descanso y siguen | Si la racha flexible salva usuarios | Más de la mitad de quienes lo usan siguen activos 7 días después |
| Aciertan al primer intento | Dificultad calibrada | Entre 60 % y 85 % |
| Aciertan un caso nuevo a los 7 días | Si lo aprendido se queda | 60 % o más |
| Desactivan las notificaciones | Si molestamos | Menos de 15 % |
| Entienden el caso (prueba de 4.5) | Si el contenido es internacional | 4 de 5 personas en 3 países |

---

## Fuentes

Consultadas el 14 de diciembre de 2026. Las cifras de empresas son las que ellas publican.

1. Duolingo, «How Duolingo's streak builds habit». https://blog.duolingo.com/how-duolingo-streak-builds-habit/
2. Duolingo, «Product lessons: friend streak». https://blog.duolingo.com/product-lessons-friend-streak/
3. Duolingo, carta a accionistas T3 2026 (SEC). https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm
4. Zogo. https://zogo.com
5. Zogo, cooperativas de crédito. https://zogo.com/credit-unions
6. Truist, lanzamiento de Long Game (17 de mayo de 2023). https://ir.truist.com/2023-05-17-Truist-Foundry-launches-Long-Game-mobile-app-to-foster-healthy-financial-habits
7. The Financial Brand, «Truist Plays Long Game…». https://thefinancialbrand.com/news/digital-banking/mobile-banking-trends/truist-plays-long-game-to-boost-deposits-and-financial-education-163270
8. Fortune City en App Store. https://apps.apple.com/app/id1172713884
9. Red Dot, Fortune City. https://www.red-dot.org/project/fortune-city-25920
10. YourStory, reseña de Fortune City (2022). https://yourstory.com/2022/06/app-friday-fortune-city-game-like-approach-personal-finance
11. Greenlight, Level Up. https://greenlight.com/level-up
12. Finextra, lanzamiento de Level Up. https://www.finextra.com/pressarticle/95345/greenlight-rolls-out-financial-literacy-game-for-kids-and-teens
13. Visa, Fútbol Financiero. https://financialfootball.com · https://aw.visa.com/about-visa/newsroom/press-releases/visa-launches-new-financial-football-video-game.html
14. NGPF Arcade. https://ngpf.org/arcade · https://www.ngpf.org/blog/best-of/best-of-2025-most-played-arcade-games/
15. eToro, cuenta de práctica. https://www.etoro.com/en-us/trading/demo-account/
16. Finimize en App Store. https://apps.apple.com/app/id1335577505
17. Brilliant, «How Brilliant teaches». https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/
18. The Motley Fool, reseña de Investmate. https://www.fool.com/the-ascent/personal-finance/investmate-review/
19. PNUD, Educación financiera gamificada (Argentina). https://www.undp.org/latin-america/digitalhub4/projects/gamified-financial-education
20. Mercado Pago, «Gamificación financiera». https://www.mercadopago.com.mx/blog/gamificacion-financiera-videojuegos-dinero
21. Wang y Tahir, «The effect of using Kahoot! for learning», *Computers & Education* (2020). https://dl.acm.org/doi/10.1016/j.compedu.2020.103818
22. Yancey y Settles, KDD 2020 (Duolingo). https://research.duolingo.com/papers/yancey.kdd20.pdf
23. Duolingo, «Energy». https://blog.duolingo.com/duolingo-energy/

**Datos de Rubicon:** conteos con `grep` sobre `src/` en el commit `732a0eb`. Archivos clave: `src/curriculum/model.ts`, `catalog.ts`, `organiza.ts`, `ahorra.ts`, `aprende.ts`, `practica.ts`, `src/progress.ts` y `src/LedgerModule.tsx`.
