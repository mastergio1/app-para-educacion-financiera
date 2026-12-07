import { useEffect, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { parseCents, usd } from "./fees";
import {
  applyEntry,
  balanceCases,
  diagnosticCase,
  closingBalances,
  practiceOpening,
  practiceRate,
  totalUsdCents,
} from "./ledger";
import type { Account, Balances, BolivarAccount, Entry, Rate } from "./ledger";
import "./ledger.css";

const names = {
  bank: "Cuenta bancaria",
  cash: "Efectivo en Bs",
  usd: "Efectivo en US$",
} as const;
const accounts = Object.keys(names) as Account[];
const numbers = new Intl.NumberFormat("es-VE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dates = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function bs(cents: number) {
  return "Bs " + numbers.format(cents / 100);
}
function money(account: Account, cents: number) {
  return account === "usd" ? usd(cents) : bs(cents);
}
function rateLine(rate: Rate) {
  return (
    "US$1 = " +
    bs(rate.bsCentsPerUsd) +
    " · " +
    dates.format(new Date(rate.date + "T00:00:00Z"))
  );
}
function describe(entry: Entry) {
  if (entry.kind === "transfer")
    return (
      "Transferencia de " +
      bs(entry.amount) +
      " de " +
      names[entry.from].toLowerCase() +
      " a " +
      names[entry.to].toLowerCase()
    );
  return (
    (entry.kind === "income" ? "Ingreso" : "Gasto") +
    " de " +
    money(entry.account, entry.amount) +
    " en " +
    names[entry.account].toLowerCase()
  );
}
function Statement({
  balances,
  rate,
  title,
  showTotal = true,
}: {
  balances: Balances;
  rate: Rate;
  title: string;
  showTotal?: boolean;
}) {
  return (
    <section className="statement" aria-label={title}>
      <h2>{title}</h2>
      <dl>
        {accounts.map((key) => (
          <div key={key}>
            <dt>{names[key]}</dt>
            <dd>{money(key, balances[key])}</dd>
          </div>
        ))}
        {showTotal && (
          <div className="statement-total">
            <dt>Total equivalente</dt>
            <dd>{usd(totalUsdCents(balances, rate))}</dd>
          </div>
        )}
      </dl>
      <p>
        Tasa ficticia del ejercicio
        <br />
        <strong>{rateLine(rate)}</strong>
      </p>
    </section>
  );
}

const lessons = [
  {
    title: "Ubica tus saldos",
    body: "Separa lo que tienes por cuenta y por moneda. Si pagas la compra con billetes, cambia el efectivo. Tu cuenta bancaria conserva su saldo.",
    example: "Bs 200,00 − Bs 100,00 = Bs 100,00",
    note: "Después de pagar Bs 100,00 en efectivo, sigues teniendo Bs 800,00 en el banco y US$10,00 en billetes.",
  },
  {
    title: "Sigue la transferencia",
    body: "Ahora retiras Bs 250,00 del banco y los guardas en tu cartera. Registra una salida de la cuenta bancaria y una entrada por el mismo importe en efectivo.",
    example: "Banco: Bs 550,00 · Efectivo: Bs 350,00",
    note: "Antes del retiro tenías Bs 900,00 entre banco y efectivo. Después tienes los mismos Bs 900,00. En este caso la transferencia es entre cuentas propias, en una misma moneda y sin comisión.",
  },
  {
    title: "Expresa el total en una moneda",
    body: "Suma primero los bolívares. Para expresarlos en dólares, divide ese subtotal por la cantidad de bolívares que equivale a un dólar en la fecha del ejercicio. Luego suma tus dólares.",
    example: "Bs 900,00 ÷ 50 = US$18,00",
    note: "Con los US$10,00 que ya tenías, el total equivalente es US$28,00. La conversión sirve para leer el saldo conjunto; las cuentas conservan sus monedas.",
  },
] as const;

function Practice({ onChallenge }: { onChallenge: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [kind, setKind] = useState<Entry["kind"]>("expense");
  const [account, setAccount] = useState<Account>("cash");
  const [from, setFrom] = useState<BolivarAccount>("bank");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const balances = entries.reduce(applyEntry, practiceOpening);
  const source = kind === "transfer" ? from : account;
  const other = from === "bank" ? "cash" : "bank";
  function record(event: FormEvent) {
    event.preventDefault();
    const cents = parseCents(amount);
    if (cents === null) {
      setError("Escribe el importe con un máximo de dos decimales.");
      return;
    }
    const entry: Entry =
      kind === "transfer"
        ? { kind, from, to: other, amount: cents }
        : { kind, account, amount: cents };
    try {
      applyEntry(balances, entry);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Revisa el movimiento.");
      return;
    }
    setEntries([...entries, entry]);
    setError("");
    setAmount("");
  }
  return (
    <>
      <div className="ledger-grid">
        <form className="ledger-form" onSubmit={record}>
          <h2>Registrar en el cuaderno</h2>
          <label htmlFor="ledger-kind">Movimiento</label>
          <select
            id="ledger-kind"
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as Entry["kind"]);
              setError("");
              setAmount("");
            }}
          >
            <option value="expense">Gasto</option>
            <option value="income">Ingreso</option>
            <option value="transfer">Transferencia propia</option>
          </select>
          {kind === "transfer" ? (
            <>
              <label htmlFor="ledger-source">Cuenta de origen</label>
              <select
                id="ledger-source"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value as BolivarAccount);
                  setError("");
                }}
              >
                <option value="bank">{names.bank}</option>
                <option value="cash">{names.cash}</option>
              </select>
              <p>Cuenta de destino: {names[other]}.</p>
            </>
          ) : (
            <>
              <label htmlFor="ledger-account">Cuenta</label>
              <select
                id="ledger-account"
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value as Account);
                  setError("");
                  setAmount("");
                }}
              >
                {accounts.map((key) => (
                  <option key={key} value={key}>
                    {names[key]}
                  </option>
                ))}
              </select>
            </>
          )}
          <label htmlFor="ledger-amount">
            Importe en {source === "usd" ? "US$" : "Bs"}
          </label>
          <input
            id="ledger-amount"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
          />
          {error && <p role="alert">{error}</p>}
          <button className="primary">Registrar movimiento</button>
        </form>
        <div aria-live="polite">
          <Statement
            title="Saldos de práctica"
            balances={balances}
            rate={practiceRate}
          />
        </div>
      </div>
      {entries.length > 0 && (
        <section className="ledger-journal">
          <h2>Movimientos registrados</h2>
          <ol>
            {entries.map((e, i) => (
              <li key={i}>{describe(e)}</li>
            ))}
          </ol>
          <button
            className="textbtn"
            onClick={() => {
              setEntries(entries.slice(0, -1));
              setError("");
            }}
          >
            Deshacer último movimiento
          </button>
        </section>
      )}
      <p className="meta">
        Esta práctica se reinicia al salir. Tu avance en las lecciones y el reto
        se guarda en este navegador.
      </p>
      <button className="primary" onClick={onChallenge}>
        Resolver el caso <span aria-hidden="true">→</span>
      </button>
    </>
  );
}

function Assessment({
  diagnostic,
  onGraded,
  onExit,
}: {
  diagnostic: boolean;
  onGraded: (correct: boolean) => void;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [bank, setBank] = useState("");
  const [total, setTotal] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | "invalid" | null>(
    null,
  );
  const c = diagnostic ? diagnosticCase : balanceCases[index],
    end = closingBalances(c),
    equivalent = totalUsdCents(end, c.rate);
  function grade(event: FormEvent) {
    event.preventDefault();
    const a = parseCents(bank),
      b = parseCents(total);
    if (a === null || b === null) {
      setResult("invalid");
      return;
    }
    const correct = a === end.bank && b === equivalent;
    setResult(correct ? "right" : "wrong");
    onGraded(correct);
  }
  const feedbackTitle = diagnostic
    ? result === "right"
      ? "Ya identificas los saldos"
      : "Empieza con las microlecciones"
    : result === "right"
      ? "Saldo reconstruido"
      : "Revisa tus saldos";
  return (
    <>
      <div className="ledger-grid">
        <Statement
          title="Saldos de apertura"
          balances={c.opening}
          rate={c.rate}
          showTotal={false}
        />
        <section className="ledger-journal">
          <h2>Movimientos del día</h2>
          <ol>
            {c.entries.map((e, i) => (
              <li key={i}>{describe(e)}</li>
            ))}
          </ol>
          <p className="meta">
            {diagnostic
              ? "Caso inicial ficticio"
              : "Caso ficticio " + (index + 1)}
            . Todas las operaciones corresponden a la fecha indicada.
            Transferencias sin comisión.
          </p>
        </section>
      </div>
      {result === "right" || result === "wrong" ? (
        <section className="feedback" role="status">
          <h2>{feedbackTitle}</h2>
          <p>
            La cuenta bancaria cierra con <strong>{bs(end.bank)}</strong> y
            quedan {bs(end.cash)} en efectivo. La transferencia ya está
            reflejada en ambas cuentas. En conjunto suman{" "}
            {bs(end.bank + end.cash)}.
          </p>
          <p>
            Al dividir el subtotal entre{" "}
            {numbers.format(c.rate.bsCentsPerUsd / 100)} Bs/US$ y añadir{" "}
            {usd(end.usd)}, obtienes <strong>{usd(equivalent)}</strong>.
          </p>
          {diagnostic || result === "right" ? (
            <button className="primary" onClick={onExit}>
              Volver al módulo
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                setIndex((index + 1) % balanceCases.length);
                setBank("");
                setTotal("");
                setResult(null);
              }}
            >
              Intentar otro caso
            </button>
          )}
        </section>
      ) : (
        <form className="ledger-form" onSubmit={grade}>
          <h2>Reconstruye el cierre</h2>
          <p>
            {diagnostic
              ? "Este primer caso registra tu punto de partida. La competencia se evalúa después en un caso distinto."
              : "Para lograr la competencia, calcula correctamente ambos saldos."}{" "}
            Redondea el total a dos decimales.
          </p>
          <label htmlFor="answer-bank">Saldo final del banco en Bs</label>
          <input
            id="answer-bank"
            inputMode="decimal"
            autoComplete="off"
            value={bank}
            onChange={(e) => {
              setBank(e.target.value);
              setResult(null);
            }}
          />
          <label htmlFor="answer-total">Total equivalente en US$</label>
          <input
            id="answer-total"
            inputMode="decimal"
            autoComplete="off"
            value={total}
            onChange={(e) => {
              setTotal(e.target.value);
              setResult(null);
            }}
          />
          {result === "invalid" && (
            <p role="alert">
              Introduce los dos saldos con un máximo de dos decimales.
            </p>
          )}
          <button className="primary">Comprobar saldos</button>
        </form>
      )}
    </>
  );
}

type Stage = "overview" | "lesson" | "practice" | "assessment" | "diagnostic";
export function LedgerModule({
  titleRef,
  read,
  mastered,
  diagnosed,
  onDiagnostic,
  onLesson,
  onMastered,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  read: boolean[];
  mastered: boolean;
  diagnosed: boolean;
  onDiagnostic: (correct: boolean) => void;
  onLesson: (index: number) => void;
  onMastered: () => void;
}) {
  const [stage, setStage] = useState<Stage>("overview");
  const [lesson, setLesson] = useState(0);
  const next = read.indexOf(false);
  const count = read.filter(Boolean).length;
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage, lesson, titleRef]);
  function start(index: number) {
    setLesson(index);
    setStage("lesson");
  }
  const titleProps = { ref: titleRef, tabIndex: -1 };
  if (stage === "overview")
    return (
      <article className="ledger-module">
        <div className="ledger-cover">
          <div>
            <p className="eyebrow">ORGANIZA · MÓDULO 01</p>
            <h1 {...titleProps}>¿Dónde está mi plata?</h1>
            <p className="dek">
              Sigue tu dinero del banco a la cartera y descubre cuánto tienes en
              total cuando usas dos monedas.
            </p>
            <button
              className="primary"
              onClick={() => (next === -1 ? setStage("practice") : start(next))}
            >
              {next === -1
                ? "Volver a la práctica"
                : count
                  ? "Continuar las lecciones"
                  : "Empezar las lecciones"}{" "}
              <span aria-hidden="true">→</span>
            </button>
            {!diagnosed && !count && !mastered && (
              <div>
                <button
                  className="textbtn"
                  onClick={() => setStage("diagnostic")}
                >
                  Hacer diagnóstico inicial
                </button>
              </div>
            )}
            <p className="meta">3 microlecciones · Dinero ficticio</p>
          </div>
          <Statement
            title="Tu cuaderno de ejemplo"
            balances={practiceOpening}
            rate={practiceRate}
          />
        </div>
        <div className="lower">
          <section>
            <h2>Dentro del módulo</h2>
            {lessons.map((l, i) => (
              <button className="row" key={l.title} onClick={() => start(i)}>
                <span className="index">0{i + 1}</span>
                <span>{l.title}</span>
                <span className="end" aria-hidden="true">
                  {read[i] ? "✓" : "→"}
                </span>
              </button>
            ))}
          </section>
          <aside>
            <h2>Reconstruir un saldo</h2>
            <p>
              {mastered
                ? "Ya resolviste correctamente el caso práctico."
                : "Calcula el saldo de una cuenta y el valor conjunto de tus tres cuentas en un caso nuevo."}
            </p>
            <button className="textbtn" onClick={() => setStage("assessment")}>
              Ir al reto →
            </button>
          </aside>
        </div>
      </article>
    );
  const item = lessons[lesson];
  return (
    <article className="ledger-module ledger-work">
      <p className="eyebrow">
        ORGANIZA ·{" "}
        {stage === "lesson"
          ? "LECCIÓN " + (lesson + 1) + " DE 3"
          : stage === "practice"
            ? "PRÁCTICA GUIADA"
            : stage === "diagnostic"
              ? "DIAGNÓSTICO INICIAL"
              : "RETO PRÁCTICO"}
      </p>
      <h1 {...titleProps}>
        {stage === "lesson"
          ? item.title
          : stage === "practice"
            ? "Prueba tus movimientos"
            : "¿Cuánto queda al cierre?"}
      </h1>
      {stage === "lesson" ? (
        <>
          <p className="dek">{item.body}</p>
          <div className="calculation">
            <span>Cuaderno ficticio · 7 de diciembre de 2026</span>
            <strong>{item.example}</strong>
          </div>
          <p>{item.note}</p>
          {lesson === 2 && (
            <p className="meta">Tasa ficticia: {rateLine(practiceRate)}.</p>
          )}
          <button
            className="primary"
            onClick={() => {
              onLesson(lesson);
              if (lesson < 2) setLesson(lesson + 1);
              else setStage("practice");
            }}
          >
            {lesson < 2 ? "Siguiente lección" : "Abrir práctica"}{" "}
            <span aria-hidden="true">→</span>
          </button>
        </>
      ) : stage === "practice" ? (
        <>
          <p>
            Empieza con los saldos de apertura. Registra un gasto de Bs 100 en
            efectivo y luego mueve Bs 250 del banco a la cartera. Observa qué
            cambia en el total.
          </p>
          <Practice onChallenge={() => setStage("assessment")} />
        </>
      ) : (
        <Assessment
          diagnostic={stage === "diagnostic"}
          onGraded={(correct) => {
            if (stage === "diagnostic") onDiagnostic(correct);
            else if (correct) onMastered();
          }}
          onExit={() => setStage("overview")}
        />
      )}
      <div>
        <button className="back" onClick={() => setStage("overview")}>
          ← Índice del módulo
        </button>
      </div>
    </article>
  );
}
