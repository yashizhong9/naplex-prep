"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { usePendingMisses } from "@/lib/hooks";
import { addPendingMisses, recordAnswers, resolveQuestion } from "@/lib/practice";
import type { Question } from "@/lib/types";
import { Card as Panel } from "@/components/ui";
import QuestionView, { QuestionMeta, Rationale } from "./QuestionView";
import LogMissForm from "./LogMissForm";
import MissToCardButton from "./MissToCardButton";

export type QuizMode = "untimed" | "timed" | "friday";

export interface QuizSession {
  mode: QuizMode;
  questions: Question[];
  /** Timed mode: epoch ms when time runs out (set in the Start click handler). */
  endsAt?: number;
  timeLimitMin?: number;
}

interface Props {
  session: QuizSession;
  today: string;
  onExit: () => void;
}

export default function QuizRunner({ session, today, onExit }: Props) {
  return session.mode === "timed" ? (
    <TimedRunner session={session} today={today} onExit={onExit} />
  ) : (
    <StepRunner session={session} today={today} onExit={onExit} />
  );
}

// ---------------------------------------------------------------------------
// Untimed + Friday Review: answer one question at a time with immediate feedback.

function StepRunner({ session, today, onExit }: Props) {
  const { questions, mode } = session;
  const friday = mode === "friday";
  const [pendingList] = usePendingMisses();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [entryId, setEntryId] = useState<string | null>(null);
  const [resolved, setResolved] = useState<string[]>([]);
  const [tally, setTally] = useState({ correct: 0, missed: 0 });
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const pending = pendingId ? pendingList.find((p) => p.id === pendingId) : undefined;
  const mustLog = submitted && pending !== undefined;
  const isCorrect = submitted && selected === q?.correctIndex;

  function submit() {
    if (selected === null || !q) return;
    setSubmitted(true);
    recordAnswers([{ date: today, questionId: q.id, correct: selected === q.correctIndex, mode, domains: q.domains }]);
    if (selected === q.correctIndex) {
      setTally((t) => ({ ...t, correct: t.correct + 1 }));
    } else {
      setTally((t) => ({ ...t, missed: t.missed + 1 }));
      const [id] = addPendingMisses([{ questionId: q.id, chosenIndex: selected }], today);
      setPendingId(id);
    }
  }

  function next() {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setSubmitted(false);
    setPendingId(null);
    setEntryId(null);
  }

  if (finished || !q) {
    return (
      <Panel className="text-center">
        <p className="text-lg font-semibold text-slate-900">{friday ? "Friday Review done" : "Quiz complete"}</p>
        <p className="mt-1 text-sm text-slate-600">
          {tally.correct} of {questions.length} correct · {tally.missed} missed (all logged)
          {friday && ` · ${resolved.length} marked resolved`}
        </p>
        <button type="button" onClick={onExit} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          {friday ? "Back to Friday Review" : "Back to practice"}
        </button>
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      <RunnerHeader
        label={friday ? "Friday Review Mode" : "Untimed practice"}
        position={`${idx + 1} / ${questions.length}`}
        onExit={onExit}
        exitBlocked={mustLog}
      />
      <Panel>
        <div className="mb-3">
          <QuestionMeta question={q} />
        </div>
        <QuestionView question={q} selected={selected} onSelect={submitted ? undefined : setSelected} reveal={submitted} />

        {!submitted ? (
          <button
            type="button"
            onClick={submit}
            disabled={selected === null}
            className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
          >
            Submit answer
          </button>
        ) : (
          <div className="mt-5 space-y-4">
            <p className={`text-sm font-semibold ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>
              {isCorrect ? "✓ Correct" : "✗ Incorrect"}
            </p>
            <Rationale question={q} />

            {pending && <LogMissForm pending={pending} question={q} onLogged={(e) => setEntryId(e.id)} />}
            {entryId && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-slate-600">✓ Logged in your error log.</span>
                <MissToCardButton entryId={entryId} question={q} today={today} />
              </div>
            )}

            {friday && isCorrect && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                {resolved.includes(q.id) ? (
                  <span className="text-sm font-medium text-emerald-800">✓ Marked resolved</span>
                ) : (
                  <>
                    <span className="text-sm text-emerald-900">Got it right. Mastered it?</span>
                    <button
                      type="button"
                      onClick={() => {
                        resolveQuestion(q.id, today);
                        setResolved((r) => [...r, q.id]);
                      }}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark resolved (mastered)
                    </button>
                    <span className="text-xs text-emerald-800">or leave it open to see it again next Friday.</span>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={next}
              disabled={mustLog}
              className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {mustLog ? "Log the miss to continue" : idx + 1 >= questions.length ? "Finish" : "Next question →"}
            </button>
          </div>
        )}
      </Panel>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Timed: exam-style. No feedback until the end; then every miss must be logged.

function TimedRunner({ session, today, onExit }: Props) {
  const { questions } = session;
  const [pendingList] = usePendingMisses();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"running" | "results">("running");
  const [timedOut, setTimedOut] = useState(false);
  /** questionId -> pending miss id created at the end. */
  const [pendingIds, setPendingIds] = useState<Record<string, string>>({});
  /** questionId -> error-log entry id once logged. */
  const [entryIds, setEntryIds] = useState<Record<string, string>>({});

  function finish(outOfTime: boolean) {
    if (phase !== "running") return;
    recordAnswers(
      questions.flatMap((q, i) => {
        const chosen = answers[i];
        return chosen === null ? [] : [{ date: today, questionId: q.id, correct: chosen === q.correctIndex, mode: "timed" as const, domains: q.domains }];
      }),
    );
    const misses = questions
      .map((q, i) => ({ q, chosen: answers[i] }))
      .filter((x): x is { q: Question; chosen: number } => x.chosen !== null && x.chosen !== x.q.correctIndex);
    const ids = addPendingMisses(
      misses.map((m) => ({ questionId: m.q.id, chosenIndex: m.chosen })),
      today,
    );
    setPendingIds(Object.fromEntries(misses.map((m, i) => [m.q.id, ids[i]])));
    setTimedOut(outOfTime);
    setPhase("results");
    window.scrollTo({ top: 0 });
  }

  if (phase === "results") {
    const answered = answers.filter((a) => a !== null).length;
    const correct = questions.filter((q, i) => answers[i] === q.correctIndex).length;
    const openIds = new Set(pendingList.map((p) => p.id));
    const stillToLog = Object.values(pendingIds).filter((id) => openIds.has(id)).length;
    return (
      <div className="space-y-4">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Timed results{timedOut ? " · time ran out" : ""}
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {correct} / {questions.length} correct
            <span className="ml-2 text-base font-normal text-slate-500">
              ({questions.length ? Math.round((correct / questions.length) * 100) : 0}%)
            </span>
          </p>
          <p className="text-sm text-slate-600">
            {answered} answered · {questions.length - answered} unanswered (not logged as errors)
          </p>
          {stillToLog > 0 ? (
            <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              Log the reason for each miss below ({stillToLog} left) before you finish.
            </p>
          ) : (
            <button type="button" onClick={onExit} className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Done
            </button>
          )}
        </Panel>

        {questions.map((q, i) => {
          const pending = pendingList.find((p) => p.id === pendingIds[q.id]);
          const entryId = entryIds[q.id];
          const status = answers[i] === null ? "Unanswered" : answers[i] === q.correctIndex ? "Correct" : "Missed";
          return (
            <Panel key={q.id}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <QuestionMeta question={q} />
                <span
                  className={`text-xs font-semibold ${
                    status === "Correct" ? "text-emerald-700" : status === "Missed" ? "text-red-700" : "text-slate-500"
                  }`}
                >
                  {i + 1}. {status}
                </span>
              </div>
              <QuestionView question={q} selected={answers[i]} reveal />
              <div className="mt-4 space-y-3">
                <Rationale question={q} />
                {pending && (
                  <LogMissForm pending={pending} question={q} onLogged={(e) => setEntryIds((m) => ({ ...m, [q.id]: e.id }))} />
                )}
                {entryId && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-medium text-slate-600">✓ Logged in your error log.</span>
                    <MissToCardButton entryId={entryId} question={q} today={today} />
                  </div>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    );
  }

  const q = questions[idx];
  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <div className="space-y-4">
      <RunnerHeader
        label="Timed practice"
        position={`${idx + 1} / ${questions.length}`}
        onExit={onExit}
        extra={session.endsAt ? <Countdown endsAt={session.endsAt} totalMin={session.timeLimitMin ?? 0} onExpire={() => finish(true)} /> : null}
      />
      <Panel>
        <div className="mb-3">
          <QuestionMeta question={q} />
        </div>
        <QuestionView
          question={q}
          selected={answers[idx]}
          onSelect={(choice) => setAnswers((a) => a.map((v, i) => (i === idx ? choice : v)))}
          reveal={false}
        />
        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIdx(idx - 1)}
            disabled={idx === 0}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            ← Back
          </button>
          {idx + 1 < questions.length ? (
            <button
              type="button"
              onClick={() => setIdx(idx + 1)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => finish(false)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Finish and see results
            </button>
          )}
        </div>
      </Panel>

      <div className="flex flex-wrap items-center gap-1.5" aria-label="Question navigator">
        {questions.map((qq, i) => (
          <button
            key={qq.id}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}`}
            className={`h-8 w-8 rounded-md text-xs font-semibold ${
              i === idx
                ? "bg-indigo-600 text-white"
                : answers[i] !== null
                  ? "bg-indigo-100 text-indigo-800"
                  : "bg-white text-slate-500 ring-1 ring-inset ring-slate-300"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <span className="ml-2 text-xs text-slate-500">
          {answeredCount}/{questions.length} answered
        </span>
        <button
          type="button"
          onClick={() => finish(false)}
          className="ml-auto rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Finish early
        </button>
      </div>
    </div>
  );
}

function Countdown({ endsAt, totalMin, onExpire }: { endsAt: number; totalMin: number; onExpire: () => void }) {
  const [left, setLeft] = useState(totalMin * 60);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    const id = window.setInterval(() => {
      const secs = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(secs);
      if (secs === 0) {
        window.clearInterval(id);
        expire();
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <span
      className={`rounded-md px-2 py-1 font-mono text-sm font-semibold tabular-nums ${left <= 60 ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-800"}`}
      aria-live={left <= 60 ? "polite" : "off"}
    >
      ⏱ {mm}:{ss}
    </span>
  );
}

function RunnerHeader({
  label,
  position,
  onExit,
  exitBlocked = false,
  extra,
}: {
  label: string;
  position: string;
  onExit: () => void;
  exitBlocked?: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-slate-900">{label}</span>
        <span className="text-xs tabular-nums text-slate-500">Question {position}</span>
      </div>
      <div className="flex items-center gap-2">
        {extra}
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Leave this session? Answers so far are not saved (logged misses stay in your error log).")) onExit();
          }}
          disabled={exitBlocked}
          title={exitBlocked ? "Log the miss first" : undefined}
          className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
        >
          Exit
        </button>
      </div>
    </div>
  );
}
