import { q } from "./model.ts";
import type { Question } from "./model.ts";
import { levels } from "./levels.ts";

/**
 * Test de ubicación: 4 preguntas por nivel (una por módulo), de abajo hacia arriba.
 * Pasa el nivel con 3 de 4; con 2 fallos el nivel se cierra sin hacer las demás.
 * «No lo sé» cuenta como fallo y no se corrige pregunta a pregunta.
 * El test nunca escribe marcas de lección, diagnóstico ni dominio.
 */
export const dontKnow = "No lo sé";
export interface PlacementQuestion {
  level: number;
  module: string;
  question: Question;
}
const item = (level: number, module: string, question: Question): PlacementQuestion => ({ level, module, question });

export const placementBank: PlacementQuestion[] = [
  item(1, "saldos", q(
    "Tienes Bs 600 y US$10. La tasa del caso es Bs 50 por dólar. ¿Cuánto tienes en total, en dólares?",
    "US$22",
    ["US$610", "US$12"],
    "Convierte los bolívares a dólares antes de sumar.",
  )),
  item(1, "compromisos", q(
    "Tienes US$95. Esta semana vencen el mercado (US$32), el transporte (US$18) y el alquiler (US$55). Una salida al cine de US$12 es opcional. ¿Cuánto te queda libre?",
    "Nada: faltan US$10 para lo necesario",
    ["US$10 para el cine", "US$95, porque el alquiler vence el domingo"],
    "Primero lo que ya tiene dueño; después lo opcional.",
  )),
  item(1, "presupuesto-mensual", q(
    "Sara fijó US$20 al mes para entretenimiento. Paga series US$9, música US$6, nube US$3 y otra plataforma de video de US$8 que no abre hace dos meses. ¿Qué ajuste deja sus cargos dentro del límite?",
    "Cancelar la plataforma que no usa: bajan a US$18",
    ["Ninguno: cada cargo es menor que US$20", "Cancelar la nube, la más barata: bajan a US$23"],
    "Suma todos los cargos y compáralos con el límite.",
  )),
  item(1, "pagos-seguros", q(
    "Te llaman para «liberar» una transferencia y te piden el código que acaba de enviarte el banco. ¿Qué haces con el código?",
    "Lo guardo y consulto por el canal oficial que ya conozco",
    ["Lo leo solo si quien llama sabe mi nombre y mi cuenta", "Lo reenvío para que liberen la transferencia"],
    "El banco nunca pide ese código por teléfono.",
  )),
  item(2, "ahorro", q(
    "Quieres juntar US$60 y ya tienes US$12. Después de tus gastos necesarios puedes apartar US$8 por semana. ¿En cuántas semanas llegas?",
    "6 semanas",
    ["4 semanas", "8 semanas"],
    "Resta lo que ya tienes y divide entre el aporte.",
  )),
  item(2, "imprevistos", q(
    "Apartaste Bs 1.500 para emergencias, pero Bs 600 se liberan recién en tres días. Una reparación de Bs 1.200 vence hoy. ¿Cuánto te falta hoy?",
    "Bs 300",
    ["Nada, porque tienes Bs 1.500", "Bs 1.200"],
    "Cuenta solo lo que puedes usar hoy.",
  )),
  item(2, "monedas", q(
    "Una cesta cuesta Bs 100 y tienes Bs 500. El mes siguiente la cesta cuesta Bs 125 y tus Bs 500 siguen iguales. ¿Cuántas cestas completas puedes pagar?",
    "4",
    ["5", "6"],
    "Divide tu dinero entre el precio nuevo.",
  )),
  item(2, "disciplina", q(
    "Inés hace repartos con una app. En tres meses cobró US$420, US$510 y US$360 (ya sin costos) y sus gastos necesarios son US$330. ¿Con qué ingreso arma el presupuesto del mes próximo?",
    "US$360, su mes más bajo",
    ["US$510, su mejor mes", "US$430, el promedio"],
    "Con ingresos variables se planifica con el mes flojo.",
  )),
  item(3, "tiempo-dinero", q(
    "Tienes US$80 al 5 % anual compuesto: el interés se suma al saldo una vez por año. ¿Sobre qué monto se calcula el interés del segundo año?",
    "US$84",
    ["US$80", "US$88"],
    "El interés del primer año ya forma parte del saldo.",
  )),
  item(3, "deudas", q(
    "Debes US$200 en la tarjeta, que cobra 2 % de interés al mes. Pagas solo el mínimo de US$10 y no compras nada más. ¿Cuánto baja tu deuda este mes?",
    "US$6",
    ["US$10", "US$4"],
    "Parte del pago se va en interés.",
  )),
  item(3, "comisiones", q(
    "Colocas US$25 ficticios. En el período rinden 4 % y al final te cobran una comisión fija de US$1,25. ¿Cuál es tu resultado neto?",
    "−US$0,25",
    ["US$1,00", "US$0,25"],
    "Rendimiento menos comisión.",
  )),
  item(3, "patrimonio", q(
    "Tienes bienes por US$140 y deudas por US$90. Pagas US$15 de deuda con tu propio efectivo, sin comisión. ¿Qué pasa con tu patrimonio?",
    "Se mantiene en US$50",
    ["Sube a US$65", "Baja a US$35"],
    "Bajan los bienes y las deudas en lo mismo.",
  )),
  item(4, "instrumentos", q(
    "Un taller vende un bono: recibe US$100 hoy y promete devolver US$106 en un año si cumple. Si compras ese bono, ¿qué tienes?",
    "Un préstamo al taller: el taller me debe ese pago",
    ["Una parte de las máquinas del taller", "Una ganancia garantizada pase lo que pase"],
    "Un bono es una deuda del emisor.",
  )),
  item(4, "fondos", q(
    "Dos ETF de nombres distintos invierten, cada uno, 70 % en la misma empresa. Pones la mitad de tu dinero en cada uno. ¿Qué parte de tu dinero sigue expuesta a esa empresa?",
    "70 %",
    ["35 %", "140 %"],
    "Mira qué hay dentro de cada fondo.",
  )),
  item(4, "economia", q(
    "Un índice de precios de la misma cesta pasa de 200 en enero a 210 en febrero. ¿Cuál fue la variación mensual?",
    "5 %",
    ["10 %", "210 %"],
    "Diferencia dividida entre el valor inicial.",
  )),
  item(4, "noticias", q(
    "Dos noticias distintas citan la misma planilla de ventas. ¿Cuántos registros independientes tienes?",
    "Uno",
    ["Dos", "Tres"],
    "Cuenta las fuentes, no los titulares.",
  )),
  item(5, "decision", q(
    "Elena tiene US$60 que no necesitará en seis meses. Una oferta permite retirar a los tres meses, avisa que el valor puede bajar y cobra una comisión de salida «según tarifa vigente», pero el documento deja la tarifa en blanco. ¿Qué es lo más sensato?",
    "Pedir la tarifa por escrito y no decidir todavía",
    ["Aceptar: una casilla vacía significa comisión cero", "Rechazarla porque el retiro a los tres meses llega tarde"],
    "Falta un dato clave del costo.",
  )),
  item(5, "empresa", q(
    "Un negocio tiene Bs 500 en caja, Bs 300 en mercancía y Bs 650 de deudas. Hoy debe pagar Bs 600. ¿Qué problema puede tener aunque su patrimonio sea positivo?",
    "Le faltan Bs 100 en efectivo para pagar hoy",
    ["Su patrimonio ya es negativo en Bs 150", "Ninguno: la mercancía se convierte en caja sola"],
    "Liquidez no es lo mismo que patrimonio.",
  )),
  item(5, "sesgos", q(
    "Después de acertar dos veces seguidas en un juego de precios, Tomás cree que ya puede anticipar todos los cambios. ¿Qué pondría a prueba esa confianza?",
    "Anotar antes su supuesto y un escenario en que falle",
    ["Recordar solo las rondas ganadas", "Apostar más para aprovechar la racha"],
    "Dos aciertos pueden ser suerte.",
  )),
  item(5, "cartera", q(
    "Un pago de US$40 vence mañana. Tienes US$30 en caja y US$70 en títulos que solo puedes vender dentro de un mes. ¿Cuánto te falta para pagar mañana?",
    "US$10",
    ["Nada, porque tienes US$100 en total", "US$40"],
    "Cuenta solo lo que llega a tiempo.",
  )),
];

export const passMark = 3;
export const perLevel = 4;

/** Respuesta: true si acertó, false si falló o eligió «No lo sé». */
export type Answers = boolean[];

export interface PlacementStep {
  done: boolean;
  /** Siguiente pregunta, si no terminó. */
  next: PlacementQuestion | null;
  /** Resultado por nivel: [aciertos, preguntas hechas]. */
  byLevel: Record<number, [number, number]>;
}

/** Recorre las respuestas dadas y decide la siguiente pregunta o el final. */
export function step(answers: Answers): PlacementStep {
  const byLevel: Record<number, [number, number]> = {};
  let i = 0;
  for (const level of levels) {
    const bank = placementBank.filter((p) => p.level === level.number);
    let right = 0;
    let asked = 0;
    for (const question of bank) {
      if (asked - right >= perLevel - passMark + 1) break; // ya no puede pasar
      if (right >= passMark && asked >= passMark) {
        // ya pasó: no hace falta la cuarta pregunta
        break;
      }
      if (i >= answers.length) {
        byLevel[level.number] = [right, asked];
        return { done: false, next: question, byLevel };
      }
      asked++;
      if (answers[i]) right++;
      i++;
    }
    byLevel[level.number] = [right, asked];
    if (right < passMark) return { done: true, next: null, byLevel };
  }
  return { done: true, next: null, byLevel };
}

export interface PlacementResult {
  version: 1;
  date: string;
  /** Nivel donde queda la persona (1 a 5). */
  level: number;
  /** Niveles pasados por test. */
  skipped: number[];
  byLevel: Record<number, [number, number]>;
  /** Módulo sugerido para empezar dentro del nivel, si alguno falló. */
  start: string | null;
}

/** Resultado final a partir de las respuestas dadas, en el orden en que se hicieron. */
export function result(answers: Answers, date: string): PlacementResult {
  const { byLevel } = step(answers);
  const skipped = levels.map((l) => l.number).filter((n) => (byLevel[n]?.[0] ?? 0) >= passMark);
  let level = 1;
  while (skipped.includes(level) && level < levels.length) level++;
  // Preguntas hechas en ese nivel: la primera fallada marca por dónde empezar.
  let start: string | null = null;
  let i = 0;
  for (const l of levels) {
    const asked = byLevel[l.number]?.[1] ?? 0;
    const bank = placementBank.filter((p) => p.level === l.number).slice(0, asked);
    for (const p of bank) {
      if (l.number === level && start === null && !answers[i]) start = p.module;
      i++;
    }
  }
  return { version: 1, date, level, skipped: skipped.filter((n) => n < level), byLevel, start };
}

export const placementKey = "rubicon:ubicacion:v1";

export function parsePlacement(raw: string | null): PlacementResult | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<PlacementResult>;
    if (data.version !== 1 || typeof data.level !== "number" || data.level < 1 || data.level > levels.length) return null;
    const modules = new Set(levels.flatMap((l) => l.modules));
    return {
      version: 1,
      date: typeof data.date === "string" ? data.date : "",
      level: Math.round(data.level),
      skipped: Array.isArray(data.skipped) ? data.skipped.filter((n) => typeof n === "number" && n < data.level!) : [],
      byLevel: data.byLevel && typeof data.byLevel === "object" ? data.byLevel : {},
      start: typeof data.start === "string" && modules.has(data.start) ? data.start : null,
    };
  } catch {
    return null;
  }
}

let memory: PlacementResult | null | undefined;
export function readPlacement(): PlacementResult | null {
  try {
    const stored = parsePlacement(localStorage.getItem(placementKey));
    return stored ?? memory ?? null;
  } catch {
    return memory ?? null;
  }
}

export const placementEvent = "rubicon:ubicacion";
export function savePlacement(value: PlacementResult | null) {
  memory = value;
  try {
    if (value) localStorage.setItem(placementKey, JSON.stringify(value));
    else localStorage.removeItem(placementKey);
  } catch {
    /* Sin guardado, la ubicación vale para esta sesión. */
  }
  window.dispatchEvent(new CustomEvent(placementEvent, { detail: value }));
}
