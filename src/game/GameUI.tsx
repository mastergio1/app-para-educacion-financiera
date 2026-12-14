import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { catalog } from "../curriculum/catalog.ts";
import type { Entry } from "../curriculum/catalog.ts";
import {
  achievementById,
  achievements,
  masteredInPillar,
  pillarNames,
} from "./achievements.ts";
import type { Marks } from "./achievements.ts";
import {
  calendar,
  currentStreak,
  dueReviews,
  goals,
  isSunday,
  levelOf,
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
  formatFor,
  formats,
  gradeCart,
} from "./daily.ts";
import type { Card, Format } from "./daily.ts";
import { fill, local, packById, packs, usd } from "./locale.ts";
import type { CountryPack } from "./locale.ts";
import { today } from "./useGame.ts";
import { challengeText, reminderIcs, whatsappLink } from "./social.ts";
import type { Game, Toast } from "./useGame.ts";
import "./game.css";

type TitleRef = RefObject<HTMLHeadingElement | null>;
export const gameRoutes = { me: "#yo", daily: "#reto", chest: "#cofre", review: "#repaso" };

// ---------- Barra del juego (cabecera) ----------

export function GameBar({ game }: { game: Game }) {
  const day = today();
  const streak = currentStreak(game.state, day);
  const level = levelOf(game.state.xp);
  const goal = todayProgress(game.state, day);
  const lit = game.state.activeDays.includes(day);
  return (
    <a
      className="gamebar"
      href={gameRoutes.me}
      aria-label={`Mi juego: racha de ${streak} ${streak === 1 ? "día" : "días"}, ${game.state.xp} puntos, nivel ${level.name}, meta de hoy ${Math.min(goal.done, goal.goal)} de ${goal.goal}`}
    >
      <span className={lit ? "chip streak lit" : "chip streak"} aria-hidden="true">
        🔥 {streak}
      </span>
      <span className="chip xp" aria-hidden="true">
        ⚡ {game.state.xp}
      </span>
      <span className="chip goal" aria-hidden="true">
        <Ring value={Math.min(1, goal.done / goal.goal)} />
        {Math.min(goal.done, goal.goal)}/{goal.goal}
      </span>
      {game.state.unseen.length > 0 && <span className="dot" aria-hidden="true" />}
    </a>
  );
}

function Ring({ value }: { value: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <circle cx="9" cy="9" r={r} />
      <circle cx="9" cy="9" r={r} className="fill" strokeDasharray={`${value * c} ${c}`} />
    </svg>
  );
}

// ---------- Avisos de recompensa ----------

/** Avisos breves que no bloquean la pantalla: el usuario puede seguir tocando. */
export function Toasts({ game }: { game: Game }) {
  return (
    <div className="toasts" aria-live="polite">
      {game.toasts.map((t) => (
        <ToastCard key={t.id} toast={t} />
      ))}
    </div>
  );
}

function ToastCard({ toast }: { toast: Toast }) {
  const { reward } = toast;
  const lines: string[] = [];
  if (reward.lostStreak > 0) lines.push(`Tu racha anterior fue de ${reward.lostStreak} días. ¡Arrancamos otra!`);
  if (reward.usedFreezes > 0)
    lines.push(`🛡️ ${reward.usedFreezes === 1 ? "Un protector salvó" : `${reward.usedFreezes} protectores salvaron`} tu racha.`);
  if (reward.streakMilestone) lines.push(`🔥 ¡${reward.streakMilestone} días de racha!`);
  else if (reward.firstOfDay) lines.push(`🔥 Racha: ${reward.streak} ${reward.streak === 1 ? "día" : "días"}`);
  if (reward.goalReached) lines.push("🎯 ¡Meta del día cumplida!");
  if (reward.freezeEarned) lines.push("🛡️ Ganaste un protector de racha");
  if (reward.levelUp) lines.push(`⬆️ Subiste a nivel ${reward.levelUp}`);
  for (const id of reward.achievements) {
    const a = achievementById.get(id);
    if (a) lines.push(`${a.icon} Logro: ${a.title}`);
  }
  const big = reward.streakMilestone || reward.levelUp || reward.achievements.length > 0;
  return (
    <div className={big ? "toast big" : "toast"}>
      {reward.xp > 0 && (
        <strong>
          +{reward.xp} XP <span>· {toast.label}</span>
        </strong>
      )}
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </div>
  );
}

// ---------- Ruta: siguiente módulo ----------

export function nextModule(marks: Marks, available: Entry[]) {
  return available.find((e) => marks.get(e.prefix + "mastered") !== "1") ?? null;
}

// ---------- Tarjeta «Tu día» en el inicio ----------

export function TodayCard({ game, marks, available }: { game: Game; marks: Marks; available: Entry[] }) {
  const day = today();
  const { state } = game;
  const streak = currentStreak(state, day);
  const goal = todayProgress(state, day);
  const reviews = dueReviews(state, day).length;
  const next = nextModule(marks, available);
  const format = formats[formatFor(day)];
  const dailyDone = state.dailyDone === day;
  const chestOpen = state.chestWeek === weekOf(day);
  return (
    <section className="today" aria-labelledby="today-title">
      <div className="today-top">
        <div>
          <p className="eyebrow">
            <i /> TU DÍA
          </p>
          <h2 id="today-title">
            {resting(state, day)
              ? "Modo descanso activo 😴"
              : goal.met
                ? "¡Meta cumplida! 🎉"
                : streak > 0
                  ? `Racha de ${streak} ${streak === 1 ? "día" : "días"}. ¡Sigue!`
                  : "Empieza tu racha hoy"}
          </h2>
        </div>
        <div className="today-flame" aria-hidden="true">
          <span>🔥</span>
          <strong>{streak}</strong>
        </div>
      </div>
      <div className="goalbar" aria-label={`Meta de hoy: ${Math.min(goal.done, goal.goal)} de ${goal.goal} actividades`}>
        <span style={{ width: `${Math.min(100, (goal.done / goal.goal) * 100)}%` }} />
      </div>
      <p className="today-meta">
        Meta de hoy: {Math.min(goal.done, goal.goal)}/{goal.goal} · 🛡️ {state.freezes} {state.freezes === 1 ? "protector" : "protectores"} · Nivel {levelOf(state.xp).name}
      </p>
      {!state.onboarded && <Onboarding game={game} />}
      <div className="today-actions">
        <a className="today-main" href={gameRoutes.daily}>
          <span className="big-icon" aria-hidden="true">{format.icon}</span>
          <span>
            <strong>{dailyDone ? "Practicar otra ronda" : "Reto del día"}</strong>
            <small>{dailyDone ? "Ya hiciste el de hoy ✓" : `${format.name} · 1 minuto`}</small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        {next && (
          <a className="today-next" href={next.route}>
            <span className="big-icon" aria-hidden="true">📘</span>
            <span>
              <strong>Continuar mi ruta</strong>
              <small>
                Módulo {next.number}: {next.title}
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
        {reviews > 0 && (
          <a className="today-next" href={gameRoutes.review}>
            <span className="big-icon" aria-hidden="true">🔁</span>
            <span>
              <strong>Repaso exprés</strong>
              <small>
                {reviews} {reviews === 1 ? "tarjeta para rescatar" : "tarjetas para rescatar"}
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
        <a className="today-next" href={gameRoutes.chest}>
          <span className="big-icon" aria-hidden="true">🧰</span>
          <span>
            <strong>Cofre semanal</strong>
            <small>{chestOpen ? "Abierto esta semana ✓" : `10 preguntas · acierta ${chestPass} y ábrelo`}</small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

function Onboarding({ game }: { game: Game }) {
  return (
    <div className="onboarding">
      <p>
        <strong>Personaliza tu ruta en 10 segundos.</strong> ¿Cuánto quieres practicar cada día?
      </p>
      <GoalPicker game={game} />
      <p>¿Dónde vives? Así mostramos tu moneda en los retos.</p>
      <CountryPicker game={game} />
      <button className="textbtn" onClick={() => game.update((s) => ({ ...s, onboarded: true }))}>
        Listo
      </button>
    </div>
  );
}

function GoalPicker({ game }: { game: Game }) {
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

function CountryPicker({ game }: { game: Game }) {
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
  { id: "cafe", name: "Café", icon: "☕" },
  { id: "ropa", name: "Tienda de ropa", icon: "👕" },
  { id: "bicis", name: "Taller de bicis", icon: "🚲" },
  { id: "diseno", name: "Estudio de diseño", icon: "🎨" },
];
const ventureParts = [
  { icon: "🧾", name: "La caja", detail: "Registras ventas y gastos." },
  { icon: "🏦", name: "La bóveda", detail: "Un fondo para imprevistos." },
  { icon: "📊", name: "La oficina", detail: "Entiendes lo que te ofrecen e inviertes el excedente." },
  { icon: "🏙️", name: "La expansión", detail: "Decides con datos si abrir otra sede." },
];

export function Venture({ game, marks }: { game: Game; marks: Marks }) {
  const venture = ventures.find((v) => v.id === game.state.venture) ?? ventures[0];
  const unlocked = [0, 1, 2, 3].map((p) => masteredInPillar(marks, p) > 0);
  const count = unlocked.filter(Boolean).length;
  return (
    <section className="venture" aria-labelledby="venture-title">
      <h2 id="venture-title">
        Mi emprendimiento: {venture.icon} {venture.name}
      </h2>
      <p>
        Cada pilar que dominas le suma una parte a tu negocio. {count}/4 partes.
      </p>
      <div className={`venture-scene parts-${count}`} aria-hidden="true">
        <span className="shop">{venture.icon}</span>
        {unlocked.map((on, i) => (
          <span key={i} className={on ? "piece on" : "piece"}>
            {ventureParts[i].icon}
          </span>
        ))}
      </div>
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

// ---------- Pantalla «Yo» ----------

export function MeScreen({ game, marks, titleRef }: { game: Game; marks: Marks; titleRef: TitleRef }) {
  const day = today();
  const { state } = game;
  const level = levelOf(state.xp);
  const streak = currentStreak(state, day);
  const restLeft = restDaysPerYear - restUsedIn(state, day);
  const unseen = useRef(new Set(state.unseen));
  useEffect(() => {
    if (state.unseen.length) game.update((s) => ({ ...s, unseen: [] }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const won = Object.keys(state.achievements).length;
  const available = achievements.filter((a) => !a.soon).length;
  return (
    <article className="me">
      <p className="eyebrow">
        <i /> YO
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        Nivel {level.number}: {level.name}
      </h1>
      <div className="levelbar" aria-label={`${state.xp} puntos`}>
        <span style={{ width: `${level.progress * 100}%` }} />
      </div>
      <p className="today-meta">
        {state.xp} XP
        {level.next ? ` · faltan ${level.toNext} para ${level.next}` : " · nivel máximo"}
      </p>

      <section className="me-grid">
        <div className="stat">
          <span aria-hidden="true">🔥</span>
          <strong>{streak}</strong>
          <small>días de racha</small>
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
          <strong>
            {won}/{available}
          </strong>
          <small>logros</small>
        </div>
      </section>

      <section aria-labelledby="cal-title">
        <h2 id="cal-title">Últimas 4 semanas</h2>
        <div className="calendar">
          {calendar(state, day).map((c) => (
            <span key={c.day} className={`cal ${c.status}`} title={c.day}>
              {c.status === "active" ? "🔥" : c.status === "frozen" ? "🛡️" : c.status === "rest" ? "😴" : ""}
            </span>
          ))}
        </div>
        <p className="small">
          🔥 día con actividad · 🛡️ salvado por un protector · 😴 descanso. Cada 7 días de racha ganas un protector
          (máximo {maxFreezes}).
        </p>
      </section>

      <section aria-labelledby="goal-title">
        <h2 id="goal-title">Meta diaria</h2>
        <GoalPicker game={game} />
      </section>

      <Reminder game={game} />

      <section aria-labelledby="rest-title">
        <h2 id="rest-title">Modo descanso</h2>
        <p className="small">
          ¿Viaje, exámenes o una semana pesada? Pausa tu racha sin culpa. Te quedan {restLeft} de {restDaysPerYear}{" "}
          días este año.
        </p>
        {resting(state, day) ? (
          <button className="ghost" onClick={() => game.update((s) => stopRest(s, day))}>
            Terminar el descanso
          </button>
        ) : (
          <div className="pills">
            {[1, 3, 7].map((n) => (
              <button key={n} disabled={restLeft < n} onClick={() => game.update((s) => startRest(s, day, n))}>
                Descansar {n} {n === 1 ? "día" : "días"}
              </button>
            ))}
          </div>
        )}
      </section>

      <Venture game={game} marks={marks} />

      <section aria-labelledby="ach-title">
        <h2 id="ach-title">Logros</h2>
        {(["Hábito", "Dominio", "Criterio", "Explorador", "Temporada"] as const).map((family) => (
          <div key={family}>
            <h3>{family}</h3>
            <ul className="badges">
              {achievements
                .filter((a) => a.family === family)
                .map((a) => {
                  const date = state.achievements[a.id];
                  const hidden = a.secret && !date;
                  return (
                    <li
                      key={a.id}
                      className={`${date ? "won" : "locked"}${unseen.current.has(a.id) ? " new" : ""}${a.soon ? " soon" : ""}`}
                    >
                      <span className="badge-icon" aria-hidden="true">
                        {hidden ? "❔" : a.icon}
                      </span>
                      <strong>{hidden ? "Logro secreto" : a.title}</strong>
                      <small>
                        {date ? a.cheer : hidden ? "Sigue jugando para descubrirlo." : a.soon ? `Próximamente · ${a.how}` : a.how}
                      </small>
                      {unseen.current.has(a.id) && <em>¡Nuevo!</em>}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="country-title">
        <h2 id="country-title">Mi país</h2>
        <p className="small">Los retos muestran precios en tu moneda con una tasa ficticia de ejemplo.</p>
        <CountryPicker game={game} />
      </section>
    </article>
  );
}

function Reminder({ game }: { game: Game }) {
  const [time, setTime] = useState(game.state.reminder ?? "20:00");
  function download() {
    const [h, m] = time.split(":").map(Number);
    const ics = reminderIcs(h, m, new Date(), location.origin + location.pathname + gameRoutes.daily);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rubicon-recordatorio.ics";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    game.update((s) => ({ ...s, reminder: time }));
  }
  return (
    <section aria-labelledby="reminder-title">
      <h2 id="reminder-title">Recordatorio diario</h2>
      <p className="small">
        Un solo aviso al día, a la hora que elijas, en el calendario de tu teléfono. Sin culpas ni spam.
        {game.state.reminder ? ` Tienes uno a las ${game.state.reminder}.` : ""}
      </p>
      <div className="pills">
        <label className="time">
          Hora{" "}
          <input type="time" value={time} onChange={(e) => setTime(e.target.value || "20:00")} />
        </label>
        <button onClick={download}>📅 Agregar a mi calendario</button>
      </div>
    </section>
  );
}

// ---------- Rondas: reto del día, cofre y repaso ----------

type Mode = "daily" | "chest" | "review";

function cardIsCalc(card: Card) {
  return card.kind === "offer" || card.kind === "cart";
}

export function RoundScreen({ game, mode, titleRef }: { game: Game; mode: Mode; titleRef: TitleRef }) {
  const day = today();
  const pack = packById(game.state.country);
  const [format, setFormat] = useState<Format>(() => {
    if (game.state.dailyDone !== day) return formatFor(day);
    const all = Object.keys(formats) as Format[];
    return all[(all.indexOf(formatFor(day)) + 1) % all.length];
  });
  const [round, setRound] = useState(0);
  const cards = useMemo<Card[]>(() => {
    if (mode === "chest") return chestRound(weekOf(day));
    if (mode === "review")
      return dueReviews(game.state, day)
        .slice(0, 6)
        .map((r) => cardFromId(r.id, day))
        .filter((c): c is Card => c !== null);
    return dailyRound(day + (round ? `#${round}` : ""), format);
    // La ronda se arma una vez por formato y número de ronda.
  }, [mode, format, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [summary, setSummary] = useState<null | { right: number; total: number; passed: boolean; xp: number }>(null);
  const card = cards[index];
  const title =
    mode === "chest" ? "Cofre semanal" : mode === "review" ? "Repaso exprés" : formats[format].name;

  function answer(correct: boolean) {
    if (answered !== null) return;
    setAnswered(correct);
    setResults((r) => [...r, correct]);
  }

  function finish(all: boolean[]) {
    const right = all.filter(Boolean).length;
    const total = cards.length;
    const wrongIds = cards.filter((_, i) => !all[i]).map((c) => c.id);
    // Cálculos seguidos sin error (para «Calculadora humana»).
    let calc = game.state.counters.calcStreak;
    cards.forEach((c, i) => {
      if (cardIsCalc(c)) calc = all[i] ? calc + 1 : 0;
    });
    const scamCards = cards.map((c, i) => [c, all[i]] as const).filter(([c]) => c.kind === "scam");
    const add = {
      calcStreak: calc - game.state.counters.calcStreak,
      scamsCaught: scamCards.filter(([c, ok]) => ok && c.kind === "scam" && c.item.scam).length,
      scamRounds: mode === "daily" && format === "scam" ? 1 : 0,
      perfectScamRounds: scamCards.length >= 3 && scamCards.every(([, ok]) => ok) ? 1 : 0,
      mythsRight: cards.filter((c, i) => c.kind === "myth" && all[i]).length,
      offersRight: cards.filter((c, i) => c.kind === "offer" && all[i]).length,
      cartsRight: cards.filter((c, i) => c.kind === "cart" && all[i]).length,
    };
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
      const reward = rescued > 0 ? game.award("review", "Repaso", { count: rescued, add }) : null;
      setSummary({ right, total, passed: right === total, xp: reward?.xp ?? 0 });
      return;
    }
    if (wrongIds.length) game.update((s) => scheduleReview(s, wrongIds, day));
    if (mode === "chest") {
      const passed = right >= chestPass;
      let xp = 0;
      if (passed) {
        game.update((s) => ({
          ...s,
          chestWeek: weekOf(day),
          chestSundays: isSunday(day) && !s.chestSundays.includes(day) ? [...s.chestSundays, day] : s.chestSundays,
        }));
        xp = game.award("chest", "Cofre semanal", { add }).xp;
      }
      setSummary({ right, total, passed, xp });
      return;
    }
    game.update((s) => ({ ...s, dailyDone: day }));
    const reward = game.award("daily", formats[format].name, { perfect: right === total, add });
    setSummary({ right, total, passed: true, xp: reward.xp });
  }

  function next() {
    if (index + 1 >= cards.length) finish(results);
    else {
      setIndex(index + 1);
      setAnswered(null);
    }
  }

  function restart(nextFormat?: Format) {
    if (nextFormat) setFormat(nextFormat);
    setRound((r) => r + 1);
    setIndex(0);
    setResults([]);
    setAnswered(null);
    setSummary(null);
  }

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
            ? "No tienes tarjetas pendientes. Los errores de los retos vuelven aquí al día siguiente, a los 3 días y a los 7."
            : "No hay tarjetas para esta ronda."}
        </p>
        <a className="primary" href={gameRoutes.daily}>
          Ir al reto del día <span aria-hidden="true">→</span>
        </a>
      </article>
    );

  if (summary) {
    const streak = currentStreak(game.state, day);
    const goal = todayProgress(game.state, day);
    const others = (Object.keys(formats) as Format[]).filter((f) => f !== format);
    return (
      <article className="round done">
        <div className="confetti" aria-hidden="true">
          {Array.from("🎉✨💰🎯⭐").map((e, i) => (
            <span key={i}>{e}</span>
          ))}
        </div>
        <h1 ref={titleRef} tabIndex={-1}>
          {mode === "chest" && !summary.passed ? "¡Casi! El cofre sigue cerrado" : summary.right === summary.total ? "¡Perfecto!" : "¡Ronda completa!"}
        </h1>
        <p className="score">
          {summary.right}/{summary.total} correctas
        </p>
        <div className="me-grid">
          <div className="stat">
            <span aria-hidden="true">⚡</span>
            <strong>+{summary.xp}</strong>
            <small>XP</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🔥</span>
            <strong>{streak}</strong>
            <small>racha</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🎯</span>
            <strong>
              {Math.min(goal.done, goal.goal)}/{goal.goal}
            </strong>
            <small>meta de hoy</small>
          </div>
        </div>
        {summary.right < summary.total && mode !== "review" && (
          <p>🔁 Tus errores vuelven mañana en el Repaso exprés, con otras cifras cuando hay números. Así se aprenden.</p>
        )}
        {mode === "chest" && !summary.passed && <p>Necesitas {chestPass} de 10. Puedes intentarlo de nuevo cuando quieras.</p>}
        <div className="round-next">
          {mode === "daily" &&
            others.slice(0, 2).map((f) => (
              <button key={f} className="ghost" onClick={() => restart(f)}>
                {formats[f].icon} Jugar {formats[f].name}
              </button>
            ))}
          {mode === "daily" && (
            <a
              className="ghost share"
              target="_blank"
              rel="noopener"
              href={whatsappLink(
                challengeText(
                  formats[format].name,
                  summary.right,
                  summary.total,
                  location.origin + location.pathname + gameRoutes.daily,
                ),
              )}
            >
              💬 Retar a un amigo por WhatsApp
            </a>
          )}
          {mode === "chest" && !summary.passed && (
            <button className="ghost" onClick={() => restart()}>
              Intentar otra vez
            </button>
          )}
          <a className="primary" href="#">
            Volver al inicio <span aria-hidden="true">→</span>
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="round">
      <div className="round-head">
        <p className="eyebrow">
          <i /> {mode === "chest" ? "COFRE SEMANAL" : mode === "review" ? "REPASO EXPRÉS" : "RETO DEL DÍA"}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={cards.length}
          aria-valuenow={index + (answered === null ? 0 : 1)}
          aria-label="Avance de la ronda"
        >
          <span style={{ width: `${((index + (answered === null ? 0 : 1)) / cards.length) * 100}%` }} />
        </div>
      </div>
      <h1 ref={titleRef} tabIndex={-1}>
        {title}
      </h1>
      {mode === "daily" && index === 0 && answered === null && <p className="pitch">{formats[format].pitch}</p>}
      <CardView key={card.id + index + round} card={card} pack={pack} answered={answered} onAnswer={answer} />
      {answered !== null && (
        <button className="primary next" onClick={next}>
          {index + 1 >= cards.length ? "Ver resultado" : "Siguiente"} <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}

function Feedback({ correct, title, text }: { correct: boolean; title?: string; text: string }) {
  return (
    <div className={correct ? "feedback right" : "feedback wrong"} role="status">
      <strong>{correct ? "✓ ¡Bien!" : "✗ Esta vez no"}</strong>
      {title && <span className="clue">{title}</span>}
      <span>{text}</span>
    </div>
  );
}

function CardView({
  card,
  pack,
  answered,
  onAnswer,
}: {
  card: Card;
  pack: CountryPack;
  answered: boolean | null;
  onAnswer: (correct: boolean) => void;
}) {
  const [choice, setChoice] = useState<string | null>(null);
  const choose = (value: string, correct: boolean) => {
    if (answered !== null) return;
    setChoice(value);
    onAnswer(correct);
  };
  const btn = (value: string, label: string, correct: boolean) => (
    <button
      key={value}
      className={
        answered === null ? "" : correct ? "is-right" : choice === value ? "is-wrong" : "is-faded"
      }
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
        {answered !== null && <Feedback correct={answered} title={item.clue} text={item.explanation} />}
      </>
    );
  }
  if (card.kind === "myth") {
    const { item } = card;
    return (
      <>
        <blockquote className="statement">«{item.statement}»</blockquote>
        <div className="choices two">
          {btn("mito", "🙅 Mito", !item.truth)}
          {btn("realidad", "✔️ Realidad", item.truth)}
        </div>
        {answered !== null && (
          <Feedback correct={answered} title={item.truth ? "Es realidad." : "Es un mito."} text={item.explanation} />
        )}
      </>
    );
  }
  if (card.kind === "quick") {
    const { item } = card;
    return (
      <>
        <p className="question">{fill(item.prompt, pack)}</p>
        <div className="choices">{card.options.map((o) => btn(o, fill(o, pack), o === item.correct))}</div>
        {answered !== null && <Feedback correct={answered} text={fill(item.explanation, pack)} />}
      </>
    );
  }
  if (card.kind === "offer") {
    const d = card.data;
    const total = d.installments * d.payment;
    return (
      <>
        <div className="duel">
          <div className="side">
            <small>Opción A · Contado</small>
            <strong>{usd(d.price)}</strong>
            <span>pagas hoy</span>
          </div>
          <span className="vs" aria-hidden="true">
            VS
          </span>
          <div className="side">
            <small>Opción B · Cuotas{d.zeroInterest ? " «sin interés»" : ""}</small>
            <strong>
              {d.installments} × {usd(d.payment)}
            </strong>
            <span>{d.fee > 0 ? `+ cargo de gestión ${usd(d.fee)}` : "sin cargos extra"}</span>
          </div>
        </div>
        <p className="question">¿Cuánto pagas de más si eliges las cuotas?</p>
        <div className="choices three">{d.options.map((o) => btn(String(o), usd(o), o === d.extra))}</div>
        {answered !== null && (
          <Feedback
            correct={answered}
            title={`${d.installments} × ${usd(d.payment)} = ${usd(total)}${d.fee ? ` + ${usd(d.fee)} = ${usd(total + d.fee)}` : ""}`}
            text={`Menos ${usd(d.price)} de contado: pagas ${usd(d.extra)} de más.${d.zeroInterest ? " «Sin interés» no siempre significa sin costo." : ""} Las cuotas pueden convenir si no tienes el dinero hoy, pero conviene saber cuánto cuestan.`}
          />
        )}
      </>
    );
  }
  return <CartView data={card.data} pack={pack} answered={answered} onAnswer={onAnswer} />;
}

function CartView({
  data,
  pack,
  answered,
  onAnswer,
}: {
  data: import("./daily.ts").CartData;
  pack: CountryPack;
  answered: boolean | null;
  onAnswer: (correct: boolean) => void;
}) {
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const grade = gradeCart(data, chosen);
  const essentialTotal = data.items.filter((i) => i.essential).reduce((s, i) => s + i.price, 0);
  return (
    <>
      <p className="question">
        Tienes {local(data.budget, pack)} para la semana. Lleva todo lo que marca «necesario». ¿Te alcanza para algún
        gusto?
      </p>
      <ul className="cart">
        {data.items.map((item) => {
          const on = chosen.has(item.name);
          return (
            <li key={item.name}>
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
                  {item.essential && <em className="need">necesario</em>}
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
          Pagar con {pack.instantPay}
        </button>
      )}
      {answered !== null && (
        <Feedback
          correct={answered}
          title={
            grade.missing.length
              ? `Faltó: ${grade.missing.map((i) => i.name).join(", ")}.`
              : grade.over > 0
                ? `Te pasaste por ${local(grade.over, pack)}.`
                : "Todo lo necesario y dentro del presupuesto."
          }
          text={`Lo necesario suma ${local(essentialTotal, pack)}; te quedaban ${local(data.budget - essentialTotal, pack)} para gustos. Primero lo esencial, después las ofertas: un 3×2 solo ahorra si ibas a comprar los tres.`}
        />
      )}
    </>
  );
}
