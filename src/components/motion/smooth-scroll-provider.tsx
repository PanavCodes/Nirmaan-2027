"use client";

import Lenis from "lenis";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Matches the fixed nav height + breathing room (DESIGN §3, `scroll-mt-20`). */
export const ANCHOR_OFFSET = -80;

const LenisContext = createContext<Lenis | null>(null);

/** The live Lenis instance, or null when native scroll is in use (lite/reduced/SSR). */
export function useLenis() {
  return useContext(LenisContext);
}

/**
 * Scroll to a same-page `#hash` the way the whole site does: Lenis when it's
 * running, native otherwise; pushes the hash; focuses tabIndex=-1 targets
 * (skip link) like a native jump. Returns false if the target doesn't exist.
 */
export function scrollToHash(hash: string, lenis: Lenis | null): boolean {
  const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return false;
  const focus = () => {
    if (target instanceof HTMLElement && target.tabIndex === -1) target.focus({ preventScroll: true });
  };
  if (lenis) {
    lenis.scrollTo(target, { offset: target === 0 ? 0 : ANCHOR_OFFSET, onComplete: focus });
  } else if (target === 0) {
    window.scrollTo(0, 0);
  } else {
    target.scrollIntoView();
    focus();
  }
  if (location.hash !== hash) history.pushState(null, "", hash);
  return true;
}

/** Same-page `#hash` link from a click, ignoring modified clicks and new-tab links. */
function hashLinkFrom(event: MouseEvent): { el: HTMLAnchorElement; hash: string } | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const el = (event.target as Element | null)?.closest?.("a[href^='#']");
  if (!(el instanceof HTMLAnchorElement) || el.target === "_blank") return null;
  const hash = el.getAttribute("href") ?? "";
  return hash.length > 1 ? { el, hash } : null;
}

/**
 * Lenis smooth scroll (DESIGN §3, D-005), only on the full tier. Lite and
 * reduced keep native scroll untouched. Lenis is ticked by gsap.ticker so
 * ScrollTrigger and Lenis share one rAF and never drift a frame apart.
 *
 * useGSAP without a scope: this provider creates no tweens or selectors, only
 * ticker/listener wiring, which the returned cleanup removes.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const tier = useDeviceTier();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useGSAP(
    () => {
      if (tier !== "full") return;

      const instance = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, autoRaf: false });
      const tick = (time: number) => instance.raf(time * 1000);
      const offScroll = instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Own the anchor clicks: Lenis's `anchors` option doesn't preventDefault,
      // so the native jump would fight the smooth scroll, and the URL hash
      // wouldn't update (deep links + back button rely on it).
      const onClick = (event: MouseEvent) => {
        const link = hashLinkFrom(event);
        if (link && scrollToHash(link.hash, instance)) event.preventDefault();
      };
      document.addEventListener("click", onClick);

      setLenis(instance);
      return () => {
        document.removeEventListener("click", onClick);
        gsap.ticker.remove(tick);
        offScroll();
        instance.destroy();
        setLenis(null);
      };
    },
    { dependencies: [tier] },
  );

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
