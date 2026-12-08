import { Suspense } from "react";
import type { Metadata } from "next";
import CheckpointsApp from "@/components/readiness/CheckpointsApp";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Checkpoints · NAPLEX Prep Hub",
};

export default function CheckpointsPage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading checkpoints…" />}>
      <CheckpointsApp />
    </Suspense>
  );
}
