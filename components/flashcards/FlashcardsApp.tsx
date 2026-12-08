"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { useSearchParams } from "next/navigation";
import { todayISO } from "@/lib/dates";
import { useCards, useCheckpointResults, useMaintenanceMode } from "@/lib/hooks";
import { weakestDomain } from "@/lib/readiness";
import { findWeek, itemWeekId, weekDomains, weekShortLabel, weekTopic, type RoadmapWeek } from "@/lib/roadmap";
import { isDue, isNew, NEW_SRS } from "@/lib/srs";
import type { Card, DrugCard } from "@/lib/types";
import WeekFilterBanner from "@/components/WeekFilterBanner";
import ReviewSession from "./ReviewSession";
import CardList from "./CardList";
import CardForm from "./CardForm";
import StarterDecks from "./StarterDecks";

type Tab = "review" | "cards" | "new" | "starter";

export default function FlashcardsApp() {
  use(browser("Flashcards are stored in localStorage and scheduled by today's date."));
  const params = useSearchParams();
  const week = findWeek(params.get("week"));
  // Re-mount when the link changes so the starting tab follows it.
  const timer = Number(params.get("timer"));
  return (
    <FlashcardsView
      key={params.toString()}
      week={week}
      startNew={params.get("new") === "1"}
      startTab={params.get("card") ? "cards" : params.get("tab") === "starter" ? "starter" : undefined}
      focusCardId={params.get("card") ?? undefined}
      timerEndsAt={Number.isFinite(timer) && timer > 0 ? timer : undefined}
    />
  );
}

function FlashcardsView({
  week,
  startNew,
  startTab,
  focusCardId,
  timerEndsAt,
}: {
  week: RoadmapWeek | undefined;
  startNew: boolean;
  startTab?: Tab;
  focusCardId?: string;
  timerEndsAt?: number;
}) {
  const today = todayISO();
  const [cards, setCards] = useCards();
  const [maintenance] = useMaintenanceMode();
  const [results] = useCheckpointResults();
  const [tab, setTab] = useState<Tab>(startTab ?? (startNew ? "new" : week ? "cards" : "review"));
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const dueCount = cards.filter((c) => isDue(c, today) && (!maintenance || !isNew(c))).length;
  const weekCards = week ? cards.filter((c) => itemWeekId(c) === week.id) : cards;

  const prefill: DrugCard | undefined = week
    ? {
        id: "draft",
        kind: "drug",
        domains: weekDomains(week, weakestDomain(results)),
        source: `Roadmap ${weekShortLabel(week.id)}: ${weekTopic(week)}`,
        weekId: week.id,
        drug: "",
        drugClass: "",
        mechanism: "",
        adverseEffects: "",
        interaction: "",
        monitoring: "",
        counseling: "",
        trap: "",
        srs: NEW_SRS,
      }
    : undefined;

  function addCard(card: Card) {
    setCards((prev) => [...prev, card]);
    setSavedMessage(`Saved “${card.kind === "drug" ? card.drug : card.front}”. It is due for its first review today.`);
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "review", label: `Review (${dueCount})` },
    { id: "cards", label: week ? `This week's cards (${weekCards.length})` : `All cards (${cards.length})` },
    { id: "new", label: week ? "New card for this week" : "New card" },
    { id: "starter", label: "Starter decks" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Spaced-repetition flashcards</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review schedule: 1 → 3 → 7 → 14 → 30 days, then monthly. A wrong answer sends the card back to Day 1.
        </p>
      </div>

      {week && <WeekFilterBanner week={week} clearHref="/flashcards" count={weekCards.length} noun={weekCards.length === 1 ? "card" : "cards"} />}

      {maintenance && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span className="font-semibold">Exam Week Maintenance Mode is on.</span> New cards are paused and hidden from review. Only do your due
          cards (10 minutes). Turn it off on the Dashboard.
        </p>
      )}

      <div role="tablist" className="flex gap-1 rounded-lg bg-slate-200/60 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setSavedMessage(null);
            }}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              tab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "review" && (
        <ReviewSession cards={cards} setCards={setCards} today={today} maintenance={maintenance} timerEndsAt={timerEndsAt} />
      )}
      {tab === "starter" && <StarterDecks cards={cards} today={today} maintenance={maintenance} />}
      {tab === "cards" && <CardList cards={weekCards} setCards={setCards} today={today} focusId={focusCardId} />}
      {tab === "new" &&
        (maintenance ? (
          <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-700">
            Adding new cards is paused during Maintenance Mode (“Do not add new cards.”). Turn Maintenance Mode off on the Dashboard to add cards.
          </p>
        ) : (
          <div className="space-y-3">
            {savedMessage && (
              <p className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800" role="status">
                {savedMessage}
              </p>
            )}
            <CardForm key={cards.length} today={today} prefill={prefill} onSave={addCard} />
          </div>
        ))}
    </div>
  );
}
