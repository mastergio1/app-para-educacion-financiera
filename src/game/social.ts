/**
 * Piezas sociales y de recordatorio que funcionan sin servidor: compartir un
 * reto con un amigo y crear un recordatorio diario en el calendario.
 */

/** Texto para retar a un amigo con el mismo reto del día. */
export function challengeText(format: string, right: number, total: number, url: string) {
  return `Saqué ${right}/${total} en «${format}» de hoy en Monikul. Es dinero ficticio y dura 1 minuto. ¿Me ganas? ${url}`;
}

export function whatsappLink(text: string) {
  return "https://wa.me/?text=" + encodeURIComponent(text);
}

function two(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * Archivo de calendario (iCalendar) con un evento diario a la hora elegida.
 * Funciona en cualquier teléfono sin permisos de notificación ni servidor.
 */
export function reminderIcs(hour: number, minute: number, from: Date, url: string) {
  const start = `${from.getFullYear()}${two(from.getMonth() + 1)}${two(from.getDate())}T${two(hour)}${two(minute)}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Monikul by Rubicon Lab//Recordatorio//ES",
    "BEGIN:VEVENT",
    `UID:rubicon-recordatorio-${start}@rubicon.educacion`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:🔥 Monikul: tu reto del día (1 min)",
    `DESCRIPTION:Mantén tu racha: ${url}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tu reto del día te espera",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
