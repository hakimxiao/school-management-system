"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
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

export function DashboardNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isNavigating, setIsNavigating] = useState(false);
  const navigationLock = useRef(false);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finishNavigation = useCallback(() => {
    navigationLock.current = false;
    setIsNavigating(false);

    if (safetyTimer.current) {
      clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (navigationLock.current) return;

      const destination = new URL(href, window.location.href);
      const currentUrl =
        window.location.pathname + window.location.search + window.location.hash;
      const destinationUrl =
        destination.pathname + destination.search + destination.hash;

      if (destinationUrl === currentUrl) return;

      navigationLock.current = true;
      setIsNavigating(true);

      startTransition(() => {
        router.push(destinationUrl);
      });

      // Release the lock if a navigation is interrupted by an unexpected error.
      safetyTimer.current = setTimeout(finishNavigation, 45_000);
    },
    [finishNavigation, router],
  );

  useEffect(() => {
    if (!isNavigating || isPending) return;

    // Keep the feedback visible briefly so a fast transition does not flicker.
    const timer = setTimeout(finishNavigation, 250);
    return () => clearTimeout(timer);
  }, [finishNavigation, isNavigating, isPending]);

  useEffect(
    () => () => {
      if (safetyTimer.current) clearTimeout(safetyTimer.current);
    },
    [],
  );

  return (
    <DashboardNavigationContext.Provider value={{ isNavigating, navigate }}>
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
