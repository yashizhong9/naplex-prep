import type { WeekTag } from "@/lib/roadmap";
import type { Domain } from "@/lib/types";
import { DomainBadge } from "@/components/ui";

export default function WeekTags({ tags, weakest }: { tags: WeekTag[]; weakest?: Domain }) {
  if (tags.length === 0) return <span className="text-[11px] text-slate-400">—</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {tags.map((t) =>
        t === "All" ? (
          <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
            All
          </span>
        ) : t === "Weak" ? (
          <span
            key={t}
            title="Your weakest domain from your latest checkpoint"
            className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] font-semibold text-orange-800"
          >
            Weak{weakest ? `: ${weakest}` : ""}
          </span>
        ) : (
          <DomainBadge key={t} domain={t} />
        ),
      )}
    </span>
  );
}
