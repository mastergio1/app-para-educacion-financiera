import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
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
  streakFrom,
} from "../src/game/communityRules.ts";

const sub = (n: number) => ({
  endpoint: `https://push.example.org/envio/${n}`,
  keys: { p256dh: "B" + "a".repeat(86), auth: "c".repeat(22) },
});

async function start(opts: { now?: () => Date; anyDay?: boolean; rateLimit?: number; gone?: boolean } = {}) {
  const store = openStore(":memory:");
  const sent: { target: PushTarget; notice: Notice }[] = [];
  const app = createApp({
    store,
    send: async (target, notice) => {
      sent.push({ target, notice });
      return opts.gone ? "gone" : "ok";
    },
    anyDay: opts.anyDay ?? true,
    now: opts.now,
    rateLimit: opts.rateLimit,
    vapidPublic: "clave-publica",
  });
  const server = createServer((req, res) => void app.handle(req, res));
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  async function call(method: string, path: string, body?: unknown, auth?: string) {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json", ...(auth ? { authorization: `Bearer ${auth}` } : {}) },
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
});

test("racha propia y racha con un amigo", () => {
  assert.equal(streakFrom(["2026-12-13", "2026-12-14"], "2026-12-15"), 2, "hoy todavía no juega: sigue viva");
  assert.equal(streakFrom(["2026-12-13", "2026-12-14", "2026-12-15"], "2026-12-15"), 3);
  assert.equal(streakFrom(["2026-12-12"], "2026-12-15"), 0);
  const a = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"];
  const b = ["2026-12-11", "2026-12-12", "2026-12-14", "2026-12-13"];
  assert.equal(friendStreak(a, b, "2026-12-01", "2026-12-15"), 4);
  assert.equal(friendStreak(a, b, "2026-12-13", "2026-12-15"), 2, "solo cuenta desde que son amigos");
  assert.equal(normalizeFriendCode(" amigo-k7m2q "), "AMIGO-K7M2Q");
  assert.equal(normalizeFriendCode("k7m2q"), "AMIGO-K7M2Q");
  assert.equal(normalizeFriendCode("AMIGO-K7M2O"), null, "sin O ni 0");
});

test("en la liga suben los 3 primeros y bajan los 3 últimos solo en grupos de 10 o más", () => {
  assert.equal(leagueMove(1, 4, 0), "up");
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
    assert.match(me.data.me.friendCode, /^AMIGO-[A-Z2-9]{5}$/);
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
    const ok = await s.call("POST", "/api/jugadores", { nick: "Búho Sereno", hoy: "2026-12-16" });
    assert.equal(ok.status, 201);
    const far = await s.call("POST", "/api/jugadores", { nick: "Búho Sereno", hoy: "2027-01-10" });
    assert.equal(far.status, 400);
  } finally {
    await s.close();
  }
});

test("amigos: agregar por código, racha juntos, animar una vez al día y quitar", async () => {
  const s = await start();
  try {
    const ana = await s.join("Colibrí Constante", "2026-12-12");
    const leo = await s.join("Jaguar Valiente", "2026-12-12");
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: ana.code }, ana.auth)).status, 400);
    assert.equal((await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: "AMIGO-ZZZZZ" }, ana.auth)).status, 404);
    const add = await s.call("POST", "/api/amigos", { hoy: "2026-12-12", code: leo.code.toLowerCase() }, ana.auth);
    assert.equal(add.status, 200);
    assert.equal(add.data.friends[0].nick, "Jaguar Valiente");
    const days = ["2026-12-12", "2026-12-13", "2026-12-14"].map((day) => ({ day, xp: 10 }));
    await s.call("POST", "/api/actividad", { hoy: "2026-12-14", days, streak: 3 }, ana.auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-15", days: [...days, { day: "2026-12-15", xp: 5 }], streak: 4 }, leo.auth);
    const view = await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, ana.auth);
    const leoRow = view.data.friends[0];
    assert.equal(leoRow.streak, 4);
    assert.equal(leoRow.today, true);
    assert.equal(leoRow.together, 3, "Ana no jugó hoy todavía: la racha juntos sigue viva");
    // Leo ve a Ana también (la amistad es mutua).
    const leoView = await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, leo.auth);
    assert.equal(leoView.data.friends[0].nick, "Colibrí Constante");
    assert.equal(leoView.data.friends[0].today, false);
    // Animar: sin avisos activados no se envía, pero queda en la app de Ana.
    const cheer = await s.call("POST", "/api/animar", { hoy: "2026-12-15", code: ana.code }, leo.auth);
    assert.equal(cheer.status, 200);
    assert.equal(cheer.data.sent, false);
    assert.equal(cheer.data.snapshot.friends[0].cheered, true);
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-15", code: ana.code }, leo.auth)).status, 429);
    const anaView = await s.call("GET", "/api/comunidad?hoy=2026-12-15", undefined, ana.auth);
    assert.deepEqual(anaView.data.cheers, ["Jaguar Valiente"]);
    // Con avisos activados, el ánimo llega como notificación.
    assert.equal((await s.call("PUT", "/api/avisos", { hoy: "2026-12-16", subscription: sub(1), reminder: "19:00", tz: -240 }, ana.auth)).status, 200);
    const again = await s.call("POST", "/api/animar", { hoy: "2026-12-16", code: ana.code }, leo.auth);
    assert.equal(again.data.sent, true);
    assert.match(s.sent[0].notice.body, /Jaguar Valiente te anima/);
    // Quitar amigo: desaparece para los dos.
    assert.equal((await s.call("DELETE", `/api/amigos/${leo.code}`, undefined, ana.auth)).status, 204);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-16", undefined, leo.auth)).data.friends.length, 0);
    assert.equal((await s.call("POST", "/api/animar", { hoy: "2026-12-17", code: ana.code }, leo.auth)).status, 403);
  } finally {
    await s.close();
  }
});

test("al cambiar de semana, los primeros suben de liga y se ve el resultado anterior", async () => {
  const s = await start();
  try {
    const players = [];
    const nicks = ["Colibrí Constante", "Jaguar Valiente", "Delfín Curioso", "Cóndor Prudente", "Tortuga Paciente"];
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
    assert.equal(week.data.league.promote, 3);
    assert.equal(week.data.league.demote, 0, "con menos de 10 nadie baja");
    // Semana siguiente: el primero entra en Plata y el cuarto sigue en Bronce.
    await s.call("POST", "/api/actividad", { hoy: "2026-12-21", days: [{ day: "2026-12-21", xp: 10 }] }, players[0].auth);
    await s.call("POST", "/api/actividad", { hoy: "2026-12-21", days: [{ day: "2026-12-21", xp: 10 }] }, players[3].auth);
    const first = await s.call("GET", "/api/comunidad?hoy=2026-12-21", undefined, players[0].auth);
    assert.equal(first.data.league.name, "Plata");
    assert.deepEqual(
      { rank: first.data.lastWeek.rank, move: first.data.lastWeek.move, name: first.data.lastWeek.name },
      { rank: 1, move: "up", name: "Bronce" },
    );
    const fourth = await s.call("GET", "/api/comunidad?hoy=2026-12-21", undefined, players[3].auth);
    assert.equal(fourth.data.league.name, "Bronce");
    assert.equal(fourth.data.league.members.length, 1, "Plata y Bronce son grupos distintos");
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
    await s.call("POST", "/api/amigos", { hoy: "2026-12-14", code: leo.code }, ana.auth);
    assert.equal((await s.call("PUT", "/api/avisos", { hoy: "2026-12-14", subscription: { endpoint: "http://x" }, reminder: "19:00" }, leo.auth)).status, 400);
    await s.call("PUT", "/api/avisos", { hoy: "2026-12-14", subscription: sub(2), reminder: "19:00" }, leo.auth);
    const cheer = await s.call("POST", "/api/animar", { hoy: "2026-12-14", code: leo.code }, ana.auth);
    assert.equal(cheer.data.sent, false);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, leo.auth)).data.me.notifications, false);
    assert.equal((await s.call("DELETE", "/api/yo", undefined, ana.auth)).status, 204);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth)).status, 401);
    assert.equal((await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, leo.auth)).data.friends.length, 0);
  } finally {
    await s.close();
  }
});

test("demasiadas peticiones seguidas reciben 429", async () => {
  const s = await start({ rateLimit: 25 });
  try {
    const ana = await s.join("Colibrí Constante");
    let status = 200;
    for (let i = 0; i < 30 && status !== 429; i++)
      status = (await s.call("GET", "/api/comunidad?hoy=2026-12-14", undefined, ana.auth)).status;
    assert.equal(status, 429);
  } finally {
    await s.close();
  }
});
