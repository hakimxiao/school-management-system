"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useDashboardNavigation } from "@/components/DashboardNavigation";

type DashboardLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  isActive?: boolean;
};

export default function DashboardLink({
  href,
  children,
  className,
  isActive = false,
}: DashboardLinkProps) {
  const { isNavigating, navigate } = useDashboardNavigation();

  return (
    <Link
      href={href}
      prefetch={false}
      aria-disabled={isNavigating}
      aria-current={isActive ? "page" : undefined}
      tabIndex={isNavigating ? -1 : undefined}
      className={`${className ?? ""} ${isNavigating ? "pointer-events-none opacity-60" : ""}`}
      onNavigate={(event) => {
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </Link>
  );
}
