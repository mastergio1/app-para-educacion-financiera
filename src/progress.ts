import { newMilestones } from "./curriculum/catalog.ts";
export const progressKey = "rubicon:comisiones:v1:";
export const feeDiagnosticKey = progressKey + "diagnostic";
export const bankMasteryKey = "rubicon:banco:v1:mastered";
export const ratesMasteryKey = "rubicon:tasas:v1:mastered";
export const fxMasteryKey = "rubicon:devaluacion:v1:mastered";
export const radarMasteryKey = "rubicon:radar:v1:mastered";
export const ledgerPrefix = "rubicon:saldos:v1:";
export const lessonMarkers = ["lesson-1", "lesson-2", "lesson-3"] as const;
export const ledgerLessonKeys = lessonMarkers.map(
  (marker) => ledgerPrefix + marker,
);
export const ledgerMasteryKey = ledgerPrefix + "mastered";
export const ledgerDiagnosticKey = ledgerPrefix + "diagnostic";
const commitmentsPrefix = "rubicon:compromisos:v1:";
export const commitmentsLessonKeys = lessonMarkers.map(
  (marker) => commitmentsPrefix + marker,
);
export const commitmentsMasteryKey = commitmentsPrefix + "mastered";
export const commitmentsDiagnosticKey = commitmentsPrefix + "diagnostic";
const savingsPrefix = "rubicon:ahorro:v1:";
export const savingsLessonKeys = lessonMarkers.map(
  (marker) => savingsPrefix + marker,
);
export const savingsMasteryKey = savingsPrefix + "mastered";
export const savingsDiagnosticKey = savingsPrefix + "diagnostic";
const reservePrefix = "rubicon:imprevistos:v1:";
export const reserveLessonKeys = lessonMarkers.map(
  (marker) => reservePrefix + marker,
);
export const reserveMasteryKey = reservePrefix + "mastered";
export const reserveDiagnosticKey = reservePrefix + "diagnostic";
const instrumentPrefix = "rubicon:instrumentos:v1:";
export const instrumentLessonKeys = lessonMarkers.map(
  (marker) => instrumentPrefix + marker,
);
export const instrumentMasteryKey = instrumentPrefix + "mastered";
export const instrumentDiagnosticKey = instrumentPrefix + "diagnostic";
const newsPrefix = "rubicon:noticias:v1:";
export const newsLessonKeys = lessonMarkers.map(
  (marker) => newsPrefix + marker,
);
export const newsMasteryKey = newsPrefix + "mastered";
export const newsDiagnosticKey = newsPrefix + "diagnostic";
const decisionPrefix = "rubicon:decision:v1:";
export const decisionLessonKeys = lessonMarkers.map(
  (marker) => decisionPrefix + marker,
);
export const decisionMasteryKey = decisionPrefix + "mastered";
export const decisionDiagnosticKey = decisionPrefix + "diagnostic";
export const milestoneKeys = [
  ...newMilestones,
  ...lessonMarkers.map((marker) => progressKey + marker),
  progressKey + "mastered",
  feeDiagnosticKey,
  bankMasteryKey,
  ratesMasteryKey,
  fxMasteryKey,
  radarMasteryKey,
  ...ledgerLessonKeys,
  ledgerMasteryKey,
  ledgerDiagnosticKey,
  ...commitmentsLessonKeys,
  commitmentsMasteryKey,
  commitmentsDiagnosticKey,
  ...savingsLessonKeys,
  savingsMasteryKey,
  savingsDiagnosticKey,
  ...reserveLessonKeys,
  reserveMasteryKey,
  reserveDiagnosticKey,
  ...instrumentLessonKeys,
  instrumentMasteryKey,
  instrumentDiagnosticKey,
  ...newsLessonKeys,
  newsMasteryKey,
  newsDiagnosticKey,
  ...decisionLessonKeys,
  decisionMasteryKey,
  decisionDiagnosticKey,
];
export function readProgress(read: (key: string) => string | null) {
  const done = (key: string) => read(key) === "1";
  const diagnostic = (key: string): "right" | "wrong" | null => {
    const value = read(key);
    return value === "right" || value === "wrong" ? value : null;
  };
  return {
    lessonsRead: lessonMarkers.map((marker) => done(progressKey + marker)),
    mastered: done(progressKey + "mastered"),
    feeDiagnostic: diagnostic(feeDiagnosticKey),
    bankMastered: done(bankMasteryKey),
    ratesMastered: done(ratesMasteryKey),
    fxMastered: done(fxMasteryKey),
    radarMastered: done(radarMasteryKey),
    ledgerRead: ledgerLessonKeys.map(done),
    ledgerDiagnostic: diagnostic(ledgerDiagnosticKey),
    ledgerMastered: done(ledgerMasteryKey),
    commitmentsRead: commitmentsLessonKeys.map(done),
    commitmentsMastered: done(commitmentsMasteryKey),
    commitmentsDiagnostic: diagnostic(commitmentsDiagnosticKey),
    reserveRead: reserveLessonKeys.map(done),
    reserveMastered: done(reserveMasteryKey),
    reserveDiagnostic: diagnostic(reserveDiagnosticKey),
    instrumentRead: instrumentLessonKeys.map(done),
    instrumentMastered: done(instrumentMasteryKey),
    instrumentDiagnostic: diagnostic(instrumentDiagnosticKey),
    newsRead: newsLessonKeys.map(done),
    newsMastered: done(newsMasteryKey),
    newsDiagnostic: diagnostic(newsDiagnosticKey),
    decisionRead: decisionLessonKeys.map(done),
    decisionMastered: done(decisionMasteryKey),
    decisionDiagnostic: diagnostic(decisionDiagnosticKey),
    savingsRead: savingsLessonKeys.map(done),
    savingsMastered: done(savingsMasteryKey),
    savingsDiagnostic: diagnostic(savingsDiagnosticKey),
  };
}
