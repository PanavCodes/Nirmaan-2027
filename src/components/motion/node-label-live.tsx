"use client";

import clsx from "clsx";
import { useRef, useState } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { alreadyInView, NODE_DONE_LINE, PACKET_LINE } from "@/lib/motion";
import type { StageStatus } from "@/lib/time";

const dot: Record<StageStatus, string> = {
  queued: "border border-muted bg-transparent",
  running: "bg-link animate-node-pulse",
  done: "bg-status-done",
};

/**
 * Node label (DESIGN §4.3): `01 · TRIGGER · find_task()  ran in 0.42s` + status
 * dot. The server/no-JS/reduced state is the final one ("done"). On full/lite
 * the node runs as it scrolls in: queued → running when the label reaches the
 * packet line (55% — the page-wire packet arrives there, T-15) → done at 25%,
 * once the section is well into view. Full tier also
 * types the function name in with ScrambleText (400ms). Decorative: the h2
 * carries the meaning, so the whole label is aria-hidden.
 */
export function NodeLabelLive({
  node,
  index,
  kind,
  name,
  ranIn,
  className,
}: {
  node: string;
  index: string;
  kind: string;
  name: string;
  ranIn: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const tier = useDeviceTier();
  const [status, setStatus] = useState<StageStatus>("done");

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || (tier !== "full" && tier !== "lite") || alreadyInView(el)) return;

      setStatus("queued");
      ScrollTrigger.create({
        trigger: el,
        start: `top ${PACKET_LINE * 100}%`,
        once: true,
        onEnter: () => {
          setStatus("running");
          if (tier === "full" && nameRef.current) {
            gsap.to(nameRef.current, { duration: 0.4, scrambleText: { text: name, chars: "lowerCase", speed: 0.6 } });
          }
        },
      });
      ScrollTrigger.create({
        trigger: el,
        start: `top ${NODE_DONE_LINE * 100}%`,
        once: true,
        onEnter: () => setStatus("done"),
      });
      return () => setStatus("done");
    },
    { scope: ref, dependencies: [tier, name], revertOnUpdate: true },
  );

  return (
    <p
      ref={ref}
      aria-hidden="true"
      data-node-label={node}
      data-node-status={status}
      className={clsx(
        "flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-mono-s uppercase text-muted",
        className,
      )}
    >
      <span className={clsx("inline-block size-2 shrink-0 rounded-full", dot[status])} data-pulse={status === "running" ? "" : undefined} />
      <span>
        {index} · {kind} · <span ref={nameRef} className="normal-case">{name}</span>
      </span>
      {/* No opacity dimming: muted is already the floor for AA on paper (B-006). */}
      <span>{ranIn}</span>
    </p>
  );
}
