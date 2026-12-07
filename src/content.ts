export const lessons = [
  {
    title: "Calcula el rendimiento bruto",
    topic: "El punto de partida",
    body: "Imagina que colocas US$15,00 ficticios por un período y el rendimiento es del 10 %. Para calcular cuánto ganaste antes de gastos, multiplica el monto inicial por 0,10.",
    equation: "US$15,00 × 0,10 = US$1,50",
    takeaway:
      "El rendimiento bruto es la ganancia o pérdida del período antes de descontar los costos.",
  },
  {
    title: "Descuenta la comisión",
    topic: "El costo de la operación",
    body: "En este caso hay una sola comisión fija de US$2,00. Se paga una vez al final del período. Aunque ganaste US$1,50 antes de gastos, la comisión supera esa ganancia.",
    equation: "US$1,50 − US$2,00 = −US$0,50",
    takeaway:
      "Una tasa positiva puede terminar en una pérdida cuando los costos superan la ganancia.",
  },
  {
    title: "Interpreta el resultado",
    topic: "Lo que cambia en tu saldo",
    body: "El resultado neto mide cuánto cambió tu dinero. Si empezaste con US$15,00 y tu resultado fue de −US$0,50, terminas el período con US$14,50.",
    equation: "US$15,00 − US$0,50 = US$14,50",
    takeaway:
      "En el reto te pediremos el cambio neto. Usa un signo negativo cuando hayas perdido dinero.",
  },
];

export const diagnosticFees = { capital: 2500, rate: 400, fee: 125 };

export const challenges = [
  { capital: 2000, rate: 500, fee: 175 },
  { capital: 4000, rate: 500, fee: 100 },
  { capital: 3000, rate: 1000, fee: 300 },
  { capital: 5000, rate: 400, fee: 350 },
];
