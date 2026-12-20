import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { currentStreak } from "./engine.ts";
import type { Reward } from "./engine.ts";
import { achievementById } from "./achievements.ts";
import { local, packById, usd } from "./locale.ts";
import type { CountryPack } from "./locale.ts";
import {
  deviceCountry,
  introBalances,
  introIncome,
  introMove,
  introOpening,
  introOrder,
  introSpend,
  introTotal,
  places,
} from "./firstRun.ts";
import type { Place } from "./firstRun.ts";
import { CountryPicker, Feedback, GoalPicker, InstallInvite, LiveFeedback, Reminder, gameRoutes } from "./GameUI.tsx";
import { formatFor, formats } from "./daily.ts";
import { addDays, todayProgress } from "./engine.ts";
import { today } from "./useGame.ts";
import { parseCents } from "../fees.ts";
import { cleanAmount } from "../localMoney.ts";
import type { Game } from "./useGame.ts";

const order = Object.keys(places) as Place[];
/** Tarjetas que tienen respuesta correcta (las demás no se califican). */
const graded = 5;
const lastCard = 8;
const cards = lastCard - 1;
/** Avance de la lección en esta pestaña, para retomarla si se sale a mitad o se recarga. */
const savedKey = "rubicon:empieza";
interface Saved {
  day: string;
  step: number;
  right: number;
  guess: Place | null;
  /** La tarjeta en curso ya respondida: al recargar se muestra respondida, sin sumar otra vez. */
  answered?: boolean | null;
  choice?: string | null;
  tapped?: Place[];
  tries?: number;
}
function readSaved(day: string): Saved | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(savedKey) ?? "null") as Saved | null;
    return saved && saved.day === day && saved.step > 0 && saved.step < lastCard ? saved : null;
  } catch {
    return null;
  }
}

function amount(place: Place, dollars: number, pack: CountryPack) {
  return places[place].usd ? usd(dollars, pack) : local(dollars, pack);
}

function Balances({ step, pack, highlight }: { step: number; pack: CountryPack; highlight?: Place }) {
  const b = introBalances(step);
  return (
    <ul className="places" aria-label="Tus saldos">
      {order.map((p) => (
        <li key={p} className={highlight === p ? "is-hot" : ""}>
          <span aria-hidden="true">{places[p].icon}</span>
          <span>{places[p].name}</span>
          <strong>{amount(p, b[p], pack)}</strong>
        </li>
      ))}
    </ul>
  );
}

function RateLine({ pack }: { pack: CountryPack }) {
  if (!pack.symbol || pack.caseRate === 1) return null;
  return (
    <p className="small rate-line">
      Tasa ficticia del 18 de diciembre de 2026: <strong>US$1 = {local(1, pack)}</strong>
    </p>
  );
}

/** La primera lección: «¿Dónde está mi dinero?»: presupuesto breve y 7 tarjetas, unos 4 minutos. */
export function FirstLesson({ game, titleRef }: { game: Game; titleRef: RefObject<HTMLHeadingElement | null> }) {
  const day = today();
  const pack = packById(game.state.country);
  const [saved] = useState(() => (game.state.introDone ? null : readSaved(day)));
  const [step, setStep] = useState(saved?.step ?? 0);
  const [answered, setAnswered] = useState<boolean | null>(saved?.answered ?? null);
  const [choice, setChoice] = useState<string | null>(saved?.choice ?? null);
  const [guess, setGuess] = useState<Place | null>(saved?.guess ?? null);
  const [tapped, setTapped] = useState<Place[]>(saved?.tapped ?? []);
  const [right, setRight] = useState(saved?.right ?? 0);
  const [reward, setReward] = useState<Reward | null>(null);
  // Caso final: la cifra se escribe, no se elige.
  const [typed, setTyped] = useState("");
  const [typedNote, setTypedNote] = useState("");
  // Como Brilliant: un primer error da una pista y otro intento antes de la solución.
  const [tries, setTries] = useState(saved?.tries ?? 0);
  // El cierre va en dos pantallas: lo que ganaste y lo que sigue mañana.
  const [closing, setClosing] = useState(0);
  const [detected] = useState(deviceCountry);
  const suggested = detected === "neutro" ? "ve" : detected;
  const [budget, setBudget] = useState<number>();
  const [variant, setVariant] = useState<number>();
  const awarded = useRef(false);
  const alreadyDone = useRef(Boolean(game.state.introDone));

  // El país sugerido queda elegido de entrada, una sola vez: al pulsar «Empezar» la elección queda hecha.
  useEffect(() => {
    if (!game.state.onboarded && game.state.country === "neutro" && game.state.activeDays.length === 0)
      game.update((s) => ({ ...s, country: suggested }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      if (step > 0 && step < lastCard)
        sessionStorage.setItem(savedKey, JSON.stringify({ day, step, right, guess, answered, choice, tapped, tries }));
      else if (step === lastCard) sessionStorage.removeItem(savedKey);
    } catch {
      /* Sin almacenamiento de sesión, la lección empieza de nuevo al volver. */
    }
  }, [day, step, right, guess, answered, choice, tapped, tries]);

  useEffect(() => {
    if (step > 0) titleRef.current?.focus();
  }, [step, closing, titleRef]);

  // El botón fijo de «Siguiente» no debe tapar la corrección: se muestra entera, por encima de él.
  useEffect(() => {
    if (answered === null) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.querySelector(".round .feedback")?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [answered]);

  function grade(value: string, correct: boolean) {
    if (answered !== null) return;
    setChoice(value);
    setAnswered(correct);
    if (correct) setRight((n) => n + 1);
  }

  function next() {
    const to = step + 1;
    setAnswered(null);
    setChoice(null);
    setTapped([]);
    if (step === 0) game.update((s) => ({ ...s, onboarded: true }));
    setStep(to);
    if (to === lastCard && !awarded.current && !game.state.introDone) {
      awarded.current = true;
      const perfect = right === graded;
      // El caso final acertado en la segunda oportunidad no cuenta como acierto al primer intento.
      const firstTry = right - (tries && answered ? 1 : 0);
      game.update((s) => ({ ...s, introDone: day }));
      setReward(game.award("lesson", "Primera lección", { perfect, asked: graded, firstTry }, undefined, true));
    }
  }

  const button = (value: string, label: string, correct: boolean) => (
    <button
      key={value}
      className={answered === null ? "" : correct ? "is-right" : choice === value ? "is-wrong" : "is-faded"}
      disabled={answered !== null}
      onClick={() => grade(value, correct)}
    >
      {label}
    </button>
  );

  if (alreadyDone.current && step === 0)
    return (
      <article className="round">
        <h1 ref={titleRef} tabIndex={-1}>
          Ya hiciste tu primera lección ✓
        </h1>
        <p>Sigue con el módulo completo o con el reto del día.</p>
        <div className="round-next">
          <a className="primary" href={gameRoutes.resumeLedger}>
            Seguir con la lección 2 del módulo <span aria-hidden="true">→</span>
          </a>
          <a className="ghost" href={gameRoutes.daily}>
            Reto del día
          </a>
        </div>
      </article>
    );

  if (step === lastCard && closing === 0) {
    const streak = currentStreak(game.state, day);
    const goal = todayProgress(game.state, day);
    return (
      <article className="round done big">
        <div className="confetti" aria-hidden="true">
          {Array.from("🎉✨💰🎯⭐").map((e, i) => (
            <span key={i}>{e}</span>
          ))}
        </div>
        <h1 ref={titleRef} tabIndex={-1}>
          Ya sabes dónde está tu dinero
        </h1>
        <p className="score">
          {right}/{graded} correctas
        </p>
        <div className="me-grid">
          <div className="stat">
            <span aria-hidden="true">🔥</span>
            <strong>{streak}</strong>
            <small>{streak === 1 ? "día de racha" : "días de racha"}</small>
          </div>
        </div>
        <ul className="round-notes">
          <li>
            {goal.met
              ? "🎯 ¡Meta de hoy cumplida! Tu racha empezó."
              : `🎯 Meta de hoy: ${Math.min(goal.done, goal.goal)}/${goal.goal}. El reto del día dura 1 minuto.`}
          </li>
          {reward?.achievements.map((id) => {
            const a = achievementById.get(id);
            return a ? (
              <li key={id}>
                {a.icon} Logro: <strong>{a.title}</strong>. {a.cheer}
              </li>
            ) : null;
          })}
          <li>📘 Aprendiste: mover dinero entre tus lugares no te hace ganar más; gastar o pagar comisiones sí te lo quita.</li>
          <li>✅ Cuenta como la lección 1 de 3 del módulo «¿Dónde está mi dinero?».</li>
        </ul>
        <button className="primary next" autoFocus onClick={() => setClosing(1)}>
          Continuar <span aria-hidden="true">→</span>
        </button>
      </article>
    );
  }

  if (step === lastCard) {
    const goal = todayProgress(game.state, day);
    const tomorrow = formats[formatFor(addDays(day, 1))];
    return (
      <article className="round done">
        <p className="eyebrow">
          <i /> PRIMERA LECCIÓN · LO QUE SIGUE
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          {goal.met
            ? "Tu día 2 te espera"
            : goal.goal - goal.done === 1
              ? "Te falta una actividad para tu meta"
              : `Te faltan ${goal.goal - goal.done} actividades para tu meta`}
        </h1>
        {goal.met ? (
          <>
            <p className="tomorrow">
              Mañana, día 2 de tu racha: {tomorrow.icon} <strong>{tomorrow.name}</strong>. ¿Te lo recordamos?
            </p>
            <Reminder game={game} compact />
            <InstallInvite game={game} />
          </>
        ) : (
          // Primero lo de hoy; el recordatorio llega al cerrar el reto, con la meta cumplida.
          <p className="dek">El reto del día dura 1 minuto y completa tu meta de hoy.</p>
        )}
        <div className="round-next">
          {goal.met ? (
            <a className="primary" href={gameRoutes.resumeLedger}>
              Seguir con la lección 2 del módulo <span aria-hidden="true">→</span>
            </a>
          ) : (
            <a className="primary" href={gameRoutes.daily}>
              Cumplir mi meta: reto del día <span aria-hidden="true">→</span>
            </a>
          )}
          <a className="ghost" href={goal.met ? "#" : gameRoutes.resumeLedger}>
            {goal.met ? "Ir al inicio" : "Seguir con la lección 2 del módulo"}
          </a>
        </div>
      </article>
    );
  }

  const b = introBalances(step);
  const { total, options } = introTotal();
  const converts = Boolean(pack.symbol) && pack.caseRate !== 1;
  // Los dos errores típicos del caso final, para decir cuál fue.
  // Sumar moneda local y dólares sin convertir: el error que esta lección enseña a evitar.
  const unconverted = converts ? (b.bank + b.cash) * pack.caseRate + b.wallet : null;
  const totalSlip = (value: number) =>
    value === unconverted
      ? "Sumaste cifras en monedas distintas: primero divide cada saldo en moneda local entre la tasa del caso."
      : converts && value === total * pack.caseRate
        ? "Ese es el total en moneda local; la pregunta lo pide en dólares."
      : value === options[0]
      ? `Te faltó sumar el pago de ${usd(introIncome, pack)} que llegó a la billetera.`
      : value === options[1]
        ? `Contaste dos veces lo que sacaste del cajero (${converts ? `${local(introMove, pack)}, ${usd(introMove, pack)}` : usd(introMove, pack)}): ya está en tu efectivo y ya no en el banco.`
        : "";
  return (
    <article className="round first-lesson">
      <div className="round-head">
        <p className="eyebrow">
          <i /> PRIMERA LECCIÓN · {step === 0 ? "ANTES DE EMPEZAR" : `${step} DE ${cards}`}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={cards}
          aria-valuenow={Math.min(step, cards)}
          aria-valuetext={step === 0 ? "Antes de empezar" : `Tarjeta ${step} de ${cards}`}
          aria-label="Avance de la lección"
        >
          <span style={{ width: `${(step / cards) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            ¿Dónde está mi dinero?
          </h1>
          <p className="question">Tienes US$10 y apartaste US$6 para el bus. ¿Cuánto puedes usar sin tocar el pasaje?</p>
          <div className="choices three">
            {[6, 4, 10].map(n => (
              <button key={n} disabled={budget !== undefined} onClick={() => setBudget(n)}>US${n}</button>
            ))}
          </div>
          {budget !== undefined && (
            <>
              <p role="status">
                {budget === 4 ? "Bien." : budget === 6 ? "Los US$6 ya tienen destino." : "El total incluye el pasaje."}
                {" "}US$10 − US$6 = US$4 disponibles.
              </p>
              <p className="question">Otro día tienes US$12 y reservas US$5 para el transporte. ¿Cuánto queda libre?</p>
              <div className="choices three">
                {[12, 5, 7].map(n => (
                  <button key={n} disabled={variant === 7} onClick={() => setVariant(n)}>US${n}</button>
                ))}
              </div>
              {variant !== undefined && <p role="status">
                {variant === 7 ? "Correcto. Quedan US$7 disponibles." : "Resta el pasaje del total y vuelve a intentarlo."}
              </p>}
            </>
          )}
          {variant === 7 && (
            <details>
              <summary>{pack.name} · Cambiar país o meta diaria</summary>
              <CountryPicker game={game} />
              <GoalPicker game={game} />
              <p className="small">También puedes cambiarlos en «Yo».</p>
            </details>
          )}
        </>
      )}

      {step === 1 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Tienes dinero en 3 lugares
          </h1>
          <p className="question">
            En este caso tienes dinero en 3 lugares: tu cuenta del banco, una billetera digital y efectivo. Antes de ver
            los números, ¿dónde crees que hay más?
          </p>
          <div className="choices">
            {order.map((p) => (
              <button
                key={p}
                className={choice === p ? "is-picked" : answered !== null ? "is-faded" : ""}
                aria-pressed={choice === p}
                disabled={answered !== null}
                onClick={() => {
                  setChoice(p);
                  setGuess(p);
                  setAnswered(true);
                }}
              >
                {places[p].icon} {places[p].name}
              </button>
            ))}
          </div>
          {answered !== null && (
            <div className="feedback guess">
              <strong>Anotado</strong>
              <span>Lo comprobamos en la siguiente tarjeta.</span>
            </div>
          )}
        </>
      )}

      {step === 2 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Ordena el dinero
          </h1>
          <p className="question">Toca los saldos de mayor a menor{converts ? ", en dólares. Ojo: la billetera ya está en dólares; los demás, no" : ""}.</p>
          <RateLine pack={pack} />
          {converts && (
            <details>
              <summary>¿Cómo convierto a dólares?</summary>
              <p>Divide el monto local entre la tasa ficticia. Por ejemplo, {local(3, pack)} ÷ {local(1, pack)} = US$3. La billetera ya está en dólares.</p>
            </details>
          )}
          <ol className="places pick" aria-label="Saldos para ordenar">
            {order.map((p) => {
              const at = tapped.indexOf(p);
              return (
                <li key={p}>
                  <button
                    disabled={answered !== null}
                    aria-pressed={at >= 0}
                    aria-label={`${places[p].name}: ${amount(p, introOpening[p], pack)}${at >= 0 ? `, puesto ${at + 1}` : ""}`}
                    onClick={() => setTapped(at >= 0 ? tapped.filter((t) => t !== p) : [...tapped, p])}
                  >
                    <span aria-hidden="true">{places[p].icon}</span>
                    <span>{places[p].name}</span>
                    <strong>{amount(p, introOpening[p], pack)}</strong>
                    {at >= 0 && <b className="tag">{at + 1}.º</b>}
                  </button>
                </li>
              );
            })}
          </ol>
          {answered === null && (
            <p className="small">
              {tapped.length < order.length ? "Toca otra vez un saldo para quitarlo." : "¿Listo? Comprueba tu orden."}
            </p>
          )}
          {answered === null && tapped.length === order.length && (
            <button className="primary next" onClick={() => grade("orden", tapped.join() === introOrder().join())}>
              Comprobar
            </button>
          )}
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`De mayor a menor, en dólares: banco ${usd(introOpening.bank, pack)}, billetera ${usd(introOpening.wallet, pack)} y efectivo ${usd(introOpening.cash, pack)}.`}
              text={
                converts
                  ? `Para comparar saldos en monedas distintas, pásalos todos a la misma moneda con la tasa de cambio: ${local(introOpening.cash, pack)} ÷ ${local(1, pack)} = ${usd(introOpening.cash, pack)}.`
                  : "Para comparar saldos, ponlos todos en la misma moneda y compara las cifras."
              }
            />
          )}
        </>
      )}

      {step === 3 && guess && (
        <p className="small">Tu predicción inicial fue «{places[guess].name}». El saldo mayor estaba en la cuenta del banco.</p>
      )}
      {step === 3 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Pagaste la comida
          </h1>
          <p className="question">
            Pagaste {local(introSpend, pack)} en efectivo por la comida de la semana. ¿Qué saldo cambia?
          </p>
          <div className="choices">
            {order.map((p) =>
              button(p, `${places[p].icon} ${places[p].name}: ${amount(p, introBalances(2)[p], pack)}`, p === "cash"),
            )}
          </div>
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`Efectivo: ${local(introOpening.cash, pack)} − ${local(introSpend, pack)} = ${local(b.cash, pack)}`}
              text="Solo cambia el lugar de donde salió el dinero. Tu cuenta del banco y tu billetera siguen igual."
            />
          )}
        </>
      )}

      {step === 4 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Del banco al bolsillo
          </h1>
          <Balances step={3} pack={pack} />
          <p className="question">
            Sacas {local(introMove, pack)} del cajero: salen de tu cuenta del banco y pasan a tu efectivo. ¿Ganaste o
            perdiste dinero?
          </p>
          <div className="choices">
            {button("gane", "Gané", false)}
            {button("perdi", "Perdí", false)}
            {button("nada", "Ni gané ni perdí: solo lo moví", true)}
          </div>
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`Banco ${local(introBalances(3).bank, pack)} → ${local(b.bank, pack)} · Efectivo ${local(introBalances(3).cash, pack)} → ${local(b.cash, pack)}`}
              text="Lo que sale de un lugar entra en el otro: tu total no cambia (si el cajero no te cobra comisión)."
            />
          )}
        </>
      )}

      {step === 5 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Eso tiene nombre
          </h1>
          <div className="term-card">
            <p>
              Mover dinero entre tus propios lugares (sacar del cajero, pasar del banco a tu billetera) no cambia cuánto
              tienes: cambia de lugar, no de cantidad. Si va de una cuenta tuya a otra cuenta tuya, se llama{" "}
              <strong>transferencia entre cuentas propias</strong>.
            </p>
          </div>
        </>
      )}

      {step === 6 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            ¿Mito o realidad?
          </h1>
          <p className="question">«Si muevo dinero entre mis cuentas, tengo más dinero.»</p>
          <div className="choices">
            {button("mito", "Mito", true)}
            {button("realidad", "Realidad", false)}
          </div>
          {answered !== null && (
            <Feedback
              correct={answered}
              text="Es un mito. Ojo: algunas transferencias o retiros cobran comisión, y entonces mover dinero te deja con un poco menos."
            />
          )}
        </>
      )}

      {step === 7 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Tu primer caso
          </h1>
          <Balances step={6} pack={pack} />
          <RateLine pack={pack} />
          <p className="question">
            Te llega un pago de {usd(introIncome, pack)} por un trabajo independiente a tu billetera. ¿Cuánto tienes en
            total, expresado en dólares?
          </p>
          <form
            className="typed-answer"
            onSubmit={(e) => {
              e.preventDefault();
              if (answered !== null) return;
              const cents = parseCents(cleanAmount(typed));
              const digits = Number(cleanAmount(typed).replace(/[.,]/g, ""));
              const value = unconverted !== null && digits === unconverted ? unconverted : cents === null ? null : cents / 100;
              if (value === null || value < 0) {
                setTypedNote("Escribe una sola cifra en dólares, sin puntos de miles; por ejemplo, 150.");
                return;
              }
              if (value !== total && tries === 0) {
                setTries(1);
                setTypedNote(`Casi. ${totalSlip(value) || "Pasa cada saldo a dólares y súmalos con la billetera."} Inténtalo otra vez.`);
                return;
              }
              setTypedNote("");
              grade(String(value), value === total);
            }}
          >
            <label htmlFor="intro-total">Total en dólares</label>
            <span className="amount-field">
              <span aria-hidden="true">US$</span>
              <input
                id="intro-total"
                inputMode="decimal"
                enterKeyHint="done"
                aria-invalid={typedNote ? true : undefined}
                autoComplete="off"
                value={typed}
                disabled={answered !== null}
                aria-describedby={typedNote ? "intro-total-note" : undefined}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setTypedNote("");
                }}
              />
              {answered === null && <button className="primary">Comprobar</button>}
            </span>
            {typedNote && (
              <p id="intro-total-note" role="alert" className={tries ? "typed-hint" : undefined}>
                {typedNote}
              </p>
            )}
          </form>
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`${usd(b.bank, pack)} + ${usd(b.wallet, pack)} + ${usd(b.cash, pack)} = ${usd(total, pack)}`}
              text={
                (answered ? "" : `Escribiste ${usd(Number(choice), pack)}. ${totalSlip(Number(choice))} `) +
                (converts
                  ? `Divide cada saldo en moneda local entre la tasa del caso (${local(1, pack)} por dólar) y súmalo a la billetera, que ya está en dólares y trae el pago de ${usd(introIncome, pack)}. Así sabes cuánto tienes de verdad, aunque esté en monedas distintas.`
                  : `Suma los tres saldos, con el pago de ${usd(introIncome, pack)} ya en la billetera. Así sabes cuánto tienes en total.`)
              }
            />
          )}
        </>
      )}

      <LiveFeedback watch={`${step}:${answered}:${guess}:${tries}:${typedNote}`} />
      {(step === 0 && variant === 7) || step === 5 || answered !== null ? (
        <button className="primary next" autoFocus={step > 0} onClick={next}>
          {step === 0 ? "Empezar" : step === 5 ? "Entendido" : step === 7 ? "Ver resultado" : "Siguiente"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </article>
  );
}
