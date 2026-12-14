# Rubicon se juega: qué se construyó y cómo se compara con las apps de referencia

Rama: `feat/rubicon-se-juega`. Parte de la pila completa de PRs (#1 a #17, cabeza `732a0eb`) más la propuesta `PROPUESTA-ENGANCHE-E-INTERNACIONAL.md`.

## Qué incluye cada fase

| Fase de la propuesta | Qué se construyó | Archivos |
|---|---|---|
| **0 · Ordenar el repositorio** | Una sola rama con los 17 PRs apilados y la propuesta. Las 82 pruebas unitarias y las 78 de navegador seguían en verde antes de tocar nada. | — |
| **1 · Primer gancho** | Racha flexible con 2 protectores y modo descanso (7 días al año), puntos y 8 niveles con nombre, meta diaria (1, 2 o 3 actividades), tarjeta «Tu día», barra de juego en la cabecera, avisos de recompensa que no bloquean la pantalla, pantalla de cierre festiva y pantalla «Yo». Las etiquetas de docente pasan a lenguaje cotidiano y «plata» y «vuelto» a «dinero» y «cambio». | `src/game/engine.ts`, `useGame.ts`, `GameUI.tsx`, `game.css`, `src/main.tsx` |
| **2 · Juego y repaso** | Reto del día con 4 formatos que rotan, Cofre semanal, Repaso exprés a 1, 3 y 7 días, 30 logros (más 5 marcados como próximamente), banco de 24 mensajes, 30 mitos y 30 preguntas en español neutro, y paquetes de país. | `src/game/daily.ts`, `bank.ts`, `achievements.ts`, `locale.ts` |
| **3 · Mundo y comunidad** (versión mínima) | «Mi emprendimiento»: un negocio que gana una parte por cada pilar dominado. Retar a un amigo por WhatsApp. Recordatorio diario en el calendario del teléfono, sin servidor ni permisos. | `GameUI.tsx`, `src/game/social.ts` |

**Qué queda para después, porque necesita servidor o contenido nuevo:** notificaciones push, ligas, racha con amigos real, modo aula o institución, eventos semanales del emprendimiento y paquetes de país aplicados a los 24 módulos (hoy se aplican a los retos).

## Cómo se conecta con lo que ya existía

Todos los módulos guardaban su avance con una sola función, `save()` en `src/main.tsx`. El juego se engancha ahí: cada lección leída, caso superado, diagnóstico o laboratorio nuevo se convierte en una actividad que suma puntos, mantiene la racha y evalúa los logros. No hubo que tocar los 24 módulos, y sus claves de progreso no cambian.

## Comparación con las apps de referencia

Dos agentes revisores recorrieron la app en un teléfono simulado de 390 × 844 y la compararon con las apps del análisis de mercado. Uno revisó el ciclo de hábito: Duolingo, Long Game, Fortune City, Greenlight y Brilliant. El otro revisó los retos, la exactitud del contenido y lo internacional: Zogo, Fútbol Financiero de Visa, NGPF, Investopedia/eToro y Finimize. Sus hallazgos y lo que se corrigió están abajo.

<!-- RESULTADOS -->
