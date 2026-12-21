import { useState } from "react";
import { reviewMode } from "./Curriculum";
import { q, options } from "./model";
import type { Question } from "./model";

export const evidenceChecks = {
  balances: q(
    "¿Cómo evitaste duplicar dinero al reconstruir el cierre?",
    "Anoté ambos lados de cada transferencia propia y convertí el subtotal con la tasa del caso.",
    [
      "Sumé el retiro como ingreso nuevo además del saldo bancario anterior.",
      "Desconté el mismo pago de todas las cuentas.",
    ],
    "Rastrea qué cuenta entrega el dinero y cuál lo recibe.",
  ),
  payments: q(
    "¿Qué criterio sostiene el orden de pagos?",
    "Reservé los necesarios que vencen en el período y conté solo dinero disponible.",
    [
      "Distribuí también los ingresos prometidos.",
      "Puse primero los gastos opcionales más baratos.",
    ],
    "Revisa necesidad, vencimiento y cobro efectivo.",
  ),
  savings: q(
    "¿Qué datos permiten defender ese plazo?",
    "Lo que aún falta, las semanas restantes y el margen tras gastos necesarios.",
    [
      "El precio completo sin descontar lo ya ahorrado.",
      "Solo el primer aporte previsto.",
    ],
    "Compara el aporte que exige la fecha con lo que realmente se puede separar.",
  ),
  reserve: q(
    "¿Qué datos sostienen tu decisión sobre el pago?",
    "El precio vigente y el saldo utilizable antes del vencimiento.",
    [
      "Toda la reserva aunque parte siga bloqueada.",
      "Solo el precio de la última reparación.",
    ],
    "Cruza fecha del gasto y fecha de acceso.",
  ),
  fees: q(
    "¿Qué operación justifica tu resultado?",
    "Descontar la comisión de la ganancia bruta del período.",
    [
      "Restar el porcentaje directamente a los dólares.",
      "Confundir el saldo final con la ganancia.",
    ],
    "Calcula primero el rendimiento bruto en dólares.",
  ),
};
export const otherReadings = [
  {
    voice:
      "Una encargada dice que despachar más sacos por sí solo no demuestra mayor ganancia.",
    check: q(
      "¿Qué lectura tiene mejor respaldo para hablar de ganancias?",
      "La de la encargada: los despachos no informan precios ni costos.",
      [
        "La de la vocera: más sacos siempre dejan más ganancia.",
        "Ambas prueban una ganancia idéntica.",
      ],
      "Mira qué mide el libro de despachos.",
    ),
  },
  {
    voice:
      "Una operaria dice que el medidor no basta para atribuir a los hornos toda la variación del consumo.",
    check: q(
      "¿Qué comparación es más defendible?",
      "La cautela de la operaria: faltan producción comparable y otros consumos.",
      [
        "Los dos medidores demuestran por sí solos la causa.",
        "El consumo determina cuántos panes se vendieron.",
      ],
      "Confirmar un conteo no determina su causa.",
    ),
  },
  {
    voice:
      "El encargado de caja dice que recibir más pedidos no demuestra cuánto se cobró ese mes.",
    check: q(
      "¿Qué lectura respeta los registros disponibles?",
      "La del encargado: la agenda registra pedidos y la plataforma visitas, pero faltan cobros.",
      [
        "La dueña puede contar cada visita como dinero recibido.",
        "Los dos documentos prueban los cobros por duplicado.",
      ],
      "Distingue pedido, visita y pago recibido.",
    ),
  },
];
export function useCaseEvidence(
  check: Question,
  variant: number,
  assessed: boolean,
) {
  const [answer, setAnswer] = useState<{
    variant: number;
    value: string;
  } | null>(null);
  const value = answer?.variant === variant ? answer.value : "";
  const enabled = reviewMode && assessed;
  const correct = !enabled || check.correct.includes(value);
  return {
    correct,
    missing: enabled && !value,
    reset: () => setAnswer(null),
    field: enabled && (
      <div className="case-questions">
        <fieldset>
          <legend>{check.prompt}</legend>
          {options(check).map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name="case-evidence"
                value={choice}
                checked={value === choice}
                onChange={() => setAnswer({ variant, value: choice })}
              />
              {choice}
            </label>
          ))}
        </fieldset>
      </div>
    ),
    feedback: enabled && (
      <p>
        <strong>Fundamento · {correct ? "correcto" : "por revisar"}</strong>
        {!correct && " · " + check.hint}
      </p>
    ),
  };
}
