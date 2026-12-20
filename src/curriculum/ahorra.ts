import { amount, exercise, l, q, visual } from "./model.ts";
import type { CourseUnit } from "./model.ts";

export const ahorra: CourseUnit[] = [
  {
    id: "tiempo-dinero",
    objective:
      "Calcular el saldo final bajo interés simple y compuesto y relacionar la comparación con el horizonte disponible.",
    lessons: [
      l(
        "Calcular interés simple",
        "Un acuerdo ficticio aplica 5 % anual simple sobre los US$80 iniciales. No hay comisiones ni aportes.",
        q(
          "¿Cuánto se gana durante dos años completos?",
          "US$8",
          ["US$4", "US$8,20"],
          "En los dos años se usa la misma base.",
          {
            US$4: "¿Los US$4 cubren uno o los dos años?",
            "US$8,20":
              "En interés simple, ¿qué capital usa el cálculo del segundo año?",
          },
        ),
        "Cada año suma 80 × 0,05 = US$4. Al cabo de dos años hay US$88. El saldo final incluye el capital.",
      ),
      l(
        "Calcular interés compuesto",
        "Otros US$80 crecen 5 % anual y todo el interés se incorpora al saldo una vez por año.",
        q(
          "¿Sobre qué monto se calcula el segundo año?",
          "US$84",
          ["US$80", "US$88"],
          "Suma el primer interés al capital.",
          {
            US$80: "¿Dónde quedó el interés que se incorporó al primer cierre?",
            US$88:
              "¿Qué saldo había justo al comenzar el segundo año, antes de ganar su interés?",
          },
        ),
        "Al primer cierre hay US$84. Al segundo, US$84 × 1,05 = US$88,20. El interés del primer año también generó interés.",
      ),
      l(
        "Comparar horizontes temporales",
        "Dos planes pagan la misma tasa anual. Uno exige dos años sin retiro y necesitas el dinero al terminar el primer año.",
        q(
          "¿Qué condición revisarías antes de comparar saldos?",
          "Cuándo puedes retirar para cumplir la meta.",
          [
            "Cuál muestra el saldo más alto en el año dos.",
            "Cuántos decimales aparecen en la tasa.",
          ],
          "Alinea plazo de retiro y fecha del gasto.",
          {
            "Cuál muestra el saldo más alto en el año dos.":
              "¿De qué te sirve un saldo del año dos si el pago vence al terminar el primero?",
            "Cuántos decimales aparecen en la tasa.":
              "¿Qué dato de ambos contratos te dice cuándo puedes usar el saldo?",
          },
        ),
        "Una proyección a dos años supone dejar todo ese tiempo. Para un gasto al año importa el dinero accesible entonces. Las tasas del ejercicio son supuestos.",
      ),
    ],
    cases: [
      exercise(
        "Dos años de excedente",
        "Tienes US$100 disponibles por dos años completos. Ambos acuerdos ficticios pagan 10 % anual sin cargos ni retiros, uno simple y otro compuesto anualmente. El objetivo es el mayor saldo en esa fecha.",
        q(
          "¿Cuál produce el mayor saldo al segundo cierre?",
          "El compuesto.",
          ["El simple.", "Los dos dan el mismo saldo."],
          "Comprueba la base de cálculo del segundo año.",
        ),
        q(
          "¿Qué dato explica la diferencia?",
          "En el compuesto la tasa del segundo año se aplica a US$110.",
          [
            "El compuesto empezó con US$110 y el simple con US$100.",
            "En el simple la tasa del segundo año se aplica a US$110.",
          ],
          "Reconstruye el saldo después del primer cierre.",
        ),
        q(
          "¿Qué pasaría si ambos terminaran al primer cierre anual?",
          "Ambos llegarían a US$110.",
          ["El compuesto ya llegaría a US$121.", "El simple perdería capital."],
          "Solo hay una capitalización.",
        ),
        "El simple da 100 + 10 + 10 = US$120. El compuesto da 100 × 1,10 × 1,10 = US$121.",
        amount(
          "Saldo compuesto al segundo cierre en US$",
          121,
          "Aplica el segundo 10 % al saldo del primer cierre.",
        ),
      ),
      exercise(
        "El plazo de una reparación",
        "Debes pagar una reparación al terminar el segundo año. Puedes apartar US$200. S paga 5 % anual simple y permite cobrar al segundo año. C capitaliza 5 % anual y bloquea hasta terminar el tercero. Sin cargos ni retiros anticipados.",
        q(
          "¿Cuál sirve para la fecha del pago?",
          "S",
          ["C", "Ambos permiten retirar en el segundo año."],
          "Comprueba el primer retiro permitido.",
        ),
        q(
          "¿Por qué elegirlo en este caso?",
          "Deja disponibles US$220 justo al terminar el segundo año.",
          [
            "S rinde más: a tres años C daría menos que los US$230 de S.",
            "C permite retirar antes que S, al cerrar el primer año.",
          ],
          "Distingue saldo proyectado y dinero accesible.",
        ),
        q(
          "Si el pago pasara al tercer año y ambos duraran tres años, ¿qué plan daría mayor saldo?",
          "C, por capitalizar los intereses.",
          [
            "S, por usar siempre el capital inicial.",
            "Los dos serían idénticos a tres años.",
          ],
          "Con el plazo resuelto, compara las bases anuales.",
        ),
        "S deja US$220 al año dos. Al año tres, S dejaría US$230 y C dejaría US$231,53 redondeados al final.",
        amount(
          "Saldo de S al terminar el segundo año en US$",
          220,
          "Suma al capital dos intereses de 5 % sobre US$200.",
        ),
      ),
    ],
  },
  {
    id: "monedas",
    objective:
      "Comparar conservar bolívares, convertir hoy o convertir después, con tasas fechadas y el precio de la meta, y medir el costo real de cambiar, enviar o recibir dinero: comisión fija más margen en la tasa.",
    lessons: [
      l(
        "Separar inflación y valor nominal",
        "Una cesta cuesta Bs 100 y tienes Bs 500. En el escenario del mes siguiente cuesta Bs 125 y tus Bs 500 siguen intactos.",
        q(
          "¿Cuántas cestas completas puedes pagar al final?",
          "4",
          ["5", "6"],
          "Divide el saldo por el precio nuevo.",
          {
            "5": "¿A Bs 125 cada una, cuánto cuestan cinco cestas?",
            "6": "¿Tu saldo alcanzaría para pagar seis veces el nuevo precio?",
          },
        ),
        "Antes alcanzaba para cinco cestas y ahora para cuatro. La cantidad de bolívares se mantuvo y cambió lo que compran.",
      ),
      l(
        "Ver qué cambia con el tipo de cambio",
        "En una simulación, el 7 de diciembre de 2026 un dólar cuesta Bs 50 y el 14 cuesta Bs 60. Conservas Bs 3.000. Hay conversión disponible y sin cargos.",
        q(
          "¿A cuántos dólares equivalen el día 14?",
          "US$50",
          ["US$60", "US$0,02"],
          "La cotización expresa bolívares por cada dólar.",
          {
            US$60: "¿Usaste la tasa del día 7 o la del 14?",
            "US$0,02":
              "¿Dividiste el saldo entre la tasa o la tasa entre el saldo?",
          },
        ),
        "Bs 3.000 ÷ {tasa:60} = US$50. El día 7 eran US$60. Estas dos cotizaciones solo describen este escenario.",
      ),
      visual(
        l(
        "El costo real de recibir dinero del exterior",
        "En una simulación del 7 de diciembre de 2026, la hermana de Rosa, que trabaja en otro país, le envía US$100, y Rosa quiere recibirlos en moneda local. La tasa de referencia del día es Bs 50 por US$. El servicio A descuenta US$3 de comisión de los US$100 y convierte el resto a esa tasa. El servicio B no cobra comisión, pero convierte a Bs 46 por US$.",
        q(
          "¿Con qué servicio recibe más Rosa?",
          "A: llegan Bs 4.850 frente a Bs 4.600.",
          ["B, porque no cobra comisión.", "A: llegan Bs 5.000."],
          "Calcula cuánto llega en moneda local con cada servicio: descuenta la comisión y usa la tasa que de verdad aplica cada uno.",
          {
            "B, porque no cobra comisión.":
              "¿Cuánto en moneda local entrega B por cada dólar, comparado con la tasa de referencia?",
            "A: llegan Bs 5.000.":
              "¿Descontaste los US$3 de comisión antes de convertir?",
          },
        ),
        "A entrega (100 − 3) × {tasa:50} = Bs 4.850 y B, 100 × {tasa:46} = Bs 4.600. Frente a los Bs 5.000 de referencia, B entrega Bs 400 menos, equivalentes a US$8. La diferencia entre A y B es Bs 250.",
      ),
        {
          caption: "Los dos servicios, para US$100",
          columns: ["", "Servicio A", "Servicio B"],
          rows: [
            { cells: ["Comisión", "US$3", "US$0"] },
            { cells: ["Tasa que aplica (por US$)", "Bs 50", "Bs 46"], tone: "limit" },
            { cells: ["Tasa de referencia (por US$)", "Bs 50", "Bs 50"] },
          ],
        },
        {
          figure: "US$8",
          text: "es la diferencia frente al cambio de referencia con B. La tasa permite comparar cuánto recibe Rosa, pero no revela cuánto gana el servicio.",
        },
      ),
    ],
    cases: [
      exercise(
        "Una herramienta con precio en dólares",
        "El 7 de diciembre de 2026 tienes Bs 6.000. La herramienta cuesta US$105 el día 14. Tres alternativas sintéticas: conservar bolívares y pagar en la tienda a Bs 60/US$ el día 14, cambiar hoy a Bs 50/US$ o cambiar el día 14 a Bs 60/US$. Cada cambio a dólares descuenta US$1. Sin intereses ni otros costos.",
        q(
          "¿Qué ruta alcanza para la herramienta?",
          "Cambiar el día 7.",
          ["Pagar en bolívares el día 14.", "Cambiar el día 14."],
          "Compara cada saldo con US$105 o con su precio en bolívares.",
        ),
        q(
          "¿Qué cuenta respalda la elección?",
          "El cambio de hoy deja US$119 y el pago directo costaría Bs 6.300.",
          [
            "Pagar en bolívares costaría Bs 5.250, menos que tus Bs 6.000.",
            "El cambio del día 14 también deja US$119 después de la comisión.",
          ],
          "Usa la cotización de la fecha de cada operación.",
        ),
        q(
          "Si la cotización del día 14 fuera Bs 45/US$ tanto para la tienda como para cambiar, ¿podrías pagar directamente en bolívares?",
          "Sí, la tienda pediría Bs 4.725.",
          ["No, pediría Bs 6.300.", "Solo si eliminas la comisión de hoy."],
          "El pago directo se calcula con el nuevo precio del dólar en la tienda.",
        ),
        "Pagar en bolívares requiere 105 × {tasa:60} = Bs 6.300. Cambiar hoy deja US$119. Cambiar el día 14 deja US$99.",
        amount(
          "Dólares netos si esperas para cambiar",
          99,
          "Divide Bs 6.000 por {tasa:60} y resta US$1.",
        ),
      ),
      exercise(
        "Un repuesto con precio local",
        "El 1 de febrero de 2027 tienes Bs 9.000 y el 8 debes Bs 8.400. Compara tres opciones ficticias. Puedes conservar los Bs, cambiar hoy a Bs 90/US$ con cargo de US$2 y vender los dólares el día 8 a Bs 75/US$ sin otro cargo, o cambiar el día 8 a Bs 75/US$ con cargo de US$2 y revenderlos ese día al mismo precio.",
        q(
          "¿Qué alternativa deja el mayor margen tras pagar?",
          "Conservar los Bs para el gasto en Bs.",
          ["Cambiar hoy y volver a Bs.", "Hacer ambos cambios el día 8."],
          "Expresa las tres alternativas en bolívares al día del gasto.",
        ),
        q(
          "¿Qué cifra respalda el mayor margen?",
          "Conservar Bs 9.000 deja Bs 600 después del pago.",
          [
            "Cambiar hoy garantiza conservar Bs 9.000.",
            "Los cambios no tienen comisión.",
          ],
          "La primera conversión hoy solo entregaría US$98.",
        ),
        q(
          "Si el repuesto subiera a Bs 9.300 con las demás condiciones iguales, ¿qué ocurriría?",
          "Ninguna de las tres rutas alcanzaría.",
          [
            "Conservar Bs 9.000 bastaría.",
            "El cambio de ida y vuelta eliminaría el aumento.",
          ],
          "Compara cada saldo final con el nuevo precio.",
        ),
        "Conservar deja Bs 9.000. Cambiar hoy y vender después deja 98 × {tasa:75} = Bs 7.350. Cambiar el día 8 entrega US$118 y revenderlos deja Bs 8.850.",
        amount(
          "US$ netos que recibirías al cambiar el día 8",
          118,
          "Divide Bs 9.000 por {tasa:75} y resta el cargo en dólares.",
        ),
      ),
    ],
  },
  {
    id: "disciplina",
    objective:
      "Diseñar un plan semanal o mensual que proteja lo necesario aunque el ingreso varíe, y ajustar un hábito tras observar un cambio real de ingreso.",
    lessons: [
      l(
        "Reconocer gastos impulsivos",
        "Al salir del trabajo ves una oferta por Bs 180 que vence hoy. Ese mismo dinero cubre los pasajes de mañana.",
        q(
          "¿Qué dato mirarías antes de decidir?",
          "Cuánto pasaje queda cubierto después de comprar.",
          [
            "Cuántas personas ya compraron la misma oferta hoy.",
            "Cuántos minutos quedan antes de que venza la oferta.",
          ],
          "Relaciona la compra con una necesidad concreta.",
          {
            "Cuántas personas ya compraron la misma oferta hoy.":
              "¿Qué cambia en tu saldo para los pasajes si compra otra persona?",
            "Cuántos minutos quedan antes de que venza la oferta.":
              "Cuando termine la oferta, ¿cuánto necesitas aún para llegar al trabajo?",
          },
        ),
        "Escribe la compra y espera hasta revisar el saldo destinado al transporte. El plazo de la oferta no cambia el costo de llegar al trabajo.",
      ),
      visual(
        l(
        "Presupuestar con ingresos de apps",
        "Inés hace repartos con una app. En los últimos tres meses cobró US$420, US$510 y US$360, ya descontados combustible, mantenimiento y lo que aparta para impuestos o aportes. Sus gastos necesarios suman US$330 al mes y va a armar el presupuesto del mes próximo.",
        q(
          "¿Qué base puede usar si quiere que el presupuesto quepa en cualquiera de esos tres meses?",
          "US$360, su mes más bajo.",
          ["US$510, su mejor mes.", "US$430, el promedio de los tres meses."],
          "Busca una cifra que haya llegado en los tres meses, no solo en algunos.",
          {
            "US$510, su mejor mes.":
              "Si el próximo mes trae menos pedidos, ¿qué gastos planeados sobre US$510 quedarían sin dinero?",
            "US$430, el promedio de los tres meses.":
              "¿En cuántos de los tres meses cobró menos que US$430?",
          },
        ),
        "Si cobra US$360, tras cubrir US$330 quedan US$30. Es el mínimo observado, no una garantía para el mes próximo. Si cobra US$510, puede reservar los US$150 por encima de la base para un mes con menos pedidos.",
      ),
        {
          caption: "Lo que cobró Inés, ya descontados sus costos",
          columns: ["", "Monto"],
          rows: [
            { cells: ["Hace tres meses", "US$420"], bar: 420 / 510 },
            { cells: ["Hace dos meses", "US$510"], bar: 1 },
            { cells: ["El mes pasado", "US$360"], bar: 360 / 510 },
            { cells: ["Gastos necesarios", "US$330"], bar: 330 / 510, tone: "limit" },
          ],
        },
        {
          figure: "US$210",
          text: "cobró por encima de su base de US$360 en estos tres meses. Si aparta lo que pase de la base, como esos US$210, arma un colchón para los meses flojos.",
        },
      ),
      l(
        "Revisar un plan semanal",
        "Habías previsto guardar US$6. Una reparación necesaria de US$4 deja solo US$2 libres y no hay otra entrada confirmada.",
        q(
          "¿Qué ajuste puede sostenerse esta semana?",
          "Guardar hasta US$2 y revisar el plan al cobrar.",
          [
            "Registrar US$6 como ahorro aunque falten.",
            "Pedir US$4 prestados y contarlos como ahorro neto.",
          ],
          "Parte del saldo libre después del gasto real.",
          {
            "Registrar US$6 como ahorro aunque falten.":
              "¿Cuánto dinero existe realmente para apartar después de la reparación?",
            "Pedir US$4 prestados y contarlos como ahorro neto.":
              "Si pides US$4, ¿qué deuda habría que descontar para calcular el ahorro neto?",
          },
        ),
        "Anota el aporte real de US$2. La próxima revisión parte de ese registro, así puedes distinguir una meta exigente de una semana excepcional.",
      ),
    ],
    cases: [
      exercise(
        "Semana de entregas",
        "Tania cobró US$45 esta semana. Necesita US$18 de comida y US$12 de transporte. Quiere preservar US$5 de margen para imprevistos y ahorrar todo el resto. Una promoción de US$8 vence esta tarde.",
        q(
          "¿Qué plan cumple sus prioridades?",
          "Separar los esenciales y el margen al cobrar, y posponer la promoción.",
          [
            "Comprar primero y registrar como ahorrado el monto previsto.",
            "Apartar todo el cobro para ahorro.",
          ],
          "Reconstruye los sobres antes de decidir.",
        ),
        q(
          "¿Qué dato usarías el domingo para revisar el hábito?",
          "Lo cobrado, lo gastado y el aporte que efectivamente separó.",
          [
            "Lo que habría ahorrado con el descuento de la promoción.",
            "Lo que planeaba ahorrar, aunque no lo haya separado aún.",
          ],
          "La revisión semanal necesita movimientos ocurridos.",
        ),
        q(
          "Si la comida cuesta US$4 más, ¿cómo cambia el aporte máximo conservando el margen?",
          "Baja a US$6.",
          ["Sube a US$14.", "Se mantiene en US$10."],
          "Reduce el excedente en el mismo aumento de comida.",
        ),
        "45 − 18 − 12 − 5 = US$10 para su meta. Si compra la promoción, solo quedarían US$2. Con comida de US$22 y sin promoción, el aporte máximo baja a US$6.",
        amount(
          "Aporte semanal previsto en US$",
          10,
          "Reserva comida, transporte y margen.",
        ),
      ),
      exercise(
        "Una semana con menos turnos",
        "Iván cobró US$36, aunque esperaba US$50. Necesita US$15 para comida, US$12 para transporte y US$3 de margen. Planeaba ahorrar US$10. Quiere guardar el máximo posible tras esos tres destinos.",
        q(
          "¿Qué anotaría como plan revisado?",
          "Reducir el aporte al excedente real y revisar el siguiente cobro.",
          [
            "Mantener el aporte de US$10 usando US$4 del dinero del transporte.",
            "Registrar como cobrados los US$14 que espera recibir más adelante.",
          ],
          "Construye el plan con los US$36 disponibles.",
        ),
        q(
          "¿Qué explica que la meta anterior necesite ajuste?",
          "Las necesidades y el margen suman US$30 de los US$36 cobrados.",
          [
            "El ahorro de US$10 debe ser idéntico todas las semanas.",
            "Los US$50 previstos ya cuentan como dinero disponible.",
          ],
          "Suma las tres reservas.",
        ),
        q(
          "Si llegan US$4 adicionales antes del cierre, ¿qué podría hacer?",
          "Llegar a US$10 de ahorro sin tocar las reservas.",
          [
            "Ahorrar US$14 sin cambiar nada más.",
            "Gastar los US$4 y registrar igual US$10.",
          ],
          "Agrega el nuevo cobro al excedente real.",
        ),
        "36 − 15 − 12 − 3 = US$6. Faltan US$4 para el plan inicial. Revisar el hábito al recibirlos permite completar la meta.",
        amount(
          "Aporte máximo hoy en US$",
          6,
          "Resta las tres reservas a lo cobrado.",
        ),
      ),
    ],
  },
  {
    id: "plan-anual",
    objective:
      "Ordenar metas por vencimiento, calcular el aporte mensual y revisar el plan ante una interrupción.",
    lessons: [
      l(
        "Ordenar metas por plazo",
        "Una inscripción vence en dos meses y un equipo puede comprarse en diciembre. El dinero de la inscripción debe estar disponible el día de pago.",
        q(
          "¿Qué dato colocarías junto a cada meta?",
          "Monto pendiente y mes de vencimiento.",
          ["Solo el precio más alto.", "Solo el nombre de la tienda."],
          "La meta combina una cantidad con una fecha.",
          {
            "Solo el precio más alto.":
              "¿Qué gasto vence primero aunque cueste menos?",
            "Solo el nombre de la tienda.":
              "¿Qué información del calendario aporta el nombre de la tienda?",
          },
        ),
        "Un calendario evita destinar antes al equipo el dinero que se necesita para la inscripción. Compara fechas de cobro y pago.",
      ),
      l(
        "Estimar aportes y restricciones",
        "Una meta requiere US$90 en seis meses. Ya hay US$30 apartados y puedes sumar US$12 por mes.",
        q(
          "¿Qué aporte uniforme alcanza a tiempo?",
          "US$10 mensuales",
          ["US$15 mensuales", "US$5 mensuales"],
          "Resta el ahorro ya reservado antes de dividir.",
          {
            "US$15 mensuales": "¿Qué parte de los US$90 ya está apartada?",
            "US$5 mensuales":
              "Si aportas seis veces US$5, ¿cuánto juntas contando los US$30 iniciales?",
          },
        ),
        "Faltan US$60. Seis aportes de US$10 cubren la meta dentro del límite de US$12. Se supone que cada aporte entra antes del vencimiento.",
      ),
      l(
        "Ajustar el plan anual ante cambios",
        "Ibas a aportar US$10 al mes durante doce meses. Después de seis aportes debes pausar tres meses y mantienes la meta de US$120.",
        q(
          "¿Qué aporte se necesitaría en los tres meses finales?",
          "US$20",
          ["US$10", "US$40"],
          "Reparte los US$60 que faltan entre los meses todavía disponibles.",
          {
            US$10:
              "Si mantienes US$10, ¿alcanzan los tres aportes que te quedan?",
            US$40:
              "¿Cuánto del objetivo ya está cubierto por los seis primeros aportes?",
          },
        ),
        "Si el límite continúa en US$10, el plazo o el monto deben cambiar. La pausa no hace desaparecer lo que falta.",
      ),
    ],
    cases: [
      exercise(
        "Calendario del curso",
        "De enero a diciembre, Alba puede apartar US$35 mensuales sin endeudarse. Reserva US$30 mensuales de enero a abril para una matrícula de US$120. Destina mayo a diciembre a un equipo de US$240 y empieza esa segunda meta en cero. Sin intereses. Los pagos vencen al final del último mes indicado.",
        q(
          "¿Cuál plan cubre ambas fechas?",
          "US$30 al mes a la matrícula hasta abril y US$30 al equipo desde mayo.",
          [
            "Ahorrar todo para diciembre y pagar la matrícula entonces.",
            "Destinar US$20 en cada uno de los cuatro meses a matrícula.",
          ],
          "Verifica cada vencimiento por separado.",
        ),
        q(
          "¿Qué dato muestra que la segunda meta cabe?",
          "Hay ocho aportes disponibles y el necesario es menor que US$35.",
          [
            "Hay doce aportes de US$35 para juntar los US$240 del equipo.",
            "Bastan US$25 al mes de mayo a diciembre.",
          ],
          "Cuenta solo desde mayo hasta diciembre.",
        ),
        q(
          "Si perdiera dos de esos ocho aportes y no tuviera otra reserva, ¿qué pasaría?",
          "Necesitaría US$40 por mes y tendría que ajustar plazo o meta.",
          [
            "Bastarían los mismos US$30 al mes durante los seis meses restantes.",
            "Subiría a US$35 por mes y el plan seguiría cabiendo sin cambios.",
          ],
          "Divide los US$240 entre seis.",
        ),
        "Los cuatro aportes de US$30 cubren US$120. Para el equipo: 240 ÷ 8 = US$30 al mes. Con seis meses, US$40 excede la capacidad de US$35.",
        amount(
          "Aporte mensual al equipo en US$",
          30,
          "Usa solo los ocho meses de esa meta.",
        ),
      ),
      exercise(
        "La segunda mitad del año",
        "Al terminar junio, Bruno conserva US$120 reservados para una herramienta de US$360 que debe pagar a final de diciembre. Quedan seis cobros mensuales. Puede apartar hasta US$35 de cada uno. Se supone precio estable y rendimiento cero.",
        q(
          "¿Cómo ajustarías el plan?",
          "Negociar un plazo más largo o una meta menor.",
          [
            "Mantener la fecha asegurando que US$35 bastan.",
            "Gastar ahora los US$120 reservados.",
          ],
          "Calcula el faltante antes de aceptar el compromiso.",
        ),
        q(
          "¿Qué dato muestra la restricción?",
          "Faltan US$240 y seis aportes de US$35 solo añaden US$210.",
          [
            "Faltan US$360 y seis aportes de US$35 solo añaden US$210.",
            "Ya tiene US$180, la mitad del precio, y le bastan US$30 al mes.",
          ],
          "Compara lo que falta con lo que efectivamente puede apartar.",
        ),
        q(
          "Si el precio bajara a US$330, ¿qué ocurriría?",
          "Los seis aportes de US$35 alcanzarían exactamente.",
          [
            "Seguirían faltando US$30 aunque aporte US$35 cada mes.",
            "Necesitaría US$55 al mes para pagar el nuevo precio completo.",
          ],
          "Resta los US$120 ya reservados al nuevo precio.",
        ),
        "El aporte necesario original es (360 − 120) ÷ 6 = US$40, superior al límite. El nuevo precio igualaría el ahorro final de US$330.",
        amount(
          "Aporte mensual necesario al precio original en US$",
          40,
          "Divide el faltante, no el precio completo, entre seis.",
        ),
      ),
    ],
  },
];
