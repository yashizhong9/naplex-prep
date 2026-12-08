"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { formatShort, todayISO } from "@/lib/dates";
import { DOMAINS, domainInfo } from "@/lib/domains";
import { useAnswers, useCheckpointResults } from "@/lib/hooks";
import { domainAccuracy, formatPct, latestRanked, practiceAccuracy, rankDomains, resultPercent } from "@/lib/readiness";
import { CHECKPOINTS, TARGET_NOTE, TARGET_PERCENT, type Checkpoint } from "@/lib/roadmap";
import type { CheckpointResult, Domain } from "@/lib/types";
import { Card as Panel, CardTitle, DomainBadge } from "@/components/ui";
import TargetMeter from "./TargetMeter";

type Range = 30 | 90 | null;

export default function CheckpointsApp() {
  use(browser("Checkpoint scores and practice history are stored in localStorage."));
  const today = todayISO();
  const [answers] = useAnswers();
  const [results, setResults] = useCheckpointResults();
  const [range, setRange] = useState<Range>(30);

  const acc = practiceAccuracy(answers, today, range);
  const byDomain = domainAccuracy(answers, today, range);
  const ranked = latestRanked(results);
  const rankedFrom = ranked ? CHECKPOINTS.find((c) => c.id === ranked.checkpointId) : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Checkpoints & readiness</h1>
        <p className="mt-1 text-sm text-slate-600">Checkpoints from page 2 of your study plan, and your accuracy against the 75% working target.</p>
      </div>

      <Panel>
        <CardTitle
          aside={
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
              {(
                [
                  [30, "30 days"],
                  [90, "90 days"],
                  [null, "All time"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={range === v}
                  onClick={() => setRange(v)}
                  className={`rounded-md px-2.5 py-1 font-semibold ${range === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        >
          Mixed-question accuracy
        </CardTitle>
        <TargetMeter pct={acc.pct} label={`${acc.correct} of ${acc.total} practice questions correct`} />
        <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">{TARGET_NOTE}</p>
        <p className="mt-2 text-xs text-slate-500">Counts untimed and timed practice. Friday Review re-attempts are left out.</p>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel>
          <CardTitle aside={<span className="text-xs text-slate-500">practice questions</span>}>Accuracy by domain</CardTitle>
          <table className="w-full text-sm">
            <caption className="sr-only">Practice accuracy per NABP domain, with the 75% target marked</caption>
            <tbody>
              {DOMAINS.map((d) => {
                const a = byDomain[d.id];
                return (
                  <tr key={d.id} title={`${d.id}: ${a.correct} of ${a.total} correct`}>
                    <th scope="row" className="w-12 py-1.5 text-left font-medium">
                      <DomainBadge domain={d.id} />
                    </th>
                    <td className="py-1.5">
                      <div className="relative h-3 rounded-full bg-slate-100">
                        {a.pct !== null && a.pct > 0 && <div className="h-3 rounded-r-[4px] rounded-l-full bg-indigo-500" style={{ width: `${a.pct}%` }} />}
                        <div className="absolute -bottom-0.5 -top-0.5 w-0.5 bg-slate-900" style={{ left: `${TARGET_PERCENT}%` }} aria-hidden />
                      </div>
                    </td>
                    <td className="w-24 py-1.5 pl-3 text-right tabular-nums text-slate-700">
                      {formatPct(a.pct)} <span className="text-[11px] text-slate-400">({a.total})</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-slate-500">Black line = {TARGET_PERCENT}% target. Number in brackets = questions answered.</p>
        </Panel>

        <Panel>
          <CardTitle>Weak-domain map</CardTitle>
          {ranked ? (
            <>
              <p className="-mt-2 mb-3 text-xs text-slate-500">
                From {rankedFrom?.when ?? "checkpoint"} on {formatShort(ranked.date)}, weakest first.
              </p>
              <ol className="space-y-1.5">
                {rankDomains(ranked).map((r, i) => (
                  <li key={r.domain} className="flex items-center gap-2 text-sm">
                    <span className="w-5 text-right font-semibold tabular-nums text-slate-500">{i + 1}.</span>
                    <DomainBadge domain={r.domain} />
                    <span className="flex-1 truncate text-slate-700">{domainInfo(r.domain).name}</span>
                    <span className="tabular-nums font-medium text-slate-900">{Math.round(r.pct)}%</span>
                    {i === 0 && <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] font-semibold text-orange-800">Weakest</span>}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-slate-500">The roadmap&apos;s “Weakest domain” weeks use this ranking.</p>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              Add per-domain scores to a checkpoint result (for example your Aug 2028 Pre-NAPLEX) to rank your weak domains. The plan says
              this ranking sets Sep to Jan.
            </p>
          )}
        </Panel>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Checkpoints</h2>
        {CHECKPOINTS.map((cp) => (
          <CheckpointCard
            key={cp.id}
            checkpoint={cp}
            today={today}
            results={results.filter((r) => r.checkpointId === cp.id)}
            onAdd={(r) => setResults((prev) => [...prev, r])}
            onDelete={(id) => setResults((prev) => prev.filter((r) => r.id !== id))}
          />
        ))}
      </div>
    </div>
  );
}

function statusOf(cp: Checkpoint, today: string, hasResult: boolean): { label: string; style: string } {
  if (hasResult) return { label: "✓ Done", style: "bg-emerald-100 text-emerald-800" };
  const month = today.slice(0, 7);
  if (cp.dueMonth === month) return { label: "Due this month", style: "bg-indigo-100 text-indigo-800" };
  if (cp.dueMonth < month) return { label: "No result yet", style: "bg-slate-100 text-slate-600" };
  return { label: "Upcoming", style: "bg-slate-100 text-slate-600" };
}

function CheckpointCard({
  checkpoint: cp,
  today,
  results,
  onAdd,
  onDelete,
}: {
  checkpoint: Checkpoint;
  today: string;
  results: CheckpointResult[];
  onAdd: (r: CheckpointResult) => void;
  onDelete: (id: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const status = statusOf(cp, today, results.length > 0);

  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{cp.when}</p>
          <p className="font-semibold text-slate-900">{cp.name}</p>
          <p className="text-sm text-slate-600">What to do with the result: {cp.action}</p>
        </div>
        <span className={`rounded px-2 py-0.5 text-xs font-semibold ${status.style}`}>{status.label}</span>
      </div>

      {results.length > 0 && (
        <ul className="mt-4 space-y-3">
          {results
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((r) => {
              const pct = resultPercent(r);
              const ranks = rankDomains(r);
              return (
                <li key={r.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-900">
                      {formatShort(r.date)}
                      {r.total !== undefined && r.correct !== undefined && (
                        <span className="ml-2 font-normal text-slate-600">
                          {r.correct}/{r.total} correct
                        </span>
                      )}
                      {r.scaled !== undefined && <span className="ml-2 font-normal text-slate-600">Scaled score: {r.scaled}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Delete this result?")) onDelete(r.id);
                      }}
                      className="rounded-md px-2 py-0.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                  {pct !== null && (
                    <div className="mt-2">
                      <TargetMeter pct={pct} label="Percent correct" size="sm" />
                    </div>
                  )}
                  {ranks.length > 0 && (
                    <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                      Domains, weakest first:
                      {ranks.map((x) => (
                        <span key={x.domain} className="inline-flex items-center gap-1">
                          <DomainBadge domain={x.domain} /> {Math.round(x.pct)}%
                        </span>
                      ))}
                    </p>
                  )}
                  {r.notes && <p className="mt-2 text-sm italic text-slate-700">{r.notes}</p>}
                </li>
              );
            })}
        </ul>
      )}

      {adding ? (
        <ResultForm
          checkpoint={cp}
          today={today}
          onSave={(r) => {
            onAdd(r);
            setAdding(false);
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
        >
          + Add result
        </button>
      )}
    </Panel>
  );
}

function num(v: string): number | undefined {
  if (v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function ResultForm({
  checkpoint,
  today,
  onSave,
  onCancel,
}: {
  checkpoint: Checkpoint;
  today: string;
  onSave: (r: CheckpointResult) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(today);
  const [correct, setCorrect] = useState("");
  const [total, setTotal] = useState("");
  const [scaled, setScaled] = useState("");
  const [domainScores, setDomainScores] = useState<Partial<Record<Domain, string>>>({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const c = num(correct);
    const t = num(total);
    const s = num(scaled);
    if ([c, t, s].some((x) => Number.isNaN(x))) return setError("Scores must be numbers.");
    if ((c === undefined) !== (t === undefined)) return setError("Enter both questions correct and total questions.");
    if (t !== undefined && c !== undefined && (t <= 0 || c < 0 || c > t)) return setError("Correct must be between 0 and the total.");
    if (c === undefined && s === undefined) return setError(checkpoint.nabp ? "Enter a score (correct/total) or a scaled score." : "Enter how many you got correct out of the total.");

    const scores: Partial<Record<Domain, number>> = {};
    for (const d of DOMAINS) {
      const v = num(domainScores[d.id] ?? "");
      if (v === undefined) continue;
      if (Number.isNaN(v) || v < 0 || v > 100) return setError(`${d.id} score must be a percent from 0 to 100.`);
      scores[d.id] = v;
    }

    onSave({
      id: crypto.randomUUID(),
      checkpointId: checkpoint.id,
      date,
      correct: c,
      total: t,
      scaled: s,
      domainScores: scores,
      notes: notes.trim(),
    });
  }

  const input = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
  const label = "mb-1 block text-xs font-medium text-slate-700";

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4" noValidate>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor={`${checkpoint.id}-date`} className={label}>
            Date
          </label>
          <input id={`${checkpoint.id}-date`} type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${checkpoint.id}-c`} className={label}>
            Correct
          </label>
          <input id={`${checkpoint.id}-c`} inputMode="numeric" className={input} value={correct} onChange={(e) => setCorrect(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${checkpoint.id}-t`} className={label}>
            Total questions
          </label>
          <input id={`${checkpoint.id}-t`} inputMode="numeric" className={input} value={total} onChange={(e) => setTotal(e.target.value)} />
        </div>
        {checkpoint.nabp && (
          <div>
            <label htmlFor={`${checkpoint.id}-s`} className={label}>
              Scaled score
            </label>
            <input id={`${checkpoint.id}-s`} inputMode="numeric" className={input} value={scaled} onChange={(e) => setScaled(e.target.value)} />
          </div>
        )}
      </div>

      <fieldset>
        <legend className={label}>Per-domain % correct (optional, from your score report; used to rank weak domains)</legend>
        <div className="grid grid-cols-5 gap-2">
          {DOMAINS.map((d) => (
            <label key={d.id} className="text-xs">
              <span className="mb-1 block font-semibold text-slate-600">{d.id}</span>
              <input
                inputMode="decimal"
                className={input}
                value={domainScores[d.id] ?? ""}
                onChange={(e) => setDomainScores((prev) => ({ ...prev, [d.id]: e.target.value }))}
                aria-label={`${d.id} percent correct`}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${checkpoint.id}-n`} className={label}>
          Notes
        </label>
        <input id={`${checkpoint.id}-n`} className={input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. ran short on time in the last 20 Qs" />
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Save result
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
          Cancel
        </button>
      </div>
    </form>
  );
}
