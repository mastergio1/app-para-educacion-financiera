/**
 * Moneda del país en los módulos escritos con bolívares de ejemplo (los 16 en
 * revisión y las preguntas de las lecciones de la beta).
 *
 * Los textos usan una sola forma para los importes locales: «Bs 1.234» o «Bs 10,33»,
 * con la tasa base de Bs 50 por US$. Para otro país, cada importe se multiplica por
 * k = tasa del país ÷ 50 y se escribe con su símbolo; los importes en US$ no
 * cambian, así que las cuentas del caso siguen cuadrando. Dentro de una operación,
 * una tasa sin símbolo se escribe {tasa:50} («Bs 1.000 ÷ {tasa:50} = US$20»).
 * Con Venezuela (o con Internacional, que en los módulos usa bolívares) el texto
 * sale idéntico, salvo las plantillas {tasa:N}, que quedan como el número.
 */
import { moduleMoney } from "../localMoney.ts";
import type { ModuleMoney } from "../localMoney.ts";
import { gameKey, parseGame } from "../game/engine.ts";
import { packById } from "../game/locale.ts";
import type { CourseUnit, Lesson, Numeric, Question, StudyCase } from "./model.ts";

const bsAmount = /(−|-)?Bs (\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?![\d.,]*\d)/g;
const rateTemplate = /\{tasa:(\d+(?:,\d{1,2})?)\}/g;
/** «Bs» suelto (sin cifra detrás) y el nombre de la moneda. */
const bsWord = /\bBs\b(?! \d)/g;
const plural = /\bbolívares\b/g;
const singular = /\bbolívar\b/g;

function unitOf(m: ModuleMoney) {
  return m.decimals === 2 ? 100 : 1;
}

/** Céntimos de bolívar del caso → unidades menores locales, redondeando si no es exacto. */
function toMinor(bsCents: number, m: ModuleMoney) {
  return Math.round((bsCents / 100) * m.k * unitOf(m));
}

function isBase(m: ModuleMoney) {
  return m.k === 1 && m.pack.id === "ve";
}

export function localizeText(text: string, m: ModuleMoney): string {
  const withRates = text.replace(rateTemplate, (_, n: string) => {
    if (isBase(m)) return n;
    const bsCents = Math.round(Number(n.replace(",", ".")) * 100);
    return m.rateShort(toMinor(bsCents, m));
  });
  if (isBase(m)) return withRates;
  return withRates
    .replace(bsAmount, (_, sign: string | undefined, whole: string, cents: string | undefined) => {
      const bsCents = Number(whole.replace(/\./g, "")) * 100 + Number((cents ?? "").padEnd(2, "0"));
      return (sign ? "−" : "") + m.short(toMinor(bsCents, m));
    })
    .replace(bsWord, m.plural)
    .replace(plural, m.plural)
    .replace(singular, m.singular);
}

export function localizeQuestion(question: Question, m: ModuleMoney): Question {
  const t = (s: string) => localizeText(s, m);
  return {
    prompt: t(question.prompt),
    correct: question.correct.map(t),
    alternatives: question.alternatives.map(t),
    hint: t(question.hint),
    followUps: question.followUps
      ? Object.fromEntries(Object.entries(question.followUps).map(([k, v]) => [t(k), t(v)]))
      : undefined,
  };
}

/** Una respuesta numérica pedida «en Bs» pasa a la moneda local y se lee como tal. */
export function localizeNumeric(numeric: Numeric, m: ModuleMoney): Numeric {
  const local = /\bBs\b/.test(numeric.label);
  const unit = unitOf(m);
  return {
    label: localizeText(numeric.label, m),
    hint: localizeText(numeric.hint, m),
    answer: local ? Math.round(numeric.answer * m.k * unit) / unit : numeric.answer,
    local,
  };
}

function localizeLesson(lesson: Lesson, m: ModuleMoney): Lesson {
  return {
    title: localizeText(lesson.title, m),
    scene: localizeText(lesson.scene, m),
    check: localizeQuestion(lesson.check, m),
    explanation: localizeText(lesson.explanation, m),
  };
}

function localizeCase(item: StudyCase, m: ModuleMoney): StudyCase {
  return {
    title: localizeText(item.title, m),
    brief: localizeText(item.brief, m),
    decision: localizeQuestion(item.decision, m),
    reason: localizeQuestion(item.reason, m),
    change: localizeQuestion(item.change, m),
    solution: localizeText(item.solution, m),
    numeric: item.numeric && localizeNumeric(item.numeric, m),
  };
}

export function localizeCourse(unit: CourseUnit, m: ModuleMoney): CourseUnit {
  return {
    id: unit.id,
    objective: localizeText(unit.objective, m),
    lessons: unit.lessons.map((l) => localizeLesson(l, m)) as CourseUnit["lessons"],
    cases: unit.cases.map((c) => localizeCase(c, m)) as CourseUnit["cases"],
  };
}

/** Moneda de los módulos según el país elegido en el juego (Internacional usa bolívares). */
export function storedMoney(): ModuleMoney {
  try {
    return moduleMoney(packById(parseGame(localStorage.getItem(gameKey)).country));
  } catch {
    return moduleMoney();
  }
}
