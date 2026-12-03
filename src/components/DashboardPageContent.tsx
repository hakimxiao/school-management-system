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
    <div
      className={`relative min-h-0 flex-1 ${isNavigating ? "pointer-events-none opacity-60" : ""}`}
      aria-busy={isNavigating}
    >
      {children}
    </div>
  );
}
