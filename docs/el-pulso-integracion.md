# El Pulso en la beta de Rubicon Educación

Abre **El Pulso → Practica con noticias del archivo**. Los tres ejercicios son gratuitos y siguen en revisión editorial. Se puede corregir una respuesta y seguir hacia el curso o el laboratorio. Las cifras corresponden a documentos históricos. Los ejercicios no modifican el progreso del curso.

| Lectura | Qué se comprueba | Documento original |
|---|---|---|
| Diario de mercados | La decisión de tasas no basta para afirmar que la bolsa cayó. | [Reserva Federal, 21 de septiembre de 2022](https://www.federalreserve.gov/newsevents/pressreleases/monetary20220921a.htm) |
| Resumen del sábado | El rango de EE. UU. subió 0,75 puntos porcentuales. En Reino Unido, la tasa previa era 2,25 % − 0,50 puntos = 1,75 %. | [Reserva Federal, 27 de julio de 2022](https://www.federalreserve.gov/newsevents/pressreleases/monetary20220727a.htm), comunicado de septiembre y [Banco de Inglaterra, 22 de septiembre de 2022](https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2022/september-2022) |
| Empresa bajo la lupa, domingo | Entre los ejercicios 2023 y 2024 de Apple, las ventas subieron US$7.750 millones. El cambio en la utilidad neta fue 9.749 − 13.008 = −3.259 millones de dólares al considerar el mayor gasto en impuestos. | [Informe 10-K de Apple ante la SEC, ejercicio cerrado el 28 de septiembre de 2024](https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm), estados de resultados y nota 7 |

## Suscripción pausada

En la beta se mantienen desactivados `VITE_PULSO` y `PULSO_SERVICIO`. El lector ve un aviso y puede seguir leyendo sin registrarse. No se ofrece formulario, enlace de alta ni envío de datos al boletín. La ruta de estado devuelve `activo: false` y un intento de alta devuelve 503. Esto es independiente del guardado del progreso con correo.

El buzón de prueba funciona en memoria con `lector@example.test`, sin proveedor de correo. Cada simulación se inicia manualmente. La prueba no comprueba la disponibilidad del servicio externo, el calendario automático, la entrega a destinatarios reales ni la baja en ese servicio. Antes de cualquier activación hacen falta autorización, revisión de privacidad y contenidos, y verificación del servicio y su mecanismo de baja.

## Cómo repetir las comprobaciones

Con Node 24, las dependencias instaladas y los navegadores de Playwright disponibles, ejecutar en la raíz del proyecto.

- `node --test tests/pulso*.test.ts` comprueba las reglas editoriales, el servicio apagado, el consentimiento, la validación y los límites de solicitudes. Simula fallos y altas repetidas.
- `npm run build && npm run test:e2e -- pulso-muestras.spec.ts` comprueba la beta candidata en el puerto 4176. Abre las tres lecturas con teclado, verifica pistas, respuestas y enlaces, comprueba que no haya desplazamiento horizontal y que el aviso de pausa aparezca sin formulario ni solicitudes de alta.
- `npm run test:buzon` compila una variante exclusiva para pruebas locales y ejecuta Chromium y WebKit a 320 px en los puertos 8797 y 8798. Simula un primer error 503, un reintento con consentimiento, la bienvenida, las tres ediciones, el control de duplicados y la baja. Tras la baja, el buzón permanece vacío incluso al simular otra edición.
