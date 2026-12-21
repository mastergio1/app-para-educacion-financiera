import { useId, useState } from "react";
import { useDollarMoney } from "./dollarMoney";
import type { View } from "./RadarCharts";

type Prompt = {
  question: string;
  options: readonly [string, string];
  correct: 0 | 1;
  why: string;
};

/** Práctica sin puntuación. El dominio sigue dependiendo del reto completo. */
function Check({ question, options, correct, why }: Prompt) {
  const [answer, setAnswer] = useState<number>();
  const label = useId();
  return (
    <div className="rd-check" role="group" aria-labelledby={label}>
      <strong id={label}>{question}</strong>
      <div>
        {options.map((text, i) => (
          <button type="button" key={text} aria-pressed={answer === i} onClick={() => setAnswer(i)}>
            {text}
          </button>
        ))}
      </div>
      <div role="status">
        {answer !== undefined && <p><b>{answer === correct ? "Correcto." : "Revísalo."}</b> {why}</p>}
      </div>
    </div>
  );
}

const instruments = [
  ["Acción de Apple (AAPL)", "Representa una parte de la empresa. Si su precio baja, esa parte vale menos."],
  ["ETF de acciones de EE. UU. (VTI)", "Es un fondo que se negocia en bolsa. Reúne acciones de muchas empresas. Incluía Apple el 31 de octubre de 2026. Su composición cambia."],
  ["Bono del Tesoro de EE. UU. a 10 años", "Es un préstamo al gobierno estadounidense. A este plazo se llama Treasury Note. Paga intereses cada seis meses. Si se vende antes de vencer, su precio puede haber bajado."],
  ["Letra del Tesoro de EE. UU. a 3 meses", "Es deuda del mismo gobierno a corto plazo. Si cuesta 99 y devuelve 100 al vencer, la diferencia de 1 es el interés. Aquí usamos 13 semanas como aproximación a tres meses."],
] as const;

export function RadarGuide() {
  const money = useDollarMoney();
  return <section className="rd-start">
    <h2>1. Mira qué hay dentro</h2>
    <dl>{instruments.map(([title, note], i) => <div key={title}>
      <dt><span aria-hidden="true" className={"radar-dot asset-" + i} />{title}</dt>
      <dd>{note}</dd>
    </div>)}</dl>
    <details className="bank-details">
      <summary>Fuentes y fechas de los instrumentos</summary>
      <p>En el desglose de VTI del 31 de octubre de 2026, Apple pesaba un 6,90 %. Es un dato histórico de la composición del fondo. Las variaciones que ensayas aquí son inventadas.</p>
      <ul>
        <li><a href="https://advisors.vanguard.com/investments/products/vti/vanguard-total-stock-market-etf?source=autosugg" target="_blank" rel="noopener noreferrer">Vanguard · Composición de VTI por fecha ↗</a></li>
        <li><a href="https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm" target="_blank" rel="noopener noreferrer">Apple · Informe anual al 28 de septiembre de 2024 ↗</a></li>
        <li>Tesoro de EE. UU. · <a href="https://www.treasurydirect.gov/marketable-securities/treasury-notes/" target="_blank" rel="noopener noreferrer">Notas ↗</a> y <a href="https://www.treasurydirect.gov/marketable-securities/treasury-bills/" target="_blank" rel="noopener noreferrer">letras ↗</a>. Consulta del 20 de diciembre de 2026.</li>
      </ul>
    </details>
    <Check
      question="Si tienes Apple y VTI, ¿por cuántas vías te afecta Apple?"
      options={["Solo por la acción", "Por las dos"]}
      correct={1}
      why={`Hay solapamiento. De un total de ${money.short(10000)}, imagina ${money.short(2500)} en Apple y ${money.short(2500)} en VTI. Con el peso histórico de Apple en VTI del 31 de octubre de 2026, multiplica 25 % por 6,90 %. Obtienes otro 1,725 % de exposición. En total, 26,725 % de la cartera.`}
    />
  </section>;
}

export function TuitionCheck() {
  const money = useDollarMoney();
  return <Check
    question={`Ana necesita ${money.short(5000)} para su matrícula. Si su letra devuelve ${money.short(5550)} en tres meses y no puede venderla antes, ¿cuándo cubre el pago con ese dinero?`}
    options={["En dos semanas", "En cuatro meses"]}
    correct={1}
    why={`Ana puso ${money.short(5500)} en la letra. En dos semanas sigue pendiente. En cuatro meses ya habría cobrado ${money.short(5550)} si se cumple lo pactado. El saldo de la cartera y el dinero disponible hoy pueden ser diferentes.`}
  />;
}

const questions: Record<View, Prompt> = {
  Evolución: {
    question: "Si el índice pasa de 100 a 108, ¿cuánto ganó la cartera?",
    options: ["8 %", "108 %"], correct: 0,
    why: "El índice incluye el capital inicial. Resta 100 a 108 para ver el cambio desde el inicio.",
  },
  Caídas: {
    question: "El saldo sube de 100 a 120 y vuelve a 100. ¿Hubo una caída?",
    options: ["No, terminó en 100", "Sí, desde 120"], correct: 1,
    why: "Desde el máximo perdió 20 de 120, un 16,67 %. El cambio desde el inicio es cero.",
  },
  "Monte Carlo": {
    question: "¿El borde inferior de la franja es la peor pérdida posible?",
    options: ["Sí, es un límite", "No, puede ir peor"], correct: 1,
    why: "En cada jornada, aproximadamente 5 de cada 100 caminos simulados quedan por debajo del borde inferior.",
  },
  Correlación: {
    question: "Si dos activos suelen caer juntos, ¿basta tener ambos para evitar una pérdida?",
    options: ["No, ambos pueden caer", "Sí, son dos activos"], correct: 0,
    why: "Un movimiento parecido puede afectar dos posiciones a la vez. La correlación no indica cuánto caerá cada una.",
  },
  Frontera: {
    question: "¿Un punto más a la derecha indica más ganancia segura?",
    options: ["Sí, asegura más", "Indica más variación"], correct: 1,
    why: "Lee la volatilidad en el eje horizontal. La altura estima la media en esta simulación y puede cambiar al cambiar los datos.",
  },
  Riesgo: {
    question: "Para estimar cuánto se perdió en promedio en los peores días, ¿qué miras?",
    options: ["CVaR", "VaR"], correct: 0,
    why: "El VaR marca el umbral. El CVaR promedia las pérdidas que alcanzaron o superaron ese umbral.",
  },
};

export function ChartCheck({ view }: { view: View }) {
  return <Check key={view} {...questions[view]} />;
}
