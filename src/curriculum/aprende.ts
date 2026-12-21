import { amount, exercise, l, q } from "./model.ts";
import type { CourseUnit } from "./model.ts";

export const aprende: CourseUnit[] = [
  {
    id: "bolsa",
    objective:
      "¿Quién recibe el dinero cuando compras una acción? Sigue dos órdenes para ver cuándo coinciden, cuántas acciones se negocian y a qué precio.",
    lessons: [
      l(
        "Emisor, inversionista e intermediario",
        "La empresa ficticia Trama emite acciones. Meses después, dos personas intercambian entre sí una de esas acciones por un intermediario.",
        q(
          "¿Quién recibe el precio de esa reventa, antes de comisiones?",
          "La persona que vende la acción.",
          [
            "Trama vuelve a cobrar el precio.",
            "El intermediario se queda con todo el precio.",
          ],
          "Distingue la emisión inicial de la reventa.",
          {
            "Trama vuelve a cobrar el precio.":
              "¿Trama emitió otra acción en esa segunda operación?",
            "El intermediario se queda con todo el precio.":
              "¿Quién era dueño de la acción justo antes de esa reventa?",
          },
        ),
        "En esta operación secundaria el título pasa del vendedor al comprador. El intermediario cursa la orden y podría cobrar una comisión si estuviera pactada.",
      ),
      l(
        "Órdenes y contrapartes",
        "En el libro ficticio solo hay una oferta de venta de tres títulos a Bs 12 cada uno. Entra una compra de cinco con límite Bs 11.",
        q(
          "¿Cuántos títulos se intercambian inmediatamente?",
          "Ninguno",
          ["Tres", "Cinco"],
          "El comprador fijó un máximo y el vendedor un mínimo.",
          {
            Tres: "¿La compra con límite Bs 11 acepta el precio de venta de Bs 12?",
            Cinco:
              "¿Hay cinco títulos ofrecidos a un precio que admita el comprador?",
          },
        ),
        "Como Bs 11 es menor que Bs 12, las órdenes no coinciden. Registrar una intención de compra no significa que se haya ejecutado.",
      ),
      l(
        "Cómo se forma el precio de una operación",
        "En esta simulación rige el precio de la orden que ya esperaba. Hay dos títulos en venta a Bs 9 y otros dos a Bs 10. Entra una compra de tres con límite Bs 10 y se atiende primero el menor precio.",
        q(
          "¿Cuánto dinero se intercambia?",
          "Bs 28",
          ["Bs 27", "Bs 30"],
          "Agota las dos unidades a Bs 9 antes de pasar al otro nivel.",
          {
            "Bs 27":
              "¿Alcanzan los dos títulos de Bs 9 para completar las tres compras?",
            "Bs 30":
              "¿El límite de Bs 10 obliga a pagar Bs 10 por los títulos ofrecidos a Bs 9?",
          },
        ),
        "Se ejecutan dos a Bs 9 y una a Bs 10. El precio de la última operación es Bs 10 y el total es Bs 28. Son magnitudes distintas.",
      ),
    ],
    cases: [
      exercise(
        "La orden del turno de la mañana",
        "En un mercado ficticio sin comisiones, ya esperan cuatro acciones de Taller a Bs 12 y tres a Bs 14. Entra una compra de seis con límite Bs 13. Se atiende el mejor precio compatible al precio de la oferta existente. El saldo no ejecutado queda en libro.",
        q(
          "¿Qué sucede con la orden?",
          "Compra cuatro a Bs 12 y quedan dos pendientes.",
          ["Compra las seis a Bs 13.", "Compra cuatro a Bs 12 y dos a Bs 14."],
          "Comprueba cada nivel frente al límite de Bs 13.",
        ),
        q(
          "¿Por qué no se completa?",
          "La oferta de Bs 14 supera el máximo aceptado.",
          [
            "Solo quedan cuatro títulos a Bs 12 en todo el libro.",
            "Las órdenes de seis títulos o más se cancelan enteras.",
          ],
          "Mira el precio del siguiente vendedor.",
        ),
        q(
          "Si el límite inicial fuera Bs 14, ¿qué se ejecutaría?",
          "Cuatro a Bs 12 y dos a Bs 14.",
          ["Seis a Bs 12.", "Ninguna porque cambia el límite."],
          "Aún habría tres títulos disponibles en el segundo nivel.",
        ),
        "Solo las cuatro unidades a Bs 12 cumplen el límite original. Se intercambian Bs 48. Con límite Bs 14 las seis costarían Bs 76.",
        amount(
          "Efectivo intercambiado en la orden original, en Bs",
          48,
          "Multiplica solo los títulos ejecutados por su precio.",
        ),
      ),
      exercise(
        "La venta de la tarde",
        "En el libro hay compras anteriores de tres títulos a Bs 15 y cinco a Bs 13. Entra una venta de cuatro con mínimo Bs 14. Se atiende al comprador de mejor precio compatible a su precio registrado, sin costos.",
        q(
          "¿Cómo queda la venta?",
          "Vende tres a Bs 15 y una unidad queda pendiente.",
          [
            "Vende tres a Bs 15 y la cuarta a Bs 13.",
            "Vende las cuatro a Bs 14, su precio mínimo.",
          ],
          "El vendedor no acepta menos de Bs 14.",
        ),
        q(
          "¿Qué registro explica el efectivo recibido?",
          "Solo la compra de tres a Bs 15 es compatible.",
          [
            "Se promedian Bs 15 y Bs 13 y resulta Bs 14.",
            "Hay ocho compradores distintos que pagan desde Bs 13.",
          ],
          "La cantidad publicada es de títulos, no de personas.",
        ),
        q(
          "Si el vendedor aceptara desde el inicio Bs 13 como mínimo, ¿qué cambiaría?",
          "La cuarta unidad también se vendería a Bs 13.",
          [
            "Las cuatro pasarían a ejecutarse a Bs 13.",
            "El primer comprador pagaría Bs 14.",
          ],
          "Conserva el orden de mejores precios.",
        ),
        "Tres títulos a Bs 15 suman Bs 45. Bajar el mínimo desde el inicio permitiría además una unidad a Bs 13, total Bs 58.",
        amount(
          "Efectivo recibido en la operación original, en Bs",
          45,
          "Excluye la unidad pendiente.",
        ),
      ),
    ],
  },
  {
    id: "renta",
    objective:
      "¿Qué cambia entre prestar dinero a una empresa y comprar una parte de ella? Compara los pagos, los plazos y los riesgos.",
    lessons: [
      l(
        "Bonos y papeles comerciales",
        "Un papel comercial ficticio promete pagar US$52 dentro de 90 días por US$50 hoy. No hay mercado de reventa en el caso.",
        q(
          "¿Qué derecho recibe su titular?",
          "Cobrar el pago pactado si el emisor cumple.",
          [
            "Una parte de las ventas de la empresa para siempre.",
            "Retirar en cualquier momento sin riesgo.",
          ],
          "Lee quién debe el dinero y cuándo vence.",
          {
            "Una parte de las ventas de la empresa para siempre.":
              "¿El documento promete una participación en las ventas o un pago en una fecha?",
            "Retirar en cualquier momento sin riesgo.":
              "¿Existe en el caso un comprador que ofrezca efectivo antes de los 90 días?",
          },
        ),
        "Es deuda de corto plazo. Un bono también es deuda y puede tener otros plazos o cupones. En ambos importa la capacidad de pago del emisor.",
      ),
      l(
        "Acciones y dividendos",
        "Un taller tiene un buen año y decide reinvertir toda la ganancia. Su acción no promete dividendo ni recompra.",
        q(
          "¿Qué cobro puede exigir por ese año quien tiene una acción ordinaria en este caso?",
          "Ningún dividendo fijo por el mero hecho de tenerla.",
          [
            "El mismo interés de un bono.",
            "La devolución inmediata del aporte inicial.",
          ],
          "Revisa si se pactó un pago obligatorio.",
          {
            "El mismo interés de un bono.":
              "¿El taller pactó intereses con los accionistas?",
            "La devolución inmediata del aporte inicial.":
              "¿La acción incluye un contrato que obligue a recomprarla de inmediato?",
          },
        ),
        "La acción representa participación en el negocio. La distribución depende de una decisión y de los recursos disponibles. Su precio también puede bajar.",
      ),
      l(
        "Comparar riesgo y plazo",
        "Necesitas efectivo en 30 días. Un bono vence en 180 y no admite reventa. Una acción podría venderse, pero se desconoce a qué precio.",
        q(
          "¿Qué pregunta falta antes de comprometer ese efectivo?",
          "Cómo cubrir el gasto en su fecha incluso si baja el precio.",
          [
            "Qué título suena más estable entre el bono y la acción.",
            "Cuál de los dos pagó el mayor dividendo el año pasado.",
          ],
          "Separa la fecha de pago del riesgo de perder valor.",
          {
            "Qué título suena más estable entre el bono y la acción.":
              "¿Qué instrumento deja efectivo suficiente el día 30?",
            "Cuál de los dos pagó el mayor dividendo el año pasado.":
              "¿El dividendo pasado asegura un precio de venta suficiente el día del pago?",
          },
        ),
        "Un pago pactado al día 180 puede llegar tarde incluso si se cumple. La posibilidad de vender una acción tampoco fija el importe. Conservar el efectivo puede encajar con la necesidad.",
      ),
    ],
    cases: [
      exercise(
        "Un pago en tres meses",
        "Dispones de US$100 y debes pagar US$104 el día 100. Cada alternativa cuesta US$100 y no hay reventa ni cargos. Un papel comercial paga US$106 al día 90 si cumple. Un bono paga US$112 al día 180 si cumple. Una acción no promete pago ni precio de venta. Supón cumplimiento para calcular los importes, pero identifica el riesgo.",
        q(
          "¿Qué instrumento tiene un pago pactado suficiente antes del vencimiento del gasto?",
          "El papel comercial.",
          ["El bono de 180 días.", "La acción por su posible dividendo."],
          "Compara tanto la fecha como el importe.",
        ),
        q(
          "¿Qué podría impedir que el plan funcione?",
          "El emisor del papel podría incumplir.",
          [
            "El capital pactado se recibe siempre antes de la fecha.",
            "El dividendo de la acción está garantizado.",
          ],
          "Un compromiso contractual no crea el efectivo para pagarlo.",
        ),
        q(
          "Si el gasto pasara al día 60, sin reventa ni otras entradas, ¿cómo quedaría el plan?",
          "Ningún instrumento asegura un cobro suficiente para esa fecha.",
          [
            "El papel comercial vencería automáticamente el día 60.",
            "El bono adelantaría una parte de sus US$112 al día 60.",
          ],
          "Revisa si cambió la fecha del instrumento.",
        ),
        "Si cumple, el papel devuelve US$100 y US$6 adicionales al día 90. El bono vence tarde y la acción carece de pago fijo. Para el día 60 haría falta replantear el gasto o su financiamiento.",
        amount(
          "Cobro pactado del papel en US$",
          106,
          "Incluye capital y rendimiento pactado.",
        ),
      ),
      exercise(
        "Un excedente con fecha incierta",
        "Tienes US$80 que tal vez necesites íntegros el día 20. Un bono cuesta US$80 y promete US$84 el día 120 si cumple. Una acción cuesta US$80 sin dividendo pactado. Ningún título se puede vender antes del día 120 en este caso. Se puede conservar efectivo sin rendimiento.",
        q(
          "¿Qué decisión conserva acceso a los US$80 el día 20?",
          "Mantener el efectivo.",
          ["Comprar el bono.", "Comprar la acción."],
          "Revisa el primer día de acceso.",
        ),
        q(
          "¿Qué dato sostiene tu decisión?",
          "El gasto puede llegar antes de cualquier retiro o venta.",
          [
            "El bono rinde menos que el efectivo guardado.",
            "La empresa repartirá al menos US$4 antes del día 20.",
          ],
          "La pregunta se refiere a liquidez en una fecha concreta.",
        ),
        q(
          "Si la necesidad se confirmara para el día 130 y el objetivo fuera un pago pactado, ¿qué podrías evaluar?",
          "El bono, comprobando el riesgo de incumplimiento.",
          [
            "La acción como pago fijo de US$84.",
            "El bono como garantía de pago pase lo que pase.",
          ],
          "Con el plazo resuelto aún queda riesgo del emisor.",
        ),
        "El efectivo está disponible el día 20. Si el bono cumple, al día 120 paga US$84, pero ese monto no estaba accesible al día 20.",
        amount(
          "Cobro del bono si cumple al vencimiento, en US$",
          84,
          "Usa el pago prometido en el documento.",
        ),
      ),
    ],
  },
  {
    id: "fondos",
    objective:
      "¿Y si tu fondo también tiene acciones de la empresa que elegiste? Calcula cuánto depende de ella tu cartera.",
    lessons: [
      l(
        "Qué sigue un índice",
        "Un índice ficticio pondera dos empresas, Telar al 80 % y Río al 20 %. En un día Telar cae 10 % y Río permanece igual.",
        q(
          "¿Cuánto cae el índice si usa esos pesos iniciales?",
          "8 %",
          ["5 %", "10 %"],
          "Aplica la variación de cada empresa solo a su peso.",
          {
            "5 %": "¿Los dos componentes del índice pesan la mitad cada uno?",
            "10 %": "¿Qué parte del índice quedó intacta cuando cayó Telar?",
          },
        ),
        "La variación es 0,80 × (−10 %) + 0,20 × 0 % = −8 %. La caída es del 8 %. El índice resume una regla de medición. Replicarlo en un fondo puede introducir costos y diferencias.",
      ),
      l(
        "Qué contiene un fondo o ETF",
        "Dos ETF de nombres distintos invierten ambos 70 % en la misma empresa. Pones la mitad de tu dinero en cada uno.",
        q(
          "¿Qué parte sigue expuesta a esa empresa?",
          "70 %",
          ["35 %", "140 %"],
          "Suma 0,5 × 70 % dos veces.",
          {
            "35 %": "¿También contaste la exposición dentro del segundo ETF?",
            "140 %":
              "¿Invertiste todo el capital en cada fondo o la mitad en cada uno?",
          },
        ),
        "Al mirar dentro de ambos fondos encuentras la misma posición. Separar las compras en dos recibos mantiene la exposición agregada del 70 %.",
      ),
      l(
        "Reconocer concentración y diversificación",
        "Dos empresas venden a la misma industria. Sus precios bajan juntos en un escenario ficticio.",
        q(
          "¿Qué riesgo queda aunque compres ambas?",
          "Un choque común del sector.",
          ["Ninguno por tener dos nombres.", "Solo la comisión de compra."],
          "Mira qué podría afectar a las dos al mismo tiempo.",
          {
            "Ninguno por tener dos nombres.":
              "¿Qué pasaría con ambas empresas si sus clientes del mismo sector compran menos?",
            "Solo la comisión de compra.":
              "Además del costo de compra, ¿qué observaste en los precios de las dos empresas?",
          },
        ),
        "Repartir reduce la dependencia de una sola empresa. Concentrarse en una actividad puede mantener pérdidas simultáneas.",
      ),
    ],
    cases: [
      exercise(
        "Lo que comparten dos fondos",
        "Una cartera de US$100 se reparte por mitades entre dos fondos. El primero tiene 60 % en Cacao y 40 % en Río. El segundo invierte todo en Telar. Sin costos, cambios de pesos ni derivados.",
        q(
          "¿Cómo evaluarías la exposición a Cacao?",
          "Mirar el peso dentro del primer fondo y su peso en la cartera.",
          [
            "Usar el 60 % del primer fondo como peso de toda la cartera.",
            "Dividir la cartera en tres partes iguales por las tres empresas.",
          ],
          "Sigue el dinero desde la cartera hasta cada tenencia.",
        ),
        q(
          "¿Qué dato respalda tu cálculo?",
          "Solo la mitad de la cartera contiene el 60 % de Cacao.",
          [
            "Telar también tiene 60 % en Cacao.",
            "Los nombres de los dos fondos son suficientes.",
          ],
          "El segundo fondo tiene exposición cero a Cacao.",
        ),
        q(
          "Si el segundo fondo también pasara a tener 60 % en Cacao, ¿qué ocurriría?",
          "Cacao representaría 60 % de la cartera.",
          [
            "Seguiría siendo 30 % de la cartera.",
            "Cacao pasaría a 120 % de la cartera.",
          ],
          "Suma las dos mitades expuestas.",
        ),
        "0,50 × 60 % + 0,50 × 0 % = 30 %. Con la misma posición en ambos fondos habría más concentración.",
        amount(
          "Porcentaje total en Cacao",
          30,
          "Calcula la exposición sobre los US$100.",
        ),
      ),
      exercise(
        "Una ficha con concentración sectorial",
        "Un fondo de energía representa 25 % de una cartera de US$100. En ese fondo, 80 % corresponde a una sola empresa Solar. El resto de la cartera y las otras tenencias no incluyen a Solar.",
        q(
          "¿Qué riesgo identificarías en la ficha?",
          "Una caída de Solar afecta indirectamente la cartera.",
          [
            "La exposición a Solar es cero por usar un fondo.",
            "Todo el dinero de la cartera está en Solar.",
          ],
          "La participación del fondo transmite parte del movimiento.",
        ),
        q(
          "¿Qué dos pesos necesitas combinar?",
          "25 % de la cartera y 80 % dentro del fondo.",
          [
            "100 % del fondo y 80 % de toda la cartera.",
            "25 % y el número de empresas en el índice.",
          ],
          "Los dos porcentajes usan bases distintas.",
        ),
        q(
          "Si únicamente Solar cayera 50 %, ¿cuánto perdería la cartera de US$100?",
          "US$10",
          ["US$40", "US$25"],
          "Aplica el choque a los US$20 realmente expuestos.",
        ),
        "US$25 × 0,80 = US$20, equivalentes al 20 % de la cartera. Perder la mitad de esa posición resta US$10 bajo estos supuestos.",
        amount(
          "Porcentaje total en Solar",
          20,
          "Multiplica ambos pesos antes de expresar el porcentaje.",
        ),
      ),
    ],
  },
  {
    id: "economia",
    objective:
      "¿Qué te dice una subida de precios sobre la economía? Revisa el período, compara la actividad y busca qué datos faltan.",
    lessons: [
      l(
        "Interpretar un dato de inflación",
        "Un índice sintético pasa de 200 en enero a 210 en febrero. El índice mide la misma cesta en ambos meses.",
        q(
          "¿Cuál es la variación mensual?",
          "5 %",
          ["10 %", "210 %"],
          "Divide el aumento de diez puntos por el nivel inicial de 200.",
          {
            "10 %":
              "¿Los diez puntos de aumento son diez de cada cien o diez de cada doscientos?",
            "210 %":
              "¿Estás usando el nivel final del índice o cuánto cambió desde enero?",
          },
        ),
        "Diez puntos de índice equivalen aquí al 5 %. La cifra se refiere a la cesta y al período, aunque algún producto individual haya bajado.",
      ),
      l(
        "Relacionar tasas con crédito y precios",
        "Una entidad sube del 2 % al 3 % mensual la tasa simple para préstamos nuevos. El monto y el plazo de un mes se mantienen.",
        q(
          "¿Qué efecto se desprende directamente del contrato?",
          "Sube el interés en un préstamo nuevo del mismo monto.",
          [
            "Todos los precios bajan inmediatamente.",
            "Los contratos anteriores cambian automáticamente.",
          ],
          "Distingue el costo pactado de los efectos indirectos.",
          {
            "Todos los precios bajan inmediatamente.":
              "¿Qué dato del contrato vincula esa tasa con el precio de toda la cesta?",
            "Los contratos anteriores cambian automáticamente.":
              "¿La nueva tasa se aplica a contratos firmados antes del cambio?",
          },
        ),
        "Sobre Bs 1.000, el interés pasa de Bs 20 a Bs 30. Algunas personas podrían pedir menos crédito. El efecto agregado depende de otras condiciones.",
      ),
      l(
        "Leer actividad económica",
        "En un barrio aumentó la facturación nominal de una panadería. También subió el precio por pan.",
        q(
          "¿Qué dato buscarías para saber si produjo más?",
          "Unidades producidas en períodos comparables.",
          [
            "Los bolívares facturados este mes y el anterior.",
            "El nuevo precio de lista de cada pan.",
          ],
          "Separa cantidad de precio.",
          {
            "Los bolívares facturados este mes y el anterior.":
              "Si cada pan cuesta más, ¿podría subir la facturación vendiendo la misma cantidad?",
            "El nuevo precio de lista de cada pan.":
              "¿Con el precio de un pan puedes saber cuántos panes salieron del horno?",
          },
        ),
        "Facturar más puede reflejar precios más altos. Para hablar del país se necesitarían además fuentes con cobertura nacional y períodos consistentes.",
      ),
    ],
    cases: [
      exercise(
        "El boletín del mercado",
        "En un boletín ficticio, el índice de una misma cesta local pasa de 100 a 110 de enero a febrero. Los panes vendidos bajan de 500 a 480. En febrero aumenta la tasa para nuevos créditos. Solo se observaron estos dos meses.",
        q(
          "¿Qué lectura sostienen los datos?",
          "Sube el precio de la cesta y bajan las unidades de pan vendidas.",
          [
            "La subida de la tasa causó por sí sola ambas variaciones.",
            "Toda la economía del país produjo 4 % menos en febrero.",
          ],
          "Separa observaciones locales de explicaciones causales.",
        ),
        q(
          "¿Qué evidencia limita la conclusión?",
          "Un solo mercado y dos meses no aíslan el efecto de la tasa.",
          [
            "La tasa se publicó con un mes de atraso respecto del índice.",
            "El índice de la cesta mide el número de panes vendidos.",
          ],
          "Revisa cobertura, unidad y período.",
        ),
        q(
          "Si más comercios reportaran unidades y precios durante un año, ¿qué mejoraría?",
          "La comparación de actividad y precios con mayor cobertura temporal.",
          [
            "Quedaría probado que la tasa causó la caída en la venta de pan.",
            "La caída local de febrero desaparecería de los registros anuales.",
          ],
          "Más observaciones amplían el contraste, pero también influyen otros factores.",
        ),
        "La cesta subió (110/100 − 1) × 100 = 10 %. Los panes vendidos cayeron 20 unidades. Coincidir con una subida de tasas no identifica la causa.",
        amount(
          "Variación de la cesta en porcentaje",
          10,
          "Usa como base el índice de enero.",
        ),
      ),
      exercise(
        "Facturas del taller",
        "Reporte ficticio de marzo y abril: el índice local pasa de 120 a 126, la facturación de un taller sube de Bs 2.000 a Bs 2.100 y mantiene exactamente 100 reparaciones en ambos meses. No hay información del resto de talleres.",
        q(
          "¿Qué se puede afirmar sobre este taller?",
          "Facturó más bolívares por el mismo número de reparaciones.",
          [
            "Reparó un 5 % más porque facturó Bs 100 adicionales.",
            "Todos los talleres del barrio crecieron al mismo ritmo.",
          ],
          "Lee el conteo físico además de la facturación.",
        ),
        q(
          "¿Qué dato permite distinguir precios y volumen?",
          "Las reparaciones se mantienen en 100 en ambos meses.",
          [
            "El índice sube seis puntos y eso equivale a seis reparaciones.",
            "El sector completo vende Bs 2.100.",
          ],
          "Compara unidades de la misma actividad.",
        ),
        q(
          "Si las reparaciones de abril hubieran sido 110, ¿qué afirmación cambiaría?",
          "El volumen del taller habría aumentado 10 %.",
          [
            "La inflación habría pasado automáticamente a 10 %.",
            "La tasa de crédito se conocería.",
          ],
          "Solo cambió el conteo de servicios.",
        ),
        "La variación del índice es 6/120 × 100 = 5 %. El ingreso nominal también aumentó 5 %, mientras el volumen se mantuvo.",
        amount(
          "Variación del índice local en porcentaje",
          5,
          "Divide los seis puntos por el nivel inicial.",
        ),
      ),
    ],
  },
];
