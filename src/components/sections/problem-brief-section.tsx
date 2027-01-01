import { content } from "@/content";
import type { BriefT } from "@/content/schema";
import { BriefBlocks } from "@/components/ui/brief-blocks";
import { Container } from "@/components/ui/container";

const { problemPage } = content.copy;

// Already in the hero, so not repeated in the facts.
const IN_HERO = new Set(["Problem statement ID", "Title", "Organisation"]);

/** The full brief on blueprint paper: facts first, then every section with a contents list beside it. */
export function ProblemBriefSection({ brief }: { brief: BriefT }) {
  return (
    <section aria-labelledby="brief-lede" data-section="brief" className="surface-paper blueprint-grid py-section">
      <Container>
        <p id="brief-lede" className="max-w-4xl font-display text-h3 font-medium text-pretty">
          {brief.lede}
        </p>

        <h2 className="sr-only">{problemPage.facts}</h2>
        <dl className="mt-10 grid gap-px overflow-hidden rounded-card border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
          {brief.facts
            .filter((f) => !IN_HERO.has(f.label))
            .map((f) => (
              <div key={f.label} className="bg-paper p-5">
                <dt className="font-mono text-mono-s uppercase text-muted">{f.label}</dt>
                <dd className="mt-2 font-body text-body font-medium text-pretty">{f.value}</dd>
              </div>
            ))}
        </dl>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label={problemPage.contents} className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-mono-s uppercase text-muted">{problemPage.contents}</p>
            <ol className="mt-4 space-y-1 border-l border-ink/15">
              {brief.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="-ml-px block border-l border-transparent py-1.5 pl-4 font-body text-body text-muted hover:border-blueprint hover:text-text"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0 max-w-3xl space-y-14 font-body text-body-l">
            {brief.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24">
                <p aria-hidden="true" className="font-mono text-mono-s text-link">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 id={`${s.id}-title`} className="mb-6 mt-2 font-display text-h3 font-semibold text-balance">
                  {s.title}
                </h2>
                <BriefBlocks blocks={s.blocks} />
              </section>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
