/**
 * Motor de juego de Rubicon: racha flexible, puntos (XP), niveles, meta diaria
 * y logros. Es puro: recibe el estado y la fecha y devuelve el estado nuevo.
 * La interfaz lo guarda en el dispositivo (ver useGame.ts).
 */

export const gameKey = "rubicon:juego:v1";

export type ActivityKind =
  | "lesson"
  | "mastered"
  | "diagnostic"
  | "lab"
  | "daily"
  | "practice"
  | "review"
  | "chest"
  | "event"
  | "season";

/** Puntos por actividad. Nunca dependen de la velocidad. */
export const xpFor: Record<ActivityKind, number> = {
  lesson: 10,
  mastered: 30,
  diagnostic: 5,
  lab: 30,
  daily: 5,
  practice: 0,
  review: 5,
  chest: 50,
  event: 20,
  season: 15,
};
export const perfectBonus = 5;
/** En el reto del día y la práctica, cada acierto suma esto además de la base. */
export const xpPerCorrect = 2;

export const levels = [
  { name: "Curioso", xp: 0 },
  { name: "Ordenado", xp: 60 },
  { name: "Ahorrador", xp: 160 },
  { name: "Previsor", xp: 320 },
  { name: "Analista", xp: 540 },
  { name: "Estratega", xp: 840 },
  { name: "Inversor informado", xp: 1240 },
  { name: "Mentor", xp: 1760 },
] as const;

export const goals = [
  { value: 1, name: "Relajado", detail: "1 actividad al día" },
  { value: 2, name: "Normal", detail: "2 actividades al día" },
  { value: 3, name: "Intenso", detail: "3 actividades al día" },
] as const;
export type Goal = 1 | 2 | 3;

export const maxFreezes = 2;
export const restDaysPerYear = 7;
export const streakMilestones = [3, 7, 14, 30, 50, 100, 365];

export interface Counters {
  lessons: number;
  masteries: number;
  labs: number;
  dailies: number;
  perfectDailies: number;
  scamsCaught: number;
  scamRounds: number;
  perfectScamRounds: number;
  mythsRight: number;
  offersRight: number;
  cartsRight: number;
  feesRight: number;
  emergenciesRight: number;
  sortsRight: number;
  practices: number;
  eventsDone: number;
  seasonRounds: number;
  reviewsRescued: number;
  chests: number;
  calcStreak: number;
  bestCalcStreak: number;
  earlyActivities: number;
  freezesUsed: number;
  restUsed: number;
  /** Preguntas contestadas por primera vez (sin contar la segunda oportunidad), para el piloto. */
  asked: number;
  /** De esas, las acertadas al primer intento. */
  firstTry: number;
  /** Retos de clase jugados (modo aula). */
  classRounds: number;
}

export interface ReviewCard {
  id: string;
  due: string;
  /** 0: vuelve al día siguiente; 1: a los 3 días; 2: a los 7 días. */
  step: number;
}
/** Puntos extra del cofre cuando los protectores ya están llenos. */
export const chestFullBonus = 20;
export const reviewIntervals = [1, 3, 7, 14, 30];

export interface GameState {
  version: 1;
  xp: number;
  goal: Goal;
  /** Días (AAAA-MM-DD) con al menos una actividad completa. */
  activeDays: string[];
  /** Días cubiertos por un protector de racha. */
  frozenDays: string[];
  /** Días en modo descanso. */
  restDays: string[];
  /** Actividades completadas por día (solo se conservan los últimos 60 días). */
  perDay: Record<string, number>;
  /** XP ganada cada día (últimos 60 días): la usa la liga de la comunidad. */
  xpDay: Record<string, number>;
  freezes: number;
  bestStreak: number;
  /** Hitos de racha ya celebrados (para no repetirlos en la misma racha). */
  celebrated: number[];
  /** Logro → fecha en que se ganó. */
  achievements: Record<string, string>;
  /** Logros ganados que el usuario todavía no ha visto en «Yo». */
  unseen: string[];
  counters: Counters;
  /** Semana (AAAA-MM-DD del lunes) en que se abrió el último cofre. */
  chestWeek: string | null;
  /** Domingos con cofre abierto, para «Domingo productivo». */
  chestSundays: string[];
  /** Retos del día por mes (AAAA-MM), para las temporadas. */
  monthly: Record<string, number>;
  /** Fecha del último reto del día completado. */
  dailyDone: string | null;
  /** Tarjetas falladas que vuelven en el repaso (1, 3 y 7 días). */
  review: ReviewCard[];
  /** Último día activo de una racha cuya pérdida ya se avisó. */
  lostAfter: string | null;
  /** Hora del recordatorio diario (HH:MM) si el usuario lo creó. */
  reminder: string | null;
  /** Paquete de país elegido. */
  country: string;
  /** Tipo de emprendimiento del metajuego. */
  venture: string;
  /** Ya eligió meta y país en la bienvenida. */
  onboarded: boolean;
  /** Qué se hizo cada día, para las misiones del día (últimos 14 días). */
  dayStats: Record<string, DayStats>;
  /** Último día con las 3 misiones completas. */
  questsDone: string | null;
  /** Semana (lunes) del último evento del emprendimiento resuelto. */
  eventWeek: string | null;
  /** Último día en que se jugó el reto de temporada (uno por semana). */
  seasonDay: string | null;
  /** Día en que terminó la primera lección («¿Dónde está mi dinero?»). */
  introDone: string | null;
  /** Días en que se respondió «Ahora no» a la invitación a instalar (se ofrece 2 veces como máximo). */
  installNo: string[];
  /** Código anónimo al azar para el piloto: evita contar dos veces la misma fila exportada. */
  pilotCode: string | null;
  /** Clase a la que se unió (modo aula): código y nombre que puso el docente. */
  classroom: { code: string; name: string; joined: string; start?: "together" | "test" } | null;
  /** Clase que este teléfono creó como docente, con cómo empieza (todos juntos o por test). */
  teacher: { code: string; name: string; start?: "together" | "test" } | null;
  /** Primer intento del reto de clase de la semana (lunes): es el que cuenta para el grupo. */
  classWeek: { code: string; week: string; right: number; total: number } | null;
}

/** Lo hecho en un día: actividades por tipo y aciertos. */
export interface DayStats {
  kinds: Partial<Record<ActivityKind, number>>;
  correct: number;
  /** Rondas sin errores. */
  perfect: number;
}

export function emptyCounters(): Counters {
  return {
    lessons: 0,
    masteries: 0,
    labs: 0,
    dailies: 0,
    perfectDailies: 0,
    scamsCaught: 0,
    scamRounds: 0,
    perfectScamRounds: 0,
    mythsRight: 0,
    offersRight: 0,
    cartsRight: 0,
    feesRight: 0,
    emergenciesRight: 0,
    sortsRight: 0,
    practices: 0,
    eventsDone: 0,
    seasonRounds: 0,
    reviewsRescued: 0,
    chests: 0,
    calcStreak: 0,
    bestCalcStreak: 0,
    earlyActivities: 0,
    freezesUsed: 0,
    restUsed: 0,
    asked: 0,
    firstTry: 0,
    classRounds: 0,
  };
}

export function newGame(): GameState {
  return {
    version: 1,
    xp: 0,
    goal: 2,
    activeDays: [],
    frozenDays: [],
    restDays: [],
    perDay: {},
    xpDay: {},
    // Empieza con uno: el segundo se gana con la racha o abriendo el cofre.
    freezes: 1,
    bestStreak: 0,
    celebrated: [],
    achievements: {},
    unseen: [],
    counters: emptyCounters(),
    chestWeek: null,
    chestSundays: [],
    monthly: {},
    review: [],
    lostAfter: null,
    reminder: null,
    dailyDone: null,
    country: "neutro",
    venture: "cafe",
    onboarded: false,
    dayStats: {},
    questsDone: null,
    eventWeek: null,
    seasonDay: null,
    introDone: null,
    installNo: [],
    pilotCode: null,
    classroom: null,
    teacher: null,
    classWeek: null,
  };
}

const plain = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const dayLike = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const count = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const days = (v: unknown) => (Array.isArray(v) ? v.filter(dayLike) : []);
const numbers = (v: unknown) =>
  Object.fromEntries(Object.entries(plain(v) ? v : {}).filter(([, n]) => count(n))) as Record<string, number>;
const dayOrNull = (v: unknown) => (dayLike(v) ? v : null);
const textOrNull = (v: unknown) => (typeof v === "string" ? v : null);

/**
 * Lee el estado guardado campo por campo: un campo dañado (null, otro tipo, fechas basura) vuelve
 * a su valor inicial y el resto se conserva. Así un guardado a medias nunca deja la app en blanco.
 */
export function parseGame(raw: string | null): GameState {
  const base = newGame();
  if (!raw) return base;
  let v: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!plain(parsed)) return base;
    v = parsed;
  } catch {
    return base;
  }
  // Una versión que esta app no conoce (más nueva) no se interpreta: ver storedFromNewerVersion.
  if (Number(v.version) !== 1) return base;
  const counters = plain(v.counters) ? v.counters : {};
  const room = (r: unknown) => (plain(r) && typeof r.code === "string" && typeof r.name === "string" ? r : null);
  const week = v.classWeek;
  return {
    ...base,
    xp: count(v.xp) ? v.xp : 0,
    goal: v.goal === 1 || v.goal === 2 || v.goal === 3 ? v.goal : base.goal,
    activeDays: days(v.activeDays),
    frozenDays: days(v.frozenDays),
    restDays: days(v.restDays),
    perDay: numbers(v.perDay),
    xpDay: numbers(v.xpDay),
    freezes: count(v.freezes) ? Math.min(v.freezes, 2) : base.freezes,
    bestStreak: count(v.bestStreak) ? v.bestStreak : 0,
    celebrated: Array.isArray(v.celebrated) ? v.celebrated.filter(count) : [],
    achievements: Object.fromEntries(
      Object.entries(plain(v.achievements) ? v.achievements : {}).filter(([, d]) => dayLike(d)),
    ) as Record<string, string>,
    unseen: Array.isArray(v.unseen) ? v.unseen.filter((x): x is string => typeof x === "string") : [],
    counters: {
      ...base.counters,
      ...(Object.fromEntries(
        Object.entries(counters).filter(([k, n]) => k in base.counters && count(n)),
      ) as Partial<Counters>),
    },
    chestWeek: dayOrNull(v.chestWeek),
    chestSundays: days(v.chestSundays),
    monthly: numbers(v.monthly),
    dailyDone: dayOrNull(v.dailyDone),
    review: Array.isArray(v.review)
      ? v.review.filter(
          (c): c is ReviewCard => plain(c) && typeof c.id === "string" && dayLike(c.due) && count(c.step),
        )
      : [],
    lostAfter: dayOrNull(v.lostAfter),
    reminder: typeof v.reminder === "string" && /^\d{2}:\d{2}$/.test(v.reminder) ? v.reminder : null,
    country: typeof v.country === "string" ? v.country : base.country,
    venture: typeof v.venture === "string" ? v.venture : base.venture,
    onboarded: v.onboarded === true,
    dayStats: Object.fromEntries(
      Object.entries(plain(v.dayStats) ? v.dayStats : {}).flatMap(([d, st]) =>
        dayLike(d) && plain(st)
          ? [[d, { kinds: numbers(st.kinds), correct: count(st.correct) ? st.correct : 0, perfect: count(st.perfect) ? st.perfect : 0 }]]
          : [],
      ),
    ) as Record<string, DayStats>,
    questsDone: dayOrNull(v.questsDone),
    eventWeek: dayOrNull(v.eventWeek),
    seasonDay: dayOrNull(v.seasonDay),
    introDone: dayOrNull(v.introDone),
    installNo: days(v.installNo),
    pilotCode: textOrNull(v.pilotCode),
    classroom: room(v.classroom) && dayLike((v.classroom as Record<string, unknown>).joined)
      ? (v.classroom as GameState["classroom"])
      : null,
    teacher: room(v.teacher) as GameState["teacher"],
    classWeek:
      plain(week) && typeof week.code === "string" && dayLike(week.week) && count(week.right) && count(week.total)
        ? (week as GameState["classWeek"])
        : null,
  };
}

/** El dato guardado es de una versión más nueva de la app (una pestaña vieja no debe pisarlo). */
export function storedFromNewerVersion(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const v: unknown = JSON.parse(raw);
    return plain(v) && Number(v.version) > 1;
  } catch {
    return false;
  }
}

// ---------- Fechas (en la zona horaria del dispositivo) ----------

export function dayOf(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function parseDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return dayOf(date);
}
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 864e5);
}
/** Lunes de la semana del día dado. */
export function weekOf(day: string): string {
  const date = parseDay(day);
  const offset = (date.getDay() + 6) % 7;
  return addDays(day, -offset);
}
export function isSunday(day: string) {
  return parseDay(day).getDay() === 0;
}

// ---------- Racha ----------

function covered(state: GameState) {
  return new Set([...state.activeDays, ...state.frozenDays, ...state.restDays]);
}

/**
 * Racha actual: días con actividad en una cadena sin cortes. Los días con
 * protector o en descanso mantienen la cadena pero no suman.
 * Si hoy todavía no hay actividad, la racha de ayer sigue viva.
 */
export function currentStreak(state: GameState, today: string): number {
  const cover = covered(state);
  const active = new Set(state.activeDays);
  let day = cover.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (cover.has(day)) {
    if (active.has(day)) count++;
    day = addDays(day, -1);
  }
  return count;
}

export function activeToday(state: GameState, today: string) {
  return state.activeDays.includes(today);
}

/**
 * Antes de registrar algo (o al abrir la app), cubre con protectores los días
 * perdidos desde la última actividad hasta ayer, si alcanzan. Si faltan más
 * días que protectores, la racha se corta y los protectores se conservan.
 */
export function syncDay(state: GameState, today: string): {
  state: GameState;
  usedFreezes: number;
  lostStreak: number;
} {
  if (activeToday(state, today))
    return { state, usedFreezes: 0, lostStreak: 0 };
  const cover = covered(state);
  const last = [...cover].filter((d) => d < today).sort().at(-1);
  if (!last) return { state, usedFreezes: 0, lostStreak: 0 };
  const gap = daysBetween(last, today) - 1;
  if (gap <= 0) return { state, usedFreezes: 0, lostStreak: 0 };
  const before = currentStreak(state, addDays(last, 1));
  if (before === 0) return { state, usedFreezes: 0, lostStreak: 0 };
  if (gap <= state.freezes) {
    const frozen = Array.from({ length: gap }, (_, i) => addDays(last, i + 1));
    return {
      state: {
        ...state,
        freezes: state.freezes - gap,
        frozenDays: [...state.frozenDays, ...frozen],
        counters: {
          ...state.counters,
          freezesUsed: state.counters.freezesUsed + gap,
        },
      },
      usedFreezes: gap,
      lostStreak: 0,
    };
  }
  // La racha se perdió: se avisa una sola vez y se reinician las celebraciones.
  if (state.lostAfter === last) return { state, usedFreezes: 0, lostStreak: 0 };
  // Perder una racha de un solo día no merece aviso.
  if (before < 2)
    return { state: { ...state, celebrated: [], lostAfter: last }, usedFreezes: 0, lostStreak: 0 };
  return {
    state: { ...state, celebrated: [], lostAfter: last },
    usedFreezes: 0,
    lostStreak: before,
  };
}

/** Días de descanso usados en el año del día dado. */
export function restUsedIn(state: GameState, today: string) {
  const year = today.slice(0, 4);
  return state.restDays.filter((d) => d.startsWith(year)).length;
}

/** Activa el modo descanso desde hoy por `days` días (si quedan en el año). */
export function startRest(state: GameState, today: string, days: number) {
  const available = restDaysPerYear - restUsedIn(state, today);
  const n = Math.max(0, Math.min(days, available));
  const existing = new Set(state.restDays);
  const added: string[] = [];
  // Si hoy ya jugaste, el descanso empieza mañana: «Descansar 3 días» cubre 3 días sin jugar.
  let day = state.activeDays.includes(today) ? addDays(today, 1) : today;
  for (let guard = 0; added.length < n && guard < 60; guard++, day = addDays(day, 1)) {
    if (!existing.has(day)) added.push(day);
  }
  return {
    ...state,
    restDays: [...state.restDays, ...added].sort(),
    counters: { ...state.counters, restUsed: state.counters.restUsed + added.length },
  };
}

export function stopRest(state: GameState, today: string) {
  return {
    ...state,
    restDays: state.restDays.filter((d) => d < today),
  };
}

export function resting(state: GameState, today: string) {
  return state.restDays.includes(today) && !activeToday(state, today);
}

// ---------- Niveles ----------

export function levelOf(xp: number) {
  let index = 0;
  for (let i = 0; i < levels.length; i++) if (xp >= levels[i].xp) index = i;
  const current = levels[index];
  const next = levels[index + 1];
  return {
    index,
    number: index + 1,
    name: current.name,
    next: next?.name ?? null,
    progress: next ? (xp - current.xp) / (next.xp - current.xp) : 1,
    toNext: next ? next.xp - xp : 0,
  };
}

// ---------- Registro de actividad ----------

export interface ActivityDetail {
  /** Pilar al que pertenece (para el metajuego y los logros de dominio). */
  pillar?: string;
  /** Sin errores (da un bono). */
  perfect?: boolean;
  /** Cantidad (por ejemplo, tarjetas de repaso rescatadas). */
  count?: number;
  /** Hora local (0-23) para logros como «Madrugador». */
  hour?: number;
  /** Aciertos de la ronda (reto del día y práctica): suman XP por acierto. */
  correct?: number;
  /** Contadores adicionales a sumar. */
  add?: Partial<Counters>;
  /** Preguntas de la actividad y aciertos al primer intento (métricas del piloto; no dan XP). */
  asked?: number;
  firstTry?: number;
}

export interface Reward {
  xp: number;
  goalReached: boolean;
  streak: number;
  /** Hito de racha alcanzado en esta actividad (3, 7, 14…), si hay. */
  streakMilestone: number | null;
  /** Protector ganado en esta actividad. */
  freezeEarned: boolean;
  /** Llegó a un múltiplo de 7 pero ya tenía el máximo de protectores. */
  freezeFull: boolean;
  levelUp: string | null;
  achievements: string[];
  firstOfDay: boolean;
  usedFreezes: number;
  lostStreak: number;
  /** Con esta actividad se completaron las 3 misiones del día. */
  questsComplete: boolean;
}

// ---------- Misiones del día ----------

export interface Quest {
  id: string;
  label: string;
  target: number;
}
const questPool: Quest[] = [
  { id: "correct", label: "Acierta 6 respuestas", target: 6 },
  { id: "lesson", label: "Avanza en tu ruta: una lección o un caso", target: 1 },
  { id: "practice", label: "Juega otra ronda de práctica", target: 1 },
  { id: "perfect", label: "Haz una ronda sin errores", target: 1 },
];
/** Puntos extra por completar las 3 misiones del día. */
export const questBonus = 15;

/** Tres misiones por día, las mismas para todos ese día: el reto y dos más. */
export function questsFor(day: string): Quest[] {
  let h = 0;
  for (const ch of day) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  const a = h % questPool.length;
  const b = (a + 1 + ((h >>> 8) % (questPool.length - 1))) % questPool.length;
  return [{ id: "daily", label: "Haz el reto del día", target: 1 }, questPool[a], questPool[b]];
}

export function questProgress(state: GameState, day: string, quest: Quest) {
  const stats = state.dayStats[day] ?? { kinds: {}, correct: 0, perfect: 0 };
  const k = stats.kinds;
  const value =
    quest.id === "daily"
      ? (k.daily ?? 0)
      : quest.id === "correct"
        ? stats.correct
        : quest.id === "lesson"
          ? (k.lesson ?? 0) + (k.mastered ?? 0)
          : quest.id === "practice"
            ? (k.practice ?? 0) + (k.chest ?? 0) + (k.event ?? 0) + (k.season ?? 0)
            : stats.perfect;
  return Math.min(value, quest.target);
}

export function questsDone(state: GameState, day: string) {
  return questsFor(day).every((q) => questProgress(state, day, q) >= q.target);
}

export function record(
  previous: GameState,
  kind: ActivityKind,
  today: string,
  detail: ActivityDetail = {},
  evaluate: (state: GameState, today: string) => string[] = () => [],
): { state: GameState; reward: Reward } {
  const synced = syncDay(previous, today);
  let state = synced.state;
  const firstOfDay = !activeToday(state, today);
  const count = detail.count ?? 1;
  const xp =
    xpFor[kind] * count +
    (detail.correct ?? 0) * xpPerCorrect +
    (detail.perfect && kind !== "practice" ? perfectBonus : 0);
  const levelBefore = levelOf(state.xp).index;
  const xpStart = state.xp;
  const counters = { ...state.counters };
  if (kind === "lesson") counters.lessons++;
  if (kind === "mastered") counters.masteries++;
  if (kind === "lab") counters.labs++;
  let monthly = state.monthly;
  if (kind === "daily") {
    counters.dailies++;
    if (detail.perfect) counters.perfectDailies++;
    const month = today.slice(0, 7);
    monthly = { ...monthly, [month]: (monthly[month] ?? 0) + 1 };
  }
  if (kind === "review") counters.reviewsRescued += count;
  if (kind === "chest") counters.chests++;
  if (kind === "practice") counters.practices++;
  if (kind === "event") counters.eventsDone++;
  if (kind === "season") counters.seasonRounds++;
  if (detail.hour !== undefined && detail.hour < 7) counters.earlyActivities++;
  counters.asked += detail.asked ?? 0;
  counters.firstTry += Math.min(detail.firstTry ?? 0, detail.asked ?? 0);
  for (const [key, value] of Object.entries(detail.add ?? {}))
    counters[key as keyof Counters] += value as number;
  counters.bestCalcStreak = Math.max(counters.bestCalcStreak, counters.calcStreak);

  const activeDays = firstOfDay
    ? [...state.activeDays, today].sort()
    : state.activeDays;
  // Un día en descanso que recibe actividad pasa a ser un día activo normal.
  const restDays = state.restDays.filter((d) => d !== today);
  const perDay: Record<string, number> = {};
  const cutoff = addDays(today, -60);
  for (const [day, n] of Object.entries(state.perDay))
    if (day >= cutoff) perDay[day] = n;
  const doneBefore = perDay[today] ?? 0;
  perDay[today] = doneBefore + 1;
  const dayStats: Record<string, DayStats> = {};
  for (const [day, value] of Object.entries(state.dayStats))
    if (day >= addDays(today, -14)) dayStats[day] = value;
  const before = dayStats[today] ?? { kinds: {}, correct: 0, perfect: 0 };
  dayStats[today] = {
    kinds: { ...before.kinds, [kind]: (before.kinds[kind] ?? 0) + 1 },
    correct: before.correct + (detail.correct ?? 0),
    perfect: before.perfect + (detail.perfect ? 1 : 0),
  };

  state = {
    ...state,
    xp: state.xp + xp,
    activeDays,
    restDays,
    perDay,
    counters,
    monthly,
    dayStats,
  };
  // Las 3 misiones del día completas dan puntos extra una vez al día.
  let questsComplete = false;
  if (state.questsDone !== today && questsDone(state, today)) {
    questsComplete = true;
    state = { ...state, xp: state.xp + questBonus, questsDone: today };
  }
  const streak = currentStreak(state, today);
  let freezeEarned = false;
  let freezeFull = false;
  let streakMilestone: number | null = null;
  // Abrir el cofre semanal regala un protector de racha o, si ya están llenos, puntos extra.
  let bonus = 0;
  if (kind === "chest") {
    if (state.freezes < maxFreezes) {
      state = { ...state, freezes: state.freezes + 1 };
      freezeEarned = true;
    } else {
      freezeFull = true;
      bonus = chestFullBonus;
      state = { ...state, xp: state.xp + bonus };
    }
  }
  if (firstOfDay) {
    if (streak > 0 && streak % 7 === 0) {
      if (state.freezes < maxFreezes) {
        state = { ...state, freezes: state.freezes + 1 };
        freezeEarned = true;
      } else freezeFull = true;
    }
    const milestone = streakMilestones.find(
      (m) => m === streak && !state.celebrated.includes(m),
    );
    if (milestone) {
      streakMilestone = milestone;
      state = { ...state, celebrated: [...state.celebrated, milestone] };
    }
  }
  state = { ...state, bestStreak: Math.max(state.bestStreak, streak) };
  // XP del día (con bonos), solo de los últimos 60 días.
  const xpDay: Record<string, number> = {};
  for (const [day, n] of Object.entries(state.xpDay ?? {})) if (day >= cutoff) xpDay[day] = n;
  xpDay[today] = (xpDay[today] ?? 0) + (state.xp - xpStart);
  state = { ...state, xpDay };
  const goalReached = doneBefore < state.goal && perDay[today] >= state.goal;
  const levelAfter = levelOf(state.xp);
  const won = evaluate(state, today).filter((id) => !(id in state.achievements));
  if (won.length) {
    const achievements = { ...state.achievements };
    for (const id of won) achievements[id] = today;
    state = { ...state, achievements, unseen: [...state.unseen, ...won] };
  }
  return {
    state,
    reward: {
      xp: xp + bonus + (questsComplete ? questBonus : 0),
      goalReached,
      streak,
      streakMilestone,
      freezeEarned,
      freezeFull,
      levelUp: levelAfter.index > levelBefore ? levelAfter.name : null,
      achievements: won,
      firstOfDay,
      usedFreezes: synced.usedFreezes,
      lostStreak: synced.lostStreak,
      questsComplete,
    },
  };
}

/** Actividades hechas hoy y meta del día. */
export function todayProgress(state: GameState, today: string) {
  const done = state.perDay[today] ?? 0;
  return { done, goal: state.goal, met: done >= state.goal };
}

/**
 * Calendario de la racha en semanas completas de lunes a domingo: las 3
 * semanas anteriores y la actual. Los días que aún no llegan salen como «future».
 */
export function calendar(state: GameState, today: string, weeks = 4) {
  const active = new Set(state.activeDays);
  const frozen = new Set(state.frozenDays);
  const rest = new Set(state.restDays);
  const [y, m, d] = today.split("-").map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // lunes = 0
  const start = addDays(today, -weekday - 7 * (weeks - 1));
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const day = addDays(start, i);
    const status =
      day > today
        ? "future"
        : active.has(day)
          ? "active"
          : frozen.has(day)
            ? "frozen"
            : rest.has(day)
              ? "rest"
              : day === today
                ? "today"
                : "empty";
    return { day, status } as const;
  });
}

// ---------- Repaso espaciado ----------

/** Agenda para mañana las tarjetas falladas (si ya estaban, reinicia su paso). */
export function scheduleReview(state: GameState, ids: string[], today: string, step = 0) {
  const rest = state.review.filter((r) => !ids.includes(r.id));
  const due = addDays(today, reviewIntervals[step]);
  return {
    ...state,
    review: [...rest, ...ids.map((id) => ({ id, due, step }))],
  };
}

/** Tarjetas de repaso que vencen hoy o antes. */
export function dueReviews(state: GameState, today: string) {
  return state.review.filter((r) => r.due <= today);
}

/**
 * Resultado de una tarjeta de repaso. Acertar la rescata (suma XP) y la lleva
 * al siguiente intervalo; tras el último sale del repaso. Fallar la reinicia.
 */
export function resolveReview(
  state: GameState,
  id: string,
  correct: boolean,
  today: string,
): { state: GameState; rescued: boolean } {
  const card = state.review.find((r) => r.id === id);
  if (!card) return { state, rescued: false };
  const others = state.review.filter((r) => r.id !== id);
  if (!correct)
    return {
      state: { ...state, review: [...others, { id, due: addDays(today, 1), step: 0 }] },
      rescued: false,
    };
  const step = card.step + 1;
  if (step >= reviewIntervals.length)
    return { state: { ...state, review: others }, rescued: true };
  return {
    state: {
      ...state,
      review: [...others, { id, due: addDays(today, reviewIntervals[step]), step }],
    },
    rescued: true,
  };
}
