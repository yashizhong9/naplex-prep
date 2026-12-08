"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { buildLookupIndex, normalize, searchLookup, type LookupEntry, type LookupHit } from "@/lib/helper";
import { useCards, useErrorLog } from "@/lib/hooks";
import { SEED_CARDS } from "@/lib/seedCards";
import { ALL_STARTER_CARDS } from "@/lib/starterDecks";
import type { RecallSection } from "@/components/QuickRecallDrawer";
import { DomainBadge } from "@/components/ui";

const LIBRARY = [...SEED_CARDS, ...ALL_STARTER_CARDS];

const KIND_CHIP: Record<LookupEntry["kind"], { label: string; cls: string }> = {
  drug: { label: "Drug card", cls: "bg-indigo-100 text-indigo-800" },
  qa: { label: "Q&A / formula", cls: "bg-sky-100 text-sky-800" },
  recall: { label: "Quick Recall", cls: "bg-amber-100 text-amber-800" },
  error: { label: "Error log", cls: "bg-red-100 text-red-800" },
};

const SUGGESTIONS = ["warfarin", "CrCl", "antidote", "QT", "hyperkalemia", "NNT"];

interface Props {
  onOpenRecall: (section: RecallSection) => void;
  onClose: () => void;
}

/** Instant search across your cards, starter decks, the Quick Recall sheet, and your error-log takeaways. */
export default function LookupTab({ onOpenRecall, onClose }: Props) {
  const router = useRouter();
  const [cards] = useCards();
  const [log] = useErrorLog();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  const index = useMemo(() => buildLookupIndex(cards, LIBRARY, log), [cards, log]);
  const hits = useMemo(() => searchLookup(index, deferred), [index, deferred]);
  const tokens = normalize(deferred).split(" ").filter((t) => t.length >= 2);

  function open(entry: LookupEntry) {
    const t = entry.target;
    if (t.type === "recall") {
      onOpenRecall(t.section);
      return;
    }
    onClose();
    if (t.type === "card") router.push(`/flashcards?card=${encodeURIComponent(t.cardId)}`);
    else if (t.type === "starter") router.push("/flashcards?tab=starter");
    else router.push(`/review#err-${t.entryId}`);
  }

  return (
    <div className="space-y-3">
      <label htmlFor="helper-lookup" className="sr-only">
        Search your cards, Quick Recall, and error log
      </label>
      <input
        id="helper-lookup"
        type="search"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search drugs, formulas, mnemonics, takeaways…"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />

      {deferred.trim().length < 2 ? (
        <div className="text-xs text-slate-500">
          <p>Searches your 7-part drug cards (every field), Q&amp;A and formula cards, starter decks, the Quick Recall sheet, and your error-log takeaways.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : hits.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing on the site matches “{deferred}”. Try a shorter word or a drug name.</p>
      ) : (
        <>
          <p className="text-xs text-slate-500" aria-live="polite">
            {hits.length === 30 ? "Top 30 matches" : `${hits.length} ${hits.length === 1 ? "match" : "matches"}`}
          </p>
          <ul className="space-y-2">
            {hits.map((hit) => (
              <ResultCard key={hit.entry.key} hit={hit} tokens={tokens} onOpen={open} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ResultCard({ hit, tokens, onOpen }: { hit: LookupHit; tokens: string[]; onOpen: (e: LookupEntry) => void }) {
  const { entry, field } = hit;
  const chip = KIND_CHIP[entry.kind];
  const action =
    entry.target.type === "card"
      ? "Open card"
      : entry.target.type === "starter"
        ? "Open starter decks"
        : entry.target.type === "recall"
          ? "Open in Quick Recall"
          : "Open in error log";
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${chip.cls}`}>{chip.label}</span>
        {entry.domains.map((d) => (
          <DomainBadge key={d} domain={d} />
        ))}
        {entry.notInDeck && <span className="text-[11px] text-slate-500">· paused deck</span>}
      </div>
      <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">
        <Highlight text={entry.title} tokens={tokens} />
      </p>
      {field && (
        <p className="mt-0.5 line-clamp-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-700">{field.label}: </span>
          <Highlight text={field.text} tokens={tokens} />
        </p>
      )}
      <button
        type="button"
        onClick={() => onOpen(entry)}
        className="mt-2 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
      >
        {action} →
      </button>
    </li>
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (tokens.length === 0) return <>{text}</>;
  const re = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-yellow-200 px-0.5 text-slate-900">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
