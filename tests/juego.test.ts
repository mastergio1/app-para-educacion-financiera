import assert from "node:assert/strict";
import test from "node:test";
import {
  addDays,
  currentStreak,
  dueReviews,
  levelOf,
  newGame,
  parseGame,
  record,
  resolveReview,
  scheduleReview,
  startRest,
  syncDay,
  todayProgress,
  weekOf,
} from "../src/game/engine.ts";
import { achievements, evaluate } from "../src/game/achievements.ts";
import {
  cardFromId,
  chestRound,
  dailyRound,
  formatFor,
  gradeCart,
  makeCart,
  makeOffer,
} from "../src/game/daily.ts";
import { fill, local, packById, usd } from "../src/game/locale.ts";
import { myths, quick, scams } from "../src/game/bank.ts";

const day0 = "2026-12-01";
function playDays(days: string[]) {
  let state = newGame();
  for (const day of days) state = record(state, "lesson", day).state;
  return state;
}

test("la racha cuenta días seguidos con actividad y sigue viva hasta el día siguiente", () => {
  const state = playDays([day0, addDays(day0, 1), addDays(day0, 2)]);
  assert.equal(currentStreak(state, addDays(day0, 2)), 3);
  // Al día siguiente, sin actividad todavía, la racha sigue en 3.
  assert.equal(currentStreak(state, addDays(day0, 3)), 3);
});

test("varias actividades en un día suman XP pero un solo día de racha", () => {
  let state = newGame();
  state = record(state, "lesson", day0).state;
  const second = record(state, "mastered", day0);
  assert.equal(second.state.xp, 40);
  assert.equal(currentStreak(second.state, day0), 1);
  assert.equal(second.reward.firstOfDay, false);
  assert.equal(second.reward.goalReached, true, "la meta Normal pide 2 actividades");
});

test("un protector cubre un día perdido y la racha continúa", () => {
  const state = playDays([day0, addDays(day0, 1)]);
  const { state: next, reward } = record(state, "lesson", addDays(day0, 3));
  assert.equal(reward.usedFreezes, 1);
  assert.equal(next.freezes, 1);
  assert.equal(currentStreak(next, addDays(day0, 3)), 3);
});

test("si faltan más días que protectores, la racha se corta y los protectores se conservan", () => {
  const state = playDays([day0, addDays(day0, 1)]);
  const { state: next, reward } = record(state, "lesson", addDays(day0, 5));
  assert.equal(reward.lostStreak, 2);
  assert.equal(next.freezes, 2);
  assert.equal(currentStreak(next, addDays(day0, 5)), 1);
  // Abrir la app otra vez no repite el aviso.
  assert.equal(syncDay(syncDay(state, addDays(day0, 5)).state, addDays(day0, 6)).lostStreak, 0);
  // Una segunda actividad ese día no vuelve a avisar la pérdida.
  assert.equal(record(next, "lesson", addDays(day0, 5)).reward.lostStreak, 0);
});

test("cada 7 días de racha se gana un protector, sin pasar de 2", () => {
  let state = { ...newGame(), freezes: 0 };
  let earned = 0;
  for (let i = 0; i < 14; i++) {
    const result = record(state, "lesson", addDays(day0, i));
    state = result.state;
    if (result.reward.freezeEarned) earned++;
  }
  assert.equal(earned, 2);
  assert.equal(state.freezes, 2);
  assert.deepEqual(state.celebrated, [3, 7, 14]);
});

test("el modo descanso mantiene la racha y tiene un límite anual", () => {
  let state = playDays([day0]);
  state = startRest(state, addDays(day0, 1), 3);
  assert.equal(state.restDays.length, 3);
  const { state: next, reward } = record(state, "lesson", addDays(day0, 4));
  assert.equal(reward.usedFreezes, 0);
  assert.equal(currentStreak(next, addDays(day0, 4)), 2);
  const capped = startRest(next, addDays(day0, 10), 30);
  assert.equal(capped.restDays.length, 7);
});

test("syncDay no consume protectores si no había racha", () => {
  const result = syncDay(newGame(), day0);
  assert.equal(result.usedFreezes, 0);
});

test("los niveles tienen nombre y avanzan con los puntos", () => {
  assert.equal(levelOf(0).name, "Curioso");
  assert.equal(levelOf(60).name, "Ordenado");
  assert.equal(levelOf(99999).next, null);
  assert.ok(levelOf(30).progress > 0 && levelOf(30).progress < 1);
});

test("un estado dañado o de otra versión empieza de cero", () => {
  assert.equal(parseGame("{no es json").xp, 0);
  assert.equal(parseGame(JSON.stringify({ version: 9, xp: 50 })).xp, 0);
  assert.equal(parseGame(JSON.stringify({ ...newGame(), xp: 50 })).xp, 50);
});

test("la meta diaria se puede cambiar", () => {
  let state = { ...newGame(), goal: 1 as const };
  const result = record(state, "lesson", day0);
  assert.equal(result.reward.goalReached, true);
  state = result.state;
  assert.deepEqual(todayProgress(state, day0), { done: 1, goal: 1, met: true });
});

test("el repaso vuelve a 1, 3 y 7 días y un error lo reinicia", () => {
  let state = scheduleReview(newGame(), ["myth-01"], day0);
  assert.equal(dueReviews(state, day0).length, 0);
  assert.equal(dueReviews(state, addDays(day0, 1)).length, 1);
  let r = resolveReview(state, "myth-01", true, addDays(day0, 1));
  assert.equal(r.rescued, true);
  assert.equal(r.state.review[0].due, addDays(day0, 4));
  r = resolveReview(r.state, "myth-01", false, addDays(day0, 4));
  assert.equal(r.state.review[0].step, 0);
  state = r.state;
  for (const d of [5, 8, 15]) state = resolveReview(state, "myth-01", true, addDays(day0, d)).state;
  assert.equal(state.review.length, 0);
});

test("los logros se otorgan una sola vez y los marcados como próximamente no se otorgan", () => {
  const marks = new Map([["rubicon:saldos:v1:mastered", "1"]]);
  const first = record(newGame(), "mastered", day0, {}, (s, d) => evaluate(s, d, marks));
  assert.ok(first.reward.achievements.includes("primer-paso"));
  assert.ok(first.reward.achievements.includes("primer-dominio"));
  assert.ok(first.reward.achievements.includes("ni-un-centavo"), "el módulo 1 usa dos monedas");
  const second = record(first.state, "lesson", day0, {}, (s, d) => evaluate(s, d, marks));
  assert.deepEqual(second.reward.achievements, []);
  const soon = achievements.filter((a) => a.soon).map((a) => a.id);
  assert.ok(soon.length > 0);
  assert.ok(soon.every((id) => !(id in second.state.achievements)));
});

test("hay 30 logros que ya se pueden ganar y cada uno tiene ícono y frase", () => {
  const ready = achievements.filter((a) => !a.soon);
  assert.ok(ready.length >= 30, `solo ${ready.length}`);
  for (const a of achievements) assert.ok(a.icon && a.title && a.how && a.cheer, a.id);
  assert.equal(new Set(achievements.map((a) => a.id)).size, achievements.length);
});

test("la temporada solo se gana en su mes", () => {
  let state = newGame();
  for (let i = 0; i < 5; i++) state = record(state, "daily", "2026-12-10").state;
  assert.ok(evaluate(state, "2026-12-10", new Map()).includes("temporada-12"));
  assert.ok(!evaluate(state, "2026-12-10", new Map()).includes("temporada-01"));
});

test("en el Duelo de ofertas la respuesta es lo pagado en cuotas más cargos menos el contado", () => {
  for (let seed = 1; seed < 300; seed++) {
    const o = makeOffer(seed);
    assert.equal(o.extra, o.installments * o.payment + o.fee - o.price);
    assert.ok(o.extra > 0, "siempre hay un costo extra que descubrir");
    assert.equal(o.options.length, 3);
    assert.equal(new Set(o.options).size, 3);
    assert.ok(o.options.includes(o.extra));
  }
});

test("en Carrito al límite lo necesario siempre cabe y no cabe todo", () => {
  for (let seed = 1; seed < 300; seed++) {
    const cart = makeCart(seed);
    const essentials = new Set(cart.items.filter((i) => i.essential).map((i) => i.name));
    assert.equal(gradeCart(cart, essentials).passed, true);
    const all = new Set(cart.items.map((i) => i.name));
    assert.equal(gradeCart(cart, all).passed, false);
    const missingOne = new Set([...essentials].slice(1));
    assert.equal(gradeCart(cart, missingOne).passed, false);
  }
});

test("el reto del día rota formatos y es el mismo para todos en un día", () => {
  const days = [0, 1, 2, 3].map((i) => formatFor(addDays(day0, i)));
  assert.equal(new Set(days).size, 4);
  assert.deepEqual(
    dailyRound(day0).map((c) => c.id),
    dailyRound(day0).map((c) => c.id),
  );
  assert.equal(chestRound(weekOf(day0)).length, 10);
});

test("el repaso de un caso numérico trae cifras nuevas", () => {
  const a = cardFromId("offer:2026-12-01:0", "2026-12-02");
  const b = cardFromId("offer:2026-12-01:0", "2026-12-05");
  assert.ok(a && b && a.kind === "offer" && b.kind === "offer");
  assert.notDeepEqual(a.data, b.data);
  assert.equal(cardFromId("myth-01", "x")?.kind, "myth");
});

test("el banco de retos tiene ids únicos y no usa palabras regionales", () => {
  const ids = [...scams, ...myths, ...quick].map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const text = JSON.stringify([scams, myths, quick]).toLowerCase();
  for (const word of ["plata", "vuelto", "celular", "lana", "chamo", "pana"])
    assert.ok(!new RegExp(`\\b${word}\\b`, "u").test(text), word);
});

test("los paquetes de país muestran la moneda local con la tasa del caso", () => {
  assert.equal(local(12, packById("ve")), "Bs 600,00");
  assert.equal(local(12, packById("co")), "COP 48.000");
  assert.equal(local(12, packById("neutro")), "US$12");
  assert.equal(usd(1.5), "US$1,50");
  assert.equal(fill("Pagas {L:3} y {USD:3}", packById("mx")), "Pagas MXN 60,00 y US$3");
  assert.equal(packById("xx").id, "neutro");
});

test("el recordatorio es un evento diario a la hora elegida y el reto se comparte por WhatsApp", async () => {
  const { reminderIcs, whatsappLink, challengeText } = await import("../src/game/social.ts");
  const ics = reminderIcs(20, 5, new Date(2026, 11, 14), "https://ejemplo.test/#reto");
  assert.match(ics, /DTSTART:20261214T200500/);
  assert.match(ics, /RRULE:FREQ=DAILY/);
  assert.ok(ics.includes("\r\n"));
  const text = challengeText("¿Mito o realidad?", 4, 5, "https://ejemplo.test/#reto");
  assert.ok(text.includes("4/5"));
  assert.ok(whatsappLink(text).startsWith("https://wa.me/?text=Saqu%C3%A9%204%2F5"));
});
