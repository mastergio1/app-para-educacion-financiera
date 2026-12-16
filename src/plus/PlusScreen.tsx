import { useEffect, useState } from "react";
import type { FormEvent, ReactNode, RefObject } from "react";
import { packById } from "../game/locale.ts";
import { whatsappLink } from "../game/social.ts";
import { today } from "../game/useGame.ts";
import type { Game } from "../game/useGame.ts";
import {
  clearPlusError,
  forgetPlus,
  loadContact,
  plusEnabled,
  plusRoute,
  redeem,
  restore,
  setAdult,
  startTrial,
  usePlus,
  usePlusStatus,
} from "./plusApi.ts";
import { longDate, planDays, planNames, priceFor } from "./plusRules.ts";
import "./plus.css";

/** Lo que trae Plus. «ready» marca lo que ya se puede usar hoy. */
export const plusBenefits: { icon: string; title: string; text: string; ready: boolean }[] = [
  {
    icon: "📒",
    title: "Mis finanzas",
    text: "Tu presupuesto del mes en tu moneda y en dólares, metas reales con aviso para apartar el dinero, plan de deudas y fondo de emergencia. Con tus números, y solo en tu teléfono.",
    ready: false,
  },
  {
    icon: "🔎",
    title: "Empresa bajo la lupa completa",
    text: "Cada domingo, el informe entero: cómo gana dinero la empresa, sus estados financieros, sus riesgos y las fuentes originales. Con archivo de los anteriores.",
    ready: false,
  },
  {
    icon: "🧪",
    title: "Laboratorios avanzados",
    text: "El Radar de Carteras con sus 7 dimensiones, un simulador de tarjeta y préstamos, y cuánto valdrá tu ahorro con la inflación.",
    ready: false,
  },
  {
    icon: "🎯",
    title: "Práctica a tu medida",
    text: "«Repasa mis errores» sin límite y un modo examen por nivel que te dice qué temas reforzar.",
    ready: false,
  },
  {
    icon: "⭐",
    title: "Insignia Plus, temas y copia en la nube",
    text: "La insignia Plus en tu perfil ya está lista. Luego llegan los temas de color y la copia de tu avance para cambiar de teléfono. Solo se ven: no dan ventaja en el juego.",
    ready: true,
  },
];

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function KeyBox({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const [leaving, setLeaving] = useState(false);
  return (
    <div className="plus-key">
      <p>
        Tu clave Plus: <strong className="class-code">{value}</strong>
      </p>
      <p className="plus-small">
        Anótala en un lugar seguro: con ella recuperas Plus si cambias de teléfono. No la compartas.
      </p>
      <p className="plus-row">
        <button type="button" className="secondary" onClick={async () => setCopied(await copy(value))}>
          {copied ? "Clave copiada ✓" : "Copiar la clave"}
        </button>
        {leaving ? (
          <>
            <button type="button" className="secondary danger" onClick={forgetPlus}>
              Sí, quitar Plus de este teléfono
            </button>
            <button type="button" className="link-button" onClick={() => setLeaving(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button type="button" className="link-button" onClick={() => setLeaving(true)}>
            Quitar Plus de este teléfono
          </button>
        )}
      </p>
      {leaving && <p className="plus-small">Sin la clave no podrás recuperarlo. La cuenta sigue guardada en el servidor.</p>}
    </div>
  );
}

function CodeForm({
  label,
  hint,
  placeholder,
  submit,
  action,
}: {
  label: string;
  hint: string;
  placeholder: string;
  submit: string;
  action: (value: string) => Promise<boolean>;
}) {
  const [value, setValue] = useState("");
  const { busy } = usePlus();
  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (await action(value)) setValue("");
  }
  return (
    <form className="plus-form" onSubmit={onSubmit}>
      <label>
        {label}
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            clearPlusError();
          }}
          placeholder={placeholder}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={30}
        />
      </label>
      <small>{hint}</small>
      <button type="submit" className="primary" disabled={busy || value.trim().length < 8}>
        {submit}
      </button>
    </form>
  );
}

function HowToPay({ country, contact }: { country: string; contact: string | null }) {
  const { saved } = usePlus();
  const price = priceFor(country);
  const share = `${location.origin}${location.pathname}${plusRoute}`;
  if (saved.adult === null)
    return (
      <div className="plus-age">
        <p>Antes de ver cómo pagar: ¿tienes 18 años o más?</p>
        <p className="plus-row">
          <button type="button" className="secondary" onClick={() => setAdult(true)}>
            Sí, tengo 18 o más
          </button>
          <button type="button" className="secondary" onClick={() => setAdult(false)}>
            No, soy menor de 18
          </button>
        </p>
      </div>
    );
  if (!saved.adult)
    return (
      <div className="plus-minor">
        <h3>Pídele a tu representante</h3>
        <p>
          Plus lo compra un adulto de tu familia. Mándale este mensaje: ahí ve qué trae, cuánto cuesta y cómo pagarlo.
          Mientras tanto, puedes probar 7 días gratis y todo lo de aprender sigue gratis.
        </p>
        <a
          className="primary plus-whatsapp"
          href={whatsappLink(
            `Hola, estoy aprendiendo finanzas con Rubicon. ¿Me ayudas a activar Rubicon Plus? Cuesta ${price.mensual} al mes o ${price.anual} al año. Aquí está todo: ${share}`,
          )}
          target="_blank"
          rel="noreferrer"
        >
          Enviar por WhatsApp
        </a>
        <button type="button" className="link-button" onClick={() => setAdult(null)}>
          Me equivoqué de edad
        </button>
      </div>
    );
  return (
    <div className="plus-adult">
      <ol className="plus-steps">
        <li>
          Elige tu plan: <strong>mensual, {price.mensual}</strong> ({planDays.mensual} días) o{" "}
          <strong>anual, {price.anual}</strong> ({planDays.anual} días). {price.note}
        </li>
        <li>Paga por pago móvil, transferencia, Zelle o Binance Pay.</li>
        <li>Recibes tu código RUB-… por WhatsApp y lo escribes arriba, en «Tengo un código».</li>
      </ol>
      <p className="plus-small">
        No hay renovación automática: cuando se acaben tus días, decides si compras otro código. Los códigos también
        sirven para regalar.
      </p>
      {contact ? (
        <p className="plus-row">
          {(["mensual", "anual"] as const).map((plan) => (
            <a
              key={plan}
              className={plan === "anual" ? "primary plus-whatsapp" : "secondary plus-whatsapp"}
              href={`https://wa.me/${contact}?text=${encodeURIComponent(`Hola, quiero un código de Rubicon Plus, plan ${plan} (${price[plan]}).`)}`}
              target="_blank"
              rel="noreferrer"
            >
              Pedir el plan {plan} por WhatsApp
            </a>
          ))}
        </p>
      ) : (
        <p className="plus-note">La venta de códigos abre pronto. Mientras tanto, puedes probar 7 días gratis.</p>
      )}
      <button type="button" className="link-button" onClick={() => setAdult(null)}>
        Cambiar mi edad
      </button>
    </div>
  );
}

function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function PlusScreen({ game, titleRef }: { game: Game; titleRef: RefObject<HTMLHeadingElement | null> }) {
  const day = today();
  const { saved, error, busy, contact } = usePlus();
  const status = usePlusStatus(day);
  const price = priceFor(game.state.country);
  const country = packById(game.state.country);
  useEffect(() => {
    void loadContact();
    clearPlusError();
  }, []);
  const plus = saved.plus;
  return (
    <article className="plus-page">
      <p className="eyebrow">
        <i /> RUBICON PLUS
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        Rubicon Plus
      </h1>
      <p className="dek">
        Lo que aprendes, aplicado a tu propio dinero. Aprender sigue siendo gratis: los 24 módulos, los niveles, el reto
        del día y las ligas no cambian.
      </p>

      {status.active && plus ? (
        <div className="plus-status on" role="status">
          <p className="plus-status-title">
            <span aria-hidden="true">⭐</span> {status.grace ? "Tu Plus venció" : "Tienes Plus"}
          </p>
          <p>
            {status.grace
              ? `Venció el ${longDate(plus.until)}. Conéctate a internet para confirmar si se renovó.`
              : `${planNames[plus.plan]} · hasta el ${longDate(plus.until)} · ${
                  status.daysLeft === 1 ? "queda 1 día" : `quedan ${status.daysLeft} días`
                }.`}
          </p>
        </div>
      ) : plus ? (
        <div className="plus-status off" role="status">
          <p className="plus-status-title">Tu Plus terminó el {longDate(plus.until)}</p>
          <p>Todo lo de aprender sigue gratis. Si quieres seguir con Plus, escribe un código nuevo.</p>
        </div>
      ) : null}

      <Section title="Qué trae Plus" className="plus-benefits">
        <ul>
          {plusBenefits.map((b) => (
            <li key={b.title}>
              <span className="plus-icon" aria-hidden="true">
                {b.icon}
              </span>
              <div>
                <h3>
                  {b.title} <span className={b.ready ? "plus-tag ready" : "plus-tag"}>{b.ready ? "Ya incluido" : "Próximamente"}</span>
                </h3>
                <p>{b.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="plus-price">
          <strong>{price.mensual}</strong> al mes o <strong>{price.anual}</strong> al año
          {country.id === "ve" ? " · se paga en bolívares" : ""}. Prueba 7 días gratis, sin pedir ningún pago.
        </p>
      </Section>

      {!plusEnabled ? (
        <p className="plus-note">
          Plus se activa en la versión en línea de Rubicon, porque necesita confirmar tu código con el servidor. Esta copia
          funciona sin servidor.
        </p>
      ) : (
        <Section title={status.active ? "Tu Plus" : "Empieza"} className="plus-start">
          {error && (
            <p className="plus-error" role="alert">
              {error}
            </p>
          )}
          {!status.active && !plus?.trialUsed && (
            <button type="button" className="primary plus-trial" disabled={busy} onClick={() => void startTrial(day)}>
              Probar 7 días gratis
            </button>
          )}
          {saved.key && <KeyBox value={saved.key} />}
          <details open={Boolean(plus && !status.active)}>
            <summary>Tengo un código</summary>
            <CodeForm
              label="Código Plus"
              hint={status.active ? "Los días del código se suman a los que te quedan." : "Lo recibes al comprar Plus o como regalo."}
              placeholder="RUB-XXXX-XXXX-XXXX"
              submit="Activar código"
              action={(v) => redeem(v, day)}
            />
          </details>
          {!saved.key && (
            <details>
              <summary>Ya tengo Plus en otro teléfono</summary>
              <CodeForm
                label="Clave Plus"
                hint="Es la clave PLUS-… que anotaste al activar Plus."
                placeholder="PLUS-XXXX-XXXX-XXXX-XXXX"
                submit="Recuperar Plus"
                action={(v) => restore(v, day)}
              />
            </details>
          )}
        </Section>
      )}

      {plusEnabled && (
        <Section title="Cómo conseguir un código" className="plus-pay">
          <HowToPay country={game.state.country} contact={contact} />
        </Section>
      )}

      <Section title="Lo que Plus nunca hará" className="plus-never">
        <ul>
          <li>Darte ventaja en las ligas: allí todos compiten igual.</li>
          <li>Venderte protectores de racha ni vidas que se acaban.</li>
          <li>Poner anuncios en la versión gratis.</li>
          <li>Pedirte tu nombre, correo o teléfono: tu cuenta Plus es solo una clave.</li>
        </ul>
      </Section>
      <p className="plus-footer">
        <a href="#planes">Comparar Gratis y Plus</a>
      </p>
    </article>
  );
}
