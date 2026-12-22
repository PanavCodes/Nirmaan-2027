"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { ANY_VIEWPORT } from "@/lib/device-tier";
import { gsap, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT, ONCE_ON_ENTER } from "@/lib/motion";

/**
 * Staggers a list's direct children in on first view (chips, tiles). Renders
 * the list element itself so markup stays semantic. Full/lite only; reduced,
 * no-JS and already-visible lists render as they are.
 */
export function StaggerIn({
  as: Tag = "ul",
  className,
  each = 0.04,
  children,
  ...data
}: {
  as?: "ul" | "ol" | "div";
  className?: string;
  each?: number;
  children: ReactNode;
} & { [key: `data-${string}`]: string | undefined }) {
  const ref = useRef<HTMLUListElement & HTMLOListElement & HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || (tier !== "full" && tier !== "lite") || alreadyInView(el)) return;
      const mm = gsap.matchMedia();
      mm.add(ANY_VIEWPORT, () => {
        gsap.from(el.children, {
          y: 12,
          autoAlpha: 0,
          duration: 0.4,
          ease: EASE_OUT,
          stagger: each,
          scrollTrigger: { trigger: el, ...ONCE_ON_ENTER },
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier, each], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} className={className} {...data}>
      {children}
    </Tag>
  );
}
