"use client";

import clsx from "clsx";
import { useRef, useState } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

type NavLink = { href: string; label: string };

/**
 * Desktop section links with the sliding active underline (DESIGN §5.1).
 * The underline is one 1px-wide bar moved with x + scaleX (the FLIP end state
 * expressed as transforms), so nothing but transform ever animates.
 * Active link also gets `aria-current="location"`.
 */
export function NavLinks({ links }: { links: readonly NavLink[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const tier = useDeviceTier();
  const [active, setActive] = useState<string | null>(null);

  // One trigger per linked section: active while it spans the viewport centre.
  useGSAP(
    () => {
      const triggers = links.flatMap((l) => {
        const section = l.href.startsWith("#") ? document.querySelector(l.href) : null; // "/#…" on other pages
        if (!section) return [];
        return ScrollTrigger.create({
          trigger: section,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => setActive((cur) => (self.isActive ? l.href : cur === l.href ? null : cur)),
        });
      });
      return () => triggers.forEach((t) => t.kill());
    },
    { scope: ref, dependencies: [links] },
  );

  useGSAP(
    () => {
      const ul = ref.current;
      const bar = ul?.querySelector<HTMLElement>("[data-nav-underline]");
      if (!ul || !bar || !tier) return;
      const link = active ? ul.querySelector<HTMLElement>(`[data-nav-link="${active}"]`) : null;
      const instant = tier === "reduced";
      if (!link) {
        gsap.to(bar, { opacity: 0, duration: instant ? 0 : 0.2 });
        return;
      }
      const wasHidden = gsap.getProperty(bar, "opacity") === 0;
      const to = { x: link.offsetLeft, scaleX: link.offsetWidth, opacity: 1 };
      // First appearance: place it, then fade — sliding in from x=0 reads as a glitch.
      if (wasHidden || instant) gsap.set(bar, { x: to.x, scaleX: to.scaleX });
      gsap.to(bar, { ...to, duration: instant ? 0 : 0.45, ease: "nirmaan.out", overwrite: true });
    },
    { scope: ref, dependencies: [active, tier] },
  );

  return (
    <ul ref={ref} className="relative hidden items-center gap-8 md:flex">
      {links.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            data-nav-link={l.href}
            aria-current={active === l.href ? "location" : undefined}
            className={clsx(
              "font-body text-body transition-colors hover:text-text calm:transition-none",
              active === l.href ? "text-text" : "text-muted",
            )}
          >
            {l.label}
          </a>
        </li>
      ))}
      <li aria-hidden="true" className="pointer-events-none absolute -bottom-2 left-0 h-0.5 w-px">
        <span data-nav-underline className="block h-full w-full origin-left bg-blueprint opacity-0" />
      </li>
    </ul>
  );
}
