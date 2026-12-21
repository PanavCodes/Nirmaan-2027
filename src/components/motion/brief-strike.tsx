"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT } from "@/lib/motion";

const PINNED = "(min-width: 1024px)";

/** Vertical centre in the card's coordinates — layout only, so transforms
 * from a half-played timeline never skew it on refresh. */
const mid = (el: HTMLElement) => el.offsetTop + el.offsetHeight / 2;

/**
 * The Brief's strike-list (DESIGN §5.4). The server renders the end state —
 * every step struck, counter at 0, the single workflow node shown — which is
 * what reduced motion and no-JS keep. Full/lite reset to the start and play:
 * - full + ≥1024px: section pinned for 150vh, each step strikes (DrawSVG) and
 *   fades to 30% as you scroll, counter ticks N → 0, then the list collapses
 *   into the node and the intro paragraph fades in. Scrubbed, so reversible.
 * - otherwise: no pin; each step strikes as it enters view, the collapse
 *   plays once after the last one.
 * Collapsed steps go to opacity 0 (not visibility hidden) so the list stays
 * in the accessibility tree.
 */
export function BriefStrike({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      const section = root?.closest("section");
      if (!root || !section || (tier !== "full" && tier !== "lite")) return;
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]", root);
      const strikes = gsap.utils.toArray<SVGPathElement>("[data-strike]", root);
      const checks = gsap.utils.toArray<HTMLElement>("[data-check]", root);
      const count = root.querySelector<HTMLElement>("[data-steps-count]");
      const list = root.querySelector<HTMLElement>("[data-steps]");
      const node = root.querySelector<HTMLElement>("[data-brief-node]");
      const copy = root.querySelector<HTMLElement>("[data-brief-copy]");
      if (!steps.length || !count || !list || !node || !copy) return;
      const total = steps.length;
      const finalCount = count.textContent;
      const counter = { n: total };
      const showCount = () => {
        count.textContent = String(Math.ceil(counter.n - 1e-6));
      };

      // Collapse target: the middle of the list + node block, so the node
      // ends up centred in the card instead of under an empty list.
      const middle = () =>
        (list.offsetTop + node.offsetTop + node.offsetHeight) / 2;
      const toMiddle = (el: HTMLElement) => middle() - mid(el);
      const collapse = (tl: gsap.core.Timeline, at: number | string) =>
        tl
          .to(
            steps,
            {
              y: (_i: number, el: HTMLElement) => toMiddle(el),
              scale: 0.4,
              opacity: 0,
              duration: 0.8,
              stagger: { each: 0.03, from: "edges" },
              ease: "power2.in",
            },
            at,
          )
          .fromTo(
            node,
            { y: () => toMiddle(node), scale: 0.8, autoAlpha: 0 },
            {
              y: () => toMiddle(node),
              scale: 1,
              autoAlpha: 1,
              duration: 0.6,
              ease: EASE_OUT,
            },
            ">-0.2",
          );

      const reset = () => {
        gsap.set(strikes, { drawSVG: "0%" });
        gsap.set(checks, { scale: 0 });
        gsap.set(node, { autoAlpha: 0 });
        counter.n = total;
        showCount();
      };

      const strike = (tl: gsap.core.Timeline, i: number, at: number | string) =>
        tl
          .to(
            strikes[i],
            { drawSVG: "100%", duration: 0.5, ease: "power1.inOut" },
            at,
          )
          .to(checks[i], { scale: 1, duration: 0.2, ease: EASE_OUT }, "<0.35")
          .to(steps[i], { opacity: 0.3, duration: 0.3 }, "<");

      const mm = gsap.matchMedia();

      // Conditions form: re-runs (reverting the other variant) whenever the
      // viewport crosses 1024px.
      mm.add(
        { pinned: PINNED, motion: "(prefers-reduced-motion: no-preference)" },
        (ctx) => {
          const { pinned, motion } = ctx.conditions ?? {};
          if (!motion) return;
          reset();
          if (pinned && tier === "full") {
            gsap.set(copy, { autoAlpha: 0, y: 16 });
            const card =
              root.querySelector<HTMLElement>("[data-brief-card]") ?? list;
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                pin: true,
                anticipatePin: 1,
                scrub: 0.6,
                // Centre the card, but never let the section's bottom edge rise
                // above the viewport's (the pin spacer behind it is bare page).
                start: () => {
                  const top =
                    section.getBoundingClientRect().top + window.scrollY;
                  const c = card.getBoundingClientRect();
                  const toCard =
                    c.top +
                    c.height / 2 +
                    window.scrollY -
                    top -
                    window.innerHeight / 2;
                  return (
                    top +
                    Math.max(
                      0,
                      Math.min(
                        toCard,
                        section.offsetHeight - window.innerHeight,
                      ),
                    )
                  );
                },
                end: "+=150%",
                invalidateOnRefresh: true,
              },
            });
            steps.forEach((_, i) => strike(tl, i, i * 0.5));
            tl.to(
              counter,
              {
                n: 0,
                duration: total * 0.5,
                ease: "none",
                onUpdate: showCount,
              },
              0,
            );
            collapse(tl, total * 0.5 + 0.2);
            tl.to(
              copy,
              { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE_OUT },
              ">-0.1",
            );
            tl.to({}, { duration: 0.4 }); // short hold on the end state before unpinning
            // Triggers created before this pin (nav, labels) must refresh after it.
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
            return;
          }

          let done = 0;
          const finish = gsap.timeline({ paused: true });
          collapse(finish, 0);
          steps.forEach((step, i) => {
            const run = () => {
              done += 1;
              const tl = gsap.timeline();
              strike(tl, i, 0);
              gsap.to(counter, {
                n: total - done,
                duration: 0.5,
                ease: "none",
                overwrite: true,
                onUpdate: showCount,
              });
              if (done === total)
                tl.call(() => void finish.play(), undefined, "+=0.4");
            };
            if (alreadyInView(step)) run();
            else
              ScrollTrigger.create({
                trigger: step,
                start: "top 80%",
                once: true,
                onEnter: run,
              });
          });
        },
      );

      return () => {
        mm.revert();
        count.textContent = finalCount;
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <div ref={ref} data-brief-strike>
      {children}
    </div>
  );
}
