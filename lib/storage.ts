"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny localStorage store. Every component that reads a key re-renders when
 * any component writes it (and when another browser tab changes it).
 * Only use from components that render in the browser.
 */

export const STORAGE_KEYS = {
  cards: "naplex.cards.v1",
  maintenance: "naplex.maintenanceMode.v1",
  t2Week: "naplex.t2Week.v1",
  questions: "naplex.questions.v1",
  errorLog: "naplex.errorLog.v1",
  pendingMisses: "naplex.pendingMisses.v1",
  answers: "naplex.answers.v1",
  checkpoints: "naplex.checkpoints.v1",
  roadmapDone: "naplex.roadmapDone.v1",
  templateOverride: "naplex.templateOverride.v1",
  lastBackup: "naplex.lastBackup.v1",
  theme: "naplex.theme.v1",
  activity: "naplex.activity.v1",
  /** Starter deck id -> "active" | "paused". Missing = not set up yet (first run). */
  deckStatus: "naplex.deckStatus.v1",
  /** Last open Study Helper tab. */
  helperTab: "naplex.helperTab.v1",
  /** Template A keeps its Phase 1 key so existing ticks carry over. */
  templateChecklist: (template: string, monday: string) => `naplex.template${template}.${monday}`,
  maintenanceChecklist: (day: string) => `naplex.maintenanceDay.${day}`,
} as const;

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string; value: unknown }>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith("naplex.")) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns a referentially stable value as long as the stored text is unchanged. */
export function readStored<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return fallback;
  }
  if (raw === null) return fallback;
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  try {
    const value = JSON.parse(raw) as T;
    cache.set(key, { raw, value });
    return value;
  } catch {
    return fallback;
  }
}

export function writeStored<T>(key: string, value: T): void {
  const raw = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    // Storage full or blocked: keep the in-memory copy so the UI still works this session.
  }
  cache.set(key, { raw, value });
  notify();
}

export function removeStored(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
  cache.delete(key);
  notify();
}

/** Every key this app owns. */
export function listStoredKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith("naplex.")) keys.push(k);
    }
  } catch {
    // ignore
  }
  return keys.sort();
}

/**
 * Like useState, but saved in localStorage under `key`.
 * `fallback` must be a stable value (a module-level constant or primitive).
 */
export function usePersistentState<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback),
    () => fallback,
  );
  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readStored(key, fallback);
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      writeStored(key, resolved);
    },
    [key, fallback],
  );
  return [value, setValue];
}
