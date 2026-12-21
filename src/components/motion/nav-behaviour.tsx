"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const SOLID_AFTER = 80; // px (DESIGN §5.1)

/**
 * Nav scroll behaviour (DESIGN §5.1), mounted inside the <header>:
 * - `data-scrolled` after 80px → CSS swaps transparent → ink/80 + blur (static).
 * - Hides on scroll down, shows on scroll up (yPercent). Never while the mobile
 *   menu is open or focus is inside the nav; never on the reduced tier.
 * - Progress wire: 2px fill + orange packet at its head, tracking page progress
 *   directly (scroll-linked feedback, so it runs on every tier).
 */
export function NavBehaviour() {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const wire = ref.current;
      const header = wire?.closest("header");
      if (!wire || !header || !tier) return;
      const fill = wire.querySelector<HTMLElement>("[data-wire-fill]");
      const packet = wire.querySelector<HTMLElement>("[data-wire-packet]");
      const setFill = fill ? gsap.quickSetter(fill, "scaleX") : null;
      const setPacket = packet ? gsap.quickSetter(packet, "x", "px") : null;
      const canHide = tier !== "reduced";
      let hidden = false;

      const show = (visible: boolean) => {
        if (visible === !hidden) return;
        hidden = !visible;
        gsap.to(header, { yPercent: visible ? 0 : -100, duration: 0.35, ease: "nirmaan.out", overwrite: true });
      };

      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          setFill?.(self.progress);
          setPacket?.(self.progress * wire.clientWidth);
          header.toggleAttribute("data-scrolled", self.scroll() > SOLID_AFTER);
          if (!canHide) return;
          const locked =
            document.documentElement.hasAttribute("data-menu-open") || header.contains(document.activeElement);
          show(locked || self.direction < 0 || self.scroll() <= SOLID_AFTER);
        },
      });
      // Initial state for reloads mid-page.
      header.toggleAttribute("data-scrolled", window.scrollY > SOLID_AFTER);
      setFill?.(st.progress);
      setPacket?.(st.progress * wire.clientWidth);

      // Keyboard users tabbing into a hidden nav must see it.
      const onFocusIn = () => show(true);
      header.addEventListener("focusin", onFocusIn);
      return () => {
        header.removeEventListener("focusin", onFocusIn);
        header.removeAttribute("data-scrolled");
        gsap.set(header, { yPercent: 0 });
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <div ref={ref} aria-hidden="true" data-progress-wire className="absolute inset-x-0 bottom-0 h-0.5 no-js:hidden">
      <span data-wire-fill className="absolute inset-0 origin-left scale-x-0 bg-blueprint" />
      <span
        data-wire-packet
        className="absolute -left-1 -top-[3px] size-2 rounded-full bg-signal shadow-[0_0_0.75rem_0.125rem_var(--color-signal)]"
      />
    </div>
  );
}
