import { useEffect, useRef, useState } from "react";
import { agents, localScenario, unpack } from "./replay";
import type { Clip, Frame } from "./replay";
import records from "./replays.json";
import "./market.css";

const clips: Clip[] = records.map(c => ({...c, frames: c.frames.map(unpack)}));
const stepMs = 350;
const last = clips[0].frames.length - 1;
const fmt = (n: number) => n.toFixed(2).replace(".", ",");
const count = (n: number) => n.toLocaleString("es-VE");
const labels = ["Positiva", "Neutra", "Negativa"];
const colors = ["#66ffd3", "#94b5bc", "#ff9c90"];

// Contexto editorial independiente de los titulares y los registros del motor.
const history = [
  {
    date: "21 de septiembre de 2022",
    fact: "La Reserva Federal de EE. UU. subió el rango objetivo de su tasa de referencia. Lo fijó entre 3 % y 3,25 % y anticipó más aumentos.",
    source: "Comunicado de la Reserva Federal",
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20220921a.htm",
  },
  {
    date: "18 de septiembre de 2024",
    fact: "La Reserva Federal de EE. UU. bajó medio punto porcentual el rango objetivo de su tasa de referencia. Quedó entre 4,75 % y 5 %.",
    source: "Comunicado de la Reserva Federal",
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm",
  },
  {
    date: "10 de marzo de 2023",
    fact: "El regulador de California cerró Silicon Valley Bank y encargó a la FDIC, el organismo federal de seguro de depósitos, administrar el cierre.",
    source: "Informe anual de la FDIC (PDF, pág. 80)",
    url: "https://www.fdic.gov/about/financial-reports/reports/2023annualreport/2023-arfinal.pdf#page=82",
  },
];

function Field({ frame, step, playing }: { frame: Frame; step: number; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<"loading" | "3d" | "bars">("loading");
  const [angle, turn] = useState(0);
  const [bars, setBars] = useState(false);
  const scene = useRef<ReturnType<typeof import("./enjambre.js").createScene> | null>(null);
  const totals = [frame.up, agents-frame.down-frame.up, frame.down];
  useEffect(() => {
    const node = canvas.current!;
    let mounted = true;
    function fallback() {
      if (mounted) setView("bars");
    }
    node.addEventListener("webglcontextlost", fallback);
    async function setup() {
      const gl = node.getContext("webgl2", { alpha: true });
      if (!gl) return fallback();
      const {createScene} = await import("./enjambre.js");
      if (!mounted) return;
      scene.current = createScene(node, gl);
      setView("3d");
    }
    setup().catch(fallback);
    return () => {
      mounted = false;
      node.removeEventListener("webglcontextlost", fallback);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  const graph = bars || view !== "3d";
  useEffect(() => {
    if (graph) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let request = 0;
    let previous = -Infinity;
    function draw() {
      const elapsed = performance.now() - start;
      // El paso fija la señal. Entre pasos solo se anima la órbita.
      const time = reduced ? 0 : (step + (playing ? Math.min(1, elapsed / stepMs) : 0)) * .35;
      try { scene.current?.draw(frame.signals, time, angle); }
      catch { setView("bars"); }
    }
    function animate(now: number) {
      if (now - previous >= 40) {
        draw();
        previous = now;
      }
      if (now - start < stepMs) request = requestAnimationFrame(animate);
    }
    draw();
    if (playing && !reduced) request = requestAnimationFrame(animate);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas.current!);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
    };
  }, [frame, step, angle, graph, playing]);
  return <>
    <div className="sw-field">
      <canvas ref={canvas} aria-hidden="true" hidden={graph} />
      {graph && <div className="sw-bars" aria-hidden="true">
        {totals.map((n,i) => <div key={i}>{labels[i]}
          <div><div style={{background:colors[i], width:(100*n/agents)+"%"}} /></div>
        </div>)}
      </div>}
      <div className="sw-view">
        {!graph && <button aria-label="Girar el enjambre" onClick={()=>turn(v=>v+Math.PI/4)}>↻ Girar</button>}
        {view==="3d" && <button onClick={()=>setBars(!bars)}>{bars?"Ver 3D":"Ver barras"}</button>}
        {view==="bars" && <small>Vista sin 3D</small>}
      </div>
    </div>
    <dl className="sw-stats" aria-label="Señal de los participantes">
      {totals.map((n,i)=><div key={i} style={{color:colors[i]}}><dt>{labels[i]}</dt><dd>{count(n)}</dd></div>)}
    </dl>
  </>;
}

function Comparison({a,b,step}:{a:Clip; b:Clip|null; step:number}) {
  const series = b ? [a,b] : [a];
  const bound = Math.max(...series.flatMap(c=>c.frames.map(f=>Math.abs(f.value-100))),1);
  return <div className="sw-prices">
    <p>Índice ficticio · Inicio en 100</p>
    <svg viewBox="0 0 320 88" aria-hidden="true">
      <path d="M0 44H320" stroke="#678480" strokeDasharray="3 5"/>
      {series.map((c,i)=>{
        const points = c.frames.map((f,t)=>[t*9.75+4,44-40*(f.value-100)/bound]);
        return <g key={c.label} color={i?"#ffd67a":"#8aebd4"}>
          <polyline fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={i?"5 3":undefined}
            points={points.slice(0,step+1).map(p=>p.join(",")).join(" ")} />
          <circle fill="currentColor" cx={points[step][0]} cy={points[step][1]} r={i?2.5:4}/>
        </g>;
      })}
    </svg>
    <div>{series.map((c,i)=><span key={c.label} style={{color:i?"#ffd67a":"#8aebd4"}}>
      <span aria-hidden="true">{i?"┄":"━"} </span>{c.label} <strong>{fmt(c.frames[step].value)}</strong>
    </span>)}</div>
  </div>;
}

function Reading({a, b, step, finish, heading}: {a: Clip; b: Clip; step: number; finish: () => void; heading: React.RefObject<HTMLHeadingElement | null>}) {
  const [choice, choose] = useState<number | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (choice !== null) feedback.current?.scrollIntoView({block:"nearest"});
  }, [choice]);
  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block: step === last ? "start" : "center"});
  }, [step, heading]);
  const first = a.frames[3].value;
  const end = a.frames[last].value;
  const above = end > b.frames[last].value;
  const options = [
    "Esto demuestra cómo se movió el mercado ese día.",
    `En la simulación, ${a.label} terminó por encima de ${b.label}.`,
    `En la simulación, ${a.label} terminó por debajo de ${b.label}.`,
  ];
  return <div className="sw-reading">
    <h3 ref={heading} tabIndex={-1}>{step === 3 ? "1 · La primera reacción" : "2 · ¿Qué contarías en el grupo?"}</h3>
    {step === 3 ? <>
      <p>La línea continua muestra {a.label}. Pasó de 100 a {fmt(first)}, una {first > 100 ? "subida" : "caída"} de {fmt(Math.abs(first-100))} %. La punteada muestra {b.label} en el mismo paso. ¿Cuál acabará más arriba?</p>
      <button onClick={finish}>Ver el paso {last}</button>
    </> : <>
      <p>{a.label} pasó de {fmt(first)} en el paso 3 a {fmt(end)} al final. ¿Qué frase puedes defender con los dos valores finales?</p>
      <div role="group" aria-label="Tu conclusión">
        {options.map((text, i) => <button key={text} aria-pressed={choice === i} onClick={()=>choose(i)}>{text}</button>)}
      </div>
      <div ref={feedback} aria-live="polite">
        {choice !== null && <p>{choice === 0
          ? "Revisa la fuente. Confirma el hecho histórico, pero las dos líneas las genera el simulador. Prueba otra frase."
          : choice === (above ? 1 : 2)
            ? `Correcto. ${fmt(end)} es ${above ? "mayor" : "menor"} que ${fmt(b.frames[last].value)}. Ambos quedaron por debajo de 100. Esto solo describe este ejercicio.`
            : `Mira el paso ${last}. Compara ${fmt(end)} con ${fmt(b.frames[last].value)} y vuelve a intentarlo.`}</p>}
      </div>
    </>}
  </div>;
}

export function Market() {
  const [active, setActive] = useState(0);
  const [reference, setReference] = useState(1);
  const [custom, setCustom] = useState<Clip|null>(null);
  const [step, setStep] = useState(0);
  const [guided, guide] = useState(false);
  const context = history[active];
  const guideTitle = useRef<HTMLHeadingElement>(null);
  const [play, setPlay] = useState(false);
  const [error, setError] = useState(false);
  const [writing, setWriting] = useState(false);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (custom) resultTitle.current?.focus();
  }, [custom]);
  const current = custom ?? clips[active];
  const other = custom ? null : clips[reference];
  const frame = current.frames[step];
  useEffect(()=>{
    if (!play) return;
    if (step===last) {
      setPlay(false);
      return;
    }
    const id = window.setTimeout(()=>setStep(step+1), stepMs);
    return ()=>window.clearTimeout(id);
  }, [play,step]);
  function seek(n:number, withGuide=false) { setPlay(false); setStep(n); guide(withGuide); }
  return <section className="sw-lab" aria-label="Simulación de mercado">
    <p>¿Una noticia basta para saber qué pasará en el mercado?</p>
    <p>Elige un caso. Pulsa «Reproducir» para ver cómo reaccionan 10.150 participantes simulados o avanza con la guía.</p>
    <div className="sw-tabs" role="group" aria-label="Titular ficticio">
      {clips.map((c,i)=><button key={c.label} aria-pressed={!custom && active===i}
        onClick={()=>{
          if (reference===i) setReference(active);
          setActive(i); setCustom(null); setWriting(false); seek(0);
        }}>{c.label}</button>)}
    </div>
    {!custom && <div className="sw-history">
      <strong>Hecho real · {context.date}</strong>
      <p>{context.fact}</p>
      <a href={context.url} rel="noopener noreferrer" target="_blank">{context.source} ↗</a>
      <p>El titular y las curvas de abajo son ficticios. No reproducen ese día ni predicen precios.</p>
      <button className="primary" onClick={()=>{
        if (guided && step === 3) {
          guideTitle.current?.focus({preventScroll:true});
          guideTitle.current?.scrollIntoView({block:"center"});
        } else seek(3, true);
      }}>Guiarme con este caso</button>
    </div>}
    <details open={writing} onToggle={e=>setWriting(e.currentTarget.open)}>
      <summary>Escribir otro titular</summary>
      <form onSubmit={e=>{
        e.preventDefault();
        const clip = localScenario(String(new FormData(e.currentTarget).get("headline")));
        setError(!clip);
        if (clip) { setCustom(clip); setWriting(false); seek(0); }
      }}>
        <label>Tu titular ficticio
          <input name="headline" maxLength={160} autoComplete="off" placeholder="Ej. Una empresa anuncia ganancias" onChange={()=>setError(false)} />
        </label>
        <p>Solo en este dispositivo. Se cuentan palabras, sin interpretar negaciones ni contexto. Evita datos personales.</p>
        {error && <p role="alert">Falta una señal clara. Prueba con «ganancias» o «pánico» por separado.</p>}
        <button className="primary">Simular titular</button>
      </form>
    </details>
    <div className="sw-stage">
      <span>{custom?"Aproximación local · Palabras clave":"Titular ficticio · Simulación"}</span>
      <h2 ref={resultTitle} tabIndex={-1} aria-live="polite">{current.headline}</h2>
      <p>Cada punto es un participante. El color muestra su reacción.</p>
      <Field frame={frame} step={step} playing={play}/>
      <div className="sw-control">
        <button onClick={()=>{
          if (step===last) setStep(0);
          guide(false); setPlay(!play);
        }}>{play?"Pausar":step===last?"Repetir":step?"Continuar":"Reproducir"}</button>
        <span>Paso {step} de {last}</span>
      </div>
      <input type="range" min={0} max={last} value={step} aria-label="Paso de la simulación"
        aria-valuetext={step+" de "+last+", índice "+fmt(frame.value)} onChange={e=>seek(Number(e.target.value))} />
      <Comparison a={current} b={other} step={step} />
      {other && <>
        {guided && <Reading key={step} heading={guideTitle} a={current} b={other} step={step} finish={()=>seek(last,true)} />}
        <label>Comparar con
          <select value={reference} onChange={e=>{ guide(false); setReference(Number(e.target.value)); }}>
            {clips.map((c,i)=>i!==active && <option key={c.label} value={i}>{c.label}</option>)}
          </select>
        </label>
        <p>{other.headline}</p>
      </>}
      <div aria-live="polite" className="sw-reader">{!play && "Paso "+step+". "+count(frame.up)+" señales positivas, "+count(frame.down)+" negativas y "+count(agents-frame.down-frame.up)+" neutras. Índice "+fmt(frame.value)+(other?". "+other.label+" "+fmt(other.frames[step].value):"")}</div>
    </div>
    <details>
      <summary>Cómo leer la simulación</summary>
      <p>El índice resume el movimiento de este mercado simulado. Parte de 100. Si llega a 95, ha bajado 5 %. Los pasos indican el orden de los cambios, no días reales.</p>
      <p>Cada punto representa a un participante. Los halos dorados destacan a los 1.150 líderes de opinión. La señal representa la reacción de cada líder. Para los demás combina la influencia social y el eco de su última operación en el modelo. Los conteos muestran reacciones, no órdenes. Una señal neutra indica poca o ninguna inclinación.</p>
      <p>Los tres titulares propuestos reproducen cálculos guardados del motor de El Enjambre con las mismas condiciones iniciales. El titular llega en el paso 1. La nube muestra el primer caso y las líneas comparan los índices en el mismo paso. La línea horizontal marca el inicio en 100.</p>
      <p>Con tu propio titular, una regla local aproxima cómo se difunde la reacción. El índice refleja ese ánimo sin simular órdenes, por eso se muestra aparte. No hay IA en vivo, cotizaciones reales ni pronósticos.</p>
    </details>
    <details>
      <summary>¿Cómo se conecta con acciones, ETF y bonos?</summary>
      <p>Las líneas comparan mercados inventados. Para entender una cartera hace falta revisar sus posiciones. Imagina este caso independiente de US$100.</p>
      <ol>
        <li>Hay US$20 en acciones de Apple. Si caen 10 %, esa parte pierde US$2.</li>
        <li>Hay US$50 en el ETF VTI, un fondo de acciones que incluía Apple el 31 de octubre de 2026. Si el fondo completo baja 4 %, resta US$2. Ese cambio ya incluye la parte de Apple dentro del fondo.</li>
        <li>Los US$30 restantes están en un bono del Tesoro de EE. UU. Si su precio sube 5 %, suma US$1,50.</li>
      </ol>
      <p>Quedan US$97,50 en esta simulación. Ni un titular ni el color de la nube te dicen cuánto vale cada instrumento. En el Radar puedes comprobar sus fuentes y modificar el reparto.</p>
      <a href="#radar-carteras">Explorar los instrumentos en el Radar</a>
    </details>
    <p className="sw-task">{custom
      ? "Prueba con un titular de sentido opuesto. ¿Qué dato te falta para comprobar la noticia?"
      : "Selecciona «Recorte» y observa el índice en los pasos 3 y 32. ¿Se mantiene la primera reacción?"}</p>
    {!custom && <details>
      <summary>Comprobar mi lectura</summary>
      <p>El índice del recorte pasa de 100 a {fmt(clips[1].frames[3].value)} y termina en {fmt(clips[1].frames[last].value)}. La primera subida no se sostuvo. La misma noticia puede provocar reacciones distintas a medida que pasa el tiempo.</p>
    </details>}
  </section>;
}
