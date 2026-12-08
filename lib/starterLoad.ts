"use client";

import { cardKey } from "./importer";
import { SEED_CARDS } from "./seedCards";
import { STARTER_SOURCE, type StarterDeck } from "./starterDecks";
import { readStored, STORAGE_KEYS, writeStored } from "./storage";
import type { Card } from "./types";

const SEED_IDS = new Set(SEED_CARDS.map((c) => c.id));

/** Add starter cards you don't have yet (by id or same drug/question). Returns how many were added. */
export function loadStarterCards(toAdd: Card[], today: string): number {
  const current = readStored<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
  const ids = new Set(current.map((c) => c.id));
  const keys = new Set(current.map(cardKey));
  const fresh = toAdd.filter((c) => !ids.has(c.id) && !keys.has(cardKey(c))).map((c) => ({ ...c, createdAt: today }));
  // Week 1 seed cards saved before Phase 4 still carry the old source note: retag them if unedited.
  const retagged = current.map((c) => (SEED_IDS.has(c.id) && c.needsVerification ? { ...c, source: STARTER_SOURCE } : c));
  writeStored(STORAGE_KEYS.cards, [...retagged, ...fresh]);
  return fresh.length;
}

/** Remove a deck's cards that you haven't reviewed or edited yet (an "undo" for loading). */
export function removeUnstudied(deck: StarterDeck): number {
  const deckIds = new Set(deck.cards.map((c) => c.id));
  const current = readStored<Card[]>(STORAGE_KEYS.cards, SEED_CARDS);
  const keep = current.filter((c) => !(deckIds.has(c.id) && c.srs.lastReviewed === null && c.needsVerification));
  writeStored(STORAGE_KEYS.cards, keep);
  return current.length - keep.length;
}
