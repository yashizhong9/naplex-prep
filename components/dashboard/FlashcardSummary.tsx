"use client";

import Link from "next/link";
import { useCards, useMaintenanceMode } from "@/lib/hooks";
import { isDue, isNew } from "@/lib/srs";
import { Card, CardTitle } from "@/components/ui";

export default function FlashcardSummary({ today }: { today: string }) {
  const [cards] = useCards();
  const [maintenance] = useMaintenanceMode();
  const dueReviews = cards.filter((c) => !isNew(c) && isDue(c, today)).length;
  const newCards = cards.filter(isNew).length;

  return (
    <Card>
      <CardTitle>Flashcards</CardTitle>
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Due reviews" value={dueReviews} highlight />
        <Stat label={maintenance ? "New (paused)" : "New"} value={newCards} muted={maintenance} />
        <Stat label="Total" value={cards.length} />
      </div>
      <Link
        href="/flashcards"
        className="mt-4 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Review now
      </Link>
    </Card>
  );
}

function Stat({ label, value, highlight, muted }: { label: string; value: number; highlight?: boolean; muted?: boolean }) {
  return (
    <div className={`rounded-lg p-2 ${highlight ? "bg-indigo-50" : "bg-slate-50"} ${muted ? "opacity-50" : ""}`}>
      <p className={`text-2xl font-semibold tabular-nums ${highlight ? "text-indigo-700" : "text-slate-900"}`}>{value}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}
