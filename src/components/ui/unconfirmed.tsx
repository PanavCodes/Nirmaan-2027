import { content } from "@/content";

/** "(to be confirmed)" next to any value organisers haven't confirmed (PRD §9). */
export function Unconfirmed({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-1 font-mono text-mono-s normal-case text-muted">
      ({content.copy.unconfirmedHint})
    </span>
  );
}
