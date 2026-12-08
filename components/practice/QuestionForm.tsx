"use client";

import { useState } from "react";
import type { Domain, Question } from "@/lib/types";
import { Card as Panel, DomainPicker } from "@/components/ui";

const LETTERS = "ABCDE";

interface Props {
  today: string;
  initial?: Question;
  /** Pre-fill a new question (e.g. from a roadmap week). */
  prefill?: Pick<Question, "topic" | "domains" | "source" | "weekId">;
  onSave: (q: Question) => void;
  onCancel?: () => void;
}

export default function QuestionForm({ today, initial, prefill, onSave, onCancel }: Props) {
  const editing = initial !== undefined;
  const [stem, setStem] = useState(initial?.stem ?? "");
  const [options, setOptions] = useState<string[]>(initial?.options ?? ["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState<number | null>(initial?.correctIndex ?? null);
  const [rationale, setRationale] = useState(initial?.rationale ?? "");
  const [topic, setTopic] = useState(initial?.topic ?? prefill?.topic ?? "");
  const [domains, setDomains] = useState<Domain[]>(initial?.domains ?? prefill?.domains ?? ["D3"]);
  const [trap, setTrap] = useState(initial?.trap ?? "");
  const [source, setSource] = useState(initial?.source ?? prefill?.source ?? "");
  const [error, setError] = useState<string | null>(null);

  function toggleDomain(d: Domain) {
    setDomains((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  function removeFifth() {
    setOptions((o) => o.slice(0, 4));
    if (correctIndex === 4) setCorrectIndex(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanOptions = options.map((o) => o.trim());
    const problems: string[] = [];
    if (!stem.trim()) problems.push("question stem");
    if (cleanOptions.some((o) => !o)) problems.push(`all ${options.length} answer choices`);
    if (correctIndex === null) problems.push("the correct answer");
    if (!rationale.trim()) problems.push("a step-by-step rationale");
    if (!topic.trim()) problems.push("a topic");
    if (domains.length === 0) problems.push("at least one domain tag");
    if (problems.length || correctIndex === null) return setError(`Add ${problems.join(", ")}.`);

    onSave({
      id: initial?.id ?? crypto.randomUUID(),
      stem: stem.trim(),
      options: cleanOptions,
      correctIndex,
      rationale: rationale.trim(),
      topic: topic.trim(),
      domains,
      trap: trap.trim() || undefined,
      source: source.trim(),
      createdAt: initial?.createdAt ?? today,
      // Saving after editing means you've checked it against your notes.
      needsVerification: false,
      weekId: initial?.weekId ?? prefill?.weekId,
    });
    setError(null);
  }

  const input =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
  const labelCls = "mb-1 block text-sm font-medium text-slate-700";

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <h2 className="text-base font-semibold text-slate-900">{editing ? "Edit question" : "Add a practice question"}</h2>
        <p className="-mt-2 text-xs text-slate-500">
          Write questions from your own course material. If you are unsure of a fact, check your notes or Lexicomp first.
        </p>

        <div>
          <label htmlFor="q-stem" className={labelCls}>
            Question stem
          </label>
          <textarea id="q-stem" rows={3} className={input} value={stem} onChange={(e) => setStem(e.target.value)} />
        </div>

        <fieldset>
          <legend className={labelCls}>Answer choices (select the correct one)</legend>
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct"
                  aria-label={`Choice ${LETTERS[i]} is correct`}
                  checked={correctIndex === i}
                  onChange={() => setCorrectIndex(i)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="w-5 text-sm font-semibold text-slate-500">{LETTERS[i]}.</span>
                <input
                  aria-label={`Choice ${LETTERS[i]}`}
                  className={`${input} ${correctIndex === i ? "border-emerald-500 ring-1 ring-emerald-500" : ""}`}
                  value={opt}
                  onChange={(e) => setOptions((o) => o.map((v, j) => (j === i ? e.target.value : v)))}
                />
              </div>
            ))}
          </div>
          <div className="mt-2">
            {options.length < 5 ? (
              <button type="button" onClick={() => setOptions((o) => [...o, ""])} className="text-xs font-medium text-indigo-700 hover:underline">
                + Add choice E
              </button>
            ) : (
              <button type="button" onClick={removeFifth} className="text-xs font-medium text-slate-500 hover:underline">
                − Remove choice E
              </button>
            )}
          </div>
        </fieldset>

        <div>
          <label htmlFor="q-rationale" className={labelCls}>
            Step-by-step rationale
          </label>
          <textarea
            id="q-rationale"
            rows={5}
            className={`${input} font-mono`}
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder={"1. ...\n2. ...\nWhy each distractor is wrong: ..."}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="q-topic" className={labelCls}>
              Topic
            </label>
            <input id="q-topic" className={input} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Dilutions" />
          </div>
          <div>
            <label htmlFor="q-source" className={labelCls}>
              Source
            </label>
            <input id="q-source" className={input} value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. PMD 626 problem set 2" />
          </div>
        </div>

        <div>
          <label htmlFor="q-trap" className={labelCls}>
            Trap / key point <span className="font-normal text-slate-500">(optional, used when you turn a miss into a card)</span>
          </label>
          <input id="q-trap" className={input} value={trap} onChange={(e) => setTrap(e.target.value)} />
        </div>

        <DomainPicker value={domains} onToggle={toggleDomain} />

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {editing ? "Save changes" : "Add question"}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
          )}
        </div>
      </form>
    </Panel>
  );
}
