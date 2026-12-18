import { addDays, daysBetween, type GameState } from "./engine.ts";
import { classResult } from "./classroom.ts";

/**
 * Métricas del piloto, calculadas en el propio dispositivo con lo que ya guarda el juego.
 * No salen del teléfono salvo que la persona las copie o descargue. El archivo exportado
 * no lleva fechas ni nombres: solo días contados desde el primer día de uso.
 */

/** Respuesta a «¿volvió?»: sí, no, o todavía es pronto para saberlo. */
export type Returned = boolean | null;

export interface PilotMetrics {
  /** Días desde el primer día con actividad (0 = hoy fue el primero); null si aún no hay actividad. */
  daysSinceStart: number | null;
  introDone: boolean;
  /** Volvió el día siguiente al primero. */
  d1: Returned;
  /** Volvió en la segunda semana (días 7 a 13). */
  d7: Returned;
  /** Volvió en el día 30 o la semana siguiente (días 30 a 36). */
  d30: Returned;
  activeDays: number;
  bestStreak: number;
  reached7: boolean;
  /** Preguntas contestadas por primera vez y cuántas se acertaron al primer intento. */
  asked: number;
  firstTry: number;
  /** Aciertos al primer intento, de 0 a 1; null con menos de 10 preguntas. */
  accuracy: number | null;
  band: "baja" | "en rango" | "alta" | null;
  freezesUsed: number;
  restUsed: number;
  /** Después del primer protector o descanso, seguía jugando una semana más tarde (días 7 a 13). */
  keptAfterSave: Returned;
  lessons: number;
  dailies: number;
  reviewsRescued: number;
}

/** Rango sano de aciertos al primer intento (propuesta, sección 7). */
export const accuracyRange = [0.6, 0.85] as const;
/** Con menos preguntas, el porcentaje dice poco. */
export const minAsked = 10;

function returnedIn(active: Set<string>, start: string, today: string, from: number, to: number): Returned {
  for (let d = from; d <= to; d++) if (active.has(addDays(start, d))) return true;
  // Si la ventana no ha terminado, todavía puede volver.
  return daysBetween(start, today) > to ? false : null;
}

export function pilotMetrics(state: GameState, today: string): PilotMetrics {
  const days = state.activeDays.filter((d) => d <= today).sort();
  const active = new Set(days);
  const start = days[0] ?? null;
  const c = state.counters;
  const accuracy = c.asked >= minAsked ? c.firstTry / c.asked : null;
  const saved = [...state.frozenDays, ...state.restDays].filter((d) => !active.has(d) && d <= today).sort()[0];
  // El protector se aplica al volver, así que «volvió» no basta: se mira si seguía una semana después.
  const keptAfterSave: Returned = saved ? returnedIn(active, saved, today, 7, 13) : null;
  return {
    daysSinceStart: start ? daysBetween(start, today) : null,
    introDone: state.introDone !== null,
    d1: start ? returnedIn(active, start, today, 1, 1) : null,
    d7: start ? returnedIn(active, start, today, 7, 13) : null,
    d30: start ? returnedIn(active, start, today, 30, 36) : null,
    activeDays: days.length,
    bestStreak: state.bestStreak,
    reached7: state.bestStreak >= 7,
    asked: c.asked,
    firstTry: c.firstTry,
    accuracy,
    band:
      accuracy === null
        ? null
        : accuracy < accuracyRange[0]
          ? "baja"
          : accuracy > accuracyRange[1]
            ? "alta"
            : "en rango",
    freezesUsed: c.freezesUsed,
    restUsed: c.restUsed,
    keptAfterSave,
    lessons: c.lessons,
    dailies: c.dailies,
    reviewsRescued: c.reviewsRescued,
  };
}

/** Columnas del CSV, en orden fijo para poder juntar filas de varios teléfonos en una hoja. */
export const csvColumns = [
  "formato",
  "codigo",
  "aula",
  "pais",
  "meta",
  "dias_desde_inicio",
  "primera_leccion",
  "volvio_d1",
  "volvio_d7",
  "volvio_d30",
  "dias_activos",
  "mejor_racha",
  "racha_7",
  "preguntas",
  "aciertos_primer_intento",
  "protectores_usados",
  "dias_descanso",
  "siguio_tras_protector",
  "lecciones",
  "retos_del_dia",
  "repasos_rescatados",
  "retos_de_clase",
  "reto_clase",
  "reto_clase_total",
  "ubicacion_nivel",
] as const;

/** Versión del formato exportado: súbela si cambian las columnas. */
export const exportFormat = 3;

const cell = (value: boolean | number | string | null) =>
  value === null ? "" : typeof value === "boolean" ? (value ? "1" : "0") : String(value);

/**
 * Una fila anónima: sin fechas, sin nombres, sin respuestas concretas.
 * placedLevel es el nivel donde quedó por el test de ubicación (o por saltar niveles),
 * que se guarda aparte del juego; vacío si nunca hizo el test.
 */
export function exportRow(state: GameState, today: string, placedLevel: number | null = null) {
  const m = pilotMetrics(state, today);
  const thisWeek = classResult(state, today);
  return {
    formato: exportFormat,
    codigo: state.pilotCode,
    aula: state.classroom?.code ?? null,
    pais: state.country,
    meta: state.goal,
    dias_desde_inicio: m.daysSinceStart,
    primera_leccion: m.introDone,
    volvio_d1: m.d1,
    volvio_d7: m.d7,
    volvio_d30: m.d30,
    dias_activos: m.activeDays,
    mejor_racha: m.bestStreak,
    racha_7: m.reached7,
    preguntas: m.asked,
    aciertos_primer_intento: m.firstTry,
    protectores_usados: m.freezesUsed,
    dias_descanso: m.restUsed,
    siguio_tras_protector: m.keptAfterSave,
    lecciones: m.lessons,
    retos_del_dia: m.dailies,
    repasos_rescatados: m.reviewsRescued,
    retos_de_clase: state.counters.classRounds,
    // Solo el reto de clase de esta semana: es el que el docente compara con el resto del grupo.
    reto_clase: thisWeek ? thisWeek.right : null,
    reto_clase_total: thisWeek ? thisWeek.total : null,
    ubicacion_nivel: placedLevel,
  } satisfies Record<(typeof csvColumns)[number], boolean | number | string | null>;
}

export function exportCsv(state: GameState, today: string, placedLevel: number | null = null) {
  const row = exportRow(state, today, placedLevel);
  return `${csvColumns.join(",")}\n${csvColumns.map((k) => cell(row[k])).join(",")}\n`;
}

/** Sin letras que se confunden (0/O, 1/I/L): se puede dictar en voz alta. */
const codeLetters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newPilotCode(random: () => number = Math.random) {
  let code = "R-";
  for (let i = 0; i < 4; i++) code += codeLetters[Math.floor(random() * codeLetters.length)];
  return code;
}
