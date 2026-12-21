import { otherReadings, useCaseEvidence } from "./curriculum/CaseEvidence";
import { candidate, reviewMode } from "./curriculum/Curriculum";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Course } from "./Course";
import { practiceRoutes } from "./ReasoningPractice";
import type { CourseContent, CourseProgress } from "./Course";
import {
  archiveSources,
  challengeStories,
  claimKinds,
  fareStory,
  gradeReading,
  practiceClaims,
  questionLabels,
} from "./news";
import { packById } from "./game/locale";
import { caseMoney, moduleMoney } from "./localMoney";
import type { ModuleMoney } from "./localMoney";
import "./news.css";

const content: CourseContent = {
  pillar: "Practica",
  number: "07",
  title: "Una noticia no es una orden de compra",
  intro:
    "Una cifra puede ser correcta y aun así sostener un mal titular. Sigue el dato hasta su fuente y descubre hasta dónde llega la evidencia.",
  skill: "Leer una noticia financiera",
  rubric:
    "En un caso nuevo, identifica el hecho, contrasta dos documentos y señala qué dato falta para evaluar una interpretación.",
  contextLabel: "Archivo histórico y casos ficticios",
  caption: "Cuaderno de lectura · Ejemplo ficticio",
  lessons: [
    {
      title: "Subraya lo que se puede verificar",
      body: "Una tienda anuncia que vendió 120 cuadernos en noviembre. Su dueño dice que fue un mes excelente. El registro de caja permite comprobar el número de cuadernos. Para entender «excelente» tendrías que preguntarle qué está comparando.",
      example: "120 cuadernos vendidos en noviembre",
      note: "Al tomar nota de un hecho, conserva quién lo registró, qué contó y en qué periodo. Al recoger una opinión, atribúyela a quien la expresó.",
    },
    {
      title: "Contrasta quién midió qué",
      body: "Dos portales publican la cifra de los 120 cuadernos. Ambos enlazan al mismo comunicado de la tienda. Para contrastarlo puedes consultar el registro de caja o una comprobación independiente que cubra el mismo periodo.",
      example: "Dos titulares pueden venir del mismo registro",
      note: "Lee el origen de cada cifra. Un conteo de visitas a la tienda y un conteo de ventas responden a preguntas diferentes, aunque ambos sean correctos.",
    },
    {
      title: "Pregunta qué falta por saber",
      body: "Una lectora interpreta las ventas como señal de que la tienda ya gana más. Otra pregunta cuánto costaron los cuadernos. Las dos están mirando el mismo titular desde perspectivas distintas.",
      example: "¿Cuánto ingresó y cuánto costó venderlos?",
      note: "Para estudiar la ganancia hacen falta ingresos y costos comparables. Mientras falten esos datos, puedes dejar la decisión abierta sin convertir el titular en una instrucción de compra.",
    },
  ],
  practiceTitle: "Lee dos documentos de septiembre",
  assessmentTitle: "Contrasta un titular nuevo",
};
const dateFormat = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function DateLine({ date }: { date: string }) {
  return (
    <time dateTime={date}>
      {dateFormat.format(new Date(date + "T00:00:00Z"))}
    </time>
  );
}
function ArchiveCover() {
  return (
    <figure className="news-cover">
      <figcaption>
        <span className="eyebrow">ARCHIVO · ESTADOS UNIDOS · 2024</span>
        <strong>Una semana entre dos noticias</strong>
      </figcaption>
      <ol>
        <li>
          <span>11 SEP</span>
          <div>
            Se publica el IPC de agosto.
            <small>Oficina de Estadísticas Laborales</small>
          </div>
        </li>
        <li>
          <span>18 SEP</span>
          <div>
            Se anuncia el recorte de tasas.<small>Reserva Federal</small>
          </div>
        </li>
      </ol>
      <p>¿Puede el primer documento medir el efecto del segundo?</p>
    </figure>
  );
}
function LocalPractice({ openCase }: { openCase: () => void }) {
  const [answer, choose] = useState<string>();
  return (
    <>
      <p>El registro de una feria ficticia muestra 40 pedidos en abril y 50 en mayo. Una nota de la feria atribuye el aumento a un anuncio nuevo.</p>
      <h2>¿Qué puedes verificar con el registro?</h2>
      <div className="choices">
        <button onClick={() => choose("Revisa si hay datos para aislar el efecto del anuncio. ¿Qué otra cosa pudo cambiar?")}>El anuncio causó el aumento</button>
        <button onClick={() => choose("Correcto. Hubo 10 pedidos más. La nota propone una causa, pero el registro solo permite comparar cantidades.")}>Hubo un 25 % más de pedidos</button>
      </div>
      {answer && <p role="status">{answer}</p>}
      <button className="primary" onClick={openCase}>Resolver un caso nuevo</button>
    </>
  );
}

function ArchivePractice({ openCase }: { openCase: () => void }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<keyof typeof claimKinds | null>(null);
  const claim = practiceClaims[index];
  const prompt = useRef<HTMLHeadingElement>(null);
  function next() {
    setChoice(null);
    setIndex((index + 1) % practiceClaims.length);
    prompt.current?.focus();
  }
  return (
    <>
      <p className="dek">
        Los documentos hablan de la economía de Estados Unidos. Uno mide precios
        durante un periodo anterior. El otro registra una decisión posterior y
        la valoración de quienes votaron.
      </p>
      <div className="news-documents">
        {archiveSources.map((s) => (
          <section key={s.url}>
            <p className="news-date">
              <DateLine date={s.date} />
            </p>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            <p className="news-origin">{s.publisher}</p>
            <a href={s.url}>{s.linkLabel}</a>
          </section>
        ))}
      </div>
      <details className="news-perspectives">
        <summary>Comparar dos posturas de la reunión</summary>
        <p>
          La mayoría aprobó un recorte de medio punto porcentual. Michelle W.
          Bowman votó en contra de esa decisión porque prefería reducir el rango
          en un cuarto de punto. Ambos datos constan en el comunicado del 18 de
          septiembre.
        </p>
        <p>
          El comité consideró que los riesgos para el empleo y la inflación
          estaban aproximadamente equilibrados. Esa era su valoración en
          septiembre. El comunicado deja abierta la siguiente decisión y tampoco
          determina cuánto rendirá una inversión.
        </p>
      </details>
      <section className="news-exercise" aria-label="Clasificar frases">
        <p className="eyebrow">
          FRASE {index + 1} DE {practiceClaims.length}
        </p>
        <h2 ref={prompt} tabIndex={-1}>
          ¿Qué clase de afirmación es?
        </h2>
        <p className="news-claim">{claim.text}</p>
        {choice === null ? (
          <div className="news-tags">
            {(Object.keys(claimKinds) as (keyof typeof claimKinds)[]).map(
              (k) => (
                <button key={k} onClick={() => setChoice(k)}>
                  {claimKinds[k]}
                </button>
              ),
            )}
          </div>
        ) : (
          <>
            <div role="status">
              <strong>
                {choice === claim.kind ? "Así es." : "Revisa la frase."}{" "}
                {claimKinds[claim.kind]}.
              </strong>
              <p>{claim.explanation}</p>
            </div>
            <button className="textbtn" onClick={next}>
              {index === practiceClaims.length - 1
                ? "Repasar las frases"
                : "Siguiente frase"}{" "}
              →
            </button>
          </>
        )}
      </section>
      <button className="primary" onClick={openCase}>
        Resolver un caso nuevo <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
function ReadingCase({
  m,
  diagnostic,
  grade,
  exit,
}: {
  m: ModuleMoney;
  diagnostic: boolean;
  grade: (ok: boolean) => void;
  exit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [outcome, setOutcome] = useState<"missing" | "right" | "wrong" | null>(
    null,
  );
  const second = otherReadings[index];
  const evidence = useCaseEvidence(second.check, index, !diagnostic);
  const story = diagnostic ? fareStory(m) : challengeStories[index];
  const caseTitle = useRef<HTMLHeadingElement>(null);
  function check(e: FormEvent) {
    e.preventDefault();
    if (answers.includes(null) || evidence.missing) {
      setOutcome("missing");
      return;
    }
    const correct = gradeReading(story, answers) && evidence.correct;
    grade(correct);
    setOutcome(correct ? "right" : "wrong");
  }
  function retry() {
    setIndex((index + 1) % challengeStories.length);
    setAnswers([null, null, null]);
    setOutcome(null);
    caseTitle.current?.focus();
  }
  return (
    <>
      <div className="news-brief">
        <p className="eyebrow">Expediente ficticio · Diciembre de 2026</p>
        <h2 ref={caseTitle} tabIndex={-1}>
          {story.title}
        </h2>
        <p>{story.perspective}</p>
        {!diagnostic && reviewMode && <p>{second.voice}</p>}
      </div>
      <div className="news-documents">
        {story.sources.map((s, i) => (
          <section key={s.title}>
            <p className="news-date">
              Fuente {i + 1} · <DateLine date={s.date} />
            </p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </section>
        ))}
      </div>
      {outcome === "right" || outcome === "wrong" ? (
        <section className="feedback" role="status">
          <h2>
            {diagnostic
              ? "Ejercicio inicial completado"
              : outcome === "right"
                ? "Lectura crítica lograda"
                : "Revisa el contraste"}
          </h2>
          {evidence.feedback}
          <ol className="news-review">
            {story.questions.map((q, i) => (
              <li key={questionLabels[i]}>
                <strong>
                  {answers[i] === q.correct ? "Acierto" : "Por revisar"} ·{" "}
                  {["Hecho", "Fuentes", "Incertidumbre"][i]}
                </strong>
                <p>{q.explanation}</p>
              </li>
            ))}
          </ol>
          <button
            className="primary"
            onClick={diagnostic || outcome === "right" ? exit : retry}
          >
            {diagnostic || outcome === "right"
              ? "Volver al módulo"
              : "Intentar otro caso"}
          </button>
        </section>
      ) : (
        <form
          aria-label="Tu lectura del caso"
          className="case-questions"
          onSubmit={check}
        >
          {story.questions.map((q, i) => (
            <fieldset key={questionLabels[i]}>
              <legend>{questionLabels[i]}</legend>
              {q.options.map((text, j) => (
                <label key={text}>
                  <input
                    type="radio"
                    name={"news-question-" + i}
                    checked={answers[i] === j}
                    onChange={() => {
                      setAnswers((previous) =>
                        previous.map((a, n) => (n === i ? j : a)),
                      );
                      setOutcome(null);
                    }}
                  />
                  {text}
                </label>
              ))}
            </fieldset>
          ))}
          {evidence.field}
          {outcome === "missing" && (
            <p role="alert">
              {evidence.missing && "Elige un fundamento. "}Elige una respuesta
              en cada pregunta.
            </p>
          )}
          <button className="primary">Comprobar mi lectura</button>
        </form>
      )}
    </>
  );
}
/** `country` es el id del paquete de país elegido en el juego («neutro» por defecto). */
export function NewsModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const m = country ? moduleMoney(packById(country)) : caseMoney;
  return (
    <div className="news-course">
      <Course
        {...props}
        content={candidate ? { ...content, contextLabel: "Documentos ficticios", practiceTitle: "Contrasta dos versiones de una feria" } : content}
        cover={candidate ? <p>Una feria registró más pedidos. ¿Qué pruebas necesitarías para explicar por qué?</p> : <ArchiveCover />}
        extraPractice={
          <a className="reason-entry" href={practiceRoutes.news}>
            Practicar con repreguntas
          </a>
        }
        practice={(openCase) => candidate ? <LocalPractice openCase={openCase} /> : <ArchivePractice openCase={openCase} />}
        assessment={(diagnostic, grade, exit) => (
          <ReadingCase
            m={m}
            diagnostic={diagnostic}
            grade={grade}
            exit={exit}
          />
        )}
      />
    </div>
  );
}
