import { useEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { bankCases, openingBank, openingShock, simulateBank } from "./bank";
import type { Balance } from "./bank";
import { DollarMoneyContext, useDollarMoney } from "./dollarMoney";
import { useCaseMoney } from "./CurrencyChoice";
import "./bank.css";

function BalanceSheet({
  bank,
  closing = false,
}: {
  bank: Balance;
  closing?: boolean;
}) {
  const money = useDollarMoney();
  const dollars = (n: number) => money.short(n * 100);
  const rows = [
    ["Efectivo", bank.cash],
    ["Créditos por cobrar", bank.loans],
    ["Depósitos por devolver", bank.deposits],
    ["Deuda por financiamiento", bank.debt],
    [closing ? "Patrimonio final" : "Patrimonio inicial", bank.equity],
  ] as const;
  return (
    <dl className="bank-ledger">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{dollars(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function BankChallenge({ onMastered }: { onMastered: () => void }) {
  const money = useDollarMoney();
  const dollars = (n: number) => money.short(n * 100);
  const [active, setActive] = useState(false);
  const [caseNumber, setCaseNumber] = useState(0);
  const [pending, setPending] = useState("");
  const [equity, setEquity] = useState("");
  const [grade, setGrade] = useState<"wrong" | "right" | "invalid" | null>(
    null,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active) heading.current?.focus();
  }, [active, caseNumber]);
  const current = bankCases[caseNumber];
  const closing = simulateBank(current.bank, current.shock);
  function submit(event: FormEvent) {
    event.preventDefault();
    const answerPending = money.parse(pending);
    const answerEquity = money.parse(equity);
    if (answerPending === null || answerEquity === null) {
      setGrade("invalid");
      return;
    }
    const correct =
      answerPending === 100 * closing.pending &&
      answerEquity === 100 * closing.equity;
    setGrade(correct ? "right" : "wrong");
    if (correct) onMastered();
  }
  function retry() {
    setCaseNumber((caseNumber + 1) % bankCases.length);
    setPending("");
    setEquity("");
    setGrade(null);
  }
  return (
    <section className="bank-exam">
      <p className="eyebrow">RETO PRÁCTICO</p>
      <h2 ref={heading} tabIndex={-1}>
        {active ? "Diagnostica otro banco" : "Pon a prueba tu diagnóstico"}
      </h2>
      {!active ? (
        <>
          <p>
            Calcula cuánto queda por pagar hoy y cuánto patrimonio conserva otro
            banco.
          </p>
          <button className="primary" onClick={() => setActive(true)}>
            Resolver un caso nuevo
          </button>
        </>
      ) : (
        <>
          <p className="meta">
            Caso ficticio {current.id} · versión 1 · importes en {money.symbol}
          </p>
          <BalanceSheet bank={current.bank} />
          <p>
            Hoy sus clientes solicitan{" "}
            <strong>{dollars(current.shock.withdrawals)}</strong> en retiros. El
            banco recibe un préstamo de{" "}
            <strong>{dollars(current.shock.borrowing)}</strong> y reconoce una
            pérdida de <strong>{dollars(current.shock.creditLoss)}</strong> en
            créditos.
          </p>
          {grade === "right" || grade === "wrong" ? (
            <div className="feedback" role="status">
              <h3>
                {grade === "right"
                  ? "Diagnóstico correcto"
                  : "Revisa tu diagnóstico"}
              </h3>
              <p>
                Con efectivo y financiamiento reúne{" "}
                {dollars(current.bank.cash + current.shock.borrowing)}. Paga{" "}
                {dollars(closing.paid)} y quedan {dollars(closing.pending)}{" "}
                pendientes. El patrimonio pasa de {dollars(current.bank.equity)}{" "}
                a {dollars(closing.equity)} por la pérdida en créditos.
              </p>
              <button className="textbtn" onClick={retry}>
                {grade === "right"
                  ? "Practicar otra variante"
                  : "Intentar otro caso"}{" "}
                →
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="bank-pending">
                Retiros pendientes en {money.symbol}
              </label>
              <input
                id="bank-pending"
                type="text"
                value={pending}
                onChange={(e) => setPending(e.target.value)}
                autoComplete="off"
              />
              <label htmlFor="bank-equity">
                Patrimonio final en {money.symbol}
              </label>
              <input
                id="bank-equity"
                type="text"
                value={equity}
                onChange={(e) => setEquity(e.target.value)}
                autoComplete="off"
                aria-describedby="bank-sign"
              />
              <p id="bank-sign" className="meta">
                Usa el signo menos si las obligaciones superan los activos.
              </p>
              {grade === "invalid" && (
                <p role="alert">
                  Introduce ambos importes con un máximo de dos decimales.
                </p>
              )}
              <button className="primary">Comprobar diagnóstico</button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

/** `country`: el laboratorio va en la moneda del país, o en dólares si la persona lo prefiere. */
export function BankLab({
  titleRef,
  onMastered,
  country,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  onMastered: () => void;
  country?: string;
}) {
  const { money, choice } = useCaseMoney(country);
  const dollars = (n: number) => money.short(n * 100);
  const [shock, setShock] = useState(openingShock);
  const baseline = simulateBank(openingBank, {
    ...openingShock,
    withdrawals: shock.withdrawals,
  });
  const end = simulateBank(openingBank, shock);
  const comparison = [
    ["Retiros pagados", baseline.paid, end.paid],
    ["Retiros pendientes", baseline.pending, end.pending],
    ["Patrimonio al cierre", baseline.equity, end.equity],
  ] as const;
  return (
    <DollarMoneyContext.Provider value={money}>
      <article className="bank-lab">
        {choice}
        <div className="bank-intro">
          <div>
            <p className="eyebrow">PRACTICA · LABORATORIO BANCARIO</p>
            <h1 ref={titleRef} tabIndex={-1}>
              ¿Alcanza el efectivo?
            </h1>
            <p className="dek">
              {money.text(
                "Un banco tiene US$200 en caja. Hoy sus clientes quieren retirar US$350.",
              )}{" "}
              Explora qué puede pagar y qué ocurre cuando parte de sus créditos
              pierde valor.
            </p>
            <p className="meta">Dinero ficticio · Semilla B01 · Versión 1</p>
          </div>
          <section className="opening">
            <h2>Balance de apertura</h2>
            <BalanceSheet bank={openingBank} />
          </section>
        </div>
        <div className="bank-grid">
          <section className="bank-controls">
            <h2>Ajusta el escenario</h2>
            <label htmlFor="bank-withdraw">
              Retiros solicitados{" "}
              <output htmlFor="bank-withdraw">
                {dollars(shock.withdrawals)}
              </output>
            </label>
            <input
              id="bank-withdraw"
              type="range"
              min="0"
              max={openingBank.deposits}
              step="50"
              value={shock.withdrawals}
              aria-valuetext={dollars(shock.withdrawals)}
              onChange={(e) =>
                setShock({ ...shock, withdrawals: Number(e.target.value) })
              }
            />
            <div className="range-ends">
              <span>{dollars(0)}</span>
              <span>{dollars(openingBank.deposits)}</span>
            </div>
            <label htmlFor="bank-funding">Financiación recibida</label>
            <select
              id="bank-funding"
              value={shock.borrowing}
              onChange={(e) =>
                setShock({ ...shock, borrowing: Number(e.target.value) })
              }
            >
              {[0, 100, 200, 300].map((n) => (
                <option value={n} key={n}>
                  {dollars(n)}
                </option>
              ))}
            </select>
            <label htmlFor="bank-loss">Pérdida en créditos</label>
            <select
              id="bank-loss"
              value={shock.creditLoss}
              onChange={(e) =>
                setShock({ ...shock, creditLoss: Number(e.target.value) })
              }
            >
              {[0, 50, 100, 150, 300].map((n) => (
                <option value={n} key={n}>
                  {dollars(n)}
                </option>
              ))}
            </select>
            <button className="textbtn" onClick={() => setShock(openingShock)}>
              Restablecer escenario
            </button>
          </section>
          <section className="bank-result" aria-label="Escenario ajustado">
            <h2>Resultado del día</h2>
            <div aria-live="polite" aria-atomic="true">
              <p className="bank-axis">Liquidez · capacidad de pagar hoy</p>
              <h3>
                {end.pending > 0
                  ? "Quedan " + dollars(end.pending) + " por pagar"
                  : shock.withdrawals === 0
                    ? "Sin retiros solicitados"
                    : "Todos los retiros se pagan"}
              </h3>
              <p>
                La caja inicial y el préstamo suman{" "}
                {dollars(openingBank.cash + shock.borrowing)}. Tras pagar los
                retiros quedan {dollars(end.cash)} en efectivo.
              </p>
              <p className="bank-axis">
                Solvencia · activos frente a obligaciones
              </p>
              <h3>
                {end.equity > 0
                  ? "Patrimonio positivo"
                  : end.equity === 0
                    ? "Patrimonio en cero"
                    : "Patrimonio negativo"}
              </h3>
              <p>
                Los activos suman {dollars(end.assets)} y las obligaciones{" "}
                {dollars(end.liabilities)}. Su diferencia es{" "}
                {dollars(end.equity)}.
              </p>
            </div>
            <table className="bank-compare">
              <caption>Comparación con los mismos retiros</caption>
              <thead>
                <tr>
                  <td />
                  <th scope="col">Base</th>
                  <th scope="col">Ajustado</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map(([label, base, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{dollars(base)}</td>
                    <td>{dollars(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="meta">
              El caso base conserva los créditos a su valor inicial y prescinde
              de financiamiento nuevo.
            </p>
          </section>
        </div>
        <details className="bank-details">
          <summary>Supuestos y balance al cierre</summary>
          <p>
            Semilla fija B01 · modelo v1. Cada ajuste parte del mismo balance
            inicial. Los importes son {money.local ? money.name : "dólares"}{" "}
            enteros ficticios. Los créditos siguen inmovilizados durante el día.
            El préstamo entra en caja y crea una deuda por igual importe. Los
            retiros pendientes siguen dentro de los depósitos. La pérdida en
            créditos reduce su valor contable.
          </p>
          <BalanceSheet bank={end} closing />
          <p>
            El modelo ilustra liquidez y solvencia contable. Omite intereses,
            ventas de activos y reglas regulatorias. Un resultado negativo no
            establece una quiebra legal ni estima la probabilidad de quiebra de
            un banco real.
          </p>
        </details>
        <BankChallenge onMastered={onMastered} />
      </article>
    </DollarMoneyContext.Provider>
  );
}
