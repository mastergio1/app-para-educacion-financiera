// Monetary fields are integer USD cents. Contributions happen at the end of each week.
export interface SavingsGoal {
  target: number;
  saved: number;
  weeks: number;
  capacity: number;
  actual: number;
}
export const practiceGoal: SavingsGoal = {
  target: 6000,
  saved: 1200,
  weeks: 4,
  capacity: 1200,
  actual: 600,
};
export const diagnosticGoal: SavingsGoal = {
  target: 4500,
  saved: 500,
  weeks: 5,
  capacity: 1000,
  actual: 800,
};
export const challengeGoals: readonly SavingsGoal[] = [
  { target: 6000, saved: 1500, weeks: 4, capacity: 1000, actual: 900 },
  { target: 8000, saved: 2000, weeks: 5, capacity: 1200, actual: 1800 },
  { target: 5000, saved: 1400, weeks: 4, capacity: 0, actual: 600 },
];

function schedule(gap: number, weeks: number, capacity: number) {
  if (gap === 0) return { gap, weekly: 0, minimumWeeks: 0 };
  return {
    gap,
    weekly: weeks > 0 ? Math.ceil(gap / weeks) : null,
    minimumWeeks: capacity > 0 ? Math.ceil(gap / capacity) : null,
  };
}
export function goalPlan(goal: SavingsGoal) {
  if (
    ![goal.target, goal.saved, goal.capacity, goal.actual].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000,
    ) ||
    goal.target === 0
  ) {
    throw new RangeError(
      "Revisa los importes. La meta debe ser positiva y cada monto puede llegar hasta US$1.000.000.",
    );
  }
  if (!Number.isInteger(goal.weeks) || goal.weeks < 1 || goal.weeks > 52)
    throw new RangeError("El plazo inicial debe estar entre 1 y 52 semanas.");
  const gap = Math.max(0, goal.target - goal.saved);
  if (goal.actual > gap)
    throw new RangeError(
      "El aporte realizado supera lo que faltaba para completar la meta.",
    );
  return schedule(gap, goal.weeks, goal.capacity);
}

export function afterFirstWeek(goal: SavingsGoal) {
  const initial = goalPlan(goal);
  const weeksLeft = goal.weeks - 1;
  const next = schedule(initial.gap - goal.actual, weeksLeft, goal.capacity);
  let action: "done" | "pause" | "extend" | "keep";
  if (!next.gap) action = "done";
  else if (next.minimumWeeks === null) action = "pause";
  else action = next.minimumWeeks > weeksLeft ? "extend" : "keep";
  return { ...next, weeksLeft, action };
}

export const savedGoalKey = "rubicon:ahorro:v1:simulacion";
export function readSavedGoal(text: string | null): SavingsGoal | null {
  if (!text) return null;
  try {
    const record = JSON.parse(text);
    if (record?.version !== 1 || !record.goal) return null;
    goalPlan(record.goal);
    const { target, saved, weeks, capacity, actual } = record.goal;
    return { target, saved, weeks, capacity, actual };
  } catch {
    return null;
  }
}
