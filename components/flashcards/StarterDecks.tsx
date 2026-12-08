"use client";

import { useState } from "react";
import { findWeek, weekTopic } from "@/lib/roadmap";
import { SEED_CARDS } from "@/lib/seedCards";
import { STARTER_DECKS, STARTER_SOURCE, TERM_LABELS, type StarterDeck } from "@/lib/starterDecks";
import type { TermId } from "@/lib/starterCardHelpers";
import { activateDecks, deckStatusOf, pauseDecks, useDeckStatus, type DeckStatusMap } from "@/lib/starterLoad";
import type { Card } from "@/lib/types";
import { Card as Panel, DomainBadge, VerifyBadge } from "@/components/ui";

interface Props {
  cards: Card[];
  today: string;
  maintenance: boolean;
}

const TERMS: TermId[] = ["t2", "t3", "t4", "t5", "t6"];

function cardLabel(c: Card): string {
  return c.kind === "drug" ? c.drug : c.front;
}

export default function StarterDecks({ cards, today, maintenance }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [statusMap] = useDeckStatus();
  const have = new Set(cards.map((c) => c.id));
  const total = STARTER_DECKS.reduce((n, d) => n + d.cards.length, 0);

  function activate(decks: StarterDeck[], label: string) {
    const n = activateDecks(decks, today);
    setMessage(
      n > 0
        ? `Activated ${label}: ${n} new ${n === 1 ? "card is" : "cards are"} due for a first review starting today.`
        : `${label} is active. All of its cards were already in your deck.`,
    );
  }

  function pause(decks: StarterDeck[], label: string) {
    const ids = new Set(decks.flatMap((d) => d.cards.map((c) => c.id)));
    const studied = cards.filter((c) => ids.has(c.id) && !(c.srs.lastReviewed === null && c.needsVerification)).length;
    if (!window.confirm(`Pause ${label}? Cards you haven't reviewed or edited yet leave your due queue.`)) return;
    const n = pauseDecks(decks);
    setMessage(
      `Paused ${label}: removed ${n} unstudied ${n === 1 ? "card" : "cards"}.` +
        (studied > 0 ? ` ${studied} card${studied === 1 ? " you've" : "s you've"} reviewed or edited stay in your queue so you keep the progress.` : ""),
    );
  }

  return (
    <div className="space-y-5">
      <Panel>
        <h2 className="text-base font-semibold text-slate-900">Starter decks: Trimesters 2–6</h2>
        <p className="mt-1 text-sm text-slate-600">
          {total} pre-built cards (plus the 6 Week 1 seed cards), grouped by RxPrep-style chapter topics and tagged D1–D5. Drug cards use the 7-part
          template; calculation and biostatistics cards give step-by-step formulas and traps. Every card is labeled{" "}
          <span className="font-medium">“Source: {STARTER_SOURCE}”</span> and shows a <VerifyBadge /> badge until you check it against your
          syllabus, then edit and save it.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Spring 2027 (T2) decks are active, so their cards are in your due queue. Later terms stay{" "}
          <span className="font-medium">Paused / Upcoming</span> until you activate them, so you aren&apos;t flooded with hundreds of new cards
          at once. Pausing a deck removes only cards you haven&apos;t reviewed or edited.
        </p>
        {maintenance && (
          <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Maintenance Mode is on, and it pauses new cards. Turn it off on the Dashboard to activate decks.
          </p>
        )}
        {message && (
          <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
            {message}
          </p>
        )}
      </Panel>

      {TERMS.map((term) => (
        <TermSection
          key={term}
          term={term}
          statusMap={statusMap}
          have={have}
          maintenance={maintenance}
          onActivate={activate}
          onPause={pause}
        />
      ))}
    </div>
  );
}

function TermSection({
  term,
  statusMap,
  have,
  maintenance,
  onActivate,
  onPause,
}: {
  term: TermId;
  statusMap: DeckStatusMap;
  have: Set<string>;
  maintenance: boolean;
  onActivate: (decks: StarterDeck[], label: string) => void;
  onPause: (decks: StarterDeck[], label: string) => void;
}) {
  const decks = STARTER_DECKS.filter((d) => d.term === term);
  const paused = decks.filter((d) => deckStatusOf(statusMap, d) === "paused");
  const count = decks.reduce((n, d) => n + d.cards.length, 0);
  const label = TERM_LABELS[term];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">{label}</h2>
          <p className="text-xs text-slate-500">
            {decks.length} decks · {count} cards · {decks.length - paused.length} active
          </p>
        </div>
        {paused.length > 0 && (
          <button
            type="button"
            disabled={maintenance}
            onClick={() => onActivate(paused, `all ${label} decks`)}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
          >
            Activate all {term.toUpperCase()} decks
          </button>
        )}
      </div>
      {decks.map((deck) => (
        <DeckCard
          key={deck.id}
          deck={deck}
          active={deckStatusOf(statusMap, deck) === "active"}
          have={have}
          maintenance={maintenance}
          onActivate={onActivate}
          onPause={onPause}
        />
      ))}
    </section>
  );
}

function DeckCard({
  deck,
  active,
  have,
  maintenance,
  onActivate,
  onPause,
}: {
  deck: StarterDeck;
  active: boolean;
  have: Set<string>;
  maintenance: boolean;
  onActivate: (decks: StarterDeck[], label: string) => void;
  onPause: (decks: StarterDeck[], label: string) => void;
}) {
  const weeks = [...new Set(deck.cards.map((c) => c.weekId as string))];
  const loaded = deck.cards.filter((c) => have.has(c.id)).length;
  const missing = deck.cards.length - loaded;
  const seedWeek1 = deck.includesSeedWeek1 ? SEED_CARDS.filter((c) => have.has(c.id)).length : 0;

  return (
    <Panel className={active ? "" : "opacity-90"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900">{deck.title}</h3>
            {deck.domains.map((d) => (
              <DomainBadge key={d} domain={d} />
            ))}
            {active ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Active</span>
            ) : (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">Paused / Upcoming</span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            RxPrep topic: {deck.chapter} · {deck.course}
          </p>
          <p className="mt-1 text-sm text-slate-600">{deck.description}</p>
        </div>
        <span className="text-xs font-medium tabular-nums text-slate-600">
          {loaded}/{deck.cards.length} in your deck
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {active ? (
          <>
            {missing > 0 && (
              <button
                type="button"
                disabled={maintenance}
                onClick={() => onActivate([deck], deck.title)}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Add {missing} missing {missing === 1 ? "card" : "cards"}
              </button>
            )}
            <button
              type="button"
              onClick={() => onPause([deck], deck.title)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Pause deck
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={maintenance}
            onClick={() => onActivate([deck], deck.title)}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Activate deck ({deck.cards.length} cards)
          </button>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-slate-600 hover:text-slate-900">Preview cards by week</summary>
        <ul className="mt-2 divide-y divide-slate-100">
          {deck.includesSeedWeek1 && (
            <li className="py-2 text-slate-700">
              <span className="font-semibold">Wk 1</span> · CrCl, IBW, AdjBW, BSA, corrected calcium, ANC{" "}
              <span className="text-xs text-slate-500">({seedWeek1}/6 seed cards in your deck)</span>
            </li>
          )}
          {weeks.map((weekId) => {
            const week = findWeek(weekId);
            const list = deck.cards.filter((c) => c.weekId === weekId);
            return (
              <li key={weekId} className="py-2">
                <p className="text-slate-700">
                  <span className="font-semibold">{week?.label}</span> · {week ? weekTopic(week) : ""}{" "}
                  <span className="text-xs text-slate-500">({list.length} cards)</span>
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-slate-600">
                  {list.map((c) => (
                    <li key={c.id}>
                      {cardLabel(c)}
                      {have.has(c.id) && <span className="ml-1 text-emerald-700">✓</span>}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </details>
    </Panel>
  );
}
