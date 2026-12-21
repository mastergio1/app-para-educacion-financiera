import { useEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { packById } from "./locale.ts";
import { nextTier, nicknameOptions, normalizeFriendCode, tiers } from "./communityRules.ts";
import {
  acceptFriend,
  addFriend,
  blockFriend,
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
  newCode,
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

/** Lo que falta para la zona de ascenso, o null si ya está dentro (o no hay zona). */
function gapToPromote(snap: Snapshot) {
  const league = snap.league;
  const me = league?.members.find((m) => m.me);
  if (!league || !me || !league.promote) return null;
  if (me.rank <= league.promote) return 0;
  return league.members[league.promote - 1].xp - me.xp + 1;
}

/** Liga en la que entra esta semana quien todavía no sumó XP (por su resultado anterior). */
function upcomingTier(snap: Snapshot) {
  const last = snap.lastWeek;
  if (!last) return null;
  return nextTier(last.tier, last.move);
}

/** Tarjeta de «Tu día»: la liga de la semana, o la invitación a la comunidad. */
export function CommunityCard() {
  const { session } = useCommunity();
  // Al volver a Retos sin recargar, puede haber nuevos ánimos aunque no haya cambiado el XP.
  useEffect(() => {
    if (communityEnabled && session?.id) void refresh(today());
  }, [session?.id]);
  if (!communityEnabled) return null;
  const snap = session?.snapshot;
  const me = snap?.league?.members.find((m) => m.me);
  const gap = snap ? gapToPromote(snap) : null;
  const upcoming = snap && !snap.league ? upcomingTier(snap) : null;
  const promoted = snap?.lastWeek?.move === "up" && upcoming !== null;
  let title = "Juega con tus amigos";
  let detail = "Liga semanal y rachas con amigos";
  let icon = "🏆";
  if (snap?.league && me) {
    icon = snap.league.icon;
    title = `Liga ${snap.league.name}`;
    detail = `Vas ${me.rank}.º de ${snap.league.members.length} · ${
      gap === 0 ? "en zona de ascenso" : gap ? `te faltan ${gap} XP para subir` : `${me.xp} XP`
    } · ${snap.daysLeft === 0 ? "cierra hoy" : `${snap.daysLeft === 1 ? "queda" : "quedan"} ${plural(snap.daysLeft, "día", "días")}`}`;
  } else if (session) {
    icon = upcoming !== null ? tiers[upcoming].icon : "🏆";
    title = promoted ? `¡Subiste a ${tiers[upcoming!].name}! 🎉` : upcoming !== null ? `Liga ${tiers[upcoming].name}` : "Liga de la semana";
    detail = "Suma XP hoy para entrar a tu grupo de la semana";
  }
  const cheers = snap?.cheers ?? [];
  return (
    <a className={promoted ? "today-next community-card today-class" : "today-next community-card"} href={communityRoute}>
      <span className="big-icon" aria-hidden="true">
        {icon}
      </span>
      <span>
        <strong>{title}</strong>
        <small>{detail}</small>
        {cheers.length > 0 && <small>💬 {cheers.join(", ")} {cheers.length === 1 ? "te animó" : "te animaron"} hoy</small>}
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

/**
 * Estado de la conexión. Los errores salen en un aviso fijo abajo de la pantalla, cerca del
 * pulgar, para que se vean aunque la acción esté al final de la página.
 */
function Status() {
  const { status, error, session } = useCommunity();
  if (status === "loading") return session?.snapshot ? null : <p className="small" aria-live="polite">Conectando…</p>;
  if (!error) return null;
  return (
    <div className="community-toast" role="alert">
      <p>
        {error}
        {status === "offline" && session?.savedAt && (
          <> Lo que ves es de las {new Date(session.savedAt).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}.</>
        )}
      </p>
      <button type="button" className="ghost" onClick={clearError} aria-label="Cerrar el aviso">
        ✕
      </button>
    </div>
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
          👋 Te invitaron con el código <strong className="class-code">{invite}</strong>. Al entrar, le enviamos tu
          solicitud de amistad.
        </p>
      )}
      <ul className="community-promises">
        <li>
          <span aria-hidden="true">🏆</span> <strong>Liga de la semana:</strong> compites por XP con hasta 15 personas de tu
          nivel. Los primeros suben de liga.
        </li>
        <li>
          <span aria-hidden="true">🔥</span> <strong>Rachas con amigos:</strong> cuentan los días seguidos que juegan los dos,
          y pueden animarse.
        </li>
        <li>
          <span aria-hidden="true">🔔</span> <strong>Avisos, si quieres:</strong> un recordatorio a la hora que elijas y,
          como mucho, uno con los ánimos de tus amigos.
        </li>
      </ul>
      <NickPicker onPick={setNickChoice} />
      <p className="small">
        No pedimos tu nombre, correo ni teléfono. En la liga, los demás ven tu apodo, tu país y tu XP de la semana. Solo
        quienes aceptes como amigos ven además tu racha y si ya jugaste hoy. Puedes salir y borrar tus datos cuando quieras.
        Si eres menor de edad, cuéntale a un adulto de tu familia que usas la comunidad.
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
  return (
    <p className={last.move === "up" ? "community-news league-up" : "community-news"}>
      {last.move === "up" && (
        <span className="league-badge" aria-hidden="true">
          {tiers[last.tier + 1].icon}
        </span>
      )}
      {text}
    </p>
  );
}

function League({ snap }: { snap: Snapshot }) {
  const league = snap.league;
  if (!league) {
    const upcoming = upcomingTier(snap);
    return (
      <section aria-labelledby="league-title" className="league">
        <h2 id="league-title">
          <span aria-hidden="true">{upcoming !== null ? tiers[upcoming].icon : "🏆"}</span>{" "}
          {upcoming !== null ? `Liga ${tiers[upcoming].name}` : "Liga de la semana"}
        </h2>
        <p>
          Suma XP esta semana para entrar a tu grupo: con un reto del día basta. La semana cierra el domingo a medianoche;
          {snap.daysLeft === 0 ? " hoy es el último día." : ` ${snap.daysLeft === 1 ? "queda" : "quedan"} ${plural(snap.daysLeft, "día", "días")} después de hoy.`}
        </p>
        <a className="primary" href="#reto">
          Jugar el reto del día
        </a>
      </section>
    );
  }
  const size = league.members.length;
  return (
    <section aria-labelledby="league-title" className="league">
      <h2 id="league-title">
        <span aria-hidden="true">{league.icon}</span> Liga {league.name}
      </h2>
      <p className="small">
        {snap.daysLeft === 0
          ? "Hoy a medianoche cierra la semana"
          : `Cierra el domingo a medianoche · ${snap.daysLeft === 1 ? "queda" : "quedan"} ${plural(snap.daysLeft, "día", "días")}`}
        {league.tier === tiers.length - 1
          ? " · es la liga más alta"
          : league.promote
            ? ` · ${league.promote === 1 ? "el primero sube" : `los ${league.promote} primeros suben`}`
            : " · con 3 personas o más, el primero sube"}
        {league.demote ? ` · los ${league.demote} últimos bajan` : ""}
      </p>
      {(() => {
        const gap = gapToPromote(snap);
        if (gap === null) return null;
        return (
          <p className="league-gap">
            {gap === 0 ? "▲ Estás en zona de ascenso: defiéndela hasta el domingo." : `Te faltan ${gap} XP para la zona de ascenso.`}
          </p>
        );
      })()}
      <ol className="league-list" role="list">
        {league.members.map((m) => {
          const zone = m.rank <= league.promote ? "up" : league.demote && m.rank > size - league.demote ? "down" : "";
          return (
            <li
              key={m.nick + m.rank}
              className={[zone, m.me ? "me" : "", m.rank === league.promote ? "zone-end" : "", league.demote && m.rank === size - league.demote ? "zone-end" : ""].join(" ").trim() || undefined}
              aria-current={m.me ? "true" : undefined}
            >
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
      {size === 1 && <p className="small">Por ahora no hay nadie más en tu grupo: se irán sumando quienes jueguen esta semana.</p>}
      <p className="small">▲ zona de ascenso{league.demote ? " · ▼ zona de descenso" : ""} · si empatan, va primero quien entró antes al grupo.</p>
    </section>
  );
}

function Friends({ snap }: { snap: Snapshot }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const [all, setAll] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const invite = invitedCode();
  // Primero a quien conviene animar (no jugó hoy), y entre ellos las rachas juntos más largas.
  const sorted = [...snap.friends].sort((a, b) => Number(a.today) - Number(b.today) || b.together - a.together);
  const shown = all ? sorted : sorted.slice(0, 5);
  const invitedAlready =
    invite &&
    (invite === snap.me.friendCode || snap.friends.some((f) => f.code === invite) || snap.pending.includes(invite));

  async function request(value: string) {
    setNote("");
    const r = await addFriend(value, today());
    if (!r) return false;
    setNote(
      r.status === "friends"
        ? "¡Ya son amigos! Aparece en tu lista."
        : "Solicitud enviada. Cuando la acepte, aparecerá en tu lista.",
    );
    return true;
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    const clean = normalizeFriendCode(code);
    if (!clean) {
      setError("Ese código no parece de amigo: es AMIGO- y 8 letras o números (sin O, I, L, 0 ni 1).");
      return;
    }
    setError("");
    if (await request(clean)) setCode("");
  }

  const inviteBlock = (
    <div className="friend-invite">
        <h3>Invitar</h3>
        <p>
          Tu código: <strong className="class-code big">{snap.me.friendCode}</strong>
        </p>
        <p className="small">
          Compártelo solo con personas que conoces. Si lo publicaste por error,{" "}
          <button
            type="button"
            className="link-button"
            onClick={() => {
              if (window.confirm("¿Cambiar tu código? El anterior deja de servir; tus amigos actuales siguen."))
                void newCode(today());
            }}
          >
            cámbialo
          </button>
          .
        </p>
        <div className="pills">
          <a className="button" href={whatsappLink(inviteText(snap.me.friendCode))} target="_blank" rel="noreferrer">
            💬 Invitar por WhatsApp
          </a>
          <button type="button" onClick={async () => setCopied(await copyText(inviteLink(snap.me.friendCode)))}>
            {copied ? "Enlace copiado ✓" : "Copiar enlace"}
          </button>
        </div>
        <form className="class-form" onSubmit={add} noValidate>
          <label htmlFor="friend-code">Código de tu amigo</label>
          <input
            id="friend-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="AMIGO-K7M2Q9XB"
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
            Enviar solicitud
          </button>
        </form>
    </div>
  );

  return (
    <section aria-labelledby="friends-title" className="friends">
      <h2 id="friends-title" ref={headingRef} tabIndex={-1}>
        Amigos
      </h2>
      {invite && !invitedAlready && (
        <div className="community-invite">
          <p>
            👋 Te invitaron con el código <strong className="class-code">{invite}</strong>.
          </p>
          <button
            className="primary"
            type="button"
            onClick={async () => {
              if (await request(invite)) dropInvite();
            }}
          >
            Enviar solicitud de amistad
          </button>
        </div>
      )}
      {snap.requests.length > 0 && (
        <div className="friend-requests">
          <h3>Quieren ser tus amigos</h3>
          <ul className="friend-list">
            {snap.requests.map((r) => (
              <li key={r.code}>
                <strong>
                  <span aria-hidden="true">{flag(r.country)}</span> {r.nick}
                </strong>
                <small>Acepta solo si sabes quién es. Si no, recházala: no podrá volver a pedírtelo.</small>
                <div className="friend-actions">
                  <button className="primary" type="button" onClick={() => void acceptFriend(r.code, today())}>
                    Aceptar
                  </button>
                  <button type="button" className="ghost" onClick={() => void blockFriend(r.code, today())}>
                    Rechazar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {snap.friends.length === 0 ? (
        <p>Todavía no tienes amigos aquí. Invita a alguien: cuando juegan los dos el mismo día, suman a su racha juntos.</p>
      ) : (
        <ul className="friend-list">
          {shown.map((f) => (
            <li key={f.code}>
              <div>
                <strong>
                  <span aria-hidden="true">{flag(f.country)}</span> {f.nick}
                </strong>
                <small>
                  🔥 {plural(f.streak, "día", "días")} · {f.today ? "ya jugó hoy ✓" : "todavía no ha jugado hoy"} · {f.weekXp} XP
                  esta semana
                </small>
                <small>
                  {f.together > 0
                    ? `🤝 Racha juntos: ${plural(f.together, "día", "días")}`
                    : "🤝 Jueguen el mismo día para empezar su racha juntos"}
                </small>
              </div>
              <div className="friend-actions">
                {f.today ? (
                  <span className="small">🎉 Ya jugó hoy</span>
                ) : f.cheered ? (
                  <span className="small">Ánimo enviado ✓</span>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    aria-label={`Animar a ${f.nick}`}
                    onClick={async () => {
                      setNote("");
                      if (await cheer(f.code, today())) setNote(`Listo: ${f.nick} verá tu ánimo.`);
                    }}
                  >
                    🔥 Animar
                  </button>
                )}
              </div>
              <details className="friend-more">
                <summary>Más opciones</summary>
                <div className="friend-actions">
                  <button
                    type="button"
                    className="ghost"
                    aria-label={`Quitar a ${f.nick} de mis amigos`}
                    onClick={async () => {
                      if (!window.confirm(`¿Quitar a ${f.nick} de tus amigos? Se pierde su racha juntos.`)) return;
                      await removeFriend(f.code, today());
                      setNote(`Quitaste a ${f.nick}.`);
                      headingRef.current?.focus();
                    }}
                  >
                    Quitar
                  </button>
                  <button
                    type="button"
                    className="ghost"
                    aria-label={`Bloquear a ${f.nick}`}
                    onClick={async () => {
                      if (!window.confirm(`¿Bloquear a ${f.nick}? Deja de ser tu amigo y no podrá volver a enviarte solicitudes.`)) return;
                      await blockFriend(f.code, today());
                      setNote(`Bloqueaste a ${f.nick}.`);
                      headingRef.current?.focus();
                    }}
                  >
                    Bloquear
                  </button>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {sorted.length > 5 && (
        <button type="button" className="ghost" onClick={() => setAll((v) => !v)}>
          {all ? "Ver menos" : `Ver los ${sorted.length} amigos`}
        </button>
      )}
      {snap.friends.length <= 1 && inviteBlock}
      {snap.pending.length > 0 && (
        <div className="friend-pending">
          <h3>Solicitudes enviadas</h3>
          <ul>
            {snap.pending.map((c) => (
              <li key={c}>
                <span className="class-code">{c}</span> · esperando que acepte{" "}
                <button type="button" className="link-button" onClick={() => void removeFriend(c, today())}>
                  Cancelar
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="small" aria-live="polite">
        {note}
      </p>
      {snap.friends.length > 1 && inviteBlock}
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
        <p>En iPhone, los avisos funcionan con la app instalada: toca Compartir (el cuadrado con la flecha) → «Agregar a pantalla de inicio» y ábrela desde ahí. Necesita iOS 16.4 o
          más reciente.</p>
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
          <p>
            Un recordatorio al día, a la hora que elijas y solo si ese día todavía no jugaste. Y, como mucho, un aviso al día
            cuando un amigo te anima.
          </p>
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
          {renaming ? "Cancelar" : "Cambiar apodo"}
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
          El servidor guarda tu apodo, tu país y tu zona horaria, los días que juegas con su XP, tu racha, tus amigos y
          solicitudes, los ánimos (7 días), tu liga de cada semana (8 semanas) y, si activas avisos, la hora y un identificador
          técnico del navegador para enviarlos (no es tu dirección). No guarda tu nombre, ni tu correo, ni tus respuestas. Los días de hace más de 400 días se borran
          solos, y si no usas la comunidad en 6 meses se borra tu perfil.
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
