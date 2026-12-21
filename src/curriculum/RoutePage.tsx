import { LevelExit } from "./LevelExit";
import { today } from "../game/useGame";
import { useState } from "react";
import type { RefObject } from "react";
import { courseProgress, pillars } from "./catalog.ts";
import type { Entry } from "./catalog.ts";
import { candidate, canOpen, CourseSummary, InvestorLink, reviewMode } from "./Curriculum.tsx";
import { routeLevel, entryOf, levelDone, levels, openModules, recommended } from "./levels.ts";
import { LevelSkipLink, LevelSteps, placementRoute, usePlacement } from "./Placement.tsx";
import { placementUnsaved, savePlacement } from "./placement.ts";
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
  const current = routeLevel(marks, available, placement);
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
        <strong>Nivel {current.number} · {current.name}</strong><br />{current.promise}
      </p>
      <LevelSteps current={current.number} />
      {next && (
        <a className="primary route-continue" href={next.route}>
          {courseProgress(next, marks).read ? "Continuar" : "Empezar"} · {next.title} <span aria-hidden="true">→</span>
        </a>
      )}
      <CourseSummary marks={marks} investor={false} />
      {placementUnsaved() && <p role="status">Tu elección solo se conservará en esta sesión porque el navegador bloqueó el guardado.</p>}
      {!together && next && (
        <details className="route-more">
        <summary>Más opciones</summary>
        <label className="route-select">Elegir mi siguiente módulo
          <select style={{ maxWidth: "100%" }} value={placement?.manual && placement.start === next?.id ? next.id : ""}
            onChange={event => {
              const id = event.target.value;
              const level = levels.find(l => l.modules.includes(id));
              if (level) savePlacement({ version: 1, date: today(), level: level.number, start: id,
                manual: true, skipped: [], byLevel: placement?.byLevel ?? {}, set: placement?.set });
            }}>
            <option value="" disabled>Selecciona un módulo pendiente</option>
            {available.filter(e => !courseProgress(e, marks).mastered).map(e =>
              <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </label>
        <InvestorLink marks={marks} />
        </details>
      )}
      {placement ? (
        <p className="route-placement">
          {placement.manual ? "Elegiste tu recorrido. " : placement.skipped.length > 0
            ? `${placement.skipped.length === 1 ? "Nivel" : "Niveles"} ${placement.skipped.join(" y ")} ${placement.skipped.length === 1 ? "saltado" : "saltados"} por test. `
            : `El test te ubicó en el Nivel ${placement.level}. `}
          <a href={placementRoute}>{placement.manual ? "Hacer el test" : "Repetir el test"}</a>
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
          ¿No sabes por dónde empezar? <a href={placementRoute}>Haz el test de ubicación</a>.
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
          const practice = level.practice.filter((p) => candidate || p.route !== pulseRoute || pulseCatalog.length > 0);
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
                        ? "¡Nivel completo!"
                        : skipped.has(level.number)
                          ? "Saltado por test"
                          : `${open.length} ${open.length === 1 ? "módulo" : "módulos"}`}
                  </small>
                </span>
              </summary>
              {!here && <p className="level-promise">{level.promise}</p>}
              {!pillar && (
                <p>
                  {level.modules.filter(id => entryOf(id).status === "beta").every(id => courseProgress(entryOf(id), marks).mastered)
                    && "Lograste los módulos disponibles. "}
                  Llevas {level.essential.filter(id => courseProgress(entryOf(id), marks).mastered).length} de {level.essential.length} módulos clave de este nivel.
                </p>
              )}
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
                        {entry.number}
                        {level.essential.includes(id) && <abbr title="Módulo clave para completar el nivel"> ★</abbr>}
                      </span>
                      <div>
                        <a href={entry.route}>{entry.title}</a>
                        <small>
                          {pillar ? "" : `${entry.pillar} · `}
                          {reviewMode && !candidate && entry.status === "review" && "En revisión · "}
                          {isNext ? "Siguiente · " : ""}
                          {state}
                        </small>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {!pillar && <LevelExit level={level.number} />}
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
