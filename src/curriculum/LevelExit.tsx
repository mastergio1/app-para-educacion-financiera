import { useState } from "react";

type Pair = [string, string];
type Exit = { prompt: string; decision: Pair; evidence: Pair; change: Pair; solution: string };

// La primera opción de cada par es la clave. El orden visible alterna por criterio.
const cases: Exit[] = [
  {
    prompt: "Tienes US$19. Reservaste US$12 para medicinas y esperas US$6 que aún no llegan. ¿Puedes pagar hoy una recarga de US$9?",
    decision: ["Esperar el abono", "Pagar ahora"],
    evidence: ["Quedan US$7 libres", "Hay US$13 libres contando lo prometido"],
    change: ["El banco confirma los US$6", "El remitente promete pagar pronto"],
    solution: "19 − 12 = 7. Solo cuando se acrediten los 6 tendrás 13 libres.",
  },
  {
    prompt: "Para una meta de US$90 tienes US$30. Este mes, tras una reparación, solo podrás aportar US$10. Después podrás aportar US$25 al mes. ¿En cuánto tiempo llegas?",
    decision: ["Tres meses contando este", "Dos meses contando este"],
    evidence: ["Faltan US$50 después del primer aporte", "Bastará un aporte más de US$25"],
    change: ["El aporte futuro baja a US$15", "Cambias el nombre de la meta"],
    solution: "30 + 10 + 25 + 25 = 90. Con aportes de 15 necesitarás cuatro meses adicionales.",
  },
  {
    prompt: "Dos planes entregan US$80 hoy. A exige tres pagos de US$29. B exige cuatro de US$21 y un cargo final de US$6. Puedes pagar cualquiera. ¿Cuál cuesta menos en total?",
    decision: ["Plan A", "Plan B"],
    evidence: ["A suma US$87 y B US$90", "La cuota de B es menor"],
    change: ["B elimina el cargo final", "B cambia el nombre del cargo"],
    solution: "3 × 29 = 87. Con el cargo, B cuesta 84 + 6 = 90. Sin él, B cuesta 84.",
  },
  {
    prompt: "Necesitas la matrícula en cinco días. Un fondo diversificado liquida en diez días y su precio varía. Una cuenta sin cargos permite retirar hoy el importe completo. ¿Dónde dejarías la matrícula?",
    decision: ["En la cuenta", "En el fondo"],
    evidence: ["El fondo tarda más que el plazo disponible", "Diversificar garantiza el capital"],
    change: ["Ya cubriste la matrícula con otra fuente", "El fondo tuvo un buen mes"],
    solution: "Diez días exceden los cinco disponibles. Si la matrícula ya está cubierta, puedes reconsiderar el plazo y el riesgo.",
  },
  {
    prompt: "Caso ficticio del 18 de diciembre de 2026. Tres cuentas repiten que una empresa duplicó sus ventas. Todas citan el mismo anuncio sin cifras. ¿Presentas el crecimiento como confirmado?",
    decision: ["Dejarlo pendiente de verificación", "Presentarlo como hecho"],
    evidence: ["Las tres publicaciones comparten una sola fuente", "Tres publicaciones son tres mediciones"],
    change: ["Un informe verificable muestra ventas de 40 y 80 en períodos comparables", "Una cuarta cuenta comparte el anuncio"],
    solution: "Repetir una fuente no la confirma. Comparar 80 con 40 permite comprobar el doble de ventas, sin inferir ganancias.",
  },
];

export function LevelExit({ level }: { level: number }) {
  const item = cases[level - 1];
  const [answers, setAnswers] = useState(["", "", ""]);
  const [checked, setChecked] = useState(false);
  const labels = ["Mi decisión", "Qué dato la sostiene", "Qué me haría revisarla"];
  const missed = labels.filter((_, i) => answers[i] !== "0");
  return (
    <details className="level-exit">
      <summary>Cierre del nivel {level}</summary>
      <p>{item.prompt}</p>
      <form onSubmit={event => { event.preventDefault(); setChecked(true); }}>
        {[item.decision, item.evidence, item.change].map((pair, i) => (
          <fieldset key={i}>
            <legend>{labels[i]}</legend>
            {((level + i) % 2 ? [1, 0] : [0, 1]).map(index => (
              <label key={index}>
                <input type="radio" required name={String(i)} checked={answers[i] === String(index)}
                  onChange={() => {
                    setChecked(false);
                    setAnswers(answers.map((a, j) => i === j ? String(index) : a));
                  }} />
                {pair[index]}
              </label>
            ))}
          </fieldset>
        ))}
        <button className="primary">Comprobar cierre</button>
        {checked && <p role="status">{missed.length ? "Revisa «" + missed.join("», «") + "»." : "Tres criterios correctos."} {item.solution}</p>}
        <p className="small">Esta práctica no modifica tus logros de módulo.</p>
      </form>
    </details>
  );
}
