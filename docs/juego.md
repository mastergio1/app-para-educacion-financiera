# Rubicon se juega: qué se construyó y cómo se compara con las apps de referencia

Rama: `feat/rubicon-se-juega`. Parte de la pila completa de PRs (#1 a #17, cabeza `732a0eb`) más la propuesta `PROPUESTA-ENGANCHE-E-INTERNACIONAL.md`.

## Qué incluye cada fase

| Fase de la propuesta | Qué se construyó | Archivos |
|---|---|---|
| **0 · Ordenar el repositorio** | Una sola rama con los 17 PRs apilados y la propuesta. Las 82 pruebas unitarias y las 78 de navegador seguían en verde antes de tocar nada. | — |
| **1 · Primer gancho** | Racha flexible con 2 protectores y modo descanso (7 días al año), puntos y 8 niveles con nombre, meta diaria (1, 2 o 3 actividades), tarjeta «Tu día», barra de juego en la cabecera, avisos de recompensa que no bloquean la pantalla, pantalla de cierre festiva y pantalla «Yo». Las etiquetas de docente pasan a lenguaje cotidiano y «plata» y «vuelto» a «dinero» y «cambio». | `src/game/engine.ts`, `useGame.ts`, `GameUI.tsx`, `game.css`, `src/main.tsx` |
| **2 · Juego y repaso** | Los 8 formatos de la propuesta: 7 retos del día, uno por día de la semana (lunes Ordena el dinero, martes Carrito al límite, miércoles Ruleta de imprevistos, jueves Duelo de ofertas, viernes Caza la comisión, sábado ¿Estafa o no?, domingo ¿Mito o realidad?), más el Cofre semanal (10 tarjetas, se abre con 8 y regala un protector). Segunda oportunidad en la misma ronda con lo que fallaste. Repaso exprés a 1, 3, 7, 14 y 30 días: desde el segundo paso trae otra tarjeta del mismo módulo y, si hay números, otras cifras. Puntos por acierto; las rondas extra cuentan como práctica y no inflan la temporada. 30 logros con barra de avance (5 más marcados como próximamente). Banco de 25 mensajes, 30 mitos y 30 preguntas con el porqué de cada respuesta equivocada. 7 paquetes de país: Internacional, Venezuela, Colombia, México, Argentina, Perú y España. | `src/game/daily.ts`, `bank.ts`, `achievements.ts`, `locale.ts`, `GameUI.tsx` |
| **3 · Mundo y comunidad** (versión mínima) | «Mi emprendimiento»: un negocio que gana una parte por cada pilar dominado. Retar a un amigo por WhatsApp. Recordatorio diario en el calendario del teléfono, sin servidor ni permisos. | `GameUI.tsx`, `src/game/social.ts` |

**Qué queda para después, porque necesita servidor o contenido nuevo:** notificaciones push, ligas, racha con amigos real, modo aula o institución, eventos semanales del emprendimiento y paquetes de país aplicados a los 24 módulos (hoy se aplican a los retos, el cofre y el repaso).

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
| Faltaban 3 formatos de la propuesta | — | Ordena el dinero, Ruleta de imprevistos y Caza la comisión |
| Mitos con pistas de redacción y mensajes con remitentes que delataban la respuesta | Zogo | Banco revisado: frases absolutas y prudentes en verdades y mitos, remitentes neutros, contexto al inicio del mensaje |
| Avisos tapaban el botón «Siguiente» | — | Avisos arriba, más cortos y se cierran al tocarlos |
| Calendario sin días de la semana | Duolingo: semana de lunes a domingo | Calendario por semanas con encabezados |
| «1 días», sin aviso cuando los protectores están llenos, «Así se aprenden» | — | Corregidos |
| El calendario desbordaba la pantalla del teléfono y desplazaba los toques | — | Corregido; una prueba de navegador lo cubre |

<!-- RESULTADOS -->
