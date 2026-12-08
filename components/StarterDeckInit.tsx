"use client";

import { useEffect } from "react";
import { todayISO } from "@/lib/dates";
import { useMaintenanceMode } from "@/lib/hooks";
import { initStarterDecks } from "@/lib/starterLoad";

/**
 * On the first visit, puts the Spring 2027 (T2) starter decks into the due queue.
 * T3–T6 decks stay "Paused / Upcoming" until you activate them on Flashcards → Starter decks.
 * Waits until Maintenance Mode is off. Renders nothing.
 */
export default function StarterDeckInit() {
  const [maintenance] = useMaintenanceMode();
  useEffect(() => {
    initStarterDecks(todayISO());
  }, [maintenance]);
  return null;
}
