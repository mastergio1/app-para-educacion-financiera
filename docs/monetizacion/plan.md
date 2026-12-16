# Plan de monetización de Rubicon Educación

Diciembre de 2026. Se basa en tres investigaciones, con fuentes y fechas en esta carpeta:
[modelos.md](modelos.md) (apps comparables), [venezuela.md](venezuela.md) (mercado y pagos) e [institucional.md](institucional.md) (colegios, bancos y ONG).
Los precios son hipótesis para probar, no datos de mercado.

## 1. Lo que dice la investigación, en seis frases

1. Las apps que funcionan dejan **todo el temario gratis** y cobran profundidad, herramientas o comodidad (Duolingo, Khan Academy, Sololearn). Cobrar el temario rompería la promesa de Rubicon y la confianza de padres y docentes.
2. De cada 100 personas que prueban una app freemium, pagan **entre 1 y 4** (la mediana es 2,1 %). Duolingo llega al 8,6 %, pero es una excepción.
3. En educación financiera para jóvenes, **quien paga es un adulto o una institución**: el padre (Greenlight, Acorns Early) o un banco que patrocina (EVERFI, Zogo, Banzai). Ninguna app solo educativa vive de que el joven pague.
4. En Venezuela **ningún actor** combina juego, laboratorios con dinero ficticio, contexto en bolívares, noticias con fuentes, contenido para 14-17 años y modo aula. Los bancos dan charlas o portales viejos y casi ninguno mide resultados. Esa es la ventaja de calidad.
5. Los venezolanos sí pagan suscripciones en dólares (Netflix desde US$3,99; Spotify estudiante US$3,49), pero el ingreso es bajo (asalariado privado ≈ US$230/mes) y **no hay cobro recurrente sencillo**. Stripe y Paddle no operan; pago móvil, Zelle y Cashea no renuevan solos.
6. Por eso **el ingreso principal tiene que venir de colegios y patrocinadores**, y Plus debe ser un complemento con contenido real, no la base del negocio.

## 2. Los planes propuestos

### Gratis, para siempre (lo que ya existe, sin recortes)

- Los 24 módulos, los 5 niveles, el test de ubicación y las pruebas para saltar niveles.
- Reto del día, repaso, cofre, temporadas, racha, ligas y amigos.
- Laboratorios básicos (banco, tasas, devaluación, Radar de Carteras básico).
- El Pulso diario y el resumen dominical de «Empresa bajo la lupa».
- Modo aula básico para docentes y certificado del temario fundamental.
- **Sin anuncios, sin vidas que se acaban y sin pagar para ganar en las ligas.**

### Plus (lo que hay que construir)

Para quien quiere ir más allá: adultos, jóvenes con apoyo del representante y estudiantes universitarios. Tres bloques con valor real:

| Bloque | Qué incluye | Base que ya existe |
|---|---|---|
| **Mis finanzas** | Herramientas con datos propios, guardados solo en el teléfono: presupuesto en Bs y US$ con la tasa del día, metas reales, plan para deudas y fondo de emergencia, alertas de vencimientos. | Módulos de saldos, compromisos, metas e imprevistos. |
| **Investigación** | «Empresa bajo la lupa» completo cada domingo (estados financieros, riesgos y preguntas abiertas), biblioteca de informes anteriores y El Pulso ampliado. | Informe de muestra sobre MercadoLibre. |
| **Laboratorios avanzados** | Radar de Carteras de siete dimensiones, simulador de tarjeta y préstamos, proyección con inflación, escenarios de El Enjambre. | Radar básico, laboratorios de tasas y devaluación. |

Más adelante: tutor con IA con cuota, solo si su costo y su seguridad para menores quedan resueltos.

### Familiar

Plus para hasta 4 personas y un **panel para el representante**: avance de cada hijo, nivel, racha y temas pendientes, sin ver las respuestas. El representante es quien paga.

### Docente

El modo aula sigue **gratis**. Así cada docente trae a su grupo y abre la puerta a la venta institucional.

### Institucional (la fuente principal de ingresos)

| Paquete | Para quién | Qué recibe | Precio de partida |
|---|---|---|---|
| **Colegio Pro** | Colegios privados y redes | Plus para todos los alumnos, panel docente con resultados por nivel, test de entrada y de salida, informes para padres, certificados con el nombre del colegio y soporte. | US$4-6 por alumno al año (mínimo US$150-300 por colegio). |
| **Aliado patrocinador** | Bancos y fintech | Financia el acceso de colegios públicos o subsidiados. Recibe mención en la app (sin publicidad de productos), un informe de impacto con datos agregados y certificados co-firmados. | Piloto US$1.500-3.000; regional US$10.000-30.000; nacional US$40.000-80.000. |
| **Proyecto con evaluación** | ONG y organismos (UNICEF, CAF, BID) | Programa medido con test de entrada y salida, como piden sus convocatorias. | US$0,5-2 por alumno o proyectos de US$5.000-25.000. |

Una cuenta rápida muestra por qué: con 10.000 usuarios activos al mes y un 2 % en Plus, entran unos US$500 al mes. Un solo piloto con un banco equivale a 3-6 meses de eso.

## 3. Precios de Plus

| Mercado | Mensual | Anual | Familiar |
|---|---|---|---|
| **Venezuela** | US$2,99 (se cobra en Bs a la tasa BCV del día) | US$19,99 (≈ US$1,67 al mes) | US$4,99 al mes |
| Colombia, México, Perú, Chile | US$3,99-4,99 en moneda local (por ejemplo COP 14.900, MXN 79, S/ 14,90) | Unos 8 meses del mensual | Unos 1,7 veces el individual |
| Argentina | US$2,99 | US$19,99 | US$4,99 |

- El **anual va destacado**: renueva el 83 % frente al 39 % del mensual, y en Venezuela evita cobrar cada mes.
- Hay **descuento estudiantil** con correo de universidad o código del colegio.
- **Prueba de 7 días** sin pedir medio de pago.

## 4. Cómo cobrar

1. **Etapa 1: períodos prepagados** (mensual, trimestral, anual).
   - Pago móvil con verificación automática (por ejemplo Pabilo), transferencia en Bs, Zelle y Binance Pay solo para adultos.
   - El anual se puede pagar en cuotas con Cashea.
   - Cobrar en bolívares le ahorra al cliente el IGTF del 3 %.
2. **Etapa 2: códigos prepagados**, que venden colegios, aliados o tiendas. También sirven para regalar Plus.
3. **Etapa 3: Google Play** (la PWA empaquetada como app de Android) para el cobro recurrente real, que sí admite comerciantes venezolanos. Se evalúa cuando haya volumen, porque cobra comisión.
4. En la región: una pasarela con tarjeta (Mercado Pago o similar) a nombre de una empresa fuera de Venezuela, si se crea.

Reglas que no se negocian:
- **Paga siempre un adulto**: los menores de 18 ven «Pídele a tu representante» y un enlace para él.
- Nada de pagar dentro de una ronda ni de ofertas con cuenta regresiva para menores.

## 5. Reglas éticas con patrocinadores (por tratarse de menores)

- Sin publicidad de productos ni de crédito dentro de la app. El patrocinador aparece como «Con el apoyo de…», no como anunciante.
- El patrocinador recibe **solo datos agregados**, nunca de grupos de menos de 10 alumnos y nunca nombres. Los alumnos usan apodos.
- Un **comité editorial independiente** aprueba el contenido; el patrocinador no lo edita.
- **Lista de sectores excluidos**: apuestas, préstamos de alto costo y criptomonedas especulativas como marca visible. Cashea o Binance solo podrían aportar a un fondo común sin marca.
- Sin rastreadores publicitarios en ningún plan.

## 6. Fases

| Fase | Qué se hace | Cuándo |
|---|---|---|
| **0. Página honesta y lista de espera** | Rehacer «Planes»: «Gratis para siempre» con todo lo que incluye, «Plus · próximamente» con sus tres bloques y un botón «Avísame», una encuesta de cuánto pagaría cada quien y una sección «Para colegios y aliados» con formulario de contacto. No se cobra nada. | Ya, en la beta |
| **1. Piloto institucional** | Un colegio privado de prueba y un banco o fundación con el paquete piloto. Medir con el test de ubicación como prueba de entrada y salida. Ese informe es el argumento de venta. | Primer trimestre de 2027 |
| **2. Plus versión 1** | Construir «Mis finanzas» y la serie semanal de «Empresa bajo la lupa». Cuentas en el servidor, comprobación del derecho a Plus en el servidor y códigos prepagados. | Primer y segundo trimestre de 2027 |
| **3. Cobro** | Pago móvil verificado, Binance Pay y precios por país. Abrir la prueba de 7 días. | Segundo trimestre de 2027 |
| **4. Familiar, laboratorios avanzados e IA** | Panel del representante, Radar de siete dimensiones y simuladores. El tutor con IA queda sujeto a costo y seguridad. | Segundo semestre de 2027 |

Indicadores para decidir:
- inscritos en la lista de espera y precio que dicen estar dispuestos a pagar;
- conversión de la prueba a pago (meta: 2 %);
- renovación del anual;
- colegios en piloto y mejora entre la prueba de entrada y la de salida.

## 7. Pendiente de verificar antes de cobrar

- Cómo factura Google Play en Venezuela y cómo le paga al desarrollador.
- Tarifas de Pabilo y Ubii.
- Si SUDEBAN obliga a los bancos a hacer educación financiera; sería un argumento de venta.
- Numeración actual de la LOPNNA.
- Requisitos de facturación del SENIAT desde abril de 2027.
- Si conviene una empresa fuera de Venezuela para cobrar en la región.
