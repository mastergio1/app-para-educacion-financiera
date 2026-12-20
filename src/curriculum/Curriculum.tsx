import { useEffect, useState, useSyncExternalStore } from "react";
import type { RefObject } from "react";
import { catalog, courseProgress, pillars } from "./catalog";
import type { Entry } from "./catalog";
import "./curriculum.css";

export const candidate = import.meta.env.MODE === "candidato";
export const reviewMode =
  candidate || import.meta.env.DEV || import.meta.env.MODE === "editorial";
type TitleRef = RefObject<HTMLHeadingElement | null>;
type Marks = ReadonlyMap<string, string>;
export type CourseProps = {
  entry: Entry;
  section: string;
  marks: Marks;
  save: (key: string) => void;
  titleRef: TitleRef;
};
const loadCourses = reviewMode ? () => import("./CourseRunner") : null;
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
export function canOpen(item: Entry) {
  return item.status === "beta" || reviewMode;
}

export function allLessons(marks: Marks) {
  return catalog.length === 24 && catalog.every(item => courseProgress(item, marks).read === 3);
}

/** Lecciones leídas en todo el pensum. */
function lessonsRead(marks: Marks) {
  return catalog.reduce((n, item) => n + courseProgress(item, marks).read, 0);
}

export function InvestorLink({ marks }: { marks: Marks }) {
  if (!reviewMode) return null;
  // El aviso del test del inversor solo aparece cuando falta poco para abrirlo (4 módulos o menos).
  const left = catalog.length * 3 - lessonsRead(marks);
  return <div>
    {allLessons(marks)
    ? <a className="curriculum-jump" href="#curso/proyecto-final/inversor">Test del inversor · Simular una primera orden</a>
    : left <= 12 && <p>Test del inversor · Se abre cuando termines {left === 1 ? "la última lección" : `las ${left} lecciones que te faltan`}.</p>}
    <p><a href="#curso/proyecto-final/perfil">Perfil de inversionista · Explorar mi reacción al riesgo</a></p>
    <small>Opcional. No cambia tu avance.</small>
  </div>;
}

export function CourseSummary({ marks, investor = true }: { marks: Marks; investor?: boolean }) {
  const active = catalog.filter(canOpen);
  const states = active.map((c) => courseProgress(c, marks));
  return (
    <div className="curriculum-totals">
      <strong>
        {states.filter((x) => x.mastered).length} de {active.length}{" "}
        módulos logrados
      </strong>
      <span>
        {states.reduce((n, x) => n + x.read, 0)} de {active.length * 3}{" "}
        lecciones completadas
      </span>
      {investor && <InvestorLink marks={marks} />}
    </div>
  );
}

export function AdditionalProgress({ marks }: { marks: Marks }) {
  if (!reviewMode) return null;
  return (
    <details className="curriculum-progress">
      <summary>{candidate ? "Avance de los módulos adicionales" : "Avance de los módulos en revisión"}</summary>
      <ul>
        {catalog
          .filter((c) => c.status === "review")
          .map((c) => {
            const state = courseProgress(c, marks);
            return (
              <li key={c.id}>
                <a href={c.route}>{c.title}</a> · {state.read} de 3 lecciones ·{" "}
                {state.mastered ? "Módulo logrado" : "Prueba pendiente"}
              </li>
            );
          })}
      </ul>
    </details>
  );
}

export function Curriculum({
  marks,
  titleRef,
}: {
  marks: Marks;
  titleRef: TitleRef;
}) {
  return (
    <article className="curriculum">
      <p className="eyebrow">Rubicon Educación · Pensum</p>
      <h1 ref={titleRef} tabIndex={-1}>
        Pensum completo
      </h1>
      <p className="dek">
        Todos los módulos son gratis. Elige una habilidad y comprueba si puedes
        aplicarla en un caso nuevo.
      </p>
      <CourseSummary marks={marks} />
      <p>
        {candidate ? "24 módulos · 72 lecciones · 24 pruebas" : reviewMode
          ? `En esta vista de revisión puedes probar los ${catalog.length} módulos.`
          : `Hoy puedes cursar ${catalog.filter((c) => c.status === "beta").length} módulos.`}
      </p>
      <div className="pillar-list">
        {pillars.map((pillar) => (
          <section key={pillar}>
            <h2>{pillar}</h2>
            <ol start={catalog.find((c) => c.pillar === pillar)!.number}>
              {catalog
                .filter((c) => c.pillar === pillar)
                .map((c) => {
                  const { read, mastered } = courseProgress(c, marks);
                  return (
                    <li key={c.id}>
                      <div>
                        {canOpen(c) ? (
                          <a href={c.route}>{c.title}</a>
                        ) : (
                          <strong>{c.title}</strong>
                        )}
                        <small>
                          {reviewMode && !candidate &&
                            c.status === "review" &&
                            "En revisión · "}
                          {canOpen(c)
                            ? mastered
                              ? "¡Lo lograste!"
                              : read + " de 3 lecciones"
                            : "Aún no disponible"}
                        </small>
                      </div>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
      <aside className="course-links">
        <h2>Laboratorios y noticias</h2>
        <a href="#el-pulso">El Pulso</a>
        {reviewMode && <a href="#el-enjambre">El Enjambre</a>}
        <a href="#radar-carteras">Radar de Carteras</a>
      </aside>
    </article>
  );
}
export function CourseRoute({
  marks,
  save,
  titleRef,
}: {
  marks: Marks;
  save: (key: string) => void;
  titleRef: TitleRef;
}) {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const [, id, ...path] = hash.split("/");
  const swarm = hash === "#el-enjambre";
  const entry = catalog.find((c) => c.id === id && c.status === "review");
  const [tools, setTools] = useState<typeof import("./CourseRunner") | null>(
    null,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if ((!entry && !swarm) || !loadCourses) return;
    let active = true;
    setFailed(false);
    loadCourses()
      .then((m) => {
        if (active) setTools(m);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [entry, swarm]);
  if ((!entry && !swarm) || !loadCourses)
    return (
      <article>
        <h1 ref={titleRef} tabIndex={-1}>
          {entry || swarm ? "Módulo en revisión" : "Módulo no encontrado"}
        </h1>
        <p>{entry?.title}</p>
        <a href="#pensum">Volver al pensum</a>
      </article>
    );
  if (!tools)
    return (
      <article>
        <h1 ref={titleRef} tabIndex={-1}>
          {failed ? "La carga se interrumpió" : "Abriendo el módulo"}
        </h1>
        {failed && (
          <button className="primary" onClick={() => location.reload()}>
            Reintentar la carga
          </button>
        )}
        <p>
          <a href="#pensum">Volver al pensum</a>
        </p>
      </article>
    );
  if (swarm) return <tools.Swarm titleRef={titleRef} />;
  if (!entry) return null;
  return (
    <tools.CourseRunner
      key={entry.id + "/" + path.join("/")}
      entry={entry}
      section={path.join("/")}
      marks={marks}
      save={save}
      titleRef={titleRef}
    />
  );
}
export function RelatedLabs({ number }: { number: number }) {
  const tools: { href: string; name: string }[] = [];
  if ([18, 19, 22, 24].includes(number))
    tools.push({ href: "#el-pulso", name: "El Pulso" });
  if (reviewMode && [15, 19, 22, 23, 24].includes(number))
    tools.push({ href: "#el-enjambre", name: "El Enjambre" });
  if ([17, 22, 23, 24].includes(number))
    tools.push({ href: "#radar-carteras", name: "Radar de Carteras" });
  if (!tools.length) return null;
  return (
    <aside className="course-links" aria-label="Prácticas relacionadas">
      <h2>Explorar el caso</h2>
      {tools.map((t) => (
        <a key={t.href} href={t.href}>
          {t.name}
        </a>
      ))}
    </aside>
  );
}
