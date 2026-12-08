"use client";

import { bumpActivity } from "@/lib/activity";
import { addDays, formatShort, mondayOf, weekdayOf, WEEKDAYS } from "@/lib/dates";
import { useMaintenanceMode, useRoadmapDone } from "@/lib/hooks";
import { autoTemplate, currentWeek, ROADMAP, TEMPLATES, type TemplateId } from "@/lib/roadmap";
import { STORAGE_KEYS, usePersistentState } from "@/lib/storage";
import type { Weekday } from "@/lib/types";
import { Card, CardTitle } from "@/components/ui";

const EMPTY: Partial<Record<Weekday, boolean>> = {};
type Choice = "auto" | TemplateId;
const IDS: TemplateId[] = ["A", "B", "C", "D"];

export default function WeeklyChecklist({ today }: { today: string }) {
  const monday = mondayOf(today);
  const [choice, setChoice] = usePersistentState<Choice>(STORAGE_KEYS.templateOverride, "auto");
  const auto = autoTemplate(today);
  const active: TemplateId = choice === "auto" ? auto : choice;
  const template = TEMPLATES[active];

  const [done, setDone] = usePersistentState(STORAGE_KEYS.templateChecklist(active, monday), EMPTY);
  const [maintenance] = useMaintenanceMode();
  const [roadmapDone] = useRoadmapDone();
  const todayName = weekdayOf(today);
  const completed = template.rows.filter((r) => done[r.day]).length;

  // The week's topic, for templates that refer to it ("the week's topic", sprint grid).
  const { week } = currentWeek(today, roadmapDone);
  const sprintWeek = ROADMAP.find((s) => s.id === "sprint")?.weeks.find((w) => w.start === monday);

  return (
    <Card className={maintenance ? "opacity-60" : ""}>
      <CardTitle
        aside={
          <span className="text-xs text-slate-500">
            Week of {formatShort(monday)} – {formatShort(addDays(monday, 6))}
          </span>
        }
      >
        Template {active} · {template.name}
      </CardTitle>

      <div className="-mt-1 mb-3 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 text-xs" role="group" aria-label="Study template">
        <button
          type="button"
          aria-pressed={choice === "auto"}
          onClick={() => setChoice("auto")}
          className={`rounded-md px-2.5 py-1 font-semibold ${choice === "auto" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
        >
          Auto ({auto})
        </button>
        {IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={choice === id}
            onClick={() => setChoice(id)}
            title={TEMPLATES[id].title}
            className={`rounded-md px-2.5 py-1 font-semibold ${choice === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
          >
            {id} · {TEMPLATES[id].name}
          </button>
        ))}
      </div>

      <p className="mb-1 text-sm text-slate-600">{template.title}</p>
      {active !== "D" && (
        <p className="mb-3 text-xs text-slate-500">
          This week&apos;s topic: <span className="font-medium text-slate-700">{week.focus}</span>
        </p>
      )}

      {maintenance && (
        <p className="mb-3 rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-900">
          Paused while Maintenance Mode is on. You can still tick items if you do them.
        </p>
      )}

      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(completed / template.rows.length) * 100}%` }} />
        </div>
        <span className="text-xs font-medium tabular-nums text-slate-600">
          {completed}/{template.rows.length} days
        </span>
      </div>

      <ul className="divide-y divide-slate-100">
        {template.rows.map((item) => {
          const isToday = item.day === todayName;
          const checked = !!done[item.day];
          const date = addDays(monday, WEEKDAYS.indexOf(item.day));
          const sprintTopic = active === "D" ? sprintWeek?.days?.[item.day] : undefined;
          return (
            <li key={item.day}>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 ${
                  isToday ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-emerald-600"
                  checked={checked}
                  onChange={(e) => {
                    setDone((prev) => ({ ...prev, [item.day]: e.target.checked }));
                    if (e.target.checked) bumpActivity(date, "checklist");
                  }}
                />
                <div className="w-12 shrink-0">
                  <p className={`text-sm font-semibold ${isToday ? "text-indigo-700" : "text-slate-900"}`}>{item.day}</p>
                  <p className="text-[11px] text-slate-500">{date.slice(5).replace("-", "/")}</p>
                </div>
                <div className="flex-1">
                  {sprintTopic && <p className="text-sm font-semibold text-slate-900">{sprintTopic}</p>}
                  <p className={`text-sm ${checked ? "text-slate-400 line-through" : "text-slate-800"}`}>{item.task}</p>
                  <p className="text-xs text-slate-500">
                    {item.time}
                    {isToday && <span className="ml-2 font-semibold text-indigo-700">Today</span>}
                  </p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
      {active === "D" && !sprintWeek && (
        <p className="mt-2 text-xs text-slate-500">The sprint grid (May 21 – Jul 9, 2029) shows each day&apos;s topic once the sprint starts.</p>
      )}
    </Card>
  );
}
