"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { ANY_VIEWPORT } from "@/lib/device-tier";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { alreadyInView, EASE_OUT, ONCE_ON_ENTER } from "@/lib/motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";
const RESCRAMBLE_EVERY = 3; // s (DESIGN §5.5)

/** Random glyphs of a given length: the locked titles have lengths, never words. */
function noise(len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  return s;
}

/**
 * Locked problem-statement graph (DESIGN §5.5). Server markup = static cards
 * (reduced/no-JS). With JS the cards are wired in sequence (SVG behind them,
 * rebuilt on resize); hovering a card brightens its wire (CSS :has). Full/lite:
 * on entering view the wire draws to card 1, card 1 pops, wire to card 2…
 * 0.15s apart. Full only: titles re-scramble every 3s while on screen.
 */
export function ProblemsLocked({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      const svg = root?.querySelector<SVGSVGElement>("[data-ps-wires]");
      if (!root || !svg || !tier) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-locked-card]", root);
      const wires = gsap.utils.toArray<SVGPathElement>("[data-ps-wire]", svg);
      if (cards.length < 2 || wires.length !== cards.length) return;

      // Wire i runs into card i: from the left edge for the first, else from
      // the previous card's centre (cards are opaque and sit above the SVG).
      const layout = () => {
        const box = root.getBoundingClientRect();
        const c = cards.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
        });
        wires.forEach((wire, i) => {
          const b = c[i];
          const a = i === 0 ? { x: -24, y: b.y } : c[i - 1];
          const dx = (b.x - a.x) / 2;
          wire.setAttribute("d", `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`);
        });
      };
      layout();
      let timer = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(layout, 150);
      });
      ro.observe(root);
      const cleanup = () => {
        ro.disconnect();
        window.clearTimeout(timer);
      };
      if (tier === "reduced") return cleanup;

      const mm = gsap.matchMedia();
      mm.add(ANY_VIEWPORT, () => {
        gsap.set(wires, { drawSVG: "0%" });
        gsap.set(cards, { scale: 0.9, autoAlpha: 0 });
        const tl = gsap.timeline({ paused: true });
        cards.forEach((card, i) => {
          const at = i * 0.15;
          tl.to(wires[i], { drawSVG: "100%", duration: 0.25, ease: "none" }, at).to(
            card,
            // clearProps hands transform back to CSS so the hover lift works.
            { scale: 1, autoAlpha: 1, duration: 0.35, ease: EASE_OUT, clearProps: "transform" },
            at + 0.2,
          );
        });
        if (alreadyInView(root)) tl.play();
        else ScrollTrigger.create({ trigger: root, ...ONCE_ON_ENTER, onEnter: () => void tl.play() });

        if (tier !== "full") return;
        const texts = gsap.utils.toArray<HTMLElement>("[data-scramble]", root);
        const scramble = () =>
          texts.forEach((el, i) =>
            gsap.to(el, {
              scrambleText: { text: noise(el.textContent?.length ?? 8), chars: GLYPHS, speed: 0.5 },
              duration: 0.8,
              delay: i * 0.1,
            }),
          );
        let loop: gsap.core.Tween | null = null;
        const run = () => {
          scramble();
          loop = gsap.delayedCall(RESCRAMBLE_EVERY, run);
        };
        // Only while the graph is on screen.
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            loop?.kill();
            loop = null;
            if (self.isActive) loop = gsap.delayedCall(0.6, run);
          },
        });
        return () => loop?.kill();
      });
      return () => {
        mm.revert();
        cleanup();
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className="relative" data-ps-graph>
      {children}
    </div>
  );
}
