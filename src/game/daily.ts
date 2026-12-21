/**
 * Reto del día, Cofre semanal y repaso: arma rondas cortas con los 8 formatos
 * de la propuesta (7 de reto diario más el cofre). Los formatos numéricos
 * cambian las cifras en cada partida, así nadie puede copiar la respuesta.
 */
import { myths, quick, scams } from "./bank.ts";
import { seasonOf, seasonQuestions } from "./seasons.ts";
import type { MythItem, QuickQuestion, ScamItem } from "./types.ts";

export type Format = "sort" | "cart" | "emergency" | "offer" | "fee" | "scam" | "myth";

/** Un formato por día de la semana, de lunes a domingo. */
export const weekPlan: Format[] = ["sort", "cart", "emergency", "offer", "fee", "scam", "myth"];
export const weekdayNames = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const formats: Record<Format, { name: string; icon: string; pitch: string }> = {
  sort: { name: "Ordena el dinero", icon: "🗂️", pitch: "¿Lo tienes o lo debes? Ordénalo y mira cuánto vale lo tuyo." },
  cart: { name: "Carrito al límite", icon: "🛒", pitch: "Compra tu lista de la semana sin pasarte del presupuesto." },
  emergency: { name: "Imprevisto del día", icon: "☂️", pitch: "Pasó algo que no estaba en el plan. ¿Tu fondo de emergencia aguanta?" },
  offer: { name: "Duelo de ofertas", icon: "⚔️", pitch: "Contado contra cuotas: descubre cuánto pagas de más." },
  fee: { name: "Caza la comisión", icon: "🔎", pitch: "Toca la línea que esconde el costo antes de firmar." },
  scam: { name: "¿Estafa o no?", icon: "🚨", pitch: "Clasifica los mensajes antes de que te vacíen la cuenta." },
  myth: { name: "¿Mito o realidad?", icon: "🧪", pitch: "Cinco frases que todos repiten. ¿Cuáles son ciertas?" },
};

export interface OfferData {
  /** «surcharge»: cuotas con recargo. «discount»: descuento de contado contra cuotas «sin interés» al precio de lista. */
  variant: "surcharge" | "discount";
  /** Lo que pagas hoy de contado. */
  price: number;
  /** Precio de lista (solo en «discount»). */
  list: number;
  /** Descuento de contado en % (solo en «discount»). */
  discount: number;
  installments: number;
  payment: number;
  /** Cargo único de gestión. */
  fee: number;
  /** true si el vendedor la anuncia «sin interés». */
  zeroInterest: boolean;
  extra: number;
  /** Costo anual equivalente del financiamiento, en %. */
  annualRate: number;
  /** Opciones en orden creciente. */
  options: number[];
  /** Pedido al proveedor, si la oferta es del emprendimiento. */
  item?: string;
}
export interface CartItem {
  name: string;
  icon: string;
  price: number;
  /** Producto de la lista que cubre, si es de la lista. */
  need?: string;
  /** Texto de la oferta trampa, si la tiene. */
  deal?: string;
}
export interface CartData {
  budget: number;
  list: string[];
  items: CartItem[];
}
export interface FeeLine {
  label: string;
  /** Monto en dólares del caso; se muestra en la moneda del país. */
  amount?: number;
  sign?: "+" | "−";
}
export interface FeeData {
  title: string;
  icon: string;
  lines: FeeLine[];
  hidden: number;
  clue: string;
  explanation: string;
}
export interface EmergencyData {
  /** «negocio» si el imprevisto es del emprendimiento. */
  owner?: "persona" | "negocio";
  event: string;
  icon: string;
  cost: number;
  fund: number;
  save: number;
  /** «months»: cuántos meses para reponer el fondo. «gap»: cuánto falta. */
  ask: "months" | "gap";
  answer: number;
  options: number[];
}
export interface SortItem {
  name: string;
  amount: number;
  side: "tengo" | "debo";
}
export interface SortData {
  items: SortItem[];
}
export interface WorthData extends SortData {
  answer: number;
  options: number[];
}

export type Card =
  | { kind: "scam"; id: string; item: ScamItem }
  | { kind: "myth"; id: string; item: MythItem }
  | { kind: "quick"; id: string; item: QuickQuestion; options: string[] }
  | { kind: "offer"; id: string; data: OfferData }
  | { kind: "cart"; id: string; data: CartData }
  | { kind: "fee"; id: string; data: FeeData }
  | { kind: "emergency"; id: string; data: EmergencyData }
  | { kind: "sort"; id: string; data: SortData }
  | { kind: "worth"; id: string; data: WorthData };

// ---------- Azar con semilla (misma ronda para el mismo día) ----------

export function seedOf(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick<T>(random: () => number, list: readonly T[]) {
  return list[Math.floor(random() * list.length)];
}
function between(random: () => number, min: number, max: number, step = 1) {
  return min + step * Math.floor(random() * (Math.floor((max - min) / step) + 1));
}
function shuffle<T>(random: () => number, list: readonly T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function sample<T>(random: () => number, list: readonly T[], n: number) {
  return shuffle(random, list).slice(0, n);
}

/**
 * Tres opciones numéricas en orden creciente. La correcta cae al azar en el
 * puesto bajo, medio o alto, para que «elige la mayor» no funcione como truco.
 */
export function numericOptions(
  random: () => number,
  answer: number,
  below: number[],
  above: number[],
  step = 10,
  allowZero = false,
) {
  const low = [...new Set(below.filter((v) => (allowZero ? v >= 0 : v > 0) && v < answer))];
  const high = [...new Set(above.filter((v) => v > answer))];
  const rank = Math.floor(random() * 3); // 0: la correcta es la menor; 2: la mayor
  const wantLow = rank;
  const picked: number[] = [];
  picked.push(...low.slice(0, wantLow));
  picked.push(...high.slice(0, 2 - picked.length));
  for (const v of [...low, ...high]) if (picked.length < 2 && !picked.includes(v)) picked.push(v);
  for (let k = 1; picked.length < 2; k++) if (!picked.includes(answer + step * k)) picked.push(answer + step * k);
  return [answer, ...picked].sort((a, b) => a - b);
}

// ---------- Duelo de ofertas ----------

/**
 * Costo anual equivalente de recibir hoy `principal` y pagar `payment` durante
 * `n` meses (la primera cuota en un mes). En %, redondeado a entero.
 */
export function annualCost(principal: number, payment: number, n: number) {
  if (payment * n <= principal) return 0;
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 60; k++) {
    const r = (lo + hi) / 2;
    let value = 0;
    for (let t = 1; t <= n; t++) value += payment / (1 + r) ** t;
    if (value > principal) lo = r;
    else hi = r;
  }
  return Math.round(((1 + lo) ** 12 - 1) * 100);
}

export function makeOffer(seed: number, item?: string): OfferData {
  const random = rng(seed);
  const installments = pick(random, [3, 6, 12] as const);
  const discountVariant = random() < 0.45;
  // Un proveedor ofrece descuento por pagar hoy o el pedido completo en cuotas.
  if (item || discountVariant) {
    // Lo más común en la región: descuento por pagar de contado o cuotas «sin interés» al precio de lista.
    const list = between(random, 120, 600, 60);
    const discount = pick(random, [10, 15, 20] as const);
    const price = (list * (100 - discount)) / 100;
    const payment = list / installments;
    const extra = list - price;
    return {
      variant: "discount",
      price,
      list,
      discount,
      installments,
      payment,
      fee: 0,
      zeroInterest: true,
      extra,
      annualRate: annualCost(price, payment, installments),
      options: numericOptions(random, extra, [0, Math.round(extra / 2)], [2 * extra, extra + payment, list], 10, true),
      ...(item ? { item } : {}),
    };
  }
  // Cuotas con recargo: más cuotas, más recargo.
  const surcharge = pick(random, { 3: [5, 8, 10], 6: [10, 12, 15], 12: [18, 24, 30] }[installments]);
  const price = between(random, 100, 500, 20);
  const fee = pick(random, [0, 0, 5, 10] as const) as number;
  const payment = Math.ceil((price * (1 + surcharge / 100)) / installments);
  const interest = installments * payment - price;
  const extra = interest + fee;
  return {
    variant: "surcharge",
    price,
    list: price,
    discount: 0,
    installments,
    payment,
    fee,
    zeroInterest: false,
    extra,
    annualRate: annualCost(price - fee, payment, installments),
    options: numericOptions(
      random,
      extra,
      [interest, fee, Math.round(extra / 2)],
      [extra + fee, extra + payment, 2 * extra, installments * payment + fee],
    ),
  };
}

// ---------- Carrito al límite ----------

const groceries = [
  { name: "Arroz", icon: "🍚", brand: 4, store: 2 },
  { name: "Huevos", icon: "🥚", brand: 6, store: 4 },
  { name: "Leche", icon: "🥛", brand: 5, store: 3 },
  { name: "Pan", icon: "🍞", brand: 5, store: 3 },
  { name: "Pasta", icon: "🍝", brand: 4, store: 2 },
  { name: "Aceite", icon: "🫒", brand: 7, store: 4 },
  { name: "Café", icon: "☕", brand: 8, store: 5 },
  { name: "Detergente", icon: "🧺", brand: 9, store: 5 },
];
const treats: CartItem[] = [
  { name: "Galletas (3 paquetes)", icon: "🍪", price: 6, deal: "3×2: llevas 3 y pagas 2" },
  { name: "Bebida gaseosa", icon: "🥤", price: 3 },
  { name: "Helado (2 potes)", icon: "🍨", price: 6, deal: "2×1: llevas 2 y pagas 1" },
  { name: "Bolsa de snacks", icon: "🥨", price: 3 },
  { name: "Chocolate", icon: "🍫", price: 4 },
];

export function makeCart(seed: number): CartData {
  const random = rng(seed);
  const list = sample(random, groceries, 3);
  const cheapest = list.reduce((s, g) => s + g.store, 0);
  const priciest = list.reduce((s, g) => s + g.brand, 0);
  // Alcanza con las marcas del súper y deja algo para un gusto, nunca para todas las marcas conocidas.
  const budget = between(random, cheapest + 2, priciest - 1);
  const pairs = list.map((g) =>
    shuffle(random, [
      { name: `${g.name} · marca conocida`, icon: g.icon, price: g.brand, need: g.name },
      { name: `${g.name} · marca del súper`, icon: g.icon, price: g.store, need: g.name },
    ]),
  );
  const extras = sample(random, treats, 3).map((t) => [t]);
  return { budget, list: list.map((g) => g.name), items: shuffle(random, [...pairs, ...extras]).flat() };
}

export function gradeCart(data: CartData, chosen: ReadonlySet<string>) {
  const picked = data.items.filter((i) => chosen.has(i.name));
  const total = picked.reduce((s, i) => s + i.price, 0);
  const missing = data.list.filter((need) => !picked.some((i) => i.need === need));
  const cheapest = data.list.reduce(
    (s, need) => s + Math.min(...data.items.filter((i) => i.need === need).map((i) => i.price)),
    0,
  );
  return { total, missing, cheapest, over: total - data.budget, passed: missing.length === 0 && total <= data.budget };
}

// ---------- Caza la comisión ----------

type FeeMaker = (random: () => number) => FeeData;

const feeMakers: FeeMaker[] = [
  (random) => {
    const fee = between(random, 3, 6);
    return {
      title: "Estado de cuenta de este mes",
      icon: "🏦",
      lines: [
        { label: "Depósito de sueldo", amount: between(random, 400, 900, 50), sign: "+" },
        { label: "Compra en el supermercado (impuestos incluidos)", amount: between(random, 30, 80), sign: "−" },
        { label: "Mantenimiento mensual de la cuenta", amount: fee, sign: "−" },
        { label: "Transferencia a Ana · comisión 0", amount: between(random, 20, 60, 5), sign: "−" },
        { label: "Pago del recibo de luz", amount: between(random, 15, 40), sign: "−" },
      ],
      hidden: 2,
      clue: `Un cargo de {L:${fee}} cada mes solo por mantener la cuenta.`,
      explanation: `Parece poco, pero son {L:${fee * 12}} al año solo por tener la cuenta. Compara: muchas cuentas digitales no cobran mantenimiento.`,
    };
  },
  (random) => {
    const n = pick(random, [6, 12] as const);
    const fee = between(random, 4, 9);
    const amount = between(random, 200, 600, 50);
    return {
      title: "Préstamo «sin intereses»",
      icon: "📄",
      lines: [
        { label: "Monto que recibes", amount },
        { label: `Plazo: ${n} cuotas mensuales` },
        { label: "Tasa de interés: 0 %" },
        { label: "Cargo de gestión por cada cuota", amount: fee },
        { label: "Sin comisión por pagar antes" },
      ],
      hidden: 3,
      clue: `El cargo de gestión se cobra en cada una de las ${n} cuotas.`,
      explanation: `${n} × {L:${fee}} = {L:${n * fee}} de más. «0 % de interés» no siempre es gratis: compara {COSTO}, que suma todos los cargos.`,
    };
  },
  (random) => {
    const price = between(random, 20, 80, 5);
    return {
      title: "Compra en una tienda del exterior",
      icon: "🌐",
      lines: [
        { label: "Auriculares inalámbricos", amount: price },
        { label: "Impuestos incluidos en el precio" },
        { label: "Comisión de tu tarjeta por compra internacional: 3 %" },
        { label: "Entrega en 10 días hábiles" },
      ],
      hidden: 2,
      clue: "Tu tarjeta cobra un porcentaje extra por pagar en otra moneda.",
      explanation: `El 3 % de {L:${price}} son {L:${Math.round(price * 3) / 100}} más. Revisa también si la aduana cobra al recibir el paquete.`,
    };
  },
  (random) => {
    const fee = between(random, 2, 5);
    return {
      title: "Comprobante del cajero automático",
      icon: "🏧",
      lines: [
        { label: "Retiro en efectivo", amount: between(random, 40, 200, 20) },
        { label: "Cajero de otro banco: cargo por uso", amount: fee },
        { label: "Saldo disponible después del retiro", amount: between(random, 100, 500, 10) },
        { label: "Consulta de saldo: sin costo" },
      ],
      hidden: 1,
      clue: "Usar un cajero de otro banco tiene un cargo.",
      explanation: `{L:${fee}} por retiro. Si sacas dinero cada semana son {L:${fee * 52}} al año: usa los cajeros de tu banco o retira menos veces.`,
    };
  },
  (random) => {
    const monthly = between(random, 5, 15);
    return {
      title: "Suscripción a una app de música",
      icon: "🎧",
      lines: [
        { label: "Prueba gratis por 7 días" },
        { label: "Cancela cuando quieras, sin cargo" },
        { label: "Luego se renueva sola cada mes", amount: monthly },
        { label: "Sin anuncios y con descargas" },
      ],
      hidden: 2,
      clue: "La prueba gratis se convierte en un cobro mensual automático.",
      explanation: `Si olvidas cancelar, pagas {L:${monthly}} cada mes: {L:${monthly * 12}} al año. Anota en tu calendario el día en que termina la prueba.`,
    };
  },
  (random) => {
    const insurance = between(random, 2, 6);
    const n = 12;
    return {
      title: "Compra a cuotas de un televisor",
      icon: "📺",
      lines: [
        { label: "Televisor de 43 pulgadas", amount: between(random, 250, 450, 10) },
        { label: `${n} cuotas mensuales` },
        { label: "Seguro de protección de pagos por cuota (incluido)", amount: insurance },
        { label: "Garantía de fábrica de 1 año: incluida" },
      ],
      hidden: 2,
      clue: "Un seguro agregado por defecto que nadie te pidió elegir.",
      explanation: `{L:${insurance}} por cuota son {L:${insurance * n}} en total. Puedes preguntar si es opcional y pedir que lo quiten.`,
    };
  },
];

/** Lo que cada emprendimiento le compra a su proveedor. */
export const ventureSupplies: Record<string, string> = {
  cafe: "Café en grano y leche para el mes",
  ropa: "Camisetas para la temporada",
  bicis: "Repuestos: cámaras, cadenas y frenos",
  diseno: "Papel e impresiones para el pedido de un cliente",
};

/** Comisiones que aparecen en la caja de un negocio pequeño. */
const businessFeeMakers: Array<(random: () => number, supply: string) => FeeData> = [
  (random) => {
    const sales = between(random, 200, 600, 10);
    const cut = Math.round(sales * 3.5) / 100;
    return {
      title: "Liquidación de la terminal de cobro con tarjeta",
      icon: "💳",
      lines: [
        { label: "Ventas con tarjeta de hoy", amount: sales, sign: "+" },
        { label: "Alquiler de la terminal: incluido en el plan" },
        { label: "Comisión por cada venta con tarjeta: 3,5 %", amount: cut, sign: "−" },
        { label: "Abono en la cuenta del negocio al día siguiente" },
      ],
      hidden: 2,
      clue: "La terminal se queda con un porcentaje de cada venta.",
      explanation: `El 3,5 % de {L:${sales}} son {L:${cut}} solo hoy. Súmalo al costo de lo que vendes al poner precios, y compara con otros medios de cobro, como {PAGO}.`,
    };
  },
  (random) => {
    const fee = between(random, 10, 25);
    return {
      title: "Estado de cuenta del negocio",
      icon: "🏦",
      lines: [
        { label: "Depósito de las ventas de la semana", amount: between(random, 500, 1500, 50), sign: "+" },
        { label: "Pago al proveedor · transferencia sin costo", amount: between(random, 200, 600, 10), sign: "−" },
        { label: "Cargo por manejo de cuenta empresarial", amount: fee, sign: "−" },
        { label: "Pago del alquiler del local", amount: between(random, 150, 400, 10), sign: "−" },
      ],
      hidden: 2,
      clue: `Un cargo de {L:${fee}} cada mes solo por tener la cuenta del negocio.`,
      explanation: `Son {L:${fee * 12}} al año. Vale la pena tener una cuenta solo para el negocio, pero compara: hay cuentas para emprendedores sin cargo mensual.`,
    };
  },
  (random, supply) => {
    const amount = between(random, 150, 500, 10);
    const surcharge = Math.round(amount * 4) / 100;
    return {
      title: "Factura del proveedor",
      icon: "🧾",
      lines: [
        { label: supply, amount },
        { label: "Envío al local: incluido" },
        { label: "Recargo por pagar con tarjeta de crédito: 4 %", amount: surcharge },
        { label: "Pago por transferencia hasta en 15 días: sin costo" },
      ],
      hidden: 2,
      clue: "Pagar con tarjeta tiene un recargo que la transferencia no tiene.",
      explanation: `El 4 % de {L:${amount}} son {L:${surcharge}} de más. Si el proveedor te da 15 días sin costo, paga por transferencia y deja la tarjeta para lo que no tiene otra salida.`,
    };
  },
];

export function makeBusinessFee(seed: number, venture: string): FeeData {
  const random = rng(seed);
  const maker = businessFeeMakers[Math.floor(random() * businessFeeMakers.length)];
  return maker(random, ventureSupplies[venture] ?? ventureSupplies.cafe);
}

export function makeFee(seed: number, variant?: number): FeeData {
  const random = rng(seed);
  const maker = feeMakers[(variant ?? Math.floor(random() * feeMakers.length)) % feeMakers.length];
  return maker(random);
}

// ---------- Ruleta de imprevistos ----------

const events = [
  { event: "Se rompió la pantalla del teléfono", icon: "📱", min: 60, max: 150 },
  { event: "Consulta médica y medicinas", icon: "🩺", min: 40, max: 120 },
  { event: "Reparación de la bicicleta", icon: "🚲", min: 30, max: 90 },
  { event: "Pasaje urgente para visitar a un familiar", icon: "🚌", min: 40, max: 120 },
  { event: "Se dañó el refrigerador", icon: "🧊", min: 150, max: 300 },
  { event: "Hay que reemplazar la computadora portátil para estudiar", icon: "💻", min: 200, max: 400 },
];

/** Imprevistos del emprendimiento de cada tipo, para el evento semanal. */
export const ventureEvents: Record<string, typeof events> = {
  cafe: [
    { event: "Se dañó la cafetera del local", icon: "☕", min: 400, max: 1200 },
    { event: "Se fue la luz toda la noche y se perdió la leche y los postres refrigerados", icon: "🧊", min: 150, max: 400 },
  ],
  ropa: [
    { event: "Una gotera mojó un lote de camisetas que ya no se puede vender", icon: "👕", min: 200, max: 600 },
    { event: "Se rompió el probador y hay que arreglarlo", icon: "🚪", min: 150, max: 400 },
  ],
  bicis: [
    { event: "Se quemó el motor del compresor del taller", icon: "🛠️", min: 250, max: 700 },
    { event: "Se rompió el soporte para reparar bicicletas", icon: "🚲", min: 150, max: 400 },
  ],
  diseno: [
    { event: "Se dañó la tableta de dibujo", icon: "🎨", min: 300, max: 900 },
    { event: "Se dañó la computadora del estudio", icon: "💻", min: 600, max: 1500 },
  ],
};

export function makeEmergency(seed: number, venture?: string): EmergencyData {
  const random = rng(seed);
  const e = pick(random, venture ? (ventureEvents[venture] ?? ventureEvents.cafe) : events);
  const owner = venture ? ("negocio" as const) : ("persona" as const);
  const cost = between(random, e.min, e.max, 10);
  // Un negocio aparta más cada mes y maneja reservas más grandes que una persona.
  const business = owner === "negocio";
  const save = business ? between(random, 100, 300, 10) : between(random, 20, 60, 10);
  const covered = random() < 0.55;
  const room = business ? 600 : 200;
  const short = business ? 400 : 120;
  const fund = covered ? between(random, cost, cost + room, 10) : between(random, Math.max(10, cost - short), cost - 10, 10);
  if (covered) {
    const months = Math.ceil(cost / save);
    return {
      ...e,
      owner,
      cost,
      fund,
      save,
      ask: "months",
      answer: months,
      options: numericOptions(random, months, [months - 1, months - 2], [months + 1, months + 2, Math.ceil(fund / save)], 1),
    };
  }
  const gap = cost - fund;
  return {
    ...e,
    owner,
    cost,
    fund,
    save,
    ask: "gap",
    answer: gap,
    options: numericOptions(random, gap, [gap - 10, gap - 20, Math.round(gap / 2)], [cost, gap + save, gap + 10]),
  };
}

// ---------- Ordena el dinero ----------

const owned = [
  { name: "Efectivo en la billetera", min: 10, max: 60 },
  { name: "Saldo de la cuenta de ahorro", min: 100, max: 400 },
  { name: "Bicicleta que podrías vender", min: 80, max: 200 },
  { name: "Dinero que te debe un amigo", min: 20, max: 60 },
  { name: "Saldo en la billetera digital", min: 10, max: 80 },
];
const owed = [
  { name: "Saldo de la tarjeta de crédito", min: 50, max: 300 },
  { name: "Cuotas pendientes del teléfono", min: 40, max: 160 },
  { name: "Préstamo de un familiar", min: 50, max: 200 },
  { name: "Recibo de luz por pagar", min: 15, max: 40 },
  { name: "Lo que falta del televisor a cuotas", min: 80, max: 250 },
];

export function makeSort(seed: number): SortData {
  const random = rng(seed);
  const nOwned = 2 + Math.floor(random() * 2); // 2 o 3
  const items: SortItem[] = [
    ...sample(random, owned, nOwned).map((i) => ({ name: i.name, amount: between(random, i.min, i.max, 5), side: "tengo" as const })),
    ...sample(random, owed, 5 - nOwned).map((i) => ({ name: i.name, amount: between(random, i.min, i.max, 5), side: "debo" as const })),
  ];
  return { items: shuffle(random, items) };
}

export function netWorth(data: SortData) {
  const has = data.items.filter((i) => i.side === "tengo").reduce((s, i) => s + i.amount, 0);
  const owes = data.items.filter((i) => i.side === "debo").reduce((s, i) => s + i.amount, 0);
  return { has, owes, net: has - owes };
}

/** Con lo que tienes y lo que debes ya ordenado, ¿cuánto es tu patrimonio? */
export function makeWorth(seed: number): WorthData {
  const random = rng(seed);
  const data = makeSort(seed);
  const { has, owes, net } = netWorth(data);
  const pool = [-net, has, has + owes, net + 10, net - 10, net + 20].filter((v) => v !== net);
  const picked = sample(random, [...new Set(pool)], 2);
  return { ...data, answer: net, options: [net, ...picked].sort((a, b) => a - b) };
}

// ---------- Rondas ----------

/** Formato del reto de un día según el día de la semana (lunes = Ordena el dinero). */
export function formatFor(day: string): Format {
  const [y, m, d] = day.split("-").map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return weekPlan[weekday];
}

function quickCard(random: () => number, item: QuickQuestion, id = item.id): Card {
  return { kind: "quick", id, item, options: shuffle(random, [item.correct, ...item.wrong]) };
}

/** Del banco, los ítems hasta el módulo indicado; si no alcanzan, todos. */
function upTo<T extends { module: number }>(list: readonly T[], maxModule: number, need: number) {
  const open = list.filter((i) => i.module <= maxModule);
  return open.length >= need ? open : list;
}

const numeric: Record<string, (seed: number) => Card> = {
  offer: (seed) => ({ kind: "offer", id: "", data: makeOffer(seed) }),
  cart: (seed) => ({ kind: "cart", id: "", data: makeCart(seed) }),
  fee: (seed) => ({ kind: "fee", id: "", data: makeFee(seed) }),
  emergency: (seed) => ({ kind: "emergency", id: "", data: makeEmergency(seed) }),
  sort: (seed) => ({ kind: "sort", id: "", data: makeSort(seed) }),
  worth: (seed) => ({ kind: "worth", id: "", data: makeWorth(seed) }),
};

/**
 * Rehace una tarjeta a partir de su id para el repaso. Los formatos numéricos
 * traen cifras nuevas. En el primer repaso vuelve la misma tarjeta del banco;
 * desde el segundo, otra del mismo módulo, para comprobar que se entendió la
 * idea y no solo se memorizó la respuesta.
 */
export function cardFromId(id: string, salt: string, step = 0): Card | null {
  const random = rng(seedOf(id + salt));
  const prefix = id.split(":")[0];
  // Las tarjetas del evento semanal guardan el negocio en el id y vuelven como tarjetas del negocio.
  const venture = /:evento-[\d-]+~(\w+):/.exec(id)?.[1];
  if (venture) {
    const seed = seedOf(id + salt);
    if (prefix === "emergency") return { kind: "emergency", id, data: makeEmergency(seed, venture) };
    if (prefix === "fee") return { kind: "fee", id, data: makeBusinessFee(seed, venture) };
    if (prefix === "offer") return { kind: "offer", id, data: makeOffer(seed, ventureSupplies[venture] ?? ventureSupplies.cafe) };
  }
  if (prefix in numeric) return { ...numeric[prefix](seedOf(id + salt)), id };
  const sibling = <T extends { id: string; module: number }>(list: readonly T[], item: T) => {
    if (step < 1) return item;
    const others = list.filter((o) => o.module === item.module && o.id !== item.id);
    return others.length ? pick(random, others) : item;
  };
  const scam = scams.find((s) => s.id === id);
  if (scam) return { kind: "scam", id, item: sibling(scams, scam) };
  const myth = myths.find((m) => m.id === id);
  if (myth) return { kind: "myth", id, item: sibling(myths, myth) };
  const q = quick.find((m) => m.id === id);
  if (q) return quickCard(random, sibling(quick, q), id);
  // Preguntas de temporada: desde el segundo repaso vuelve otra del mismo mes.
  const month = /^temporada-(\d\d)-/.exec(id)?.[1];
  const list = month ? (seasonQuestions[Number(month)] ?? []) : [];
  const sq = list.find((m) => m.id === id);
  if (sq) {
    const others = list.filter((o) => o.id !== id);
    return quickCard(random, step >= 1 && others.length ? pick(random, others) : sq, id);
  }
  return null;
}

function numericCards(kind: string, key: string, n: number): Card[] {
  return Array.from({ length: n }, (_, i) => {
    const id = `${kind}:${key}:${i}`;
    return { ...numeric[kind](seedOf(id)), id };
  });
}

/** Ronda del reto del día. `maxModule` limita las preguntas del banco a lo ya visto. */
export function dailyRound(day: string, format = formatFor(day), maxModule = 24): Card[] {
  const random = rng(seedOf("reto:" + day + format));
  if (format === "scam")
    return sample(random, upTo(scams, maxModule, 5), 5).map((item) => ({ kind: "scam", id: item.id, item }));
  if (format === "myth")
    return sample(random, upTo(myths, maxModule, 5), 5).map((item) => ({ kind: "myth", id: item.id, item }));
  const quickOnes = (n: number) => sample(random, upTo(quick, maxModule, n), n).map((q) => quickCard(random, q));
  if (format === "cart") return [...numericCards("cart", day, 1), ...quickOnes(2)];
  if (format === "sort") return [...numericCards("sort", day, 2), ...numericCards("worth", day, 1)];
  if (format === "fee") {
    // Tres casos distintos de comisión escondida.
    const variants = sample(random, feeMakers.map((_, i) => i), 3);
    return variants.map((v, i) => {
      const id = `fee:${day}:${i}`;
      return { kind: "fee", id, data: makeFee(seedOf(id), v) };
    });
  }
  return numericCards(format, day, 3);
}

/** Cofre semanal: 10 tarjetas que mezclan los formatos. Cada intento trae otras. */
export function chestRound(week: string, attempt = 0, maxModule = 24): Card[] {
  const key = attempt ? `${week}#${attempt}` : week;
  const random = rng(seedOf("cofre:" + key));
  const cards: Card[] = [
    ...sample(random, upTo(quick, maxModule, 2), 2).map((q) => quickCard(random, q)),
    ...sample(random, upTo(myths, maxModule, 2), 2).map((item): Card => ({ kind: "myth", id: item.id, item })),
    ...sample(random, upTo(scams, maxModule, 1), 1).map((item): Card => ({ kind: "scam", id: item.id, item })),
    ...(["offer", "fee", "emergency", "cart", "sort"] as const).flatMap((k) => numericCards(k, `c${key}`, 1)),
  ];
  return shuffle(random, cards);
}
export const chestPass = 8;

/** Reto de temporada de la semana: 3 preguntas del tema del mes y una tarjeta del formato destacado.
 * Cada intento trae otra mezcla y otras cifras. */
export function seasonRound(day: string, week: string, maxModule = 24, attempt = 0): Card[] {
  const season = seasonOf(day);
  const random = rng(seedOf(`temporada:${week}${attempt ? `#${attempt}` : ""}`));
  const themed = sample(random, seasonQuestions[season.month] ?? [], 3).map((q) => quickCard(random, q));
  const f = season.featured;
  const featured: Card[] =
    f === "scam"
      ? sample(random, upTo(scams, maxModule, 1), 1).map((item) => ({ kind: "scam", id: item.id, item }))
      : f === "myth"
        ? sample(random, upTo(myths, maxModule, 1), 1).map((item) => ({ kind: "myth", id: item.id, item }))
        : numericCards(f, `temporada-${week}${attempt ? `-${attempt}` : ""}`, 1);
  return [...themed, ...featured];
}

export const eventPass = 2;
export const seasonPass = 2;

/** Evento semanal del emprendimiento: un imprevisto del negocio, una comisión y una oferta de proveedor.
 * El negocio va en el id para que la segunda oportunidad y el repaso sigan siendo del negocio. */
export function eventRound(week: string, venture: string, attempt = 0): Card[] {
  const id = (k: string) => `${k}:evento-${week}~${venture}:${attempt}`;
  return [
    { kind: "emergency", id: id("emergency"), data: makeEmergency(seedOf(id("emergency")), venture) },
    { kind: "fee", id: id("fee"), data: makeBusinessFee(seedOf(id("fee")), venture) },
    {
      kind: "offer",
      id: id("offer"),
      data: makeOffer(seedOf(id("offer")), ventureSupplies[venture] ?? ventureSupplies.cafe),
    },
  ];
}
