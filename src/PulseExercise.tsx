import { useState } from "react";
import type { PulseIssue } from "./pulsePolicy";

export function PulseExercise({ exercise, hint }: { exercise: PulseIssue["exercise"]; hint: string }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <section className="pulse-exercise" aria-label="Ejercicio de lectura">
      <h3>Pon a prueba tu lectura</h3>
      <p>{exercise.prompt}</p>
      <div className="pulse-answers">
        {exercise.options.map((answer, i) => (
          <button
            key={answer}
            type="button"
            aria-pressed={chosen === i}
            onClick={() => setChosen(i)}
          >
            {answer}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div role="status" className="pulse-feedback">
          <strong>
            {chosen === exercise.answer
              ? "Lectura correcta"
              : hint}
          </strong>
          <p>{exercise.explanation}</p>
        </div>
      )}
    </section>
  );
}
