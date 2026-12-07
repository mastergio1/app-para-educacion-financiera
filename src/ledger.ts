// Integer minor units throughout. Each scenario has one dated, fictional Bs/USD rate.
export type BolivarAccount = "bank" | "cash";
export type Account = BolivarAccount | "usd";
export type Balances = Readonly<Record<Account, number>>;
export type Entry =
  | { kind: "income" | "expense"; account: Account; amount: number }
  | {
      kind: "transfer";
      from: BolivarAccount;
      to: BolivarAccount;
      amount: number;
    };
export interface Rate {
  date: string;
  bsCentsPerUsd: number;
}
export interface LedgerCase {
  opening: Balances;
  entries: readonly Entry[];
  rate: Rate;
}

export const practiceOpening: Balances = {
  bank: 80000,
  cash: 20000,
  usd: 1000,
};
export const practiceRate = { date: "2026-12-07", bsCentsPerUsd: 5000 };
const maxMinor = 100_000_000;
function validMinor(n: number) {
  return Number.isSafeInteger(n) && n >= 0 && n <= maxMinor;
}
function checkBalances(b: Balances) {
  if (![b.bank, b.cash, b.usd].every(validMinor))
    throw new RangeError(
      "Cada saldo debe estar entre cero y un millón en su moneda.",
    );
}
export function applyEntry(opening: Balances, entry: Entry): Balances {
  checkBalances(opening);
  if (!validMinor(entry.amount) || entry.amount === 0)
    throw new RangeError("Escribe un importe positivo de hasta un millón.");
  const next = { ...opening };
  if (entry.kind === "transfer") {
    if (
      !["bank", "cash"].includes(entry.from) ||
      !["bank", "cash"].includes(entry.to) ||
      entry.from === entry.to
    ) {
      throw new RangeError("Selecciona dos cuentas distintas en bolívares.");
    }
    next[entry.from] -= entry.amount;
    next[entry.to] += entry.amount;
  } else {
    if (
      !["income", "expense"].includes(entry.kind) ||
      !["cash", "bank", "usd"].includes(entry.account)
    )
      throw new RangeError("Movimiento o cuenta desconocida.");
    next[entry.account] +=
      entry.kind === "income" ? entry.amount : -entry.amount;
  }
  if (Object.values(next).some((v) => v < 0))
    throw new RangeError("El importe supera el saldo disponible en la cuenta.");
  checkBalances(next);
  return next;
}

export function totalUsdCents(balances: Balances, rate: Rate): number {
  checkBalances(balances);
  const date = new Date(rate.date + "T00:00:00Z");
  if (
    !validMinor(rate.bsCentsPerUsd) ||
    rate.bsCentsPerUsd === 0 ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== rate.date
  ) {
    throw new RangeError(
      "La tasa del caso debe ser positiva y tener una fecha válida.",
    );
  }
  const centsNumerator = 100 * (balances.bank + balances.cash);
  return (
    balances.usd +
    Math.floor(
      (2 * centsNumerator + rate.bsCentsPerUsd) / (2 * rate.bsCentsPerUsd),
    )
  );
}

export function closingBalances(scenario: LedgerCase): Balances {
  return scenario.entries.reduce(applyEntry, scenario.opening);
}

export const diagnosticCase: LedgerCase = {
  opening: { bank: 42000, cash: 8000, usd: 300 },
  rate: { date: "2026-12-01", bsCentsPerUsd: 2000 },
  entries: [
    { kind: "income", account: "bank", amount: 6000 },
    { kind: "transfer", from: "bank", to: "cash", amount: 16000 },
    { kind: "expense", account: "cash", amount: 4000 },
  ],
};
export const balanceCases: readonly LedgerCase[] = [
  {
    opening: { bank: 60000, cash: 10000, usd: 500 },
    rate: { date: "2026-12-02", bsCentsPerUsd: 4000 },
    entries: [
      { kind: "income", account: "bank", amount: 20000 },
      { kind: "transfer", from: "bank", to: "cash", amount: 12000 },
      { kind: "expense", account: "cash", amount: 8000 },
    ],
  },
  {
    opening: { bank: 90000, cash: 10000, usd: 400 },
    rate: { date: "2026-12-03", bsCentsPerUsd: 5000 },
    entries: [
      { kind: "expense", account: "cash", amount: 10000 },
      { kind: "income", account: "bank", amount: 15000 },
      { kind: "transfer", from: "bank", to: "cash", amount: 25000 },
    ],
  },
  {
    opening: { bank: 120000, cash: 30000, usd: 800 },
    rate: { date: "2026-12-04", bsCentsPerUsd: 6000 },
    entries: [
      { kind: "transfer", from: "bank", to: "cash", amount: 45000 },
      { kind: "expense", account: "cash", amount: 18000 },
      { kind: "income", account: "bank", amount: 30000 },
    ],
  },
];
