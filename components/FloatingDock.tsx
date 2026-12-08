"use client";

import { Suspense, useCallback, useState } from "react";
import QuickRecallDrawer, { type RecallSection } from "./QuickRecallDrawer";
import StudyBuddy from "./buddy/StudyBuddy";
import BuddyAvatar from "./buddy/BuddyAvatar";

/** Bottom-right dock on every page: the Study Buddy next to the Quick Recall button. */
export default function FloatingDock() {
  const [recallOpen, setRecallOpen] = useState(false);
  const [focus, setFocus] = useState<RecallSection | null>(null);

  const onOpenChange = useCallback((open: boolean) => {
    setRecallOpen(open);
    if (!open) setFocus(null);
  }, []);

  const openRecall = useCallback((section: RecallSection) => {
    setFocus(section);
    setRecallOpen(true);
  }, []);

  return (
    // The dock is the positioning box for the buddy's panel, so the panel lines up with the screen edge.
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
      <Suspense
        fallback={
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-200">
            <BuddyAvatar />
          </span>
        }
      >
        <StudyBuddy onOpenRecall={openRecall} />
      </Suspense>
      <QuickRecallDrawer open={recallOpen} onOpenChange={onOpenChange} focusSection={focus} />
    </div>
  );
}
