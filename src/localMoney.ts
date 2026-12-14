/**
 * Moneda local de los módulos publicados con dos monedas (saldos, imprevistos,
 * noticias). Los casos están escritos en bolívares ficticios con una tasa base
 * de Bs 50 por US$. Para otro país, cada importe local y cada tasa Bs/US$ se
 * multiplican por k = caseRate / 50; los importes en US$ no cambian, así que
 * todas las cuentas del caso siguen cuadrando.
 *
 * Los motores (ledger.ts, reserve.ts) trabajan en unidades menores enteras. Aquí
 * se convierte cada caso a las unidades menores de la moneda local (céntimos o,
 * si el país no usa decimales, unidades enteras) antes de pasarlo al motor, de
 * modo que las respuestas se calculan y se califican en esa misma unidad.
 */
import { formatNumber, packById } from "./game/locale.ts";
import type { CountryPack } from "./game/locale.ts";
import type { Balances, LedgerCase, Rate } from "./ledger.ts";
import type { ReserveCase } from "./reserve.ts";

/** Bolívares por US$ con los que están escritos los casos. */
export const baseRate = 50;

const names: Record<string, { singular: string; plural: string }> = {
  ve: { singular: "bolívar", plural: "bolívares" },
  co: { singular: "peso colombiano", plural: "pesos colombianos" },
  mx: { singular: "peso mexicano", plural: "pesos mexicanos" },
  ar: { singular: "peso argentino", plural: "pesos argentinos" },
  pe: { singular: "sol", plural: "soles" },
  es: { singular: "euro", plural: "euros" },
};

export interface ModuleMoney {
  /** Paquete efectivo: el internacional (solo US$) usa el de Venezuela. */
  pack: CountryPack;
  symbol: string;
  /** Factor sobre los importes en bolívares del caso. */
  k: number;
  decimals: 0 | 2;
  singular: string;
  plural: string;
  /** Regla de escritura para los mensajes de error: «con hasta dos decimales». */
  inputRule: string;
  /** Céntimos de bolívar del caso → unidades menores locales (exacto). */
  minor(bsCents: number): number;
  /** Importe en unidades menores locales, siempre con los decimales del país. */
  format(minor: number): string;
  /** Igual que format, sin «,00» en cifras redondas (texto de las lecciones). */
  short(minor: number): string;
  /** Importe en bolívares enteros del caso, en formato corto local. */
  bs(bolivares: number): string;
  /** Importe en bolívares enteros del caso, con los decimales del país. */
  bsFull(bolivares: number): string;
  /** Número de una tasa local por US$ (sin símbolo), con los decimales del país. */
  rateNumber(minorPerUsd: number): string;
  /** Número de una tasa sin decimales si es redonda («÷ 50»). */
  rateShort(minorPerUsd: number): string;
  /** Centavos de dólar con los separadores del país y dos decimales. */
  usd(cents: number): string;
  /** Lee un importe local escrito por la persona; null si no es válido. */
  parse(raw: string): number | null;
  /** Compara lo escrito con la respuesta esperada en unidades menores locales. */
  matches(raw: string, expectedMinor: number): boolean;
}

/** Paquete que se usa en los módulos: el internacional no tiene moneda local. */
export function effectivePack(pack: CountryPack): CountryPack {
  return pack.symbol && names[pack.id] ? pack : packById("ve");
}

export function moduleMoney(input: CountryPack = packById("ve")): ModuleMoney {
  const pack = effectivePack(input);
  const symbol = pack.symbol!;
  const decimals = pack.decimals;
  const unit = decimals === 2 ? 100 : 1;
  // minor = bsCents × caseRate × unit / (50 × 100), en aritmética entera.
  const numerator = pack.caseRate * unit;
  const denominator = baseRate * 100;
  // Venezuela conserva el espacio normal de siempre; los demás, uno de no separación.
  const space = pack.id === "ve" ? " " : " ";
  const withSymbol = (number: string) =>
    pack.symbolAfter ? number + space + symbol : symbol + space + number;
  const number = (minor: number, d: 0 | 2) =>
    formatNumber(minor / unit, d, pack.thousands, pack.groupFrom);
  const whole = (minor: number) => minor % unit === 0;

  function minor(bsCents: number) {
    const product = bsCents * numerator;
    if (!Number.isSafeInteger(product) || product % denominator !== 0)
      throw new RangeError(
        "El importe del caso no se puede expresar en " + symbol + ".",
      );
    return product / denominator;
  }
  const format = (m: number) => withSymbol(number(m, decimals));
  const short = (m: number) => withSymbol(number(m, whole(m) ? 0 : decimals));

  const fraction = decimals === 2 ? "(?:[.,](\\d{1,2}))?" : "(?:[.,](0{1,2}))?";
  // Como parseCents: hasta un millón de unidades enteras (cien millones sin decimales).
  const plain = new RegExp(
    "^([+-]?)(\\d{1," + (decimals === 2 ? 8 : 10) + "})" + fraction + "$",
  );
  // Sin decimales no hay ambigüedad: se aceptan los miles agrupados («96.000»).
  const grouped = /^([+-]?)(\d{1,3}(?:([.,])\d{3})(?:\3\d{3})*)$/;
  function parse(raw: string): number | null {
    const text = raw.trim().replace("−", "-");
    if (decimals === 0) {
      const g = grouped.exec(text);
      if (g) {
        const value = Number(g[2].replace(/[.,]/g, ""));
        return g[1] === "-" ? -value : value;
      }
    }
    const match = plain.exec(text);
    if (!match) return null;
    const value =
      decimals === 2
        ? Number(match[2]) * 100 + Number((match[3] || "").padEnd(2, "0"))
        : Number(match[2]);
    if (!Number.isSafeInteger(value)) return null;
    return match[1] === "-" ? -value : value;
  }

  return {
    pack,
    symbol,
    k: pack.caseRate / baseRate,
    decimals,
    singular: names[pack.id].singular,
    plural: names[pack.id].plural,
    inputRule: decimals === 2 ? "con hasta dos decimales" : "sin decimales",
    minor,
    format,
    short,
    bs: (bolivares) => short(minor(bolivares * 100)),
    bsFull: (bolivares) => format(minor(bolivares * 100)),
    rateNumber: (m) => number(m, decimals),
    rateShort: (m) => number(m, whole(m) ? 0 : decimals),
    usd: (cents) =>
      (cents < 0 ? "−" : "") +
      "US$" +
      formatNumber(Math.abs(cents) / 100, 2, pack.thousands, pack.groupFrom),
    parse,
    matches: (raw, expected) => parse(raw) === expected,
  };
}

/** Moneda de los casos tal como están escritos (Venezuela, k = 1). */
export const caseMoney = moduleMoney();

export function localBalances(b: Balances, m: ModuleMoney): Balances {
  return { bank: m.minor(b.bank), cash: m.minor(b.cash), usd: b.usd };
}
export function localRate(rate: Rate, m: ModuleMoney): Rate {
  return { ...rate, bsCentsPerUsd: m.minor(rate.bsCentsPerUsd) };
}
/** Caso del cuaderno en unidades menores locales; los US$ no cambian. */
export function localLedgerCase(c: LedgerCase, m: ModuleMoney): LedgerCase {
  return {
    opening: localBalances(c.opening, m),
    rate: localRate(c.rate, m),
    entries: c.entries.map((e) =>
      e.kind === "transfer" || e.account !== "usd"
        ? { ...e, amount: m.minor(e.amount) }
        : e,
    ),
  };
}
/** Caso de la reserva en unidades menores locales. */
export function localReserveCase(c: ReserveCase, m: ModuleMoney): ReserveCase {
  return {
    ...c,
    oldCost: m.minor(c.oldCost),
    cash: m.minor(c.cash),
    delayed: m.minor(c.delayed),
  };
}
