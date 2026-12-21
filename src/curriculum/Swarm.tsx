import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { reviewMode } from "./Curriculum";
// Cargar los registros solo al abrir el laboratorio. Si la descarga se
// interrumpe, los dos ejercicios y los enlaces siguen disponibles.
function Simulation() {
  const [module, setModule] = useState<typeof import("./swarm/Market") | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import("./swarm/Market").then(
      m => { if (active) setModule(m); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, []);
  if (module) return <module.Market />;
  return failed
    ? <p>Se interrumpió la descarga de la simulación. Puedes practicar abajo o <button className="textbtn" onClick={() => location.reload()}>volver a cargar</button>.</p>
    : <p>Abriendo las simulaciones…</p>;
}

const scenarios = [
  {
    key: "E01",
    title: "Seis reenvíos en el barrio",
    evidence:
      "Una taquilla anotó 80 pasajes en octubre y 100 en noviembre. Seis mensajes citan esa misma hoja.",
    voices: [
      "En el grupo ya lo dijeron seis veces. Yo lo compartiría.",
      "Contaría cuántas fuentes distintas hay detrás de los mensajes.",
      "Antes de hablar de toda la ciudad, comprobaría otras rutas.",
    ],
    update:
      "Un segundo registro de boletos de la misma ruta confirma 80 y 100 en esos meses.",
    before:
      "La taquilla registró 20 pasajes más en noviembre. Para saber si ocurrió lo mismo en otras rutas, necesitas sus registros.",
    after:
      "Dos registros coinciden en esta ruta. Todavía falta comprobar qué pasó en el resto de la ciudad.",
  },
  {
    key: "E02",
    title: "Una caída con el dinero apartado",
    evidence:
      "Imagina US$60 en acciones de Apple y US$40 en caja. Mañana debes pagar US$50. Solo para este ejercicio, supón que las acciones caen 30 % y que no puedes venderlas durante un mes. La caída y la restricción son ficticias.",
    voices: [
      "El grupo está tranquilo. Quizás la caída se revierta mañana.",
      "Calcularía la pérdida sobre los US$60 expuestos.",
      "Miraría cuántos de los US$50 se pueden pagar mañana.",
    ],
    update:
      "El pago se aplaza 45 días. Se mantienen el valor de hoy y la fecha de desbloqueo. El precio de venta futuro es incierto.",
    before:
      "Las acciones pierden US$18. Quedan US$82 en total, pero solo US$40 en caja. Faltan US$10 para mañana.",
    after:
      "La pérdida del ejercicio sigue siendo US$18. Ya podrías vender antes del nuevo pago. Falta conocer el precio de venta y cuándo recibirías el dinero.",
  },
];
export function Swarm({
  titleRef,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<number | null>(null);
  const [changed, change] = useState(false);
  const scene = scenarios[index];
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [titleRef]);
  return (
    <article className="course-work">
      <p className="eyebrow">Laboratorio · Reacciones simuladas</p>
      <h1 ref={titleRef} tabIndex={-1}>
        El Enjambre
      </h1>
      <Simulation />
      <h2>¿Qué datos respaldan cada opinión?</h2>
      <p>
        Elige un caso ficticio y compara tres opiniones. Luego cambia una condición para ver si la explicación sigue siendo válida.
      </p>
      <label>
        Escenario{" "}
        <select
          style={{maxWidth:"100%", minHeight:44, font:"inherit"}}
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value));
            setView(null);
            change(false);
          }}
        >
          {scenarios.map((s, i) => (
            <option key={s.key} value={i}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <p className="course-scene">{scene.evidence}</p>
      <h2>¿Qué opinión quieres comprobar?</h2>
      <div className="reason-choices">
        {scene.voices.map((v, i) => (
          <button
            key={v}
            aria-pressed={view === i}
            onClick={() => {
              setView(i);
              change(false);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {view !== null && (
        <section className="calculation" aria-label="Contraste">
          <h2>Compara la opinión con los datos</h2>
          <p>
            {
              (index === 0
                ? [
                    "Los reenvíos te dicen cuántas veces circuló el mensaje. ¿Cuántas personas comprobaron el dato?",
                    "Si todos citan la misma hoja, tienes una sola fuente.",
                    "Los datos de una sola ruta no bastan para hablar de toda la ciudad.",
                  ]
                : [
                    "El ánimo del grupo no determina el precio futuro.",
                    "Aplica la caída del 30 % solo a los US$60 en acciones.",
                    "Para el pago de mañana solo cuenta el dinero que puedes usar a tiempo.",
                  ])[view]
            }
          </p>
          <p>{scene.before}</p>
          <button
            className="textbtn"
            aria-expanded={changed}
            onClick={() => change(!changed)}
          >
            Cambiar una condición
          </button>
          {changed && (
            <div role="status">
              <p>{scene.update}</p>
              <p>{scene.after}</p>
            </div>
          )}
        </section>
      )}
      <div className="course-links">
        <a href="#aprende-noticias">Lectura de noticias</a>
        <a href="#radar-carteras">Radar de Carteras</a>
        {reviewMode && <a href="#curso/sesgos">Psicología del inversionista</a>}
      </div>
      <aside className="course-links">
        <h2>Simulaciones bancarias</h2>
        <a href="#laboratorio-bancario">Retiros y solvencia</a>
        <a href="#laboratorio-tasas">Tasas de interés</a>
        <a href="#laboratorio-devaluacion">Tipo de cambio</a>
      </aside>
    </article>
  );
}
