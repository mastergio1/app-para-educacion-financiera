export type EditionMode = "publico" | "revision";
export interface PulseFact {
  id: string;
  origin: "primario";
  entity: string;
  metric: string;
  value: string;
  unit: string;
  period: string;
}
export interface PulseIssue {
  id: string;
  kind: "diaria" | "dominical";
  editionDate: string;
  topic: string;
  headline: string;
  lead: string;
  source: {
    publisher: string;
    title: string;
    url: string;
    date: string;
    locator: string;
    usage: string;
  };
  facts: PulseFact[];
  verifiedOn: string;
  approval: { reviewer: string; date: string } | null;
  analysis: string[];
  limit: string;
  exercise: {
    prompt: string;
    options: string[];
    answer: number;
    explanation: string;
  };
  course: "04" | "05" | "07";
}

function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}
function present(value: string) {
  return typeof value === "string" && value.trim().length > 0;
}

export function canReadIssue(issue: PulseIssue, mode: EditionMode) {
  const { source, verifiedOn, facts, approval, exercise } = issue;
  if (
    !isCalendarDate(source.date) ||
    !isCalendarDate(verifiedOn) ||
    !isCalendarDate(issue.editionDate) ||
    source.date > verifiedOn ||
    source.date > issue.editionDate
  )
    return false;
  if (
    ![
      issue.id,
      issue.headline,
      issue.lead,
      source.title,
      source.publisher,
      source.usage,
      source.locator,
      issue.limit,
    ].every(present) ||
    !URL.canParse(source.url) ||
    new URL(source.url).protocol !== "https:"
  )
    return false;
  if (
    !facts.length ||
    !facts.every(
      (f) =>
        f.origin === "primario" &&
        [f.id, f.entity, f.metric, f.value, f.unit, f.period].every(present),
    ) ||
    new Set(facts.map((f) => f.id)).size !== facts.length
  )
    return false;
  if (
    !issue.analysis.length ||
    !issue.analysis.every(present) ||
    !present(exercise.prompt) ||
    !present(exercise.explanation) ||
    exercise.options.length < 2 ||
    !exercise.options.every(present) ||
    !Number.isInteger(exercise.answer) ||
    exercise.answer < 0 ||
    exercise.answer >= exercise.options.length
  )
    return false;
  return (
    mode === "revision" ||
    (approval !== null &&
      present(approval.reviewer) &&
      isCalendarDate(approval.date) &&
      approval.date >= verifiedOn)
  );
}

export function selectableIssues(
  issues: readonly PulseIssue[],
  mode: EditionMode,
) {
  return issues.filter((issue) => canReadIssue(issue, mode));
}
