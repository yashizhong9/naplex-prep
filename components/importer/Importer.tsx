"use client";

import { useState } from "react";
import { useCards, useQuestions } from "@/lib/hooks";
import {
  buildCard,
  buildQuestion,
  CARD_CSV_HEADER,
  cardKey,
  markDuplicates,
  parseRows,
  QA_CSV_HEADER,
  QUESTION_CSV_HEADER,
  questionKey,
  type Defaults,
  type Format,
  type Parsed,
} from "@/lib/importer";
import { findWeek, ROADMAP, weekShortLabel, weekTopic } from "@/lib/roadmap";
import type { Card, Domain, Question } from "@/lib/types";
import { Card as Panel, DomainBadge, DomainPicker } from "@/components/ui";

const FORMAT_LABEL: Record<Format, string> = {
  csv: "CSV (comma-separated)",
  tsv: "Table (tab-separated, e.g. pasted from Excel/Sheets)",
  json: "JSON",
  blocks: "Key: value text blocks",
  empty: "—",
};

interface Props {
  mode: "cards" | "questions";
  today: string;
}

export default function Importer({ mode, today }: Props) {
  const [cards, setCards] = useCards();
  const [questions, setQuestions] = useQuestions();
  const [text, setText] = useState("");
  const [domains, setDomains] = useState<Domain[]>(["D3"]);
  const [source, setSource] = useState("");
  const [weekId, setWeekId] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const week = findWeek(weekId);
  const defaults: Defaults = {
    domains,
    source: source.trim() || `Bulk import ${today}`,
    weekId: week?.id,
    topic: topic.trim() || (week ? weekTopic(week) : undefined),
    today,
  };

  const { format, rows, error } = parseRows(text);
  const parsed: Parsed<Card | Question>[] =
    mode === "cards"
      ? markDuplicates(
          rows.map((r, i) => buildCard(r, i + 1, defaults)),
          new Set(cards.map(cardKey)),
          cardKey,
        )
      : markDuplicates(
          rows.map((r, i) => buildQuestion(r, i + 1, defaults)),
          new Set(questions.map(questionKey)),
          questionKey,
        );
  const ready = parsed.filter((p) => p.item && !p.duplicate);
  const invalid = parsed.filter((p) => !p.item).length;
  const dupes = parsed.filter((p) => p.duplicate).length;

  function importNow() {
    if (mode === "cards") {
      const items = ready.map((p) => p.item as Card);
      setCards((prev) => [...prev, ...items]);
      setMessage(`Imported ${items.length} ${items.length === 1 ? "card" : "cards"}. They are due for their first review today.`);
    } else {
      const items = ready.map((p) => p.item as Question);
      setQuestions((prev) => [...prev, ...items]);
      setMessage(`Imported ${items.length} ${items.length === 1 ? "question" : "questions"} into your question bank.`);
    }
    setText("");
  }

  async function loadFile(file: File) {
    setText(await file.text());
    setMessage(null);
  }

  async function copy(header: string) {
    try {
      await navigator.clipboard.writeText(header + "\n");
      setCopied(header);
    } catch {
      setCopied(null);
    }
  }

  function toggleDomain(d: Domain) {
    setDomains((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  const input = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
  const label = "mb-1 block text-sm font-medium text-slate-700";
  const templates = mode === "cards" ? [CARD_CSV_HEADER, QA_CSV_HEADER] : [QUESTION_CSV_HEADER];

  return (
    <div className="space-y-4">
      <Panel>
        <h2 className="text-base font-semibold text-slate-900">{mode === "cards" ? "Paste cards" : "Paste practice questions"}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {mode === "cards"
            ? "Rows with a Drug column become 7-part Drug Cards (all 7 parts required). Rows with Front/Back columns become Q&A cards."
            : "Each row needs a question, choices A–D (E optional), the correct letter, a rationale, and a topic (or a default topic below)."}{" "}
          Only paste content from your own notes, course materials, or Lexicomp.
        </p>

        <details className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
          <summary className="cursor-pointer font-medium text-slate-700">Accepted formats and column names</summary>
          <div className="mt-2 space-y-2 text-xs text-slate-700">
            <p>
              <span className="font-semibold">CSV or a spreadsheet table:</span> first row is the header. Column names are matched loosely
              (e.g. “Top Adverse Effects”, “ADEs” or “adverse_effects” all work). Copy a header to start:
            </p>
            {templates.map((h) => (
              <div key={h} className="flex items-center gap-2">
                <code className="flex-1 overflow-x-auto whitespace-nowrap rounded bg-white px-2 py-1 font-mono text-[11px] ring-1 ring-slate-200">{h}</code>
                <button type="button" onClick={() => copy(h)} className="shrink-0 rounded-md px-2 py-1 font-medium text-indigo-700 hover:bg-indigo-50">
                  {copied === h ? "Copied ✓" : "Copy"}
                </button>
              </div>
            ))}
            <p>
              <span className="font-semibold">Text blocks:</span> one item per block, “Key: value” lines, blocks separated by a line with{" "}
              <code>---</code> (or a blank line). Lines without a known key continue the field above, so multi-line rationales work.
            </p>
            <pre className="overflow-x-auto rounded bg-white p-2 font-mono text-[11px] ring-1 ring-slate-200">
              {mode === "cards"
                ? "Drug: <generic (brand)>\nClass: <…>\nMechanism: <…>\nTop Adverse Effects: <…>\nKey Interaction: <…>\nMonitoring: <…>\nCounseling Point: <…>\nExam Trap: <…>\nDomain: D3\n---\nDrug: <next drug>\n…"
                : "Question: <stem>\nA: <choice>\nB: <choice>\nC: <choice>\nD: <choice>\nAnswer: B\nRationale: <step 1>\n<step 2>\nTopic: <topic>\nDomain: D1\n---\nQuestion: <next>\n…"}
            </pre>
            <p>
              <span className="font-semibold">JSON:</span> an array of objects with the same keys
              {mode === "questions" ? ' (choices can also be an "options" array)' : ""}. A backup file is not imported here; use Backup &amp; restore.
            </p>
            <p>Domains: any text containing D1–D5 (e.g. “D1; D3”). If a row has none, the default domain below is used.</p>
          </div>
        </details>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor={`paste-${mode}`} className="text-sm font-medium text-slate-700">
              Paste here
            </label>
            <label className="cursor-pointer text-xs font-medium text-indigo-700 hover:underline">
              or open a .csv / .tsv / .txt / .json file
              <input
                type="file"
                accept=".csv,.tsv,.txt,.json,text/csv,text/plain,application/json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void loadFile(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <textarea
            id={`paste-${mode}`}
            rows={10}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMessage(null);
            }}
            className={`${input} font-mono text-xs`}
            spellCheck={false}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <DomainPicker value={domains} onToggle={toggleDomain} />
          <div>
            <label htmlFor={`week-${mode}`} className={label}>
              Link to a roadmap week <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <select id={`week-${mode}`} value={weekId} onChange={(e) => setWeekId(e.target.value)} className={input}>
              <option value="">No week</option>
              {ROADMAP.map((s) => (
                <optgroup key={s.id} label={s.title}>
                  {s.weeks.map((w) => (
                    <option key={w.id} value={w.id}>
                      {weekShortLabel(w.id)}: {weekTopic(w)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`source-${mode}`} className={label}>
              Default source
            </label>
            <input
              id={`source-${mode}`}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder={`e.g. PMD 624 OTC table (default: Bulk import ${today})`}
              className={input}
            />
          </div>
          {mode === "questions" && (
            <div>
              <label htmlFor="default-topic" className={label}>
                Default topic
              </label>
              <input
                id="default-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={week ? weekTopic(week) : "Used when a row has no topic"}
                className={input}
              />
            </div>
          )}
        </div>
      </Panel>

      {message && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {message}
        </p>
      )}

      {format !== "empty" && (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Preview</h2>
              <p className="text-xs text-slate-500">
                Read as: {FORMAT_LABEL[format]} · {parsed.length} rows · <span className="text-emerald-700">{ready.length} ready</span>
                {invalid > 0 && <span className="text-red-700"> · {invalid} with problems</span>}
                {dupes > 0 && <span className="text-amber-700"> · {dupes} duplicates skipped</span>}
              </p>
            </div>
            <button
              type="button"
              onClick={importNow}
              disabled={ready.length === 0}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Import {ready.length} {mode === "cards" ? (ready.length === 1 ? "card" : "cards") : ready.length === 1 ? "question" : "questions"}
            </button>
          </div>

          {error && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">Could not read the text: {error}</p>}
          {!error && parsed.length === 0 && (
            <p className="mt-3 text-sm text-slate-600">No rows found. CSV and tables need a header row plus at least one data row.</p>
          )}

          {parsed.length > 0 && (
            <div className="mt-3 max-h-[28rem] overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">{mode === "cards" ? "Card" : "Question"}</th>
                    <th className="px-3 py-2 font-medium">Domain</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsed.slice(0, 200).map((p) => (
                    <tr key={p.index} className={p.item && !p.duplicate ? "" : "bg-slate-50/60"}>
                      <td className="px-3 py-2 align-top tabular-nums text-slate-500">{p.index}</td>
                      <td className="max-w-md px-3 py-2 align-top">
                        <p className="line-clamp-2 text-slate-900">{p.title}</p>
                        {p.item && "kind" in p.item && (
                          <p className="text-[11px] text-slate-500">{p.item.kind === "drug" ? "7-part drug card" : "Q&A card"}</p>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        <span className="inline-flex flex-wrap gap-1">
                          {(p.item?.domains ?? []).map((d) => (
                            <DomainBadge key={d} domain={d} />
                          ))}
                        </span>
                      </td>
                      <td className="px-3 py-2 align-top text-xs">
                        {p.duplicate ? (
                          <span className="text-amber-700">Already exists, skipped</span>
                        ) : p.item ? (
                          <span className="text-emerald-700">✓ Ready</span>
                        ) : (
                          <span className="text-red-700">{p.errors.join("; ")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsed.length > 200 && <p className="px-3 py-2 text-xs text-slate-500">Showing the first 200 rows; all {parsed.length} are imported.</p>}
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
