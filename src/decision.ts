export const questions = {
  identity:
    "¿Cómo compruebo por una vía independiente quién ofrece el producto y quién recibe el dinero?",
  access:
    "¿Desde qué día puedo disponer del dinero y qué ocurre si lo necesito antes?",
  cost: "¿Cuánto se descuenta por salir y dónde consta ese cargo por escrito?",
  loss: "Si baja el valor, ¿cuánto podría recuperar después de los costos?",
} as const;
export const actions = {
  decline: "No invertir en esta oferta para este objetivo.",
  pause: "Dejar la decisión pendiente hasta aclarar un dato.",
  compare:
    "Mantener la oferta entre las alternativas que vale la pena comparar.",
  commit: "Dar el sí hoy basándome solo en la promoción.",
} as const;
type Question = keyof typeof questions;
type Action = keyof typeof actions;
export interface DecisionOffer {
  title: string;
  goal: string;
  offer: string;
  evidence: string;
  question: Question;
  reasons: readonly { id: string; label: string }[];
  justifications: readonly { action: Action; reason: string }[];
  explanation: string;
}
export const diagnosticOffer: DecisionOffer = {
  title: "Una comisión en blanco",
  goal: "Elena dispone de US$60 ficticios durante seis meses. Quiere saber cuánto le quedaría al salir antes de poner esta oferta en su lista.",
  offer:
    "La ficha indica que puede retirar a los tres meses y que el valor puede bajar. Anuncia una comisión de salida «según tarifa vigente».",
  evidence:
    "En este caso ya comprobó la identidad y el canal oficial. El documento que le entregaron deja en blanco la tarifa de salida.",
  question: "cost",
  reasons: [
    {
      id: "short",
      label:
        "El retiro a los tres meses ocurre después de la fecha en que Elena necesitará el dinero.",
    },
    {
      id: "unknownFee",
      label:
        "Sin una tarifa escrita, Elena no puede calcular cuánto recibiría al salir.",
    },
    {
      id: "free",
      label: "Una casilla vacía significa que la comisión será cero.",
    },
  ],
  justifications: [
    { action: "pause", reason: "unknownFee" },
    { action: "decline", reason: "unknownFee" },
  ],
  explanation:
    "El plazo sí cabe en seis meses. La comisión sigue sin conocerse. Elena puede pedir la tarifa por escrito y aplazar la decisión, o descartar la oferta por esa incertidumbre.",
};
export const challengeOffers: readonly DecisionOffer[] = [
  {
    title: "Un cupo que vence esta tarde",
    goal: "Mónica tiene US$80 ficticios que puede mantener apartados seis meses. Quiere saber con quién trataría antes de considerar una oferta.",
    offer:
      "Un mensaje promete duplicar el monto sin pérdidas. Quien lo envía exige confirmar hoy y dice que la cuenta de cobro está a nombre de una persona distinta.",
    evidence:
      "El mensaje incluye una captura con un sello. No hay contrato ni una comprobación de la entidad por un canal independiente.",
    question: "identity",
    reasons: [
      {
        id: "popular",
        label:
          "Que otras personas hayan compartido el mensaje confirma la identidad del oferente.",
      },
      {
        id: "pressure",
        label:
          "La presión, la promesa de ganancia segura y la cuenta personal dejan sin resolver con quién trataría.",
      },
      {
        id: "enoughTime",
        label:
          "Poder esperar seis meses resuelve la duda sobre quién recibe el dinero.",
      },
    ],
    justifications: [
      { action: "decline", reason: "pressure" },
      { action: "pause", reason: "pressure" },
    ],
    explanation:
      "La captura del vendedor no verifica su identidad. La urgencia y el cobro en una cuenta personal justifican descartar la oferta o detenerse para verificar por otra vía, sin transferir dinero.",
  },
  {
    title: "Una nevera para el puesto",
    goal: "Rafael necesita los US$120 ficticios completos para reparar su nevera en 15 días. No dispone de otro dinero para ese pago.",
    offer:
      "La ficha permite retirar desde el día 60. El contrato excluye rescates anticipados y la posición no puede venderse ni transferirse antes.",
    evidence:
      "Para este ejercicio, Rafael ya comprobó quién ofrece el producto y conoce los costos. El intermediario confirmó por escrito el calendario.",
    question: "access",
    reasons: [
      {
        id: "familiar",
        label: "Conocer al intermediario permite adelantar cualquier retiro.",
      },
      {
        id: "fee",
        label: "Saber la comisión resuelve el pago previsto para el día 15.",
      },
      {
        id: "late",
        label:
          "El primer retiro llegaría 45 días después de la reparación y Rafael necesita todo el monto.",
      },
    ],
    justifications: [{ action: "decline", reason: "late" }],
    explanation:
      "El contrato ya responde la pregunta del plazo. El dinero queda inmovilizado hasta el día 60 y el pago vence el día 15. Para esta necesidad concreta, corresponde conservar el monto disponible.",
  },
  {
    title: "Un ahorro con tiempo para comparar",
    goal: "Inés tiene US$50 ficticios separados de su reserva y puede esperar un año. Quiere conocer el riesgo antes de decidir si sigue comparando o conserva el dinero.",
    offer:
      "La posición permite salir desde el día 90. En el ejemplo de pérdida, vale US$42 al salir y se descuentan US$2 de comisión. El valor podría caer más.",
    evidence:
      "En este caso ya se comprobaron la identidad y el canal del intermediario. El contrato indica plazo, comisión y posibilidad de perder capital. Inés puede decidir con calma.",
    question: "loss",
    reasons: [
      {
        id: "fits",
        label:
          "Puedo seguir comparando porque el plazo cabe en un año y conozco un escenario de pérdida, aunque podría perder más.",
      },
      {
        id: "guarantee",
        label:
          "La documentación garantiza recuperar al menos US$40 en cualquier escenario.",
      },
      {
        id: "preferCash",
        label:
          "Prefiero conservar los US$50 disponibles porque el monto que recuperaría puede bajar.",
      },
    ],
    justifications: [
      { action: "compare", reason: "fits" },
      { action: "decline", reason: "preferCash" },
    ],
    explanation:
      "En el ejemplo se recuperarían US$40 y la pérdida sería de US$10. El contrato no fija ese importe como mínimo. Tanto seguir comparando sin comprometer dinero como conservar el efectivo tienen una justificación en esta ficha.",
  },
];
export interface DecisionAnswer {
  question: string;
  action: string;
  reason: string;
}
export function assessDecision(item: DecisionOffer, answer: DecisionAnswer) {
  const question = answer.question === item.question;
  const decision = item.justifications.some(
    (pair) => pair.action === answer.action,
  );
  const reason = item.justifications.some(
    (pair) => pair.action === answer.action && pair.reason === answer.reason,
  );
  return { question, decision, reason, passed: question && decision && reason };
}
