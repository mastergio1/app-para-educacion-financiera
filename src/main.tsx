import { classStart } from "./game/classroom";
import { useCaseEvidence, evidenceChecks } from "./curriculum/CaseEvidence";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createRoot } from "react-dom/client";
import monikul from "./brand/monikul.svg";
import signedMonikul from "./brand/monikul-firma.svg";
import { Fallo } from "./Fallo.tsx";
import { netCents } from "./fees";
import { localizeStrings } from "./dollarMoney";
import { useCaseMoney } from "./CurrencyChoice";
import {
  bankMasteryKey,
  ratesMasteryKey,
  fxMasteryKey,
  radarMasteryKey,
  feeDiagnosticKey,
  decisionLessonKeys,
  decisionDiagnosticKey,
  decisionMasteryKey,
  newsLessonKeys,
  newsDiagnosticKey,
  newsMasteryKey,
  instrumentLessonKeys,
  instrumentDiagnosticKey,
  instrumentMasteryKey,
  reserveLessonKeys,
  reserveMasteryKey,
  reserveDiagnosticKey,
  savingsLessonKeys,
  savingsMasteryKey,
  savingsDiagnosticKey,
  commitmentsLessonKeys,
  commitmentsMasteryKey,
  commitmentsDiagnosticKey,
  lessonMarkers,
  ledgerLessonKeys,
  ledgerMasteryKey,
  ledgerDiagnosticKey,
  milestoneKeys,
  progressKey,
  readProgress,
} from "./progress";
import { DecisionModule } from "./DecisionModule";
import { NewsModule } from "./NewsModule";
import { ReasoningPractice, practiceRoutes } from "./ReasoningPractice";
import { InstrumentsModule } from "./InstrumentsModule";
import { ReserveModule } from "./ReserveModule";
import { SavingsModule } from "./SavingsModule";
import { CommitmentsModule } from "./CommitmentsModule";
import { LedgerModule } from "./LedgerModule";
import { challenges, diagnosticFees, lessons } from "./content";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import { catalog } from "./curriculum/catalog";
import { today, useGame } from "./game/useGame";
import type { ActivityKind } from "./game/engine";
import {
  GameBar,
  MeScreen,
  RetosScreen,
  RoundScreen,
  Toasts,
  TodayCard,
  gameRoutes,
  retosRoute,
} from "./game/GameUI";
import { FirstLesson } from "./game/FirstLesson";
import { allRetosRoute } from "./game/layers.ts";
import { JoinScreen, TeacherScreen } from "./game/Classroom";
import { CommunityScreen, useCommunitySync } from "./game/Community";
import { communityEnabled, communityRoute } from "./game/communityApi";
import { readAccount, startSync } from "./game/account";
import { RatesLab, FxLab, LabNavigation, labRoutes } from "./MarketScenarios";
import { PulsePage } from "./PulsePage";
import { pulseRoute } from "./pulseCatalog";
import { PlansPage } from "./PlansPage";
import { RadarLab } from "./RadarLab";
import { BankLab } from "./BankLab";

import { LegacyLesson } from "./curriculum/LegacyLesson";
import { RoutePage } from "./curriculum/RoutePage";
import { LevelSkipScreen, PlacementScreen, levelSkipRoute, placementRoute, routeRoute } from "./curriculum/Placement";
import { PlusScreen } from "./plus/PlusScreen";
import { plusRoute, usePlusSync } from "./plus/plusApi";
import {
  Curriculum,
  CourseRoute,
  AdditionalProgress,
  CourseSummary,
  RelatedLabs,
  candidate,
  reviewMode,
} from "./curriculum/Curriculum";

import { Swarm } from "./curriculum/Swarm";
import { Icon, Labs } from "./Labs";

type Screen =
  | "labs"
  | "swarm"
  | "retos"
  | "plus"
  | "route"
  | "placement"
  | "levelSkip"
  | "fees"
  | "plans"
  | "curriculum"
  | "curriculumModule"
  | "home"
  | "lesson"
  | "challenge"
  | "diagnostic"
  | "progress"
  | "feePractice"
  | "newsPractice"
  | "pulse"
  | "radar"
  | "rates"
  | "fx"
  | "bank"
  | "ledger"
  | "commitments"
  | "savings"
  | "reserve"
  | "instruments"
  | "news"
  | "decision"
  | "me"
  | "daily"
  | "chest"
  | "review"
  | "event"
  | "season"
  | "intro"
  | "join"
  | "teacher"
  | "classRound"
  | "community";
const gameScreens: Record<string, Screen> = {
  [gameRoutes.me]: "me",
  [gameRoutes.daily]: "daily",
  [gameRoutes.chest]: "chest",
  [gameRoutes.review]: "review",
  [gameRoutes.event]: "event",
  [gameRoutes.season]: "season",
  [gameRoutes.intro]: "intro",
  [gameRoutes.pilot]: "me",
  [gameRoutes.join]: "join",
  [gameRoutes.teacher]: "teacher",
  [gameRoutes.classRound]: "classRound",
  [communityRoute]: "community",
};
const labKeys = new Set([
  bankMasteryKey,
  ratesMasteryKey,
  fxMasteryKey,
  radarMasteryKey,
]);
const labNames: Record<string, string> = {
  [bankMasteryKey]: "Laboratorio bancario",
  [ratesMasteryKey]: "Laboratorio de tasas",
  [fxMasteryKey]: "Laboratorio de devaluación",
  [radarMasteryKey]: "Radar de Carteras",
};
/** Qué actividad del juego representa un hito guardado, y su nombre visible. */
function activityOf(key: string): { kind: ActivityKind; label: string } {
  if (labKeys.has(key)) return { kind: "lab", label: labNames[key] };
  const entry = catalog.find((e) => key.startsWith(e.prefix));
  const title = entry ? entry.title : "Monikul by Rubicon Lab";
  if (key.endsWith("diagnostic")) return { kind: "diagnostic", label: "Diagnóstico" };
  if (key.endsWith("mastered")) return { kind: "mastered", label: "¡Caso superado! " + title };
  return { kind: "lesson", label: "Lección · " + title };
}
const bankRoute = labRoutes.bank;
const ledgerRoute = "#organiza-saldos";
const commitmentsRoute = "#organiza-compromisos";
const savingsRoute = "#ahorra-meta";
const reserveRoute = "#ahorra-imprevistos";
const instrumentsRoute = "#aprende-instrumentos";
const newsRoute = "#aprende-noticias";
const decisionRoute = "#practica-decision";
const radarRoute = "#radar-carteras";
const feesModule = catalog.find(entry => entry.id === "comisiones")!;
const feesRoute = feesModule.route;
const feesLabel = `Módulo ${feesModule.number} de ${catalog.length}`;
function RadarLink() {
  return (
    <a className="bank-link" href={radarRoute}>
      Abrir Radar de Carteras
    </a>
  );
}
function DecisionLink() {
  return (
    <a className="bank-link" href={decisionRoute}>
      Abrir módulo de decisión
    </a>
  );
}
function NewsLink() {
  return (
    <a className="bank-link" href={newsRoute}>
      Abrir módulo de noticias
    </a>
  );
}
function InstrumentsLink() {
  return (
    <a className="bank-link" href={instrumentsRoute}>
      Abrir módulo de instrumentos
    </a>
  );
}
function ReserveLink() {
  return (
    <a className="bank-link" href={reserveRoute}>
      Abrir módulo de imprevistos
    </a>
  );
}
function SavingsLink() {
  return (
    <a className="bank-link" href={savingsRoute}>
      Abrir módulo de metas
    </a>
  );
}
function hashScreen(): Screen {
  if (candidate && ([plusRoute, "#planes"].includes(location.hash) ||
      (!communityEnabled && location.hash === communityRoute))) return "home";
  if (location.hash === "#laboratorios") return "labs";
  if (location.hash === "#el-enjambre") return "swarm";
  if (Object.hasOwn(gameScreens, location.hash)) return gameScreens[location.hash];
  if (location.hash === "#planes") return "plans";
  if (location.hash === retosRoute || location.hash === allRetosRoute) return "retos";
  if (location.hash === plusRoute) return "plus";
  if (location.hash === routeRoute) return "route";
  if (location.hash === placementRoute) return "placement";
  if (location.hash === levelSkipRoute) return "levelSkip";
  if (location.hash === feesRoute) return "fees";
  if (location.hash === "#pensum") return "curriculum";
  if (location.hash.startsWith("#curso/"))
    return "curriculumModule";
  if (location.hash === practiceRoutes.fees) return "feePractice";
  if (location.hash === practiceRoutes.news) return "newsPractice";
  if (location.hash === "#progreso") return "progress";
  if (
    location.hash === pulseRoute ||
    location.hash.startsWith(pulseRoute + "/")
  )
    return "pulse";
  if (location.hash === radarRoute) return "radar";
  if (location.hash === labRoutes.rates) return "rates";
  if (location.hash === labRoutes.fx) return "fx";
  if (location.hash === decisionRoute) return "decision";
  if (location.hash === newsRoute) return "news";
  if (location.hash === instrumentsRoute) return "instruments";
  if (location.hash === reserveRoute) return "reserve";
  if (location.hash === savingsRoute) return "savings";
  if (location.hash === commitmentsRoute) return "commitments";
  if (location.hash === ledgerRoute || location.hash === gameRoutes.resumeLedger) return "ledger";
  return location.hash === bankRoute ? "bank" : "home";
}
function CommitmentsLink() {
  return (
    <a className="bank-link" href={commitmentsRoute}>
      Abrir módulo de compromisos
    </a>
  );
}
function LedgerLink() {
  return (
    <a className="bank-link" href={ledgerRoute}>
      Abrir módulo de saldos
    </a>
  );
}
function BankLink() {
  return (
    <a className="bank-link" href={bankRoute}>
      Abrir laboratorio bancario
    </a>
  );
}
const diagnosticKeys = new Set([
  feeDiagnosticKey,
  ledgerDiagnosticKey,
  commitmentsDiagnosticKey,
  savingsDiagnosticKey,
  reserveDiagnosticKey,
  instrumentDiagnosticKey,
  newsDiagnosticKey,
  decisionDiagnosticKey,
]);
function storedMilestones() {
  const values = new Map<string, string>();
  try {
    for (const key of milestoneKeys) {
      const value = localStorage.getItem(key);
      if (value !== null) values.set(key, value);
    }
  } catch {
    /* The lesson remains usable in memory. */
  }
  return values;
}
// Una edición defectuosa no debe impedir abrir el caso local que está fuera del lector.
class PulseBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <h1 tabIndex={-1}>El Pulso no está disponible. Puedes seguir con el caso local.</h1>
      : this.props.children;
  }
}

function Banknote() {
  return (
    <div
      className="plate"
      role="img"
      aria-label="Ilustración de un billete ficticio de quince dólares"
    >
      <div className="printmark tl" />
      <div className="printmark br" />
      <div className="banknote">
        <div className="note-frame">
          <span className="note-label">Monikul</span>
          <div className="rose" />
          <strong>15</strong>
          <span className="currency">USD</span>
          <span className="note-foot">DINERO FICTICIO</span>
          <span className="serial">RB · 000015</span>
        </div>
      </div>
    </div>
  );
}
const updateEvent = "rubicon:version-nueva";

/** Aviso de versión nueva: el avance está guardado, así que recargar no pierde nada. */
function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const show = () => setReady(true);
    window.addEventListener(updateEvent, show);
    return () => window.removeEventListener(updateEvent, show);
  }, []);
  if (!ready) return null;
  return (
    <p className="update-banner" role="status">
      Hay una versión nueva de Monikul.{" "}
      <button type="button" className="ghost" onClick={() => location.reload()}>
        Actualizar
      </button>
    </p>
  );
}

const labScreens = new Set<Screen>(["labs", "radar", "swarm", "bank", "rates", "fx"]);
const retosScreens = new Set<Screen>(["retos", "daily", "chest", "review", "event", "season", "classRound", "community"]);
/** En una ronda o en la primera lección no hay pestañas: solo la tarea. */
const focusScreens = new Set<Screen>(["intro", "placement", "levelSkip", "daily", "chest", "review", "event", "season", "classRound"]);
const meScreens = new Set<Screen>(["me", "join", "teacher", "plus", "plans"]);
function tab(screen: Screen) {
  if (screen === "pulse") return "pulse";
  if (labScreens.has(screen)) return "labs";
  if (screen === "home") return "home";
  if (retosScreens.has(screen)) return "retos";
  if (meScreens.has(screen)) return "me";
  return "route";
}
const tabs = [
  { id: "home", href: "#inicio", label: "Inicio" },
  { id: "route", href: routeRoute, label: "Aprender" },
  { id: "labs", href: "#laboratorios", label: "Laboratorios" },
  { id: "pulse", href: pulseRoute, label: "El Pulso" },
  { id: "me", href: gameRoutes.me, label: "Yo" },
] as const;
function TabBar({ current }: { current: ReturnType<typeof tab> }) {
  return (
    <nav className="tabbar" aria-label="Navegación principal">
      {tabs.map((t) => (
        <a key={t.id} href={t.href} aria-current={current === t.id ? "page" : undefined}>
          <Icon id={t.id} />
          {t.label}
        </a>
      ))}
    </nav>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>(hashScreen);
  useEffect(() => {
    const route = () => setScreen(hashScreen());
    window.addEventListener("hashchange", route);
    route();
    return () => window.removeEventListener("hashchange", route);
  }, []);
  // La pestaña lleva el título de la pantalla (ayuda al lector de pantalla y al historial).
  // Se sigue al <h1> visible, también cuando cambia dentro de una pantalla (lección a
  // lección, pregunta a pregunta) o cuando la pantalla termina de cargar después.
  useEffect(() => {
    const update = () => {
      const heading = document
        .querySelector("main h1")
        ?.textContent?.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "")
        .replace(/\s+/g, " ")
        .trim();
      const title = screen === "home" || !heading ? "Monikul by Rubicon Lab" : `${heading} · Monikul by Rubicon Lab`;
      if (document.title !== title) document.title = title;
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [screen]);
  function navigate(
    next: "home" | "route" | "fees" | "progress" | "challenge" | "lesson" | "diagnostic",
  ) {
    // Las pantallas del módulo 14 comparten su ruta: al recargar se vuelve a la portada del módulo.
    const hash =
      next === "progress"
        ? "#progreso"
        : next === "route"
          ? routeRoute
          : next === "home"
            ? ""
            : feesRoute;
    if (location.hash !== hash)
      history.pushState(null, "", location.pathname + location.search + hash);
    setScreen(next);
  }
  const [milestones, setMilestones] = useState(storedMilestones);
  const progress = readProgress((key) => milestones.get(key) ?? null);
  const game = useGame(milestones);
  useCommunitySync(game);
  usePlusSync(today());
  const availableModules = reviewMode
    ? catalog
    : catalog.filter((entry) => entry.status === "beta");
  const [canSave, setCanSave] = useState(true);
  const pendingWrites = useRef(new Map<string, string>());
  const [lesson, setLesson] = useState(0);
  const [variant, setVariant] = useState(0);
  const feeEvidence = useCaseEvidence(
    evidenceChecks.fees,
    variant,
    screen === "challenge",
  );
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"invalid" | "wrong" | "right" | null>(
    null,
  );
  const titleRef = useRef<HTMLHeadingElement>(null);
  const firstView = useRef(true);
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    titleRef.current?.focus();
    window.scrollTo(0, 0);
  }, [screen, lesson, variant]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (
        event.storageArea === localStorage &&
        (event.key === null || milestoneKeys.includes(event.key))
      ) {
        if (event.key === null) pendingWrites.current.clear();
        else if (event.newValue === null)
          pendingWrites.current.delete(event.key);
        const stored = storedMilestones();
        for (const marker of pendingWrites.current.keys()) {
          const value = stored.get(marker);
          const committed = diagnosticKeys.has(marker)
            ? value === "right" || value === "wrong"
            : value === "1";
          if (committed) pendingWrites.current.delete(marker);
        }
        setMilestones(new Map([...stored, ...pendingWrites.current]));
        setCanSave(pendingWrites.current.size === 0);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  /** `quiet`: guarda el avance sin sumar otra actividad (ya se sumó en otra pantalla). */
  function save(key: string, value = "1", quiet = false) {
    const before = milestones.get(key);
    const isNew = diagnosticKeys.has(key)
      ? before !== "right" && before !== "wrong"
      : before !== "1" && value === "1";
    if (isNew && !quiet) {
      const { kind, label } = activityOf(key);
      // El diagnóstico de cada módulo se responde una sola vez: cuenta como pregunta al primer intento.
      const pilot = diagnosticKeys.has(key) ? { asked: 1, firstTry: value === "right" ? 1 : 0 } : {};
      game.award(kind, label, pilot, new Map([[key, value]]));
    }
    const pending = pendingWrites.current;
    if (!pending.has(key)) pending.set(key, value);
    const updates = new Map(pending);
    try {
      for (const [marker, attempted] of pending) {
        let saved = attempted;
        if (diagnosticKeys.has(marker)) {
          const existing = localStorage.getItem(marker);
          if (existing === "right" || existing === "wrong") saved = existing;
        }
        localStorage.setItem(marker, saved);
        updates.set(marker, saved);
        pending.delete(marker);
      }
    } catch {
      // Keep any unwritten milestones in this tab until the next save.
    }
    setCanSave(pending.size === 0);
    setMilestones((previous) => new Map([...previous, ...updates]));
  }
  // La primera lección («¿Dónde está mi dinero?») es la lección 1 del módulo 1:
  // al terminarla, el módulo sigue en la lección 2 en vez de pedir repetirla.
  const introDone = Boolean(game.state.introDone);
  useEffect(() => {
    if (introDone && milestones.get(ledgerLessonKeys[0]) !== "1") save(ledgerLessonKeys[0], "1", true);
  }, [introDone]); // eslint-disable-line react-hooks/exhaustive-deps
  function openLesson(index: number) {
    setLesson(index);
    navigate("lesson");
  }
  function openCase(
    index: number,
    target: "challenge" | "diagnostic" = "challenge",
  ) {
    feeEvidence.reset();
    setVariant(index % challenges.length);
    setAnswer("");
    setResult(null);
    navigate(target);
  }
  function finishLesson() {
    save(progressKey + lessonMarkers[lesson]);
    if (lesson === 2) openCase(0);
    else openLesson(lesson + 1);
  }
  const isDiagnostic = screen === "diagnostic";
  const item = isDiagnostic ? diagnosticFees : challenges[variant];
  const net = netCents(item.capital, item.rate, item.fee);
  // El curso de comisiones va en la moneda del país, como los demás módulos en dólares.
  const { money: feeMoney, choice: feeChoice } = useCaseMoney(game.state.country);
  const feeLesson = localizeStrings(lessons[lesson], feeMoney.text);
  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = feeMoney.parse(answer);
    if (cents === null || feeEvidence.missing) {
      setResult("invalid");
      return;
    }
    const correct = cents === net && feeEvidence.correct;
    if (isDiagnostic) save(feeDiagnosticKey, correct ? "right" : "wrong");
    else if (correct) save(progressKey + "mastered");
    setResult(correct ? "right" : "wrong");
  }
  const read = progress.lessonsRead.filter(Boolean).length;
  const firstUnread = progress.lessonsRead.indexOf(false);
  const status = progress.mastered
    ? "¡Lo lograste!"
    : "Por practicar";
  const titleProps = { ref: titleRef, tabIndex: -1 };
  return (
    <>
      <header>
        <div className="shell nav">
          <button
            className="brand"
            aria-label="Monikul by Rubicon Lab, inicio"
            onClick={() => navigate("home")}
          >
            <img src={monikul} alt="" className="brand-main" />
            <img src={signedMonikul} alt="" className="brand-signed" />
          </button>
          {!focusScreens.has(screen) && (
            <a href={retosRoute} className="nav-retos" aria-current={tab(screen) === "retos" ? "page" : undefined}>
              <Icon id="retos" /> Retos
            </a>
          )}
          <GameBar game={game} />
        </div>
      </header>
      <main className="shell">
        <UpdateBanner />
        {candidate && <p className="small">{communityEnabled ? "Beta" : "Prueba privada"} · {screen === "pulse"
          ? "Archivo histórico y ejercicios"
          : labScreens.has(screen)
            ? "Simulaciones educativas con dinero ficticio"
            : "Todo es práctica con dinero ficticio"}</p>}
        {(!canSave || game.saveFailed) && (
          <p role="status">
            Tu navegador bloqueó el guardado. Tu avance está disponible durante
            esta sesión.
          </p>
        )}
        {screen === "home" ? (
          <TodayCard
            game={game}
            marks={milestones}
            available={availableModules}
          />
        ) : screen === "fees" ? (
          <>
            <a className="back" href={routeRoute}>
              ← Aprender
            </a>
            <section className="hero">
              <div className="intro">
                <p className="eyebrow">
                  <i /> {feesModule.pillar} · {feesLabel}
                </p>
                <h1 {...titleProps}>{feesModule.title}</h1>
                <p className="dek">
                  ¿Puedes perder dinero si vendes por más de lo que pagaste? Calcula cuánto te queda después de las comisiones.
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    firstUnread < 0 ? openCase(0) : openLesson(firstUnread)
                  }
                >
                  {read === 0
                    ? "Comenzar módulo"
                    : firstUnread < 0
                      ? "Ir a la prueba del módulo"
                      : "Continuar módulo"}{" "}
                  <span aria-hidden="true">→</span>
                </button>
                {read === 0 &&
                  !progress.mastered &&
                  !progress.feeDiagnostic && (
                    <button
                      className="textbtn fee-diagnostic"
                      onClick={() => openCase(0, "diagnostic")}
                    >
                      ¿Cuánto sé de este tema?
                    </button>
                  )}
                <a className="reason-entry" href={practiceRoutes.fees}>
                  Practicar con repreguntas
                </a>
                <p className="meta">
                  3 lecciones <span>·</span> 1 prueba
                </p>
              </div>
              <Banknote />
            </section>
            <div className="lower">
              <section>
                <h2>Dentro del módulo</h2>
                {lessons.map((row, i) => (
                  <button
                    className="row"
                    key={row.title}
                    onClick={() => openLesson(i)}
                  >
                    <span className="index">0{i + 1}</span>
                    <span>{row.title}</span>
                    <span aria-hidden="true" className="end">
                      {progress.lessonsRead[i] ? "✓" : "→"}
                    </span>
                  </button>
                ))}
              </section>
              <aside>
                <p className="eyebrow">LO QUE APRENDERÁS</p>
                <h2>Calcular el resultado neto</h2>
                <p>
                  Resuelve un caso nuevo con dinero ficticio para demostrar lo
                  aprendido.
                </p>
                <button
                  className="textbtn"
                  onClick={() => navigate("progress")}
                >
                  {status} <span aria-hidden="true">→</span>
                </button>
              </aside>
            </div>
          </>
        ) : (
          <div
            className={
              screen === "labs" ||
              screen === "swarm" ||
              screen === "plans" ||
              screen === "plus" ||
              screen === "curriculum" ||
              screen === "curriculumModule" ||
              screen === "pulse" ||
              screen === "radar" ||
              screen === "rates" ||
              screen === "fx" ||
              screen === "bank" ||
              screen === "ledger" ||
              screen === "commitments" ||
              screen === "savings" ||
              screen === "reserve" ||
              screen === "instruments" ||
              screen === "news" ||
              screen === "decision"
                ? "bank-wrap"
                : "reader"
            }
          >
            {screen === "lesson" || screen === "challenge" || screen === "diagnostic" ? (
              <button className="back" onClick={() => navigate("fees")}>
                ← Volver al módulo
              </button>
            ) : labScreens.has(screen) && screen !== "labs" ? (
              <a className="back" href="#laboratorios">← Laboratorios</a>
            ) : tab(screen) === screen ? null : (
              <button className="back" onClick={() => navigate("home")}>
                ← Volver al inicio
              </button>
            )}
            {screen === "labs" && <Labs titleRef={titleRef} />}
            {screen === "route" && (
              <RoutePage
                marks={milestones}
                available={availableModules}
                titleRef={titleRef}
                together={classStart(game.state) === "together"}
              />
            )}
            {screen === "placement" && (
              <PlacementScreen game={game} marks={milestones} available={availableModules} titleRef={titleRef} />
            )}
            {screen === "levelSkip" && (
              <LevelSkipScreen game={game} marks={milestones} available={availableModules} titleRef={titleRef} />
            )}
            {screen === "intro" && (
              <FirstLesson game={game} titleRef={titleRef} />
            )}
            {screen === "me" && (
              <MeScreen game={game} marks={milestones} available={availableModules} titleRef={titleRef} />
            )}
            {screen === "retos" && <RetosScreen game={game} marks={milestones} titleRef={titleRef} />}
            {screen === "join" && <JoinScreen game={game} titleRef={titleRef} />}
            {screen === "teacher" && <TeacherScreen game={game} titleRef={titleRef} />}
            {screen === "community" && <CommunityScreen game={game} titleRef={titleRef} />}
            {screen === "classRound" &&
              (game.state.classroom || game.state.teacher ? (
                <RoundScreen key="class" game={game} mode="class" titleRef={titleRef} marks={milestones} />
              ) : (
                <JoinScreen game={game} titleRef={titleRef} />
              ))}
            {(screen === "daily" ||
              screen === "chest" ||
              screen === "review" ||
              screen === "event" ||
              screen === "season") && (
              <RoundScreen
                key={screen}
                game={game}
                mode={screen}
                titleRef={titleRef}
                marks={milestones}
              />
            )}
            {screen === "plans" && (
              <PlansPage titleRef={titleRef} reviewMode={reviewMode} country={game.state.country} />
            )}
            {screen === "plus" && <PlusScreen game={game} titleRef={titleRef} />}
            {screen === "curriculum" && (
              <Curriculum marks={milestones} titleRef={titleRef} />
            )}
            {screen === "swarm" && <Swarm titleRef={titleRef} />}
            {screen === "curriculumModule" && (
              <CourseRoute marks={milestones} titleRef={titleRef} save={save} />
            )}
            {(screen === "feePractice" || screen === "newsPractice") && (
              <ReasoningPractice
                key={screen}
                topic={screen === "feePractice" ? "fees" : "news"}
                diagnostic={
                  screen === "feePractice"
                    ? progress.feeDiagnostic
                    : progress.newsDiagnostic
                }
                onMastered={() =>
                  save(
                    screen === "feePractice"
                      ? progressKey + "mastered"
                      : newsMasteryKey,
                  )
                }
              />
            )}
            {screen === "decision" && (
              <DecisionModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.decisionRead}
                mastered={progress.decisionMastered}
                diagnosed={progress.decisionDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(decisionDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(decisionLessonKeys[index])}
                onMastered={() => save(decisionMasteryKey)}
              />
            )}
            {screen === "news" && (
              <NewsModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.newsRead}
                mastered={progress.newsMastered}
                diagnosed={progress.newsDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(newsDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(newsLessonKeys[index])}
                onMastered={() => save(newsMasteryKey)}
              />
            )}
            {screen === "instruments" && (
              <InstrumentsModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.instrumentRead}
                mastered={progress.instrumentMastered}
                diagnosed={progress.instrumentDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(instrumentDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(instrumentLessonKeys[index])}
                onMastered={() => save(instrumentMasteryKey)}
              />
            )}
            {screen === "reserve" && (
              <ReserveModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.reserveRead}
                mastered={progress.reserveMastered}
                diagnosed={progress.reserveDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(reserveDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(reserveLessonKeys[index])}
                onMastered={() => save(reserveMasteryKey)}
              />
            )}
            {screen === "savings" && (
              <SavingsModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.savingsRead}
                mastered={progress.savingsMastered}
                diagnosed={progress.savingsDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(savingsDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(savingsLessonKeys[index])}
                onMastered={() => save(savingsMasteryKey)}
              />
            )}
            {screen === "commitments" && (
              <CommitmentsModule
                country={game.state.country}
                titleRef={titleRef}
                read={progress.commitmentsRead}
                mastered={progress.commitmentsMastered}
                diagnosed={progress.commitmentsDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(commitmentsDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(commitmentsLessonKeys[index])}
                onMastered={() => save(commitmentsMasteryKey)}
              />
            )}
            {screen === "ledger" && (
              <LedgerModule
                resume={location.hash === gameRoutes.resumeLedger}
                country={game.state.country}
                titleRef={titleRef}
                read={progress.ledgerRead}
                mastered={progress.ledgerMastered}
                diagnosed={progress.ledgerDiagnostic !== null}
                onDiagnostic={(correct) =>
                  save(ledgerDiagnosticKey, correct ? "right" : "wrong")
                }
                onLesson={(index) => save(ledgerLessonKeys[index])}
                onMastered={() => save(ledgerMasteryKey)}
              />
            )}
            {(screen === "bank" || screen === "rates" || screen === "fx") && (
              <LabNavigation current={screen} />
            )}
            {screen === "pulse" && (
              <>
                <PulseBoundary><PulsePage titleRef={titleRef} /></PulseBoundary>
                {reviewMode && (
                  <aside className="course-links">
                    <h2>Practica con un caso ficticio</h2>
                    <p>Una taquilla registró 80 pasajes en octubre y 100 en noviembre. Seis mensajes citan la misma hoja. ¿Cuántas fuentes tienes?</p>
                    <a href="#el-enjambre">Comprobar la fuente en El Enjambre</a>
                    <a href="#curso/proyecto-final/reto/a">Ir a la prueba del proyecto final</a>
                  </aside>
                )}
                <div className="course-links">
                  <a href="#aprende-noticias">Ir al módulo de noticias</a>
                  {reviewMode && (
                    <a href="#curso/sesgos">
                      Practicar sesgos con un caso ficticio
                    </a>
                  )}
                </div>
              </>
            )}
            {screen === "news" && <RelatedLabs number={19} />}
            {screen === "radar" && (
              <RadarLab
                titleRef={titleRef}
                country={game.state.country}
                onMastered={() => save(radarMasteryKey)}
              />
            )}
            {screen === "radar" && reviewMode && (
              <div className="course-links">
                <a className="curriculum-jump" href="#curso/cartera">
                  Aplicar el Radar al módulo de carteras
                </a>
                <a href="#curso/proyecto-final/reto/a">Resolver el proyecto final</a>
              </div>
            )}
            {screen === "rates" && (
              <RatesLab
                titleRef={titleRef}
                country={game.state.country}
                onMastered={() => save(ratesMasteryKey)}
              />
            )}
            {screen === "fx" && (
              <FxLab
                titleRef={titleRef}
                onMastered={() => save(fxMasteryKey)}
                country={game.state.country}
              />
            )}
            {screen === "bank" && (
              <BankLab
                titleRef={titleRef}
                country={game.state.country}
                onMastered={() => save(bankMasteryKey)}
              />
            )}
            {screen === "lesson" && (
              <article>
                {feeChoice}
                <p className="eyebrow">{feesLabel} · Lección {lesson + 1} de 3</p>
                <h1 {...titleProps}>{feeLesson.title}</h1>
                <LegacyLesson key={lesson} format={feeMoney.text} code="06" index={lesson}>
                  <p className="dek">{feeLesson.body}</p>
                  <div className="calculation">
                    <span>{feeLesson.topic} · Caso ficticio</span>
                    <strong>{feeLesson.equation}</strong>
                  </div>
                  <p>{feeLesson.takeaway}</p>

                  <button className="primary" onClick={finishLesson}>
                    {lesson === 2 ? "Ir a la prueba del módulo" : "Siguiente lección"}{" "}
                    <span aria-hidden="true">→</span>
                  </button>
                </LegacyLesson>
              </article>
            )}
            {(screen === "challenge" || isDiagnostic) && (
              <article>
                {feeChoice}
                <p className="eyebrow">
                  {feesLabel} · {isDiagnostic
                    ? "¿Cuánto sé de este tema?"
                    : "Prueba del módulo · Caso " + (variant + 1)}
                </p>
                <h1 {...titleProps}>
                  {isDiagnostic
                    ? "¿Cuál es el resultado neto?"
                    : "¿Cuánto te queda después de la comisión?"}
                </h1>
                <p>
                  Usa estos datos ficticios para calcular la ganancia o pérdida
                  neta de un período. La comisión se cobra una sola vez al
                  final.
                </p>
                <dl className="figures">
                  <div>
                    <dt>Capital inicial</dt>
                    <dd>{feeMoney.fmt(item.capital)}</dd>
                  </div>
                  <div>
                    <dt>Rendimiento</dt>
                    <dd>{item.rate / 100} %</dd>
                  </div>
                  <div>
                    <dt>Comisión fija</dt>
                    <dd>{feeMoney.fmt(item.fee)}</dd>
                  </div>
                </dl>
                {result !== "right" && result !== "wrong" ? (
                  <form onSubmit={submit}>
                    <label htmlFor="amount">Resultado neto en {feeMoney.symbol}</label>
                    <input
                      id="amount"
                      type="text"
                      autoComplete="off"
                      aria-description="Puedes escribir un signo negativo y hasta dos decimales."
                      value={answer}
                      aria-invalid={result === "invalid"}
                      aria-describedby={
                        result === "invalid" ? "amount-error" : undefined
                      }
                      onChange={(e) => {
                        setAnswer(e.target.value);
                        setResult(null);
                      }}
                    />
                    {feeEvidence.field}
                    {result === "invalid" && (
                      <p id="amount-error" role="alert">
                        {feeEvidence.missing && "Elige un fundamento. "}Escribe
                        un importe con un máximo de dos decimales.
                      </p>
                    )}
                    <button className="primary">Comprobar respuesta</button>
                  </form>
                ) : (
                  <section className="feedback" role="status">
                    {feeEvidence.feedback && (
                      <p>
                        <strong>
                          Cálculo ·{" "}
                          {feeMoney.parse(answer) === net
                            ? "correcto"
                            : "por revisar"}
                        </strong>
                      </p>
                    )}
                    {feeEvidence.feedback}
                    <h2>
                      {isDiagnostic
                        ? "Ejercicio inicial completado"
                        : result === "right"
                          ? "¡Lo lograste!"
                          : "Revisa el cálculo"}
                    </h2>
                    {isDiagnostic && (
                      <p>
                        {result === "right"
                          ? "Calculaste correctamente el resultado neto."
                          : "Conviene practicar el efecto de la comisión."}
                      </p>
                    )}
                    <p>
                      El rendimiento bruto es {feeMoney.fmt(net + item.fee)}. Al
                      descontar {feeMoney.fmt(item.fee)}, el resultado neto es{" "}
                      <strong>{feeMoney.fmt(net)}</strong>.
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        isDiagnostic
                          ? openLesson(0)
                          : result === "right"
                            ? navigate("progress")
                            : openCase(variant + 1)
                      }
                    >
                      {isDiagnostic
                        ? "Empezar las lecciones"
                        : result === "right"
                          ? "Ver mi progreso"
                          : "Probar otro caso"}
                    </button>
                    {!isDiagnostic && result === "right" && (
                      <div>
                        <BankLink />
                      </div>
                    )}
                  </section>
                )}
              </article>
            )}
            {screen === "progress" && (
              <article>
                <p className="eyebrow">APRENDER · DETALLE</p>
                <h1 {...titleProps}>Mi progreso</h1>
                <CourseSummary marks={milestones} />
                <AdditionalProgress marks={milestones} />
                <a href="#pensum" className="curriculum-jump">
                  Ver progreso por módulo en el pensum
                </a>
                <h2>{feesModule.title}</h2>
                {progress.feeDiagnostic && (
                  <p>
                    {progress.feeDiagnostic === "right"
                      ? "Calculaste bien el resultado después de las comisiones."
                      : "Repasa cómo calcular el resultado después de las comisiones."}
                  </p>
                )}
                <p>{read} de 3 lecciones completadas</p>
                <progress
                  value={read}
                  max={3}
                  aria-label="Lecciones completadas"
                />
                <div className="calculation">
                  <span>Calcular el resultado neto</span>
                  <h2>{status}</h2>
                  <p>
                    {progress.mastered
                      ? "Resolviste un caso práctico correctamente."
                      : "Haz la prueba con montos distintos a los de la lección."}
                  </p>
                </div>
                <button
                  className="primary"
                  onClick={() => openCase(progress.mastered ? 1 : 0)}
                >
                  Ir a la prueba del módulo <span aria-hidden="true">→</span>
                </button>
                <section className="bank-invite">
                  <h2>¿Dónde está mi dinero?</h2>
                  {progress.ledgerDiagnostic && (
                    <p>
                      {progress.ledgerDiagnostic === "right"
                        ? "Calculaste bien los dos saldos del ejercicio inicial."
                        : "Repasa cómo calcular los dos saldos."}
                    </p>
                  )}
                  <p>
                    {progress.ledgerRead.filter(Boolean).length} de 3 lecciones
                    de saldos completadas
                  </p>
                  <p>
                    {progress.ledgerMastered
                      ? "Reconstrucción de saldos lograda"
                      : "Reconstrucción de saldos pendiente"}
                  </p>
                  <LedgerLink />
                </section>
                <section className="bank-invite">
                  <h2>¿Qué dinero no debo comprometer?</h2>
                  {progress.commitmentsDiagnostic && (
                    <p>
                      {progress.commitmentsDiagnostic === "right"
                        ? "Acertaste en los dos criterios del ejercicio de pagos."
                        : "Repasa qué pagos debes cubrir primero."}
                    </p>
                  )}
                  <p>
                    {progress.commitmentsRead.filter(Boolean).length} de 3
                    lecciones de compromisos completadas
                  </p>
                  <p>
                    {progress.commitmentsMastered
                      ? "Priorización de pagos lograda"
                      : "Priorización de pagos pendiente"}
                  </p>
                  <CommitmentsLink />
                </section>
                <section className="bank-invite">
                  <h2>Una meta que sí puedo sostener</h2>
                  {progress.savingsDiagnostic && (
                    <p>
                      {progress.savingsDiagnostic === "right"
                        ? "Acertaste en los dos criterios del ejercicio de ahorro."
                        : "Repasa cómo ajustar tu plan de ahorro."}
                    </p>
                  )}
                  <p>
                    {progress.savingsRead.filter(Boolean).length} de 3 lecciones
                    de ahorro completadas
                  </p>
                  <p>
                    {progress.savingsMastered
                      ? "Plan de ahorro logrado"
                      : "Plan de ahorro pendiente"}
                  </p>
                  <SavingsLink />
                </section>
                <section className="bank-invite">
                  <h2>Imprevistos, inflación y acceso a mi dinero</h2>
                  {progress.reserveDiagnostic && (
                    <p>
                      {progress.reserveDiagnostic === "right"
                        ? "Acertaste en los tres criterios del ejercicio de imprevistos."
                        : "Repasa los precios y las fechas de los pagos."}
                    </p>
                  )}
                  <p>
                    {progress.reserveRead.filter(Boolean).length} de 3 lecciones
                    de imprevistos completadas
                  </p>
                  <p>
                    {progress.reserveMastered
                      ? "Manejo de la reserva logrado"
                      : "Manejo de la reserva pendiente"}
                  </p>
                  <ReserveLink />
                </section>
                <section className="bank-invite">
                  <h2>Qué estoy comprando y cómo podría perder</h2>
                  {progress.instrumentDiagnostic && (
                    <p>
                      {progress.instrumentDiagnostic === "right"
                        ? "Acertaste en los tres criterios del ejercicio sobre instrumentos."
                        : "Repasa los derechos y los riesgos de cada instrumento."}
                    </p>
                  )}
                  <p>
                    {progress.instrumentRead.filter(Boolean).length} de 3
                    lecciones de instrumentos completadas
                  </p>
                  <p>
                    {progress.instrumentMastered
                      ? "Comparación de instrumentos lograda"
                      : "Comparación de instrumentos pendiente"}
                  </p>
                  <InstrumentsLink />
                </section>
                <section className="bank-invite">
                  <h2>Una noticia no es una orden de compra</h2>
                  {progress.newsDiagnostic && (
                    <p>
                      {progress.newsDiagnostic === "right"
                        ? "Acertaste en los tres criterios del ejercicio sobre noticias."
                        : "Repasa qué puedes comprobar con cada fuente."}
                    </p>
                  )}
                  <p>
                    {progress.newsRead.filter(Boolean).length} de 3 lecciones de
                    noticias completadas
                  </p>
                  <p>
                    {progress.newsMastered
                      ? "Lectura crítica lograda"
                      : "Lectura crítica pendiente"}
                  </p>
                  <NewsLink />
                </section>
                <section className="bank-invite">
                  <h2>Mi primera decisión informada</h2>
                  {progress.decisionDiagnostic && (
                    <p>
                      {progress.decisionDiagnostic === "right"
                        ? "Acertaste en los tres criterios del ejercicio de decisión."
                        : "Repasa el objetivo y los riesgos de tu decisión."}
                    </p>
                  )}
                  <p>
                    {progress.decisionRead.filter(Boolean).length} de 3
                    lecciones de decisión completadas
                  </p>
                  <p>
                    {progress.decisionMastered
                      ? "Decisión informada lograda"
                      : "Decisión informada pendiente"}
                  </p>
                  <DecisionLink />
                </section>
                <section className="bank-invite">
                  <h2>Laboratorio bancario</h2>
                  <p>
                    {progress.bankMastered
                      ? "Diagnóstico bancario logrado"
                      : "Diagnóstico bancario pendiente"}
                  </p>
                  <p>
                    {progress.ratesMastered
                      ? "Valoración de bonos lograda"
                      : "Valoración de bonos pendiente"}
                  </p>
                  <p>
                    {progress.fxMastered
                      ? "Conversión cambiaria lograda"
                      : "Conversión cambiaria pendiente"}
                  </p>
                  <div className="lab-progress-links">
                    <BankLink />
                    <a className="bank-link" href={labRoutes.rates}>
                      Abrir escenario de tasas
                    </a>
                    <a className="bank-link" href={labRoutes.fx}>
                      Abrir escenario de devaluación
                    </a>
                  </div>
                </section>
                <section className="bank-invite">
                  <h2>Radar de Carteras</h2>
                  <p>
                    {progress.radarMastered
                      ? "Análisis de cartera logrado"
                      : "Análisis de cartera pendiente"}
                  </p>
                  <RadarLink />
                </section>
              </article>
            )}
          </div>
        )}
      </main>
      <Toasts game={game} />
      {!focusScreens.has(screen) && <TabBar current={tab(screen)} />}
      <footer className="shell">
        {screen === "me" ? (
          <img className="brand-credit" src={signedMonikul} alt="Monikul by Rubicón Lab" />
        ) : <span>Monikul</span>}
        <span>
          {screen === "plans"
            ? "Catálogo de planes"
            : screen === "pulse"
              ? "Lectura de fuentes primarias"
              : screen === "newsPractice"
                ? "Práctica con documentos ficticios"
                : "Práctica con dinero ficticio"}
        </span>
      </footer>
    </>
  );
}
// Con la cuenta de correo abierta, el avance se copia al servidor sin que haya que hacer nada.
if (readAccount()) startSync();
createRoot(document.getElementById("root")!).render(
  <Fallo>
    <App />
  </Fallo>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  // Si ya había una versión guardada y llega otra, se avisa en lugar de esperar a la tercera apertura.
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) window.dispatchEvent(new Event(updateEvent));
  });
  navigator.serviceWorker
    .register("./sw.js")
    .then((registration) => {
      // Al volver a la app después de un rato, se revisa si hay versión nueva.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") registration.update().catch(() => {});
      });
    })
    .catch(() => {
      /* The online lesson remains available. */
    });
}
