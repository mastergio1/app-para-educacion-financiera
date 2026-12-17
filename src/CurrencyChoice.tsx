import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { dollarMoney, dollars } from "./dollarMoney.ts";
import type { DollarMoney } from "./dollarMoney.ts";

/**
 * Los módulos y laboratorios escritos en dólares se muestran en la moneda del país,
 * pero cada persona puede preferir verlos en dólares. La elección es una sola para
 * todos y queda guardada en el teléfono.
 */
export const caseCurrencyKey = "rubicon:moneda-casos:v1";
const changed = "rubicon:moneda-casos";

function readPrefersUsd() {
  try {
    return localStorage.getItem(caseCurrencyKey) === "usd";
  } catch {
    return false;
  }
}

export function useCaseMoney(country?: string): { money: DollarMoney; choice: ReactNode } {
  const local = dollarMoney(country);
  const [prefersUsd, setPrefersUsd] = useState(readPrefersUsd);
  const labelId = useId();
  useEffect(() => {
    const sync = () => setPrefersUsd(readPrefersUsd());
    window.addEventListener(changed, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(changed, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  if (!local.local) return { money: local, choice: null };
  const choose = (usd: boolean) => {
    try {
      if (usd) localStorage.setItem(caseCurrencyKey, "usd");
      else localStorage.removeItem(caseCurrencyKey);
    } catch {
      /* Sin almacenamiento, la elección vale mientras la página esté abierta. */
    }
    setPrefersUsd(usd);
    window.dispatchEvent(new Event(changed));
  };
  const option = (usd: boolean, m: DollarMoney) => (
    <button type="button" aria-pressed={prefersUsd === usd} onClick={() => choose(usd)}>
      <strong>{m.symbol}</strong> {m.name}
    </button>
  );
  const choice = (
    <div className="currency-choice">
      <span id={labelId}>Ver los montos en</span>
      <div role="group" aria-labelledby={labelId}>
        {option(false, local)}
        {option(true, dollars)}
      </div>
    </div>
  );
  return { money: prefersUsd ? dollars : local, choice };
}
