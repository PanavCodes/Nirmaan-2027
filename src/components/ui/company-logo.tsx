import clsx from "clsx";
import Image from "next/image";
import type { ProblemStatementT } from "@/content/schema";

/** A company's logo in its own colours, so always on a white tile (as in the partners grid). */
export function CompanyLogo({ company, size = "md" }: { company: ProblemStatementT["company"]; size?: "md" | "lg" }) {
  return (
    <span
      data-company={company.name}
      className={clsx(
        "surface-paper bg-logo-tile! inline-flex items-center justify-center rounded-node",
        size === "lg" ? "h-20 w-52 px-7" : "h-14 w-36 px-4",
      )}
    >
      <Image
        src={company.logo.src}
        width={company.logo.width}
        height={company.logo.height}
        alt={company.name}
        unoptimized
        loading="eager"
        className={clsx("h-auto w-auto max-w-full object-contain", size === "lg" ? "max-h-12" : "max-h-8")}
      />
    </span>
  );
}
