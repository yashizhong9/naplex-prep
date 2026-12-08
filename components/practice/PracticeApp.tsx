"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { useSearchParams } from "next/navigation";
import { todayISO } from "@/lib/dates";
import { useCheckpointResults, useMaintenanceMode, usePendingMisses, useQuestions } from "@/lib/hooks";
import { weakestDomain } from "@/lib/readiness";
import { findWeek, itemWeekId, weekDomains, weekShortLabel, weekTopic, type RoadmapWeek } from "@/lib/roadmap";
import type { Domain, Question } from "@/lib/types";
import { Card as Panel } from "@/components/ui";
import WeekFilterBanner from "@/components/WeekFilterBanner";
import QuizRunner, { type QuizSession } from "./QuizRunner";
import QuizSetup from "./QuizSetup";
import QuestionList from "./QuestionList";
import QuestionForm from "./QuestionForm";
import LogMissForm from "./LogMissForm";

type Tab = "quiz" | "bank" | "add";

export default function PracticeApp() {
  use(browser("Practice questions and the error log are stored in localStorage."));
  const params = useSearchParams();
  const week = findWeek(params.get("week"));
  const domain = params.get("domain");
  return (
    <PracticeView
      key={params.toString()}
      week={week}
      startNew={params.get("new") === "1"}
      startDomain={domain && /^D[1-5]$/.test(domain) ? (domain as Domain) : undefined}
    />
  );
}

function PracticeView({ week, startNew, startDomain }: { week: RoadmapWeek | undefined; startNew: boolean; startDomain?: Domain }) {
  const today = todayISO();
  const [questions, setQuestions] = useQuestions();
  const [pending] = usePendingMisses();
  const [maintenance] = useMaintenanceMode();
  const [results] = useCheckpointResults();
  const [tab, setTab] = useState<Tab>(startNew ? "add" : week ? "bank" : "quiz");
  const [session, setSession] = useState<QuizSession | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const pool = week ? questions.filter((q) => itemWeekId(q) === week.id) : questions;

  if (session) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Practice questions</h1>
        <QuizRunner session={session} today={today} onExit={() => setSession(null)} />
      </div>
    );
  }

  function addQuestion(q: Question) {
    setQuestions((prev) => [...prev, q]);
    setSavedMessage(`Saved “${q.topic}”. It is now in your question bank.`);
  }

  const prefill = week
    ? {
        topic: weekTopic(week),
        domains: weekDomains(week, weakestDomain(results)),
        source: `Roadmap ${weekShortLabel(week.id)}`,
        weekId: week.id,
      }
    : undefined;

  const tabs: { id: Tab; label: string }[] = [
    { id: "quiz", label: week ? "Quiz this week" : "Quiz" },
    { id: "bank", label: week ? `This week's questions (${pool.length})` : `Question bank (${questions.length})` },
    { id: "add", label: week ? "Add question for this week" : "Add question" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Practice questions</h1>
        <p className="mt-1 text-sm text-slate-600">Do mixed questions across topics. Every missed question goes in the error log with its reason.</p>
      </div>

      {week && <WeekFilterBanner week={week} clearHref="/practice" count={pool.length} noun={pool.length === 1 ? "question" : "questions"} />}

      <div role="tablist" className="flex gap-1 rounded-lg bg-slate-200/60 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setSavedMessage(null);
            }}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              tab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "quiz" && (
        <div className="space-y-4">
          {pending.length > 0 && (
            <Panel className="border-red-200">
              <h2 className="text-base font-semibold text-red-900">
                {pending.length} unlogged {pending.length === 1 ? "miss" : "misses"} from an earlier session
              </h2>
              <p className="mb-3 text-sm text-slate-600">Every missed question needs a reason before you start a new quiz.</p>
              <div className="space-y-3">
                {pending.map((p) => (
                  <LogMissForm key={p.id} pending={p} question={questions.find((q) => q.id === p.questionId)} showQuestion />
                ))}
              </div>
            </Panel>
          )}
          <QuizSetup questions={pool} blocked={pending.length > 0} maintenance={maintenance} onStart={setSession} initialFilter={startDomain} />
        </div>
      )}

      {tab === "bank" && <QuestionList questions={pool} setQuestions={setQuestions} today={today} />}

      {tab === "add" && (
        <div className="space-y-3">
          {savedMessage && (
            <p className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800" role="status">
              {savedMessage}
            </p>
          )}
          <QuestionForm key={questions.length} today={today} prefill={prefill} onSave={addQuestion} />
        </div>
      )}
    </div>
  );
}
