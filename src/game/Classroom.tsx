import { useEffect, useState } from "react";
import type { ChangeEvent, RefObject } from "react";
import { weekOf } from "./engine.ts";
import { formats } from "./daily.ts";
import {
  classFormat,
  classResult,
  classRoutes,
  classStarts,
  isOwnClass,
  validStart,
  cleanClassName,
  joinLink,
  maxClassName,
  newClassCode,
  normalizeCode,
  parseJoin,
  parseRows,
  percentText,
  placementText,
  summarize,
} from "./classroom.ts";
import type { ClassInfo, ClassStart, Row } from "./classroom.ts";
import { exportCsv } from "./metrics.ts";
import { readPlacement, savePlacement } from "../curriculum/placement.ts";
import { placementRoute } from "../curriculum/Placement.tsx";
import { whatsappLink } from "./social.ts";
import { today } from "./useGame.ts";
import type { Game } from "./useGame.ts";

type TitleRef = RefObject<HTMLHeadingElement | null>;

const base = () => location.origin + location.pathname;
const rowsKey = "rubicon:docente:filas";
const rowsDays = 14;

/** Filas pegadas por el docente; las de antes de este cambio eran texto plano. */
function readRows(): string {
  try {
    const raw = localStorage.getItem(rowsKey);
    if (!raw) return "";
    let saved: unknown = null;
    try {
      saved = JSON.parse(raw);
    } catch {
      saved = null;
    }
    if (saved && typeof saved === "object" && typeof (saved as { texto?: unknown }).texto === "string") {
      const { texto, guardado } = saved as { texto: string; guardado?: unknown };
      if (typeof guardado === "number" && Date.now() - guardado < rowsDays * 86400000) return texto;
      localStorage.removeItem(rowsKey);
      return "";
    }
    // Formato anterior: se conserva y se fecha hoy para que también venza.
    localStorage.setItem(rowsKey, JSON.stringify({ texto: raw, guardado: Date.now() }));
    return raw;
  } catch {
    return "";
  }
}

/** Días que quedan para que cierre el reto de la clase (el domingo, inclusive). */
export function daysLeftInWeek(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return 6 - weekday;
}

/** Mensaje para el docente, con la fila del piloto lista para pegar en el modo docente. */
export function sendToTeacherLink(game: Game) {
  const klass = game.state.classroom;
  const day = today();
  const result = classResult(game.state, day);
  const intro = klass
    ? result
      ? `Mi resultado del reto de «${klass.name}» (${klass.code}): ${result.right}/${result.total}.`
      : `Mis datos de Monikul para «${klass.name}» (${klass.code}).`
    : "Mis datos de Monikul.";
  return whatsappLink(`${intro} Datos para el resumen:\n${exportCsv(game.state, day, readPlacement()?.level ?? null)}`);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ---------- Estudiante: unirse a una clase ----------

/**
 * Lo que eligió el docente para empezar, con la acción que toca: el test de ubicación,
 * o volver al Nivel 1 si la persona ya se había ubicado más arriba. Nunca borra nada sin
 * que la persona lo toque.
 */
export function ClassStartNote({ start, compact = false }: { start: ClassStart | undefined; compact?: boolean }) {
  const [placement, setPlacement] = useState(readPlacement);
  const roundLinks = (primary: boolean) => (
    <>
      <a className={primary ? "primary" : "ghost"} href={classRoutes.round}>
        Jugar el reto de la clase {primary && <span aria-hidden="true">→</span>}
      </a>
      {!compact && (
        <a className="ghost" href="#">
          Ir a mi día
        </a>
      )}
    </>
  );
  if (start === "test" && !placement)
    return (
      <>
        <p className="class-start">
          <strong>Tu docente pidió que empieces con el test de ubicación</strong>, para que cada quien arranque en su nivel.
        </p>
        <div className="round-next">
          <a className="primary" href={placementRoute}>
            Hacer el test de ubicación <span aria-hidden="true">→</span>
          </a>
          {roundLinks(false)}
        </div>
      </>
    );
  if (start === "together" && placement && placement.level > 1)
    return (
      <>
        <p className="class-start">
          <strong>Tu clase empieza junta desde el Nivel 1.</strong> El test te había ubicado en el Nivel {placement.level}:
          puedes empezar con tu clase o seguir en tu nivel.
        </p>
        <div className="round-next">
          <button
            className="primary"
            onClick={() => {
              savePlacement(null);
              setPlacement(null);
            }}
          >
            Empezar desde el Nivel 1 con mi clase
          </button>
          {roundLinks(false)}
        </div>
      </>
    );
  return (
    <>
      {start === "together" && (
        <p className="class-start">
          <strong>Tu clase empieza junta desde el Nivel 1.</strong> Sigue la ruta en orden, al ritmo de tus clases.
        </p>
      )}
      {start === "test" && placement && (
        <p className="class-start">
          Ya hiciste el test de ubicación: empiezas en el <strong>Nivel {placement.level}</strong>.
        </p>
      )}
      <div className="round-next">{roundLinks(true)}</div>
    </>
  );
}

/**
 * Llega desde el enlace del docente (`?aula=AULA-XXXX&clase=…#unirse`) o se escribe el código.
 * Unirse es una decisión explícita: abrir el enlace no guarda nada.
 */
export function JoinScreen({ game, titleRef }: { game: Game; titleRef: TitleRef }) {
  const [offer, setOffer] = useState<ClassInfo | null>(() => parseJoin(location.search));
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const current = game.state.classroom;
  const joined = current && offer && current.code === offer.code;

  const own = Boolean(offer && game.state.teacher?.code === offer.code);

  function join(info: ClassInfo) {
    game.update((s) => ({
      ...s,
      classroom: { code: info.code, name: info.name || "Mi clase", joined: today(), ...(info.start ? { start: info.start } : {}) },
    }));
    // El enlace ya cumplió: se quita el código de la dirección (se conservan los demás datos, como ?hoy=).
    const params = new URLSearchParams(location.search);
    params.delete("aula");
    params.delete("clase");
    const query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  }
  // Tras unirse, el foco va al nuevo título para que el lector de pantalla anuncie el cambio.
  useEffect(() => {
    if (joined) titleRef.current?.focus();
  }, [joined, titleRef]);
  // Si el docente cambió cómo empieza la clase y se vuelve a abrir su enlace, se toma lo nuevo.
  const offeredStart = offer?.start;
  useEffect(() => {
    if (joined && offeredStart && current?.start !== offeredStart)
      game.update((s) => (s.classroom ? { ...s, classroom: { ...s.classroom, start: offeredStart } } : s));
  }, [joined, offeredStart]); // eslint-disable-line react-hooks/exhaustive-deps

  if (joined && current)
    return (
      <article className="classroom">
        <p className="eyebrow">
          <i /> MODO AULA
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          ¡Ya estás en «{current.name}»!
        </h1>
        <p>
          Cada semana tu clase tiene un reto con las mismas tarjetas para todos. Tu primer intento es el que cuenta;
          después puedes practicarlo desde «Yo → Mi clase» las veces que quieras.
        </p>
        <ClassStartNote start={validStart(current.start)} />
        <p className="small">
          Tu docente no ve nada de lo que haces en la app. Si le envías tus datos desde «Yo → Mis datos del piloto»,
          verá tus números (días de juego, aciertos, tu resultado del reto), no tus respuestas.
        </p>
      </article>
    );

  return (
    <article className="classroom">
      <p className="eyebrow">
        <i /> MODO AULA
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        {offer ? (offer.name ? `Unirte a «${offer.name}»` : `Unirte a la clase ${offer.code}`) : "Unirte a una clase"}
      </h1>
      {offer && own ? (
        <>
          <p>
            Esta es tu clase (<strong className="class-code">{offer.code}</strong>): así la verán tus estudiantes al abrir
            el enlace. Como docente no te unes; puedes probar el reto sin que cuente.
          </p>
          <div className="round-next">
            <a className="primary" href={classRoutes.teacher}>
              Volver al modo docente
            </a>
            <a className="ghost" href={classRoutes.round}>
              Probar el reto de la clase
            </a>
          </div>
        </>
      ) : offer ? (
        <>
          <p>
            Tu docente te invitó con el código <strong className="class-code">{offer.code}</strong>. Al unirte, juegas el
            mismo reto de la clase cada semana.
          </p>
          {offer.start && (
            <p className="class-start">
              {offer.start === "together"
                ? "La clase empieza junta desde el Nivel 1."
                : "Al unirte, haces el test de ubicación para empezar en tu nivel."}
            </p>
          )}
          {current && (
            <p className="small">
              Ahora estás en «{current.name}». Si te unes a esta, dejas la anterior; tu racha y tus puntos no cambian.
            </p>
          )}
          <ul className="small class-promises">
            <li>No hace falta cuenta ni correo.</li>
            <li>
              Tu docente no ve nada de lo que haces en la app. Si le envías tus datos del piloto, verá tus números (días de
              juego, aciertos, tu resultado del reto), no tus respuestas.
            </li>
            <li>Puedes salir de la clase cuando quieras, desde «Yo».</li>
          </ul>
          <div className="round-next">
            <button className="primary" onClick={() => join(offer)}>
              Unirme a la clase
            </button>
            <a className="ghost" href="#">
              Ahora no
            </a>
          </div>
        </>
      ) : (
        <form
          className="class-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const code = normalizeCode(typed);
            if (!code) {
              setError(
                "Ese código no parece de una clase: es AULA- y 4 letras o números (sin O, I, L, 0 ni 1), por ejemplo AULA-7K3Q.",
              );
              return;
            }
            setError("");
            setOffer({ code, name: current?.code === code ? current.name : "" });
          }}
        >
          <p>Escribe el código que te dio tu docente. Lo ideal es abrir su enlace, que también trae el nombre de la clase.</p>
          <label htmlFor="class-code">Código de la clase</label>
          <input
            id="class-code"
            autoCapitalize="characters"
            autoComplete="off"
            placeholder="AULA-7K3Q"
            value={typed}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "class-code-error" : undefined}
            onChange={(e) => setTyped(e.target.value)}
          />
          <p id="class-code-error" role="alert" className="small">
            {error}
          </p>
          <div className="pills">
            <button type="submit">Continuar</button>
          </div>
        </form>
      )}
    </article>
  );
}

/** «Mi clase» en «Yo»: el reto de la semana y salir de la clase. */
export function MyClass({ game }: { game: Game }) {
  const klass = game.state.classroom;
  const [left, setLeft] = useState("");
  if (!klass)
    return (
      <section aria-labelledby="class-title" className="my-class">
        <h3 id="class-title" tabIndex={-1}>
          Mi clase
        </h3>
        <p className="small" role="status">
          {left}
        </p>
        <p className="small">
          ¿Tu docente te dio un código? <a href={classRoutes.join}>Únete a una clase</a>.
        </p>
      </section>
    );
  const week = weekOf(today());
  const played = classResult(game.state, today());
  const format = formats[classFormat(klass.code, week)];
  return (
    <section aria-labelledby="class-title" className="my-class">
      <h3 id="class-title" tabIndex={-1}>
        Mi clase
      </h3>
      <p>
        <strong>{klass.name}</strong> · <span className="class-code">{klass.code}</span>
      </p>
      <p className="small">
        {played
          ? `Reto de la clase de esta semana: acertaste ${played.right} de ${played.total} en tu primer intento.`
          : isOwnClass(game.state)
            ? `Es tu propia clase: tus intentos no cuentan para el grupo.`
            : `Reto de la clase de esta semana: ${format.icon} ${format.name}, igual para toda la clase.`}
      </p>
      <div className="pills">
        <a className="button" href={classRoutes.round}>
          {played ? "Practicar el reto de la clase" : "Jugar el reto de la clase"}
        </a>
        {!isOwnClass(game.state) && (
          <a className="button ghost" target="_blank" rel="noopener" href={sendToTeacherLink(game)}>
            💬 Enviar mis datos a mi docente
          </a>
        )}
        <button
          className="ghost"
          onClick={() => {
            if (window.confirm(`¿Salir de «${klass.name}»? Tu racha y tus puntos no cambian.`))
              // El resultado de la semana se conserva: salir y volver a entrar no da otro primer intento.
            {
              game.update((s) => ({ ...s, classroom: null }));
              setLeft(`Saliste de «${klass.name}».`);
              window.setTimeout(() => document.getElementById("class-title")?.focus(), 0);
            }
          }}
        >
          Salir de la clase
        </button>
      </div>
    </section>
  );
}

/** Nota del cierre del reto de clase: si contó para el grupo y cómo enviar los datos. */
export function ClassRoundNote({ game, first }: { game: Game; first: boolean }) {
  const student = game.state.classroom;
  const played = classResult(game.state, today());
  if (!student || isOwnClass(game.state))
    return (
      <p className="small class-note">Así lo verán tus estudiantes esta semana. Esta prueba no cuenta para la clase.</p>
    );
  const left = daysLeftInWeek(today());
  return (
    <div className="class-note">
      <p className="small">
        {first
          ? `Este es tu resultado de la semana para «${student.name}». `
          : played
            ? `Práctica: tu resultado de la semana sigue siendo ${played.right}/${played.total}. `
            : ""}
        Tu docente juntará los resultados de la clase: envíaselo para que cuente.{" "}
        {left === 0
          ? "El reto cierra hoy, domingo."
          : `Quedan ${left} ${left === 1 ? "día" : "días"} para el cierre del reto (domingo).`}
      </p>
      <p>
        <a className="share" target="_blank" rel="noopener" href={sendToTeacherLink(game)}>
          💬 Enviar mi resultado a mi docente
        </a>
      </p>
    </div>
  );
}

// ---------- Docente: crear la clase y ver el resumen ----------

export function TeacherScreen({ game, titleRef }: { game: Game; titleRef: TitleRef }) {
  const teacher = game.state.teacher;
  const [name, setName] = useState("");
  const [start, setStart] = useState<ClassStart>("together");
  const [nameError, setNameError] = useState("");
  const [note, setNote] = useState("");
  // Las filas pegadas se guardan en este teléfono: no se pierden al ir a WhatsApp o probar el reto.
  // Pueden traer nombres o teléfonos de alumnos, así que se borran solas a los 14 días.
  const [pasted, setPastedState] = useState(readRows);
  function setPasted(value: string) {
    setPastedState(value);
    try {
      if (value) localStorage.setItem(rowsKey, JSON.stringify({ texto: value, guardado: Date.now() }));
      else localStorage.removeItem(rowsKey);
    } catch {
      /* Sin almacenamiento, las filas solo duran mientras la pantalla esté abierta. */
    }
  }
  useEffect(() => {
    if (teacher) titleRef.current?.focus();
  }, [teacher?.code, titleRef]); // eslint-disable-line react-hooks/exhaustive-deps
  const [files, setFiles] = useState<Row[]>([]);
  const [fileCount, setFileCount] = useState(0);
  const [onlyMine, setOnlyMine] = useState(true);
  const link = teacher ? joinLink(base(), teacher) : "";
  const rows = [...parseRows(pasted), ...files];
  const summary = rows.length ? summarize(rows, teacher && onlyMine ? teacher.code : null) : null;
  const week = weekOf(today());

  async function readFiles(e: ChangeEvent<HTMLInputElement>) {
    const list = [...(e.target.files ?? [])];
    const texts = await Promise.all(list.map((f) => f.text()));
    setFiles(texts.flatMap(parseRows));
    setFileCount(list.length);
  }

  return (
    <article className="classroom teacher">
      <p className="eyebrow">
        <i /> MODO DOCENTE
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        {teacher ? teacher.name : "Crea tu clase"}
      </h1>
      <p>
        Sin cuentas ni servidor: tu clase es un código. Tus estudiantes se unen con un enlace, juegan el mismo reto cada
        semana y, cuando se lo pidas, te envían sus datos del piloto. El resumen se arma aquí, en tu teléfono.
      </p>

      {!teacher ? (
        <form
          className="class-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const clean = cleanClassName(name);
            if (!clean) {
              setNameError("Escribe un nombre para la clase, por ejemplo «4.º año B».");
              return;
            }
            game.update((s) => ({ ...s, teacher: { code: newClassCode(), name: clean, start } }));
          }}
        >
          <label htmlFor="class-name">Nombre de la clase</label>
          <input
            id="class-name"
            maxLength={maxClassName}
            autoComplete="off"
            placeholder="4.º año B"
            value={name}
            aria-invalid={nameError ? true : undefined}
            aria-describedby="class-name-help"
            onChange={(e) => setName(e.target.value)}
          />
          <p id="class-name-help" className="small" role={nameError ? "alert" : undefined}>
            {nameError ||
              "Lo verán tus estudiantes y viaja en el enlace para unirse. No pongas nombres de personas ni del colegio."}
          </p>
          <StartChoice value={start} onChange={setStart} />
          <div className="pills">
            <button type="submit">Crear la clase</button>
          </div>
        </form>
      ) : (
        <section aria-labelledby="invite-title">
          <h2 id="invite-title">1. Invita a tu clase</h2>
          <p>
            Código: <strong className="class-code big">{teacher.code}</strong>
          </p>
          <StartChoice
            value={validStart(teacher.start)}
            onChange={(value) => {
              game.update((s) => (s.teacher ? { ...s, teacher: { ...s.teacher, start: value } } : s));
              setNote("Listo. Comparte el enlace de nuevo: quien lo abra toma la opción nueva.");
            }}
          />
          <p className="small">
            Comparte el enlace por el grupo de la clase o escríbelo en la pizarra. Quien no tenga el enlace puede entrar en{" "}
            <strong>{base().replace(/^https?:\/\//, "")}#unirse</strong> y escribir el código.
          </p>
          <p className="class-link">{link}</p>
          <div className="pills">
            <button
              onClick={async () =>
                setNote((await copyText(link)) ? "Enlace copiado." : "No se pudo copiar: mantén presionado el enlace para copiarlo.")
              }
            >
              Copiar el enlace
            </button>
            <a
              className="button ghost"
              target="_blank"
              rel="noopener"
              href={whatsappLink(`Únete a «${teacher.name}» en Monikul, el juego de finanzas de la clase: ${link}`)}
            >
              💬 Compartir por WhatsApp
            </a>
          </div>
          <p className="small" role="status">
            {note}
          </p>
          <h2>2. El reto de la clase</h2>
          <p className="small">
            Esta semana toca {formats[classFormat(teacher.code, week)].icon}{" "}
            <strong>{formats[classFormat(teacher.code, week)].name}</strong>: las mismas tarjetas para toda la clase. El
            primer intento de cada estudiante es el que cuenta para el resumen. Cambia cada lunes.
          </p>
          <div className="pills">
            <a className="button ghost" href={classRoutes.round}>
              Probar el reto (no cuenta para la clase)
            </a>
          </div>
          <p className="small">
            Este teléfono guarda una sola clase. Para otra sección, usa otro teléfono o junta a los dos grupos en esta clase.
          </p>
        </section>
      )}

      <section aria-labelledby="summary-title">
        <h2 id="summary-title">{teacher ? "3. Resumen de la clase" : "Resumen de un grupo"}</h2>
        <p className="small">
          Pide a cada estudiante que abra «Yo → Mis datos del piloto» y te envíe su fila con «Copiar mis datos» o el archivo
          descargado (o que toque «Enviar mis datos a mi docente»). Pega aquí todo lo que te llegue, aunque traiga la fecha y el nombre de WhatsApp, o elige los archivos. Se guarda en este teléfono y nada sale de aquí.
        </p>
        <label htmlFor="rows">Filas recibidas</label>
        <textarea
          id="rows"
          rows={4}
          placeholder="formato,codigo,aula,pais,…"
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
        />
        <label htmlFor="row-files" className="file-label">
          O elige los archivos monikul-piloto.csv
        </label>
        <input id="row-files" type="file" accept=".csv,text/csv" multiple onChange={readFiles} />
        {pasted && (
          <div className="pills">
            <button
              className="ghost"
              onClick={() => {
                if (window.confirm("¿Borrar las filas pegadas? Los archivos elegidos no cambian.")) setPasted("");
              }}
            >
              Borrar filas
            </button>
          </div>
        )}
        {fileCount > 0 && (
          <p className="small">
            {fileCount} {fileCount === 1 ? "archivo leído" : "archivos leídos"}.
          </p>
        )}
        {teacher && rows.length > 0 && (
          <label className="check">
            <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
            <span>Solo estudiantes de {teacher.code}</span>
          </label>
        )}
        {summary && <GroupSummary summary={summary} />}
        {rows.length === 0 && (pasted.trim() || fileCount > 0) && (
          <p className="small" role="alert">
            No encontramos filas de Monikul. Pega el texto completo, con la línea que empieza con «formato».
          </p>
        )}
      </section>
    </article>
  );
}

/** El docente elige cómo empieza la clase; la opción viaja en el enlace para unirse. */
function StartChoice({ value, onChange }: { value: ClassStart | undefined; onChange: (value: ClassStart) => void }) {
  return (
    <fieldset className="class-start-choice">
      <legend>¿Cómo empieza la clase?</legend>
      {(Object.keys(classStarts) as ClassStart[]).map((key) => (
        <label key={key}>
          <input type="radio" name="class-start" value={key} checked={value === key} onChange={() => onChange(key)} />
          <span>
            <strong>{classStarts[key].label}</strong>
            <small>{classStarts[key].help}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function GroupSummary({ summary }: { summary: ReturnType<typeof summarize> }) {
  return (
    <div className="group-summary" aria-live="polite">
      <p>
        <strong>
          {summary.people} {summary.people === 1 ? "estudiante" : "estudiantes"}
        </strong>
        {summary.otherClasses > 0 && ` · ${summary.otherClasses} de otras clases o sin clase quedaron fuera`}
        {summary.countries.length > 1 && ` · ${summary.countries.map(([k, n]) => `${k.toUpperCase()}: ${n}`).join(", ")}`}
      </p>
      {summary.placement.length > 0 && <p className="placement-summary">Ubicación por test: {placementText(summary)}</p>}
      {summary.classChallenge && (
        <p className="class-challenge">
          Reto de la clase (de la semana en que cada quien copió su fila):{" "}
          <strong>{summary.classChallenge.played}</strong> lo jugaron, con{" "}
          <strong>{percentText(summary.classChallenge.right / summary.classChallenge.total)}</strong> de aciertos en el
          primer intento.
        </p>
      )}
      <div className="lesson-table" role="region" aria-labelledby="group-caption">
        <table>
          <caption id="group-caption">Métricas del piloto de la clase</caption>
          <thead>
            <tr>
              <th scope="col">Métrica</th>
              <th scope="col">Resultado</th>
              <th scope="col">Meta</th>
            </tr>
          </thead>
          <tbody>
            {summary.metrics.map((m) => (
              <tr key={m.label} className={m.met === true ? "is-total" : undefined}>
                <th scope="row">
                  {m.label}
                  <small>{m.value === null ? "Aún no se puede medir" : `Base: ${m.baseLabel}`}</small>
                </th>
                <td>
                  {percentText(m.value)}
                  {m.met === true && <span aria-label=", meta cumplida"> ✓</span>}
                </td>
                <td>{m.goal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small">
        Cada estudiante cuenta una vez aunque envíe su fila dos veces. Un «—» significa que todavía no se puede medir: por
        ejemplo, el regreso al mes necesita 37 días. Para comparar el reto de la clase, pide las filas la misma semana.
      </p>
    </div>
  );
}
