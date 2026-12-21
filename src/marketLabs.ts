// Currency amounts and Bs per USD are in hundredths. Rates use basis points.
const scale = 10_000;
function integerBetween(n: number, min: number, max: number) {
  return Number.isSafeInteger(n) && n >= min && n <= max;
}
function roundRatio(numerator: number, denominator: number) {
  const magnitude = Math.floor(
    (2 * Math.abs(numerator) + denominator) / (2 * denominator),
  );
  return magnitude === 0 ? 0 : Math.sign(numerator) * magnitude;
}
export function bondPrice(payment: number, yieldBps: number, years: number) {
  if (
    !integerBetween(payment, 1, 1_000_000) ||
    !integerBetween(yieldBps, 0, 10_000) ||
    !integerBetween(years, 1, 2)
  )
    throw new RangeError(
      "El bono admite un pago de hasta US$10.000, una tasa entre 0 % y 100 % y un plazo de uno o dos años.",
    );
  return roundRatio(payment * scale ** years, (scale + yieldBps) ** years);
}
export const rateExample = {
  id: "T01",
  payment: 11000,
  base: 1000,
  rate: 2500,
  years: 1,
};
export const rateCases = [
  { id: "T02", payment: 12000, base: 2000, rate: 0, years: 1 },
  { id: "T03", payment: 12500, base: 0, rate: 2500, years: 1 },
  { id: "T04", payment: 12100, base: 1000, rate: 1000, years: 2 },
] as const;

export interface FxScenario {
  capital: number;
  localBps: number;
  openQuote: number;
  closeQuote: number;
}
export function fxPosition({
  capital,
  localBps,
  openQuote,
  closeQuote,
}: FxScenario) {
  if (
    !integerBetween(capital, 1, 100_000_000) ||
    !integerBetween(localBps, -10_000, 10_000) ||
    !integerBetween(openQuote, 1, 100_000) ||
    !integerBetween(closeQuote, 1, 100_000)
  )
    throw new RangeError(
      "Revisa el capital, el rendimiento local y los dos tipos de cambio positivos del ejercicio.",
    );
  const growth = scale + localBps;
  // Convert the unrounded theoretical balance. Do not derive returns from rounded USD amounts.
  return {
    localClose: roundRatio(capital * growth, scale),
    usdOpen: roundRatio(capital * 100, openQuote),
    usdClose: roundRatio(capital * growth, 100 * closeQuote),
    fxBps: roundRatio(scale * (openQuote - closeQuote), closeQuote),
    returnBps: roundRatio(growth * openQuote - scale * closeQuote, closeQuote),
  };
}
export const fxExample = {
  id: "D01",
  capital: 120000,
  localBps: 1000,
  openQuote: 1200,
  closeQuote: 1500,
};
export const fxCases = [
  {
    id: "D02",
    capital: 200000,
    localBps: 0,
    openQuote: 2000,
    closeQuote: 2500,
  },
  {
    id: "D03",
    capital: 100000,
    localBps: -1000,
    openQuote: 1000,
    closeQuote: 750,
  },
  {
    id: "D04",
    capital: 90000,
    localBps: 1000,
    openQuote: 900,
    closeQuote: 990,
  },
] as const;
