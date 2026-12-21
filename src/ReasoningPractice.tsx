import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { parseCents, usd } from "./fees";
import { followUp, gradeTransfer, practice } from "./reasoning";
import type { Answer, Marks, Topic } from "./reasoning";
import "./reasoning.css";

export const practiceRoutes = {
  fees: "#practica-comisiones",
  news: "#practica-noticias",
};
type Stage =
  | "entry"
  | "prediction"
  | "reason"
  | "follow"
  | "example"
  | "decision"
  | "evidence"
  | "change"
  | "result";
type Support =
  "Palabra" | "Procedimiento" | "Ejemplo solicitado" | "Inicio guiado";
type Outcome = {
  marks: Marks;
  decision: Answer;
  evidence: string;
  change: string;
};
const labels = {
  decision: "Decisión",
  evidence: "Fundamento",
  change: "Cambio de condición",
};
function describe(key: keyof Marks, marks: Marks) {
  return (
    labels[key] +
    (marks[key]
      ? key === "decision"
        ? " acertada"
        : " acertado"
      : " por revisar")
  );
}
function Choices({
  values,
  onChoose,
}: {
  values: readonly string[];
  onChoose: (v: string) => void;
}) {
  return (
    <div className="reason-choices">
      {values.map((value) => (
        <button type="button" key={value} onClick={() => onChoose(value)}>
          {value}
        </button>
      ))}
    </div>
  );
}
function Amount({ onAnswer }: { onAnswer: (amount: number) => void }) {
  const [text, setText] = useState("");
  const [invalid, setInvalid] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseCents(text);
    if (cents === null) {
      setInvalid(true);
      return;
    }
    onAnswer(cents);
  }
  return (
    <form className="reason-amount" onSubmit={submit}>
      <label htmlFor="reason-amount">Importe en US$</label>
      <p id="reason-format">
        Puedes usar coma o punto y el signo menos para una pérdida.
      </p>
      <input
        id="reason-amount"
        aria-invalid={invalid}
        aria-describedby={
          invalid ? "reason-format reason-error" : "reason-format"
        }
        autoComplete="off"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setInvalid(false);
        }}
      />
      {invalid && (
        <p id="reason-error" role="alert">
          Escribe un importe con hasta dos decimales.
        </p>
      )}
      <button className="primary">Confirmar importe</button>
    </form>
  );
}
function KeyedChoices({
  options,
  onChoose,
}: {
  options: Record<string, string>;
  onChoose: (key: string) => void;
}) {
  return (
    <div className="reason-choices">
      {Object.entries(options).map(([key, label]) => (
        <button key={key} onClick={() => onChoose(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}
export function ReasoningPractice({
  topic,
  diagnostic,
  onMastered,
}: {
  topic: Topic;
  diagnostic: "right" | "wrong" | null;
  onMastered: () => void;
}) {
  const content = practice[topic];
  const [stage, setStage] = useState<Stage>("entry");
  const [prediction, setPrediction] = useState("");
  const [reason, setReason] = useState("");
  const [follow, setFollow] = useState("");
  const [feedback, setFeedback] = useState("");
  const [supports, setSupports] = useState<Support[]>([]);
  const [caseIndex, setCaseIndex] = useState(0);
  const [decision, setDecision] = useState<Answer>("");
  const [evidence, setEvidence] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [first, setFirst] = useState<Outcome | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const followQuestion = content.follow[follow];
  const item = content.cases[caseIndex];
  const training = ["prediction", "reason", "follow"].includes(stage);
  const transfer = ["decision", "evidence", "change"].includes(stage);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage, follow, caseIndex]);
  function note(help: Support) {
    setSupports((previous) =>
      previous.includes(help) ? previous : [...previous, help],
    );
  }
  function startCase(index: number) {
    setCaseIndex(index);
    setDecision("");
    setEvidence("");
    setOutcome(null);
    setStage("decision");
  }
  function openFollow(choice: string, why: string) {
    setFeedback("");
    setReason(why);
    setFollow(followUp(topic, choice, why));
    setStage("follow");
    if (choice === "unsure" || why === "unsure") note("Inicio guiado");
  }
  function checkFollow(answer: Answer) {
    if (answer !== followQuestion.correct) {
      setFeedback(followQuestion.hint);
      note("Procedimiento");
      return;
    }
    setFeedback("");
    if (followQuestion.next) setFollow(followQuestion.next);
    else setStage("example");
  }
  function finish(change: string) {
    const marks = gradeTransfer(item, decision, evidence, change);
    const result = { marks, decision, evidence, change };
    setOutcome(result);
    setFirst((previous) => previous ?? result);
    setStage("result");
    if (marks.decision && marks.evidence && marks.change) onMastered();
  }
  function worked() {
    note("Ejemplo solicitado");
    setFeedback("");
    setStage("example");
  }
  const headings: Record<Stage, string> = {
    entry: content.name,
    prediction: content.prediction,
    reason: "¿Qué te hizo elegir?",
    follow: followQuestion?.question ?? "",
    example: "El ejemplo resuelto",
    decision: item.decisionPrompt,
    evidence: "¿Qué dato sostiene tu decisión?",
    change: item.changePrompt,
    result:
      outcome && Object.values(outcome.marks).every(Boolean)
        ? "Caso justificado"
        : "Revisa tu razonamiento",
  };
  return (
    <article className="reason-practice">
      <p className="eyebrow">
        {content.name} ·{" "}
        {transfer || stage === "result"
          ? "Caso nuevo"
          : "Práctica con repreguntas"}
      </p>
      <h1 ref={title} tabIndex={-1}>
        {headings[stage]}
      </h1>
      {stage === "follow" ? (
        <details
          className="reason-context"
          key={follow}
          open={!["cheaper", "newRecord", "independent"].includes(follow)}
        >
          <summary>Datos del caso inicial</summary>
          <p>{content.scenario}</p>
        </details>
      ) : (
        (stage === "entry" || training || stage === "example") && (
          <p className="reason-scenario">{content.scenario}</p>
        )
      )}
      {stage === "entry" && (
        <>
          <p>
            {diagnostic === "wrong"
              ? "Según tu diagnóstico en este tema, te puede ayudar ver el ejemplo primero."
              : diagnostic === "right"
                ? "Según tu diagnóstico en este tema, puedes empezar por el caso más difícil."
                : "Elige cómo quieres empezar."}
          </p>
          <div className="reason-choices">
            <button onClick={worked}>Ver un ejemplo</button>
            <button onClick={() => setStage("prediction")}>
              Intentarlo por mi cuenta
            </button>
            <button onClick={() => startCase(caseIndex)}>
              Probar un caso más difícil
            </button>
          </div>
        </>
      )}
      {stage === "prediction" && (
        <KeyedChoices
          options={content.predictions}
          onChoose={(value) => {
            setPrediction(value);
            setStage("reason");
          }}
        />
      )}
      {stage === "reason" && (
        <>
          <p>Elegiste «{content.predictions[prediction]}».</p>
          <KeyedChoices
            options={content.reasons}
            onChoose={(why) => openFollow(prediction, why)}
          />
        </>
      )}
      {(stage === "prediction" || stage === "reason") && (
        <button
          className="textbtn"
          onClick={() =>
            openFollow(stage === "prediction" ? "unsure" : prediction, "unsure")
          }
        >
          No sé por dónde empezar
        </button>
      )}
      {stage === "follow" && (
        <>
          {reason !== "unsure" && (
            <p>Tu razón fue «{content.reasons[reason]}».</p>
          )}
          {followQuestion.lead && <p>{followQuestion.lead}</p>}
          {followQuestion.choices ? (
            <Choices values={followQuestion.choices} onChoose={checkFollow} />
          ) : (
            <Amount key={follow} onAnswer={checkFollow} />
          )}
          <div role="status">{feedback}</div>
        </>
      )}
      {training && (
        <div className="reason-help">
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) note("Palabra");
            }}
          >
            <summary>Aclarar una palabra</summary>
            <p>{content.wordHelp}</p>
          </details>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) note("Procedimiento");
            }}
          >
            <summary>{content.methodLabel}</summary>
            <p>{content.methodHelp}</p>
          </details>
          <button className="textbtn" onClick={worked}>
            Ver un ejemplo
          </button>
        </div>
      )}
      {stage === "example" && (
        <>
          <div className="calculation">
            <p>{content.worked}</p>
            <p>{content.takeaway}</p>
          </div>
          <button className="primary" onClick={() => startCase(caseIndex)}>
            Resolver un caso nuevo
          </button>
        </>
      )}
      {transfer && (
        <>
          <section className="reason-case">
            <h2>{item.title}</h2>
            <p>{item.brief}</p>
          </section>
          {stage === "decision" &&
            (item.decisions ? (
              <Choices
                values={item.decisions}
                onChoose={(value) => {
                  setDecision(value);
                  setStage("evidence");
                }}
              />
            ) : (
              <Amount
                onAnswer={(value) => {
                  setDecision(value);
                  setStage("evidence");
                }}
              />
            ))}
          {stage !== "decision" && (
            <p>
              Tu decisión fue «
              {typeof decision === "number" ? usd(decision) : decision}».
            </p>
          )}
          {stage === "evidence" && (
            <Choices
              values={item.evidence}
              onChoose={(value) => {
                setEvidence(value);
                setStage("change");
              }}
            />
          )}
          {stage === "change" && (
            <Choices values={item.changes} onChoose={finish} />
          )}
        </>
      )}
      {stage === "result" && outcome && first && (
        <>
          <h2>{item.title}</h2>
          <dl className="reason-results">
            {(["decision", "evidence", "change"] as const).map((key) => (
              <div key={key}>
                <dt>{describe(key, outcome.marks)}</dt>
                <dd>
                  {typeof outcome[key] === "number"
                    ? usd(Number(outcome[key]))
                    : outcome[key]}
                </dd>
              </div>
            ))}
          </dl>
          <p>{item.explanation}</p>
          <p className="meta">
            Primer caso de esta visita · {describe("decision", first.marks)},{" "}
            {describe("evidence", first.marks).toLowerCase()},{" "}
            {describe("change", first.marks).toLowerCase()}.
          </p>
          <p className="meta">
            Ayudas usadas en la práctica · {supports.join(", ") || "Ninguna"}.
          </p>
          <button
            className="primary"
            onClick={() => startCase((caseIndex + 1) % content.cases.length)}
          >
            Resolver otro caso
          </button>
          <a className="bank-link" href="#progreso">
            Ver mi progreso
          </a>
        </>
      )}
      {(training || stage === "example" || stage === "decision") && (
        <div>
          <button
            className="back reason-back"
            onClick={() => {
              setFeedback("");
              setStage("entry");
            }}
          >
            Cambiar la ayuda
          </button>
        </div>
      )}
    </article>
  );
}
