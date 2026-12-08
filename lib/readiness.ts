import { addDays } from "./dates";
import { DOMAINS } from "./domains";
import type { AnswerRecord, CheckpointResult, Domain } from "./types";

export interface Accuracy {
  correct: number;
  total: number;
  /** null when there is nothing to measure. */
  pct: number | null;
}

function accuracy(records: AnswerRecord[]): Accuracy {
  const correct = records.filter((r) => r.correct).length;
  return { correct, total: records.length, pct: records.length ? (correct / records.length) * 100 : null };
}

/** Practice accuracy, leaving out Friday Review re-attempts (you've already seen those answers). */
export function practiceAccuracy(answers: AnswerRecord[], today: string, days: number | null): Accuracy {
  const since = days === null ? "" : addDays(today, -(days - 1));
  return accuracy(answers.filter((a) => a.mode !== "friday" && a.date >= since));
}

export function domainAccuracy(answers: AnswerRecord[], today: string, days: number | null): Record<Domain, Accuracy> {
  const since = days === null ? "" : addDays(today, -(days - 1));
  const pool = answers.filter((a) => a.mode !== "friday" && a.date >= since);
  return Object.fromEntries(DOMAINS.map((d) => [d.id, accuracy(pool.filter((a) => a.domains.includes(d.id)))])) as Record<
    Domain,
    Accuracy
  >;
}

export function resultPercent(r: CheckpointResult): number | null {
  return r.correct !== undefined && r.total ? (r.correct / r.total) * 100 : null;
}

/** Domains ranked weakest first, from a result's per-domain scores. */
export function rankDomains(r: CheckpointResult): { domain: Domain; pct: number }[] {
  return DOMAINS.flatMap((d) => (r.domainScores[d.id] !== undefined ? [{ domain: d.id, pct: r.domainScores[d.id] as number }] : [])).sort(
    (a, b) => a.pct - b.pct,
  );
}

/** Latest result (by date) that has per-domain scores. */
export function latestRanked(results: CheckpointResult[]): CheckpointResult | undefined {
  return results
    .filter((r) => rankDomains(r).length > 0)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1);
}

export function weakestDomain(results: CheckpointResult[]): Domain | undefined {
  const latest = latestRanked(results);
  return latest ? rankDomains(latest)[0]?.domain : undefined;
}

export function formatPct(pct: number | null): string {
  return pct === null ? "—" : `${Math.round(pct)}%`;
}
