export const progressKey = "rubicon:comisiones:v1:";
export const bankMasteryKey = "rubicon:banco:v1:mastered";
export const ledgerPrefix = "rubicon:saldos:v1:";
export const lessonMarkers = ["lesson-1", "lesson-2", "lesson-3"] as const;
export const ledgerLessonKeys = lessonMarkers.map(
  (marker) => ledgerPrefix + marker,
);
export const ledgerMasteryKey = ledgerPrefix + "mastered";
export const ledgerDiagnosticKey = ledgerPrefix + "diagnostic";
export const milestoneKeys = [
  ...lessonMarkers.map((marker) => progressKey + marker),
  progressKey + "mastered",
  bankMasteryKey,
  ...ledgerLessonKeys,
  ledgerMasteryKey,
  ledgerDiagnosticKey,
];
export function readProgress(read: (key: string) => string | null) {
  const done = (key: string) => read(key) === "1";
  const baseline = read(ledgerDiagnosticKey);
  return {
    lessonsRead: lessonMarkers.map((marker) => done(progressKey + marker)),
    mastered: done(progressKey + "mastered"),
    bankMastered: done(bankMasteryKey),
    ledgerRead: ledgerLessonKeys.map(done),
    ledgerDiagnostic:
      baseline === "right" || baseline === "wrong" ? baseline : null,
    ledgerMastered: done(ledgerMasteryKey),
  };
}
