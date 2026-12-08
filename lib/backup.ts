"use client";

import { SEED_CARDS } from "./seedCards";
import { SEED_QUESTIONS } from "./seedQuestions";
import { listStoredKeys, readStored, removeStored, STORAGE_KEYS, writeStored } from "./storage";

export const BACKUP_APP = "naplex-prep-hub";
export const BACKUP_VERSION = 1;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

export interface BackupSummary {
  cards: number;
  questions: number;
  errorLog: number;
  answers: number;
  checkpoints: number;
  weeksDone: number;
  keys: number;
}

function len(v: unknown): number {
  return Array.isArray(v) ? v.length : 0;
}

export function summarize(data: Record<string, unknown>): BackupSummary {
  const done = data[STORAGE_KEYS.roadmapDone];
  return {
    cards: len(data[STORAGE_KEYS.cards]),
    questions: len(data[STORAGE_KEYS.questions]),
    errorLog: len(data[STORAGE_KEYS.errorLog]),
    answers: len(data[STORAGE_KEYS.answers]),
    checkpoints: len(data[STORAGE_KEYS.checkpoints]),
    weeksDone: done && typeof done === "object" ? Object.keys(done).length : 0,
    keys: Object.keys(data).length,
  };
}

/** Everything the app has saved in this browser. */
export function collectData(): Record<string, unknown> {
  const data: Record<string, unknown> = Object.fromEntries(listStoredKeys().map((k) => [k, readStored<unknown>(k, null)]));
  // The starter cards and questions are only written to storage once changed; include what you see in the app.
  data[STORAGE_KEYS.cards] = readStored(STORAGE_KEYS.cards, SEED_CARDS);
  data[STORAGE_KEYS.questions] = readStored(STORAGE_KEYS.questions, SEED_QUESTIONS);
  return data;
}

export function buildBackup(exportedAt: string): Backup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt, data: collectData() };
}

export function downloadBackup(today: string): void {
  writeStored(STORAGE_KEYS.lastBackup, today);
  const backup = buildBackup(new Date().toISOString());
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `naplex-prep-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Checks a parsed file is one of our backups. Returns an error message, or null if it is fine. */
export function validateBackup(value: unknown): string | null {
  if (!value || typeof value !== "object") return "This file is not a backup (expected a JSON object).";
  const b = value as Partial<Backup>;
  if (b.app !== BACKUP_APP) return "This JSON file is not a NAPLEX Prep Hub backup.";
  if (typeof b.version !== "number" || b.version > BACKUP_VERSION) return "This backup was made by a newer version of the app.";
  if (!b.data || typeof b.data !== "object") return "The backup has no data.";
  const listKeys = [STORAGE_KEYS.cards, STORAGE_KEYS.questions, STORAGE_KEYS.errorLog, STORAGE_KEYS.answers, STORAGE_KEYS.checkpoints];
  for (const k of listKeys) {
    const v = (b.data as Record<string, unknown>)[k];
    if (v !== undefined && !Array.isArray(v)) return `The backup's ${k} entry is damaged.`;
  }
  return null;
}

/** Replace all saved data with the backup's. */
export function restoreBackup(backup: Backup): void {
  for (const k of listStoredKeys()) removeStored(k);
  for (const [k, v] of Object.entries(backup.data)) {
    if (k.startsWith("naplex.") && v !== null && v !== undefined) writeStored(k, v);
  }
}
