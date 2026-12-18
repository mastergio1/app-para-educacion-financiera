# Cómo medir un piloto de Rubicon

Rubicon no tiene servidor ni analítica. Para saber si el juego funciona en un aula o en un grupo de prueba, cada teléfono calcula sus propias métricas, y la persona que acompaña el piloto junta los resultados.

## Qué se mide

Son las métricas de la sección 7 de la propuesta. Se ven en **Yo → Mis datos del piloto**. Para un cartel o un código QR en el aula, el enlace `/#yo/piloto` abre el panel directamente.

A cada persona el panel le muestra solo lo suyo, en positivo. Las metas del grupo están solo en esta guía.

| En el teléfono | Cómo se calcula | Meta del grupo |
|---|---|---|
| Terminaste la primera lección | Se terminó «¿Dónde está mi dinero?» | 8 de cada 10 |
| Volviste al día siguiente | Hubo actividad el día 1, contando desde el primer día de uso (día 0) | Línea base |
| Volviste la segunda semana | Hubo actividad en algún día del 7 al 13 | Línea base |
| Volviste al mes | Hubo actividad en algún día del 30 al 36 | Línea base |
| Llegaste a 7 días de racha | La mejor racha llegó a 7 | 1 de cada 4 de quienes terminan la primera lección |
| Aciertos al primer intento | Las preguntas acertadas al primer intento, sobre el total respondido en los retos, la primera lección y los diagnósticos de los módulos. No cuenta la segunda oportunidad. Se muestra a partir de 10 preguntas | Entre 60 % y 85 % |
| Protectores y descansos | Cuántos se usaron. Para el primero, se mira si la persona seguía jugando en los días 7 a 13 después | Más de la mitad sigue |

Mientras la ventana de un regreso no termina, el panel dice «Todavía es pronto» y el archivo deja esa celda vacía. Las métricas no se pueden saber hasta que pasan esos días.

Dos métricas de la propuesta no se miden en el teléfono:

- **Desactivan las notificaciones.** El recordatorio es un evento del calendario del teléfono, y la app no puede ver si se borró. Pregúntalo en la encuesta de cierre.
- **Entienden el caso.** Se mide con la prueba de comprensión (sección 4.5 de la propuesta), en persona.

## Qué contiene el archivo

**Copiar mis datos** o **Descargar archivo** produce una sola fila CSV:

```
formato,codigo,aula,pais,meta,dias_desde_inicio,primera_leccion,volvio_d1,volvio_d7,volvio_d30,dias_activos,mejor_racha,racha_7,preguntas,aciertos_primer_intento,protectores_usados,dias_descanso,siguio_tras_protector,lecciones,retos_del_dia,repasos_rescatados,retos_de_clase,reto_clase,reto_clase_total,ubicacion_nivel
3,R-7K3Q,AULA-4F9M,ve,2,12,1,1,1,,8,6,0,64,47,1,0,,3,7,2,2,4,5,2
```

El archivo no lleva nombre, correo, fechas ni respuestas concretas. Solo lleva conteos, días contados desde el primer día de uso, el código al azar, el código de la clase (`aula`, si se unió a una), el país elegido y `meta`, que es la meta diaria elegida (1, 2 o 3 actividades al día), no la meta del piloto. Si el archivo llega por mensaje, quien lo recibe sabe de quién es: para un análisis anónimo, que una persona del grupo junte los archivos y entregue solo el resumen. En las celdas de sí o no, `1` es sí, `0` es no y la celda vacía significa que todavía es pronto.

`ubicacion_nivel` es el nivel (1 a 5) donde quedó la persona por el test de ubicación o por las pruebas para saltar un nivel; vacío si nunca hizo el test. El resumen del grupo lo cuenta por nivel («Ubicación por test: Nivel 1: 3 · Nivel 2: 1 · sin test: 4»). Las filas del formato anterior (sin esa columna) se siguen leyendo y cuentan como sin test.

## Modo aula: crear la clase

En el teléfono del docente, abre **`/#docente`** (también hay un enlace al final de «Mis datos del piloto»).

1. **Crea la clase.** Escribe un nombre, por ejemplo «4.º año B», sin nombres de personas. La app crea un código como `AULA-7K3Q`. La clase vive solo en tu teléfono: no hay cuenta ni servidor. Elige también cómo empieza: **todos juntos desde el Nivel 1** o **cada quien en su nivel, con el test de ubicación**. Puedes cambiarlo después; si lo haces, comparte el enlace de nuevo.
2. **Invita.** Comparte el enlace por el grupo de la clase (hay un botón para WhatsApp) o escribe el código en la pizarra; quien no tenga el enlace entra en `/#unirse` y lo escribe. Abrir el enlace no une a nadie: cada estudiante confirma con «Unirme a la clase» y puede salir cuando quiera desde «Yo».
3. **El reto de la semana.** Cada semana (de lunes a domingo) la clase tiene un reto con las mismas tarjetas para todos, en «Tu día», en «Yo → Mi clase» y en `/#reto-clase`. El primer intento de cada estudiante es el que cuenta; después puede practicar sin cambiar su resultado. Al terminar, el estudiante puede tocar «Enviar mi resultado a mi docente» y te llega por WhatsApp con su fila lista para pegar. Puedes probar el reto desde el modo docente: tu prueba no cuenta para la clase. Un teléfono pertenece a una sola clase a la vez.

## Cómo juntar los resultados

1. Pide a cada participante que toque **Copiar mis datos** (o «Enviar mis datos a mi docente» en «Yo → Mi clase») y te lo envíe, o que descargue el archivo `rubicon-piloto.csv`.
2. **En la app:** en el modo docente, pega todo lo que te llegó en «Filas recibidas» o elige los archivos. El resumen aparece al momento, solo con tu clase (puedes quitar el filtro). Nada sale de tu teléfono.
3. **En una computadora**, si prefieres: guarda los archivos en una carpeta (si te llegaron pegados en mensajes, ponlos en una sola hoja de cálculo; las cabeceras repetidas no molestan) y ejecuta el resumen. Es el mismo cálculo que el de la app:

```bash
npm run piloto -- carpeta-con-los-csv
```

Para quedarte con una sola clase, añade `--aula AULA-7K3Q` antes de la carpeta.

Además de las métricas, el resumen muestra cuántas personas jugaron el reto de clase de esta semana y sus aciertos al primer intento: `reto_clase` y `reto_clase_total` solo traen el reto de la semana en que se copió la fila, así que pide las filas antes de que termine la semana (el domingo).

El resumen arma la tabla de la propuesta: el resultado de cada métrica, cuántas personas ya se pueden medir (la base) y la meta. Al final reparte las filas por país.

Lo mejor es pedir los datos dos veces: al cumplir 14 días, para el D1 y el D7, y al cumplir 37 días, para el D30. Cada fila lleva un código al azar (por ejemplo, `R-7K3Q`) que se crea en el teléfono y no dice nada de la persona: si alguien envía su fila dos veces, el resumen se queda con la más reciente. Puedes juntar las dos rondas en la misma carpeta.
