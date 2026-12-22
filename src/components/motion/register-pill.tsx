"use client";

import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNowSeconds } from "@/lib/use-now";

/**
 * Sticky mobile register pill (DESIGN §5.15): below md, between the end of the
 * hero and the final CTA, `Register ▶` at the bottom, without a countdown
 * (D-032). Hidden pill is visibility:hidden (not focusable). Gone once registration closes.
 * Hidden while the chat is open via html[data-chat-open] (globals.css).
 */
export function RegisterPill({
  href,
  target,
  registerLabel,
  newTab,
}: {
  href: string;
  target: string;
  registerLabel: string;
  newTab: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const tier = useDeviceTier();
  const now = useNowSeconds();

  useGSAP(
    () => {
      const pill = ref.current;
      if (!pill || !tier) return;
      const hero = document.getElementById("top");
      const cta = document.getElementById("register");
      if (!hero || !cta) return;
      const mm = gsap.matchMedia();
      mm.add("(max-width: 767px)", () => {
        const reduced = tier === "reduced";
        const show = (on: boolean) =>
          gsap.to(pill, {
            autoAlpha: on ? 1 : 0,
            yPercent: reduced ? 0 : on ? 0 : 150,
            duration: reduced ? 0.15 : 0.35,
            ease: on ? "back.out(1.6)" : "power2.in",
            overwrite: true,
          });
        gsap.set(pill, { autoAlpha: 0, yPercent: reduced ? 0 : 150 });
        gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "bottom top",
            endTrigger: cta,
            end: "top bottom",
            onToggle: (self) => show(self.isActive),
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  if (now !== null && now * 1000 >= Date.parse(target)) return null;

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-register="pill"
      data-register-pill
      className="invisible fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex min-h-12 items-center justify-center gap-2 rounded-pill bg-signal px-5 font-body text-body font-medium text-ink shadow-lg md:hidden no-js:hidden"
    >
      <span>{registerLabel}</span>
      <span className="sr-only"> {newTab}</span>
    </a>
  );
}
