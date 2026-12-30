/**
 * Reglas de la comunidad que comparten la app y el servidor: ligas semanales, apodos y
 * racha con amigos. No hay nombres reales ni texto libre: el apodo se arma con dos listas
 * cerradas, así nadie puede escribir su nombre, su colegio ni un insulto.
 */
import { addDays, weekOf } from "./engine.ts";

export const animals = [
  "Colibrí",
  "Jaguar",
  "Delfín",
  "Cóndor",
  "Tortuga",
  "Búho",
  "Capibara",
  "Guacamaya",
  "Oso",
  "Zorro",
  "Llama",
  "Pingüino",
  "Tucán",
  "Ardilla",
  "Ballena",
  "Lince",
  "Puma",
  "Abeja",
  "Castor",
  "Halcón",
] as const;

/** Rasgos que no cambian con el género del animal («Tortuga Valiente», «Jaguar Valiente»). */
export const traits = [
  "Constante",
  "Valiente",
  "Prudente",
  "Paciente",
  "Brillante",
  "Veloz",
  "Audaz",
  "Amable",
  "Alegre",
  "Capaz",
  "Sagaz",
  "Tenaz",
  "Leal",
  "Genial",
  "Puntual",
  "Hábil",
  "Ágil",
  "Firme",
] as const;

/** Apodo válido: «Animal Rasgo» con palabras de las dos listas. */
export function isNickname(nick: unknown): nick is string {
  if (typeof nick !== "string") return false;
  const parts = nick.split(" ");
  return (
    parts.length === 2 &&
    (animals as readonly string[]).includes(parts[0]) &&
    (traits as readonly string[]).includes(parts[1])
  );
}

/** Tres apodos distintos al azar para elegir. */
export function nicknameOptions(random: () => number = Math.random, count = 3) {
  const out = new Set<string>();
  while (out.size < count) {
    const a = animals[Math.floor(random() * animals.length)];
    const t = traits[Math.floor(random() * traits.length)];
    out.add(`${a} ${t}`);
  }
  return [...out];
}

/** Ligas de la semana, de la primera a la más alta. */
export const tiers = [
  { name: "Bronce", icon: "🥉" },
  { name: "Plata", icon: "🥈" },
  { name: "Oro", icon: "🥇" },
  { name: "Zafiro", icon: "💠" },
  { name: "Rubí", icon: "♦️" },
  { name: "Diamante", icon: "💎" },
] as const;

/** Tamaño máximo de un grupo de liga. */
export const groupSize = 15;
/** Cuántos suben como máximo al final de la semana (los primeros) y cuántos bajan (los últimos). */
export const promoteCount = 3;
export const demoteCount = 3;

/** Puestos que suben según cuántas personas sumaron XP: 1 de cada 3, hasta 3. Solo no sube nadie. */
export function promoteSlots(size: number) {
  return Math.min(promoteCount, Math.floor(size / 3));
}
/** Solo se baja de liga en grupos con al menos esta cantidad de personas con XP. */
export const demoteMinGroup = 10;
/** Tope de XP por día que acepta el servidor: más que eso no es una jornada real. */
export const maxDailyXp = 400;

export type Move = "up" | "down" | "stay";

/**
 * Qué pasa con quien terminó en `rank` (desde 1) en un grupo de `size` personas con XP.
 * Quien no sumó XP en la semana no aparece en el grupo y no se mueve.
 */
export function leagueMove(rank: number, size: number, tier: number): Move {
  if (rank <= promoteSlots(size) && tier < tiers.length - 1) return "up";
  if (size >= demoteMinGroup && rank > size - demoteCount && tier > 0) return "down";
  return "stay";
}

export function nextTier(tier: number, move: Move) {
  if (move === "up") return Math.min(tier + 1, tiers.length - 1);
  if (move === "down") return Math.max(tier - 1, 0);
  return tier;
}

/** Días de la semana (lunes a domingo) que contienen `day`. */
export function weekDays(day: string) {
  const start = weekOf(day);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  // Una fecha que existe: «2026-02-31» no pasa (Date.parse la acepta y la corre al 3 de marzo).
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Racha de alguien según sus días activos: días seguidos hasta hoy, o hasta ayer si hoy
 * todavía no jugó (la racha sigue viva hasta que termine el día).
 */
export function streakFrom(days: Iterable<string>, today: string) {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/**
 * Racha con un amigo: días seguidos en que los dos jugaron. Cuenta desde que son amigos,
 * y sigue viva hoy mientras ninguno haya roto la cadena ayer.
 */
export function friendStreak(mine: Iterable<string>, theirs: Iterable<string>, since: string, today: string) {
  const a = new Set(mine);
  const b = new Set([...theirs].filter((d) => a.has(d) && d >= since));
  return streakFrom(b, today);
}

/**
 * Código de amigo: «AMIGO-» y 8 letras o números fáciles de dictar (sin O, I, L, 0 ni 1).
 * Son casi un billón de combinaciones: no se puede dar con el código de alguien probando.
 */
export const friendAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const friendCodeLength = 8;
export const friendCodePattern = /^AMIGO-[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{8}$/;

export function normalizeFriendCode(raw: string) {
  const code = raw.trim().toUpperCase().replace(/[\s-]+/g, "").replace(/^AMIGO/, "");
  const full = "AMIGO-" + code;
  return friendCodePattern.test(full) ? full : null;
}

/** Hora del aviso diario «HH:MM» (24 h). */
export function isReminder(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
