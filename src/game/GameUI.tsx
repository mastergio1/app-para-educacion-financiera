import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { catalog, courseProgress } from "../curriculum/catalog.ts";
import type { Entry } from "../curriculum/catalog.ts";
import { allRetosRoute, layersPaused, leagueAfterDays, pausedAchievements } from "./layers.ts";
import { allowedModules, routeLevel, levelDone, levels, openModules, placeLabel, recommended } from "../curriculum/levels.ts";
import { placementRoute, routeRoute, usePlacement } from "../curriculum/Placement.tsx";
import { readPlacement } from "../curriculum/placement.ts";
import {
  achievementById,
  achievements,
  masteredInPillar,
  pillarNames,
  progressOf,
} from "./achievements.ts";
import type { Marks } from "./achievements.ts";
import {
  addDays,
  daysBetween,
  calendar,
  questProgress,
  questsFor,
  currentStreak,
  dueReviews,
  goals,
  isSunday,
  maxFreezes,
  resolveReview,
  restDaysPerYear,
  restUsedIn,
  resting,
  scheduleReview,
  startRest,
  stopRest,
  todayProgress,
  weekOf,
} from "./engine.ts";
import type { Goal } from "./engine.ts";
import {
  cardFromId,
  chestPass,
  chestRound,
  dailyRound,
  eventPass,
  eventRound,
  formatFor,
  seasonPass,
  seasonRound,
  formats,
  gradeCart,
  netWorth,
  weekdayNames,
  weekPlan,
} from "./daily.ts";
import type { Card, CartData, FeeData, Format, SortData, WorthData } from "./daily.ts";
import { fill, local, packById, packs } from "./locale.ts";
import type { CountryPack } from "./locale.ts";
import { today } from "./useGame.ts";
import { seasonOf } from "./seasons.ts";
import { installMode, onInstallChange, promptInstall } from "./firstRun.ts";
import { challengeText, reminderIcs, whatsappLink } from "./social.ts";
import { appVersion, sendReport } from "../report.ts";
import { CommunityCard } from "./Community.tsx";
import { communityEnabled } from "./communityApi.ts";
import { accuracyRange, exportCsv, minAsked, newPilotCode, pilotMetrics } from "./metrics.ts";
import { classFormat, classResult, classRoundKey, classRoutes, classStart, isOwnClass } from "./classroom.ts";
import { ClassRoundNote, MyClass } from "./Classroom.tsx";
import type { Returned } from "./metrics.ts";
import type { Game, Toast } from "./useGame.ts";
import { PlusBadge } from "../plus/PlusGate.tsx";
import { usePlusStatus } from "../plus/plusApi.ts";
import { SaveProgress } from "./SaveProgress.tsx";
import "./game.css";

type TitleRef = RefObject<HTMLHeadingElement | null>;
export const gameRoutes = { resumeLedger: "#organiza-saldos/continuar", me: "#yo", daily: "#reto", chest: "#cofre", review: "#repaso", event: "#evento", season: "#temporada", intro: "#empieza", pilot: classRoutes.pilot, join: classRoutes.join, teacher: classRoutes.teacher, classRound: classRoutes.round };

// ---------- Barra del juego (cabecera) ----------

export function GameBar({ game }: { game: Game }) {
  const day = today();
  const streak = currentStreak(game.state, day);
  const lit = game.state.activeDays.includes(day);
  // La cabecera solo lleva la racha: la meta y el avance ya están en el inicio.
  return (
    <a
      className="gamebar"
      href={gameRoutes.me}
      aria-label={`Racha de ${streak} ${streak === 1 ? "día" : "días"}${lit ? ", hoy ya sumaste" : ""}. Ir a Yo`}
    >
      <span className={lit ? "chip streak lit" : "chip streak"} aria-hidden="true">
        🔥 {streak}
      </span>
      {game.state.unseen.length > 0 && <span className="dot" aria-hidden="true" />}
    </a>
  );
}

// ---------- Avisos de recompensa ----------

/** Avisos breves que no bloquean la pantalla: el usuario puede seguir tocando. */
export function Toasts({ game }: { game: Game }) {
  return (
    <div className="toasts" aria-live="polite">
      {game.toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onClose={() => game.dismiss(t.id)} />
      ))}
    </div>
  );
}

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const { reward } = toast;
  const lines: string[] = [];
  if (reward.lostStreak > 0) lines.push(`Tu racha anterior fue de ${reward.lostStreak} ${reward.lostStreak === 1 ? "día" : "días"}. ¡Arrancamos otra!`);
  if (reward.usedFreezes > 0)
    lines.push(`🛡️ ${reward.usedFreezes === 1 ? "Un protector salvó" : `${reward.usedFreezes} protectores salvaron`} tu racha.`);
  if (reward.streakMilestone) lines.push(`🔥 ¡${reward.streakMilestone} días de racha!`);
  else if (reward.firstOfDay) lines.push(`🔥 Racha: ${reward.streak} ${reward.streak === 1 ? "día" : "días"}`);
  if (reward.goalReached) lines.push("🎯 ¡Meta del día cumplida!");
  if (reward.questsComplete) lines.push("🏅 ¡Misiones del día completas!");
  if (reward.freezeEarned) lines.push("🛡️ Ganaste un protector de racha");
  if (reward.freezeFull) lines.push(`🛡️ Tienes ${maxFreezes} protectores, el máximo`);
  for (const id of reward.achievements) {
    const a = achievementById.get(id);
    if (a) lines.push(`${a.icon} Logro: ${a.title}`);
  }
  const big = reward.streakMilestone || reward.questsComplete || reward.achievements.length > 0;
  return (
    <button className={big ? "toast big" : "toast"} onClick={onClose}>
      {reward.xp > 0 && (
        <strong>
          ✓ {toast.label}
        </strong>
      )}
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
      <span className="sr-only">Toca para cerrar el aviso.</span>
    </button>
  );
}

// ---------- Ruta: siguiente módulo ----------

export function nextModule(marks: Marks, available: Entry[]) {
  return available.find((e) => marks.get(e.prefix + "mastered") !== "1") ?? null;
}

// ---------- Inicio: una sola acción principal ----------

/** Tarjetas del inicio que la persona cerró, con el día en que las cerró. */
const dismissKey = "rubicon:inicio:v1";
function readDismissed(): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(dismissKey) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    // Solo fechas válidas: un valor dañado en el teléfono no puede tumbar el inicio.
    const out: Record<string, string> = {};
    for (const [id, value] of Object.entries(raw))
      if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))) out[id] = value;
    return out;
  } catch {
    return {};
  }
}
/** Una tarjeta cerrada no vuelve en 7 días. */
function useDismissed(day: string) {
  const [closed, setClosed] = useState(readDismissed);
  const isClosed = (id: string) => Boolean(closed[id] && daysBetween(closed[id], day) < 7);
  function close(id: string) {
    const next = { ...closed, [id]: day };
    setClosed(next);
    try {
      localStorage.setItem(dismissKey, JSON.stringify(next));
    } catch {
      /* Se cierra solo en esta sesión. */
    }
  }
  return { isClosed, close };
}

function Dismissible({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="context-card">
      {children}
      <button type="button" className="context-close" aria-label="Cerrar esta tarjeta" onClick={onClose}>
        ✕
      </button>
    </div>
  );
}

interface Step {
  href: string;
  icon: string;
  title: string;
  detail: string;
}

/** Los próximos pasos del camino: el reto del día y el repaso entran como pasos, después los módulos. */
function upcomingSteps(game: Game, marks: Marks, available: Entry[], next: Entry | null, day: string): Step[] {
  const steps: Step[] = [];
  const format = formats[formatFor(day)];
  if (game.state.dailyDone !== day)
    steps.push({ href: gameRoutes.daily, icon: format.icon, title: "Reto del día", detail: `${format.name} · 1 minuto` });
  const reviews = dueReviews(game.state, day).length;
  if (reviews > 0) {
    const n = Math.min(reviews, reviewBatch);
    steps.push({ href: gameRoutes.review, icon: "🔁", title: "Repaso exprés", detail: `${n} ${n === 1 ? "tarjeta" : "tarjetas"} · 1 minuto` });
  }
  const open = new Set(available.map((e) => e.id));
  const order = levels.flatMap((l) => l.modules);
  const from = next ? order.indexOf(next.id) + 1 : 0;
  for (const id of [...order.slice(from), ...order.slice(0, from)]) {
    if (steps.length >= 3) break;
    const entry = catalog.find((e) => e.id === id)!;
    if (!open.has(id) || id === next?.id || marks.get(entry.prefix + "mastered") === "1") continue;
    steps.push({ href: entry.route, icon: "📘", title: entry.title, detail: placeLabel(id) });
  }
  return steps.slice(0, 3);
}

export function TodayCard({ game, marks, available }: { game: Game; marks: Marks; available: Entry[] }) {
  const day = today();
  const { state } = game;
  const goal = todayProgress(state, day);
  const placement = usePlacement();
  const next = recommended(marks, available, placement);
  const level = routeLevel(marks, available, placement);
  const levelOpen = openModules(level, available);
  const levelMastered = levelOpen.filter((id) => marks.get(catalog.find((e) => e.id === id)!.prefix + "mastered") === "1").length;
  // La beta anterior puede conservar las lecciones sin el registro de actividad del juego.
  const firstVisit = !placement?.manual && !state.introDone && state.activeDays.length === 0 &&
    !available.some(entry => {
      const { read, mastered } = courseProgress(entry, marks);
      return read > 0 || mastered;
    });
  const classDone = classResult(state, day);
  const { isClosed, close } = useDismissed(day);
  const classPending = state.classroom && !isOwnClass(state) && !classDone;
  const classCard = classPending && (
    <a className="today-next today-class" href={gameRoutes.classRound}>
      <span className="big-icon" aria-hidden="true">🏫</span>
      <span>
        <strong>Reto de tu clase</strong>
        <small>
          {state.classroom!.name} · {formats[classFormat(state.classroom!.code, weekOf(day))].name} · igual para todos
        </small>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
  if (firstVisit) {
    // El docente decide cómo empieza su clase: por el test, o todos juntos desde el Nivel 1.
    const start = classStart(state);
    const byTest = start === "test" && !placement;
    const introLink = (
      <a className={`${byTest ? "today-next" : "today-main"} first-lesson-link`} href={gameRoutes.intro}>
        <span className="big-icon" aria-hidden="true">👋</span>
        <span>
          <strong>Empieza aquí</strong>
          <small>¿Dónde está mi dinero? · 4 minutos</small>
        </span>
        <span aria-hidden="true">→</span>
      </a>
    );
    const testLink = (
      <a className={`${byTest ? "today-main" : "today-next"} placement-link`} href={placementRoute}>
        <span className="big-icon" aria-hidden="true">🧭</span>
        <span>
          <strong>{byTest ? "Tu docente pidió: test de ubicación" : "Haz el test de ubicación"}</strong>
          <small>Descubre por dónde empezar · 5 minutos</small>
        </span>
        <span aria-hidden="true">→</span>
      </a>
    );
    return (
      <section className="today" aria-labelledby="today-title">
        <p className="eyebrow">
          <i /> BIENVENIDA
        </p>
        <h1 id="today-title">¿Por dónde empiezas?</h1>
        {start === "together" && <p className="class-start">Tu clase empieza junta desde el Nivel 1.</p>}
        <div className="today-actions">
          {byTest ? (
            <>
              {testLink}
              {introLink}
            </>
          ) : (
            <>
              {introLink}
              {start !== "together" && testLink}
            </>
          )}
          {classCard}
        </div>
        <p className="small today-explore">
          Explora el curso en <a href={routeRoute}>Aprender</a> o practica en{" "}
          <a href={retosRoute}>Retos</a>.
        </p>
      </section>
    );
  }
  const steps = upcomingSteps(game, marks, available, next, day);
  const progress = next ? courseProgress(next, marks) : null;
  // Una sola tarjeta de contexto a la vez, en este orden.
  const secondWeek = state.activeDays.length > 0 && daysBetween([...state.activeDays].sort()[0], day) >= leagueAfterDays;
  let context: ReactNode = null;
  if (!state.onboarded) context = <Onboarding game={game} />;
  else if (classPending && !isClosed("clase"))
    context = <Dismissible onClose={() => close("clase")}>{classCard}</Dismissible>;
  else if (installAgain(state, day)) context = <InstallInvite game={game} />;
  else if (communityEnabled && secondWeek && !isClosed("liga"))
    context = (
      <Dismissible onClose={() => close("liga")}>
        <CommunityCard />
      </Dismissible>
    );
  return (
    <section className="today home" aria-labelledby="today-title">
      <div className="next-lesson">
        <p className="eyebrow">
          <i /> {progress?.read === 3 ? "TU SIGUIENTE PRUEBA" : "TU SIGUIENTE LECCIÓN"}
        </p>
        <h1 id="today-title">{next ? next.title : "¡Completaste la ruta disponible!"}</h1>
        <p className="small">
          {next
            ? `${placeLabel(next.id)} · ${
                progress!.read === 0
                  ? "3 lecciones y una prueba"
                  : progress!.read < 3
                    ? `Lección ${progress!.read + 1} de 3`
                    : "Te falta la prueba del módulo"
              }`
            : "En Retos encontrarás una actividad nueva cada día."}
        </p>
        <div
          className="goalbar level-bar"
          role="progressbar"
          aria-label={`Avance del nivel ${level.number}: ${level.name}`}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, levelOpen.length)}
          aria-valuenow={levelMastered}
        >
          <span style={{ width: `${levelOpen.length ? (levelMastered / levelOpen.length) * 100 : 0}%` }} />
        </div>
        <p className="small">
          Nivel {level.number} · {level.name}:{" "}
          {levelDone(level, marks, available)
            ? "¡nivel completo!"
            : `${levelMastered} de ${levelOpen.length} ${levelOpen.length === 1 ? "módulo logrado" : "módulos logrados"}`}
        </p>
        <a className="primary today-continue" href={next?.id === "saldos" && progress!.read > 0 && progress!.read < 3
          ? gameRoutes.resumeLedger
          : next?.route ?? retosRoute}>
          {next
            ? progress!.read > 0 && progress!.read < 3
              ? `Continuar con la lección ${progress!.read + 1}`
              : progress!.read === 3
                ? "Ir a la prueba del módulo"
                : "Continuar"
            : "Ir a Retos"}{" "}
          <span aria-hidden="true">→</span>
        </a>
      </div>
      <p className="today-goal" role="status">
        {resting(state, day)
          ? "😴 Modo descanso activo: tu racha te espera."
          : goal.met
            ? `🎯 ¡Meta de hoy cumplida! ${goal.goal} de ${goal.goal}${goal.done > goal.goal ? ` y ${goal.done - goal.goal} de más` : ""}`
            : `🎯 Meta de hoy: ${goal.done} de ${goal.goal}`}
      </p>
      {steps.length > 0 && (
        <section aria-labelledby="path-title" className="path-next">
          <h2 id="path-title">Lo que sigue</h2>
          <ol>
            {steps.map((step) => (
              <li key={step.href}>
                <a href={step.href}>
                  <span className="big-icon" aria-hidden="true">
                    {step.icon}
                  </span>
                  <span>
                    <strong>{step.title}</strong>
                    <small>{step.detail}</small>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}
      {context}
    </section>
  );
}

// ---------- Retos: reto del día, repaso, cofre, liga y eventos ----------

export const retosRoute = "#retos";

export function RetosScreen({ game, marks, titleRef }: { game: Game; marks: Marks; titleRef: TitleRef }) {
  const day = today();
  const { state } = game;
  const format = formats[formatFor(day)];
  const dailyDone = state.dailyDone === day;
  const reviews = dueReviews(state, day).length;
  const chestOpen = state.chestWeek === weekOf(day);
  const classDone = classResult(state, day);
  // Las capas en pausa solo se ven con el enlace del equipo (#retos/todo).
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const layers = !layersPaused || hash === allRetosRoute;
  const secondWeek = state.activeDays.length > 0 && daysBetween([...state.activeDays].sort()[0], day) >= leagueAfterDays;
  return (
    <article className="retos">
      <p className="eyebrow">
        <i /> PRACTICA UN MINUTO
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        Retos
      </h1>
      <p className="dek">Rondas cortas con dinero ficticio. Cada una suma a tu racha y a tu meta del día.</p>
      <div className="today-actions">
        <a className={dailyDone ? "today-next" : "today-main"} href={gameRoutes.daily}>
          <span className="big-icon" aria-hidden="true">{format.icon}</span>
          <span>
            <strong>{dailyDone ? "Practicar otra ronda" : "Reto del día"}</strong>
            <small>{dailyDone ? "Ya hiciste el de hoy ✓" : `${format.name} · 1 minuto`}</small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        {reviews > 0 ? (
          <a className="today-next" href={gameRoutes.review}>
            <span className="big-icon" aria-hidden="true">🔁</span>
            <span>
              <strong>Repaso exprés</strong>
              <small>
                {Math.min(reviews, reviewBatch)} {Math.min(reviews, reviewBatch) === 1 ? "tarjeta" : "tarjetas"} · 1 minuto
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        ) : (
          <p className="today-next review-empty">
            <span className="big-icon" aria-hidden="true">🔁</span>
            <span>
              <strong>Repaso exprés</strong>
              <small>Nada por repasar hoy. Las preguntas que falles vuelven aquí al día siguiente.</small>
            </span>
          </p>
        )}
        {state.classroom && !isOwnClass(state) && (
          <a className={classDone ? "today-next" : "today-next today-class"} href={gameRoutes.classRound}>
            <span className="big-icon" aria-hidden="true">🏫</span>
            <span>
              <strong>{classDone ? "Reto de tu clase ✓" : "Reto de tu clase"}</strong>
              <small>
                {classDone
                  ? `${classDone.right}/${classDone.total} esta semana · practicar`
                  : `${state.classroom.name} · ${formats[classFormat(state.classroom.code, weekOf(day))].name} · igual para todos`}
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
        {layers && (
          <a className="today-next" href={gameRoutes.chest}>
            <span className="big-icon" aria-hidden="true">🧰</span>
            <span>
              <strong>Cofre semanal</strong>
              <small>
                {chestOpen ? "Abierto esta semana ✓" : `10 preguntas · ≈4 min · acierta ${chestPass} y gana un protector`}
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
        {(layers || secondWeek) && <CommunityCard />}
      </div>
      <section aria-labelledby="week-title">
        <h2 id="week-title">Tu semana</h2>
        <Quests game={game} />
        <WeekPlan day={day} />
      </section>
      {layers && (
        <>
          <section aria-labelledby="extra-title">
            <h2 id="extra-title">Más retos</h2>
            <div className="today-actions">
              <MiniVenture game={game} />
              {state.activeDays.length > 0 && <SeasonStrip game={game} />}
            </div>
          </section>
          {state.activeDays.length > 0 && <Venture game={game} marks={marks} />}
        </>
      )}
    </article>
  );
}

export const monthNames = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** El reto de temporada es semanal, pero un mes nuevo trae el suyo aunque la semana no haya terminado. */
export function seasonDoneThisWeek(seasonDay: string | null, day: string) {
  return Boolean(seasonDay && weekOf(seasonDay) === weekOf(day) && seasonDay.slice(0, 7) === day.slice(0, 7));
}

/** Lo que falta para el logro del mes: 5 retos del día y el reto de temporada. */
function SeasonGoal({ game, inline = false, short = false }: { game: Game; inline?: boolean; short?: boolean }) {
  const day = today();
  const season = seasonOf(day);
  const dailies = Math.min(game.state.monthly[day.slice(0, 7)] ?? 0, 5);
  const played = game.state.seasonDay?.slice(0, 7) === day.slice(0, 7);
  // La insignia se gana una vez; en años siguientes se vuelve a mostrar el avance del mes.
  const won = game.state.achievements[`temporada-${day.slice(5, 7)}`]?.slice(0, 4) === day.slice(0, 4);
  const text = won
    ? `Ya tienes la insignia de ${monthNames[season.month - 1]}. ✓`
    : short
      ? `insignia del mes: ${dailies} de 5 retos del día${played ? " · temporada ✓" : " y este reto"}`
      : `Insignia del mes: ${dailies}/5 retos del día${played ? " y reto de temporada ✓" : " y el reto de temporada"}.`;
  return inline ? <>{text}</> : <p className="small">{text}</p>;
}

/** Franja de la temporada en «Tu día»: el tema del mes y su reto de la semana. */
function SeasonStrip({ game }: { game: Game }) {
  const day = today();
  const season = seasonOf(day);
  const open = !seasonDoneThisWeek(game.state.seasonDay, day);
  return (
    <a className="season-strip" href={gameRoutes.season}>
      <span className="big-icon" aria-hidden="true">
        {season.icon}
      </span>
      <span>
        <strong>
          Temporada de {monthNames[season.month - 1]}: {season.name}
        </strong>
        <small>
          {open ? "Reto de la semana · 4 preguntas · " : ""}
          <SeasonGoal game={game} inline short />
        </small>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

/** Qué formato toca cada día de esta semana. */
function WeekPlan({ day }: { day: string }) {
  const todayFormat = formatFor(day);
  return (
    <ol className="weekplan" aria-label="Retos de la semana">
      {weekPlan.map((f, i) => (
        <li key={f} className={f === todayFormat ? "is-today" : ""} title={formats[f].name}>
          <small>{weekdayNames[i]}</small>
          <span aria-hidden="true">{formats[f].icon}</span>
          <span className="sr-only">{formats[f].name}</span>
        </li>
      ))}
    </ol>
  );
}

function Onboarding({ game, onDone }: { game: Game; onDone?: () => void }) {
  return (
    <div className="onboarding">
      <p>
        <strong>¡Buen comienzo! Personaliza tu ruta en 10 segundos.</strong> ¿Cuánto quieres practicar cada día?
      </p>
      <GoalPicker game={game} />
      {!game.state.introDone && (
        <>
          <p>¿Dónde vives? Así mostramos tu moneda en los retos.</p>
          <CountryPicker game={game} />
        </>
      )}
      <button
        className="primary"
        onClick={() => (onDone ? onDone() : game.update((s) => ({ ...s, onboarded: true })))}
      >
        Listo <span aria-hidden="true">✓</span>
      </button>
    </div>
  );
}

export function GoalPicker({ game }: { game: Game }) {
  return (
    <div className="pills" role="radiogroup" aria-label="Meta diaria">
      {goals.map((g) => (
        <button
          key={g.value}
          role="radio"
          aria-checked={game.state.goal === g.value}
          onClick={() => game.update((s) => ({ ...s, goal: g.value as Goal }))}
        >
          {g.name}
          <small>{g.detail}</small>
        </button>
      ))}
    </div>
  );
}

export function CountryPicker({ game }: { game: Game }) {
  return (
    <div className="pills" role="radiogroup" aria-label="País">
      {packs.map((p) => (
        <button
          key={p.id}
          role="radio"
          aria-checked={game.state.country === p.id}
          onClick={() => game.update((s) => ({ ...s, country: p.id }))}
        >
          {p.flag} {p.name}
        </button>
      ))}
    </div>
  );
}

// ---------- Metajuego: Mi Emprendimiento ----------

export const ventures = [
  { id: "cafe", name: "Cafetería", icon: "☕" },
  { id: "ropa", name: "Tienda de ropa", icon: "👕" },
  { id: "bicis", name: "Taller de bicicletas", icon: "🚲" },
  { id: "diseno", name: "Estudio de diseño", icon: "🎨" },
];
const ventureParts = [
  { icon: "🧾", name: "La caja", detail: "Registras ventas y gastos." },
  { icon: "🏦", name: "La bóveda", detail: "Un fondo para imprevistos." },
  { icon: "📊", name: "La oficina", detail: "Entiendes lo que te ofrecen e inviertes el excedente." },
  { icon: "🏙️", name: "La expansión", detail: "Decides con datos si abrir otra sede." },
];

/** Lo que el negocio gana con la constancia: una decoración por días con actividad. */
export const ventureDecor = [
  { days: 1, icon: "🪴", name: "Una planta en la entrada", at: [3, "ground"] },
  { days: 3, icon: "🪧", name: "Letrero con el nombre", at: [4, "sky"] },
  { days: 7, icon: "💡", name: "Luces en la fachada", at: [16, "sky"] },
  { days: 14, icon: "🖌️", name: "Mural en la pared", at: [28, "sky"] },
  { days: 21, icon: "🪑", name: "Mesas afuera", at: [18, "ground"] },
  { days: 30, icon: "⭐", name: "Estrella del barrio", at: [40, "sky"] },
  { days: 45, icon: "🌳", name: "Un árbol en la acera", at: [34, "ground"] },
  { days: 60, icon: "🎪", name: "Toldo de colores", at: [52, "sky"] },
  { days: 90, icon: "🚚", name: "Reparto a domicilio", at: [50, "ground"] },
  { days: 120, icon: "🪟", name: "Vitrina nueva", at: [64, "sky"] },
  { days: 180, icon: "🏬", name: "Segundo local", at: [66, "ground"] },
  { days: 365, icon: "🎂", name: "Un año abierto", at: [82, "ground"] },
] as const;
const trophyText = (n: number) => `🏆 ${n} ${n === 1 ? "trofeo" : "trofeos"} de eventos`;

function MiniVenture({ game }: { game: Game }) {
  const day = today();
  const venture = ventures.find((v) => v.id === game.state.venture) ?? ventures[0];
  const eventOpen = game.state.eventWeek !== weekOf(day) && game.state.activeDays.length > 0;
  if (!eventOpen) return null;
  return (
    <a className="today-next mini-venture" href={gameRoutes.event}>
      <span className="big-icon" aria-hidden="true">
        {venture.icon}
      </span>
      <span>
        <strong>Evento de la semana en tu {venture.name.toLowerCase()}</strong>
        <small>Imprevisto, comisión y oferta · acierta {eventPass} de 3 y gana un trofeo</small>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function Quests({ game }: { game: Game }) {
  const day = today();
  const list = questsFor(day);
  const doneAll = game.state.questsDone === day;
  const doneCount = list.filter((q) => questProgress(game.state, day, q) >= q.target).length;
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "quests open" : "quests"}>
      <button className="quests-title" aria-expanded={open} aria-controls="quest-list" onClick={() => setOpen(!open)}>
        <strong>🏅 Misiones de hoy</strong>
        <small>
          {doneAll ? "¡Completas! ✓" : `${doneCount} de ${list.length}`}
        </small>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      <ul id="quest-list" hidden={!open}>
        {list.map((q) => {
          const value = questProgress(game.state, day, q);
          const done = value >= q.target;
          return (
            <li key={q.id} className={done ? "done" : ""}>
              <span aria-hidden="true">{done ? "✅" : "⬜"}</span>
              <span>
                {q.label}
                <span className="sr-only">{done ? ": completada" : ": pendiente"}</span>
              </span>
              <small>
                {value}/{q.target}
              </small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Venture({ game, marks }: { game: Game; marks: Marks }) {
  const venture = ventures.find((v) => v.id === game.state.venture) ?? ventures[0];
  const unlocked = [0, 1, 2, 3].map((p) => masteredInPillar(marks, p) > 0);
  const count = unlocked.filter(Boolean).length;
  const days = game.state.activeDays.length;
  const decor = ventureDecor.filter((d) => days >= d.days);
  const nextDecor = ventureDecor.find((d) => days < d.days);
  const trophies = game.state.counters.eventsDone;
  return (
    <section className="venture" aria-labelledby="venture-title">
      <h2 id="venture-title">
        Mi emprendimiento: {venture.icon} {venture.name}
      </h2>
      <p>
        Cada pilar que dominas le suma una parte a tu negocio. {count}/4 partes.
      </p>
      <div className={`venture-scene parts-${count}`} aria-hidden="true">
        {decor.map((d) => (
          <span key={d.days} className={`decor ${d.at[1]}`} style={{ left: `${d.at[0]}%` }}>
            {d.icon}
          </span>
        ))}
        {trophies > 0 && <span className="shelf">{trophies > 5 ? `🏆×${trophies}` : "🏆".repeat(trophies)}</span>}
        <span className="shop">{venture.icon}</span>
        {unlocked.map((on, i) => (
          <span key={i} className={on ? "piece on" : "piece"}>
            {ventureParts[i].icon}
          </span>
        ))}
      </div>
      <p className="small">
        {decor.length
          ? `Con ${days} ${days === 1 ? "día" : "días"} de actividad tu negocio ya tiene: ${decor.map((d) => d.name.toLowerCase()).join(", ")}.`
          : "Cada día que juegas, tu negocio se ve mejor."}
        {nextDecor ? ` Con ${nextDecor.days} días llega: ${nextDecor.icon} ${nextDecor.name.toLowerCase()}.` : ""}
        {trophies > 0 ? ` ${trophyText(trophies)}.` : ""}
      </p>
      {game.state.eventWeek !== weekOf(today()) && days > 0 && (
        <a className="ghost" href={gameRoutes.event}>
          {venture.icon} Resolver el evento de esta semana
        </a>
      )}
      <ul className="venture-parts">
        {ventureParts.map((part, i) => (
          <li key={part.name} className={unlocked[i] ? "on" : ""}>
            <span aria-hidden="true">{unlocked[i] ? part.icon : "🔒"}</span>
            <span>
              <strong>{part.name}</strong> · {pillarNames[i]}
              <small>{unlocked[i] ? part.detail : `Supera un caso de ${pillarNames[i]} para desbloquearla.`}</small>
            </span>
          </li>
        ))}
      </ul>
      <div className="pills" role="radiogroup" aria-label="Tipo de emprendimiento">
        {ventures.map((v) => (
          <button
            key={v.id}
            role="radio"
            aria-checked={venture.id === v.id}
            onClick={() => game.update((s) => ({ ...s, venture: v.id }))}
          >
            {v.icon} {v.name}
          </button>
        ))}
      </div>
    </section>
  );
}

// ---------- Pantalla «Yo»: resumen, logros, ajustes y ayuda ----------

/** El logro más cerca de ganarse, para mostrar uno solo por delante. */
function nextAchievement(state: Game["state"], day: string, marks: Marks) {
  let best: { a: (typeof achievements)[number]; progress: [number, number] | null; ratio: number } | null = null;
  for (const a of achievements) {
    if (a.soon || a.secret || state.achievements[a.id] || a.family === "Temporada" || (layersPaused && pausedAchievements.has(a.id)))
      continue;
    const progress = progressOf(a.id, state, day, marks);
    const ratio = progress ? progress[0] / progress[1] : 0;
    if (!best || ratio > best.ratio) best = { a, progress, ratio };
  }
  return best;
}

export function MeScreen({
  game,
  marks,
  available,
  titleRef,
}: {
  game: Game;
  marks: Marks;
  available: Entry[];
  titleRef: TitleRef;
}) {
  const day = today();
  const { state } = game;
  const streak = currentStreak(state, day);
  const restLeft = restDaysPerYear - restUsedIn(state, day);
  const unseen = useRef(new Set(state.unseen));
  useEffect(() => {
    if (state.unseen.length) game.update((s) => ({ ...s, unseen: [] }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const placement = usePlacement();
  const level = routeLevel(marks, available, placement);
  const won = achievements.filter((a) => state.achievements[a.id]);
  const upcoming = nextAchievement(state, day, marks);
  const plus = usePlusStatus(day);
  // Los datos del piloto son para quien está en una clase o llega con el enlace del aula.
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const showPilot = Boolean(state.classroom) || hash === gameRoutes.pilot;
  return (
    <article className="me">
      {plus.active && <PlusBadge />}
      <h1 ref={titleRef} tabIndex={-1}>
        Yo
      </h1>

      <section aria-labelledby="summary-title">
        <h2 id="summary-title">Mi resumen</h2>
        <p className="me-level">
          <strong>
            Nivel {level.number} · {level.name}
          </strong>{" "}
          <a href={routeRoute}>Ver en Aprender</a>
        </p>
        <div className="me-grid">
          <div className="stat">
            <span aria-hidden="true">🔥</span>
            <strong>{streak}</strong>
            <small>{streak === 1 ? "día de racha" : "días de racha"}</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🏆</span>
            <strong>{state.bestStreak}</strong>
            <small>mejor racha</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🛡️</span>
            <strong>
              {state.freezes}/{maxFreezes}
            </strong>
            <small>protectores</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🎖️</span>
            <strong>{won.length}</strong>
            <small>{won.length === 1 ? "logro" : "logros"}</small>
          </div>
        </div>
        <h3>Últimas 4 semanas</h3>
        <div className="calendar">
          {weekdayNames.map((w) => (
            <small key={w} className="cal-head" aria-hidden="true">
              {w}
            </small>
          ))}
          {calendar(state, day).map((c) => (
            <span
              key={c.day}
              className={`cal ${c.status}`}
              title={c.day}
              role="img"
              aria-label={`${c.day}: ${statusNames[c.status]}`}
            >
              {c.status === "active" ? "🔥" : c.status === "frozen" ? "🛡️" : c.status === "rest" ? "😴" : ""}
            </span>
          ))}
        </div>
        <p className="small">
          🔥 día con actividad · 🛡️ salvado por un protector · 😴 descanso. Cada 7 días de racha ganas un protector
          (máximo {maxFreezes}).
        </p>
      </section>

      <section aria-labelledby="ach-title">
        <h2 id="ach-title">Mis logros</h2>
        {won.length === 0 && <p className="small">Completa una actividad para conseguir tu primer logro.</p>}
        <ul className="badges">
          {won.map((a) => (
            <li key={a.id} className={`won${unseen.current.has(a.id) ? " new" : ""}`}>
              <span className="badge-icon" aria-hidden="true">
                {a.icon}
              </span>
              <strong>{a.title}</strong>
              <small>{a.cheer}</small>
              {unseen.current.has(a.id) && <em>¡Nuevo!</em>}
            </li>
          ))}
          {upcoming && (
            <li className="locked next-badge">
              <span className="badge-icon" aria-hidden="true">
                {upcoming.a.icon}
              </span>
              <strong>Próximo: {upcoming.a.title}</strong>
              <small>{upcoming.a.how}</small>
              {upcoming.progress && (
                <span
                  className="badge-progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={upcoming.progress[1]}
                  aria-valuenow={upcoming.progress[0]}
                  aria-label={`Avance de ${upcoming.a.title}`}
                >
                  <span style={{ width: `${(upcoming.progress[0] / upcoming.progress[1]) * 100}%` }} />
                  <b aria-hidden="true">
                    {upcoming.progress[0]}/{upcoming.progress[1]}
                  </b>
                </span>
              )}
            </li>
          )}
        </ul>
      </section>

      <SaveProgress />

      <section aria-labelledby="settings-title">
        <h2 id="settings-title">Ajustes</h2>
        <h3 id="country-title">Mi país</h3>
        <p className="small">
          Los retos y los módulos muestran los montos en tu moneda, con una tasa ficticia de ejemplo. Con «Internacional»,
          los retos van en dólares y los módulos usan pesos de ejemplo ($).
        </p>
        <CountryPicker game={game} />
        <h3 id="goal-title">Meta diaria</h3>
        <GoalPicker game={game} />
        <Reminder game={game} heading="h3" />
        <h3 id="rest-title">Modo descanso</h3>
        <p className="small">
          ¿Viaje, exámenes o una semana pesada? Pausa tu racha sin culpa. Te quedan {restLeft} de {restDaysPerYear}{" "}
          días este año.
        </p>
        {resting(state, day) || state.restDays.some((d) => d > day) ? (
          <>
            <p role="status">
              🌙 Descansas hasta el{" "}
              {new Date(`${state.restDays[state.restDays.length - 1]}T12:00:00`).toLocaleDateString("es", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
              : tu racha te espera.
            </p>
            <button className="ghost" onClick={() => game.update((s) => stopRest(s, day))}>
              Terminar el descanso
            </button>
          </>
        ) : (
          <div className="pills">
            {[1, 3, 7].map((n) => (
              <button key={n} disabled={restLeft < n} onClick={() => game.update((s) => startRest(s, day, n))}>
                Descansar {n} {n === 1 ? "día" : "días"}
              </button>
            ))}
          </div>
        )}
        <MyClass game={game} />
        {showPilot && <PilotPanel game={game} day={day} />}
      </section>

      <ReportProblem />
    </article>
  );
}

/** Ayuda: reportar un problema con la versión y el teléfono, sin datos personales. */
function ReportProblem() {
  const [note, setNote] = useState("");
  return (
    <section aria-labelledby="report-title">
      <h2 id="report-title">Ayuda</h2>
      <h3>¿Algo no funciona?</h3>
      <p className="small">
        El reporte lleva la versión de la app, la pantalla y el tipo de teléfono. No lleva tu nombre ni tus respuestas.
      </p>
      <button type="button" className="ghost" onClick={async () => setNote(await sendReport())}>
        Reportar un problema
      </button>
      <p className="small" aria-live="polite">
        {note}
      </p>
      <p className="small">
        ¿Eres docente? En el <a href={gameRoutes.teacher}>modo docente</a> creas tu clase y ves el resumen del grupo.
      </p>
      <p className="small">Versión {appVersion}</p>
    </section>
  );
}

const percent = (value: number) => `${Math.round(value * 100)}\u00a0%`;
/** «No» no se puede cambiar: se dice sin juicio. */
const returned = (value: Returned) => (value === null ? "Todavía es pronto" : value ? "Sí ✓" : "Esa vez no");

/**
 * Métricas del piloto (propuesta, sección 7), calculadas en el teléfono. Sirven a quien
 * acompaña un piloto en un aula o un grupo: cada persona copia o descarga su fila y se juntan
 * en una hoja. No hay servidor ni seguimiento. A la persona solo se le muestra lo suyo, en
 * positivo; las metas del grupo viven en docs/piloto.md.
 */
function PilotPanel({ game, day }: { game: Game; day: string }) {
  const m = pilotMetrics(game.state, day);
  const [note, setNote] = useState("");
  const code = game.state.pilotCode;
  // El código anónimo se crea una sola vez y solo sirve para no contar dos veces la misma fila.
  useEffect(() => {
    if (!code) game.update((s) => (s.pilotCode ? s : { ...s, pilotCode: newPilotCode() }));
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const empty = m.activeDays === 0;
  // Enlace directo (#yo/piloto) para un cartel o un código QR en el aula: abre el panel y lo muestra.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (location.hash !== gameRoutes.pilot) return;
    const timer = window.setTimeout(() => box.current?.scrollIntoView({ block: "start" }), 50);
    return () => window.clearTimeout(timer);
  }, []);
  const csv = () => exportCsv(game.state, day, readPlacement()?.level ?? null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(csv());
      setNote("Copiado. Pégalo en el mensaje o la hoja que te pidieron.");
    } catch {
      setNote("No se pudo copiar en este navegador. Usa «Descargar archivo».");
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([csv()], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "monikul-piloto.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote("Archivo descargado: monikul-piloto.csv.");
  }
  const rows: [string, ReactNode, string][] = [
    [
      "Primera lección",
      m.introDone ? "Terminada ✓" : <a href={gameRoutes.intro}>Aún no: empieza aquí</a>,
      "«¿Dónde está mi dinero?», unos 4 minutos",
    ],
    ["Días con actividad", String(m.activeDays), m.daysSinceStart ? `en ${m.daysSinceStart + 1} días desde que empezaste` : "desde que empezaste"],
    ["Volviste al día siguiente", returned(m.d1), "El día después del primero"],
    ["Volviste la segunda semana", returned(m.d7), "Entre el día 7 y el 13 desde que empezaste"],
    ["Volviste al mes", returned(m.d30), "Entre el día 30 y el 36 desde que empezaste"],
    [
      "Tu mejor racha",
      `${m.bestStreak} ${m.bestStreak === 1 ? "día" : "días"}${m.reached7 ? " ✓" : ""}`,
      m.reached7 ? "Llegaste a la semana completa" : "La próxima medalla de racha, a los 7 días",
    ],
    [
      "Aciertos al primer intento",
      m.accuracy === null ? `Llevas ${m.asked} ${m.asked === 1 ? "pregunta" : "preguntas"}` : `${percent(m.accuracy)} (${m.firstTry} de ${m.asked})`,
      m.accuracy === null
        ? `Se calcula a partir de ${minAsked} preguntas, en retos y diagnósticos`
        : `En retos y diagnósticos · lo ideal, entre ${percent(accuracyRange[0])} y ${percent(accuracyRange[1])}`,
    ],
    [
      "Protectores y descansos",
      `${m.freezesUsed} ${m.freezesUsed === 1 ? "protector" : "protectores"} · ${m.restUsed} ${m.restUsed === 1 ? "descanso" : "descansos"}`,
      m.keptAfterSave === null
        ? "Te cuidan la racha en los días difíciles"
        : m.keptAfterSave
          ? "Una semana después seguías jugando"
          : "Cuando quieras, tu racha vuelve a empezar",
    ],
  ];
  return (
    <section ref={box} aria-labelledby="pilot-title" id="piloto">
      <details className="pilot" open={location.hash === gameRoutes.pilot || undefined}>
        <summary>
          <h3 id="pilot-title">Mis datos del piloto</h3>
        </summary>
        <p className="small">
          Si usas Monikul by Rubicon Lab en un curso o un grupo de prueba, estos datos ayudan a mejorarla. Se calculan en este teléfono
          y no salen de aquí salvo que tú los copies o descargues. El archivo no lleva tu nombre, ni fechas, ni tus
          respuestas: solo estos conteos, tu país, tu meta diaria y un código al azar
          {code ? ` (${code})` : ""} para no contarte dos veces. Si lo envías por mensaje, quien lo recibe sabrá que es tuyo.
        </p>
        {m.band && (
          <p className="small pilot-band">
            {m.band === "alta"
              ? "Aciertas casi todo: prueba retos más difíciles o el cofre semanal."
              : m.band === "baja"
                ? "Vas aprendiendo: el repaso exprés te ayuda a fijar lo que falló."
                : "Tu nivel de aciertos está en el rango ideal: aprendes sin aburrirte."}
          </p>
        )}
        <dl className="pilot-list">
          {rows.map(([label, value, hint]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <strong>{value}</strong>
                <span className="sr-only">. </span>
                <small>{hint}</small>
              </dd>
            </div>
          ))}
        </dl>
        {empty ? (
          <p className="small">Aún no hay datos que enviar: juega un reto o una lección y vuelve aquí.</p>
        ) : (
          <div className="pills">
            <button onClick={copy}>Copiar mis datos</button>
            <button className="ghost" onClick={download}>
              Descargar archivo
            </button>
          </div>
        )}
        <p className="small" role="status">
          {note}
        </p>
        <p className="small">
          ¿Eres docente? En el <a href={gameRoutes.teacher}>modo docente</a> creas tu clase y ves el resumen del grupo.
        </p>
      </details>
    </section>
  );
}

export function Reminder({
  game,
  compact = false,
  heading: Heading = "h2",
}: {
  game: Game;
  compact?: boolean;
  heading?: "h2" | "h3";
}) {
  const [time, setTime] = useState(game.state.reminder ?? "20:00");
  function download() {
    const [h, m] = time.split(":").map(Number);
    const ics = reminderIcs(h, m, new Date(), location.origin + location.pathname + gameRoutes.daily);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "monikul-recordatorio.ics";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    game.update((s) => ({ ...s, reminder: time }));
  }
  const picker = (
    <div className="pills">
      <label className="time">
        Hora{" "}
        <input type="time" value={time} onChange={(e) => setTime(e.target.value || "20:00")} />
      </label>
      <button onClick={download}>📅 Agregar a mi calendario</button>
    </div>
  );
  if (compact)
    return game.state.reminder ? (
      <p className="small">📅 Tienes un recordatorio diario a las {game.state.reminder}.</p>
    ) : (
      picker
    );
  return (
    <section aria-labelledby="reminder-title">
      <Heading id="reminder-title">Recordatorio diario</Heading>
      <p className="small">
        Un solo aviso al día, a la hora que elijas, en el calendario de tu teléfono. Sin culpas ni spam.
        {game.state.reminder ? ` Tienes uno a las ${game.state.reminder}.` : ""}
      </p>
      {picker}
    </section>
  );
}

/**
 * Invitación a instalar la app: al cerrar la primera lección y, si se respondió «Ahora no»,
 * otra vez en el inicio unos días después. Como máximo, dos «Ahora no».
 */
export function InstallInvite({ game }: { game: Game }) {
  const [mode, setMode] = useState(installMode);
  const [closed, setClosed] = useState(false);
  useEffect(() => onInstallChange(() => setMode(installMode())), []);
  if (closed || mode === "none" || game.state.installNo.length >= 2) return null;
  return (
    <div className="install-invite">
      <p>
        <strong>📲 Instala Monikul by Rubicon Lab para no perder tu racha.</strong> Queda a un toque en tu teléfono, funciona sin
        conexión y tu avance se guarda mejor que en una pestaña del navegador.
      </p>
      {mode === "prompt" ? (
        <button className="primary" onClick={() => void promptInstall().then(() => setMode(installMode()))}>
          Instalar Monikul by Rubicon Lab
        </button>
      ) : (
        <p className="small">
          En iPhone o iPad, desde Safari: toca <strong>Compartir</strong> y luego{" "}
          <strong>Agregar a pantalla de inicio</strong>.
        </p>
      )}
      <button
        className="ghost"
        onClick={() => {
          setClosed(true);
          game.update((s) => ({ ...s, installNo: [...s.installNo, today()] }));
        }}
      >
        Ahora no
      </button>
    </div>
  );
}

/** El inicio vuelve a ofrecer la instalación desde el día 2 de actividad, y 3 días después de un «Ahora no». */
function installAgain(state: Game["state"], day: string) {
  const last = state.installNo.at(-1);
  return state.activeDays.length >= 2 && (!last || daysBetween(last, day) >= 3);
}

// ---------- Rondas: reto del día, cofre y repaso ----------

type Mode = "daily" | "chest" | "review" | "event" | "season" | "class";
type Reward = ReturnType<Game["award"]>;

function cardIsCalc(card: Card) {
  return card.kind === "offer" || card.kind === "cart" || card.kind === "emergency" || card.kind === "fee";
}

/** Hasta qué módulo llegan las preguntas del banco: lo dominado más un poco por delante. */
export function reachOf(marks: Marks, placedLevel: number | null = null) {
  const done = catalog.filter((e) => marks.get(e.prefix + "mastered") === "1").map((e) => e.number);
  // Quien el test ubicó más arriba no recibe solo preguntas de los primeros módulos.
  const placed = placedLevel ? Math.max(...allowedModules(placedLevel)) : 0;
  return Math.max(6, placed, ...done.map((n) => n + 3));
}

const statusNames = {
  active: "con actividad",
  frozen: "salvado por un protector",
  rest: "descanso",
  today: "hoy, sin actividad todavía",
  empty: "sin actividad",
  future: "todavía no llega",
} as const;

/** Tarjetas por sesión de repaso. */
const reviewBatch = 6;

/** Una semana de lunes a domingo con los días de racha. */
function WeekStrip({ game }: { game: Game }) {
  const day = today();
  return (
    <ul className="weekstrip" aria-label="Tu semana">
      {calendar(game.state, day, 1).map((c, i) => (
        <li key={c.day} className={`wk ${c.status}${c.day === day ? " is-today" : ""}`}>
          <small aria-hidden="true">{weekdayNames[i]}</small>
          <b aria-hidden="true">{c.status === "active" ? "🔥" : c.status === "frozen" ? "🛡️" : c.status === "rest" ? "😴" : "·"}</b>
          <span className="sr-only">
            {weekdayNames[i]}: {statusNames[c.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}

interface Summary {
  right: number;
  total: number;
  passed: boolean;
  reward: Reward | null;
  retried: number;
  fixed: number;
  duel: Duel | null;
  /** Reto de clase: si este fue el primer intento de la semana (el que cuenta para el grupo). */
  classFirst?: boolean;
}

/** Reto de un amigo que llegó por enlace: misma ronda, mismas tarjetas. */
export interface Duel {
  format: Format;
  key: string;
  reach: number;
  right: number;
  total: number;
}

export function parseDuel(search: string): Duel | null {
  const raw = new URLSearchParams(search).get("duelo");
  if (!raw) return null;
  const [format, key, reach, right, total] = raw.split("~");
  if (!Object.hasOwn(formats, format) || !/^\d{4}-\d{2}-\d{2}(#\d+)?$/.test(key ?? "")) return null;
  // Enteros acotados: un enlace manipulado no dibuja cifras absurdas.
  const n = (v: string | undefined, fallback: number) => {
    const value = Number(v);
    return v !== "" && Number.isInteger(value) && value >= 0 && value <= 1000 ? value : fallback;
  };
  return { format: format as Format, key, reach: n(reach, 24), right: n(right, 0), total: n(total, 0) };
}

export function duelLink(duel: Duel) {
  const value = [duel.format, duel.key, duel.reach, duel.right, duel.total].join("~");
  return `${location.origin}${location.pathname}?duelo=${encodeURIComponent(value)}${gameRoutes.daily}`;
}

/** Formatos para practicar: los de los días anteriores, nunca el de mañana. */
function practiceFormats(day: string) {
  const list: Format[] = [];
  for (let k = 1; list.length < 5; k++) {
    const f = formatFor(addDays(day, -k));
    if (!list.includes(f)) list.push(f);
  }
  return list;
}

/** Segunda oportunidad: con el paso 1 vuelve otra tarjeta del mismo módulo (o cifras nuevas), no la que acabas de ver. */
function retryCards(cards: Card[], results: boolean[], day: string, round: number) {
  return cards.filter((_, i) => !results[i]).map((c) => cardFromId(c.id, `${day}:otra:${round}`, 1) ?? c);
}

type SavedRound = { key: string; index: number; results: boolean[]; fixedIds: string[]; fixed: number; answered: boolean | null };
const roundKeyStore = "rubicon:ronda:v1";

function readRound(key: string): SavedRound | null {
  try {
    const raw = JSON.parse(localStorage.getItem(roundKeyStore) ?? "null") as Partial<SavedRound> | null;
    if (!raw || raw.key !== key) return null;
    const results = Array.isArray(raw.results) ? raw.results.filter((r): r is boolean => typeof r === "boolean") : [];
    const index = Number.isInteger(raw.index) && raw.index! >= 0 && raw.index! < 40 ? raw.index! : results.length;
    return {
      key,
      index,
      results,
      fixedIds: Array.isArray(raw.fixedIds) ? raw.fixedIds.filter((id): id is string => typeof id === "string") : [],
      fixed: Number.isInteger(raw.fixed) && raw.fixed! >= 0 ? raw.fixed! : 0,
      answered: typeof raw.answered === "boolean" ? raw.answered : null,
    };
  } catch {
    return null;
  }
}

function saveRound(saved: SavedRound) {
  try {
    localStorage.setItem(roundKeyStore, JSON.stringify(saved));
  } catch {
    // Sin guardado la ronda sigue igual; solo se pierde al salir.
  }
}

function clearRound() {
  try {
    localStorage.removeItem(roundKeyStore);
  } catch {
    // Nada que limpiar.
  }
}

export function RoundScreen({ game, mode, titleRef, marks }: { game: Game; mode: Mode; titleRef: TitleRef; marks: Marks }) {
  const day = today();
  const pack = packById(game.state.country);
  const [duel, setDuel] = useState(() => (mode === "daily" ? parseDuel(location.search) : null));
  // La clase de la que se es estudiante o, si no, la que se creó como docente (para probar el reto).
  const klass = game.state.classroom ?? game.state.teacher;
  // La semana se fija al abrir la ronda: si termina pasada la medianoche del domingo, cuenta para la semana de sus tarjetas.
  const [classWeek] = useState(() => weekOf(day));
  // En el reto de clase todos ven las mismas tarjetas, sin importar cuántos módulos lleve cada uno.
  const placement = usePlacement();
  const reach = mode === "class" ? 24 : (duel?.reach ?? reachOf(marks, placement?.level ?? null));
  const practiceList = practiceFormats(day);
  const [format, setFormat] = useState<Format>(() => {
    if (duel) return duel.format;
    if (mode === "class" && klass) return classFormat(klass.code, classWeek);
    return game.state.dailyDone !== day ? formatFor(day) : practiceList[0];
  });
  const [round, setRound] = useState(0);
  const roundKey = duel ? duel.key : day + (round ? `#${round}` : "");
  const practice = mode === "daily" && !duel && (round > 0 || format !== formatFor(day));
  const cards = useMemo<Card[]>(() => {
    if (mode === "chest") return chestRound(weekOf(day), round, reach);
    if (mode === "event") return eventRound(weekOf(day), game.state.venture, round);
    if (mode === "season") return seasonRound(day, weekOf(day), reach, round);
    if (mode === "review")
      return dueReviews(game.state, day)
        .slice(0, reviewBatch)
        .map((r) => cardFromId(r.id, day, r.step))
        .filter((c): c is Card => c !== null);
    if (mode === "class" && klass)
      return dailyRound(classRoundKey(klass.code, classWeek) + (round ? `#${round}` : ""), format, reach);
    return dailyRound(roundKey, format, reach);
    // La ronda se arma una vez por formato y número de ronda.
  }, [mode, format, round, duel]); // eslint-disable-line react-hooks/exhaustive-deps
  // El reto del día y el de la clase guardan cada respuesta: salir a mitad de ronda no borra el primer intento.
  const keeps = (mode === "daily" && !duel) || mode === "class";
  const resumeKey = keeps
    ? `${mode}:${mode === "class" && klass ? classRoundKey(klass.code, classWeek) : day}#${round}:${format}:${reach}`
    : null;
  const [resumed] = useState(() => (resumeKey ? readRound(resumeKey) : null));
  const [setupAt, setSetupAt] = useState<number | null>(null);
  const [fixedIds, setFixedIds] = useState<string[]>(resumed?.fixedIds ?? []);
  const [retries, setRetries] = useState<Card[]>(() =>
    resumed && resumed.index >= cards.length ? retryCards(cards, resumed.results, day, round) : [],
  );
  const [index, setIndex] = useState(resumed?.index ?? 0);
  const [results, setResults] = useState<boolean[]>(resumed?.results ?? []);
  const [fixed, setFixed] = useState(resumed?.fixed ?? 0);
  const [answered, setAnswered] = useState<boolean | null>(resumed?.answered ?? null);
  useEffect(() => {
    if (!resumeKey) return;
    if (!results.length && answered === null) return;
    saveRound({ key: resumeKey, index, results, fixedIds, fixed, answered });
  }, [resumeKey, index, results, fixedIds, fixed, answered]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const deck = [...cards, ...retries];
  const card = deck[index];
  const retrying = index >= cards.length;
  const venture = ventures.find((v) => v.id === game.state.venture) ?? ventures[0];
  const season = seasonOf(day);
  const title =
    mode === "chest"
      ? "Cofre semanal"
      : mode === "review"
        ? "Repaso exprés"
        : mode === "event"
          ? `Evento de la semana: ${venture.icon} ${venture.name}`
          : mode === "season"
            ? `${season.icon} ${season.name}`
            : mode === "class" && klass
              ? `Reto de la clase: ${klass.name}`
              : formats[format].name;

  // Al responder, la corrección sube a la vista (el botón fijo «Siguiente» la tapaba).
  useEffect(() => {
    if (answered === null) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(".round .feedback")?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [answered, index]);

  function answer(correct: boolean) {
    if (answered !== null) return;
    setAnswered(correct);
    if (retrying) {
      if (correct) {
        setFixed((n) => n + 1);
        setFixedIds((ids) => [...ids, card.id]);
      }
    } else setResults((r) => [...r, correct]);
  }

  function finish(all: boolean[]) {
    clearRound();
    const right = all.filter(Boolean).length;
    const total = cards.length;
    const wrongIds = cards.filter((_, i) => !all[i]).map((c) => c.id);
    // Cálculos seguidos sin error (para «Calculadora humana»).
    let calc = game.state.counters.calcStreak;
    cards.forEach((c, i) => {
      if (cardIsCalc(c)) calc = all[i] ? calc + 1 : 0;
    });
    const rightOf = (kind: Card["kind"]) => cards.filter((c, i) => c.kind === kind && all[i]).length;
    const scamCards = cards.map((c, i) => [c, all[i]] as const).filter(([c]) => c.kind === "scam");
    const add = {
      calcStreak: calc - game.state.counters.calcStreak,
      scamsCaught: scamCards.filter(([c, ok]) => ok && c.kind === "scam" && c.item.scam).length,
      scamRounds: mode === "daily" && format === "scam" ? 1 : 0,
      perfectScamRounds: scamCards.length >= 3 && scamCards.every(([, ok]) => ok) ? 1 : 0,
      mythsRight: rightOf("myth"),
      offersRight: rightOf("offer"),
      cartsRight: rightOf("cart"),
      feesRight: rightOf("fee"),
      emergenciesRight: rightOf("emergency"),
      sortsRight: rightOf("sort") + rightOf("worth"),
    };
    const base = { right, total, retried: retries.length, fixed, duel };
    const pilot = { asked: total, firstTry: right };
    // La personalización aparece una sola vez: en el cierre de la primera ronda.
    if (!game.state.onboarded) {
      setSetupAt(round);
      game.update((s) => ({ ...s, onboarded: true }));
    }
    if (mode === "review") {
      let rescued = 0;
      game.update((s) => {
        let next = s;
        cards.forEach((c, i) => {
          const result = resolveReview(next, c.id, all[i], day);
          next = result.state;
          if (result.rescued) rescued++;
        });
        return next;
      });
      // Repasar cuenta para la racha aunque no se rescate ninguna tarjeta.
      const reward = game.award("review", "Repaso exprés", { count: rescued, add, ...pilot }, undefined, true);
      setSummary({ ...base, passed: right === total, reward });
      return;
    }
    // Lo que corregiste en la segunda oportunidad vuelve más tarde que lo que no.
    const again = wrongIds.filter((id) => !fixedIds.includes(id));
    const later = wrongIds.filter((id) => fixedIds.includes(id));
    if (again.length) game.update((s) => scheduleReview(s, again, day));
    if (later.length) game.update((s) => scheduleReview(s, later, day, 1));
    if (mode === "season") {
      // Cuenta para la insignia con 2 de 4; si no, es práctica y se puede intentar otra vez.
      const passed = right >= seasonPass;
      if (passed) game.update((s) => ({ ...s, seasonDay: day }));
      const reward = game.award(
        passed ? "season" : "practice",
        `Temporada: ${season.name}`,
        { correct: right, perfect: right === total, add, ...pilot },
        undefined,
        true,
      );
      setSummary({ ...base, passed, reward });
      return;
    }
    if (mode === "event") {
      // El trofeo se gana con 2 de 3; si no, cuenta como práctica y se puede intentar otra vez.
      const passed = right >= eventPass;
      if (passed) game.update((s) => ({ ...s, eventWeek: weekOf(day) }));
      const reward = game.award(
        passed ? "event" : "practice",
        "Evento del emprendimiento",
        { correct: right, perfect: right === total, add, ...pilot },
        undefined,
        true,
      );
      setSummary({ ...base, passed, reward });
      return;
    }
    if (mode === "chest") {
      const passed = right >= chestPass;
      if (passed)
        game.update((s) => ({
          ...s,
          chestWeek: weekOf(day),
          chestSundays: isSunday(day) && !s.chestSundays.includes(day) ? [...s.chestSundays, day] : s.chestSundays,
        }));
      const reward = game.award(
        passed ? "chest" : "practice",
        "Cofre semanal",
        { correct: right, perfect: right === total, add, ...pilot },
        undefined,
        true,
      );
      setSummary({ ...base, passed, reward });
      return;
    }
    if (mode === "class") {
      // Solo el primer intento de la semana cuenta para el grupo; los demás son práctica.
      const student = game.state.classroom;
      const counted = game.state.classWeek;
      const classFirst =
        Boolean(student) &&
        !isOwnClass(game.state) &&
        !(counted && student && counted.code === student.code && counted.week === classWeek);
      if (classFirst && student)
        game.update((s) => ({ ...s, classWeek: { code: student.code, week: classWeek, right, total } }));
      const reward = game.award(
        "practice",
        "Reto de la clase",
        { correct: right, perfect: right === total, add: { ...add, classRounds: 1 }, ...pilot },
        undefined,
        true,
      );
      setSummary({ ...base, passed: true, reward, classFirst });
      return;
    }
    const first = game.state.dailyDone !== day;
    if (first) game.update((s) => ({ ...s, dailyDone: day }));
    const reward = game.award(
      first ? "daily" : "practice",
      formats[format].name,
      { perfect: right === total, correct: right, add, ...pilot },
      undefined,
      true,
    );
    setSummary({ ...base, passed: true, reward });
  }

  function next() {
    setAnswered(null);
    if (index + 1 < deck.length) {
      setIndex(index + 1);
      return;
    }
    // Segunda oportunidad: los que fallaste vuelven una vez, con otras cifras si hay números.
    const wrong = cards.filter((_, i) => !results[i]);
    if (!retrying && wrong.length && mode !== "review") {
      setRetries(retryCards(cards, results, day, round));
      setIndex(index + 1);
      return;
    }
    finish(results);
  }

  function restart(nextFormat?: Format) {
    if (nextFormat) setFormat(nextFormat);
    setDuel(null);
    setFixedIds([]);
    setRound((r) => r + 1);
    setIndex(0);
    setResults([]);
    setRetries([]);
    setFixed(0);
    setAnswered(null);
    setSummary(null);
  }

  if (mode === "season" && seasonDoneThisWeek(game.state.seasonDay, day) && !summary)
    return (
      <article className="round">
        <h1 ref={titleRef} tabIndex={-1}>
          {season.icon} Reto de temporada hecho
        </h1>
        <p>
          Ya jugaste el reto de «{season.name}» de esta semana. La próxima semana (o el día 1, si empieza un mes) llega
          otra ronda del tema, con otra mezcla y otras cifras.
        </p>
        <SeasonGoal game={game} />
        <a className="primary" href={gameRoutes.daily}>
          Ir al reto del día <span aria-hidden="true">→</span>
        </a>
      </article>
    );

  if (mode === "event" && game.state.eventWeek === weekOf(day) && !summary)
    return (
      <article className="round">
        <h1 ref={titleRef} tabIndex={-1}>
          {venture.icon} Evento resuelto
        </h1>
        <p>Tu {venture.name.toLowerCase()} ya resolvió el evento de esta semana. El lunes llega uno nuevo.</p>
        <a className="primary" href={gameRoutes.me}>
          Ver mi emprendimiento <span aria-hidden="true">→</span>
        </a>
      </article>
    );

  if (mode === "chest" && game.state.chestWeek === weekOf(day) && !summary)
    return (
      <article className="round">
        <h1 ref={titleRef} tabIndex={-1}>
          🧰 Cofre abierto
        </h1>
        <p>Ya abriste el cofre de esta semana. Vuelve el lunes por uno nuevo.</p>
        <a className="primary" href={gameRoutes.daily}>
          Ir al reto del día <span aria-hidden="true">→</span>
        </a>
      </article>
    );

  if (!card && !summary)
    return (
      <article className="round">
        <h1 ref={titleRef} tabIndex={-1}>
          {mode === "review" ? "🔁 Nada que repasar" : title}
        </h1>
        <p>
          {mode === "review"
            ? "No tienes tarjetas pendientes. Los errores de los retos vuelven aquí al día siguiente y después a los 3, 7, 14 y 30 días."
            : "No hay tarjetas para esta ronda."}
        </p>
        <a className="primary" href={gameRoutes.daily}>
          Ir al reto del día <span aria-hidden="true">→</span>
        </a>
      </article>
    );

  if (summary) {
    const { reward } = summary;
    const streak = currentStreak(game.state, day);
    const goal = todayProgress(game.state, day);
    const chestFailed = mode === "chest" && !summary.passed;
    const chestOpened = mode === "chest" && summary.passed;
    const eventWon = mode === "event" && summary.passed;
    const eventLost = mode === "event" && !summary.passed;
    const shopName = venture.name.toLowerCase();
    const seasonLost = mode === "season" && !summary.passed;
    const badge = reward?.achievements.find((id) => id.startsWith("temporada-"));
    const celebrate = summary.right > 0 && !chestFailed && !eventLost && !seasonLost;
    const tomorrow = formats[formatFor(addDays(day, 1))];
    const nextPractice = practiceList[(practiceList.indexOf(format) + 1) % practiceList.length];
    const heading = mode === "class"
      ? summary.classFirst
        ? "¡Reto de la clase listo!"
        : "Práctica del reto de la clase"
      : reward?.streakMilestone
      ? `¡${reward.streakMilestone} días de racha!`
      : chestOpened
        ? "¡Cofre abierto!"
        : badge
          ? `¡Insignia de ${monthNames[Number(badge.slice(-2)) - 1]}!`
          : eventWon
          ? `¡Tu ${shopName} superó el imprevisto!`
          : eventLost
            ? "El imprevisto le costó caro a tu negocio"
            : reward?.questsComplete
              ? "¡3 de 3 misiones!"
              : chestFailed
          ? "¡Casi! El cofre sigue cerrado"
          : summary.right === summary.total
              ? "¡Perfecto!"
              : summary.right === 0
                ? "Hoy tocó aprender"
                : "¡Ronda completa!";
    const myDuel: Duel = { format, key: roundKey, reach, right: summary.right, total: summary.total };
    return (
      <article
        className={reward?.streakMilestone || chestOpened || eventWon ? "round done big" : "round done"}
      >
        {celebrate && (
          <div className="confetti" aria-hidden="true">
            {Array.from(
              reward?.streakMilestone
                ? "🔥🎉🔥✨🔥"
                : chestOpened
                  ? "🧰🛡️✨🎉⭐"
                  : eventWon
                    ? `${venture.icon}🏆✨🎉⭐`
                    : reward?.questsComplete
                      ? "🏅✨🎉🏅⭐"
                      : "🎉✨💰🎯⭐",
            ).map((e, i) => (
              <span key={i}>{e}</span>
            ))}
          </div>
        )}
        <h1 ref={titleRef} tabIndex={-1}>
          {heading}
        </h1>
        <p className="score">
          {summary.right}/{summary.total} correctas
        </p>
        {summary.duel && (
          <p className={summary.right >= summary.duel.right ? "duel-result win" : "duel-result"}>
            {summary.right > summary.duel.right
              ? `¡Le ganaste a tu amigo! Hizo ${summary.duel.right}/${summary.duel.total}.`
              : summary.right === summary.duel.right
                ? `Empate: tu amigo también hizo ${summary.duel.right}/${summary.duel.total}.`
                : `Tu amigo hizo ${summary.duel.right}/${summary.duel.total}. ¡La revancha es mañana!`}
          </p>
        )}
        <div className="me-grid">
          <div className="stat">
            <span aria-hidden="true">🔥</span>
            <strong>{streak}</strong>
            <small>{streak === 1 ? "día de racha" : "días de racha"}</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🎯</span>
            <strong>
              {Math.min(goal.done, goal.goal)}/{goal.goal}
            </strong>
            <small>meta de hoy</small>
          </div>
        </div>
        <WeekStrip game={game} />
        <ul className="round-notes">
          {reward?.goalReached && <li>🎯 ¡Meta del día cumplida!</li>}
          {reward?.questsComplete && <li>🏅 ¡Completaste las 3 misiones del día!</li>}
          {eventWon && (
            <li>
              {venture.icon} Tu {shopName} suma un trofeo a la vitrina: {trophyText(game.state.counters.eventsDone)}.
            </li>
          )}
          {mode === "season" && summary.passed && (
            <li>
              {season.icon} Reto de temporada listo. <SeasonGoal game={game} inline />
            </li>
          )}
          {seasonLost && (
            <li>
              Acierta {seasonPass} de 4 para que el reto cuente para la insignia. Puedes intentarlo otra vez, con otra mezcla.
            </li>
          )}
          {eventLost && (
            <li>
              Necesitas {eventPass} de 3 para ganar el trofeo. Puedes intentarlo otra vez esta semana, con otras cifras.
            </li>
          )}
          {chestOpened && reward?.freezeEarned && <li>🛡️ Premio del cofre: un protector de racha.</li>}
          {chestOpened && reward?.freezeFull && (
            <li>
              🛡️ Ya tienes {maxFreezes} protectores, el máximo.
            </li>
          )}
          {!chestOpened && reward?.freezeEarned && <li>🛡️ Ganaste un protector de racha.</li>}
          {reward?.achievements.map((id) => {
            const a = achievementById.get(id);
            return a ? (
              <li key={id}>
                {a.icon} Logro: <strong>{a.title}</strong>. {a.cheer}
              </li>
            ) : null;
          })}
          {summary.retried > 0 && (
            <li>
              💪 En la segunda oportunidad corregiste {summary.fixed} de {summary.retried}.
            </li>
          )}
          {summary.right < summary.total && mode !== "review" && (
            <li>🔁 Tus errores vuelven mañana en el Repaso exprés, con otras cifras cuando hay números. Así se aprende.</li>
          )}
          {mode === "review" && summary.right < summary.total && <li>🔁 Las que fallaste vuelven mañana.</li>}
          {mode === "review" && summary.right > 0 && <li>🦉 Cada tarjeta que aciertas vuelve más adelante, hasta 30 días.</li>}
          {chestFailed && <li>Necesitas {chestPass} de 10. Puedes intentarlo otra vez con preguntas nuevas.</li>}
        </ul>
        {mode === "class" && <ClassRoundNote game={game} first={summary.classFirst ?? false} />}
        {setupAt === round && <Onboarding game={game} onDone={() => setSetupAt(null)} />}
        {mode === "daily" && (
          <p className="tomorrow">
            Mañana toca {tomorrow.icon} <strong>{tomorrow.name}</strong>. ¡Te esperamos!
          </p>
        )}
        <div className="round-next">
          <a className="primary" href="#">
            Continuar <span aria-hidden="true">→</span>
          </a>
          {mode === "daily" && (
            <a
              className="ghost share"
              target="_blank"
              rel="noopener"
              href={whatsappLink(challengeText(formats[format].name, summary.right, summary.total, duelLink(myDuel)))}
            >
              💬 Reta a un amigo con esta misma ronda
            </a>
          )}
          {mode === "daily" && (
            <button className="ghost" onClick={() => restart(nextPractice)}>
              {formats[nextPractice].icon} Otra ronda: {formats[nextPractice].name}
            </button>
          )}
          {mode === "class" && (
            <button className="ghost" onClick={() => restart()}>
              Practicar otra vez (no cambia tu resultado)
            </button>
          )}
          {(chestFailed || eventLost || seasonLost) && (
            <button className="ghost" onClick={() => restart()}>
              Intentar otra vez
            </button>
          )}
        </div>
      </article>
    );
  }

  const done = index + (answered === null ? 0 : 1);
  // La barra mide la ronda; la segunda oportunidad no la hace retroceder (queda llena).
  const barDone = Math.min(done, cards.length);
  const retryNumber = index - cards.length + 1;
  return (
    <article className="round">
      <div className="round-head">
        <p className="eyebrow">
          <i />{" "}
          {mode === "chest"
            ? "COFRE SEMANAL"
            : mode === "review"
              ? "REPASO EXPRÉS"
              : mode === "event"
                ? "MI EMPRENDIMIENTO"
                : mode === "season"
                  ? `TEMPORADA DE ${monthNames[season.month - 1].toUpperCase()}`
                : mode === "class"
                  ? "RETO DE LA CLASE"
                : duel
                ? "RETO DE UN AMIGO"
                : practice
                  ? "PRÁCTICA"
                  : "RETO DEL DÍA"}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={cards.length}
          aria-valuenow={barDone}
          aria-valuetext={retrying ? `Ronda completa · segunda oportunidad ${retryNumber} de ${retries.length}` : `${barDone} de ${cards.length}`}
          aria-label="Avance de la ronda"
        >
          <span style={{ width: `${(barDone / cards.length) * 100}%` }} />
        </div>
      </div>
      <h1 ref={titleRef} tabIndex={-1}>
        {title}
      </h1>
      {mode === "season" && index === 0 && answered === null && (
        <p className="pitch">
          {season.pitch} <SeasonGoal game={game} inline />
        </p>
      )}
      {mode === "daily" && index === 0 && answered === null && (
        <p className="pitch">
          {duel
            ? `Tu amigo hizo ${duel.right}/${duel.total} en esta misma ronda. ¿Lo superas?`
            : formats[format].pitch}
        </p>
      )}
      {retrying && (
        <p className="retry-banner">🔁 Segunda oportunidad ({retryNumber} de {retries.length}) con lo que fallaste. No cambia tu puntaje, pero sí lo que aprendes.</p>
      )}
      <CardView key={card.id + index + round} card={card} pack={pack} answered={answered} onAnswer={answer} />
      <LiveFeedback watch={answered === null ? null : `${index}:${answered}`} />
      {answered !== null && (
        <button className="primary next" onClick={next} autoFocus>
          {index + 1 >= deck.length && (retrying || mode === "review" || results.every(Boolean)) ? "Ver resultado" : "Siguiente"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}

/**
 * Región de anuncio fija de la ronda: existe desde el principio, así el lector de pantalla
 * dice «¡Bien!» o «Esta vez no» con la explicación aunque el foco salte a «Siguiente».
 */
export function LiveFeedback({ watch }: { watch: unknown }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const boxes = document.querySelectorAll(".round .feedback");
      const text = boxes[boxes.length - 1]?.textContent ?? "";
      setSaid(text.replace(/[✓✗]/g, "").replace(/\s+/g, " ").trim());
    }, 120);
    return () => window.clearTimeout(timer);
  }, [watch]);
  return (
    <p className="sr-only" role="status" aria-live="polite">
      {said}
    </p>
  );
}

export function Feedback({ correct, title, text, extra }: { correct: boolean; title?: string; text: string; extra?: string }) {
  return (
    <div className={correct ? "feedback right" : "feedback wrong"}>
      <strong>{correct ? "✓ ¡Bien!" : "✗ Esta vez no"}</strong>
      {extra && <span className="why">{extra}</span>}
      {title && <span className="clue">{title}</span>}
      <span>{text}</span>
    </div>
  );
}

interface ViewProps {
  pack: CountryPack;
  answered: boolean | null;
  onAnswer: (correct: boolean) => void;
}

function CardView({ card, pack, answered, onAnswer }: ViewProps & { card: Card }) {
  const [choice, setChoice] = useState<string | null>(null);
  const money = (dollars: number) => local(dollars, pack);
  const choose = (value: string, correct: boolean) => {
    if (answered !== null) return;
    setChoice(value);
    onAnswer(correct);
  };
  const btn = (value: string, label: string, correct: boolean) => (
    <button
      key={value}
      className={answered === null ? "" : correct ? "is-right" : choice === value ? "is-wrong" : "is-faded"}
      disabled={answered !== null}
      onClick={() => choose(value, correct)}
    >
      {label}
    </button>
  );

  if (card.kind === "scam") {
    const { item } = card;
    return (
      <>
        <div className="message">
          <span className="channel">
            {item.channel} · {item.from}
          </span>
          <p>{fill(item.message, pack)}</p>
        </div>
        <p className="question">¿Estafa o mensaje seguro?</p>
        <div className="choices two">
          {btn("estafa", "🚨 Estafa", item.scam)}
          {btn("seguro", "✅ Seguro", !item.scam)}
        </div>
        {answered !== null && <Feedback correct={answered} title={fill(item.clue, pack)} text={fill(item.explanation, pack)} />}
      </>
    );
  }
  if (card.kind === "myth") {
    const { item } = card;
    return (
      <>
        <blockquote className="statement">«{fill(item.statement, pack)}»</blockquote>
        <div className="choices two">
          {btn("mito", "🙅 Mito", !item.truth)}
          {btn("realidad", "✔️ Realidad", item.truth)}
        </div>
        {answered !== null && (
          <Feedback correct={answered} title={item.truth ? "Es realidad." : "Es un mito."} text={fill(item.explanation, pack)} />
        )}
      </>
    );
  }
  if (card.kind === "quick") {
    const { item } = card;
    const wrongIndex = choice === null ? -1 : item.wrong.indexOf(choice);
    const why = wrongIndex >= 0 && item.whyWrong ? fill(item.whyWrong[wrongIndex], pack) : undefined;
    return (
      <>
        <p className="question">{fill(item.prompt, pack)}</p>
        <div className="choices">{card.options.map((o) => btn(o, fill(o, pack), o === item.correct))}</div>
        {answered !== null && <Feedback correct={answered} extra={why} text={fill(item.explanation, pack)} />}
      </>
    );
  }
  if (card.kind === "offer") {
    const d = card.data;
    const total = d.installments * d.payment;
    const discount = d.variant === "discount";
    return (
      <>
        {d.item && (
          <p className="facts">
            🧾 Tu proveedor te ofrece el pedido: <strong>{d.item}</strong>
          </p>
        )}
        <div className="duel">
          <div className="side">
            <small>Opción A · Contado{discount ? ` con ${d.discount} % de descuento` : ""}</small>
            <strong>{money(d.price)}</strong>
            <span>pagas hoy</span>
          </div>
          <span className="vs" aria-hidden="true">
            VS
          </span>
          <div className="side">
            <small>Opción B · Cuotas{d.zeroInterest ? " «sin interés»" : ""}</small>
            <strong>
              {d.installments} × {money(d.payment)}
            </strong>
            <span>
              {discount
                ? `al precio de lista: ${money(d.list)}`
                : d.fee > 0
                  ? `+ cargo único de gestión ${money(d.fee)}`
                  : "sin cargos extra"}
            </span>
          </div>
        </div>
        <p className="question">¿Cuánto pagas de más si eliges las cuotas?</p>
        <div className="choices three">{d.options.map((o) => btn(String(o), money(o), o === d.extra))}</div>
        {answered !== null && (
          <Feedback
            correct={answered}
            title={
              discount
                ? `${d.installments} × ${money(d.payment)} = ${money(total)}, contra ${money(d.price)} de contado: ${money(d.extra)} de más.`
                : `${d.installments} × ${money(d.payment)} = ${money(total)}${d.fee ? ` + ${money(d.fee)} = ${money(total + d.fee)}` : ""}, menos ${money(d.price)}: ${money(d.extra)} de más.`
            }
            text={`${discount ? "«Sin interés» no significa sin costo: pierdes el descuento. " : ""}Equivale a un costo de ${d.annualRate} % al año: eso mide ${pack.costRate}. ${d.item ? "Si la caja del negocio alcanza, pagar hoy es ganancia directa; si no, las cuotas cuidan la caja, pero ya sabes cuánto cuestan." : "Si tienes el dinero y los precios suben poco, el contado gana; con inflación alta, compara ese costo con cuánto suben los precios."}`}
          />
        )}
      </>
    );
  }
  if (card.kind === "fee") return <FeeView data={card.data} pack={pack} answered={answered} onAnswer={onAnswer} />;
  if (card.kind === "emergency") {
    const d = card.data;
    const label = (v: number) => (d.ask === "months" ? `${v} ${v === 1 ? "mes" : "meses"}` : money(v));
    return (
      <>
        <div className="roulette">
          <span className="wheel" aria-hidden="true">
            {d.icon}
          </span>
          <div>
            <small>
              {d.owner === "negocio" ? "Esta semana pasó algo en tu negocio…" : "Hoy pasó algo que no estaba en el plan…"}
            </small>
            <strong>{d.event}</strong>
            <span>Cuesta {money(d.cost)}</span>
          </div>
        </div>
        <p className="facts">
          {d.owner === "negocio" ? "Fondo de reserva del negocio" : "Tu fondo de emergencia"}:{" "}
          <strong>{money(d.fund)}</strong> · {d.owner === "negocio" ? "El negocio aparta" : "Ahorras"}{" "}
          <strong>{money(d.save)}</strong> al mes
        </p>
        <p className="question">
          {d.ask === "months"
            ? "El fondo alcanza. Si lo usas, ¿cuántos meses tardas en reponerlo?"
            : "El fondo no alcanza. ¿Cuánto te falta?"}
        </p>
        <div className="choices three">{d.options.map((o) => btn(String(o), label(o), o === d.answer))}</div>
        {answered !== null && (
          <Feedback
            correct={answered}
            title={
              d.ask === "months"
                ? `${money(d.cost)} ÷ ${money(d.save)} al mes = ${label(d.answer)} (redondeando hacia arriba)`
                : `${money(d.cost)} − ${money(d.fund)} = ${money(d.answer)}`
            }
            text={
              d.owner === "negocio"
                ? d.ask === "months"
                  ? "Para eso es la reserva del negocio: la usas y la repones con las ventas. La meta es cubrir de 3 a 6 meses de gastos fijos del negocio (alquiler, servicios, sueldos)."
                  : "No lo cubras con tu fondo personal ni con tu tarjeta personal: mezclar cuentas esconde si el negocio de verdad gana dinero. Pide plazo al proveedor o al técnico, o usa las ventas de los próximos días, y anota esa deuda en la caja del negocio."
                : d.ask === "months"
                  ? "Para eso existe el fondo: lo usas sin culpa y lo repones poco a poco. La meta es juntar de 3 a 6 meses de gastos."
                  : "Para lo que falta, busca lo más barato: negociar cuotas sin recargo o recortar gastos del mes antes que una tarjeta o un préstamo caro. Y después, a reconstruir el fondo."
            }
          />
        )}
      </>
    );
  }
  if (card.kind === "sort") return <SortView data={card.data} pack={pack} answered={answered} onAnswer={onAnswer} />;
  if (card.kind === "worth") {
    const d: WorthData = card.data;
    const worth = netWorth(d);
    const signed = (v: number) => (v < 0 ? "−" : "") + money(Math.abs(v));
    return (
      <>
        <p className="question">Ya está ordenado. Con esto, ¿cuál es tu patrimonio?</p>
        <ul className="sortlist">
          {d.items.map((item) => (
            <li key={item.name}>
              <span>
                {item.name}
                <strong>{money(item.amount)}</strong>
              </span>
              <span className={item.side === "tengo" ? "tag has" : "tag owes"}>{item.side === "tengo" ? "Tengo" : "Debo"}</span>
            </li>
          ))}
        </ul>
        <div className="choices three">{d.options.map((o) => btn(String(o), signed(o), o === d.answer))}</div>
        {answered !== null && (
          <Feedback
            correct={answered}
            title={`Tienes ${money(worth.has)} − debes ${money(worth.owes)} = ${signed(worth.net)}`}
            text={
              worth.net < 0
                ? "Un patrimonio negativo es común al empezar, sobre todo con estudios o compras a cuotas. Cada deuda que pagas lo sube, igual que cada ahorro."
                : "Patrimonio es lo que te quedaría si vendieras lo que tienes y pagaras todo lo que debes. Lo que gastas en el día a día no lo cambia; ahorrar y bajar deudas sí."
            }
          />
        )}
      </>
    );
  }
  return <CartView data={card.data} pack={pack} answered={answered} onAnswer={onAnswer} />;
}

function FeeView({ data, pack, answered, onAnswer }: ViewProps & { data: FeeData }) {
  const [tapped, setTapped] = useState<number | null>(null);
  return (
    <>
      <div className="receipt">
        <p className="receipt-title">
          <span aria-hidden="true">{data.icon}</span> {data.title}
        </p>
        <p className="question">Toca la línea que esconde un costo.</p>
        <ul>
          {data.lines.map((line, i) => (
            <li key={line.label}>
              <button
                className={
                  answered === null ? "" : i === data.hidden ? "is-right" : tapped === i ? "is-wrong" : "is-faded"
                }
                disabled={answered !== null}
                onClick={() => {
                  setTapped(i);
                  onAnswer(i === data.hidden);
                }}
              >
                <span>{line.label}</span>
                {line.amount !== undefined && (
                  <strong>
                    {line.sign ?? ""}
                    {local(line.amount, pack)}
                  </strong>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {answered !== null && <Feedback correct={answered} title={fill(data.clue, pack)} text={fill(data.explanation, pack)} />}
    </>
  );
}

function SortView({ data, pack, answered, onAnswer }: ViewProps & { data: SortData }) {
  const [sides, setSides] = useState<Record<string, "tengo" | "debo">>({});
  const all = data.items.every((i) => sides[i.name]);
  const worth = netWorth(data);
  const wrong = data.items.filter((i) => sides[i.name] && sides[i.name] !== i.side);
  return (
    <>
      <p className="question">¿Es algo que tienes o algo que debes? Clasifica cada uno.</p>
      <ul className="sortlist">
        {data.items.map((item) => {
          const mine = sides[item.name];
          const state = answered === null ? "" : mine === item.side ? " is-right" : " is-wrong";
          return (
            <li key={item.name} className={state.trim()}>
              <span>
                {item.name}
                <strong>{local(item.amount, pack)}</strong>
              </span>
              <span className="sides" role="group" aria-label={item.name}>
                {(["tengo", "debo"] as const).map((side) => (
                  <button
                    key={side}
                    aria-pressed={mine === side}
                    disabled={answered !== null}
                    onClick={() => setSides({ ...sides, [item.name]: side })}
                  >
                    {side === "tengo" ? "Tengo" : "Debo"}
                  </button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      {answered === null && (
        <button className="primary" disabled={!all} onClick={() => onAnswer(wrong.length === 0)}>
          Comprobar
        </button>
      )}
      {answered !== null && (
        <Feedback
          correct={answered}
          extra={wrong.length ? `Revisa: ${wrong.map((i) => `${i.name} es algo que ${i.side === "tengo" ? "tienes" : "debes"}`).join("; ")}.` : undefined}
          title={`Tienes ${local(worth.has, pack)} − debes ${local(worth.owes, pack)} = patrimonio de ${worth.net < 0 ? "−" : ""}${local(Math.abs(worth.net), pack)}`}
          text="Lo que te deben cuenta como tuyo porque lo vas a cobrar; un recibo por pagar es deuda aunque todavía no venza. Si el patrimonio sale negativo, bajar deudas vale tanto como ganar más."
        />
      )}
    </>
  );
}

function CartView({ data, pack, answered, onAnswer }: ViewProps & { data: CartData }) {
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const grade = gradeCart(data, chosen);
  const list = data.list.length > 1 ? `${data.list.slice(0, -1).join(", ")} y ${data.list[data.list.length - 1]}` : data.list[0];
  return (
    <>
      <p className="question">
        Tu lista: <strong>{list}</strong>. Tienes {local(data.budget, pack)}. Elige una versión de cada uno y, si
        sobra, date un gusto.
      </p>
      <ul className="cart">
        {data.items.map((item) => {
          const on = chosen.has(item.name);
          return (
            <li key={item.name} className={item.need ? "" : "treat"}>
              <button
                aria-pressed={on}
                disabled={answered !== null}
                onClick={() => {
                  const next = new Set(chosen);
                  if (on) next.delete(item.name);
                  else next.add(item.name);
                  setChosen(next);
                }}
              >
                <span className="cart-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span>
                  {item.name}
                  {item.deal && <em className="deal">{item.deal}</em>}
                </span>
                <strong>{local(item.price, pack)}</strong>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={grade.over > 0 ? "cart-total over" : "cart-total"}>
        En el carrito: <strong>{local(grade.total, pack)}</strong> de {local(data.budget, pack)}
      </p>
      {answered === null && (
        <button className="primary" disabled={chosen.size === 0} onClick={() => onAnswer(grade.passed)}>
          Pagar en caja
        </button>
      )}
      {answered !== null && (
        <Feedback
          correct={answered}
          title={
            grade.missing.length
              ? `Faltó: ${grade.missing.join(", ")}.`
              : grade.over > 0
                ? `Te pasaste por ${local(grade.over, pack)}.`
                : "Toda tu lista y dentro del presupuesto."
          }
          text={`Con las marcas del súper la lista cuesta ${local(grade.cheapest, pack)}; te quedaban ${local(data.budget - grade.cheapest, pack)} para gustos. Primero la lista, después las ofertas${
            data.items.some((i) => i.deal) ? ": un 2×1 o un 3×2 solo ahorra si ibas a comprar todo eso." : "."
          }`}
        />
      )}
    </>
  );
}
