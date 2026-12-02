"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useDashboardNavigation } from "@/components/DashboardNavigation";
import ListSkeleton from "@/components/ListSkeleton";

export default function DashboardPageContent({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { isNavigating } = useDashboardNavigation();

  const showListSkeleton = isNavigating && pathname.startsWith("/list/");

  return (
    <div
      className={`relative min-h-0 flex-1 transition-opacity duration-200 ${isNavigating ? "opacity-70" : "opacity-100"}`}
      aria-busy={isNavigating}
      inert={isNavigating || undefined}
    >
      {showListSkeleton ? <ListSkeleton /> : children}
    </div>
  );
}
