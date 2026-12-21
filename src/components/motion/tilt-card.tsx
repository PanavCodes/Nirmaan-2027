"use client";

import clsx from "clsx";
import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { hasFinePointer } from "@/lib/motion";

const MAX_TILT = 6; // deg (DESIGN §5.5)

/**
 * 3D hover tilt + glare (DESIGN §5.5/§5.7). Full tier, fine pointer only.
 * The glare is a large radial-gradient disc that's *translated* to follow the
 * pointer (transform + opacity only), never a repainted background-position.
 */
export function TiltCard({
  as: Tag = "div",
  className,
  children,
  ...data
}: {
  as?: "div" | "li" | "article";
  className?: string;
  children: ReactNode;
} & { [key: `data-${string}`]: string | number | undefined }) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const tier = useDeviceTier();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || tier !== "full" || !hasFinePointer()) return;
      const glare = el.querySelector<HTMLElement>("[data-glare]");

      gsap.set(el, { transformPerspective: 800 });
      const opts = { duration: 0.5, ease: "power3.out" };
      const rx = gsap.quickTo(el, "rotationX", opts);
      const ry = gsap.quickTo(el, "rotationY", opts);
      const gx = glare ? gsap.quickTo(glare, "x", opts) : null;
      const gy = glare ? gsap.quickTo(glare, "y", opts) : null;

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width; // 0..1
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 2 * MAX_TILT);
        rx(-(py - 0.5) * 2 * MAX_TILT);
        // Glare disc is 2× the card, centred: offset so its centre sits under the pointer.
        gx?.((px - 0.5) * r.width);
        gy?.((py - 0.5) * r.height);
      };
      const onEnter = () => glare && gsap.to(glare, { opacity: 1, duration: 0.3 });
      const onLeave = () => {
        rx(0);
        ry(0);
        if (glare) gsap.to(glare, { opacity: 0, duration: 0.4 });
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref, dependencies: [tier], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} className={clsx("relative overflow-hidden", className)} {...data}>
      {children}
      <span
        aria-hidden="true"
        data-glare
        className="pointer-events-none absolute left-[-50%] top-[-50%] size-[200%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-paper)_22%,transparent)_0%,transparent_45%)] opacity-0"
      />
    </Tag>
  );
}
