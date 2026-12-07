import { CompanyReport } from "./CompanyReport";
import { curriculumNumber } from "./curriculum/catalog";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { RefObject } from "react";
import {
  editorialPreview as preview,
  pulseCatalog as catalog,
  pulseRoute,
  sampleIssue,
  sampleHref,
  issueHref,
} from "./pulseCatalog";
import type { PulseIssue } from "./pulsePolicy";
import "./pulse.css";

const courseLinks = {
  "04": ["Imprevistos, inflación y acceso a mi dinero", "#ahorra-imprevistos"],
  "05": ["Qué estoy comprando y cómo podría perder", "#aprende-instrumentos"],
  "07": ["Una noticia no es una orden de compra", "#aprende-noticias"],
} as const;
const dateFormat = new Intl.DateTimeFormat("es-VE", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
function dateText(date: string) {
  return dateFormat.format(new Date(date + "T00:00:00Z"));
}
function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
function Exercise({ issue }: { issue: PulseIssue }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const { exercise } = issue;
  return (
    <section className="pulse-exercise" aria-label="Ejercicio de lectura">
      <h2>Pon a prueba tu lectura</h2>
      <p>{exercise.prompt}</p>
      <div className="pulse-answers">
        {exercise.options.map((answer, i) => (
          <button
            key={answer}
            type="button"
            aria-pressed={chosen === i}
            onClick={() => setChosen(i)}
          >
            {answer}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div role="status" className="pulse-feedback">
          <strong>
            {chosen === exercise.answer
              ? "Lectura correcta"
              : "Revisa la unidad"}
          </strong>
          <p>{exercise.explanation}</p>
        </div>
      )}
    </section>
  );
}

function IssueReader({
  issue,
  heading,
}: {
  issue: PulseIssue;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const { source } = issue;
  return (
    <article className="pulse-reader">
      <a className="bank-link" href={pulseRoute}>
        ← Todas las ediciones
      </a>
      <header className="pulse-heading">
        <p className="eyebrow">
          {issue.kind === "dominical"
            ? "EMPRESA BAJO LA LUPA · RESUMEN EDUCATIVO"
            : "RADAR DIARIO"}{" "}
          · {issue.topic}
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {issue.headline}
        </h1>
        <p className="dek">{issue.lead}</p>
        <p className="pulse-meta">
          {issue.approval ? "Edición revisada" : "Borrador para revisión"} ·{" "}
          {dateText(issue.editionDate)}
        </p>
      </header>
      <section>
        <h2>Qué documenta la fuente</h2>
        <p className="pulse-meta">
          {source.publisher} · Documento del {dateText(source.date)}
        </p>
        <dl className="pulse-facts">
          {issue.facts.map((f) => (
            <div key={f.id}>
              <dt>{f.metric}</dt>
              <dd>
                <strong>{f.value}</strong> {f.unit}
              </dd>
              <dd className="pulse-meta">
                {f.entity} · {f.period}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>Cómo lo lee Rubicon</h2>
        {issue.analysis.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <h3>Qué queda por saber</h3>
        <p>{issue.limit}</p>
      </section>
      <section className="pulse-source">
        <h2>Fuente y fecha</h2>
        <p>
          <strong>{source.title}</strong>
        </p>
        <p>{source.locator}</p>
        <a className="bank-link" href={source.url}>
          Consultar fuente primaria
        </a>
        <p className="pulse-meta">
          Cifras contrastadas el {dateText(issue.verifiedOn)}. {source.usage}
        </p>
      </section>
      {preview && sampleHref && issue === sampleIssue && (
        <p>
          <a className="bank-link" href={sampleHref}>
            Ver muestra del informe Plus
          </a>
        </p>
      )}
      <Exercise key={issue.id} issue={issue} />
      <a className="bank-link" href={courseLinks[issue.course][1]}>
        Ir al módulo {curriculumNumber(issue.course)} ·{" "}
        {courseLinks[issue.course][0]}
      </a>
    </article>
  );
}

export function PulsePage({
  titleRef,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const selected = catalog.find((e) => issueHref(e) === hash);
  const last = useRef(hash);
  useEffect(() => {
    if (last.current !== hash) {
      titleRef.current?.focus();
      window.scrollTo(0, 0);
    }
    last.current = hash;
  }, [hash, titleRef]);
  if (preview && sampleIssue && hash === sampleHref)
    return <CompanyReport issue={sampleIssue} titleRef={titleRef} />;
  if (selected)
    return (
      <IssueReader key={selected.id} issue={selected} heading={titleRef} />
    );
  const sunday = catalog.filter((e) => e.kind === "dominical");
  const daily = catalog
    .filter((e) => e.kind === "diaria")
    .sort((a, b) => b.source.date.localeCompare(a.source.date));
  return (
    <article className="pulse-index">
      <header className="pulse-mast">
        <p className="eyebrow">RUBICON EDUCACIÓN · RADAR DIARIO</p>
        <h1 ref={titleRef} tabIndex={-1}>
          El Pulso
        </h1>
        <p className="dek">Economía para leer con la fuente a la vista.</p>
        {preview && (
          <p className="pulse-meta">
            Selección del 7 de diciembre de 2026 · Borradores pendientes de
            aprobación editorial
          </p>
        )}
      </header>
      {catalog.length === 0 ? (
        <p className="pulse-empty">Todavía no hay ediciones aprobadas.</p>
      ) : (
        <>
          {hash.startsWith(pulseRoute + "/") && (
            <p role="status">
              Esa edición no está disponible. Puedes elegir otra del archivo.
            </p>
          )}
          {sunday.map((e) => (
            <section key={e.id} className="pulse-cover">
              <div>
                <p className="eyebrow">
                  EMPRESA BAJO LA LUPA · RESUMEN DOMINICAL ·{" "}
                  {dateText(e.editionDate)}
                </p>
                <h2>
                  <a
                    href={issueHref(e)}
                    aria-label={
                      "Leer edición sobre " + e.id + ". " + e.headline
                    }
                  >
                    {e.headline}
                  </a>
                </h2>
                <p>{e.lead}</p>
              </div>
              <div className="pulse-cover-fact">
                <span>{e.facts[0].metric}</span>
                <strong>{e.facts[0].value}</strong>
                <span>
                  {e.facts[0].unit} · {e.facts[0].period}
                </span>
              </div>
            </section>
          ))}
          <h2 className="pulse-list-heading">Archivo de noticias</h2>
          <ul className="pulse-news">
            {daily.map((e) => (
              <li key={e.id}>
                <p className="pulse-meta">
                  {e.topic} · Fuente del {dateText(e.source.date)}
                </p>
                <h3>
                  <a
                    href={issueHref(e)}
                    aria-label={
                      "Leer edición sobre " + e.id + ". " + e.headline
                    }
                  >
                    {e.headline}
                  </a>
                </h3>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
