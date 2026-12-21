/** Casos educativos propios. Las opciones de contexto no tienen una puntuación. */
export const dimensions = [
  {
    label: "Objetivo",
    question: "¿Para qué separarías estos US$100 de práctica?",
    answers: ["Pagar una inscripción con fecha fija", "Reemplazar una herramienta cuando pueda", "Formar un fondo para una meta flexible"],
  },
  {
    label: "Primer retiro",
    question: "¿Cuándo necesitarías usar la primera parte?",
    answers: ["En menos de un año", "Entre uno y cinco años", "En más de cinco años"],
  },
  {
    label: "Ritmo de uso",
    question: "A partir de ese momento, ¿cómo gastarías lo apartado?",
    answers: ["Todo de una vez", "En varios pagos durante un año", "Poco a poco durante varios años"],
  },
  {
    label: "Liquidez",
    question: "Surge un gasto esta semana. ¿Qué parte de los US$100 necesitarías tener a mano?",
    answers: ["Todo o casi todo", "Una parte", "Nada, hay otra reserva"],
  },
  {
    label: "Pérdida definitiva",
    question: "Si pierdes US$20 y nunca vuelven, ¿qué cambia?",
    answers: ["Faltaría para gastos básicos", "Cubriría lo básico, pero tendría que ajustar la meta", "Podría mantener la meta y los gastos básicos"],
  },
  {
    label: "Ingresos variables",
    question: "Un cliente se retrasa un mes en pagarte. ¿Cómo cubrirías tus gastos ese mes?",
    answers: ["Necesitaría usar lo apartado para la meta", "Tendría que recortar otros gastos", "Con otro ingreso o una reserva distinta"],
  },
  {
    label: "Variación aceptable",
    question: "En un año podrías acabar por encima o por debajo de US$100. ¿Qué cambio máximo te resultaría cómodo?",
    answers: ["Casi ninguno, entre US$99 y US$101", "Hasta US$10, entre US$90 y US$110", "Hasta US$25, entre US$75 y US$125"],
  },
  {
    label: "Elección con incertidumbre",
    question: "Imagina que al final del año lanzas una moneda. Cada opción muestra cuánto tendrías si sale cara o si sale cruz. Ambos resultados son igual de probables. ¿Cuál prefieres?",
    answers: ["US$100 en ambos casos", "US$94 o US$106", "US$80 o US$120"],
  },
  {
    label: "Reacción ante una caída",
    question: "Abres la app y tus US$100 valen US$80. Nadie sabe si volverán a subir. ¿Cómo te sentirías?",
    answers: ["Me inquietaría incluso una caída pequeña", "Toleraría una caída menor, pero esta me preocuparía", "Estaría en calma incluso con esta caída"],
  },
  {
    label: "Tiempo en pérdidas",
    question: "Seis meses después el saldo sigue en US$80. No necesitas retirarlo aún. ¿Cómo vivirías esa espera?",
    answers: ["Me incomodaría incluso una espera mucho más corta", "Aceptaría unas semanas, pero seis meses me pesarían", "Seguiría cómodo aun si la espera se alargara"],
  },
  {
    label: "Familiaridad",
    question: "Al leer una gráfica de una cartera, ¿qué apoyo te serviría?",
    answers: ["Que me expliquen qué representa cada eje", "Un ejemplo para comparar dos líneas", "Un caso para interpretar por mi cuenta"],
  },
  {
    label: "Lectura del riesgo",
    question: "Tras caer de US$100 a US$80, la cartera sube un 20 %. ¿Dónde termina?",
    answers: ["En US$100", "En US$96", "En US$104"],
  },
] as const;

export const blocks = [
  { title: "Tu meta", start: 0, end: 3, intro: "Elige una meta ficticia para estos US$100." },
  { title: "Tu margen para perder", start: 3, end: 6, intro: "Vuelve a los US$100 al empezar cada caso. Piensa en lo que podrías pagar aunque el dinero perdiera valor." },
  { title: "Tu reacción al riesgo", start: 6, end: 10, intro: "Ahora imagina que lo esencial ya está cubierto. Estas cuatro respuestas describen tu actitud. No hay una reacción mejor que otra." },
  { title: "Cómo leer una pérdida", start: 10, end: 12, intro: "Elige qué ayuda te serviría y prueba un cálculo. Estas respuestas no cambian tu estilo ni dan puntos." },
] as const;

export const isAnswer = (n: number | undefined): n is 0 | 1 | 2 => n === 0 || n === 1 || n === 2;
export function attitude(answers: readonly number[]) {
  const values = answers.slice(6, 10).filter(isAnswer);
  const low = values.filter(v => v === 0).length;
  const high = values.filter(v => v === 2).length;
  const needed = Math.max(0, 3 - values.length);
  const style = needed ? "Sin perfil"
    : low && high ? "Estilo mixto"
    : low > values.length / 2 ? "Estilo prudente"
    : high > values.length / 2 ? "Estilo dinámico"
    : "Estilo equilibrado";
  return {style, low, high, mid: values.length - high - low, needed, count: values.length} as const;
}

export function describeProfile(answers: readonly number[]) {
  return attitude(answers).style;
}

export function observations(answers: readonly number[]) {
  const [goal, term, use, cash, loss, income] = answers;
  const {high, low} = attitude(answers);
  const notes: string[] = [];
  if (term === 0) notes.push(use === 0
    ? "Necesitarías todo en menos de un año. Una caída justo antes del pago afectaría la meta completa."
    : "Tu primer retiro es cercano. El saldo podría seguir bajo al llegar la fecha.");
  if (term === 2 && (cash === 0 || cash === 1 || income === 0))
    notes.push("Tu meta queda lejos, pero un imprevisto podría obligarte a usar el dinero mucho antes.");
  if (goal === 0 && loss === 1)
    notes.push("Tu inscripción tiene fecha fija y una pérdida te obligaría a ajustar la meta. ¿Qué pasaría si no pudieras aplazar el pago?");
  if (cash === 0 || cash === 1)
    notes.push("Necesitarías dinero esta semana. Aunque vendas hoy, podrías recibir el efectivo días después.");
  if (income === 0)
    notes.push("Un pago atrasado te haría tocar el fondo de la meta aunque el mercado no hubiera caído.");
  if (loss === 0)
    notes.push("Perder US$20 dejaría gastos básicos sin cubrir. Es una restricción de este caso, incluso si la caída no te inquieta.");
  if (high && (cash === 0 || cash === 1 || loss === 0 || loss === 1 || income === 0 || term === 0))
    notes.unshift("En algún escenario indicaste comodidad con el riesgo. Eso no garantiza que puedas absorber la pérdida o esperar si el saldo sigue bajo.");
  if (low && loss === 2)
    notes.push("Dijiste que podrías cubrir una pérdida de US$20 y también que en algún caso prefieres estabilidad. Poder perder ese dinero no te obliga a sentirte cómodo.");
  if (term === 2 && cash === 2 && loss === 2 && income === 2)
    notes.push("En el caso tienes tiempo, otra reserva y margen para perder US$20. Ninguna de esas condiciones garantiza una recuperación.");
  if (isAnswer(term) && term !== 0 && use === 0)
    notes.push("Aunque falte tiempo para empezar a retirar, usarías todo de una vez. Importa el valor que tenga el saldo justo en esa fecha.");
  return notes;
}
