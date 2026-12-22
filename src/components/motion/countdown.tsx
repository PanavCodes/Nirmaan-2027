"use client";

import clsx from "clsx";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { DotClock } from "@/components/motion/dot-clock";
import { COLON_COLS, DIGIT_COLS, DOT_ROWS, LINE_GAP } from "@/lib/dot-clock";
import { countdownParts, pad2 } from "@/lib/time";
import { useNowSeconds } from "@/lib/use-now";

type Units = { days: string; hours: string; minutes: string; seconds: string };

/** Unit names under their digits: same column widths as the dots above them. */
function UnitRow({ units, digits, className, style }: { units: string[]; digits: number[]; className?: string; style?: CSSProperties }) {
  return (
    <div className={clsx("mt-2 flex font-mono text-mono-s uppercase text-muted", className)} style={style}>
      {units.map((unit, i) => (
        <Fragment key={unit}>
          {i > 0 && <span style={{ flex: `${COLON_COLS} 0 0` }} />}
          <span style={{ flex: `${digits[i] * DIGIT_COLS} 0 0` }}>{unit}</span>
        </Fragment>
      ))}
    </div>
  );
}

/**
 * Countdown to the problem statement release (D-032, DESIGN §5.2). Decorative
 * for assistive tech — the static sentence beside it carries the information —
 * so screen readers aren't fed a ticking number. Server/hydration render
 * placeholder dashes of the same size (no layout shift, no Date.now() in SSR);
 * no-JS hides it. The digits are the interactive dot clock (D-030); on phones
 * they take two lines. The widths keep it clear of the chat button. Gone at zero.
 */
export function Countdown({
  target,
  label,
  units,
  className,
}: {
  target: string;
  label: string;
  units: Units;
  className?: string;
}) {
  const now = useNowSeconds();
  const parts = now === null ? null : countdownParts(new Date(target), new Date(now * 1000));
  if (parts?.done) return null;

  const text = parts
    ? [String(parts.days).padStart(2, "0"), pad2(parts.hours), pad2(parts.minutes), pad2(parts.seconds)].join(":")
    : "––:––:––:––";
  const labels = [units.days, units.hours, units.minutes, units.seconds];
  const digits = [text.indexOf(":"), 2, 2, 2];
  const lineEnd = (DOT_ROWS / (DOT_ROWS * 2 + LINE_GAP)) * 100;
  return (
    <div
      aria-hidden="true"
      data-countdown={parts ? "running" : "pending"}
      className={clsx("w-full max-w-4xl max-sm:w-[min(calc(100vw-9rem),20rem)] lg:w-[calc(100vw-11rem)] no-js:hidden", className)}
    >
      <p className="mb-4 font-mono text-mono-s md:mb-5 uppercase text-muted">{label}</p>
      <div className="relative">
        <DotClock text={text} />
        <UnitRow
          units={labels.slice(0, 2)}
          digits={digits}
          className="pointer-events-none absolute inset-x-0 sm:hidden"
          style={{ top: `${lineEnd}%` }}
        />
      </div>
      <UnitRow units={labels.slice(2)} digits={digits.slice(2)} className="sm:hidden" />
      <UnitRow units={labels} digits={digits} className="max-sm:hidden" />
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
