"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";

type RunState = "idle" | "running" | "done";
const RUN = 0.6; // s, whole graph (DESIGN §5.12)
const RESET_AFTER = 2600; // ms

/**
 * "▶ Run workflow" (DESIGN §5.12). The button inside is a real target=_blank
 * link: the browser opens the register page synchronously on the click itself
 * (no window.open, so popup blockers and middle/ctrl-click behave), and this
 * island only reacts to the click: label → running…, the mini graph lights
 * node by node while a packet runs along it, the last node turns done ✓, then
 * it resets. State is exposed as data-run for CSS (label swap) and tests.
 */
export function RunWorkflow({
  nodes,
  doneLabel,
  children,
}: {
  nodes: readonly string[];
  doneLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RunState>("idle");
  const tier = useDeviceTier();
  const timer = useRef(0);

  const { contextSafe } = useGSAP({ scope: ref });

  // Wrapped at click time (not during render) so the tweens join useGSAP's
  // context and are reverted on unmount.
  const run = (e: MouseEvent) => {
    // Only the link starts a run; the graph beside it is decoration.
    if (state === "running" || !(e.target as Element).closest("a[href]")) return;
    contextSafe(play)();
  };

  function play() {
    window.clearTimeout(timer.current);
    const root = ref.current;
    if (!root) return;
    const lit = gsap.utils.toArray<HTMLElement>("[data-run-lit]", root);
    const wires = gsap.utils.toArray<HTMLElement>("[data-run-wire]", root);
    const packet = root.querySelector<HTMLElement>("[data-run-packet]");
    const dots = gsap.utils.toArray<HTMLElement>("[data-run-dot]", root);
    const finish = () => {
      setState("done");
      timer.current = window.setTimeout(() => {
        gsap.set(lit, { clearProps: "all" });
        gsap.set(wires, { scaleX: 0 });
        if (packet) gsap.set(packet, { clearProps: "all" });
        setState("idle");
      }, RESET_AFTER);
    };
    setState("running");
    if (tier === "reduced" || !packet || dots.length < 2) {
      gsap.set(lit, { autoAlpha: 1 });
      gsap.set(wires, { scaleX: 1 });
      finish();
      return;
    }
    // Packet x for each dot, in the graph's coordinates.
    const xs = dots.map((d) => d.offsetLeft + d.offsetWidth / 2);
    const step = RUN / (dots.length - 1);
    const tl = gsap.timeline({ onComplete: finish });
    tl.set(packet, { x: xs[0], autoAlpha: 1 }).to(lit[0], { autoAlpha: 1, duration: 0.08 }, 0);
    for (let i = 1; i < dots.length; i++) {
      const at = (i - 1) * step;
      tl.to(wires[i - 1], { scaleX: 1, duration: step, ease: "none" }, at)
        .to(packet, { x: xs[i], duration: step, ease: "none" }, at)
        .to(lit[i], { autoAlpha: 1, duration: 0.08 }, at + step);
    }
    tl.to(packet, { autoAlpha: 0, duration: 0.15 });
  }

  return (
    <div ref={ref} className="group flex flex-wrap items-center gap-x-10 gap-y-6" data-run={state} onClick={run}>
      {children}
      <ol aria-hidden="true" className="relative flex items-start" data-run-graph>
        <span
          data-run-packet
          className="invisible absolute left-0 top-[0.3125rem] -ml-1 -mt-1 size-2 rounded-full bg-signal shadow-[0_0_0.5rem_0.125rem_var(--color-signal)]"
        />
        {nodes.map((name, i) => (
          <li key={name} className="flex items-start">
            {i > 0 && (
              <span className="relative mt-[0.3125rem] h-px w-8 bg-paper/15 md:w-12">
                {/* Inline transform, not a Tailwind scale class: GSAP drops the CSS `scale` property (B-010). */}
                <span data-run-wire className="absolute inset-0 origin-left bg-blueprint" style={{ transform: "scaleX(0)" }} />
              </span>
            )}
            <span className="flex flex-col items-center gap-2">
              <span data-run-dot className="relative size-2.5 rounded-full border border-paper/30">
                <span data-run-lit className="invisible absolute -inset-px rounded-full bg-blueprint" />
              </span>
              <span
                className={
                  i === nodes.length - 1
                    ? "font-mono text-mono-s text-muted"
                    : "hidden font-mono text-mono-s text-muted md:block"
                }
              >
                {i === nodes.length - 1 ? (
                  <>
                    <span className="group-data-[run=done]:hidden">{name}</span>
                    <span className="hidden text-status-done group-data-[run=done]:inline">{doneLabel}</span>
                  </>
                ) : (
                  name
                )}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
