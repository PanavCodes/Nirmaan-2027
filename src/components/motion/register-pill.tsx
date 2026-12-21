"use client";

import { Timer } from "lucide-react";
import { useRef } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNowSeconds } from "@/lib/use-now";

/**
 * Sticky mobile register pill (DESIGN §5.15): below md, between the end of the
 * hero and the final CTA, `⏱ 31d 06h left · Register ▶` at the bottom. Hidden
 * pill is visibility:hidden (not focusable). Gone once registration closes.
 * T-28: hide while the chat is open via html[data-chat-open] (globals.css).
 */
export function RegisterPill({
  href,
  target,
  leftLabel,
  registerLabel,
  newTab,
}: {
  href: string;
  target: string;
  leftLabel: string;
  registerLabel: string;
  newTab: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const tier = useDeviceTier();
  const now = useNowSeconds();
  const end = Math.floor(Date.parse(target) / 1000);
  const left = now === null ? null : end - now;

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

  if (left !== null && left <= 0) return null;
  const days = left === null ? null : Math.floor(left / 86400);
  const hours = left === null ? null : Math.floor((left % 86400) / 3600);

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
      {days !== null && hours !== null && (
        <>
          <Timer aria-hidden="true" strokeWidth={1.75} className="size-4" />
          <span className="font-mono text-mono-s tabular-nums">
            {days}d {String(hours).padStart(2, "0")}h {leftLabel}
          </span>
          <span aria-hidden="true">·</span>
        </>
      )}
      <span>{registerLabel}</span>
      <span className="sr-only"> {newTab}</span>
    </a>
  );
}
