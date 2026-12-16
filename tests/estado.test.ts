import assert from "node:assert/strict";
import test from "node:test";
import { newGame, parseGame, storedFromNewerVersion, syncDay } from "../src/game/engine.ts";

const fields = Object.keys(newGame()).filter((k) => k !== "version");
const junk: unknown[] = [null, "texto", 42, -1, true, {}, [], [null], [{ id: 1 }], { a: null }];

test("un campo dañado vuelve a su valor inicial y no tumba el juego", () => {
  for (const field of fields) {
    for (const value of junk) {
      const raw = JSON.stringify({ version: 1, xp: 120, activeDays: ["2026-12-14"], [field]: value });
      const state = parseGame(raw);
      // El estado leído se puede usar: sincronizar el día recorre todos los campos de fechas.
      assert.doesNotThrow(() => syncDay(state, "2026-12-15"), `${field} = ${JSON.stringify(value)}`);
      for (const [key, base] of Object.entries(newGame())) {
        const got = (state as unknown as Record<string, unknown>)[key];
        if (Array.isArray(base)) assert.ok(Array.isArray(got), `${key} debe ser una lista (con ${field})`);
        else if (base !== null && typeof base === "object") assert.equal(typeof got, "object", key);
        else if (base !== null) assert.equal(typeof got, typeof base, `${key} con ${field} = ${JSON.stringify(value)}`);
      }
      if (field !== "xp") assert.equal(state.xp, 120, "lo demás se conserva");
    }
  }
});

test("se filtran fechas basura y tarjetas de repaso incompletas", () => {
  const state = parseGame(
    JSON.stringify({
      version: "1",
      activeDays: ["2026-12-14", "ayer", null, 3],
      review: [null, { id: "x", due: "2026-12-20", step: 1 }, { id: "y" }],
      counters: { lessons: 3, dailies: "muchos", inventado: 9 },
      achievements: { "primer-paso": "2026-12-14", roto: null },
    }),
  );
  assert.deepEqual(state.activeDays, ["2026-12-14"]);
  assert.deepEqual(state.review, [{ id: "x", due: "2026-12-20", step: 1 }]);
  assert.equal(state.counters.lessons, 3);
  assert.equal(state.counters.dailies, 0);
  assert.deepEqual(state.achievements, { "primer-paso": "2026-12-14" });
});

test("un guardado de una versión más nueva se reconoce para no pisarlo", () => {
  assert.equal(storedFromNewerVersion(JSON.stringify({ version: 2, xp: 900 })), true);
  assert.equal(storedFromNewerVersion(JSON.stringify({ version: 1 })), false);
  assert.equal(storedFromNewerVersion("{roto"), false);
  assert.equal(storedFromNewerVersion(null), false);
});
