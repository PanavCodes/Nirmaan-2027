"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { whenBooted } from "@/lib/boot";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const FONT_WAIT_MS = 500; // Tiro Devanagari isn't preloaded (T-03); don't wait longer

/**
 * Hero title intro (DESIGN §5.2), full tier only, ≤ 2.2s:
 *   0.0–0.8  निर्माण draws in as a blueprint outline (SVG <text> stroke-dashoffset)
 *   0.75–1.25 the Devanagari layer wipes away (clip-path) while
 *   0.8–1.64 NIRMAAN's letters rise out of a line mask (stagger 0.04)
 *   1.55–1.85 '27 types in, orange caret, caret out by 2.2
 * Two stacked layers + clip-path wipe — no glyph-to-glyph morph (scripts differ).
 * The server HTML is the final title; on the full tier a pre-paint CSS rule
 * hides it until this island takes over (`data-intro`), with a 3s failsafe (D-020).
 * Scroll-out (full tier): title → scale 0.92 / opacity 0.4, canvas parallax 0.5×.
 */
export function TitleMorph({
  id,
  word,
  year,
  deva,
  className,
}: {
  id: string;
  word: string;
  year: string;
  deva: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const h1 = ref.current;
      if (!h1 || !tier) return;
      const finish = () => h1.setAttribute("data-intro", "done");

      if (tier !== "full" || window.scrollY > window.innerHeight * 0.5) {
        finish();
        return;
      }

      const wordEl = h1.querySelector<HTMLElement>("[data-title-word]");
      const yearEl = h1.querySelector<HTMLElement>("[data-title-year]");
      const caret = h1.querySelector<HTMLElement>("[data-caret]");
      const svg = h1.querySelector<SVGSVGElement>("[data-title-deva]");
      const text = svg?.querySelector("text");
      if (!wordEl || !yearEl || !caret || !svg || !text) return finish();

      const dash = parseFloat(getComputedStyle(h1).fontSize) * 6; // > longest glyph contour
      const letters = SplitText.create(wordEl, { type: "lines,chars", mask: "lines", aria: "none" });
      const digits = SplitText.create(yearEl, { type: "chars", aria: "none" });

      gsap.set(letters.chars, { yPercent: 110 });
      gsap.set(digits.chars, { autoAlpha: 0 });
      gsap.set(svg, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(text, { attr: { "stroke-dasharray": dash, "stroke-dashoffset": dash } });
      h1.setAttribute("data-intro", "playing"); // CSS stops hiding; GSAP states now rule

      // Revert the splits once played: char wrappers add line-break points
      // (stranded apostrophe on mobile) and clutter the DOM text.
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          letters.revert();
          digits.revert();
          finish();
        },
      });
      tl.to(text, { attr: { "stroke-dashoffset": 0 }, duration: 0.8, ease: "nirmaan.inOut" }, 0)
        .to(svg, { clipPath: "inset(0% 0% 0% 100%)", duration: 0.5, ease: "nirmaan.inOut" }, 0.75)
        .to(letters.chars, { yPercent: 0, duration: 0.6, ease: "nirmaan.out", stagger: 0.04 }, 0.8)
        .set(caret, { autoAlpha: 1 }, 1.5)
        .to(digits.chars, { autoAlpha: 1, duration: 0.01, stagger: 0.1 }, 1.55)
        .to(caret, { autoAlpha: 0, duration: 0.15 }, 2.05)
        .set(svg, { autoAlpha: 0 });

      // Start once the Devanagari face is ready (or after 500ms, outline in
      // fallback) and the preloader, if playing, has begun revealing the hero.
      const family = getComputedStyle(text).fontFamily;
      Promise.all([
        Promise.race([
          document.fonts.load(`1em ${family}`, deva).catch(() => undefined),
          new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
        ]),
        whenBooted(),
      ]).finally(() => tl.play());

      // Scroll-out: scrubbed, full tier only.
      const hero = h1.closest("section");
      const canvas = hero?.querySelector("[data-hero-canvas]");
      if (hero) {
        gsap.to(h1, {
          scale: 0.92,
          opacity: 0.4,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
        if (canvas) {
          gsap.to(canvas, {
            yPercent: 50,
            ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          });
        }
      }

      return () => {
        tl.kill();
        letters.revert();
        digits.revert();
        ScrollTrigger.refresh();
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <h1 ref={ref} id={id} data-hero-title aria-label={`${word} ${year}`} className={className}>
      <span className="relative inline-block">
        <span data-title-word>{word}</span>
        {/* Decorative Devanagari outline layer, only ever visible during the intro. */}
        <svg
          aria-hidden="true"
          data-title-deva
          className="pointer-events-none invisible absolute inset-0 size-full overflow-visible"
        >
          <text
            x="50%"
            y="55%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-none stroke-blueprint font-deva text-[0.95em] font-normal"
            strokeWidth={1.5}
          >
            {deva}
          </text>
        </svg>
      </span>{" "}
      <span data-title-year className="relative whitespace-nowrap font-mono font-medium text-accent">
        {year}
        {/* Absolute so it never shifts the centred title. */}
        <span
          aria-hidden="true"
          data-caret
          className="invisible absolute bottom-[0.12em] left-full ml-[0.06em] h-[0.75em] w-[0.08em] bg-signal in-data-[intro=playing]:animate-caret"
        />
      </span>
    </h1>
  );
}
