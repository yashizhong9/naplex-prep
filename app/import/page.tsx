import { Suspense } from "react";
import type { Metadata } from "next";
import ImportExportApp from "@/components/importer/ImportExportApp";
import { LoadingPanel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Import / Export · NAPLEX Prep Hub",
};

export default function ImportPage() {
  return (
    <Suspense fallback={<LoadingPanel label="Loading import tools…" />}>
      <ImportExportApp />
    </Suspense>
  );
}
