"use client";

import { NO_ANSWERS, NO_ERRORS, NO_PENDING } from "./hooks";
import { SEED_CARDS } from "./seedCards";
import { bumpActivity } from "./activity";
import { NEW_SRS } from "./srs";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";
import type { AnswerRecord, BasicCard, Card, ErrorLogEntry, ErrorReason, PendingMiss, Question } from "./types";

/** Actions that touch more than one stored list. Call only from event handlers. */

const LETTERS = "ABCDE";

export function optionLabel(q: Question, index: number): string {
  return `${LETTERS[index]}. ${q.options[index] ?? "(no answer)"}`;
}

/** Record wrong answers that must be logged before moving on. Returns the new pending ids. */
export function addPendingMisses(misses: { questionId: string; chosenIndex: number }[], today: string): string[] {
  const created: PendingMiss[] = misses.map((m) => ({ id: crypto.randomUUID(), date: today, ...m }));
  const prev = readStored(STORAGE_KEYS.pendingMisses, NO_PENDING);
  writeStored(STORAGE_KEYS.pendingMisses, [...prev, ...created]);
  return created.map((p) => p.id);
}

/** Move a pending miss into the error log with its reason and takeaway note. */
export function logPendingMiss(pending: PendingMiss, question: Question | undefined, reason: ErrorReason, note: string): ErrorLogEntry {
  const entry: ErrorLogEntry = {
    id: crypto.randomUUID(),
    questionId: pending.questionId,
    date: pending.date,
    chosenIndex: pending.chosenIndex,
    reason,
    note: note.trim(),
    resolved: false,
    snapshot: {
      stem: question?.stem ?? "(question deleted)",
      topic: question?.topic ?? "",
      domains: question?.domains ?? [],
      chosen: question ? optionLabel(question, pending.chosenIndex) : "",
      correct: question ? optionLabel(question, question.correctIndex) : "",
    },
  };
  const log = readStored(STORAGE_KEYS.errorLog, NO_ERRORS);
  writeStored(STORAGE_KEYS.errorLog, [...log, entry]);
  const pendingList = readStored(STORAGE_KEYS.pendingMisses, NO_PENDING);
  writeStored(
    STORAGE_KEYS.pendingMisses,
    pendingList.filter((p) => p.id !== pending.id),
  );
  bumpActivity(pending.date, "logged");
  return entry;
}

/** Friday Review: mark every open miss of a question as resolved (mastered). */
export function resolveQuestion(questionId: string, today: string): void {
  const log = readStored(STORAGE_KEYS.errorLog, NO_ERRORS);
  writeStored(
    STORAGE_KEYS.errorLog,
    log.map((e) => (e.questionId === questionId && !e.resolved ? { ...e, resolved: true, resolvedAt: today } : e)),
  );
  bumpActivity(today, "resolved");
}

export function setEntryResolved(entryId: string, resolved: boolean, today: string): void {
  const log = readStored(STORAGE_KEYS.errorLog, NO_ERRORS);
  writeStored(
    STORAGE_KEYS.errorLog,
    log.map((e) => (e.id === entryId ? { ...e, resolved, resolvedAt: resolved ? today : undefined } : e)),
  );
}

export function deleteEntry(entryId: string): void {
  const log = readStored(STORAGE_KEYS.errorLog, NO_ERRORS);
  writeStored(
    STORAGE_KEYS.errorLog,
    log.filter((e) => e.id !== entryId),
  );
}

/** Draft Q&A card for "Turn Miss into Flashcard": the concept on the front, answer + rationale on the back, trap from your note. */
export function draftCardFromMiss(question: Question | undefined, entry: ErrorLogEntry | undefined): BasicCard {
  const stem = question?.stem ?? entry?.snapshot.stem ?? "";
  const topic = question?.topic ?? entry?.snapshot.topic ?? "";
  const correct = question ? optionLabel(question, question.correctIndex) : (entry?.snapshot.correct ?? "");
  const trap = [entry?.note, question?.trap].filter((t): t is string => !!t && t.trim() !== "").join(" · ");
  return {
    id: "draft",
    kind: "basic",
    domains: question?.domains ?? entry?.snapshot.domains ?? ["D1"],
    front: topic ? `${topic}: ${stem}` : stem,
    back: `Answer: ${correct}${question?.rationale ? `\n\n${question.rationale}` : ""}`,
    trap,
    source: `Missed practice question${topic ? ` (${topic})` : ""}${entry ? `, ${entry.reason} error` : ""}`,
    weekId: question?.weekId,
    srs: NEW_SRS,
  };
}

/** Save a new card and link it to the error-log entry it came from. */
export function saveCardFromMiss(card: Card, entryId: string | undefined): void {
  const cards = readStored<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
  writeStored(STORAGE_KEYS.cards, [...cards, card]);
  if (entryId) {
    const log = readStored(STORAGE_KEYS.errorLog, NO_ERRORS);
    writeStored(
      STORAGE_KEYS.errorLog,
      log.map((e) => (e.id === entryId ? { ...e, cardId: card.id } : e)),
    );
  }
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Keep every answered question so accuracy can be compared with the 75% target. */
export function recordAnswers(records: AnswerRecord[]): void {
  if (records.length === 0) return;
  const prev = readStored(STORAGE_KEYS.answers, NO_ANSWERS);
  writeStored(STORAGE_KEYS.answers, [...prev, ...records]);
  bumpActivity(records[0].date, "questions", records.length);
}
