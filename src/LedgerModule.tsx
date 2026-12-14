import { useCaseEvidence, evidenceChecks } from "./curriculum/CaseEvidence";
import { useState } from "react";
import type { FormEvent } from "react";
import { parseCents } from "./fees";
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
import { Course } from "./Course";
import type { CourseProgress } from "./Course";
import { packById } from "./game/locale";
import {
  caseMoney,
  localBalances,
  localLedgerCase,
  localRate,
  moduleMoney,
} from "./localMoney";
import type { ModuleMoney } from "./localMoney";

function accountNames(m: ModuleMoney) {
  return {
    bank: "Cuenta bancaria",
    cash: "Efectivo en " + m.symbol,
    usd: "Efectivo en US$",
  } as const;
}
const accounts: Account[] = ["bank", "cash", "usd"];
const dates = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function money(m: ModuleMoney, account: Account, minor: number) {
  return account === "usd" ? m.usd(minor) : m.format(minor);
}
/** Tasa en unidades menores locales por US$ (el campo conserva su nombre). */
function rateLine(m: ModuleMoney, rate: Rate) {
  return (
    "US$1 = " +
    m.format(rate.bsCentsPerUsd) +
    " · " +
    dates.format(new Date(rate.date + "T00:00:00Z"))
  );
}
function describe(m: ModuleMoney, entry: Entry) {
  const names = accountNames(m);
  if (entry.kind === "transfer")
    return (
      "Transferencia de " +
      m.format(entry.amount) +
      " de " +
      names[entry.from].toLowerCase() +
      " a " +
      names[entry.to].toLowerCase()
    );
  return (
    (entry.kind === "income" ? "Ingreso" : "Gasto") +
    " de " +
    money(m, entry.account, entry.amount) +
    " en " +
    names[entry.account].toLowerCase()
  );
}
function Statement({
  m,
  balances,
  rate,
  title,
  showTotal = true,
}: {
  m: ModuleMoney;
  balances: Balances;
  rate: Rate;
  title: string;
  showTotal?: boolean;
}) {
  const names = accountNames(m);
  return (
    <section className="statement" aria-label={title}>
      <h2>{title}</h2>
      <dl>
        {accounts.map((key) => (
          <div key={key}>
            <dt>{names[key]}</dt>
            <dd>{money(m, key, balances[key])}</dd>
          </div>
        ))}
        {showTotal && (
          <div className="statement-total">
            <dt>Total equivalente</dt>
            <dd>{m.usd(totalUsdCents(balances, rate))}</dd>
          </div>
        )}
      </dl>
      <p>
        Tasa ficticia del ejercicio
        <br />
        <strong>{rateLine(m, rate)}</strong>
      </p>
    </section>
  );
}

// Los importes del caso están escritos en bolívares (tasa base Bs 50 por US$).
function lessons(m: ModuleMoney) {
  const b = m.bsFull;
  return [
    {
      title: "Ubica tus saldos",
      body: "Separa lo que tienes por cuenta y por moneda. Si pagas la compra con billetes, cambia el efectivo. Tu cuenta bancaria conserva su saldo.",
      example: b(200) + " − " + b(100) + " = " + b(100),
      note:
        "Después de pagar " +
        b(100) +
        " en efectivo, sigues teniendo " +
        b(800) +
        " en el banco y " +
        m.usd(1000) +
        " en billetes.",
    },
    {
      title: "Sigue la transferencia",
      body:
        "Ahora retiras " +
        b(250) +
        " del banco y los guardas en tu cartera. Registra una salida de la cuenta bancaria y una entrada por el mismo importe en efectivo.",
      example: "Banco: " + b(550) + " · Efectivo: " + b(350),
      note:
        "Antes del retiro tenías " +
        b(900) +
        " entre banco y efectivo. Después tienes los mismos " +
        b(900) +
        ". En este caso la transferencia es entre cuentas propias, en una misma moneda y sin comisión.",
    },
    {
      title: "Expresa el total en una moneda",
      detail: "Tasa ficticia: " + rateLine(m, localRate(practiceRate, m)) + ".",
      body:
        "Suma primero los " +
        m.plural +
        ". Para expresarlos en dólares, divide ese subtotal por la cantidad de " +
        m.plural +
        " que equivale a un dólar en la fecha del ejercicio. Luego suma tus dólares.",
      example:
        b(900) +
        " ÷ " +
        m.rateShort(m.minor(practiceRate.bsCentsPerUsd)) +
        " = " +
        m.usd(1800),
      note:
        "Con los " +
        m.usd(1000) +
        " que ya tenías, el total equivalente es " +
        m.usd(2800) +
        ". La conversión sirve para leer el saldo conjunto; las cuentas conservan sus monedas.",
    },
  ] as const;
}

function Practice({
  m,
  onChallenge,
}: {
  m: ModuleMoney;
  onChallenge: () => void;
}) {
  const names = accountNames(m);
  const opening = localBalances(practiceOpening, m);
  const rate = localRate(practiceRate, m);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [kind, setKind] = useState<Entry["kind"]>("expense");
  const [account, setAccount] = useState<Account>("cash");
  const [from, setFrom] = useState<BolivarAccount>("bank");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const balances = entries.reduce(applyEntry, opening);
  const source = kind === "transfer" ? from : account;
  const other = from === "bank" ? "cash" : "bank";
  function record(event: FormEvent) {
    event.preventDefault();
    const inUsd = kind !== "transfer" && account === "usd";
    const cents = inUsd ? parseCents(amount) : m.parse(amount);
    if (cents === null) {
      setError(
        inUsd || m.decimals === 2
          ? "Escribe el importe con un máximo de dos decimales."
          : "Escribe el importe sin decimales.",
      );
      return;
    }
    const entry: Entry =
      kind === "transfer"
        ? { kind, from, to: other, amount: cents }
        : { kind, account, amount: cents };
    try {
      applyEntry(balances, entry);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Revisa el movimiento.";
      // El límite del motor son 10⁸ unidades menores: sin decimales, cien millones.
      setError(
        m.decimals === 0 && !inUsd
          ? message.replace("un millón", "cien millones")
          : message,
      );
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
            Importe en {source === "usd" ? "US$" : m.symbol}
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
            m={m}
            title="Saldos de práctica"
            balances={balances}
            rate={rate}
          />
        </div>
      </div>
      {entries.length > 0 && (
        <section className="ledger-journal">
          <h2>Movimientos registrados</h2>
          <ol>
            {entries.map((e, i) => (
              <li key={i}>{describe(m, e)}</li>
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
  m,
  diagnostic,
  onGraded,
  onExit,
}: {
  m: ModuleMoney;
  diagnostic: boolean;
  onGraded: (correct: boolean) => void;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const evidence = useCaseEvidence(evidenceChecks.balances, index, !diagnostic);
  const [bank, setBank] = useState("");
  const [total, setTotal] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | "invalid" | null>(
    null,
  );
  const c = localLedgerCase(
      diagnostic ? diagnosticCase : balanceCases[index],
      m,
    ),
    end = closingBalances(c),
    equivalent = totalUsdCents(end, c.rate);
  function grade(event: FormEvent) {
    event.preventDefault();
    const a = m.parse(bank),
      b = parseCents(total);
    if (a === null || b === null || evidence.missing) {
      setResult("invalid");
      return;
    }
    const correct = a === end.bank && b === equivalent && evidence.correct;
    setResult(correct ? "right" : "wrong");
    onGraded(correct);
  }
  const feedbackTitle = diagnostic
    ? result === "right"
      ? "Ya identificas los saldos"
      : "Empieza con las lecciones"
    : result === "right"
      ? "Saldo reconstruido"
      : "Revisa tus saldos";
  return (
    <>
      <div className="ledger-grid">
        <Statement
          m={m}
          title="Saldos de apertura"
          balances={c.opening}
          rate={c.rate}
          showTotal={false}
        />
        <section className="ledger-journal">
          <h2>Movimientos del día</h2>
          <ol>
            {c.entries.map((e, i) => (
              <li key={i}>{describe(m, e)}</li>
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
          {evidence.feedback && (
            <p>
              <strong>
                Cálculo ·{" "}
                {m.matches(bank, end.bank) && parseCents(total) === equivalent
                  ? "correcto"
                  : "por revisar"}
              </strong>
            </p>
          )}
          {evidence.feedback}
          <h2>{feedbackTitle}</h2>
          <p>
            La cuenta bancaria cierra con <strong>{m.format(end.bank)}</strong>{" "}
            y quedan {m.format(end.cash)} en efectivo. La transferencia ya está
            reflejada en ambas cuentas. En conjunto suman{" "}
            {m.format(end.bank + end.cash)}.
          </p>
          <p>
            Al dividir el subtotal entre {m.rateNumber(c.rate.bsCentsPerUsd)}{" "}
            {m.symbol}/US$ y añadir {m.usd(end.usd)}, obtienes{" "}
            <strong>{m.usd(equivalent)}</strong>.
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
          <label htmlFor="answer-bank">
            Saldo final del banco en {m.symbol}
          </label>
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
          {evidence.field}
          {result === "invalid" && (
            <p role="alert">
              {evidence.missing && "Elige un fundamento. "}
              {m.decimals === 2
                ? "Introduce los dos saldos con un máximo de dos decimales."
                : "Introduce el saldo en " +
                  m.symbol +
                  " sin decimales y el total en US$ con un máximo de dos decimales."}
            </p>
          )}
          <button className="primary">Comprobar saldos</button>
        </form>
      )}
    </>
  );
}

const baseContent = {
  pillar: "Organiza" as const,
  number: "01",
  title: "¿Dónde está mi dinero?",
  intro:
    "Sigue tu dinero del banco a la cartera y descubre cuánto tienes en total cuando usas dos monedas.",
  skill: "Reconstruir un saldo",
  rubric:
    "Calcula el saldo de una cuenta y el valor conjunto de tus tres cuentas en un caso nuevo.",
  caption: "Cuaderno ficticio · 7 de diciembre de 2026",
  practiceTitle: "Prueba tus movimientos",
  assessmentTitle: "¿Cuánto queda al cierre?",
};

/** `country` es el id del paquete de país elegido en el juego («neutro» por defecto). */
export function LedgerModule({
  country,
  ...props
}: CourseProgress & { country?: string }) {
  const m = country ? moduleMoney(packById(country)) : caseMoney;
  return (
    <Course
      {...props}
      content={{ ...baseContent, lessons: lessons(m) }}
      cover={
        <Statement
          m={m}
          title="Tu cuaderno de ejemplo"
          balances={localBalances(practiceOpening, m)}
          rate={localRate(practiceRate, m)}
        />
      }
      practice={(openCase) => (
        <>
          <p>
            Empieza con los saldos de apertura. Registra un gasto de {m.bs(100)}{" "}
            en efectivo y luego mueve {m.bs(250)} del banco a la cartera.
            Observa qué cambia en el total.
          </p>
          <Practice m={m} onChallenge={openCase} />
        </>
      )}
      assessment={(diagnostic, grade, exit) => (
        <Assessment
          m={m}
          diagnostic={diagnostic}
          onGraded={grade}
          onExit={exit}
        />
      )}
    />
  );
}
