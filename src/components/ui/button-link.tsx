import clsx from "clsx";
import type { ReactNode } from "react";
import { content } from "@/content";

type Variant = "primary" | "ghost";

// No display/size utilities in className overrides: equal-specificity Tailwind
// classes resolve by stylesheet order, not class order — use the size prop (B-005).
const base =
  "inline-flex items-center justify-center gap-2 rounded-pill font-body text-body font-medium whitespace-nowrap transition-colors duration-200 calm:transition-none";

type Size = "sm" | "md" | "lg";
const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4",
  md: "min-h-12 px-6",
  lg: "min-h-16 px-10 font-display text-h3",
};

// Ink text on the signal fill passes AA (6.46:1); signal text on paper would not (D-014).
const variants: Record<Variant, string> = {
  primary: "bg-signal text-ink hover:bg-paper",
  ghost: "border border-text/25 text-text hover:border-text/60 hover:bg-text/5",
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external = false,
  className,
  children,
  ...data
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  external?: boolean;
  /** Save the file instead of opening it ("" keeps its own name). */
  download?: string;
  className?: string;
  children: ReactNode;
} & { [key: `data-${string}`]: string | undefined }) {
  return (
    <a
      href={href}
      className={clsx(base, sizes[size], variants[variant], className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...data}
    >
      <span data-magnetic-label className="inline-flex items-center gap-2">
        {children}
      </span>
      {external && <span className="sr-only"> {content.copy.a11y.newTab}</span>}
    </a>
  );
}
