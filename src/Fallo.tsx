import { Component, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { appVersion, reportError, sendReport } from "./report.ts";

/**
 * Si una pantalla falla al dibujarse, en vez de quedar en blanco se ofrece volver al inicio y
 * reportarlo. El progreso está guardado en el teléfono: volver al inicio no lo borra.
 */
export class Fallo extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { error: reportError(error instanceof Error ? error.name : "") };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  render() {
    if (this.state.error === null) return this.props.children;
    return <Rescue error={this.state.error} />;
  }
}

const gameKey = "rubicon:juego:v1";
const backupKey = "rubicon:juego:v1:respaldo";
/** Tarjetas cerradas del inicio: no es progreso y un valor dañado puede tumbar el inicio. */
const homeKey = "rubicon:inicio:v1";
const olderKey = "rubicon:juego:v1:respaldo-anterior";

function hasBackup() {
  try {
    return localStorage.getItem(backupKey) !== null;
  } catch {
    return false;
  }
}

function Rescue({ error }: { error: string }) {
  const [note, setNote] = useState("");
  const atHome = !location.hash || location.hash === "#";
  /** Si falla el propio inicio, se guarda una copia del juego en el teléfono y se empieza de cero. */
  function restart() {
    try {
      const raw = localStorage.getItem(gameKey);
      if (raw !== null) {
        // Nada se pierde sin copia: la copia anterior pasa a «anterior» y el juego actual queda como copia.
        const previous = localStorage.getItem(backupKey);
        if (previous !== null && previous !== raw) localStorage.setItem(olderKey, previous);
        localStorage.setItem(backupKey, raw);
      }
      localStorage.removeItem(gameKey);
      localStorage.removeItem(homeKey);
    } catch {
      /* Sin almacenamiento no hay nada que reparar. */
    }
    location.replace(location.pathname);
  }
  /** Intercambia el juego actual y la copia: se puede deshacer repitiendo el paso y nada se borra. */
  function recover() {
    try {
      const saved = localStorage.getItem(backupKey);
      const current = localStorage.getItem(gameKey);
      if (saved !== null) {
        localStorage.setItem(gameKey, saved);
        if (current !== null) localStorage.setItem(backupKey, current);
      }
      localStorage.removeItem(homeKey);
    } catch {
      /* Sin almacenamiento no hay nada que recuperar. */
    }
    location.replace(location.pathname);
  }
  return (
    <main className="fallo">
      <div role="alert">
        <h1>Algo falló en esta pantalla</h1>
        <p>Tu progreso está guardado en este teléfono. Vuelve al inicio para seguir.</p>
      </div>
      <p>
        <a
          className="primary"
          href="./"
          onClick={(event) => {
            event.preventDefault();
            location.replace(location.pathname);
          }}
        >
          Volver al inicio
        </a>
      </p>
      {atHome && (
        <p>
          <button type="button" className="ghost" onClick={restart}>
            Guardar una copia y empezar de nuevo
          </button>
          <br />
          <small>Tu avance queda copiado en este teléfono para recuperarlo después; no se borra.</small>
        </p>
      )}
      {atHome && hasBackup() && (
        <p>
          <button type="button" className="ghost" onClick={recover}>
            Recuperar la copia guardada
          </button>
        </p>
      )}
      <p>
        <button type="button" className="ghost" onClick={async () => setNote(await sendReport(error))}>
          Reportar el error
        </button>
      </p>
      <p className="small" aria-live="polite">
        {note}
      </p>
      <p className="small">Versión {appVersion}</p>
    </main>
  );
}
