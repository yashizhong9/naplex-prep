import { Suspense } from "react";
import Dashboard from "@/components/dashboard/Dashboard";
import { LoadingPanel } from "@/components/ui";

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading your dashboard…" />}>
      <Dashboard />
    </Suspense>
  );
}
