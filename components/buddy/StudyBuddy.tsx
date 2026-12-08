"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { NO_ACTIVITY, streak, sumSince, type ActivityLog } from "@/lib/activity";
import { addDays, mondayOf, parseISODate, todayISO, weekdayOf } from "@/lib/dates";
import { useAnswers, useCards, useCheckpointResults, useErrorLog, useMaintenanceMode, usePendingMisses, useRoadmapDone } from "@/lib/hooks";
import { MAINTENANCE_TASKS, PLAN_TIPS } from "@/lib/plan";
import { domainAccuracy, weakestDomain } from "@/lib/readiness";
import { autoTemplate, currentWeek, ROADMAP, TEMPLATES, type TemplateId } from "@/lib/roadmap";
import { isDue, isNew } from "@/lib/srs";
import { STORAGE_KEYS, usePersistentState } from "@/lib/storage";
import type { Domain, Weekday } from "@/lib/types";
import type { RecallSection } from "@/components/QuickRecallDrawer";
import BuddyAvatar from "./BuddyAvatar";
import LookupTab from "./LookupTab";
import QuickQuizTab from "./QuickQuizTab";
import VoiceReviewTab from "./VoiceReviewTab";

type HelperTab = "today" | "lookup" | "voice" | "quiz";

const HELPER_TABS: { id: HelperTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "lookup", label: "🔎 Lookup" },
  { id: "voice", label: "🎙️ Voice" },
  { id: "quiz", label: "⚡ Quiz" },
];

const EMPTY_DAYS: Partial<Record<Weekday, boolean>> = {};
const EMPTY_TASKS: Record<string, boolean> = {};

/**
 * Pip, the floating study buddy. It only shows your own plan and progress data, quoted plan tips,
 * and shortcuts. It never generates clinical facts.
 */
export default function StudyBuddy({ onOpenRecall }: { onOpenRecall: (section: RecallSection) => void }) {
  use(browser("The study buddy reads today's date and your saved progress."));
  const router = useRouter();
  const today = todayISO();
  const weekday = weekdayOf(today);
  const monday = mondayOf(today);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = usePersistentState<HelperTab>(STORAGE_KEYS.helperTab, "today");

  const [cards] = useCards();
  const [maintenance] = useMaintenanceMode();
  const [pending] = usePendingMisses();
  const [log] = useErrorLog();
  const [answers] = useAnswers();
  const [results] = useCheckpointResults();
  const [roadmapDone] = useRoadmapDone();
  const [activity] = usePersistentState<ActivityLog>(STORAGE_KEYS.activity, NO_ACTIVITY);
  const [choice] = usePersistentState<"auto" | TemplateId>(STORAGE_KEYS.templateOverride, "auto");
  const template = TEMPLATES[choice === "auto" ? autoTemplate(today) : choice];
  const [weekDone] = usePersistentState(STORAGE_KEYS.templateChecklist(template.id, monday), EMPTY_DAYS);
  const [maintDone] = usePersistentState(STORAGE_KEYS.maintenanceChecklist(today), EMPTY_TASKS);

  // ---- facts from your own data ----
  const dueReviews = cards.filter((c) => !isNew(c) && isDue(c, today)).length;
  const newCards = maintenance ? 0 : cards.filter(isNew).length;
  const reviewedToday = activity[today]?.cards ?? 0;
  const days = streak(activity, today);
  const weekStart = addDays(today, -6);
  const loggedThisWeek = log.filter((e) => e.date >= weekStart).length;
  const resolvedThisWeek = sumSince(activity, weekStart, "resolved");
  const openMisses = log.filter((e) => !e.resolved).length;
  const row = template.rows.find((r) => r.day === weekday);
  const sprintTopic =
    template.id === "D" ? ROADMAP.find((s) => s.id === "sprint")?.weeks.find((w) => w.start === monday)?.days?.[weekday] : undefined;
  const { week } = currentWeek(today, roadmapDone);
  const weak = weakDomain(results, answers, today);
  const tip = PLAN_TIPS[(parseISODate(today).getDate() + parseISODate(today).getMonth()) % PLAN_TIPS.length];

  // ---- celebrations (only things you actually did) ----
  const cheers: string[] = [];
  if (days >= 2) cheers.push(`🔥 ${days}-day study streak. Keep it going!`);
  if (reviewedToday > 0 && dueReviews === 0) cheers.push(`✅ All due cards done today (${reviewedToday} reviewed).`);
  else if (reviewedToday > 0) cheers.push(`👏 ${reviewedToday} ${reviewedToday === 1 ? "card" : "cards"} reviewed today.`);
  if (loggedThisWeek > 0) cheers.push(`📝 ${loggedThisWeek} ${loggedThisWeek === 1 ? "miss" : "misses"} logged this week. That's the system working.`);
  if (resolvedThisWeek > 0) cheers.push(`🏁 ${resolvedThisWeek} ${resolvedThisWeek === 1 ? "question" : "questions"} resolved in Friday Review this week.`);

  const nudges = pending.length + (dueReviews > 0 ? 1 : 0);

  function startMaintenanceReview() {
    setOpen(false);
    router.push(`/flashcards?timer=${Date.now() + 10 * 60 * 1000}`);
  }

  const action =
    "block w-full rounded-lg bg-slate-100 px-3 py-2 text-left text-sm font-medium text-slate-800 hover:bg-indigo-50 hover:text-indigo-800";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="study-buddy-panel"
        aria-label={open ? "Close Study Helper" : `Open Study Helper${nudges ? ` (${nudges} reminders)` : ""}`}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-200 hover:ring-indigo-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
      >
        <BuddyAvatar mood={cheers.length ? "cheer" : "happy"} />
        {!open && nudges > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
            {nudges}
          </span>
        )}
      </button>

      {open && (
        <div
          id="study-buddy-panel"
          role="dialog"
          aria-label="Study Helper"
          className="absolute bottom-full right-0 mb-3 flex max-h-[min(80vh,44rem)] w-[min(26rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <div className="shrink-0 border-b border-slate-100 p-4 pb-3">
            <div className="flex items-start gap-3">
              <BuddyAvatar className="h-12 w-12 shrink-0" mood={cheers.length ? "cheer" : "happy"} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">Study Helper · Pip 💊</p>
                <p className="text-xs text-slate-500">I only use your plan, your cards, the Quick Recall sheet, and your error log.</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-md px-1.5 text-slate-400 hover:text-slate-700" aria-label="Close">
                ✕
              </button>
            </div>

            <div role="tablist" aria-label="Study Helper modes" className="mt-3 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
              {HELPER_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`rounded-md px-1.5 py-1 text-xs font-semibold transition ${
                    tab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-4 pt-3">
            {tab === "lookup" && <LookupTab onOpenRecall={onOpenRecall} onClose={() => setOpen(false)} />}
            {tab === "voice" && <VoiceReviewTab />}
            {tab === "quiz" && <QuickQuizTab />}
            {tab === "today" && (
              <>
                {/* Today */}
                <div className={`rounded-xl p-3 ${maintenance ? "bg-amber-50 ring-1 ring-amber-200" : "bg-indigo-50"}`}>
                  {maintenance ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Maintenance Mode is on</p>
                      <p className="mt-1 text-sm text-slate-800">Due cards 10 min a day, 10 mixed questions a day. Do not add new cards.</p>
                      <ul className="mt-1.5 space-y-0.5 text-sm">
                        {MAINTENANCE_TASKS.map((t) => (
                          <li key={t.id} className={maintDone[t.id] ? "text-slate-400 line-through" : "text-slate-800"}>
                            {maintDone[t.id] ? "✓" : "○"} {t.label}
                            {t.time ? ` (${t.time})` : ""}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : row ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-800">
                        Today · Template {template.id} · {row.time}
                      </p>
                      {sprintTopic && <p className="mt-1 text-sm font-semibold text-slate-900">{sprintTopic}</p>}
                      <p className={`mt-1 text-sm ${weekDone[weekday] ? "text-slate-400 line-through" : "text-slate-800"}`}>{row.task}</p>
                      {weekDone[weekday] && <p className="mt-1 text-xs font-medium text-emerald-700">✓ Ticked off on your checklist. Nice work!</p>}
                      {template.id !== "D" && <p className="mt-1.5 text-xs text-slate-500">This week: {week.focus}</p>}
                    </>
                  ) : null}
                </div>

                {/* Status & cheers */}
                <ul className="mt-3 space-y-1.5 text-sm">
                  {pending.length > 0 && (
                    <li className="text-red-700">
                      ⚠️ {pending.length} missed {pending.length === 1 ? "question needs" : "questions need"} a reason.{" "}
                      <Link href="/practice" onClick={() => setOpen(false)} className="font-semibold underline">
                        Log now
                      </Link>
                    </li>
                  )}
                  {dueReviews > 0 && (
                    <li className="text-slate-800">
                      📚 {dueReviews} {dueReviews === 1 ? "review is" : "reviews are"} due
                      {newCards > 0 ? ` (+${newCards} new)` : ""}.
                    </li>
                  )}
                  {weekday === "Fri" && (
                    <li className="text-slate-800">
                      🗓️ It&apos;s Friday: review the error log and trap list{openMisses ? ` (${openMisses} open)` : ""}.
                    </li>
                  )}
                  {cheers.map((c) => (
                    <li key={c} className="text-emerald-800">
                      {c}
                    </li>
                  ))}
                  {!pending.length && !dueReviews && !cheers.length && weekday !== "Fri" && (
                    <li className="text-slate-600">Nothing urgent. A good day to get ahead on this week&apos;s topic.</li>
                  )}
                </ul>

                {/* Quick actions */}
                <div className="mt-3 space-y-1.5">
                  <Link href={weak ? `/practice?domain=${weak}` : "/practice"} onClick={() => setOpen(false)} className={action}>
                    🎯 {weak ? `Quiz my weak domain (${weak})` : "Quiz mixed questions"}
                    {!weak && <span className="block text-xs font-normal text-slate-500">Your weakest domain appears after checkpoints or ~5+ answers per domain.</span>}
                  </Link>
                  <button type="button" onClick={() => onOpenRecall("crcl")} className={action}>
                    🧮 Open CrCl formula
                  </button>
                  <button type="button" onClick={startMaintenanceReview} className={action}>
                    ⏱️ Start 10-min maintenance review
                  </button>
                  {weekday === "Fri" && (
                    <Link href="/review" onClick={() => setOpen(false)} className={action}>
                      🔁 Open Friday Review
                    </Link>
                  )}
                </div>

                <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span className="font-semibold">Plan tip:</span> “{tip}”
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Weakest domain: latest checkpoint ranking first; otherwise practice accuracy (90 days, at least 5 answers). */
function weakDomain(results: Parameters<typeof weakestDomain>[0], answers: Parameters<typeof domainAccuracy>[0], today: string): Domain | undefined {
  const fromCheckpoint = weakestDomain(results);
  if (fromCheckpoint) return fromCheckpoint;
  const acc = domainAccuracy(answers, today, 90);
  const ranked = (Object.entries(acc) as [Domain, (typeof acc)[Domain]][])
    .filter(([, a]) => a.total >= 5 && a.pct !== null)
    .sort((a, b) => (a[1].pct as number) - (b[1].pct as number));
  return ranked[0]?.[0];
}
