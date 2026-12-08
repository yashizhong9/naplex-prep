import { Suspense } from "react";
import type { Metadata } from "next";
import FridayReview from "@/components/review/FridayReview";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Friday Review · NAPLEX Prep Hub",
};

export default function ReviewPage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading your error log…" />}>
      <FridayReview />
    </Suspense>
  );
}
