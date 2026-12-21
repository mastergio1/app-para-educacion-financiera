import {
  DollarMoneyContext,
  localizeStrings,
  useDollarMoney,
} from "./dollarMoney";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Course } from "./Course";
import type { CourseContent, CourseProgress } from "./Course";
import {
  actions,
  assessDecision,
  challengeOffers,
  diagnosticOffer,
  questions,
} from "./decision";
import type { DecisionAnswer } from "./decision";
import { useCaseMoney } from "./CurrencyChoice";
import "./decision.css";

const content: CourseContent = {
  pillar: "Practica",
  number: "08",
  title: "Mi primera decisión informada",
  intro:
    "Te llega una oferta justo cuando estás ahorrando para algo importante. ¿Qué preguntarías antes de decidir qué hacer con ese dinero?",
  skill: "Justificar una decisión",
  rubric:
    "En una oferta nueva, elige la pregunta prioritaria, decide qué harías y apoya tu decisión en un dato del caso.",
  caption: "Oferta y dinero ficticios",
  lessons: [
    {
      title: "Reconoce la presión antes de responder",
      body: "Un mensaje promete una ganancia alta y segura si pagas antes de una hora. La urgencia reduce el tiempo para comprobar quién te escribe. Un sello enviado por esa misma persona aporta poca evidencia.",
      example: "¿Puedo verificar al oferente por mi cuenta?",
      note: "Busca el nombre legal y contrasta sus datos y su autorización en el registro oficial que corresponda a la actividad y al país. Usa un contacto obtenido por otra vía. La presión y una cuenta de cobro personal son señales de alerta.",
    },
    {
      title: "Haz preguntas que puedas comprobar",
      body: "Pide por escrito las condiciones de retiro, las comisiones y qué sucedería si la inversión pierde valor. Guarda las respuestas junto al documento que permite comprobarlas.",
      example: "¿Cuánto recibiría al salir y cuándo podría usarlo?",
      note: "Si falta la comisión, el importe neto sigue abierto. Si el primer retiro es posterior a un gasto que ya tienes previsto, conocer la comisión tampoco resuelve el problema del plazo.",
    },
    {
      title: "Explica tu decisión con un dato",
      body: "Empieza por tu objetivo. Después elige qué harías y nombra la condición que inclina la decisión. Puedes conservar el efectivo, pedir información o seguir comparando una oferta documentada.",
      example: "Necesito el dinero en 21 días y solo podría retirarlo en 90.",
      note: "Una decisión informada puede terminar sin inversión. Si el plazo sí encaja, todavía importa cuánto podrías perder y si querrías asumir esa incertidumbre.",
    },
  ],
  practiceTitle: "¿Llegaría el dinero a tiempo?",
  assessmentTitle: "Decide y explica por qué",
};
const openingOffer = { needDay: 21, firstExitDay: 90, laterNeedDay: 120 };
function Cover() {
  const money = useDollarMoney();
  return (
    <figure className="decision-cover">
      <figcaption>
        <span className="eyebrow">CASO DE SOFÍA · DICIEMBRE DE 2026</span>
        <strong>{money.text("US$90")} para una herramienta</strong>
      </figcaption>
      <dl>
        <div>
          <dt>Necesita pagar</dt>
          <dd>Día {openingOffer.needDay}</dd>
        </div>
        <div>
          <dt>Podría retirar</dt>
          <dd>Día {openingOffer.firstExitDay}</dd>
        </div>
      </dl>
      <p>
        Sofía solo cuenta con ese ahorro. El contrato fija cuándo puede volver a
        usarlo.
      </p>
    </figure>
  );
}
function Practice({ openCase }: { openCase: () => void }) {
  const money = useDollarMoney();
  const [needed, setNeeded] = useState<number>(openingOffer.needDay);
  const gap = openingOffer.firstExitDay - needed;
  return (
    <>
      <p className="dek">
        Sofía apartó {money.text("US$90")} ficticios para una herramienta. La
        oferta permite retirar desde el día 90. Revisa las respuestas del
        intermediario y cambia la fecha de la compra para ver qué parte de la
        decisión cambia.
      </p>
      <section
        className="decision-file"
        aria-label="Respuestas del intermediario"
      >
        <h2>Lo que dice la ficha</h2>
        <details>
          <summary>¿Quién ofrece el producto?</summary>
          <p>
            En este ejercicio, Sofía ya contrastó la identidad y el canal de
            contacto por una vía independiente. Ese paso permite saber con quién
            trata. El capital sigue expuesto a pérdidas.
          </p>
        </details>
        <details>
          <summary>¿Cuándo podría retirar?</summary>
          <p>
            El contrato permite disponer del dinero desde el día 90, contado
            desde el inicio de la simulación. Excluye retiros y ventas
            anticipados.
          </p>
        </details>
        <details>
          <summary>¿Qué pasa si el valor cae?</summary>
          <p>
            {money.text(
              "En un escenario ficticio, la posición de US$90 vale US$72 al salir. Tras descontar US$2 de comisión, Sofía recibe US$70 y pierde US$20. ",
            )}
            Otra caída podría ser mayor.
          </p>
        </details>
      </section>
      <fieldset className="decision-timing">
        <legend>¿Cuándo necesita Sofía el dinero?</legend>
        {[openingOffer.needDay, openingOffer.laterNeedDay].map((day) => (
          <label key={day}>
            <input
              name="needed"
              type="radio"
              checked={needed === day}
              onChange={() => setNeeded(day)}
            />
            En {day} días
          </label>
        ))}
      </fieldset>
      <div className="decision-result" role="status">
        <h2>
          {gap > 0
            ? "El retiro llega tarde"
            : "El plazo permite seguir comparando"}
        </h2>
        <p>
          El primer retiro sería {Math.abs(gap)} días{" "}
          {gap > 0 ? "después" : "antes"} de la compra.{" "}
          {gap > 0
            ? "Como Sofía necesita todo el monto, puede dejarlo disponible para el pago."
            : money.text(
                "Aún tiene que valorar la posible pérdida. Puede conservar los US$90 si necesita el monto completo.",
              )}
        </p>
      </div>
      <details className="decision-reference">
        <summary>Fuente sobre señales de fraude</summary>
        <p>
          La guía educativa de Investor.gov describe la presión para pagar, las
          ganancias garantizadas y las solicitudes de pago a cuentas personales.
          Consultada el 7 de diciembre de 2026.{" "}
          <a href="https://www.investor.gov/protect-your-investments/fraud/how-avoid-fraud/red-flags-investment-fraud-checklist">
            Consultar la guía de Investor.gov
          </a>
          .
        </p>
      </details>
      <button className="primary" onClick={openCase}>
        Resolver un caso nuevo <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
const emptyAnswer: DecisionAnswer = { question: "", action: "", reason: "" };
function Choices({
  label,
  name,
  options,
  value,
  onSelect,
}: {
  label: string;
  name: keyof DecisionAnswer;
  options: readonly { id: string; label: string }[];
  value: string;
  onSelect: (key: keyof DecisionAnswer, value: string) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.id}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={o.id === value}
            onChange={() => onSelect(name, o.id)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
const questionOptions = Object.entries(questions).map(([id, label]) => ({
  id,
  label,
}));
const actionOptions = Object.entries(actions).map(([id, label]) => ({
  id,
  label,
}));
function DecisionCase({
  diagnostic,
  grade,
  exit,
}: {
  diagnostic: boolean;
  grade: (ok: boolean) => void;
  exit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(emptyAnswer);
  const [submitted, setSubmitted] = useState(false);
  const [missing, setMissing] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const money = useDollarMoney();
  const item = localizeStrings(
    diagnostic ? diagnosticOffer : challengeOffers[index],
    money.text,
  );
  const marks = assessDecision(item, answer);
  function change(key: keyof DecisionAnswer, value: string) {
    setAnswer((prev) => ({ ...prev, [key]: value }));
    setMissing(false);
  }
  function check(event: FormEvent) {
    event.preventDefault();
    if (!answer.question || !answer.action || !answer.reason) {
      setMissing(true);
      return;
    }
    setSubmitted(true);
    grade(marks.passed);
  }
  function retry() {
    setIndex((index + 1) % challengeOffers.length);
    setAnswer(emptyAnswer);
    setMissing(false);
    setSubmitted(false);
    title.current?.focus();
  }
  return (
    <>
      <section className="decision-file">
        <p className="eyebrow">EXPEDIENTE FICTICIO · DICIEMBRE DE 2026</p>
        <h2 ref={title} tabIndex={-1}>
          {item.title}
        </h2>
        <p>{item.goal}</p>
        <h3>Qué ofrece el intermediario</h3>
        <p>{item.offer}</p>
        <h3>Qué se pudo comprobar</h3>
        <p>{item.evidence}</p>
      </section>
      {submitted ? (
        <section className="feedback" role="status">
          <h2>
            {diagnostic
              ? "Ejercicio inicial completado"
              : marks.passed
                ? "Decisión justificada"
                : "Revisa tu justificación"}
          </h2>
          <ul className="decision-marks">
            <li>
              Pregunta prioritaria ·{" "}
              {marks.question ? "Acertada" : "Por revisar"}
            </li>
            <li>
              Decisión para este objetivo ·{" "}
              {marks.decision ? "Viable" : "Por revisar"}
            </li>
            <li>
              Fundamento de esa decisión ·{" "}
              {marks.reason ? "Coherente" : "Por revisar"}
            </li>
          </ul>
          <p>
            <strong>Pregunta prioritaria</strong>
            <br />
            {questions[item.question]}
          </p>
          <p>{item.explanation}</p>
          <button
            className="primary"
            onClick={diagnostic || marks.passed ? exit : retry}
          >
            {diagnostic || marks.passed
              ? "Volver al módulo"
              : "Intentar otro caso"}
          </button>
        </section>
      ) : (
        <form
          className="case-questions"
          aria-label="Tu decisión razonada"
          onSubmit={check}
        >
          <Choices
            name="question"
            label="¿Qué pregunta atiende lo más importante en este caso?"
            options={questionOptions}
            value={answer.question}
            onSelect={change}
          />
          <Choices
            name="action"
            label="¿Qué decisión tomarías para este objetivo?"
            options={actionOptions}
            value={answer.action}
            onSelect={change}
          />
          <Choices
            name="reason"
            label="¿Qué dato justifica tu decisión?"
            options={item.reasons}
            value={answer.reason}
            onSelect={change}
          />
          {missing && (
            <p role="alert">
              Elige una pregunta, una decisión y su justificación.
            </p>
          )}
          <button className="primary">Comprobar mi decisión</button>
        </form>
      )}
    </>
  );
}
/** `country`: con un país distinto de Venezuela, el caso va en su moneda (ver dollarMoney). */
export function DecisionModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const { money, choice } = useCaseMoney(country);
  return (
    <DollarMoneyContext.Provider value={money}>
      <div className="decision-course">
        {choice}
        <Course
          {...props}
          content={localizeStrings(content, money.text)}
          cover={<Cover />}
          practice={(openCase) => <Practice openCase={openCase} />}
          assessment={(diagnostic, grade, exit) => (
            <DecisionCase diagnostic={diagnostic} grade={grade} exit={exit} />
          )}
        />
      </div>
    </DollarMoneyContext.Provider>
  );
}
