"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { hasFinePointer } from "@/lib/motion";

const MAX_PULL = 10; // px (DESIGN §4.5)
const RADIUS = 80; // px around the element's box
const LABEL_FACTOR = 1.5; // inner label moves further, for depth

/**
 * Magnetic pull toward the pointer (DESIGN §4.5): full tier, fine pointer only.
 * Moves only transforms via quickTo. An inner `[data-magnetic-label]` (ButtonLink
 * renders one) moves 1.5× for depth.
 */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || tier !== "full" || !hasFinePointer()) return;
      const label = el.querySelector<HTMLElement>("[data-magnetic-label]");

      const opts = { duration: 0.4, ease: "power3.out" };
      const x = gsap.quickTo(el, "x", opts);
      const y = gsap.quickTo(el, "y", opts);
      const lx = label ? gsap.quickTo(label, "x", opts) : null;
      const ly = label ? gsap.quickTo(label, "y", opts) : null;

      const move = (tx: number, ty: number) => {
        x(tx);
        y(ty);
        lx?.(tx * (LABEL_FACTOR - 1));
        ly?.(ty * (LABEL_FACTOR - 1));
      };

      let active = false;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const near =
          e.clientX > r.left - RADIUS &&
          e.clientX < r.right + RADIUS &&
          e.clientY > r.top - RADIUS &&
          e.clientY < r.bottom + RADIUS;
        if (!near) {
          if (active) move(0, 0);
          active = false;
          return;
        }
        active = true;
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + RADIUS);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + RADIUS);
        move(gsap.utils.clamp(-1, 1, dx) * MAX_PULL, gsap.utils.clamp(-1, 1, dy) * MAX_PULL);
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <span ref={ref} className={className ?? "inline-flex"} data-magnetic>
      {children}
    </span>
  );
}
