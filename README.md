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
