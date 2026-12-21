"use client";

import clsx from "clsx";
import { useRef, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";
import { countdownParts, pad2 } from "@/lib/time";
import { useNowSeconds } from "@/lib/use-now";

type Units = { days: string; hours: string; minutes: string; seconds: string };

/** One masked digit cell; on change the old digit rolls up and out, the new one in (300ms). */
function Digit({ value, roll }: { value: string; roll: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);

  useGSAP(
    () => {
      const old = prev.current;
      prev.current = value;
      const cell = ref.current;
      if (!roll || !cell || old === value) return;
      const ghost = cell.querySelector<HTMLElement>("[data-digit-old]");
      const cur = cell.querySelector<HTMLElement>("[data-digit-new]");
      if (!ghost || !cur) return;
      ghost.textContent = old;
      gsap.fromTo(
        ghost,
        { yPercent: 0, autoAlpha: 1 },
        {
          yPercent: -100,
          autoAlpha: 0,
          duration: 0.3,
          ease: "nirmaan.out",
          onComplete: () => {
            ghost.textContent = ""; // the cell's text is only ever the current digit
          },
        },
      );
      gsap.fromTo(cur, { yPercent: 100 }, { yPercent: 0, duration: 0.3, ease: "nirmaan.out" });
    },
    { scope: ref, dependencies: [value, roll] },
  );

  return (
    <span ref={ref} className="relative inline-block overflow-hidden">
      <span data-digit-old className="invisible absolute inset-0" />
      <span data-digit-new className="inline-block">
        {value}
      </span>
    </span>
  );
}

function Cell({ value, unit, roll }: { value: string; unit: string; roll: boolean }) {
  return (
    <span className="flex min-w-14 flex-col items-center rounded-node border border-paper/10 bg-ink-2 px-2.5 py-2 md:min-w-18 md:px-3.5">
      <span className="font-mono text-h3 font-medium tabular-nums leading-none">
        {[...value].map((d, i) => (
          <Digit key={i} value={d} roll={roll} />
        ))}
      </span>
      <span className="mt-1.5 font-mono text-mono-s uppercase text-muted">{unit}</span>
    </span>
  );
}

/**
 * Registration countdown (PRD FR-1, DESIGN §5.2). Decorative for assistive
 * tech — the static deadline sentence beside it carries the information — so
 * screen readers aren't fed a ticking number. Server/hydration render
 * placeholder cells of the same size (no layout shift, no Date.now() in SSR);
 * no-JS hides it. Full tier rolls changed digits; lite/reduced just tick.
 * Past the deadline it shows the closed label instead.
 */
export function Countdown({
  target,
  label,
  closedLabel,
  units,
  className,
}: {
  target: string;
  label: string;
  closedLabel: string;
  units: Units;
  className?: string;
}) {
  const now = useNowSeconds();
  const tier = useDeviceTier();
  const roll = tier === "full";
  const parts = now === null ? null : countdownParts(new Date(target), new Date(now * 1000));

  if (parts?.done) {
    return (
      <p aria-hidden="true" data-countdown="closed" className={clsx("font-mono text-mono-s uppercase text-muted", className)}>
        {closedLabel}
      </p>
    );
  }

  const v = (n: number | undefined, width = 2) => (n === undefined ? "–".repeat(width) : String(n).padStart(width, "0"));
  const dayWidth = parts && parts.days > 99 ? 3 : 2;
  return (
    <div aria-hidden="true" data-countdown={parts ? "running" : "pending"} className={clsx("no-js:hidden", className)}>
      <p className="font-mono text-mono-s uppercase text-muted">{label}</p>
      <div className="mt-3 flex items-start justify-center gap-1.5 md:gap-2.5">
        <Cell value={v(parts?.days, dayWidth)} unit={units.days} roll={roll} />
        <Cell value={parts ? pad2(parts.hours) : v(undefined)} unit={units.hours} roll={roll} />
        <Cell value={parts ? pad2(parts.minutes) : v(undefined)} unit={units.minutes} roll={roll} />
        <Cell value={parts ? pad2(parts.seconds) : v(undefined)} unit={units.seconds} roll={roll} />
      </div>
    </div>
  );
}

/** Swaps the hero CTA after the deadline (FR-1). Server render = before (open). */
export function DeadlineSwitch({
  target,
  before,
  after,
}: {
  target: string;
  before: ReactNode;
  after: ReactNode;
}) {
  const now = useNowSeconds();
  const closed = now !== null && now * 1000 >= new Date(target).getTime();
  return <>{closed ? after : before}</>;
}
