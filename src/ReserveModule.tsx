import { useCaseEvidence, evidenceChecks } from "./curriculum/CaseEvidence";
import { useState } from "react";
import type { FormEvent } from "react";
import { Course } from "./Course";
import type { CourseContent, CourseProgress } from "./Course";
import {
  assessReserve,
  diagnosticReserve,
  practiceReserve,
  reserveCases,
} from "./reserve";
import type { ReserveCase } from "./reserve";
import { packById } from "./game/locale";
import { caseMoney, localReserveCase, moduleMoney } from "./localMoney";
import type { ModuleMoney } from "./localMoney";
import "./reserve.css";

// Los importes del caso están escritos en bolívares (tasa base Bs 50 por US$).
const courseContent = (m: ModuleMoney): CourseContent => ({
  pillar: "Ahorra",
  number: "04",
  title: "Imprevistos, inflación y acceso a mi dinero",
  intro:
    "Se dañó la bomba de agua y cambió el precio de la reparación. ¿Cuánto puedes pagar cuando vence la factura?",
  skill: "Resolver un imprevisto",
  rubric:
    "Actualiza el precio, calcula cuánto falta al vencer y elige una acción que puedas cumplir.",
  caption:
    "Reparación de una bomba de agua · " +
    m.plural[0].toUpperCase() +
    m.plural.slice(1) +
    " ficticios",
  lessons: [
    {
      title: "¿Qué compra hoy el mismo dinero?",
      body:
        "En noviembre, " +
        m.bs(1000) +
        " alcanzaban para reparar la bomba. Si en diciembre el taller cobra 20 % más por el mismo trabajo, esos " +
        m.bs(1000) +
        " compran menos.",
      example: m.bs(1000) + " + " + m.bs(200) + " = " + m.bs(1200),
      note: "La inflación mide cómo cambia el nivel general de precios. Un presupuesto del taller sirve para revisar tu reserva frente a ese gasto. Medir la inflación de un país requiere observar muchos bienes y servicios.",
      detail:
        "Del 7 de noviembre al 7 de diciembre de 2026. El aumento es un supuesto del ejercicio.",
    },
    {
      title: "Ponle fecha a tu reserva",
      body:
        "Apartaste " +
        m.bs(1500) +
        " para emergencias. Puedes usar " +
        m.bs(900) +
        " hoy. Los otros " +
        m.bs(600) +
        " estarán disponibles el 10 de diciembre, tres días después.",
      example: "7 dic · " + m.bs(900) + " disponibles",
      note: "La liquidez indica con qué rapidez puedes disponer de tu dinero. Para un pago que vence hoy solo cuenta lo que ya puedes usar.",
    },
    {
      title: "Resuelve el pago que vence hoy",
      body:
        "El taller pide " +
        m.bs(1200) +
        " hoy. Si entregaras los " +
        m.bs(900) +
        " disponibles, aún faltarían " +
        m.bs(300) +
        " para completar el pago.",
      example: m.bs(1200) + " − " + m.bs(900) + " = " + m.bs(300),
      note:
        "Puedes preguntar si aceptan el pago el 10 de diciembre. Ese día tendrías " +
        m.bs(1500) +
        " y te quedarían " +
        m.bs(300) +
        ". Hasta que el taller acepte, sigue vigente el plazo de hoy.",
    },
  ],
  practiceTitle: "¿Alcanza para la reparación?",
  assessmentTitle: "Decide cómo cubrir el imprevisto",
});

const dateFormat = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
function dateOf(day: number) {
  return dateFormat.format(Date.UTC(2026, 11, 7 + day));
}
function percent(bps: number) {
  return (bps / 100).toLocaleString("es-VE") + " %";
}
const actions = {
  pay: "Pagar dentro del plazo",
  ask: "Pedir un plazo hasta que se libere la reserva",
  short: "Revisar el presupuesto porque aun esperando falta dinero",
} as const;

function ReserveCover({ m }: { m: ModuleMoney }) {
  const { cash, delayed, releaseDay } = localReserveCase(practiceReserve, m);
  const bs = m.format;
  return (
    <section
      className="reserve-pocket"
      aria-label="Disponibilidad de la reserva de ejemplo"
    >
      <p className="eyebrow">RESERVA FAMILIAR · 7 DIC 2026</p>
      <h2>
        {bs(cash + delayed)} <small>apartados</small>
      </h2>
      <div className="reserve-strip" aria-hidden="true">
        <span style={{ width: (100 * cash) / (cash + delayed) + "%" }} />
      </div>
      <dl>
        <div>
          <dt>Disponibles hoy</dt>
          <dd>{bs(cash)}</dd>
        </div>
        <div>
          <dt>Desde el {dateOf(releaseDay)}</dt>
          <dd>{bs(delayed)}</dd>
        </div>
      </dl>
    </section>
  );
}

function Practice({ m, openCase }: { m: ModuleMoney; openCase: () => void }) {
  const bs = m.format;
  const [riseBps, setRise] = useState(practiceReserve.riseBps);
  const [dueDay, setDueDay] = useState(practiceReserve.dueDay);
  const scenario = {
    ...localReserveCase(practiceReserve, m),
    riseBps,
    dueDay,
  };
  const result = assessReserve(scenario);
  return (
    <>
      <p className="dek">
        En noviembre la reparación costaba {bs(scenario.oldCost)}. Tienes{" "}
        {bs(scenario.cash)} hoy y podrás usar otros {bs(scenario.delayed)} desde
        el {dateOf(scenario.releaseDay)}. Prueba qué cambia si sube el precio o
        si el taller acepta otra fecha de pago.
      </p>
      <div className="ledger-grid">
        <div className="ledger-form reserve-controls">
          <h2>Condiciones del taller</h2>
          <label htmlFor="repair-rise">Aumento del precio</label>
          <select
            id="repair-rise"
            value={riseBps}
            onChange={(e) => setRise(Number(e.target.value))}
          >
            {[0, 1000, 2000, 5000].map((bps) => (
              <option key={bps} value={bps}>
                {percent(bps)}
              </option>
            ))}
          </select>
          <label htmlFor="repair-due">Fecha límite para pagar</label>
          <select
            id="repair-due"
            value={dueDay}
            onChange={(e) => setDueDay(Number(e.target.value))}
          >
            {[0, 2, 3].map((day) => (
              <option key={day} value={day}>
                {dateOf(day)}
                {day === 0 ? " · hoy" : ""}
              </option>
            ))}
          </select>
        </div>
        <section
          className="reserve-result"
          aria-label="Resultado del imprevisto"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="eyebrow">
            AL {dateOf(dueDay).toLocaleUpperCase("es-VE")}
          </p>
          <h2>
            {result.gap
              ? "Faltan " + bs(result.gap)
              : "Quedan " + bs(result.remainder)}
          </h2>
          <dl>
            <div>
              <dt>Precio actualizado</dt>
              <dd>{bs(result.cost)}</dd>
            </div>
            <div>
              <dt>Reserva accesible</dt>
              <dd>{bs(result.available)}</dd>
            </div>
          </dl>
          <p>
            {result.gap
              ? "La reserva accesible en esa fecha cubre solo una parte de la reparación."
              : "Puedes cubrir toda la reparación con lo disponible al vencer."}
          </p>
        </section>
      </div>
      <p className="meta">
        Caso ficticio del 7 de diciembre de 2026. El precio cambia una vez desde
        noviembre y se mantiene hasta el pago. La reserva conserva su monto. El
        ejercicio excluye intereses, comisiones e ingresos adicionales.
      </p>
      <button className="primary" onClick={openCase}>
        Resolver un caso nuevo <span aria-hidden="true">→</span>
      </button>
    </>
  );
}

function CaseDetails({
  m,
  scenario,
}: {
  m: ModuleMoney;
  scenario: ReserveCase;
}) {
  const bs = m.format;
  return (
    <section className="reserve-quote" aria-label="Datos del caso">
      <h2>Presupuesto del taller</h2>
      <p>
        El 7 de noviembre la reparación costaba{" "}
        <strong>{bs(scenario.oldCost)}</strong>. El 7 de diciembre de 2026 el
        precio subió <strong>{percent(scenario.riseBps)}</strong> y se mantiene
        hasta el pago.
      </p>
      <dl>
        <div>
          <dt>Reserva disponible hoy</dt>
          <dd>{bs(scenario.cash)}</dd>
        </div>
        <div>
          <dt>Se libera el {dateOf(scenario.releaseDay)}</dt>
          <dd>{bs(scenario.delayed)}</dd>
        </div>
        <div>
          <dt>Vence el pago completo</dt>
          <dd>{dateOf(scenario.dueDay)}</dd>
        </div>
      </dl>
      <p className="meta">
        {m.plural[0].toUpperCase() + m.plural.slice(1)} ficticios. El dinero se
        libera al inicio del día indicado. No hay otros ingresos ni gastos
        durante el caso.
      </p>
    </section>
  );
}

function Assessment({
  m,
  diagnostic,
  grade,
  exit,
}: {
  m: ModuleMoney;
  diagnostic: boolean;
  grade: (correct: boolean) => void;
  exit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const evidence = useCaseEvidence(evidenceChecks.reserve, index, !diagnostic);
  const [cost, setCost] = useState("");
  const [gap, setGap] = useState("");
  const [action, setAction] = useState("");
  const [feedback, setFeedback] = useState<
    "right" | "wrong" | "invalid" | null
  >(null);
  const bs = m.format;
  const scenario = localReserveCase(
    diagnostic ? diagnosticReserve : reserveCases[index],
    m,
  );
  const result = assessReserve(scenario);
  function check(event: FormEvent) {
    event.preventDefault();
    const price = m.parse(cost);
    const missing = m.parse(gap);
    if (
      price === null ||
      missing === null ||
      price < 0 ||
      missing < 0 ||
      !action ||
      evidence.missing
    ) {
      setFeedback("invalid");
      return;
    }
    const correct =
      price === result.cost &&
      missing === result.gap &&
      action === result.action &&
      evidence.correct;
    setFeedback(correct ? "right" : "wrong");
    grade(correct);
  }
  function retry() {
    setIndex((index + 1) % reserveCases.length);
    setCost("");
    setGap("");
    setAction("");
    setFeedback(null);
  }
  return (
    <>
      <CaseDetails m={m} scenario={scenario} />
      {feedback === "right" || feedback === "wrong" ? (
        <section className="feedback" role="status">
          {evidence.feedback && (
            <p>
              <strong>
                Cálculo ·{" "}
                {m.matches(cost, result.cost) && m.matches(gap, result.gap)
                  ? "correcto"
                  : "por revisar"}
              </strong>
            </p>
          )}
          {evidence.feedback}
          <h2>
            {diagnostic
              ? "Ejercicio inicial completado"
              : feedback === "right"
                ? "Imprevisto resuelto"
                : "Revisa el vencimiento"}
          </h2>
          <p>
            {feedback === "right"
              ? "Acertaste los tres criterios."
              : "Compara tu respuesta con el cálculo."}{" "}
            Al sumar {percent(scenario.riseBps)} a {bs(scenario.oldCost)}, el
            precio queda en <strong>{bs(result.cost)}</strong>.
          </p>
          <p>
            El {dateOf(scenario.dueDay)} puedes usar {bs(result.available)}.
            {result.gap
              ? " Para pagar ese día faltan " + bs(result.gap) + "."
              : " Alcanza para pagar el total y quedan " +
                bs(result.remainder) +
                "."}
          </p>
          <p>
            <strong>{actions[result.action]}.</strong>{" "}
            {result.action === "ask" &&
              "Con el segundo monto tendrás " +
                bs(result.total) +
                ". Confirma que el taller acepta la nueva fecha."}
            {result.action === "short" &&
              "Incluso después de liberar toda la reserva faltarían " +
                bs(result.cost - result.total) +
                "."}
          </p>
          <button
            className="primary"
            onClick={diagnostic || feedback === "right" ? exit : retry}
          >
            {diagnostic || feedback === "right"
              ? "Volver al módulo"
              : "Intentar otro caso"}
          </button>
        </section>
      ) : (
        <form className="ledger-form reserve-answer" onSubmit={check}>
          <h2>Tu decisión</h2>
          <label htmlFor="reserve-price">Precio actualizado ({m.symbol})</label>
          <input
            id="reserve-price"
            inputMode="decimal"
            autoComplete="off"
            value={cost}
            onChange={(e) => {
              setCost(e.target.value);
              setFeedback(null);
            }}
          />
          <label htmlFor="reserve-gap">
            Monto que falta al vencer ({m.symbol})
          </label>
          <p className="meta" id="reserve-gap-help">
            Si puedes pagar el total en la fecha acordada, escribe 0.
          </p>
          <input
            id="reserve-gap"
            aria-describedby="reserve-gap-help"
            inputMode="decimal"
            autoComplete="off"
            value={gap}
            onChange={(e) => {
              setGap(e.target.value);
              setFeedback(null);
            }}
          />
          <fieldset className="reserve-actions">
            <legend>Decisión ante el imprevisto</legend>
            {Object.entries(actions).map(([key, label]) => (
              <label key={key}>
                <input
                  type="radio"
                  name="reserve-decision"
                  value={key}
                  checked={action === key}
                  onChange={() => {
                    setAction(key);
                    setFeedback(null);
                  }}
                />
                {label}
              </label>
            ))}
          </fieldset>
          {evidence.field}
          {feedback === "invalid" && (
            <p role="alert">
              {evidence.missing && "Elige un fundamento. "}
              {m.decimals === 2
                ? "Escribe ambos importes en " +
                  m.plural +
                  " con hasta dos decimales, sin separadores de miles ni valores negativos, y elige una decisión."
                : "Escribe ambos importes en " +
                  m.plural +
                  " sin decimales ni valores negativos y elige una decisión."}
            </p>
          )}
          <button className="primary">Comprobar mi decisión</button>
        </form>
      )}
    </>
  );
}
/** `country` es el id del paquete de país elegido en el juego («neutro» por defecto). */
export function ReserveModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const m = country ? moduleMoney(packById(country)) : caseMoney;
  return (
    <div className="reserve-course">
      <Course
        {...props}
        content={courseContent(m)}
        cover={<ReserveCover m={m} />}
        practice={(openCase) => <Practice m={m} openCase={openCase} />}
        assessment={(diagnostic, grade, exit) => (
          <Assessment m={m} diagnostic={diagnostic} grade={grade} exit={exit} />
        )}
      />
    </div>
  );
}
