import assert from "node:assert/strict";
import test from "node:test";
import {
  addDays,
  currentStreak,
  dueReviews,
  levelOf,
  newGame,
  parseGame,
  questBonus,
  questProgress,
  questsFor,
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
  eventRound,
  seasonRound,
  formatFor,
  gradeCart,
  makeCart,
  makeEmergency,
  makeFee,
  makeOffer,
  makeSort,
  netWorth,
} from "../src/game/daily.ts";
import { fill, local, packById, usd } from "../src/game/locale.ts";
import { myths, quick, scams } from "../src/game/bank.ts";
import { seasonOf, seasonQuestions, seasons } from "../src/game/seasons.ts";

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
  assert.equal(next.freezes, 0, "se empieza con un protector");
  assert.equal(currentStreak(next, addDays(day0, 3)), 3);
});

test("si faltan más días que protectores, la racha se corta y los protectores se conservan", () => {
  const state = playDays([day0, addDays(day0, 1)]);
  const { state: next, reward } = record(state, "lesson", addDays(day0, 5));
  assert.equal(reward.lostStreak, 2);
  assert.equal(next.freezes, 1);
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

test("si hoy ya jugaste, descansar N días cubre los N días siguientes y la racha sigue", () => {
  let state = playDays([day0, addDays(day0, 1)]);
  state = { ...state, freezes: 0 };
  const today = addDays(day0, 1);
  const one = startRest(state, today, 1);
  assert.deepEqual(one.restDays, [addDays(day0, 2)], "«Descansar 1 día» después de jugar cubre mañana");
  const three = startRest(state, today, 3);
  assert.deepEqual(three.restDays, [2, 3, 4].map((n) => addDays(day0, n)));
  const back = record(three, "lesson", addDays(day0, 5));
  assert.equal(back.reward.lostStreak ?? 0, 0);
  assert.equal(currentStreak(back.state, addDays(day0, 5)), 3);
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

test("el repaso vuelve a 1, 3, 7, 14 y 30 días y un error lo reinicia", () => {
  let state = scheduleReview(newGame(), ["myth-01"], day0);
  assert.equal(dueReviews(state, day0).length, 0);
  assert.equal(dueReviews(state, addDays(day0, 1)).length, 1);
  let r = resolveReview(state, "myth-01", true, addDays(day0, 1));
  assert.equal(r.rescued, true);
  assert.equal(r.state.review[0].due, addDays(day0, 4));
  r = resolveReview(r.state, "myth-01", false, addDays(day0, 4));
  assert.equal(r.state.review[0].step, 0);
  state = r.state;
  for (const d of [5, 8, 15, 29, 59]) state = resolveReview(state, "myth-01", true, addDays(day0, d)).state;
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

test("la temporada solo se gana en su mes, con 5 retos y el reto de temporada", () => {
  let state = newGame();
  for (let i = 0; i < 5; i++) state = record(state, "daily", "2026-12-10").state;
  assert.ok(!evaluate(state, "2026-12-10", new Map()).includes("temporada-12"));
  state = record({ ...state, seasonDay: "2026-12-10" }, "season", "2026-12-10").state;
  assert.equal(state.counters.seasonRounds, 1);
  assert.ok(evaluate(state, "2026-12-10", new Map()).includes("temporada-12"));
  assert.ok(!evaluate(state, "2026-12-10", new Map()).includes("temporada-01"));
  // Un reto de temporada de noviembre no cuenta para diciembre.
  assert.ok(!evaluate({ ...state, seasonDay: "2026-11-30" }, "2026-12-10", new Map()).includes("temporada-12"));
  assert.equal(achievements.filter((a) => a.month !== undefined).length, 12);
});

test("cada mes tiene su temporada con 4 preguntas y un reto semanal de 4 tarjetas", () => {
  assert.equal(seasons.length, 12);
  const ids = Object.values(seasonQuestions).flat().map((q) => q.id);
  assert.equal(ids.length, 48);
  assert.equal(new Set([...ids, ...quick.map((q) => q.id)]).size, 48 + quick.length);
  for (const q of Object.values(seasonQuestions).flat()) {
    assert.match(q.id, /^temporada-\d\d-[1-4]$/);
    assert.equal(q.whyWrong?.length, 2, q.id);
    assert.ok(!/la \{COSTO\}|su \{COSTO\}/.test(JSON.stringify(q)), q.id);
  }
  const text = JSON.stringify(seasonQuestions).toLowerCase();
  for (const word of ["plata", "vuelto", "celular", "lana", "chamo", "pana", "black friday"])
    assert.ok(!new RegExp(`\\b${word}\\b`, "u").test(text), word);
  for (let m = 1; m <= 12; m++) {
    const day = `2026-${String(m).padStart(2, "0")}-15`;
    const week = weekOf(day);
    const round = seasonRound(day, week);
    assert.equal(round.length, 4, day);
    assert.deepEqual(seasonRound(day, week), round);
    // Las preguntas del tema vuelven en el repaso, y desde el segundo paso con otra del mismo mes.
    const themed = round.find((c) => c.kind === "quick")!;
    assert.equal(cardFromId(themed.id, "x")?.kind, "quick");
    assert.ok(cardFromId(themed.id, "x", 1));
  }
  assert.equal(seasonOf("2026-12-14").name, "Pago extra con cabeza");
});

test("en el Duelo de ofertas la respuesta es lo pagado en cuotas más cargos menos el contado", () => {
  const rank = [0, 0, 0];
  for (let seed = 1; seed < 600; seed++) {
    const o = makeOffer(seed);
    assert.equal(o.extra, o.installments * o.payment + o.fee - o.price);
    assert.ok(o.extra > 0, "siempre hay un costo extra que descubrir");
    assert.equal(new Set(o.options).size, 3);
    assert.ok(o.options.includes(o.extra));
    assert.deepEqual(o.options, [...o.options].sort((a, b) => a - b));
    if (o.zeroInterest) assert.equal(o.list % o.installments, 0, "«sin interés» sin dólar de redondeo");
    assert.ok(o.annualRate > 0 && o.annualRate < 400, `costo anual ${o.annualRate}`);
    rank[o.options.indexOf(o.extra)]++;
  }
  // «Elige la mayor» ya no funciona: la correcta cae en cada puesto al menos 1 de cada 5 veces.
  for (const n of rank) assert.ok(n > 600 / 5, `puestos: ${rank}`);
});

test("en Carrito al límite la lista cabe con marcas del súper y nunca con todas las marcas conocidas", () => {
  for (let seed = 1; seed < 300; seed++) {
    const cart = makeCart(seed);
    const pick = (label: string) =>
      new Set(cart.items.filter((i) => i.need && i.name.endsWith(label)).map((i) => i.name));
    assert.equal(gradeCart(cart, pick("marca del súper")).passed, true);
    assert.equal(gradeCart(cart, pick("marca conocida")).passed, false);
    const all = new Set(cart.items.map((i) => i.name));
    assert.equal(gradeCart(cart, all).passed, false);
    const missingOne = new Set([...pick("marca del súper")].slice(1));
    assert.equal(gradeCart(cart, missingOne).passed, false);
    assert.ok(cart.items.every((i) => !("essential" in i)), "sin etiquetas que regalen la respuesta");
  }
});

test("Caza la comisión, Ruleta de imprevistos y Ordena el dinero calculan bien", () => {
  for (let seed = 1; seed < 300; seed++) {
    const f = makeFee(seed);
    assert.ok(f.hidden >= 0 && f.hidden < f.lines.length);
    const e = makeEmergency(seed);
    assert.equal(new Set(e.options).size, 3);
    assert.ok(e.options.includes(e.answer));
    if (e.ask === "gap") assert.equal(e.answer, e.cost - e.fund);
    else assert.equal(e.answer, Math.ceil(e.cost / e.save));
    assert.ok(e.ask === "gap" ? e.fund < e.cost : e.fund >= e.cost);
    const sort = makeSort(seed);
    assert.equal(sort.items.length, 5);
    assert.ok(sort.items.some((i) => i.side === "tengo") && sort.items.some((i) => i.side === "debo"));
    const w = netWorth(sort);
    assert.equal(w.net, w.has - w.owes);
  }
});

test("cada día de la semana tiene su formato y el reto es el mismo para todos en un día", () => {
  const week = [0, 1, 2, 3, 4, 5, 6].map((i) => formatFor(addDays("2026-12-14", i)));
  assert.deepEqual(week, ["sort", "cart", "emergency", "offer", "fee", "scam", "myth"]);
  for (const format of week) {
    const round = dailyRound(day0, format);
    assert.ok(round.length >= 3, format);
    assert.deepEqual(round.map((c) => c.id), dailyRound(day0, format).map((c) => c.id));
  }
  const fees = dailyRound(day0, "fee");
  assert.equal(new Set(fees.map((c) => (c.kind === "fee" ? c.data.title : ""))).size, 3, "tres comisiones distintas");
  assert.equal(chestRound(weekOf(day0)).length, 10);
  assert.notDeepEqual(
    chestRound(weekOf(day0)).map((c) => c.id),
    chestRound(weekOf(day0), 1).map((c) => c.id),
    "otro intento del cofre trae otras preguntas",
  );
});

test("las preguntas del banco se limitan a lo ya visto cuando alcanzan", () => {
  const round = dailyRound(day0, "myth", 6);
  assert.ok(round.every((c) => c.kind === "myth" && c.item.module <= 6));
});

test("el repaso trae cifras nuevas y, desde el segundo paso, otra tarjeta del mismo módulo", () => {
  const a = cardFromId("offer:2026-12-01:0", "2026-12-02");
  const b = cardFromId("offer:2026-12-01:0", "2026-12-05");
  assert.ok(a && b && a.kind === "offer" && b.kind === "offer");
  assert.notDeepEqual(a.data, b.data);
  assert.equal(cardFromId("fee:2026-12-01:0", "x")?.kind, "fee");
  const first = cardFromId("myth-01", "x", 0);
  assert.ok(first?.kind === "myth" && first.item.id === "myth-01");
  const later = cardFromId("myth-01", "x", 2);
  assert.ok(later?.kind === "myth" && later.id === "myth-01");
  const original = myths.find((m) => m.id === "myth-01")!;
  if (myths.some((m) => m.module === original.module && m.id !== "myth-01"))
    assert.notEqual(later.item.id, "myth-01");
});

test("abrir el cofre regala un protector de racha", () => {
  const { reward, state } = record({ ...newGame(), freezes: 0 }, "chest", day0);
  assert.equal(reward.freezeEarned, true);
  assert.equal(state.freezes, 1);
  const full = record({ ...newGame(), freezes: 2 }, "chest", day0).reward;
  assert.equal(full.freezeEarned, false);
  assert.equal(full.freezeFull, true);
  assert.equal(full.xp, record(newGame(), "chest", day0).reward.xp + 20, "con los protectores llenos da puntos extra");
});

test("una ronda extra suma XP por acierto sin contar para la temporada", () => {
  let state = record(newGame(), "daily", day0, { correct: 5, perfect: true }).state;
  assert.equal(state.xp, 5 + 10 + 5);
  const extra = record(state, "practice", day0, { correct: 3, perfect: true });
  assert.equal(extra.reward.xp, 6);
  assert.equal(extra.state.monthly[day0.slice(0, 7)], 1);
});

test("el banco de retos tiene ids únicos y no usa palabras regionales", () => {
  const ids = [...scams, ...myths, ...quick].map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  const text = JSON.stringify([scams, myths, quick]).toLowerCase();
  for (const word of ["plata", "vuelto", "celular", "lana", "chamo", "pana"])
    assert.ok(!new RegExp(`\\b${word}\\b`, "u").test(text), word);
});

test("los paquetes de país muestran la moneda local con la tasa del caso", () => {
  assert.equal(local(12, packById("ve")), "Bs 600");
  assert.equal(local(1.51, packById("ve")), "Bs 75,50");
  assert.equal(local(1404, packById("es")), "1404 €");
  assert.equal(local(12500, packById("es")), "12.500 €");
  assert.equal(local(28.08, packById("es")), "28,08 €");
  assert.equal(local(12, packById("es")), "12 €");
  assert.equal(local(450, packById("mx")), "MX$ 9,000");
  assert.equal(local(12, packById("co")), "COP 48.000");
  assert.equal(local(12, packById("neutro")), "US$12");
  assert.equal(usd(1.5), "US$1,50");
  assert.equal(fill("Pagas {L:3} y {USD:3}", packById("mx")), "Pagas MX$ 60 y US$3");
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

test("misiones del día: tres, estables por día, y el bono se paga una sola vez", () => {
  const day = "2026-12-14";
  const quests = questsFor(day);
  assert.equal(quests.length, 3);
  assert.equal(quests[0].id, "daily");
  assert.notEqual(quests[1].id, quests[2].id);
  assert.deepEqual(questsFor(day), quests);
  let state = newGame();
  // Juega hasta completar las tres misiones, sea cual sea la combinación del día.
  const plays: Array<[Parameters<typeof record>[1], Parameters<typeof record>[3]]> = [
    ["daily", { correct: 3, perfect: true }],
    ["lesson", {}],
    ["practice", { correct: 5, perfect: true }],
    ["practice", { correct: 5 }],
  ];
  let bonuses = 0;
  for (const [kind, detail] of plays) {
    const out = record(state, kind, day, detail);
    state = out.state;
    if (out.reward.questsComplete) bonuses++;
  }
  for (const q of quests) assert.equal(questProgress(state, day, q), q.target, q.id);
  assert.equal(bonuses, 1);
  assert.equal(state.questsDone, day);
  const again = record(state, "practice", day, { correct: 3 });
  assert.equal(again.reward.questsComplete, false);
  // Al día siguiente las misiones empiezan de cero.
  const next = "2026-12-15";
  for (const q of questsFor(next)) assert.equal(questProgress(again.state, next, q), 0);
});

test("misiones: el bono suma XP y las tarjetas del día viejo se recortan", () => {
  const day = "2026-12-14";
  let state = newGame();
  const before = state.xp;
  const out = record(state, "daily", day, { correct: 0 });
  state = out.state;
  assert.equal(state.xp - before, out.reward.xp);
  const later = record(state, "lesson", "2027-01-10").state;
  assert.equal(later.dayStats[day], undefined);
  assert.ok(questBonus > 0);
});

test("evento semanal: 3 tarjetas fijas por semana con un imprevisto del negocio", () => {
  const cards = eventRound("2026-12-14", "cafe");
  assert.deepEqual(
    cards.map((c) => c.kind),
    ["emergency", "fee", "offer"],
  );
  assert.deepEqual(eventRound("2026-12-14", "cafe"), cards);
  const emergency = cards[0].data as { owner?: string };
  assert.equal(emergency.owner, "negocio");
  // La comisión y la oferta también son del negocio.
  assert.ok(cards.every((c) => c.id.includes("~cafe")));
  assert.ok((cards[2].data as { item?: string }).item);
  assert.notEqual(eventRound("2026-12-14", "cafe", 1)[0].id, cards[0].id);
  // La segunda oportunidad y el repaso siguen siendo del negocio.
  for (const c of cards) {
    const again = cardFromId(c.id, "otra", 1);
    assert.equal(again?.kind, c.kind);
  }
  assert.equal((cardFromId(cards[0].id, "otra", 1)?.data as { owner?: string }).owner, "negocio");
  assert.ok((cardFromId(cards[2].id, "otra", 1)?.data as { item?: string }).item);
  const done = record(newGame(), "event", "2026-12-14", { correct: 3 }).state;
  assert.equal(done.counters.eventsDone, 1);
});
