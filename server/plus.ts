/**
 * Rubicon Plus en el servidor: cuentas anónimas con clave de recuperación, códigos prepagados
 * y comprobantes firmados. Usa la misma base SQLite que la comunidad, en tablas propias.
 *
 * Una cuenta Plus no pide nombre, correo ni teléfono: se identifica con su clave «PLUS-…»,
 * que la app guarda y que la persona puede anotar para recuperar Plus en otro teléfono.
 * Se guarda solo el hash de la clave.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { addDays } from "../src/game/engine.ts";
import { extend, formatRandom, planDays } from "../src/plus/plusRules.ts";
import type { PaidPlan, PlusEntitlement, PlusPlan, PlusSource } from "../src/plus/plusRules.ts";

const schema = `
create table if not exists plus_accounts (
  id text primary key,
  key_hash blob not null unique,
  plan text not null,
  until text not null,
  source text not null,
  trial_used integer not null default 0,
  created text not null,
  last_seen text not null
);
create table if not exists plus_codes (
  code_hash blob primary key,
  plan text not null,
  days integer not null,
  batch text not null,
  created text not null,
  used_by text references plus_accounts(id) on delete set null,
  used_on text
);
create index if not exists plus_codes_batch on plus_codes (batch);
create index if not exists plus_accounts_seen on plus_accounts (last_seen);
`;

interface Account {
  id: string;
  plan: PlusPlan;
  until: string;
  source: PlusSource;
  trial_used: number;
}

const hash = (value: string) => createHash("sha256").update(value).digest();
const random = (n: number) => new Uint8Array(randomBytes(n));

export class PlusError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function openPlus(db: DatabaseSync, secret: Buffer) {
  db.exec(schema);
  const q = {
    byKey: db.prepare("select id, plan, until, source, trial_used from plus_accounts where key_hash = ?"),
    insert: db.prepare(
      "insert into plus_accounts (id, key_hash, plan, until, source, trial_used, created, last_seen) values (?, ?, ?, ?, ?, ?, ?, ?)",
    ),
    set: db.prepare("update plus_accounts set plan = ?, until = ?, source = ?, trial_used = ?, last_seen = ? where id = ?"),
    touch: db.prepare("update plus_accounts set last_seen = ? where id = ? and last_seen <> ?"),
    code: db.prepare("select plan, days, used_on from plus_codes where code_hash = ?"),
    useCode: db.prepare("update plus_codes set used_by = ?, used_on = ? where code_hash = ? and used_on is null"),
    addCode: db.prepare("insert into plus_codes (code_hash, plan, days, batch, created) values (?, ?, ?, ?, ?)"),
    batches: db.prepare(
      "select batch, plan, count(*) as total, count(used_on) as used, min(created) as created from plus_codes group by batch, plan order by created, batch",
    ),
    counts: db.prepare(
      "select count(*) as accounts, coalesce(sum(trial_used), 0) as trials, coalesce(sum(case when source = 'codigo' then 1 else 0 end), 0) as paid from plus_accounts",
    ),
    purge: db.prepare("delete from plus_accounts where until < ? and last_seen < ?"),
  };

  function transaction<T>(fn: () => T): T {
    db.exec("begin immediate");
    try {
      const value = fn();
      db.exec("commit");
      return value;
    } catch (error) {
      db.exec("rollback");
      throw error;
    }
  }

  const entitlement = (a: Account): PlusEntitlement => ({
    plan: a.plan,
    until: a.until,
    source: a.source,
    trialUsed: a.trial_used === 1,
  });

  /**
   * Comprobante firmado: dice hasta cuándo hay Plus. La app lo guarda para funcionar sin conexión
   * y el servidor lo acepta de vuelta sin consultar la base (por ejemplo, para los informes completos).
   */
  function receipt(a: Account, day: string) {
    const payload = Buffer.from(JSON.stringify({ v: 1, a: a.id, p: a.plan, u: a.until, d: day })).toString("base64url");
    const sig = createHmac("sha256", secret).update(payload).digest("base64url");
    return `${payload}.${sig}`;
  }

  function verify(value: unknown, day: string): { account: string; until: string } | null {
    if (typeof value !== "string" || value.length > 400) return null;
    const [payload, sig] = value.split(".");
    if (!payload || !sig) return null;
    const expected = createHmac("sha256", secret).update(payload).digest();
    const given = Buffer.from(sig, "base64url");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      if (data.v !== 1 || typeof data.a !== "string" || typeof data.u !== "string") return null;
      return day <= data.u ? { account: data.a, until: data.u } : null;
    } catch {
      return null;
    }
  }

  function find(key: string, day: string) {
    const a = q.byKey.get(hash(key)) as Account | undefined;
    if (a) q.touch.run(day, a.id, day);
    return a ?? null;
  }

  const view = (a: Account, day: string) => ({ ...entitlement(a), receipt: receipt(a, day) });

  function create(plan: PlusPlan, until: string, source: PlusSource, trial: boolean, day: string) {
    const key = formatRandom("PLUS", random);
    const id = randomBytes(9).toString("base64url");
    q.insert.run(id, hash(key), plan, until, source, trial ? 1 : 0, day, day);
    return { key, account: { id, plan, until, source, trial_used: trial ? 1 : 0 } as Account };
  }

  return {
    /** Estado de una cuenta, o null si la clave no existe. */
    status(key: string, day: string) {
      const a = find(key, day);
      return a ? view(a, day) : null;
    },

    /** Prueba de 7 días: crea la cuenta o la usa una sola vez en una cuenta que nunca la tuvo. */
    trial(key: string | null, day: string) {
      return transaction(() => {
        const until = addDays(day, planDays.prueba - 1);
        if (!key) {
          const made = create("prueba", until, "prueba", true, day);
          return { key: made.key, state: view(made.account, day) };
        }
        const a = find(key, day);
        if (!a) throw new PlusError(404, "No encontramos esa clave Plus.");
        if (a.trial_used) throw new PlusError(409, "Ya usaste tu prueba gratis. Puedes seguir con un código Plus.");
        if (a.until >= day) throw new PlusError(409, "Ya tienes Plus activo: la prueba no hace falta.");
        const next: Account = { ...a, plan: "prueba", until, source: "prueba", trial_used: 1 };
        q.set.run(next.plan, next.until, next.source, 1, day, a.id);
        return { key: null, state: view(next, day) };
      });
    },

    /** Activa un código prepagado. Sin clave, crea la cuenta. Un código sirve una sola vez. */
    redeem(code: string, key: string | null, day: string) {
      return transaction(() => {
        const codeHash = hash(code);
        const row = q.code.get(codeHash) as { plan: PaidPlan; days: number; used_on: string | null } | undefined;
        if (!row) throw new PlusError(404, "No encontramos ese código. Revisa que esté bien escrito.");
        if (row.used_on) throw new PlusError(409, "Ese código ya se usó. Cada código sirve una sola vez.");
        let account: Account;
        let newKey: string | null = null;
        if (key) {
          const a = find(key, day);
          if (!a) throw new PlusError(404, "No encontramos esa clave Plus.");
          account = { ...a, plan: row.plan, until: extend(a.until, day, row.days), source: "codigo" };
          q.set.run(account.plan, account.until, account.source, account.trial_used, day, account.id);
        } else {
          const made = create(row.plan, extend(null, day, row.days), "codigo", false, day);
          account = made.account;
          newKey = made.key;
        }
        if (q.useCode.run(account.id, day, codeHash).changes !== 1)
          throw new PlusError(409, "Ese código ya se usó. Cada código sirve una sola vez.");
        return { key: newKey, state: view(account, day) };
      });
    },

    verify,

    /**
     * Crea códigos nuevos (para el script de ventas), o registra los ya escritos en `given` (por
     * ejemplo, impresos en tarjetas de regalo). Solo se guarda su hash: se muestran una vez.
     */
    makeCodes(plan: PaidPlan, count: number, batch: string, day: string, given: string[] = []) {
      return transaction(() => {
        const list: string[] = [];
        for (let i = 0; i < (given.length || count); i++) {
          const code = given[i] ?? formatRandom("RUB", random);
          q.addCode.run(hash(code), plan, planDays[plan], batch, day);
          list.push(code);
        }
        return list;
      });
    },

    /** Conteos anónimos: lotes de códigos (cuántos se usaron), cuentas, pruebas y pagos. */
    summary() {
      return {
        batches: q.batches.all() as { batch: string; plan: string; total: number; used: number; created: string }[],
        ...(q.counts.get() as { accounts: number; trials: number; paid: number }),
      };
    },

    /** Borra cuentas vencidas hace más de 400 días y sin uso en ese tiempo. */
    purge(day: string) {
      const old = addDays(day, -400);
      q.purge.run(old, old);
    },
  };
}

export type Plus = ReturnType<typeof openPlus>;
