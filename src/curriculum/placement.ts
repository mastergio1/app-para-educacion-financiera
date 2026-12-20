import { q } from "./model.ts";
import type { Question } from "./model.ts";
import { levels } from "./levels.ts";

/**
 * Test de ubicación: 4 preguntas por nivel (una por módulo), de abajo hacia arriba.
 * Pasa el nivel con 3 de 4; con 2 fallos el nivel se cierra sin hacer las demás.
 * «No lo sé» cuenta como fallo y no se corrige pregunta a pregunta.
 * El test nunca escribe marcas de lección, diagnóstico ni dominio.
 * Hay dos juegos de preguntas equivalentes (mismos módulos y dificultad): al repetir el
 * test se alterna, para que nadie se ubique solo por recordar las respuestas.
 */
export const dontKnow = "No lo sé";
export interface PlacementQuestion {
  level: number;
  module: string;
  question: Question;
}
const item = (level: number, module: string, question: Question): PlacementQuestion => ({ level, module, question });

const bankA: PlacementQuestion[] = [
  item(1, "saldos", q(
    "Tienes US$30. Apartaste US$8 para transporte. ¿Cuánto queda libre?",
    "US$22",
    ["US$30", "US$8"],
    "Distingue el saldo total del dinero disponible.",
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
    "Inés hace repartos con una app. En tres meses cobró US$420, US$510 y US$360 (ya sin costos) y sus gastos necesarios son US$330. ¿Qué base de las propuestas habría podido cubrir en los tres meses?",
    "US$360, su mes más bajo",
    ["US$510, su mejor mes", "US$430, el promedio"],
    "Compara cada base con el menor cobro observado. El próximo puede ser menor.",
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

/** Segundo juego: los mismos módulos, en el mismo orden, con otros casos. */
const bankB: PlacementQuestion[] = [
  item(1, "saldos", q(
    "Tienes US$8 en efectivo y US$20 en la cuenta. ¿Cuánto tienes en total?",
    "US$28",
    ["US$8", "US$20"],
    "Suma los saldos de los dos lugares una sola vez.",
  )),
  item(1, "compromisos", q(
    "Cobras US$120 el viernes. Ya vencen la luz (US$25), el teléfono (US$15) y la cuota del colegio (US$70). Unos audífonos de US$20 son un antojo. ¿Qué haces con el cobro?",
    "Pago lo necesario: quedan US$10 y los audífonos esperan",
    ["Compro los audífonos: todavía quedan US$100", "Guardo los US$120 hasta que llegue el último aviso"],
    "Primero lo que ya tiene dueño; después lo opcional.",
  )),
  item(1, "presupuesto-mensual", q(
    "Luis fijó US$40 al mes para comer fuera de casa. A mitad de mes ya gastó US$28. ¿Cuánto puede gastar por semana en las dos semanas que quedan sin pasarse?",
    "US$6",
    ["US$14", "US$20"],
    "Resta lo gastado del límite y reparte lo que queda.",
  )),
  item(1, "pagos-seguros", q(
    "Te llega un mensaje con el logo de tu banco: «Tu cuenta se bloquea hoy. Entra a este enlace y confirma tu clave». ¿Qué haces?",
    "No toco el enlace y entro al banco por la app o la dirección que ya uso",
    ["Entro rápido para que no me bloqueen la cuenta", "Respondo el mensaje para preguntar si es real"],
    "La prisa y el enlace son señales de estafa.",
  )),
  item(2, "ahorro", q(
    "Quieres una bicicleta de US$90. Ya tienes US$30 y apartas US$12 cada dos semanas. ¿En cuántas semanas llegas?",
    "10 semanas",
    ["5 semanas", "8 semanas"],
    "Cuenta cuántos aportes faltan y cada cuánto llegan.",
  )),
  item(2, "imprevistos", q(
    "Tienes Bs 2.000 apartados, pero Bs 800 ya son para la cuota que pagas mañana. Hoy se rompe el teléfono y arreglarlo cuesta Bs 1.400. ¿Cuánto te falta hoy?",
    "Bs 200",
    ["Nada, porque tienes Bs 2.000", "Bs 1.400"],
    "Cuenta solo lo que no tiene otro destino.",
  )),
  item(2, "monedas", q(
    "Un kilo de arroz costaba Bs 40 y ahora cuesta Bs 50. Tu mesada sigue en Bs 400. ¿Cuántos kilos menos puedes comprar con ella?",
    "2 kilos menos",
    ["10 kilos menos", "Ninguno: la mesada es la misma"],
    "Compara cuántos kilos compras antes y ahora.",
  )),
  item(2, "disciplina", q(
    "Marco vende postres. Esta semana cobró US$150, y necesita reservar US$60 para el próximo pedido. Quiere ahorrar el 10 % de lo que queda después de esa reserva. ¿Cuánto aparta?",
    "US$9",
    ["US$15", "US$6"],
    "Resta la reserva al cobro antes de calcular el 10 %.",
  )),
  item(3, "tiempo-dinero", q(
    "Te ofrecen US$100 hoy o US$100 dentro de un año. En esta simulación, si recibes hoy el dinero y lo guardas un año, se suma un 6 % sin cargos. ¿Qué opción deja más al final del año?",
    "Hoy: en un año tendría US$106",
    ["Da igual: son los mismos US$100", "Dentro de un año, así no lo gasto"],
    "El dinero de hoy puede crecer.",
  )),
  item(3, "deudas", q(
    "Un celular cuesta US$300 al contado o 12 cuotas de US$30. ¿Cuánto pagas de más si eliges las cuotas?",
    "US$60",
    ["US$30", "Nada: es el mismo celular"],
    "Suma todas las cuotas y compara.",
  )),
  item(3, "comisiones", q(
    "Depositas US$100 ficticios por un año. La cuenta A rinde 5 % sin comisión. La cuenta B rinde 7 % y cobra US$3 fijos al año. ¿Cuál deja más?",
    "A: deja US$5 contra US$4",
    ["B, porque rinde más", "Dejan lo mismo"],
    "Compara lo que queda después de la comisión.",
  )),
  item(3, "patrimonio", q(
    "Tienes bienes por US$200 y deudas por US$50. Pides prestados US$30 y los guardas en efectivo. ¿Qué pasa con tu patrimonio?",
    "Sigue en US$150",
    ["Sube a US$180", "Baja a US$120"],
    "Sube lo que tienes y sube lo que debes.",
  )),
  item(4, "instrumentos", q(
    "Compras una acción de una panadería. ¿Qué tienes?",
    "Una pequeña parte de la empresa: gano o pierdo con ella",
    ["Un préstamo que la panadería me devuelve con interés", "Un depósito con el monto garantizado"],
    "Una acción es propiedad, no deuda.",
  )),
  item(4, "fondos", q(
    "Un fondo reparte tu dinero en partes iguales entre 100 empresas. Una quiebra y sus acciones pierden todo su valor; las demás no cambian. ¿Cuánto baja tu inversión?",
    "1 %",
    ["100 %", "10 %"],
    "Cada empresa pesa una parte pequeña.",
  )),
  item(4, "economia", q(
    "En un año los precios subieron 10 % y tu sueldo subió 4 %. ¿Qué pasó con lo que puedes comprar con tu sueldo?",
    "Bajó: el sueldo creció menos que los precios",
    ["Subió, porque el sueldo aumentó", "Quedó igual"],
    "Compara la subida del sueldo con la de los precios.",
  )),
  item(4, "noticias", q(
    "Un titular dice «Las ventas se dispararon 300 %». El registro muestra que pasaron de 2 a 8 unidades. ¿Qué te dice ese dato?",
    "Que el porcentaje es grande porque se parte de muy poco",
    ["Que es un gran negocio, porque 300 % es mucho", "Que el titular es falso, porque el cálculo está mal"],
    "Un porcentaje grande puede venir de números pequeños.",
  )),
  item(5, "decision", q(
    "Tienes US$200 para una matrícula que pagas en dos meses. Te ofrecen una inversión que «podría duplicarse», puede perder valor y no permite retirar el dinero durante un año. ¿Qué haces?",
    "No la tomo: necesito ese dinero antes y no puedo arriesgarlo",
    ["La tomo: si se duplica pago la matrícula y sobra", "Invierto la mitad para equilibrar"],
    "Primero el plazo y el uso del dinero.",
  )),
  item(5, "empresa", q(
    "Un puesto de jugos vende Bs 900 al día. Cada jugo se vende a Bs 10 y la fruta de cada uno cuesta Bs 6. ¿Cuánto queda al día después de pagar la fruta?",
    "Bs 360",
    ["Bs 900", "Bs 540"],
    "Ingreso menos el costo de lo vendido.",
  )),
  item(5, "sesgos", q(
    "Ana ve en redes a diez personas que ganaron con una moneda digital. ¿Qué la ayuda a juzgar mejor?",
    "Preguntar cuántos perdieron y no lo publicaron",
    ["Seguir a más personas que ganaron", "Entrar ya, antes de que suba más"],
    "Solo ves a quienes ganaron.",
  )),
  item(5, "cartera", q(
    "Tu cartera tiene US$80 en acciones y US$20 en efectivo. Las acciones suben a US$120 y no haces nada. ¿Qué parte de la cartera está ahora en acciones?",
    "Cerca del 86 %",
    ["Sigue en 80 %", "100 %"],
    "Divide las acciones entre el total nuevo.",
  )),
];

/** Los dos juegos de preguntas; el primero es el de la primera vez. */
export const placementBanks = [bankA, bankB] as const;
export const placementBank = bankA;
export type PlacementSet = 0 | 1;
/** El juego que toca: el primero la primera vez; al repetir, el otro. */
export function nextSet(previous: { set?: number } | null): PlacementSet {
  if (!previous) return 0;
  return previous.set === 1 ? 0 : 1;
}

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
export function step(answers: Answers, set: PlacementSet = 0): PlacementStep {
  const byLevel: Record<number, [number, number]> = {};
  let i = 0;
  for (const level of levels) {
    const bank = placementBanks[set].filter((p) => p.level === level.number);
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

/**
 * Prueba para saltar un nivel desde Aprender: las 4 preguntas de ese nivel, con la
 * misma regla del test (3 aciertos pasan; 2 fallos cierran la prueba).
 */
export interface LevelTestStep {
  done: boolean;
  next: PlacementQuestion | null;
  right: number;
  asked: number;
  passed: boolean;
}
export function levelStep(answers: Answers, level: number, set: PlacementSet = 0): LevelTestStep {
  const bank = placementBanks[set].filter((p) => p.level === level);
  let right = 0;
  let asked = 0;
  for (const answer of answers) {
    if (asked >= bank.length) break;
    asked++;
    if (answer) right++;
    if (right >= passMark) return { done: true, next: null, right, asked, passed: true };
    if (asked - right > perLevel - passMark) return { done: true, next: null, right, asked, passed: false };
  }
  if (asked >= bank.length) return { done: true, next: null, right, asked, passed: right >= passMark };
  return { done: false, next: bank[asked], right, asked, passed: false };
}

/** Primer módulo fallado en la prueba de nivel: por ahí conviene empezar. */
export function levelTestStart(answers: Answers, level: number, set: PlacementSet = 0): string | null {
  const bank = placementBanks[set].filter((p) => p.level === level);
  const miss = answers.findIndex((a, i) => !a && i < bank.length);
  return miss >= 0 ? bank[miss].module : null;
}

/** Ubicación nueva tras aprobar la prueba de un nivel: se pasa al siguiente. */
export function skipLevel(
  previous: PlacementResult | null,
  level: number,
  outcome: { right: number; asked: number },
  date: string,
  set: PlacementSet = 0,
): PlacementResult {
  const skipped = [...new Set([...(previous?.skipped ?? []), level])].sort((a, b) => a - b);
  const placed = Math.min(levels.length, Math.max(previous?.level ?? 1, level + 1));
  return {
    version: 1,
    date,
    level: placed,
    skipped: skipped.filter((n) => n < placed),
    byLevel: { ...(previous?.byLevel ?? {}), [level]: [outcome.right, outcome.asked] },
    start: null,
    set,
  };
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
  /** Juego de preguntas usado (0 o 1); los resultados antiguos no lo traen. */
  set?: PlacementSet;
  manual?: boolean;
}

/** Resultado final a partir de las respuestas dadas, en el orden en que se hicieron. */
export function result(answers: Answers, date: string, set: PlacementSet = 0): PlacementResult {
  const { byLevel } = step(answers, set);
  const skipped = levels.map((l) => l.number).filter((n) => (byLevel[n]?.[0] ?? 0) >= passMark);
  let level = 1;
  while (skipped.includes(level) && level < levels.length) level++;
  // Preguntas hechas en ese nivel: la primera fallada marca por dónde empezar.
  let start: string | null = null;
  let i = 0;
  for (const l of levels) {
    const asked = byLevel[l.number]?.[1] ?? 0;
    const bank = placementBanks[set].filter((p) => p.level === l.number).slice(0, asked);
    for (const p of bank) {
      if (l.number === level && start === null && !answers[i]) start = p.module;
      i++;
    }
  }
  return { version: 1, date, level, skipped: skipped.filter((n) => n < level), byLevel, start, set };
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
      ...(data.manual === true ? { manual: true } : {}),
      set: data.set === 1 ? 1 : 0,
    };
  } catch {
    return null;
  }
}

let memory: PlacementResult | null | undefined;
let pending = false;
export const placementUnsaved = () => pending;
export function readPlacement(): PlacementResult | null {
  try {
    if (pending) return memory ?? null;
    return parsePlacement(localStorage.getItem(placementKey));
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
    pending = false;
  } catch {
    pending = true;
  }
  window.dispatchEvent(new CustomEvent(placementEvent, { detail: value }));
}
