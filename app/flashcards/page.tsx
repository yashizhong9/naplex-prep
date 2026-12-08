import { Suspense } from "react";
import type { Metadata } from "next";
import FlashcardsApp from "@/components/flashcards/FlashcardsApp";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Flashcards · NAPLEX Prep Hub",
};

export default function FlashcardsPage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading your cards…" />}>
      <FlashcardsApp />
    </Suspense>
  );
}
