import { useCaseEvidence, evidenceChecks } from "./curriculum/CaseEvidence";
import { useState } from "react";
import type { FormEvent } from "react";
import { Course } from "./Course";
import type { CourseContent, CourseProgress } from "./Course";
import { parseCents, usd } from "./fees";
import {
  afterFirstWeek,
  challengeGoals,
  diagnosticGoal,
  goalPlan,
  practiceGoal,
  readSavedGoal,
  savedGoalKey,
} from "./savings";
import type { SavingsGoal } from "./savings";
import "./savings.css";

const content: CourseContent = {
  pillar: "Ahorra",
  number: "03",
  title: "Una meta que sí puedo sostener",
  intro:
    "Quieres apartar US$60 para materiales de estudio. Ya tienes US$12. Arma un plan de cuatro semanas y ajústalo si un cobro llega incompleto.",
  skill: "Ajustar una meta de ahorro",
  rubric:
    "Calcula el aporte que exigiría la fecha original y elige un plazo compatible con lo que queda después de tus gastos necesarios.",
  caption: "Caso ficticio · 7 de diciembre de 2026",
  practiceTitle: "Ajusta tu meta",
  assessmentTitle: "¿Qué plan puedes sostener?",
  lessons: [
    {
      title: "Calcula lo que falta",
      body: "Empieza con el precio de la meta y el dinero que ya está apartado para ella. Divide lo que falta entre las semanas disponibles.",
      example: "(US$60 − US$12) ÷ 4 = US$12 por semana",
      note: "En este caso haces un aporte al final de cada semana. La meta mantiene su precio y el ahorro no genera intereses.",
    },
    {
      title: "Ponle un tope al aporte",
      body: "Después de cubrir los gastos necesarios, el hogar puede apartar hasta US$12 por semana. Compara ese margen con el aporte que pide la meta.",
      example: "US$48 pendientes ÷ US$12 de margen = 4 semanas",
      note: "Si el margen bajara a US$8 semanales, harían falta seis semanas para reunir los US$48. Revisa el plazo antes de comprometer dinero destinado a otros pagos.",
    },
    {
      title: "Recalcula después de una semana difícil",
      body: "La primera semana solo pudiste aportar US$6. Ahora tienes US$18 apartados. Quedan tres semanas del plazo inicial y todavía necesitas US$42.",
      example: "US$42 ÷ 3 = US$14 por semana",
      note: "Con un margen de US$12, puedes aportar US$12, US$12, US$12 y US$6 en cuatro semanas más. Alcanzas la meta en la quinta semana desde el inicio.",
    },
  ],
};

function weeks(n: number) {
  return n + " " + (n === 1 ? "semana" : "semanas");
}
function GoalCover() {
  const plan = goalPlan(practiceGoal);
  return (
    <section
      className="savings-cover-card"
      aria-label="Plan inicial de la meta"
    >
      <p className="eyebrow">PLAN INICIAL · USD FICTICIOS</p>
      <h2>Camino a US$60</h2>
      <ol className="savings-chart">
        {Array.from({ length: practiceGoal.weeks + 1 }, (_, i) => {
          const total = practiceGoal.saved + i * plan.weekly!;
          return (
            <li key={i}>
              <strong>{usd(total).replace(",00", "")}</strong>
              <div className="savings-column" aria-hidden="true">
                <i
                  style={{ height: (100 * total) / practiceGoal.target + "%" }}
                />
              </div>
              <span>{i === 0 ? "Inicio" : "Sem. " + i}</span>
            </li>
          );
        })}
      </ol>
      <p>Ahorro acumulado con un aporte de US$12 cada semana.</p>
    </section>
  );
}

const fieldLabels = {
  target: "Monto de la meta",
  saved: "Ahorro al inicio",
  weeks: "Plazo inicial en semanas",
  actual: "Aporte realizado la primera semana",
  capacity: "Margen semanal para las semanas siguientes",
} as const;
const fields = Object.keys(fieldLabels) as (keyof SavingsGoal)[];
type Draft = Record<keyof SavingsGoal, string>;
function initialDraft(): Draft {
  let goal = practiceGoal;
  try {
    goal = readSavedGoal(localStorage.getItem(savedGoalKey)) ?? practiceGoal;
  } catch {
    /* Storage can be unavailable. */
  }
  const amount = (n: number) => (n / 100).toFixed(2).replace(".", ",");
  return {
    target: amount(goal.target),
    saved: amount(goal.saved),
    weeks: String(goal.weeks),
    actual: amount(goal.actual),
    capacity: amount(goal.capacity),
  };
}
function evaluateDraft(draft: Draft) {
  const goal = {} as SavingsGoal;
  for (const key of fields) {
    const value =
      key === "weeks"
        ? /^\d+$/.test(draft.weeks.trim())
          ? Number(draft.weeks)
          : null
        : parseCents(draft[key]);
    if (value === null)
      return {
        error:
          "Revisa «" +
          fieldLabels[key] +
          "». Usa semanas enteras e importes con hasta dos decimales.",
      } as const;
    goal[key] = value;
  }
  try {
    return { goal, plan: afterFirstWeek(goal) } as const;
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Revisa los datos del plan.",
    } as const;
  }
}
const actions = {
  keep: "Mantener la fecha",
  extend: "Extender el plazo",
  pause: "Pausar los aportes",
  done: "Meta alcanzada",
} as const;
function advice(plan: ReturnType<typeof afterFirstWeek>, goal: SavingsGoal) {
  if (plan.action === "done") return "Ya reuniste el importe de la meta.";
  if (plan.action === "pause")
    return "Con margen semanal de US$0, pausa los aportes y revisa el plan cuando vuelva a quedar dinero libre.";
  return (
    "Al aportar hasta " +
    usd(goal.capacity) +
    " por semana, necesitas al menos " +
    weeks(plan.minimumWeeks!) +
    " más para reunir " +
    usd(plan.gap) +
    ". El último aporte cubre solo lo que falte."
  );
}

function Planner({ openCase }: { openCase: () => void }) {
  const [draft, setDraft] = useState(initialDraft);
  const [message, setMessage] = useState("");
  const result = evaluateDraft(draft);
  function save(event: FormEvent) {
    event.preventDefault();
    if (!result.goal) return;
    try {
      localStorage.setItem(
        savedGoalKey,
        JSON.stringify({ version: 1, goal: result.goal }),
      );
      setMessage("Simulación guardada en este navegador.");
    } catch {
      setMessage(
        "El navegador bloqueó el guardado. Puedes seguir usando esta simulación durante la sesión.",
      );
    }
  }
  return (
    <>
      <p>
        Usa cantidades ficticias en dólares. Cambia el aporte de la primera
        semana o el margen semanal después de gastos. Observa si la fecha
        inicial todavía se puede cumplir.
      </p>
      <div className="ledger-grid">
        <form className="ledger-form" onSubmit={save}>
          <h2>Datos de la simulación</h2>
          {fields.map((key) => (
            <div key={key}>
              <label htmlFor={"goal-" + key}>{fieldLabels[key]}</label>
              <input
                id={"goal-" + key}
                inputMode={key === "weeks" ? "numeric" : "decimal"}
                autoComplete="off"
                value={draft[key]}
                onChange={(e) => {
                  setDraft({ ...draft, [key]: e.target.value });
                  setMessage("");
                }}
              />
            </div>
          ))}
          <button className="primary" disabled={!result.goal}>
            Guardar simulación
          </button>
          <p className="meta" role="status">
            {message || "Se guarda en este dispositivo cuando pulsas el botón."}
          </p>
        </form>
        <section
          className="savings-result"
          aria-label="Plan después de la primera semana"
          aria-live="polite"
        >
          {result.plan && result.goal ? (
            <>
              <p className="eyebrow">DESPUÉS DE LA PRIMERA SEMANA</p>
              <h2>{actions[result.plan.action]}</h2>
              <dl>
                <div>
                  <dt>Ya apartado</dt>
                  <dd>{usd(result.goal.saved + result.goal.actual)}</dd>
                </div>
                <div>
                  <dt>Falta para la meta</dt>
                  <dd>{usd(result.plan.gap)}</dd>
                </div>
                <div>
                  <dt>Plazo que queda</dt>
                  <dd>{weeks(result.plan.weeksLeft)}</dd>
                </div>
                <div>
                  <dt>Aporte semanal del plan inicial</dt>
                  <dd>{usd(goalPlan(result.goal).weekly!)}</dd>
                </div>
                <div>
                  <dt>Aporte revisado para la misma fecha</dt>
                  <dd>
                    {result.plan.weekly === null
                      ? "Plazo vencido"
                      : usd(result.plan.weekly)}
                  </dd>
                </div>
              </dl>
              <p>{advice(result.plan, result.goal)}</p>
            </>
          ) : (
            <p role="alert">{result.error}</p>
          )}
        </section>
      </div>
      <button className="primary" onClick={openCase}>
        Resolver un caso nuevo <span aria-hidden="true">→</span>
      </button>
    </>
  );
}

function GoalCase({
  diagnostic,
  grade,
  exit,
}: {
  diagnostic: boolean;
  grade: (correct: boolean) => void;
  exit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const evidence = useCaseEvidence(evidenceChecks.savings, index, !diagnostic);
  const [answer, setAnswer] = useState("");
  const [decision, setDecision] = useState("");
  const [feedback, setFeedback] = useState<
    null | "invalid" | "right" | "wrong"
  >(null);
  const goal = diagnostic ? diagnosticGoal : challengeGoals[index];
  const plan = afterFirstWeek(goal);
  function check(event: FormEvent) {
    event.preventDefault();
    const amount = parseCents(answer);
    if (amount === null || amount < 0 || !decision || evidence.missing) {
      setFeedback("invalid");
      return;
    }
    const correct =
      amount === plan.weekly && decision === plan.action && evidence.correct;
    setFeedback(correct ? "right" : "wrong");
    grade(correct);
  }
  function retry() {
    setIndex((index + 1) % challengeGoals.length);
    setAnswer("");
    setDecision("");
    setFeedback(null);
  }
  return (
    <>
      <div className="savings-case">
        <p className="eyebrow">
          {diagnostic ? "DIAGNÓSTICO" : "CASO " + (index + 1)} · USD FICTICIOS
        </p>
        <h2>Una semana después</h2>
        <p>
          La meta es de <strong>{usd(goal.target)}</strong>. El plan empezó con{" "}
          {usd(goal.saved)} apartados y un plazo de {weeks(goal.weeks)}. Al
          cerrar la primera semana se aportaron {usd(goal.actual)}. Para las
          siguientes semanas quedan{" "}
          <strong>{usd(goal.capacity)} semanales</strong> después de cubrir lo
          necesario.
        </p>
      </div>
      {feedback === "right" || feedback === "wrong" ? (
        <section className="feedback" role="status">
          {evidence.feedback && (
            <p>
              <strong>
                Cálculo ·{" "}
                {parseCents(answer) === plan.weekly
                  ? "correcto"
                  : "por revisar"}
              </strong>
            </p>
          )}
          {evidence.feedback}
          <h2>
            {diagnostic
              ? feedback === "right"
                ? "Identificaste un aporte viable"
                : "Empieza por el monto pendiente"
              : feedback === "right"
                ? "Meta ajustada"
                : "Revisa tu ajuste"}
          </h2>
          <p>
            Quedan {usd(plan.gap)} por reunir en {weeks(plan.weeksLeft)} del
            plazo original. Para conservar esa fecha necesitarías aportar{" "}
            {usd(plan.weekly!)} cada semana.
          </p>
          <p>
            <strong>{actions[plan.action]}.</strong> {advice(plan, goal)}
          </p>
          {diagnostic || feedback === "right" ? (
            <button className="primary" onClick={exit}>
              Volver al módulo
            </button>
          ) : (
            <button className="primary" onClick={retry}>
              Intentar otro caso
            </button>
          )}
        </section>
      ) : (
        <form className="ledger-form" onSubmit={check}>
          <h2>Revisa el plan</h2>
          <p>
            Calcula el aporte requerido por la fecha original, redondeado hacia
            arriba al centavo. Luego elige qué hacer sin superar el margen
            semanal y conservando el monto de la meta.
          </p>
          <label htmlFor="goal-answer">
            Aporte semanal para mantener la fecha
          </label>
          <input
            id="goal-answer"
            inputMode="decimal"
            value={answer}
            autoComplete="off"
            onChange={(e) => {
              setAnswer(e.target.value);
              setFeedback(null);
            }}
          />
          <label htmlFor="goal-decision">Decisión sobre el plan</label>
          <select
            id="goal-decision"
            value={decision}
            onChange={(e) => {
              setDecision(e.target.value);
              setFeedback(null);
            }}
          >
            <option value="">Elige una decisión</option>
            {(["keep", "extend", "pause"] as const).map((a) => (
              <option key={a} value={a}>
                {actions[a]}
              </option>
            ))}
          </select>
          {evidence.field}
          {feedback === "invalid" && (
            <p role="alert">
              {evidence.missing && "Elige un fundamento. "}
              Introduce un importe válido en dólares y elige una decisión.
            </p>
          )}
          <button className="primary">Comprobar mi plan</button>
        </form>
      )}
    </>
  );
}

export function SavingsModule(props: CourseProgress) {
  return (
    <div className="savings-course">
      <Course
        {...props}
        content={content}
        cover={<GoalCover />}
        practice={(openCase) => <Planner openCase={openCase} />}
        assessment={(diagnostic, grade, exit) => (
          <GoalCase diagnostic={diagnostic} grade={grade} exit={exit} />
        )}
      />
    </div>
  );
}
