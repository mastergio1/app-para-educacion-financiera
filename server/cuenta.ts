import { isProgressKey } from "../src/progressKeys.ts";
/**
 * Guardado del progreso con correo. La persona escribe su correo, recibe un código de 6 dígitos
 * y con él entra desde cualquier teléfono: su avance, su nivel y su test de ubicación vuelven.
 *
 * El correo no se guarda: solo su huella (HMAC con la clave del servidor), que sirve para
 * reconocer la cuenta pero no para leer ni escribir al correo después. El código se usa una
 * vez, vence a los 15 minutos y admite 5 intentos.
 */
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

const schema = `
create table if not exists cuentas (
  id text primary key,
  correo_hash blob not null unique,
  progreso text,
  progreso_fecha text,
  creada text not null,
  vista text not null
);
create table if not exists cuenta_sesiones (
  token_hash blob primary key,
  cuenta text not null references cuentas(id) on delete cascade,
  creada text not null,
  vista text not null
);
create table if not exists cuenta_codigos (
  correo_hash blob primary key,
  codigo_hash blob not null,
  vence integer not null,
  intentos integer not null default 0,
  envios integer not null default 1,
  ventana integer not null
);
create index if not exists cuenta_sesiones_cuenta on cuenta_sesiones (cuenta);
`;

/** Progreso guardado: las claves «rubicon:…» de la app, tal como están en el teléfono. */
export type Datos = Record<string, string>;

export class CuentaError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const codeMinutes = 15;
const maxTries = 5;
/** Códigos por correo cada hora. */
const maxSends = 4;
/** Tamaño máximo del progreso guardado. */
export const maxProgress = 256 * 1024;
const maxSessions = 10;
/** Una sesión sin uso en 180 días deja de valer: hay que volver a entrar con el correo. */
const sessionIdleDays = 180;

/** Correo en minúsculas y sin espacios; null si no lo parece. */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}

/** Revisa y limpia el progreso que manda la app: solo textos con claves «rubicon:». */
export function cleanProgress(value: unknown): Datos {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new CuentaError(400, "El progreso no tiene el formato esperado.");
  const out: Datos = {};
  let size = 0;
  for (const [key, item] of Object.entries(value)) {
    if (!isProgressKey(key) || typeof item !== "string") continue;
    size += key.length + item.length;
    out[key] = item;
  }
  if (size > maxProgress) throw new CuentaError(413, "El progreso es demasiado grande para guardarlo.");
  return out;
}

export function openCuentas(db: DatabaseSync, secret: Buffer) {
  db.exec(schema);
  const mac = (kind: string, value: string) => createHmac("sha256", secret).update(kind + ":" + value).digest();
  const q = {
    code: db.prepare("select * from cuenta_codigos where correo_hash = ?"),
    putCode: db.prepare(
      `insert into cuenta_codigos (correo_hash, codigo_hash, vence, intentos, envios, ventana) values (?, ?, ?, 0, ?, ?)
       on conflict (correo_hash) do update set codigo_hash = excluded.codigo_hash, vence = excluded.vence,
         intentos = 0, envios = excluded.envios, ventana = excluded.ventana`,
    ),
    tried: db.prepare("update cuenta_codigos set intentos = intentos + 1 where correo_hash = ?"),
    dropCode: db.prepare("delete from cuenta_codigos where correo_hash = ?"),
    byEmail: db.prepare("select id from cuentas where correo_hash = ?"),
    create: db.prepare("insert into cuentas (id, correo_hash, creada, vista) values (?, ?, ?, ?)"),
    session: db.prepare(
      "select c.id, c.progreso, c.progreso_fecha, s.vista from cuenta_sesiones s join cuentas c on c.id = s.cuenta where s.token_hash = ?",
    ),
    purgeSessions: db.prepare("delete from cuenta_sesiones where vista < ?"),
    addSession: db.prepare("insert into cuenta_sesiones (token_hash, cuenta, creada, vista) values (?, ?, ?, ?)"),
    seen: db.prepare("update cuenta_sesiones set vista = ? where token_hash = ?"),
    seenAccount: db.prepare("update cuentas set vista = ? where id = ?"),
    sessions: db.prepare("select token_hash from cuenta_sesiones where cuenta = ? order by vista desc"),
    dropSession: db.prepare("delete from cuenta_sesiones where token_hash = ?"),
    progress: db.prepare("select progreso, progreso_fecha from cuentas where id = ?"),
    save: db.prepare("update cuentas set progreso = ?, progreso_fecha = ?, vista = ? where id = ?"),
    drop: db.prepare("delete from cuentas where id = ?"),
    purgeCodes: db.prepare("delete from cuenta_codigos where vence < ? and ventana < ?"),
    purgeIdle: db.prepare("delete from cuentas where vista < ?"),
  };

  function account(token: unknown, now: Date) {
    if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new CuentaError(401, "Vuelve a entrar con tu correo.");
    const hash = mac("sesion", token);
    const row = q.session.get(hash) as { id: string; vista: string } | undefined;
    if (!row) throw new CuentaError(401, "Vuelve a entrar con tu correo.");
    if (Date.parse(row.vista) < now.getTime() - sessionIdleDays * 86400000) {
      q.dropSession.run(hash);
      throw new CuentaError(401, "Vuelve a entrar con tu correo.");
    }
    return { id: row.id, hash };
  }

  function stored(id: string) {
    const row = q.progress.get(id) as { progreso: string | null; progreso_fecha: string | null };
    return row.progreso ? { datos: cleanProgress(JSON.parse(row.progreso)), fecha: row.progreso_fecha } : null;
  }

  return {
    /** Prepara un código nuevo para ese correo y lo devuelve para enviarlo. */
    code(email: string, now: Date) {
      const key = mac("correo", email);
      const t = now.getTime();
      const prev = q.code.get(key) as { envios: number; ventana: number } | undefined;
      const fresh = !prev || prev.ventana < t;
      const sends = fresh ? 1 : prev.envios + 1;
      if (sends > maxSends) throw new CuentaError(429, "Ya te enviamos varios códigos. Revisa tu correo o prueba en una hora.");
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      q.putCode.run(key, mac("codigo", code), t + codeMinutes * 60000, sends, fresh ? t + 3600000 : prev.ventana);
      return code;
    },
    /** Comprueba el código y abre una sesión; crea la cuenta la primera vez. */
    enter(email: string, code: unknown, now: Date) {
      const key = mac("correo", email);
      const row = q.code.get(key) as { codigo_hash: Uint8Array; vence: number; intentos: number } | undefined;
      const bad = "Ese código no es correcto o ya venció. Pide uno nuevo.";
      if (!row || row.vence < now.getTime() || row.intentos >= maxTries) throw new CuentaError(400, bad);
      const given = typeof code === "string" ? code.replace(/\D/g, "") : "";
      const ok = given.length === 6 && timingSafeEqual(Buffer.from(row.codigo_hash), mac("codigo", given));
      if (!ok) {
        q.tried.run(key);
        throw new CuentaError(400, row.intentos + 1 >= maxTries ? "Demasiados intentos. Pide un código nuevo." : bad);
      }
      q.dropCode.run(key);
      const day = now.toISOString();
      let id = (q.byEmail.get(key) as { id: string } | undefined)?.id;
      const created = !id;
      if (!id) {
        id = randomBytes(12).toString("base64url");
        q.create.run(id, key, day, day);
      } else {
        q.seenAccount.run(day, id);
      }
      // Diez teléfonos como máximo: el más viejo deja de estar conectado.
      const old = (q.sessions.all(id) as { token_hash: Uint8Array }[]).slice(maxSessions - 1);
      for (const s of old) q.dropSession.run(s.token_hash);
      const token = randomBytes(32).toString("base64url");
      q.addSession.run(mac("sesion", token), id, day, day);
      return { token, created, progreso: stored(id) };
    },
    read(token: unknown, now: Date) {
      const { id, hash } = account(token, now);
      q.seen.run(now.toISOString(), hash);
      q.seenAccount.run(now.toISOString(), id);
      return stored(id);
    },
    write(token: unknown, datos: unknown, now: Date) {
      const { id, hash } = account(token, now);
      const clean = cleanProgress(datos);
      const day = now.toISOString();
      q.save.run(JSON.stringify(clean), day, day, id);
      q.seen.run(day, hash);
      return { fecha: day };
    },
    leave(token: unknown, now: Date) {
      const { hash } = account(token, now);
      q.dropSession.run(hash);
    },
    remove(token: unknown, now: Date) {
      const { id } = account(token, now);
      q.drop.run(id);
    },
    /** Limpieza diaria: códigos vencidos y cuentas sin uso en dos años. */
    purge(now: Date) {
      const t = now.getTime();
      q.purgeCodes.run(t, t);
      q.purgeIdle.run(new Date(t - 730 * 86400000).toISOString());
      q.purgeSessions.run(new Date(t - sessionIdleDays * 86400000).toISOString());
    },
  };
}

export type Cuentas = ReturnType<typeof openCuentas>;

/** Envía el código. Devuelve false si el servicio de correo no lo aceptó. */
export type Mailer = (to: string, code: string) => Promise<boolean>;

export function codeEmail(code: string) {
  const text = `Tu código para guardar tu progreso en Monikul by Rubicon Lab es ${code}.

Vence en ${codeMinutes} minutos. Si no lo pediste, ignora este correo: nadie puede entrar sin el código.`;
  const html = `<p>Tu código para guardar tu progreso en Monikul by Rubicon Lab es:</p>
<p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p>
<p>Vence en ${codeMinutes} minutos. Si no lo pediste, ignora este correo: nadie puede entrar sin el código.</p>`;
  return { subject: `${code} es tu código de Monikul`, text, html };
}
