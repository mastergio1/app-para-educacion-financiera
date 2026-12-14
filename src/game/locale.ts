/**
 * Paquetes de país: el núcleo del contenido está en US$ y español neutro; el
 * paquete define la moneda local, una tasa ficticia de referencia para los
 * casos y algunas palabras propias del país.
 */

export interface CountryPack {
  id: string;
  name: string;
  flag: string;
  /** Símbolo de la moneda local, o null si el paquete usa solo US$. */
  symbol: string | null;
  currency: string;
  /** Unidades de moneda local por US$ en los casos (ficticia, con fines didácticos). */
  caseRate: number;
  /** Decimales que se muestran en moneda local. */
  decimals: 0 | 2;
  instantPay: string;
  yearEndBonus: string;
  regulator: string;
}

export const packs: CountryPack[] = [
  {
    id: "neutro",
    name: "Internacional (solo US$)",
    flag: "🌎",
    symbol: null,
    currency: "dólar",
    caseRate: 1,
    decimals: 2,
    instantPay: "transferencia instantánea",
    yearEndBonus: "bono de fin de año",
    regulator: "el regulador de valores de tu país",
  },
  {
    id: "ve",
    name: "Venezuela",
    flag: "🇻🇪",
    symbol: "Bs",
    currency: "bolívar",
    caseRate: 50,
    decimals: 2,
    instantPay: "pago móvil",
    yearEndBonus: "utilidades",
    regulator: "SUNAVAL",
  },
  {
    id: "co",
    name: "Colombia",
    flag: "🇨🇴",
    symbol: "COP",
    currency: "peso",
    caseRate: 4000,
    decimals: 0,
    instantPay: "transferencia inmediata",
    yearEndBonus: "prima",
    regulator: "la Superintendencia Financiera",
  },
  {
    id: "mx",
    name: "México",
    flag: "🇲🇽",
    symbol: "MXN",
    currency: "peso",
    caseRate: 20,
    decimals: 2,
    instantPay: "transferencia SPEI",
    yearEndBonus: "aguinaldo",
    regulator: "la CNBV",
  },
  {
    id: "ar",
    name: "Argentina",
    flag: "🇦🇷",
    symbol: "ARS",
    currency: "peso",
    caseRate: 1000,
    decimals: 0,
    instantPay: "transferencia o QR",
    yearEndBonus: "aguinaldo",
    regulator: "la CNV",
  },
];

export const packById = (id: string) =>
  packs.find((p) => p.id === id) ?? packs[0];

/** Formato numérico de Rubicon: punto de miles y coma decimal. */
export function formatNumber(value: number, decimals: 0 | 2) {
  const fixed = Math.abs(value).toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (value < 0 ? "−" : "") + grouped + (dec ? "," + dec : "");
}

/** Muestra un importe en US$ sin decimales innecesarios. */
export function usd(dollars: number) {
  const decimals = Number.isInteger(dollars) ? 0 : 2;
  const sign = dollars < 0 ? "−" : "";
  return sign + "US$" + formatNumber(Math.abs(dollars), decimals);
}

/**
 * Convierte un importe de referencia en US$ a la moneda local del paquete. En el
 * paquete internacional devuelve el importe en US$.
 */
export function local(dollars: number, pack: CountryPack) {
  if (!pack.symbol) return usd(dollars);
  return pack.symbol + " " + formatNumber(dollars * pack.caseRate, pack.decimals);
}

/**
 * Reemplaza las plantillas del texto: {L:n} es un importe de referencia en US$
 * que se muestra en moneda local; {USD:n} siempre en dólares.
 */
export function fill(text: string, pack: CountryPack) {
  return text
    .replace(/\{L:(-?[\d.]+)\}/g, (_, n) => local(Number(n), pack))
    .replace(/\{USD:(-?[\d.]+)\}/g, (_, n) => usd(Number(n)));
}
