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
formato,codigo,pais,meta,dias_desde_inicio,primera_leccion,volvio_d1,volvio_d7,volvio_d30,dias_activos,mejor_racha,racha_7,preguntas,aciertos_primer_intento,protectores_usados,dias_descanso,siguio_tras_protector,lecciones,retos_del_dia,repasos_rescatados
1,R-7K3Q,ve,2,12,1,1,1,,8,6,0,64,47,1,0,,3,7,2
```

El archivo no lleva nombre, correo, fechas ni respuestas concretas. Solo lleva conteos, días contados desde el primer día de uso, el código al azar, el país elegido y `meta`, que es la meta diaria elegida (1, 2 o 3 actividades al día), no la meta del piloto. Si el archivo llega por mensaje, quien lo recibe sabe de quién es: para un análisis anónimo, que una persona del grupo junte los archivos y entregue solo el resumen. En las celdas de sí o no, `1` es sí, `0` es no y la celda vacía significa que todavía es pronto.

## Cómo juntar los resultados

1. Pide a cada participante que pulse **Copiar mis datos** y te lo envíe, o que descargue el archivo `rubicon-piloto.csv`.
2. Guarda todos los archivos en una carpeta. Si te llegaron pegados en mensajes, ponlos en una sola hoja de cálculo; las cabeceras repetidas no molestan.
3. Ejecuta el resumen:

```bash
npm run piloto -- carpeta-con-los-csv
```

El resumen arma la tabla de la propuesta: el resultado de cada métrica, cuántas personas ya se pueden medir (la base) y la meta. Al final reparte las filas por país.

Lo mejor es pedir los datos dos veces: al cumplir 14 días, para el D1 y el D7, y al cumplir 37 días, para el D30. Cada fila lleva un código al azar (por ejemplo, `R-7K3Q`) que se crea en el teléfono y no dice nada de la persona: si alguien envía su fila dos veces, el resumen se queda con la más reciente. Puedes juntar las dos rondas en la misma carpeta.
