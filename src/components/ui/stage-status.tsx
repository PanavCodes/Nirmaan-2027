"use client";

import clsx from "clsx";
import { content } from "@/content";
import type { StageT } from "@/content/schema";
import { nowIST, stageStatus, type StageStatus as Status } from "@/lib/time";
import { useClientValue } from "@/lib/use-client-value";

const styles: Record<Status, string> = {
  done: "text-status-done border-status-done/40",
  running: "text-link border-link/50",
  queued: "text-muted border-muted/40",
};

/**
 * Live pipeline status (PRD FR-2). Empty on the server: status depends on
 * "now", which SSR must not compute (B-000e). The dates beside it are always correct.
 */
export function StageStatusBadge({ stage }: { stage: Pick<StageT, "start" | "end"> }) {
  const status = useClientValue(() => stageStatus(stage, nowIST()));

  if (!status) return <span className="inline-block h-6" aria-hidden="true" />;
  return (
    <span
      data-status={status}
      className={clsx(
        "inline-flex h-6 items-center rounded-pill border px-2.5 font-mono text-mono-s uppercase",
        styles[status],
      )}
    >
      {content.copy.status[status]}
    </span>
  );
}
