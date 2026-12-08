import { NEW_SRS } from "./srs";
import type { BasicCard, Card, Domain, DrugCard, Question } from "./types";

/**
 * Bulk importer. Accepts:
 *  - CSV (comma) or TSV (tab, e.g. pasted from Excel/Sheets) with a header row
 *  - JSON: an array of objects (or { cards: [...] } / { questions: [...] })
 *  - Text blocks: "Key: value" lines, one item per block, blocks separated by a "---" line or a blank line
 */

export type Format = "csv" | "tsv" | "json" | "blocks" | "empty";
export type Row = Record<string, string>;

export function normalizeKey(k: string): string {
  return k.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function detectFormat(text: string): Format {
  const t = text.trim();
  if (!t) return "empty";
  if (t.startsWith("[") || t.startsWith("{")) return "json";
  const first = t.split(/\r?\n/)[0];
  if (/^[^,\t]{1,40}:/.test(first)) return "blocks";
  if (first.includes("\t")) return "tsv";
  return "csv";
}

/** RFC 4180-style parser: quoted fields, "" escapes, newlines inside quotes. */
export function parseDelimited(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"' && field === "") {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function tableToRows(cells: string[][]): Row[] {
  if (cells.length < 2) return [];
  const header = cells[0].map(normalizeKey);
  return cells.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}

function parseBlocks(text: string): Row[] {
  const chunks = /^\s*-{3,}\s*$/m.test(text) ? text.split(/^\s*-{3,}\s*$/m) : text.split(/\r?\n\s*\r?\n/);
  return chunks
    .map((chunk) => {
      const row: Row = {};
      let last: string | null = null;
      for (const line of chunk.split(/\r?\n/)) {
        const m = line.match(/^([^:]{1,40}):\s*(.*)$/);
        // Only known field names start a new field, so "Formula: ..." inside a rationale stays part of it.
        if (m && knownKeys().has(normalizeKey(m[1]))) {
          last = normalizeKey(m[1]);
          row[last] = m[2].trim();
        } else if (last && line.trim()) {
          row[last] = `${row[last]}\n${line.trim()}`.trim();
        }
      }
      return row;
    })
    .filter((r) => Object.keys(r).length > 0);
}

const LETTERS = ["a", "b", "c", "d", "e"];

function jsonToRows(text: string): Row[] {
  const data: unknown = JSON.parse(text);
  let list: unknown[] = [];
  if (Array.isArray(data)) list = data;
  else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.cards)) list = obj.cards;
    else if (Array.isArray(obj.questions)) list = obj.questions;
    else list = [obj];
  }
  return list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x))
    .map((obj) => {
      const row: Row = {};
      for (const [k, v] of Object.entries(obj)) {
        const key = normalizeKey(k);
        if (Array.isArray(v) && (key === "options" || key === "choices" || key === "answers")) {
          v.slice(0, 5).forEach((opt, i) => (row[LETTERS[i]] = String(opt ?? "").trim()));
        } else if (Array.isArray(v)) row[key] = v.map(String).join(", ");
        else if (v !== null && v !== undefined && typeof v !== "object") row[key] = String(v).trim();
      }
      return row;
    });
}

export function parseRows(text: string): { format: Format; rows: Row[]; error?: string } {
  const format = detectFormat(text);
  try {
    if (format === "empty") return { format, rows: [] };
    if (format === "json") return { format, rows: jsonToRows(text) };
    if (format === "blocks") return { format, rows: parseBlocks(text) };
    return { format, rows: tableToRows(parseDelimited(text, format === "tsv" ? "\t" : ",")) };
  } catch (e) {
    return { format, rows: [], error: e instanceof Error ? e.message : "Could not read this text." };
  }
}

function get(row: Row, aliases: string[]): string {
  for (const a of aliases) {
    const v = row[a];
    if (v !== undefined && v.trim() !== "") return v.trim();
  }
  return "";
}

export function parseDomains(value: string): Domain[] {
  const found = value.toUpperCase().match(/D[1-5]/g) ?? [];
  return [...new Set(found)].sort() as Domain[];
}

// ---------- Field aliases (header names are matched case- and punctuation-insensitively) ----------

export const CARD_FIELDS = {
  drug: ["drug", "drugname", "name", "generic", "genericname", "brandgeneric", "genericbrand", "medication"],
  drugClass: ["class", "drugclass", "pharmacologicclass", "category"],
  mechanism: ["mechanism", "moa", "mechanismofaction"],
  adverseEffects: ["topadverseeffects", "adverseeffects", "adverseeffect", "ades", "ade", "adrs", "adr", "sideeffects"],
  interaction: ["keyinteraction", "interaction", "interactions", "ddi", "ddis"],
  monitoring: ["monitoring", "monitor", "labs"],
  counseling: ["counselingpoint", "counseling", "counselling", "counsel", "patientcounseling"],
  trap: ["examtrapmnemonic", "examtrap", "trap", "mnemonic", "trapmnemonic", "pearl"],
  front: ["front", "question", "q", "term", "prompt"],
  back: ["back", "answer", "a", "definition", "response"],
  domains: ["domains", "domain", "nabpdomain", "tags", "tag"],
  source: ["source", "reference", "ref"],
} as const;

export const QUESTION_FIELDS = {
  stem: ["stem", "question", "questionstem", "q"],
  answer: ["answer", "correct", "correctanswer", "key", "correctoption"],
  correctIndex: ["correctindex"],
  rationale: ["rationale", "explanation", "solution", "why"],
  topic: ["topic", "subject"],
  trap: ["trap", "keypoint", "pearl", "mnemonic"],
  domains: ["domains", "domain", "nabpdomain", "tags", "tag"],
  source: ["source", "reference", "ref"],
} as const;

const OPTION_ALIASES = (l: string) => [l, `option${l}`, `choice${l}`, `opt${l}`];

let known: Set<string> | null = null;
function knownKeys(): Set<string> {
  known ??= new Set<string>([
    ...Object.values(CARD_FIELDS).flat(),
    ...Object.values(QUESTION_FIELDS).flat(),
    ...LETTERS.flatMap(OPTION_ALIASES),
  ]);
  return known;
}

export interface Defaults {
  domains: Domain[];
  source: string;
  weekId?: string;
  topic?: string;
  today: string;
}

export interface Parsed<T> {
  index: number;
  title: string;
  item?: T;
  errors: string[];
  duplicate?: boolean;
}

const DRUG_PARTS: [keyof typeof CARD_FIELDS, string][] = [
  ["drugClass", "Class"],
  ["mechanism", "Mechanism"],
  ["adverseEffects", "Top Adverse Effects"],
  ["interaction", "Key Interaction"],
  ["monitoring", "Monitoring"],
  ["counseling", "Counseling Point"],
  ["trap", "Exam Trap/Mnemonic"],
];

export function buildCard(row: Row, i: number, d: Defaults): Parsed<Card> {
  const domains = parseDomains(get(row, [...CARD_FIELDS.domains]));
  const base = {
    id: crypto.randomUUID(),
    domains: domains.length ? domains : d.domains,
    source: get(row, [...CARD_FIELDS.source]) || d.source,
    createdAt: d.today,
    weekId: d.weekId,
    srs: NEW_SRS,
  };
  const drug = get(row, [...CARD_FIELDS.drug]);
  if (drug) {
    const values = Object.fromEntries(DRUG_PARTS.map(([k]) => [k, get(row, [...CARD_FIELDS[k]])])) as Record<string, string>;
    const missing = DRUG_PARTS.filter(([k]) => !values[k]).map(([, label]) => label);
    const errors = missing.length ? [`Missing ${missing.join(", ")}`] : [];
    if (base.domains.length === 0) errors.push("No domain (add a domain column or pick a default)");
    const card: DrugCard = {
      ...base,
      kind: "drug",
      drug,
      drugClass: values.drugClass,
      mechanism: values.mechanism,
      adverseEffects: values.adverseEffects,
      interaction: values.interaction,
      monitoring: values.monitoring,
      counseling: values.counseling,
      trap: values.trap,
    };
    return { index: i, title: drug, item: errors.length ? undefined : card, errors };
  }
  const front = get(row, [...CARD_FIELDS.front]);
  const back = get(row, [...CARD_FIELDS.back]);
  if (front || back) {
    const errors: string[] = [];
    if (!front) errors.push("Missing front/question");
    if (!back) errors.push("Missing back/answer");
    if (base.domains.length === 0) errors.push("No domain (add a domain column or pick a default)");
    const card: BasicCard = { ...base, kind: "basic", front, back, trap: get(row, [...CARD_FIELDS.trap]) };
    return { index: i, title: front || "(no front)", item: errors.length ? undefined : card, errors };
  }
  return { index: i, title: "(unrecognized row)", errors: ["Needs a Drug column (7-part card) or Front/Back columns (Q&A card)"] };
}

export function buildQuestion(row: Row, i: number, d: Defaults): Parsed<Question> {
  const errors: string[] = [];
  const stem = get(row, [...QUESTION_FIELDS.stem]);
  if (!stem) errors.push("Missing question stem");

  const raw = LETTERS.map((l) => get(row, OPTION_ALIASES(l)));
  const lastFilled = raw.reduce((acc, v, idx) => (v ? idx : acc), -1);
  const options = raw.slice(0, lastFilled + 1);
  if (options.some((o) => !o)) errors.push("Answer choices have a gap (fill A, B, C, D in order)");
  if (options.length < 4) errors.push("Needs 4 or 5 answer choices (columns A–D, optional E)");

  let correctIndex = -1;
  const idxRaw = get(row, [...QUESTION_FIELDS.correctIndex]);
  const ans = get(row, [...QUESTION_FIELDS.answer]);
  if (idxRaw !== "" && /^\d$/.test(idxRaw)) correctIndex = Number(idxRaw);
  else if (ans) {
    const letter = ans.replace(/[^a-z]/gi, "").toLowerCase();
    if (letter.length === 1 && LETTERS.includes(letter)) correctIndex = LETTERS.indexOf(letter);
    else correctIndex = options.findIndex((o) => o.toLowerCase() === ans.toLowerCase());
  }
  if (correctIndex < 0 || correctIndex >= options.length) errors.push("Correct answer must be a letter A–E matching a choice");

  const rationale = get(row, [...QUESTION_FIELDS.rationale]);
  if (!rationale) errors.push("Missing rationale");
  const topic = get(row, [...QUESTION_FIELDS.topic]) || d.topic || "";
  if (!topic) errors.push("Missing topic (add a topic column or a default topic)");
  const parsedDomains = parseDomains(get(row, [...QUESTION_FIELDS.domains]));
  const domains = parsedDomains.length ? parsedDomains : d.domains;
  if (domains.length === 0) errors.push("No domain (add a domain column or pick a default)");

  const question: Question = {
    id: crypto.randomUUID(),
    stem,
    options,
    correctIndex,
    rationale,
    topic,
    domains,
    trap: get(row, [...QUESTION_FIELDS.trap]) || undefined,
    source: get(row, [...QUESTION_FIELDS.source]) || d.source,
    createdAt: d.today,
    weekId: d.weekId,
  };
  return { index: i, title: stem || "(no stem)", item: errors.length ? undefined : question, errors };
}

export function cardKey(c: Card): string {
  return (c.kind === "drug" ? `drug:${c.drug}` : `qa:${c.front}`).toLowerCase().replace(/\s+/g, " ").trim();
}

export function questionKey(q: Question): string {
  return q.stem.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Mark rows that duplicate something already saved, or an earlier row in the same paste. */
export function markDuplicates<T>(parsed: Parsed<T>[], existing: Set<string>, keyOf: (t: T) => string): Parsed<T>[] {
  const seen = new Set(existing);
  return parsed.map((p) => {
    if (!p.item) return p;
    const k = keyOf(p.item);
    if (seen.has(k)) return { ...p, duplicate: true };
    seen.add(k);
    return p;
  });
}

export const CARD_CSV_HEADER = "Drug,Class,Mechanism,Top Adverse Effects,Key Interaction,Monitoring,Counseling Point,Exam Trap/Mnemonic,Domain,Source";
export const QA_CSV_HEADER = "Front,Back,Trap,Domain,Source";
export const QUESTION_CSV_HEADER = "Question,A,B,C,D,E,Answer,Rationale,Topic,Domain,Trap,Source";
