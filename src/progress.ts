export const progressKey = "rubicon:comisiones:v1:";
export const lessonMarkers = ["lesson-1", "lesson-2", "lesson-3"] as const;
export type Marker = (typeof lessonMarkers)[number] | "mastered";

export function readProgress(read: (key: string) => string | null) {
  const done = (marker: Marker) => read(progressKey + marker) === "1";
  return {
    lessonsRead: lessonMarkers.map(done),
    mastered: done("mastered"),
  };
}
