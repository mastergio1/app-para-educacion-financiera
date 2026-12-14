/**
 * Reto del día, Cofre semanal y repaso: arma rondas cortas con los formatos
 * de la propuesta. Los formatos numéricos cambian las cifras en cada partida,
 * así nadie puede copiar la respuesta.
 */
import { myths, quick, scams } from "./bank.ts";
import type { MythItem, QuickQuestion, ScamItem } from "./types.ts";

export type Format = "scam" | "myth" | "offer" | "cart";

export const formats: Record<Format, { name: string; icon: string; pitch: string }> = {
  scam: { name: "¿Estafa o no?", icon: "🚨", pitch: "Clasifica los mensajes antes de que te vacíen la cuenta." },
  myth: { name: "¿Mito o realidad?", icon: "🧪", pitch: "Cinco frases que todos repiten. ¿Cuáles son ciertas?" },
  offer: { name: "Duelo de ofertas", icon: "⚔️", pitch: "Contado contra cuotas: descubre cuánto pagas de más." },
  cart: { name: "Carrito al límite", icon: "🛒", pitch: "Arma la compra de la semana sin pasarte del presupuesto." },
};

export interface OfferData {
  price: number;
  installments: number;
  payment: number;
  fee: number;
  /** true si el vendedor la anuncia «sin interés». */
  zeroInterest: boolean;
  extra: number;
  options: number[];
}
export interface CartItem {
  name: string;
  icon: string;
  price: number;
  essential: boolean;
  /** Texto de la oferta trampa, si la tiene. */
  deal?: string;
}
export interface CartData {
  budget: number;
  items: CartItem[];
}

export type Card =
  | { kind: "scam"; id: string; item: ScamItem }
  | { kind: "myth"; id: string; item: MythItem }
  | { kind: "quick"; id: string; item: QuickQuestion; options: string[] }
  | { kind: "offer"; id: string; data: OfferData }
  | { kind: "cart"; id: string; data: CartData };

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

// ---------- Duelo de ofertas ----------

export function makeOffer(seed: number): OfferData {
  const random = rng(seed);
  const price = 100 + 20 * Math.floor(random() * 21); // US$100–500
  const installments = pick(random, [3, 6, 12] as const);
  const surcharge = pick(random, [0, 0, 10, 15, 20, 25] as const);
  let fee = pick(random, [0, 5, 10, 15] as const) as number;
  if (surcharge === 0 && fee === 0) fee = 8;
  const payment = Math.ceil((price * (1 + surcharge / 100)) / installments);
  const extra = installments * payment + fee - price;
  const candidates = [
    installments * payment - price, // olvidó el cargo
    fee, // solo vio el cargo
    installments * payment + fee, // total, no lo que paga de más
    extra + payment, // una cuota de más
  ];
  const wrong: number[] = [];
  for (const c of candidates)
    if (c !== extra && c > 0 && !wrong.includes(c) && wrong.length < 2) wrong.push(c);
  while (wrong.length < 2) wrong.push(extra + 10 * (wrong.length + 1));
  return {
    price,
    installments,
    payment,
    fee,
    zeroInterest: surcharge === 0,
    extra,
    options: shuffle(random, [extra, ...wrong]),
  };
}

// ---------- Carrito al límite ----------

const essentials: Omit<CartItem, "essential">[] = [
  { name: "Arroz y granos", icon: "🍚", price: 6 },
  { name: "Frutas y verduras", icon: "🥦", price: 9 },
  { name: "Huevos", icon: "🥚", price: 4 },
  { name: "Pan", icon: "🍞", price: 3 },
  { name: "Leche", icon: "🥛", price: 5 },
  { name: "Pollo", icon: "🍗", price: 8 },
  { name: "Jabón y aseo", icon: "🧼", price: 5 },
];
const extras: Omit<CartItem, "essential">[] = [
  { name: "Galletas", icon: "🍪", price: 6, deal: "¡3×2! Llévate 3 paquetes" },
  { name: "Refresco grande", icon: "🥤", price: 3 },
  { name: "Helado", icon: "🍨", price: 6, deal: "2×1 solo hoy" },
  { name: "Papas fritas", icon: "🥔", price: 4 },
  { name: "Chocolate", icon: "🍫", price: 4 },
];

export function makeCart(seed: number): CartData {
  const random = rng(seed);
  const need = sample(random, essentials, 4).map((i) => ({ ...i, essential: true }));
  const want = sample(random, extras, 3).map((i) => ({ ...i, essential: false }));
  const base = need.reduce((s, i) => s + i.price, 0);
  const cheapestExtra = Math.min(...want.map((i) => i.price));
  // Alcanza para lo necesario y, a veces, para un solo gusto barato.
  const budget = base + Math.floor(random() * (cheapestExtra + 1));
  return { budget, items: shuffle(random, [...need, ...want]) };
}

export function gradeCart(data: CartData, chosen: ReadonlySet<string>) {
  const total = data.items
    .filter((i) => chosen.has(i.name))
    .reduce((s, i) => s + i.price, 0);
  const missing = data.items.filter((i) => i.essential && !chosen.has(i.name));
  return { total, missing, over: total - data.budget, passed: missing.length === 0 && total <= data.budget };
}

// ---------- Rondas ----------

const order: Format[] = ["scam", "myth", "offer", "cart"];

/** Formato del reto de un día: rota cada día. */
export function formatFor(day: string): Format {
  const [y, m, d] = day.split("-").map(Number);
  const n = Math.round(Date.UTC(y, m - 1, d) / 864e5);
  return order[((n % 4) + 4) % 4];
}

function quickCard(random: () => number, item: QuickQuestion): Card {
  return { kind: "quick", id: item.id, item, options: shuffle(random, [item.correct, ...item.wrong]) };
}

/** Rehace una tarjeta a partir de su id (para el repaso). Los formatos numéricos traen cifras nuevas. */
export function cardFromId(id: string, salt: string): Card | null {
  const random = rng(seedOf(id + salt));
  if (id.startsWith("offer:")) return { kind: "offer", id, data: makeOffer(seedOf(id + salt)) };
  if (id.startsWith("cart:")) return { kind: "cart", id, data: makeCart(seedOf(id + salt)) };
  const scam = scams.find((s) => s.id === id);
  if (scam) return { kind: "scam", id, item: scam };
  const myth = myths.find((m) => m.id === id);
  if (myth) return { kind: "myth", id, item: myth };
  const q = quick.find((m) => m.id === id);
  if (q) return quickCard(random, q);
  return null;
}

export function dailyRound(day: string, format = formatFor(day)): Card[] {
  const random = rng(seedOf("reto:" + day));
  if (format === "scam")
    return sample(random, scams, 4).map((item) => ({ kind: "scam", id: item.id, item }));
  if (format === "myth")
    return sample(random, myths, 5).map((item) => ({ kind: "myth", id: item.id, item }));
  if (format === "offer")
    return [0, 1, 2].map((i) => ({
      kind: "offer",
      id: `offer:${day}:${i}`,
      data: makeOffer(seedOf(`offer:${day}:${i}`)),
    }));
  return [
    { kind: "cart", id: `cart:${day}`, data: makeCart(seedOf(`cart:${day}`)) },
    ...sample(random, quick, 2).map((q) => quickCard(random, q)),
  ];
}

/** Cofre semanal: 10 tarjetas que mezclan todos los formatos. */
export function chestRound(week: string): Card[] {
  const random = rng(seedOf("cofre:" + week));
  const cards: Card[] = [
    ...sample(random, quick, 3).map((q) => quickCard(random, q)),
    ...sample(random, myths, 2).map((item): Card => ({ kind: "myth", id: item.id, item })),
    ...sample(random, scams, 2).map((item): Card => ({ kind: "scam", id: item.id, item })),
    ...[0, 1].map((i): Card => ({ kind: "offer", id: `offer:${week}:c${i}`, data: makeOffer(seedOf(`cofre:${week}:${i}`)) })),
    { kind: "cart", id: `cart:${week}:c`, data: makeCart(seedOf(`cofre:${week}:cart`)) },
  ];
  return shuffle(random, cards);
}
export const chestPass = 8;
