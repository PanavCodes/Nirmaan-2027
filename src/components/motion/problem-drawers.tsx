"use client";

import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { useLenis } from "@/components/motion/smooth-scroll-provider";
import { openBot } from "@/lib/bot-events";
import { gsap, useGSAP } from "@/lib/gsap";
import { EASE_OUT } from "@/lib/motion";

const SHEET = "(max-width: 767px)";

/**
 * Problem-statement drawers (DESIGN §5.5). Each statement's full text lives in
 * its own native <dialog> (server-rendered), so focus containment, Esc and
 * focus return come from the browser. This island only wires the triggers and
 * animates: right-side drawer on desktop, bottom sheet on mobile, a ≤150ms
 * fade on reduced. Page scroll is locked while one is open.
 */
export function ProblemDrawers({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const lenis = useLenis();

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const reduced = tier === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const from = () =>
        reduced ? { autoAlpha: 0 } : window.matchMedia(SHEET).matches ? { yPercent: 100 } : { xPercent: 100 };
      const duration = reduced ? 0.15 : 0.45;

      const lock = (on: boolean) => {
        document.documentElement.style.overflow = on ? "hidden" : "";
        if (on) lenis?.stop();
        else lenis?.start();
      };

      const open = contextSafe((dialog: HTMLDialogElement) => {
        dialog.showModal();
        lock(true);
        gsap.fromTo(dialog, from(), { xPercent: 0, yPercent: 0, autoAlpha: 1, duration, ease: EASE_OUT });
      });
      const close = contextSafe((dialog: HTMLDialogElement, then?: () => void) => {
        gsap.to(dialog, {
          ...from(),
          duration: reduced ? 0.15 : 0.3,
          ease: "power2.in",
          onComplete: () => {
            dialog.close();
            gsap.set(dialog, { clearProps: "all" });
            then?.();
          },
        });
      });

      const onClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const trigger = target.closest<HTMLElement>("[data-ps-open]");
        if (trigger) {
          const dialog = document.getElementById(trigger.dataset.psOpen ?? "");
          if (dialog instanceof HTMLDialogElement) open(dialog);
          return;
        }
        const dialog = target.closest("dialog");
        if (!dialog) return;
        // A click on the dialog box itself (not its panel) is the backdrop.
        if (target === dialog || target.closest("[data-ps-close]")) return close(dialog);
        const ask = target.closest<HTMLElement>("[data-ask-bot]");
        // Chat after the drawer: a modal dialog makes everything else inert, and
        // closing it moves focus back to the card.
        if (ask) close(dialog, () => openBot({ prefill: ask.dataset.askBot }));
      };
      // Esc: animate out instead of the browser's instant close.
      const onCancel = (e: Event) => {
        e.preventDefault();
        close(e.target as HTMLDialogElement);
      };
      const onClose = () => lock(false);

      const dialogs = [...root.querySelectorAll("dialog")];
      root.addEventListener("click", onClick);
      dialogs.forEach((d) => {
        d.addEventListener("cancel", onCancel);
        d.addEventListener("close", onClose);
      });
      return () => {
        root.removeEventListener("click", onClick);
        dialogs.forEach((d) => {
          d.removeEventListener("cancel", onCancel);
          d.removeEventListener("close", onClose);
          if (d.open) d.close();
        });
        lock(false);
      };
    },
    { scope: ref, dependencies: [tier, lenis], revertOnUpdate: true },
  );

  return <div ref={ref}>{children}</div>;
}
