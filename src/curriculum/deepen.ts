import { q } from "./model.ts";
import type { Question } from "./model.ts";
export const deepen: Record<string, Question> = {
  "presupuesto-mensual": q(
    "El total del mes cuadra. Si el alquiler vence el día 2 y el único cobro entra el día 15, ¿qué dato falta antes de decir que el plan funciona?",
    "El saldo líquido con el que empieza el mes.",
    [
      "El total de ventas del año pasado.",
      "El número de categorías del presupuesto.",
    ],
    "Ordena cobros y pagos dentro del mes.",
  ),
  deudas: q(
    "Dos préstamos exigen el mismo total y plazo. Uno descuenta Bs 50 del desembolso inicial. ¿Son equivalentes para financiar una compra hoy?",
    "No: hay que comparar el efectivo neto que entrega cada uno.",
    [
      "Sí, porque el total pagado y el plazo coinciden en ambos.",
      "No: el que descuenta Bs 50 siempre entrega más efectivo.",
    ],
    "La cifra nominal puede diferir del desembolso disponible.",
  ),
  patrimonio: q(
    "Una herramienta propia sube US$30 en valor estimado sin que se venda. ¿Qué cambia hoy?",
    "Aumenta el patrimonio estimado y la caja sigue igual.",
    [
      "La caja sube US$30 aunque la herramienta no se venda.",
      "Las deudas bajan US$30 y el patrimonio sube igual.",
    ],
    "Separa valoración y cobro.",
  ),
  "pagos-seguros": q(
    "La referencia coincide, pero el abono que muestra tu propia app es por Bs 45 y vendiste por Bs 450. ¿Qué verificarías?",
    "El monto pendiente antes de entregar como si estuviera todo pagado.",
    [
      "Solo los últimos dígitos de la referencia, que ya coinciden.",
      "El logotipo de la entidad en la captura que envió el comprador.",
    ],
    "Un pago auténtico también puede ser parcial.",
  ),
  "tiempo-dinero": q(
    "US$100 al 10 % anual compuesto por dos años. Si retiras los US$10 de interés al primer cierre y los guardas sin rendimiento, ¿cuánto tienes en total al final?",
    "US$120",
    ["US$121", "US$110"],
    "En el segundo año solo quedan US$100 invertidos. Suma el dinero retirado.",
  ),
  monedas: q(
    "Caso ficticio del 10 de marzo de 2027. Tienes US$20 y debes pagar Bs 990. El comercio cambia a Bs 50/US$ y un operador ofrece Bs 55/US$ con cargo fijo de Bs 150. ¿Cuál vía cubre el pago?",
    "Solo el comercio: equivale a Bs 1.000.",
    [
      "Solo el operador por su tasa más alta.",
      "Las dos dejan al menos Bs 990.",
    ],
    "El operador entrega 20 × {tasa:55} − Bs 150 = Bs 950.",
  ),
  disciplina: q(
    "Dos semanas dejaron excedentes de US$8 y US$0. ¿Qué registro distingue disciplina de capacidad para ahorrar?",
    "Anotar la revisión en ambas semanas y el aporte real de cada una.",
    [
      "Anotar US$4 de aporte en cada semana para promediar los US$8.",
      "Eliminar del registro la semana que no dejó excedente.",
    ],
    "La acción de revisar puede repetirse con resultados diferentes.",
  ),
  "plan-anual": q(
    "Dos metas necesitan US$60 cada una al final del mismo mes. Solo puedes apartar US$10 al mes durante seis meses. ¿Qué error habría al declarar ambas financiadas?",
    "Asignar los mismos seis aportes a dos metas.",
    ["Dividir los US$60 entre seis.", "Revisar las fechas antes de gastar."],
    "Cada aporte solo puede tener un destino.",
  ),
  bolsa: q(
    "Una compra de tres títulos tiene límite Bs 12. Hay uno a Bs 9 y dos a Bs 12. Si las ventas ya esperaban y se usa su precio, ¿cuál es el precio promedio pagado?",
    "Bs 11 por título.",
    ["Bs 12 por todos los títulos.", "Bs 10,50 porque hay dos niveles."],
    "Divide el total efectivamente pagado por el número de títulos.",
  ),
  renta: q(
    "Un bono promete US$105 en un año. Hoy podrías venderlo por US$93. Si necesitas pagar US$100 hoy, ¿por qué el valor al vencimiento no resuelve el pago?",
    "El precio disponible hoy deja una brecha de US$7.",
    [
      "El emisor ya depositó US$105.",
      "Toda venta previa devuelve el valor nominal.",
    ],
    "Compara el dinero que puedes obtener en la fecha del gasto.",
  ),
  fondos: q(
    "Una cartera reparte 40 % en un fondo con 50 % en Solar y 60 % en otro con 25 % en Solar. ¿Cuánto está expuesto a Solar?",
    "35 %",
    ["75 %", "37,5 %"],
    "Suma 0,40 × 50 % y 0,60 × 25 %.",
  ),
  economia: q(
    "La inflación mensual de una cesta pasa de 8 % a 3 %. ¿Qué puedes inferir sobre el último mes?",
    "Los precios de la cesta siguieron subiendo, a menor ritmo.",
    [
      "La cesta se abarató 5 %, la diferencia entre 8 % y 3 %.",
      "Todos sus productos bajaron de precio en el último mes.",
    ],
    "Mira el signo de la variación además del cambio de ritmo.",
  ),
  empresa: q(
    "Un cliente paga hoy una factura de US$50 registrada como venta el mes pasado. ¿Qué cambia en el balance simplificado?",
    "La caja aumenta y las cuentas por cobrar bajan por el mismo monto.",
    [
      "La facturación de hoy aumenta otros US$50 por esa venta.",
      "La deuda bancaria baja automáticamente.",
    ],
    "La venta y el cobro ocurren en fechas distintas.",
  ),
  sesgos: q(
    "Cuatro personas cuentan que ganaron y nadie informó sus pérdidas. ¿Qué pedirías para evaluar la experiencia del grupo?",
    "Todas las rondas, incluidas las de quienes perdieron o abandonaron.",
    [
      "Una quinta anécdota favorable que confirme las cuatro primeras.",
      "Solo el mayor premio que obtuvo alguien del grupo.",
    ],
    "Pregunta qué experiencias quedaron fuera de la muestra.",
  ),
  cartera: q(
    "Luego del choque, Cacao vale US$42 y la caja US$40. ¿Cuál es ahora el peso de Cacao?",
    "Aproximadamente 51,22 %.",
    ["60 % porque era su peso de apertura.", "42 % porque empezó con US$100."],
    "Usa el nuevo total de US$82 como denominador.",
  ),
  "proyecto-final": q(
    "Un gasto vence en 10 días. Tienes el monto exacto reservado y una oferta promete devolverlo al día 8, pero su contrato permite demorar el pago 5 días. ¿Qué revisarías?",
    "El posible cobro al día 13 y cómo cubrir el gasto si se retrasa.",
    [
      "Solo la fecha esperada del día 8, que llega antes del gasto.",
      "Solo si el rendimiento anunciado es positivo.",
    ],
    "Prueba el plan también con el retraso permitido.",
  ),
};
