// Weights and price changes are in basis points. Balances are in USD cents.
const fullWeight = 10_000;
const capitalLimit = 100_000_000;

function inRange(value: number, min: number, max: number) {
  return Number.isSafeInteger(value) && value >= min && value <= max;
}

function checkWeights(weights: readonly number[]) {
  let sum = 0;
  for (const weight of weights) {
    if (!inRange(weight, 0, fullWeight))
      throw new RangeError("Cada peso debe estar entre 0 % y 100 %.");
    sum += weight;
  }
  if (sum !== fullWeight)
    throw new RangeError("Los pesos de la cartera deben sumar 100 %.");
}

export function concentration(weights: readonly number[]): number {
  checkWeights(weights);
  return (
    weights.reduce((sum, weight) => sum + weight ** 2, 0) / fullWeight ** 2
  );
}

export function shockImpact(
  capital: number,
  weights: readonly number[],
  shocks: readonly number[],
) {
  checkWeights(weights);
  if (!inRange(capital, 1, capitalLimit) || shocks.length !== weights.length)
    throw new RangeError(
      "Se requiere capital positivo y una variación para cada activo.",
    );

  let weightedChange = 0;
  for (const [i, shock] of shocks.entries()) {
    if (!inRange(shock, -fullWeight, fullWeight))
      throw new RangeError("Cada variación debe estar entre −100 % y +100 %.");
    weightedChange += weights[i] * shock;
  }
  // Compute the aggregate before rounding. The full product can exceed MAX_SAFE_INTEGER.
  const divisor = BigInt(fullWeight ** 2);
  const magnitude = BigInt(capital) * BigInt(Math.abs(weightedChange));
  const rounded = Number((magnitude + divisor / 2n) / divisor);
  const changeCents = rounded === 0 ? 0 : Math.sign(weightedChange) * rounded;
  return { changeCents, closingCents: capital + changeCents };
}

export function maximumDrawdown(
  values: readonly (number | null | undefined)[],
) {
  let missing = values.length < 2;
  let peak = 0;
  let peakIndex = 0;
  let worst = { fraction: 0, peakIndex: 0, troughIndex: 0 };
  for (const [i, value] of values.entries()) {
    if (value == null) {
      missing = true;
      continue;
    }
    if (!inRange(value, i === 0 ? 1 : 0, capitalLimit))
      throw new RangeError(
        "El valor inicial debe ser positivo y cada cierre válido en centavos.",
      );
    if (value > peak) {
      peak = value;
      peakIndex = i;
    } else if (peak > 0) {
      const fraction = (peak - value) / peak;
      if (fraction > worst.fraction)
        worst = { fraction, peakIndex, troughIndex: i };
    }
  }
  return missing ? null : worst;
}
