import test from "node:test";
import assert from "node:assert/strict";
import { attitude, blocks, dimensions, describeProfile, observations } from "../src/curriculum/profile.ts";

const form = (pattern: string, context = "111111", practice = "11") =>
  (context + pattern + practice).split("").map(Number);

test("perfil · 12 preguntas, cuatro bloques continuos, sin puntuar contexto ni comprensión", () => {
  assert.equal(dimensions.length, 12);
  assert.deepEqual(blocks.flatMap(b=>dimensions.slice(b.start,b.end)), dimensions);
  const complete: Record<string,number> = {}, all: Record<string,number> = {};
  for(let n=0;n<256;n++){
    const pattern=n.toString(4).padStart(4,"0");
    const result=attitude(form(pattern));
    const expected = result.count < 3 ? "Sin perfil"
      : pattern.includes("0") && pattern.includes("2") ? "Estilo mixto"
      : result.low >= (result.count===4 ? 3 : 2) ? "Estilo prudente"
      : result.high >= (result.count===4 ? 3 : 2) ? "Estilo dinámico" : "Estilo equilibrado";
    assert.equal(result.style,expected);
    for (const alternative of ["000000","222222","333333","021012"]) {
      for(const exercise of ["00","22","13","31"])
        assert.equal(describeProfile(form(pattern,alternative,exercise)),expected);
    }
    all[expected]=(all[expected]??0)+1;
    if(!pattern.includes("3")) complete[expected]=(complete[expected]??0)+1;
  }
  assert.deepEqual(complete, {"Estilo prudente":5,"Estilo dinámico":5,"Estilo equilibrado":21,"Estilo mixto":50});
  assert.deepEqual(all, {"Estilo prudente":21,"Estilo dinámico":21,"Estilo equilibrado":49,"Estilo mixto":98,"Sin perfil":67});
});

test("perfil · no se presume capacidad, experiencia, recuperación ni una actitud no declarada", () => {
  assert.equal(describeProfile([]),"Sin perfil");
  assert.equal(describeProfile([0,0,0,2,2,2,2,NaN,1,-1]),"Sin perfil");
  assert.equal(describeProfile(form("2220")),"Estilo mixto");
  assert.equal(describeProfile(form("1122")),"Estilo equilibrado");
  assert.equal(describeProfile(form("0323")),"Sin perfil");
  assert.equal(describeProfile(form("3221")),"Estilo dinámico");
  const constrained = observations(form("2222","000000")).join(" ");
  for(const text of ["menos de un año","esta semana","gastos básicos","absorber la pérdida","pago atrasado"])
    assert.ok(constrained.includes(text));
  assert.match(observations(form("0000","222222")).join(" "),/prefieres estabilidad/);
  assert.match(observations(form("2222","222022")).join(" "),/mucho antes/);
  assert.deepEqual(observations([]),[]);
});
