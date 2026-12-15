# Fase de pruebas: del piloto al lanzamiento

Las 10 fases de la propuesta están construidas. Antes de abrir Rubicon al público, la app pasa por cuatro etapas. Cada una tiene una condición para pasar a la siguiente. Si no se cumple, se corrige y se repite la etapa.

| Etapa | Con quién | Cuánto dura | Servidor | Para pasar a la siguiente |
|---|---|---|---|---|
| **1 · Pruebas internas** | El equipo y probadores automáticos | 1 a 2 semanas | De prueba | Cero errores bloqueantes o altos abiertos; todas las pruebas automáticas pasan |
| **2 · Piloto en aulas** | 2 o 3 docentes, 30 a 90 estudiantes con permiso del colegio y de sus familias | 2 semanas | No hace falta (modo aula sin servidor) | 8 de cada 10 terminan la primera lección; ningún progreso perdido; los docentes entienden el resumen sin ayuda |
| **3 · Beta cerrada** | 100 a 300 personas por invitación: aulas del piloto y adultos de 18 o más | 4 semanas | Sí, con dominio y HTTPS | Sin caídas del servidor en una semana; ningún incidente con menores; regreso a la segunda semana igual o mejor que en el piloto |
| **4 · Lanzamiento** | Público | — | Sí | Política de privacidad revisada por un abogado; copias de seguridad probadas; monitoreo activo |

## Etapa 1: pruebas internas

Tres probadores revisan la app al mismo tiempo, cada uno desde un ángulo:

- **Una estudiante con un teléfono barato** (Android de 360 px y de 320 px, conexión lenta): hace todo el recorrido desde cero, varios días seguidos con `?hoy=`, en el aula y en la comunidad. Revisa en cada pantalla el desbordamiento, los errores de la consola y el español neutro.
- **Accesibilidad, rendimiento y actualización:** axe-core y teclado en cada pantalla, modo oscuro y zoom; tiempos de carga con CPU lenta y 3G; y lo más delicado: que quien ya tenía la versión anterior instalada **no pierda su progreso** al actualizar.
- **Servidor bajo carga:** miles de perfiles, reinicios bruscos, copias de seguridad en caliente, cambios de semana en Caracas, Ciudad de México y Madrid, e intentos de abuso (buscar códigos de amigo, inundar solicitudes, saltarse un bloqueo).

Cada hallazgo se anota con su gravedad y los pasos para repetirlo. Los bloqueantes y altos se corrigen con una prueba que evite que vuelvan. El resultado queda en la tabla «Pruebas internas» de `docs/juego.md`.

## Etapa 2: piloto en aulas

Usa lo que ya existe: el **modo aula** (`/#docente`) y **Mis datos del piloto** (`/#yo/piloto`). La guía completa está en [`piloto.md`](piloto.md).

Antes de empezar:

1. **Permiso.** Carta del colegio y consentimiento de la familia de cada menor. La app no pide nombres, pero el piloto sí observa a personas.
2. **Una sola versión.** Todos usan la misma compilación. La versión se ve en «Yo», abajo; anótala.
3. **Un canal de reportes.** Un grupo de WhatsApp o un correo del equipo. Los docentes reciben el enlace de «Reportar un problema», que copia la versión, el teléfono y la pantalla, sin datos de la persona.

Qué observar en persona, además de las métricas del panel:

- ¿Entienden qué hacer en la primera pantalla sin que nadie les explique?
- ¿Dónde se traban? Anota la pantalla y la frase exacta que dicen.
- ¿El docente puede crear la clase, compartir el código y leer el resumen solo?
- Encuesta de cierre, de 5 preguntas, al final de la segunda semana:
  1. Del 1 al 5, ¿qué tan fácil fue usar Rubicon?
  2. ¿Qué fue lo que más te gustó?
  3. ¿Qué cambiarías?
  4. ¿Desactivaste el recordatorio? ¿Por qué?
  5. ¿Se lo recomendarías a un amigo? (sí / tal vez / no)

## Etapa 3: beta cerrada con servidor

Lo que hace falta antes de invitar a la primera persona:

- [ ] Elegir el alojamiento (ver «Dónde alojarlo» en [`servidor.md`](servidor.md)) y un dominio con HTTPS.
- [ ] Generar las claves de avisos (`npm run servidor:claves`) y poner un correo real en `VAPID_SUBJECT`.
- [ ] Copia de seguridad diaria de la base de datos, guardada fuera del servidor, y **una restauración de prueba** antes de empezar.
- [ ] Aviso si el servidor deja de responder (por ejemplo, un monitor gratuito que consulte `/api/salud` cada 5 minutos).
- [ ] Política de privacidad y términos en lenguaje claro, enlazados desde la comunidad, con una versión para familias.
- [ ] Una persona responsable de revisar los reportes cada día y de responder un incidente con un menor en menos de 24 horas.

Qué medir cada semana:

| Qué | Dónde se ve | Señal de alerta |
|---|---|---|
| Perfiles nuevos y activos por día | Base de datos (`players`, `days`) | Caída de más de la mitad de una semana a otra |
| Regreso al día siguiente y a la segunda semana | Mis datos del piloto y base de datos | Peor que en el piloto |
| Errores del servidor (respuestas 500) | Registro del servidor | Más de uno al día |
| Solicitudes de amistad rechazadas y bloqueos | Base de datos (`blocks`) | Una persona bloqueada por varias: revisar |
| Avisos desactivados | Base de datos (perfiles que tenían aviso y ya no) | Más de 1 de cada 3 |

## Etapa 4: lanzamiento

Se lanza cuando la beta cumple sus condiciones y está lista la lista de [`servidor.md`](servidor.md#antes-del-lanzamiento-público). Primero en un país, con un grupo de docentes aliados, y después en los demás.
