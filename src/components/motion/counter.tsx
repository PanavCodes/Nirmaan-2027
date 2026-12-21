"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT, ONCE_ON_ENTER } from "@/lib/motion";
import { formatINR, formatNumberIN } from "@/lib/time";

const formatters = { inr: formatINR, number: formatNumberIN } as const;

/**
 * Counts 0 → value when scrolled into view (DESIGN §5.7). The server renders
 * the final value; screen readers get only that (the ticking copy is aria-hidden).
 * `tabular-nums` keeps digits from jittering while they change.
 */
export function Counter({
  value,
  format = "number",
  duration = 1.2,
  className,
}: {
  value: number;
  format?: keyof typeof formatters;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const tier = useDeviceTier();
  const fmt = formatters[format];
  const final = fmt(value);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || (tier !== "full" && tier !== "lite") || alreadyInView(el)) return;
      const state = { n: 0 };
      el.textContent = fmt(0);
      gsap.to(state, {
        n: value,
        duration,
        ease: EASE_OUT,
        scrollTrigger: { trigger: el, ...ONCE_ON_ENTER },
        onUpdate: () => {
          el.textContent = fmt(Math.round(state.n));
        },
        // Snap to the exact server string so nothing is off by rounding.
        onComplete: () => {
          el.textContent = final;
        },
      });
      return () => {
        el.textContent = final;
      };
    },
    { scope: ref, dependencies: [tier, value] },
  );

  return (
    <span className={className}>
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums" data-counter>
        {final}
      </span>
    </span>
  );
}
