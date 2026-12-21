import { generarEnjambre } from "./datos.js";

export type Frame = { value: number; signals: Int8Array; up: number; down: number };
export type Clip = { label: string; headline: string; frames: Frame[] };
export const agents = 10150;
const cut = (score: number) => score > .05 ? 127 : score < -.05 ? -127 : 0;
function frame(value: number, signals: Int8Array) {
  let up = 0, down = 0;
  for (const s of signals) {
    if (s > 0) up++;
    if (s < 0) down++;
  }
  return { value, signals, up, down };
}
export function unpack({value,states}: {value:number;states:string}): Frame {
  const bytes = atob(states);
  if (bytes.length * 5 !== agents || !Number.isFinite(value)) throw Error("Registro incompleto");
  const signals = new Int8Array(agents);
  for (let i = 0; i < bytes.length; i++) {
    let n = bytes.charCodeAt(i);
    if (n > 242) throw Error("Registro inválido");
    for (let j=0; j<5; j++, n=Math.floor(n/3))
      signals[5*i+j] = [0,127,-127][n%3];
  }
  return frame(value, signals);
}

// Versión local reducida de web/src/swarm/escenario.js y Enjambre.aplicarTitular.
// Escala de palabras, reparto y difusión por líder. No usa el libro de órdenes.
export function localScenario(input: string): Clip | null {
  const headline = input.trim().slice(0,160);
  const original = headline.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let text = original;
  let polarity = 0;
  const words: [RegExp,number][] = [
    [/\b(sube las tasas|alza de tasas|quiebra|crisis|panico|fraude|recesion|cae|caida|perdidas|despidos|desplome)\b/g,-1],
    [/\b(baja las tasas|recorta las tasas|acuerdo|record|ganancias|crece|recuperacion|sube|estimulo|supera expectativas)\b/g,1],
  ];
  for(const [pattern,weight] of words) text = text.replace(pattern,()=>{polarity+=weight;return " "});
  if (!polarity) return null;
  const s = Math.sign(polarity)*.7;
  const { agentes, lideres, rng } = generarEnjambre(7);
  const signal: Record<string,number> = {
    institucional_frio:.4*s, quant_esceptico:-.5*s, fomo_evangelista:1.6*s,
    doomer:Math.min(.1,.6*s-.35), contrarian_sabio:-.7*s,
    macro_trader:/banco|tasa|empleo|guerra/.test(original)?1.2*s:.1*s,
    influencer_optimista:s<0?.4*s:.5*s+.15, value_paciente:.5*s, doomer_selectivo:Math.min(0,s),
  };
  const leaders = lideres.map(l=>Math.max(-1, Math.min(1,signal[l.arquetipo]+(rng()-.5)*.16)));
  const targets = agentes.map(a=>({
    start: 1+Math.floor(rng()*10)+(a.lider<0?6:0),
    score: a.lider<0 ? s*a.sensibilidad*.5 : leaders[a.lider]*.49*a.sensibilidad+(rng()-.5)*.12,
  }));
  let value = 100;
  const frames = Array.from({length:33}, (_,i)=>{
    const signals = new Int8Array(agents);
    let sum = 0;
    if (i) {
      targets.forEach(({start,score},j)=>{
        if (i<start) return;
        const x=score*Math.exp(-(i-start)/15);
        sum+=x;
        signals[j]=cut(x);
      });
      leaders.forEach((x,j)=>{signals[agentes.length+j]=cut(x*Math.exp(-i/24))});
      value *= 1 + sum / agentes.length * .03;
    }
    return frame(value,signals);
  });
  return {label:"Tu titular", headline,frames};
}
