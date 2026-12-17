import {
  DollarMoneyContext,
  localizeStrings,
  useDollarMoney,
} from "./dollarMoney";
import { useCaseEvidence, evidenceChecks } from "./curriculum/CaseEvidence";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  diagnosticWeek,
  challengeWeeks,
  planPayments,
  practiceWeek,
} from "./commitments";
import type { Week } from "./commitments";
import { Course } from "./Course";
import type { CourseContent, CourseProgress } from "./Course";
import { useCaseMoney } from "./CurrencyChoice";
import "./commitments.css";

const briefDate = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
function day(iso: string) {
  return briefDate.format(new Date(iso + "T00:00:00Z"));
}

const content: CourseContent = {
  pillar: "Organiza" as const,
  number: "02",
  title: "¿Qué dinero no debo comprometer?",
  intro:
    "Tienes US$95 y esperas cobrar US$60 por un trabajo. Antes de hacer otra compra, revisa qué pagos vencen esta semana y cuánto dinero ya llegó.",
  skill: "Priorizar pagos",
  rubric:
    "Elige qué pago atender primero y calcula cuánto sobra o falta para cubrir los pagos necesarios de la semana.",
  caption: "Caso ficticio · Del 7 al 13 de diciembre de 2026",
  practiceTitle: "¿Qué cambia si el cobro se retrasa?",
  assessmentTitle: "Arma el plan de la semana",
  lessons: [
    {
      title: "Cuenta el dinero que ya llegó",
      body: "Tu saldo de partida es de US$95. Aunque acordaste cobrar US$60 por un trabajo, todavía estás esperando el pago. Para decidir hoy, cuenta lo que ya tienes y agrega solo lo que hayas recibido.",
      example: "US$95 + US$0 cobrados = US$95 disponibles",
      note: "Si recibes un abono de US$25, puedes contar con US$120. Los US$35 pendientes siguen fuera del presupuesto disponible.",
    },
    {
      title: "Ordena los vencimientos",
      body: "En esta familia, el alquiler es fijo: se pactaron US$55. El mercado es variable: su monto cambia con la compra. Ambos son necesarios, igual que el transporte. Separa los pagos pendientes que vencen hasta el domingo 13. Si hubiera uno atrasado, también entraría. Atiende el de vencimiento más próximo entre esos pagos.",
      example: "Mercado US$32 + transporte US$18 + alquiler US$55 = US$105",
      note: "El mercado vence el martes 8, antes que los otros dos. La salida al cine es aplazable, el gas ya está pagado e internet vence la semana siguiente. Esos tres importes quedan fuera de la reserva de esta semana.",
    },
    {
      title: "Calcula cuánto puedes comprometer",
      body: "Resta del dinero disponible lo que necesitas cubrir en el período. Un margen positivo indica cuánto queda libre para este ejercicio. Un margen negativo mide lo que falta.",
      example: "US$95 disponibles − US$105 necesarios = −US$10",
      note: "Puedes reservar los US$95 completos. Todavía faltan US$10. Si llega el abono de US$25, puedes apartar US$105 y quedan US$15 libres dentro del período.",
    },
  ],
};

function WeekCover() {
  const money = useDollarMoney();
  return (
    <section className="week-card" aria-label="Agenda del ejemplo">
      <p className="week-date">7–13 DIC · 2026</p>
      <h2>Tres pagos por cubrir</h2>
      <ol>
        {practiceWeek.bills
          .filter(
            (b) =>
              !b.paid && b.kind === "required" && b.due <= practiceWeek.end,
          )
          .map((b) => (
            <li key={b.label}>
              <time dateTime={b.due}>{day(b.due)}</time>
              <span>{b.label}</span>
              <strong>{money.fmt(b.cents)}</strong>
            </li>
          ))}
      </ol>
      <div className="week-total">
        Total necesario{" "}
        <strong>{money.fmt(planPayments(practiceWeek).required)}</strong>
      </div>
    </section>
  );
}

function PaymentList({ week }: { week: Week }) {
  const money = useDollarMoney();
  return (
    <section className="payment-list">
      <h2>Agenda de pagos</h2>
      <p className="meta">
        Del {day(week.start)} al {day(week.end)} de {week.end.slice(0, 4)} ·{" "}
        {money.symbol} ficticios
      </p>
      <ul>
        {week.bills.map((b) => (
          <li key={b.label}>
            <time dateTime={b.due}>{day(b.due)}</time>
            <span>
              {b.label}
              <small>
                {b.paid
                  ? "Ya pagado"
                  : b.kind === "required"
                    ? "Necesario · pendiente"
                    : "Aplazable · pendiente"}
              </small>
            </span>
            <strong>{money.fmt(b.cents)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
function Funds({ week }: { week: Week }) {
  const money = useDollarMoney();
  return (
    <dl className="payment-funds">
      <div>
        <dt>Saldo antes del cobro</dt>
        <dd>{money.fmt(week.opening)}</dd>
      </div>
      <div>
        <dt>Cobro previsto</dt>
        <dd>{money.fmt(week.expected)}</dd>
      </div>
      <div>
        <dt>Ya recibido de ese cobro</dt>
        <dd>{money.fmt(week.received)}</dd>
      </div>
    </dl>
  );
}

const receiptOptions = [
  { label: "Cobro retrasado", cents: 0 },
  { label: "Cobro parcial", cents: 2500 },
  { label: "Cobro completo", cents: 6000 },
];
function PlanPractice({ openCase }: { openCase: () => void }) {
  const money = useDollarMoney();
  const [received, setReceived] = useState(0);
  const week = { ...practiceWeek, received };
  const plan = planPayments(week);
  return (
    <>
      <p>
        Compara tres desenlaces del mismo trabajo. Cada uno parte del mismo
        saldo de {money.text("US$95")}. Cambia el cobro y observa cómo se mueve
        el margen de esta semana.
      </p>
      <fieldset className="payment-switch">
        <legend>¿Cuánto del cobro previsto llegó?</legend>
        {receiptOptions.map((option) => (
          <label key={option.label}>
            <input
              type="radio"
              name="receipt"
              checked={received === option.cents}
              onChange={() => setReceived(option.cents)}
            />
            <span>
              {option.label}
              <strong>{money.fmt(option.cents)}</strong>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="ledger-grid">
        <section
          className="week-card"
          aria-label="Balance de la semana"
          aria-live="polite"
        >
          <h2>
            {plan.gap
              ? "Faltan " + money.fmt(plan.gap)
              : "Quedan " + money.fmt(plan.free) + " libres"}
          </h2>
          <dl className="payment-funds">
            <div>
              <dt>Disponible hoy</dt>
              <dd>{money.fmt(plan.available)}</dd>
            </div>
            <div>
              <dt>Pagos necesarios</dt>
              <dd>{money.fmt(plan.required)}</dd>
            </div>
            <div>
              <dt>Puedes apartar</dt>
              <dd>{money.fmt(plan.reserved)}</dd>
            </div>
          </dl>
          <p>
            El primer pago sigue siendo el mercado. Vence el 8 de diciembre y
            requiere {money.fmt(3200)}.
          </p>
          <p>
            El margen cubre solo el período del ejercicio. Al planificar la
            semana siguiente habrá que incluir el vencimiento de internet.
          </p>
        </section>
        <PaymentList week={week} />
      </div>
      <button className="primary" onClick={openCase}>
        Resolver el caso <span aria-hidden="true">→</span>
      </button>
    </>
  );
}

function PlanAssessment({
  diagnostic,
  onGraded,
  onExit,
}: {
  diagnostic: boolean;
  onGraded: (correct: boolean) => void;
  onExit: () => void;
}) {
  const money = useDollarMoney();
  const [index, setIndex] = useState(0);
  const evidence = useCaseEvidence(evidenceChecks.payments, index, !diagnostic);
  const [payment, setPayment] = useState("");
  const [margin, setMargin] = useState("");
  const [result, setResult] = useState<null | "right" | "wrong" | "invalid">(
    null,
  );
  const week = diagnostic ? diagnosticWeek : challengeWeeks[index];
  const plan = planPayments(week);
  function grade(event: FormEvent) {
    event.preventDefault();
    const cents = money.parse(margin);
    if (!payment || cents === null || evidence.missing) {
      setResult("invalid");
      return;
    }
    const correct =
      plan.first.includes(payment) && cents === plan.margin && evidence.correct;
    setResult(correct ? "right" : "wrong");
    onGraded(correct);
  }
  function retry() {
    setIndex((index + 1) % challengeWeeks.length);
    setPayment("");
    setMargin("");
    setResult(null);
  }
  return (
    <>
      <div className="ledger-grid">
        <section className="week-card">
          <p className="week-date">
            {diagnostic ? "DIAGNÓSTICO" : "CASO " + (index + 1)} · DINERO
            FICTICIO
          </p>
          <h2>Dinero del hogar</h2>
          <Funds week={week} />
          <p>
            El saldo de partida ya descuenta los gastos pagados. Al saldo se
            suma solo el importe recibido.
          </p>
        </section>
        <PaymentList week={week} />
      </div>
      {result === "right" || result === "wrong" ? (
        <section className="feedback" role="status">
          {evidence.feedback && (
            <p>
              <strong>
                Cálculo ·{" "}
                {money.parse(margin) === plan.margin
                  ? "correcto"
                  : "por revisar"}
              </strong>
            </p>
          )}
          {evidence.feedback}
          <h2>
            {diagnostic
              ? result === "right"
                ? "Reconociste la prioridad y el margen"
                : "Practica cómo apartar tus pagos"
              : result === "right"
                ? "Plan de pagos logrado"
                : "Revisa tu plan"}
          </h2>
          <p>
            El primer pago necesario pendiente es{" "}
            <strong>{plan.first.join(" o ")}</strong>. Tiene el vencimiento más
            próximo entre los compromisos de este período.
          </p>
          <p>
            Con el saldo y el importe recibido dispones de{" "}
            {money.fmt(plan.available)}. Los pagos necesarios suman{" "}
            {money.fmt(plan.required)}. El margen es{" "}
            <strong>{money.fmt(plan.margin)}</strong>.{" "}
            {plan.gap
              ? "Ese déficit deja sin dinero libre para otro gasto."
              : plan.free
                ? "Esa cantidad queda libre esta semana."
                : "El dinero alcanza justo para cubrir los compromisos."}
          </p>
          {result === "right" || diagnostic ? (
            <button className="primary" onClick={onExit}>
              Volver al módulo
            </button>
          ) : (
            <button className="primary" onClick={retry}>
              Intentar otro caso
            </button>
          )}
        </section>
      ) : (
        <form className="ledger-form" onSubmit={grade}>
          <h2>Tu decisión</h2>
          <p>
            Elige el pago necesario pendiente con el vencimiento más próximo.
            Después calcula el margen de esta semana restando todos sus pagos
            necesarios pendientes al dinero disponible hoy.
          </p>
          <label htmlFor="priority-payment">Pago que atenderías primero</label>
          <select
            id="priority-payment"
            value={payment}
            onChange={(e) => {
              setPayment(e.target.value);
              setResult(null);
            }}
          >
            <option value="">Elige un pago</option>
            {week.bills.map((b) => (
              <option key={b.label}>{b.label}</option>
            ))}
          </select>
          <label htmlFor="weekly-margin">Margen en {money.symbol}</label>
          <input
            id="weekly-margin"
            type="text"
            value={margin}
            autoComplete="off"
            aria-describedby="margin-hint"
            onChange={(e) => {
              setMargin(e.target.value);
              setResult(null);
            }}
          />
          <p id="margin-hint" className="meta">
            Usa el signo menos si falta dinero. Si alcanza justo, escribe 0.
          </p>
          {evidence.field}
          {result === "invalid" && (
            <p role="alert">
              {evidence.missing && "Elige un fundamento. "}
              Elige un pago e introduce un margen con un máximo de dos
              decimales.
            </p>
          )}
          <button className="primary">Comprobar mi plan</button>
        </form>
      )}
    </>
  );
}

/** `country`: con un país distinto de Venezuela, el caso va en su moneda (ver dollarMoney). */
export function CommitmentsModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const { money, choice } = useCaseMoney(country);
  return (
    <DollarMoneyContext.Provider value={money}>
      <div className="payments-course">
        {choice}
        <Course
          {...props}
          content={localizeStrings(content, money.text)}
          cover={<WeekCover />}
          practice={(openCase) => <PlanPractice openCase={openCase} />}
          assessment={(diagnostic, grade, exit) => (
            <PlanAssessment
              diagnostic={diagnostic}
              onGraded={grade}
              onExit={exit}
            />
          )}
        />
      </div>
    </DollarMoneyContext.Provider>
  );
}
