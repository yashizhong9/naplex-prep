"use client";

import { useState } from "react";
import { buildBackup, downloadBackup, restoreBackup, summarize, validateBackup, type Backup, type BackupSummary } from "@/lib/backup";
import { daysBetween, formatShort } from "@/lib/dates";
import { STORAGE_KEYS, usePersistentState } from "@/lib/storage";
import { Card as Panel, CardTitle } from "@/components/ui";

export default function BackupPanel({ today }: { today: string }) {
  const [lastBackup] = usePersistentState<string | null>(STORAGE_KEYS.lastBackup, null);
  const [pending, setPending] = useState<{ backup: Backup; summary: BackupSummary; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // Computed on each render from storage; cheap for this app's data sizes.
  const current = summarize(buildBackup("").data);
  const daysSince = lastBackup ? daysBetween(lastBackup, today) : null;

  async function pickFile(file: File) {
    setError(null);
    setMessage(null);
    setPending(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const problem = validateBackup(parsed);
      if (problem) return setError(problem);
      const backup = parsed as Backup;
      setPending({ backup, summary: summarize(backup.data), name: file.name });
    } catch {
      setError("Could not read that file as JSON.");
    }
  }

  function confirmRestore() {
    if (!pending) return;
    if (!window.confirm("Replace ALL current data in this browser with this backup? This cannot be undone.")) return;
    restoreBackup(pending.backup);
    setMessage(`Restored the backup from ${pending.backup.exportedAt.slice(0, 10)}.`);
    setPending(null);
  }

  return (
    <div className="space-y-4">
      <Panel>
        <CardTitle>Download JSON backup</CardTitle>
        <p className="-mt-1 text-sm text-slate-600">
          Everything lives only in this browser&apos;s localStorage. Clearing browser data, a new computer, or a different browser means it&apos;s
          gone, so download a backup regularly (for example every Friday).
        </p>
        <SummaryGrid s={current} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => downloadBackup(today)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Download JSON Backup
          </button>
          <span className={`text-xs ${daysSince === null || daysSince > 7 ? "text-amber-700" : "text-slate-500"}`}>
            {lastBackup
              ? `Last backup: ${formatShort(lastBackup)}${daysSince ? ` (${daysSince} ${daysSince === 1 ? "day" : "days"} ago)` : " (today)"}`
              : "No backup downloaded yet."}
          </span>
        </div>
      </Panel>

      <Panel>
        <CardTitle>Restore backup</CardTitle>
        <p className="-mt-1 text-sm text-slate-600">
          Restoring <span className="font-semibold">replaces</span> all current data with the backup&apos;s. Download a backup of the current
          data first if you might want it.
        </p>
        <label className="mt-3 inline-block cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          Restore Backup…
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void pickFile(f);
              e.target.value = "";
            }}
          />
        </label>

        {error && (
          <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800" role="status">
            {message}
          </p>
        )}

        {pending && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">
              {pending.name} · saved {new Date(pending.backup.exportedAt).toLocaleString("en-US")}
            </p>
            <p className="mb-2 text-xs text-amber-800">This backup contains:</p>
            <SummaryGrid s={pending.summary} />
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={confirmRestore} className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
                Replace my data with this backup
              </button>
              <button type="button" onClick={() => setPending(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-white">
                Cancel
              </button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

function SummaryGrid({ s }: { s: BackupSummary }) {
  const items: [string, number][] = [
    ["Flashcards", s.cards],
    ["Questions", s.questions],
    ["Error log entries", s.errorLog],
    ["Answered questions", s.answers],
    ["Checkpoint results", s.checkpoints],
    ["Roadmap weeks done", s.weeksDone],
  ];
  return (
    <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map(([label, n]) => (
        <div key={label} className="rounded-lg bg-white px-3 py-2 ring-1 ring-inset ring-slate-200">
          <dt className="text-[11px] text-slate-500">{label}</dt>
          <dd className="text-lg font-semibold tabular-nums text-slate-900">{n}</dd>
        </div>
      ))}
    </dl>
  );
}
