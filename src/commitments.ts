// A single household at one point in time. All amounts are fictional USD cents.
export interface Bill {
  label: string;
  due: string;
  cents: number;
  kind: "required" | "optional";
  paid: boolean;
}
export interface Week {
  start: string;
  end: string;
  opening: number; // Cash already held, after earlier expenses, before this receipt.
  expected: number; // Context only; may differ from the receipt.
  received: number;
  bills: readonly Bill[];
}

function validAmount(value: number) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000;
}
function validDate(value: string) {
  const time = Date.parse(value + "T00:00:00Z");
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}

export function planPayments(week: Week) {
  if (!validDate(week.start) || !validDate(week.end) || week.start > week.end)
    throw new RangeError(
      "El período del caso requiere dos fechas válidas y ordenadas.",
    );
  if (![week.opening, week.expected, week.received].every(validAmount))
    throw new RangeError(
      "Los importes deben expresarse en centavos enteros dentro del dominio del caso.",
    );

  const labels = new Set<string>();
  for (const bill of week.bills) {
    if (
      typeof bill.label !== "string" ||
      !bill.label.trim() ||
      labels.has(bill.label) ||
      !validDate(bill.due) ||
      !validAmount(bill.cents) ||
      bill.cents === 0 ||
      !["required", "optional"].includes(bill.kind) ||
      typeof bill.paid !== "boolean"
    )
      throw new RangeError("Hay un pago duplicado, incompleto o inválido.");
    labels.add(bill.label);
  }
  const due = week.bills
    .filter((b) => !b.paid && b.kind === "required" && b.due <= week.end)
    .sort((a, b) => a.due.localeCompare(b.due));
  const required = due.reduce((sum, b) => sum + b.cents, 0);
  if (!Number.isSafeInteger(required))
    throw new RangeError("El total de pagos supera el dominio del ejercicio.");
  const available = week.opening + week.received;
  const margin = available - required;
  return {
    available,
    required,
    reserved: Math.min(required, available),
    free: Math.max(0, margin),
    gap: Math.max(0, -margin),
    margin,
    first: due.filter((b) => b.due === due[0].due).map((b) => b.label),
  };
}

function bill(
  label: string,
  day: number,
  cents: number,
  kind: Bill["kind"] = "required",
  paid = false,
): Bill {
  return {
    label,
    due: "2026-12-" + String(day).padStart(2, "0"),
    cents,
    kind,
    paid,
  };
}
const dates = { start: "2026-12-07", end: "2026-12-13" };
export const practiceWeek: Week = {
  ...dates,
  opening: 9500,
  expected: 6000,
  received: 0,
  bills: [
    bill("Mercado", 8, 3200),
    bill("Transporte", 10, 1800),
    bill("Alquiler", 12, 5500),
    bill("Salida al cine", 9, 1200, "optional"),
    bill("Gas", 7, 1000, "required", true),
    bill("Internet", 15, 1600),
  ],
};
export const diagnosticWeek: Week = {
  ...dates,
  opening: 7000,
  expected: 4000,
  received: 0,
  bills: [
    bill("Reunión social", 7, 1100, "optional"),
    bill("Agua", 11, 2500),
    bill("Alimentos", 8, 3500),
  ],
};
export const challengeWeeks: readonly Week[] = [
  {
    ...dates,
    opening: 4550,
    expected: 3000,
    received: 0,
    bills: [
      bill("Entrada al concierto", 7, 1000, "optional"),
      bill("Mercado", 12, 3500),
      bill("Medicinas", 9, 2000),
      bill("Gas", 7, 1200, "required", true),
      bill("Internet", 14, 1200),
    ],
  },
  {
    ...dates,
    opening: 6400,
    expected: 5000,
    received: 2000,
    bills: [
      bill("Luz", 11, 4500),
      bill("Merienda fuera", 7, 600, "optional"),
      bill("Transporte", 8, 2400),
      bill("Recarga de teléfono", 7, 900, "required", true),
    ],
  },
  {
    ...dates,
    opening: 4700,
    expected: 3000,
    received: 3000,
    bills: [
      bill("Transporte", 14, 1300),
      bill("Alimentos", 12, 5200),
      bill("Agua", 7, 2500),
      bill("Salida de paseo", 8, 1000, "optional"),
    ],
  },
];
