/**
 * Guardado del progreso con correo. Con la cuenta abierta, el teléfono sube una copia de las
 * claves «rubicon:…» cada vez que cambian; en otro teléfono (o tras borrarse el navegador),
 * entrar con el mismo correo las trae de vuelta: el nivel, el test de ubicación, las lecciones y la racha.
 */
import { useSyncExternalStore } from "react";

const apiBase: string = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");
export const accountKey = "rubicon:cuenta:v1";
/** Lo que no viaja: sesiones y claves secretas, datos de otras personas y lo que es de un solo momento. */
const skip = new Set([accountKey, "rubicon:comunidad:v1", "rubicon:plus:v1", "rubicon:docente:filas", "rubicon:version-nueva", "rubicon:ronda:v1", "rubicon:juego:v1:respaldo"]);

export interface Account {
  token: string;
  /** El correo se guarda solo en este teléfono, para mostrar con qué cuenta entraste. */
  email: string;
  /** Fecha de la última copia en el servidor. */
  saved: string | null;
  /** Huella de lo último que se subió, para no subir lo mismo dos veces. */
  sent?: string;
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
  if (cached !== undefined) return cached;
  try {
    const value = JSON.parse(localStorage.getItem(accountKey) ?? "null");
    cached = value && typeof value.token === "string" && typeof value.email === "string" ? value : null;
  } catch {
    cached = null;
  }
  return cached ?? null;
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
  const { token, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(apiBase + path, {
      ...rest,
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
  if (!apiBase) return false;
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
      if (key.startsWith("rubicon:") && !skip.has(key)) out[key] = localStorage.getItem(key) ?? "";
    }
  } catch {
    /* Sin acceso al guardado no hay nada que copiar. */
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

/** Entra con el código. Devuelve la copia guardada en el servidor, si la hay. */
export async function enter(email: string, code: string) {
  const r = await call<{ token: string; progreso: Saved | null }>("/cuenta/entrar", {
    method: "POST",
    body: JSON.stringify({ correo: email, codigo: code }),
  });
  writeAccount({ token: r.token, email: email.trim().toLowerCase(), saved: r.progreso?.fecha ?? null });
  return r.progreso;
}

/** Reemplaza el avance de este teléfono por la copia guardada y recarga la app. */
export function restore(saved: Saved) {
  const account = readAccount();
  try {
    for (const key of Object.keys(snapshot())) localStorage.removeItem(key);
    for (const [key, value] of Object.entries(saved.datos)) if (key.startsWith("rubicon:") && !skip.has(key)) localStorage.setItem(key, value);
  } catch {
    throw new AccountError(0, "Tu navegador no deja guardar. Revisa que no esté en modo privado.");
  }
  if (account) writeAccount({ ...account, saved: saved.fecha, sent: fingerprint(saved.datos) });
  location.reload();
}

/** Sube la copia si cambió desde la última vez. «keepalive» para que llegue aunque se cierre la app. */
export async function sync(force = false, keepalive = false) {
  const account = readAccount();
  if (!account) return;
  const data = snapshot();
  const print = fingerprint(data);
  if (!force && print === account.sent) return;
  try {
    const r = await call<{ fecha: string }>("/cuenta/progreso", {
      method: "PUT",
      token: account.token,
      body: JSON.stringify({ datos: data }),
      keepalive: keepalive && JSON.stringify(data).length < 60_000,
    });
    writeAccount({ ...account, saved: r.fecha, sent: print });
  } catch (error) {
    // Una sesión cerrada en otro lado o una cuenta borrada: hay que volver a entrar.
    if (error instanceof AccountError && error.status === 401) writeAccount(null);
  }
}

export async function leave() {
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
  if (started || !apiBase) return;
  started = true;
  setInterval(() => void sync(), 20_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void sync(false, true);
  });
  void sync();
}

/** Pide al navegador que no borre el avance por falta de espacio o de visitas. */
export function keepStorage() {
  try {
    void navigator.storage?.persist?.().catch(() => undefined);
  } catch {
    /* Los navegadores viejos no lo tienen. */
  }
}
