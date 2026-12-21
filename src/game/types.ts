/** Tipos compartidos del sistema de juego de Rubicon. */

/** Un mensaje que el usuario clasifica como estafa o como seguro. */
export interface ScamItem {
  id: string;
  /** Canal por el que llega el mensaje. */
  channel: "SMS" | "Correo" | "Llamada" | "App" | "Red social" | "WhatsApp";
  /** Remitente tal como lo vería el usuario (ficticio, sin marcas reales). */
  from: string;
  /** Texto del mensaje, de 1 a 3 frases. Puede usar {L:n} o {USD:n} para importes. */
  message: string;
  scam: boolean;
  /** La señal concreta que lo delata o que lo hace confiable, en una frase. */
  clue: string;
  /** Explicación breve (máx. 30 palabras) que se muestra después de responder. */
  explanation: string;
  /** Número de módulo del pensum con el que se relaciona (1-24). */
  module: number;
}

/** Una afirmación para el formato «¿Mito o realidad?». */
export interface MythItem {
  id: string;
  statement: string;
  /** true si la afirmación es correcta («Realidad»). */
  truth: boolean;
  /** Explicación breve (máx. 30 palabras). */
  explanation: string;
  module: number;
}

/** Una pregunta conceptual rápida de opción múltiple para el Cofre semanal. */
export interface QuickQuestion {
  id: string;
  prompt: string;
  correct: string;
  wrong: [string, string];
  /** Por qué cada distractor está mal, en el mismo orden que `wrong` (máx. 20 palabras). */
  whyWrong?: [string, string];
  explanation: string;
  module: number;
}
