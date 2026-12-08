"use client";

import { cardKey } from "./importer";
import { SEED_CARDS } from "./seedCards";
import { LEGACY_STARTER_SOURCE, STARTER_SOURCE } from "./starterCardHelpers";
import { DEFAULT_ACTIVE_TERMS, STARTER_DECKS, type StarterDeck } from "./starterDecks";
import { readStored, STORAGE_KEYS, usePersistentState, writeStored } from "./storage";
import type { Card } from "./types";

const SEED_IDS = new Set(SEED_CARDS.map((c) => c.id));

export type DeckStatus = "active" | "paused";
export type DeckStatusMap = Record<string, DeckStatus>;

const NO_STATUS: DeckStatusMap = {};

/** T2 decks start active (in the due queue); T3–T6 start "Paused / Upcoming". */
export function defaultDeckStatus(deck: StarterDeck): DeckStatus {
  return DEFAULT_ACTIVE_TERMS.includes(deck.term) ? "active" : "paused";
}

export function deckStatusOf(map: DeckStatusMap, deck: StarterDeck): DeckStatus {
  return map[deck.id] ?? defaultDeckStatus(deck);
}

export function useDeckStatus() {
  return usePersistentState<DeckStatusMap>(STORAGE_KEYS.deckStatus, NO_STATUS);
}

/** Unedited starter cards saved under an older source tag get the current one. */
function retag(c: Card): Card {
  const stale = c.needsVerification && c.source !== STARTER_SOURCE && (c.source === LEGACY_STARTER_SOURCE || SEED_IDS.has(c.id));
  return stale ? { ...c, source: STARTER_SOURCE } : c;
}

/** Add starter cards you don't have yet (by id or same drug/question). Returns how many were added. */
export function loadStarterCards(toAdd: Card[], today: string): number {
  const current = readStored<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
  const ids = new Set(current.map((c) => c.id));
  const keys = new Set(current.map(cardKey));
  const fresh = toAdd.filter((c) => !ids.has(c.id) && !keys.has(cardKey(c))).map((c) => ({ ...c, createdAt: today }));
  writeStored(STORAGE_KEYS.cards, [...current.map(retag), ...fresh]);
  return fresh.length;
}

/** Remove a deck's cards that you haven't reviewed or edited yet. Reviewed or edited cards keep their progress. */
export function removeUnstudied(deck: StarterDeck): number {
  const deckIds = new Set(deck.cards.map((c) => c.id));
  const current = readStored<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
  const keep = current.filter((c) => !(deckIds.has(c.id) && c.srs.lastReviewed === null && c.needsVerification));
  writeStored(STORAGE_KEYS.cards, keep);
  return current.length - keep.length;
}

function setStatus(decks: StarterDeck[], status: DeckStatus): void {
  const map = readStored<DeckStatusMap>(STORAGE_KEYS.deckStatus, NO_STATUS);
  writeStored(STORAGE_KEYS.deckStatus, { ...map, ...Object.fromEntries(decks.map((d) => [d.id, status])) });
}

/** Activate: put every card of the decks into your deck (due today as new cards). Returns cards added. */
export function activateDecks(decks: StarterDeck[], today: string): number {
  const added = loadStarterCards(
    decks.flatMap((d) => d.cards),
    today,
  );
  setStatus(decks, "active");
  return added;
}

/** Pause: take the decks' unstudied cards back out of your queue. Returns cards removed. */
export function pauseDecks(decks: StarterDeck[]): number {
  let removed = 0;
  for (const d of decks) removed += removeUnstudied(d);
  setStatus(decks, "paused");
  return removed;
}

/**
 * First run: activate the default-active (T2) decks and record every deck's status.
 * Waits while Maintenance Mode is on ("Do not add new cards"). Safe to call repeatedly.
 */
export function initStarterDecks(today: string): void {
  if (readStored<DeckStatusMap | null>(STORAGE_KEYS.deckStatus, null) !== null) return;
  if (readStored<boolean>(STORAGE_KEYS.maintenance, false)) return;
  const active = STARTER_DECKS.filter((d) => defaultDeckStatus(d) === "active");
  loadStarterCards(
    active.flatMap((d) => d.cards),
    today,
  );
  writeStored(STORAGE_KEYS.deckStatus, Object.fromEntries(STARTER_DECKS.map((d) => [d.id, defaultDeckStatus(d)])));
}
