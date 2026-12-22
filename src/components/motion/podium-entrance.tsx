"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { ANY_VIEWPORT } from "@/lib/device-tier";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT, ONCE_ON_ENTER } from "@/lib/motion";

/**
 * Podium entrance (DESIGN §5.7): cards rise from below in order 3rd → 2nd →
 * 1st; 1st lands with a small spark burst (6 particles, transforms only).
 * Full/lite only, once; reduced/no-JS show the podium as rendered.
 */
export function PodiumEntrance({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || (tier !== "full" && tier !== "lite") || alreadyInView(root)) return;
      const byPlace = (n: number) => root.querySelector<HTMLElement>(`[data-podium="${n}"]`);
      const cards = [byPlace(3), byPlace(2), byPlace(1)].filter((c): c is HTMLElement => c !== null);
      const sparks = gsap.utils.toArray<HTMLElement>("[data-spark]", root);

      const mm = gsap.matchMedia();
      mm.add(ANY_VIEWPORT, () => {
        // `from` keeps whatever transform the card already has (tilt state).
        const tl = gsap.timeline({ paused: true });
        const rise = 0.7;
        const stagger = 0.15;
        tl.from(cards, { y: 80, autoAlpha: 0, duration: rise, ease: EASE_OUT, stagger });
        // 1st (last in the stagger) has visually landed ~65% into its ease-out rise.
        const land = stagger * (cards.length - 1) + rise * 0.65;
        sparks.forEach((spark, i) => {
          const angle = (i / sparks.length) * Math.PI * 2 - Math.PI / 2;
          const dist = 38 + (i % 2) * 18;
          tl.fromTo(
            spark,
            { x: 0, y: 0, scale: 1, autoAlpha: 1 },
            { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, scale: 0.3, autoAlpha: 0, duration: 0.6, ease: "power2.out" },
            land,
          );
        });
        ScrollTrigger.create({ trigger: root, ...ONCE_ON_ENTER, onEnter: () => void tl.play() });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  // data-podium-root: the podium Counters start with this entrance (same trigger).
  return (
    <div ref={ref} data-podium-root>
      {children}
    </div>
  );
}
