import { Database, FileDown } from "lucide-react";
import { content } from "@/content";
import type { ProblemStatementT } from "@/content/schema";
import { DotClock } from "@/components/motion/dot-clock";
import { HeroCanvasLoader } from "@/components/motion/hero-canvas-loader";
import { ButtonLink } from "@/components/ui/button-link";
import { CompanyLogo } from "@/components/ui/company-logo";
import { Container } from "@/components/ui/container";
import { formatMoment } from "@/lib/time";

const { copy, dates, links } = content;

/** Top of a problem statement page: the homepage hero's infinity, with the number in the timer's dots. */
export function ProblemHeroSection({ ps, total }: { ps: ProblemStatementT; total: number }) {
  const number = ps.id.slice(3);
  return (
    <section
      id="top"
      aria-labelledby="problem-title"
      data-section="top"
      className="surface-ink blueprint-grid relative flex min-h-svh items-center overflow-x-clip pb-16 pt-24"
    >
      <HeroCanvasLoader />
      <Container className="relative z-10 flex flex-col items-center text-center">
        <p className="font-mono text-mono-s uppercase text-muted">
          {copy.problemPage.eyebrow} {number} {copy.problemPage.of} {String(total).padStart(2, "0")}
        </p>
        <div aria-hidden="true" data-problem-number className="mt-6 w-64 md:w-96 no-js:hidden">
          <DotClock text={`PS${number}`} />
        </div>

        <h1 id="problem-title" className="mt-8 font-display text-display-l font-semibold text-balance">
          {ps.title}
        </h1>
        <p className="mt-4 max-w-3xl font-display text-h3 font-medium text-balance">{ps.subtitle}</p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="font-mono text-mono-s uppercase text-muted">{copy.problems.by}</p>
          <CompanyLogo company={ps.company} size="lg" />
        </div>

        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href={links.register} external data-submit="hero">
            {copy.problemPage.submit}
          </ButtonLink>
          <ButtonLink href={ps.files.pdf} variant="ghost" download="" data-download="pdf">
            <FileDown aria-hidden="true" className="size-4" strokeWidth={1.5} />
            {copy.problemPage.pdf}
          </ButtonLink>
          <ButtonLink href={ps.files.data} variant="ghost" download="" data-download="data">
            <Database aria-hidden="true" className="size-4" strokeWidth={1.5} />
            {copy.problemPage.data} ({ps.files.dataSize})
          </ButtonLink>
        </div>
        <p className="mt-6 font-mono text-mono-s uppercase text-muted">
          {copy.problemPage.closes}: {formatMoment(dates.round1End)}
        </p>
      </Container>
    </section>
  );
}
