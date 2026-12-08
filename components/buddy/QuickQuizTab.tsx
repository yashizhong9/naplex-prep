"use client";

import { useState } from "react";
import { todayISO } from "@/lib/dates";
import { ERROR_REASONS } from "@/lib/errors";
import { activeTermId, buildQuiz, logQuizMiss, quizCandidates, weakestErrorDomain, type QuizFilter, type QuizItem } from "@/lib/helper";
import { useCards, useErrorLog, useMaintenanceMode } from "@/lib/hooks";
import { SEED_CARDS } from "@/lib/seedCards";
import { ALL_STARTER_CARDS } from "@/lib/starterDecks";
import type { Card, ErrorReason } from "@/lib/types";
import { DomainBadge } from "@/components/ui";

const LETTERS = "ABCD";
const QUIZ_SIZE = 5;

interface Answer {
  chosen: number;
  /** Set once the miss is saved to the error log. */
  loggedAs?: ErrorReason;
  skipped?: boolean;
}

/** 5-question rapid drills built from your own cards; misses can go straight into the 4-way error log. */
export default function QuickQuizTab() {
  const today = todayISO();
  const [cards] = useCards();
  const [log] = useErrorLog();
  const [maintenance] = useMaintenanceMode();
  const [items, setItems] = useState<QuizItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [message, setMessage] = useState<string | null>(null);

  const weak = weakestErrorDomain(log);
  const term = activeTermId(today);
  const filters: { id: QuizFilter; label: string; sub: string }[] = [
    { id: "due", label: "Due cards", sub: maintenance ? "Due reviews (Maintenance Mode)" : "Due reviews and new cards" },
    { id: "weak", label: "My weakest error domain", sub: weak ? `${weak}: most misses in your error log` : "Log a miss first" },
    { id: "term", label: "Active trimester", sub: term ? `${term.toUpperCase()} cards (by roadmap week)` : "All cards (APPE / sprint)" },
  ];

  function launch(filter: QuizFilter) {
    const candidates = quizCandidates(filter, cards, log, today, maintenance);
    // Wrong options come from other cards on the site (your deck + starter library), never made up.
    const pool = uniqueById([...cards, ...SEED_CARDS, ...ALL_STARTER_CARDS]);
    const quiz = buildQuiz(candidates, pool, QUIZ_SIZE);
    if (quiz.length === 0) {
      setMessage(
        filter === "weak" && !weak ? "Your error log is empty, so there's no weakest domain yet." : "No cards match this filter yet. Try another one.",
      );
      return;
    }
    setMessage(quiz.length < QUIZ_SIZE ? `Only ${quiz.length} ${quiz.length === 1 ? "card matches" : "cards match"} this filter.` : null);
    setItems(quiz);
    setIndex(0);
    setAnswers({});
  }

  if (!items) {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-slate-700">
          Five quick multiple-choice questions built from your flashcards. Every option is real text from cards on this site; the wrong options
          come from other cards.
        </p>
        <div className="space-y-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => launch(f.id)}
              className="block w-full rounded-lg bg-slate-100 px-3 py-2 text-left hover:bg-indigo-50"
            >
              <span className="font-semibold text-slate-900">⚡ {f.label}</span>
              <span className="block text-xs text-slate-500">{f.sub}</span>
            </button>
          ))}
        </div>
        {message && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">{message}</p>}
      </div>
    );
  }

  if (index >= items.length) {
    const correct = items.filter((it) => answers[it.id]?.chosen === it.correctIndex).length;
    const logged = items.filter((it) => answers[it.id]?.loggedAs).length;
    return (
      <div className="space-y-3 text-sm">
        <div className="rounded-xl bg-indigo-50 p-4 text-center">
          <p className="text-2xl font-bold text-indigo-900">
            {correct}/{items.length}
          </p>
          <p className="text-xs text-indigo-800">
            {correct === items.length ? "Perfect drill 🎉" : `${logged} ${logged === 1 ? "miss" : "misses"} logged to your error log`}
          </p>
        </div>
        <ul className="space-y-1 text-xs">
          {items.map((it, i) => {
            const ok = answers[it.id]?.chosen === it.correctIndex;
            return (
              <li key={it.id} className={ok ? "text-emerald-800" : "text-red-800"}>
                {ok ? "✓" : "✗"} {i + 1}. {it.stem}
              </li>
            );
          })}
        </ul>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setItems(null)}
            className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            New drill
          </button>
        </div>
      </div>
    );
  }

  const item = items[index];
  const answer = answers[item.id];
  const graded = answer !== undefined;
  const missed = graded && answer.chosen !== item.correctIndex;
  const mustDecide = missed && !answer.loggedAs && !answer.skipped;

  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Question {index + 1} of {items.length}
        </span>
        <button type="button" onClick={() => setItems(null)} className="rounded-md px-2 py-0.5 font-medium text-slate-600 hover:bg-slate-100">
          Quit
        </button>
      </div>

      <div>
        <div className="flex flex-wrap gap-1">
          {item.card.domains.map((d) => (
            <DomainBadge key={d} domain={d} />
          ))}
        </div>
        <p className="mt-1.5 whitespace-pre-line font-medium text-slate-900">{item.stem}</p>
      </div>

      <ul className="space-y-1.5">
        {item.options.map((opt, i) => {
          const isCorrect = i === item.correctIndex;
          const isChosen = answer?.chosen === i;
          const style = !graded
            ? "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50"
            : isCorrect
              ? "border-emerald-400 bg-emerald-50"
              : isChosen
                ? "border-red-400 bg-red-50"
                : "border-slate-200 bg-white opacity-70";
          return (
            <li key={i}>
              <button
                type="button"
                disabled={graded}
                onClick={() => setAnswers((a) => ({ ...a, [item.id]: { chosen: i } }))}
                className={`flex w-full gap-2 rounded-lg border px-3 py-2 text-left text-xs text-slate-800 ${style}`}
              >
                <span className="font-bold">{LETTERS[i]}.</span>
                <span className="whitespace-pre-line">{opt}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {graded && (
        <div className={`rounded-lg p-3 text-xs ${missed ? "bg-red-50 text-red-900" : "bg-emerald-50 text-emerald-900"}`}>
          <p className="font-semibold">{missed ? `✗ Not quite. Correct: ${LETTERS[item.correctIndex]}` : "✓ Correct"}</p>
          <p className="mt-1 whitespace-pre-line text-slate-800">{item.explanation}</p>
          {item.trap && (
            <p className="mt-1 text-slate-800">
              <span className="font-semibold">Trap:</span> {item.trap}
            </p>
          )}
        </div>
      )}

      {mustDecide && (
        <MissLogger
          item={item}
          chosen={answer.chosen}
          today={today}
          onLogged={(reason) => setAnswers((a) => ({ ...a, [item.id]: { ...a[item.id], loggedAs: reason } }))}
          onSkip={() => setAnswers((a) => ({ ...a, [item.id]: { ...a[item.id], skipped: true } }))}
        />
      )}
      {answer?.loggedAs && <p className="text-xs font-medium text-emerald-700">✓ Logged to your error log as {answer.loggedAs}.</p>}

      {graded && !mustDecide && (
        <button
          type="button"
          onClick={() => setIndex((i) => i + 1)}
          className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {index + 1 === items.length ? "See results" : "Next question →"}
        </button>
      )}
    </div>
  );
}

function MissLogger({
  item,
  chosen,
  today,
  onLogged,
  onSkip,
}: {
  item: QuizItem;
  chosen: number;
  today: string;
  onLogged: (reason: ErrorReason) => void;
  onSkip: () => void;
}) {
  const [reason, setReason] = useState<ErrorReason | null>(null);
  const [note, setNote] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!reason) return;
        logQuizMiss(item, chosen, reason, note, today);
        onLogged(reason);
      }}
      className="rounded-lg border-2 border-red-200 p-3"
    >
      <p className="text-xs font-semibold text-red-900">Log this miss: why did you get it wrong?</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Error reason">
        {ERROR_REASONS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={reason === r.id}
            title={r.meaning}
            onClick={() => setReason(r.id)}
            className={`rounded-md border px-2 py-1.5 text-left text-xs ${
              reason === r.id ? "border-red-500 bg-red-50 ring-1 ring-red-500" : "border-slate-200 bg-white hover:border-red-300"
            }`}
          >
            <span className="font-semibold text-slate-900">{r.id}</span>
            <span className="block text-[10px] leading-tight text-slate-500">{r.meaning}</span>
          </button>
        ))}
      </div>
      <input
        value={note}
        maxLength={160}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Takeaway / trap note (optional)"
        aria-label="Takeaway or trap note"
        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-red-400 focus:outline-none"
      />
      <div className="mt-2 flex gap-2">
        <button
          type="submit"
          disabled={!reason}
          className="flex-1 rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Save to error log
        </button>
        <button type="button" onClick={onSkip} className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
          Skip
        </button>
      </div>
    </form>
  );
}

function uniqueById(list: Card[]): Card[] {
  const seen = new Set<string>();
  return list.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
}
