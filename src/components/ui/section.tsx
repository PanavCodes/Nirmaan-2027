import clsx from "clsx";
import type { ReactNode } from "react";
import { content } from "@/content";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Container } from "./container";
import { NodeLabel } from "./node-label";

type Surface = "ink" | "ink-2" | "paper";
type NodeKey = keyof typeof content.copy.nodes;

const surfaces: Record<Surface, string> = {
  ink: "surface-ink",
  "ink-2": "surface-ink-2",
  paper: "surface-paper",
};

/** One workflow "node" of the page: anchor, surface, node label and h2. */
export function Section({
  id,
  surface,
  node,
  title,
  titleClassName,
  className,
  children,
}: {
  id: string;
  surface: Surface;
  node?: NodeKey;
  title: ReactNode;
  titleClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-section={id}
      data-surface={surface}
      className={clsx(surfaces[surface], "relative scroll-mt-20 py-section", className)}
    >
      <Container>
        {node && <NodeLabel node={node} className="mb-4" />}
        <SplitReveal
          as="h2"
          id={headingId}
          className={clsx("font-display text-h2 font-semibold text-balance", titleClassName)}
        >
          {title}
        </SplitReveal>
        {children}
      </Container>
    </section>
  );
}
