import { Fragment, useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { deepen } from "./deepen";
import { courses } from "./courses";
import { gradeCase, options } from "./model";
import type { Question, StudyCase, Lesson, Response, Visual } from "./model";
import { courseProgress } from "./catalog";
import { InvestorProfile } from "./InvestorProfile";
import { InvestorTest } from "./InvestorTest";
import { candidate, RelatedLabs, InvestorLink, allLessons } from "./Curriculum";
import type { CourseProps } from "./Curriculum";
import { parseCents } from "../fees";
import { localizeCourse, localizeStandalone, storedCountry, storedMoney } from "./localize";
import { cleanAmount } from "../localMoney";
import type { ModuleMoney } from "../localMoney";

/** Estado de cuenta o cronograma de la lección, legible en un teléfono. */
/** Lee la cifra tecleada como la espera la tabla: en dólares, o en la moneda del país. */
function sameAmount(raw: string, answer: string, money?: ModuleMoney) {
  const read = (text: string) =>
    answer.includes("US$") || !money ? parseCents(cleanAmount(text)) : money.parse(text);
  const value = read(raw);
  return value !== null && value === read(answer);
}

function LessonTable({ visual, money, revealed = false }: { visual: Visual; money?: ModuleMoney; revealed?: boolean }) {
  const id = useId();
  const fills = visual.rows.flatMap((r, i) => (r.fill ? [i] : []));
  const [typed, setTyped] = useState<Record<number, string>>({});
  const [done, setDone] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const noteId = `${id}-nota`;
  const shown = (i: number) => revealed || done.includes(i);
  const label = (i: number) => visual.rows[i].cells[0];
  // Como en Brilliant: se corrige lo que se escribió, una casilla a la vez, y la pista llega después de un intento.
  function check(e: FormEvent) {
    e.preventDefault();
    const typedIn = (i: number) => Boolean(typed[i]?.trim());
    const ok = fills.filter((i) => done.includes(i) || sameAmount(typed[i] ?? "", visual.rows[i].fill!.answer, money));
    const bad = fills.filter((i) => !ok.includes(i) && typedIn(i));
    const fresh = ok.filter((i) => !done.includes(i));
    setDone(ok);
    setWrong(bad);
    const focus = (i: number) => document.getElementById(`${id}-${i}`)?.focus();
    const next = fills.find((i) => !ok.includes(i));
    if (next === undefined) setNote("✓ ¡Tabla completa! Ahora responde la pregunta.");
    else if (bad.length) {
      setNote(`${label(bad[0])}: todavía no. ${visual.rows[bad[0]].fill!.hint}`);
      focus(bad[0]);
    } else if (fresh.length) {
      setNote(`✓ ${label(fresh[fresh.length - 1])}: correcto. Ahora completa «${label(next)}».`);
      focus(next);
    } else {
      setNote("Escribe una cifra en una casilla punteada y comprueba.");
      focus(next);
    }
  }
  const box = useRef<HTMLDivElement>(null);
  // Solo es una parada de foco si hay que desplazarla de lado para verla entera.
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [visual]);
  // Muchas columnas o celdas largas: versión compacta.
  const wide =
    visual.columns.length > 3 || (visual.columns.length > 2 && visual.rows.some((r) => r.cells.some((c) => c.length > 12)));
  const bars = visual.rows.some((r) => r.bar !== undefined);
  const table = (
    <div
      ref={box}
      className={"lesson-table" + (wide ? " is-wide" : "") + (scrolls ? " is-scrolling" : "")}
      role="region"
      aria-labelledby={id}
      tabIndex={scrolls ? 0 : undefined}
    >
      <table>
        <caption id={id}>{visual.caption}</caption>
        <thead>
          <tr>
            {visual.columns.map((c, i) => (
              <th key={i} scope="col">
                {c || <span className="sr-only">Concepto</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((row, i) => (
            <Fragment key={i}>
              <tr className={(row.tone ? "is-" + row.tone : "") + (bars ? " has-bar" : "") || undefined}>
                {row.cells.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {cell}
                    </th>
                  ) : row.fill && j === row.cells.length - 1 && !shown(i) ? (
                    <td key={j} className="fill-cell">
                      <input
                        id={`${id}-${i}`}
                        aria-invalid={wrong.includes(i) || undefined}
                        aria-describedby={wrong.includes(i) ? noteId : undefined}
                        inputMode="decimal"
                        autoComplete="off"
                        aria-label={`${row.cells[0]}, en ${row.fill.answer.includes("US$") ? "dólares" : money?.plural ?? "la moneda del caso"}`}
                        placeholder="?"
                        value={typed[i] ?? ""}
                        onChange={(e) => setTyped({ ...typed, [i]: e.target.value })}
                      />
                    </td>
                  ) : row.fill && j === row.cells.length - 1 && done.includes(i) ? (
                    <td key={j} className="fill-cell is-done">
                      {row.fill.answer} <span aria-hidden="true">✓</span>
                    </td>
                  ) : row.fill && j === row.cells.length - 1 ? (
                    <td key={j} className="fill-cell is-revealed">
                      {row.fill.answer} <small>(resuelto)</small>
                    </td>
                  ) : (
                    <td key={j}>{cell}</td>
                  ),
                )}
              </tr>
              {row.bar !== undefined && (
                <tr className={"bar-row" + (row.tone ? " is-" + row.tone : "")} aria-hidden="true">
                  <td colSpan={visual.columns.length}>
                    <span
                      className="lesson-bar"
                      style={{ width: Math.round(Math.max(0, Math.min(1, row.bar)) * 100) + "%" }}
                    />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
  if (!fills.length) return table;
  const complete = fills.every(shown);
  return (
    <form className="fill-table" onSubmit={check} noValidate>
      {!complete && (
        <p className="small">
          Toca las casillas punteadas y escribe la cifra, sin el símbolo. Si prefieres, sáltalo y responde abajo.
        </p>
      )}
      {table}
      {!complete && (
        <div className="pills">
          <button type="submit">Comprobar la tabla</button>
        </div>
      )}
      {/* Región viva sin rol «status»: la de la pregunta sigue siendo la única de la página. */}
      <p id={noteId} aria-live="polite" className={"fill-note" + (complete && !revealed ? " lesson-solved" : "")}>
        {revealed ? "" : note}
      </p>
    </form>
  );
}

function LessonWork({
  lesson,
  next,
  complete,
  linkText = "Completar y continuar",
  money,
}: {
  money?: ModuleMoney;
  lesson: Lesson;
  next: string;
  complete?: () => void;
  linkText?: string;
}) {
  const [feedback, setFeedback] = useState("");
  const [explained, reveal] = useState(false);
  const [solved, setSolved] = useState(false);
  const example = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (explained) example.current?.focus();
  }, [explained]);
  return (
    <>
      <p className="course-scene">{lesson.scene}</p>
      {lesson.visual && (
        <LessonTable key={lesson.visual.caption} visual={lesson.visual} money={money} revealed={explained} />
      )}
      <h2>{lesson.check.prompt}</h2>
      {!explained && (
        <>
          <div className="reason-choices">
            {options(lesson.check).map((choice) => (
              <button
                key={choice}
                onClick={() => {
                  if (lesson.check.correct.includes(choice)) {
                    setSolved(true);
                    reveal(true);
                  }
                  else
                    setFeedback(
                      lesson.check.followUps?.[choice] ?? lesson.check.hint,
                    );
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          <p role="status">{feedback}</p>
          <div className="lesson-help">
            <button className="ghost" onClick={() => setFeedback(lesson.check.hint)}>
              Pedir una pista
            </button>
            <button className="ghost" onClick={() => reveal(true)}>
              Ver ejemplo guiado
            </button>
          </div>
        </>
      )}
      {explained && (
        <section className="calculation">
          {solved && <p className="lesson-solved">✓ ¡Bien!</p>}
          <h2 ref={example} tabIndex={-1}>
            Así se resuelve
          </h2>
          <p>{lesson.explanation}</p>
          {lesson.takeaway && (
            <div className={lesson.takeaway.versus ? "lesson-takeaway is-versus" : "lesson-takeaway"}>
              <p>
                <strong>{lesson.takeaway.figure}</strong> {lesson.takeaway.text}
              </p>
              {lesson.takeaway.versus && (
                <p>
                  <strong>{lesson.takeaway.versus.figure}</strong> {lesson.takeaway.versus.text}
                </p>
              )}
            </div>
          )}
          <a href={next} onClick={complete}>
            {linkText}
          </a>
        </section>
      )}
    </>
  );
}

function Challenge({
  item,
  next,
  complete,
  money,
}: {
  item: StudyCase;
  next: string;
  complete: () => void;
  money: ModuleMoney;
}) {
  const [answers, setAnswers] = useState<Response>({
    decision: "",
    reason: "",
    change: "",
    number: null,
  });
  const [raw, setRaw] = useState("");
  const [step, setStep] = useState<"decide" | "explain" | "result">("decide");
  const [error, setError] = useState("");
  const nextTitle = useRef<HTMLHeadingElement>(null);
  const local = Boolean(item.numeric?.local);
  const unitSize = local && money.decimals === 0 ? 1 : 100;
  // Ejemplo de escritura con los separadores del país («1.250,50», «1,250.50», «1.250»).
  const example = local
    ? money.rateNumber(money.decimals === 2 ? 125050 : 1250)
    : money.usd(4850).replace("US$", "");
  const shownNumber = (n: number) =>
    local
      ? (n < 0 ? "−" : "") + money.format(Math.abs(Math.round(n * unitSize)))
      : money.usd(Math.round(n * 100));
  const unitLabel = local ? money.symbol : "US$";
  const unitAfter = local && Boolean(money.pack.symbolAfter);
  useEffect(() => {
    if (step !== "decide") nextTitle.current?.focus();
  }, [step]);
  function group(key: "decision" | "reason" | "change", question: Question) {
    return (
      <fieldset>
        <legend>{question.prompt}</legend>
        {options(question).map((text) => (
          <label key={text}>
            <input
              type="radio"
              name={key}
              checked={answers[key] === text}
              onChange={() => {
                setError("");
                setAnswers((a) => ({ ...a, [key]: text }));
              }}
            />
            {text}
          </label>
        ))}
      </fieldset>
    );
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (step === "decide") {
      // Una cifra en moneda local se lee con los separadores y decimales del país.
      const local = item.numeric?.local;
      const unit = local && money.decimals === 0 ? 1 : 100;
      const value = item.numeric ? (local ? money.parse(raw) : parseCents(cleanAmount(raw))) : null;
      const badNumber = item.numeric && value === null;
      if (!answers.decision || badNumber) {
        const number = !raw.trim()
          ? "Escribe la cifra del cálculo."
          : `No pudimos leer «${raw.trim()}»: escribe la cifra ${local ? money.inputRule : "con hasta dos decimales"}, por ejemplo ${example}.`;
        setError(
          [!answers.decision && "Elige qué harías.", badNumber && number].filter(Boolean).join(" "),
        );
        return;
      }
      setAnswers((a) => ({
        ...a,
        number: value === null ? null : value / unit,
      }));
      setError("");
      setStep("explain");
      return;
    }
    if (!answers.reason || !answers.change) {
      setError("Elige un fundamento y responde qué cambiaría.");
      return;
    }
    if (gradeCase(item, answers).passed) complete();
    setError("");
    setStep("result");
  }
  const result = gradeCase(item, answers);
  return (
    <>
      <p className="course-scene">{item.brief}</p>
      {step === "result" ? (
        <section className="feedback">
          <h2 ref={nextTitle} tabIndex={-1}>
            {result.passed ? "¡Lo lograste!" : "Revisa el caso"}
          </h2>
          <ul>
            {(["decision", "number", "reason", "change"] as const)
              .filter((k) => k !== "number" || item.numeric)
              .map((key) => (
                <li key={key}>
                  <strong>
                    {
                      {
                        decision: "Decisión",
                        number: "Cálculo",
                        reason: "Fundamento",
                        change: "Cambio de condiciones",
                      }[key]
                    }{" "}
                    · {result[key] ? (key === "decision" ? "correcta" : "correcto") : "por revisar"}
                  </strong>
                  {!result[key] && key === "number" && item.numeric && (
                    <p className="number-compare">
                      Escribiste {answers.number === null ? "—" : shownNumber(answers.number)} · Esperado{" "}
                      {shownNumber(item.numeric.answer)}
                    </p>
                  )}
                  {!result[key] && (
                    <p>
                      {key === "number" ? item.numeric?.hint : item[key].hint}
                    </p>
                  )}
                </li>
              ))}
          </ul>
          <p>{item.solution}</p>
          <a href={next}>Resolver la otra variante</a>
        </section>
      ) : (
        <form onSubmit={submit} className="case-questions">
          {step === "decide" ? (
            <>
              {group("decision", item.decision)}
              {item.numeric && (
                <div>
                  <label htmlFor="case-amount">{item.numeric.label}</label>
                  <span className="amount-field">
                    {!unitAfter && <span aria-hidden="true">{unitLabel}</span>}
                    <input
                      id="case-amount"
                      type="text"
                      inputMode={local && money.decimals === 0 ? "numeric" : "decimal"}
                      aria-describedby="case-format"
                      autoComplete="off"
                      value={raw}
                      onChange={(e) => {
                        setRaw(e.target.value);
                        setError("");
                      }}
                    />
                    {unitAfter && <span aria-hidden="true">{unitLabel}</span>}
                    <button
                      type="button"
                      className="sign-toggle"
                      aria-label="Cambiar el signo (más o menos)"
                      onClick={() =>
                        setRaw((r) => (/^\s*[-−]/.test(r) ? r.replace(/^\s*[-−]\s*/, "") : "-" + r.trim()))
                      }
                    >
                      ±
                    </button>
                  </span>
                  <small id="case-format">
                    {local
                      ? `Escribe la cifra en ${money.plural}, ${money.inputRule}; por ejemplo ${example}.`
                      : "Escribe la cifra en US$, con coma o punto para los decimales."}{" "}
                    Para pérdidas o deudas netas usa el botón ± o el signo menos.
                  </small>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 ref={nextTitle} tabIndex={-1}>
                Justifica tu decisión
              </h2>
              <p>
                Elegiste «{answers.decision}»{item.numeric ? " · " + raw : ""}.
              </p>
              {group("reason", item.reason)}
              {group("change", item.change)}
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary">
            {step === "decide" ? "Confirmar decisión" : "Comprobar el caso"}
          </button>
        </form>
      )}
    </>
  );
}
export function CourseRunner({
  entry,
  section,
  marks,
  save,
  titleRef,
}: CourseProps) {
  const [money] = useState(storedMoney);
  const [country] = useState(storedCountry);
  const course = localizeCourse(courses.find((m) => m.id === entry.id)!, money);
  const progress = courseProgress(entry, marks);
  const lessonNumber = /^leccion\/[1-3]$/.test(section)
    ? Number(section.at(-1))
    : 0;
  const assessment = section === "reto/a" || section === "reto/b";
  const variant = section === "reto/b" ? 1 : 0;
  const lesson = course.lessons[lessonNumber - 1];
  const extra =
    section === "profundizar" && deepen[entry.id] ? localizeStandalone(deepen[entry.id], money) : null;
  const title = extra
    ? "¿Y si cambia algo?"
    : lesson
      ? lesson.title
      : assessment
        ? course.cases[variant].title
        : section
          ? "Página del módulo no encontrada"
          : entry.title;
  // La línea de la tasa aparece cuando la página convierte entre la moneda local y el dólar.
  const raw = courses.find((u) => u.id === entry.id);
  const rawPage = lesson
    ? raw?.lessons[lessonNumber - 1]
    : assessment
      ? raw?.cases[variant]
      : extra
        ? deepen[entry.id]
        : undefined;
  const pageText = rawPage ? JSON.stringify(rawPage) : "";
  // Sin conversión que enseñar (España, 1 € = US$1), la línea no aporta y no se muestra.
  const converts =
    money.pack.caseRate !== 1 && pageText.includes("US$") && (/Bs \d/.test(pageText) || pageText.includes("{tasa:"));
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [titleRef]);
  if (entry.id === "proyecto-final" && section === "perfil")
    return <InvestorProfile titleRef={titleRef} />;
  if (entry.id === "proyecto-final" && section === "inversor") {
    return allLessons(marks) ? <InvestorTest titleRef={titleRef} /> : (
      <article className="course-work">
        <h1 tabIndex={-1} ref={titleRef}>Test del inversor</h1>
        <InvestorLink marks={marks} />
        <a href="#ruta">Volver a Aprender</a>
      </article>
    );
  }
  return (
    <article className="course-work">
      <a href="#pensum">← Pensum completo</a>
      <p className="eyebrow">
        {entry.pillar} · Módulo {entry.number} de 24{!candidate && " · Revisión"}
        {lesson && ` · Lección ${lessonNumber} de 3`}
        {assessment && " · Prueba del módulo"}
        {section && !candidate && " · Caso ficticio"}
      </p>
      <h1 tabIndex={-1} ref={titleRef}>
        {title}
      </h1>
      {converts && (
        <p className="case-rate">
          {country === "neutro"
            ? "Cifras ficticias en bolívares de ejemplo · referencia de los casos: US$1\u00a0=\u00a0Bs\u00a050. Si un caso usa otra tasa, la dice."
            : `Cifras ficticias · referencia de los casos: US$1\u00a0=\u00a0${money.bs(50)}. Si un caso usa otra tasa, la dice.`}
        </p>
      )}
      {lesson ? (
        <LessonWork
          money={money}
          lesson={lesson}
          complete={() => save(entry.prefix + "lesson-" + lessonNumber)}
          next={
            entry.route +
            (lessonNumber === 3 ? "/reto/a" : "/leccion/" + (lessonNumber + 1))
          }
        />
      ) : extra ? (
        <LessonWork
          lesson={{
            title,
            scene: course.objective,
            check: extra,
            explanation: extra.correct[0] + " " + extra.hint,
          }}
          next={entry.route}
          linkText="Volver al módulo"
        />
      ) : assessment ? (
        <Challenge
          item={course.cases[variant]}
          money={money}
          next={entry.route + (variant ? "/reto/a" : "/reto/b")}
          complete={() => save(entry.prefix + "mastered")}
        />
      ) : !section ? (
        <>
          <p className="dek">{course.objective}</p>
          <p>
            {progress.read} de 3 lecciones ·{" "}
            {progress.mastered ? "Módulo logrado" : "Prueba pendiente"}
          </p>
          <h2>Lecciones</h2>
          <ol className="lesson-index">
            {course.lessons.map((x, i) => (
              <li key={x.title}>
                <a href={entry.route + "/leccion/" + (i + 1)}>{x.title}</a>
                {marks.get(entry.prefix + "lesson-" + (i + 1)) === "1" &&
                  " · Completada"}
              </li>
            ))}
          </ol>
          <h2>Prueba del módulo</h2>
          <p>
            Elige qué harías{course.cases[0].numeric ? " y haz el cálculo" : ""}.
            Después, señala qué dato apoya tu decisión y qué te haría cambiar de opinión.
          </p>
          <div className="course-links">
            <a href={entry.route + "/reto/a"}>Hacer la prueba</a>
            <a href={entry.route + "/reto/b"}>Otro caso parecido</a>
            <a href={entry.route + "/profundizar"}>
              ¿Y si cambia algo?
            </a>
          </div>
          <RelatedLabs number={entry.number} />
        </>
      ) : null}
      {entry.id === "proyecto-final" && <InvestorLink marks={marks} />}
      {section && (
        <p>
          <a href={entry.route}>Índice del módulo</a>
        </p>
      )}
    </article>
  );
}
