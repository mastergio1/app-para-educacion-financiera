/**
 * Rubicon Plus en la app. Guarda en el teléfono la clave Plus, el último estado que dio el
 * servidor y su comprobante, para que Plus funcione sin conexión. Solo existe si la app se
 * construyó con servidor (VITE_API_URL); sin él, la pantalla de Plus explica cómo conseguirlo.
 */
import { useEffect, useSyncExternalStore } from "react";
import { normalizeCode, normalizeKey, plusStatus } from "./plusRules.ts";
import type { PlusEntitlement, PlusStatus } from "./plusRules.ts";

const apiBase: string = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");
// En la beta Plus está apagado. Un 404 de ese servicio no debe borrar la clave local.
export const plusEnabled = apiBase !== "" && import.meta.env?.MODE !== "candidato";
export const plusRoute = "#plus";
export const plusKey = "rubicon:plus:v1";

export interface SavedPlus {
  version: 1;
  /** Clave para recuperar Plus en otro teléfono (PLUS-…). */
  key: string | null;
  plus: (PlusEntitlement & { receipt: string }) | null;
  /** Último día en que el servidor confirmó el estado. */
  checkedOn: string | null;
  /** Lo dice la persona antes de ver cómo pagar: a quien es menor no se le muestra ningún pago. */
  adult: boolean | null;
}

export interface PlusState {
  saved: SavedPlus;
  busy: boolean;
  error: string;
  /** WhatsApp de ventas, si el servidor tiene uno configurado. */
  contact: string | null;
}

const empty: SavedPlus = { version: 1, key: null, plus: null, checkedOn: null, adult: null };
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parsePlus(raw: string | null): SavedPlus {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || v.version !== 1) return empty;
    const p = v.plus;
    const plus: SavedPlus["plus"] =
      p && ["prueba", "mensual", "anual"].includes(p.plan) && isDay(p.until) && typeof p.receipt === "string"
        ? { plan: p.plan, until: p.until, source: p.source === "codigo" ? ("codigo" as const) : ("prueba" as const), trialUsed: Boolean(p.trialUsed), receipt: p.receipt }
        : null;
    return {
      version: 1,
      key: typeof v.key === "string" && /^PLUS(-[A-Z2-9]{4}){4}$/.test(v.key) ? v.key : null,
      plus,
      checkedOn: isDay(v.checkedOn) ? v.checkedOn : null,
      adult: typeof v.adult === "boolean" ? v.adult : null,
    };
  } catch {
    return empty;
  }
}

function load() {
  try {
    return parsePlus(localStorage.getItem(plusKey));
  } catch {
    return empty;
  }
}

let current: PlusState = { saved: load(), busy: false, error: "", contact: null };
const listeners = new Set<() => void>();

function set(next: Partial<PlusState>) {
  current = { ...current, ...next };
  if (next.saved) {
    try {
      localStorage.setItem(plusKey, JSON.stringify(current.saved));
    } catch {
      /* Queda en memoria durante la sesión. */
    }
  }
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function usePlus() {
  return useSyncExternalStore(subscribe, () => current);
}

/** ¿Hay Plus hoy en este teléfono? Funciona sin conexión con el último estado guardado. */
export function usePlusStatus(today: string): PlusStatus {
  const { saved } = usePlus();
  return plusStatus(import.meta.env?.MODE === "candidato" ? null : saved.plus, today, saved.checkedOn);
}

interface Answer {
  clave?: string;
  plus: PlusEntitlement & { receipt: string };
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiBase + path, {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("No hay conexión. Para activar Plus hace falta internet; después funciona sin él."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? "Algo falló. Intenta de nuevo en un momento."), { status: res.status });
  return data as T;
}

/** Ejecuta una acción con el servidor y guarda lo que devuelve. Devuelve true si salió bien. */
async function run(action: () => Promise<Answer>, hoy: string, key?: string) {
  set({ busy: true, error: "" });
  try {
    const r = await action();
    set({
      busy: false,
      saved: { ...current.saved, key: r.clave ?? key ?? current.saved.key, plus: r.plus, checkedOn: hoy },
    });
    return true;
  } catch (error) {
    set({ busy: false, error: (error as Error).message });
    return false;
  }
}

const withKey = () => (current.saved.key ? { clave: current.saved.key } : {});

/**
 * El teléfono recuerda que ya usó la prueba, aunque se quite Plus: así no se repite
 * con una cuenta nueva. Borrar todos los datos del navegador sí la reinicia.
 */
const trialKey = "rubicon:plus-prueba:v1";
export function trialUsedHere() {
  try {
    return localStorage.getItem(trialKey) !== null;
  } catch {
    return false;
  }
}

export async function startTrial(hoy: string) {
  if (!current.saved.key && trialUsedHere()) {
    set({ error: "En este teléfono ya se usó la prueba gratis. Puedes seguir con un código Plus." });
    return false;
  }
  const done = await run(() => call<Answer>("POST", "/plus/prueba", { hoy, ...withKey() }), hoy);
  if (done)
    try {
      localStorage.setItem(trialKey, hoy);
    } catch {
      /* Sin guardado, el servidor sigue limitando las pruebas por conexión. */
    }
  return done;
}

export async function redeem(value: string, hoy: string) {
  const codigo = normalizeCode(value);
  if (!codigo) {
    set({ error: "Ese código no parece de Plus: es RUB- y 12 letras o números." });
    return false;
  }
  return run(() => call<Answer>("POST", "/plus/canjear", { hoy, codigo, ...withKey() }), hoy);
}

/** Recupera Plus en este teléfono con la clave de otro. */
export async function restore(value: string, hoy: string) {
  const clave = normalizeKey(value);
  if (!clave) {
    set({ error: "Esa clave no parece de Plus: es PLUS- y 16 letras o números." });
    return false;
  }
  return run(() => call<Answer>("POST", "/plus/estado", { hoy, clave }), hoy, clave);
}

let refreshing = false;
/** Confirma el estado con el servidor (una vez al día basta). Sin conexión, se queda con lo guardado. */
export async function refreshPlus(hoy: string) {
  const key = current.saved.key;
  if (!plusEnabled || !key || refreshing) return;
  refreshing = true;
  try {
    const r = await call<Answer>("POST", "/plus/estado", { hoy, clave: key });
    set({ saved: { ...current.saved, plus: r.plus, checkedOn: hoy } });
  } catch (error) {
    // La cuenta ya no existe en el servidor: se quita de aquí. Sin conexión u otro error, no se toca.
    if ((error as { status?: number }).status === 404) set({ saved: { ...current.saved, key: null, plus: null, checkedOn: hoy } });
  } finally {
    refreshing = false;
  }
}

/** Al abrir la app, confirma Plus con el servidor si hoy todavía no se hizo. */
export function usePlusSync(hoy: string) {
  useEffect(() => {
    if (current.saved.key && current.saved.checkedOn !== hoy) void refreshPlus(hoy);
  }, [hoy]);
}

let contactAsked = false;
export async function loadContact() {
  if (!plusEnabled || contactAsked) return;
  contactAsked = true;
  try {
    const r = await call<{ contacto: string | null }>("GET", "/plus/info");
    set({ contact: r.contacto });
  } catch {
    contactAsked = false;
  }
}

export const setAdult = (adult: boolean | null) => set({ saved: { ...current.saved, adult } });

/** Quita Plus de este teléfono. La cuenta sigue en el servidor: con la clave se recupera. */
export const forgetPlus = () => set({ saved: { ...empty, adult: current.saved.adult }, error: "" });

export const clearPlusError = () => set({ error: "" });
