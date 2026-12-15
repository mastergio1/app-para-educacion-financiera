import type { Question } from "./model.ts";

/**
 * Pistas que delatan la respuesta sin saber el tema: la correcta es claramente la más larga
 * (los distractores se escriben con prisa) o es la única con cifras. Se revisan en las pruebas.
 */
export type Tell = "la más larga" | "la única con cifras";

/** La correcta mide al menos esto más que el distractor más largo. */
export const longestRatio = 1.25;

const hasDigit = (text: string) => /\d/.test(text);

export function tells(correct: string[], alternatives: string[]): Tell[] {
  if (!alternatives.length) return [];
  const found = new Set<Tell>();
  const longestWrong = Math.max(...alternatives.map((a) => a.length));
  for (const answer of correct) {
    if (answer.length >= longestWrong * longestRatio && answer.length - longestWrong >= 12) found.add("la más larga");
    if (hasDigit(answer) && !alternatives.some(hasDigit)) found.add("la única con cifras");
  }
  return [...found];
}

export const questionTells = (question: Question) => tells(question.correct, question.alternatives);
