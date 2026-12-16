/**
 * Servidor de la comunidad de Rubicon: amigos, liga de la semana, ánimos y avisos diarios.
 * La app funciona sin él; esto solo suma lo que necesita a otras personas.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { promisify } from "node:util";
import { brotliCompress, constants as zlibConstants, gzip } from "node:zlib";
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
  promoteSlots,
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
  /** Peticiones por minuto por perfil (o por dirección, sin sesión). */
  rateLimit?: number;
  /** Perfiles nuevos por hora desde una misma dirección (un aula comparte la suya). */
  signupLimit?: number;
  /** Detrás de un proxy (Render, Railway, Fly…): la dirección real viene en X-Forwarded-For. */
  trustProxy?: boolean;
  /** Clave de las tareas programadas (POST /api/tareas): avisos y copia diaria. Sin clave, la ruta no existe. */
  jobToken?: string | null;
  /** Carpeta para la copia diaria de la base de datos. */
  backupDir?: string | null;
}

const maxFriends = 50;
const maxRequestsPerDay = 20;
const maxMissesPerDay = 10;
const maxBody = 16 * 1024;
const countries = new Set(packs.map((p) => p.id));

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

class HttpError extends Error {
  status: number;
  code: string | undefined;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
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
const compressible = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".txt", ".ico"]);
const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);

/** Política de contenido para la app servida aquí: solo recursos propios, sin marcos ajenos. */
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export function daysLeft(day: string) {
  return 6 - Math.round((Date.parse(day) - Date.parse(weekOf(day))) / 86400000);
}

/** Contador por minuto (o por hora) que desaloja lo más viejo en lugar de vaciarlo todo. */
function limiter(windowMs: number, max: number, now: () => Date) {
  const hits = new Map<string, { slot: number; n: number }>();
  return (key: string, cost = 1) => {
    const slot = Math.floor(now().getTime() / windowMs);
    const entry = hits.get(key);
    if (!entry || entry.slot !== slot) {
      hits.delete(key);
      hits.set(key, { slot, n: cost });
      if (hits.size > 20000) for (const k of [...hits.keys()].slice(0, 5000)) hits.delete(k);
      return cost <= max;
    }
    entry.n += cost;
    return entry.n <= max;
  };
}

/** Clave de una dirección: en IPv6 se agrupa por /64, que es lo que suele tener una casa. */
function addressKey(ip: string) {
  const clean = ip.replace(/^::ffff:/, "");
  return clean.includes(":") ? clean.split(":").slice(0, 4).join(":") + "::/64" : clean;
}

export function createApp(options: Options) {
  const { store, send } = options;
  const now = options.now ?? (() => new Date());
  const perMinute = limiter(60000, options.rateLimit ?? 120, now);
  const signups = limiter(3600000, options.signupLimit ?? 60, now);
  const misses = new Map<string, number>();

  function clientIp(req: IncomingMessage) {
    if (options.trustProxy) {
      const forwarded = req.headers["fly-client-ip"] ?? req.headers["x-forwarded-for"];
      const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
      if (first) return first;
    }
    return req.socket.remoteAddress ?? "?";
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

  /** La racha que informa la app (con protectores y descanso); si no jugó ni hoy ni ayer, se cortó. */
  function streakOf(p: Player, day: string) {
    return p.streak_day && (p.streak_day === day || p.streak_day === addDays(day, -1)) ? p.streak : 0;
  }

  /**
   * La liga de una semana cierra en el mismo instante para todos: el lunes a las 06:00 UTC, que es
   * la medianoche del domingo en México (en Caracas o Bogotá, un poco después). Así nadie pierde su
   * domingo porque alguien de otra zona horaria ya está en lunes. Con ANY_DAY (pruebas), cierra
   * cuando la fecha que manda la app ya es de la semana siguiente.
   */
  function closedFor(day: string) {
    return (week: string) =>
      options.anyDay ? day >= addDays(week, 7) : now().getTime() >= Date.parse(`${addDays(week, 7)}T06:00:00Z`);
  }

  function snapshot(me: Player, day: string) {
    const week = weekOf(day);
    const closed = closedFor(day);
    const placed =
      store.league(me.id, week) ?? (store.weekXp(me.id, week) > 0 ? store.place(me.id, week, closed) : null);
    let league = null;
    if (placed) {
      const list = store.ranking(week, placed.grp);
      const scored = list.filter((m) => m.xp > 0).length;
      league = {
        tier: placed.tier,
        name: tiers[placed.tier].name,
        icon: tiers[placed.tier].icon,
        promote: placed.tier < tiers.length - 1 ? promoteSlots(scored) : 0,
        demote: placed.tier > 0 && scored >= demoteMinGroup ? demoteCount : 0,
        members: list.map((m) => ({ nick: m.nick, country: m.country, xp: m.xp, rank: m.rank, me: m.id === me.id })),
      };
    }
    const previous = store.outcome(me.id, addDays(week, -7), closed(addDays(week, -7)));
    const oldest = addDays(day, -400);
    const friendRows = store.friends(me.id);
    const mine = friendRows.length ? store.days(me.id, oldest) : [];
    const friends = friendRows.map((f) => {
      const since = f.since > oldest ? f.since : oldest;
      return {
        code: f.friend_code,
        nick: f.nick,
        country: f.country,
        streak: streakOf(f, day),
        today: store.activeOn(f.id, day),
        together: friendStreak(mine, store.days(f.id, since), f.since, day),
        weekXp: store.weekXp(f.id, week),
        cheered: store.cheered(me.id, f.id, day),
      };
    });
    return {
      me: {
        nick: me.nick,
        country: me.country,
        friendCode: me.friend_code,
        reminder: me.endpoint ? me.reminder : null,
        notifications: Boolean(me.endpoint),
        weekXp: store.weekXp(me.id, week),
        streak: streakOf(me, day),
      },
      day,
      week,
      daysLeft: daysLeft(day),
      league,
      lastWeek: previous && previous.rank > 0 ? { ...previous, name: tiers[previous.tier].name } : null,
      friends,
      requests: store.incoming(me.id).map((r) => ({ code: r.friend_code, nick: r.nick, country: r.country })),
      pending: store.outgoing(me.id),
      cheers: store.cheersFor(me.id, day),
    };
  }

  function requirePlayer(req: IncomingMessage) {
    const me = store.authenticate(req.headers.authorization, dayOf(now()));
    if (!me) throw new HttpError(401, "Tu perfil de la comunidad ya no existe en el servidor.", "sesion_invalida");
    return me;
  }

  function codeFrom(value: unknown) {
    const code = typeof value === "string" ? normalizeFriendCode(value) : null;
    if (!code) throw new HttpError(400, "Ese código no parece de amigo: es AMIGO- y 8 letras o números.");
    return code;
  }

  /** Busca un código. Para que nadie pruebe códigos al azar, cada perfil tiene 10 fallos por día. */
  function lookup(me: Player, value: unknown, day: string) {
    const code = codeFrom(value);
    const key = `${me.id}:${day}`;
    if ((misses.get(key) ?? 0) >= maxMissesPerDay)
      throw new HttpError(429, "Demasiados códigos que no existen hoy. Revisa el código con tu amigo y prueba mañana.");
    const other = store.byCode(code);
    if (!other) {
      if (misses.size > 20000) misses.clear();
      misses.set(key, (misses.get(key) ?? 0) + 1);
      throw new HttpError(404, "No encontramos ese código. Revisa que esté bien escrito.");
    }
    return other;
  }

  /** Alguien con quien ya hay relación (amigo o solicitud): sin límite de fallos. */
  function known(value: unknown) {
    const other = store.byCode(codeFrom(value));
    if (!other) throw new HttpError(404, "No encontramos ese código.");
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

  async function api(req: IncomingMessage, url: URL, ip: string): Promise<[number, unknown]> {
    const path = url.pathname.replace(/\/+$/, "");
    const method = req.method ?? "GET";

    if (path === "/api/salud" && method === "GET") return [200, { ok: true }];
    if (path === "/api/tareas" && method === "POST" && options.jobToken) {
      const given = req.headers["ample-job-token"] ?? req.headers["x-tarea-token"];
      if (typeof given !== "string" || !sameSecret(given, options.jobToken)) throw new HttpError(404, "No encontrado.");
      const sent = await remind();
      const backup = options.backupDir ? store.backup(options.backupDir, dayOf(now())) : null;
      return [200, { sent, backup }];
    }
    if (path === "/api/avisos/clave" && method === "GET") {
      if (!options.vapidPublic) throw new HttpError(404, "Este servidor no tiene avisos configurados.");
      return [200, { publicKey: options.vapidPublic }];
    }

    if (path === "/api/jugadores" && method === "POST") {
      if (!signups(ip)) throw new HttpError(429, "Se crearon muchos perfiles desde esta conexión. Prueba en un rato.");
      const input = await body(req);
      const day = todayFrom(input.hoy);
      if (!isNickname(input.nick)) throw new HttpError(400, "Elige uno de los apodos propuestos.");
      const country = typeof input.country === "string" && countries.has(input.country) ? input.country : "neutro";
      const { player, token } = store.createPlayer(input.nick, country, tzFrom(input.tz), day);
      return [201, { id: player.id, token, snapshot: snapshot(player, day) }];
    }

    const me = requirePlayer(req);
    if (!perMinute("p:" + me.id)) throw new HttpError(429, "Demasiadas peticiones; espera un minuto.");

    if (path === "/api/comunidad" && method === "GET") return [200, snapshot(me, todayFrom(url.searchParams.get("hoy")))];

    if (path === "/api/yo" && method === "PATCH") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const fields: Record<string, string | number | null> = {};
      if ("nick" in input) {
        if (!isNickname(input.nick)) throw new HttpError(400, "Elige uno de los apodos propuestos.");
        fields.nick = input.nick;
      }
      if ("country" in input) {
        if (typeof input.country !== "string" || !countries.has(input.country)) throw new HttpError(400, "País no válido.");
        fields.country = input.country;
      }
      store.update(me.id, fields);
      return [200, snapshot(store.player(me.id)!, day)];
    }

    if (path === "/api/yo" && method === "DELETE") {
      store.remove(me.id);
      return [204, null];
    }

    if (path === "/api/yo/codigo" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      store.rotateCode(me.id);
      return [200, snapshot(store.player(me.id)!, day)];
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
      const fields: Record<string, string | number | null> = "tz" in input ? { tz: tzFrom(input.tz) } : {};
      if (Number.isInteger(streak) && streak >= 0 && streak <= 5000) Object.assign(fields, { streak, streak_day: day });
      if (typeof input.country === "string" && countries.has(input.country)) fields.country = input.country;
      store.update(me.id, fields);
      // Se entra a la liga de la semana al sumar la primera XP de la semana.
      if (store.weekXp(me.id, weekOf(day)) > 0) store.place(me.id, weekOf(day), closedFor(day));
      return [200, snapshot(store.player(me.id)!, day)];
    }

    // Amistad por solicitud: nadie aparece en tu lista ni puede animarte sin que aceptes.
    if (path === "/api/amigos" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const other = lookup(me, input.code, day);
      if (other.id === me.id) throw new HttpError(400, "Ese es tu propio código: compártelo con un amigo.");
      let status: "friends" | "sent" = "sent";
      if (store.isFriend(me.id, other.id)) status = "friends";
      else if (store.hasRequest(other.id, me.id)) {
        // La otra persona ya te lo había pedido: con esto quedan conectados.
        if (store.friendCount(me.id) >= maxFriends || store.friendCount(other.id) >= maxFriends)
          throw new HttpError(409, `Se pueden tener hasta ${maxFriends} amigos.`);
        store.befriend(me.id, other.id, day);
        status = "friends";
      } else {
        if (store.friendCount(me.id) >= maxFriends) throw new HttpError(409, `Se pueden tener hasta ${maxFriends} amigos.`);
        if (store.requestsToday(me.id, day) >= maxRequestsPerDay)
          throw new HttpError(429, "Ya enviaste muchas solicitudes hoy. Prueba mañana.");
        // Si esa persona te bloqueó, la solicitud no le llega, pero no se te avisa.
        if (!store.isBlocked(other.id, me.id)) store.request(me.id, other.id, day);
      }
      return [200, { status, snapshot: snapshot(me, day) }];
    }

    if (path === "/api/amigos/aceptar" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const other = known(input.code);
      if (!store.hasRequest(other.id, me.id)) throw new HttpError(404, "Esa solicitud ya no existe.");
      if (store.friendCount(me.id) >= maxFriends || store.friendCount(other.id) >= maxFriends)
        throw new HttpError(409, `Se pueden tener hasta ${maxFriends} amigos.`);
      store.befriend(me.id, other.id, day);
      return [200, snapshot(me, day)];
    }

    // Rechazar o bloquear: la otra persona no puede volver a enviarte solicitudes.
    if (path === "/api/amigos/bloquear" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      store.block(me.id, known(input.code).id);
      return [200, snapshot(me, day)];
    }

    const removal = path.match(/^\/api\/amigos\/(AMIGO-[A-Z0-9]{8})$/);
    if (removal && method === "DELETE") {
      // Quitar a un amigo o cancelar una solicitud enviada.
      const other = store.byCode(removal[1]);
      if (other) store.unfriend(me.id, other.id);
      return [204, null];
    }

    if (path === "/api/animar" && method === "POST") {
      const input = await body(req);
      const day = todayFrom(input.hoy);
      const other = known(input.code);
      if (!store.isFriend(me.id, other.id)) throw new HttpError(403, "Solo puedes animar a tus amigos.");
      if (store.activeOn(other.id, day)) throw new HttpError(409, "Ya jugó hoy: no hace falta darle ánimo.");
      if (!store.cheer(me.id, other.id, day)) throw new HttpError(429, "Ya le diste ánimo hoy. Mañana puedes volver a hacerlo.");
      // Como mucho un aviso de ánimo por día: los demás se ven en la app.
      if (store.markSent(other.id, day, "animo"))
        await deliver(other, {
          title: "🔥 ¡Ánimo!",
          body: `${me.nick} te anima a jugar hoy y cuidar tu racha.`,
          url: "./#comunidad",
          tag: "animo",
        });
      return [200, snapshot(me, day)];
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
      store.update(me.id, { reminder: null });
      return [204, null];
    }

    throw new HttpError(404, "No existe esa dirección.");
  }

  const packed = new Map<string, Promise<Buffer>>();
  function compressed(path: string, mtime: number, encoding: "br" | "gzip") {
    const key = `${encoding}:${mtime}:${path}`;
    let body = packed.get(key);
    if (!body) {
      body = readFile(path).then((raw) =>
        encoding === "br"
          ? brotliAsync(raw, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 10, [zlibConstants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
          : gzipAsync(raw, { level: 9 }),
      );
      body.catch(() => packed.delete(key));
      if (packed.size > 400) packed.clear();
      packed.set(key, body);
    }
    return body;
  }

  async function serveStatic(req: IncomingMessage, res: ServerResponse, url: URL) {
    const root = normalize(options.staticDir!);
    let path: string;
    try {
      path = normalize(join(root, decodeURIComponent(url.pathname)));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (path !== root && !path.startsWith(root + sep)) {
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
    const ext = extname(path);
    const hashed = /[\\/]assets[\\/]/.test(path);
    const headers = {
      "content-type": types[ext] ?? "application/octet-stream",
      "cache-control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
      ...(ext === ".html" ? { "content-security-policy": csp, "x-frame-options": "DENY" } : {}),
    };
    // Los textos viajan comprimidos: en datos móviles lentos la primera carga baja a un tercio.
    if (compressible.has(ext) && info.size >= 1024 && info.size <= 4_000_000) {
      const accepts = String(req.headers["accept-encoding"] ?? "");
      const encoding = /\bbr\b/.test(accepts) ? "br" : /\bgzip\b/.test(accepts) ? "gzip" : null;
      res.setHeader("vary", "Accept-Encoding");
      if (encoding) {
        const body = await compressed(path, info.mtimeMs, encoding).catch(() => null);
        if (body) {
          res.writeHead(200, { ...headers, "content-encoding": encoding, "content-length": body.length });
          res.end(req.method === "HEAD" ? undefined : body);
          return;
        }
      }
    }
    res.writeHead(200, { ...headers, "content-length": info.size });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream(path);
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  }

  function reply(res: ServerResponse, status: number, payload: unknown) {
    if (res.headersSent) {
      res.end();
      return;
    }
    if (status === 204) {
      res.writeHead(204).end();
      return;
    }
    res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(payload));
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    try {
      let url: URL;
      try {
        url = new URL(req.url ?? "/", "http://localhost");
      } catch {
        res.writeHead(400).end();
        return;
      }
      res.setHeader("x-content-type-options", "nosniff");
      res.setHeader("referrer-policy", "no-referrer");
      if (!url.pathname.startsWith("/api/")) {
        if (options.staticDir && (req.method === "GET" || req.method === "HEAD")) return await serveStatic(req, res, url);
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
      const ip = addressKey(clientIp(req));
      try {
        // Sin sesión se cuenta por dirección; con sesión, por perfil (un aula comparte dirección).
        const signup = url.pathname === "/api/jugadores" && req.method === "POST";
        if (!req.headers.authorization && !signup && !perMinute("ip:" + ip)) throw new HttpError(429, "Demasiadas peticiones; espera un minuto.");
        const [status, payload] = await api(req, url, ip);
        reply(res, status, payload);
      } catch (error) {
        const known = error instanceof HttpError;
        if (!known) console.error(error);
        reply(res, known ? error.status : 500, {
          error: known ? error.message : "Error del servidor. Intenta más tarde.",
          ...(known && error.code ? { code: error.code } : {}),
        });
      }
    } catch (error) {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  }

  let reminding = false;
  /**
   * Avisos diarios: a la hora que eligió cada persona (en su zona horaria), si ese día todavía
   * no jugó. Solo dentro de las 3 horas siguientes, para no avisar de madrugada si el servidor
   * estuvo apagado. Un aviso por día como máximo; si el envío falla, se reintenta en la ventana.
   */
  async function remind() {
    if (reminding) return 0;
    reminding = true;
    try {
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
        const streak = streakOf(p, day);
        const ok = await deliver(p, {
          title: streak > 0 ? `🔥 Tu racha de ${streak} ${streak === 1 ? "día" : "días"} te espera` : "🔥 Tu reto de hoy te espera",
          body: streak > 0 ? "Un reto de 1 minuto la mantiene viva." : "Un reto de 1 minuto y empiezas tu racha.",
          url: "./#reto",
          tag: "recordatorio",
        });
        if (ok) sentCount++;
        else store.unmarkSent(p.id, day, "recordatorio");
      }
      store.purge(dayOf(at));
      return sentCount;
    } finally {
      reminding = false;
    }
  }

  return { handle, remind };
}
