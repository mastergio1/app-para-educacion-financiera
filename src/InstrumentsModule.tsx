import {
  DollarMoneyContext,
  localizeStrings,
  useDollarMoney,
} from "./dollarMoney";
import { useState } from "react";
import type { FormEvent } from "react";
import { Course } from "./Course";
import type { CourseContent, CourseProgress } from "./Course";
import {
  openingCents,
  compareAtClose,
  scenarios,
  instrumentLabels,
  riskLabels,
  decisionLabels,
  diagnosticCase,
  instrumentCases,
  gradeCase,
  caseRisk,
} from "./instruments";
import { useCaseMoney } from "./CurrencyChoice";
import "./instruments.css";

const content: CourseContent = {
  pillar: "Aprende",
  number: "05",
  title: "Qué estoy comprando y cómo podría perder",
  intro:
    "Un taller pide dinero prestado y dos empresas venden participaciones. Compara qué recibirías por los mismos US$100 y qué podría salir mal.",
  skill: "Comparar instrumentos",
  rubric:
    "Identifica qué derecho recibes, explica de dónde vendría una pérdida y elige la alternativa que cumple las condiciones de un caso nuevo.",
  caption: "Tres alternativas · Dinero ficticio",
  lessons: [
    {
      title: "Prestar con un bono",
      body: "El Taller Ceiba recibe US$100 a cambio de un bono. El acuerdo fija un único pago de US$104 dentro de un año. Quien compra el bono pasa a ser acreedor del taller.",
      example: "US$100 hoy → US$104 pactados al vencimiento",
      note: "Si el taller incumple y el pago final queda en US$70, perderías US$30 de los US$100 iniciales. También podrías perder si necesitas vender el bono antes del vencimiento y su precio ha bajado.",
    },
    {
      title: "Ser dueño de una parte",
      body: "Una acción representa una parte de una empresa. En el ejemplo, pagas US$100 por una acción de Cacao. Lo que recibas si la vendes dependerá de su precio de venta.",
      example: "Compras por US$100 · Vendes por US$60",
      note: "La venta dejaría una pérdida de US$40. Una empresa puede distribuir parte de sus beneficios mediante dividendos. En este caso el dividendo es cero.",
    },
    {
      title: "Mirar qué contiene un ETF",
      body: "Un ETF es un fondo cuyas participaciones se compran y se venden en bolsa. Para entender su riesgo, mira qué tiene dentro. Nuestro fondo ficticio empieza con US$50 en Cacao y US$50 en Telar por cada US$100.",
      example: "US$30 en Cacao + US$50 en Telar = US$80",
      note: "Si Cacao cae un 40 % y Telar mantiene su precio, la caída afecta a la mitad inicial del fondo. Si ambas empresas caen un 40 %, el fondo también cae un 40 %. Otros ETF pueden tener composiciones muy distintas.",
    },
  ],
  practiceTitle: "Qué pasa con los mismos US$100",
  assessmentTitle: "Elige según las condiciones del caso",
};

const comparisonNames = {
  bond: "Bono del Taller Ceiba",
  stock: "Acción de Cacao",
  etf: "ETF de Cacao y Telar",
};
const rights = {
  bond: "Quien compra el bono le presta al emisor y adquiere el derecho a los pagos pactados.",
  stock:
    "Quien compra la acción adquiere una participación directa en una empresa.",
  etf: "Quien compra la participación del ETF adquiere una parte del fondo que mantiene las inversiones.",
};
const instruments = Object.keys(
  comparisonNames,
) as (keyof typeof comparisonNames)[];

function InstrumentCover() {
  const money = useDollarMoney();
  const close = compareAtClose(scenarios[2]);
  return (
    <figure className="instrument-cover">
      <figcaption>
        <span className="eyebrow">
          {money.text("US$100")} EN CADA ALTERNATIVA
        </span>
        <strong>Si cae la acción de Cacao</strong>
      </figcaption>
      <p>
        Cacao cae un 40 %, Telar mantiene su precio y el taller paga lo pactado.
      </p>
      <dl>
        {instruments.map((key) => (
          <div key={key}>
            <dt>{instrumentLabels[key]}</dt>
            <dd>
              {money.fmt(close[key])}
              <span
                className="instrument-bar"
                aria-hidden="true"
                style={{ width: (100 * close[key]) / close.bond + "%" }}
              />
            </dd>
          </div>
        ))}
      </dl>
      <p className="instrument-foot">
        Valor al cierre de un año · Caso ficticio
      </p>
    </figure>
  );
}

function Sources() {
  const base =
    "https://www.investor.gov/introduction-investing/investing-basics/";
  return (
    <details className="instrument-sources">
      <summary>Fuentes de las definiciones</summary>
      <p>
        Material educativo de Investor.gov, de la Comisión de Bolsa y Valores de
        Estados Unidos. Consultado el 7 de diciembre de 2026. Los nombres y
        precios del ejercicio son ficticios.
      </p>
      <ul>
        <li>
          <a
            href={
              base + "investment-products/bonds-or-fixed-income-products/bonds"
            }
          >
            Bonos
          </a>
        </li>
        <li>
          <a href={base + "glossary/stock"}>Acciones</a>
        </li>
        <li>
          <a
            href={
              base + "investment-products/mutual-funds-and-exchange-traded-2"
            }
          >
            Fondos cotizados (ETF)
          </a>
        </li>
      </ul>
    </details>
  );
}
function Comparison({ openCase }: { openCase: () => void }) {
  const money = useDollarMoney();
  const [index, setIndex] = useState(2);
  const scene = localizeStrings(scenarios[index], money.text);
  const close = compareAtClose(scene);
  return (
    <>
      <p className="dek">
        Imagina tres compras por separado el 7 de diciembre de 2026. Cada una
        empieza con {money.text("US$100")}. Cambia el escenario para comparar
        cuánto tendrías al cabo de un año.
      </p>
      <div className="ledger-form instrument-controls">
        <label htmlFor="closing-scenario">Escenario al cierre</label>
        <select
          id="closing-scenario"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {scenarios.map((s, i) => (
            <option key={s.title} value={i}>
              {s.title}
            </option>
          ))}
        </select>
      </div>
      <div
        className="instrument-comparison"
        aria-live="polite"
        aria-atomic="true"
      >
        <table>
          <caption>Valor al cierre del año</caption>
          <thead>
            <tr>
              <th scope="col">Alternativa</th>
              <th scope="col">Valor final</th>
              <th scope="col">Cambio</th>
            </tr>
          </thead>
          <tbody>
            {instruments.map((key) => (
              <tr key={key}>
                <th scope="row">{comparisonNames[key]}</th>
                <td>{money.fmt(close[key])}</td>
                <td>
                  {close[key] > openingCents ? "+" : ""}
                  {money.fmt(close[key] - openingCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{scene.note}</p>
      </div>
      <p className="meta">
        El bono vence el 7 de diciembre de 2027. Cada acción empieza en{" "}
        {money.text("US$100")}. Una participación del ETF equivale en este
        modelo a media acción de cada empresa, sin reajustar sus pesos. Se
        valora al precio de sus tenencias. El ejercicio excluye dividendos,
        comisiones, impuestos, inflación y variaciones cambiarias.
      </p>
      <Sources />
      <button className="primary" onClick={openCase}>
        Resolver un caso nuevo <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
function Choice({
  label,
  choices,
  value,
  change,
}: {
  label: string;
  choices: Record<string, string>;
  value: string;
  change: (v: string) => void;
}) {
  return (
    <label className="instrument-choice">
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        <option value="">Elige una respuesta</option>
        {Object.entries(choices).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function Assessment({
  diagnostic,
  grade,
  exit,
}: {
  diagnostic: boolean;
  grade: (correct: boolean) => void;
  exit: () => void;
}) {
  const money = useDollarMoney();
  const [index, setIndex] = useState(0);
  const blank = { instrument: "", risk: "", decision: "" };
  const [answer, setAnswer] = useState(blank);
  const [feedback, setFeedback] = useState<
    "right" | "wrong" | "invalid" | null
  >(null);
  const item = localizeStrings(
    diagnostic ? diagnosticCase : instrumentCases[index],
    money.text,
  );
  function change(key: keyof typeof answer, value: string) {
    setAnswer((previous) => ({ ...previous, [key]: value }));
    setFeedback(null);
  }
  function check(e: FormEvent) {
    e.preventDefault();
    if (!answer.instrument || !answer.risk || !answer.decision) {
      setFeedback("invalid");
      return;
    }
    const correct = gradeCase(item, answer);
    grade(correct);
    setFeedback(correct ? "right" : "wrong");
  }
  function retry() {
    setIndex((index + 1) % instrumentCases.length);
    setAnswer(blank);
    setFeedback(null);
  }
  return (
    <>
      <section className="instrument-card">
        <p className="eyebrow">CASO FICTICIO · 7 DIC 2026 · {money.symbol}</p>
        <h2>{item.title}</h2>
        <p>{item.terms}</p>
        <h3>Lo que necesita la persona</h3>
        <p>{item.condition}</p>
      </section>
      {feedback === "right" || feedback === "wrong" ? (
        <section className="feedback" role="status">
          <h2>
            {diagnostic
              ? "Ejercicio inicial completado"
              : feedback === "right"
                ? "Comparación lograda"
                : "Revisa tu comparación"}
          </h2>
          <p>
            {feedback === "right"
              ? "Acertaste los tres criterios."
              : "Vuelve a mirar qué se adquiere y qué necesita la persona."}
          </p>
          <p>
            <strong>{instrumentLabels[item.instrument]}.</strong>{" "}
            {rights[item.instrument]} El riesgo de la ficha es la pérdida por{" "}
            {caseRisk(item).toLocaleLowerCase("es-VE")}.
          </p>
          <p>
            <strong>{decisionLabels[item.decision]}.</strong> {item.reason}
          </p>
          <button
            className="primary"
            onClick={diagnostic || feedback === "right" ? exit : retry}
          >
            {diagnostic || feedback === "right"
              ? "Volver al módulo"
              : "Intentar otro caso"}
          </button>
        </section>
      ) : (
        <form className="ledger-form instrument-assessment" onSubmit={check}>
          <h2>Compara las alternativas</h2>
          <p>
            Identifica el instrumento de la ficha y su riesgo. Después elige
            entre el bono a un año, la acción, el ETF de dos empresas y
            conservar el efectivo, según lo que necesita la persona.
          </p>
          <Choice
            label="Instrumento de la ficha"
            choices={instrumentLabels}
            value={answer.instrument}
            change={(v) => change("instrument", v)}
          />
          <Choice
            label="Origen de la pérdida"
            choices={riskLabels}
            value={answer.risk}
            change={(v) => change("risk", v)}
          />
          <Choice
            label="Decisión para este caso"
            choices={decisionLabels}
            value={answer.decision}
            change={(v) => change("decision", v)}
          />
          {feedback === "invalid" && (
            <p role="alert">
              Elige una respuesta para cada uno de los tres criterios.
            </p>
          )}
          <button className="primary">Comprobar la comparación</button>
        </form>
      )}
    </>
  );
}
/** `country`: con un país distinto de Venezuela, el caso va en su moneda (ver dollarMoney). */
export function InstrumentsModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const { money, choice } = useCaseMoney(country);
  return (
    <DollarMoneyContext.Provider value={money}>
      <div className="instrument-course">
        {choice}
        <Course
          {...props}
          content={localizeStrings(content, money.text)}
          cover={<InstrumentCover />}
          practice={(openCase) => <Comparison openCase={openCase} />}
          assessment={(diagnostic, grade, exit) => (
            <Assessment diagnostic={diagnostic} grade={grade} exit={exit} />
          )}
        />
      </div>
    </DollarMoneyContext.Provider>
  );
}
