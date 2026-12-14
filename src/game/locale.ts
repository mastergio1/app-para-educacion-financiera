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
  /** El símbolo va después de la cifra (por ejemplo, «12 €»). */
  symbolAfter?: boolean;
  currency: string;
  /** Unidades de moneda local por US$ en los casos (ficticia, con fines didácticos). */
  caseRate: number;
  /** Decimales que se muestran en moneda local. */
  decimals: 0 | 2;
  /** Separador de miles y decimal del país. */
  thousands: "." | ",";
  instantPay: string;
  /** Pago extra de diciembre que reciben muchos asalariados. */
  yearEndBonus: string;
  /** Regulador del mercado de valores. */
  regulator: string;
  /** Supervisor de bancos o protección al usuario financiero (a quien reportar estafas). */
  bankRegulator: string;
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
    thousands: ".",
    instantPay: "transferencia instantánea",
    yearEndBonus: "bono de fin de año",
    regulator: "el regulador de valores de tu país",
    bankRegulator: "el supervisor bancario de tu país",
  },
  {
    id: "ve",
    name: "Venezuela",
    flag: "🇻🇪",
    symbol: "Bs",
    currency: "bolívar",
    caseRate: 50,
    decimals: 2,
    thousands: ".",
    instantPay: "Pago Móvil",
    yearEndBonus: "utilidades",
    regulator: "SUNAVAL",
    bankRegulator: "SUDEBAN",
  },
  {
    id: "co",
    name: "Colombia",
    flag: "🇨🇴",
    symbol: "COP",
    currency: "peso",
    caseRate: 4000,
    decimals: 0,
    thousands: ".",
    instantPay: "Bre-B",
    yearEndBonus: "prima de diciembre",
    regulator: "la Superintendencia Financiera",
    bankRegulator: "la Superintendencia Financiera",
  },
  {
    id: "mx",
    name: "México",
    flag: "🇲🇽",
    symbol: "MX$",
    currency: "peso",
    caseRate: 20,
    decimals: 2,
    thousands: ",",
    instantPay: "transferencia SPEI",
    yearEndBonus: "aguinaldo",
    regulator: "la CNBV",
    bankRegulator: "la CONDUSEF",
  },
  {
    id: "ar",
    name: "Argentina",
    flag: "🇦🇷",
    symbol: "ARS",
    currency: "peso",
    caseRate: 1000,
    decimals: 0,
    thousands: ".",
    instantPay: "transferencia o QR",
    yearEndBonus: "aguinaldo de diciembre",
    regulator: "la CNV",
    bankRegulator: "el BCRA",
  },
  {
    id: "pe",
    name: "Perú",
    flag: "🇵🇪",
    symbol: "S/",
    currency: "sol",
    caseRate: 4,
    decimals: 2,
    thousands: ",",
    instantPay: "Yape o Plin",
    yearEndBonus: "gratificación de diciembre",
    regulator: "la SMV",
    bankRegulator: "la SBS",
  },
  {
    id: "es",
    name: "España",
    flag: "🇪🇸",
    symbol: "€",
    symbolAfter: true,
    currency: "euro",
    caseRate: 1,
    decimals: 2,
    thousands: ".",
    instantPay: "Bizum",
    yearEndBonus: "paga extra de diciembre",
    regulator: "la CNMV",
    bankRegulator: "el Banco de España",
  },
];

export const packById = (id: string) =>
  packs.find((p) => p.id === id) ?? packs[0];

/** Formato numérico: punto de miles y coma decimal (o al revés, según el país). */
export function formatNumber(value: number, decimals: 0 | 2, thousands: "." | "," = ".") {
  const fixed = Math.abs(value).toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const decimal = thousands === "." ? "," : ".";
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
  return (value < 0 ? "−" : "") + grouped + (dec ? decimal + dec : "");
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
  const amount = dollars * pack.caseRate;
  const decimals = pack.decimals === 2 && Number.isInteger(amount) && amount >= 100 ? 0 : pack.decimals;
  const number = formatNumber(amount, decimals, pack.thousands);
  return pack.symbolAfter ? number + "\u00a0" + pack.symbol : pack.symbol + "\u00a0" + number;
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
