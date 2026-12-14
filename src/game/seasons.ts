/**
 * Temporadas: un tema por mes, con un reto especial cada semana (3 preguntas del
 * tema y una tarjeta del formato destacado) y un logro del mes.
 *
 * Mismas reglas que bank.ts: español neutro, entidades ficticias, montos con {L:n}
 * o {USD:n}, nombres locales con {PAGO}, {SUPERVISOR}, {REGULADOR}, {BONO} y {COSTO}.
 * Las fechas comerciales se nombran de forma genérica («las ofertas de fin de
 * noviembre»), sin marcas.
 */
import type { Format } from "./daily.ts";
import type { QuickQuestion } from "./types.ts";

export interface Season {
  /** Mes (1-12). */
  month: number;
  name: string;
  icon: string;
  /** Una frase sobre de qué trata el mes. */
  pitch: string;
  /** Formato del reto del día que acompaña a la temporada. */
  featured: Format;
}

export const seasons: Season[] = [
  { month: 1, name: "Cuesta de enero", icon: "🧾", pitch: "Después de las fiestas, a reconstruir el presupuesto.", featured: "sort" },
  { month: 2, name: "Gastos hormiga", icon: "🐜", pitch: "Los gastos pequeños que, juntos, se comen el mes.", featured: "cart" },
  { month: 3, name: "Mes del consumidor", icon: "🛡️", pitch: "Tus derechos al comprar y cómo no caer en trampas.", featured: "scam" },
  { month: 4, name: "Colchón de emergencia", icon: "☂️", pitch: "Arma el fondo que te salva cuando algo se rompe.", featured: "emergency" },
  { month: 5, name: "Ofertas de mitad de año", icon: "🏷️", pitch: "Descuentos de temporada: cuáles ahorran y cuáles no.", featured: "cart" },
  { month: 6, name: "Deudas bajo control", icon: "💳", pitch: "Tarjetas, cuotas y préstamos sin que te ahoguen.", featured: "offer" },
  { month: 7, name: "Copa del dinero", icon: "⚽", pitch: "Un torneo de preguntas para medir lo que sabes.", featured: "myth" },
  { month: 8, name: "Regreso a clases", icon: "🎒", pitch: "Útiles, uniformes y cursos con un presupuesto claro.", featured: "cart" },
  { month: 9, name: "Detective de comisiones", icon: "🔎", pitch: "Los cobros que se esconden en la letra chica.", featured: "fee" },
  { month: 10, name: "Mes del ahorro", icon: "🐷", pitch: "Ahorrar primero, gastar después, y que el ahorro rinda.", featured: "sort" },
  { month: 11, name: "Viernes sin trampa", icon: "🛒", pitch: "Las ofertas de fin de noviembre: contado contra cuotas.", featured: "offer" },
  { month: 12, name: "Bono inteligente", icon: "🎁", pitch: "Reparte el pago extra de fin de año con cabeza.", featured: "cart" },
];

/** Preguntas de cada temporada, por mes. Ids «temporada-MM-n». */
export const seasonQuestions: Record<number, QuickQuestion[]> = {
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
  7: [],
  8: [],
  9: [],
  10: [],
  11: [],
  12: [],
};

export function seasonOf(day: string): Season {
  return seasons[Number(day.slice(5, 7)) - 1];
}
