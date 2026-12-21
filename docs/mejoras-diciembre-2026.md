# Rubicon Educación: últimas mejoras

**Beta:** https://rubicon-beta.ample.run · versión `83c10e5` · 20 de diciembre de 2026
**Rama:** `feat/rubicon-se-juega` (nada se unió a `main`)

## En resumen

- Recuperé el trabajo que Codex había desplegado en la beta sin subirlo a GitHub, y quedó guardado en la rama.
- Se arreglaron los **6 errores** del informe «Rubicon frente al mercado»: los 4 de gravedad media y los 2 de gravedad baja.
- La redacción de la app usa ahora un solo vocabulario, y el primer día es más simple.
- El **guardado del progreso con el correo** está listo y probado, pero apagado en la beta hasta que Ample pueda enviar correos.
- Pasan todas las pruebas: **222 unitarias** y **144 de extremo a extremo**. Cada cambio se comprobó en la beta en vivo, en pantalla de teléfono.

---

## 1. Trabajo de Codex recuperado

El 20 de diciembre, Codex desplegó cambios directamente en la beta. No estaban en GitHub: eran 19 archivos modificados y 4 nuevos. Los recuperé del servidor y quedaron guardados en el commit `2683a86`.

Lo que trajo Codex:

- **Modo «candidato» (beta pública):** si alguien escribe `#plus`, `#planes` o `#comunidad` (con la comunidad apagada), la app lo lleva al inicio.
- **Test del inversor y perfil del inversor:** son opcionales y no cambian el avance.
- **Cierre de cada nivel:** un caso final con tres criterios: la decisión, el dato que la sostiene y qué te haría revisarla.

Dos scripts de Codex apuntaban a archivos que no subió, así que los quité de `package.json`. En su lugar quedó un servidor de pruebas propio para el modo candidato.

---

## 2. Los 6 errores del informe de mercado

| # | Error | Gravedad | Estado |
|---|---|---|---|
| 1 | Con Chile, el test y la prueba para saltar nivel mezclan CLP y US$ | Media | ✅ Arreglado |
| 2 | Un mismo módulo se llama «2.2», «Módulo 08» y «Nivel 2 · 2 de 5» | Media | ✅ Arreglado |
| 3 | `#planes` y `#plus` siguen abriendo y ofrecen códigos | Media | ✅ Ya lo había resuelto Codex; comprobado en vivo |
| 4 | Se prometen «ligas» y «Repaso exprés» que no aparecen | Media | ✅ Arreglado |
| 5 | Inicio dice «¡Meta de hoy cumplida! 5 de 2» | Baja | ✅ Arreglado |
| 6 | El título de la pestaña no cambia; la barra de progreso retrocede | Baja | ✅ Arreglado |

### 1. Monedas mezcladas con Chile
- **Causa:** seis preguntas del test estaban escritas en bolívares y con Chile pasaban a pesos chilenos, mientras las demás seguían en dólares. Estaban en los niveles 2 y 5 de los dos juegos de preguntas. La prueba para saltar nivel usa las mismas preguntas, así que el error aparecía en los dos lugares.
- **Arreglo:** las 6 preguntas pasan a dólares, con cifras redondas. Por ejemplo, «Apartaste US$30 para emergencias, pero US$12 se liberan recién en tres días…».
- **Prueba nueva:** recorre todos los países y falla si alguna pregunta queda en moneda local.

### 2. Numeración de módulos
- Desaparece «2.2». En todas partes dice **«Módulo N de 24»**.
- El índice de cada nivel muestra el mismo número, y una ★ marca los módulos clave para completar el nivel.

### 3. Planes y Plus
- En la beta, `#plus` y `#planes` muestran el inicio y no ofrecen códigos de activación. Lo comprobé en vivo.

### 4. «Ligas» y «Repaso exprés»
Las dos cosas existen, pero no se veían cuando el texto las prometía.
- **Ligas:** viven en Comunidad y aparecen desde la segunda semana de uso. Las prometía la página de Planes, que ya no se abre.
- **Repaso exprés:** antes solo aparecía si había errores. Ahora Retos lo muestra siempre. Si está vacío, dice: *«Nada por repasar hoy. Las preguntas que falles vuelven aquí al día siguiente.»*
- Después de una ronda con errores, el aviso dice que vuelven **«mañana»** en el Repaso exprés.

### 5. «5 de 2» en la meta del día
- Cuando se supera la meta, ahora dice: *«🎯 ¡Meta de hoy cumplida! 2 de 2 y 3 de más»*.

### 6. Título de la pestaña y barra de progreso
- **Título:** solo cambiaba al pasar de una sección a otra. Ahora también cambia dentro de una pantalla, pregunta a pregunta en el test o lección a lección. Ya no lleva emojis.
- **Barra:** en el reto, al terminar 3 de 3 se sumaban las preguntas falladas para la segunda oportunidad, y la barra bajaba a «3 de 5». Ahora se queda llena, y el aviso dice *«Segunda oportunidad (1 de 2)»*.

---

## 3. Redacción más clara

### Un solo vocabulario

| Antes | Ahora |
|---|---|
| «reto» del módulo | **prueba del módulo** («Retos» queda solo para los juegos de 1 minuto) |
| «competencia», «imprescindible» | **módulo logrado**, **módulo clave** |
| «diagnóstico inicial» | **¿Cuánto sé de este tema?** |
| «1.1», «Módulo 08» | **Módulo 1 de 24** |
| «test» para varias cosas | «test» solo para el **test de ubicación** |

### Textos reescritos

| Antes | Ahora |
|---|---|
| Versión beta · Casos ficticios · Pendiente de revisión humana | Beta · Todo es práctica con dinero ficticio |
| Imprescindibles logrados 0 de 4. | Llevas 0 de 4 módulos clave de este nivel. |
| Completaste lo disponible | ¡Nivel completo! |
| La ubicación orienta… acreditan competencias. | El test te dice por dónde empezar. Un módulo cuenta como logrado cuando apruebas su prueba. |
| Opcional y gratis. No cambia tu progreso ni el test de conocimientos. | Opcional. No cambia tu avance. |
| Probar otra variante · Profundizar con otro supuesto | Otro caso parecido · ¿Y si cambia algo? |
| Resolver el reto / Ir al reto | Ir a la prueba del módulo |

- El aviso «Test del inversor · Se abre cuando termines…» solo aparece cuando falta poco para abrirlo.
- Proyecto final: *«Arma un plan para un mes con ingresos que cambian: qué pagas primero, qué guardas y cuándo lo revisas.»*

### Primer día más limpio
- **Aprender** muestra solo el nivel, «Continuar» y el test de ubicación. El selector de módulos y el test del inversor quedan dentro de **«Más opciones»**.
- **La primera lección** empieza por su tema: *«7 tarjetas, unos 4 minutos. Vas a seguir tu dinero entre el banco, una billetera digital y el efectivo.»* El país y la meta diaria están a un toque, en «Cambiar país o meta diaria».
- Todas las tasas ficticias llevan la misma fecha: 7 de diciembre de 2026.

---

## 4. Guardar el progreso con el correo

**Para qué sirve:** si alguien cambia de teléfono, se le borra el navegador o pasa del navegador a la app instalada, recupera su nivel y sus lecciones. No tiene que repetir el test de ubicación.

**Cómo funciona para el estudiante** (en «Yo», sección «Guardar mi progreso»):
1. Escribe su correo y toca «Enviarme un código».
2. Recibe un código de 6 dígitos (no hay contraseña) y toca «Entrar».
3. Desde ahí, el progreso se copia solo cada 20 segundos y al cerrar la app.
4. En otro teléfono entra con el mismo correo y el progreso vuelve solo. Si ese teléfono también tenía avance, elige cuál usar: «Traer el progreso guardado» o «Quedarme con el de este teléfono».
5. Puede salir en un teléfono o borrar su cuenta y la copia guardada.

En el resultado del test aparece un aviso breve: *«Para no repetir el test si cambias de teléfono, guarda tu progreso con tu correo en «Yo»».*

**Privacidad y seguridad:**
- El servidor **no guarda el correo**, solo una huella cifrada que no permite leerlo.
- El código vence a los 15 minutos. Permite 5 intentos y 4 envíos por hora; también hay límites por conexión.
- Solo se copia el progreso de la app (claves `rubicon:`), hasta 256 KB por cuenta. Las cuentas sin uso en 2 años se borran solas.
- Aviso para menores: *«Si eres menor de edad, pide permiso a tu representante.»*

**Estado: apagado en la beta (por decisión tuya).**
Ample solo envía correos reales con el plan **Pro (US$20 al mes, 1.000 correos)**. Hasta entonces, la beta se despliega con `CUENTAS=0` y la sección no aparece. Para activarlo basta con pasar a Pro y desplegar sin ese ajuste; la app no necesita cambios.

---

## 5. Pruebas

- **Unitarias (222):** incluyen el flujo completo de cuentas (sin correo guardado en la base, sesiones, límites de intentos y envíos) y que el test no mezcle monedas en ningún país.
- **De extremo a extremo (144):** incluyen:
  - un teléfono hace el test y guarda su progreso; otro teléfono entra con el mismo correo, recupera el nivel y no ve el test de nuevo;
  - el primer día en Aprender y la numeración de los módulos;
  - el repaso exprés vacío en Retos;
  - la meta superada, el título de la pestaña y la barra de la segunda oportunidad.

## 6. Versiones publicadas en la beta

| Versión | Qué trajo |
|---|---|
| `2860c90` | Redacción y guardado con correo |
| `7b48814` | Test en dólares, repaso exprés siempre visible y guardado apagado (`CUENTAS=0`) |
| `83c10e5` | Meta del día, título de la pestaña y barra de progreso |

## 7. Pendiente

- **Probar la beta en el teléfono** antes de decidir si se une a `main`.
- **Decidir el plan Pro de Ample** para activar el guardado con correo.
- Del informe de mercado, siguen pendientes las tareas de producto, no errores: lecciones más interactivas, un panel docente con servidor, más contenido para un semestre y una medición de impacto.
