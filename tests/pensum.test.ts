import test from "node:test";
import assert from "node:assert/strict";
import {catalog} from "../src/curriculum/catalog.ts";
import {courses} from "../src/curriculum/courses.ts";
import {gradeCase, options} from "../src/curriculum/model.ts";

test("24 módulos reales, seis por pilar, rutas y claves históricas estables",()=>{
 assert.deepEqual(catalog.map(x=>x.number),Array.from({length:24},(_,i)=>i+1));
 for(const pillar of ["Organiza","Ahorra","Aprende","Practica"]) assert.equal(catalog.filter(x=>x.pillar===pillar).length,6);
 assert.equal(new Set(catalog.map(x=>x.route)).size,24);
 assert.equal(new Set(catalog.map(x=>x.prefix)).size,24);
 assert.deepEqual(catalog.filter(x=>x.status==="beta").map(x=>x.number),[1,2,7,8,13,14,19,20]);
 assert.equal(catalog[13].prefix,"rubicon:comisiones:v1:");
 assert.equal(catalog[18].route,"#aprende-noticias");
});

test("cada alta implementa tres lecciones y dos casos completos, con crédito solo por todos los criterios",()=>{
 assert.equal(courses.length,16);
 for(const item of catalog.filter(x=>x.status==="review")){
  const module=courses.find(x=>x.id===item.id);
  assert.ok(module,item.id);
  assert.equal(module.lessons.length,3);
  assert.equal(new Set(module.lessons.map(x=>x.title)).size,3);
  assert.equal(module.cases.length,2);
  assert.notEqual(module.cases[0].brief,module.cases[1].brief);
  for(const question of [...module.lessons.map(x=>x.check),...module.cases.flatMap(x=>[x.decision,x.reason,x.change])]){
    const choices=options(question);
    assert.equal(new Set(choices).size,choices.length);
    assert.ok(choices.length>=3 && question.hint.length>10);
  }
  for(const c of module.cases){
    const answer={decision:c.decision.correct[0],reason:c.reason.correct[0],change:c.change.correct[0],number:c.numeric?.answer ?? null};
    assert.ok(gradeCase(c,answer).passed);
    for(const key of ["decision","reason","change"]) assert.equal(gradeCase(c,{...answer,[key]:"otra"}).passed,false);
    if(c.numeric) for(const v of [null,NaN,Infinity,c.numeric.answer+1]) assert.equal(gradeCase(c,{...answer,number:v}).passed,false);
  }
 }
});
