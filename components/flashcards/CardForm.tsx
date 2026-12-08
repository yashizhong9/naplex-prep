"use client";

import { useState } from "react";
import { NEW_SRS } from "@/lib/srs";
import type { BasicCard, Card, Domain, DrugCard } from "@/lib/types";
import { Card as Panel, DomainPicker } from "@/components/ui";
import { DRUG_FIELDS } from "./CardFaces";

type Kind = Card["kind"];

interface FormState {
  kind: Kind;
  domains: Domain[];
  source: string;
  // Drug card
  drug: string;
  drugClass: string;
  mechanism: string;
  adverseEffects: string;
  interaction: string;
  monitoring: string;
  counseling: string;
  trap: string;
  // Q&A card
  front: string;
  back: string;
}

const BLANK: FormState = {
  kind: "drug",
  domains: ["D3"],
  source: "",
  drug: "",
  drugClass: "",
  mechanism: "",
  adverseEffects: "",
  interaction: "",
  monitoring: "",
  counseling: "",
  trap: "",
  front: "",
  back: "",
};

function fromCard(card: Card): FormState {
  return card.kind === "drug"
    ? { ...BLANK, kind: "drug", domains: card.domains, source: card.source, drug: card.drug, drugClass: card.drugClass, mechanism: card.mechanism, adverseEffects: card.adverseEffects, interaction: card.interaction, monitoring: card.monitoring, counseling: card.counseling, trap: card.trap }
    : { ...BLANK, kind: "basic", domains: card.domains, source: card.source, front: card.front, back: card.back, trap: card.trap };
}

const PLACEHOLDERS: Record<(typeof DRUG_FIELDS)[number]["key"], string> = {
  drugClass: "From your lecture notes",
  mechanism: "How it works",
  adverseEffects: "The ones the exam asks about",
  interaction: "The one interaction to remember",
  monitoring: "Labs / parameters",
  counseling: "What you'd tell the patient",
  trap: "The classic distractor, or your mnemonic",
};

interface Props {
  today: string;
  /** Pass a card to edit it; its schedule is kept. */
  initial?: Card;
  /** Pre-fill a brand-new card (e.g. from a missed question). */
  prefill?: Card;
  onSave: (card: Card) => void;
  onCancel?: () => void;
}

export default function CardForm({ today, initial, prefill, onSave, onCancel }: Props) {
  const [form, setForm] = useState<FormState>(() => {
    const start = initial ?? prefill;
    return start ? fromCard(start) : BLANK;
  });
  const [error, setError] = useState<string | null>(null);
  const editing = initial !== undefined;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleDomain(d: Domain) {
    setForm((f) => ({
      ...f,
      domains: f.domains.includes(d) ? f.domains.filter((x) => x !== d) : [...f.domains, d].sort(),
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (form.domains.length === 0) return setError("Tag at least one NAPLEX domain (D1 to D5).");

    const base = {
      id: initial?.id ?? crypto.randomUUID(),
      domains: form.domains,
      source: form.source.trim(),
      createdAt: initial?.createdAt ?? today,
      srs: initial?.srs ?? NEW_SRS,
      // Once you edit a seeded card you have checked it against your notes.
      needsVerification: false,
      weekId: (initial ?? prefill)?.weekId,
    };

    if (form.kind === "drug") {
      const missing = [{ key: "drug" as const, label: "Drug name" }, ...DRUG_FIELDS].filter((f) => !form[f.key].trim());
      if (missing.length) return setError(`Fill in all 7 parts. Missing: ${missing.map((m) => m.label).join(", ")}.`);
      const card: DrugCard = {
        ...base,
        kind: "drug",
        drug: form.drug.trim(),
        drugClass: form.drugClass.trim(),
        mechanism: form.mechanism.trim(),
        adverseEffects: form.adverseEffects.trim(),
        interaction: form.interaction.trim(),
        monitoring: form.monitoring.trim(),
        counseling: form.counseling.trim(),
        trap: form.trap.trim(),
      };
      onSave(card);
    } else {
      if (!form.front.trim() || !form.back.trim()) return setError("A Q&A card needs a question and an answer.");
      const card: BasicCard = { ...base, kind: "basic", front: form.front.trim(), back: form.back.trim(), trap: form.trap.trim() };
      onSave(card);
    }
    setError(null);
  }

  const input = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
  const labelCls = "mb-1 block text-sm font-medium text-slate-700";

  return (
    <Panel>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">{editing ? "Edit card" : "New card"}</h2>
          {!editing && (
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-sm">
              {(
                [
                  ["drug", "7-part Drug Card"],
                  ["basic", "Q&A card"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => set("kind", k)}
                  className={`rounded-md px-3 py-1 font-medium ${form.kind === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-500">
          Write cards from your own lecture notes within 48 hours. One idea per card. If you are unsure of a drug fact, look it
          up in your course notes or Lexicomp first.
        </p>

        {form.kind === "drug" ? (
          <>
            <div>
              <label htmlFor="drug" className={labelCls}>
                Drug name
              </label>
              <input id="drug" className={input} value={form.drug} onChange={(e) => set("drug", e.target.value)} placeholder="Generic (Brand)" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {DRUG_FIELDS.map((f, i) => (
                <div key={f.key} className={f.key === "trap" ? "sm:col-span-2" : ""}>
                  <label htmlFor={f.key} className={labelCls}>
                    {i + 1}. {f.label}
                  </label>
                  <textarea
                    id={f.key}
                    rows={2}
                    className={input}
                    value={form[f.key]}
                    onChange={(e) => set(f.key, e.target.value)}
                    placeholder={PLACEHOLDERS[f.key]}
                  />
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="front" className={labelCls}>
                Question (front)
              </label>
              <textarea id="front" rows={2} className={input} value={form.front} onChange={(e) => set("front", e.target.value)} />
            </div>
            <div>
              <label htmlFor="back" className={labelCls}>
                Answer (back)
              </label>
              <textarea id="back" rows={3} className={input} value={form.back} onChange={(e) => set("back", e.target.value)} />
            </div>
            <div>
              <label htmlFor="trap" className={labelCls}>
                Trap or mnemonic (optional)
              </label>
              <textarea id="trap" rows={2} className={input} value={form.trap} onChange={(e) => set("trap", e.target.value)} />
            </div>
          </>
        )}

        <DomainPicker value={form.domains} onToggle={toggleDomain} />

        <div>
          <label htmlFor="source" className={labelCls}>
            Source
          </label>
          <input
            id="source"
            className={input}
            value={form.source}
            onChange={(e) => set("source", e.target.value)}
            placeholder="e.g. PMD 624 lecture 3, slide 12"
          />
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {editing ? "Save changes" : "Add card"}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
          )}
        </div>
      </form>
    </Panel>
  );
}
