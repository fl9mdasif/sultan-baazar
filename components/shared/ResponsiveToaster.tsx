"use client";

import { useSyncExternalStore } from "react";
import { Toaster } from "sonner";

const QUERY = "(max-width: 639px)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

// Toasts sit top-center on phones (above everything), bottom-right on larger screens.
export function ResponsiveToaster() {
  const isMobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  return (
    <Toaster
      position={isMobile ? "top-center" : "bottom-right"}
      richColors
      mobileOffset={{ top: 12, left: 12, right: 12 }}
      style={{ zIndex: 2147483647 }}
    />
  );
}
