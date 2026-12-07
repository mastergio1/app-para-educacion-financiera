import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { reviewMode } from "./Curriculum";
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
      "Los seis mensajes comparten un origen. Puedes atribuir el dato a la taquilla y dejar abierta la comparación con otras rutas.",
    after:
      "Ahora hay un segundo registro de la misma ruta. La evidencia mejora para esa ruta. Sigue faltando información para extenderla a la ciudad.",
  },
  {
    key: "E02",
    title: "Una caída con el dinero apartado",
    evidence:
      "Una cartera ficticia tiene US$60 en Cacao y US$40 en caja. Cacao cae 30 %. Un pago de US$50 vence mañana y el título está bloqueado un mes.",
    voices: [
      "El grupo está tranquilo. Quizás la caída se revierta mañana.",
      "Calcularía la pérdida sobre los US$60 expuestos.",
      "Miraría cuántos de los US$50 se pueden pagar mañana.",
    ],
    update:
      "El pago se aplaza 45 días. Los precios y la fecha de desbloqueo no cambian.",
    before:
      "El choque resta US$18. Quedan US$82 en total, pero solo US$40 en caja. Faltan US$10 para mañana.",
    after:
      "La pérdida del choque sigue siendo US$18. El título se desbloquea antes del nuevo pago. Para saber cuánto se podrá pagar tras vender, falta conocer el precio efectivo de venta.",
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
      <p className="eyebrow">Laboratorio · Simulación ficticia</p>
      <h1 ref={titleRef} tabIndex={-1}>
        El Enjambre
      </h1>
      <p>
        Compara cómo razonan tres personas ante los mismos datos. Las voces y
        las variaciones están escritas de antemano.
      </p>
      <label>
        Escenario{" "}
        <select
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value));
            setView(null);
            change(false);
          }}
        >
          {scenarios.map((s, i) => (
            <option key={s.key} value={i}>
              {s.key} · {s.title}
            </option>
          ))}
        </select>
      </label>
      <p className="course-scene">{scene.evidence}</p>
      <h2>¿Qué postura pondrías a prueba?</h2>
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
          <h2>Contrasta la postura</h2>
          <p>
            {
              (index === 0
                ? [
                    "Contar reenvíos mide difusión.",
                    "Rastrear el origen permite contar comprobaciones.",
                    "Comparar rutas cambia la cobertura de la afirmación.",
                  ]
                : [
                    "El ánimo del grupo no determina el precio futuro.",
                    "La exposición permite estimar la pérdida del escenario.",
                    "La fecha del pago determina qué activos cuentan como disponibles.",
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
