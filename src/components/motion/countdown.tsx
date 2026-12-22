"use client";

import clsx from "clsx";
import { Fragment, type ReactNode } from "react";
import { DotClock } from "@/components/motion/dot-clock";
import { COLON_COLS, DIGIT_COLS } from "@/lib/dot-clock";
import { countdownParts, pad2 } from "@/lib/time";
import { useNowSeconds } from "@/lib/use-now";

type Units = { days: string; hours: string; minutes: string; seconds: string };

/**
 * Registration countdown (PRD FR-1, DESIGN §5.2). Decorative for assistive
 * tech — the static deadline sentence beside it carries the information — so
 * screen readers aren't fed a ticking number. Server/hydration render
 * placeholder dashes of the same size (no layout shift, no Date.now() in SSR);
 * no-JS hides it. The digits are the interactive dot clock (D-030).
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
  const parts = now === null ? null : countdownParts(new Date(target), new Date(now * 1000));

  if (parts?.done) {
    return (
      <p aria-hidden="true" data-countdown="closed" className={clsx("font-mono text-mono-s uppercase text-muted", className)}>
        {closedLabel}
      </p>
    );
  }

  const text = parts
    ? [String(parts.days).padStart(2, "0"), pad2(parts.hours), pad2(parts.minutes), pad2(parts.seconds)].join(":")
    : "––:––:––:––";
  const days = text.indexOf(":");
  const labels = [units.days, units.hours, units.minutes, units.seconds];
  return (
    <div
      aria-hidden="true"
      data-countdown={parts ? "running" : "pending"}
      className={clsx("w-full max-w-xl no-js:hidden", className)}
    >
      <p className="mb-3 font-mono text-mono-s md:mb-5 uppercase text-muted">{label}</p>
      <DotClock text={text} />
      {/* Same column widths as the dots above, so each unit sits under its digits. */}
      <div className="mt-2 flex font-mono text-mono-s uppercase text-muted">
        {labels.map((unit, i) => (
          <Fragment key={unit}>
            {i > 0 && <span style={{ flex: `${COLON_COLS} 0 0` }} />}
            <span style={{ flex: `${(i === 0 ? days : 2) * DIGIT_COLS} 0 0` }}>{unit}</span>
          </Fragment>
        ))}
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
