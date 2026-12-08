"use client";

import { use } from "react";
import { browser } from "react-dom";
import { formatLong, todayISO } from "@/lib/dates";
import TimelineStatus from "./TimelineStatus";
import MaintenancePanel from "./MaintenancePanel";
import WeeklyChecklist from "./WeeklyChecklist";
import RoadmapThisWeek from "./RoadmapThisWeek";
import ReadinessSummary from "./ReadinessSummary";
import FlashcardSummary from "./FlashcardSummary";
import ErrorLogSummary from "./ErrorLogSummary";

export default function Dashboard() {
  // Progress lives in localStorage and depends on today's date, so render in the browser only.
  use(browser("The dashboard reads today's date and your saved progress from localStorage."));
  const today = todayISO();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">{formatLong(today)}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
      </div>

      <TimelineStatus today={today} />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <MaintenancePanel today={today} />
          <WeeklyChecklist today={today} />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <RoadmapThisWeek today={today} />
          <FlashcardSummary today={today} />
          <ErrorLogSummary today={today} />
          <ReadinessSummary today={today} />
        </div>
      </div>
    </div>
  );
}
