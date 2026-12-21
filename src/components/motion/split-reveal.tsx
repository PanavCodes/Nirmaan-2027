"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT, ENTRANCE_DURATION, LINE_STAGGER, ONCE_ON_ENTER } from "@/lib/motion";

type Tag = "h1" | "h2" | "h3" | "p";

/**
 * Line-masked text reveal (DESIGN §3.4). Server-rendered text is the final
 * state, so no-JS and reduced motion just show it. Full tier: lines rise out
 * of a mask, 0.07s apart. Lite: one cheap fade-up, no split.
 * SplitText `aria: "auto"` keeps the heading's accessible name intact.
 */
export function SplitReveal({
  as: Tag = "h2",
  id,
  className,
  children,
}: {
  as?: Tag;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || (tier !== "full" && tier !== "lite") || alreadyInView(el)) return;

      if (tier === "lite") {
        gsap.from(el, {
          autoAlpha: 0,
          y: 24,
          duration: 0.6,
          ease: EASE_OUT,
          scrollTrigger: { trigger: el, ...ONCE_ON_ENTER },
        });
        return;
      }

      // autoSplit re-splits after font load / resize; returning the tween from
      // onSplit lets SplitText carry its progress across re-splits.
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        aria: "auto",
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: ENTRANCE_DURATION,
            ease: EASE_OUT,
            stagger: LINE_STAGGER,
            scrollTrigger: { trigger: el, ...ONCE_ON_ENTER },
          }),
      });
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
