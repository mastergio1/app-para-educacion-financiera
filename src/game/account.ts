/**
 * Guardado del progreso con correo. Con la cuenta abierta, el teléfono sube una copia de las
 * claves «rubicon:…» cada vez que cambian; en otro teléfono (o tras borrarse el navegador),
 * entrar con el mismo correo las trae de vuelta: el nivel, el test de ubicación, las lecciones y la racha.
 */
import { isProgressKey } from "../progressKeys.ts";
import { useSyncExternalStore } from "react";

const apiBase: string = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");
// La beta usa la API de comunidad, pero no debe leer ni sincronizar sesiones de otro modo.
const accountsEnabled = Boolean(apiBase) && import.meta.env?.MODE !== "candidato";
export const accountKey = "rubicon:cuenta:v1";
export interface Account {
  token: string;
  /** El correo se guarda solo en este teléfono, para mostrar con qué cuenta entraste. */
  email: string;
  /** Fecha de la última copia en el servidor. */
  saved: string | null;
  /** Huella de lo último que se subió, para no subir lo mismo dos veces. */
  sent?: string;
  /** Mientras haya dos copias distintas, ni el reloj ni salir de la app pueden elegir. */
  pending?: boolean;
}

export interface Saved {
  datos: Record<string, string>;
  fecha: string | null;
}

export class AccountError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const listeners = new Set<() => void>();
let cached: Account | null | undefined;

export function readAccount(): Account | null {
  if (!accountsEnabled) return null;
  if (cached !== undefined) return cached;
  try {
    const value = JSON.parse(localStorage.getItem(accountKey) ?? "null");
    cached = value && typeof value.token === "string" && typeof value.email === "string" ? value : null;
  } catch {
    cached = null;
  }
  return cached ?? null;
}

// Otra pestaña puede iniciar o cancelar una elección mientras esta sigue abierta.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== accountKey && event.key !== null) return;
    cached = undefined;
    listeners.forEach((l) => l());
  });
}

function writeAccount(value: Account | null) {
  cached = value;
  try {
    if (value) localStorage.setItem(accountKey, JSON.stringify(value));
    else localStorage.removeItem(accountKey);
  } catch {
    /* Sin guardado local la cuenta dura esta sesión. */
  }
  listeners.forEach((l) => l());
}

export function useAccount() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    readAccount,
    () => null,
  );
}

async function call<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  if (!accountsEnabled) throw new AccountError(0, "El guardado con correo no está disponible.");
  const { token, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(apiBase + path, {
      ...rest,
      redirect: "error",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    });
  } catch {
    throw new AccountError(0, "Sin conexión. Prueba cuando tengas internet.");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AccountError(res.status, data.error ?? "Algo falló. Prueba de nuevo.");
  return data as T;
}

/** ¿El servidor puede enviar códigos por correo? */
export async function emailAvailable() {
  if (!accountsEnabled) return false;
  try {
    return (await call<{ correo: boolean }>("/cuenta/info")).correo;
  } catch {
    return false;
  }
}

export const requestCode = (email: string) => call("/cuenta/codigo", { method: "POST", body: JSON.stringify({ correo: email }) });

/** Una copia de las claves «rubicon:…» de este teléfono. */
export function snapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      if (isProgressKey(key)) out[key] = localStorage.getItem(key) ?? "";
    }
  } catch {
    throw new AccountError(0, "No pudimos leer el avance de este teléfono. Conservamos la copia guardada.");
  }
  return out;
}

/** ¿Hay avance en este teléfono? (una lección, un reto, el test o un módulo). */
export function hasProgress(data = snapshot()) {
  return Object.entries(data).some(([key, value]) => {
    if (key === "rubicon:ubicacion:v1") return true;
    if (/:v1:(lesson-\d|mastered)$/.test(key)) return value === "1";
    if (key === "rubicon:juego:v1") {
      try {
        const game = JSON.parse(value);
        return Boolean(game.introDone) || (Array.isArray(game.activeDays) && game.activeDays.length > 0);
      } catch {
        return false;
      }
    }
    return false;
  });
}

function fingerprint(data: Record<string, string>) {
  const text = JSON.stringify(Object.keys(data).sort().map((k) => [k, data[k]]));
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
  return `${text.length}:${h}`;
}

/** La sesión y la pausa se guardan juntas, antes de avisar a React. */
export async function enter(email: string, code: string) {
  const { token, progreso } = await call<{ token: string; progreso: Saved | null }>("/cuenta/entrar", {
    method: "POST",
    body: JSON.stringify({ correo: email, codigo: code }),
  });
  const account: Account = { token, email: email.trim().toLowerCase(), saved: progreso?.fecha ?? null };
  const here = snapshot();
  if (progreso && Object.keys(progreso.datos).length) {
    const same = Object.keys(here).length === Object.keys(progreso.datos).length &&
      Object.entries(progreso.datos).every(([key, value]) => here[key] === value);
    if (same) {
      writeAccount({ ...account, sent: fingerprint(here) });
      return;
    }
    const paused = { ...account, pending: true };
    writeAccount(paused);
    if (!hasProgress(here)) restore(paused, progreso);
    return;
  }
  writeAccount(account);
  await sync(true);
}

/** La copia no se duplica en el almacenamiento. Si se recargó la página se pide al servidor. */
export async function takeSaved() {
  const account = readAccount();
  if (!account?.pending) throw new AccountError(0, "La elección ya cambió. Vuelve a abrir Yo.");
  const { progreso } = await call<{ progreso: Saved | null }>("/cuenta/progreso", { token: account.token });
  if (!progreso || !Object.keys(progreso.datos).length) {
    throw new AccountError(0, "No encontramos la copia guardada. Tu avance sigue en este teléfono.");
  }
  restore(account, progreso);
}

function restore(account: Account, saved: Saved) {
  if (readAccount() !== account) throw new AccountError(0, "La sesión cambió. Vuelve a abrir Yo.");
  const before = snapshot();
  const entries = Object.entries(saved.datos).filter(([key]) => isProgressKey(key));
  try {
    for (const key of Object.keys(before)) localStorage.removeItem(key);
    for (const [key, value] of entries) localStorage.setItem(key, value);
  } catch {
    // Si falta espacio, deshacer el intento y mantener la sincronización en pausa.
    try {
      for (const [key] of entries) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(before)) localStorage.setItem(key, value);
    } catch {
      throw new AccountError(0, "Este navegador bloquea el guardado. Revisa el espacio disponible antes de volver a traer tu copia.");
    }
    throw new AccountError(0, "No pudimos traer la copia. Revisa el espacio disponible y vuelve a intentarlo.");
  }
  writeAccount({ ...account, pending: false, saved: saved.fecha, sent: fingerprint(saved.datos) });
  location.reload();
}

/** Única acción que permite sustituir la copia del servidor al resolver un conflicto. */
export async function keepLocal() {
  const account = readAccount();
  if (!account?.pending) throw new AccountError(0, "La elección ya cambió. Vuelve a abrir Yo.");
  await upload(account, snapshot(), false);
}

async function upload(account: Account, datos: Record<string, string>, keepalive: boolean) {
  try {
    const body = JSON.stringify({ datos });
    const r = await call<{ fecha: string }>("/cuenta/progreso", {
      method: "PUT",
      token: account.token,
      body,
      keepalive: keepalive && body.length < 60_000,
    });
    if (readAccount() !== account) throw new AccountError(0, "La sesión cambió. Comprueba la última copia en Yo.");
    if (!r?.fecha) throw new AccountError(0, "El servidor no confirmó la copia. Vuelve a intentarlo.");
    writeAccount({ ...account, pending: false, saved: r.fecha, sent: fingerprint(datos) });
  } catch (error) {
    if (readAccount() === account && error instanceof AccountError && error.status === 401) writeAccount(null);
    throw error;
  }
}

/** La copia automática nunca resuelve una elección. El botón manual necesita confirmación. */
export async function sync(force = false, keepalive = false) {
  const account = readAccount();
  if (!account || account.pending) {
    if (force) throw new AccountError(0, "Comprueba tu sesión y elige qué progreso conservar.");
    return;
  }
  try {
    const data = snapshot();
    if (!force && fingerprint(data) === account.sent) return;
    await upload(account, data, keepalive);
  } catch (error) {
    // Los intentos en segundo plano vuelven a ejecutarse sin marcar una copia fallida como enviada.
    if (force) throw error;
  }
}

export async function leave() {
  if (!accountsEnabled) return;
  const account = readAccount();
  if (account) await call("/cuenta/salir", { method: "POST", token: account.token }).catch(() => undefined);
  writeAccount(null);
}

export async function removeAccount() {
  const account = readAccount();
  if (!account) return;
  await call("/cuenta", { method: "DELETE", token: account.token });
  writeAccount(null);
}

let started = false;
/** Con la cuenta abierta, sube la copia cada 20 s si algo cambió y al salir de la app. */
export function startSync() {
  if (started || !accountsEnabled) return;
  started = true;
  setInterval(() => void sync(), 20_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void sync(false, true);
  });
  // Al entrar por primera vez, enter() ya está esperando la confirmación de la primera copia.
  if (readAccount()?.sent) void sync();
}

/** Pide al navegador que no borre el avance por falta de espacio o de visitas. */
export function keepStorage() {
  try {
    void navigator.storage?.persist?.().catch(() => undefined);
  } catch {
    /* Los navegadores viejos no lo tienen. */
  }
}
