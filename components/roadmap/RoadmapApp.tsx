"use client";

import Link from "next/link";
import { use, useState } from "react";
import { browser } from "react-dom";
import { addDays, formatShort, todayISO, WEEKDAYS } from "@/lib/dates";
import { useCards, useCheckpointResults, useQuestions, useRoadmapDone } from "@/lib/hooks";
import { weakestDomain } from "@/lib/readiness";
import { ALL_WEEKS, currentWeek, itemWeekId, ROADMAP, TEMPLATES, type RoadmapSection, type RoadmapWeek } from "@/lib/roadmap";
import { Card as Panel } from "@/components/ui";
import WeekTags from "./WeekTags";

export default function RoadmapApp() {
  use(browser("Roadmap progress is stored in localStorage."));
  const today = todayISO();
  const [done, setDone] = useRoadmapDone();
  const [cards] = useCards();
  const [questions] = useQuestions();
  const [results] = useCheckpointResults();
  const weakest = weakestDomain(results);
  const { section: nowSection, week: nowWeek } = currentWeek(today, done);
  const [selected, setSelected] = useState<string>(nowSection.id);

  const section = ROADMAP.find((s) => s.id === selected) ?? ROADMAP[0];
  const totalDone = ALL_WEEKS.filter((w) => done[w.id]).length;

  const cardCount = (weekId: string) => cards.filter((c) => itemWeekId(c) === weekId).length;
  const questionCount = (weekId: string) => questions.filter((q) => itemWeekId(q) === weekId).length;

  function toggle(weekId: string, checked: boolean) {
    setDone((prev) => {
      const next = { ...prev };
      if (checked) next[weekId] = today;
      else delete next[weekId];
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">2026–2029 roadmap</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every week from your study plan (pages 5–12). Check off weeks as you finish them, and add cards or questions for a week&apos;s topic.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(totalDone / ALL_WEEKS.length) * 100}%` }} />
          </div>
          <span className="text-xs font-medium tabular-nums text-slate-600">
            {totalDone}/{ALL_WEEKS.length} weeks done
          </span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Roadmap sections">
        {ROADMAP.map((s) => {
          const n = s.weeks.filter((w) => done[w.id]).length;
          const active = s.id === section.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(s.id)}
              className={`shrink-0 rounded-lg px-3 py-2 text-left ${
                active ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="block text-sm font-semibold">
                {s.title.replace(/ \(.*\)$/, "").replace("P4 year: APPEs week by week", "P4 APPEs")}
                {s.id === nowSection.id && <span className={`ml-1.5 text-[10px] ${active ? "text-indigo-200" : "text-indigo-700"}`}>● now</span>}
              </span>
              <span className={`block text-[11px] ${active ? "text-slate-300" : "text-slate-500"}`}>
                {s.kind === "term" ? s.title.match(/\((.*)\)/)?.[1] : formatShort(s.start)} · {n}/{s.weeks.length}
              </span>
            </button>
          );
        })}
      </div>

      <SectionView
        section={section}
        today={today}
        done={done}
        nowWeekId={nowWeek.id}
        weakest={weakest}
        onToggle={toggle}
        cardCount={cardCount}
        questionCount={questionCount}
      />
    </div>
  );
}

function SectionView({
  section,
  today,
  done,
  nowWeekId,
  weakest,
  onToggle,
  cardCount,
  questionCount,
}: {
  section: RoadmapSection;
  today: string;
  done: Record<string, string>;
  nowWeekId: string;
  weakest: ReturnType<typeof weakestDomain>;
  onToggle: (id: string, checked: boolean) => void;
  cardCount: (id: string) => number;
  questionCount: (id: string) => number;
}) {
  const templates = section.id === "p4" ? "B, then C from Feb 5, 2029" : section.template;
  return (
    <Panel>
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
          <span
            className="rounded bg-indigo-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-800"
            title={section.id === "p4" ? `${TEMPLATES.B.title} / ${TEMPLATES.C.title}` : TEMPLATES[section.template].title}
          >
            Template {templates}
          </span>
        </div>
        <p className="text-sm text-slate-600">{section.subtitle}</p>
      </div>

      <ul className="divide-y divide-slate-100">
        {section.weeks.map((w) => (
          <WeekRow
            key={w.id}
            week={w}
            today={today}
            checked={!!done[w.id]}
            isNow={w.id === nowWeekId}
            weakest={weakest}
            onToggle={onToggle}
            cards={cardCount(w.id)}
            questions={questionCount(w.id)}
          />
        ))}
      </ul>

      <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
        {section.notes.map((n) => (
          <p key={n} className="text-xs text-slate-500">
            {n}
          </p>
        ))}
      </div>
    </Panel>
  );
}

function WeekRow({
  week: w,
  today,
  checked,
  isNow,
  weakest,
  onToggle,
  cards,
  questions,
}: {
  week: RoadmapWeek;
  today: string;
  checked: boolean;
  isNow: boolean;
  weakest: ReturnType<typeof weakestDomain>;
  onToggle: (id: string, checked: boolean) => void;
  cards: number;
  questions: number;
}) {
  const past = w.start ? addDays(w.start, 6) < today : false;
  const link = "rounded-md px-2 py-1 font-medium hover:bg-slate-100";
  return (
    <li className={`py-3 ${isNow ? "-mx-2 rounded-lg bg-indigo-50/70 px-2 ring-1 ring-indigo-200" : ""}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
          checked={checked}
          onChange={(e) => onToggle(w.id, e.target.checked)}
          aria-label={`Mark ${w.label} done`}
        />
        <div className="w-24 shrink-0">
          <p className={`text-sm font-semibold ${checked ? "text-slate-400" : past ? "text-slate-500" : "text-slate-900"}`}>{w.label.split(" · ")[0]}</p>
          {w.label.includes(" · ") && <p className="text-[11px] text-slate-500">{w.label.split(" · ")[1]}</p>}
          {isNow && <p className="text-[11px] font-semibold text-indigo-700">This week</p>}
        </div>
        <div className="min-w-0 flex-1">
          {w.days ? (
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-7">
              {WEEKDAYS.map((d) => (
                <div key={d} className="rounded bg-slate-50 px-1.5 py-1">
                  <p className="text-[10px] font-semibold uppercase text-slate-500">{d}</p>
                  <p className={`text-xs ${w.days?.[d] === "EXAM WINDOW" ? "font-bold text-red-700" : "text-slate-800"}`}>{w.days?.[d]}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className={`text-sm ${checked ? "text-slate-400 line-through" : "text-slate-800"}`}>{w.focus}</p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-1 text-xs">
            <WeekTags tags={w.tags} weakest={weakest} />
            <span className="mx-1 text-slate-300">|</span>
            <Link href={`/flashcards?week=${w.id}`} className={`${link} text-slate-600`}>
              Cards ({cards})
            </Link>
            <Link href={`/flashcards?week=${w.id}&new=1`} className={`${link} text-indigo-700`}>
              + Card
            </Link>
            <Link href={`/practice?week=${w.id}`} className={`${link} text-slate-600`}>
              Questions ({questions})
            </Link>
            <Link href={`/practice?week=${w.id}&new=1`} className={`${link} text-indigo-700`}>
              + Question
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}
