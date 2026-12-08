"use client";

import type { RecallSection } from "@/components/QuickRecallDrawer";
import { bumpActivity } from "./activity";
import { NO_ERRORS } from "./hooks";
import { QUICK_RECALL } from "./plan";
import { shuffle } from "./practice";
import { itemWeekId, sectionFor } from "./roadmap";
import { isDue, isNew } from "./srs";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";
import type { Card, Domain, DrugCard, ErrorLogEntry, ErrorReason } from "./types";

/**
 * Study Helper logic (Lookup, Voice Review, Quick Quiz).
 *
 * Everything here only rearranges content that is already on the site: your flashcards, the page 12
 * Quick Recall sheet, and your error log. Nothing generates or paraphrases clinical facts.
 */

// =====================================================================================
// Lookup

export type LookupTarget =
  | { type: "card"; cardId: string }
  | { type: "starter" }
  | { type: "recall"; section: RecallSection }
  | { type: "error"; entryId: string };

export interface LookupEntry {
  key: string;
  kind: "drug" | "qa" | "recall" | "error";
  title: string;
  domains: Domain[];
  fields: { label: string; text: string }[];
  target: LookupTarget;
  /** Starter card that isn't in your deck yet (its deck is paused). */
  notInDeck?: boolean;
}

export interface LookupHit {
  entry: LookupEntry;
  /** The field to show as the snippet (first one that matched). */
  field: { label: string; text: string } | null;
  score: number;
}

const DRUG_LABELS: [keyof DrugCard, string][] = [
  ["drugClass", "Class"],
  ["mechanism", "Mechanism"],
  ["adverseEffects", "Top ADRs"],
  ["interaction", "Key Interaction"],
  ["monitoring", "Monitoring"],
  ["counseling", "Counseling"],
  ["trap", "Exam Trap"],
];

function cardEntry(card: Card, notInDeck: boolean): LookupEntry {
  const fields =
    card.kind === "drug"
      ? DRUG_LABELS.map(([k, label]) => ({ label, text: String(card[k] ?? "") }))
      : [
          { label: "Answer", text: card.back },
          { label: "Trap", text: card.trap },
        ];
  return {
    key: `card:${card.id}`,
    kind: card.kind === "drug" ? "drug" : "qa",
    title: card.kind === "drug" ? card.drug : card.front,
    domains: card.domains,
    fields: fields.filter((f) => f.text.trim() !== ""),
    target: notInDeck ? { type: "starter" } : { type: "card", cardId: card.id },
    notInDeck,
  };
}

function recallEntries(): LookupEntry[] {
  const { cypInhibitors, cypInducers, antidotes, warfarin, crcl, trapWords } = QUICK_RECALL;
  const recall = (key: string, title: string, section: RecallSection, fields: { label: string; text: string }[]): LookupEntry => ({
    key: `recall:${key}`,
    kind: "recall",
    title,
    domains: [],
    fields,
    target: { type: "recall", section },
  });
  return [
    recall("inhibitors", `${cypInhibitors.title} (${cypInhibitors.mnemonic})`, "inhibitors", [{ label: "List", text: cypInhibitors.items.join(", ") }]),
    recall("inducers", `${cypInducers.title} (${cypInducers.mnemonic})`, "inducers", [{ label: "List", text: cypInducers.items.join(", ") }]),
    ...antidotes.items.map((a) =>
      recall(`antidote-${a.poison}`, `Antidote: ${a.poison}`, "antidotes", [{ label: "Antidote", text: `${a.poison} → ${a.antidote}` }]),
    ),
    recall("warfarin", warfarin.title, "warfarin", [{ label: "Rule", text: warfarin.text }]),
    recall("crcl", `${crcl.title} formula (Cockcroft-Gault)`, "crcl", [
      { label: "Formula", text: crcl.formula },
      { label: "Note", text: crcl.note },
    ]),
    recall("traps", trapWords.title, "traps", [
      { label: "Words", text: trapWords.words.join(", ") },
      { label: "Check", text: trapWords.text },
    ]),
  ];
}

function errorEntry(e: ErrorLogEntry): LookupEntry {
  return {
    key: `error:${e.id}`,
    kind: "error",
    title: e.snapshot.topic || e.snapshot.stem,
    domains: e.snapshot.domains,
    fields: [
      { label: "Takeaway", text: e.note },
      { label: "Question", text: e.snapshot.stem },
      { label: "Correct", text: e.snapshot.correct },
      { label: "Reason", text: e.reason },
    ].filter((f) => f.text.trim() !== ""),
    target: { type: "error", entryId: e.id },
  };
}

/** Everything Lookup can search: your cards, starter cards from paused decks, Quick Recall, and the error log. */
export function buildLookupIndex(cards: Card[], library: Card[], log: ErrorLogEntry[]): LookupEntry[] {
  const have = new Set(cards.map((c) => c.id));
  return [
    ...cards.map((c) => cardEntry(c, false)),
    ...library.filter((c) => !have.has(c.id)).map((c) => cardEntry(c, true)),
    ...recallEntries(),
    ...log.map(errorEntry),
  ];
}

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9.%/+-]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Every word of the query must appear somewhere in the entry. Title matches rank first. */
export function searchLookup(index: LookupEntry[], query: string, limit = 30): LookupHit[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const tokens = q.split(" ");
  const hits: LookupHit[] = [];
  for (const entry of index) {
    const title = normalize(entry.title);
    const fields = entry.fields.map((f) => ({ f, n: normalize(f.text) }));
    const all = `${title} ${fields.map((x) => x.n).join(" ")}`;
    if (!tokens.every((t) => all.includes(t))) continue;
    let score = 0;
    if (title === q) score += 200;
    else if (title.startsWith(q)) score += 120;
    else if (title.includes(q)) score += 80;
    score += tokens.filter((t) => title.includes(t)).length * 10;
    const field = fields.find((x) => tokens.some((t) => x.n.includes(t)))?.f ?? null;
    if (entry.notInDeck) score -= 5;
    hits.push({ entry, field, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title)).slice(0, limit);
}

// =====================================================================================
// Voice Review: the spoken prompt, the expected answer, and key-term matching

export interface VoicePrompt {
  question: string;
  /** Text the spoken answer is compared with. */
  expected: string;
  /** What is read aloud after the reveal. */
  answer: string;
  trap: string;
}

export function voicePrompt(card: Card): VoicePrompt {
  if (card.kind === "drug") {
    return {
      question: `Drug card: ${card.drug}. Name its class and mechanism.`,
      expected: `${card.drugClass}. ${card.mechanism}`,
      answer: `Class: ${card.drugClass}. Mechanism: ${card.mechanism}`,
      trap: card.trap,
    };
  }
  return { question: card.front, expected: card.back, answer: card.back, trap: card.trap };
}

const STOP_WORDS = new Set(
  (
    "about above after again against also among because been before being below between both cannot could does doing down during each " +
    "few from further have having here into itself just like more most much must only other over same should since some such than that their " +
    "them then there these they this those through under until upon very were what when where which while will with within without would your " +
    "you're using used take taken give given dose doses usually often common commonly then from each note example check step"
  ).split(" "),
);

/** Ordinary words written in capitals for emphasis ("does NOT", "ROUND UP"), not acronyms. */
const CAPS_EMPHASIS = new Set("a an and as at be by do if in is it no not of on or so the to up all any but can for has may now off out too who why yes".split(" "));

const NUMBER_WORDS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", thirteen: "13", fourteen: "14", fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18",
  nineteen: "19", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90",
  hundred: "100", thousand: "1000",
};

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .split(" ")
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean)
    .map((w) => NUMBER_WORDS[w] ?? w);
}

/**
 * Key terms from the back of a card: distinctive words (4+ letters, not filler), acronyms (ARR, INR, QT),
 * and numbers. Step labels ("Step 2:") and list numbering are ignored.
 */
export function keyTerms(text: string, max = 12): string[] {
  const cleaned = text.replace(/\bstep\s*\d+\s*[:.]?/gi, " ").replace(/^\s*\d+[.)]\s+/gm, " ");
  const acronyms = new Set(
    (cleaned.match(/\b[A-Z][A-Z0-9]{1,5}\b/g) ?? []).map((a) => a.toLowerCase()).filter((a) => !CAPS_EMPHASIS.has(a)),
  );
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of words(cleaned)) {
    const isNumber = /\d/.test(w);
    if (!isNumber && !acronyms.has(w) && (w.length < 4 || STOP_WORDS.has(w))) continue;
    if (seen.has(w)) continue;
    seen.add(w);
    out.push(w);
    if (out.length >= max) break;
  }
  return out;
}

/** Which key terms the spoken (or typed) answer contains. Loose stem match: "inhibits" ≈ "inhibitor". */
export function matchTerms(terms: string[], answer: string): { hit: string[]; miss: string[] } {
  const said = words(answer);
  const hit: string[] = [];
  const miss: string[] = [];
  for (const t of terms) {
    const ok = /\d/.test(t)
      ? said.includes(t)
      : t.length < 4
        ? said.includes(t)
        : said.some((w) => w.length >= 4 && (w.startsWith(t.slice(0, 5)) || t.startsWith(w.slice(0, 5))));
    (ok ? hit : miss).push(t);
  }
  return { hit, miss };
}

/** Make card text pleasant for text-to-speech (symbols → words, line breaks → pauses). */
export function speakable(text: string): string {
  return text
    .replace(/→/g, " to ")
    .replace(/≥/g, " at least ")
    .replace(/≤/g, " at most ")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/±/g, " plus or minus ")
    .replace(/↑/g, " increased ")
    .replace(/↓/g, " decreased ")
    .replace(/=/g, " equals ")
    .replace(/[•·]/g, " ")
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .replace(/\.\s*([.,]\s*)+/g, ". ")
    .trim();
}

// =====================================================================================
// Quick Quiz: 5 multiple-choice questions built from your own cards

export type QuizFilter = "due" | "weak" | "term";

export interface QuizItem {
  id: string;
  card: Card;
  stem: string;
  options: string[];
  correctIndex: number;
  /** The card's own answer text, shown after grading. */
  explanation: string;
  trap: string;
}

const QUIZ_FIELDS: [keyof DrugCard, string][] = [
  ["drugClass", "drug class"],
  ["mechanism", "mechanism"],
  ["adverseEffects", "top adverse effects"],
  ["interaction", "key interaction"],
  ["monitoring", "monitoring"],
  ["counseling", "counseling point"],
];

const MAX_OPTION = 220;
const clip = (s: string) => (s.length > MAX_OPTION ? `${s.slice(0, MAX_OPTION - 1).trimEnd()}…` : s);

function pickDistractors(correct: string, pool: string[]): string[] {
  const norm = normalize(correct);
  const seen = new Set([norm]);
  const out: string[] = [];
  for (const p of shuffle(pool)) {
    const n = normalize(p);
    // Skip blanks, duplicates, and near-duplicates of the right answer (e.g. two statins' class text).
    if (!n || seen.has(n) || n.includes(norm) || norm.includes(n)) continue;
    seen.add(n);
    out.push(p);
    if (out.length === 3) break;
  }
  return out;
}

/**
 * One multiple-choice question from a card. Wrong options are the same field taken from OTHER
 * cards on the site, so every option is real on-site text. Returns null if there aren't enough.
 */
export function quizItemFor(card: Card, pool: Card[]): QuizItem | null {
  let stem: string;
  let correct: string;
  let distractors: string[];
  let explanation: string;
  if (card.kind === "drug") {
    const others = pool.filter((c): c is DrugCard => c.kind === "drug" && c.id !== card.id);
    const usable = shuffle(QUIZ_FIELDS).find(([k]) => String(card[k] ?? "").trim() && others.filter((o) => String(o[k] ?? "").trim()).length >= 3);
    if (!usable) return null;
    const [k, label] = usable;
    correct = String(card[k]);
    distractors = pickDistractors(
      correct,
      others.map((o) => String(o[k] ?? "")),
    );
    stem = `${card.drug}: which is its ${label}?`;
    explanation = `${label[0].toUpperCase()}${label.slice(1)}: ${correct}`;
  } else {
    const others = pool.filter((c) => c.kind === "basic" && c.id !== card.id);
    const sameDomain = others.filter((o) => o.domains.some((d) => card.domains.includes(d)));
    const source = (sameDomain.length >= 3 ? sameDomain : others).map((o) => (o.kind === "basic" ? o.back : ""));
    correct = card.back;
    distractors = pickDistractors(correct, source);
    stem = card.front;
    explanation = card.back;
  }
  if (distractors.length < 3) return null;
  const options = shuffle([correct, ...distractors]);
  return {
    id: `${card.id}:${Math.random().toString(36).slice(2, 8)}`,
    card,
    stem,
    options: options.map(clip),
    correctIndex: options.indexOf(correct),
    explanation,
    trap: card.trap,
  };
}

/** Domain with the most open misses in your error log (all misses if none are open). */
export function weakestErrorDomain(log: ErrorLogEntry[]): Domain | undefined {
  const pool = log.some((e) => !e.resolved) ? log.filter((e) => !e.resolved) : log;
  const counts = new Map<Domain, number>();
  for (const e of pool) for (const d of e.snapshot.domains) counts.set(d, (counts.get(d) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** The trimester the calendar is in (T2 before it starts). Undefined during APPEs and the sprint. */
export function activeTermId(today: string): string | undefined {
  const id = sectionFor(today).id;
  return /^t\d$/.test(id) ? id : undefined;
}

export function quizCandidates(filter: QuizFilter, cards: Card[], log: ErrorLogEntry[], today: string, maintenance: boolean): Card[] {
  if (filter === "due") return cards.filter((c) => isDue(c, today) && (!maintenance || !isNew(c)));
  if (filter === "weak") {
    const d = weakestErrorDomain(log);
    return d ? cards.filter((c) => c.domains.includes(d)) : [];
  }
  const term = activeTermId(today);
  return term ? cards.filter((c) => itemWeekId(c)?.startsWith(`${term}-`)) : cards;
}

export function buildQuiz(candidates: Card[], pool: Card[], size = 5): QuizItem[] {
  const items: QuizItem[] = [];
  for (const card of shuffle(candidates)) {
    const item = quizItemFor(card, pool);
    if (item) items.push(item);
    if (items.length === size) break;
  }
  return items;
}

const LETTERS = "ABCD";

/** Log a missed quick-quiz question in the 4-way error log, linked to the card it came from. */
export function logQuizMiss(item: QuizItem, chosenIndex: number, reason: ErrorReason, note: string, today: string): ErrorLogEntry {
  const entry: ErrorLogEntry = {
    id: crypto.randomUUID(),
    questionId: `quiz:${item.card.id}`,
    date: today,
    chosenIndex,
    reason,
    note: note.trim(),
    resolved: false,
    cardId: item.card.id,
    snapshot: {
      stem: item.stem,
      topic: item.card.kind === "drug" ? item.card.drug : "Flashcard quick quiz",
      domains: item.card.domains,
      chosen: `${LETTERS[chosenIndex]}. ${item.options[chosenIndex]}`,
      correct: `${LETTERS[item.correctIndex]}. ${item.options[item.correctIndex]}`,
    },
  };
  writeStored(STORAGE_KEYS.errorLog, [...readStored(STORAGE_KEYS.errorLog, NO_ERRORS), entry]);
  bumpActivity(today, "logged");
  return entry;
}
