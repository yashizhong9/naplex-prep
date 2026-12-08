"use client";

import { useEffect, useState } from "react";
import { bumpActivity } from "@/lib/activity";
import { formatInterval, isDue, isNew, nextIntervalIfCorrect, review, INTERVALS } from "@/lib/srs";
import type { Card } from "@/lib/types";
import { Card as Panel } from "@/components/ui";
import { CardBack, CardFront, CardMeta, Ladder, SourceLine } from "./CardFaces";

interface Props {
  cards: Card[];
  setCards: (next: Card[] | ((prev: Card[]) => Card[])) => void;
  today: string;
  maintenance: boolean;
  /** Start the 10-minute timer right away (epoch ms when it ends), e.g. from the Study Buddy. */
  timerEndsAt?: number;
}

/** Due reviews first (oldest due date first), then new cards. New cards are skipped in Maintenance Mode. */
function buildQueue(cards: Card[], today: string, maintenance: boolean): Card[] {
  const reviews = cards
    .filter((c) => !isNew(c) && isDue(c, today))
    .sort((a, b) => (a.srs.due ?? "").localeCompare(b.srs.due ?? ""));
  const fresh = maintenance ? [] : cards.filter(isNew);
  return [...reviews, ...fresh];
}

export default function ReviewSession({ cards, setCards, today, maintenance, timerEndsAt }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [tally, setTally] = useState({ correct: 0, missed: 0 });

  const queue = buildQueue(cards, today, maintenance);
  const current = queue[0];
  const reviewedCount = tally.correct + tally.missed;

  function answer(correct: boolean) {
    if (!current) return;
    setCards((prev) => prev.map((c) => (c.id === current.id ? { ...c, srs: review(c.srs, correct, today) } : c)));
    setTally((t) => (correct ? { ...t, correct: t.correct + 1 } : { ...t, missed: t.missed + 1 }));
    bumpActivity(today, "cards");
    setRevealed(false);
  }

  return (
    <div className="space-y-4">
      {(maintenance || timerEndsAt) && <MaintenanceTimer initialEndsAt={timerEndsAt} />}

      {!current ? (
        <Panel className="text-center">
          <p className="text-lg font-semibold text-slate-900">All done for today 🎉</p>
          <p className="mt-1 text-sm text-slate-600">
            {reviewedCount > 0
              ? `You reviewed ${reviewedCount} ${reviewedCount === 1 ? "card" : "cards"}: ${tally.correct} correct, ${tally.missed} missed.`
              : "No cards are due right now."}
          </p>
          {maintenance && cards.some(isNew) && (
            <p className="mt-2 text-sm text-amber-800">New cards are waiting until Maintenance Mode is off.</p>
          )}
        </Panel>
      ) : (
        <Panel>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <CardMeta card={current} />
            <span className="text-xs tabular-nums text-slate-500">
              {queue.length} left · {reviewedCount} done
            </span>
          </div>

          <div className="flex min-h-36 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-8">
            <CardFront card={current} />
          </div>

          {revealed ? (
            <div className="mt-5 space-y-4">
              <CardBack card={current} />
              <SourceLine card={current} />
              <div className="border-t border-slate-100 pt-4">
                <Ladder srs={current.srs} />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => answer(false)}
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 hover:bg-red-100"
                  >
                    Missed it
                    <span className="block text-xs font-normal text-red-700">Back to Day 1 · again in {formatInterval(INTERVALS[0])}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => answer(true)}
                    className="rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Got it
                    <span className="block text-xs font-normal text-emerald-100">
                      Next review in {formatInterval(nextIntervalIfCorrect(current.srs))}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Show answer
            </button>
          )}
        </Panel>
      )}
    </div>
  );
}

const TEN_MINUTES = 10 * 60;

/** Maintenance Mode: due cards for 10 minutes a day. */
function MaintenanceTimer({ initialEndsAt }: { initialEndsAt?: number }) {
  const [endsAt, setEndsAt] = useState<number | null>(initialEndsAt ?? null);
  const [remaining, setRemaining] = useState(TEN_MINUTES);

  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, "0");
  const finished = endsAt !== null && remaining === 0;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2">
      <p className="text-sm text-amber-900">
        {finished ? "10 minutes done. That's today's card work." : "Maintenance: 10 minutes of due cards."}
      </p>
      <div className="flex items-center gap-2">
        <span className="font-mono text-lg tabular-nums text-amber-900">
          {mm}:{ss}
        </span>
        <button
          type="button"
          onClick={() => {
            setRemaining(TEN_MINUTES);
            setEndsAt(Date.now() + TEN_MINUTES * 1000);
          }}
          className="rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700"
        >
          {endsAt === null ? "Start" : "Restart"}
        </button>
      </div>
    </div>
  );
}
