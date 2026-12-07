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

// The review sample belongs to this edition only. Approving a free issue
// does not publish its companion report or grant a paid entitlement.
export const sampleIssue = editorialPreview
  ? pulseCatalog.find(
      (issue) => issue.id === "mercadolibre" && issue.kind === "dominical",
    )
  : undefined;
export const sampleHref = sampleIssue
  ? issueHref(sampleIssue) + "/informe"
  : undefined;
