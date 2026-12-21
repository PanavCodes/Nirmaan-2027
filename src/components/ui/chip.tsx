import clsx from "clsx";
import type { ReactNode } from "react";

export function Chip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-pill border border-text/20 px-3.5 py-1.5 font-body text-body",
        className,
      )}
    >
      {children}
    </span>
  );
}
