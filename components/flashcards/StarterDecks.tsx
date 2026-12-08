"use client";

import { useState } from "react";
import { findWeek, weekTopic } from "@/lib/roadmap";
import { SEED_CARDS } from "@/lib/seedCards";
import { ALL_STARTER_CARDS, STARTER_DECKS, STARTER_SOURCE, type StarterDeck } from "@/lib/starterDecks";
import { loadStarterCards, removeUnstudied } from "@/lib/starterLoad";
import type { Card } from "@/lib/types";
import { Card as Panel, DomainBadge, VerifyBadge } from "@/components/ui";

interface Props {
  cards: Card[];
  today: string;
  maintenance: boolean;
}

export default function StarterDecks({ cards, today, maintenance }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const have = new Set(cards.map((c) => c.id));
  const missingAll = ALL_STARTER_CARDS.filter((c) => !have.has(c.id)).length;

  function load(list: Card[], label: string) {
    const n = loadStarterCards(list, today);
    setMessage(n > 0 ? `Loaded ${n} ${label} ${n === 1 ? "card" : "cards"}. They're due for their first review today.` : `You already have all ${label} cards.`);
  }

  return (
    <div className="space-y-4">
      <Panel>
        <h2 className="text-base font-semibold text-slate-900">Spring 2027 starter decks</h2>
        <p className="mt-1 text-sm text-slate-600">
          Pre-term cards for the Trimester 2 topics on page 5 of your study plan, written from standard references (FDA OTC Drug Facts labels,
          USP definitions, standard calculations and pharmaceutics texts), not from your syllabus. Every card is tagged{" "}
          <span className="font-medium">“Source: {STARTER_SOURCE}”</span> with a <VerifyBadge /> badge. Check each one against your PMD
          notes once classes start, then edit and save it to clear the badge.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Tip: load one week at a time as you reach it on the roadmap. Each card is due the day you load it, and the plan says if you fall
          behind, drop new cards, never reviews.
        </p>
        {maintenance ? (
          <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Maintenance Mode is on, and it pauses new cards. Turn it off on the Dashboard to load decks.
          </p>
        ) : (
          <button
            type="button"
            disabled={missingAll === 0}
            onClick={() => load(ALL_STARTER_CARDS, "starter")}
            className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {missingAll === 0 ? "All starter decks loaded" : `Load all starter decks (${missingAll} cards)`}
          </button>
        )}
        {message && (
          <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
            {message}
          </p>
        )}
      </Panel>

      {STARTER_DECKS.map((deck) => (
        <DeckCard key={deck.id} deck={deck} have={have} maintenance={maintenance} onLoad={load} onRemove={setMessage} />
      ))}
    </div>
  );
}

function DeckCard({
  deck,
  have,
  maintenance,
  onLoad,
  onRemove,
}: {
  deck: StarterDeck;
  have: Set<string>;
  maintenance: boolean;
  onLoad: (list: Card[], label: string) => void;
  onRemove: (msg: string) => void;
}) {
  const weeks = [...new Set(deck.cards.map((c) => c.weekId as string))];
  const loaded = deck.cards.filter((c) => have.has(c.id)).length;
  const seedWeek1 = deck.includesSeedWeek1 ? SEED_CARDS.filter((c) => have.has(c.id)).length : 0;

  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900">{deck.title}</h3>
            {deck.domains.map((d) => (
              <DomainBadge key={d} domain={d} />
            ))}
          </div>
          <p className="text-xs text-slate-500">{deck.course}</p>
          <p className="mt-1 text-sm text-slate-600">{deck.description}</p>
        </div>
        <span className="text-xs font-medium tabular-nums text-slate-600">
          {loaded}/{deck.cards.length} loaded
        </span>
      </div>

      <ul className="mt-3 divide-y divide-slate-100">
        {deck.includesSeedWeek1 && (
          <li className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="text-slate-700">
              <span className="font-semibold">Wk 1</span> · CrCl, IBW, AdjBW, BSA, corrected calcium, ANC
            </span>
            <span className="text-xs text-slate-500">{seedWeek1}/6 in your deck (from Phase 1)</span>
          </li>
        )}
        {weeks.map((weekId) => {
          const week = findWeek(weekId);
          const list = deck.cards.filter((c) => c.weekId === weekId);
          const n = list.filter((c) => have.has(c.id)).length;
          return (
            <li key={weekId} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 flex-1 text-slate-700">
                <span className="font-semibold">{week?.label}</span> · {week ? weekTopic(week) : ""}{" "}
                <span className="text-xs text-slate-500">({list.length} cards)</span>
              </span>
              {n === list.length ? (
                <span className="text-xs font-medium text-emerald-700">✓ Loaded</span>
              ) : (
                <button
                  type="button"
                  disabled={maintenance}
                  onClick={() => onLoad(list, `${week?.label ?? ""} ${deck.title}`)}
                  className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
                >
                  Load {week?.label}
                  {n > 0 ? ` (${list.length - n} left)` : ""}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex flex-wrap gap-2">
        {loaded < deck.cards.length && (
          <button
            type="button"
            disabled={maintenance}
            onClick={() => onLoad(deck.cards, deck.title)}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Load whole deck
          </button>
        )}
        {loaded > 0 && (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm(`Remove ${deck.title} cards you haven't reviewed or edited yet?`)) return;
              const n = removeUnstudied(deck);
              onRemove(`Removed ${n} unstudied ${deck.title} ${n === 1 ? "card" : "cards"}.`);
            }}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Remove unstudied cards
          </button>
        )}
      </div>
    </Panel>
  );
}
