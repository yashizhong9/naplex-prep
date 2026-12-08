"use client";

import { SEED_CARDS } from "./seedCards";
import { SEED_QUESTIONS } from "./seedQuestions";
import { STORAGE_KEYS, usePersistentState } from "./storage";
import type { AnswerRecord, Card, CheckpointResult, ErrorLogEntry, PendingMiss, Question } from "./types";

const NO_ERRORS: ErrorLogEntry[] = [];
const NO_PENDING: PendingMiss[] = [];
const NO_ANSWERS: AnswerRecord[] = [];
const NO_RESULTS: CheckpointResult[] = [];
const NOTHING_DONE: Record<string, string> = {};

export function useCards() {
  return usePersistentState<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
}

export function useMaintenanceMode() {
  return usePersistentState<boolean>(STORAGE_KEYS.maintenance, false);
}

export function useQuestions() {
  return usePersistentState<Question[]>(STORAGE_KEYS.questions, SEED_QUESTIONS);
}

export function useErrorLog() {
  return usePersistentState<ErrorLogEntry[]>(STORAGE_KEYS.errorLog, NO_ERRORS);
}

export function usePendingMisses() {
  return usePersistentState<PendingMiss[]>(STORAGE_KEYS.pendingMisses, NO_PENDING);
}

export function useAnswers() {
  return usePersistentState<AnswerRecord[]>(STORAGE_KEYS.answers, NO_ANSWERS);
}

export function useCheckpointResults() {
  return usePersistentState<CheckpointResult[]>(STORAGE_KEYS.checkpoints, NO_RESULTS);
}

/** weekId -> date it was checked off. */
export function useRoadmapDone() {
  return usePersistentState<Record<string, string>>(STORAGE_KEYS.roadmapDone, NOTHING_DONE);
}

export { NO_ERRORS, NO_PENDING, NO_ANSWERS };
