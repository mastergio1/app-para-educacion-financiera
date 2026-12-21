import test from "node:test";
import assert from "node:assert/strict";
import records from "../src/curriculum/swarm/replays.json" with { type: "json" };
import { agents, localScenario, unpack } from "../src/curriculum/swarm/replay.ts";

test("Enjambre · los 99 pasos reproducen los tres registros de Mesa desde el mismo mercado", () => {
  assert.equal(agents, 10150);
  assert.deepEqual(records.map(r => r.frames.at(-1)!.value), [92.6077, 96.4148, 85.0154]);
  for (const { frames } of records) {
    assert.equal(frames.length, 33);
    assert.deepEqual(frames[0], records[0].frames[0]);
    const initial = unpack(frames[0]);
    assert.deepEqual([initial.value, initial.up, initial.down], [100, 1313, 1136]);
    for (const item of frames) {
      const frame = unpack(item);
      assert.equal(frame.signals.length, agents);
      assert.ok(frame.value > 0);
      assert.equal(frame.up + frame.down + frame.signals.filter(s => s === 0).length, agents);
    }
  }
});

test("Enjambre · conserva el orden de los participantes y rechaza registros dañados", () => {
  const states = btoa(String.fromCharCode(1+2*3+27+2*81).repeat(agents/5));
  assert.deepEqual([...unpack({value: 100, states}).signals.slice(0,5)], [127,-127,0,127,-127]);
  assert.throws(() => unpack({ value:100, states:"" }));
  assert.throws(() => unpack({ value:NaN, states }));
  assert.throws(() => unpack({ value:100, states:btoa("ÿ".repeat(agents/5)) }));
});

test("Enjambre · regla local reproducible y abstención ante señales ambiguas", () => {
  for (const text of ["","hola", "pánico y ganancias"]) assert.equal(localScenario(text),null);
  const loss = localScenario("PÁNICO")!;
  assert.deepEqual(loss.frames, localScenario("panico")!.frames);
  assert.ok(loss.frames.at(-1)!.value < 100);
  assert.ok(localScenario("Ganancias")!.frames.at(-1)!.value > 100);
  assert.ok(localScenario("Sube las tasas")!.frames.at(-1)!.value < 100);
  assert.ok(localScenario("Recorta las tasas")!.frames.at(-1)!.value > 100);
});
