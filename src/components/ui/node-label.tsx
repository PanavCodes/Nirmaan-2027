import clsx from "clsx";
import { content } from "@/content";

type NodeKey = keyof typeof content.copy.nodes;

/**
 * Mono "node" metadata above each section heading (DESIGN §4.3):
 * `01 · TRIGGER · find_task()  ran in 0.42s`. Decorative — the heading carries meaning.
 */
export function NodeLabel({ node, className }: { node: NodeKey; className?: string }) {
  const n = content.copy.nodes[node];
  return (
    <p
      aria-hidden="true"
      data-node-label={node}
      className={clsx(
        "flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-mono-s uppercase text-muted",
        className,
      )}
    >
      <span>
        {n.index} · {n.kind} · <span className="normal-case">{n.name}</span>
      </span>
      {/* No opacity dimming: muted is already the floor for AA on paper (B-006). */}
      <span>
        {content.copy.nodeRanIn} {n.ranIn}
      </span>
    </p>
  );
}
