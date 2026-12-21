"use client";

import { User } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";

type Size = 1 | 2 | 3;
const SIZES: Size[] = [1, 2, 3];

/**
 * Team-size widget (DESIGN §5.8): a 1–3 segmented control — a real radio
 * group (arrow keys, roving tabindex) whose thumb can also be dragged and
 * snaps to the nearest size. Picking a size springs avatar nodes in/out along
 * a wire and updates the caption (announced politely). Hidden without JS; the
 * section keeps the static caption list for that case. Reduced: no spring.
 */
export function TeamSize({
  label,
  captions,
  initial = 1,
}: {
  label: string;
  captions: Record<Size, string>;
  initial?: Size;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>(initial);
  const tier = useDeviceTier();
  const drag = useRef<{ left: number; width: number } | null>(null);

  // Thumb + avatars follow `size`; spring only when motion is allowed.
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const still = tier === "reduced" || tier === null;
      const thumb = root.querySelector("[data-thumb]");
      gsap.to(thumb, { xPercent: (size - 1) * 100, duration: still ? 0 : 0.35, ease: "power3.out" });
      SIZES.forEach((n) => {
        const on = n <= size;
        const node = root.querySelector(`[data-avatar="${n}"]`);
        const wire = root.querySelector(`[data-avatar-wire="${n}"]`);
        gsap.to(node, {
          scale: on ? 1 : 0,
          autoAlpha: on ? 1 : 0,
          duration: still ? 0 : on ? 0.55 : 0.2,
          ease: on ? "back.out(2.4)" : "power2.in",
          delay: still || !on ? 0 : 0.08,
        });
        if (wire) gsap.to(wire, { scaleX: on ? 1 : 0, duration: still ? 0 : 0.25, ease: "power2.out" });
      });
    },
    { scope: ref, dependencies: [size, tier] },
  );

  const choose = (n: Size) => {
    setSize(n);
    ref.current?.querySelector<HTMLButtonElement>(`[data-size="${n}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === "Home") choose(1);
    else if (e.key === "End") choose(3);
    else if (step) choose(Math.min(3, Math.max(1, size + step)) as Size);
    else return;
    e.preventDefault();
  };

  // Drag the thumb (pointer): it follows the finger, then snaps on release.
  const nearest = (clientX: number): Size => {
    const d = drag.current;
    if (!d) return size;
    const t = Math.min(0.999, Math.max(0, (clientX - d.left) / d.width));
    return (Math.floor(t * 3) + 1) as Size;
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const track = e.currentTarget.getBoundingClientRect();
    drag.current = { left: track.left, width: track.width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const thumb = ref.current?.querySelector("[data-thumb]");
    if (!thumb) return;
    // Thumb is a third of the track: centre it under the pointer, in thumb widths.
    const t = (e.clientX - d.left) / d.width;
    gsap.set(thumb, { xPercent: Math.min(200, Math.max(0, (t - 1 / 6) * 300)) });
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const n = nearest(e.clientX);
    drag.current = null;
    if (n === size) gsap.to(ref.current?.querySelector("[data-thumb]") ?? {}, { xPercent: (n - 1) * 100, duration: 0.25 });
    else setSize(n);
  };

  return (
    <div ref={ref} className="no-js:hidden" data-team-size={size}>
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        className="relative grid w-full max-w-xs touch-none grid-cols-3 rounded-full border border-text/15 bg-paper-2 p-1"
      >
        <span
          aria-hidden="true"
          data-thumb
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-ink shadow-sm"
        />
        {SIZES.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === size}
            tabIndex={n === size ? 0 : -1}
            data-size={n}
            onClick={() => choose(n)}
            className="relative z-10 rounded-full py-2 font-mono text-body font-medium transition-colors duration-200 aria-checked:text-paper"
          >
            {n}
          </button>
        ))}
      </div>

      {/* Avatar nodes on a wire: one per team member. */}
      <div aria-hidden="true" className="mt-8 flex items-center">
        {SIZES.map((n) => (
          <span key={n} className="flex items-center">
            {n > 1 && <span data-avatar-wire={n} className="h-px w-10 origin-left bg-blueprint md:w-14" />}
            <span
              data-avatar={n}
              className="grid size-12 place-items-center rounded-full border border-blueprint/50 bg-paper text-link"
            >
              <User className="size-5" strokeWidth={1.5} />
            </span>
          </span>
        ))}
      </div>

      <p aria-live="polite" className="mt-6 min-h-[1.5em] font-body text-body-l" data-team-caption>
        {captions[size]}
      </p>
    </div>
  );
}
