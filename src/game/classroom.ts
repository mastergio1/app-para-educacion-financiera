import { weekOf } from "./engine.ts";
import type { GameState } from "./engine.ts";
import { seedOf, weekPlan } from "./daily.ts";
import type { Format } from "./daily.ts";
import { accuracyRange } from "./metrics.ts";

/**
 * Modo aula sin servidor. La clase es solo un código que el docente crea en su teléfono y
 * comparte por enlace; cada estudiante lo guarda en el suyo. Con el código, todos juegan el
 * mismo reto de clase cada semana, y las filas del piloto se pueden filtrar por clase.
 */

export const classRoutes = { join: "#unirse", teacher: "#docente", round: "#reto-clase", pilot: "#yo/piloto" } as const;

/**
 * Cómo empieza la clase, lo elige el docente: todos juntos desde el Nivel 1, o cada
 * estudiante en su nivel tras el test de ubicación. Viaja en el enlace para unirse.
 */
export type ClassStart = "together" | "test";
export const classStarts: Record<ClassStart, { label: string; help: string; param: string }> = {
  together: {
    label: "Todos juntos desde el Nivel 1",
    help: "Siguen la ruta en orden, al ritmo de tus clases. No se les ofrece el test de ubicación.",
    param: "junta",
  },
  test: {
    label: "Cada quien en su nivel, con el test de ubicación",
    help: "Al unirse, cada estudiante hace el test y empieza donde le corresponde.",
    param: "test",
  },
};
const startOfParam = (raw: string | null): ClassStart | undefined =>
  raw === classStarts.together.param ? "together" : raw === classStarts.test.param ? "test" : undefined;
export const validStart = (raw: unknown): ClassStart | undefined =>
  raw === "together" || raw === "test" ? raw : undefined;

export interface ClassInfo {
  code: string;
  name: string;
  /** Sin dato (enlaces anteriores), la clase no indica cómo empezar. */
  start?: ClassStart;
}

/** Sin letras que se confunden (0/O, 1/I/L): se puede dictar o escribir en la pizarra. */
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const codePattern = /^AULA-[A-HJKMNP-Z2-9]{4}$/;
export const maxClassName = 40;

export function newClassCode(random: () => number = Math.random) {
  let code = "AULA-";
  for (let i = 0; i < 4; i++) code += letters[Math.floor(random() * letters.length)];
  return code;
}

/** Quita lo que rompería una celda del CSV o un enlace, y recorta el largo. */
export function cleanClassName(raw: string) {
  return raw
    .replace(/[,;\n\r\t"<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxClassName);
}

export function normalizeCode(raw: string) {
  const code = raw.trim().toUpperCase().replace(/\s+/g, "");
  const full = code.startsWith("AULA-") ? code : "AULA-" + code.replace(/^AULA/, "");
  return codePattern.test(full) ? full : null;
}

/** Enlace para unirse: lleva el código y el nombre; abrirlo no une a nadie sin confirmar. */
export function joinLink(base: string, info: ClassInfo) {
  const params = new URLSearchParams({ aula: info.code, clase: info.name });
  if (info.start) params.set("inicio", classStarts[info.start].param);
  return `${base}?${params}#unirse`;
}

export function parseJoin(search: string): ClassInfo | null {
  const params = new URLSearchParams(search);
  const code = normalizeCode(params.get("aula") ?? "");
  if (!code) return null;
  // Sin nombre, la pantalla muestra el código («Unirte a la clase AULA-7K3Q»).
  const start = startOfParam(params.get("inicio"));
  return { code, name: cleanClassName(params.get("clase") ?? ""), ...(start ? { start } : {}) };
}

/** Cómo empieza la clase a la que se unió este teléfono (nunca la propia del docente). */
export function classStart(state: GameState): ClassStart | null {
  if (!state.classroom || isOwnClass(state)) return null;
  return validStart(state.classroom.start) ?? null;
}

/** El reto de clase cambia cada semana, pero es igual para toda la clase. */
export function classRoundKey(code: string, week: string) {
  return `aula:${code}:${week}`;
}

export function classFormat(code: string, week: string): Format {
  return weekPlan[seedOf(classRoundKey(code, week)) % weekPlan.length];
}

/**
 * Resultado del reto de la clase actual en la semana del día dado. Se guarda con el código:
 * al cambiar de clase, el reto de la nueva vuelve a estar pendiente, y salir y volver a entrar
 * no da un nuevo primer intento.
 */
export function classResult(state: GameState, day: string) {
  const r = state.classWeek;
  return r && state.classroom && r.code === state.classroom.code && r.week === weekOf(day) ? r : null;
}

/** El docente que abre su propia clase solo la prueba: su intento nunca cuenta para el grupo. */
export function isOwnClass(state: GameState) {
  return Boolean(state.teacher && state.classroom && state.teacher.code === state.classroom.code);
}

// ---------- Resumen del grupo (en la app y en scripts/piloto-resumen.mjs) ----------

export type Row = Record<string, string>;

/**
 * Lee filas exportadas: un archivo, varios pegados uno tras otro o una hoja con muchas filas.
 * Las cabeceras repetidas se ignoran y cada fila se lee con la cabecera que tenga encima.
 */
export function parseRows(text: string): Row[] {
  let header: string[] | null = null;
  const rows: Row[] = [];
  for (const raw of text.split(/\r?\n/)) {
    // Ningún campo lleva comillas: las que pone una hoja de cálculo al guardar se quitan.
    // Lo que va antes de la fila (la fecha y el nombre de un mensaje de WhatsApp, por ejemplo) se ignora.
    const line = raw.replace(/["\ufeff]/g, "");
    const start = line.search(/formato[,;\t]codigo/i);
    if (start >= 0) {
      header = line.slice(start).split(/[,;\t]/).map((c) => c.trim().toLowerCase());
      continue;
    }
    const data = /\d+[,;\t](R-[A-Z0-9]{4})?[,;\t].*$/.exec(line);
    if (!header || !data) continue;
    const cells = data[0].split(/[,;\t]/).map((c) => c.trim());
    const h = header;
    rows.push(Object.fromEntries(h.map((k, i) => [k, cells[i] ?? ""])));
  }
  return rows;
}

/** La misma persona puede enviar su fila dos veces: se queda la más reciente (por su código). */
export function latestRows(rows: Row[]): Row[] {
  const byCode = new Map<string, Row>();
  const anonymous: Row[] = [];
  for (const row of rows) {
    if (!row.codigo) {
      anonymous.push(row);
      continue;
    }
    const before = byCode.get(row.codigo);
    if (!before || Number(row.dias_desde_inicio || 0) >= Number(before.dias_desde_inicio || 0)) byCode.set(row.codigo, row);
  }
  return [...byCode.values(), ...anonymous];
}

export interface Metric {
  label: string;
  /** Proporción de 0 a 1, o null si nadie se puede medir todavía. */
  value: number | null;
  /** Personas que ya se pueden medir (o preguntas, en los aciertos). */
  base: number;
  baseLabel: string;
  goal: string;
  /** Si el resultado cumple la meta del grupo; null cuando la meta es medir la línea base. */
  met: boolean | null;
}

export interface Summary {
  people: number;
  /** Filas de otras clases que se dejaron fuera. */
  otherClasses: number;
  metrics: Metric[];
  countries: [string, number][];
  /** Personas por nivel de ubicación (1 a 5); 0 cuenta a quienes no hicieron el test. Vacío si nadie lo hizo. */
  placement: [number, number][];
  /** Reto de clase de esta semana: cuántas personas lo jugaron y aciertos promedio. */
  classChallenge: { played: number; right: number; total: number } | null;
}

function share(rows: Row[], key: string, filter: (r: Row) => boolean = () => true) {
  const known = rows.filter(filter).filter((r) => r[key] === "0" || r[key] === "1");
  const yes = known.filter((r) => r[key] === "1").length;
  return { value: known.length ? yes / known.length : null, base: known.length };
}

const people = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;

export function summarize(all: Row[], classCode: string | null = null): Summary {
  const latest = latestRows(all);
  const rows = classCode ? latest.filter((r) => r.aula === classCode) : latest;
  const metric = (label: string, s: { value: number | null; base: number }, goal: string, target?: (v: number) => boolean): Metric => ({
    label,
    ...s,
    baseLabel: people(s.base),
    goal,
    met: s.value === null || !target ? null : target(s.value),
  });
  const asked = rows.reduce((t, r) => t + Number(r.preguntas || 0), 0);
  const right = rows.reduce((t, r) => t + Number(r.aciertos_primer_intento || 0), 0);
  const accuracy = asked ? right / asked : null;
  const played = rows.filter((r) => r.reto_clase && Number(r.reto_clase_total) > 0);
  const countries = new Map<string, number>();
  for (const r of rows) countries.set(r.pais || "—", (countries.get(r.pais || "—") ?? 0) + 1);
  // Las filas antiguas no traen la columna: cuentan como sin test.
  const placed = new Map<number, number>();
  for (const r of rows) {
    const n = Number(r.ubicacion_nivel);
    const level = Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
    placed.set(level, (placed.get(level) ?? 0) + 1);
  }
  const anyPlaced = [...placed.keys()].some((k) => k > 0);
  return {
    people: rows.length,
    otherClasses: latest.length - rows.length,
    metrics: [
      metric("Terminan la primera lección", share(rows, "primera_leccion"), "80 % o más", (v) => v >= 0.8),
      metric("Vuelven al día siguiente (D1)", share(rows, "volvio_d1"), "Línea base"),
      metric("Vuelven la segunda semana (D7)", share(rows, "volvio_d7"), "Línea base"),
      metric("Vuelven al mes (D30)", share(rows, "volvio_d30"), "Línea base"),
      metric(
        "Llegan a 7 días de racha (de quienes terminan la 1.ª lección)",
        share(rows, "racha_7", (r) => r.primera_leccion === "1"),
        "25 % o más",
        (v) => v >= 0.25,
      ),
      metric("Siguen una semana después de un protector o descanso", share(rows, "siguio_tras_protector"), "Más de 50 %", (v) => v > 0.5),
      {
        label: "Aciertan al primer intento",
        value: accuracy,
        base: asked,
        baseLabel: `${asked} ${asked === 1 ? "pregunta" : "preguntas"}`,
        goal: "Entre 60 % y 85 %",
        met: accuracy === null ? null : accuracy >= accuracyRange[0] && accuracy <= accuracyRange[1],
      },
    ],
    countries: [...countries.entries()].sort((a, b) => b[1] - a[1]),
    placement: anyPlaced ? [...placed.entries()].sort((a, b) => (a[0] || 9) - (b[0] || 9)) : [],
    classChallenge: played.length
      ? {
          played: played.length,
          right: played.reduce((t, r) => t + Number(r.reto_clase), 0),
          total: played.reduce((t, r) => t + Number(r.reto_clase_total || 0), 0),
        }
      : null,
  };
}

/** «Nivel 1: 3 · Nivel 2: 1 · sin test: 4». */
export function placementText(summary: Pick<Summary, "placement">) {
  return summary.placement.map(([level, n]) => `${level ? `Nivel ${level}` : "sin test"}: ${n}`).join(" · ");
}

export const percentText = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)} %`);
