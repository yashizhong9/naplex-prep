"use client";

import Link from "next/link";
import { bumpActivity } from "@/lib/activity";
import { useMaintenanceMode } from "@/lib/hooks";
import { EXAM_WEEK_RULE, KEY_DATES, MAINTENANCE_RULE, MAINTENANCE_TASKS } from "@/lib/plan";
import { STORAGE_KEYS, usePersistentState } from "@/lib/storage";
import { Card, Toggle } from "@/components/ui";

const EMPTY: Record<string, boolean> = {};

export default function MaintenancePanel({ today }: { today: string }) {
  const [on, setOn] = useMaintenanceMode();
  const [done, setDone] = usePersistentState<Record<string, boolean>>(STORAGE_KEYS.maintenanceChecklist(today), EMPTY);

  const finalsEnd = KEY_DATES[0].end;
  const inFinals = finalsEnd !== undefined && today <= finalsEnd;

  return (
    <Card className={on ? "border-amber-300 bg-amber-50/60" : ""}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Exam Week Maintenance Mode</h2>
          <p className="mt-1 text-sm text-slate-600">{MAINTENANCE_RULE}</p>
        </div>
        <Toggle checked={on} onChange={setOn} label="Exam Week Maintenance Mode" />
      </div>

      {!on && inFinals && (
        <p className="mt-3 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">
          You are in Trimester 1 finals. The plan says: “{EXAM_WEEK_RULE}” Consider turning Maintenance Mode on until
          finals end.
        </p>
      )}

      {on && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800">
            Today&apos;s maintenance work · Template A and new cards are paused
          </p>
          <ul className="space-y-2">
            {MAINTENANCE_TASKS.map((task) => (
              <li key={task.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-amber-200 bg-white px-3 py-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-amber-600"
                    checked={!!done[task.id]}
                    onChange={(e) => {
                      setDone((prev) => ({ ...prev, [task.id]: e.target.checked }));
                      if (e.target.checked) bumpActivity(today, "checklist");
                    }}
                  />
                  <span className={`text-sm ${done[task.id] ? "text-slate-400 line-through" : "text-slate-900"}`}>
                    {task.label}
                    {task.time && <span className="ml-1 text-slate-500">({task.time})</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <Link
            href="/flashcards"
            className="mt-3 inline-block text-sm font-medium text-amber-800 underline underline-offset-2 hover:text-amber-900"
          >
            Start the 10-minute due-card review →
          </Link>
        </div>
      )}
    </Card>
  );
}
