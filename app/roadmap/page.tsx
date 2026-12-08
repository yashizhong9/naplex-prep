import { Suspense } from "react";
import type { Metadata } from "next";
import RoadmapApp from "@/components/roadmap/RoadmapApp";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Roadmap · NAPLEX Prep Hub",
};

export default function RoadmapPage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading the roadmap…" />}>
      <RoadmapApp />
    </Suspense>
  );
}
