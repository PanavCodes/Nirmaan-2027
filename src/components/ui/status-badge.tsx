import clsx from "clsx";
import type { StageStatus } from "@/lib/time";

const tone: Record<StageStatus, string> = {
  done: "text-status-done border-status-done/40",
  running: "text-link border-link/50",
  queued: "text-muted border-muted/40",
};

/** "done ✓" → ["done", "✓"]: the glyph gets its own span so only it pulses. */
function split(text: string): [string, string] {
  const i = text.lastIndexOf(" ");
  return [text.slice(0, i), text.slice(i + 1)];
}

/**
 * Workflow status pill (DESIGN §5.6, FR-2): done ✓ green, running ● pulsing
 * blue, queued ○ grey. Pulse is a CSS keyframe, off for reduced motion.
 */
export function StatusBadge({
  status,
  label,
  className,
}: {
  status: StageStatus;
  /** From `content.copy.status[status]`; passed in so client islands don't bundle all content. */
  label: string;
  className?: string;
}) {
  const [word, glyph] = split(label);
  return (
    <span
      data-status={status}
      className={clsx(
        "inline-flex h-6 items-center gap-1.5 rounded-pill border px-2.5 font-mono text-mono-s uppercase",
        tone[status],
        className,
      )}
    >
      {word}
      <span aria-hidden="true" data-pulse={status === "running" ? "" : undefined} className={clsx(status === "running" && "animate-node-pulse")}>
        {glyph}
      </span>
    </span>
  );
}
