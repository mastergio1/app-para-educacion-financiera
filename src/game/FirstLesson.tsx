import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { currentStreak } from "./engine.ts";
import type { Reward } from "./engine.ts";
import { achievementById } from "./achievements.ts";
import { local, packById, packs, usd } from "./locale.ts";
import type { CountryPack } from "./locale.ts";
import {
  deviceCountry,
  installMode,
  introBalances,
  introIncome,
  introMove,
  introOpening,
  introOrder,
  introSpend,
  introTotal,
  onInstallChange,
  places,
  promptInstall,
} from "./firstRun.ts";
import type { Place } from "./firstRun.ts";
import { CountryPicker, Feedback, GoalPicker, gameRoutes } from "./GameUI.tsx";
import { today } from "./useGame.ts";
import type { Game } from "./useGame.ts";

const order = Object.keys(places) as Place[];
/** Tarjetas que tienen respuesta correcta (las demás no se califican). */
const graded = 5;
const lastCard = 8;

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
  if (!pack.symbol) return null;
  return (
    <p className="small rate-line">
      Tasa ficticia del caso: <strong>US$1 = {local(1, pack)}</strong>
    </p>
  );
}

export function InstallInvite() {
  const [mode, setMode] = useState(installMode);
  const [closed, setClosed] = useState(false);
  useEffect(() => onInstallChange(() => setMode(installMode())), []);
  if (closed || mode === "none") return null;
  return (
    <div className="install-invite">
      <p>
        <strong>📲 Ten Rubicon a un toque.</strong> Instálala en tu teléfono: funciona sin conexión y no ocupa casi espacio.
      </p>
      {mode === "prompt" ? (
        <button className="primary" onClick={() => void promptInstall().then(() => setMode(installMode()))}>
          Instalar Rubicon
        </button>
      ) : (
        <p className="small">
          En iPhone: toca <strong>Compartir</strong> y luego <strong>Agregar a inicio</strong>.
        </p>
      )}
      <button className="ghost" onClick={() => setClosed(true)}>
        Ahora no
      </button>
    </div>
  );
}

/** La primera lección: «¿Dónde está mi dinero?» en 8 tarjetas, unos 4 minutos. */
export function FirstLesson({ game, titleRef }: { game: Game; titleRef: RefObject<HTMLHeadingElement | null> }) {
  const day = today();
  const pack = packById(game.state.country);
  const [step, setStep] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [tapped, setTapped] = useState<Place[]>([]);
  const [right, setRight] = useState(0);
  const [reward, setReward] = useState<Reward | null>(null);
  const [goalSet, setGoalSet] = useState(game.state.onboarded);
  const suggested = useRef(deviceCountry());
  const awarded = useRef(false);
  const alreadyDone = useRef(Boolean(game.state.introDone));

  // El país sugerido queda elegido de entrada, solo para quien todavía no eligió uno.
  useEffect(() => {
    if (!game.state.introDone && game.state.country === "neutro" && game.state.activeDays.length === 0)
      game.update((s) => ({ ...s, country: suggested.current }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (step > 0) titleRef.current?.focus();
  }, [step, titleRef]);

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
    setStep(to);
    if (to === lastCard && !awarded.current) {
      awarded.current = true;
      const perfect = right === graded;
      game.update((s) => ({ ...s, introDone: day }));
      setReward(game.award("lesson", "Primera lección", { perfect }, undefined, true));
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
          <a className="primary" href="#organiza-saldos">
            Módulo 1: ¿Dónde está mi dinero? <span aria-hidden="true">→</span>
          </a>
          <a className="ghost" href={gameRoutes.daily}>
            Reto del día
          </a>
        </div>
      </article>
    );

  if (step === lastCard) {
    const streak = currentStreak(game.state, day);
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
            <span aria-hidden="true">⚡</span>
            <strong>+{reward?.xp ?? 0}</strong>
            <small>XP</small>
          </div>
          <div className="stat">
            <span aria-hidden="true">🔥</span>
            <strong>{streak}</strong>
            <small>{streak === 1 ? "día de racha" : "días de racha"}</small>
          </div>
        </div>
        <ul className="round-notes">
          <li>🔥 Tu racha empezó. Vuelve mañana para el día 2.</li>
          {reward?.achievements.map((id) => {
            const a = achievementById.get(id);
            return a ? (
              <li key={id}>
                {a.icon} Logro: <strong>{a.title}</strong>. {a.cheer}
              </li>
            ) : null;
          })}
          <li>📘 Aprendiste: mover dinero entre tus cuentas no te hace ganar ni perder; gastar sí.</li>
        </ul>
        {!goalSet && (
          <div className="onboarding">
            <p>
              <strong>¿Cuánto quieres practicar cada día?</strong> Lo puedes cambiar cuando quieras en «Yo».
            </p>
            <GoalPicker game={game} />
            <button
              className="primary"
              onClick={() => {
                game.update((s) => ({ ...s, onboarded: true }));
                setGoalSet(true);
              }}
            >
              Listo <span aria-hidden="true">✓</span>
            </button>
          </div>
        )}
        <InstallInvite />
        <div className="round-next">
          <a className="primary" href="#organiza-saldos">
            Seguir con el módulo 1 completo <span aria-hidden="true">→</span>
          </a>
          <a className="ghost" href="#">
            Ir al inicio
          </a>
        </div>
      </article>
    );
  }

  const b = introBalances(step);
  const { total, options } = introTotal();
  return (
    <article className="round first-lesson">
      <div className="round-head">
        <p className="eyebrow">
          <i /> PRIMERA LECCIÓN · {step === 0 ? "ANTES DE EMPEZAR" : `${step} DE 7`}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={lastCard}
          aria-valuenow={step}
          aria-label="Avance de la lección"
        >
          <span style={{ width: `${(step / lastCard) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            ¿Dónde está mi dinero?
          </h1>
          <p className="pitch">8 tarjetas, unos 4 minutos. Primero, ¿dónde vives? Así ves los montos en tu moneda.</p>
          {suggested.current !== "neutro" && (
            <p className="small">
              Elegimos {packById(suggested.current).flag} {packById(suggested.current).name} por la configuración de tu
              teléfono. Puedes cambiarlo.
            </p>
          )}
          <CountryPicker game={game} />
          <p className="small">
            Las tasas de cambio de los casos son ficticias, para practicar. {packs.length} opciones; «Internacional» usa
            dólares.
          </p>
        </>
      )}

      {step === 1 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Tienes dinero en 3 lugares
          </h1>
          <p className="question">Tu cuenta del banco, una billetera digital y efectivo. ¿Dónde crees que tienes más?</p>
          <div className="choices">
            {order.map((p) => (
              <button
                key={p}
                className={choice === p ? "is-right" : answered !== null ? "is-faded" : ""}
                disabled={answered !== null}
                onClick={() => {
                  setChoice(p);
                  setAnswered(true);
                }}
              >
                {places[p].icon} {places[p].name}
              </button>
            ))}
          </div>
          {answered !== null && (
            <div className="feedback right" role="status">
              <strong>Buena intuición</strong>
              <span>Aquí no hay respuesta mala: es para despertar la curiosidad. Veamos los números.</span>
            </div>
          )}
        </>
      )}

      {step === 2 && (
        <>
          <h1 ref={titleRef} tabIndex={-1}>
            Ordena el dinero
          </h1>
          <p className="question">Toca los saldos de mayor a menor. Ojo: la billetera está en dólares.</p>
          <RateLine pack={pack} />
          <ol className="places pick" aria-label="Saldos para ordenar">
            {order.map((p) => {
              const at = tapped.indexOf(p);
              return (
                <li key={p}>
                  <button
                    disabled={answered !== null || at >= 0}
                    aria-pressed={at >= 0}
                    onClick={() => {
                      const now = [...tapped, p];
                      setTapped(now);
                      if (now.length === order.length) grade("orden", now.join() === introOrder().join());
                    }}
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
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`En dólares: banco ${usd(introOpening.bank, pack)}, efectivo ${usd(introOpening.cash, pack)} y billetera ${usd(introOpening.wallet, pack)}.`}
              text="Para comparar saldos en monedas distintas, llévalos todos a la misma moneda con la tasa del día."
            />
          )}
        </>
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
            {button("nada", "Ninguna: solo lo moví", true)}
          </div>
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`Banco ${local(introBalances(3).bank, pack)} → ${local(b.bank, pack)} · Efectivo ${local(introBalances(3).cash, pack)} → ${local(b.cash, pack)}`}
              text="Lo que sale de un lugar entra en el otro: tu total no cambia."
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
              Mover dinero de una cuenta tuya a otra cuenta tuya se llama <strong>transferencia entre cuentas propias</strong>.
              El dinero cambia de lugar, no de cantidad.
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
          <div className="choices three">{options.map((o) => button(String(o), usd(o, pack), o === total))}</div>
          {answered !== null && (
            <Feedback
              correct={answered}
              title={`${usd(b.bank, pack)} + ${usd(b.wallet, pack)} + ${usd(b.cash, pack)} = ${usd(total, pack)}`}
              text="Pasaste cada saldo a dólares con la tasa del caso y sumaste. Así sabes cuánto tienes de verdad, aunque esté en monedas distintas."
            />
          )}
        </>
      )}

      {step === 0 || step === 5 || answered !== null ? (
        <button className="primary next" autoFocus={step > 0} onClick={next}>
          {step === 0 ? "Empezar" : step === 5 ? "Entendido" : step === 7 ? "Ver resultado" : "Siguiente"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </article>
  );
}
