import { TARGET_PERCENT } from "@/lib/roadmap";

/** A 0–100% bar with a marker at the 75% working target. Status is written out, not shown by color alone. */
export default function TargetMeter({ pct, label, size = "md" }: { pct: number | null; label: string; size?: "sm" | "md" }) {
  const value = pct === null ? 0 : Math.max(0, Math.min(100, pct));
  const diff = pct === null ? null : Math.round(pct) - TARGET_PERCENT;
  const h = size === "md" ? "h-4" : "h-2.5";

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className={`${size === "md" ? "text-sm" : "text-xs"} font-medium text-slate-700`}>{label}</span>
        <span className={`${size === "md" ? "text-2xl" : "text-sm"} font-semibold tabular-nums text-slate-900`}>
          {pct === null ? "—" : `${Math.round(pct)}%`}
        </span>
      </div>
      <div
        className={`relative ${h} rounded-full bg-slate-100`}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct === null ? undefined : Math.round(pct)}
        aria-valuetext={pct === null ? "No data yet" : `${Math.round(pct)}% against a ${TARGET_PERCENT}% target`}
      >
        {pct !== null && value > 0 && <div className={`${h} rounded-full bg-indigo-500`} style={{ width: `${value}%` }} />}
        <div className="absolute -bottom-1 -top-1 w-0.5 rounded bg-slate-900" style={{ left: `${TARGET_PERCENT}%` }} aria-hidden />
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-slate-500">
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${TARGET_PERCENT}%` }}>
          {TARGET_PERCENT}% target
        </span>
      </div>
      {diff !== null && (
        <p className="text-xs text-slate-600">
          {diff >= 0 ? `✓ At or above target (+${diff} points)` : `${Math.abs(diff)} points below target`}
        </p>
      )}
    </div>
  );
}
