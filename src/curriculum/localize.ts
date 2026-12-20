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
import { deviceCountry } from "../game/firstRun.ts";
import { moduleMoney, unscaled } from "../localMoney.ts";
import { formatNumber } from "../game/locale.ts";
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

function isBase(m: ModuleMoney) {
  return m.k === 1 && m.pack.id === "ve";
}

/** «US$1.250,50» del texto base, con los separadores del país. */
const usdAmount = /US\$(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?![\d.,]*\d)/g;
/** Un decimal suelto con coma («1,20 × 1,10», «2,5 %»), fuera de importes y plantillas. */
const bareDecimal = /(?<![\d.,:$]|Bs )(\d+),(\d{1,2})(?![\d.,]*\d)/g;

function dotDecimals(text: string, m: ModuleMoney): string {
  if (m.pack.thousands !== ",") return text;
  return text
    .replace(usdAmount, (_, whole: string, cents: string | undefined) => {
      const units = Number(whole.replace(/\./g, ""));
      const value = cents ? units + Number(cents.padEnd(2, "0")) / 100 : units;
      return "US$" + formatNumber(value, cents ? 2 : 0, ",", m.pack.groupFrom);
    })
    .replace(bareDecimal, "$1.$2");
}

/**
 * Los importes locales deben quedar exactos en la moneda del país: m.minor lanza
 * un error si un importe del texto no se puede escribir sin redondear.
 */
export function localizeText(text: string, m: ModuleMoney): string {
  const withRates = text.replace(rateTemplate, (_, n: string) => {
    if (isBase(m)) return n;
    const bsCents = Math.round(Number(n.replace(",", ".")) * 100);
    return m.rateShort(m.minor(bsCents));
  });
  if (isBase(m)) return withRates;
  // El nombre largo de la moneda va una vez; si se repite, el corto («pesos»).
  let named = 0;
  const name = () => (named++ === 0 ? m.plural : m.shortName);
  return dotDecimals(withRates, m)
    .replace(bsAmount, (_, sign: string | undefined, whole: string, cents: string | undefined) => {
      const bsCents = Number(whole.replace(/\./g, "")) * 100 + Number((cents ?? "").padEnd(2, "0"));
      return (sign ? "−" : "") + m.short(m.minor(bsCents));
    })
    .replace(bsWord, name)
    .replace(plural, name)
    .replace(singular, m.singular);
}

/** ¿El texto convierte a dólares? Si no, sus importes locales no se achican. */
function mentionsUsd(texts: string[]) {
  return texts.some((t) => t.includes("US$") || t.includes("{tasa:"));
}

/**
 * Moneda para un bloque de texto (lección, caso o pregunta): si el bloque no
 * menciona dólares, los importes no bajan de la escala de Venezuela, para que
 * en España o Perú no aparezcan acciones de 0,18 € o billetes de 4 €.
 */
export function moneyFor(texts: string[], m: ModuleMoney): ModuleMoney {
  return mentionsUsd(texts) ? m : unscaled(m);
}

function questionTexts(q: Question) {
  return [q.prompt, ...q.correct, ...q.alternatives, q.hint, ...Object.entries(q.followUps ?? {}).flat()];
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

/** Pregunta suelta (profundizar, lecciones de la beta): elige su escala por sí sola. */
export function localizeStandalone(question: Question, m: ModuleMoney): Question {
  return localizeQuestion(question, moneyFor(questionTexts(question), m));
}

/** Una respuesta numérica pedida «en Bs» pasa a la moneda local y se lee como tal. */
export function localizeNumeric(numeric: Numeric, m: ModuleMoney): Numeric {
  const local = /\bBs\b/.test(numeric.label);
  const unit = unitOf(m);
  return {
    label: localizeText(numeric.label, m),
    hint: localizeText(numeric.hint, m),
    answer: local ? m.minor(Math.round(numeric.answer * 100)) / unit : numeric.answer,
    local,
  };
}

function visualTexts(lesson: Lesson) {
  return [
    ...(lesson.visual ? [lesson.visual.caption, ...lesson.visual.columns, ...lesson.visual.rows.flatMap((r) => [...r.cells, ...(r.fill ? [r.fill.answer, r.fill.hint] : [])])] : []),
    ...(lesson.takeaway ? [lesson.takeaway.figure, lesson.takeaway.text] : []),
    ...(lesson.takeaway?.versus ? [lesson.takeaway.versus.figure, lesson.takeaway.versus.text] : []),
  ];
}

function localizeLesson(lesson: Lesson, base: ModuleMoney): Lesson {
  const m = moneyFor(
    [lesson.scene, lesson.explanation, ...questionTexts(lesson.check), ...visualTexts(lesson)],
    base,
  );
  const t = (s: string) => localizeText(s, m);
  return {
    ...(lesson.visual && {
      visual: {
        caption: t(lesson.visual.caption),
        columns: lesson.visual.columns.map(t),
        rows: lesson.visual.rows.map((r) => ({
          ...r,
          cells: r.cells.map(t),
          ...(r.fill && { fill: { answer: t(r.fill.answer), hint: t(r.fill.hint) } }),
        })),
      },
    }),
    ...(lesson.takeaway && {
      takeaway: {
        figure: t(lesson.takeaway.figure),
        text: t(lesson.takeaway.text),
        ...(lesson.takeaway.versus && {
          versus: { figure: t(lesson.takeaway.versus.figure), text: t(lesson.takeaway.versus.text) },
        }),
      },
    }),
    title: localizeText(lesson.title, m),
    scene: localizeText(lesson.scene, m),
    check: localizeQuestion(lesson.check, m),
    explanation: localizeText(lesson.explanation, m),
  };
}

function localizeCase(item: StudyCase, base: ModuleMoney): StudyCase {
  const m = moneyFor(
    [
      item.brief,
      item.solution,
      ...[item.decision, item.reason, item.change].flatMap(questionTexts),
      ...(item.numeric ? [item.numeric.label, item.numeric.hint] : []),
    ],
    base,
  );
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
    objective: localizeText(unit.objective, moneyFor([unit.objective], m)),
    lessons: unit.lessons.map((l) => localizeLesson(l, m)) as CourseUnit["lessons"],
    cases: unit.cases.map((c) => localizeCase(c, m)) as CourseUnit["cases"],
  };
}

/** Moneda de los módulos según el país elegido en el juego (Internacional usa bolívares). */
export function storedMoney(): ModuleMoney {
  try {
    return moduleMoney(packById(storedCountry()));
  } catch {
    return moduleMoney();
  }
}

/** País elegido en el juego («neutro» si no hay ninguno). */
export function storedCountry(): string {
  try {
    const raw = localStorage.getItem(gameKey);
    return raw === null && import.meta.env?.MODE === "candidato" ? deviceCountry() : parseGame(raw).country;
  } catch {
    return "neutro";
  }
}
