import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { connect } from "node:net";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";
import type { Notice } from "../server/app.ts";
import { openStore } from "../server/store.ts";
import type { PushTarget } from "../server/store.ts";
import {
  friendStreak,
  isNickname,
  leagueMove,
  nextTier,
  nicknameOptions,
  normalizeFriendCode,
  promoteSlots,
  streakFrom,
  traits,
} from "../src/game/communityRules.ts";

const sub = (n: number) => ({
  endpoint: `https://fcm.googleapis.com/fcm/send/prueba-${n}`,
  keys: { p256dh: "B" + "a".repeat(86), auth: "c".repeat(22) },
});

async function start(
  opts: { now?: () => Date; anyDay?: boolean; rateLimit?: number; gone?: boolean; trustProxy?: boolean; signupLimit?: number } = {},
) {
  const store = openStore(":memory:");
  const sent: { target: PushTarget; notice: Notice }[] = [];
  const app = createApp({
    store,
    send: async (target, notice) => {
      // Un servicio de avisos que nunca responde.
      if (target.endpoint.includes("colgado")) return new Promise(() => {});
      sent.push({ target, notice });
      return opts.gone ? "gone" : "ok";
    },
    anyDay: opts.anyDay ?? true,
    now: opts.now,
    rateLimit: opts.rateLimit,
    trustProxy: opts.trustProxy,
    signupLimit: opts.signupLimit,
    sendTimeoutMs: 200,
    vapidPublic: "clave-publica",
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  async function call(method: string, path: string, body?: unknown, auth?: string, extra: Record<string, string> = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json", ...(auth ? { authorization: `Bearer ${auth}` } : {}), ...extra },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, data: text ? JSON.parse(text) : null };
  }
  async function join(nick: string, hoy = "2026-12-14") {
    const r = await call("POST", "/api/jugadores", { nick, country: "ve", tz: -240, hoy });
    assert.equal(r.status, 201);
    return { auth: `${r.data.id}.${r.data.token}`, code: r.data.snapshot.me.friendCode as string };
  }
  return {
    base,
    call,
    join,
    sent,
    app,
    store,
    close: () => new Promise<void>((r) => server.close(() => r())),
  };
}

test("los apodos salen de dos listas cerradas: no se puede escribir un nombre", () => {
  for (const nick of nicknameOptions()) assert.ok(isNickname(nick), nick);
  assert.equal(new Set(nicknameOptions()).size, 3);
  assert.ok(!isNickname("Ana Pérez"));
  assert.ok(!isNickname("Colibrí Constante <b>"));
  assert.ok(!isNickname(42));
  // Los rasgos no cambian con el género: nunca «Tortuga Ahorrador».
  for (const t of traits) assert.ok(!/(o|or|a)$/.test(t), t);
});

test("racha propia y racha con un amigo", () => {
  assert.equal(streakFrom(["2026-12-13", "2026-12-14"], "2026-12-15"), 2, "hoy todavía no juega: sigue viva");
  assert.equal(streakFrom(["2026-12-13", "2026-12-14", "2026-12-15"], "2026-12-15"), 3);
  assert.equal(streakFrom(["2026-12-12"], "2026-12-15"), 0);
  const a = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"];
  const b = ["2026-12-11", "2026-12-12", "2026-12-14", "2026-12-13"];
  assert.equal(friendStreak(a, b, "2026-12-01", "2026-12-15"), 4);
  assert.equal(friendStreak(a, b, "2026-12-13", "2026-12-15"), 2, "solo cuenta desde que son amigos");
  assert.equal(normalizeFriendCode(" amigo-k7m2 q9xb "), "AMIGO-K7M2Q9XB");
  assert.equal(normalizeFriendCode("k7m2-q9xb"), "AMIGO-K7M2Q9XB");
  assert.equal(normalizeFriendCode("AMIGO-K7M2Q9XO"), null, "sin O ni 0");
  assert.equal(normalizeFriendCode("AMIGO-K7M2Q"), null, "son 8 letras o números");
});

test("en la liga sube 1 de cada 3 (hasta 3) y bajan los 3 últimos solo en grupos de 10 o más", () => {
  assert.deepEqual([1, 2, 3, 5, 6, 9, 15].map(promoteSlots), [0, 0, 1, 1, 2, 3, 3]);
  assert.equal(leagueMove(1, 1, 0), "stay", "solo en el grupo no se sube");
  assert.equal(leagueMove(1, 4, 0), "up");
  assert.equal(leagueMove(2, 4, 0), "stay");
  assert.equal(leagueMove(4, 4, 1), "stay", "grupo chico: nadie baja");
  assert.equal(leagueMove(10, 10, 1), "down");
  assert.equal(leagueMove(10, 10, 0), "stay", "desde Bronce no se baja");
  assert.equal(leagueMove(1, 12, 5), "stay", "Diamante es la más alta");
  assert.equal(nextTier(0, "up"), 1);
  assert.equal(nextTier(0, "down"), 0);
});

test("crear perfil, sumar XP de la semana y entrar a la liga", async () => {
  const s = await start();
  try {
    const bad = await s.call("POST", "/api/jugadores", { nick: "María Gómez", hoy: "2026-12-14" });
    assert.equal(bad.status, 400);
    const ana = await s.join("Colibrí Constante");
    const me = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth);
    assert.equal(me.status, 200);
    assert.equal(me.data.league, null, "sin XP esta semana no está en la liga");
    assert.match(me.data.me.friendCode, /^AMIGO-[A-Z2-9]{8}$/);
    assert.equal(JSON.stringify(me.data).includes("token"), false);
    const act = await s.call(
      "POST",
      "/api/actividad",
      {
        hoy: "2026-12-15",
        streak: 3,
        days: [
          { day: "2026-12-13", xp: 20 },
          { day: "2026-12-14", xp: 30 },
          { day: "2026-12-15", xp: 9999 },
          { day: "2026-12-20", xp: 50 },
          { day: "2025-01-01", xp: 50 },
          { day: "nada", xp: 5 },
        ],
      },
      ana.auth,
    );
    assert.equal(act.status, 200);
    assert.equal(act.data.me.weekXp, 30 + 400, "el domingo anterior no cuenta, el día futuro tampoco y el tope es 400");
    assert.equal(act.data.league.name, "Bronce");
    assert.equal(act.data.league.members.length, 1);
    assert.equal(act.data.daysLeft, 5);
  } finally {
    await s.close();
  }
});

test("sin sesión válida no se ve nada; el cuerpo tiene tope", async () => {
  const s = await start();
  try {
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14")).status, 401);
    const ana = await s.join("Colibrí Constante");
    const [id] = ana.auth.split(".");
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, `${id}.${"x".repeat(32)}`)).status, 401);
    const big = await s.call("PATCH", "/api/yo", { hoy: "2026-12-14", junk: "x".repeat(20000) }, ana.auth);
    assert.equal(big.status, 413);
    assert.equal((await s.call("GET", "/api/comunidad", undefined, ana.auth)).status, 400, "falta la fecha");
  } finally {
    await s.close();
  }
});

test("la fecha del teléfono solo puede ir un día adelante o atrás del servidor", async () => {
  const s = await start({ anyDay: false, now: () => new Date("2026-12-15T12:00:00Z") });
  try {
    const ok = await s.call("POST", "/api/jugadores", { nick: "Búho Amable", hoy: "2026-12-16" });
    assert.equal(ok.status, 201);
    const far = await s.call("POST", "/api/jugadores", { nick: "Búho Amable", hoy: "2027-01-10" });
    assert.equal(far.status, 400);
  } finally {
    await s.close();
  }
});

/** Ana pide amistad con el código de Leo y Leo acepta. */
async function befriend(s: Awaited<ReturnType<typeof start>>, a: { auth: string; code: string }, b: { auth: string; code: string }, hoy: string) {
  const sent = await s.call("POST", "/api/amigos", { hoy, code: b.code }, a.auth);
  assert.equal(sent.data.status, "sent");
  const ok = await s.call("POST", "/api/amigos/aceptar", { hoy, code: a.code }, b.auth);
  assert.equal(ok.status, 200);
}

test("amistad por solicitud: nada se ve hasta aceptar; racha juntos, ánimo y quitar", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante", "2026-12-12");
    const leo = await s.join("Jaguar Valiente", "2026-12-12");
    assert.match(ana.code, /^AMIGO-[A-Z2-9]{8}$/);
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: ana.code }, ana.auth)).status, 400);
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: "AMIGO-ZZZZZZZZ" }, ana.auth)).status, 404);
    const sent = await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: leo.code.toLowerCase() }, ana.auth);
    assert.equal(sent.status, 200);
    assert.equal(sent.data.status, "sent");
    assert.equal(sent.data.snapshot.friends.length, 0, "sin aceptar no hay amistad");
    assert.deepEqual(sent.data.snapshot.pending, [leo.code], "Ana ve el código pendiente, no el apodo de Leo");
    // Antes de aceptar, Ana no puede animar a Leo.
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-12", code: leo.code }, ana.auth)).status, 404);
    const leoSees = await s.call("GET", "/api/comunidad?hoy=2026-12-12", undefined, leo.auth);
    assert.deepEqual(leoSees.data.requests, [{ code: ana.code, nick: "Colibrí Constante", country: "ve" }]);
    assert.equal((await s.call("POST", "/api/amigos/aceptar", { hoy: "2026-12-12", code: ana.code }, leo.auth)).status, 200);

    const days = ["2026-12-12", "2026-12-13", "2026-12-14"].map((day) => ({ day, xp: 10 }));
    await s.call("POST", "/api/actividad", { hoy: "2026-12-14", days, streak: 3 }, ana.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-15", days: [...days, { day: "2026-12-15", xp: 5 }], streak: 4 }, leo.auth);
    const view = await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, ana.auth);
    const leoRow = view.data.friends[0];
    assert.equal(leoRow.nick, "Jaguar Valiente");
    assert.equal(leoRow.streak, 4);
    assert.equal(leoRow.today, true);
    assert.equal(leoRow.together, 3, "Ana no jugó hoy todavía: la racha juntos sigue viva");
    assert.equal("notifications" in leoRow, false, "no se cuenta si el amigo tiene avisos");
    assert.equal(view.data.requests.length + view.data.pending.length, 0);
    // Leo ya jugó hoy: no hace falta animarle. Ana todavía no: Leo puede animarla una vez.
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-15", code: leo.code }, ana.auth)).status, 409);
    const cheer = await s.call("POST", "/api/animar", { hoy: "2026-12-15", code: ana.code }, leo.auth);
    assert.equal(cheer.status, 200);
    assert.equal(cheer.data.friends[0].cheered, true);
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-15", code: ana.code }, leo.auth)).status, 429);
    const anaView = await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, ana.auth);
    assert.deepEqual(anaView.data.cheers, ["Jaguar Valiente"]);
    // Con avisos activados, el ánimo llega como notificación.
    assert.equal((await s.call("PUT", "/api/avisos", { hoy: "2026-12-16", subscription: sub(1), reminder: "19:00", tz: -240 }, ana.auth)).status, 200);
    await s.call("POST", "/api/animar", { hoy: "2026-12-16", code: ana.code }, leo.auth);
    assert.match(s.sent[0].notice.body, /Jaguar Valiente te anima/);
    // Quitar amigo: desaparece para los dos.
    assert.equal((await s.call("DELETE", `/api/amigos/${leo.code}`, undefined, ana.auth)).status, 204);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-16", undefined, leo.auth)).data.friends.length, 0);
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-17", code: ana.code }, leo.auth)).status, 404);
  } finally {
    await s.close();
  }
});

test("si los dos se piden amistad, quedan conectados; bloquear impide nuevas solicitudes", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    const eva = await s.join("Tucán Alegre");
    await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: leo.code }, ana.auth);
    const back = await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: ana.code }, leo.auth);
    assert.equal(back.data.status, "friends");
    assert.equal(back.data.snapshot.friends[0].nick, "Colibrí Constante");
    // Eva pide amistad; Ana la bloquea. Las nuevas solicitudes de Eva no le llegan.
    await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: ana.code }, eva.auth);
    assert.equal((await s.call("POST", "/api/amigos/bloquear", { hoy: "2026-12-14", code: eva.code }, ana.auth)).data.requests.length, 0);
    const again = await s.call("POST", "/api/amigos", { hoy: "2026-12-15", code: ana.code }, eva.auth);
    assert.equal(again.data.status, "sent", "Eva no se entera del bloqueo");
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, ana.auth)).data.requests.length, 0);
    // Cambiar el código: el anterior deja de servir.
    const rotated = await s.call("POST", "/api/yo/codigo", { hoy: "2026-12-15" }, ana.auth);
    assert.notEqual(rotated.data.me.friendCode, ana.code);
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-15", code: ana.code }, eva.auth)).status, 404);
  } finally {
    await s.close();
  }
});

test("probar códigos al azar se corta a los 10 fallos del día", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    let status = 0;
    for (let i = 0; i < 10; i++)
      status = (await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: `AMIGO-ZZZZZZ${"ABCDEFGHJK"[i]}Z` }, ana.auth)).status;
    assert.equal(status, 404);
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: leo.code }, ana.auth)).status, 429, "ni siquiera un código real");
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-15", code: leo.code }, ana.auth)).status, 200, "al día siguiente sí");
  } finally {
    await s.close();
  }
});

test("al cambiar de semana, el primero sube de liga y el resultado queda congelado", async () => {
  const s = await start();
  try {
    const players = [];
    const nicks = ["Colibrí Constante", "Jaguar Valiente", "Delfín Audaz", "Cóndor Prudente", "Tortuga Paciente"];
    for (const [i, nick] of nicks.entries()) {
      const p = await s.join(nick);
      await s.call("POST", "/api/actividad", { hoy: "2026-12-16", days: [{ day: "2026-12-16", xp: 100 - i * 10 }] }, p.auth);
      players.push(p);
    }
    const week = await s.call("GET", "/api/comunidad?hoy=2026-12-16", undefined, players[3].auth);
    assert.deepEqual(
      week.data.league.members.map((m: { nick: string }) => m.nick),
      nicks,
    );
    assert.equal(week.data.league.members[3].me, true);
    assert.equal(week.data.league.promote, 1, "con 5 personas sube 1");
    assert.equal(week.data.league.demote, 0, "con menos de 10 nadie baja");
    // Semana siguiente: el primero entra en Plata y el segundo sigue en Bronce.
    await s.call("POST", "/api/actividad", { hoy: "2026-12-21", days: [{ day: "2026-12-21", xp: 10 }] }, players[0].auth);
    const first = await s.call("GET", "/api/comunidad?hoy=2026-12-21", undefined, players[0].auth);
    assert.equal(first.data.league.name, "Plata");
    assert.deepEqual(
      { rank: first.data.lastWeek.rank, move: first.data.lastWeek.move, name: first.data.lastWeek.name },
      { rank: 1, move: "up", name: "Bronce" },
    );
    // El lunes llega tarde el domingo de la quinta persona: la semana ya cerró y no cambia.
    await s.call(
      "POST",
      "/api/actividad",
      { hoy: "2026-12-21", days: [{ day: "2026-12-20", xp: 400 }, { day: "2026-12-21", xp: 5 }] },
      players[4].auth,
    );
    const fifth = await s.call("GET", "/api/comunidad?hoy=2026-12-21", undefined, players[4].auth);
    assert.equal(fifth.data.lastWeek.rank, 5);
    assert.equal(fifth.data.league.name, "Bronce");
    const second = await s.call("POST", "/api/actividad", { hoy: "2026-12-21", days: [{ day: "2026-12-21", xp: 10 }] }, players[1].auth);
    assert.equal(second.data.league.name, "Bronce");
    assert.equal(second.data.league.members.length, 2, "Plata y Bronce son grupos distintos");
  } finally {
    await s.close();
  }
});

test("saltarse una semana no evita el resultado de la última que jugó", async () => {
  const s = await start();
  try {
    const ps = [];
    for (const nick of ["Colibrí Constante", "Jaguar Valiente", "Delfín Audaz"]) {
      const p = await s.join(nick);
      await s.call("POST", "/api/actividad", { hoy: "2026-12-16", days: [{ day: "2026-12-16", xp: nick.length }] }, p.auth);
      ps.push(p);
    }
    // El primero de la semana del 14 vuelve dos semanas después: igual sube.
    const top = (await s.call("GET", "/api/comunidad?hoy=2026-12-16", undefined, ps[0].auth)).data.league.members[0].nick;
    const winner = ps[["Colibrí Constante", "Jaguar Valiente", "Delfín Audaz"].indexOf(top)];
    const later = await s.call("POST", "/api/actividad", { hoy: "2026-12-30", days: [{ day: "2026-12-30", xp: 5 }] }, winner.auth);
    assert.equal(later.data.league.name, "Plata");
  } finally {
    await s.close();
  }
});

test("los grupos de liga tienen como máximo 15 personas", async () => {
  const s = await start({ rateLimit: 10000 });
  try {
    const options = nicknameOptions(Math.random, 20);
    let last;
    for (let i = 0; i < 16; i++) {
      const p = await s.join(options[i]);
      last = await s.call("POST", "/api/actividad", { hoy: "2026-12-16", days: [{ day: "2026-12-16", xp: 10 }] }, p.auth);
    }
    assert.equal(last!.data.league.members.length, 1, "el 16.º abre un grupo nuevo");
  } finally {
    await s.close();
  }
});

test("el aviso diario llega a la hora elegida, solo si ese día no jugó, una vez", async () => {
  let clock = new Date("2026-12-15T22:50:00Z"); // 18:50 en Caracas (UTC−4)
  const s = await start({ now: () => clock });
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    await s.call("PUT", "/api/avisos", { hoy: "2026-12-15", subscription: sub(1), reminder: "19:00", tz: -240 }, ana.auth);
    await s.call("PUT", "/api/avisos", { hoy: "2026-12-15", subscription: sub(2), reminder: "19:00", tz: -240 }, leo.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-14", streak: 2, days: [{ day: "2026-12-13", xp: 5 }, { day: "2026-12-14", xp: 5 }] }, ana.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-15", days: [{ day: "2026-12-15", xp: 5 }] }, leo.auth);
    assert.equal(await s.app.remind(), 0, "todavía no son las 19:00");
    clock = new Date("2026-12-15T23:05:00Z");
    assert.equal(await s.app.remind(), 1, "Leo ya jugó hoy: solo Ana");
    assert.equal(s.sent[0].notice.title, "🔥 Tu racha de 2 días te espera");
    assert.equal(await s.app.remind(), 0, "no se repite");
    clock = new Date("2026-12-17T03:30:00Z"); // 23:30 del 16: pasaron más de 3 horas
    assert.equal(await s.app.remind(), 0);
  } finally {
    await s.close();
  }
});

test("una suscripción vencida se borra; borrar el perfil elimina todo", async () => {
  const s = await start({ gone: true });
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    await befriend(s, ana, leo, "2026-12-14");
    assert.equal((await s.call("PUT", "/api/avisos", { hoy: "2026-12-14", subscription: { endpoint: "http://x" }, reminder: "19:00" }, leo.auth)).status, 400);
    await s.call("PUT", "/api/avisos", { hoy: "2026-12-14", subscription: sub(2), reminder: "19:00" }, leo.auth);
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-14", code: leo.code }, ana.auth)).status, 200);
    const leoView = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, leo.auth);
    assert.equal(leoView.data.me.notifications, false, "la suscripción vencida se borró");
    assert.equal(leoView.data.me.reminder, null);
    const gone = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, "x".repeat(12) + "." + "y".repeat(32));
    assert.equal(gone.data.code, "sesion_invalida");
    assert.equal((await s.call("DELETE", "/api/yo", undefined, ana.auth)).status, 204);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth)).status, 401);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, leo.auth)).data.friends.length, 0);
  } finally {
    await s.close();
  }
});

test("la cuota por perfil rechaza la petición 26 y se renueva al cambiar de minuto", async () => {
  let at = new Date("2026-12-14T12:00:59.999Z");
  const s = await start({ rateLimit: 25, now: () => at });
  try {
    const ana = await s.join("Colibrí Constante");
    const read = () => s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth);
    for (let i = 0; i < 25; i++) assert.equal((await read()).status, 200);
    assert.equal((await read()).status, 429);
    at = new Date("2026-12-14T12:01:00.000Z");
    assert.equal((await read()).status, 200);
  } finally {
    await s.close();
  }
});

test("una dirección mal formada no tumba el servidor", async () => {
  const s = await start();
  try {
    const port = Number(new URL(s.base).port);
    const answer = await new Promise<string>((resolve) => {
      const socket = connect(port, "127.0.0.1", () => socket.write("GET //[ HTTP/1.1\r\nHost: x\r\n\r\n"));
      let data = "";
      socket.on("data", (d) => (data += d));
      socket.on("end", () => resolve(data));
      socket.on("error", () => resolve(data));
      setTimeout(() => {
        socket.destroy();
        resolve(data);
      }, 1000);
    });
    assert.match(answer, /^HTTP\/1\.1 400/);
    assert.equal((await s.call("GET", "/api/salud")).status, 200, "sigue respondiendo");
  } finally {
    await s.close();
  }
});

test("un aula detrás de la misma dirección puede crear sus perfiles; el límite es por perfil", async () => {
  const s = await start({ rateLimit: 20 });
  try {
    const nicks = nicknameOptions(Math.random, 30);
    const made = [];
    for (const nick of nicks) made.push(await s.join(nick));
    assert.equal(made.length, 30);
  } finally {
    await s.close();
  }
});

test("la liga recibe la XP ganada cada día, no la cantidad de actividades", async () => {
  const { newGame, record } = await import("../src/game/engine.ts");
  const { activityDays } = await import("../src/game/communityApi.ts");
  let state = newGame();
  state = record(state, "daily", "2026-12-14", { correct: 5, perfect: true }).state;
  state = record(state, "practice", "2026-12-14", { correct: 0 }).state;
  state = record(state, "lesson", "2026-12-15").state;
  const days = activityDays(state, "2026-12-15");
  assert.equal(state.perDay["2026-12-14"], 2, "dos actividades");
  assert.deepEqual(days, [
    { day: "2026-12-14", xp: state.xp - 10 },
    { day: "2026-12-15", xp: 10 },
  ]);
  assert.ok(days[0].xp > 2, "un reto perfecto vale más que 2 «actividades»");
});

test("la tarea programada manda los avisos y guarda una copia por día, solo con la clave", async () => {
  const { mkdtempSync, readdirSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  const dir = mkdtempSync(joinPath(tmpdir(), "rubicon-copias-"));
  const store = openStore(joinPath(dir, "comunidad.db"));
  const app = createApp({
    store,
    send: async () => "ok",
    now: () => new Date("2026-12-14T12:00:00Z"),
    jobToken: "clave-de-tareas",
    backupDir: joinPath(dir, "copias"),
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    const sin = await fetch(base + "/api/tareas", { method: "POST" });
    assert.equal(sin.status, 404);
    const mala = await fetch(base + "/api/tareas", { method: "POST", headers: { "ample-job-token": "otra" } });
    assert.equal(mala.status, 404);
    const ok = await fetch(base + "/api/tareas", { method: "POST", headers: { "ample-job-token": "clave-de-tareas" } });
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { sent: 0, backup: "comunidad-2026-12-14.db" });
    const otra = await fetch(base + "/api/tareas", { method: "POST", headers: { "x-tarea-token": "clave-de-tareas" } });
    assert.deepEqual(await otra.json(), { sent: 0, backup: null });
    assert.deepEqual(readdirSync(joinPath(dir, "copias")), ["comunidad-2026-12-14.db"]);
    const copia = openStore(joinPath(dir, "copias", "comunidad-2026-12-14.db"));
    copia.close();
  } finally {
    server.close();
    store.close();
  }
});

test("la semana cierra a la misma hora para todos: el domingo de Caracas cuenta aunque en Madrid ya sea lunes", async () => {
  let clock = new Date("2026-12-13T20:00:00Z"); // domingo 16:00 en Caracas, 21:00 en Madrid
  const s = await start({ anyDay: false, now: () => clock });
  try {
    const caracas = await s.join("Colibrí Constante", "2026-12-13");
    const madrid = await s.join("Jaguar Valiente", "2026-12-13");
    await s.call("POST", "/api/actividad", { hoy: "2026-12-13", days: [{ day: "2026-12-13", xp: 20 }] }, caracas.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-13", days: [{ day: "2026-12-13", xp: 30 }] }, madrid.auth);
    // 01:00 UTC: en Madrid ya es lunes y juega; en Caracas todavía es domingo.
    clock = new Date("2026-12-14T01:00:00Z");
    const early = await s.call("POST", "/api/actividad", { hoy: "2026-12-14", days: [{ day: "2026-12-14", xp: 10 }] }, madrid.auth);
    assert.equal(early.data.lastWeek, null, "la semana pasada todavía no cerró para todos");
    assert.equal(early.data.league, null, "el grupo nuevo espera al cierre");
    // Caracas sigue jugando su domingo y pasa al primer puesto.
    const sunday = await s.call("POST", "/api/actividad", { hoy: "2026-12-13", days: [{ day: "2026-12-13", xp: 60 }] }, caracas.auth);
    assert.deepEqual(
      sunday.data.league.members.map((m: { nick: string; xp: number }) => [m.nick, m.xp]),
      [["Colibrí Constante", 60], ["Jaguar Valiente", 30]],
    );
    // Lunes 06:30 UTC: la semana ya cerró y cuenta el domingo completo de Caracas.
    clock = new Date("2026-12-14T06:30:00Z");
    const after = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, madrid.auth);
    assert.equal(after.data.lastWeek.rank, 2);
    assert.ok(after.data.league, "con XP del lunes ya entra en su grupo nuevo");
    const first = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, caracas.auth);
    assert.equal(first.data.lastWeek.rank, 1);
  } finally {
    await s.close();
  }
});

test("los archivos de texto viajan comprimidos y las rutas de la app caen en index.html", async () => {
  const { mkdtempSync, writeFileSync, mkdirSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { brotliDecompressSync, gunzipSync } = await import("node:zlib");
  const dir = mkdtempSync(join(tmpdir(), "rubicon-static-"));
  mkdirSync(join(dir, "assets"));
  const js = "console.log('rubicon');\n".repeat(400);
  writeFileSync(join(dir, "assets", "app-abc.js"), js);
  writeFileSync(join(dir, "index.html"), "<!doctype html><title>Rubicon</title>" + " ".repeat(2000));
  const app = createApp({ store: openStore(":memory:"), send: async () => "ok", staticDir: dir, vapidPublic: null });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const { request } = await import("node:http");
  const get = (path: string, encoding?: string) =>
    new Promise<{ headers: Record<string, unknown>; body: Buffer }>((resolve, reject) => {
      request(base + path, { headers: encoding ? { "accept-encoding": encoding } : {} }, (res) => {
        const parts: Buffer[] = [];
        res.on("data", (c) => parts.push(c));
        res.on("end", () => resolve({ headers: res.headers, body: Buffer.concat(parts) }));
      })
        .on("error", reject)
        .end();
    });
  try {
    const br = await get("/assets/app-abc.js", "gzip, deflate, br");
    assert.equal(br.headers["content-encoding"], "br");
    assert.equal(br.headers["vary"], "Accept-Encoding");
    assert.ok(br.body.length < js.length / 5);
    assert.equal(brotliDecompressSync(br.body).toString(), js);
    assert.match(String(br.headers["cache-control"]), /immutable/);

    const gz = await get("/assets/app-abc.js", "gzip");
    assert.equal(gz.headers["content-encoding"], "gzip");
    assert.equal(gunzipSync(gz.body).toString(), js);

    const plain = await get("/assets/app-abc.js");
    assert.equal(plain.headers["content-encoding"], undefined);
    assert.equal(plain.body.toString(), js);

    const route = await get("/aprende", "br");
    assert.equal(route.headers["content-encoding"], "br");
    assert.match(String(route.headers["content-security-policy"]), /script-src 'self'/);
    assert.match(brotliDecompressSync(route.body).toString(), /<title>Rubicon/);
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
});

test("los avisos solo van a servicios de los navegadores, nunca a direcciones internas", async () => {
  const { isPushEndpoint } = await import("../server/app.ts");
  assert.ok(isPushEndpoint("https://fcm.googleapis.com/fcm/send/abc"));
  assert.ok(isPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc"));
  assert.ok(isPushEndpoint("https://web.push.apple.com/QGx"));
  assert.ok(isPushEndpoint("https://wns2-bl2p.notify.windows.com/w/?token=1"));
  for (const bad of [
    "https://127.0.0.1:5038/interno",
    "https://localhost/x",
    "https://fcm.googleapis.com:8443/x",
    "https://usuario:clave@fcm.googleapis.com/x",
    "https://fcm.googleapis.com.ataque.example/x",
    "https://evilpush.apple.com.example/x",
    "http://fcm.googleapis.com/x",
  ])
    assert.equal(isPushEndpoint(bad), false, bad);
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante");
    const r = await s.call(
      "PUT",
      "/api/avisos",
      { hoy: "2026-12-15", subscription: { ...sub(1), endpoint: "https://127.0.0.1:5038/interno?admin=1" }, reminder: "19:00", tz: -240 },
      ana.auth,
    );
    assert.equal(r.status, 400);
  } finally {
    await s.close();
  }
});

test("un servicio de avisos colgado no frena los demás avisos ni la limpieza", async () => {
  let clock = new Date("2026-12-15T23:05:00Z"); // 19:05 en Caracas
  const s = await start({ now: () => clock });
  try {
    const malo = await s.join("Colibrí Constante");
    await s.call(
      "PUT",
      "/api/avisos",
      { hoy: "2026-12-15", subscription: { ...sub(9), endpoint: "https://fcm.googleapis.com/fcm/send/colgado" }, reminder: "19:00", tz: -240 },
      malo.auth,
    );
    for (let i = 1; i <= 3; i++) {
      const p = await s.join(nicknameOptions(Math.random, 10)[i]);
      await s.call("PUT", "/api/avisos", { hoy: "2026-12-15", subscription: sub(i), reminder: "19:00", tz: -240 }, p.auth);
    }
    assert.equal(await s.app.remind(), 3);
    // El colgado se reintenta en la próxima vuelta, que tampoco queda bloqueada.
    clock = new Date("2026-12-15T23:10:00Z");
    assert.equal(await s.app.remind(), 0);
  } finally {
    await s.close();
  }
});

test("el aviso de las 23:00 sigue valiendo pasada la medianoche", async () => {
  let clock = new Date("2026-12-16T03:30:00Z"); // 23:30 del 15 en Caracas
  const s = await start({ now: () => clock });
  try {
    const ana = await s.join("Colibrí Constante");
    await s.call("PUT", "/api/avisos", { hoy: "2026-12-15", subscription: sub(1), reminder: "23:00", tz: -240 }, ana.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-15", days: [{ day: "2026-12-15", xp: 5 }] }, ana.auth);
    clock = new Date("2026-12-16T04:30:00Z"); // 00:30 del 16: el aviso era del 15 y ya jugó
    assert.equal(await s.app.remind(), 0);
    clock = new Date("2026-12-17T04:30:00Z"); // 00:30 del 17: el 16 no jugó
    assert.equal(await s.app.remind(), 1);
  } finally {
    await s.close();
  }
});

test("detrás del proxy cuenta la dirección que agrega el proxy, no la que escribe el cliente", async () => {
  const s = await start({ trustProxy: true, signupLimit: 3 });
  try {
    const statuses: number[] = [];
    const nicks = nicknameOptions(Math.random, 5);
    for (let i = 0; i < 5; i++) {
      const r = await s.call(
        "POST",
        "/api/jugadores",
        { nick: nicks[i], country: "ve", tz: -240, hoy: "2026-12-14" },
        undefined,
        { "x-forwarded-for": `10.0.0.${i}, 7.7.7.7`, "fly-client-ip": `10.9.9.${i}` },
      );
      statuses.push(r.status);
    }
    assert.deepEqual(statuses, [201, 201, 201, 429, 429]);
  } finally {
    await s.close();
  }
});

test("animar, aceptar y bloquear no sirven para saber si un código existe", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    const ajeno = { status: 404, error: "No encontramos a esa persona entre tus amigos o solicitudes." };
    for (const path of ["/api/animar", "/api/amigos/aceptar", "/api/amigos/bloquear"]) {
      const existe = await s.call("POST", path, { hoy: "2026-12-14", code: leo.code }, ana.auth);
      const inventado = await s.call("POST", path, { hoy: "2026-12-14", code: "AMIGO-ZZZZZZZZ" }, ana.auth);
      assert.deepEqual({ status: existe.status, error: existe.data.error }, ajeno, path);
      assert.deepEqual({ status: inventado.status, error: inventado.data.error }, ajeno, path);
    }
  } finally {
    await s.close();
  }
});

test("cambiar el código corta las solicitudes pendientes y la bandeja tiene tope", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante");
    const leo = await s.join("Jaguar Valiente");
    await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: ana.code }, leo.auth);
    await s.call("POST", "/api/yo/codigo", { hoy: "2026-12-14" }, ana.auth);
    const vista = await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, leo.auth);
    assert.deepEqual(vista.data.pending, []);
    const nueva = (await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth)).data;
    assert.equal(nueva.requests.length, 0);
    const me = s.store.byCode(nueva.me.friendCode)!;
    for (let i = 0; i < 35; i++) {
      const p = s.store.createPlayer(`Perfil ${i}`, "ve", -240, "2026-12-14").player;
      s.store.request(p.id, me.id, "2026-12-14");
    }
    assert.ok(s.store.incomingCount(me.id) >= 30);
    const otro = await s.join(nicknameOptions(Math.random, 5).find((n) => n !== "Colibrí Constante" && n !== "Jaguar Valiente")!);
    await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: nueva.me.friendCode }, otro.auth);
    assert.equal(s.store.hasRequest(s.store.byCode(otro.code)!.id, me.id), false);
  } finally {
    await s.close();
  }
});

test("una semana cerrada no recibe a nadie nuevo y los grupos no pasan de 15", async () => {
  const store = openStore(":memory:");
  const week = "2026-12-07";
  const ids = Array.from({ length: 45 }, (_, i) => store.createPlayer(`P${i}`, "ve", -240, "2026-12-08").player.id);
  for (const id of ids) store.recordDays(id, [{ day: "2026-12-08", xp: 10 }]);
  for (const id of ids.slice(0, 30)) store.place(id, week, () => false);
  // Se vacía el primer grupo: el nombre siguiente no repite el del segundo.
  for (const id of ids.slice(0, 15)) store.remove(id);
  for (const id of ids.slice(30)) store.place(id, week, () => false);
  const sizes = store.db.prepare("select grp, count(*) as n from leagues where week = ? group by grp").all(week) as { n: number }[];
  assert.ok(sizes.every((g) => g.n <= 15), JSON.stringify(sizes));
  const tarde = store.createPlayer("Tarde", "ve", -240, "2026-12-13").player.id;
  store.recordDays(tarde, [{ day: "2026-12-13", xp: 400 }]);
  assert.equal(store.place(tarde, week, () => true), null);
  store.close();
});

// ---------- Auditoría de seguridad (dic 2026): pruebas regresivas ----------

test("una cabecera Authorization inventada no salta el límite por dirección", async () => {
  const s = await start({ rateLimit: 25, now: () => new Date("2026-12-14T12:00:00Z") });
  try {
    let status = 401;
    for (let i = 0; i < 40 && status !== 429; i++)
      status = (await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, `inventado${i}.${"x".repeat(30)}`)).status;
    assert.equal(status, 429);
  } finally {
    await s.close();
  }
});

test("detrás del proxy, una última dirección inventada no sirve de clave del límite", async () => {
  const s = await start({ trustProxy: true, signupLimit: 3 });
  try {
    const statuses: number[] = [];
    const nicks = nicknameOptions(Math.random, 5);
    for (let i = 0; i < 5; i++) {
      const r = await s.call(
        "POST",
        "/api/jugadores",
        { nick: nicks[i], country: "ve", tz: -240, hoy: "2026-12-14" },
        undefined,
        { "x-forwarded-for": `inventada-${i}` },
      );
      statuses.push(r.status);
    }
    assert.deepEqual(statuses, [201, 201, 201, 429, 429]);
  } finally {
    await s.close();
  }
});

test("la API solo acepta cuerpos declarados como JSON", async () => {
  const s = await start();
  try {
    const res = await fetch(s.base + "/api/jugadores", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify({ nick: nicknameOptions()[0], country: "ve", tz: -240, hoy: "2026-12-14" }),
    });
    assert.equal(res.status, 415);
  } finally {
    await s.close();
  }
});

test("las fechas que no existen no cuentan como días", async () => {
  const { isDay } = await import("../src/game/communityRules.ts");
  assert.ok(isDay("2026-02-28"));
  assert.ok(isDay("2028-02-29"));
  assert.ok(!isDay("2026-02-31"));
  assert.ok(!isDay("2026-02-29"));
  assert.ok(!isDay("2026-13-01"));
  assert.ok(!isDay("2026-12-14T00:00"));
});

test("todas las respuestas llevan las cabeceras de aislamiento", async () => {
  const s = await start();
  try {
    const res = await fetch(s.base + "/api/salud");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");
    assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
    assert.match(res.headers.get("permissions-policy") ?? "", /camera=\(\)/);
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
  } finally {
    await s.close();
  }
});

test("la copia diaria funciona con una carpeta que tiene comillas en el nombre", async () => {
  const { mkdtempSync, readdirSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  const dir = mkdtempSync(joinPath(tmpdir(), "rubicon-o'copia-"));
  const store = openStore(joinPath(dir, "comunidad.db"));
  try {
    assert.equal(store.backup(joinPath(dir, "co'pias"), "2026-12-14"), "comunidad-2026-12-14.db");
    assert.deepEqual(readdirSync(joinPath(dir, "co'pias")), ["comunidad-2026-12-14.db"]);
  } finally {
    store.close();
  }
});

test("la dirección del proxy se lee aunque traiga puerto", async () => {
  const { plainIp } = await import("../server/app.ts");
  assert.equal(plainIp("1.2.3.4:5678"), "1.2.3.4");
  assert.equal(plainIp("[2001:db8::1]:443"), "2001:db8::1");
  assert.equal(plainIp("2001:db8::1"), "2001:db8::1");
  assert.equal(plainIp("::ffff:1.2.3.4"), "1.2.3.4");
  assert.equal(plainIp("inventada"), null);
  assert.equal(plainIp("1.2.3.4:puerto"), null);
  const s = await start({ trustProxy: true, signupLimit: 1 });
  try {
    const nicks = nicknameOptions(Math.random, 3);
    const statuses: number[] = [];
    for (let i = 0; i < 3; i++)
      statuses.push(
        (await s.call("POST", "/api/jugadores", { nick: nicks[i], country: "ve", tz: -240, hoy: "2026-12-14" }, undefined, {
          "x-forwarded-for": `10.0.0.${i}:4${i}000`,
        })).status,
      );
    // Tres personas distintas detrás del mismo proxy: cada una con su propio cupo.
    assert.deepEqual(statuses, [201, 201, 201]);
  } finally {
    await s.close();
  }
});

test("un cuerpo que no es JSON no gasta el cupo de altas", async () => {
  const s = await start({ signupLimit: 1 });
  try {
    for (let i = 0; i < 3; i++) {
      const res = await fetch(s.base + "/api/jugadores", { method: "POST", headers: { "content-type": "text/plain" }, body: "{}" });
      assert.equal(res.status, 415);
    }
    const r = await s.call("POST", "/api/jugadores", { nick: nicknameOptions()[0], country: "ve", tz: -240, hoy: "2026-12-14" });
    assert.equal(r.status, 201);
  } finally {
    await s.close();
  }
});

test("colocar dos veces en la liga a la misma persona no falla y devuelve lo guardado", () => {
  const store = openStore(":memory:");
  try {
    const { player } = store.createPlayer(nicknameOptions()[0], "ve", -240, "2026-12-14");
    const first = store.place(player.id, "2026-12-14");
    // Simula otro proceso que ya lo colocó: insertar de nuevo no choca con la clave.
    store.db.prepare("insert or ignore into leagues (week, player, tier, grp) values (?, ?, ?, ?)").run("2026-12-14", player.id, 0, "0-9");
    assert.deepEqual(store.place(player.id, "2026-12-14"), first);
  } finally {
    store.close();
  }
});

test("la base y sus copias quedan solo para el dueño del proceso", async () => {
  const { mkdtempSync, statSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join: joinPath } = await import("node:path");
  const dir = mkdtempSync(joinPath(tmpdir(), "rubicon-permisos-"));
  const store = openStore(joinPath(dir, "comunidad.db"));
  try {
    assert.equal(statSync(joinPath(dir, "comunidad.db")).mode & 0o777, 0o600);
    store.backup(joinPath(dir, "copias"), "2026-12-14");
    assert.equal(statSync(joinPath(dir, "copias", "comunidad-2026-12-14.db")).mode & 0o777, 0o600);
  } finally {
    store.close();
  }
});
