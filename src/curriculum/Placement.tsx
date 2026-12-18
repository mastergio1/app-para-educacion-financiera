import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { options } from "./model.ts";
import { localizeStandalone, storedMoney } from "./localize.ts";
import { levels, recommended, placeLabel } from "./levels.ts";
import type { Entry } from "./catalog.ts";
import {
  dontKnow,
  nextSet,
  placementEvent,
  placementKey,
  readPlacement,
  result as placementResult,
  savePlacement,
  step as placementStep,
} from "./placement.ts";
import type { Answers, PlacementResult, PlacementSet } from "./placement.ts";
import { today } from "../game/useGame.ts";
import type { Game } from "../game/useGame.ts";

export const placementRoute = "#ubicacion";
export const routeRoute = "#ruta";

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
    const mastered = levels.filter((l) => final.skipped.includes(l.number));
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
        {mastered.length > 0 ? (
          <p>
            <strong>Ya dominas:</strong> {mastered.map((l) => `Nivel ${l.number} · ${l.name}`).join(", ")}. Puedes repasarlos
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
          Esto es una sugerencia: todos los módulos siguen abiertos. Puedes repetir el test cuando quieras, con otras preguntas.{" "}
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
  const question = localizeStandalone(next.question, money);
  const level = levels[next.level - 1];
  return (
    <article className="round placement">
      <div className="round-head">
        <p className="eyebrow">
          <i /> NIVEL {level.number} DE {levels.length} · {level.name.toUpperCase()}
        </p>
        <div
          className="roundbar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={levels.length}
          aria-valuenow={level.number - 1}
          aria-valuetext={`Nivel ${level.number} de ${levels.length}`}
          aria-label="Avance del test"
        >
          <span style={{ width: `${((level.number - 1) / levels.length) * 100}%` }} />
        </div>
      </div>
      <p className="small">Pregunta {asked + 1}</p>
      <h1 ref={titleRef} tabIndex={-1} className="placement-question">
        {question.prompt}
      </h1>
      <div className="choices">
        {options(question).map((choice) => (
          <button key={choice} type="button" onClick={() => answer(question.correct.includes(choice))}>
            {choice}
          </button>
        ))}
        <button type="button" className="dont-know" onClick={() => answer(false)}>
          {dontKnow}
        </button>
      </div>
    </article>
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
