/**
 * Datos de la comunidad en SQLite (node:sqlite, sin dependencias). Se guarda lo mínimo:
 * apodo de dos listas cerradas, país, días con actividad y su XP, amigos, liga de la
 * semana y, si la persona los activa, la suscripción a avisos y la hora del aviso.
 * No hay nombres, correos, teléfonos ni respuestas.
 */
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { addDays, weekOf } from "../src/game/engine.ts";
import {
  friendAlphabet,
  groupSize,
  leagueMove,
  nextTier,
  weekDays,
} from "../src/game/communityRules.ts";
import type { Move } from "../src/game/communityRules.ts";

export interface Player {
  id: string;
  nick: string;
  country: string;
  friend_code: string;
  tz: number;
  reminder: string | null;
  streak: number;
  streak_day: string | null;
  endpoint: string | null;
  p256dh: string | null;
  auth: string | null;
  created: string;
}

export interface PushTarget {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

const schema = `
create table if not exists players (
  id text primary key,
  token_hash text not null,
  nick text not null,
  country text not null,
  friend_code text not null unique,
  tz integer not null default 0,
  reminder text,
  streak integer not null default 0,
  streak_day text,
  endpoint text,
  p256dh text,
  auth text,
  created text not null
);
create table if not exists days (
  player text not null references players(id) on delete cascade,
  day text not null,
  xp integer not null,
  primary key (player, day)
);
create table if not exists friends (
  a text not null references players(id) on delete cascade,
  b text not null references players(id) on delete cascade,
  since text not null,
  primary key (a, b)
);
create table if not exists leagues (
  week text not null,
  player text not null references players(id) on delete cascade,
  tier integer not null,
  grp text not null,
  primary key (week, player)
);
create index if not exists leagues_group on leagues (week, grp);
create table if not exists cheers (
  sender text not null references players(id) on delete cascade,
  receiver text not null references players(id) on delete cascade,
  day text not null,
  primary key (sender, receiver, day)
);
create table if not exists sent (
  player text not null references players(id) on delete cascade,
  day text not null,
  kind text not null,
  primary key (player, day, kind)
);
`;

function hash(token: string) {
  return createHash("sha256").update(token).digest();
}

function randomCode(length: number) {
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => friendAlphabet[b % friendAlphabet.length]).join("");
}

export function openStore(path: string) {
  const db = new DatabaseSync(path);
  db.exec("pragma foreign_keys = on; pragma journal_mode = wal;");
  db.exec(schema);

  const q = {
    player: db.prepare("select * from players where id = ?"),
    byCode: db.prepare("select * from players where friend_code = ?"),
    tokenHash: db.prepare("select token_hash from players where id = ?"),
    insertPlayer: db.prepare(
      "insert into players (id, token_hash, nick, country, friend_code, tz, created) values (?, ?, ?, ?, ?, ?, ?)",
    ),
    days: db.prepare("select day, xp from days where player = ? order by day"),
    upsertDay: db.prepare(
      "insert into days (player, day, xp) values (?, ?, ?) on conflict (player, day) do update set xp = max(xp, excluded.xp)",
    ),
    hasDay: db.prepare("select 1 from days where player = ? and day = ?"),
    weekXp: db.prepare("select coalesce(sum(xp), 0) as xp from days where player = ? and day >= ? and day <= ?"),
    league: db.prepare("select tier, grp from leagues where week = ? and player = ?"),
    lastLeague: db.prepare("select week, tier, grp from leagues where player = ? and week < ? order by week desc limit 1"),
    openGroup: db.prepare(
      "select grp, count(*) as n from leagues where week = ? and tier = ? group by grp having n < ? order by grp limit 1",
    ),
    groupCount: db.prepare("select count(distinct grp) as n from leagues where week = ? and tier = ?"),
    insertLeague: db.prepare("insert into leagues (week, player, tier, grp) values (?, ?, ?, ?)"),
    groupMembers: db.prepare(
      "select l.rowid as joined, p.id, p.nick, p.country from leagues l join players p on p.id = l.player where l.week = ? and l.grp = ?",
    ),
    friends: db.prepare(
      "select p.*, f.since from friends f join players p on p.id = f.b where f.a = ? order by f.since, p.nick",
    ),
    friendCount: db.prepare("select count(*) as n from friends where a = ?"),
    addFriend: db.prepare("insert or ignore into friends (a, b, since) values (?, ?, ?)"),
    removeFriend: db.prepare("delete from friends where (a = ? and b = ?) or (a = ? and b = ?)"),
    isFriend: db.prepare("select 1 from friends where a = ? and b = ?"),
    cheer: db.prepare("insert or ignore into cheers (sender, receiver, day) values (?, ?, ?)"),
    cheered: db.prepare("select 1 from cheers where sender = ? and receiver = ? and day = ?"),
    cheersFor: db.prepare(
      "select p.nick from cheers c join players p on p.id = c.sender where c.receiver = ? and c.day = ? order by p.nick",
    ),
    markSent: db.prepare("insert or ignore into sent (player, day, kind) values (?, ?, ?)"),
    withReminders: db.prepare("select * from players where endpoint is not null and reminder is not null"),
    deletePlayer: db.prepare("delete from players where id = ?"),
    purgeDays: db.prepare("delete from days where day < ?"),
    purgeLeagues: db.prepare("delete from leagues where week < ?"),
    purgeCheers: db.prepare("delete from cheers where day < ?"),
    purgeSent: db.prepare("delete from sent where day < ?"),
  };

  function player(id: string) {
    return q.player.get(id) as Player | undefined;
  }

  /** Comprueba «id.token» sin filtrar por tiempo de respuesta si el token es casi correcto. */
  function authenticate(header: string | undefined) {
    const match = header?.match(/^Bearer ([A-Za-z0-9_-]{8,40})\.([A-Za-z0-9_-]{20,80})$/);
    if (!match) return null;
    const row = q.tokenHash.get(match[1]) as { token_hash: Uint8Array } | undefined;
    if (!row) return null;
    const expected = Buffer.from(row.token_hash);
    const given = hash(match[2]);
    return expected.length === given.length && timingSafeEqual(expected, given) ? player(match[1]) ?? null : null;
  }

  function createPlayer(nick: string, country: string, tz: number, day: string) {
    const id = randomBytes(9).toString("base64url");
    const token = randomBytes(24).toString("base64url");
    for (let attempt = 0; attempt < 10; attempt++) {
      const code = "AMIGO-" + randomCode(5);
      if (q.byCode.get(code)) continue;
      q.insertPlayer.run(id, hash(token), nick, country, code, tz, day);
      return { player: player(id)!, token };
    }
    throw new Error("No se pudo crear un código de amigo único");
  }

  function update(id: string, fields: Partial<Pick<Player, "nick" | "country" | "tz" | "reminder" | "streak" | "streak_day">>) {
    const keys = Object.keys(fields) as (keyof typeof fields)[];
    if (!keys.length) return;
    const sql = `update players set ${keys.map((k) => `${k} = ?`).join(", ")} where id = ?`;
    db.prepare(sql).run(...keys.map((k) => fields[k] ?? null), id);
  }

  function setPush(id: string, target: PushTarget | null) {
    db.prepare("update players set endpoint = ?, p256dh = ?, auth = ? where id = ?").run(
      target?.endpoint ?? null,
      target?.keys.p256dh ?? null,
      target?.keys.auth ?? null,
      id,
    );
  }

  function days(id: string) {
    return (q.days.all(id) as { day: string; xp: number }[]).map((r) => ({ day: r.day, xp: r.xp }));
  }

  function recordDays(id: string, list: { day: string; xp: number }[]) {
    db.exec("begin");
    try {
      for (const d of list) q.upsertDay.run(id, d.day, d.xp);
      db.exec("commit");
    } catch (error) {
      db.exec("rollback");
      throw error;
    }
  }

  function activeOn(id: string, day: string) {
    return Boolean(q.hasDay.get(id, day));
  }

  function weekXp(id: string, week: string) {
    const list = weekDays(week);
    return (q.weekXp.get(id, list[0], list[6]) as { xp: number }).xp;
  }

  function ranking(week: string, grp: string) {
    const members = q.groupMembers.all(week, grp) as { joined: number; id: string; nick: string; country: string }[];
    return members
      .map((m) => ({ ...m, xp: weekXp(m.id, week) }))
      .sort((a, b) => b.xp - a.xp || a.joined - b.joined)
      .map((m, i) => ({ ...m, rank: i + 1 }));
  }

  /** Resultado de una semana pasada para alguien: puesto, tamaño del grupo y si sube o baja. */
  function outcome(id: string, week: string): { week: string; tier: number; rank: number; size: number; move: Move } | null {
    const row = q.league.get(week, id) as { tier: number; grp: string } | undefined;
    if (!row) return null;
    const list = ranking(week, row.grp).filter((m) => m.xp > 0);
    const me = list.find((m) => m.id === id);
    if (!me) return { week, tier: row.tier, rank: 0, size: list.length, move: "stay" };
    return { week, tier: row.tier, rank: me.rank, size: list.length, move: leagueMove(me.rank, list.length, row.tier) };
  }

  /** Coloca a alguien en un grupo de la semana, en la liga que le toca por su semana anterior. */
  function place(id: string, week: string) {
    const current = q.league.get(week, id) as { tier: number; grp: string } | undefined;
    if (current) return current;
    let tier = 0;
    const last = q.lastLeague.get(id, week) as { week: string; tier: number } | undefined;
    if (last) {
      const result = last.week === addDays(week, -7) ? outcome(id, last.week) : null;
      tier = result ? nextTier(result.tier, result.move) : last.tier;
    }
    const open = q.openGroup.get(week, tier, groupSize) as { grp: string } | undefined;
    const grp = open?.grp ?? `${tier}-${(q.groupCount.get(week, tier) as { n: number }).n + 1}`;
    q.insertLeague.run(week, id, tier, grp);
    return { tier, grp };
  }

  function league(id: string, week: string) {
    return q.league.get(week, id) as { tier: number; grp: string } | undefined;
  }

  function friends(id: string) {
    return q.friends.all(id) as unknown as (Player & { since: string })[];
  }

  function befriend(a: string, b: string, day: string) {
    db.exec("begin");
    try {
      q.addFriend.run(a, b, day);
      q.addFriend.run(b, a, day);
      db.exec("commit");
    } catch (error) {
      db.exec("rollback");
      throw error;
    }
  }

  return {
    db,
    player,
    byCode: (code: string) => q.byCode.get(code) as Player | undefined,
    authenticate,
    createPlayer,
    update,
    setPush,
    days,
    recordDays,
    activeOn,
    weekXp,
    ranking,
    outcome,
    place,
    league,
    friends,
    friendCount: (id: string) => (q.friendCount.get(id) as { n: number }).n,
    isFriend: (a: string, b: string) => Boolean(q.isFriend.get(a, b)),
    befriend,
    unfriend: (a: string, b: string) => q.removeFriend.run(a, b, b, a),
    cheer: (from: string, to: string, day: string) => q.cheer.run(from, to, day).changes > 0,
    cheered: (from: string, to: string, day: string) => Boolean(q.cheered.get(from, to, day)),
    cheersFor: (id: string, day: string) => (q.cheersFor.all(id, day) as { nick: string }[]).map((r) => r.nick),
    markSent: (id: string, day: string, kind: string) => q.markSent.run(id, day, kind).changes > 0,
    withReminders: () => q.withReminders.all() as unknown as Player[],
    remove: (id: string) => q.deletePlayer.run(id),
    /** Borra lo viejo: días de hace más de 400 días, ligas de más de 8 semanas, ánimos y avisos de más de 7 días. */
    purge(day: string) {
      q.purgeDays.run(addDays(day, -400));
      q.purgeLeagues.run(weekOf(addDays(day, -56)));
      q.purgeCheers.run(addDays(day, -7));
      q.purgeSent.run(addDays(day, -7));
    },
    close: () => db.close(),
  };
}

export type Store = ReturnType<typeof openStore>;
