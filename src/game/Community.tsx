import { useEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { packById } from "./locale.ts";
import { nicknameOptions, normalizeFriendCode, tiers } from "./communityRules.ts";
import {
  addFriend,
  cheer,
  clearError,
  communityEnabled,
  communityRoute,
  disablePush,
  enablePush,
  inviteLink,
  inviteText,
  join,
  leave,
  pushSupport,
  refresh,
  removeFriend,
  setNick,
  sync,
  useCommunity,
} from "./communityApi.ts";
import type { Snapshot } from "./communityApi.ts";
import { whatsappLink } from "./social.ts";
import { today } from "./useGame.ts";
import type { Game } from "./useGame.ts";

type TitleRef = RefObject<HTMLHeadingElement | null>;

const flag = (country: string) => packById(country).flag;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Código que llegó en una invitación (`?amigo=AMIGO-XXXXX#comunidad`). */
function invitedCode() {
  const raw = new URLSearchParams(location.search).get("amigo");
  return raw ? normalizeFriendCode(raw) : null;
}

function dropInvite() {
  const params = new URLSearchParams(location.search);
  params.delete("amigo");
  const query = params.toString();
  history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Mantiene la comunidad al día: al abrir la app y después de cada actividad (con una pausa
 * corta para juntar varias), manda los días jugados y su XP. Sin servidor o sin perfil, no hace nada.
 */
export function useCommunitySync(game: Game) {
  const community = useCommunity();
  const joined = Boolean(community.session);
  const { xp, activeDays } = game.state;
  const stateRef = useRef(game.state);
  stateRef.current = game.state;
  useEffect(() => {
    if (!communityEnabled || !joined) return;
    const timer = window.setTimeout(() => void sync(stateRef.current, today()), 1200);
    return () => window.clearTimeout(timer);
  }, [joined, xp, activeDays.length]);
}

/** Tarjeta de «Tu día»: la liga de la semana, o la invitación a la comunidad. */
export function CommunityCard() {
  const { session } = useCommunity();
  if (!communityEnabled) return null;
  const snap = session?.snapshot;
  const me = snap?.league?.members.find((m) => m.me);
  return (
    <a className="today-next community-card" href={communityRoute}>
      <span className="big-icon" aria-hidden="true">
        {snap?.league ? snap.league.icon : "🏆"}
      </span>
      <span>
        <strong>{snap?.league ? `Liga ${snap.league.name}` : session ? "Liga de la semana" : "Juega con tus amigos"}</strong>
        <small>
          {snap?.league && me
            ? `Vas ${me.rank}.º de ${snap.league.members.length} · ${me.xp} XP · ${plural(snap.daysLeft, "día", "días")} más`
            : session
              ? "Suma XP hoy para entrar a tu grupo"
              : "Liga semanal y rachas con amigos"}
        </small>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function NickPicker({ onPick, current }: { onPick: (nick: string) => void; current?: string }) {
  const [options, setOptions] = useState(() => nicknameOptions().filter((n) => n !== current));
  const [chosen, setChosen] = useState(options[0]);
  useEffect(() => onPick(chosen), [chosen, onPick]);
  return (
    <fieldset className="nick-picker">
      <legend>Elige tu apodo</legend>
      {options.map((nick) => (
        <label key={nick} className={nick === chosen ? "picked" : undefined}>
          <input type="radio" name="apodo" value={nick} checked={nick === chosen} onChange={() => setChosen(nick)} />
          {nick}
        </label>
      ))}
      <button
        type="button"
        className="ghost"
        onClick={() => {
          const next = nicknameOptions().filter((n) => n !== current);
          setOptions(next);
          setChosen(next[0]);
        }}
      >
        Ver otros apodos
      </button>
    </fieldset>
  );
}

function Status() {
  const { status, error, session } = useCommunity();
  if (status === "loading") return <p className="small" aria-live="polite">Conectando…</p>;
  if (!error) return null;
  return (
    <p className="community-error" role="alert">
      {error}
      {status === "offline" && session?.savedAt && (
        <> Lo que ves es de las {new Date(session.savedAt).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}.</>
      )}
    </p>
  );
}

function Welcome({ game, titleRef }: { game: Game; titleRef: TitleRef }) {
  const [nick, setNickChoice] = useState("");
  const invite = invitedCode();
  async function submit(event: FormEvent) {
    event.preventDefault();
    const done = await join(nick, game.state.country, today());
    if (!done) return;
    if (invite && (await addFriend(invite, today()))) dropInvite();
  }
  return (
    <form className="community" onSubmit={submit}>
      <p className="eyebrow">
        <i /> COMUNIDAD
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        Juega con tus amigos
      </h1>
      {invite && (
        <p className="community-invite">
          👋 Un amigo te invitó con el código <strong className="class-code">{invite}</strong>. Al entrar, quedan conectados.
        </p>
      )}
      <ul className="community-promises">
        <li>
          <span aria-hidden="true">🏆</span> <strong>Liga de la semana:</strong> compites por XP con hasta 15 personas de tu
          nivel. Los 3 primeros suben de liga.
        </li>
        <li>
          <span aria-hidden="true">🔥</span> <strong>Rachas con amigos:</strong> cuentan los días seguidos que juegan los dos,
          y pueden animarse.
        </li>
        <li>
          <span aria-hidden="true">🔔</span> <strong>Un aviso al día</strong> a la hora que elijas, si quieres.
        </li>
      </ul>
      <NickPicker onPick={setNickChoice} />
      <p className="small">
        No pedimos tu nombre, correo ni teléfono. Los demás ven solo tu apodo, tu país, tu racha y tu XP de la semana. Puedes
        salir y borrar tus datos cuando quieras.
      </p>
      <Status />
      <button className="primary" type="submit" disabled={!nick}>
        Entrar a la comunidad
      </button>
    </form>
  );
}

function LastWeek({ snap }: { snap: Snapshot }) {
  const last = snap.lastWeek;
  if (!last) return null;
  const next = tiers[last.move === "up" ? last.tier + 1 : last.move === "down" ? last.tier - 1 : last.tier].name;
  const text =
    last.move === "up"
      ? `La semana pasada quedaste ${last.rank}.º en ${last.name}: ¡subiste a ${next}! 🎉`
      : last.move === "down"
        ? `La semana pasada quedaste ${last.rank}.º en ${last.name} y bajaste a ${next}. Esta semana puedes volver a subir.`
        : `La semana pasada quedaste ${last.rank}.º de ${last.size} en ${last.name}.`;
  return <p className="community-news">{text}</p>;
}

function League({ snap }: { snap: Snapshot }) {
  const league = snap.league;
  if (!league)
    return (
      <section aria-labelledby="league-title" className="league">
        <h2 id="league-title">🏆 Liga de la semana</h2>
        <p>
          Suma XP esta semana para entrar a tu grupo: con un reto del día basta. La semana cierra el domingo; quedan{" "}
          {plural(snap.daysLeft, "día", "días")} más después de hoy.
        </p>
        <a className="primary" href="#reto">
          Jugar el reto del día
        </a>
      </section>
    );
  const size = league.members.length;
  return (
    <section aria-labelledby="league-title" className="league">
      <h2 id="league-title">
        <span aria-hidden="true">{league.icon}</span> Liga {league.name}
      </h2>
      <p className="small">
        {snap.daysLeft === 0 ? "Hoy cierra la semana" : `Cierra el domingo · ${plural(snap.daysLeft, "día", "días")} más`}
        {league.promote ? ` · los ${league.promote} primeros suben` : " · es la liga más alta"}
        {league.demote ? ` · los ${league.demote} últimos bajan` : ""}
      </p>
      <ol className="league-list">
        {league.members.map((m) => {
          const zone = m.rank <= league.promote ? "up" : league.demote && m.rank > size - league.demote ? "down" : "";
          return (
            <li key={m.nick + m.rank} className={[zone, m.me ? "me" : ""].join(" ").trim() || undefined}>
              <span className="rank">{m.rank}.º</span>
              <span className="who">
                <span aria-hidden="true">{flag(m.country)}</span> {m.nick}
                {m.me && <strong> (tú)</strong>}
                {zone === "up" && <span className="sr-only"> · zona de ascenso</span>}
                {zone === "down" && <span className="sr-only"> · zona de descenso</span>}
              </span>
              <span className="xp">{m.xp} XP</span>
            </li>
          );
        })}
      </ol>
      {size === 1 && <p className="small">Por ahora estás solo en tu grupo: se irán sumando quienes jueguen esta semana.</p>}
    </section>
  );
}

function Friends({ snap }: { snap: Snapshot }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [cheered, setCheered] = useState("");
  const invite = invitedCode();
  const invitedAlready = invite && (invite === snap.me.friendCode || snap.friends.some((f) => f.code === invite));

  async function add(event: FormEvent) {
    event.preventDefault();
    const clean = normalizeFriendCode(code);
    if (!clean) {
      setError("Ese código no parece de amigo: es AMIGO- y 5 letras o números (sin O, I, L, 0 ni 1).");
      return;
    }
    setError("");
    const done = await addFriend(clean, today());
    if (done) setCode("");
  }

  return (
    <section aria-labelledby="friends-title" className="friends">
      <h2 id="friends-title">Amigos</h2>
      {invite && !invitedAlready && (
        <div className="community-invite">
          <p>
            👋 Te invitaron con el código <strong className="class-code">{invite}</strong>.
          </p>
          <button
            className="primary"
            type="button"
            onClick={async () => {
              if (await addFriend(invite, today())) dropInvite();
            }}
          >
            Agregar a mis amigos
          </button>
        </div>
      )}
      {snap.friends.length === 0 ? (
        <p>Todavía no tienes amigos aquí. Invita a alguien: cuando juegan los dos el mismo día, suman a su racha juntos.</p>
      ) : (
        <ul className="friend-list">
          {snap.friends.map((f) => (
            <li key={f.code}>
              <div>
                <strong>
                  <span aria-hidden="true">{flag(f.country)}</span> {f.nick}
                </strong>
                <small>
                  🔥 {plural(f.streak, "día", "días")} · {f.today ? "ya jugó hoy ✓" : "aún no juega hoy"} · {f.weekXp} XP esta
                  semana
                </small>
                <small>
                  {f.together > 0 ? `🤝 Racha juntos: ${plural(f.together, "día", "días")}` : "🤝 Jueguen el mismo día para empezar su racha juntos"}
                </small>
              </div>
              <div className="friend-actions">
                {!f.today &&
                  (f.cheered ? (
                    <span className="small">Animado ✓</span>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await cheer(f.code, today());
                        if (r) setCheered(r.sent ? `Le avisamos a ${f.nick}.` : `${f.nick} lo verá al abrir la app.`);
                      }}
                    >
                      Animar
                    </button>
                  ))}
                <button
                  type="button"
                  className="ghost"
                  aria-label={`Quitar a ${f.nick} de mis amigos`}
                  onClick={() => {
                    if (window.confirm(`¿Quitar a ${f.nick} de tus amigos? Se pierde su racha juntos.`)) void removeFriend(f.code, today());
                  }}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="small" aria-live="polite">
        {cheered}
      </p>
      <h3>Invitar</h3>
      <p>
        Tu código: <strong className="class-code big">{snap.me.friendCode}</strong>
      </p>
      <div className="pills">
        <a className="button" href={whatsappLink(inviteText(snap.me.friendCode))} target="_blank" rel="noreferrer">
          💬 Invitar por WhatsApp
        </a>
        <button
          type="button"
          onClick={async () => setCopied(await copyText(inviteLink(snap.me.friendCode)))}
        >
          {copied ? "Enlace copiado ✓" : "Copiar enlace"}
        </button>
      </div>
      <form className="class-form" onSubmit={add} noValidate>
        <label htmlFor="friend-code">Código de tu amigo</label>
        <input
          id="friend-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="AMIGO-K7M2Q"
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "friend-code-error" : undefined}
        />
        {error && (
          <p id="friend-code-error" className="community-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" type="submit">
          Agregar
        </button>
      </form>
    </section>
  );
}

function Notices({ snap, game }: { snap: Snapshot; game: Game }) {
  const support = pushSupport();
  const [time, setTime] = useState(snap.me.reminder ?? game.state.reminder ?? "19:00");
  const [editing, setEditing] = useState(false);
  const on = snap.me.notifications;
  return (
    <section aria-labelledby="notices-title">
      <h2 id="notices-title">Avisos</h2>
      {support === "install" ? (
        <p>En iPhone, los avisos funcionan con la app instalada: toca Compartir → «Agregar a inicio» y ábrela desde ahí.</p>
      ) : support === "no" ? (
        <p>Este navegador no permite avisos. Puedes usar el recordatorio en tu calendario desde «Yo».</p>
      ) : on && !editing ? (
        <>
          <p>
            🔔 Avisos activados a las <strong>{snap.me.reminder}</strong>, solo los días que todavía no juegas. También te
            llegan los ánimos de tus amigos.
          </p>
          <div className="pills">
            <button type="button" onClick={() => setEditing(true)}>
              Cambiar la hora
            </button>
            <button type="button" className="ghost" onClick={() => void disablePush(today())}>
              Desactivar avisos
            </button>
          </div>
        </>
      ) : (
        <form
          className="class-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await enablePush(time, today())) {
              game.update((s) => ({ ...s, reminder: time }));
              setEditing(false);
            }
          }}
        >
          <p>Un aviso al día, a la hora que elijas, solo si ese día todavía no jugaste. Nada más.</p>
          <label htmlFor="notice-time">Hora del aviso</label>
          <input id="notice-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          <button className="primary" type="submit">
            {on ? "Guardar la hora" : "Activar avisos"}
          </button>
        </form>
      )}
    </section>
  );
}

function Joined({ snap, game, titleRef }: { snap: Snapshot; game: Game; titleRef: TitleRef }) {
  const [renaming, setRenaming] = useState(false);
  const [nick, setNickChoice] = useState("");
  return (
    <article className="community">
      <p className="eyebrow">
        <i /> COMUNIDAD
      </p>
      <h1 ref={titleRef} tabIndex={-1}>
        <span aria-hidden="true">{flag(snap.me.country)}</span> {snap.me.nick}
      </h1>
      <p className="small">
        {snap.me.weekXp} XP esta semana ·{" "}
        <button type="button" className="link-button" onClick={() => setRenaming((v) => !v)}>
          {renaming ? "Dejar mi apodo" : "Cambiar apodo"}
        </button>
      </p>
      {renaming && (
        <form
          className="class-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await setNick(nick, today())) setRenaming(false);
          }}
        >
          <NickPicker onPick={setNickChoice} current={snap.me.nick} />
          <button className="primary" type="submit">
            Usar este apodo
          </button>
        </form>
      )}
      <Status />
      {snap.cheers.length > 0 && (
        <p className="community-news">
          💬 {snap.cheers.join(", ")} {snap.cheers.length === 1 ? "te animó" : "te animaron"} hoy a mantener tu racha.
        </p>
      )}
      <LastWeek snap={snap} />
      <League snap={snap} />
      <Friends snap={snap} />
      <Notices snap={snap} game={game} />
      <details className="community-data">
        <summary>Tus datos en la comunidad</summary>
        <p>
          El servidor guarda tu apodo, tu país, los días que juegas con su XP, tu racha, tus amigos y, si activas avisos, la
          hora y la dirección para enviarlos. No guarda tu nombre, ni tu correo, ni tus respuestas. Los días de hace más de
          400 días se borran solos.
        </p>
        <button
          type="button"
          className="ghost"
          onClick={async () => {
            if (window.confirm("¿Salir de la comunidad? Se borran tu perfil, tus amigos y tu liga del servidor. Tu progreso en este teléfono no se toca."))
              await leave();
          }}
        >
          Salir y borrar mis datos
        </button>
      </details>
    </article>
  );
}

export function CommunityScreen({ game, titleRef }: { game: Game; titleRef: TitleRef }) {
  const { session } = useCommunity();
  const joined = Boolean(session);
  // Al abrir la pantalla se trae lo último; si no hay conexión, queda lo guardado.
  useEffect(() => {
    clearError();
    if (joined) void refresh(today());
  }, [joined]);
  // Al entrar o salir, el foco va al nuevo título.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    titleRef.current?.focus();
  }, [joined, titleRef]);

  if (!communityEnabled)
    return (
      <article className="community">
        <h1 ref={titleRef} tabIndex={-1}>
          Comunidad
        </h1>
        <p>Esta versión de la app funciona sin servidor: la comunidad no está disponible aquí.</p>
      </article>
    );
  if (!session) return <Welcome game={game} titleRef={titleRef} />;
  if (!session.snapshot)
    return (
      <article className="community">
        <h1 ref={titleRef} tabIndex={-1}>
          Comunidad
        </h1>
        <Status />
      </article>
    );
  return <Joined snap={session.snapshot} game={game} titleRef={titleRef} />;
}
