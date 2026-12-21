/**
 * Moneda de los módulos escritos solo en dólares de ejemplo (1.2, 2.1, 4.1, 5.1 y
 * el de comisiones). Con Venezuela o Internacional siguen en US$, que ya es la
 * moneda de sus retos. Con otro país, cada importe pasa a la moneda local con la
 * tasa ficticia del país (US$1 = CLP 1.000, por ejemplo): así la ruta entera va en
 * una sola moneda (tesis, cambio 9). Las cuentas del caso se hacen igual en
 * centavos de dólar; solo cambia cómo se escriben y cómo se leen.
 */
import { createContext, useContext } from "react";
import { parseCents, usd } from "./fees.ts";
import { packById, usd as dollarsShort } from "./game/locale.ts";
import { moduleMoney } from "./localMoney.ts";

export interface DollarMoney {
  /** ¿Se muestra en moneda local? */
  local: boolean;
  /** «US$», «CLP», «MX$»… para etiquetas como «Margen en US$». */
  symbol: string;
  /** Nombre de la moneda en plural: «dólares», «pesos chilenos». */
  name: string;
  /** Como fmt, sin «,00» en cifras redondas («US$200»). */
  short(cents: number): string;
  /** Centavos de dólar del caso → importe escrito en la moneda que se muestra. */
  fmt(cents: number): string;
  /** Reescribe los importes «US$95» de un texto del caso. */
  text(s: string): string;
  /** Centavos de dólar → cifra sin símbolo para un campo editable («95,00»). */
  input(cents: number): string;
  /** Lee un importe escrito por la persona; devuelve centavos de dólar o null. */
  parse(raw: string): number | null;
}

const usdAmount = /(−|-)?US\$(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?![\d.,]*\d)/g;

/** Los montos en US$, tal como están escritos los casos. */
export const dollars: DollarMoney = {
  local: false,
  symbol: "US$",
  name: "dólares",
  fmt: usd,
  short: (cents) => dollarsShort(cents / 100),
  text: (s) => s,
  input: (cents) => (cents / 100).toFixed(2).replace(".", ","),
  parse: (raw) => parseCents(raw.replace(/US\$|\s/g, "")),
};

export function dollarMoney(country?: string): DollarMoney {
  const pack = country ? packById(country) : null;
  if (!pack || !pack.symbol || pack.id === "ve" || pack.id === "neutro") return dollars;
  const m = moduleMoney(pack);
  if (m.pack.id !== pack.id) return dollars;
  const unit = m.decimals === 2 ? 100 : 1;
  // Centavos de dólar → unidades menores locales, exacto con tasas enteras.
  const toMinor = (cents: number) => (cents * pack.caseRate * unit) / 100;
  const fmt = (cents: number) => (cents < 0 ? "−" : "") + m.format(toMinor(Math.abs(cents)));
  const short = (cents: number) => (cents < 0 ? "−" : "") + m.short(toMinor(Math.abs(cents)));
  let named = 0;
  return {
    local: true,
    symbol: m.symbol,
    name: m.plural,
    fmt,
    short,
    text: (s) => {
      named = 0;
      return s
        .replace(usdAmount, (_, sign: string | undefined, whole: string, cents: string | undefined) => {
          const value = Number(whole.replace(/\./g, "")) * 100 + Number((cents ?? "").padEnd(2, "0"));
          return short(sign ? -value : value);
        })
        .replace(/\bUSD\b|US\$/g, m.symbol)
        .replace(/\bdólares\b/g, () => (named++ === 0 ? m.plural : m.shortName))
        .replace(/\bdólar\b/g, m.singular);
    },
    input: (cents) => {
      const minor = toMinor(cents);
      if (unit === 1) return String(minor);
      return (minor / 100).toFixed(2).replace(".", pack.thousands === "." ? "," : ".");
    },
    parse: (raw) => {
      const minor = m.parse(raw);
      return minor === null ? null : Math.round((minor * 100) / (pack.caseRate * unit));
    },
  };
}

/** Recorre el contenido del módulo y reescribe cada texto. */
export function localizeStrings<T>(value: T, text: (s: string) => string): T {
  if (typeof value === "string") return text(value) as T;
  if (Array.isArray(value)) return value.map((v) => localizeStrings(v, text)) as T;
  // Los elementos de React (con $$typeof) se dejan tal cual.
  if (value && typeof value === "object" && !("$$typeof" in value) && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = localizeStrings(v, text);
    return out as T;
  }
  return value;
}

export const DollarMoneyContext = createContext<DollarMoney>(dollars);
export function useDollarMoney() {
  return useContext(DollarMoneyContext);
}
