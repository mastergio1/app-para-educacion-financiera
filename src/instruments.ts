// Each independent position starts with US$100. Prices and payouts are in cents.
export const openingCents = 10000;
export const promisedCents = 10400;
export interface ClosingPrices {
  bondPaid: number;
  closeA: number;
  closeB: number;
}

export const scenarios = [
  {
    title: "Sin cambios en las acciones",
    note: "El taller paga lo pactado. Las dos acciones conservan su precio inicial.",
    bondPaid: 10400,
    closeA: 10000,
    closeB: 10000,
  },
  {
    title: "El taller incumple",
    note: "El taller solo devuelve US$70 y el acuerdo queda liquidado. Las acciones de las otras dos empresas mantienen su precio.",
    bondPaid: 7000,
    closeA: 10000,
    closeB: 10000,
  },
  {
    title: "Cae una de las empresas",
    note: "La acción de Cacao cae un 40 % y la de Telar mantiene su precio. Solo la mitad inicial del ETF está expuesta a esa caída. El taller paga lo pactado.",
    bondPaid: 10400,
    closeA: 6000,
    closeB: 10000,
  },
  {
    title: "Caen las dos empresas",
    note: "Las acciones de Cacao y Telar pierden un 40 % cada una. Repartir el dinero entre ambas deja la misma pérdida porcentual en este escenario. El taller paga lo pactado.",
    bondPaid: 10400,
    closeA: 6000,
    closeB: 6000,
  },
] as const;

export function compareAtClose({ bondPaid, closeA, closeB }: ClosingPrices) {
  if (
    ![bondPaid, closeA, closeB].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000,
    ) ||
    bondPaid > promisedCents
  )
    throw new RangeError(
      "Revisa los precios y el pago del bono en céntimos de dólar.",
    );
  // One share of A versus an ETF unit holding half a share of A and half of B.
  return {
    bond: bondPaid,
    stock: closeA,
    etf: Math.round((closeA + closeB) / 2),
  };
}

export const instrumentLabels = { bond: "Bono", stock: "Acción", etf: "ETF" };
export const riskLabels = {
  default: "Impago del emisor",
  company: "Caída de mi acción individual",
  basket: "Caída de la cartera del fondo",
};
export const decisionLabels = {
  bond: "Prestar mediante el bono",
  stock: "Comprar la acción",
  etf: "Repartir con el ETF",
  wait: "Conservar el efectivo",
};
type Instrument = keyof typeof instrumentLabels;
const risks: Record<Instrument, keyof typeof riskLabels> = {
  bond: "default",
  stock: "company",
  etf: "basket",
};
export interface InstrumentCase {
  title: string;
  terms: string;
  condition: string;
  instrument: Instrument;
  decision: keyof typeof decisionLabels;
  reason: string;
}
export const diagnosticCase: InstrumentCase = {
  title: "El horno de la panadería",
  terms:
    "Por US$40, la ficha convierte a su titular en copropietario de una panadería. Si cae el precio de esa participación, venderla podría devolver menos de US$40.",
  condition:
    "Eva quiere ser copropietaria directa de esa panadería en particular. Puede mantener la posición y acepta la posibilidad de perder dinero.",
  instrument: "stock",
  decision: "stock",
  reason:
    "La acción le da a Eva la participación directa en la empresa que busca.",
};
export const instrumentCases: readonly InstrumentCase[] = [
  {
    title: "El pago de la inscripción",
    terms:
      "Un taller recibe US$80 y se compromete a pagar US$84 en un año. Si incumple, puede devolver menos de lo prestado.",
    condition:
      "Luis necesita sus US$80 completos el viernes para pagar una inscripción. Ninguna de las tres alternativas asegura ese monto para el viernes. Puede guardar el efectivo sin costo hasta ese día.",
    instrument: "bond",
    decision: "wait",
    reason:
      "Guardar los US$80 conserva el importe que Luis necesita el viernes. El taller promete pagar dentro de un año y la venta de una acción o de un ETF puede devolver menos.",
  },
  {
    title: "Dos negocios del barrio",
    terms:
      "Por US$60 recibes una parte de una sola imprenta. Puedes vender esa participación al precio que alguien acepte. Una caída del precio reduciría lo que recuperas.",
    condition:
      "Marta quiere que su dinero participe tanto en la imprenta como en una fábrica de papel mediante una sola compra. El fondo de este caso tiene acciones de ambas por partes iguales al inicio. Marta acepta las variaciones de precio.",
    instrument: "stock",
    decision: "etf",
    reason:
      "La acción de la ficha concentra el dinero en la imprenta. El ETF del caso también incluye la fábrica de papel y cumple la condición de una sola compra.",
  },
  {
    title: "Una fecha de cobro",
    terms:
      "Por US$50 recibes una participación que cotiza en bolsa. El fondo mantiene acciones de dos empresas de alimentos. Si ambas pierden valor, también puede bajar esta participación.",
    condition:
      "Rosa quiere prestar a una empresa que pacte un pago para dentro de un año. Acepta que la empresa podría incumplir. Puede esperar hasta el vencimiento.",
    instrument: "etf",
    decision: "bond",
    reason:
      "El bono fija el pago y la fecha que busca Rosa. El ETF de la ficha y la acción exponen su dinero al precio de las empresas.",
  },
];
export function gradeCase(
  item: InstrumentCase,
  answer: { instrument: string; risk: string; decision: string },
) {
  return (
    answer.instrument === item.instrument &&
    answer.risk === risks[item.instrument] &&
    answer.decision === item.decision
  );
}
export function caseRisk(item: InstrumentCase) {
  return riskLabels[risks[item.instrument]];
}
