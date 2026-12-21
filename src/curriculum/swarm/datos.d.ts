export function crearRng(seed: number): () => number;
export function generarEnjambre(seed: number): {
  agentes: {lider:number; sensibilidad:number}[];
  lideres: {arquetipo:string}[];
  rng: () => number;
};
