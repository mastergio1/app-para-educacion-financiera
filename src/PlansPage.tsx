import type { ReactNode, RefObject } from "react";
import { catalog } from "./curriculum/catalog";
import {
  issueHref,
  pulseCatalog,
  pulseRoute,
  sampleHref,
} from "./pulseCatalog";
import { plusRoute } from "./plus/plusApi";
import { planDays, priceFor, prices } from "./plus/plusRules";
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
  country,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  reviewMode: boolean;
  country: string;
}) {
  const price = priceFor(country);
  // Lo que hoy se puede cursar, no lo que está en preparación.
  const open = catalog.filter(
    (item) => item.access === "gratis" && (reviewMode || item.status === "beta"),
  ).length;
  const sunday = pulseCatalog
    .filter((issue) => issue.kind === "dominical")
    .sort((a, b) => b.editionDate.localeCompare(a.editionDate))[0];
  const daily = pulseCatalog.filter((issue) => issue.kind === "diaria");
  return (
    <article className="plans">
      <h1 ref={titleRef} tabIndex={-1}>
        Planes de Rubicon
      </h1>
      <p className="dek">
        Aprender es gratis. Plus es para el adulto que quiere aplicar lo
        aprendido a su propio dinero. Un colegio o una institución puede dar
        acceso a todo su grupo.
      </p>
      <div className="plan-cards">
        <section className="plan-card plan-free">
          <h2>Gratis</h2>
          <p className="plan-price">US$0</p>
          <p>
            {open} módulos, {open * 3} lecciones y {open} casos con
            evaluación, el reto del día, el repaso y las ligas.
          </p>
          <p className="plan-note">
            Cada módulo nuevo que se publique también será gratis.
          </p>
          <a className="bank-link" href="#ruta">
            Ir a Aprender
          </a>
        </section>
        <section className="plan-card">
          <h2>Plus</h2>
          <p className="plan-price">
            {price.mensual} al mes
          </p>
          <p>
            O {price.anual} al año ({planDays.anual} días). Para adultos:
            herramientas para tu propio dinero, como Mis finanzas y el informe
            completo de Empresa bajo la lupa.
          </p>
          <p className="plan-note">
            {country === "ve"
              ? "Se paga en bolívares a la tasa BCV del día."
              : `En Venezuela, ${prices.ve.mensual} al mes.`}{" "}
            Se activa con un código, sin renovación automática. Prueba{" "}
            {planDays.prueba} días gratis.
          </p>
          <a className="bank-link" href={plusRoute}>
            Ver Rubicon Plus
          </a>
        </section>
        <section className="plan-card">
          <h2>Institucional</h2>
          <p className="plan-price">A convenir</p>
          <p>
            Un colegio, una cooperativa o una empresa da acceso completo a su
            grupo, con el modo aula para docentes. El alumno no paga.
          </p>
          <p className="plan-note">
            El precio depende del tamaño del grupo. Empezamos con un piloto.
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
            {sunday && (
              <a href={issueHref(sunday)}>Leer el resumen del domingo</a>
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
            {sampleHref && (
              <a href={sampleHref}>Ver muestra del informe Plus</a>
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
            {reviewMode && (
              <a href="#curso/presupuesto-mensual">
                Revisar presupuesto mensual
              </a>
            )}
          </>
        }
        plus={
          <p>
            <strong>Mis finanzas:</strong> tu presupuesto del mes en tu moneda
            y en dólares, metas reales con aviso para apartar el dinero, plan
            de deudas, fondo de emergencia y exportar a PDF. Tus datos quedan
            solo en tu teléfono.
          </p>
        }
      />
      <Comparison
        topic="Laboratorios"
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
            inflación.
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
          </p>
        }
      />
      <Comparison
        topic="Actualidad económica"
        free={
          <>
            <p>
              <strong>El Pulso.</strong> Ediciones completas con fuente,
              ejercicio y enlace al módulo correspondiente.
            </p>
            {daily.length > 0 && <a href={pulseRoute}>Leer El Pulso</a>}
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
            Racha, logros, ligas y amigos. Todos compiten igual en las ligas.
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
