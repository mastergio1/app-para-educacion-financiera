import { parseCents } from "./fees.ts";

// MercadoLibre 2025 Form 10-K, Item 8. All reported amounts are in USD millions.
export const income = {
  2023: {
    revenue: 15107,
    gross: 7590,
    operating: 2207,
    net: 987,
    provision: 1050,
  },
  2024: {
    revenue: 20777,
    gross: 9577,
    operating: 2631,
    net: 1911,
    provision: 1858,
  },
  2025: {
    revenue: 28893,
    gross: 12858,
    operating: 3201,
    net: 1997,
    provision: 3091,
  },
} as const;

export const position = {
  2024: {
    assets: 25196,
    liabilities: 20845,
    equity: 4351,
    customerFunds: 6954,
  },
  2025: {
    assets: 42667,
    liabilities: 35919,
    equity: 6748,
    customerFunds: 13029,
  },
} as const;
export const cashFlow = {
  2024: { operatingCash: 7918, changeInCustomerFunds: 3605 },
  2025: { operatingCash: 12116, changeInCustomerFunds: 5341 },
} as const;

export function operatingMargin(year: keyof typeof income) {
  const { operating, revenue } = income[year];
  return (operating / revenue) * 100;
}

export const transferChoices = {
  evidence: {
    label: "¿Qué dos renglones usaste para calcular el margen?",
    options: [
      { id: "cash", text: "Efectivo y activos totales." },
      {
        id: "operating",
        text: "Resultado operativo e ingresos netos e ingresos financieros.",
      },
      {
        id: "net",
        text: "Ganancia neta e ingresos netos e ingresos financieros.",
      },
    ],
    correct: "operating",
    hint: "Busca Income from operations y divide por el ingreso total del mismo ejercicio.",
  },
  reading: {
    label: "¿Qué cambió entre 2023 y 2024?",
    options: [
      {
        id: "larger",
        text: "La ganancia operativa aumentó y quedó más por cada US$100 de ingresos.",
      },
      { id: "loss", text: "La empresa tuvo una pérdida operativa en 2024." },
      {
        id: "smaller",
        text: "La ganancia operativa aumentó y quedó menos por cada US$100 de ingresos.",
      },
    ],
    correct: "smaller",
    hint: "Compara primero los dólares de ganancia y después cuánto representan por cada cien de ingresos.",
  },
  risk: {
    label:
      "¿Qué dato buscarías para evaluar si los créditos nuevos se cobran peor?",
    options: [
      {
        id: "arrears",
        text: "La morosidad por cohorte de créditos a igual antigüedad.",
      },
      { id: "total", text: "Solo la provisión total de un año." },
      { id: "sales", text: "El total de ingresos del grupo." },
    ],
    correct: "arrears",
    hint: "Compara grupos de préstamos con el mismo tiempo desde que se otorgaron. Una cartera más grande puede elevar la provisión total.",
  },
} as const;
export type TransferKey = keyof typeof transferChoices;
export function gradeTransfer(
  raw: string,
  answers: Record<TransferKey, string>,
) {
  return {
    number: parseCents(raw) === Math.round(operatingMargin(2023) * 100),
    evidence: answers.evidence === transferChoices.evidence.correct,
    reading: answers.reading === transferChoices.reading.correct,
    risk: answers.risk === transferChoices.risk.correct,
  };
}
