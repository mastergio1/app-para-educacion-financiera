/** Catálogo de logros y su evaluación. */
import { catalog } from "../curriculum/catalog.ts";
import type { GameState } from "./engine.ts";
import { isSunday } from "./engine.ts";

export type Family = "Hábito" | "Dominio" | "Criterio" | "Explorador" | "Temporada";

export interface Achievement {
  id: string;
  family: Family;
  icon: string;
  title: string;
  /** Cómo se gana. */
  how: string;
  /** Frase que se muestra al ganarlo: humor + lo aprendido. */
  cheer: string;
  secret?: boolean;
  /** Todavía no se puede ganar en esta versión. */
  soon?: boolean;
  /** Mes (1-12) de la temporada. */
  month?: number;
}

export type Marks = ReadonlyMap<string, string>;

const masteredKeys = (numbers: number[]) =>
  catalog
    .filter((entry) => numbers.includes(entry.number))
    .map((entry) => entry.prefix + "mastered");
const pillarNumbers = (pillar: number) =>
  Array.from({ length: 6 }, (_, i) => pillar * 6 + i + 1);
export const pillarNames = ["Organiza", "Ahorra", "Aprende", "Practica"] as const;

/** Módulos dominados de un pilar (0-6); el pilar va de 0 (Organiza) a 3 (Practica). */
export function masteredInPillar(marks: Marks, pillar: number) {
  return masteredKeys(pillarNumbers(pillar)).filter((k) => marks.get(k) === "1")
    .length;
}
const has = (marks: Marks, key: string) => marks.get(key) === "1";

export const achievements: Achievement[] = [
  // Hábito
  { id: "primer-paso", family: "Hábito", icon: "👣", title: "Primer paso", how: "Completa tu primera actividad.", cheer: "Todo patrimonio empezó con un primer paso. El tuyo ya está dado." },
  { id: "tres-al-hilo", family: "Hábito", icon: "🔥", title: "Tres al hilo", how: "Llega a 3 días de racha.", cheer: "Tres días seguidos: ya no es casualidad, es intención." },
  { id: "semana-redonda", family: "Hábito", icon: "📅", title: "Semana redonda", how: "Llega a 7 días de racha.", cheer: "Con 7 días seguidos, volver mañana se vuelve mucho más probable." },
  { id: "mes-de-hierro", family: "Hábito", icon: "🏋️", title: "Mes de hierro", how: "Llega a 30 días de racha.", cheer: "Treinta días. El interés compuesto también funciona con los hábitos." },
  { id: "madrugador", family: "Hábito", icon: "🌅", title: "Madrugador", how: "Completa una actividad antes de las 7:00.", cheer: "Antes del café ya ordenaste tus finanzas. Respeto.", secret: true },
  { id: "escudo-puesto", family: "Hábito", icon: "🛡️", title: "Escudo puesto", how: "Un protector salva tu racha.", cheer: "Como un fondo de emergencia, pero para tu racha. Para eso estaba.", secret: true },
  { id: "primer-cofre", family: "Hábito", icon: "🗝️", title: "Cofre abierto", how: "Abre tu primer Cofre semanal.", cheer: "Ocho de diez mezclando todo lo de la semana. Eso es repasar en serio." },
  { id: "domingo-productivo", family: "Hábito", icon: "🧰", title: "Domingo productivo", how: "Abre el Cofre semanal 4 domingos.", cheer: "Cuatro domingos de repaso. Tu yo del lunes te lo agradece." },
  { id: "nunca-solo", family: "Hábito", icon: "🤝", title: "Nunca solo", how: "Mantén 14 días una racha con un amigo.", cheer: "Las finanzas también se entrenan en equipo.", soon: true },
  // Dominio
  { id: "primer-dominio", family: "Dominio", icon: "🎯", title: "Lo lograste", how: "Supera el caso de cualquier módulo.", cheer: "Decidiste, mostraste el dato y dijiste qué te haría cambiar. Eso es saber." },
  { id: "ordenado", family: "Dominio", icon: "🗂️", title: "Todo en su lugar", how: "Supera los 6 casos de Organiza.", cheer: "Sabes dónde está cada dólar y a qué está comprometido." },
  { id: "colchon-listo", family: "Dominio", icon: "🛏️", title: "Colchón listo", how: "Supera los 6 casos de Ahorra.", cheer: "Los imprevistos ya no te toman por sorpresa." },
  { id: "letra-chica", family: "Dominio", icon: "🔍", title: "Lector de letra pequeña", how: "Supera los 6 casos de Aprende.", cheer: "Sabes qué compras, cuánto cuesta y cómo podrías perder." },
  { id: "mano-firme", family: "Dominio", icon: "🧭", title: "Mano firme", how: "Supera los 6 casos de Practica.", cheer: "Decides con datos, no con corazonadas." },
  { id: "detective-comisiones", family: "Dominio", icon: "🕵️", title: "Detective de comisiones", how: "Descubre 5 costos escondidos en Duelo de ofertas o Caza la comisión.", cheer: "Ves el costo que otros no ven: la cuota, el cargo, la comisión." },
  { id: "calculadora-humana", family: "Dominio", icon: "🧮", title: "Calculadora humana", how: "Acierta 10 cálculos seguidos en los retos.", cheer: "Diez de diez. Tu calculadora mental está afinada." },
  { id: "ni-un-centavo", family: "Dominio", icon: "💱", title: "Ni un centavo perdido", how: "Supera un caso con dos monedas.", cheer: "Pensar en dos monedas es un superpoder en Latinoamérica." },
  { id: "sabio", family: "Dominio", icon: "🦉", title: "Sabio", how: "Rescata 20 errores en el repaso.", cheer: "Aprender de lo que fallaste vale más que acertar de entrada." },
  // Criterio
  { id: "no-cai", family: "Criterio", icon: "🚫", title: "No caí", how: "Clasifica bien todos los mensajes de una ronda de ¿Estafa o no?", cheer: "Ni el premio falso ni el banco falso. Tu dinero está a salvo.", secret: true },
  { id: "cazamitos", family: "Criterio", icon: "🧪", title: "Cazamitos", how: "Acierta 20 en ¿Mito o realidad?", cheer: "Veinte mitos desarmados. Ya no te venden humo." },
  { id: "sangre-fria", family: "Criterio", icon: "🧊", title: "Sangre fría", how: "Supera el reto del Radar de Carteras.", cheer: "Miraste la caída con números, no con pánico.", secret: true },
  { id: "antichisme", family: "Criterio", icon: "📰", title: "Antichisme", how: "Supera el módulo «Una noticia no es una orden de compra».", cheer: "Un titular no es una orden de compra. Ahora lo sabes." },
  { id: "abogado-del-diablo", family: "Criterio", icon: "😈", title: "Abogado del diablo", how: "Supera 5 casos: en cada uno dices qué cambiaría tu decisión.", cheer: "Saber qué te haría cambiar de opinión es criterio de verdad." },
  { id: "sin-fomo", family: "Criterio", icon: "⏳", title: "Sin FOMO", how: "Elige «esperar y comparar» ante 3 ofertas por tiempo limitado.", cheer: "La prisa es la mejor aliada del vendedor. No la tuya.", secret: true, soon: true },
  // Explorador
  { id: "laboratorista", family: "Explorador", icon: "⚗️", title: "Curioso de laboratorio", how: "Supera los tres retos del laboratorio bancario y de mercados.", cheer: "Liquidez, tasas y devaluación: ya los viste en acción." },
  { id: "emprendedor", family: "Explorador", icon: "🏪", title: "Emprendedor", how: "Desbloquea las 4 partes de tu emprendimiento.", cheer: "Caja, bóveda, oficina y expansión. Tu negocio está completo." },
  { id: "proyecto-final", family: "Explorador", icon: "🎓", title: "Proyecto final", how: "Supera el módulo 24.", cheer: "Del primer saldo a tu propio plan. Lo lograste." },
  { id: "cartera-viva", family: "Explorador", icon: "📈", title: "Cartera viva", how: "Mantén la cartera del Radar 4 semanas.", cheer: "Ver tu cartera semana a semana enseña paciencia.", soon: true },
  { id: "glosario-andante", family: "Explorador", icon: "📚", title: "Glosario andante", how: "Abre 25 términos del glosario.", cheer: "Ya hablas el idioma del dinero.", soon: true },
  { id: "profe-por-un-dia", family: "Explorador", icon: "🧑‍🏫", title: "Profe por un día", how: "Invita a un amigo que termine su primera lección.", cheer: "Enseñar es la mejor forma de aprender.", soon: true },
  // Temporadas
  { id: "temporada-01", family: "Temporada", icon: "🧾", title: "Cuesta de enero", how: "En enero, completa 5 retos del día y el reto de temporada.", cheer: "Enero no te ganó: presupuesto reconstruido.", month: 1 },
  { id: "temporada-02", family: "Temporada", icon: "🐜", title: "Cazador de hormigas", how: "En febrero, completa 5 retos del día y el reto de temporada.", cheer: "Los gastos pequeños ya no se esconden de ti.", month: 2 },
  { id: "temporada-03", family: "Temporada", icon: "🛡️", title: "Mes del consumidor", how: "En marzo, completa 5 retos del día y el reto de temporada.", cheer: "Consumidor informado, consumidor protegido.", month: 3 },
  { id: "temporada-04", family: "Temporada", icon: "☂️", title: "Colchón armado", how: "En abril, completa 5 retos del día y el reto de temporada.", cheer: "Cuando algo se rompa, tendrás con qué arreglarlo.", month: 4 },
  { id: "temporada-05", family: "Temporada", icon: "🏷️", title: "Ojo de oferta", how: "En mayo, completa 5 retos del día y el reto de temporada.", cheer: "Sabes distinguir un descuento de un precio inflado.", month: 5 },
  { id: "temporada-06", family: "Temporada", icon: "💳", title: "Deuda domada", how: "En junio, completa 5 retos del día y el reto de temporada.", cheer: "Tú mandas sobre la deuda, no al revés.", month: 6 },
  { id: "temporada-07", family: "Temporada", icon: "⚽", title: "Copa del dinero", how: "En julio, completa 5 retos del día y el reto de temporada.", cheer: "¡Golazo para tus finanzas!", month: 7 },
  { id: "temporada-08", family: "Temporada", icon: "🎒", title: "Útiles sin sustos", how: "En agosto, completa 5 retos del día y el reto de temporada.", cheer: "Tus estudios cupieron en el presupuesto.", month: 8 },
  { id: "temporada-09", family: "Temporada", icon: "🔎", title: "Lupa en mano", how: "En septiembre, completa 5 retos del día y el reto de temporada.", cheer: "Ningún cobro escondido pasa sin que lo veas.", month: 9 },
  { id: "temporada-10", family: "Temporada", icon: "🐷", title: "Ahorro primero", how: "En octubre, completa 5 retos del día y el reto de temporada.", cheer: "Primero te pagas a ti, después todo lo demás.", month: 10 },
  { id: "temporada-11", family: "Temporada", icon: "🛒", title: "Viernes sin trampa", how: "En noviembre, completa 5 retos del día y el reto de temporada.", cheer: "Las ofertas pasan; tu presupuesto queda.", month: 11 },
  { id: "temporada-12", family: "Temporada", icon: "🎁", title: "Pago extra con cabeza", how: "En diciembre, completa 5 retos del día y el reto de temporada.", cheer: "El dinero extra de fin de año repartido con cabeza: deudas, ahorro y gustos.", month: 12 },
];

export const achievementById = new Map(achievements.map((a) => [a.id, a]));

const twoCurrencyModules = [1, 8, 10, 24];

/** Logros que se cumplen con el estado y las marcas actuales. */
export function evaluate(state: GameState, today: string, marks: Marks): string[] {
  const c = state.counters;
  const total = c.lessons + c.masteries + c.labs + c.dailies + c.chests + c.reviewsRescued + c.practices;
  const pillars = [0, 1, 2, 3].map((p) => masteredInPillar(marks, p));
  const anyMastered = catalog.some((e) => has(marks, e.prefix + "mastered"));
  const month = Number(today.slice(5, 7));
  const thisMonth = state.monthly[today.slice(0, 7)] ?? 0;
  const conditions: Record<string, boolean> = {
    "primer-paso": total >= 1,
    "tres-al-hilo": state.bestStreak >= 3,
    "semana-redonda": state.bestStreak >= 7,
    "mes-de-hierro": state.bestStreak >= 30,
    madrugador: c.earlyActivities >= 1,
    "escudo-puesto": c.freezesUsed >= 1,
    "primer-cofre": c.chests >= 1,
    "domingo-productivo": state.chestSundays.filter(isSunday).length >= 4,
    "primer-dominio": anyMastered,
    ordenado: pillars[0] >= 6,
    "colchon-listo": pillars[1] >= 6,
    "letra-chica": pillars[2] >= 6,
    "mano-firme": pillars[3] >= 6,
    "detective-comisiones": c.offersRight + c.feesRight >= 5,
    "calculadora-humana": c.bestCalcStreak >= 10,
    "ni-un-centavo": masteredKeys(twoCurrencyModules).some((k) => has(marks, k)),
    sabio: c.reviewsRescued >= 20,
    "no-cai": c.perfectScamRounds >= 1,
    cazamitos: c.mythsRight >= 20,
    "sangre-fria": has(marks, "rubicon:radar:v1:mastered"),
    antichisme: has(marks, "rubicon:noticias:v1:mastered"),
    "abogado-del-diablo": catalog.filter((e) => has(marks, e.prefix + "mastered")).length >= 5,
    laboratorista: ["banco", "tasas", "devaluacion"].every((l) => has(marks, `rubicon:${l}:v1:mastered`)),
    emprendedor: pillars.every((n) => n >= 1),
    "proyecto-final": has(marks, "rubicon:proyecto-final:v1:mastered"),
  };
  const seasonPlayed = state.seasonDay?.slice(0, 7) === today.slice(0, 7);
  for (const a of achievements)
    if (a.month !== undefined) conditions[a.id] = a.month === month && thisMonth >= 5 && seasonPlayed;
  return achievements
    .filter((a) => !a.soon && conditions[a.id])
    .map((a) => a.id);
}

/** Avance hacia un logro que se gana por conteo: [actual, meta], o null si no aplica. */
export function progressOf(id: string, state: GameState, today: string, marks: Marks): [number, number] | null {
  const c = state.counters;
  const pillars = [0, 1, 2, 3].map((p) => masteredInPillar(marks, p));
  const mastered = catalog.filter((e) => has(marks, e.prefix + "mastered")).length;
  const table: Record<string, [number, number]> = {
    "tres-al-hilo": [state.bestStreak, 3],
    "semana-redonda": [state.bestStreak, 7],
    "mes-de-hierro": [state.bestStreak, 30],
    "domingo-productivo": [state.chestSundays.filter(isSunday).length, 4],
    ordenado: [pillars[0], 6],
    "colchon-listo": [pillars[1], 6],
    "letra-chica": [pillars[2], 6],
    "mano-firme": [pillars[3], 6],
    "detective-comisiones": [c.offersRight + c.feesRight, 5],
    "calculadora-humana": [c.bestCalcStreak, 10],
    sabio: [c.reviewsRescued, 20],
    cazamitos: [c.mythsRight, 20],
    "abogado-del-diablo": [mastered, 5],
    laboratorista: [["banco", "tasas", "devaluacion"].filter((l) => has(marks, `rubicon:${l}:v1:mastered`)).length, 3],
    emprendedor: [pillars.filter((n) => n >= 1).length, 4],
  };
  const season = achievementById.get(id);
  if (season?.month !== undefined)
    return season.month === Number(today.slice(5, 7))
      ? [Math.min(state.monthly[today.slice(0, 7)] ?? 0, 5) + (state.seasonDay?.slice(0, 7) === today.slice(0, 7) ? 1 : 0), 6]
      : null;
  const row = table[id];
  return row ? [Math.min(row[0], row[1]), row[1]] : null;
}
