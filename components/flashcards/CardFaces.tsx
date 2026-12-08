import { itemWeekId, weekShortLabel } from "@/lib/roadmap";
import { LADDER_LABELS, ladderIndex } from "@/lib/srs";
import type { Card, DrugCard, SrsState } from "@/lib/types";
import { DomainBadge } from "@/components/ui";

export const DRUG_FIELDS: { key: keyof Pick<DrugCard, "drugClass" | "mechanism" | "adverseEffects" | "interaction" | "monitoring" | "counseling" | "trap">; label: string }[] = [
  { key: "drugClass", label: "Class" },
  { key: "mechanism", label: "Mechanism" },
  { key: "adverseEffects", label: "Top Adverse Effects" },
  { key: "interaction", label: "Key Interaction" },
  { key: "monitoring", label: "Monitoring" },
  { key: "counseling", label: "Counseling Point" },
  { key: "trap", label: "Exam Trap / Mnemonic" },
];

export function cardTitle(card: Card): string {
  return card.kind === "drug" ? card.drug : card.front;
}

export function WeekChip({ weekId }: { weekId: string | undefined }) {
  if (!weekId) return null;
  return <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-medium text-teal-800 ring-1 ring-inset ring-teal-200">{weekShortLabel(weekId)}</span>;
}

export function CardMeta({ card }: { card: Card }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <WeekChip weekId={itemWeekId(card)} />
      {card.domains.map((d) => (
        <DomainBadge key={d} domain={d} />
      ))}
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
        {card.kind === "drug" ? "7-part drug card" : "Q&A"}
      </span>
      {card.needsVerification && (
        <span
          title={card.source}
          className="rounded bg-yellow-100 px-1.5 py-0.5 text-[11px] font-semibold text-yellow-800 ring-1 ring-inset ring-yellow-300"
        >
          Verify vs. notes
        </span>
      )}
    </div>
  );
}

export function CardFront({ card }: { card: Card }) {
  if (card.kind === "drug") {
    return (
      <div className="text-center">
        <p className="text-2xl font-semibold text-slate-900">{card.drug}</p>
        <p className="mt-2 text-sm text-slate-500">
          Recall all 7 parts: class, mechanism, top adverse effects, key interaction, monitoring, counseling point, exam trap.
        </p>
      </div>
    );
  }
  return <p className="whitespace-pre-line text-center text-xl font-medium text-slate-900">{card.front}</p>;
}

export function CardBack({ card }: { card: Card }) {
  if (card.kind === "drug") {
    return (
      <dl className="grid gap-2 sm:grid-cols-[11rem_1fr]">
        {DRUG_FIELDS.map((f) => (
          <div key={f.key} className="contents">
            <dt className={`text-xs font-semibold uppercase tracking-wide ${f.key === "trap" ? "text-red-700" : "text-slate-500"} sm:pt-0.5`}>
              {f.label}
            </dt>
            <dd className={`whitespace-pre-line text-sm ${f.key === "trap" ? "font-medium text-red-900" : "text-slate-900"}`}>
              {card[f.key]}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <div className="space-y-3">
      <p className="whitespace-pre-line rounded-lg bg-slate-900 px-4 py-3 font-mono text-sm text-white">{card.back}</p>
      {card.trap && (
        <p className="text-sm">
          <span className="font-semibold text-red-700">Trap: </span>
          <span className="text-red-900">{card.trap}</span>
        </p>
      )}
    </div>
  );
}

export function SourceLine({ card }: { card: Card }) {
  if (!card.source) return null;
  return (
    <p className={`text-xs ${card.needsVerification ? "text-yellow-800" : "text-slate-500"}`}>Source: {card.source}</p>
  );
}

/** Day 1 → Day 3 → Day 7 → Day 14 → Day 30 → Monthly, with the current step highlighted. */
export function Ladder({ srs }: { srs: SrsState }) {
  const idx = ladderIndex(srs);
  return (
    <ol className="flex flex-wrap items-center gap-1 text-[11px]" aria-label="Review schedule">
      <li className={`rounded px-1.5 py-0.5 ${idx === -1 ? "bg-indigo-600 font-semibold text-white" : "bg-slate-100 text-slate-500"}`}>
        New
      </li>
      {LADDER_LABELS.map((label, i) => (
        <li key={label} className="flex items-center gap-1">
          <span className="text-slate-300">→</span>
          <span
            className={`rounded px-1.5 py-0.5 ${
              i === idx ? "bg-indigo-600 font-semibold text-white" : i < idx ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}
