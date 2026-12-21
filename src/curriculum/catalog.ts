export const pillars = ["Organiza", "Ahorra", "Aprende", "Practica"] as const;
type Pillar = (typeof pillars)[number];
export interface Entry {
  number: number;
  id: string;
  title: string;
  pillar: Pillar;
  route: string;
  prefix: string;
  status: "beta" | "review";
  access: "gratis";
}
function entry(
  number: number,
  id: string,
  title: string,
  legacyRoute?: string,
): Entry {
  return {
    number,
    access: "gratis",
    id,
    title,
    pillar: pillars[Math.floor((number - 1) / 6)],
    route: legacyRoute ?? "#curso/" + id,
    prefix: "rubicon:" + id + ":v1:",
    status: legacyRoute === undefined ? "review" : "beta",
  };
}
export const catalog: Entry[] = [
  entry(1, "saldos", "¿Dónde está mi dinero?", "#organiza-saldos"),
  entry(
    2,
    "compromisos",
    "¿Qué dinero no debo comprometer?",
    "#organiza-compromisos",
  ),
  entry(3, "presupuesto-mensual", "Mi presupuesto mensual"),
  entry(4, "deudas", "Entendiendo las deudas"),
  entry(5, "patrimonio", "Mi patrimonio"),
  entry(6, "pagos-seguros", "Finanzas digitales seguras"),
  entry(7, "ahorro", "Una meta que sí puedo sostener", "#ahorra-meta"),
  entry(
    8,
    "imprevistos",
    "Imprevistos, inflación y acceso a mi dinero",
    "#ahorra-imprevistos",
  ),
  entry(9, "tiempo-dinero", "El tiempo y el dinero"),
  entry(10, "monedas", "Ahorrar en distintas monedas"),
  entry(11, "disciplina", "Construir disciplina financiera"),
  entry(12, "plan-anual", "Planificar mi futuro"),
  entry(
    13,
    "instrumentos",
    "Qué estoy comprando y cómo podría perder",
    "#aprende-instrumentos",
  ),
  entry(14, "comisiones", "Lo que ganas no siempre es lo que te queda", "#aprende-comisiones"),
  entry(15, "bolsa", "Cómo funciona una bolsa de valores"),
  entry(16, "renta", "Renta fija y renta variable"),
  entry(17, "fondos", "Fondos, ETF y diversificación"),
  entry(18, "economia", "Entender la economía"),
  entry(
    19,
    "noticias",
    "Una noticia no es una orden de compra",
    "#aprende-noticias",
  ),
  entry(20, "decision", "Mi primera decisión informada", "#practica-decision"),
  entry(21, "empresa", "Analizar una empresa"),
  entry(22, "sesgos", "Psicología del inversionista"),
  entry(23, "cartera", "Construir y evaluar una cartera"),
  entry(24, "proyecto-final", "Proyecto final"),
];
export const newMilestones = catalog
  .filter((c) => c.status === "review")
  .flatMap((c) =>
    ["lesson-1", "lesson-2", "lesson-3", "mastered"].map(
      (key) => c.prefix + key,
    ),
  );
export function courseProgress(
  item: Entry,
  marks: ReadonlyMap<string, string>,
) {
  return {
    read: [1, 2, 3].filter(
      (i) => marks.get(item.prefix + "lesson-" + i) === "1",
    ).length,
    mastered: marks.get(item.prefix + "mastered") === "1",
  };
}

export const betaEntries = catalog.filter((item) => item.status === "beta");
export function curriculumNumber(betaCode: string) {
  return String(betaEntries[Number(betaCode) - 1].number).padStart(2, "0");
}
