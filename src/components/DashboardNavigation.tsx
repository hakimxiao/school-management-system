"use client";

import {
  createContext,
  useCallback,
  useContext,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

type DashboardNavigationContextValue = {
  isNavigating: boolean;
  navigate: (href: string) => void;
};

const DashboardNavigationContext =
  createContext<DashboardNavigationContextValue | null>(null);

/**
 * Provides transition state for right-panel navigation controls (such as search
 * and pagination) without adding artificial timers or blocking the sidebar/navbar.
 */
export function DashboardNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    (href: string) => {
      const destination = new URL(href, window.location.href);
      const currentUrl =
        window.location.pathname + window.location.search + window.location.hash;
      const destinationUrl =
        destination.pathname + destination.search + destination.hash;

      if (destinationUrl === currentUrl) return;

      startTransition(() => {
        router.push(destinationUrl);
      });
    },
    [router],
  );

  return (
    <DashboardNavigationContext.Provider
      value={{ isNavigating: isPending, navigate }}
    >
      {children}
    </DashboardNavigationContext.Provider>
  );
}

export function useDashboardNavigation() {
  const context = useContext(DashboardNavigationContext);

  if (!context) {
    throw new Error(
      "useDashboardNavigation harus dipakai di dalam DashboardNavigationProvider.",
    );
  }

  return context;
}
