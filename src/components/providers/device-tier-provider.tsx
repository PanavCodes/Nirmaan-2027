"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { detectDeviceTier, type DeviceTier } from "@/lib/device-tier";

/** null until mounted: SSR can't know the device, and islands must not guess. */
const DeviceTierContext = createContext<DeviceTier | null>(null);

export function DeviceTierProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<DeviceTier | null>(null);

  useEffect(() => {
    const apply = () => {
      const next = detectDeviceTier(process.env.NEXT_PUBLIC_FORCE_TIER);
      setTier(next);
      // Lets CSS gate effects too (e.g. html[data-tier="reduced"] .cursor { display:none }).
      document.documentElement.dataset.tier = next;
    };
    apply();
    // Users can flip reduced motion while the page is open.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return <DeviceTierContext.Provider value={tier}>{children}</DeviceTierContext.Provider>;
}

export function useDeviceTier(): DeviceTier | null {
  return useContext(DeviceTierContext);
}
