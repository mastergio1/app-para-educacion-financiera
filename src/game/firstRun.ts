/**
 * El primer minuto en Rubicon: sugerir el país, la primera lección de 7 tarjetas
 * («¿Dónde está mi dinero?») y la invitación a instalar la app.
 */

/** Zonas horarias que delatan el país de un paquete. */
const zoneCountry: Array<[RegExp, string]> = [
  [/^America\/Caracas$/, "ve"],
  [/^America\/Bogota$/, "co"],
  [
    /^America\/(Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Hermosillo|Mazatlan|Tijuana|Ensenada|Santa_Isabel|Matamoros|Ojinaga|Bahia_Banderas)$/,
    "mx",
  ],
  [/^America\/(Argentina\/.+|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario)$/, "ar"],
  [/^Mexico\/(General|BajaNorte|BajaSur)$/, "mx"],
  [/^America\/Lima$/, "pe"],
  [/^(America\/Santiago|America\/Punta_Arenas|Pacific\/Easter)$/, "cl"],
  [/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/, "es"],
];
const regionCountry: Record<string, string> = { VE: "ve", CO: "co", MX: "mx", AR: "ar", PE: "pe", ES: "es", CL: "cl" };

/**
 * País sugerido según la zona horaria y el idioma del teléfono. Nada sale del
 * dispositivo. Si no se reconoce, «neutro» (montos en US$).
 */
export function suggestCountry(timeZone: string | undefined, languages: readonly string[] = []): string {
  if (timeZone) for (const [zone, id] of zoneCountry) if (zone.test(timeZone)) return id;
  for (const lang of languages) {
    const region = lang.split("-")[1]?.toUpperCase();
    if (region && regionCountry[region]) return regionCountry[region];
  }
  return "neutro";
}

export function deviceCountry(): string {
  try {
    const detected = suggestCountry(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language]);
    return detected === "neutro" && import.meta.env?.MODE === "candidato" ? "ve" : detected;
  } catch {
    return "neutro";
  }
}

// ---------- La primera lección ----------

/** Saldos de referencia en US$: banco y efectivo se muestran en moneda local; la billetera, en dólares. */
export type Place = "bank" | "wallet" | "cash";
export const places: Record<Place, { name: string; icon: string; usd: boolean }> = {
  bank: { name: "Cuenta del banco", icon: "🏦", usd: false },
  wallet: { name: "Billetera digital", icon: "📱", usd: true },
  cash: { name: "Efectivo", icon: "💵", usd: false },
};
/**
 * La billetera (US$30) vale más que el efectivo (US$20), pero su cifra es menor que la del
 * efectivo en moneda local: quien ordena sin convertir se equivoca.
 */
export const introOpening: Record<Place, number> = { bank: 160, wallet: 30, cash: 20 };
/** Pago de la comida en efectivo (tarjeta 3) y retiro del cajero (tarjeta 4). */
export const introSpend = 20;
export const introMove = 50;
export const introIncome = 20;

export function introBalances(step: number): Record<Place, number> {
  const b = { ...introOpening };
  if (step >= 3) b.cash -= introSpend;
  if (step >= 4) {
    b.bank -= introMove;
    b.cash += introMove;
  }
  if (step >= 7) b.wallet += introIncome;
  return b;
}

/** Orden correcto de mayor a menor, comparando todo en dólares. */
export function introOrder(): Place[] {
  return (Object.keys(introOpening) as Place[]).sort((a, b) => introOpening[b] - introOpening[a]);
}

/**
 * Total en dólares de la tarjeta 7. Distractores: olvidar el pago, o contar dos veces el retiro
 * del cajero. La correcta no va en el medio, para que no se adivine por posición.
 */
export function introTotal() {
  const b = introBalances(7);
  const total = b.bank + b.wallet + b.cash;
  return { total, options: [total - introIncome, total + introMove, total] };
}

// ---------- Instalar la app ----------

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  // El navegador avisa una sola vez, al cargar: se guarda para ofrecerlo después de la primera lección.
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

export function onInstallChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Cómo se puede instalar aquí: con el aviso del navegador, a mano en iPhone, o nada si ya está instalada. */
export function installMode(): "prompt" | "ios" | "none" {
  if (typeof window === "undefined") return "none";
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "none";
  if (deferred) return "prompt";
  // iPadOS se presenta como Mac; se reconoce por la pantalla táctil.
  const ipad = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || ipad) return "ios";
  return "none";
}

export async function promptInstall() {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  await event.prompt();
  const choice = await event.userChoice;
  listeners.forEach((l) => l());
  return choice.outcome === "accepted";
}
