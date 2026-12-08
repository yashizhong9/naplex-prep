import { Suspense } from "react";
import type { Metadata } from "next";
import PracticeApp from "@/components/practice/PracticeApp";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Practice · NAPLEX Prep Hub",
};

export default function PracticePage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading practice questions…" />}>
      <PracticeApp />
    </Suspense>
  );
}
