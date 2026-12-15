/**
 * Cliente de la comunidad. Solo se activa si la app se construyó con VITE_API_URL
 * (por ejemplo `/api` cuando el servidor sirve la app). Sin servidor, nada de esto aparece
 * y la app sigue funcionando igual, sin conexión.
 */
import { useSyncExternalStore } from "react";
import { addDays, currentStreak } from "./engine.ts";
import type { GameState } from "./engine.ts";

const apiBase: string = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
export const communityEnabled = apiBase !== "";
export const communityRoute = "#comunidad";
const storeKey = "rubicon:comunidad:v1";

export interface Member {
  nick: string;
  country: string;
  xp: number;
  rank: number;
  me: boolean;
}

export interface Friend {
  code: string;
  nick: string;
  country: string;
  streak: number;
  today: boolean;
  together: number;
  weekXp: number;
  cheered: boolean;
  notifications: boolean;
}

export interface Snapshot {
  me: { nick: string; country: string; friendCode: string; reminder: string | null; notifications: boolean; weekXp: number };
  day: string;
  week: string;
  daysLeft: number;
  league: {
    tier: number;
    name: string;
    icon: string;
    promote: number;
    demote: number;
    members: Member[];
  } | null;
  lastWeek: { week: string; tier: number; name: string; rank: number; size: number; move: "up" | "down" | "stay" } | null;
  friends: Friend[];
  cheers: string[];
}

interface Saved {
  id: string;
  token: string;
  snapshot: Snapshot | null;
  savedAt: string | null;
}

export interface CommunityState {
  session: Saved | null;
  status: "idle" | "loading" | "offline" | "error";
  error: string;
}

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(storeKey);
    const value = raw ? JSON.parse(raw) : null;
    return value && typeof value.id === "string" && typeof value.token === "string" ? value : null;
  } catch {
    return null;
  }
}

let current: CommunityState = { session: communityEnabled ? load() : null, status: "idle", error: "" };
const listeners = new Set<() => void>();

function set(next: Partial<CommunityState>) {
  current = { ...current, ...next };
  if ("session" in next) {
    try {
      if (current.session) localStorage.setItem(storeKey, JSON.stringify(current.session));
      else localStorage.removeItem(storeKey);
    } catch {
      /* Se mantiene en memoria. */
    }
  }
  for (const l of listeners) l();
}

export function useCommunity() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiBase + path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(current.session ? { authorization: `Bearer ${current.session.id}.${current.session.token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "No hay conexión. La comunidad necesita internet; el resto de la app funciona sin él.");
  }
  if (res.status === 204) return null as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Algo falló. Intenta de nuevo en un momento.");
  return data as T;
}

/** Ejecuta una acción y guarda la foto de la comunidad que devuelve el servidor. */
async function run<T>(action: () => Promise<T>, pick: (value: T) => Snapshot | null) {
  set({ status: "loading", error: "" });
  try {
    const value = await action();
    const snapshot = pick(value);
    if (snapshot && current.session)
      set({ session: { ...current.session, snapshot, savedAt: new Date().toISOString() }, status: "idle" });
    else set({ status: "idle" });
    return value;
  } catch (error) {
    const e = error as ApiError;
    if (e.status === 401) {
      // El perfil ya no existe en el servidor (se borró): se vuelve al inicio de la comunidad.
      set({ session: null, status: "idle", error: "" });
      return null;
    }
    set({ status: e.status === 0 ? "offline" : "error", error: e.message });
    return null;
  }
}

const tz = () => -new Date().getTimezoneOffset();

export function join(nick: string, country: string, hoy: string) {
  return run(
    async () => {
      const r = await call<{ id: string; token: string; snapshot: Snapshot }>("POST", "/jugadores", { nick, country, tz: tz(), hoy });
      set({ session: { id: r.id, token: r.token, snapshot: r.snapshot, savedAt: new Date().toISOString() } });
      return r;
    },
    (r) => r.snapshot,
  );
}

export const refresh = (hoy: string) =>
  run(() => call<Snapshot>("GET", `/comunidad?hoy=${encodeURIComponent(hoy)}`), (s) => s);

/** Los días con actividad de las últimas 5 semanas, con su XP. */
export function activityDays(state: GameState, hoy: string) {
  const from = addDays(hoy, -35);
  const days = new Set([...state.activeDays, ...Object.keys(state.perDay)].filter((d) => d >= from && d <= hoy));
  return [...days].sort().map((day) => ({ day, xp: state.perDay[day] ?? 0 }));
}

export const sync = (state: GameState, hoy: string) =>
  run(
    () => call<Snapshot>("POST", "/actividad", { hoy, tz: tz(), streak: currentStreak(state, hoy), days: activityDays(state, hoy) }),
    (s) => s,
  );

export const addFriend = (code: string, hoy: string) => run(() => call<Snapshot>("POST", "/amigos", { code, hoy }), (s) => s);

export async function removeFriend(code: string, hoy: string) {
  await run(() => call<null>("DELETE", `/amigos/${encodeURIComponent(code)}`), () => null);
  return refresh(hoy);
}

export const cheer = (code: string, hoy: string) =>
  run(() => call<{ sent: boolean; snapshot: Snapshot }>("POST", "/animar", { code, hoy }), (r) => r.snapshot);

export const setNick = (nick: string, hoy: string) => run(() => call<Snapshot>("PATCH", "/yo", { nick, hoy }), (s) => s);

export async function leave() {
  const done = await run(() => call<null>("DELETE", "/yo").then(() => true), () => null);
  if (done) set({ session: null });
  return done;
}

// ---------- Avisos ----------

export function pushSupport(): "ok" | "install" | "no" {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    // En iPhone los avisos solo existen con la app instalada en la pantalla de inicio.
    return /iPhone|iPad|iPod/.test(navigator.userAgent) ? "install" : "no";
  }
  return "ok";
}

function keyBytes(base64: string) {
  const padded = (base64 + "===".slice((base64.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

export async function enablePush(reminder: string, hoy: string) {
  set({ status: "loading", error: "" });
  try {
    const { publicKey } = await call<{ publicKey: string }>("GET", "/avisos/clave");
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      set({ status: "error", error: "Sin permiso para avisos. Puedes darlo en los ajustes del navegador y volver a intentarlo." });
      return null;
    }
    const registration = await navigator.serviceWorker.ready;
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
    return run(() => call<Snapshot>("PUT", "/avisos", { subscription: subscription.toJSON(), reminder, tz: tz(), hoy }), (s) => s);
  } catch (error) {
    const e = error as ApiError;
    set({
      status: e.status === 0 ? "offline" : "error",
      error: e.status === 404 ? "Este servidor todavía no envía avisos." : e.message || "No se pudieron activar los avisos.",
    });
    return null;
  }
}

export async function disablePush(hoy: string) {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await (await registration?.pushManager.getSubscription())?.unsubscribe();
  } catch {
    /* Igual se borra en el servidor. */
  }
  await run(() => call<null>("DELETE", "/avisos"), () => null);
  return refresh(hoy);
}

// ---------- Invitaciones ----------

export function inviteLink(code: string) {
  return `${location.origin}${location.pathname}?amigo=${code}${communityRoute}`;
}

export function inviteText(code: string) {
  return `Juguemos Rubicon: retos de dinero de 1 minuto, con liga semanal. Agrégame con mi código ${code}: ${inviteLink(code)}`;
}

export function clearError() {
  set({ error: "", status: current.status === "loading" ? "loading" : "idle" });
}
