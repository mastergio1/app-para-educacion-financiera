import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { q, options } from "./model";
import { localizeStrings, useDollarMoney } from "../dollarMoney";
import { reviewMode } from "./Curriculum";
import { localizeStandalone, storedMoney } from "./localize";

// Keys are the original beta content IDs. Display numbers come from the catalogue.
const checks = {
  "01": [
    q(
      "Tienes Bs 200 en billetes y pagas Bs 100 en efectivo. ¿Qué cuenta cambia?",
      "La cartera de efectivo.",
      ["La cuenta bancaria.", "Las dos bajan Bs 100."],
      "Mira de dónde salió el pago.",
    ),
    q(
      "Al retirar Bs 250 de tu cuenta y guardarlos en la cartera, ¿qué pasa con el total propio si el retiro es gratuito?",
      "Se mantiene.",
      ["Sube Bs 250.", "Baja Bs 250."],
      "Registra ambos lados del movimiento.",
    ),
    q(
      "El 7 de diciembre de 2026 tienes Bs 900 y US$10. A la tasa ficticia de Bs 50/US$, ¿cuál es el total equivalente?",
      "US$28",
      ["US$910", "US$18"],
      "Convierte el subtotal en bolívares y luego añade los dólares.",
    ),
  ],
  "02": [
    q(
      "Con US$95 en mano y US$60 por cobrar, ¿cuánto puedes distribuir hoy?",
      "US$95",
      ["US$155", "US$60"],
      "Cuenta solo ingresos que ya llegaron.",
    ),
    q(
      "El mercado necesario vence el martes y el alquiler el fin de semana. El cine es opcional. ¿Por dónde empiezas?",
      "Por el mercado del martes.",
      ["Por el cine.", "Por el pago con el nombre más conocido."],
      "Revisa necesidad y vencimiento.",
    ),
    q(
      "Los gastos necesarios suman US$105 y tienes US$95. ¿Cuánto queda libre?",
      "Nada. Faltan US$10 para cubrir lo necesario.",
      ["US$10 para ocio.", "US$95 para ocio."],
      "Distingue un margen negativo de dinero que se puede gastar.",
    ),
  ],
  "03": [
    q(
      "Un curso cuesta US$60. Ya apartaste US$12. ¿Cuánto falta?",
      "US$48",
      ["US$60", "US$72"],
      "Resta el saldo reservado al precio.",
    ),
    q(
      "Faltan US$48 y puedes ahorrar US$8 semanales. ¿En cuántas semanas llegas?",
      "6 semanas",
      ["4 semanas", "8 semanas"],
      "Divide el faltante por el aporte posible.",
    ),
    q(
      "Quedan US$42 y tres semanas. ¿Qué aporte exige la fecha original?",
      "US$14 por semana.",
      ["US$12 por semana.", "US$6 por semana."],
      "Reparte el faltante entre las semanas aún disponibles.",
    ),
  ],
  "04": [
    q(
      "Si la misma reparación cuesta más y tu saldo permanece igual, ¿qué cambia?",
      "El saldo cubre una parte menor del precio.",
      ["El número de bolívares cae solo.", "La fecha de cobro se adelanta."],
      "Compara poder de compra y saldo nominal.",
    ),
    q(
      "De Bs 1.500 apartados, Bs 600 se liberan en tres días. ¿Cuánto tienes disponible hoy?",
      "Bs 900",
      ["Bs 1.500", "Bs 600"],
      "Excluye lo que sigue bloqueado.",
    ),
    q(
      "La reparación vence hoy y cuesta Bs 1.200. Hay Bs 900 accesibles. ¿Qué falta?",
      "Bs 300",
      ["Bs 1.200", "Nada porque se cobrará más adelante."],
      "Compara los dos importes de hoy.",
    ),
  ],
  "05": [
    q(
      "Un taller promete devolver US$100 en un año si cumple. ¿Qué representa el bono?",
      "Una deuda del taller.",
      ["Propiedad de todas sus máquinas.", "Un dividendo garantizado."],
      "Identifica quién debe el pago.",
    ),
    q(
      "Compras una acción de una empresa ficticia. ¿Qué tienes?",
      "Una participación en el negocio.",
      [
        "Una cuota de préstamo con cobro fijo.",
        "Un depósito disponible a la vista.",
      ],
      "Distingue ser dueño de prestar.",
    ),
    q(
      "Dos fondos invierten en las mismas dos empresas. ¿Qué mirarías antes de combinarlos?",
      "Sus tenencias y pesos.",
      ["Solo sus dos nombres.", "Solo el número de recibos."],
      "Busca exposiciones repetidas.",
    ),
  ],
  "06": [
    q(
      "Sobre US$15 ficticios, ¿cuánto es el 10 % antes de gastos?",
      "US$1,50",
      ["US$15", "US$0,15"],
      "Una décima parte se obtiene dividiendo entre diez.",
    ),
    q(
      "La ganancia bruta es US$1,50 y la comisión US$2. ¿Qué resultado esperas?",
      "Una pérdida.",
      ["Una ganancia.", "Un cambio de cero."],
      "Compara los dos montos.",
    ),
    q(
      "Si empiezas con US$15 y el cambio es −US$0,50, ¿cuánto queda?",
      "US$14,50",
      ["−US$0,50", "US$15,50"],
      "Suma al saldo inicial el cambio con su signo.",
    ),
  ],
  "07": [
    q(
      "La caja registra 120 cuadernos y la dueña dice «fue excelente». ¿Qué puedes verificar con la caja?",
      "La cantidad registrada.",
      ["La valoración de excelente.", "Que hubo ganancia."],
      "Distingue registro y valoración.",
    ),
    q(
      "Dos noticias citan la misma planilla. ¿Cuántos registros independientes tienes?",
      "Uno",
      ["Dos", "Tres"],
      "Rastrea dónde empezó el conteo.",
    ),
    q(
      "Conoces las ventas pero no el costo. ¿Qué queda abierto?",
      "La ganancia del negocio.",
      [
        "Si existe la cifra de ventas.",
        "Qué mes tuvo el registro, aunque la fecha esté escrita.",
      ],
      "La ganancia descuenta los costos.",
    ),
  ],
  "08": [
    q(
      "Te presionan a transferir antes de conocer el nombre legal. ¿Qué harías?",
      "Pausar y verificar la identidad.",
      ["Transferir por el plazo corto.", "Reenviar las claves para confirmar."],
      "La urgencia no verifica al intermediario.",
    ),
    q(
      "Necesitas tu dinero en 21 días. ¿Qué dato preguntarías primero sobre el acceso?",
      "La primera fecha y las condiciones de retiro.",
      ["El color de la aplicación.", "La cantidad de seguidores."],
      "Relaciona las condiciones con tu plazo.",
    ),
    q(
      "El primer retiro es el día 90 y debes pagar el día 21. ¿Qué dato sostiene esperar?",
      "El dinero podría llegar 69 días tarde.",
      ["El retiro es inmediato.", "La fecha del gasto no importa."],
      "Compara ambas fechas en la misma escala.",
    ),
  ],
};
export function LegacyLesson({
  code,
  index,
  children,
  format,
}: {
  format?: (text: string) => string;
  code: string;
  index: number;
  children: ReactNode;
}) {
  const [state, setState] = useState<"start" | "hint" | "explain">("start");
  const [money] = useState(storedMoney);
  const base = checks[code as keyof typeof checks]?.[index];
  const display = useDollarMoney();
  // Conserva el par de monedas en los ejercicios de conversión. Los casos
  // de una sola moneda siguen el mismo selector que la explicación.
  const question = base && (code === "01" || code === "04"
    ? localizeStandalone(base, money)
    : localizeStrings(base, format ?? display.text));
  const example = useRef<HTMLElement>(null);
  useEffect(() => {
    if (state === "explain") example.current?.focus({ preventScroll: true });
  }, [state]);
  if (!reviewMode || !question) return <>{children}</>;
  if (state === "explain")
    return (
      <section aria-label="Ejemplo resuelto" ref={example} tabIndex={-1}>
        {children}
      </section>
    );
  return (
    <section>
      <h2>{question.prompt}</h2>
      <div className="reason-choices">
        {options(question).map((choice) => (
          <button
            key={choice}
            onClick={() =>
              setState(question.correct.includes(choice) ? "explain" : "hint")
            }
          >
            {choice}
          </button>
        ))}
      </div>
      {state === "hint" && <p role="status">{question.hint}</p>}
      <button className="textbtn" onClick={() => setState("explain")}>
        Ver ejemplo guiado
      </button>
    </section>
  );
}
