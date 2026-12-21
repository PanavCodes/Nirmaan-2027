"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { BOOT_KEY, BOOTED_EVENT } from "@/lib/boot";

const WIPE_START_MS = 750; // = the boot-wipe animation-delay in globals.css

/**
 * Boot overlay (DESIGN §4.6). The animation itself is CSS keyframes, started
 * at first paint when the head script set html[data-boot] — so it is done by
 * ~1.15s however long hydration takes, and the hero HTML is painted underneath
 * throughout. Decorative: aria-hidden, pointer-events: none. This island only
 * hands over: when the wipe starts it marks the session booted and tells the
 * hero intro to play (lib/boot whenBooted).
 */
export function Preloader({ lines }: { lines: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const html = document.documentElement;
    if (!el || html.dataset.boot !== "1") return;
    const handOver = () => {
      html.dataset.boot = "done";
      try {
        sessionStorage.setItem(BOOT_KEY, "1");
      } catch {
        // Storage blocked: it plays again next load, nothing else breaks.
      }
      window.dispatchEvent(new Event(BOOTED_EVENT));
    };
    const wipe = el
      .getAnimations()
      .find((a): a is CSSAnimation => a instanceof CSSAnimation && a.animationName === "boot-wipe");
    const elapsed = typeof wipe?.currentTime === "number" ? wipe.currentTime : WIPE_START_MS;
    const id = window.setTimeout(handOver, Math.max(0, WIPE_START_MS - elapsed));
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-preloader
      className="surface-ink pointer-events-none fixed inset-0 z-[100] hidden items-center justify-center"
    >
      <div className="space-y-2 font-mono text-body text-text">
        {lines.map((line, i) => (
          <p key={line} data-boot-line className="whitespace-pre" style={{ "--i": i, "--n": line.length } as CSSProperties}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
