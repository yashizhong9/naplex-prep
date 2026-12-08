"use client";

import Link from "next/link";
import { weekdayOf } from "@/lib/dates";
import { reasonInfo, topReasons } from "@/lib/errors";
import { useErrorLog, usePendingMisses } from "@/lib/hooks";
import { Card, CardTitle } from "@/components/ui";

export default function ErrorLogSummary({ today }: { today: string }) {
  const [log] = useErrorLog();
  const [pending] = usePendingMisses();
  const open = log.filter((e) => !e.resolved);
  const { reasons } = topReasons(log);
  const isFriday = weekdayOf(today) === "Fri";

  return (
    <Card className={isFriday ? "border-indigo-300" : ""}>
      <CardTitle>Error log</CardTitle>
      {isFriday && <p className="-mt-1 mb-3 text-sm font-medium text-indigo-700">It&apos;s Friday: review your error log and trap list.</p>}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="text-2xl font-semibold tabular-nums text-slate-900">{open.length}</p>
          <p className="text-[11px] text-slate-500">Open misses</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="truncate text-lg font-semibold leading-8 text-slate-900">{reasons.length ? reasons.join(" + ") : "—"}</p>
          <p className="text-[11px] text-slate-500">#1 reason (all time)</p>
        </div>
      </div>
      {reasons.length === 1 && <p className="mt-2 text-xs text-slate-600">Fix: {reasonInfo(reasons[0]).fix}</p>}
      {pending.length > 0 && (
        <p className="mt-2 text-xs font-medium text-red-700">
          {pending.length} {pending.length === 1 ? "miss needs" : "misses need"} a reason logged.
        </p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href="/practice" className="rounded-lg bg-slate-900 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-slate-800">
          Practice
        </Link>
        <Link href="/review" className="rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700">
          Friday Review
        </Link>
      </div>
    </Card>
  );
}
