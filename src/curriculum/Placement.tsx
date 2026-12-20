import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { options } from "./model.ts";
import { localizeStandalone, storedMoney } from "./localize.ts";
import { routeLevel, entryOf, levels, recommended, placeLabel } from "./levels.ts";
import type { Entry } from "./catalog.ts";
import {
  dontKnow,
  levelStep,
  levelTestStart,
  nextSet,
  skipLevel,
  placementBanks,
  placementEvent,
  placementKey,
  readPlacement,
  result as placementResult,
  savePlacement,
  step as placementStep,
} from "./placement.ts";
import type { Answers, PlacementQuestion, PlacementResult, PlacementSet } from "./placement.ts";
import type { ModuleMoney } from "../localMoney.ts";
import { today } from "../game/useGame.ts";
import type { Game } from "../game/useGame.ts";
import { SaveHint } from "../game/SaveProgress.tsx";

export const placementRoute = "#ubicacion";
export const routeRoute = "#ruta";
export const levelSkipRoute = "#saltar-nivel";

/** Ubicación guardada, al día con otras pestañas y con un test recién hecho. */
export function usePlacement() {
  const [value, setValue] = useState<PlacementResult | null>(readPlacement);
  useEffect(() => {
    const refresh = () => setValue(readPlacement());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === placementKey) refresh();
    };
    window.addEventListener(placementEvent, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(placementEvent, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return value;
}

type Marks = ReadonlyMap<string, string>;

export function PlacementScreen({
  game,
  marks,
  available,
  titleRef,
}: {
  game: Game;
  marks: Marks;
  available: Entry[];
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [money] = useState(storedMoney);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answers>([]);
  const [final, setFinal] = useState<PlacementResult | null>(null);
  // Al repetir el test toca el otro juego de preguntas.
  const [set, setSet] = useState<PlacementSet>(() => nextSet(readPlacement()));
  const awarded = useRef(false);
  const current = placementStep(answers, set);
  const asked = answers.length;

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [started, asked, final, titleRef]);

  function answer(right: boolean) {
    const next = [...answers, right];
    setAnswers(next);
    if (placementStep(next, set).done) {
      const outcome = placementResult(next, today(), set);
      savePlacement(outcome);
      setFinal(outcome);
      if (!awarded.current) {
        awarded.current = true;
        // Una sola actividad: el test enciende la racha, pero no cuenta como preguntas del piloto.
        game.award("diagnostic", "Test de ubicación");
      }
    }
  }

  function restart() {
    setSet(nextSet(final));
    setAnswers([]);
    setFinal(null);
    setStarted(true);
    awarded.current = false;
  }

  if (final) {
    const level = levels[final.level - 1];
    const start = recommended(marks, available, final);
    const missed = placementBanks[set].find(p => p.module === final.start);
    const skipped = levels.filter((l) => final.skipped.includes(l.number));
    return (
      <article className="round done placement">
        <p className="eyebrow">
          <i /> TU RESULTADO
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          Empiezas en el Nivel {level.number}: {level.name}
        </h1>
        <p className="pitch">{level.promise}</p>
        <LevelSteps current={level.number} />
        <SaveHint />
        {missed && <p>{localizeStandalone(missed.question, money).hint} {available.some(e => e.id === missed.module) ? `Puedes practicar en «${entryOf(missed.module).title}».` : "Ese tema sigue en revisión. Te sugerimos una práctica disponible."}</p>}
        <p>El test te dice por dónde empezar. Un módulo cuenta como logrado cuando apruebas su prueba.</p>
        {skipped.length > 0 ? (
          <p>
            <strong>Te saltaste:</strong> {skipped.map((l) => `Nivel ${l.number} · ${l.name}`).join(", ")}. Puedes repasarlos
            cuando quieras.
          </p>
        ) : (
          <p>Empezar por la base es lo más rápido para avanzar sin huecos.</p>
        )}
        {start && (
          <a className="primary placement-go" href={start.route}>
            Empezar: {start.title} <span aria-hidden="true">→</span>
            <small>{placeLabel(start.id)}</small>
          </a>
        )}
        <p>
          <a href={routeRoute}>Ver mi ruta completa</a>
        </p>
        <p className="small">
          Puedes elegir otro módulo en Aprender. Puedes repetir el test cuando quieras, con otras preguntas.{" "}
          <button type="button" className="textbtn" onClick={restart}>
            Repetir el test
          </button>
        </p>
      </article>
    );
  }

  if (!started) {
    const previous = readPlacement();
    return (
      <article className="round placement">
        <p className="eyebrow">
          <i /> TEST DE UBICACIÓN · 5 MINUTOS
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          ¿Por qué nivel empiezas?
        </h1>
        <p className="pitch">
          Unas preguntas cortas, de lo más básico a lo más avanzado. Cuando algo ya no te sale, el test se detiene y te
          dice por dónde empezar.
        </p>
        <LevelSteps current={previous?.level ?? 0} />
        <ul className="placement-rules">
          <li>Elige «No lo sé» si no estás seguro: así te ubicamos mejor.</li>
          <li>No hay tiempo límite y no ves la corrección en cada pregunta.</li>
          <li>No da ni quita puntos. Puedes repetirlo cuando quieras y verás otras preguntas.</li>
        </ul>
        <button type="button" className="primary" onClick={() => setStarted(true)}>
          Empezar el test <span aria-hidden="true">→</span>
        </button>
        {previous && (
          <p className="small">
            La última vez quedaste en el Nivel {previous.level}. <a href={routeRoute}>Ver mi ruta</a>
          </p>
        )}
      </article>
    );
  }

  const next = current.next!;
  const level = levels[next.level - 1];
  return (
    <QuestionView
      item={next}
      money={money}
      number={asked + 1}
      titleRef={titleRef}
      onAnswer={answer}
      progress={{ now: level.number - 1, max: levels.length, text: `Nivel ${level.number} de ${levels.length}`, label: "Avance del test" }}
      eyebrow={`NIVEL ${level.number} DE ${levels.length} · ${level.name.toUpperCase()}`}
    />
  );
}

/** Una pregunta del test, con «No lo sé» y sin corrección inmediata. */
function QuestionView({
  item,
  money,
  number,
  titleRef,
  onAnswer,
  progress,
  eyebrow,
}: {
  item: PlacementQuestion;
  money: ModuleMoney;
  number: number;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onAnswer: (right: boolean) => void;
  progress: { now: number; max: number; text: string; label: string };
  eyebrow: string;
}) {
  const question = localizeStandalone(item.question, money);
  return (
    <article className="round placement">
      <div className="round-head">
        <p className="eyebrow">
          <i /> {eyebrow}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={progress.max}
          aria-valuenow={progress.now}
          aria-valuetext={progress.text}
          aria-label={progress.label}
        >
          <span style={{ width: `${(progress.now / progress.max) * 100}%` }} />
        </div>
      </div>
      <p className="small">Pregunta {number}</p>
      <h1 ref={titleRef} tabIndex={-1} className="placement-question">
        {question.prompt}
      </h1>
      <div className="choices">
        {options(question).map((choice) => (
          <button key={choice} type="button" onClick={() => onAnswer(question.correct.includes(choice))}>
            {choice}
          </button>
        ))}
        <button type="button" className="dont-know" onClick={() => onAnswer(false)}>
          {dontKnow}
        </button>
      </div>
    </article>
  );
}

/**
 * Prueba para saltar el nivel actual desde Aprender: 4 preguntas de ese nivel.
 * Con 3 aciertos se pasa al siguiente; si no, la persona sigue donde estaba y no
 * pierde nada. Como el test, no escribe marcas de lección ni de dominio.
 */
export function LevelSkipScreen({
  game,
  marks,
  available,
  titleRef,
}: {
  game: Game;
  marks: Marks;
  available: Entry[];
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [money] = useState(storedMoney);
  // El nivel se fija al entrar, para que no cambie mientras se responde.
  const [level] = useState(() => routeLevel(marks, available, readPlacement()));
  const [set, setSet] = useState<PlacementSet>(() => nextSet(readPlacement()));
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answers>([]);
  const [saved, setSaved] = useState<PlacementResult | null>(null);
  const awarded = useRef(false);
  const current = levelStep(answers, level.number, set);
  const last = level.number >= levels.length;

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [started, answers.length, titleRef]);

  function answer(right: boolean) {
    const next = [...answers, right];
    setAnswers(next);
    const outcome = levelStep(next, level.number, set);
    if (!outcome.done) return;
    if (outcome.passed) {
      const placed = skipLevel(readPlacement(), level.number, outcome, today(), set);
      savePlacement(placed);
      setSaved(placed);
    }
    if (!awarded.current) {
      awarded.current = true;
      game.award("diagnostic", "Prueba de nivel");
    }
  }

  function retry() {
    setSet(set === 0 ? 1 : 0);
    setAnswers([]);
    setStarted(true);
    awarded.current = false;
  }

  if (last) {
    return (
      <article className="round placement">
        <p className="eyebrow">
          <i /> PRUEBA DE NIVEL
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          Ya estás en el último nivel
        </h1>
        <p className="pitch">El Nivel {level.number} se completa con sus módulos: no hay un nivel siguiente al que saltar.</p>
        <p>
          <a href={routeRoute}>Volver a Aprender</a>
        </p>
      </article>
    );
  }

  const following = levels[level.number];
  if (current.done) {
    if (current.passed) {
      const start = recommended(marks, available, saved);
      return (
        <article className="round done placement">
          <p className="eyebrow">
            <i /> PRUEBA DE NIVEL
          </p>
          <h1 ref={titleRef} tabIndex={-1}>
            ¡Saltaste el Nivel {level.number}!
          </h1>
          <p className="pitch">
            Acertaste {current.right} de {current.asked}. Ahora estás en el Nivel {following.number}: {following.name}.
          </p>
          <LevelSteps current={following.number} />
          {start && (
            <a className="primary placement-go" href={start.route}>
              Empezar: {start.title} <span aria-hidden="true">→</span>
              <small>{placeLabel(start.id)}</small>
            </a>
          )}
          <p>
            <a href={routeRoute}>Ver mi ruta completa</a>
          </p>
          <p className="small">El salto solo cambia tu ubicación. Puedes practicar el cierre del nivel en Aprender.</p>
        </article>
      );
    }
    const startId = levelTestStart(answers, level.number, set);
    const start = startId && available.some((e) => e.id === startId) ? entryOf(startId) : recommended(marks, available, readPlacement());
    return (
      <article className="round done placement">
        <p className="eyebrow">
          <i /> PRUEBA DE NIVEL
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          Todavía no: te conviene hacer el Nivel {level.number}
        </h1>
        <p className="pitch">
          Acertaste {current.right} de {current.asked}. Sigues en el Nivel {level.number}: {level.name}, sin perder nada de lo
          que ya hiciste.
        </p>
        {start && (
          <a className="primary placement-go" href={start.route}>
            Seguir con: {start.title} <span aria-hidden="true">→</span>
            <small>{placeLabel(start.id)}</small>
          </a>
        )}
        <p>
          <a href={routeRoute}>Volver a Aprender</a>
        </p>
        <p className="small">
          Puedes intentarlo de nuevo, con otras preguntas.{" "}
          <button type="button" className="textbtn" onClick={retry}>
            Intentar otra vez
          </button>
        </p>
      </article>
    );
  }

  if (!started) {
    return (
      <article className="round placement">
        <p className="eyebrow">
          <i /> PRUEBA DE NIVEL · 2 MINUTOS
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          ¿Saltas el Nivel {level.number}: {level.name}?
        </h1>
        <p className="pitch">
          Son 4 preguntas de este nivel. Con 3 aciertos pasas al Nivel {following.number}: {following.name}.
        </p>
        <LevelSteps current={level.number} />
        <ul className="placement-rules">
          <li>Elige «No lo sé» si no estás seguro.</li>
          <li>Si no la apruebas, sigues donde estás y no pierdes nada.</li>
          <li>No da ni quita puntos.</li>
        </ul>
        <button type="button" className="primary" onClick={() => setStarted(true)}>
          Empezar la prueba <span aria-hidden="true">→</span>
        </button>
        <p className="small">
          <a href={routeRoute}>Volver a Aprender</a>
        </p>
      </article>
    );
  }

  return (
    <QuestionView
      item={current.next!}
      money={money}
      number={answers.length + 1}
      titleRef={titleRef}
      onAnswer={answer}
      progress={{ now: answers.length, max: 4, text: `Pregunta ${answers.length + 1} de 4`, label: "Avance de la prueba" }}
      eyebrow={`PRUEBA · NIVEL ${level.number} · ${level.name.toUpperCase()}`}
    />
  );
}

/** Acceso a la prueba de nivel, dentro del nivel actual en Aprender. */
export function LevelSkipLink({ level }: { level: number }) {
  return (
    <p className="level-skip">
      ¿Quieres avanzar? <a href={levelSkipRoute}>Haz la prueba y salta al Nivel {level + 1}</a>
    </p>
  );
}

/** Los cinco niveles en fila, con el actual marcado. */
export function LevelSteps({ current }: { current: number }) {
  return (
    <ol className="level-steps" aria-label="Los cinco niveles">
      {levels.map((l) => (
        <li
          key={l.number}
          className={l.number < current ? "past" : l.number === current ? "here" : undefined}
          aria-current={l.number === current ? "step" : undefined}
        >
          <b>{l.number}</b>
          <span>{l.name}</span>
        </li>
      ))}
    </ol>
  );
}
