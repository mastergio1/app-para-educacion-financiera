/**
 * Servidor de la comunidad de Rubicon: amigos, liga de la semana, ánimos y avisos diarios.
 * La app funciona sin él; esto solo suma lo que necesita a otras personas.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { addDays, dayOf, weekOf } from "../src/game/engine.ts";
import { packs } from "../src/game/locale.ts";
import {
  demoteCount,
  demoteMinGroup,
  friendStreak,
  isDay,
  isNickname,
  isReminder,
  maxDailyXp,
  normalizeFriendCode,
  promoteCount,
  streakFrom,
  tiers,
} from "../src/game/communityRules.ts";
import type { Player, PushTarget, Store } from "./store.ts";

export interface Notice {
  title: string;
  body: string;
  url: string;
  tag: string;
}

/** Envía un aviso; «gone» si la suscripción ya no existe y hay que borrarla. */
export type Sender = (target: PushTarget, notice: Notice) => Promise<"ok" | "gone" | "error">;

export interface Options {
  store: Store;
  send: Sender;
  now?: () => Date;
  /** Solo para pruebas y demostraciones: acepta cualquier «hoy» que mande la app. */
  anyDay?: boolean;
  /** Orígenes permitidos si la app se sirve desde otro dominio. */
  origins?: string[];
  /** Carpeta con la app construida para servirla en el mismo dominio. */
  staticDir?: string;
  vapidPublic?: string | null;
  /** Peticiones por minuto y por dirección. */
  rateLimit?: number;
}

const maxFriends = 50;
const maxBody = 16 * 1024;
const countries = new Set(packs.map((p) => p.id));

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

export function daysLeft(day: string) {
  return 6 - Math.round((Date.parse(day) - Date.parse(weekOf(day))) / 86400000);
}

export function createApp(options: Options) {
  const { store, send } = options;
  const now = options.now ?? (() => new Date());
  const limit = options.rateLimit ?? 120;
  const hits = new Map<string, { minute: number; n: number }>();

  function checkRate(ip: string, cost = 1) {
    const minute = Math.floor(now().getTime() / 60000);
    const entry = hits.get(ip);
    if (!entry || entry.minute !== minute) {
      if (hits.size > 10000) hits.clear();
      hits.set(ip, { minute, n: cost });
      return;
    }
    entry.n += cost;
    if (entry.n > limit) throw new HttpError(429, "Demasiadas peticiones; espera un minuto.");
  }

  /** «Hoy» según el teléfono, que puede ir un día adelante o atrás del servidor por la zona horaria. */
  function todayFrom(value: unknown) {
    if (!isDay(value)) throw new HttpError(400, "Falta la fecha de hoy.");
    if (options.anyDay) return value;
    const server = dayOf(now());
    if (value < addDays(server, -1) || value > addDays(server, 1)) throw new HttpError(400, "La fecha del teléfono no coincide.");
    return value;
  }

  async function body(req: IncomingMessage): Promise<Record<string, unknown>> {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > maxBody) throw new HttpError(413, "Petición demasiado grande.");
      chunks.push(chunk as Buffer);
    }
    if (!size) return {};
    try {
      const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (value && typeof value === "object" && !Array.isArray(value)) return value;
    } catch {
      /* cae al error de abajo */
    }
    throw new HttpError(400, "El cuerpo debe ser un objeto JSON.");
  }

  function tzFrom(value: unknown) {
    return typeof value === "number" && Number.isInteger(value) && value >= -720 && value <= 840 ? value : 0;
  }

  function streakOf(p: Player, day: string, days: string[]) {
    // La racha que informa la app incluye protectores y descanso; vale si es de hoy o de ayer.
    if (p.streak_day && (p.streak_day === day || p.streak_day === addDays(day, -1))) return p.streak;
    return streakFrom(days, day);
  }

  function snapshot(me: Player, day: string) {
    const week = weekOf(day);
    const myDays = store.days(me.id).map((d) => d.day);
    const placed = store.league(me.id, week);
    let league = null;
    if (placed) {
      const list = store.ranking(week, placed.grp);
      league = {
        tier: placed.tier,
        name: tiers[placed.tier].name,
        icon: tiers[placed.tier].icon,
        promote: placed.tier < tiers.length - 1 ? promoteCount : 0,
        demote: placed.tier > 0 && list.length >= demoteMinGroup ? demoteCount : 0,
        members: list.map((m) => ({ nick: m.nick, country: m.country, xp: m.xp, rank: m.rank, me: m.id === me.id })),
      };
    }
    const previous = store.outcome(me.id, addDays(week, -7));
    const friends = store.friends(me.id).map((f) => {
      const theirs = store.days(f.id).map((d) => d.day);
      return {
        code: f.friend_code,
        nick: f.nick,
        country: f.country,
        streak: streakOf(f, day, theirs),
        today: theirs.includes(day),
        together: friendStreak(myDays, theirs, f.since, day),
        weekXp: store.weekXp(f.id, week),
        cheered: store.cheered(me.id, f.id, day),
        notifications: Boolean(f.endpoint),
      };
    });
    return {
      me: {
        nick: me.nick,
        country: me.country,
        friendCode: me.friend_code,
        reminder: me.reminder,
        notifications: Boolean(me.endpoint),
        weekXp: store.weekXp(me.id, week),
      },
      day,
      week,
      daysLeft: daysLeft(day),
      league,
      lastWeek: previous && previous.rank > 0
        ? { ...previous, name: tiers[previous.tier].name }
        : null,
      friends,
      cheers: store.cheersFor(me.id, day),
    };
  }

  function requirePlayer(req: IncomingMessage) {
    const me = store.authenticate(req.headers.authorization);
    if (!me) throw new HttpError(401, "Sesión no válida.");
    return me;
  }

  function friendFrom(value: unknown) {
    const code = typeof value === "string" ? normalizeFriendCode(value) : null;
    if (!code) throw new HttpError(400, "Ese código no parece de amigo: es AMIGO- y 5 letras o números.");
    const other = store.byCode(code);
    if (!other) throw new HttpError(404, "No encontramos ese código. Revisa que esté bien escrito.");
    return other;
  }

  function pushTarget(value: unknown): PushTarget {
    const sub = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
    const endpoint = sub?.endpoint;
    const p256dh = sub?.keys?.p256dh;
    const auth = sub?.keys?.auth;
    if (
      typeof endpoint !== "string" ||
      endpoint.length > 600 ||
      !/^https:\/\/[^\s]+$/.test(endpoint) ||
      typeof p256dh !== "string" ||
      !/^[A-Za-z0-9_-]{40,120}={0,2}$/.test(p256dh) ||
      typeof auth !== "string" ||
      !/^[A-Za-z0-9_-]{10,40}={0,2}$/.test(auth)
    )
      throw new HttpError(400, "Suscripción de avisos no válida.");
    return { endpoint, keys: { p256dh, auth } };
  }

  async function deliver(p: Player, notice: Notice) {
    if (!p.endpoint || !p.p256dh || !p.auth) return false;
    const result = await send({ endpoint: p.endpoint, keys: { p256dh: p.p256dh, auth: p.auth } }, notice);
    if (result === "gone") store.setPush(p.id, null);
    return result === "ok";
  }

  async function api(req: IncomingMessage, url: URL): Promise<[number, unknown]> {
    const path = url.pathname.replace(/\/+$/, "");
    const method = req.method ?? "GET";

    if (path === "/api/salud" && method === "GET") return [200, { ok: true }];
    if (path === "/api/avisos/clave" && method === "GET") {
      if (!options.vapidPublic) throw new HttpError(404, "Este servidor no tiene avisos configurados.");
      return [200, { publicKey: options.vapidPublic }];
    }

    if (path === "/api/jugadores" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      if (!isNickname(input.nick)) throw new HttpError(400, "Elige uno de los apodos propuestos.");
      const country = typeof input.country === "string" && countries.has(input.country) ? input.country : "neutro";
      const { player, token } = store.createPlayer(input.nick, country, tzFrom(input.tz), day);
      return [201, { id: player.id, token, snapshot: snapshot(player, day) }];
    }

    const me = requirePlayer(req);

    if (path === "/api/comunidad" && method === "GET") return [200, snapshot(me, todayFrom(url.searchParams.get("hoy")))];

    if (path === "/api/yo" && method === "PATCH") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const fields: Parameters<Store["update"]>[1] = {};
      if ("nick" in input) {
        if (!isNickname(input.nick)) throw new HttpError(400, "Elige uno de los apodos propuestos.");
        fields.nick = input.nick;
      }
      if ("country" in input) {
        if (typeof input.country !== "string" || !countries.has(input.country)) throw new HttpError(400, "País no válido.");
        fields.country = input.country;
      }
      if ("tz" in input) fields.tz = tzFrom(input.tz);
      if ("reminder" in input) {
        if (input.reminder !== null && !isReminder(input.reminder)) throw new HttpError(400, "Hora no válida.");
        fields.reminder = input.reminder as string | null;
      }
      store.update(me.id, fields);
      return [200, snapshot(store.player(me.id)!, day)];
    }

    if (path === "/api/yo" && method === "DELETE") {
      store.remove(me.id);
      return [204, null];
    }

    if (path === "/api/actividad" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const from = addDays(day, -35);
      const list = Array.isArray(input.days) ? input.days.slice(0, 60) : [];
      const clean: { day: string; xp: number }[] = [];
      for (const item of list) {
        const d = (item as { day?: unknown })?.day;
        const xp = Number((item as { xp?: unknown })?.xp);
        if (!isDay(d) || d < from || d > day || !Number.isFinite(xp)) continue;
        clean.push({ day: d, xp: Math.max(0, Math.min(maxDailyXp, Math.round(xp))) });
      }
      store.recordDays(me.id, clean);
      const streak = Number(input.streak);
      if (Number.isInteger(streak) && streak >= 0 && streak <= 5000) store.update(me.id, { streak, streak_day: day });
      if ("tz" in input) store.update(me.id, { tz: tzFrom(input.tz) });
      // Se entra a la liga de la semana al sumar la primera XP de la semana.
      if (store.weekXp(me.id, weekOf(day)) > 0) store.place(me.id, weekOf(day));
      return [200, snapshot(store.player(me.id)!, day)];
    }

    if (path === "/api/amigos" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const other = friendFrom(input.code);
      if (other.id === me.id) throw new HttpError(400, "Ese es tu propio código: compártelo con un amigo.");
      if (!store.isFriend(me.id, other.id)) {
        if (store.friendCount(me.id) >= maxFriends || store.friendCount(other.id) >= maxFriends)
          throw new HttpError(409, `Se pueden tener hasta ${maxFriends} amigos.`);
        store.befriend(me.id, other.id, day);
      }
      return [200, snapshot(me, day)];
    }

    const removal = path.match(/^\/api\/amigos\/(AMIGO-[A-Z0-9]{5})$/);
    if (removal && method === "DELETE") {
      const other = store.byCode(removal[1]);
      if (other) store.unfriend(me.id, other.id);
      return [204, null];
    }

    if (path === "/api/animar" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const other = friendFrom(input.code);
      if (!store.isFriend(me.id, other.id)) throw new HttpError(403, "Solo puedes animar a tus amigos.");
      if (!store.cheer(me.id, other.id, day)) throw new HttpError(429, "Ya lo animaste hoy. Mañana puedes volver a hacerlo.");
      const sent = await deliver(other, {
        title: "🔥 ¡Ánimo!",
        body: `${me.nick} te anima a jugar hoy y cuidar tu racha.`,
        url: "./#comunidad",
        tag: "animo",
      });
      return [200, { sent, snapshot: snapshot(me, day) }];
    }

    if (path === "/api/avisos" && method === "PUT") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const target = pushTarget(input.subscription);
      if (!isReminder(input.reminder)) throw new HttpError(400, "Elige la hora del aviso.");
      store.setPush(me.id, target);
      store.update(me.id, { reminder: input.reminder, tz: tzFrom(input.tz) });
      return [200, snapshot(store.player(me.id)!, day)];
    }

    if (path === "/api/avisos" && method === "DELETE") {
      store.setPush(me.id, null);
      return [204, null];
    }

    throw new HttpError(404, "No existe esa dirección.");
  }

  async function serveStatic(req: IncomingMessage, res: ServerResponse, url: URL) {
    const root = options.staticDir!;
    let path: string;
    try {
      path = normalize(join(root, decodeURIComponent(url.pathname)));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (path !== normalize(root) && !path.startsWith(normalize(root) + sep)) {
      res.writeHead(403).end();
      return;
    }
    let info = await stat(path).catch(() => null);
    if (!info || info.isDirectory()) {
      path = join(root, "index.html");
      info = await stat(path).catch(() => null);
      if (!info) {
        res.writeHead(404).end();
        return;
      }
    }
    const hashed = /\/assets\//.test(path);
    res.writeHead(200, {
      "content-type": types[extname(path)] ?? "application/octet-stream",
      "content-length": info.size,
      "cache-control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
    });
    if (req.method === "HEAD") res.end();
    else createReadStream(path).pipe(res);
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url ?? "/", "http://localhost");
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("referrer-policy", "no-referrer");
    if (!url.pathname.startsWith("/api/")) {
      if (options.staticDir && (req.method === "GET" || req.method === "HEAD")) return serveStatic(req, res, url);
      res.writeHead(404).end();
      return;
    }
    const origin = req.headers.origin;
    if (origin && options.origins?.includes(origin)) {
      res.setHeader("access-control-allow-origin", origin);
      res.setHeader("vary", "origin");
      res.setHeader("access-control-allow-headers", "authorization, content-type");
      res.setHeader("access-control-allow-methods", "GET, POST, PUT, PATCH, DELETE");
      res.setHeader("access-control-max-age", "600");
    }
    res.setHeader("cache-control", "no-store");
    if (req.method === "OPTIONS") {
      res.writeHead(204).end();
      return;
    }
    try {
      const ip = (req.socket.remoteAddress ?? "?").replace(/^::ffff:/, "");
      checkRate(ip, url.pathname === "/api/jugadores" && req.method === "POST" ? 10 : 1);
      const [status, payload] = await api(req, url);
      if (status === 204) res.writeHead(204).end();
      else {
        res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(payload));
      }
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      const message = error instanceof HttpError ? error.message : "Error del servidor. Intenta más tarde.";
      if (status === 500) console.error(error);
      res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: message }));
    }
  }

  /**
   * Avisos diarios: a la hora que eligió cada persona (en su zona horaria), si ese día todavía
   * no jugó. Solo dentro de las 3 horas siguientes, para no avisar de madrugada si el servidor
   * estuvo apagado. Un aviso por día como máximo.
   */
  async function remind() {
    const at = now();
    let sentCount = 0;
    for (const p of store.withReminders()) {
      const local = new Date(at.getTime() + p.tz * 60000);
      const day = local.toISOString().slice(0, 10);
      const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
      const [h, m] = p.reminder!.split(":").map(Number);
      const target = h * 60 + m;
      if (minutes < target || minutes >= target + 180) continue;
      if (store.activeOn(p.id, day)) continue;
      if (!store.markSent(p.id, day, "recordatorio")) continue;
      const days = store.days(p.id).map((d) => d.day);
      const streak = streakOf(p, day, days);
      const ok = await deliver(p, {
        title: streak > 0 ? `🔥 Tu racha de ${streak} ${streak === 1 ? "día" : "días"} te espera` : "🔥 Tu reto de hoy te espera",
        body: streak > 0 ? "Un reto de 1 minuto la mantiene viva." : "Un reto de 1 minuto y empiezas tu racha.",
        url: "./#reto",
        tag: "recordatorio",
      });
      if (ok) sentCount++;
    }
    store.purge(dayOf(at));
    return sentCount;
  }

  return { handle, remind };
}
