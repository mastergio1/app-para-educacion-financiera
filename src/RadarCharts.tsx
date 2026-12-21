import { useId, useMemo, useState } from "react";
import { assetNames, concentratedWeights, equalWeights, portfolioCapital } from "./radarCases";
import { useDollarMoney } from "./dollarMoney";
import { analyze, fan } from "./radarModel";
import { ChartCheck } from "./RadarGuide";
import { model } from "./radarModelData";

const number = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 2 });
const rounded = (x: number) => number.format(Math.abs(x) < .005 ? 0 : x);
const pct = (x: number) => rounded(x * 100) + " %";
const baseline = analyze([...equalWeights]);
type Analysis = ReturnType<typeof analyze>;
const views = ["Evolución", "Caídas", "Monte Carlo", "Correlación", "Frontera", "Riesgo"] as const;
export type View = (typeof views)[number];

function Series({ data, view }: { data: Analysis; view: Exclude<View, "Correlación" | "Riesgo"> }) {
  const frontier = view === "Frontera", mc = view === "Monte Carlo", loss = view === "Caídas";
  const money = useDollarMoney();
  const currency = (x: number) => money.fmt(Math.round(portfolioCapital * x));
  const [step, setStep] = useState(model.days);
  const bands = useMemo(() => mc ? fan(data) : null, [mc, data]);
  const primary = frontier ? model.frontier.map(p => p[1]) : bands?.middle ?? (loss ? data.drawdown : data.value);
  const reference = loss ? baseline.drawdown : baseline.value;
  const day = Math.min(step, primary.length - 1);
  const all = frontier ? [...primary, data.annual] : bands ? [...bands.upper, ...bands.lower] : [...primary, ...reference];
  const lo = Math.min(...all), hi = Math.max(...all);
  const xMax = frontier ? Math.max(data.volatility, ...model.frontier.map(p => p[0])) : primary.length - 1;
  const left = hi - lo < .05 ? 90 : 59;
  const x = (v: number) => left + (401 - left) * v / xMax;
  const y = (v: number) => 186 - 162 * (v - lo) / (hi - lo || 1);
  const points = (values: number[]) => values.map((v, i) =>
    x(frontier ? model.frontier[i][0] : i).toFixed(2) + "," + y(v).toFixed(2));
  const path = (values: number[]) => points(values).join(" ");
  const title = frontier ? "Rendimiento anual frente a volatilidad" : mc ? "Monte Carlo · Índice inicial de 100" :
    loss ? "Retroceso desde el máximo" : "Valor de la cartera · Índice inicial de 100";
  const markX = x(frontier ? data.volatility : day);
  const markY = y(frontier ? data.annual : primary[day]);
  const desc = useId();
  return <>
    <h3>{title}</h3>
    <div className="rd-figure"><div>
    <svg viewBox="0 0 426 226" role="img" aria-label={title} aria-describedby={desc}>
      {[0, .25, .5, .75, 1].map(f => {
        const v = lo + f * (hi - lo);
        return <g key={f}>
          <line x1={left} x2="401" y1={y(v)} y2={y(v)} stroke="#47665d" strokeDasharray="3 4" />
          <text x={left - 8} y={y(v) + 5} textAnchor="end">{(hi - lo < .05 ? rounded(v * 100) : Math.round(v * 100)) + (loss || frontier ? "%" : "")}</text>
          <text x={x(f * xMax)} y="214" textAnchor="middle">{frontier ? Math.round(f*xMax*100) + "%" : Math.round(f*xMax)}</text>
        </g>;
      })}
      {bands ? <polygon points={[...points(bands.upper), ...points(bands.lower).reverse()].join(" ")} fill="#59c1ab" fillOpacity=".42" />
        : !frontier && <polyline points={path(reference)} fill="none" stroke="#69d6df" strokeWidth="3" strokeDasharray="6 5" />}
      <polyline points={path(primary)} fill="none" stroke="#dcfb89" strokeWidth="2.7" strokeLinejoin="round" />
      {!frontier && <line x1={markX} x2={markX} y1="18" y2="186" stroke="#ffffff90" />}
      <circle cx={markX} cy={markY} r="6.5" stroke="#143c34" strokeWidth="2" fill={frontier ? "#ffbb78" : "#dcfb89"}/>
    </svg>
    {frontier ? <div className="rd-note">Horizontal · volatilidad anual<br />Vertical · media anualizada</div> :
      <label className="rd-range">Jornada {day} de {primary.length - 1}
        <input type="range" min="0" max={primary.length-1} value={day} onChange={e => setStep(Number(e.target.value))} aria-label="Explorar jornada" />
      </label>}
    </div>
    {frontier ? <div id={desc}>
      <p><b className="rd-point">● Tu reparto</b> · Volatilidad {pct(data.volatility)} y media anualizada {pct(data.annual)}.</p>
      <p>Más a la derecha significa más variación. Más arriba significa mayor rendimiento medio estimado. La curva verde es la frontera eficiente. Estima la mayor media para cada nivel de riesgo en ese tramo, sin pedir prestado ni vender lo que no se tiene.</p>
      <p>El mayor rendimiento extra por unidad de variación (Sharpe) es {number.format(model.maxSharpe)}. Al repetir el cálculo con 200 muestras, cambió en promedio el {pct(model.fragility)} de ese reparto. Cambiar la muestra cambia la combinación de pesos. La curva no indica qué comprar.</p>
    </div> :
      <div id={desc} aria-live="polite">
        {bands ? <>
          <p>La franja muestra el 90 % central de los caminos de esta jornada, de <b>{currency(bands.lower[day])}</b> a <b>{currency(bands.upper[day])}</b>. La línea verde marca la mediana de {currency(primary[day])}. La mitad queda a cada lado.</p>
          <p>Monte Carlo ensaya {model.paths} caminos sorteando días del caso que pueden repetirse. Se resta la media para estudiar la dispersión. Los bordes son los percentiles 5 y 95. No cubren necesariamente todos los resultados.</p>
        </> : <>
          <p><b>━ Tu reparto · {loss ? pct(primary[day]) : currency(primary[day])}</b><br />
            <span className="rd-ref">┄ Partes iguales · {loss ? pct(reference[day]) : currency(reference[day])}</span></p>
          <p>{loss ? "Cero indica un nuevo máximo o la recuperación del anterior. Una caída más profunda significa una pérdida mayor desde ese máximo." :
            "El índice parte de 100. Si llega a 108, el saldo subió 8 %. Se restablecen los pesos a diario. Si son iguales, las curvas coinciden."}</p>
        </>}
      </div>
    }
    </div>
  </>;
}

const labels = ["AAPL", "VTI", "10 a", "3 m"];
function Correlations() {
  return <>
    <h3>Cómo se mueven los activos</h3>
    <div className="rd-figure"><table className="rd-heat"><caption>Correlación de los rendimientos diarios</caption>
      <thead><tr><td />{labels.map((name, i) => <th scope="col" key={name} aria-label={assetNames[i]}>{name}</th>)}</tr></thead>
      <tbody>{model.corr.map((row,i) => <tr key={i}>
        <th scope="row" aria-label={assetNames[i]}>{labels[i]}</th>
        {row.map((v,j) => <td key={j} style={{ backgroundColor: v < 0 ? "#ffbd8d" : v >= .5 ? "#bfe88a" : "#d3e4db" }}>{rounded(v)}</td>)}
      </tr>)}</tbody>
    </table>
    <div><p>Cruza una fila con una columna. AAPL es Apple, VTI es el ETF, 10 a es el bono a diez años y 3 m es la letra a tres meses.</p>
    <p>Cerca de 1 suelen moverse juntos. Cerca de −1 se mueven en sentidos opuestos. Cero indica poca relación lineal.</p>
    <p>En la simulación, Apple y VTI ({rounded(model.corr[0][1])}) se parecen más en sus movimientos que Apple y la letra ({rounded(model.corr[0][3])}). La tabla compara los instrumentos entre sí, por eso no cambia al editar los pesos.</p></div></div>
  </>;
}

function Tail({data}: {data: Analysis}) {
  const bins = Array<number>(24).fill(0);
  // Cero es un borde entre intervalos. Así una misma barra nunca
  // representa tanto ganancias como pérdidas.
  const worst = Math.min(...data.daily), best = Math.max(...data.daily);
  const negativeBins = Math.max(1, Math.min(23, Math.round(-24 * worst / (best - worst))));
  const step = Math.max(-worst / negativeBins, best / (24 - negativeBins));
  const lo = -negativeBins * step, hi = (24 - negativeBins) * step;
  const pos = (r: number) => (r - lo) / (hi - lo);
  data.daily.forEach(r => bins[Math.max(0, Math.min(23, Math.floor(r/step) + negativeBins))]++);
  const max = Math.max(...bins);
  return <>
    <h3>Frecuencia de los cambios diarios</h3>
    <div className="rd-figure"><svg viewBox="0 0 400 205" role="img" aria-label={"Histograma de 252 jornadas entre " + pct(lo) + " y " + pct(hi) + ". La barra mayor reúne " + max + " jornadas."}>
      {bins.map((n,i) => <rect key={i} x={8+i*16} y={168-132*n/max} width="13" height={132*n/max} rx="2" fill={i < negativeBins ? "#ffbc8a" : "#dcfb89"}/>)}
      <line x1={8+pos(-data.var95)*384} x2={8+pos(-data.var95)*384} y1={32} y2={170} stroke="white" strokeDasharray="4 4" />
      <text x={Math.max(8,Math.min(300,8+pos(-data.var95)*384-25))} y="21">VaR 95 %</text>
      <text x="8" y="194">{pct(lo)}</text><text x={8 + negativeBins*16} y="194" textAnchor="middle">0</text><text x="392" y="194" textAnchor="end">{pct(hi)}</text>
    </svg>
    <div><p>Las barras a la izquierda del cero agrupan pérdidas. A la derecha, cambios de cero o más. La más alta reúne {max} jornadas.</p>
    <p><b>VaR 95 % · {pct(data.var95)}</b> de pérdida diaria. Cerca del 5 % de las jornadas tuvo pérdidas iguales o mayores.</p>
    <p><b>CVaR · {pct(data.cvar95)}</b> de pérdida media en esas jornadas. Ninguna de las dos cifras limita cuánto se podría perder.</p></div></div>
  </>;
}

export default function RadarCharts({ weights, onCompare, view, setView }: {
  view: View;
  setView: (view: View) => void;
  weights: number[];
  onCompare: (values: readonly number[]) => void;
}) {
  const data = useMemo(() => analyze(weights), [weights]);
  const [guide, setGuide] = useState(false);
  const concentrated = weights.every((w, i) => w === concentratedWeights[i]);
  return <>
    <div className="rd-tabs" role="group" aria-label="Gráfico de la cartera">
      {views.map(v => <button key={v} type="button" aria-pressed={v===view} onClick={()=>setView(v)}>{v}</button>)}
    </div>
    {view==="Correlación" ? <Correlations/> : view==="Riesgo" ? <Tail data={data}/> : <Series key={view} data={data} view={view}/>}
    <ChartCheck view={view} />
    <div className="rd-tools">
      <p>¿Qué cambia al variar el peso de Apple? Compara las cifras antes y después.</p>
      <button type="button" onClick={() => onCompare(concentrated ? equalWeights : concentratedWeights)}>
        {concentrated ? "Volver a partes iguales" : "Probar Apple al 70 %"}
      </button>
    </div>
    <p className="rd-note rd-distribution">{weights.map((w,i) => <span key={i}>{assetNames[i]} {pct(w/10000)}</span>)}</p>
    <dl className="rd-values" aria-live="polite">
      <div><dt>Ratio de Sharpe</dt><dd>{rounded(data.sharpe)}</dd></div>
      <div><dt>Volatilidad anual</dt><dd>{pct(data.volatility)}</dd></div>
      <div><dt>Media anualizada</dt><dd>{pct(data.annual)}</dd></div>
      <div><dt>Caída máxima</dt><dd>{pct(data.maxLoss)}</dd></div>
    </dl>
    <button type="button" aria-expanded={guide} onClick={() => setGuide(!guide)}>¿Qué significan estas cifras?</button>
    {guide && <div className="rd-guide">
      <p>La media anualizada multiplica por 252 el rendimiento medio diario. El saldo del gráfico acumula los cambios día a día y por eso puede dar otro resultado.</p>
      <p>La volatilidad estima cuánto varía el rendimiento. Un valor mayor indica movimientos más amplios en ambos sentidos. El Sharpe estimado resta una referencia ficticia del {pct(model.rf)} anual a la media y divide la diferencia por la volatilidad anual. Mide el rendimiento extra por unidad de volatilidad. Un Sharpe negativo indica que la media quedó por debajo de la referencia. El modelo suaviza las estimaciones de cómo varían juntos los instrumentos con el método de Ledoit y Wolf.</p>
      <p>La caída máxima mide cuánto se perdió desde un pico hasta el peor punto posterior. El caso supone que no hay comisiones, impuestos, aportes ni retiros.</p>
    </div>}

  </>;
}
