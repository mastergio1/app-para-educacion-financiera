import { approvedIssues } from "./pulseApproved";
import { drafts } from "./pulseDrafts";
import { selectableIssues } from "./pulsePolicy";
import type { PulseIssue } from "./pulsePolicy";

export const pulseRoute = "#el-pulso";
export const editorialPreview = import.meta.env.MODE === "editorial";
export const pulseCatalog = editorialPreview
  ? selectableIssues([...approvedIssues, ...drafts], "revision")
  : selectableIssues(approvedIssues, "publico");

export function issueHref(issue: PulseIssue) {
  return pulseRoute + "/" + issue.id;
}
