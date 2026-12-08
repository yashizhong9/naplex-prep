"use client";

import { useState } from "react";
import { DOMAINS } from "@/lib/domains";
import { useErrorLog } from "@/lib/hooks";
import type { Domain, Question } from "@/lib/types";
import { Card as Panel } from "@/components/ui";
import QuestionView, { QuestionMeta, Rationale } from "./QuestionView";
import QuestionForm from "./QuestionForm";

interface Props {
  questions: Question[];
  setQuestions: (next: Question[] | ((prev: Question[]) => Question[])) => void;
  today: string;
}

export default function QuestionList({ questions, setQuestions, today }: Props) {
  const [log] = useErrorLog();
  const [filter, setFilter] = useState<Domain | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const shown = filter === "all" ? questions : questions.filter((q) => q.domains.includes(filter));

  function remove(q: Question) {
    if (!window.confirm(`Delete this question (${q.topic})? Its error-log history is kept.`)) return;
    setQuestions((prev) => prev.filter((x) => x.id !== q.id));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(["all", ...DOMAINS.map((d) => d.id)] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              filter === id ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {id === "all" ? `All (${questions.length})` : `${id} (${questions.filter((q) => q.domains.includes(id)).length})`}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="text-sm text-slate-500">No questions with this tag yet.</p>}

      <ul className="space-y-3">
        {shown.map((q) => {
          if (editingId === q.id) {
            return (
              <li key={q.id}>
                <QuestionForm
                  today={today}
                  initial={q}
                  onSave={(updated) => {
                    setQuestions((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            );
          }
          const misses = log.filter((e) => e.questionId === q.id);
          const open = misses.filter((e) => !e.resolved).length;
          return (
            <li key={q.id}>
              <Panel className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <QuestionMeta question={q} />
                    <button
                      type="button"
                      onClick={() => setOpenId(openId === q.id ? null : q.id)}
                      aria-expanded={openId === q.id}
                      className="mt-1.5 line-clamp-2 text-left text-sm font-medium text-slate-900 hover:text-indigo-700"
                    >
                      {q.stem}
                    </button>
                    {misses.length > 0 && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        Missed {misses.length}× · {open} open
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(q.id)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => remove(q)} className="rounded-md px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                </div>
                {openId === q.id && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <QuestionView question={q} selected={null} reveal />
                    <Rationale question={q} />
                  </div>
                )}
              </Panel>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
