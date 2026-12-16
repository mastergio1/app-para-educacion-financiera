/**
 * Crea códigos Plus prepagados para vender o regalar, y muestra cuántos se usaron.
 *
 *   npm run plus:codigos -- --plan anual --cantidad 20 --lote diciembre
 *   npm run plus:codigos -- --resumen
 *   npm run plus:codigos -- --plan mensual --codigos RUB-AAAA-BBBB-CCCC,RUB-…   (registrar códigos ya escritos)
 *
 * Usa la misma base que el servidor (DB_PATH, por defecto ./datos/comunidad.db). Los códigos se
 * muestran una sola vez: en la base queda solo su hash, así que guárdalos al crearlos.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { dayOf } from "../src/game/engine.ts";
import { normalizeCode, paidPlans, planDays } from "../src/plus/plusRules.ts";
import type { PaidPlan } from "../src/plus/plusRules.ts";
import { openPlus } from "./plus.ts";
import { openStore } from "./store.ts";

const { values } = parseArgs({
  options: {
    plan: { type: "string" },
    cantidad: { type: "string", default: "1" },
    lote: { type: "string" },
    codigos: { type: "string" },
    resumen: { type: "boolean", default: false },
  },
});

const dbPath = process.env.DB_PATH ?? "./datos/comunidad.db";
if (dbPath !== ":memory:") mkdirSync(dirname(resolve(dbPath)), { recursive: true });
const store = openStore(dbPath);
// Este script no firma comprobantes: la clave de firma no hace falta aquí.
const plus = openPlus(store.db, randomBytes(32));
const day = dayOf(new Date());

function fail(message: string): never {
  console.error(message);
  store.close();
  process.exit(1);
}

if (values.resumen) {
  const s = plus.summary();
  console.log(`Cuentas Plus: ${s.accounts} · pruebas usadas: ${s.trials} · con código: ${s.paid}`);
  if (!s.batches.length) console.log("Todavía no hay códigos.");
  for (const b of s.batches) console.log(`${b.batch} (${b.plan}, desde ${b.created}): ${b.used} de ${b.total} usados`);
} else {
  const plan = values.plan as PaidPlan;
  if (!paidPlans.includes(plan)) fail(`Indica el plan: --plan ${paidPlans.join(" o --plan ")}`);
  const given = (values.codigos ?? "").split(",").map((c) => c.trim()).filter(Boolean);
  const clean = given.map(normalizeCode);
  if (clean.some((c) => !c)) fail("Cada código es RUB- y 12 letras o números (sin O, I, L, 0 ni 1).");
  const count = given.length || Number(values.cantidad);
  if (!Number.isInteger(count) || count < 1 || count > 500) fail("La cantidad va de 1 a 500.");
  const batch = (values.lote ?? `${plan}-${day}`).replace(/[^\p{L}\p{N}_-]/gu, "").slice(0, 40) || `${plan}-${day}`;
  let codes: string[];
  try {
    codes = plus.makeCodes(plan, count, batch, day, clean as string[]);
  } catch {
    fail("Alguno de esos códigos ya estaba registrado: no se guardó ninguno.");
  }
  console.log(`${count} ${count === 1 ? "código" : "códigos"} del plan ${plan} (${planDays[plan]} días), lote «${batch}».`);
  console.log("Guárdalos ahora: no se pueden volver a ver.\n");
  for (const code of codes) console.log(code);
}
store.close();
