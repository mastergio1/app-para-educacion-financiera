import { useEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { bs, parseCents, usd } from "./fees";
import { localizeText } from "./curriculum/localize";
import { cleanAmount, labMoney, moduleMoney } from "./localMoney";
import type { ModuleMoney } from "./localMoney";
import { formatNumber, packById } from "./game/locale";
import {
  bondPrice,
  fxCases,
  fxExample,
  fxPosition,
  rateCases,
  rateExample,
} from "./marketLabs";
import type { FxScenario } from "./marketLabs";
import { DollarMoneyContext, useDollarMoney } from "./dollarMoney";
import type { DollarMoney } from "./dollarMoney";
import { useCaseMoney } from "./CurrencyChoice";

export const labRoutes = {
  bank: "#laboratorio-bancario",
  rates: "#laboratorio-tasas",
  fx: "#laboratorio-devaluacion",
} as const;
type Lab = keyof typeof labRoutes;
const labNames: Record<Lab, string> = {
  bank: "Liquidez bancaria",
  rates: "Tasas de interés",
  fx: "Devaluación",
};
export function LabNavigation({ current }: { current: Lab }) {
  return (
    <nav className="lab-nav" aria-label="Escenarios del laboratorio">
      {(Object.keys(labRoutes) as Lab[]).map((key) => (
        <a
          key={key}
          href={labRoutes[key]}
          aria-current={key === current ? "page" : undefined}
        >
          {labNames[key]}
        </a>
      ))}
    </nav>
  );
}
const numberFormat = new Intl.NumberFormat("es-VE", {
  maximumFractionDigits: 2,
});
function percentIn(bps: number, signed = false, money?: ModuleMoney) {
  const sign = bps < 0 ? "−" : signed && bps > 0 ? "+" : "";
  const value = Math.abs(bps) / 100;
  const number = money
    ? formatNumber(value, Number.isInteger(value) ? 0 : 2, money.pack.thousands, money.pack.groupFrom)
    : numberFormat.format(value);
  return sign + number + " %";
}
function percent(bps: number, signed = false) {
  return percentIn(bps, signed);
}
function term(years: number) {
  return years === 1 ? "1 año" : years + " años";
}
function Comparison({
  base,
  adjusted,
  baseLabel,
  adjustedLabel,
  format = usd,
}: {
  base: number;
  adjusted: number;
  baseLabel: string;
  adjustedLabel: string;
  format?: (cents: number) => string;
}) {
  const largest = Math.max(base, adjusted, 1);
  return (
    <dl className="lab-bars">
      {(
        [
          [baseLabel, base],
          [adjustedLabel, adjusted],
        ] as const
      ).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {format(value)}
            <span
              aria-hidden="true"
              className="lab-bar"
              style={{ width: (100 * value) / largest + "%" }}
            />
          </dd>
        </div>
      ))}
    </dl>
  );
}
function SelectControl({
  label,
  value,
  options,
  format,
  onChange,
}: {
  label: string;
  value: number;
  options: readonly number[];
  format: (n: number) => string;
  onChange: (n: number) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map((n) => (
          <option key={n} value={n}>
            {format(n)}
          </option>
        ))}
      </select>
    </label>
  );
}
type ScenarioProps = {
  titleRef: RefObject<HTMLHeadingElement | null>;
  onMastered: () => void;
  /** País del juego: el laboratorio de devaluación usa su moneda (Internacional, bolívares). */
  country?: string;
};
export function RatesLab({ titleRef, onMastered, country }: ScenarioProps) {
  const { money: dm, choice } = useCaseMoney(country);
  const [rate, setRate] = useState(rateExample.rate);
  const [years, setYears] = useState(rateExample.years);
  const base = bondPrice(rateExample.payment, rateExample.base, years);
  const adjusted = bondPrice(rateExample.payment, rate, years);
  return (
    <DollarMoneyContext.Provider value={dm}>
    <article className="bank-lab market-lab">
      {choice}
      <div className="bank-intro">
        <div>
          <p className="eyebrow">PRACTICA · TASAS DE INTERÉS</p>
          <h1 ref={titleRef} tabIndex={-1}>
            ¿Cuánto vale hoy el bono?
          </h1>
          <p className="dek">
            {dm.text("El banco tiene un bono con un único pago de US$110 al vencimiento.")}{" "}
            Cambia la tasa que exige el mercado y observa cuánto vale hoy ese
            mismo pago.
          </p>
          <p className="meta">Dinero ficticio · Semilla T01 · Versión 1</p>
        </div>
        <section className="opening">
          <h2>Condiciones del bono</h2>
          <dl className="bank-ledger">
            <div>
              <dt>Pago final pactado</dt>
              <dd>{dm.fmt(rateExample.payment)}</dd>
            </div>
            <div>
              <dt>Tasa anual de referencia</dt>
              <dd>{percent(rateExample.base)}</dd>
            </div>
            <div>
              <dt>Pagos intermedios</dt>
              <dd>Ninguno</dd>
            </div>
          </dl>
        </section>
      </div>
      <div className="bank-grid">
        <section className="bank-controls">
          <h2>Ajusta el escenario</h2>
          <SelectControl
            label="Tasa anual de mercado"
            value={rate}
            options={[0, 500, 1000, 1500, 2000, 2500]}
            format={percent}
            onChange={setRate}
          />
          <SelectControl
            label="Años hasta el pago"
            value={years}
            options={[1, 2]}
            format={term}
            onChange={setYears}
          />
          <button
            className="textbtn"
            onClick={() => {
              setRate(rateExample.rate);
              setYears(rateExample.years);
            }}
          >
            Restablecer escenario
          </button>
        </section>
        <section
          className="bank-result"
          aria-label="Comparación de precios"
          aria-live="polite"
          aria-atomic="true"
        >
          <h2>Precio de un bono hoy</h2>
          <Comparison
            base={base}
            adjusted={adjusted}
            baseLabel={"Referencia · " + percent(rateExample.base)}
            adjustedLabel={"Escenario · " + percent(rate)}
            format={dm.fmt}
          />
          <p>
            {rate === rateExample.base
              ? "Con la misma tasa y el mismo plazo, ambos precios coinciden."
              : rate > rateExample.base
                ? dm.text("Al exigir una tasa mayor, el mercado pagaría menos hoy por recibir los mismos US$110.")
                : dm.text("Al exigir una tasa menor, el mercado pagaría más hoy por recibir los mismos US$110.")}
          </p>
          <p className="meta">
            Ambas valoraciones usan {term(years)} hasta el vencimiento y se
            valoran en la misma fecha.
          </p>
        </section>
      </div>
      <details className="bank-details">
        <summary>Fórmula y supuestos del bono</summary>
        <p>
          Precio hoy = pago al vencimiento ÷ (1 + tasa anual) elevado al número
          de años. Para el cálculo, 25 % se escribe como 0,25. La tasa es
          efectiva anual y permanece fija en cada valoración.
        </p>
        <p>
          El bono se valora el 7 de diciembre de 2026 en este ejercicio.
          Seleccionar dos años compara bonos con ese plazo en ambos escenarios.
          El modelo supone pago íntegro, sin cupones, costos, impuestos ni
          riesgo de impago.{" "}
          {dm.local
            ? "Las cuentas se hacen en dólares y se muestran en " + dm.name + "; redondea el precio final al múltiplo de " + dm.short(1) + " más cercano."
            : "Redondea el precio final al centavo de dólar."}
        </p>
        <p>
          La relación entre tasas de mercado y precios de bonos de pago fijo se
          explica en este boletín educativo.{" "}
          <a href="https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-86">
            Consultar la fuente en Investor.gov
          </a>
          .
        </p>
      </details>
      <MarketChallenge mode="rates" onMastered={onMastered} />
    </article>
    </DollarMoneyContext.Provider>
  );
}

export function FxLab({ titleRef, onMastered, country }: ScenarioProps) {
  // Cotización inicial cercana a la del país (COP 4.800, MX$ 24, 1,20 €).
  const money = labMoney(moduleMoney(packById(country ?? "ve")));
  const t = (text: string) => localizeText(text, money);
  const lbs = (cents: number) => t(bs(cents));
  const usd = money.usd;
  const pct = (bps: number, signed = false) => percentIn(bps, signed, money);
  const capitalized = money.plural[0].toUpperCase() + money.plural.slice(1);
  const [localBps, setLocal] = useState(fxExample.localBps);
  const [closeQuote, setClose] = useState(fxExample.closeQuote);
  const input = { ...fxExample, localBps, closeQuote };
  const base = fxPosition({ ...input, closeQuote: fxExample.openQuote });
  const adjusted = fxPosition(input);
  return (
    <article className="bank-lab market-lab">
      <div className="bank-intro">
        <div>
          <p className="eyebrow">PRACTICA · DEVALUACIÓN</p>
          <h1 ref={titleRef} tabIndex={-1}>
            ¿Qué queda al cambiar de moneda?
          </h1>
          <p className="dek">
            {t(
              "El banco mantiene un activo en bolívares durante un año y mide el resultado en dólares. Prueba qué pasa cuando el activo crece y al cierre hacen falta más bolívares para comprar un dólar.",
            )}
          </p>
          <p className="meta">Dinero ficticio · Semilla D01 · Versión 1</p>
        </div>
        <section className="opening">
          <h2>Posición al inicio</h2>
          <dl className="bank-ledger">
            <div>
              <dt>Activo del banco</dt>
              <dd>{lbs(fxExample.capital)}</dd>
            </div>
            <div>
              <dt>Por US$1</dt>
              <dd>{lbs(fxExample.openQuote)}</dd>
            </div>
            <div>
              <dt>Valor equivalente</dt>
              <dd>{usd(adjusted.usdOpen)}</dd>
            </div>
          </dl>
        </section>
      </div>
      <div className="bank-grid">
        <section className="bank-controls">
          <h2>Ajusta el escenario</h2>
          <SelectControl
            label={t("Rendimiento local en Bs")}
            value={localBps}
            options={[-10000, -1000, 0, 1000, 2000]}
            format={(n) => pct(n, true)}
            onChange={setLocal}
          />
          <SelectControl
            label={money.pack.id === "ve" ? "Bs por US$1 al cierre" : `${capitalized} por US$1 al cierre`}
            value={closeQuote}
            options={[1000, 1200, 1500, 1800]}
            format={lbs}
            onChange={setClose}
          />
          <button
            className="textbtn"
            onClick={() => {
              setLocal(fxExample.localBps);
              setClose(fxExample.closeQuote);
            }}
          >
            Restablecer escenario
          </button>
        </section>
        <section
          className="bank-result"
          aria-label="Comparación en dólares"
          aria-live="polite"
          aria-atomic="true"
        >
          <h2>El mismo saldo al cierre</h2>
          <p>
            Tras el rendimiento local, el banco tiene{" "}
            <strong>{lbs(adjusted.localClose)}</strong>. Compara su valor en
            dólares con dos cotizaciones.
          </p>
          <Comparison
            base={base.usdClose}
            adjusted={adjusted.usdClose}
            baseLabel={"Al cambio inicial · " + lbs(fxExample.openQuote)}
            adjustedLabel={"Al cambio elegido · " + lbs(closeQuote)}
            format={usd}
          />
          <p>
            {t("El valor de un bolívar medido en dólares")}{" "}
            {closeQuote === fxExample.openQuote
              ? "se mantiene"
              : closeQuote > fxExample.openQuote
                ? "baja un " + pct(-adjusted.fxBps)
                : "sube un " + pct(adjusted.fxBps)}
            . El rendimiento total en US$ es{" "}
            <strong>{pct(adjusted.returnBps, true)}</strong> frente a los{" "}
            {usd(adjusted.usdOpen)} iniciales.
          </p>
        </section>
      </div>
      <details className="bank-details">
        <summary>Convención cambiaria y supuestos</summary>
        <p>
          {t(
            "La cotización indica cuántos bolívares compran US$1. Para convertir un saldo en Bs a dólares, se divide entre esa cotización. Un aumento de Bs 12 a Bs 15 por US$1 encarece el dólar un 25 % y reduce el valor en dólares del bolívar un 20 %.",
          )}
        </p>
        <p>
          Rendimiento en US$ = (1 + rendimiento local) × (cotización inicial ÷
          cotización final) − 1. Cada tasa se usa en forma decimal.{" "}
          {t(
            "Una apreciación del bolívar del 20 % y un rendimiento local del 10 % producen 1,20 × 1,10 − 1 = 32 % en US$.",
          )}
        </p>
        {money.pack.id === "es" && (
          <p>
            Escenario extremo para practicar: el euro rara vez pierde una
            quinta parte de su valor frente al dólar en un año.
          </p>
        )}
        <p>
          Periodo ficticio del 7 de diciembre de 2026 al 7 de diciembre de 2027.
          Se supone conversión disponible a la cotización elegida, sin costos,
          impuestos, flujos intermedios ni ajuste por inflación. Los importes y
          los porcentajes se redondean solo al mostrarse. Los resultados
          describen este activo individual.
        </p>
      </details>
      <MarketChallenge mode="fx" onMastered={onMastered} money={money} />
    </article>
  );
}

type MarketMode = "rates" | "fx";
const rateReasons = {
  up: "Baja la tasa exigida y sube el precio.",
  down: "Sube la tasa exigida y baja el precio.",
  same: "La tasa y el precio se mantienen.",
};
const fxReasons = {
  weaker: "Pierde valor frente al dólar.",
  stronger: "Gana valor frente al dólar.",
  same: "Mantiene su valor frente al dólar.",
};
function rateQuestion(s: (typeof rateCases)[number], dm: DollarMoney) {
  const usd = dm.fmt;
  const amount = bondPrice(s.payment, s.rate, s.years);
  const base = bondPrice(s.payment, s.base, s.years);
  return {
    id: s.id,
    amount,
    reason: s.rate > s.base ? "down" : s.rate < s.base ? "up" : "same",
    prompt:
      "Un bono paga " +
      usd(s.payment) +
      " una sola vez dentro de " +
      term(s.years) +
      ". En la misma fecha, compara una tasa anual de referencia de " +
      percent(s.base) +
      " con una tasa ajustada de " +
      percent(s.rate) +
      ".",
    explanation:
      "Al descontar el mismo pago durante " +
      term(s.years) +
      ", el precio de referencia es " +
      usd(base) +
      " y el ajustado es " +
      usd(amount) +
      ". El pago pactado al vencimiento sigue en " +
      usd(s.payment) +
      ".",
  };
}
function currencyQuestion(s: FxScenario & { id: string }, money: ModuleMoney) {
  const end = fxPosition(s);
  const t = (text: string) => localizeText(text, money);
  const usd = money.usd;
  const percent = (bps: number, signed = false) => percentIn(bps, signed, money);
  return {
    id: s.id,
    amount: end.usdClose,
    reason:
      s.closeQuote > s.openQuote
        ? "weaker"
        : s.closeQuote < s.openQuote
          ? "stronger"
          : "same",
    prompt: t(
      "El activo empieza con " +
      bs(s.capital) +
      ". Durante un año rinde " +
      percent(s.localBps, true) +
      " en bolívares. Al inicio, US$1 cuesta " +
      bs(s.openQuote) +
      " y al cierre cuesta " +
      bs(s.closeQuote) +
      ".",
    ),
    explanation: t(
      "Al cierre quedan " +
      bs(end.localClose) +
      ". Dividir ese saldo por " +
      bs(s.closeQuote) +
      " por US$1 da " +
      usd(end.usdClose) +
      ". La variación del valor del bolívar en dólares es " +
      percent(end.fxBps, true) +
      ".",
    ),
  };
}
function MarketChallenge({
  mode,
  onMastered,
  money = moduleMoney(),
}: {
  mode: MarketMode;
  onMastered: () => void;
  money?: ModuleMoney;
}) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [outcome, setOutcome] = useState<"invalid" | "wrong" | "right" | null>(
    null,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const dm = useDollarMoney();
  useEffect(() => {
    if (active) heading.current?.focus();
  }, [active, index]);
  const rates = mode === "rates";
  const item = rates
    ? rateQuestion(rateCases[index], dm)
    : currencyQuestion(fxCases[index], money);
  const reasons = rates ? rateReasons : fxReasons;
  function submit(e: FormEvent) {
    e.preventDefault();
    const answer = rates ? dm.parse(amount) : parseCents(cleanAmount(amount));
    if (answer === null || answer < 0 || !reason) {
      setOutcome("invalid");
      return;
    }
    const correct = answer === item.amount && reason === item.reason;
    setOutcome(correct ? "right" : "wrong");
    if (correct) onMastered();
  }
  function retry() {
    setIndex((index + 1) % (rates ? rateCases.length : fxCases.length));
    setAmount("");
    setReason("");
    setOutcome(null);
  }
  return (
    <section className="bank-exam">
      <p className="eyebrow">RETO PRÁCTICO</p>
      <h2 ref={heading} tabIndex={-1}>
        {rates ? "Valora otro bono" : "Convierte otra posición"}
      </h2>
      {!active ? (
        <>
          <p>
            {rates
              ? "Calcula el precio ajustado y explica cómo influyó la tasa."
              : localizeText("Calcula el saldo en dólares y explica cómo cambió el valor del bolívar.", money)}
          </p>
          <button className="primary" onClick={() => setActive(true)}>
            Resolver un caso nuevo
          </button>
        </>
      ) : (
        <>
          <p className="meta">Caso ficticio {item.id} · Versión 1</p>
          <p>{item.prompt}</p>
          {outcome === "right" || outcome === "wrong" ? (
            <div className="feedback" role="status">
              <h3>
                {outcome === "right" ? "Caso resuelto" : "Revisa el caso"}
              </h3>
              <p>{item.explanation}</p>
              <button className="textbtn" onClick={retry}>
                {outcome === "right"
                  ? "Practicar otra variante"
                  : "Intentar otro caso"}{" "}
                →
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="market-amount">
                {rates ? "Precio ajustado en " + dm.symbol : "Valor al cierre en US$"}
              </label>
              <input
                id="market-amount"
                value={amount}
                inputMode="decimal"
                autoComplete="off"
                onChange={(e) => {
                  setAmount(e.target.value);
                  setOutcome(null);
                }}
              />
              <label htmlFor="market-reason">
                {rates ? "Efecto de la tasa" : localizeText("Valor de un bolívar en dólares", money)}
              </label>
              <select
                id="market-reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setOutcome(null);
                }}
              >
                <option value="">Elige una explicación</option>
                {Object.entries(reasons).map(([key, text]) => (
                  <option key={key} value={key}>
                    {text}
                  </option>
                ))}
              </select>
              {outcome === "invalid" && (
                <p role="alert">
                  {rates && dm.local
                    ? "Escribe un importe válido en " + dm.name + ", de cero en adelante, y elige una explicación."
                    : "Escribe un importe válido en dólares, de cero en adelante y con hasta dos decimales, y elige una explicación."}
                </p>
              )}
              <button className="primary">Comprobar resultado</button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
