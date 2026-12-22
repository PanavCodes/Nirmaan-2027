"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { ANY_VIEWPORT } from "@/lib/device-tier";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { alreadyInView, centredPinStart, EASE_OUT } from "@/lib/motion";

const HORIZONTAL = "(min-width: 1024px)";

/**
 * The pipeline run (DESIGN §5.6). Server markup = reduced state (every stage
 * expanded, wire complete). Full/lite collapse each card to its header and
 * expand it when the run reaches it:
 * - full + ≥1024px (horizontal track, laid out by CSS pre-paint): section
 *   pinned ~250vh, the track scrolls sideways, the packet rides the wire and
 *   each card expands as the packet reaches its dot. Scrubbed, reversible.
 * - otherwise (vertical): the wire draws with scroll, cards expand on enter.
 * "Expand" never tweens height: the card is clipped (clip-path inset) to its
 * header and unclipped, and its details fade up — layout never changes.
 */
export function PipelineRun({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      const section = root?.closest("section");
      const track = root?.querySelector<HTMLElement>("[data-pipeline]");
      const fill = root?.querySelector<HTMLElement>("[data-pipeline-fill]");
      const packet = root?.querySelector<HTMLElement>("[data-pipeline-packet]");
      if (!root || !section || !track || !fill || !packet || (tier !== "full" && tier !== "lite")) return;
      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]", root);
      const cards = stages.map((s) => s.querySelector<HTMLElement>("[data-stage-card]"));
      const details = stages.map((s) => s.querySelector<HTMLElement>("[data-stage-details]"));
      if (cards.some((c) => !c) || details.some((d) => !d)) return;

      // Clip a card down to its header (everything above the details block).
      const collapsedClip = (i: number) => {
        const card = cards[i] as HTMLElement;
        const radius = getComputedStyle(card).borderTopLeftRadius;
        const hidden = card.offsetHeight - (details[i] as HTMLElement).offsetTop + 2;
        return `inset(0px 0px ${hidden}px 0px round ${radius})`;
      };
      const openClip = (i: number) => `inset(0px 0px 0px 0px round ${getComputedStyle(cards[i] as HTMLElement).borderTopLeftRadius})`;
      const collapse = (i: number) => {
        gsap.set(cards[i], { clipPath: collapsedClip(i) });
        gsap.set(details[i], { autoAlpha: 0, y: 12 });
      };
      const expand = (tl: gsap.core.Timeline, i: number, at: number | string, duration: number) =>
        tl
          .fromTo(
            cards[i],
            { clipPath: () => collapsedClip(i) },
            { clipPath: () => openClip(i), duration, ease: EASE_OUT, immediateRender: false },
            at,
          )
          .fromTo(
            details[i],
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration, ease: EASE_OUT, immediateRender: false },
            "<0.1",
          );

      const mm = gsap.matchMedia();
      mm.add({ horizontal: HORIZONTAL, motion: ANY_VIEWPORT }, (ctx) => {
        const { horizontal, motion } = ctx.conditions ?? {};
        if (!motion) return;
        stages.forEach((_, i) => collapse(i));

        if (horizontal && tier === "full") {
          // Dot centres along the track, in the track's own coordinates.
          const dotX = (i: number) => {
            const dot = stages[i].querySelector<HTMLElement>("[data-stage-dot]");
            return stages[i].offsetLeft + (dot ? dot.offsetLeft + dot.offsetWidth / 2 : 0);
          };
          const first = () => dotX(0);
          const last = () => dotX(stages.length - 1);
          // Slide until the last card's right edge meets the content column's.
          // Rects minus the track's current x, so a half-scrubbed refresh measures right.
          const column = root.parentElement as HTMLElement; // the Container
          const distance = () => {
            const left = track.getBoundingClientRect().left - (gsap.getProperty(track, "x") as number);
            const c = column.getBoundingClientRect();
            const contentRight = c.right - parseFloat(getComputedStyle(column).paddingRight);
            return Math.max(0, left + track.scrollWidth - contentRight);
          };

          gsap.set(packet, { autoAlpha: 1 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              pin: true,
              anticipatePin: 1,
              scrub: 0.6,
              start: centredPinStart(section, track),
              end: "+=250%",
              invalidateOnRefresh: true,
            },
          });
          tl.fromTo(track, { x: 0 }, { x: () => -distance(), duration: 1 }, 0)
            .fromTo(packet, { x: first }, { x: last, duration: 1 }, 0)
            .fromTo(
              fill,
              { scaleX: () => first() / track.scrollWidth },
              { scaleX: () => last() / track.scrollWidth, duration: 1 },
              0,
            );
          stages.forEach((_, i) => {
            const at = (dotX(i) - first()) / (last() - first() || 1);
            expand(tl, i, Math.max(0, at - 0.02), 0.08);
          });
          tl.to({}, { duration: 0.08 }); // hold the finished run before unpinning
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          return;
        }

        // Vertical: wire draws with scroll, cards open as they arrive.
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: track, start: "top 75%", end: "bottom 75%", scrub: true },
          },
        );
        stages.forEach((stage, i) => {
          const open = () => expand(gsap.timeline(), i, 0, 0.5);
          if (alreadyInView(stage)) open();
          else ScrollTrigger.create({ trigger: stage, start: "top 75%", once: true, onEnter: open });
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <div
      ref={ref}
      data-pipeline-run
      // Left-only clip on the desktop track: cards scrolled left vanish at the
      // content column instead of sliding under the page wire in the gutter.
      className="tier-full:lg:[clip-path:inset(-100vh_-100vw_-100vh_0)]"
    >
      {children}
    </div>
  );
}
