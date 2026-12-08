"use client";

import { addDays } from "./dates";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";

/** Per-day counts of study actions, used for streaks and Study Buddy celebrations. */
export type ActivityKind = "cards" | "questions" | "logged" | "resolved" | "checklist";
export type DayActivity = Partial<Record<ActivityKind, number>>;
export type ActivityLog = Record<string, DayActivity>;

export const NO_ACTIVITY: ActivityLog = {};

export function bumpActivity(date: string, kind: ActivityKind, by = 1): void {
  if (by <= 0) return;
  const log = readStored(STORAGE_KEYS.activity, NO_ACTIVITY);
  const day = log[date] ?? {};
  writeStored(STORAGE_KEYS.activity, { ...log, [date]: { ...day, [kind]: (day[kind] ?? 0) + by } });
}

function active(day: DayActivity | undefined): boolean {
  return !!day && Object.values(day).some((n) => (n ?? 0) > 0);
}

/** Consecutive study days ending today (or yesterday, if today has no activity yet). */
export function streak(log: ActivityLog, today: string): number {
  let day = active(log[today]) ? today : addDays(today, -1);
  let n = 0;
  while (active(log[day])) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function sumSince(log: ActivityLog, since: string, kind: ActivityKind): number {
  return Object.entries(log).reduce((acc, [d, day]) => (d >= since ? acc + (day[kind] ?? 0) : acc), 0);
}
