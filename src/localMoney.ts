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

const names: Record<string, { singular: string; plural: string; short: string }> = {
  ve: { singular: "bolívar", plural: "bolívares", short: "bolívares" },
  co: { singular: "peso colombiano", plural: "pesos colombianos", short: "pesos" },
  mx: { singular: "peso mexicano", plural: "pesos mexicanos", short: "pesos" },
  ar: { singular: "peso argentino", plural: "pesos argentinos", short: "pesos" },
  pe: { singular: "sol", plural: "soles", short: "soles" },
  es: { singular: "euro", plural: "euros", short: "euros" },
  cl: { singular: "peso chileno", plural: "pesos chilenos", short: "pesos" },
  neutro: { singular: "peso de ejemplo", plural: "pesos de ejemplo", short: "pesos" },
};

/**
 * Moneda local de los módulos con «Internacional»: pesos de ejemplo a la misma
 * escala de los casos, para que nadie fuera de Venezuela vea bolívares junto a los US$.
 * Se escriben «800 pesos», con la palabra, para no confundirlos con «US$10».
 */
const examplePeso: CountryPack = {
  ...packById("neutro"),
  symbol: "pesos",
  symbolAfter: true,
  currency: "peso",
  caseRate: baseRate,
  decimals: 2,
};

export interface ModuleMoney {
  /** Paquete efectivo: el internacional (retos en US$) usa pesos de ejemplo. */
  pack: CountryPack;
  symbol: string;
  /** Factor sobre los importes en bolívares del caso. */
  k: number;
  decimals: 0 | 2;
  singular: string;
  plural: string;
  /** Plural corto para repetirlo en la misma frase («pesos»). */
  shortName: string;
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

/**
 * Quita lo que no es la cifra: símbolos de moneda (US$, $, €, S/, Bs, COP…),
 * espacios y el signo menos tipográfico. «COP 9.600» → «9.600», «2,40 €» → «2,40».
 */
export function cleanAmount(raw: string): string {
  return raw
    .replace(/[−–]/g, "-")
    .replace(/US\$|MX\$|COP|CLP|ARS|MXN|PEN|EUR|USD|pesos?|Bs\.?|S\/|[$€]/gi, "")
    .replace(/[\s\u00a0\u202f]/g, "");
}

/** Paquete que se usa en los módulos: el internacional usa pesos de ejemplo. */
export function effectivePack(pack: CountryPack): CountryPack {
  if (pack.id === "neutro") return pack.symbol ? pack : examplePeso;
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
  // Con los separadores del país, tal como la app muestra la cifra («1,048.50», «9.600,00»).
  const sep = pack.thousands === "." ? "\\." : ",";
  const dec = pack.thousands === "." ? "," : "\\.";
  const shown = new RegExp(
    "^([+-]?)(\\d{1,3}(?:" + sep + "\\d{3})+)(?:" + dec + (decimals === 2 ? "(\\d{1,2})" : "(0{1,2})") + ")?$",
  );
  function parse(raw: string): number | null {
    const text = cleanAmount(raw);
    const s = shown.exec(text);
    if (s) {
      const units = Number(s[2].replace(/[.,]/g, ""));
      const value = decimals === 2 ? units * 100 + Number((s[3] || "").padEnd(2, "0")) : units;
      if (!Number.isSafeInteger(value)) return null;
      return s[1] === "-" ? -value : value;
    }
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
    shortName: names[pack.id].short,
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

/**
 * Misma moneda con los importes locales sin achicar: para los textos que no
 * convierten a US$, donde «Bs 600» no tiene por qué volverse «12 €».
 */
export function unscaled(m: ModuleMoney): ModuleMoney {
  return m.k >= 1 ? m : moduleMoney({ ...m.pack, caseRate: baseRate });
}

/**
 * Moneda del laboratorio de devaluación, escrito con unos Bs 12 por US$: cada
 * importe se multiplica por la tasa del país ÷ 10, de modo que la cotización
 * inicial queda cerca de la de los módulos (COP 4.800, MX$ 24, 1,20 €) y las
 * cuentas siguen siendo exactas. Venezuela conserva el laboratorio original.
 */
export function labMoney(m: ModuleMoney): ModuleMoney {
  return m.pack.id === "ve" ? m : moduleMoney({ ...m.pack, caseRate: m.pack.caseRate * 5 });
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
