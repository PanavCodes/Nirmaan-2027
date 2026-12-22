"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { detectDeviceTier, type DeviceTier } from "@/lib/device-tier";
import { stage } from "@/lib/stage-queue";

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

/**
 * Below-the-fold sections: holds the tier back (null = "not known yet", which
 * every island already treats as its server state) until this section's turn in
 * the stage queue. Not staged on reduced (nothing to set up) or when the
 * visitor lands part-way down the page.
 */
export function StagedTier({ children }: { children: ReactNode }) {
  const tier = useDeviceTier();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!tier || ready) return;
    const now = tier === "reduced" || window.location.hash !== "" || window.scrollY > 0;
    if (!now) return stage(() => setReady(true));
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, [tier, ready]);

  return <DeviceTierContext.Provider value={ready ? tier : null}>{children}</DeviceTierContext.Provider>;
}

export function useDeviceTier(): DeviceTier | null {
  return useContext(DeviceTierContext);
}
