// All amounts are whole fictional US dollars for one simulated day.
export interface Balance {
  cash: number;
  loans: number;
  deposits: number;
  debt: number;
  equity: number;
}
export interface Shock {
  withdrawals: number;
  borrowing: number;
  creditLoss: number;
}
export const openingBank: Readonly<Balance> = {
  cash: 200,
  loans: 900,
  deposits: 1000,
  debt: 0,
  equity: 100,
};
export const openingShock: Readonly<Shock> = {
  withdrawals: 350,
  borrowing: 0,
  creditLoss: 0,
};

export function simulateBank(bank: Readonly<Balance>, shock: Readonly<Shock>) {
  const amounts = [
    bank.cash,
    bank.loans,
    bank.deposits,
    bank.debt,
    shock.withdrawals,
    shock.borrowing,
    shock.creditLoss,
  ];
  if (
    !amounts.every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1_000_000,
    ) ||
    !Number.isSafeInteger(bank.equity)
  ) {
    throw new RangeError(
      "Los importes deben ser enteros dentro del dominio del modelo.",
    );
  }
  if (bank.cash + bank.loans !== bank.deposits + bank.debt + bank.equity) {
    throw new RangeError("El balance inicial debe cuadrar.");
  }
  if (shock.withdrawals > bank.deposits || shock.creditLoss > bank.loans) {
    throw new RangeError("El retiro o la pérdida supera su saldo inicial.");
  }
  const available = bank.cash + shock.borrowing;
  const paid = Math.min(shock.withdrawals, available);
  const cash = available - paid;
  const loans = bank.loans - shock.creditLoss;
  const deposits = bank.deposits - paid;
  const debt = bank.debt + shock.borrowing;
  const assets = cash + loans;
  const liabilities = deposits + debt;
  return {
    cash,
    loans,
    deposits,
    debt,
    equity: assets - liabilities,
    paid,
    pending: shock.withdrawals - paid,
    assets,
    liabilities,
  };
}

export const bankCases = [
  {
    id: "B02",
    bank: { cash: 120, loans: 780, deposits: 810, debt: 0, equity: 90 },
    shock: { withdrawals: 260, borrowing: 40, creditLoss: 20 },
  },
  {
    id: "B03",
    bank: { cash: 220, loans: 680, deposits: 820, debt: 0, equity: 80 },
    shock: { withdrawals: 300, borrowing: 100, creditLoss: 110 },
  },
  {
    id: "B04",
    bank: { cash: 160, loans: 800, deposits: 850, debt: 10, equity: 100 },
    shock: { withdrawals: 240, borrowing: 50, creditLoss: 100 },
  },
] as const;
