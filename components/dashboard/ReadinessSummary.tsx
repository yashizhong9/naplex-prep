"use client";

import Link from "next/link";
import { useAnswers, useCheckpointResults } from "@/lib/hooks";
import { CHECKPOINTS } from "@/lib/roadmap";
import { formatPct, practiceAccuracy, resultPercent } from "@/lib/readiness";
import { Card, CardTitle } from "@/components/ui";
import TargetMeter from "@/components/readiness/TargetMeter";

export default function ReadinessSummary({ today }: { today: string }) {
  const [answers] = useAnswers();
  const [results] = useCheckpointResults();
  const acc = practiceAccuracy(answers, today, 30);
  const latest = results
    .filter((r) => resultPercent(r) !== null)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1);
  const nextCheckpoint = CHECKPOINTS.find((c) => c.dueMonth >= today.slice(0, 7) && !results.some((r) => r.checkpointId === c.id));

  return (
    <Card>
      <CardTitle aside={<Link href="/checkpoints" className="text-xs font-medium text-indigo-700 hover:underline">Checkpoints →</Link>}>
        Readiness
      </CardTitle>
      <TargetMeter pct={acc.pct} label={`Practice accuracy, last 30 days (${acc.total} Qs)`} size="sm" />
      {latest && (
        <p className="mt-2 text-xs text-slate-600">
          Latest checkpoint: {formatPct(resultPercent(latest))} ({CHECKPOINTS.find((c) => c.id === latest.checkpointId)?.when})
        </p>
      )}
      {nextCheckpoint && (
        <p className="mt-1 text-xs text-slate-500">
          Next checkpoint: {nextCheckpoint.when}: {nextCheckpoint.name}
        </p>
      )}
    </Card>
  );
}
