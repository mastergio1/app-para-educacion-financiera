/**
 * Reportes de problemas para el piloto y la beta. El texto lleva la versión, la pantalla y el
 * tipo de teléfono, nunca datos de la persona ni sus respuestas. Con VITE_REPORTES (un enlace
 * mailto: o https://wa.me/…) se abre el correo o WhatsApp del equipo; sin él, se copia el texto
 * para pegarlo donde indique quien organiza la prueba.
 */
export const appVersion: string = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "desarrollo";

const target: string = (import.meta.env?.VITE_REPORTES ?? "").trim();

/** «Android 13 · Chrome 131», sin el resto del identificador del navegador. */
export function deviceName(ua: string): string {
  const system =
    ua.match(/Android [\d.]+/)?.[0]?.replace(/(\d+)\.[\d.]*/, "$1") ??
    (/iPhone|iPad|iPod/.test(ua) ? `iOS ${(ua.match(/OS (\d+)_/) ?? [])[1] ?? ""}`.trim() : null) ??
    (/Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Otro sistema");
  const browser =
    ua.match(/SamsungBrowser\/(\d+)/)?.[1] !== undefined
      ? `Samsung Internet ${ua.match(/SamsungBrowser\/(\d+)/)![1]}`
      : ua.match(/(?:CriOS|Chrome)\/(\d+)/)
        ? `Chrome ${ua.match(/(?:CriOS|Chrome)\/(\d+)/)![1]}`
        : ua.match(/(?:FxiOS|Firefox)\/(\d+)/)
          ? `Firefox ${ua.match(/(?:FxiOS|Firefox)\/(\d+)/)![1]}`
          : ua.match(/Version\/(\d+).*Safari/)
            ? `Safari ${ua.match(/Version\/(\d+).*Safari/)![1]}`
            : "otro navegador";
  return `${system} · ${browser}`;
}

// No incluir datos libres de la URL ni el mensaje de una excepción en un texto para compartir.
const sections = new Set([
  "#inicio", "#yo", "#laboratorios", "#el-enjambre", "#el-pulso", "#radar-carteras",
  "#ruta", "#curso", "#ubicacion", "#saltar-nivel", "#progreso", "#comunidad", "#reto", "#retos",
  "#organiza-saldos", "#organiza-compromisos", "#ahorra-meta", "#ahorra-imprevistos",
  "#aprende-instrumentos", "#aprende-noticias", "#practica-decision",
]);
export function reportScreen(hash: string) {
  const section = hash.split(/[/?&]/, 1)[0] || "#inicio";
  return sections.has(section) ? section : "Otra pantalla";
}

export function reportError(error: string) {
  const name = error.split(":", 1)[0];
  return ["TypeError", "ReferenceError", "SyntaxError", "RangeError", "QuotaExceededError"].includes(name)
    ? name : "Error de pantalla";
}

export function reportText(error?: string): string {
  const installed = typeof matchMedia === "function" && matchMedia("(display-mode: standalone)").matches;
  return [
    "Reporte de Monikul",
    `Versión: ${appVersion}`,
    `Pantalla: ${reportScreen(location.hash)}`,
    `Teléfono: ${deviceName(navigator.userAgent)}${installed ? " · instalada" : ""} · ${innerWidth}×${innerHeight}`,
    `Fecha: ${new Date().toISOString().slice(0, 10)}`,
    ...(error ? [`Error: ${reportError(error)}`] : []),
    "",
    "Qué pasó (cuéntalo con tus palabras):",
    "",
  ].join("\n");
}

/** Abre el canal del equipo o copia el texto. Devuelve el mensaje para la persona. */
export async function sendReport(error?: string): Promise<string> {
  const text = reportText(error);
  if (/^mailto:/i.test(target)) {
    location.href = `${target}${target.includes("?") ? "&" : "?"}subject=${encodeURIComponent("Problema en Monikul")}&body=${encodeURIComponent(text)}`;
    return "Se abrió tu correo con el reporte. Cuenta qué pasó y envíalo.";
  }
  if (/^https:\/\//i.test(target)) {
    window.open(`${target}${target.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`, "_blank", "noopener");
    return "Se abrió el mensaje con el reporte. Cuenta qué pasó y envíalo.";
  }
  try {
    await navigator.clipboard.writeText(text);
    return "Reporte copiado. Pégalo en el grupo o el correo que te dio quien organiza la prueba y cuenta qué pasó.";
  } catch {
    return "No se pudo copiar. Escribe qué pasó y en qué pantalla, y menciona la versión de abajo.";
  }
}
