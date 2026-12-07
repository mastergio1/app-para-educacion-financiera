import { useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import {
  cashFlow,
  gradeTransfer,
  income,
  operatingMargin,
  position,
  transferChoices,
} from "./companyReport";
import type { TransferKey } from "./companyReport";
import { parseCents } from "./fees";
import { issueHref } from "./pulseCatalog";
import type { PulseIssue } from "./pulsePolicy";
import "./companyReport.css";

const amount = new Intl.NumberFormat("es-VE", {
  useGrouping: true,
  maximumFractionDigits: 0,
});
const decimals = new Intl.NumberFormat("es-VE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const sectionId = "#if73efadc2dc34d5f92d093661c4e713b_";
const headings = {
  business: "16",
  risks: "37",
  discussion: "82",
  balance: "226",
  income: "229",
  cash: "238",
} as const;
const years = [2024, 2025] as const;
type ComparisonRow = [string, number, number];

function ComparisonTable({
  caption,
  rows,
}: {
  caption: string;
  rows: ComparisonRow[];
}) {
  return (
    <table className="report-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Partida</th>
          {years.map((year) => (
            <th key={year} scope="col">
              {year}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, a, b]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{amount.format(a)}</td>
            <td>{amount.format(b)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MarginReading() {
  const [step, setStep] = useState<"start" | "higher" | "same" | "solution">(
    "start",
  );
  const delta = operatingMargin(2024) - operatingMargin(2025);
  return (
    <section className="report-question">
      <h2>¿Qué pasó con cada US$100 de ingresos?</h2>
      <p>
        Subieron los ingresos y también la ganancia operativa en dólares. Mira
        los dos renglones de la tabla. ¿Cuánto crees que quedó por cada US$100
        en 2025 respecto de 2024?
      </p>
      <div className="pulse-answers">
        <button onClick={() => setStep("higher")}>
          Quedó más por cada US$100
        </button>
        <button onClick={() => setStep("solution")}>
          Quedó menos por cada US$100
        </button>
        <button onClick={() => setStep("same")}>Quedó lo mismo</button>
      </div>
      {step !== "solution" && (
        <button className="textbtn" onClick={() => setStep("solution")}>
          Ver el cálculo guiado
        </button>
      )}
      <div aria-live="polite">
        {step === "higher" && (
          <p>
            Compara cuánto creció el denominador. ¿Basta con que aumente la
            ganancia en dólares si también se facturó mucho más?
          </p>
        )}
        {step === "same" && (
          <p>
            Para que el margen quede igual, los dos renglones tienen que crecer
            en la misma proporción. Divide el resultado de cada año entre sus
            ingresos.
          </p>
        )}
        {step === "solution" && (
          <div className="report-solution">
            <h3>Quedaron menos dólares por cada cien</h3>
            <dl className="report-margins">
              {years.map((year) => (
                <div key={year}>
                  <dt>{year}</dt>
                  <dd>
                    <strong>US${decimals.format(operatingMargin(year))}</strong>
                    <span>
                      {amount.format(income[year].operating)} ÷{" "}
                      {amount.format(income[year].revenue)} × 100
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p>
              El margen operativo bajó {decimals.format(delta)} puntos
              porcentuales. La empresa ganó más dólares en la operación durante
              el año, pero los ingresos crecieron más rápido que esa ganancia.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

const labels = {
  number: "Cálculo",
  evidence: "Fuente del cálculo",
  reading: "Interpretación",
  risk: "Riesgo",
} as const;
const criteria = ["evidence", "reading", "risk"] as const;
function Transfer() {
  const [raw, setRaw] = useState("");
  const [answers, setAnswers] = useState<Record<TransferKey, string>>({
    evidence: "",
    reading: "",
    risk: "",
  });
  const [result, setResult] = useState<ReturnType<typeof gradeTransfer> | null>(
    null,
  );
  const [missing, setMissing] = useState(false);
  const [invalidNumber, setInvalidNumber] = useState(false);
  const firstInput = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLHeadingElement>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const unanswered = criteria.find((key) => !answers[key]);
    if (!raw.trim() || unanswered) {
      const nextField = !raw.trim()
        ? firstInput.current
        : e.currentTarget.querySelector<HTMLInputElement>(
            `input[name="report-${unanswered}"]`,
          );
      nextField?.focus();
      setMissing(true);
      setResult(null);
      return;
    }
    if (parseCents(raw) === null) {
      setInvalidNumber(true);
      setResult(null);
      firstInput.current?.focus();
      return;
    }
    setResult(gradeTransfer(raw, answers));
    requestAnimationFrame(() => output.current?.focus());
  }
  function clearFeedback() {
    setMissing(false);
    setInvalidNumber(false);
    setResult(null);
  }
  const passed = result && Object.values(result).every(Boolean);
  const netMarginHundredths = Math.round(
    (income[2023].net / income[2023].revenue) * 10000,
  );
  const numberHint =
    parseCents(raw) === netMarginHundredths
      ? "Ese porcentaje corresponde a la ganancia neta. Busca Income from operations en la tabla y vuelve a dividir por los ingresos de 2023."
      : "Divide el resultado operativo de 2023 entre los ingresos de 2023 y multiplica por cien antes de redondear.";
  return (
    <section className="report-transfer">
      <h2>Prueba con el ejercicio 2023</h2>
      <p>
        Aplica la misma lectura a 2023 y 2024. Localiza los datos en la columna
        2023 del mismo 10-K. Usa los importes comparativos que presenta ese
        informe.
      </p>
      <details>
        <summary>Consultar los renglones de 2023 sin conexión</summary>
        <dl className="report-extract">
          <div>
            <dt lang="en">Net revenues and financial income</dt>
            <dd>{amount.format(income[2023].revenue)}</dd>
          </div>
          <div>
            <dt lang="en">Income from operations</dt>
            <dd>{amount.format(income[2023].operating)}</dd>
          </div>
          <div>
            <dt lang="en">Net income</dt>
            <dd>{amount.format(income[2023].net)}</dd>
          </div>
        </dl>
        <p className="pulse-meta">
          Millones de US$ del ejercicio terminado el 31 de diciembre de 2023.
          Item 8 del 10-K de 2025, estado de resultados consolidado.
        </p>
      </details>
      <form onSubmit={submit} className="case-questions" noValidate>
        <label className="report-number" htmlFor="margin-2023">
          Margen operativo de 2023, en %
        </label>
        <input
          ref={firstInput}
          id="margin-2023"
          inputMode="decimal"
          autoComplete="off"
          aria-describedby="margin-format"
          aria-invalid={invalidNumber || undefined}
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            clearFeedback();
          }}
        />
        <small id="margin-format">
          Redondea a dos decimales y escribe solo la cifra. Puedes usar coma o
          punto.
        </small>
        {criteria.map((key) => (
          <fieldset key={key}>
            <legend>{transferChoices[key].label}</legend>
            {transferChoices[key].options.map((choice) => (
              <label key={choice.id}>
                <input
                  type="radio"
                  name={"report-" + key}
                  value={choice.id}
                  checked={answers[key] === choice.id}
                  onChange={() => {
                    setAnswers((prev) => ({ ...prev, [key]: choice.id }));
                    clearFeedback();
                  }}
                />
                {choice.text}
              </label>
            ))}
          </fieldset>
        ))}
        {missing && (
          <p role="alert">
            Escribe una cifra y elige una respuesta para cada pregunta.
          </p>
        )}
        {invalidNumber && (
          <p role="alert">
            Escribe un número con hasta dos decimales, sin el signo de
            porcentaje.
          </p>
        )}
        <button className="primary">Comprobar mi lectura</button>
      </form>
      {result && (
        <div className="report-solution">
          <h3 ref={output} tabIndex={-1}>
            {passed ? "Lectura fundamentada" : "Revisa tu lectura"}
          </h3>
          <ul>
            {(["number", ...criteria] as const).map((key) => (
              <li key={key}>
                <strong>
                  {labels[key]} · {result[key] ? "correcto" : "por revisar"}
                </strong>
                {!result[key] && (
                  <p>
                    {key === "number" ? numberHint : transferChoices[key].hint}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {passed && (
            <p>
              Por cada US$100 de ingresos quedaron US$
              {decimals.format(operatingMargin(2023))} en 2023 y US$
              {decimals.format(operatingMargin(2024))} en 2024. Para juzgar el
              cobro de préstamos hace falta mirar también su antigüedad y el
              atraso en los pagos.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function CompanyReport({
  issue,
  titleRef,
}: {
  issue: PulseIssue;
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const source = (section: keyof typeof headings) =>
    issue.source.url + sectionId + headings[section];
  const a = income[2024],
    b = income[2025];
  const first = position[2024],
    last = position[2025];
  return (
    <article className="pulse-reader company-report">
      <a className="bank-link" href={issueHref(issue)}>
        Leer el resumen gratuito
      </a>
      <header className="report-mast">
        <p className="eyebrow">Empresa bajo la lupa · Muestra Plus</p>
        <h1 ref={titleRef} tabIndex={-1}>
          MercadoLibre, ¿cuánto quedó de cada US$100?
        </h1>
        <p className="dek">
          Sigue el dinero desde lo que cobra la empresa hasta su resultado
          operativo. Después contrasta esa ganancia con el efectivo y con el
          riesgo que asume al otorgar créditos.
        </p>
        <p className="report-byline">
          Borrador editorial · Edición propuesta para el 13 de diciembre de 2026
        </p>
      </header>
      <section>
        <h2>De dónde salen los ingresos</h2>
        <p>
          Cuando una tienda vende en el mercado de MercadoLibre, el precio del
          pedido puede pasar por la plataforma. La empresa reconoce los cargos
          que le corresponden por sus servicios. También vende productos por
          cuenta propia. Una venta de un tercero y una venta propia dejan
          renglones distintos en sus cuentas.
        </p>
        <p>
          Mercado Pago incorpora otra actividad. Procesar un pago puede generar
          una comisión y prestar dinero puede generar intereses. Las cuentas del
          grupo reúnen ingresos netos e ingresos financieros. Para comparar
          años, usaremos ese total consolidado como base.
        </p>
        <a href={source("business")}>
          Consultar el modelo de negocio en el Item 1
        </a>
      </section>
      <section>
        <h2>Del ingreso a la ganancia</h2>
        <ComparisonTable
          caption="Estado de resultados consolidado · Millones de US$ por ejercicio terminado el 31 de diciembre"
          rows={[
            ["Ingresos netos e ingresos financieros", a.revenue, b.revenue],
            ["Ganancia bruta", a.gross, b.gross],
            ["Resultado operativo", a.operating, b.operating],
            ["Ganancia neta", a.net, b.net],
          ]}
        />
        <p>
          En el original, busca{" "}
          <i lang="en">Net revenues and financial income</i> para el ingreso
          total e <i lang="en">Income from operations</i> para la ganancia
          después de los gastos operativos. Más abajo,{" "}
          <i lang="en">Net income</i> incorpora otras partidas, entre ellas los
          impuestos.
        </p>
        <a href={source("income")}>Ver el estado de resultados en la SEC</a>
      </section>
      <MarginReading />
      <section>
        <h2>Qué cambió en el balance y en la caja</h2>
        <ComparisonTable
          caption="Balance consolidado · Millones de US$ al cierre del 31 de diciembre"
          rows={[
            ["Activos", first.assets, last.assets],
            ["Pasivos", first.liabilities, last.liabilities],
            ["Patrimonio", first.equity, last.equity],
            [
              "Fondos por pagar a clientes, incluidos en los pasivos",
              first.customerFunds,
              last.customerFunds,
            ],
          ]}
        />
        <p>
          Al cierre de 2025, los activos menos los pasivos dejaban US$
          {amount.format(last.equity)} millones de patrimonio. Entre los pasivos
          figuran los saldos que la empresa debe a sus clientes. Tener ese
          dinero en el sistema conlleva la obligación de devolverlo o
          transferirlo.
        </p>
        <p>
          Durante 2025 entraron US${amount.format(cashFlow[2025].operatingCash)}{" "}
          millones netos por actividades operativas, frente a US$
          {amount.format(cashFlow[2024].operatingCash)} millones en 2024. El
          estado de flujos incluye US$
          {amount.format(cashFlow[2025].changeInCustomerFunds)} millones por la
          variación de fondos por pagar a clientes en 2025. Tratar todo el flujo
          operativo como efectivo repartible pasaría por alto esa obligación.
        </p>
        <div className="report-links">
          <a href={source("balance")}>Ver el balance en la SEC</a>
          <a href={source("cash")}>Ver los flujos de efectivo en la SEC</a>
        </div>
      </section>
      <section>
        <h2>El riesgo detrás del crédito</h2>
        <p>
          La provisión para cuentas de cobro dudoso pasó de US$
          {amount.format(a.provision)} millones en 2024 a US$
          {amount.format(b.provision)} millones en 2025. Es un gasto que recoge
          una estimación de pérdidas de cobro. La dirección atribuyó el aumento
          principalmente al crecimiento de los créditos otorgados.
        </p>
        <p>
          Una cartera mayor puede elevar el gasto aun si una proporción similar
          de clientes paga a tiempo. Para poner a prueba la explicación, compara
          la morosidad de grupos de préstamos otorgados en fechas parecidas y
          con los mismos meses de vida. Si el atraso aumentara a igual
          antigüedad, habría razones para revisar la lectura del crecimiento.
        </p>
        <div className="report-links">
          <a href={source("discussion")}>
            Leer la explicación de la dirección en el Item 7
          </a>
          <a href={source("risks")}>
            Consultar los riesgos declarados en el Item 1A
          </a>
        </div>
      </section>
      <Transfer />
      <aside className="report-source">
        <h2>Documento utilizado</h2>
        <p>
          MercadoLibre, Inc. · Form 10-K del ejercicio cerrado el 31 de
          diciembre de 2025. Presentado ante la SEC el 25 de febrero de 2026.
          Expediente 0001099590-26-000006.
        </p>
        <p>
          Comparaciones en dólares estadounidenses reportados, con el perímetro
          consolidado de cada ejercicio. Los márgenes son cálculos de Rubicon
          sobre los importes publicados. Los enlaces al original requieren
          conexión.
        </p>
        <a href={issue.source.url}>Abrir el informe anual completo</a>
      </aside>
      <div className="report-links">
        <a href="#curso/empresa">Practicar en el módulo 21</a>
        <a href="#planes">Comparar planes</a>
      </div>
    </article>
  );
}
