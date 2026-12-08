import Link from "next/link";
import type { RoadmapWeek } from "@/lib/roadmap";
import { weekShortLabel } from "@/lib/roadmap";

/** Shown when a page is filtered to one roadmap week (?week=…). */
export default function WeekFilterBanner({ week, clearHref, count, noun }: { week: RoadmapWeek; clearHref: string; count: number; noun: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm">
      <p className="text-teal-900">
        <span className="font-semibold">{weekShortLabel(week.id)}:</span> {week.focus}{" "}
        <span className="text-teal-700">
          ({count} {noun})
        </span>
      </p>
      <div className="flex gap-3 text-xs font-medium">
        <Link href="/roadmap" className="text-teal-800 underline underline-offset-2">
          Roadmap
        </Link>
        <Link href={clearHref} className="text-teal-800 underline underline-offset-2">
          Clear filter
        </Link>
      </div>
    </div>
  );
}
