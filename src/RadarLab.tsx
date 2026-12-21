import { useEffect, useId, useMemo, useRef, useState } from "react";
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
  tuitionWeights,
} from "./radarCases";
import { RadarGuide, TuitionCheck } from "./RadarGuide";
import type { View } from "./RadarCharts";
import "./radar.css";
import "./radarCharts.css";

const decimal = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 4 });
const pct = (value: number) => decimal.format(value) + " %";
const period = (index: number) => (index === 0 ? "Inicio" : "Mes " + index);
const inputWeights = (weights: readonly number[]) =>
  weights.map((weight) => String(weight / 100));

function Allocation({ requested }: { requested: number }) {
  const charts = useRef<HTMLElement>(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [view, setView] = useState<View>("Evolución");
  const [Graphs, setGraphs] = useState<typeof import("./RadarCharts").default | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!requested) return;
    setExpanded(true);
    charts.current?.focus({ preventScroll: true });
    charts.current?.scrollIntoView({ block: "start" });
  }, [requested]);
  useEffect(() => {
    if (!expanded || Graphs) return;
    let active = true;
    setError(false);
    import("./RadarCharts").then(
      module => { if (active) setGraphs(() => module.default); },
      () => { if (active) setError(true); }
    );
    return () => { active = false; };
  }, [expanded, Graphs]);
  const money = useDollarMoney();
  const [inputs, setInputs] = useState(() => inputWeights(equalWeights));
  const [scenario, setScenario] = useState<keyof typeof shocks>("single");
  const { moves } = shocks[scenario];
  const weights = useMemo(() => inputs.map(parseCents).filter(
    (n): n is number => n !== null && n >= 0 && n <= 10_000,
  ), [inputs]);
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
    <>
    <div className="bank-grid radar-grid">
      <section className="bank-controls">
        <h2>2. Reparte {money.short(portfolioCapital)}</h2>
        <p>El peso es la parte del dinero que asignas a cada instrumento. Prueba los tres repartos y compara cuánto queda. También puedes escribir tus propios porcentajes.</p>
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
            70 % en Apple
          </button>
          <button type="button" onClick={() => setInputs(inputWeights(tuitionWeights))}>
            Matrícula de Ana
          </button>
        </div>
        {valid && weights.every((w, i) => w === tuitionWeights[i]) && <TuitionCheck />}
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
        <h2>3. Compara el resultado</h2>
        <p>La variación es el cambio de cada posición. {scenario === "single"
          ? "Para aislar la caída de Apple, suponemos que otras acciones compensan su caída dentro de VTI y el fondo queda igual."
          : "Multiplica cada peso por su variación y suma los resultados para obtener el cambio de toda la cartera."}</p>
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
            <p className="rd-lookthrough"><strong>¿Cuánto depende de Apple?</strong><br/>
              {pct(weights[0] / 100)} directo + {pct(weights[1] * 0.069 / 100)} a través del ETF = <strong>{pct((weights[0]+weights[1]*0.069)/100)}</strong> de la cartera.
              Usamos la composición de VTI del 31 de octubre de 2026. Esta cuenta mide exposición, sin sumar dos veces el dinero del fondo.
            </p>
            <dl className="radar-metrics">
              <div>
                <dt>Concentración (HHI)</dt>
                <dd>{decimal.format(concentration(weights))}</dd>
              </div>
              <div>
                <dt>
                  {result.changeCents === 0
                    ? "Sin cambio"
                    : result.changeCents > 0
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
              {scenario === "single" && <>El {pct(weights[0] / 100)} en Apple equivale a {money.short(Math.round(portfolioCapital * weights[0] / 10_000))}.
                Perder el 40 % de esa parte resta {money.fmt(Math.abs(result.changeCents))} al total. </>}
              El HHI mide cómo repartes el dinero entre estas cuatro posiciones. Vale 0,25 con partes iguales y 1 con todo en una sola. No detecta la parte de Apple dentro de VTI ni que los dos títulos de deuda comparten emisor.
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
    <section className="rd-panel" aria-label="Gráficos de riesgo y rendimiento" ref={charts} tabIndex={-1}>
      <div className="rd-top">
        <h2>4. Lee los gráficos</h2>
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Ocultar gráficos" : "Explorar 6 gráficos"}
        </button>
      </div>
      <p className="rd-note">252 jornadas simuladas con tu reparto. Se excluye la caída del ejercicio anterior.</p>
      <div id={id} hidden={!expanded}>
        {expanded && (!valid ? <p role="status">Para ver los gráficos, completa los cuatro pesos hasta sumar 100 %.</p> :
          error ? <p role="alert">No se pudieron cargar los gráficos. Al recuperar la conexión, vuelve a abrirlos. Puedes seguir con el ejercicio.</p> :
          Graphs ? <Graphs
            weights={weights}
            view={view}
            setView={setView}
            onCompare={w => setInputs(inputWeights(w))}
          /> :
          <p role="status">Cargando gráficos…</p>)}
      </div>
    </section>
    </>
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
          <h2>5. Busca la mayor caída</h2>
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
          <p className="meta">Escenario simulado {item.id} · Versión 2</p>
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
            si la acción de Apple cayera un {pct(-item.appleMove / 100)} y los demás activos
            conservaran su valor. Supón que las demás acciones del ETF compensan la caída de Apple dentro del fondo.
          </p>
          <p>
            Por separado, calcula la caída máxima de este recorrido. Empieza en
            la apertura y sigue cada cierre.{" "}
            <strong>{item.values.map((v) => money.fmt(v)).join(" → ")}</strong>.
          </p>
          {status === "right" || status === "wrong" ? (
            <div className="feedback" role="status">
              <h3>{status === "right" ? "Caso resuelto" : "Revisa el caso"}</h3>
              {status === "wrong" && <ul>
                {choice !== answer.more && <li>Compara los pesos al cuadrado. El HHI cuenta cada posición una vez, sin mirar dentro de VTI.</li>}
                {money.parse(loss) !== answer.loss && <li>Aplica la caída solo al dinero asignado directamente a Apple en la cartera {item.target.toUpperCase()}.</li>}
                {parseCents(drop) !== Math.round(answer.drawdown.fraction * 10000) && <li>Divide la pérdida desde el máximo por ese mismo máximo.</li>}
              </ul>}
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
                Apple representa {pct(item[item.target][0] / 100)} de{" "}
                {money.short(portfolioCapital)}. Al caer un{" "}
                {pct(-item.appleMove / 100)}, la pérdida es{" "}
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
  const [requested, setRequested] = useState(0);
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
            <button type="button" className="rd-jump" onClick={() => setRequested(n => n + 1)}>
              Ver gráficos de riesgo <span aria-hidden="true">↓</span>
            </button>
            <p className="dek">
              Si la acción de Apple cae un 40 %, ¿pierdes el 40 % de todo tu dinero?
              Compara dos repartos o prueba el caso de Ana, que necesita pagar su matrícula.
            </p>
            <p className="meta">Instrumentos reales · Montos y variaciones simulados · Sin recomendaciones</p>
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
            <p>Cuatro partes de {money.short(2500)}. Cada una representa el 25 % del total.</p>
          </div>
        </header>
        <RadarGuide />
        <Allocation requested={requested} />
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
            cero. En este ejercicio, cada posición cambia de valor una sola vez. Se pueden simular
            fracciones de instrumentos sin mínimos de compra. Se omiten costos,
            impuestos, préstamos para invertir, aportes y retiros. La moneda
            elegida solo cambia cómo ves los montos. No simulamos el tipo de cambio.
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
