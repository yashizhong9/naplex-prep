import { addDays } from "./dates";
import type { Card, SrsState } from "./types";

/**
 * Study plan, page 2: review 1 day, 3 days, 7 days, 14 days, 30 days, then monthly.
 * Wrong answers go back to the start of the schedule (Day 1).
 *
 * Each correct answer moves the card one step up the ladder; the gap to the next
 * review is counted from the day you review it.
 */
export const INTERVALS = [1, 3, 7, 14, 30] as const;
export const MONTHLY = 30;
export const LADDER_LABELS = ["Day 1", "Day 3", "Day 7", "Day 14", "Day 30", "Monthly"] as const;

export const NEW_SRS: SrsState = { reps: 0, due: null, lastReviewed: null, lapses: 0 };

export function isNew(card: Card): boolean {
  return card.srs.lastReviewed === null;
}

export function isDue(card: Card, today: string): boolean {
  return card.srs.due === null || card.srs.due <= today;
}

/** Days until the next review if the answer is correct. */
export function nextIntervalIfCorrect(srs: SrsState): number {
  return srs.reps < INTERVALS.length ? INTERVALS[srs.reps] : MONTHLY;
}

/** Index into LADDER_LABELS for the gap the card is currently waiting on (-1 = new). */
export function ladderIndex(srs: SrsState): number {
  if (srs.lastReviewed === null) return -1;
  if (srs.reps === 0) return 0; // missed: back to Day 1
  return Math.min(srs.reps - 1, LADDER_LABELS.length - 1);
}

export function review(srs: SrsState, correct: boolean, today: string): SrsState {
  if (!correct) {
    return { reps: 0, due: addDays(today, INTERVALS[0]), lastReviewed: today, lapses: srs.lapses + 1 };
  }
  const interval = nextIntervalIfCorrect(srs);
  return { reps: srs.reps + 1, due: addDays(today, interval), lastReviewed: today, lapses: srs.lapses };
}

/** Due reviews first (oldest due date first), then new cards. New cards are skipped in Maintenance Mode. */
export function reviewQueue(cards: Card[], today: string, maintenance: boolean): Card[] {
  const reviews = cards
    .filter((c) => !isNew(c) && isDue(c, today))
    .sort((a, b) => (a.srs.due ?? "").localeCompare(b.srs.due ?? ""));
  const fresh = maintenance ? [] : cards.filter(isNew);
  return [...reviews, ...fresh];
}

export function formatInterval(days: number): string {
  if (days === 1) return "1 day";
  if (days === MONTHLY) return "30 days";
  return `${days} days`;
}
