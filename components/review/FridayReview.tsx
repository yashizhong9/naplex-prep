"use client";

import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { addDays, formatShort, todayISO, weekdayOf } from "@/lib/dates";
import { DOMAINS } from "@/lib/domains";
import { ERROR_REASONS, reasonInfo, topReasons } from "@/lib/errors";
import { useErrorLog, usePendingMisses, useQuestions } from "@/lib/hooks";
import { deleteEntry, setEntryResolved, shuffle } from "@/lib/practice";
import type { ErrorReason } from "@/lib/types";
import { Card as Panel, CardTitle, DomainBadge } from "@/components/ui";
import QuizRunner, { type QuizSession } from "@/components/practice/QuizRunner";
import MissToCardButton from "@/components/practice/MissToCardButton";
import Link from "next/link";

type Window = "week" | "all";
type StatusFilter = "open" | "resolved" | "all";

export default function FridayReview() {
  use(browser("The error log is stored in localStorage."));
  const today = todayISO();
  const [log] = useErrorLog();
  const [questions] = useQuestions();
  const [pending] = usePendingMisses();
  const [range, setRange] = useState<Window>("week");
  // A link like /review#err-<id> (from the Study Helper lookup) shows every entry and scrolls to that one.
  const [focusId] = useState(() => (window.location.hash.startsWith("#err-") ? window.location.hash.slice(5) : null));
  const [status, setStatus] = useState<StatusFilter>(focusId ? "all" : "open");

  useEffect(() => {
    if (focusId) document.getElementById(`err-${focusId}`)?.scrollIntoView({ block: "center" });
  }, [focusId]);
  const [session, setSession] = useState<QuizSession | null>(null);

  const weekStart = addDays(today, -6);
  const inRange = range === "week" ? log.filter((e) => e.date >= weekStart) : log;
  const openEntries = log.filter((e) => !e.resolved);
  const openQuestionIds = [...new Set(openEntries.map((e) => e.questionId))];
  const retryable = questions.filter((q) => openQuestionIds.includes(q.id));
  const { reasons: top, count: topCount } = topReasons(inRange);

  if (session) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Friday Review</h1>
        <QuizRunner session={session} today={today} onExit={() => setSession(null)} />
      </div>
    );
  }

  const reasonRows = ERROR_REASONS.map((r) => ({ key: r.id, label: r.id, sub: r.meaning, value: inRange.filter((e) => e.reason === r.id).length }));
  const domainRows = DOMAINS.map((d) => ({
    key: d.id,
    label: d.id,
    sub: `${d.name} (${d.weight}%)`,
    value: inRange.filter((e) => e.snapshot.domains.includes(d.id)).length,
  }));

  const listed = log
    .filter((e) => (status === "all" ? true : status === "open" ? !e.resolved : e.resolved))
    .slice()
    .reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Friday Review</h1>
          <p className="mt-1 text-sm text-slate-600">
            {weekdayOf(today) === "Fri" ? "It's Friday. " : ""}Review the error log every Friday. Your most common reason tells you what
            to fix.
          </p>
        </div>
        <div className="flex rounded-lg bg-slate-200/60 p-1 text-sm">
          {(
            [
              ["week", "Last 7 days"],
              ["all", "All time"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={range === id}
              onClick={() => setRange(id)}
              className={`rounded-md px-3 py-1 font-medium ${range === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {pending.length > 0 && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {pending.length} missed {pending.length === 1 ? "question still needs" : "questions still need"} a reason.{" "}
          <Link href="/practice" className="font-semibold underline">
            Log {pending.length === 1 ? "it" : "them"} on the Practice page
          </Link>
          .
        </p>
      )}

      {/* #1 reason */}
      <Panel className={top.length ? "border-indigo-200 bg-indigo-50/50" : ""}>
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          #1 error reason · {range === "week" ? `${formatShort(weekStart)} – ${formatShort(today)}` : "all time"}
        </p>
        {top.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            No misses logged {range === "week" ? "in the last 7 days" : "yet"}. Do some mixed questions on the Practice page, and every
            miss will show up here.
          </p>
        ) : (
          <div className="mt-2 space-y-3">
            <p className="text-2xl font-semibold text-slate-900">
              {top.join(" + ")}
              <span className="ml-2 text-base font-normal text-slate-500">
                {topCount} of {inRange.length} {inRange.length === 1 ? "miss" : "misses"}
                {top.length > 1 && " each (tie)"}
              </span>
            </p>
            {top.map((r) => {
              const info = reasonInfo(r);
              return (
                <div key={r} className="rounded-lg bg-white p-3 ring-1 ring-inset ring-indigo-100">
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-900">{r}</span> = {info.meaning}
                  </p>
                  <p className="mt-1 text-sm text-slate-900">
                    <span className="font-semibold text-indigo-800">Fix: </span>
                    {info.fix}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">From your study plan, {info.fixSource}</p>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel>
          <CardTitle aside={<span className="text-xs text-slate-500">{inRange.length} logged</span>}>Misses by reason</CardTitle>
          <BarList rows={reasonRows} highlight={top} />
        </Panel>
        <Panel>
          <CardTitle aside={<span className="text-xs text-slate-500">by question tag</span>}>Misses by NABP domain</CardTitle>
          <BarList rows={domainRows} />
        </Panel>
      </div>

      {/* Friday Review Mode */}
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Friday Review Mode</h2>
            <p className="mt-1 text-sm text-slate-600">
              Re-attempt every question with an open miss ({retryable.length}). Mark each one resolved once you&apos;ve mastered it.
            </p>
          </div>
          <button
            type="button"
            disabled={retryable.length === 0 || pending.length > 0}
            onClick={() => setSession({ mode: "friday", questions: shuffle(retryable) })}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {pending.length > 0 ? "Log pending misses first" : retryable.length === 0 ? "No open misses" : `Start Friday Review (${retryable.length})`}
          </button>
        </div>
      </Panel>

      {/* Error log */}
      <Panel>
        <CardTitle
          aside={
            <div className="flex gap-1">
              {(
                [
                  ["open", `Open (${openEntries.length})`],
                  ["resolved", `Resolved (${log.length - openEntries.length})`],
                  ["all", `All (${log.length})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={status === id}
                  onClick={() => setStatus(id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    status === id ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        >
          Error log
        </CardTitle>

        {listed.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing here.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {listed.map((e) => {
              const q = questions.find((x) => x.id === e.questionId);
              return (
                <li key={e.id} id={`err-${e.id}`} className={`py-3 ${focusId === e.id ? "-mx-2 rounded-lg px-2 ring-2 ring-indigo-400" : ""}`}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ReasonBadge reason={e.reason} />
                    {e.snapshot.domains.map((d) => (
                      <DomainBadge key={d} domain={d} />
                    ))}
                    {e.snapshot.topic && <span className="text-xs font-medium text-slate-700">{e.snapshot.topic}</span>}
                    <span className="text-xs text-slate-500">· {formatShort(e.date)}</span>
                    {e.resolved && <span className="text-xs font-semibold text-emerald-700">· Resolved {e.resolvedAt ? formatShort(e.resolvedAt) : ""}</span>}
                    {!q && <span className="text-xs text-slate-400">· {e.questionId.startsWith("quiz:") ? "from a Study Helper quick quiz" : "question deleted"}</span>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-800">{e.snapshot.stem}</p>
                  <p className="mt-0.5 text-xs">
                    <span className="text-red-700">You: {e.snapshot.chosen}</span>
                    <span className="mx-1.5 text-slate-300">|</span>
                    <span className="text-emerald-700">Correct: {e.snapshot.correct}</span>
                  </p>
                  {e.note && <p className="mt-1 text-sm italic text-slate-700">“{e.note}”</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <MissToCardButton entryId={e.id} question={q} today={today} />
                    <button
                      type="button"
                      onClick={() => setEntryResolved(e.id, !e.resolved, today)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      {e.resolved ? "Reopen" : "Mark resolved"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Delete this error-log entry?")) deleteEntry(e.id);
                      }}
                      className="rounded-md px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}

const REASON_STYLE: Record<ErrorReason, string> = {
  Knowledge: "bg-sky-100 text-sky-900",
  Calc: "bg-violet-100 text-violet-900",
  Misread: "bg-amber-100 text-amber-900",
  Trap: "bg-rose-100 text-rose-900",
};

function ReasonBadge({ reason }: { reason: ErrorReason }) {
  return <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${REASON_STYLE[reason]}`}>{reason}</span>;
}

/** Single-series horizontal bars: one hue, value printed beside each bar, labels in text color. */
function BarList({
  rows,
  highlight = [],
}: {
  rows: { key: string; label: string; sub: string; value: number }[];
  highlight?: string[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Count of logged misses</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} title={`${r.label}: ${r.value} ${r.value === 1 ? "miss" : "misses"}`}>
            <th scope="row" className="w-24 py-1.5 pr-3 text-left align-middle font-medium text-slate-800">
              {r.label}
              {highlight.includes(r.key) && <span className="ml-1 text-[10px] font-semibold text-indigo-700">#1</span>}
              <span className="block text-[11px] font-normal leading-tight text-slate-500">{r.sub}</span>
            </th>
            <td className="py-1.5 align-middle">
              <div className="flex items-center gap-2">
                <div className="h-3 flex-1">
                  {r.value > 0 && <div className="h-3 rounded-r-[4px] bg-indigo-500" style={{ width: `${(r.value / max) * 100}%` }} />}
                </div>
                <span className="w-6 text-right tabular-nums text-slate-700">{r.value}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
