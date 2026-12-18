import { useState } from "react";
import type { RefObject } from "react";
import { courseProgress, pillars } from "./catalog.ts";
import type { Entry } from "./catalog.ts";
import { canOpen, CourseSummary, reviewMode } from "./Curriculum.tsx";
import { currentLevel, entryOf, levelDone, levels, openModules, recommended } from "./levels.ts";
import { LevelSkipLink, LevelSteps, placementRoute, usePlacement } from "./Placement.tsx";
import { savePlacement } from "./placement.ts";
import { pulseCatalog, pulseRoute } from "../pulseCatalog.ts";

type Marks = ReadonlyMap<string, string>;

export function RoutePage({
  marks,
  available,
  titleRef,
  together = false,
}: {
  marks: Marks;
  available: Entry[];
  titleRef: RefObject<HTMLHeadingElement | null>;
  /** La clase va junta desde el Nivel 1 (lo eligió el docente): no se ofrece saltar niveles. */
  together?: boolean;
}) {
  const placement = usePlacement();
  const current = currentLevel(marks, available, placement?.level ?? null);
  const next = recommended(marks, available, placement);
  const skipped = new Set(placement?.skipped ?? []);
  // Un solo índice: los pilares son un filtro dentro de la ruta.
  const [pillar, setPillar] = useState<string | null>(null);
  const shown = (id: string) => canOpen(entryOf(id)) && (!pillar || entryOf(id).pillar === pillar);
  return (
    <article className="curriculum route-page">
      <p className="eyebrow">
        <i /> TU RUTA · 5 NIVELES
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        Aprender
      </h1>
      <p className="dek">
        Tú estás aquí: <strong>Nivel {current.number} · {current.name}</strong>. {current.promise}
      </p>
      <LevelSteps current={current.number} />
      {next && (
        <a className="primary route-continue" href={next.route}>
          Continuar: {next.title} <span aria-hidden="true">→</span>
        </a>
      )}
      <CourseSummary marks={marks} />
      {placement ? (
        <p className="route-placement">
          {placement.skipped.length > 0
            ? `${placement.skipped.length === 1 ? "Nivel" : "Niveles"} ${placement.skipped.join(" y ")} ${placement.skipped.length === 1 ? "saltado" : "saltados"} por test. `
            : `El test te ubicó en el Nivel ${placement.level}. `}
          <a href={placementRoute}>Repetir el test</a>
          {placement.level > 1 && (
            <>
              {" · "}
              <button type="button" className="textbtn" onClick={() => savePlacement(null)}>
                Empezar desde el nivel 1
              </button>
            </>
          )}
        </p>
      ) : together ? (
        <p className="route-placement">Tu clase va junta desde el Nivel 1, en el orden de la ruta.</p>
      ) : (
        <p className="route-placement">
          ¿Ya sabes algo de finanzas? <a href={placementRoute}>Haz el test de ubicación</a> y salta lo que ya dominas.
        </p>
      )}
      <div className="pills pillar-filter" role="radiogroup" aria-label="Filtrar por pilar">
        {[null, ...pillars].map((p) => (
          <button key={p ?? "todos"} role="radio" aria-checked={pillar === p} onClick={() => setPillar(p)}>
            {p ?? "Todos"}
          </button>
        ))}
      </div>
      <div className="level-list">
        {levels.map((level) => {
          const here = level.number === current.number;
          const open = openModules(level, available);
          const modules = level.modules.filter(shown);
          if (pillar && modules.length === 0) return null;
          const done = levelDone(level, marks, available);
          const practice = level.practice.filter((p) => p.route !== pulseRoute || pulseCatalog.length > 0);
          return (
            <details key={`${level.number}-${pillar ?? ""}`} className={here ? "level here" : "level"} open={here || Boolean(pillar)}>
              <summary>
                <span className="level-number">{level.number}</span>
                <span>
                  <strong>Nivel {level.number} · {level.name}</strong>
                  <small>
                    {here
                      ? "Tú estás aquí"
                      : done
                        ? "¡Completado!"
                        : skipped.has(level.number)
                          ? "Saltado por test"
                          : `${open.length} ${open.length === 1 ? "módulo" : "módulos"}`}
                  </small>
                </span>
              </summary>
              <p className="level-promise">{level.promise}</p>
              {here && !done && !pillar && !together && level.number < levels.length && <LevelSkipLink level={level.number} />}
              <ol>
                {modules.map((id) => {
                  const entry = entryOf(id);
                  const { read, mastered } = courseProgress(entry, marks);
                  const state = mastered
                      ? "¡Lo lograste!"
                      : skipped.has(level.number) && read === 0
                        ? "Saltado por test"
                        : `${read} de 3 lecciones`;
                  const isNext = next?.id === id;
                  return (
                    <li key={id} className={isNext ? "is-next" : undefined}>
                      <span className="level-index">
                        {level.number}.{level.modules.indexOf(id) + 1}
                        {level.essential.includes(id) && <abbr title="Imprescindible para completar el nivel"> ★</abbr>}
                      </span>
                      <div>
                        <a href={entry.route}>{entry.title}</a>
                        <small>
                          {pillar ? "" : `${entry.pillar} · `}
                          {reviewMode && entry.status === "review" && "En revisión · "}
                          {isNext ? "Siguiente · " : ""}
                          {state}
                        </small>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {practice.length > 0 && !pillar && (
                <div className="level-practice">
                  <h3>Practica este nivel</h3>
                  {practice.map((p) => (
                    <a key={p.route} href={p.route}>
                      {p.title}
                      {p.key && marks.get(p.key) === "1" ? " ✓" : ""}
                    </a>
                  ))}
                </div>
              )}
            </details>
          );
        })}
      </div>
    </article>
  );
}
