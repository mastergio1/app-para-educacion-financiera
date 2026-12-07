# Rubicon Educación

Primer módulo de una PWA de educación financiera para adultos en Venezuela. Tres microlecciones explican el rendimiento bruto, la comisión fija y el resultado neto. El alumno demuestra la competencia al resolver un caso con importes distintos a los del ejemplo. Una respuesta incorrecta muestra el cálculo y permite practicar con otra variante.

El ejemplo usa US$15 ficticios, rendimiento del 10 % por un período y una sola comisión de US$2. El resultado neto es −US$0,50 y el saldo final es US$14,50. Los ejercicios excluyen impuestos, inflación y variaciones cambiarias. El cálculo opera en centavos y puntos básicos. Redondea el rendimiento bruto al centavo más próximo, con los empates alejándose de cero.

## Ejecutar en local

Con Node.js 24 o superior:

```sh
npm ci
npm run dev
```

## Verificar el cambio

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

El build comprueba TypeScript. Si Chromium ya está instalado, se puede indicar su ejecutable con la variable de entorno CHROMIUM_PATH. Las pruebas de navegador sirven el build en el puerto 4173 y simulan una pantalla móvil de 390 × 844.

## Progreso y uso sin conexión

El progreso se guarda en el navegador, por versión de contenido. Leer las tres lecciones y superar el reto son hitos independientes. Borrar los datos del sitio elimina el progreso. Si el guardado está bloqueado, se indica en pantalla y se conserva el avance durante la sesión. La versión compilada puede recargarse sin conexión después de la primera carga completa en HTTPS o localhost.

## Alcance de esta entrega

La aplicación y la ilustración son originales. React y las tipografías se sirven localmente. Sus avisos de licencia se incluyen en `public/licenses/`. Los casos son sintéticos. Esta versión funciona sin backend, cuentas ni servicios financieros. La revisión pedagógica con usuarios y las pruebas en teléfonos físicos quedan pendientes.

[Captura de la pantalla inicial en móvil](docs/aula-movil.png)

## Laboratorio bancario

Disponible desde el aula, desde Progreso o al aprobar el reto de comisiones. El enlace directo termina en `/#laboratorio-bancario`. La simulación B01 permite variar retiros, financiación y pérdida en créditos, y comparar cada ajuste con un banco que recibe los mismos pedidos de retiro. Cada control recalcula un único día a partir del balance de apertura.

El efectivo disponible es la caja inicial más la financiación recibida. El banco paga hasta agotar la caja o satisfacer los retiros. Solo lo pagado reduce los depósitos. La financiación aumenta la deuda y la pérdida en créditos reduce el patrimonio. Los datos son ficticios, expresados en dólares enteros. El modelo mide la capacidad de pago del día y el patrimonio contable.

El reto utiliza tres balances distintos al del simulador. Para acreditar el diagnóstico deben coincidir ambos resultados, retiros pendientes y patrimonio final. El logro bancario se guarda en su propia clave local versionada. La aplicación conserva el avance previo de comisiones. El simulador y los casos funcionan sin conexión después de cargar la versión compilada.

[Captura del laboratorio en móvil](docs/banco-movil.png)

## Organiza · ¿Dónde está mi plata?

El módulo 01 se abre desde Mi aula o Progreso y admite el enlace directo `/#organiza-saldos`. Incluye un diagnóstico inicial opcional, tres microlecciones, una práctica con registro manual y un reto con tres variantes.

El cuaderno comienza con Bs 800 en el banco, Bs 200 en efectivo y US$10. A la tasa ficticia de Bs 50 por US$1 del 7 de diciembre de 2026, el total inicial equivale a US$30. Tras un gasto en efectivo de Bs 100, equivale a US$28. Mover Bs 250 del banco a la cartera conserva ese total. Las tasas y fechas se incluyen en cada caso y sirven exclusivamente para estos ejercicios.

El cálculo usa unidades monetarias menores enteras. Se suman primero los bolívares, se convierte el subtotal con una única tasa del caso y se redondea al centavo de dólar más cercano, con los empates hacia arriba. Los movimientos manuales permiten ingresos, gastos y transferencias entre las dos cuentas en bolívares, sin comisión ni sobregiro. El saldo y cada movimiento admiten hasta un millón en su moneda.

La competencia requiere acertar el saldo bancario y el total equivalente en el mismo caso nuevo. El navegador guarda el diagnóstico, las lecciones completadas y la competencia del módulo en claves versionadas. La práctica manual es temporal. Se conserva el progreso previo de comisiones y del laboratorio bancario.

[Captura del módulo de saldos en móvil](docs/saldos-movil.png)
