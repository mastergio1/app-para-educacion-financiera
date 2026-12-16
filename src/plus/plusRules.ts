/**
 * Reglas de Rubicon Plus que comparten la app y el servidor: planes, precios, formato de los
 * códigos y de la clave, y cuándo un Plus está vigente. Sin dependencias del navegador.
 */
import { addDays } from "../game/engine.ts";
import { friendAlphabet } from "../game/communityRules.ts";

export type PlusPlan = "prueba" | "mensual" | "anual";
export type PlusSource = "prueba" | "codigo";

/** Días que suma cada plan al activarse. */
export const planDays: Record<PlusPlan, number> = { prueba: 7, mensual: 30, anual: 365 };

/** Días que la app sigue aceptando un Plus vencido mientras no puede preguntar al servidor. */
export const offlineGraceDays = 3;

/** Planes que se venden con código (la prueba no se vende). */
export const paidPlans = ["mensual", "anual"] as const;
export type PaidPlan = (typeof paidPlans)[number];

export const planNames: Record<PlusPlan, string> = { prueba: "Prueba gratis", mensual: "Mensual", anual: "Anual" };

/** Precios de prueba de la beta, en dólares. En Venezuela se cobran en bolívares a la tasa BCV. */
export const prices = {
  ve: { mensual: "US$2,99", anual: "US$19,99", note: "Se paga en bolívares a la tasa BCV del día." },
  otros: { mensual: "US$3,99", anual: "US$29,99", note: "Se paga en dólares o en tu moneda al cambio del día." },
} as const;

export const priceFor = (country: string) => (country === "ve" ? prices.ve : prices.otros);

const group = 4;
/** Códigos que se venden: RUB- y 12 letras o números en grupos de 4 (unos 59 bits al azar). */
export const codeGroups = 3;
/** Clave Plus para recuperar en otro teléfono: PLUS- y 16 letras o números (unos 79 bits). */
export const keyGroups = 4;

function normalize(value: string, prefix: string, groups: number) {
  const clean = value.toUpperCase().replace(/[\s-]/g, "");
  const body = clean.startsWith(prefix) ? clean.slice(prefix.length) : clean;
  if (body.length !== groups * group) return null;
  for (const c of body) if (!friendAlphabet.includes(c)) return null;
  const parts = body.match(new RegExp(`.{${group}}`, "g"))!;
  return `${prefix}-${parts.join("-")}`;
}

/** «rub-abcd efgh-jk2m» → «RUB-ABCD-EFGH-JK2M»; null si no tiene la forma de un código. */
export const normalizeCode = (value: unknown) => (typeof value === "string" ? normalize(value, "RUB", codeGroups) : null);
export const normalizeKey = (value: unknown) => (typeof value === "string" ? normalize(value, "PLUS", keyGroups) : null);

/** Arma un código o una clave con bytes al azar (descarta los bytes altos para que cada letra salga igual de seguido). */
export function formatRandom(prefix: "RUB" | "PLUS", random: (n: number) => Uint8Array) {
  const groups = prefix === "RUB" ? codeGroups : keyGroups;
  let out = "";
  while (out.length < groups * group) {
    for (const b of random(32)) {
      if (b >= 248 || out.length >= groups * group) continue;
      out += friendAlphabet[b % friendAlphabet.length];
    }
  }
  return normalize(out, prefix, groups)!;
}

/** Nueva fecha de vencimiento: los días se suman desde hoy o desde el vencimiento, lo que sea más tarde. */
export function extend(until: string | null, today: string, days: number) {
  const from = until && until >= today ? until : addDays(today, -1);
  return addDays(from, days);
}

export interface PlusEntitlement {
  plan: PlusPlan;
  /** Último día con Plus (incluido). */
  until: string;
  source: PlusSource;
  trialUsed: boolean;
}

export interface PlusStatus {
  active: boolean;
  /** Vencido, pero todavía aceptado porque no se pudo confirmar con el servidor. */
  grace: boolean;
  daysLeft: number;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/**
 * ¿Hay Plus hoy? Hasta el último día, sí. Vencido, se acepta 3 días más solo si la última
 * consulta al servidor fue antes del vencimiento (puede haber una renovación que todavía no llegó).
 */
export function plusStatus(e: PlusEntitlement | null, today: string, checkedOn: string | null): PlusStatus {
  if (!e) return { active: false, grace: false, daysLeft: 0 };
  if (today <= e.until) return { active: true, grace: false, daysLeft: daysBetween(today, e.until) + 1 };
  const confirmedExpired = checkedOn !== null && checkedOn > e.until;
  if (!confirmedExpired && today <= addDays(e.until, offlineGraceDays)) return { active: true, grace: true, daysLeft: 0 };
  return { active: false, grace: false, daysLeft: 0 };
}

const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** «2026-12-23» → «23 de diciembre de 2026». */
export function longDate(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return `${d} de ${months[m - 1]} de ${y}`;
}
