import { content } from "@/content";
import { NodeLabelLive } from "@/components/motion/node-label-live";

type NodeKey = keyof typeof content.copy.nodes;

/** Server wrapper: resolves the node's copy, hands plain strings to the island. */
export function NodeLabel({ node, className }: { node: NodeKey; className?: string }) {
  const n = content.copy.nodes[node];
  return (
    <NodeLabelLive
      node={node}
      index={n.index}
      kind={n.kind}
      name={n.name}
      ranIn={`${content.copy.nodeRanIn} ${n.ranIn}`}
      className={className}
    />
  );
}
