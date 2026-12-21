import { content } from "@/content";
import { Section } from "@/components/ui/section";

const { copy, event } = content;

/**
 * The Brief (DESIGN §5.4). Static = the reduced-motion end state's content:
 * full list readable, collapsed node shown. T-16 adds the scrubbed strike-through.
 */
export function BriefSection() {
  return (
    <Section id="about" surface="paper" node="brief" title={copy.brief.statement} titleClassName="max-w-3xl">
      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="space-y-5 font-body text-body-l text-pretty" data-brief-copy>
          <p>{event.description}</p>
          <p className="text-muted">{copy.brief.paragraphExtra}</p>
        </div>

        <div
          data-brief-card
          className="rounded-card border border-text/10 bg-paper-2 p-6 md:p-8"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-text/10 pb-4 font-mono text-mono-s uppercase text-muted">
            <span>{copy.brief.manualTitle}</span>
            <span data-steps-counter>
              {copy.meta.stepsLeft} <span data-steps-count>{copy.brief.manualSteps.length}</span>
            </span>
          </div>
          <ul className="mt-4 space-y-2.5" data-steps>
            {copy.brief.manualSteps.map((step) => (
              <li key={step} className="flex items-center gap-3 font-body text-body" data-step>
                <span aria-hidden="true" className="size-4 shrink-0 rounded-[4px] border border-text/30" />
                <span className="relative">{step}</span>
              </li>
            ))}
          </ul>
          <p
            data-brief-node
            className="mt-6 rounded-node border border-blueprint/30 bg-paper px-4 py-3 font-mono text-body text-link"
          >
            {copy.brief.collapsedNode}
          </p>
        </div>
      </div>
    </Section>
  );
}
