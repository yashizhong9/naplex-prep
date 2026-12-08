"use client";

import { daysBetween } from "@/lib/dates";
import { KEY_DATES, MONTH_ROADMAP, type KeyDate } from "@/lib/plan";
import { Card, CardTitle } from "@/components/ui";

interface Status {
  current: KeyDate;
  currentIndex: number;
  next: KeyDate | null;
  betweenTerms: boolean;
}

function getStatus(today: string): Status {
  let currentIndex = 0;
  KEY_DATES.forEach((k, i) => {
    if (k.start !== null && k.start <= today) currentIndex = i;
  });
  const current = KEY_DATES[currentIndex];
  const next = KEY_DATES[currentIndex + 1] ?? null;
  const betweenTerms = current.end !== undefined && today > current.end;
  return { current, currentIndex, next, betweenTerms };
}

export default function TimelineStatus({ today }: { today: string }) {
  const { current, currentIndex, next, betweenTerms } = getStatus(today);
  const month = MONTH_ROADMAP[today.slice(0, 7)];
  const daysToNext = next?.start ? daysBetween(today, next.start) : null;

  return (
    <Card>
      <CardTitle aside={<span className="text-xs text-slate-500">Study plan, pages 1 and 3</span>}>Timeline status</CardTitle>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-indigo-50 p-4 md:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {betweenTerms ? "Break between terms" : "Now"}
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {betweenTerms ? `${current.what} done` : current.what}
          </p>
          <p className="text-sm text-slate-600">{current.when}</p>
          <p className="mt-2 text-sm text-slate-800">
            <span className="font-medium">NAPLEX focus:</span> {current.focus}
          </p>
          {month && (
            <p className="mt-2 text-sm text-slate-800">
              <span className="font-medium">{month.month}</span> ({month.term}): {month.focus}
            </p>
          )}
        </div>

        {next && (
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Up next</p>
            <p className="mt-1 font-semibold text-slate-900">{next.what}</p>
            <p className="text-sm text-slate-600">{next.when}</p>
            {daysToNext !== null && daysToNext > 0 && (
              <p className="mt-2 text-3xl font-semibold tabular-nums text-indigo-700">
                {daysToNext}
                <span className="ml-1 text-sm font-medium text-slate-500">{daysToNext === 1 ? "day" : "days"}</span>
              </p>
            )}
            <p className="mt-1 text-sm text-slate-700">{next.focus}</p>
          </div>
        )}
      </div>

      <ol className="mt-5 flex gap-1 overflow-x-auto pb-1" aria-label="Key dates">
        {KEY_DATES.map((k, i) => {
          const state = i < currentIndex ? "past" : i === currentIndex ? "current" : "future";
          return (
            <li key={k.what} className="min-w-[7.5rem] flex-1">
              <div
                className={`h-1.5 rounded-full ${
                  state === "past" ? "bg-indigo-300" : state === "current" ? "bg-indigo-600" : "bg-slate-200"
                }`}
              />
              <p className={`mt-1.5 text-[11px] font-medium ${state === "current" ? "text-indigo-700" : "text-slate-500"}`}>
                {k.when}
              </p>
              <p className={`text-xs ${state === "current" ? "font-semibold text-slate-900" : "text-slate-600"}`}>{k.what}</p>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
