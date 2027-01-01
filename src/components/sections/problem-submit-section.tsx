import { content } from "@/content";
import type { ProblemStatementT } from "@/content/schema";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ProblemCard } from "@/components/ui/problem-card";
import { formatMoment } from "@/lib/time";

const { copy, dates, links } = content;

/** End of a problem statement page: submit, or read another statement. */
export function ProblemSubmitSection({ others }: { others: ProblemStatementT[] }) {
  return (
    <section aria-labelledby="submit-title" data-section="submit" className="surface-ink blueprint-grid py-section">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h2 id="submit-title" className="font-display text-h2 font-semibold text-balance">
              {copy.problemPage.submitTitle}
            </h2>
            <p className="mt-4 max-w-2xl font-body text-body-l text-muted text-pretty">{copy.problemPage.submitBody}</p>
            <p className="mt-4 font-mono text-mono-s uppercase text-link">
              {copy.problemPage.closes}: {formatMoment(dates.round1End)}
            </p>
          </div>
          <ButtonLink href={links.register} external data-submit="end">
            {copy.problemPage.submit}
          </ButtonLink>
        </div>

        <h2 className="mt-20 font-display text-h3 font-semibold">{copy.problemPage.others}</h2>
        <ul className="mt-8 grid gap-6 lg:grid-cols-3">
          {others.map((ps) => (
            <ProblemCard key={ps.id} ps={ps} />
          ))}
        </ul>
        <div className="mt-10">
          <ButtonLink href="/#problems" variant="ghost">
            ← {copy.problemPage.back}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
