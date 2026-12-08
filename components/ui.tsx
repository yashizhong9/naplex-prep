import { DOMAINS, domainInfo } from "@/lib/domains";
import type { Domain } from "@/lib/types";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</section>;
}

export function CardTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-semibold text-slate-900">{children}</h2>
      {aside}
    </div>
  );
}

export function DomainBadge({ domain }: { domain: Domain }) {
  const info = domainInfo(domain);
  return (
    <span
      title={`${info.name} (${info.weight}%)`}
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${info.badge}`}
    >
      {domain}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 ${
        checked ? "bg-amber-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="space-y-4" aria-busy="true">
      <p className="text-sm text-slate-500">{label}</p>
      <div className="h-40 animate-pulse rounded-xl bg-slate-200/70" />
      <div className="h-64 animate-pulse rounded-xl bg-slate-200/70" />
    </div>
  );
}

export function DomainPicker({ value, onToggle }: { value: Domain[]; onToggle: (d: Domain) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-slate-700">NAPLEX domain</legend>
      <div className="flex flex-wrap gap-2">
        {DOMAINS.map((d) => {
          const on = value.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(d.id)}
              title={d.name}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                on ? d.badge : "bg-white text-slate-500 ring-slate-300"
              }`}
            >
              {d.id} · {d.weight}%
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function VerifyBadge({ title }: { title?: string }) {
  return (
    <span
      title={title}
      className="rounded bg-yellow-100 px-1.5 py-0.5 text-[11px] font-semibold text-yellow-800 ring-1 ring-inset ring-yellow-300"
    >
      Verify vs. notes
    </span>
  );
}
