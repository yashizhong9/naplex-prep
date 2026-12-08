"use client";

import { useState } from "react";
import { ERROR_REASONS } from "@/lib/errors";
import { logPendingMiss, optionLabel } from "@/lib/practice";
import type { ErrorLogEntry, ErrorReason, PendingMiss, Question } from "@/lib/types";

interface Props {
  pending: PendingMiss;
  question: Question | undefined;
  /** Show the stem and answers (used when the question itself is not already on screen). */
  showQuestion?: boolean;
  onLogged?: (entry: ErrorLogEntry) => void;
}

/** Mandatory 4-way error log for one missed question. */
export default function LogMissForm({ pending, question, showQuestion = false, onLogged }: Props) {
  const [reason, setReason] = useState<ErrorReason | null>(null);
  const [note, setNote] = useState("");

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!reason) return;
    const entry = logPendingMiss(pending, question, reason, note);
    onLogged?.(entry);
  }

  return (
    <form onSubmit={save} className="rounded-lg border-2 border-red-200 bg-red-50/50 p-4">
      <p className="text-sm font-semibold text-red-900">Log this miss: why did you get it wrong?</p>

      {showQuestion && question && (
        <div className="mt-2 space-y-1 text-sm">
          <p className="text-slate-800">{question.stem}</p>
          <p className="text-red-800">Your answer: {optionLabel(question, pending.chosenIndex)}</p>
          <p className="text-emerald-800">Correct: {optionLabel(question, question.correctIndex)}</p>
        </div>
      )}

      <fieldset className="mt-3 grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Error reason</legend>
        {ERROR_REASONS.map((r) => (
          <label
            key={r.id}
            className={`flex cursor-pointer items-start gap-2 rounded-lg border bg-white px-3 py-2 text-sm ${
              reason === r.id ? "border-red-500 ring-1 ring-red-500" : "border-slate-200 hover:border-red-300"
            }`}
          >
            <input
              type="radio"
              name={`reason-${pending.id}`}
              value={r.id}
              checked={reason === r.id}
              onChange={() => setReason(r.id)}
              className="mt-0.5 accent-red-600"
            />
            <span>
              <span className="font-semibold text-slate-900">{r.id}</span>
              <span className="block text-xs text-slate-600">{r.meaning}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <label htmlFor={`note-${pending.id}`} className="mt-3 block text-sm font-medium text-slate-700">
        Takeaway / trap note <span className="font-normal text-slate-500">(one line, optional)</span>
      </label>
      <input
        id={`note-${pending.id}`}
        value={note}
        maxLength={160}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. Female: × 0.85 once, not twice"
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100"
      />

      <button
        type="submit"
        disabled={!reason}
        className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {reason ? "Save to error log" : "Pick a reason to continue"}
      </button>
    </form>
  );
}
