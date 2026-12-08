import type { ErrorLogEntry, ErrorReason } from "./types";

export interface ReasonInfo {
  id: ErrorReason;
  /** What the reason means (study plan, page 2). */
  meaning: string;
  /** What to do about it, taken from the study plan's own instructions. */
  fix: string;
  /** Where the fix comes from in the PDF. */
  fixSource: string;
}

export const ERROR_REASONS: ReasonInfo[] = [
  {
    id: "Knowledge",
    meaning: "Did not know it",
    fix: "Make cards for every miss. If you are unsure of a fact, look it up in your course notes or Lexicomp and fix the card. Then keep up with your due reviews.",
    fixSource: "Pages 2 (checkpoints, rules of the road)",
  },
  {
    id: "Calc",
    meaning: "Math slip",
    fix: "Keep the Tuesday 5 calculation problems going, and add a calculation speed drill. On every calc, check units (mcg vs mg) and which weight the question wants.",
    fixSource: "Pages 4, 10 and 12",
  },
  {
    id: "Misread",
    meaning: "Missed FIRST, BEST, MOST, NOT, units, or patient factors",
    fix: "Before answering, circle the trap words: FIRST, BEST, MOST, NOT. Check renal function, pregnancy, allergies, units (mcg vs mg), and look-alike names.",
    fixSource: "Page 12 (trap words)",
  },
  {
    id: "Trap",
    meaning: "Fell for a classic distractor",
    fix: "Review the error log and trap list every Friday. Rewrite 2 mnemonics in your own words, and put the trap on the back of the card for every miss.",
    fixSource: "Pages 2 and 4 (Friday)",
  },
];

export function reasonInfo(id: ErrorReason): ReasonInfo {
  return ERROR_REASONS.find((r) => r.id === id) ?? ERROR_REASONS[0];
}

/** The most common reason(s) among the given misses (ties return several). */
export function topReasons(entries: ErrorLogEntry[]): { reasons: ErrorReason[]; count: number } {
  const counts = ERROR_REASONS.map((r) => ({ id: r.id, n: entries.filter((e) => e.reason === r.id).length }));
  const max = Math.max(0, ...counts.map((c) => c.n));
  return { reasons: max === 0 ? [] : counts.filter((c) => c.n === max).map((c) => c.id), count: max };
}
