import clsx from "clsx";
import type { ReactNode } from "react";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={clsx("mx-auto w-full max-w-site px-gutter-mobile md:px-gutter", className)}>
      {children}
    </div>
  );
}
