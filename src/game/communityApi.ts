/**
 * Cliente de la comunidad. Solo se activa si la app se construyó con VITE_API_URL
 * (por ejemplo `/api` cuando el servidor sirve la app). Sin servidor, nada de esto aparece
 * y la app sigue funcionando igual, sin conexión.
 */
import { useSyncExternalStore } from "react";
import { addDays, currentStreak } from "./engine.ts";
import type { GameState } from "./engine.ts";

const apiBase: string = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");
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
}

export interface Snapshot {
  me: {
    nick: string;
    country: string;
    friendCode: string;
    reminder: string | null;
    notifications: boolean;
    weekXp: number;
    streak: number;
  };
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
  /** Solicitudes recibidas: quién quiere ser tu amigo. */
  requests: { code: string; nick: string; country: string }[];
  /** Códigos a los que enviaste solicitud y todavía no aceptan. */
  pending: string[];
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
  code: string | undefined;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Rutas que no piden perfil: entrar y la clave pública de los avisos. */
const isOpenRoute = (method: string, path: string) =>
  (method === "POST" && path === "/jugadores") || (method === "GET" && path === "/avisos/clave");

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  // Sin perfil (por ejemplo, justo después de salir) no se pregunta al servidor: respondería 401.
  if (!current.session && !isOpenRoute(method, path)) throw new ApiError(401, "Entra a la comunidad para ver esto.", "sin_perfil");
  let res: Response;
  try {
    res = await fetch(apiBase + path, {
      method,
      redirect: "error",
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
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Algo falló. Intenta de nuevo en un momento.", data.code);
  return data as T;
}

let sequence = 0;
let activitySequence = 0;
let pendingActivity: (() => void) | undefined;

/**
 * Ejecuta una acción y guarda la foto de la comunidad que devuelve el servidor. Si mientras
 * tanto empezó otra acción, esta respuesta (más vieja) no pisa a la nueva.
 */
async function run<T>(action: () => Promise<T>, pick: (value: T) => Snapshot | null) {
  const mine = ++sequence;
  const initialSession = current.session;
  set({ status: "loading", error: "" });
  try {
    const value = await action();
    const snapshot = pick(value);
    if (mine !== sequence) return value;
    if (snapshot && current.session)
      set({ session: { ...current.session, snapshot, savedAt: new Date().toISOString() }, status: "idle" });
    else set({ status: "idle" });
    return value;
  } catch (error) {
    const e = error as ApiError;
    if (e.code === "sin_perfil") {
      if (mine === sequence) set({ status: "idle" });
      return null;
    }
    // Solo un «sesión no válida» del propio servidor borra el perfil local; un 401 de una red escolar, no.
    if (e.status === 401 && e.code === "sesion_invalida" && initialSession?.token === current.session?.token) {
      set({ session: null, status: "error", error: "Tu perfil de la comunidad ya no existe en el servidor. Puedes entrar de nuevo." });
      return null;
    }
    if (mine === sequence) set({ status: e.status === 0 ? "offline" : "error", error: e.message });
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
  return [...days].sort().map((day) => ({ day, xp: state.xpDay?.[day] ?? 0 }));
}

/** La copia automática no cierra avisos ni invalida una acción que el alumno está esperando. */
export async function sync(state: GameState, hoy: string): Promise<Snapshot | null> {
  const session = current.session;
  if (!session) return null;
  const activity = ++activitySequence;
  // Si la persona está actuando, enviar solo la última actividad al terminar esa acción.
  if (current.status === "loading") {
    pendingActivity?.();
    await new Promise<void>(resolve => {
      const ready = () => {
        if (current.status !== "loading" || current.session?.token !== session.token) finish();
      };
      const finish = () => {
        listeners.delete(ready);
        pendingActivity = undefined;
        resolve();
      };
      pendingActivity = finish;
      listeners.add(ready);
    });
    if (activity !== activitySequence || current.session?.token !== session.token) return null;
    return sync(state, hoy);
  }
  const action = sequence;
  const stillCurrent = () => current.session?.token === session.token && activity === activitySequence &&
    sequence === action && current.status !== "loading";
  try {
    const snapshot = await call<Snapshot>("POST", "/actividad", {
      hoy,
      tz: tz(),
      country: state.country,
      streak: currentStreak(state, hoy),
      days: activityDays(state, hoy),
    });
    if (stillCurrent()) {
      set({
        session: { ...session, snapshot, savedAt: new Date().toISOString() },
        ...(current.status === "offline" ? { status: "idle" as const, error: "" } : {}),
      });
    }
    return snapshot;
  } catch (error) {
    const e = error as ApiError;
    if (!stillCurrent()) return null;
    if (e.status === 401 && e.code === "sesion_invalida") {
      set({ session: null, status: "error", error: "Tu perfil de la comunidad ya no existe en el servidor. Puedes entrar de nuevo." });
    } else if (current.status !== "error") {
      set({ status: e.status === 0 ? "offline" : "error", error: e.message });
    }
    return null;
  }
}

/** Envía una solicitud de amistad; si la otra persona ya te la había enviado, quedan conectados. */
export const addFriend = (code: string, hoy: string) =>
  run(() => call<{ status: "sent" | "friends"; snapshot: Snapshot }>("POST", "/amigos", { code, hoy }), (r) => r.snapshot);

export const acceptFriend = (code: string, hoy: string) =>
  run(() => call<Snapshot>("POST", "/amigos/aceptar", { code, hoy }), (s) => s);

/** Rechaza una solicitud o bloquea a un amigo: no puede volver a enviarte solicitudes. */
export const blockFriend = (code: string, hoy: string) =>
  run(() => call<Snapshot>("POST", "/amigos/bloquear", { code, hoy }), (s) => s);

/** Quita a un amigo o cancela una solicitud enviada. */
export async function removeFriend(code: string, hoy: string) {
  await run(() => call<null>("DELETE", `/amigos/${encodeURIComponent(code)}`), () => null);
  return refresh(hoy);
}

export const newCode = (hoy: string) => run(() => call<Snapshot>("POST", "/yo/codigo", { hoy }), (s) => s);

export const cheer = (code: string, hoy: string) => run(() => call<Snapshot>("POST", "/animar", { code, hoy }), (s) => s);

export const setNick = (nick: string, hoy: string) => run(() => call<Snapshot>("PATCH", "/yo", { nick, hoy }), (s) => s);

async function dropSubscription() {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await (await registration?.pushManager.getSubscription())?.unsubscribe();
  } catch {
    /* Igual se borra en el servidor. */
  }
}

export async function leave() {
  await dropSubscription();
  const done = await run(() => call<null>("DELETE", "/yo").then(() => true), () => null);
  if (done) set({ session: null });
  return done;
}

// ---------- Avisos ----------

export function pushSupport(): "ok" | "install" | "no" {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    // En iPhone y iPad los avisos solo existen con la app instalada en la pantalla de inicio.
    // El iPad se presenta como Mac: se reconoce porque tiene pantalla táctil.
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    return apple ? "install" : "no";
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
      error: e.status === 404 ? "Los avisos no están disponibles por ahora." : e.message || "No se pudieron activar los avisos.",
    });
    return null;
  }
}

export async function disablePush(hoy: string) {
  await dropSubscription();
  await run(() => call<null>("DELETE", "/avisos"), () => null);
  return refresh(hoy);
}

// ---------- Invitaciones ----------

export function inviteLink(code: string) {
  return `${location.origin}${location.pathname}?amigo=${code}${communityRoute}`;
}

export function inviteText(code: string) {
  return `Juguemos Monikul: retos de dinero de 1 minuto, con liga semanal. Agrégame con mi código ${code}: ${inviteLink(code)}`;
}

export function clearError() {
  set({ error: "", status: current.status === "loading" ? "loading" : "idle" });
}
