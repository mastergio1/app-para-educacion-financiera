import { amount, exercise, l, q, visual } from "./model.ts";
import type { CourseUnit } from "./model.ts";
import { payoff } from "./projection.ts";

// Valeria: US$200 al 2 % mensual, pagando el mínimo de US$10 o el doble.
const minimum = payoff(20000, 200, 1000);
const doubled = payoff(20000, 200, 2000);
const dollars = (cents: number) => "US$" + (cents / 100).toFixed(2).replace(".", ",");

export const organiza: CourseUnit[] = [
  {
    id: "presupuesto-mensual",
    objective:
      "Construir un presupuesto que cubra las obligaciones con dinero disponible, incluidos los cargos recurrentes pequeños, y asignar el saldo restante sin déficit.",
    lessons: [
      l(
        "Registrar ingresos",
        "A Mar le pagaron US$55 por arreglos y le prometieron US$25 para el mes próximo. Hoy debe comprar materiales.",
        q(
          "¿Qué ingreso anota como cobrado?",
          "US$55",
          ["US$80", "US$25"],
          "Revisa cuál pago ya llegó.",
          {
            US$80: "¿Qué parte de esos US$80 sigue pendiente de cobro?",
            US$25: "¿Los US$25 llegaron a la cuenta o son un pago prometido?",
          },
        ),
        "Anota US$55 como entrada de este mes. Los US$25 van en la previsión del siguiente. Si llegan antes, actualiza el registro una sola vez.",
      ),
      visual(
        l(
        "Las suscripciones hormiga",
        "Sara fijó US$20 al mes para entretenimiento. En su estado de cuenta ve cuatro cargos: streaming de series US$9, música US$6, almacenamiento en la nube US$3 y otra plataforma de video de US$8 que no abre desde hace dos meses.",
        q(
          "¿Qué ajuste deja sus cargos dentro del límite?",
          "Cancelar la plataforma que no usa: los cargos bajan a US$18.",
          [
            "Ninguno: cada cargo es menor que US$20.",
            "Cancelar la nube, el cargo más pequeño: los cargos bajan a US$23.",
          ],
          "Suma los cargos del mes y compara el total con el límite, no cada cargo por separado.",
          {
            "Ninguno: cada cargo es menor que US$20.":
              "Si sumas los cuatro cargos del mes, ¿caben en US$20?",
            "Cancelar la nube, el cargo más pequeño: los cargos bajan a US$23.":
              "Con US$23 en cargos, ¿quedas dentro del límite de US$20?",
          },
        ),
        "Los cuatro cargos suman US$26, US$6 por encima del límite, y en un año serían US$312. Sin la plataforma que no usa, los cargos bajan a US$18 y todavía le sobran US$2 dentro del límite.",
      ),
        {
          caption: "Estado de cuenta de Sara · cargos de entretenimiento del mes",
          columns: ["Cargo", "Monto"],
          rows: [
            { cells: ["Streaming de series", "US$9"] },
            { cells: ["Música", "US$6"] },
            { cells: ["Almacenamiento en la nube", "US$3"] },
            { cells: ["Plataforma de video (sin usar desde hace 2 meses)", "US$8"] },
            { cells: ["Límite que fijó", "US$20"], tone: "limit" },
          ],
        },
        {
          figure: "US$312 al año",
          text: "se van en los cuatro cargos. Sin la plataforma que no usa serían US$216: US$96 que vuelven a su bolsillo.",
        },
      ),
      l(
        "Leer el flujo de caja mensual",
        "Se empieza el mes con US$10. Entran US$75 y salen US$80. La compra del mercado vence antes del último cobro.",
        q(
          "¿Qué muestran los movimientos de todo el mes?",
          "El flujo es −US$5 y el saldo final US$5.",
          [
            "El flujo es US$5 y el saldo final US$5.",
            "El saldo final es −US$5.",
          ],
          "Distingue el cambio del mes del dinero que había al empezar.",
          {
            "El flujo es US$5 y el saldo final US$5.":
              "Si salió más de lo que entró, ¿qué signo tiene el flujo?",
            "El saldo final es −US$5.":
              "¿Qué dinero había en caja antes del primer movimiento?",
          },
        ),
        "Entradas menos salidas dan −US$5. Al sumar los US$10 iniciales quedan US$5. Para saber si un pago puede hacerse a tiempo hay que mirar también sus fechas.",
      ),
    ],
    cases: [
      exercise(
        "El mes de Ana",
        "Ana empieza sin saldo y cobra US$120. Este mes debe pagar US$45 de vivienda, US$35 de comida y US$20 de transporte. Quiere guardar US$12 y asignar el resto a ocio. Todos los cobros preceden a esos pagos.",
        q(
          "¿Cómo armarías el plan?",
          "Cubrir US$100 esenciales, guardar US$12 y limitar el ocio al resto.",
          [
            "Guardar US$12 y destinar US$20 a ocio además de los gastos esenciales.",
            "Cubrir solo vivienda y aplazar comida.",
          ],
          "Comprueba que todos los destinos caben en el cobro.",
        ),
        q(
          "¿Qué cifra fija el límite?",
          "Después de esenciales y ahorro se han asignado US$112.",
          [
            "Los esenciales suman US$100, así que quedan US$20 para ocio.",
            "El ocio puede usar los US$120 que cobra este mes.",
          ],
          "Suma también el dinero que Ana desea separar.",
        ),
        q(
          "Si el transporte subiera US$10, ¿qué cambiarías?",
          "Eliminar ocio y bajar el ahorro a US$10 si mantiene los esenciales.",
          [
            "Conservar el ahorro de US$12 y bajar el ocio de US$8 a US$2.",
            "Mantener el plan y cubrir los US$10 extra con el ocio de US$8.",
          ],
          "Con el nuevo transporte quedarían US$10 tras los esenciales.",
        ),
        "Los esenciales suman US$100. Separar US$12 deja US$8 para ocio. Con US$10 más de transporte el ahorro de US$12 ya excedería en US$2 lo disponible.",
        amount(
          "Límite para ocio en US$",
          8,
          "Resta los cuatro destinos al ingreso de US$120.",
        ),
      ),
      exercise(
        "Cobro parcial de un diseño",
        "Leo empieza en cero. De US$150 facturados ya cobró US$95. Debe US$36 de alquiler, US$28 de comida y US$16 de transporte. Decide dejar US$5 para emergencias. El saldo disponible se asigna a materiales.",
        q(
          "¿Qué base usarías para el presupuesto de hoy?",
          "Distribuir los US$95 que recibió.",
          [
            "Distribuir los US$150 facturados.",
            "Usar como entrada solo los US$55 por cobrar.",
          ],
          "Distingue factura emitida y cobro.",
        ),
        q(
          "¿Qué dato respalda la compra de materiales?",
          "Los esenciales suman US$80 y se apartan US$5 adicionales.",
          [
            "Faltan US$55 por cobrar, así que ya están disponibles.",
            "Los US$5 de emergencia se pueden contar dos veces.",
          ],
          "Reconstruye el destino de cada dólar recibido.",
        ),
        q(
          "Si le pagaran hoy los US$55 pendientes, ¿qué harías?",
          "Actualizar entradas y volver a distribuir el saldo.",
          [
            "Anotar un nuevo ingreso de US$150.",
            "Mantener que solo recibió US$55 en total.",
          ],
          "Reconoce solo el dinero adicional del segundo cobro.",
        ),
        "US$95 − US$80 − US$5 = US$10 para materiales. Si llega el segundo cobro, el ingreso acumulado pasa a US$150.",
        amount(
          "Presupuesto de materiales en US$",
          10,
          "Suma los tres pagos y la reserva antes de restar.",
        ),
      ),
    ],
  },
  {
    id: "deudas",
    objective:
      "Comparar formas de financiar una compra por el total pagado y comprobar si sus cuotas, sumadas a las que ya existen, caben en el presupuesto de los próximos meses.",
    lessons: [
      visual(
        l(
        "Cuotas sin interés que sí cuestan",
        "Mario quiere unos auriculares inalámbricos de US$120 en una tienda en línea: cuatro cuotas mensuales de US$30 «sin interés». Durante esos cuatro meses ya paga otras dos compras a cuotas, de US$25 y US$20. Después de sus gastos fijos le quedan US$60 libres al mes. El contrato cobra US$7 por cada cuota atrasada.",
        q(
          "¿Qué debería ver Mario antes de aceptar?",
          "Las tres cuotas sumarían US$75 al mes y solo tiene US$60 libres.",
          [
            "Nada más: «sin interés» significa que pagará exactamente US$120.",
            "Que la cuota nueva de US$30 cabe en sus US$60 libres al mes.",
          ],
          "Suma todas las cuotas que salen el mismo mes y compáralas con lo que te queda libre.",
          {
            "Nada más: «sin interés» significa que pagará exactamente US$120.":
              "¿Qué otras cuotas salen cada mes de los mismos US$60 libres?",
            "Que la cuota nueva de US$30 cabe en sus US$60 libres al mes.":
              "¿Cuánto queda de los US$60 después de las dos cuotas que ya paga?",
          },
        ),
        "Con la nueva compra las cuotas suman US$75 y faltarían US$15 cada mes; si por eso se atrasa una cuota, los auriculares ya cuestan US$127. «Sin interés» no significa «sin costo», y a veces el precio en cuotas es más alto que el de contado: cada plan compromete ingresos que Mario aún no cobra.",
      ),
        {
          caption: "Cronograma de Mario si acepta la compra",
          columns: ["Concepto", "Cada mes, durante 4 meses"],
          rows: [
            { cells: ["Cuota de una compra anterior", "US$25"] },
            { cells: ["Cuota de otra compra", "US$20"] },
            { cells: ["Cuota de los auriculares (nueva)", "US$30"] },
            { cells: ["Libre después de gastos fijos", "US$60"], tone: "limit" },
          ],
        },
        {
          figure: "US$127",
          text: "pagaría, como mínimo, por unos auriculares de US$120 «sin interés» si se atrasa en una cuota; con US$15 de déficit cada mes, pueden ser más.",
        },
      ),
      visual(
        l(
        "El pago mínimo de la tarjeta",
        "Valeria debe US$200 en su tarjeta de crédito y no hará compras nuevas. En este caso ficticio, el saldo pendiente genera un interés de 2 % mensual, sin impuestos ni otros cargos, y el pago mínimo del mes es US$10.",
        q(
          "Si paga solo el mínimo, ¿cuánto baja su deuda este mes?",
          "US$6",
          ["US$10", "US$4"],
          "Calcula primero el interés del mes sobre los US$200 y réstalo del pago.",
          {
            "US$10": "¿Qué parte de esos US$10 se va en el interés del mes?",
            "US$4": "¿Los US$4 son lo que baja la deuda o lo que cuesta sostenerla un mes?",
          },
        ),
        "El interés es US$200 × 0,02 = US$4, así que de los US$10 solo US$6 reducen la deuda, que queda en US$194. Pagar más que el mínimo hace que una parte mayor de cada pago baje la deuda. Ojo: muchas tarjetas calculan el mínimo como un porcentaje del saldo, que baja cada mes; pagando solo ese mínimo se tarda mucho más.",
      ),
        {
          caption: "Estado de cuenta de la tarjeta de Valeria · complétalo",
          columns: ["Concepto", "Valor"],
          rows: [
            { cells: ["Saldo anterior", "US$200"] },
            {
              cells: ["Intereses del mes (2 %)", "?"],
              fill: { answer: "US$4", hint: "Es el 2 % de US$200: multiplica US$200 × 0,02." },
            },
            { cells: ["Pago mínimo", "−US$10"], tone: "limit" },
            {
              cells: ["Nuevo saldo", "?"],
              tone: "total",
              fill: { answer: "US$194", hint: "Suma los intereses al saldo anterior y resta el pago de US$10." },
            },
          ],
        },
        {
          figure: minimum.months + " meses",
          text:
            "si sigue pagando US$10 cada mes: " +
            dollars(minimum.paid) +
            " en total, " +
            dollars(minimum.interest) +
            " de intereses.",
          versus: {
            figure: doubled.months + " meses",
            text: "con US$20 al mes: " + dollars(doubled.paid) + " en total, " + dollars(doubled.interest) + " de intereses.",
          },
        },
      ),
      l(
        "Comparar el costo total",
        "Dos contratos entregan US$60 hoy. A pide dos cuotas de US$33. B pide tres de US$23 y US$1 al cierre.",
        q(
          "¿Cuál devuelve menos dinero en total?",
          "A, con US$66.",
          ["B, porque la cuota es de US$23.", "Ambos cuestan US$60."],
          "Multiplica cada cuota por su número de pagos e incluye los cargos.",
          {
            "B, porque la cuota es de US$23.":
              "¿Cuántas cuotas de US$23 exige B y qué cobro añade al cierre?",
            "Ambos cuestan US$60.":
              "¿Los US$60 son lo que recibes o lo que acabas devolviendo?",
          },
        ),
        "Lo que recibes hoy es el capital; lo que devuelves de más es el costo. B suma US$70. A cuesta US$4 menos en total, aunque exige cuotas mayores. La capacidad mensual puede cambiar la decisión.",
      ),
    ],
    cases: [
      exercise(
        "Reparar una máquina",
        "Los dos préstamos entregan US$100 netos hoy. A cobra cuatro cuotas mensuales de US$27 y US$2 junto a la última. B cobra seis de US$19 sin cargos. Hay US$30 al mes. Objetivo: minimizar el total entre planes que pueda pagar.",
        q(
          "¿Qué contrato cumple el objetivo?",
          "A",
          ["B", "Ninguno cabe en US$30 mensuales."],
          "Revisa la cuota final y el total de cada contrato.",
        ),
        q(
          "¿Qué comparación sostiene tu elección?",
          "A suma US$110 y su último pago de US$29 cabe.",
          [
            "B cuesta menos porque su cuota es de US$19.",
            "A entrega US$108 de capital y B solo US$100.",
          ],
          "Ambos entregan US$100 netos.",
        ),
        q(
          "Si el límite mensual bajara a US$24, ¿cuál quedaría dentro?",
          "B",
          ["A", "A y B"],
          "Compara US$24 con cada pago, no solo con el total.",
        ),
        "A suma 4 × 27 + 2 = US$110. B suma 6 × 19 = US$114. Con US$24 mensuales solo B cabe.",
        amount(
          "Total pagado con A en US$",
          110,
          "Incluye la comisión final una sola vez.",
        ),
      ),
      exercise(
        "Un equipo para el taller",
        "Ambas opciones entregan Bs 1.000. A cobra dos cuotas de Bs 540. B cobra cuatro de Bs 280. Sin cargos adicionales. El taller dispone de Bs 300 al mes y necesita el equipo ahora.",
        q(
          "¿Qué plan puede sostener el taller?",
          "B",
          ["A", "Los dos planes caben."],
          "Compara la cuota con la caja mensual.",
        ),
        q(
          "¿Por qué puede convenir ese plan pese al total?",
          "La cuota de Bs 280 cabe y la de Bs 540 excede el límite.",
          [
            "B devuelve Bs 1.080 en total, menos que los Bs 1.120 de A.",
            "Ninguna cuota tiene interés, así que ambas cuestan Bs 1.000.",
          ],
          "El pago más bajo y el costo más bajo pueden corresponder a planes distintos.",
        ),
        q(
          "Si dispone de Bs 550 cada mes y busca el menor total, ¿qué elegiría?",
          "A",
          ["B", "Ambos cuestan igual."],
          "Calcula 2 × Bs 540 y 4 × Bs 280.",
        ),
        "B suma Bs 1.120, es decir, Bs 120 por encima del capital. A suma Bs 1.080. Con Bs 300 solo B cabe. Con Bs 550 puede escoger A y ahorrarse Bs 40.",
        amount(
          "Costo de B por encima del capital, en Bs",
          120,
          "Resta Bs 1.000 al total de cuatro cuotas.",
        ),
      ),
    ],
  },
  {
    id: "patrimonio",
    objective:
      "Elaborar un balance personal a una fecha y explicar cómo una operación modifica activos, deudas o liquidez.",
    lessons: [
      l(
        "Identificar activos",
        "Hoy Eva tiene US$25 en efectivo y una bicicleta que podría vender por US$75. Usa además una computadora prestada.",
        q(
          "¿Qué incluye como activos propios?",
          "Efectivo y bicicleta",
          ["Efectivo, bicicleta y computadora prestada", "Solo el efectivo"],
          "Comprueba de quién es cada bien.",
          {
            "Efectivo, bicicleta y computadora prestada":
              "¿Quién podría vender legalmente la computadora prestada?",
            "Solo el efectivo":
              "Si Eva vendiera su bicicleta, ¿quién recibiría el pago?",
          },
        ),
        "Los activos propios se estiman en US$100 en esa fecha. La bicicleta tiene valor, aunque venderla puede tomar tiempo.",
      ),
      l(
        "Identificar pasivos",
        "Al cierre, Eva debe US$30 de una reparación ya hecha. Tal vez compre una lámpara de US$12 el próximo mes.",
        q(
          "¿Qué anota como obligación actual?",
          "US$30",
          ["US$42", "US$12"],
          "Separa deuda contraída de compra futura opcional.",
          {
            US$42: "¿La compra de la lámpara ya generó una deuda?",
            US$12: "¿Qué trabajo ya recibió Eva y sigue sin pagar?",
          },
        ),
        "Los US$30 son un pasivo. La posible compra futura se estudia en el presupuesto.",
      ),
      l(
        "Calcular patrimonio neto",
        "Hay activos estimados en US$140 y deudas por US$90. Se pagan US$15 de deuda con efectivo propio, sin comisión.",
        q(
          "¿Qué pasa con el patrimonio al pagar?",
          "Se mantiene en US$50.",
          ["Sube a US$65.", "Baja a US$35."],
          "Bajan por igual el efectivo y la deuda.",
          {
            "Sube a US$65.":
              "Si restas US$15 de deuda, ¿qué ocurre al mismo tiempo con la caja?",
            "Baja a US$35.":
              "Si salen US$15 de caja, ¿qué obligación desaparece por el mismo monto?",
          },
        ),
        "Antes: 140 − 90 = 50. Después: 125 − 75 = 50. Hay menos efectivo disponible aunque el patrimonio neto se mantiene.",
      ),
    ],
    cases: [
      exercise(
        "El balance de Inés",
        "Al cierre del 7 de diciembre, Inés tiene US$40 en caja y herramientas propias con valor de venta estimado de US$90. Debe US$55 a un proveedor y usa gratis una máquina ajena valorada en US$200.",
        q(
          "¿Qué balance presentarías?",
          "US$130 de activos y US$55 de pasivos.",
          [
            "US$330 de activos y US$55 de pasivos.",
            "US$40 de activos y cero pasivos.",
          ],
          "Incluye los bienes propios aunque no sean efectivo.",
        ),
        q(
          "¿Qué dato justifica excluir la máquina?",
          "Pertenece a otra persona.",
          [
            "La máquina vale más que las herramientas.",
            "No se usó efectivo para valorarla.",
          ],
          "Uso y propiedad son cosas distintas.",
        ),
        q(
          "Si las herramientas solo pudieran venderse por US$70, ¿qué ocurriría?",
          "El patrimonio bajaría US$20.",
          ["La deuda bajaría US$20.", "El efectivo subiría US$20."],
          "Cambia el valor de un activo, mantén la deuda.",
        ),
        "US$40 + US$90 − US$55 = US$75 de patrimonio. Con la nueva estimación quedaría en US$55.",
        amount(
          "Patrimonio neto en US$",
          75,
          "Resta la deuda a los activos propios.",
        ),
      ),
      exercise(
        "Una deuda mayor que los bienes",
        "El 12 de diciembre, René tiene Bs 800 en su cuenta, una mesa propia vendible en Bs 400 y una deuda de Bs 1.500. No posee otros activos.",
        q(
          "¿Qué describe el balance?",
          "Las deudas superan a los activos.",
          [
            "Tiene patrimonio positivo porque hay saldo bancario.",
            "La mesa convierte la deuda en un ingreso.",
          ],
          "Suma todos los activos antes de compararlos con las deudas.",
        ),
        q(
          "¿Qué cifra respalda esa conclusión?",
          "Los activos suman Bs 1.200 frente a Bs 1.500 de deuda.",
          [
            "El saldo bancario es Bs 800 y por eso no hay deuda.",
            "Solo importan los Bs 400 de la mesa.",
          ],
          "Usa las mismas unidades en ambos lados.",
        ),
        q(
          "Si paga Bs 200 de deuda con su cuenta y sin costos, ¿qué cambia?",
          "Bajan activos y pasivos por igual.",
          ["El patrimonio aumenta Bs 200.", "Desaparece toda la deuda."],
          "Anota tanto la salida de la cuenta como la reducción de deuda.",
        ),
        "Bs 1.200 − Bs 1.500 = −Bs 300. Tras pagar: Bs 1.000 − Bs 1.300 = −Bs 300.",
        amount(
          "Patrimonio neto en Bs, con signo",
          -300,
          "Un pasivo mayor produce un resultado negativo.",
        ),
      ),
    ],
  },
  {
    id: "pagos-seguros",
    objective:
      "Elegir un medio de pago viable y verificar una solicitud o un abono mediante un canal independiente.",
    lessons: [
      l(
        "Elegir un medio de pago",
        "En una feria hay mala señal. La compra cuesta Bs 80 y tienes Bs 100 en efectivo. El comercio acepta efectivo con cambio o pago móvil confirmado.",
        q(
          "¿Qué opción permite cerrar la compra ahora sin duplicarla?",
          "Pagar en efectivo y comprobar el cambio.",
          [
            "Enviar dos pagos móviles para que llegue uno.",
            "Entregar una foto de una transferencia anterior.",
          ],
          "Escoge una operación que ambas partes puedan comprobar.",
          {
            "Enviar dos pagos móviles para que llegue uno.":
              "¿Qué pasaría si la señal vuelve y se procesan los dos pagos?",
            "Entregar una foto de una transferencia anterior.":
              "¿Qué movimiento del día acredita esa foto de otro pago?",
          },
        ),
        "Se entregan Bs 100 y se reciben Bs 20. Si ya hay un pago digital pendiente, hay que verificar su estado antes de repetirlo.",
      ),
      l(
        "Proteger datos y credenciales",
        "Te llaman para «liberar» una transferencia y piden el código que acaba de enviarte el banco.",
        q(
          "¿Qué harías con el código?",
          "Guardarlo y consultar por el canal oficial que ya conoces.",
          [
            "Leerlo solo si quien llama ya conoce tu nombre y tu cuenta.",
            "Reenviarlo por mensaje a quien llama para liberar la transferencia.",
          ],
          "Piensa para qué sirve el código de un solo uso.",
          {
            "Leerlo solo si quien llama ya conoce tu nombre y tu cuenta.":
              "¿Conocer tu nombre y tu cuenta demuestra que la llamada viene del banco?",
            "Reenviarlo por mensaje a quien llama para liberar la transferencia.":
              "¿Cómo confirmarías quién pide el código usando un canal que elegiste tú?",
          },
        ),
        "Un código puede autorizar acceso u operaciones. Cierra la llamada y usa la app habitual o el contacto oficial de tu entidad.",
      ),
      l(
        "Verificar una operación sospechosa",
        "Un comprador muestra una captura por Bs 350. En tus movimientos aún no aparece el abono.",
        q(
          "¿Qué comprobarías antes de entregar?",
          "El abono en mi propia cuenta y su referencia.",
          [
            "La hora dibujada en la captura.",
            "La cantidad de mensajes del comprador.",
          ],
          "Consulta un registro bajo tu control.",
          {
            "La hora dibujada en la captura.":
              "¿Puedes comprobar en tu propia cuenta el abono que muestra la captura?",
            "La cantidad de mensajes del comprador.":
              "¿Qué movimiento confirmado aporta un mensaje más del comprador?",
          },
        ),
        "Una imagen puede corresponder a otra operación. Si el abono sigue pendiente, conserva la referencia y espera por el canal oficial.",
      ),
    ],
    cases: [
      exercise(
        "Un cobro desde la feria",
        "Una compradora muestra una imagen de Bs 420. Tu app oficial no registra el abono. Llega un mensaje que pide tu código de un solo uso para confirmarlo.",
        q(
          "¿Qué acción protege el cobro?",
          "Pausar la entrega y abrir por mi cuenta la app oficial.",
          [
            "Dar el código para que el abono se confirme más rápido.",
            "Entregar por la imagen, que muestra los Bs 420 exactos.",
          ],
          "Comprueba el movimiento fuera del mensaje.",
        ),
        q(
          "¿Qué evidencia sostiene la pausa?",
          "Falta el abono propio y piden un código de acceso.",
          [
            "El importe de Bs 420 es demasiado alto para una feria.",
            "El mensaje trae el logotipo conocido de la entidad, igual que los oficiales.",
          ],
          "Una marca visual no autentica la operación.",
        ),
        q(
          "¿Qué permitiría dar por recibido ese pago?",
          "Un abono firme en mi cuenta que coincida en monto y referencia.",
          [
            "Una copia más nítida de la imagen, con la referencia visible.",
            "Una nota de voz de la compradora que confirme el monto enviado.",
          ],
          "Usa un comprobante independiente de quien quiere retirar.",
        ),
        "No compartas el código. Verifica el movimiento en la aplicación oficial. Un abono confirmado y coincidente permite cerrar el cobro.",
      ),
      exercise(
        "Una devolución inesperada",
        "Una persona dice que te pagó dos veces Bs 260 y pide devolver uno a un tercero. La app oficial muestra un solo abono de Bs 260.",
        q(
          "¿Qué haces antes de mover dinero?",
          "Consultar a la entidad por su canal habitual y guardar la referencia.",
          [
            "Transferir Bs 260 al tercero ya, para no quedarte con dinero ajeno.",
            "Compartir tu clave con la persona para que revise el doble abono.",
          ],
          "Cuenta las operaciones confirmadas en tu registro.",
        ),
        q(
          "¿Qué dato contradice la petición?",
          "Solo figura un abono confirmado.",
          ["La persona escribió de noche.", "La cifra es redonda."],
          "Busca una discrepancia verificable.",
        ),
        q(
          "Si la entidad confirma un duplicado, ¿cómo procederías?",
          "Seguir el procedimiento de devolución verificado por la entidad.",
          [
            "Devolver el monto al número que la persona envió por mensajería.",
            "Entregar el código al remitente para que la entidad lo revierta.",
          ],
          "Confirmar el error no autentica un nuevo destinatario.",
        ),
        "Con un solo abono falta evidencia del duplicado. Si la entidad lo verifica, se tramita la corrección por su procedimiento y se guarda la constancia.",
      ),
    ],
  },
];
