import { useCallback, useEffect, useRef, useState } from "react";
import { evaluate } from "./achievements.ts";
import type { Marks } from "./achievements.ts";
import {
  dayOf,
  gameKey,
  parseGame,
  record,
  storedFromNewerVersion,
  syncDay,
} from "./engine.ts";
import type { ActivityDetail, ActivityKind, GameState, Reward } from "./engine.ts";
import { deviceCountry } from "./firstRun.ts";

export interface Toast {
  id: number;
  reward: Reward;
  label: string;
}

function load() {
  try {
    const raw = localStorage.getItem(gameKey);
    // En un teléfono nuevo el país sale de la zona horaria, entre por donde entre (amigo, clase o explorar).
    return raw === null ? { ...parseGame(null), country: deviceCountry() } : parseGame(raw);
  } catch {
    return parseGame(null);
  }
}

/**
 * Fecha de hoy; se puede fijar con ?hoy=AAAA-MM-DD solo en el equipo local (pruebas y
 * demostraciones). En un sitio publicado un enlace con ?hoy= no gasta protectores de racha ajenos.
 */
export function today() {
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const forced = local ? new URLSearchParams(location.search).get("hoy") : null;
  if (forced && /^\d{4}-\d{2}-\d{2}$/.test(forced)) return forced;
  return dayOf(new Date());
}

/** Estado del juego guardado en el dispositivo, con avisos de recompensa. */
export function useGame(marks: Marks) {
  const [initial] = useState(() => syncDay(load(), today()));
  const [state, setState] = useState<GameState>(initial.state);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const marksRef = useRef(marks);
  marksRef.current = marks;
  const stateRef = useRef(state);
  const nextId = useRef(1);

  // Si el navegador no deja guardar (modo privado, almacenamiento lleno), se avisa en pantalla.
  const [saveFailed, setSaveFailed] = useState(false);
  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
    try {
      // Una versión más nueva de la app guardó otro formato: esta pestaña vieja no lo pisa.
      if (storedFromNewerVersion(localStorage.getItem(gameKey))) throw new Error("versión más nueva");
      localStorage.setItem(gameKey, JSON.stringify(next));
      setSaveFailed(false);
    } catch {
      /* El juego sigue en memoria durante la sesión. */
      setSaveFailed(true);
    }
  }, []);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.storageArea === localStorage && (event.key === gameKey || event.key === null)) {
        const next = load();
        stateRef.current = next;
        setState(next);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // Si al abrir la app un protector salvó la racha (o se perdió), se avisa una vez.
  useEffect(() => {
    if (initial.usedFreezes === 0 && initial.lostStreak === 0) return;
    commit(initial.state);
    const reward = {
      xp: 0,
      goalReached: false,
      streak: 0,
      streakMilestone: null,
      freezeEarned: false,
      freezeFull: false,
      levelUp: null,
      achievements: [],
      firstOfDay: false,
      usedFreezes: initial.usedFreezes,
      lostStreak: initial.lostStreak,
      questsComplete: false,
    };
    setToasts([{ id: nextId.current++, reward, label: "Tu racha" }]);
    const timer = window.setTimeout(() => setToasts([]), 5000);
    return () => window.clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const award = useCallback(
    (kind: ActivityKind, label: string, detail: ActivityDetail = {}, extraMarks?: Marks, silent = false) => {
      const merged = extraMarks ? new Map([...marksRef.current, ...extraMarks]) : marksRef.current;
      const { state: next, reward } = record(
        stateRef.current,
        kind,
        today(),
        { hour: new Date().getHours(), ...detail },
        (s, d) => evaluate(s, d, merged),
      );
      commit(next);
      // En el cierre de una ronda la pantalla ya muestra la recompensa: sin avisos repetidos.
      if (silent) return reward;
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, reward, label }]);
      window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000);
      return reward;
    },
    [commit],
  );

  const update = useCallback(
    (change: (state: GameState) => GameState) => commit(change(stateRef.current)),
    [commit],
  );

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  return { state, award, update, toasts, dismiss, saveFailed };
}
export type Game = ReturnType<typeof useGame>;
