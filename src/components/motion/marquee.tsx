"use client";

import clsx from "clsx";
import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const MAX_SKEW = 6; // deg (DESIGN §5.3)
const MAX_BOOST = 4; // extra playback rate at high scroll velocity

/**
 * Infinite row (DESIGN §5.3). The loop itself is a CSS animation on a doubled
 * track (cheap, compositor-only). GSAP only modulates it: scroll velocity raises
 * the playback rate and skews the row, then both ease back. Reduced tier/media:
 * the CSS loop is off and the duplicate copy is hidden (see globals.css).
 */
export function Marquee({
  items,
  separator,
  reverse = false,
  className,
  ...data
}: {
  items: readonly string[];
  separator: string;
  reverse?: boolean;
  className?: string;
  /** Pass-through data attributes (e.g. data-ticker-row) for CSS hooks. */
  [data: `data-${string}`]: string | undefined;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      const track = root?.querySelector<HTMLElement>("[data-marquee-track]");
      if (!root || !track || tier !== "full") return;
      const loop = track.getAnimations()[0];
      if (!loop) return;

      const skew = gsap.quickTo(root, "skewX", { duration: 0.6, ease: "power3.out" });
      const rate = { value: 1 };
      const setRate = gsap.quickTo(rate, "value", {
        duration: 0.8,
        ease: "power3.out",
        onUpdate: () => loop.updatePlaybackRate(rate.value),
      });

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity(); // px/s, signed
          const n = gsap.utils.clamp(0, 1, Math.abs(v) / 3000);
          setRate(1 + n * MAX_BOOST);
          skew(gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, (v / 3000) * MAX_SKEW));
        },
      });
      const settle = () => {
        setRate(1);
        skew(0);
      };
      ScrollTrigger.addEventListener("scrollEnd", settle);
      return () => {
        st.kill();
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        loop.updatePlaybackRate(1);
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  const row = (copy: number) => (
    <span className="flex shrink-0 items-center gap-6 pr-6" data-marquee-copy={copy}>
      {items.map((item) => (
        <span key={item} className="flex items-center gap-6 whitespace-nowrap">
          {item}
          <span className="text-accent">{separator}</span>
        </span>
      ))}
    </span>
  );

  return (
    <div ref={ref} className={clsx("overflow-hidden", className)} data-marquee {...data}>
      <div
        data-marquee-track
        className={clsx("flex w-max animate-marquee hover:[animation-play-state:paused]", reverse && "[animation-direction:reverse]")}
      >
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
