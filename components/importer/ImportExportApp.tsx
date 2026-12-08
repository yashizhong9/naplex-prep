"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { todayISO } from "@/lib/dates";
import { useMaintenanceMode } from "@/lib/hooks";
import { Card as Panel } from "@/components/ui";
import Importer from "./Importer";
import BackupPanel from "./BackupPanel";

type Tab = "cards" | "questions" | "backup";

export default function ImportExportApp() {
  use(browser("Import and backup read and write localStorage."));
  const today = todayISO();
  const [maintenance] = useMaintenanceMode();
  const [tab, setTab] = useState<Tab>("cards");

  const tabs: { id: Tab; label: string }[] = [
    { id: "cards", label: "Import cards" },
    { id: "questions", label: "Import questions" },
    { id: "backup", label: "Backup & restore" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Import / Export</h1>
        <p className="mt-1 text-sm text-slate-600">
          Paste CSV, a table copied from Excel or Google Sheets, JSON, or “Key: value” notes to create many cards or questions at once. Back up
          everything to a file so you never lose your progress.
        </p>
      </div>

      <div role="tablist" className="flex gap-1 rounded-lg bg-slate-200/60 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              tab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "cards" &&
        (maintenance ? (
          <Panel>
            <p className="text-sm text-slate-700">
              Importing cards adds new cards, which is paused during Maintenance Mode (“Do not add new cards.”). Turn Maintenance Mode off on
              the Dashboard to import.
            </p>
          </Panel>
        ) : (
          <Importer key="cards" mode="cards" today={today} />
        ))}
      {tab === "questions" && <Importer key="questions" mode="questions" today={today} />}
      {tab === "backup" && <BackupPanel today={today} />}
    </div>
  );
}
