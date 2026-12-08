import { NEW_SRS } from "./srs";
import type { BasicCard, Domain, DrugCard } from "./types";

/**
 * Source tag on every pre-built starter card (T2–T6).
 *
 * Starter content uses standard, consensus reference values (FDA labeling, USP chapters, major
 * guidelines such as ACC/AHA, ADA, GINA, GOLD, IDSA, CDC/ACIP). It was NOT taken from your PMD
 * syllabus, so every card also carries `needsVerification: true` (the "Verify vs. notes" badge)
 * until you check it against your course notes, edit it, and save it.
 */
export const STARTER_SOURCE = "Guideline-Aligned Starter (Verify w/ Syllabus)";

/** Earlier builds used this tag. Unedited cards still carrying it are retagged on load. */
export const LEGACY_STARTER_SOURCE = "Pre-Term Starter (Verify w/ PMD Syllabus)";

export type TermId = "t2" | "t3" | "t4" | "t5" | "t6";

type DrugParts = Omit<DrugCard, "id" | "kind" | "domains" | "source" | "needsVerification" | "weekId" | "srs" | "createdAt">;

/**
 * Card builders for one term. `week` is the roadmap week number (e.g. 5 → "t3-w5").
 * T2 ids keep the original "starter-<id>" form so cards you already loaded are recognized.
 */
export function cardBuilders(term: TermId) {
  const idFor = (id: string) => (term === "t2" ? `starter-${id}` : `starter-${term}-${id}`);

  function qa(id: string, week: number, domains: Domain[], front: string, back: string, trap = ""): BasicCard {
    return {
      id: idFor(id),
      kind: "basic",
      domains,
      front,
      back,
      trap,
      source: STARTER_SOURCE,
      needsVerification: true,
      weekId: `${term}-w${week}`,
      srs: NEW_SRS,
    };
  }

  function drug(id: string, week: number, domains: Domain[], parts: DrugParts): DrugCard {
    return {
      id: idFor(id),
      kind: "drug",
      domains,
      source: STARTER_SOURCE,
      needsVerification: true,
      weekId: `${term}-w${week}`,
      srs: NEW_SRS,
      ...parts,
    };
  }

  return { qa, drug };
}
