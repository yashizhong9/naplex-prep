"use client";

import { useEffect, useState } from "react";
import { DOMAINS } from "@/lib/domains";
import { daysBetween, formatShort } from "@/lib/dates";
import { isNew } from "@/lib/srs";
import type { Card, Domain } from "@/lib/types";
import { Card as Panel } from "@/components/ui";
import { CardBack, CardMeta, Ladder, SourceLine, cardTitle } from "./CardFaces";
import CardForm from "./CardForm";

interface Props {
  cards: Card[];
  setCards: (next: Card[] | ((prev: Card[]) => Card[])) => void;
  today: string;
  /** Open and scroll to this card (e.g. from the Study Helper lookup). */
  focusId?: string;
}

function dueLabel(card: Card, today: string): string {
  if (isNew(card) || card.srs.due === null) return "New · due now";
  const days = daysBetween(today, card.srs.due);
  if (days <= 0) return "Due now";
  return `Next review ${formatShort(card.srs.due)} (in ${days} ${days === 1 ? "day" : "days"})`;
}

export default function CardList({ cards, setCards, today, focusId }: Props) {
  const [filter, setFilter] = useState<Domain | "all">("all");
  const [openId, setOpenId] = useState<string | null>(focusId ?? null);

  useEffect(() => {
    if (focusId) document.getElementById(`card-${focusId}`)?.scrollIntoView({ block: "center" });
  }, [focusId]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const shown = filter === "all" ? cards : cards.filter((c) => c.domains.includes(filter));

  function remove(card: Card) {
    if (!window.confirm(`Delete “${cardTitle(card)}”? This cannot be undone.`)) return;
    setCards((prev) => prev.filter((c) => c.id !== card.id));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(["all", ...DOMAINS.map((d) => d.id)] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              filter === id ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {id === "all" ? `All (${cards.length})` : `${id} (${cards.filter((c) => c.domains.includes(id)).length})`}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="text-sm text-slate-500">No cards with this tag yet.</p>}

      <ul className="space-y-3">
        {shown.map((card) =>
          editingId === card.id ? (
            <li key={card.id}>
              <CardForm
                today={today}
                initial={card}
                onSave={(updated) => {
                  setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          ) : (
            <li key={card.id} id={`card-${card.id}`}>
              <Panel className={`p-4 ${focusId === card.id ? "ring-2 ring-indigo-400" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <CardMeta card={card} />
                    <button
                      type="button"
                      onClick={() => setOpenId(openId === card.id ? null : card.id)}
                      aria-expanded={openId === card.id}
                      className="mt-1.5 block text-left font-medium text-slate-900 hover:text-indigo-700"
                    >
                      {cardTitle(card)}
                    </button>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {dueLabel(card, today)}
                      {card.srs.lapses > 0 && ` · missed ${card.srs.lapses}×`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(card.id)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(card)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {openId === card.id && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <CardBack card={card} />
                    <SourceLine card={card} />
                    <Ladder srs={card.srs} />
                  </div>
                )}
              </Panel>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
