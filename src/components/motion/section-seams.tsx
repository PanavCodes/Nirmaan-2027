"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const SURFACE = /\bsurface-(ink-2|ink|paper)\b/;
const RANGE = 0.2; // of the viewport (DESIGN §4.7)

/**
 * Ink ↔ paper section transitions (DESIGN §4.7), full tier only: the incoming
 * section's top edge "unrolls" — a band in the previous section's colour
 * covering its top padding is clipped away bottom-up (clip-path inset) while a
 * blueprint line rides the edge, scrubbed over 20% of the viewport. The bands
 * are decorative, sit inside the padding (never over content) and are created
 * here, so no-JS / lite / reduced render plain hard edges.
 */
export function SectionSeams() {
  const ref = useRef<HTMLSpanElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      if (tier !== "full") return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section")).filter((s) =>
        SURFACE.test(s.className),
      );
      const dark = (s: HTMLElement) => s.className.match(SURFACE)?.[1] !== "paper";
      const added: HTMLElement[] = [];

      sections.forEach((section, i) => {
        const prev = sections[i - 1];
        // A static section would anchor the band to <main> (over the hero).
        if (!prev || dark(prev) === dark(section) || getComputedStyle(section).position === "static") return;
        const pad = parseFloat(getComputedStyle(section).paddingTop);
        const height = Math.min(pad * 0.9, window.innerHeight * RANGE);
        if (height < 24) return;

        const band = document.createElement("span");
        band.setAttribute("aria-hidden", "true");
        band.dataset.seam = "";
        band.className = "pointer-events-none absolute inset-x-0 top-0 block";
        band.style.height = `${height}px`;
        band.style.backgroundColor = getComputedStyle(prev).backgroundColor;
        const line = document.createElement("span");
        line.className = "absolute inset-x-0 top-0 block h-px bg-blueprint";
        band.append(line);
        section.prepend(band);
        added.push(band);

        const tl = gsap.timeline({
          scrollTrigger: { trigger: section, start: "top bottom", end: `top ${100 - RANGE * 100}%`, scrub: true },
        });
        // Explicit durations: the timeline is 0–1 = the whole scrub range.
        tl.fromTo(band, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "none" }, 0)
          .fromTo(line, { y: height }, { y: 0, duration: 1, ease: "none" }, 0)
          .to(line, { autoAlpha: 0, duration: 0.15, ease: "none" }, 0.85);
      });
      if (added.length) ScrollTrigger.refresh();
      return () => added.forEach((b) => b.remove());
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return <span ref={ref} hidden />;
}
