export type Topic = "fees" | "news";
export type Answer = string | number;
type Money = { capital: number; rate: number; fee: number };
type Pair = { decision: Answer; reasons: string[] };
export interface TransferCase {
  title: string;
  brief: string;
  money?: Money;
  decisionPrompt: string;
  decisions?: string[];
  evidence: string[];
  pairs: Pair[];
  changePrompt: string;
  changes: string[];
  changeAnswer: string;
  explanation: string;
}
export type Marks = { decision: boolean; evidence: boolean; change: boolean };
export function gradeTransfer(
  item: TransferCase,
  decision: Answer,
  evidence: string,
  change: string,
): Marks {
  const match = item.pairs.find((pair) => pair.decision === decision);
  return {
    decision: !!match,
    evidence: (match ? [match] : item.pairs).some((pair) =>
      pair.reasons.includes(evidence),
    ),
    change: item.changeAnswer === change,
  };
}

interface FollowQuestion {
  question: string;
  lead?: string;
  choices?: string[];
  correct: Answer;
  hint: string;
  next?: string;
}
interface Practice {
  name: string;
  scenario: string;
  prediction: string;
  predictions: Record<string, string>;
  reasons: Record<string, string>;
  follow: Record<string, FollowQuestion>;
  wordHelp: string;
  methodLabel: string;
  methodHelp: string;
  worked: string;
  takeaway: string;
  cases: TransferCase[];
}
export function followUp(topic: Topic, prediction: string, reason: string) {
  if (prediction === "unsure" || reason === "unsure")
    return topic === "fees" ? "split" : "trace";
  if (topic === "fees") {
    if (reason === "always") return "cheaper";
    if (reason === "amounts")
      return prediction === "less" ? "balance" : "compare";
    return "gross";
  }
  if (reason === "never") return "independent";
  if (reason === "origin" && prediction === "wait") return "newRecord";
  return "origins";
}

const directions = {
  more: "Con más dinero",
  less: "Con menos dinero",
  same: "Con el mismo dinero",
};
const compare = "La ganancia es menor que la comisión.";
const countOne = "Un registro";
const feeReasonA = "Ganaste US$2,40 y pagaste US$3,00.";
const feeReasonB = "Ganaste US$2,00 y pagaste US$1,20.";
const feeChangeA = "Si la comisión fuera menor que la ganancia de US$2,40.";
const feeChangeB = "Si la comisión superara los US$2,00.";
const shareData = "Compartir solo el dato de inscripciones";
const wait = "Esperar antes de compartir";
const signups =
  "La planilla cuenta inscripciones y falta el registro de asistencia.";
const signedUp =
  "La planilla registra 24 inscripciones en octubre y 30 en noviembre.";
const attendance =
  "Las listas de asistencia del taller cuentan 18 personas en octubre y 23 en noviembre.";
const shareBookings = "Compartir solo el dato de reservas";
const bookings = "El cuaderno registra reservas y falta la hoja de entregas.";
const booked = "El cuaderno cuenta 35 reservas en marzo y 42 en abril.";
const deliveries =
  "Los comprobantes de la feria registran 29 entregas en marzo y 36 en abril.";

export const practice: Record<Topic, Practice> = {
  fees: {
    name: "Comisiones",
    scenario:
      "Empiezas con US$15. Ganas un 10 % en un período y pagas una sola comisión de US$2 al final.",
    prediction: "¿Terminas con más dinero, con menos o con los mismos US$15?",
    predictions: directions,
    reasons: {
      positive: "La tasa es positiva.",
      always: "Siempre se pierde cuando hay comisión.",
      amounts: "Gané US$1,50 y pagué US$2.",
    },
    follow: {
      gross: {
        question: "¿Cuántos dólares ganaste antes de pagar la comisión?",
        correct: 150,
        hint: "El 10 % es la décima parte. Divide los US$15 entre diez.",
        next: "compare",
      },
      split: {
        question: "Si juntas las dos partes, ¿cuánto ganaste sobre los US$15?",
        lead: "El 10 % de US$10 es US$1 y el de US$5 es US$0,50.",
        correct: 150,
        hint: "Suma un dólar y cincuenta centavos.",
        next: "compare",
      },
      compare: {
        question: "¿Esa ganancia de US$1,50 alcanza para cubrir los US$2?",
        choices: [
          "La ganancia y la comisión son iguales.",
          compare,
          "La ganancia es mayor que la comisión.",
        ],
        correct: compare,
        hint: "Ordena los dos importes de menor a mayor.",
      },
      cheaper: {
        question: "Si la comisión bajara a US$0,50, ¿cómo quedarías?",
        lead: "Sigues empezando con US$15 y ganando el 10 % en el período.",
        choices: Object.values(directions),
        correct: directions.more,
        hint: "La ganancia sigue siendo US$1,50. Ahora compara ese monto con US$0,50.",
      },
      balance: {
        question:
          "¿Qué comisión te dejaría exactamente con los US$15 del inicio?",
        correct: 150,
        hint: "Busca el costo que consume justo lo que ganaste.",
        next: "explainBalance",
      },
      explainBalance: {
        question: "¿Por qué esa comisión te deja en el punto de equilibrio?",
        choices: [
          "Porque el capital y el costo son iguales.",
          "Porque la ganancia antes de gastos cubre justo la comisión.",
          "Porque el porcentaje deja de aplicarse.",
        ],
        correct: "Porque la ganancia antes de gastos cubre justo la comisión.",
        hint: "Piensa qué dos importes se restan para que el cambio sea cero.",
      },
    },
    wordHelp:
      "La comisión es lo que te cobran por la operación. El saldo final es toda el dinero que te queda.",
    methodLabel: "Pista para hacer la cuenta",
    methodHelp:
      "Calcula primero la ganancia del período. Después réstale la comisión. Un resultado negativo indica que terminas con menos dinero.",
    worked:
      "El 10 % de US$15 son US$1,50. Al descontar US$2, el cambio neto es −US$0,50. Terminas con US$14,50.",
    takeaway:
      "Si solo cambia la comisión, puedes pasar de perder a ganar. Con una comisión de US$1,50 recuperas exactamente los US$15 iniciales.",
    cases: [
      {
        title: "El pago por un trabajo",
        brief:
          "Guardas US$32 de un trabajo. En el caso ficticio ganas 7,5 % durante un período y al final te cobran US$3 una sola vez.",
        money: { capital: 3200, rate: 750, fee: 300 },
        decisionPrompt: "¿Cuánto ganas o pierdes al terminar?",
        evidence: [
          "La tasa es positiva.",
          feeReasonA,
          "La comisión se resta directamente al porcentaje.",
        ],
        pairs: [{ decision: -60, reasons: [feeReasonA] }],
        changePrompt:
          "Si solo cambia la comisión, ¿cuándo terminarías con ganancia?",
        changes: [
          "Si la comisión sigue en US$3.",
          feeChangeA,
          "Si la comisión sube a US$3,50.",
        ],
        changeAnswer: feeChangeA,
        explanation:
          "El 7,5 % de US$32 son US$2,40. Tras pagar US$3 pierdes US$0,60. Para ganar, la comisión tendría que bajar de US$2,40.",
      },
      {
        title: "Lo que queda del encargo",
        brief:
          "Apartas US$16 de un encargo. En un período ganas un 12,5 % y pagas una sola comisión de US$1,20.",
        money: { capital: 1600, rate: 1250, fee: 120 },
        decisionPrompt: "¿Cuánto ganas o pierdes al terminar?",
        evidence: [
          feeReasonB,
          "El saldo inicial es mayor que la comisión.",
          "Toda comisión produce una pérdida.",
        ],
        pairs: [{ decision: 80, reasons: [feeReasonB] }],
        changePrompt: "Si solo cambia la comisión, ¿cuándo pasarías a perder?",
        changes: [
          "Si la comisión bajara a US$1.",
          "Si la comisión fuera de US$2,00.",
          feeChangeB,
        ],
        changeAnswer: feeChangeB,
        explanation:
          "El 12,5 % de US$16 son US$2. Tras pagar US$1,20 ganas US$0,80. Con una comisión superior a US$2 pasarías a perder.",
      },
    ],
  },
  news: {
    name: "Lectura de noticias",
    scenario:
      "En el chat del barrio dos portales dicen que aumentaron las ventas de pasajes en noviembre. Los dos citan la misma hoja de la taquilla de la ruta. La hoja cuenta 80 pasajes en octubre y 100 en noviembre. El caso es ficticio.",
    prediction:
      "¿Qué harías con el mensaje que dice «dos fuentes lo confirmaron»?",
    predictions: {
      publish: "Compartir que dos fuentes lo confirmaron",
      wait: "Esperar otra comprobación",
      discard: "Descartar hasta el dato de la taquilla",
    },
    reasons: {
      copies: "Dos portales lo publicaron.",
      never: "Los titulares siempre mienten.",
      origin: "Los dos portales citan la misma hoja de la taquilla.",
    },
    follow: {
      origins: {
        question:
          "¿Cuántos registros distintos de ventas consultaron los dos portales?",
        choices: ["Dos registros", countOne, "Tres registros"],
        correct: countOne,
        hint: "Sigue la cifra de cada nota hasta la hoja donde se contó por primera vez.",
      },
      trace: {
        question: "¿Dónde se contó por primera vez el número de pasajes?",
        lead: "Busca quién anotó la venta antes de que aparecieran las dos notas.",
        choices: [
          "En el chat del barrio.",
          "En la hoja de la taquilla.",
          "En la segunda nota.",
        ],
        correct: "En la hoja de la taquilla.",
        hint: "Ambos portales dicen de dónde sacaron la cifra.",
        next: "origins",
      },
      independent: {
        question:
          "Si solo cambiara la segunda fuente, ¿qué aceptarías como comprobación?",
        choices: [
          "Un portal que copia otra vez la hoja.",
          "Un conteo independiente de las mismas ventas y meses.",
          "Un titular con letras más grandes.",
        ],
        correct: "Un conteo independiente de las mismas ventas y meses.",
        hint: "Busca a alguien que haya medido por su cuenta la misma actividad.",
      },
      newRecord: {
        question: "¿Qué cambia si el otro portal comprueba los boletos?",
        lead: "El segundo portal cuenta los boletos numerados de la misma ruta y de ambos meses. Sus cifras coinciden con las de la taquilla.",
        choices: [
          "Hay una comprobación con otro registro del mismo hecho.",
          "La cantidad de portales pasó de dos a tres.",
          "Ya sabemos por qué aumentaron las ventas.",
        ],
        correct: "Hay una comprobación con otro registro del mismo hecho.",
        hint: "Cambió el origen de la evidencia. Los meses y la cantidad de notas siguen iguales.",
      },
    },
    wordHelp:
      "La fuente es el origen del dato. Una taquilla que cuenta ventas produce un registro. Un portal puede consultarlo y citarlo.",
    methodLabel: "Pista para seguir el dato",
    methodHelp:
      "Para cada nota, busca quién contó, qué contó y en qué meses. Compara los dos orígenes antes de decidir si hay otra comprobación.",
    worked:
      "La hoja de la taquilla registra 80 pasajes en octubre y 100 en noviembre. Los dos portales repiten ese único registro. Puedes atribuirle el dato a la taquilla y dejar pendiente la segunda confirmación.",
    takeaway:
      "Una revisión de los boletos de la misma ruta y los mismos meses sí aportaría otra comprobación. Para explicar por qué cambiaron las ventas haría falta más evidencia.",
    cases: [
      {
        title: "¿Fue más gente al taller?",
        brief:
          "Una planilla de un taller de reparación cuenta 24 inscripciones en octubre y 30 en noviembre. Una emisora cita esa planilla y anuncia que aumentó la asistencia. El expediente no incluye firmas de quienes fueron.",
        decisionPrompt: "¿Qué harías con la noticia de la emisora?",
        decisions: [shareData, "Compartir que aumentó la asistencia", wait],
        evidence: [
          signedUp,
          "La emisora constituye otro conteo de asistentes.",
          signups,
        ],
        pairs: [
          { decision: shareData, reasons: [signedUp, signups] },
          { decision: wait, reasons: [signups, signedUp] },
        ],
        changePrompt:
          "¿Qué dato nuevo te permitiría afirmar que aumentó la asistencia?",
        changes: [
          "Una retransmisión de la misma nota.",
          attendance,
          "Las inscripciones de diciembre.",
        ],
        changeAnswer: attendance,
        explanation:
          "La planilla muestra más inscripciones. Algunas personas inscritas pueden faltar. Puedes compartir el conteo atribuido o esperar para hablar de asistencia. Dos listas de asistencia comparables permitirían comprobar el titular.",
      },
      {
        title: "¿Se entregaron más encargos?",
        brief:
          "En la feria del barrio el cuaderno de marzo cuenta 35 reservas de arepas. El de abril cuenta 42. Un portal cita ese cuaderno y anuncia que crecieron las entregas. Algunas reservas se cancelan antes del retiro.",
        decisionPrompt: "¿Qué harías con el titular del portal?",
        decisions: [
          wait,
          shareBookings,
          "Compartir que aumentaron las entregas",
        ],
        evidence: [bookings, booked, "Cada reserva cuenta como una entrega."],
        pairs: [
          { decision: shareBookings, reasons: [booked, bookings] },
          { decision: wait, reasons: [bookings, booked] },
        ],
        changePrompt:
          "¿Qué dato nuevo te permitiría afirmar que crecieron las entregas?",
        changes: [
          deliveries,
          "La misma noticia publicada por otro portal.",
          "Las reservas de otro puesto.",
        ],
        changeAnswer: deliveries,
        explanation:
          "El cuaderno respalda el aumento de reservas. Algunas se cancelan. Puedes compartir ese dato atribuido o esperar para hablar de entregas. Los comprobantes de ambos meses permitirían comparar entregas.",
      },
    ],
  },
};
