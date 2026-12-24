"use client";

import type { ReactNode } from "react";
import { useDashboardNavigation } from "@/components/DashboardNavigation";

/**
 * Scopes transition pending state strictly to the main right-side page content,
 * leaving the sidebar and top navbar unaffected.
 */
export default function DashboardPageContent({
  children,
}: {
  children: ReactNode;
}) {
  const { isNavigating } = useDashboardNavigation();

  return (
    <main
      className={`relative min-h-0 flex-1 transition-opacity duration-200 ${
        isNavigating ? "pointer-events-none opacity-65" : "opacity-100"
      }`}
      aria-busy={isNavigating}
    >
      {isNavigating && (
        <div
          aria-hidden="true"
          className="sticky top-0 z-20 h-0.5 w-full overflow-hidden bg-indigo-100/70"
        >
          <div className="nav-progress-bar h-full w-1/3 rounded-full bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400" />
        </div>
      )}
      {children}
    </main>
  );
}
