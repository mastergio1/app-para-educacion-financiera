import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  AccountError,
  emailAvailable,
  enter,
  keepLocal,
  keepStorage,
  leave,
  removeAccount,
  requestCode,
  readAccount,
  takeSaved,
  startSync,
  sync,
  useAccount,
} from "./account.ts";

function when(iso: string | null) {
  if (!iso) return "todavía no";
  const d = new Date(iso);
  return d.toLocaleString("es", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

/** Aviso breve para pantallas como el resultado del test: solo si el guardado con correo está activo. */
export function SaveHint() {
  const account = useAccount();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!account) void emailAvailable().then(setOn);
  }, [account]);
  if (account || !on) return null;
  return (
    <p className="save-hint">
      Para no repetir el test si cambias de teléfono, <a href="#yo">guarda tu progreso con tu correo en «Yo»</a>.
    </p>
  );
}

/** «Guardar mi progreso» en Yo: correo, código de 6 dígitos y copia automática. */
export function SaveProgress() {
  const account = useAccount();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    void emailAvailable().then(setAvailable);
  }, []);
  useEffect(() => {
    if (account) {
      startSync();
      keepStorage();
    }
  }, [account]);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await work();
    } catch (e) {
      setError(e instanceof AccountError ? e.message : "Algo falló. Prueba de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function ask(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await requestCode(email);
      setSent(true);
      setCode("");
    });
  }

  function login(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await enter(email, code);
      setSent(false);
      setCode("");
      if (!readAccount()?.pending) setNote("Listo. Tu progreso queda guardado con tu correo.");
    });
  }

  if (available === null && !account) return null;
  if (!available && !account) return null;

  return (
    <section className="save-progress" aria-labelledby="save-title">
      <h2 id="save-title">Guardar mi progreso</h2>
      {account?.pending ? (
        <div className="save-choice" role="group" aria-label="¿Qué progreso usas?">
          <p>
            Encontramos un progreso guardado el <strong>{when(account.saved)}</strong>. Este teléfono también tiene avance.
            ¿Con cuál sigues? El guardado automático está en pausa hasta que elijas.
          </p>
          <button className="primary" disabled={busy} onClick={() => void run(takeSaved)}>
            Traer el progreso guardado
          </button>
          <button
            className="ghost"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await keepLocal();
                setNote("Listo. Se guardó el progreso de este teléfono.");
              })
            }
          >
            Quedarme con el de este teléfono
          </button>
          <button className="textbtn" disabled={busy} onClick={() => void run(leave)}>
            Salir sin cambiar las copias
          </button>
        </div>
      ) : account ? (
        <>
          <p>
            Tu progreso se guarda solo con <strong>{account.email}</strong>. Última copia: {when(account.saved)}.
          </p>
          <p className="small">Si cambias de teléfono o se borra el navegador, entra con el mismo correo y vuelve todo: tu nivel, el test y tus lecciones.</p>
          <div className="save-actions">
            <button
              className="ghost"
              disabled={busy}
              onClick={() => void run(async () => {
                await sync(true);
                setNote("Copia guardada.");
              })}
            >
              Guardar ahora
            </button>
            <button className="textbtn" disabled={busy} onClick={() => void run(leave)}>
              Salir en este teléfono
            </button>
          </div>
          <details>
            <summary>Borrar mi cuenta</summary>
            <p className="small">Se borra la copia guardada en el servidor. El avance de este teléfono se queda.</p>
            <button className="textbtn" disabled={busy} onClick={() => void run(removeAccount)}>
              Borrar mi cuenta y la copia guardada
            </button>
          </details>
        </>
      ) : !sent ? (
        <form onSubmit={ask}>
          <p>Así, si cambias de teléfono o se borra el navegador, no pierdes tu nivel ni tienes que repetir el test.</p>
          <label>
            Tu correo
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@ejemplo.com"
            />
          </label>
          <button className="primary" disabled={busy || !email.trim()}>
            Enviarme un código
          </button>
          <p className="small">
            Te enviaremos un código de 6 dígitos. Mientras tengas la sesión abierta, este teléfono conserva tu correo.
            El servidor guarda una huella para reconocer tu cuenta. Si eres menor de edad, pide permiso a tu representante.
          </p>
        </form>
      ) : (
        <form onSubmit={login}>
          <p>
            Te enviamos un código a <strong>{email.trim()}</strong>. Revisa también la carpeta de spam.
          </p>
          <label>
            Código de 6 dígitos
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy || code.replace(/\D/g, "").length !== 6}>
            Entrar
          </button>
          <button type="button" className="textbtn" disabled={busy} onClick={() => setSent(false)}>
            Usar otro correo
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {note && <p role="status">{note}</p>}
    </section>
  );
}
