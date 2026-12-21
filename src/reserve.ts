// Monetary fields are integer céntimos of a bolívar. Day 0 is 7 December 2026.
export interface ReserveCase {
  oldCost: number;
  riseBps: number;
  cash: number;
  delayed: number;
  releaseDay: number;
  dueDay: number;
}
export const practiceReserve: ReserveCase = {
  oldCost: 100000,
  riseBps: 2000,
  cash: 90000,
  delayed: 60000,
  releaseDay: 3,
  dueDay: 0,
};
export const diagnosticReserve: ReserveCase = {
  oldCost: 50000,
  riseBps: 2000,
  cash: 60000,
  delayed: 15000,
  releaseDay: 2,
  dueDay: 0,
};
export const reserveCases: readonly ReserveCase[] = [
  {
    oldCost: 75000,
    riseBps: 2000,
    cash: 65000,
    delayed: 40000,
    releaseDay: 4,
    dueDay: 1,
  },
  {
    oldCost: 100000,
    riseBps: 500,
    cash: 70000,
    delayed: 35000,
    releaseDay: 2,
    dueDay: 2,
  },
  {
    oldCost: 120000,
    riseBps: 1000,
    cash: 80000,
    delayed: 20000,
    releaseDay: 3,
    dueDay: 1,
  },
];

export function assessReserve(scenario: ReserveCase) {
  const { oldCost, riseBps, cash, delayed, releaseDay, dueDay } = scenario;
  if (
    ![oldCost, cash, delayed].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000,
    ) ||
    oldCost === 0
  )
    throw new RangeError(
      "El precio debe ser positivo y los importes deben estar entre cero y un millón de bolívares.",
    );
  if (!Number.isInteger(riseBps) || riseBps < 0 || riseBps > 10000)
    throw new RangeError(
      "El aumento del ejercicio debe estar entre 0 % y 100 %.",
    );
  if (
    ![releaseDay, dueDay].every((n) => Number.isInteger(n) && n >= 0 && n <= 30)
  )
    throw new RangeError(
      "Las fechas deben estar dentro de los 30 días del ejercicio.",
    );

  const cost = Math.floor((oldCost * (10000 + riseBps) + 5000) / 10000);
  const total = cash + delayed;
  const available = dueDay >= releaseDay ? total : cash;
  const gap = Math.max(cost - available, 0);
  const remainder = Math.max(available - cost, 0);
  const action = gap === 0 ? "pay" : total >= cost ? "ask" : "short";
  return { cost, total, available, gap, remainder, action } as const;
}
