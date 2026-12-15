import { amount, exercise, l, q } from "./model.ts";
import type { CourseUnit } from "./model.ts";

export const practica: CourseUnit[] = [
  {
    id: "empresa",
    objective:
      "Explicar cómo una empresa genera ingresos, calcular el resultado simplificado y contrastarlo con efectivo y deudas.",
    lessons: [
      l(
        "Entender el modelo de negocio",
        "Un taller cobra por reparar ventiladores y compra piezas para cada reparación. Recibe además un préstamo para ampliar la mesa de trabajo.",
        q(
          "¿Qué entrada forma parte de las ventas?",
          "Lo cobrado por reparar ventiladores.",
          [
            "El préstamo para ampliar la mesa.",
            "El valor de la mesa de trabajo.",
          ],
          "Identifica lo que paga el cliente por el servicio.",
          {
            "El préstamo para ampliar la mesa.":
              "¿El banco pagó por una reparación o espera que le devuelvan el dinero?",
            "El valor de la mesa de trabajo.":
              "¿Un cliente pagó al taller por esa mesa durante el período?",
          },
        ),
        "Los ingresos del negocio proceden de sus servicios. Recibir un préstamo aumenta efectivo y obligaciones. No mide ventas ni ganancia.",
      ),
      l(
        "Leer ingresos y costos básicos",
        "La tienda ficticia registra US$90 de ventas, US$45 de mercancía vendida y US$25 de alquiler del período. No hay otros gastos en este caso.",
        q(
          "¿Qué resultado muestra este período?",
          "US$20 de ganancia.",
          ["US$45 de ganancia.", "US$90 de ganancia."],
          "Incluye el costo de la mercancía y el alquiler.",
          {
            "US$45 de ganancia.": "¿Ya restaste los US$25 de alquiler?",
            "US$90 de ganancia.":
              "¿Qué pagos del período faltaría restar a las ventas?",
          },
        ),
        "US$90 − US$45 − US$25 = US$20. Si una parte se vendió a crédito, la ganancia del período puede diferir de la caja disponible.",
      ),
      l(
        "Interpretar un balance simplificado",
        "Un negocio tiene Bs 500 en caja, Bs 300 en mercancías y Bs 650 de deudas. Debe pagar Bs 600 hoy.",
        q(
          "¿Qué problema puede tener aun con patrimonio positivo?",
          "Le faltan Bs 100 en efectivo para pagar hoy.",
          [
            "El patrimonio ya es negativo en Bs 150.",
            "La mercancía se convierte en caja automáticamente.",
          ],
          "Compara por separado bienes menos deudas y efectivo disponible hoy.",
          {
            "El patrimonio ya es negativo en Bs 150.":
              "¿Cuánto suman juntos los Bs 500 de caja y Bs 300 de mercancías frente a la deuda?",
            "La mercancía se convierte en caja automáticamente.":
              "¿Hay una venta confirmada que deje efectivo antes del pago de hoy?",
          },
        ),
        "Los activos suman Bs 800 y el patrimonio es Bs 150. La mercancía necesita venderse y cobrarse para cubrir un vencimiento inmediato.",
      ),
    ],
    cases: [
      exercise(
        "Reparaciones en La Vega",
        "En un mes ficticio el taller factura US$200 por reparaciones. Usa piezas por US$120 y paga alquiler de US$45. No hay otros gastos ni impuestos en este ejercicio. Al cierre tiene US$15 en caja y vence una cuota de US$25 mañana. Las ventas pendientes se cobran el mes próximo.",
        q(
          "¿Cómo explicarías su situación?",
          "Tiene ganancia en el período y un faltante de caja para mañana.",
          [
            "Puede pagar todo mañana porque facturó US$200 en el mes.",
            "Tiene pérdidas en el período porque le falta efectivo hoy.",
          ],
          "Distingue el resultado del mes de la caja del día.",
        ),
        q(
          "¿Qué dato sustenta el problema inmediato?",
          "Hay US$15 para un vencimiento de US$25 antes del próximo cobro.",
          [
            "El alquiler de US$45 y las piezas superaron los US$200 facturados.",
            "La ganancia de US$35 ya está cobrada y en la caja.",
          ],
          "Usa las fechas de cobro y pago.",
        ),
        q(
          "Si cobrara US$12 de una factura pendiente hoy, ¿qué cambiaría?",
          "La caja llegaría a US$27 y cubriría la cuota sin duplicar ventas.",
          [
            "La ganancia del mes subiría a US$47 y la caja seguiría igual.",
            "La cuota de US$25 bajaría a US$13 sin necesidad de pagarla.",
          ],
          "Cobrar una cuenta ya registrada cambia el tipo de activo.",
        ),
        "200 − 120 − 45 = US$35 de ganancia simplificada. Hoy faltan US$10 de caja. Cobrar US$12 subsanaría ese faltante.",
        amount(
          "Ganancia simplificada del período en US$",
          35,
          "Descuenta piezas y alquiler.",
        ),
      ),
      exercise(
        "Los pedidos del mes",
        "Una carpintería registra US$280 de ventas entregadas, US$160 de madera usada y US$80 de gastos del mes. Al cierre tiene US$50 en efectivo y herramientas y cuentas por cobrar por US$150 en conjunto. Debe US$180, de los cuales US$30 vencen mañana. Sin otros gastos.",
        q(
          "¿Qué lectura reúne resultado y balance?",
          "Obtuvo ganancia y la caja cubre el vencimiento inmediato.",
          [
            "Perdió dinero en el mes porque debe US$180 en total.",
            "Su ganancia equivale a los US$200 de activos.",
          ],
          "La deuda pendiente es un saldo, no todo un gasto del mes.",
        ),
        q(
          "¿Qué cálculo respalda que su patrimonio es positivo?",
          "US$200 de activos menos US$180 de pasivos dejan US$20.",
          [
            "Las ventas menos la caja dejan US$230.",
            "La caja más la deuda son US$230 de capital propio.",
          ],
          "Compara los saldos del mismo día.",
        ),
        q(
          "Si mañana vencieran US$70 en vez de US$30, sin cobros nuevos, ¿qué pasaría?",
          "Faltarían US$20 en efectivo.",
          [
            "Caería la ganancia del mes en US$40.",
            "Las herramientas serían efectivo disponible al instante.",
          ],
          "Solo cambió el vencimiento.",
        ),
        "El resultado es 280 − 160 − 80 = US$40. Los US$50 de caja cubren US$30, pero no US$70. El patrimonio es US$20.",
        amount(
          "Ganancia simplificada en US$",
          40,
          "Resta madera y gastos del mismo período.",
        ),
      ),
    ],
  },
  {
    id: "sesgos",
    objective:
      "Identificar qué está presionando una decisión y contrastar la afirmación con evidencia antes de comprometer dinero.",
    lessons: [
      l(
        "Reconocer FOMO y efecto manada",
        "En el chat del barrio tres amigos repiten «última oportunidad». Ninguno leyó las condiciones. Ese dinero está destinado al alquiler.",
        q(
          "¿Qué señal describe mejor la presión?",
          "Miedo a quedar fuera por ver que otros se suman.",
          [
            "Una garantía de que el dinero del alquiler vuelve.",
            "Tres verificaciones independientes de la oferta.",
          ],
          "Pregúntate qué dato nuevo aportó cada mensaje.",
          {
            "Una garantía de que el dinero del alquiler vuelve.":
              "¿Qué documento del caso garantiza recuperar el dinero?",
            "Tres verificaciones independientes de la oferta.":
              "¿Los tres amigos hicieron verificaciones separadas antes de reenviar la oferta?",
          },
        ),
        "FOMO se refiere al miedo a perderse una oportunidad. La urgencia y el número de mensajes pueden pesar más de lo debido cuando falta evidencia sobre plazo y pérdida posible.",
      ),
      l(
        "Detectar aversión a pérdidas",
        "Un título ficticio cae de US$20 a US$14. Eva dice «no revisaré nada hasta que vuelva a veinte». Necesita el dinero pronto.",
        q(
          "¿Qué dato conviene añadir para revisar esa regla?",
          "Cuándo necesitará el efectivo y qué riesgos siguen presentes.",
          [
            "El precio de compra de US$20, para saber cuándo recupera.",
            "Cuántos días lleva mirando la pantalla sin vender.",
          ],
          "El precio pasado no fija el valor ni la liquidez futura.",
          {
            "El precio de compra de US$20, para saber cuándo recupera.":
              "¿Qué dice el precio que pagaste sobre cuándo podrás cubrir tu gasto actual?",
            "Cuántos días lleva mirando la pantalla sin vender.":
              "¿Mirar la pantalla cambia el plazo de tu obligación o el precio al que podrías vender?",
          },
        ),
        "Una pérdida puede doler más que una ganancia equivalente. Separa ese malestar de la decisión actual, sus costos, el plazo y las alternativas.",
      ),
      l(
        "Poner a prueba el exceso de confianza",
        "Después de dos aciertos en un juego, Tomás cree que ya puede anticipar todos los cambios de precio.",
        q(
          "¿Qué ejercicio pondría a prueba esa confianza?",
          "Anotar antes el supuesto y un escenario en que falle.",
          [
            "Recordar solo las rondas ganadas para medir su acierto.",
            "Aumentar la apuesta para aprovechar la racha de aciertos.",
          ],
          "Piensa qué resultado podría contradecir su explicación.",
          {
            "Recordar solo las rondas ganadas para medir su acierto.":
              "¿Qué conclusión sacarías si añadieras también las rondas perdidas?",
            "Aumentar la apuesta para aprovechar la racha de aciertos.":
              "¿Aumentar el monto comprueba que la regla funciona o solo aumenta la pérdida posible?",
          },
        ),
        "Dos aciertos son pocos para evaluar una regla. Comparar también errores y situaciones adversas ayuda a reconocer incertidumbre. El simulador usa datos inventados.",
      ),
    ],
    cases: [
      exercise(
        "La cadena del grupo",
        "Luz apartó su alquiler para el viernes. Seis contactos reenvían el mismo mensaje que anuncia una ganancia segura si transfiere hoy. No hay documento verificable sobre identidad, retiro ni riesgo.",
        q(
          "¿Qué decisión es defendible para Luz?",
          [
            "Conservar el alquiler y descartar la propuesta.",
            "Esperar información verificable sin comprometer el alquiler.",
          ],
          [
            "Transferir hoy para no quedarse fuera de la ganancia anunciada.",
            "Tomar los seis reenvíos como garantía de que la oferta es real.",
          ],
          "Protege la obligación con fecha y comprueba el origen.",
        ),
        q(
          "¿Qué evidencia pesa más que el entusiasmo?",
          "Los seis reenvíos son el mismo mensaje y faltan condiciones verificables.",
          [
            "Seis contactos que reenvían equivalen a seis comprobaciones distintas.",
            "La palabra «segura» en el mensaje elimina el riesgo de perder.",
          ],
          "Distingue repetición de comprobación.",
        ),
        q(
          "Si apareciera documentación verificable pero el retiro fuera en 90 días, ¿qué mantendrías?",
          "El alquiler separado porque vence el viernes.",
          [
            "La transferencia inmediata del alquiler.",
            "La certeza de obtener beneficios.",
          ],
          "Mejor información no cambia el vencimiento del alquiler.",
        ),
        "La presión del grupo y la urgencia no resuelven los datos ausentes. Esperar o descartar protege el gasto cercano. Identificar el emisor no acorta el plazo de retiro.",
      ),
      exercise(
        "La racha de Daniel",
        "En una simulación Daniel acertó las últimas dos rondas. Quiere usar para otra ronda los Bs 600 que debe pagar por transporte esta semana. El escenario adverso permite perder la mitad y no garantiza rescate inmediato.",
        q(
          "¿Qué decisión protege el pago?",
          [
            "Separar los Bs 600 y practicar únicamente en la simulación.",
            "Posponer cualquier decisión hasta cubrir el transporte.",
          ],
          [
            "Usar los Bs 600 en otra ronda porque lleva dos aciertos.",
            "Contar la próxima ganancia como saldo disponible esta semana.",
          ],
          "Observa qué dinero ya tiene destino.",
        ),
        q(
          "¿Qué dato pone a prueba la confianza?",
          "Una pérdida del 50 % dejaría Bs 300 y la salida puede tardar.",
          [
            "Dos rondas ganadas prueban que su capacidad es estable.",
            "Una racha de dos aciertos reduce la pérdida posible al 25 %.",
          ],
          "Calcula el saldo en un desenlace adverso.",
        ),
        q(
          "Si un ingreso adicional cubriera todo el transporte, ¿qué seguiría pendiente?",
          "Evaluar el riesgo y la evidencia de su regla.",
          [
            "La racha garantizaría la tercera ronda.",
            "Ya no podría haber pérdidas.",
          ],
          "Resolver una obligación no valida una predicción.",
        ),
        "Separar la obligación evita depender de otra ronda. La nueva entrada cambiaría la capacidad para afrontar una pérdida, no convertiría dos aciertos en una prueba.",
      ),
    ],
  },
  {
    id: "cartera",
    objective:
      "Simular una distribución, estimar pérdidas bajo un choque y comprobar si su parte líquida alcanza para la meta.",
    lessons: [
      l(
        "Leer pesos y distribución de activos",
        "De US$100 ficticios, US$50 están en caja, US$30 en Cacao y US$20 en Telar.",
        q(
          "¿Qué parte del total representa Telar?",
          "20 %",
          ["40 %", "50 %"],
          "Divide el monto de Telar por el capital total.",
          {
            "40 %":
              "¿Dividiste los US$20 entre todo el capital o solo entre los títulos?",
            "50 %":
              "¿Qué posición tiene US$50 y cuál corresponde realmente a Telar?",
          },
        ),
        "20/100 = 20 %. Los pesos de todas las posiciones suman 100 %. Si solo miraras los títulos y excluyeras caja, cambiaría la base.",
      ),
      l(
        "Comparar pérdidas bajo un choque",
        "Dos carteras de US$100 tienen respectivamente US$20 y US$60 en el mismo activo. Solo ese activo cae 25 %, y los otros precios permanecen iguales.",
        q(
          "¿Cuál pierde más bajo ese choque?",
          "La de US$60 en ese activo.",
          ["La de US$20.", "Las dos pierden US$25."],
          "Aplica el 25 % solo a la exposición afectada.",
          {
            "La de US$20.":
              "¿Cuánto es la cuarta parte de US$20 frente a la cuarta parte de US$60?",
            "Las dos pierden US$25.":
              "¿Los US$100 de cada cartera están enteros en el activo que cae?",
          },
        ),
        "Las pérdidas son US$5 y US$15. En Radar de Carteras puedes cambiar un peso y repetir el choque manteniendo las demás condiciones.",
      ),
      l(
        "Relacionar cartera, liquidez y horizonte",
        "Un pago de US$40 vence mañana. Hay US$30 en caja y US$70 en títulos que el caso permite vender dentro de un mes.",
        q(
          "¿Cuánto falta para pagar mañana?",
          "US$10",
          ["Nada porque hay US$100 en total.", "US$40"],
          "Cuenta solo lo accesible antes del vencimiento.",
          {
            "Nada porque hay US$100 en total.":
              "¿Puedes vender los títulos bloqueados antes del pago de mañana?",
            US$40: "¿Cuánto de esos US$40 ya está cubierto por dinero en caja?",
          },
        ),
        "La brecha depende de la caja y de la fecha de rescate. Un saldo final alto no asegura efectivo en el momento requerido.",
      ),
    ],
    cases: [
      exercise(
        "La reparación del viernes",
        "Con US$100, la cartera A tiene US$60 en Cacao y US$40 en caja. B tiene US$30 en Cacao y US$70 en caja. Cacao cae 30 %. La caja no cambia y los títulos quedan bloqueados un mes. Debes pagar US$50 este viernes.",
        q(
          "¿Qué cartera cubre el pago sin vender títulos?",
          "B",
          ["A", "Ninguna"],
          "Compara únicamente la caja disponible con US$50.",
        ),
        q(
          "¿Qué dato justifica la elección?",
          "B tiene US$70 líquidos y solo US$30 sujetos al choque.",
          [
            "B tiene el doble de Cacao que A y por eso resiste el choque.",
            "El bloqueo termina antes del viernes y libera los US$30 de Cacao.",
          ],
          "Relaciona exposición y fecha de retiro.",
        ),
        q(
          "Si el pago subiera a US$75 y siguiera el bloqueo, ¿qué ocurriría?",
          "Ninguna tendría suficiente caja.",
          ["B seguiría cubriendo todo.", "A podría usar US$75 de caja."],
          "Vuelve a comparar el pago con 40 y 70.",
        ),
        "A pierde US$18 y cierra en US$82. B pierde US$9 y cierra en US$91. Solo B tiene suficientes dólares líquidos para el pago original.",
        amount(
          "Pérdida de A en US$, como importe positivo",
          18,
          "Aplica 30 % a los US$60 en Cacao.",
        ),
      ),
      exercise(
        "Herramientas en dos semanas",
        "Dos carteras de US$200. A tiene US$50 en Solar, US$50 en Telar y US$100 en caja. B tiene US$100 en Solar, US$40 en Telar y US$60 en caja. Solo Solar cae 40 %. Ningún título puede venderse hasta el próximo mes. La meta requiere US$90 en dos semanas.",
        q(
          "¿Qué cartera cumple la meta con lo disponible?",
          "A",
          ["B", "Las dos tienen US$200 líquidos."],
          "Mira únicamente la posición en caja.",
        ),
        q(
          "¿Qué dato respalda su ventaja en este escenario?",
          "A tiene US$100 líquidos y menor exposición a Solar.",
          [
            "Solar y Telar cayeron igual, 40 % cada uno.",
            "B rescata sus US$100 de Solar antes del pago.",
          ],
          "El choque se aplica a un solo activo.",
        ),
        q(
          "Si solo Telar cayera 40 % en lugar de Solar, ¿qué pasaría con el acceso al dinero?",
          "La caja de ambas seguiría igual y A aún cubriría la meta.",
          [
            "La caja de B aumentaría US$40 y también cubriría la meta.",
            "Los títulos de Telar dejarían de estar bloqueados.",
          ],
          "Cambiar el activo afectado no cambia las fechas ni la caja.",
        ),
        "A pierde 50 × 0,40 = US$20 y B pierde US$40 en el choque original. La caja de A cubre los US$90.",
        amount(
          "Pérdida de A bajo el choque de Solar en US$",
          20,
          "A tiene un cuarto del capital en Solar.",
        ),
      ),
    ],
  },
  {
    id: "proyecto-final",
    objective:
      "Construir un plan completo con ingreso variable, obligaciones, liquidez, costo y una condición verificable para revisarlo.",
    lessons: [
      l(
        "Organizar el caso y sus restricciones",
        "Sara tiene US$65 cobrados, debe US$40 el lunes y espera US$30 el viernes. Tras pagar el lunes quiere conservar US$10 para traslados.",
        q(
          "¿Qué excedente puede asignar hoy sin contar el cobro futuro?",
          "US$15",
          ["US$45", "US$25"],
          "Protege el pago y la reserva antes de sumar promesas.",
          {
            US$45: "¿Entraron ya los US$30 que Sara espera para el viernes?",
            US$25:
              "¿Cuánto del saldo tras el pago del lunes debe reservar para traslados?",
          },
        ),
        "65 − 40 − 10 = US$15. Coloca en el calendario el ingreso esperado y revisa el plan cuando llegue.",
      ),
      l(
        "Comparar alternativas y escenarios",
        "Hay US$15 libres. Una opción ficticia inmoviliza el dinero por 60 días, promete US$1 de rendimiento si cumple y cobra US$2 al salir. Otra conserva el efectivo.",
        q(
          "Si cumple y cobra el cargo, ¿cómo termina la opción inmovilizada?",
          "Con US$14 al día 60.",
          ["Con US$16 disponibles hoy.", "Con US$17 al día 60."],
          "Combina plazo, rendimiento bruto y comisión.",
          {
            "Con US$16 disponibles hoy.":
              "¿Cuándo puede retirar y qué cargo se descuenta entonces?",
            "Con US$17 al día 60.":
              "¿La comisión de US$2 se cobra a Sara o se la pagan?",
          },
        ),
        "El cambio sería 1 − 2 = −US$1. La fecha y el saldo neto permiten compararla con conservar los US$15.",
      ),
      l(
        "Justificar y revisar la decisión",
        "Sara considera conservar su excedente porque podría necesitarlo en diez días. Una oferta distinta permite retirar al día cinco, pero omite la comisión.",
        q(
          "¿Qué falta antes de cambiar de decisión?",
          "Conocer el costo total, las condiciones y el riesgo.",
          [
            "Basta con que el retiro sea al día cinco, antes de los diez.",
            "Basta con que la oferta se comparta mucho en el grupo.",
          ],
          "Una sola mejora no resuelve los demás supuestos.",
          {
            "Basta con que el retiro sea al día cinco, antes de los diez.":
              "¿Cuánto recibiría después de la comisión que la oferta aún no informa?",
            "Basta con que la oferta se comparta mucho en el grupo.":
              "¿Qué dato verificable sobre costos, riesgo o retiro añade un reenvío?",
          },
        ),
        "Puede esperar, no operar o seguir comparando con el excedente. Una justificación defendible indica qué condición se cumple y cuál sigue abierta.",
      ),
    ],
    cases: [
      exercise(
        "El plan de Valeria",
        "El 7 de diciembre de 2026 Valeria tiene Bs 3.000 y US$60 cobrados. Tasa ficticia fija del caso: Bs 50/US$, conversión disponible sin cargo. Vencen Bs 3.500 el día 9, y debe reservar US$25 líquidos para transporte. Espera un cobro de US$40 aún no recibido. Podría necesitar el excedente en 15 días. La única oferta lo bloquea 60 días, paga 5 % si cumple y cobra US$2 al retirar.",
        q(
          "¿Qué plan encaja con las fechas?",
          [
            "Cubrir el pago, separar la reserva y mantener líquido el excedente.",
            "Cubrir pago y reserva y esperar condiciones compatibles para el resto.",
          ],
          [
            "Colocar todo el saldo en la oferta de 60 días porque paga 5 %.",
            "Gastar hoy los US$40 prometidos y cubrir el pago cuando lleguen.",
          ],
          "Ordena las fechas y convierte todo a una unidad común.",
        ),
        q(
          "¿Qué dos datos justifican el plan?",
          "El pago equivale a US$70 y el bloqueo excede los 15 días.",
          [
            "Cobró ya US$160 y el retiro es inmediato.",
            "La tasa positiva cubre por sí sola cualquier comisión.",
          ],
          "Comprueba primero el cobro y el primer día de acceso.",
        ),
        q(
          "Si ya no necesitara el excedente hasta el día 90, ¿bastaría el cambio de plazo para preferir esa oferta?",
          "Todavía debe comparar el neto: el 5 % del excedente es menor que US$2.",
          [
            "Sí, cualquier tasa positiva mejora el efectivo aunque cobre US$2.",
            "Sí, porque el 5 % se aplica también a los US$40 esperados.",
          ],
          "Aplica el porcentaje solo al excedente original.",
        ),
        "El saldo es US$120. Tras US$70 de pago y US$25 de reserva quedan US$25. El 5 % serían US$1,25. Tras el cargo perdería US$0,75 incluso si el emisor cumple.",
        amount(
          "Excedente hoy, equivalente en US$",
          25,
          "Convierte Bs 3.000 a dólares antes de restar obligaciones.",
        ),
      ),
      exercise(
        "El encargo de Mario",
        "El 1 de marzo de 2027 Mario cobró Bs 4.800 y posee US$120. Tasa ficticia para todos los movimientos del caso: Bs 80/US$, sin costo de cambio. Debe pagar materiales por Bs 7.200 mañana y reservar US$30 para alimentación. Le prometieron otro encargo aún sin pago. El excedente puede necesitarse en 20 días. A conserva efectivo. B lo bloquea 45 días y, si cumple, añade 5 % menos US$1.",
        q(
          "¿Qué harías con el excedente hoy?",
          [
            "Conservarlo líquido después de pagar y reservar.",
            "Esperar a confirmar la fecha del próximo gasto antes de comprometerlo.",
          ],
          [
            "Bloquearlo porque el rendimiento bruto es positivo.",
            "Usar la reserva de alimentación para aumentar el aporte a B.",
          ],
          "Un neto positivo no adelanta el día del retiro.",
        ),
        q(
          "¿Qué dato sostiene la elección?",
          "El rescate de B llega al día 45, 25 días después del próximo gasto.",
          [
            "Mario puede contar desde hoy con el pago del otro encargo prometido.",
            "B permite retirar al día 20, justo cuando lo necesita.",
          ],
          "Compara el día 20 con el día 45.",
        ),
        q(
          "Si el próximo gasto se moviera al día 60, ¿qué podrías revisar?",
          "Comparar el neto de US$2 y el riesgo de impago con conservar efectivo.",
          [
            "Dar por seguros los US$3 de rendimiento aunque el emisor falle.",
            "Invertir también los US$90 de materiales sin revisar el plazo.",
          ],
          "Aplica el 5 % al excedente y descuenta el cargo.",
        ),
        "Bs 4.800 equivalen a US$60. El total cobrado es US$180. Materiales cuestan US$90 y la reserva es US$30. De los US$60 libres, el 5 % son US$3 brutos y US$2 netos tras la comisión si cumple.",
        amount(
          "Excedente hoy, equivalente en US$",
          60,
          "Resta materiales convertidos y reserva al saldo cobrado.",
        ),
      ),
    ],
  },
];
