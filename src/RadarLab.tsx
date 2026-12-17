import { useEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { parseCents } from "./fees";
import { DollarMoneyContext, useDollarMoney } from "./dollarMoney";
import { useCaseMoney } from "./CurrencyChoice";
import { concentration, maximumDrawdown, shockImpact } from "./portfolio";
import {
  assetNames,
  concentratedWeights,
  equalWeights,
  histories,
  portfolioCapital,
  radarCases,
  shocks,
  solveRadarCase,
} from "./radarCases";
import "./radar.css";

const decimal = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 4 });
const pct = (value: number) => decimal.format(value) + " %";
const period = (index: number) => (index === 0 ? "Inicio" : "Mes " + index);
const inputWeights = (weights: readonly number[]) =>
  weights.map((weight) => String(weight / 100));

function Allocation() {
  const money = useDollarMoney();
  const [inputs, setInputs] = useState(() => inputWeights(equalWeights));
  const [scenario, setScenario] = useState<keyof typeof shocks>("single");
  const { moves } = shocks[scenario];
  const parsed = inputs.map(parseCents);
  const weights = parsed.filter(
    (n): n is number => n !== null && n >= 0 && n <= 10_000,
  );
  const full = weights.length === assetNames.length;
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const valid = full && total === 10_000;
  const result = valid ? shockImpact(portfolioCapital, weights, moves) : null;

  function setWeight(index: number, next: string) {
    setInputs((current) =>
      current.map((value, i) => (i === index ? next : value)),
    );
  }
  return (
    <div className="bank-grid radar-grid">
      <section className="bank-controls">
        <h2>Reparte los {money.short(portfolioCapital)}</h2>
        <div className="radar-presets">
          <button
            type="button"
            onClick={() => setInputs(inputWeights(equalWeights))}
          >
            Cuatro partes iguales
          </button>
          <button
            type="button"
            onClick={() => setInputs(inputWeights(concentratedWeights))}
          >
            70 % en Cacao
          </button>
        </div>
        <div className="radar-weights">
          {assetNames.map((name, i) => (
            <label key={name}>
              <span className={"radar-dot asset-" + i} />
              {name} (%)
              <input
                aria-label={"Peso de " + name}
                inputMode="decimal"
                value={inputs[i]}
                onChange={(e) => setWeight(i, e.target.value)}
              />
            </label>
          ))}
        </div>
        <p className="meta">
          {full
            ? "Suma de los pesos · " + pct(total / 100)
            : "Completa un porcentaje por activo."}
        </p>
        <label>
          Escenario adverso
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value as keyof typeof shocks)}
          >
            {Object.entries(shocks).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </section>
      <section
        className="bank-result radar-result"
        aria-label="Resultado de la cartera"
        aria-live="polite"
      >
        <h2>Resultado de la cartera</h2>
        {result ? (
          <>
            <div className="radar-strip" aria-hidden="true">
              {weights.map((w, i) => (
                <span
                  key={i}
                  className={"asset-" + i}
                  style={{ width: w / 100 + "%" }}
                />
              ))}
            </div>
            <table className="bank-compare">
              <caption>Exposición de cada activo</caption>
              <thead>
                <tr>
                  <th scope="col">Activo</th>
                  <th scope="col">Peso</th>
                  <th scope="col">Variación</th>
                </tr>
              </thead>
              <tbody>
                {assetNames.map((name, i) => (
                  <tr key={name}>
                    <th scope="row">
                      <span className={"radar-dot asset-" + i} />
                      {name}
                    </th>
                    <td>{pct(weights[i] / 100)}</td>
                    <td>{pct(moves[i] / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="radar-metrics">
              <div>
                <dt>Concentración (HHI)</dt>
                <dd>{decimal.format(concentration(weights))}</dd>
              </div>
              <div>
                <dt>
                  {result.changeCents > 0
                    ? "Ganancia del escenario"
                    : "Pérdida del escenario"}
                </dt>
                <dd>{money.fmt(Math.abs(result.changeCents))}</dd>
              </div>
              <div>
                <dt>Saldo tras el escenario</dt>
                <dd>{money.fmt(result.closingCents)}</dd>
              </div>
            </dl>
            <p>
              El peso indica qué parte del capital recibe cada variación. El HHI
              aumenta cuando el reparto se concentra en menos activos.
            </p>
          </>
        ) : (
          <p className="radar-empty">
            {full
              ? "Los pesos suman " +
                pct(total / 100) +
                ". Ajústalos hasta llegar al 100 % para calcular el resultado."
              : "Completa los cuatro pesos con valores entre 0 % y 100 % y hasta dos decimales."}
          </p>
        )}
      </section>
    </div>
  );
}

function HistoryPanel() {
  const money = useDollarMoney();
  const [selected, setSelected] = useState<keyof typeof histories>("initial");
  const values: readonly (number | null)[] = histories[selected].values;
  const decline = maximumDrawdown(values);
  const maximum = Math.max(...values.filter((n): n is number => n !== null));
  return (
    <section className="radar-history" aria-label="Caída desde un máximo">
      <div className="radar-history-head">
        <div>
          <h2>Caída desde un máximo</h2>
          <p>
            En este ejercicio independiente, sigue el valor total de otra
            cartera desde su apertura. Cada observación posterior es un cierre
            mensual.
          </p>
        </div>
        <label>
          Recorrido de la cartera
          <select
            value={selected}
            onChange={(e) =>
              setSelected(e.target.value as keyof typeof histories)
            }
          >
            {Object.entries(histories).map(([key, h]) => (
              <option key={key} value={key}>
                {h.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        <ol className="radar-series">
          {values.map((value, i) => (
            <li key={i}>
              <span>{period(i)}</span>
              <div aria-hidden="true">
                {value !== null && (
                  <i style={{ width: (100 * value) / maximum + "%" }} />
                )}
              </div>
              <strong>{value === null ? "Sin dato" : money.fmt(value)}</strong>
            </li>
          ))}
        </ol>
        {decline ? (
          <p className="radar-reading">
            <strong>Caída máxima · {pct(decline.fraction * 100)}.</strong>{" "}
            {decline.fraction === 0
              ? "Todos los valores igualan o superan el máximo anterior."
              : "El mayor retroceso va de " +
                money.fmt(values[decline.peakIndex]!) +
                " (" +
                period(decline.peakIndex).toLowerCase() +
                ") a " +
                money.fmt(values[decline.troughIndex]!) +
                " (" +
                period(decline.troughIndex).toLowerCase() +
                "). Una recuperación posterior conserva ese registro."}
          </p>
        ) : (
          <p className="radar-reading">
            Falta un cierre. Con la serie incompleta se desconoce la caída
            máxima del período.
          </p>
        )}
      </div>
    </section>
  );
}

function Challenge({ onMastered }: { onMastered: () => void }) {
  const money = useDollarMoney();
  const [index, setIndex] = useState<number | null>(null);
  const [choice, setChoice] = useState("");
  const [loss, setLoss] = useState("");
  const [drop, setDrop] = useState("");
  const [status, setStatus] = useState<"invalid" | "right" | "wrong" | null>(
    null,
  );
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (index !== null) title.current?.focus();
  }, [index]);
  const item = radarCases[index ?? 0];
  const answer = solveRadarCase(item);
  function next() {
    setChoice("");
    setLoss("");
    setDrop("");
    setStatus(null);
    setIndex(index === null ? 0 : (index + 1) % radarCases.length);
  }
  function check(e: FormEvent) {
    e.preventDefault();
    const cents = money.parse(loss),
      bps = parseCents(drop);
    if (
      !choice ||
      cents === null ||
      cents < 0 ||
      bps === null ||
      bps < 0 ||
      bps > 10000
    ) {
      setStatus("invalid");
      return;
    }
    const right =
      choice === answer.more &&
      cents === answer.loss &&
      bps === Math.round(answer.drawdown.fraction * 10000);
    setStatus(right ? "right" : "wrong");
    if (right) onMastered();
  }
  return (
    <section className="bank-exam">
      <p className="eyebrow">RETO PRÁCTICO</p>
      <h2 ref={title} tabIndex={-1}>
        Compara dos carteras
      </h2>
      {index === null ? (
        <>
          <p>
            Identifica la más concentrada, calcula la pérdida del escenario y
            encuentra la mayor caída del recorrido.
          </p>
          <button className="primary" onClick={next}>
            Resolver un caso nuevo
          </button>
        </>
      ) : (
        <>
          <p className="meta">Caso ficticio {item.id} · Versión 1</p>
          <table className="bank-compare">
            <caption>
              Distribución de {money.short(portfolioCapital)} en cada cartera
            </caption>
            <thead>
              <tr>
                <th scope="col">Activo</th>
                <th scope="col">Cartera A</th>
                <th scope="col">Cartera B</th>
              </tr>
            </thead>
            <tbody>
              {assetNames.map((n, i) => (
                <tr key={n}>
                  <th scope="row">{n}</th>
                  <td>{pct(item.a[i] / 100)}</td>
                  <td>{pct(item.b[i] / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Para la cartera {item.target.toUpperCase()}, calcula cuánto perdería
            si Cacao cayera un {pct(-item.cacaoMove / 100)} y los demás activos
            conservaran su valor.
          </p>
          <p>
            Por separado, calcula la caída máxima de este recorrido. Empieza en
            la apertura y sigue cada cierre.{" "}
            <strong>{item.values.map((v) => money.fmt(v)).join(" → ")}</strong>.
          </p>
          {status === "right" || status === "wrong" ? (
            <div className="feedback" role="status">
              <h3>{status === "right" ? "Caso resuelto" : "Revisa el caso"}</h3>
              <p>
                El HHI de A es {decimal.format(answer.a)} y el de B es{" "}
                {decimal.format(answer.b)}.{" "}
                {answer.more === "same"
                  ? "Las dos están igual de concentradas."
                  : "La cartera " +
                    answer.more.toUpperCase() +
                    " está más concentrada."}
              </p>
              <p>
                Cacao representa {pct(item[item.target][0] / 100)} de{" "}
                {money.short(portfolioCapital)}. Al caer un{" "}
                {pct(-item.cacaoMove / 100)}, la pérdida es{" "}
                {money.fmt(answer.loss)}.
              </p>
              <p>
                El retroceso de{" "}
                {money.fmt(item.values[answer.drawdown.peakIndex])} a{" "}
                {money.fmt(item.values[answer.drawdown.troughIndex])} equivale
                al {pct(answer.drawdown.fraction * 100)} del máximo anterior.
              </p>
              <button className="textbtn" onClick={next}>
                {status === "right"
                  ? "Practicar otra variante"
                  : "Intentar otro caso"}{" "}
                →
              </button>
            </div>
          ) : (
            <form onSubmit={check} onChange={() => setStatus(null)}>
              <label>
                Cartera más concentrada
                <select
                  value={choice}
                  onChange={(e) => setChoice(e.target.value)}
                >
                  <option value="">Elige una respuesta</option>
                  <option value="a">Cartera A</option>
                  <option value="b">Cartera B</option>
                  <option value="same">Las dos por igual</option>
                </select>
              </label>
              <label>
                Pérdida en {money.symbol}
                <input
                  inputMode="decimal"
                  value={loss}
                  onChange={(e) => setLoss(e.target.value)}
                />
              </label>
              <label>
                Caída máxima en %
                <input
                  inputMode="decimal"
                  value={drop}
                  onChange={(e) => setDrop(e.target.value)}
                />
              </label>
              {status === "invalid" && (
                <p role="alert">
                  Elige una respuesta y escribe la pérdida y la caída como
                  magnitudes positivas o cero. El porcentaje puede llegar al 100
                  %.
                </p>
              )}
              <button className="primary">Comprobar resultado</button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

/** `country`: el laboratorio va en la moneda del país, o en dólares si la persona lo prefiere. */
export function RadarLab({
  titleRef,
  onMastered,
  country,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  onMastered: () => void;
  country?: string;
}) {
  const { money, choice } = useCaseMoney(country);
  return (
    <DollarMoneyContext.Provider value={money}>
      <article className="market-lab radar-lab">
        {choice}
        <header className="bank-intro">
          <div>
            <p className="eyebrow">PRACTICA · CARTERAS</p>
            <h1 ref={titleRef} tabIndex={-1}>
              Radar de Carteras
            </h1>
            <p className="dek">
              Si Cacao cae un 40 %, ¿cuánto de tus{" "}
              {money.short(portfolioCapital)} de práctica se pierde? Cambia el
              reparto entre cuatro activos y compara el resultado.
            </p>
            <p className="meta">Activos ficticios · Caso R01 · Versión 1</p>
          </div>
          <div className="opening radar-reference">
            <h2>Cartera de referencia</h2>
            <strong>{money.fmt(portfolioCapital)}</strong>
            <div className="radar-strip" aria-hidden="true">
              {assetNames.map((n, i) => (
                <span
                  key={n}
                  className={"asset-" + i}
                  style={{ width: "25%" }}
                />
              ))}
            </div>
            <p>Cuatro activos, 25 % en cada uno.</p>
          </div>
        </header>
        <Allocation />
        <HistoryPanel />
        <details className="bank-details">
          <summary>Fórmulas, unidades y supuestos</summary>
          <p>
            El índice de Herfindahl-Hirschman (HHI) suma los cuadrados de los
            pesos en fracciones de uno. Cuatro pesos del 25 % dan 4 × 0,25² =
            0,25. Con cuatro activos, el índice va de 0,25 a 1. La pantalla
            muestra hasta cuatro decimales. El índice describe la distribución
            del capital entre los activos elegidos. Dos activos pueden moverse
            juntos aunque sus pesos sean distintos.
          </p>
          <p>
            El cambio en {money.name} se obtiene multiplicando el capital
            inicial por la suma de cada peso por su variación. Se redondea el
            cambio total al centavo más próximo, con los empates alejándose de
            cero. El caso R01 parte del 7 de diciembre de 2026. Se aplica un
            solo shock, sin comisiones, impuestos, deuda ni aportes o retiros.
          </p>
          <p>
            La caída máxima (drawdown) es el mayor descenso entre un máximo
            observado y un cierre posterior, dividido por ese máximo. La
            apertura cuenta desde el primer período. El recorrido usa cierres
            mensuales y puede omitir caídas ocurridas entre dos cierres.
          </p>
          <p>
            Los pesos admiten entre 0 % y 100 %, con dos decimales y una suma
            del 100 %. Los escenarios usan cambios ficticios por activo entre
            −100 % y +100 %. En las series, la apertura es positiva y los
            cierres admiten cero. Todos los importes están en {money.name}{" "}
            ficticios.
          </p>
          <p>
            El Departamento de Justicia de EE. UU. explica el HHI con cuotas de
            mercado en porcentajes. Aquí se aplica la misma suma de cuadrados
            con pesos de cartera en fracciones de uno.{" "}
            <a href="https://www.justice.gov/atr/herfindahl-hirschman-index">
              Consultar la definición del HHI
            </a>
            .
          </p>
        </details>
        <Challenge onMastered={onMastered} />
      </article>
    </DollarMoneyContext.Provider>
  );
}
