"use client";

import type { StageT } from "@/content/schema";
import { nowIST, stageStatus, type StageStatus } from "@/lib/time";
import { useClientValue } from "@/lib/use-client-value";
import { StatusBadge } from "./status-badge";

/**
 * Live pipeline status (PRD FR-2). Empty on the server: status depends on
 * "now", which SSR must not compute (B-000e). The dates beside it are always correct.
 */
export function StageStatusBadge({
  stage,
  labels,
}: {
  stage: Pick<StageT, "start" | "end">;
  labels: Record<StageStatus, string>;
}) {
  const status = useClientValue(() => stageStatus(stage, nowIST()));
  if (!status) return <span className="inline-block h-6" aria-hidden="true" />;
  return <StatusBadge status={status} label={labels[status]} />;
}
