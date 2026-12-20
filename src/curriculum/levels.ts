import { catalog } from "./catalog.ts";
import type { Entry } from "./catalog.ts";

/**
 * Los niveles son una capa encima del catálogo: agrupan y ordenan los módulos del catálogo
 * sin cambiar sus números, rutas ni claves guardadas. Nada se bloquea: el nivel
 * solo recomienda por dónde seguir.
 */
export interface Practice {
  route: string;
  title: string;
  /** Clave de dominio del laboratorio, si tiene. */
  key?: string;
}
export interface Level {
  number: number;
  name: string;
  promise: string;
  /** Módulos en el orden del nivel, por id del catálogo. */
  modules: string[];
  /** Imprescindibles para dar el nivel por completado. */
  essential: string[];
  practice: Practice[];
}

export const levels: Level[] = [
  {
    number: 1,
    name: "Mi dinero hoy",
    promise: "Sé dónde está mi dinero, qué ya tiene dueño y cómo cuidarlo.",
    modules: ["saldos", "compromisos", "presupuesto-mensual", "pagos-seguros"],
    essential: ["saldos", "compromisos", "presupuesto-mensual", "pagos-seguros"],
    practice: [],
  },
  {
    number: 2,
    name: "Ahorro sin sustos",
    promise: "Ahorro para una meta, aguanto un imprevisto y entiendo qué le hace la inflación a mi dinero.",
    modules: ["ahorro", "imprevistos", "monedas", "disciplina", "plan-anual"],
    essential: ["ahorro", "imprevistos", "monedas"],
    practice: [{ route: "#laboratorio-devaluacion", title: "Laboratorio de devaluación", key: "rubicon:devaluacion:v1:mastered" }],
  },
  {
    number: 3,
    name: "Lo que cuesta el dinero",
    promise: "Entiendo el interés, lo que de verdad pago por una deuda o una comisión y lo que realmente tengo.",
    modules: ["tiempo-dinero", "deudas", "comisiones", "patrimonio"],
    essential: ["tiempo-dinero", "deudas", "comisiones"],
    practice: [{ route: "#practica-comisiones", title: "Practicar comisiones con repreguntas" }],
  },
  {
    number: 4,
    name: "Invertir con criterio",
    promise: "Sé qué compro cuando invierto, cómo se forma un precio y cómo leer una noticia económica.",
    modules: ["instrumentos", "bolsa", "renta", "fondos", "economia", "noticias"],
    essential: ["instrumentos", "fondos", "noticias"],
    practice: [
      { route: "#laboratorio-bancario", title: "Laboratorio bancario", key: "rubicon:banco:v1:mastered" },
      { route: "#laboratorio-tasas", title: "Laboratorio de tasas", key: "rubicon:tasas:v1:mastered" },
      { route: "#radar-carteras", title: "Radar de Carteras", key: "rubicon:radar:v1:mastered" },
      { route: "#practica-noticias", title: "Practicar noticias con repreguntas" },
      { route: "#el-pulso", title: "El Pulso · lectura diaria" },
    ],
  },
  {
    number: 5,
    name: "Decido con datos",
    promise: "Evalúo una oferta, una empresa y una cartera, reconozco mis sesgos y armo mi propio plan.",
    modules: ["decision", "empresa", "sesgos", "cartera", "proyecto-final"],
    essential: ["decision", "sesgos", "proyecto-final"],
    practice: [],
  },
];

const byId = new Map(catalog.map((e) => [e.id, e]));
export function entryOf(id: string): Entry {
  const entry = byId.get(id);
  if (!entry) throw new Error("Módulo desconocido: " + id);
  return entry;
}
export function levelOfModule(id: string): Level {
  return levels.find((l) => l.modules.includes(id)) ?? levels[0];
}
/** «Nivel 3 · 2 de 4»: la posición del módulo dentro de su nivel. */
export function placeLabel(id: string) {
  const level = levelOfModule(id);
  return `Nivel ${level.number} · ${level.modules.indexOf(id) + 1} de ${level.modules.length}`;
}

type Marks = ReadonlyMap<string, string>;
const mastered = (marks: Marks, id: string) => marks.get(entryOf(id).prefix + "mastered") === "1";

/** Módulos de un nivel que se pueden cursar en esta versión. */
export function openModules(level: Level, available: readonly Entry[]) {
  const open = new Set(available.map((e) => e.id));
  return level.modules.filter((id) => open.has(id));
}

/**
 * Un nivel está hecho cuando todos sus módulos cursables están logrados de verdad
 * (si un imprescindible aún no está publicado, no puede exigirse).
 */
export function levelDone(level: Level, marks: Marks, available: readonly Entry[]) {
  const open = openModules(level, available);
  return open.length > 0 && open.every((id) => mastered(marks, id));
}

/** Nivel más alto con todo lo cursable logrado (0 si ninguno). */
export function highestDone(marks: Marks, available: readonly Entry[]) {
  let top = 0;
  for (const level of levels) if (levelDone(level, marks, available)) top = level.number;
  return top;
}

/**
 * Dónde está la persona: el nivel del test o el siguiente al más alto logrado,
 * el que sea mayor; si ese nivel ya está logrado, el siguiente que no lo esté.
 */
export function currentLevel(marks: Marks, available: readonly Entry[], placed: number | null): Level {
  let n = Math.max(placed ?? 1, Math.min(levels.length, highestDone(marks, available) + 1));
  while (n < levels.length && levelDone(levels[n - 1], marks, available)) n++;
  return levels[n - 1];
}

/**
 * Siguiente módulo recomendado: el primero sin lograr del nivel actual (empezando
 * por el sugerido por el test); si el nivel está completo, lo pendiente de los
 * siguientes y después lo de niveles anteriores.
 */
type Placement = { level: number; start: string | null; manual?: boolean } | null;

export function routeLevel(marks: Marks, available: readonly Entry[], placed: Placement) {
  if (placed?.manual && placed.start && available.some(e => e.id === placed.start) && !mastered(marks, placed.start))
    return levelOfModule(placed.start);
  return currentLevel(marks, available, placed?.level ?? null);
}

export function recommended(
  marks: Marks,
  available: readonly Entry[],
  placed: Placement,
): Entry | null {
  const current = routeLevel(marks, available, placed);
  const open = new Set(available.map((e) => e.id));
  const pending = (id: string) => open.has(id) && !mastered(marks, id);
  if (placed?.start && levelOfModule(placed.start).number === current.number && pending(placed.start))
    return entryOf(placed.start);
  const order = [
    ...levels.slice(current.number - 1),
    ...levels.slice(0, current.number - 1),
  ].flatMap((l) => l.modules);
  const id = order.find(pending);
  return id ? entryOf(id) : null;
}

/** Números de módulo que el reto del día puede preguntar: hasta el nivel actual y uno más. */
export function allowedModules(levelNumber: number): Set<number> {
  return new Set(
    levels
      .filter((l) => l.number <= Math.min(levels.length, levelNumber + 1))
      .flatMap((l) => l.modules.map((id) => entryOf(id).number)),
  );
}
