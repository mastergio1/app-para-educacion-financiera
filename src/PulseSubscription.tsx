import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

// Una compilación de prueba nunca puede pasar a servicio por cambiar de servidor.
const config = import.meta.env.VITE_PULSO;
const testing = config === "1";
const mode = testing ? "prueba" : "servicio";
const enabled = testing
  ? ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)
  : config === "servicio" && location.protocol === "https:";
const sampleAddress = "lector@example.test";
const endpoint = "/api/pulso/";
type Phase = "checking" | "unavailable" | "ready" | "sending" | "received";

export function PulseSubscription() {
  const [phase, setPhase] = useState<Phase>(enabled ? "checking" : "unavailable");
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (phase === "received") status.current?.focus();
    if (phase !== "checking") return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    let mounted = true;
    fetch(endpoint + "estado", {
      signal: controller.signal, cache: "no-store", mode: "same-origin",
      credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
    }).then(async response => {
      const state = response.ok ? await response.json() : null;
      const available = state?.activo === true && state.modo === mode;
      if (mounted) setPhase(available ? "ready" : "unavailable");
    }).catch(() => {
      if (mounted) setPhase("unavailable");
    }).finally(() => window.clearTimeout(timer));
    return () => { mounted = false; window.clearTimeout(timer); controller.abort(); };
  }, [phase]);

  useEffect(() => () => pending.current?.abort(), []);

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || phase !== "ready") return;
    const data = new FormData(event.currentTarget);
    const email = testing ? sampleAddress : String(data.get("email") || "").trim();
    if (!email || data.get("consentimiento") !== "si") return;
    const controller = new AbortController();
    pending.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 15000);
    setError("");
    setPhase("sending");
    try {
      const response = await fetch(endpoint + "suscribir", {
        method: "POST", credentials: "omit", referrerPolicy: "origin", mode: "same-origin", redirect: "error",
        cache: "no-store", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consentimiento: true, modo: mode }),
      });
      if (response.status === 202 && (await response.json()).estado === "recibido") {
        setPhase("received");
        return;
      }
      if (response.status === 409) {
        setPhase("unavailable");
        return;
      }
      if (response.status === 400 || response.status === 429) {
        setError(response.status === 429
          ? "Hay muchas solicitudes. Espera unos minutos antes de volver a intentarlo."
          : "Revisa que el correo esté completo y que hayas aceptado la suscripción.");
        setPhase("ready");
        return;
      }
      throw new Error("Sin confirmación");
    } catch {
      setError(testing ? "No pudimos confirmar el alta de prueba. Puedes volver a intentarlo."
        : "No pudimos confirmar la solicitud. Revisa tu correo antes de volver a intentarlo.");
      setPhase("ready");
    } finally {
      window.clearTimeout(timer);
      pending.current = null;
    }
  }

  return <section className="pulse-inbox" aria-labelledby="pulse-signup">
    <h2 id="pulse-signup">{testing ? "Suscripción de prueba" : "El Pulso en tu correo"}</h2>
    {phase === "unavailable"
      ? <p role="status">La suscripción por correo está pausada. Puedes leer las muestras sin registrarte.</p>
      : <p>La suscripción es gratuita y opcional.</p>}
    <ul>
      <li>De lunes a viernes, noticias del mercado.</li>
      <li>El sábado, un resumen de la semana.</li>
      <li>El domingo, {testing ? "el análisis de una empresa." : "los puntos clave del análisis de una empresa."}</li>
    </ul>
    {testing && <p>Solo se usa el buzón local <strong>{sampleAddress}</strong>. No se envían correos reales.</p>}
    {phase === "checking" ? <p role="status">Consultando disponibilidad…</p>
      : phase === "unavailable" ? <>
        {enabled && <button className="pulse-recheck" type="button" onClick={() => setPhase("checking")}>Comprobar de nuevo</button>}
      </> : phase === "received" ? <>
        <p tabIndex={-1} ref={status} role="status">
          {testing ? "Solicitud de prueba recibida. Abre el buzón para ver la bienvenida y probar la baja."
            : "Solicitud recibida. Si es tu primera suscripción, busca la bienvenida de El Pulso en tu correo."}
        </p>
        {testing && <a className="pulse-subscribe" href="/api/buzon-prueba">Abrir buzón de prueba</a>}
      </> :
        <form onSubmit={signUp} method="post" action="/api/pulso/suscribir">
          {!testing && <label>Correo electrónico
            <input name="email" required type="email" autoComplete="email" maxLength={200} disabled={phase === "sending"} />
          </label>}
          <label className="pulse-consent">
            <input name="consentimiento" type="checkbox" value="si" required disabled={phase === "sending"} />
            {testing ? "Quiero probar la suscripción con el correo ficticio."
              : "Acepto compartir mi correo con El Pulso y recibir sus ediciones."}
          </label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="pulse-subscribe" disabled={phase === "sending"}>
            {phase === "sending" ? "Enviando…" : testing ? "Probar suscripción" : "Suscribirme gratis"}
          </button>
        </form>}
    {!testing && phase !== "unavailable" && <small>Puedes darte de baja desde el correo de El Pulso.</small>}
  </section>;
}
