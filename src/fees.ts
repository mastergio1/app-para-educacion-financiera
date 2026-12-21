// USD in integer cents; one basis point is 0.01 percentage points.
export function netCents(
  capital: number,
  basisPoints: number,
  fee: number,
): number {
  if (
    ![capital, basisPoints, fee].every(Number.isSafeInteger) ||
    capital <= 0 ||
    capital > 100_000_000 ||
    Math.abs(basisPoints) > 10_000 ||
    fee < 0 ||
    fee > 100_000_000
  ) {
    throw new RangeError("Importes o tasa fuera del dominio del ejercicio.");
  }
  const product = capital * basisPoints;
  const gross =
    Math.sign(product) * Math.floor((Math.abs(product) + 5000) / 10000);
  return gross - fee || 0;
}

export function parseCents(raw: string): number | null {
  const match = /^([+-]?)(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(
    raw.trim().replace("−", "-"),
  );
  if (!match) return null;
  const cents =
    Number(match[2]) * 100 + Number((match[3] || "").padEnd(2, "0"));
  return match[1] === "-" ? -cents : cents;
}

const decimal = new Intl.NumberFormat("es-VE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function usd(cents: number) {
  return (cents < 0 ? "−" : "") + "US$" + decimal.format(Math.abs(cents) / 100);
}

export function bs(cents: number) {
  return "Bs " + decimal.format(cents / 100);
}
