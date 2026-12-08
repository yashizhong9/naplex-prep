"use client";

import { useState } from "react";
import { DOMAINS } from "@/lib/domains";
import { shuffle } from "@/lib/practice";
import type { Domain, Question } from "@/lib/types";
import { Card as Panel, CardTitle } from "@/components/ui";
import type { QuizSession } from "./QuizRunner";

type Filter = Domain | "Mixed";
const COUNTS = [5, 10, 20, 40] as const;

interface Props {
  questions: Question[];
  blocked: boolean;
  maintenance: boolean;
  onStart: (session: QuizSession) => void;
  /** Pre-select a domain (e.g. "Quiz my weak domain" from the Study Buddy). */
  initialFilter?: Domain;
}

export default function QuizSetup({ questions, blocked, maintenance, onStart, initialFilter }: Props) {
  const [mode, setMode] = useState<"untimed" | "timed">("untimed");
  const [filter, setFilter] = useState<Filter>(initialFilter ?? "Mixed");
  const [count, setCount] = useState<number>(10);
  const [minutes, setMinutes] = useState<number | null>(null);

  const pool = filter === "Mixed" ? questions : questions.filter((q) => q.domains.includes(filter));
  const n = Math.min(count, pool.length);
  const timeLimit = minutes ?? n * 2;

  function start() {
    const picked = shuffle(pool).slice(0, n);
    if (mode === "timed") {
      onStart({ mode, questions: picked, timeLimitMin: timeLimit, endsAt: Date.now() + timeLimit * 60_000 });
    } else {
      onStart({ mode, questions: picked });
    }
  }

  const chip = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      active ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
    }`;

  return (
    <Panel>
      <CardTitle>Start a practice quiz</CardTitle>
      {maintenance && (
        <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Maintenance Mode: aim for 10 mixed questions a day.
        </p>
      )}

      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Mode</p>
          <div className="flex gap-2">
            <button type="button" className={chip(mode === "untimed")} onClick={() => setMode("untimed")}>
              Untimed · instant feedback
            </button>
            <button type="button" className={chip(mode === "timed")} onClick={() => setMode("timed")}>
              Timed · results at the end
            </button>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Domain</p>
          <div className="flex flex-wrap gap-2">
            {(["Mixed", ...DOMAINS.map((d) => d.id)] as Filter[]).map((f) => {
              const available = f === "Mixed" ? questions.length : questions.filter((q) => q.domains.includes(f)).length;
              return (
                <button key={f} type="button" className={chip(filter === f)} onClick={() => setFilter(f)}>
                  {f} <span className="opacity-60">({available})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="q-count" className="mb-1.5 block text-sm font-medium text-slate-700">
              Questions
            </label>
            <select
              id="q-count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
            >
              {COUNTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          {mode === "timed" && (
            <div>
              <label htmlFor="q-minutes" className="mb-1.5 block text-sm font-medium text-slate-700">
                Time limit (minutes)
              </label>
              <input
                id="q-minutes"
                type="number"
                min={1}
                max={360}
                value={timeLimit}
                onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
              />
            </div>
          )}
          <p className="pb-1.5 text-sm text-slate-500">
            {pool.length < count ? `Only ${pool.length} ${pool.length === 1 ? "question" : "questions"} available for ${filter}.` : `${n} questions, shuffled.`}
          </p>
        </div>

        <button
          type="button"
          onClick={start}
          disabled={blocked || n === 0}
          className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {blocked ? "Log your unlogged misses first" : n === 0 ? "No questions for this domain yet" : `Start ${mode} quiz`}
        </button>
      </div>
    </Panel>
  );
}
