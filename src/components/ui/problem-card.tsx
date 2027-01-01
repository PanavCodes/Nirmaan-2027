import { content } from "@/content";
import type { ProblemStatementT } from "@/content/schema";
import { DotClock } from "@/components/motion/dot-clock";
import { TiltCard } from "@/components/motion/tilt-card";
import { problemHref } from "@/lib/problems";
import { CompanyLogo } from "./company-logo";

const { copy } = content;

/** A released statement: the whole card is one link to its page. */
export function ProblemCard({ ps, newTab = false }: { ps: ProblemStatementT; newTab?: boolean }) {
  return (
    <TiltCard
      as="li"
      data-ps-card={ps.id}
      className="flex flex-col rounded-node border border-blueprint/25 bg-ink-2 p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div aria-hidden="true" className="w-28 md:w-32 no-js:hidden">
          <DotClock text={`PS${ps.id.slice(3)}`} />
        </div>
        <CompanyLogo company={ps.company} />
      </div>
      <h3 className="mt-8 font-display text-h3 font-semibold text-balance">
        <a
          href={problemHref(ps.slug)}
          data-ps-link={ps.id}
          className="after:absolute after:inset-0 after:z-10 after:rounded-node"
          {...(newTab ? { target: "_blank", rel: "noopener" } : {})}
        >
          <span className="sr-only">{ps.id}: </span>
          {ps.title}
          {newTab && <span className="sr-only"> {copy.a11y.newTab}</span>}
        </a>
      </h3>
      <p className="mt-3 font-body text-body text-muted text-pretty">{ps.summary}</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {ps.tags.map((t) => (
          <li key={t} className="rounded-pill border border-paper/15 px-2.5 py-0.5 font-mono text-mono-s">
            {t}
          </li>
        ))}
      </ul>
      <span aria-hidden="true" className="mt-auto pt-6 font-mono text-mono-s uppercase text-link">
        {copy.problems.open} →
      </span>
    </TiltCard>
  );
}
