import assert from "node:assert/strict";
import test from "node:test";
import { payoff } from "../src/curriculum/projection.ts";

test("pagar solo el mínimo de US$10 sobre US$200 al 2 % mensual tarda 26 meses", () => {
  assert.deepEqual(payoff(20000, 200, 1000), { months: 26, paid: 25799, interest: 5799 });
  assert.deepEqual(payoff(20000, 200, 2000), { months: 12, paid: 22540, interest: 2540 });
});

test("sin interés, la deuda se paga en saldo ÷ pago meses y el último pago es el resto", () => {
  assert.deepEqual(payoff(10000, 0, 3000), { months: 4, paid: 10000, interest: 0 });
});

test("un pago que no cubre el interés no termina nunca y se rechaza", () => {
  assert.throws(() => payoff(20000, 500, 1000), RangeError);
  assert.throws(() => payoff(0, 200, 1000), RangeError);
});
