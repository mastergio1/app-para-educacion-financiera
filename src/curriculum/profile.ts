export const dimensions = [
  {
    label: "Plazo",
    question: "¿Cuándo usarías el dinero para tu meta?",
    answers: ["En menos de un año", "Entre uno y cinco años", "En más de cinco años"],
  },
  {
    label: "Acceso al dinero",
    question: "Si aparece un imprevisto, ¿qué parte necesitarías tener a mano esta semana?",
    answers: ["Todo o casi todo", "Una parte", "Nada, hay otra reserva"],
  },
  {
    label: "Margen para pérdidas",
    question: "Si se pierde una quinta parte y no vuelve, ¿qué pasaría?",
    answers: ["Faltaría para gastos básicos", "Tendría que ajustar la meta, pero cubriría lo básico", "Podría mantener la meta y los gastos básicos"],
  },
  {
    label: "Reacción ante una caída",
    question: "El valor baja de Bs 100 a Bs 80. Nadie sabe si se recuperará. ¿Cómo te sentirías?",
    answers: ["Me inquietaría incluso una caída menor", "Toleraría una caída menor, pero esta me preocuparía", "Me sentiría en calma incluso con esta caída"],
  },
  {
    label: "Preferencia ante la incertidumbre",
    question: "En otro juego ficticio, el saldo final puede subir o bajar. ¿Qué variación te sentirías cómodo aceptando?",
    answers: ["Prefiero que el valor no cambie", "Aceptaría cambios pequeños", "Aceptaría incluso cambios grandes"],
  },
];

export function describeProfile(answers: readonly number[]) {
  const [, , , fall, uncertainty] = answers;
  if (![fall, uncertainty].every(n => [0, 1, 2].includes(n))) return "Sin perfil";
  if (fall === 0 && uncertainty === 0) return "Estilo prudente";
  if (fall === 2 && uncertainty === 2) return "Estilo dinámico";
  if (fall === 1 || uncertainty === 1) return "Estilo equilibrado";
  return "Estilo mixto";
}
