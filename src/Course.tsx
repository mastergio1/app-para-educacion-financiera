import { useEffect, useState } from "react";
import type { ReactNode, RefObject } from "react";
import "./ledger.css";
import { curriculumNumber } from "./curriculum/catalog";
import { LegacyLesson } from "./curriculum/LegacyLesson";

export interface CourseProgress {
  resume?: boolean;
  titleRef: RefObject<HTMLHeadingElement | null>;
  read: boolean[];
  mastered: boolean;
  diagnosed: boolean;
  onDiagnostic: (correct: boolean) => void;
  onLesson: (index: number) => void;
  onMastered: () => void;
}

export interface CourseContent {
  pillar: "Organiza" | "Ahorra" | "Aprende" | "Practica";
  number: string;
  title: string;
  intro: string;
  skill: string;
  rubric: string;
  caption: string;
  contextLabel?: string;
  lessons: readonly {
    title: string;
    body: string;
    example: string;
    note: string;
    detail?: string;
  }[];
  practiceTitle: string;
  assessmentTitle: string;
}
type Stage = "overview" | "lesson" | "practice" | "assessment" | "diagnostic";
export function Course({
  resume = false,
  titleRef,
  read,
  mastered,
  diagnosed,
  onDiagnostic,
  onLesson,
  onMastered,
  content,
  cover,
  extraPractice,
  practice,
  assessment,
}: CourseProgress & {
  content: CourseContent;
  cover: ReactNode;
  extraPractice?: ReactNode;
  practice: (openCase: () => void) => ReactNode;
  assessment: (
    diagnostic: boolean,
    grade: (correct: boolean) => void,
    exit: () => void,
  ) => ReactNode;
}) {
  const { lessons } = content;
  const next = read.indexOf(false);
  const continuing = resume && next > 0;
  const [stage, setStage] = useState<Stage>(continuing ? "lesson" : "overview");
  const [lesson, setLesson] = useState(continuing ? next : 0);
  const count = read.filter(Boolean).length;
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage, lesson, titleRef]);
  function start(index: number) {
    setLesson(index);
    setStage("lesson");
  }
  const titleProps = { ref: titleRef, tabIndex: -1 };
  if (stage === "overview")
    return (
      <article className="ledger-module">
        <div className="ledger-cover">
          <div>
            <p className="eyebrow">
              {content.pillar.toUpperCase()} · MÓDULO{" "}
              {Number(curriculumNumber(content.number))} DE 24
            </p>
            <h1 {...titleProps}>{content.title}</h1>
            <p className="dek">{content.intro}</p>
            <button
              className="primary"
              onClick={() => (next === -1 ? setStage("practice") : start(next))}
            >
              {next === -1
                ? "Volver a la práctica"
                : count
                  ? "Continuar las lecciones"
                  : "Empezar las lecciones"}{" "}
              <span aria-hidden="true">→</span>
            </button>
            {!diagnosed && !count && !mastered && (
              <div>
                <button
                  className="textbtn"
                  onClick={() => setStage("diagnostic")}
                >
                  ¿Cuánto sé de este tema?
                </button>
              </div>
            )}
            {extraPractice}
            <p className="meta">
              3 lecciones · {content.contextLabel ?? "Dinero ficticio"}
            </p>
          </div>
          {cover}
        </div>
        <div className="lower">
          <section>
            <h2>Dentro del módulo</h2>
            {lessons.map((l, i) => (
              <button className="row" key={l.title} onClick={() => start(i)}>
                <span className="index">0{i + 1}</span>
                <span>{l.title}</span>
                <span className="end" aria-hidden="true">
                  {read[i] ? "✓" : "→"}
                </span>
              </button>
            ))}
          </section>
          <aside>
            <h2>{content.skill}</h2>
            <p>
              {mastered
                ? "¡Módulo logrado! Aprobaste la prueba."
                : content.rubric}
            </p>
            <button className="textbtn" onClick={() => setStage("assessment")}>
              Ir a la prueba del módulo →
            </button>
          </aside>
        </div>
      </article>
    );
  const item = lessons[lesson];
  return (
    <article className="ledger-module ledger-work">
      <p className="eyebrow">
        {content.pillar.toUpperCase()} · MÓDULO {Number(curriculumNumber(content.number))} DE 24 ·{" "}
        {stage === "lesson"
          ? "LECCIÓN " + (lesson + 1) + " DE 3"
          : stage === "practice"
            ? "PRÁCTICA GUIADA"
            : stage === "diagnostic"
              ? "¿CUÁNTO SÉ DE ESTE TEMA?"
              : "PRUEBA DEL MÓDULO"}
      </p>
      <h1 {...titleProps}>
        {stage === "lesson"
          ? item.title
          : stage === "practice"
            ? content.practiceTitle
            : content.assessmentTitle}
      </h1>
      {stage === "lesson" ? (
        <>
          <LegacyLesson key={lesson} code={content.number} index={lesson}>
            <p className="dek">{item.body}</p>
            <div className="calculation">
              <span>{content.caption}</span>
              <strong>{item.example}</strong>
            </div>
            <p>{item.note}</p>
            {item.detail && <p className="meta">{item.detail}</p>}

            <button
              className="primary"
              onClick={() => {
                onLesson(lesson);
                if (lesson < lessons.length - 1) setLesson(lesson + 1);
                else setStage("practice");
              }}
            >
              {lesson < lessons.length - 1
                ? "Siguiente lección"
                : "Abrir práctica"}{" "}
              <span aria-hidden="true">→</span>
            </button>
          </LegacyLesson>
        </>
      ) : stage === "practice" ? (
        practice(() => setStage("assessment"))
      ) : (
        assessment(
          stage === "diagnostic",
          (correct) => {
            if (stage === "diagnostic") onDiagnostic(correct);
            else if (correct) onMastered();
          },
          () => setStage("overview"),
        )
      )}
      <div>
        <button className="back" onClick={() => setStage("overview")}>
          ← Índice del módulo
        </button>
      </div>
    </article>
  );
}
