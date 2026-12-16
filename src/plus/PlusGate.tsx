import type { ReactNode } from "react";
import { today } from "../game/useGame.ts";
import { plusRoute, usePlusStatus } from "./plusApi.ts";
import "./plus.css";

/**
 * Muestra `children` a quien tiene Plus. A los demás, una vista previa real de lo que hay
 * (`preview`) y el enlace a Plus: nunca una pantalla vacía ni un candado sin explicación.
 */
export function PlusGate({ title, text, preview, children }: { title: string; text: string; preview: ReactNode; children: ReactNode }) {
  const status = usePlusStatus(today());
  if (status.active) return <>{children}</>;
  return (
    <section className="plus-gate" aria-label={`${title}: parte de Plus`}>
      <div className="plus-gate-preview">{preview}</div>
      <div className="plus-gate-call">
        <p className="plus-gate-title">
          <span aria-hidden="true">⭐</span> {title}
        </p>
        <p>{text}</p>
        <a className="primary" href={plusRoute}>
          Desbloquear con Plus
        </a>
      </div>
    </section>
  );
}

/** La insignia del perfil: un detalle visual, sin ninguna ventaja en el juego. */
export function PlusBadge() {
  return (
    <span className="plus-badge" title="Tiene Rubicon Plus">
      <span aria-hidden="true">⭐</span> Plus
    </span>
  );
}
