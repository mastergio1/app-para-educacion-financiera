import { Component, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { appVersion, sendReport } from "./report.ts";

/**
 * Si una pantalla falla al dibujarse, en vez de quedar en blanco se ofrece volver al inicio y
 * reportarlo. El progreso está guardado en el teléfono: volver al inicio no lo borra.
 */
export class Fallo extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? `${error.name}: ${error.message}` : String(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(error, info.componentStack);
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
      // La primera copia no se pisa: un segundo intento no borra el avance que se quería guardar.
      if (raw !== null && localStorage.getItem(backupKey) === null) localStorage.setItem(backupKey, raw);
      localStorage.removeItem(gameKey);
      localStorage.removeItem(homeKey);
    } catch {
      /* Sin almacenamiento no hay nada que reparar. */
    }
    location.replace(location.pathname);
  }
  /** Vuelve a poner la copia guardada; la copia se conserva por si hace falta otra vez. */
  function recover() {
    try {
      const raw = localStorage.getItem(backupKey);
      if (raw !== null) localStorage.setItem(gameKey, raw);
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
