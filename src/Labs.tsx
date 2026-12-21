import type { RefObject } from "react";
import { LabSources } from "./LabSources";
import { labRoutes } from "./MarketScenarios";
import "./labs.css";

const icons = {
  home: "M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1Z",
  route: "M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15",
  labs: "M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3m-7 12q2-2 5 0t5 0",
  pulse: "M4 3h13v15a3 3 0 0 0 6 0V8h-3m0 13H5a3 3 0 0 1-3-3V3h2m2 5h7m-7 4h7m-7 4h4",
  me: "M4 21a8 7 0 0 1 16 0ZM8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  retos: "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8m-3 3V3l2-2v4h4l-2 2Z",
  bank: "M2 8 12 3l10 5H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20",
  rates: "M5 19 19 5M4 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0m10 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  fx: "M3 7h18l-4-4m4 14H3l4 4",
  open: "M4 12h16m-6-6 6 6-6 6",
};
export function Icon({id}: {id: keyof typeof icons}) {
  return <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[id]} /></svg>;
}

// Ilustraciones del índice, sin datos de mercado ni dependencias de WebGL.
function Field() {
  const paths = ["", "", ""];
  for (let i = 0; i < 820; i++) {
    const t = i * 2.39996;
    const r = Math.sqrt(i) * 2.6;
    const x = r * Math.cos(t);
    const y = r * Math.sin(t);
    const phase = Math.sin(x / 17 + y / 38);
    const u = 101 + x + 11 * Math.cos(y / 12);
    const v = 87 + y * .74 + 23 * phase;
    paths[phase < -.4 ? 0 : phase < .6 ? 1 : 2] += "M" + u.toFixed(1) + " " + v.toFixed(1) + "h.1";
  }
  return <svg className="lab-art" viewBox="0 0 200 180" aria-hidden="true">
    {paths.map((d,i)=><path key={i} stroke={["#50b4ab","#d9f68a","#ffbf7d"][i]} strokeWidth={2.1 + i*.45} strokeLinecap="round" d={d}/>)}
  </svg>;
}
function Rings() {
  return <svg className="lab-art" viewBox="0 0 200 180" aria-hidden="true" fill="none">
    <g transform="translate(100 90) rotate(-22)">
      {[26,41,56,71].map((r,i)=><g key={r}>
        <circle r={r} stroke="#b4cfbd" strokeWidth="10"/>
        <circle r={r} stroke={["#b74917","#236c65","#347145","#103e34"][i]} pathLength="100" strokeDasharray={([36,56,68,84][i])+" 100"} strokeWidth="10" transform="rotate(-75)"/>
      </g>)}
      <circle r="7" fill="#123c30"/>
    </g>
  </svg>;
}
const secondary = [
  ["bank","Liquidez bancaria","¿Qué pasa si muchos retiran sus ahorros a la vez?"],
  ["rates","Tasas de interés","Explora cómo cambia el precio de un bono."],
  ["fx","Tipo de cambio","Compara un mismo saldo en dos monedas."],
] as const;

export function Labs({titleRef}: {titleRef: RefObject<HTMLHeadingElement | null>}) {
  return <article className="lab-hub">
    <h1 ref={titleRef} tabIndex={-1}>Laboratorios</h1>
    <p className="lab-lead">Cambia una condición y observa qué pasa con el mercado o con tu cartera.</p>
    <div className="lab-featured">
      <a className="lab-feature swarm-entry" href="#el-enjambre">
        <Field/>
        <div><small>Mercado en movimiento</small>
        <h2>El Enjambre</h2>
        <p>¿La primera reacción a una noticia se mantiene? Compara dos escenarios paso a paso.</p></div>
        <strong>Ver simulación <Icon id="open"/></strong>
      </a>
      <a className="lab-feature radar-entry" href="#radar-carteras">
        <Rings/>
        <div><small>Riesgo y rendimiento</small>
        <h2>Radar de Carteras</h2>
        <p>Si una acción cae un 40 %, ¿cuánto pierde tu cartera? Cambia el reparto y compara los resultados.</p></div>
        <strong>Analizar cartera <Icon id="open"/></strong>
      </a>
    </div>
    <h2 className="lab-section">Más simuladores</h2>
    <div className="lab-secondary">
      {secondary.map(([id,title,summary])=><a key={id} href={labRoutes[id]}>
        <span><Icon id={id}/></span>
        <div><strong>{title}</strong><p>{summary}</p></div>
        <Icon id="open"/>
      </a>)}
    </div>
    <LabSources/>
  </article>;
}
