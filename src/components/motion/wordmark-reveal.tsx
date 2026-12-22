"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { ANY_VIEWPORT } from "@/lib/device-tier";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT } from "@/lib/motion";

/**
 * Footer wordmark (DESIGN §5.13): letters rise in one by one as the footer
 * enters. Decorative (aria-hidden). Full/lite only; split reverted after.
 */
export function WordmarkReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || (tier !== "full" && tier !== "lite") || alreadyInView(el)) return;
      const mm = gsap.matchMedia();
      mm.add(ANY_VIEWPORT, () => {
        const split = SplitText.create(el, { type: "chars,lines", mask: "lines", aria: "none" });
        gsap.from(split.chars, {
          yPercent: 100,
          duration: 0.9,
          ease: EASE_OUT,
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
          onComplete: () => split.revert(),
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <p ref={ref} aria-hidden="true" data-footer-wordmark className={className}>
      {text}
    </p>
  );
}
