/** Pasarela opcional de El Pulso. La URL y el origen editorial son fijos. */
const endpoint = "https://enjambre-motor.onrender.com/api/suscribir";
export type PulsoFetch = (url: string, init: RequestInit) => Promise<Response>;
export type Pulso = { modo: "prueba" | "servicio"; send: PulsoFetch };
type Reply = [number, { error: string } | { estado: "recibido" }];

export function acceptsOrigin(origin: string | undefined, host: string | undefined) {
  if (!host || !origin) return false;
  // Solo HTTPS en producción. Durante pruebas locales se admite HTTP en bucle local.
  return origin === "https://" + host ||
    (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) && origin === "http://" + host);
}

function validEmail(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 200) return false;
  const [user, host, extra] = value.split("@");
  if (!user || !host || extra !== undefined || user.length > 64) return false;
  if (!/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i.test(user) ||
    user.startsWith(".") || user.endsWith(".") || user.includes("..")) return false;
  return host.includes(".") && host.split(".").every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

export async function subscribePulso(
  input: Record<string, unknown>, pulso: Pulso, allow: (email: string) => boolean,
): Promise<Reply> {
  const { consentimiento } = input;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : null;
  if (input.modo !== pulso.modo) return [409, { error: "Ha cambiado el servicio. Vuelve a abrir El Pulso." }];
  if (consentimiento !== true) return [400, { error: "Confirma que deseas recibir El Pulso." }];
  if (!validEmail(email)) return [400, { error: "Revisa el correo indicado." }];
  if (pulso.modo === "prueba" && !email.endsWith("@example.test"))
    return [400, { error: "Usa una dirección de prueba @example.test." }];
  if (!allow(email)) return [429, { error: "Espera antes de volver a intentarlo." }];

  const unavailable: Reply = [503, { error: "No pudimos confirmar la solicitud. Revisa tu correo antes de volver a intentarlo." }];
  try {
    const response = await pulso.send(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, origen: "web" }),
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return unavailable;
    }
    const data = await response.json() as { estado?: unknown };
    if (data?.estado !== "suscrito" && data?.estado !== "ya_suscrito") return unavailable;
    // Misma respuesta para correo previo o nuevo. No se acredita entrega de correo.
    return [202, { estado: "recibido" }];
  } catch {
    // No registrar direcciones, errores del proveedor ni respuestas con datos ajenos.
    return unavailable;
  }
}
