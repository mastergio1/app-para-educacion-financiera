import { concentration, maximumDrawdown, shockImpact } from "./portfolio";

export const assetNames = ["Apple", "ETF VTI", "Bono a 10 años", "Letra a 3 meses"] as const;
export const portfolioCapital = 10_000;
export const equalWeights = [2500, 2500, 2500, 2500] as const;
export const concentratedWeights = [7000, 1000, 1000, 1000] as const;
export const tuitionWeights = [1000, 2000, 1500, 5500] as const;
export const shocks = {
  single: { label: "Solo Apple cae un 40 %", moves: [-4000, 0, 0, 0] },
  all: { label: "Caída general", moves: [-2500, -1500, -400, -10] },
  mixed: { label: "Dos caen y uno sube", moves: [-2000, 1000, -400, 0] },
} as const;
export const histories = {
  initial: {
    label: "Pérdida inicial y recuperación parcial",
    values: [10000, 8000, 8800],
  },
  newPeak: {
    label: "Subida y caída posterior",
    values: [10000, 12500, 7500, 9000],
  },
  growing: { label: "Crecimiento continuo", values: [10000, 11000, 12000] },
  missing: { label: "Falta un cierre mensual", values: [10000, null, 8800] },
} as const;

export const radarCases = [
  {
    id: "R02",
    a: [5000, 5000, 0, 0],
    b: equalWeights,
    target: "a",
    appleMove: -2000,
    values: [10000, 9000, 9900],
  },
  {
    id: "R03",
    a: equalWeights,
    b: [6000, 2000, 1000, 1000],
    target: "b",
    appleMove: -5000,
    values: [10000, 12000, 9000],
  },
  {
    id: "R04",
    a: [5000, 5000, 0, 0],
    b: [5000, 0, 5000, 0],
    target: "b",
    appleMove: -4000,
    values: [10000, 12000, 12000, 9600],
  },
] as const;

export function solveRadarCase(item: (typeof radarCases)[number]) {
  const a = concentration(item.a);
  const b = concentration(item.b);
  const impact = shockImpact(portfolioCapital, item[item.target], [
    item.appleMove,
    0,
    0,
    0,
  ]);
  const drawdown = maximumDrawdown(item.values);
  if (!drawdown) throw new Error("El reto requiere el recorrido completo.");
  return {
    a,
    b,
    more: a === b ? "same" : a > b ? "a" : "b",
    loss: -impact.changeCents,
    drawdown,
  };
}
