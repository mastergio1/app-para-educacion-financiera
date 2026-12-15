export interface Question {
  followUps?: Record<string, string>;
  prompt: string;
  correct: string[];
  alternatives: string[];
  hint: string;
}
export interface Lesson {
  title: string;
  scene: string;
  check: Question;
  explanation: string;
}
export interface Numeric {
  label: string;
  answer: number;
  hint: string;
  /** La cifra se pide en la moneda local del país: se lee con sus separadores y decimales. */
  local?: boolean;
}
export interface StudyCase {
  title: string;
  brief: string;
  decision: Question;
  reason: Question;
  change: Question;
  numeric?: Numeric;
  solution: string;
}
export interface CourseUnit {
  id: string;
  objective: string;
  lessons: [Lesson, Lesson, Lesson];
  cases: [StudyCase, StudyCase];
}
export function q(
  prompt: string,
  correct: string | string[],
  alternatives: string[],
  hint: string,
  followUps?: Record<string, string>,
): Question {
  return {
    prompt,
    correct: typeof correct === "string" ? [correct] : correct,
    alternatives,
    hint,
    followUps,
  };
}
export function l(
  title: string,
  scene: string,
  check: Question,
  explanation: string,
): Lesson {
  return { title, scene, check, explanation };
}
export function amount(label: string, answer: number, hint: string): Numeric {
  return { label, answer, hint };
}
export function options(question: Question) {
  const choices = [...question.correct, ...question.alternatives];
  let seed = 17;
  for (const char of question.prompt + choices.join("|"))
    seed = (Math.imul(31, seed) + char.charCodeAt(0)) >>> 0;
  for (let i = choices.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}
export interface Response {
  decision: string;
  reason: string;
  change: string;
  number: number | null;
}
export function gradeCase(item: StudyCase, response: Response) {
  const decision = item.decision.correct.includes(response.decision);
  const reason = item.reason.correct.includes(response.reason);
  const change = item.change.correct.includes(response.change);
  const number =
    !item.numeric ||
    (Number.isFinite(response.number) &&
      response.number === item.numeric.answer);
  return {
    decision,
    reason,
    change,
    number,
    passed: decision && reason && change && number,
  };
}

export function exercise(
  title: string,
  brief: string,
  decision: Question,
  reason: Question,
  change: Question,
  solution: string,
  numeric?: Numeric,
): StudyCase {
  return { title, brief, decision, reason, change, solution, numeric };
}
