"use client";

import Link from "next/link";
import { formatShort } from "@/lib/dates";
import { useRoadmapDone } from "@/lib/hooks";
import { currentWeek } from "@/lib/roadmap";
import { Card, CardTitle } from "@/components/ui";
import WeekTags from "@/components/roadmap/WeekTags";

export default function RoadmapThisWeek({ today }: { today: string }) {
  const [done, setDone] = useRoadmapDone();
  const { section, week } = currentWeek(today, done);
  const total = section.weeks.length;
  const doneCount = section.weeks.filter((w) => done[w.id]).length;
  const notStarted = section.start > today;

  return (
    <Card>
      <CardTitle aside={<Link href="/roadmap" className="text-xs font-medium text-indigo-700 hover:underline">Full roadmap →</Link>}>
        This week on the roadmap
      </CardTitle>
      <p className="-mt-2 text-sm text-slate-600">
        {section.title}
        {notStarted ? ` · starts ${formatShort(section.start)}` : ""} · {doneCount}/{total} weeks done
      </p>
      <div className="mt-3 rounded-lg bg-slate-50 p-3">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">{week.label}</span>
          <WeekTags tags={week.tags} />
        </div>
        <p className="text-sm text-slate-800">{week.focus}</p>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-emerald-600"
            checked={!!done[week.id]}
            onChange={(e) =>
              setDone((prev) => {
                const next = { ...prev };
                if (e.target.checked) next[week.id] = today;
                else delete next[week.id];
                return next;
              })
            }
          />
          Week done
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <Link href={`/flashcards?week=${week.id}&new=1`} className="rounded-md bg-indigo-50 px-2.5 py-1.5 font-semibold text-indigo-800 hover:bg-indigo-100">
          + Card for this topic
        </Link>
        <Link href={`/practice?week=${week.id}&new=1`} className="rounded-md bg-indigo-50 px-2.5 py-1.5 font-semibold text-indigo-800 hover:bg-indigo-100">
          + Question for this topic
        </Link>
      </div>
      {section.kind === "term" && (
        <p className="mt-3 text-xs text-slate-500">During terms, this shows the first week you haven&apos;t checked off, since the plan follows your syllabus order.</p>
      )}
    </Card>
  );
}
