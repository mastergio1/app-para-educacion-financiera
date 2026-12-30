/**
 * Datos de la comunidad en SQLite (node:sqlite, sin dependencias). Se guarda lo mínimo:
 * apodo de dos listas cerradas, país, zona horaria, días con actividad y su XP, amigos y
 * solicitudes, liga de cada semana y, si la persona los activa, la suscripción a avisos y
 * la hora del aviso. No hay nombres, correos, teléfonos ni respuestas.
 */
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { addDays, weekOf } from "../src/game/engine.ts";
import {
  friendAlphabet,
  friendCodeLength,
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
  last_seen: string;
}

export interface PushTarget {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface Outcome {
  week: string;
  tier: number;
  rank: number;
  size: number;
  move: Move;
}

const schema = `
create table if not exists players (
  id text primary key,
  token_hash blob not null,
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
  created text not null,
  last_seen text not null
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
create table if not exists requests (
  sender text not null references players(id) on delete cascade,
  receiver text not null references players(id) on delete cascade,
  day text not null,
  primary key (sender, receiver)
);
create table if not exists blocks (
  blocker text not null references players(id) on delete cascade,
  blocked text not null references players(id) on delete cascade,
  primary key (blocker, blocked)
);
create table if not exists leagues (
  week text not null,
  player text not null references players(id) on delete cascade,
  tier integer not null,
  grp text not null,
  final_xp integer,
  final_rank integer,
  final_size integer,
  move text,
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

/** Columnas que se pueden cambiar con update(): nada que venga de la petición arma el SQL. */
const editable = new Set(["nick", "country", "tz", "reminder", "streak", "streak_day", "friend_code"]);

function hash(token: string) {
  return createHash("sha256").update(token).digest();
}

function randomCode() {
  // 256 no es múltiplo de 31: se descartan los bytes altos para que cada letra salga igual de seguido.
  let out = "";
  while (out.length < friendCodeLength) {
    for (const b of randomBytes(16)) {
      if (b >= 248 || out.length >= friendCodeLength) continue;
      out += friendAlphabet[b % friendAlphabet.length];
    }
  }
  return "AMIGO-" + out;
}

export function openStore(path: string) {
  const db = new DatabaseSync(path);
  // La base solo la lee el proceso del servidor.
  if (path !== ":memory:") {
    try {
      chmodSync(path, 0o600);
    } catch {
      /* En un disco que no admite permisos sigue igual. */
    }
  }
  // Si otro proceso escribe (por ejemplo, la versión nueva arrancando junto a la vieja), espera hasta 5 s.
  db.exec("pragma busy_timeout = 5000; pragma foreign_keys = on; pragma journal_mode = wal;");
  db.exec(schema);
  // Índices para borrar en cascada y limpiar por fecha sin recorrer tablas enteras.
  db.exec(`
    create index if not exists friends_b on friends (b);
    create index if not exists requests_receiver on requests (receiver);
    create index if not exists requests_day on requests (day);
    create index if not exists blocks_blocked on blocks (blocked);
    create index if not exists leagues_player on leagues (player);
    create index if not exists cheers_receiver on cheers (receiver);
    create index if not exists cheers_day on cheers (day);
    create index if not exists sent_day on sent (day);
    create index if not exists days_day on days (day);
    create index if not exists players_last_seen on players (last_seen);
  `);

  const q = {
    player: db.prepare("select * from players where id = ?"),
    byCode: db.prepare("select * from players where friend_code = ?"),
    tokenHash: db.prepare("select token_hash from players where id = ?"),
    insertPlayer: db.prepare(
      "insert into players (id, token_hash, nick, country, friend_code, tz, created, last_seen) values (?, ?, ?, ?, ?, ?, ?, ?)",
    ),
    touch: db.prepare("update players set last_seen = ? where id = ? and last_seen <> ?"),
    days: db.prepare("select day from days where player = ? and day >= ? order by day"),
    upsertDay: db.prepare(
      "insert into days (player, day, xp) values (?, ?, ?) on conflict (player, day) do update set xp = max(xp, excluded.xp)",
    ),
    hasDay: db.prepare("select 1 from days where player = ? and day = ?"),
    weekXp: db.prepare("select coalesce(sum(xp), 0) as xp from days where player = ? and day >= ? and day <= ?"),
    league: db.prepare("select * from leagues where week = ? and player = ?"),
    lastLeague: db.prepare("select week, tier from leagues where player = ? and week < ? order by week desc limit 1"),
    openGroup: db.prepare(
      "select grp, count(*) as n from leagues where week = ? and tier = ? group by grp having n < ? order by grp limit 1",
    ),
    // El número más alto en uso (no la cantidad): si un grupo del medio se vacía, su nombre no se repite.
    groupCount: db.prepare(
      "select coalesce(max(cast(substr(grp, instr(grp, '-') + 1) as integer)), 0) as n from leagues where week = ? and tier = ?",
    ),
    incomingCount: db.prepare("select count(*) as n from requests where receiver = ?"),
    dropIncoming: db.prepare("delete from requests where receiver = ?"),
    insertLeague: db.prepare("insert or ignore into leagues (week, player, tier, grp) values (?, ?, ?, ?)"),
    groupMembers: db.prepare(
      "select l.rowid as joined, l.tier, l.final_xp, l.final_rank, l.final_size, l.move, p.id, p.nick, p.country from leagues l join players p on p.id = l.player where l.week = ? and l.grp = ?",
    ),
    setFinal: db.prepare("update leagues set final_xp = ?, final_rank = ?, final_size = ?, move = ? where week = ? and player = ?"),
    friends: db.prepare(
      "select p.*, f.since from friends f join players p on p.id = f.b where f.a = ? order by f.since, p.nick",
    ),
    friendCount: db.prepare("select count(*) as n from friends where a = ?"),
    addFriend: db.prepare("insert or ignore into friends (a, b, since) values (?, ?, ?)"),
    removeFriend: db.prepare("delete from friends where (a = ? and b = ?) or (a = ? and b = ?)"),
    isFriend: db.prepare("select 1 from friends where a = ? and b = ?"),
    request: db.prepare("insert or ignore into requests (sender, receiver, day) values (?, ?, ?)"),
    hasRequest: db.prepare("select 1 from requests where sender = ? and receiver = ?"),
    dropRequests: db.prepare("delete from requests where (sender = ? and receiver = ?) or (sender = ? and receiver = ?)"),
    requestsToday: db.prepare("select count(*) as n from requests where sender = ? and day = ?"),
    incoming: db.prepare(
      "select p.friend_code, p.nick, p.country from requests r join players p on p.id = r.sender where r.receiver = ? order by r.day, p.nick",
    ),
    outgoing: db.prepare(
      "select p.friend_code from requests r join players p on p.id = r.receiver where r.sender = ? order by r.day",
    ),
    block: db.prepare("insert or ignore into blocks (blocker, blocked) values (?, ?)"),
    isBlocked: db.prepare("select 1 from blocks where blocker = ? and blocked = ?"),
    cheer: db.prepare("insert or ignore into cheers (sender, receiver, day) values (?, ?, ?)"),
    cheered: db.prepare("select 1 from cheers where sender = ? and receiver = ? and day = ?"),
    cheersFor: db.prepare(
      "select p.nick from cheers c join players p on p.id = c.sender join friends f on f.a = c.receiver and f.b = c.sender where c.receiver = ? and c.day = ? order by p.nick",
    ),
    markSent: db.prepare("insert or ignore into sent (player, day, kind) values (?, ?, ?)"),
    unmarkSent: db.prepare("delete from sent where player = ? and day = ? and kind = ?"),
    withReminders: db.prepare("select * from players where endpoint is not null and reminder is not null"),
    deletePlayer: db.prepare("delete from players where id = ?"),
    purgePlayers: db.prepare("delete from players where last_seen < ?"),
    purgeDays: db.prepare("delete from days where day < ?"),
    purgeLeagues: db.prepare("delete from leagues where week < ?"),
    purgeCheers: db.prepare("delete from cheers where day < ?"),
    purgeSent: db.prepare("delete from sent where day < ?"),
    purgeRequests: db.prepare("delete from requests where day < ?"),
  };

  function transaction(fn: () => void) {
    db.exec("begin immediate");
    try {
      fn();
      db.exec("commit");
    } catch (error) {
      db.exec("rollback");
      throw error;
    }
  }

  function player(id: string) {
    return q.player.get(id) as Player | undefined;
  }

  /** Comprueba «id.token» en tiempo constante; guarda el último día de uso. */
  function authenticate(header: string | undefined, day: string) {
    const match = header?.match(/^Bearer ([A-Za-z0-9_-]{8,40})\.([A-Za-z0-9_-]{20,80})$/);
    if (!match) return null;
    const row = q.tokenHash.get(match[1]) as { token_hash: Uint8Array } | undefined;
    if (!row) return null;
    const expected = Buffer.from(row.token_hash);
    const given = hash(match[2]);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    q.touch.run(day, match[1], day);
    return player(match[1]) ?? null;
  }

  function freeCode() {
    for (let attempt = 0; attempt < 10; attempt++) {
      const code = randomCode();
      if (!q.byCode.get(code)) return code;
    }
    throw new Error("No se pudo crear un código de amigo único");
  }

  function createPlayer(nick: string, country: string, tz: number, day: string) {
    const id = randomBytes(9).toString("base64url");
    const token = randomBytes(24).toString("base64url");
    q.insertPlayer.run(id, hash(token), nick, country, freeCode(), tz, day, day);
    return { player: player(id)!, token };
  }

  function update(id: string, fields: Partial<Record<string, string | number | null>>) {
    const keys = Object.keys(fields);
    if (!keys.length) return;
    for (const k of keys) if (!editable.has(k)) throw new Error(`Columna no editable: ${k}`);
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

  function weekXp(id: string, week: string) {
    const list = weekDays(week);
    return (q.weekXp.get(id, list[0], list[6]) as { xp: number }).xp;
  }

  type Row = {
    joined: number;
    tier: number;
    final_xp: number | null;
    final_rank: number | null;
    final_size: number | null;
    move: Move | null;
    id: string;
    nick: string;
    country: string;
  };

  /** Puestos de un grupo; si la semana ya cerró, los que quedaron guardados al cerrarla. */
  function ranking(week: string, grp: string) {
    const rows = q.groupMembers.all(week, grp) as unknown as Row[];
    if (rows.length && rows.every((r) => r.final_rank !== null))
      return rows
        .map((r) => ({ ...r, xp: r.final_xp ?? 0, rank: r.final_rank ?? 0 }))
        .sort((a, b) => a.rank - b.rank);
    // Empate: va primero quien entró antes al grupo esa semana.
    return rows
      .map((r) => ({ ...r, xp: weekXp(r.id, week) }))
      .sort((a, b) => b.xp - a.xp || a.joined - b.joined)
      .map((r, i) => ({ ...r, rank: i + 1 }));
  }

  /**
   * Cierra la semana de un grupo: guarda XP, puesto y si sube o baja. Desde ahí el resultado
   * no cambia aunque lleguen días atrasados (se guardan para la racha, no para la liga).
   */
  function freeze(week: string, grp: string) {
    const list = ranking(week, grp);
    if (list.every((r) => r.final_rank !== null)) return;
    const scored = list.filter((r) => r.xp > 0);
    transaction(() => {
      for (const r of list) {
        // Lo que ya quedó guardado no se reescribe.
        if (r.final_rank !== null) continue;
        const rank = r.xp > 0 ? r.rank : 0;
        const move = rank ? leagueMove(rank, scored.length, r.tier) : "stay";
        q.setFinal.run(r.xp, rank, scored.length, move, week, r.id);
      }
    });
  }

  /**
   * Resultado de una semana ya terminada: puesto, tamaño del grupo y si sube o baja. Con
   * `close` en falso (la semana todavía no cerró para todos), solo devuelve un resultado ya guardado.
   */
  function outcome(id: string, week: string, close = true): Outcome | null {
    const row = q.league.get(week, id) as { tier: number; grp: string; final_rank: number | null } | undefined;
    if (!row) return null;
    if (row.final_rank === null) {
      if (!close) return null;
      freeze(week, row.grp);
    }
    const done = q.league.get(week, id) as { tier: number; final_rank: number; final_size: number; move: Move };
    return { week, tier: done.tier, rank: done.final_rank, size: done.final_size, move: done.move };
  }

  /**
   * Coloca a alguien en un grupo de la semana, en la liga que le toca por su última semana jugada.
   * Si esa semana todavía no cerró para todos (`closed` dice que no), espera: devuelve null.
   */
  function place(id: string, week: string, closedFn?: (week: string) => boolean) {
    const current = q.league.get(week, id) as { tier: number; grp: string } | undefined;
    if (current) return current;
    // A una semana ya cerrada no entra nadie: su resultado no cambia.
    if (closedFn?.(week)) return null;
    const closed = closedFn ?? (() => true);
    let tier = 0;
    const last = q.lastLeague.get(id, week) as { week: string; tier: number } | undefined;
    if (last) {
      const result = outcome(id, last.week, closed(last.week));
      if (!result) return null;
      tier = nextTier(result.tier, result.move);
    }
    let grp = "";
    transaction(() => {
      const open = q.openGroup.get(week, tier, groupSize) as { grp: string } | undefined;
      grp = open?.grp ?? `${tier}-${(q.groupCount.get(week, tier) as { n: number }).n + 1}`;
      q.insertLeague.run(week, id, tier, grp);
    });
    // Si otro proceso ya lo colocó (dos versiones del servidor a la vez), vale lo que quedó guardado.
    return (q.league.get(week, id) as { tier: number; grp: string } | undefined) ?? { tier, grp };
  }

  return {
    db,
    player,
    byCode: (code: string) => q.byCode.get(code) as Player | undefined,
    authenticate,
    createPlayer,
    update,
    setPush,
    // Un código nuevo corta también las solicitudes pendientes que llegaron con el anterior.
    rotateCode(id: string) {
      transaction(() => {
        update(id, { friend_code: freeCode() });
        q.dropIncoming.run(id);
      });
    },
    incomingCount: (id: string) => (q.incomingCount.get(id) as { n: number }).n,
    days: (id: string, from: string) => (q.days.all(id, from) as { day: string }[]).map((r) => r.day),
    recordDays(id: string, list: { day: string; xp: number }[]) {
      transaction(() => {
        for (const d of list) q.upsertDay.run(id, d.day, d.xp);
      });
    },
    activeOn: (id: string, day: string) => Boolean(q.hasDay.get(id, day)),
    weekXp,
    ranking,
    outcome,
    place,
    league: (id: string, week: string) => q.league.get(week, id) as { tier: number; grp: string } | undefined,
    friends: (id: string) => q.friends.all(id) as unknown as (Player & { since: string })[],
    friendCount: (id: string) => (q.friendCount.get(id) as { n: number }).n,
    isFriend: (a: string, b: string) => Boolean(q.isFriend.get(a, b)),
    befriend(a: string, b: string, day: string) {
      transaction(() => {
        q.addFriend.run(a, b, day);
        q.addFriend.run(b, a, day);
        q.dropRequests.run(a, b, b, a);
      });
    },
    unfriend(a: string, b: string) {
      transaction(() => {
        q.removeFriend.run(a, b, b, a);
        q.dropRequests.run(a, b, b, a);
      });
    },
    request: (from: string, to: string, day: string) => q.request.run(from, to, day),
    hasRequest: (from: string, to: string) => Boolean(q.hasRequest.get(from, to)),
    requestsToday: (from: string, day: string) => (q.requestsToday.get(from, day) as { n: number }).n,
    incoming: (id: string) => q.incoming.all(id) as { friend_code: string; nick: string; country: string }[],
    outgoing: (id: string) => (q.outgoing.all(id) as { friend_code: string }[]).map((r) => r.friend_code),
    block(blocker: string, blocked: string) {
      transaction(() => {
        q.block.run(blocker, blocked);
        q.removeFriend.run(blocker, blocked, blocked, blocker);
        q.dropRequests.run(blocker, blocked, blocked, blocker);
      });
    },
    isBlocked: (blocker: string, blocked: string) => Boolean(q.isBlocked.get(blocker, blocked)),
    cheer: (from: string, to: string, day: string) => q.cheer.run(from, to, day).changes > 0,
    cheered: (from: string, to: string, day: string) => Boolean(q.cheered.get(from, to, day)),
    cheersFor: (id: string, day: string) => (q.cheersFor.all(id, day) as { nick: string }[]).map((r) => r.nick),
    markSent: (id: string, day: string, kind: string) => q.markSent.run(id, day, kind).changes > 0,
    unmarkSent: (id: string, day: string, kind: string) => q.unmarkSent.run(id, day, kind),
    withReminders: () => q.withReminders.all() as unknown as Player[],
    remove: (id: string) => q.deletePlayer.run(id),
    /**
     * Borra lo viejo: perfiles sin uso en 180 días (con todo lo suyo), días de hace más de
     * 400 días, ligas de más de 8 semanas, solicitudes de más de 30 días, ánimos y avisos de más de 7.
     */
    purge(day: string) {
      q.purgePlayers.run(addDays(day, -180));
      q.purgeDays.run(addDays(day, -400));
      q.purgeLeagues.run(weekOf(addDays(day, -56)));
      q.purgeRequests.run(addDays(day, -30));
      q.purgeCheers.run(addDays(day, -7));
      q.purgeSent.run(addDays(day, -7));
    },
    /**
     * Copia del día en `dir` (VACUUM INTO: consistente aunque el servidor siga atendiendo).
     * Guarda las últimas `keep` copias. Devuelve el nombre del archivo, o null si ya existía.
     */
    backup(dir: string, day: string, keep = 14): string | null {
      mkdirSync(dir, { recursive: true });
      const name = `comunidad-${day}.db`;
      const target = join(dir, name);
      if (existsSync(target)) return null;
      // La ruta va como parámetro: nada de ella se arma dentro del SQL.
      db.prepare("vacuum into ?").run(target);
      try {
        chmodSync(target, 0o600);
      } catch {
        /* En un disco que no admite permisos sigue igual. */
      }
      const old = readdirSync(dir).filter((f) => /^comunidad-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().slice(0, -keep);
      for (const f of old) rmSync(join(dir, f));
      return name;
    },
    close: () => db.close(),
  };
}

export type Store = ReturnType<typeof openStore>;
