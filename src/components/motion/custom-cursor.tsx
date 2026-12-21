"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { hasFinePointer } from "@/lib/motion";

const TARGETS = 'a[href], button, summary, label[for], select, [role="button"], [role="radio"], [role="tab"]';
const HERO_TEXT = "a, button, h1, p, li, [data-countdown]"; // same as the canvas's "not empty"
const PAD = 6; // px around a selected element
const LAG = 0.15; // s (DESIGN §4.4)

/**
 * Custom cursor (DESIGN §4.4), full tier + fine pointer only. A 10px ring lags
 * the pointer; over something interactive four corner brackets snap to its
 * bounds like a selected node (corners only translate: no width/height
 * tweens, no stretched borders); over the hero's empty canvas the ring turns
 * into a "+" (connect mode). The native cursor is never hidden — the ring is
 * an addition, so text inputs, focus and accessibility stay untouched.
 */
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || tier !== "full" || !hasFinePointer()) return;
      const ring = root.querySelector<HTMLElement>("[data-cursor-ring]");
      const plus = root.querySelector<HTMLElement>("[data-cursor-plus]");
      const corners = gsap.utils.toArray<HTMLElement>("[data-cursor-corner]", root);
      if (!ring || !plus || corners.length !== 4) return;

      const opts = { duration: LAG, ease: "power3.out" };
      const rx = gsap.quickTo(ring, "x", opts);
      const ry = gsap.quickTo(ring, "y", opts);
      const px = gsap.quickTo(plus, "x", opts);
      const py = gsap.quickTo(plus, "y", opts);
      const cx = corners.map((c) => gsap.quickTo(c, "x", { duration: 0.25, ease: "power3.out" }));
      const cy = corners.map((c) => gsap.quickTo(c, "y", { duration: 0.25, ease: "power3.out" }));

      let target: Element | null = null;
      let mode: "ring" | "plus" | "box" | null = null;
      let last = { x: 0, y: 0 };

      const setMode = (next: "ring" | "plus" | "box") => {
        if (next === mode) return;
        mode = next;
        gsap.to(ring, { autoAlpha: next === "ring" ? 1 : 0, scale: next === "box" ? 0.4 : 1, duration: 0.2 });
        gsap.to(plus, { autoAlpha: next === "plus" ? 1 : 0, duration: 0.2 });
        gsap.to(corners, { autoAlpha: next === "box" ? 1 : 0, duration: 0.2 });
      };

      const place = () => {
        if (target) {
          const r = target.getBoundingClientRect();
          const xs = [r.left - PAD, r.right + PAD, r.left - PAD, r.right + PAD];
          const ys = [r.top - PAD, r.top - PAD, r.bottom + PAD, r.bottom + PAD];
          corners.forEach((_, i) => {
            cx[i](xs[i]);
            cy[i](ys[i]);
          });
        } else {
          corners.forEach((_, i) => {
            cx[i](last.x);
            cy[i](last.y);
          });
        }
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        last = { x: e.clientX, y: e.clientY };
        gsap.set(root, { autoAlpha: 1 });
        rx(last.x);
        ry(last.y);
        px(last.x);
        py(last.y);
        const el = e.target instanceof Element ? e.target : null;
        // Text inputs keep only the native caret cursor.
        if (el?.closest("input, textarea, [contenteditable]")) {
          target = null;
          gsap.to(root, { autoAlpha: 0, duration: 0.15 });
          return;
        }
        target = el?.closest(TARGETS) ?? null;
        place();
        if (target) setMode("box");
        else if (el?.closest("#top") && !el.closest(HERO_TEXT)) setMode("plus");
        else setMode("ring");
      };
      const onScroll = () => target && place();
      const onLeave = () => gsap.to(root, { autoAlpha: 0, duration: 0.15 });

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", onScroll);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  const corner = "absolute left-0 top-0 size-2.5 border-blueprint opacity-0";
  return (
    <div ref={ref} aria-hidden="true" data-cursor className="pointer-events-none fixed inset-0 z-[90] invisible">
      <span
        data-cursor-ring
        className="absolute -left-[0.3125rem] -top-[0.3125rem] size-2.5 rounded-full border border-signal"
      />
      <span data-cursor-plus className="absolute -left-2 -top-2 size-4 opacity-0">
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-signal" />
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-signal" />
      </span>
      <span data-cursor-corner className={`${corner} rounded-tl-sm border-l-2 border-t-2`} />
      <span data-cursor-corner className={`${corner} -ml-2.5 rounded-tr-sm border-r-2 border-t-2`} />
      <span data-cursor-corner className={`${corner} -mt-2.5 rounded-bl-sm border-b-2 border-l-2`} />
      <span data-cursor-corner className={`${corner} -ml-2.5 -mt-2.5 rounded-br-sm border-b-2 border-r-2`} />
    </div>
  );
}
