"use client";

import { useCallback, useState } from "react";
import CardForm from "@/components/flashcards/CardForm";
import Modal from "@/components/Modal";
import { useErrorLog, useMaintenanceMode } from "@/lib/hooks";
import { draftCardFromMiss, saveCardFromMiss } from "@/lib/practice";
import type { Question } from "@/lib/types";

interface Props {
  entryId: string;
  question: Question | undefined;
  today: string;
}

/** "Turn Miss into Flashcard": opens the card form pre-filled with the concept and the trap. */
export default function MissToCardButton({ entryId, question, today }: Props) {
  const [log] = useErrorLog();
  const [maintenance] = useMaintenanceMode();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const entry = log.find((e) => e.id === entryId);

  if (entry?.cardId) {
    return (
      <span className="text-xs font-medium text-emerald-700">
        {entry.questionId.startsWith("quiz:") ? "✓ From a flashcard (quick quiz)" : "✓ Turned into a flashcard"}
      </span>
    );
  }
  if (maintenance) {
    return (
      <span className="text-xs text-amber-800" title="Maintenance Mode pauses new cards">
        Flashcard paused (Maintenance Mode)
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
      >
        Turn Miss into Flashcard
      </button>
      {open && (
        <Modal title="Turn miss into flashcard" onClose={close}>
          <CardForm
            today={today}
            prefill={draftCardFromMiss(question, entry)}
            onSave={(card) => {
              saveCardFromMiss(card, entryId);
              setOpen(false);
            }}
            onCancel={close}
          />
        </Modal>
      )}
    </>
  );
}
