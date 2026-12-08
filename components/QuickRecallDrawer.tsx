"use client";

import { useEffect, useRef } from "react";
import { QUICK_RECALL } from "@/lib/plan";

export type RecallSection = "inhibitors" | "inducers" | "crcl" | "antidotes" | "warfarin" | "traps";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Scroll to and highlight one section when opening. */
  focusSection?: RecallSection | null;
}

/** The Page 12 quick recall sheet: a button (placed by FloatingDock) and a slide-out panel. */
export default function QuickRecallDrawer({ open, onOpenChange, focusSection = null }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const setOpen = onOpenChange;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    if (focusSection) document.getElementById(`qr-${focusSection}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    const opener = openerRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open, focusSection, onOpenChange]);

  const { cypInhibitors, cypInducers, antidotes, warfarin, crcl, trapWords } = QUICK_RECALL;

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="quick-recall-panel"
        className="flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
      >
        <span aria-hidden>⚡</span> Quick Recall
      </button>

      {/* Backdrop */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="quick-recall-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-recall-title"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="quick-recall-title" className="text-lg font-semibold text-slate-900">
              Quick recall sheet
            </h2>
            <p className="text-xs text-slate-500">NAPLEX Study Plan, page 12 · keep with you</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            Close ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm">
          <Section id="inhibitors" title={cypInhibitors.title} tag={cypInhibitors.mnemonic} highlight={open && focusSection === "inhibitors"}>
            <Chips items={cypInhibitors.items} />
          </Section>

          <Section id="inducers" title={cypInducers.title} tag={cypInducers.mnemonic} highlight={open && focusSection === "inducers"}>
            <Chips items={cypInducers.items} />
          </Section>

          <Section id="antidotes" title={antidotes.title} highlight={open && focusSection === "antidotes"}>
            <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {antidotes.items.map((a) => (
                <div key={a.poison} className="flex justify-between gap-3 px-3 py-1.5">
                  <dt className="text-slate-600">{a.poison}</dt>
                  <dd className="text-right font-medium text-slate-900">{a.antidote}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="warfarin" title={warfarin.title} highlight={open && focusSection === "warfarin"}>
            <p className="text-slate-800">{warfarin.text}</p>
          </Section>

          <Section id="crcl" title={crcl.title} highlight={open && focusSection === "crcl"}>
            <p className="rounded-lg bg-slate-900 px-3 py-2 font-mono text-[13px] text-white">{crcl.formula}</p>
            <p className="mt-2 text-slate-700">{crcl.note}</p>
          </Section>

          <Section id="traps" title={trapWords.title} highlight={open && focusSection === "traps"}>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {trapWords.words.map((w) => (
                <span key={w} className="rounded bg-red-100 px-2 py-0.5 text-xs font-bold tracking-wide text-red-800">
                  {w}
                </span>
              ))}
            </div>
            <p className="text-slate-800">{trapWords.text}</p>
          </Section>
        </div>
      </aside>
    </>
  );
}

function Section({
  id,
  title,
  tag,
  highlight = false,
  children,
}: {
  id?: string;
  title: string;
  tag?: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id ? `qr-${id}` : undefined} className={highlight ? "-m-2 rounded-lg p-2 ring-2 ring-indigo-400" : undefined}>
      <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
        {tag && (
          <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-mono text-[11px] normal-case tracking-normal text-indigo-800">
            {tag}
          </span>
        )}
      </h3>
      {children}
    </section>
  );
}

function Chips({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-slate-800">
          {item}
        </li>
      ))}
    </ul>
  );
}
