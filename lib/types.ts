export type Domain = "D1" | "D2" | "D3" | "D4" | "D5";

/** Spaced-repetition state for one card. */
export interface SrsState {
  /** Consecutive correct reviews since the card was learned or last missed. */
  reps: number;
  /** Next review date (YYYY-MM-DD). null = new card, never reviewed (due now). */
  due: string | null;
  /** Last review date (YYYY-MM-DD). null = never reviewed. */
  lastReviewed: string | null;
  /** Times this card has been missed. */
  lapses: number;
}

interface CardBase {
  id: string;
  domains: Domain[];
  /** Where the content came from (lecture, PDF page, Lexicomp, etc.). */
  source: string;
  /** True when the content still needs checking against course notes. */
  needsVerification?: boolean;
  createdAt?: string;
  /** Roadmap week this card belongs to (e.g. "t3-w5"). */
  weekId?: string;
  srs: SrsState;
}

/** A plain question-and-answer card (one idea per card). */
export interface BasicCard extends CardBase {
  kind: "basic";
  front: string;
  back: string;
  trap: string;
}

/** The 7-part drug card from the study plan. */
export interface DrugCard extends CardBase {
  kind: "drug";
  drug: string;
  drugClass: string;
  mechanism: string;
  adverseEffects: string;
  interaction: string;
  monitoring: string;
  counseling: string;
  trap: string;
}

export type Card = BasicCard | DrugCard;

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

// ---------- Phase 2: practice questions and the error log ----------

export interface Question {
  id: string;
  stem: string;
  /** 4 or 5 answer choices. */
  options: string[];
  correctIndex: number;
  /** Step-by-step explanation. */
  rationale: string;
  domains: Domain[];
  topic: string;
  /** Optional trap or key point; pre-fills the flashcard when you turn a miss into a card. */
  trap?: string;
  source: string;
  needsVerification?: boolean;
  createdAt?: string;
  /** Roadmap week this question belongs to. */
  weekId?: string;
}

/** Study plan, page 2: the four reasons for a missed question. */
export type ErrorReason = "Knowledge" | "Calc" | "Misread" | "Trap";

export interface ErrorLogEntry {
  id: string;
  questionId: string;
  /** YYYY-MM-DD the miss was logged. */
  date: string;
  chosenIndex: number;
  reason: ErrorReason;
  /** One-line takeaway / trap note. */
  note: string;
  resolved: boolean;
  resolvedAt?: string;
  /** Snapshot so stats survive if the question is later edited or deleted. */
  snapshot: { stem: string; topic: string; domains: Domain[]; chosen: string; correct: string };
  /** Set once the miss has been turned into a flashcard. */
  cardId?: string;
}

/** A wrong answer that still needs its reason logged. */
export interface PendingMiss {
  id: string;
  questionId: string;
  chosenIndex: number;
  date: string;
}

// ---------- Phase 3: answer history, checkpoints ----------

/** One answered practice question (kept for accuracy vs. the 75% target). */
export interface AnswerRecord {
  date: string;
  questionId: string;
  correct: boolean;
  mode: "untimed" | "timed" | "friday";
  domains: Domain[];
}

export interface CheckpointResult {
  id: string;
  checkpointId: string;
  date: string;
  correct?: number;
  total?: number;
  /** NABP practice exams report a scaled score. */
  scaled?: number;
  /** % correct per domain, when the report gives it. */
  domainScores: Partial<Record<Domain, number>>;
  notes: string;
}
