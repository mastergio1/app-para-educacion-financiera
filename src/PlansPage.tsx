import type { ReactNode, RefObject } from "react";
import { catalog } from "./curriculum/catalog";
import {
  issueHref,
  pulseCatalog,
  pulseRoute,
  sampleHref,
} from "./pulseCatalog";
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
          <dt>Plus · Propuesta</dt>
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
        El pensum fundamental completo es gratuito. Plus propone más práctica y
        herramientas especializadas. Una institución puede financiar ese acceso
        para su grupo.
      </p>
      <div className="plan-cards">
        <section className="plan-card plan-free">
          <h2>Gratis</h2>
          <p className="plan-price">US$0</p>
          <p>
            {freeModules.length} módulos, {freeModules.length * 3}{" "}
            microlecciones y {freeModules.length} retos con evaluación y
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
          <p className="plan-price hypothesis">
            US$2,99 al mes · Precio hipotético
          </p>
          <p>
            Incluye Gratis y propone formación especializada, más simulaciones e
            investigaciones con fuentes primarias.
          </p>
          <p className="plan-note">
            La suscripción sigue en estudio. La beta muestra el catálogo sin
            activar cobros.
          </p>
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
              Informe dominical completo de análisis fundamental. Estudiaría el
              negocio, sus estados financieros, sus riesgos y las preguntas
              abiertas con informes anuales, resultados trimestrales y otros
              documentos oficiales.
            </p>
            {sampleHref ? (
              <a href={sampleHref}>Ver muestra del informe Plus</a>
            ) : (
              <small>
                Propuesto para emisores venezolanos e internacionales.
              </small>
            )}
          </>
        }
      />
      <Comparison
        topic="Formación y práctica"
        free={
          <p>
            Organiza, Ahorra, Aprende y Practica incluyen las microlecciones,
            los retos, sus variantes y el progreso local.
          </p>
        }
        plus={
          <p>
            Formación adicional en finanzas conductuales y gestión de carteras.
            Pendiente de desarrollo.
          </p>
        }
      />
      <Comparison
        topic="Finanzas personales"
        free={
          <>
            <p>Presupuesto básico y metas de ahorro.</p>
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
            Planificación financiera avanzada. Las herramientas concretas están
            por definir.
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
            <p>
              <strong>Radar Semanal.</strong> Resumen, contexto y un ejercicio
              corto conectado con una lección. Pendiente de desarrollo.
            </p>
          </>
        }
        plus={
          <p>
            Incluye la actualidad de Gratis y propone una biblioteca de
            investigaciones ampliada. La biblioteca está pendiente de
            desarrollo.
          </p>
        }
      />
      <Comparison
        topic="El Enjambre"
        free={
          <>
            <p>
              Selección de escenarios básicos con voces ficticias y ejercicios
              guiados.
            </p>
            {reviewMode ? (
              <a href="#el-enjambre">Probar escenarios en revisión</a>
            ) : (
              <small>Escenarios de El Enjambre en revisión.</small>
            )}
          </>
        }
        plus={
          <p>
            Más escenarios y comparaciones de cómo cambian las decisiones al
            variar un supuesto. Laboratorio ampliado pendiente de desarrollo.
          </p>
        }
      />
      <Comparison
        topic="Radar de Carteras"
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
            Se propone un laboratorio de siete dimensiones. Incluiría
            concentración, diversificación, pérdidas extremas, resistencia a
            choques, secuencia de rendimientos, exposición a factores y riesgo
            cambiario.
          </p>
        }
      />
      <Comparison
        topic="Tutor personalizado con IA"
        free={
          <p>
            El pensum se puede completar con las pistas y los ejemplos
            incluidos.
          </p>
        }
        plus={
          <p>
            Posible ampliación futura, sujeta a disponibilidad autorizada. El
            tutor sigue sin confirmarse.
          </p>
        }
      />
    </article>
  );
}
