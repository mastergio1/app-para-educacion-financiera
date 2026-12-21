/**
 * Proyecciones de las lecciones: cuánto tarda en pagarse una deuda con un pago
 * fijo. Todo en centavos de dólar y puntos básicos, con el interés de cada mes
 * redondeado al centavo, como en un estado de cuenta.
 */
export interface Payoff {
  months: number;
  /** Total pagado, en centavos. */
  paid: number;
  /** Intereses pagados, en centavos. */
  interest: number;
}

export function payoff(balance: number, monthlyBps: number, payment: number): Payoff {
  if (!Number.isSafeInteger(balance) || balance <= 0 || !Number.isSafeInteger(payment) || payment <= 0)
    throw new RangeError("El saldo y el pago deben ser centavos positivos.");
  let left = balance;
  let months = 0;
  let paid = 0;
  let interest = 0;
  while (left > 0) {
    const charge = Math.round((left * monthlyBps) / 10_000);
    if (charge >= payment) throw new RangeError("Con ese pago la deuda nunca baja.");
    interest += charge;
    left += charge;
    const pay = Math.min(payment, left);
    left -= pay;
    paid += pay;
    months++;
  }
  return { months, paid, interest };
}
