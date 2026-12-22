"use client";

import { useEffect, useRef, useState } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";

const RUN_EVERY_MS = 110; // "run workflow": one step after another

/**
 * The Brief's to-do list (DESIGN §5.4, D-031): real checkboxes the visitor
 * ticks. Ticking strikes a step and lowers the counter; the workflow button
 * ticks whatever is left by itself, which is the event's whole idea. Pressed
 * again when everything is done, it starts over. The strike-through is CSS on
 * :checked, so ticking works before hydration and without JS (only the counter
 * and the button need it).
 */
export function BriefStrike({
  steps,
  title,
  counterLabel,
  runLabel,
  hint,
}: {
  steps: readonly string[];
  title: string;
  counterLabel: string;
  runLabel: string;
  hint: string;
}) {
  const [ticked, setTicked] = useState<boolean[]>(() => steps.map(() => false));
  const timers = useRef<number[]>([]);
  const tier = useDeviceTier();
  const left = ticked.filter((t) => !t).length;

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => stop, []);

  const set = (i: number, value: boolean) => setTicked((all) => all.map((t, j) => (j === i ? value : t)));

  const run = () => {
    stop();
    const again = left === 0;
    if (tier === "reduced") {
      setTicked(steps.map(() => !again));
      return;
    }
    const todo = steps.map((_, i) => i).filter((i) => again || !ticked[i]);
    if (again) setTicked(steps.map(() => false));
    timers.current = todo.map((i, n) => window.setTimeout(() => set(i, true), (n + (again ? 3 : 0)) * RUN_EVERY_MS));
  };

  return (
    <div data-brief-card className="rounded-card border border-text/10 bg-paper-2 p-6 md:p-8">
      <div className="flex items-baseline justify-between gap-4 border-b border-text/10 pb-4 font-mono text-mono-s uppercase text-muted">
        <span>{title}</span>
        <span className="no-js:hidden">
          {counterLabel} <span data-steps-count>{left}</span>
        </span>
      </div>
      <ul className="mt-3 gap-x-6 lg:grid lg:grid-cols-2" data-steps>
        {steps.map((step, i) => (
          <li key={step} data-step>
            <label className="group flex cursor-pointer items-center gap-3 py-1.5 font-body text-body">
              <input
                type="checkbox"
                checked={ticked[i]}
                onChange={(e) => {
                  stop();
                  set(i, e.target.checked);
                }}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="relative size-5 shrink-0 rounded-[5px] border border-text/50 transition-colors group-hover:border-blueprint peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-link calm:transition-none"
              >
                <span className="absolute inset-[3px] scale-0 rounded-[2px] bg-blueprint transition-transform duration-200 group-has-checked:scale-100 calm:transition-none" />
              </span>
              <span className="relative transition-colors duration-300 group-has-checked:text-muted calm:transition-none">
                {step}
                {/* Hand-drawn strike; viewBox stretched to the word, so 1 unit ≈ 1px tall. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 4"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-[-0.15rem] top-1/2 h-1 w-[calc(100%+0.3rem)] -translate-y-1/2 overflow-visible text-text"
                >
                  <path
                    d="M0 2.6 C 28 1.4, 64 3.2, 100 1.6"
                    pathLength={1}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="1 2"
                    className="transition-[stroke-dashoffset] duration-300 [stroke-dashoffset:1.01] group-has-checked:[stroke-dashoffset:0] calm:transition-none"
                  />
                </svg>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={run}
        data-brief-node
        data-done={left === 0 || undefined}
        className="mt-5 w-full rounded-node border border-blueprint/40 bg-paper px-4 py-3 text-left font-mono text-body text-link transition-colors hover:border-blueprint data-done:border-blueprint data-done:shadow-[0_0_1.75rem_-0.25rem_color-mix(in_oklab,var(--color-blueprint)_45%,transparent)] calm:transition-none no-js:hidden"
      >
        {runLabel}
      </button>
      <p className="mt-3 font-body text-body text-muted no-js:hidden">{hint}</p>
    </div>
  );
}
