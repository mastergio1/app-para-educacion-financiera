import type { ReactNode, RefObject } from "react";
import { catalog } from "./curriculum/catalog";
import {
  issueHref,
  pulseCatalog,
  pulseRoute,
  sampleHref,
} from "./pulseCatalog";
import { plusRoute } from "./plus/plusApi";
import { planDays, prices } from "./plus/plusRules";
import "./plans.css";

function Comparison({
  topic,
  free,
  plus,
  expanded = false,
}: {
  topic: string;
  free: ReactNode;
  plus: ReactNode;
  expanded?: boolean;
}) {
  return (
    <details className="plan-comparison" open={expanded}>
      <summary>{topic}</summary>
      <dl>
        <div>
          <dt>Gratis</dt>
          <dd>{free}</dd>
        </div>
        <div>
          <dt>Plus</dt>
          <dd>{plus}</dd>
        </div>
      </dl>
    </details>
  );
}

export function PlansPage({
  titleRef,
  reviewMode,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  reviewMode: boolean;
}) {
  const freeModules = catalog.filter((item) => item.access === "gratis");
  const inReview = freeModules.filter(
    (item) => item.status === "review",
  ).length;
  const sunday = pulseCatalog
    .filter((issue) => issue.kind === "dominical")
    .sort((a, b) => b.editionDate.localeCompare(a.editionDate))[0];
  const daily = pulseCatalog.filter((issue) => issue.kind === "diaria");
  const dailyApproved = daily.some((issue) => issue.approval !== null);
  return (
    <article className="plans">
      <h1 ref={titleRef} tabIndex={-1}>
        Planes de Rubicon
      </h1>
      <p className="dek">
        El pensum completo es gratis. Plus suma herramientas para tu propio
        dinero y más profundidad. Una institución puede financiar ese acceso
        para su grupo.
      </p>
      <div className="plan-cards">
        <section className="plan-card plan-free">
          <h2>Gratis</h2>
          <p className="plan-price">US$0</p>
          <p>
            {freeModules.length} módulos, {freeModules.length * 3}{" "}
            lecciones y {freeModules.length} retos con evaluación y
            seguimiento del progreso.
          </p>
          <p className="plan-note">
            {reviewMode
              ? `Puedes probar los ${freeModules.length} en esta vista. De ellos, ${inReview} esperan aprobación editorial.`
              : `Hoy puedes cursar ${freeModules.length - inReview}. Los ${inReview} en revisión también pertenecen a Gratis.`}
          </p>
          <a className="bank-link" href="#pensum">
            Abrir el pensum gratuito
          </a>
        </section>
        <section className="plan-card">
          <h2>Plus</h2>
          <p className="plan-price">
            {prices.ve.mensual} al mes
          </p>
          <p>
            O {prices.ve.anual} al año ({planDays.anual} días). Incluye Gratis
            y suma Mis finanzas, el informe completo de Empresa bajo la lupa,
            laboratorios avanzados y práctica a tu medida.
          </p>
          <p className="plan-note">
            Precio de la beta. En Venezuela se paga en bolívares a la tasa BCV;
            en otros países, {prices.otros.mensual} al mes. Se activa con un
            código, sin renovación automática. Prueba {planDays.prueba} días
            gratis.
          </p>
          <a className="bank-link" href={plusRoute}>
            Ver Rubicon Plus
          </a>
        </section>
        <section className="plan-card">
          <h2>Institucional</h2>
          <p className="plan-price">A convenir</p>
          <p>
            Mediante un convenio, una entidad podría financiar la plataforma
            completa, incluidas las funciones Plus para su grupo. El alumno
            accedería sin pagar una suscripción individual.
          </p>
          <p className="plan-note">
            El precio se negocia según el alcance, el volumen y el soporte. La
            propuesta cubre acceso al servicio. Rubicon conserva la propiedad
            del código y puede ofrecerlo a otras entidades.
          </p>
        </section>
      </div>
      <h2 className="plan-details-title">Qué incluye cada plan</h2>
      <Comparison
        topic="Empresa bajo la lupa"
        expanded
        free={
          <>
            <p>
              Resumen educativo del domingo. Presenta cómo gana dinero una
              empresa y una pregunta que puedes investigar en la fuente
              original.
            </p>
            {sunday ? (
              <a href={issueHref(sunday)}>
                {sunday.approval
                  ? "Leer resumen dominical"
                  : "Ver borrador del resumen"}
              </a>
            ) : (
              <small>Pendiente de aprobación editorial</small>
            )}
          </>
        }
        plus={
          <>
            <p>
              Informe dominical completo de análisis fundamental: el negocio,
              sus estados financieros, sus riesgos y las preguntas abiertas,
              con enlace a los informes anuales y trimestrales. Con archivo de
              los informes anteriores y buscador.
            </p>
            {sampleHref ? (
              <a href={sampleHref}>Ver muestra del informe Plus</a>
            ) : (
              <small>Próximamente en Plus.</small>
            )}
          </>
        }
      />
      <Comparison
        topic="Tus finanzas"
        free={
          <>
            <p>
              Presupuesto, compromisos y metas de ahorro en los módulos, con
              casos de práctica.
            </p>
            <a href="#ahorra-meta">Practicar una meta</a>
            {reviewMode ? (
              <a href="#curso/presupuesto-mensual">
                Revisar presupuesto mensual
              </a>
            ) : (
              <small>El módulo de presupuesto mensual está en revisión.</small>
            )}
          </>
        }
        plus={
          <p>
            <strong>Mis finanzas:</strong> tu presupuesto del mes en tu moneda
            y en dólares, metas reales con aviso para apartar el dinero, plan
            de deudas, fondo de emergencia y exportar a PDF. Tus datos quedan
            solo en tu teléfono. Próximamente.
          </p>
        }
      />
      <Comparison
        topic="Radar de Carteras y laboratorios"
        free={
          <>
            <p>
              Ejercicios de riesgo con dinero ficticio. Cambia los pesos y
              observa la concentración, las pérdidas ante un choque y la caída
              desde un máximo anterior.
            </p>
            <a href="#radar-carteras">Abrir el Radar básico</a>
          </>
        }
        plus={
          <p>
            El Radar en siete dimensiones: concentración, diversificación,
            pérdidas extremas, resistencia a choques, secuencia de
            rendimientos, exposición a factores y riesgo cambiario. Además, un
            simulador de tarjeta y préstamos y una proyección de tu ahorro con
            inflación. Próximamente.
          </p>
        }
      />
      <Comparison
        topic="Práctica"
        free={
          <p>
            Lecciones, retos y sus variantes, el reto del día y el repaso
            exprés de cada día.
          </p>
        }
        plus={
          <p>
            «Repasa mis errores» sin límite, con las preguntas que fallaste, y
            un modo examen por nivel que te dice qué temas reforzar.
            Próximamente.
          </p>
        }
      />
      <Comparison
        topic="Actualidad económica"
        free={
          <>
            <p>
              <strong>Radar Diario.</strong> Ediciones completas con fuente,
              ejercicio y enlace al módulo correspondiente.
            </p>
            {daily.length ? (
              <a href={pulseRoute}>
                {dailyApproved
                  ? "Leer el Radar Diario"
                  : "Ver borradores del Radar Diario"}
              </a>
            ) : (
              <small>Pendiente de aprobación editorial</small>
            )}
          </>
        }
        plus={
          <p>
            Lo mismo que Gratis: la actualidad económica es para todos.
          </p>
        }
      />
      <Comparison
        topic="Perfil y respaldo"
        free={
          <p>
            Rango, racha, logros, ligas y amigos. Todos compiten igual en las
            ligas.
          </p>
        }
        plus={
          <p>
            La insignia Plus en tu perfil (ya incluida). Luego, temas de color
            y una copia de tu avance en la nube para cambiar de teléfono. Solo
            se ven: no dan ventaja en el juego.
          </p>
        }
      />
    </article>
  );
}
