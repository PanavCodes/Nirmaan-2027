import { content } from "@/content";
import { BriefStrike } from "@/components/motion/brief-strike";
import { Section } from "@/components/ui/section";

const { copy, event } = content;

/** The Brief (DESIGN §5.4): what Nirmaan is, next to a to-do list worth automating. */
export function BriefSection() {
  return (
    <Section id="about" surface="paper" node="brief" title={copy.brief.statement} titleClassName="max-w-3xl">
      <div className="mt-12 grid items-start gap-10 md:grid-cols-2 md:gap-16">
        <div className="space-y-5 font-body text-body-l text-pretty" data-brief-copy>
          <p>{event.description}</p>
          <p className="text-muted">{copy.brief.paragraphExtra}</p>
        </div>
        <BriefStrike
          steps={copy.brief.manualSteps}
          title={copy.brief.manualTitle}
          counterLabel={copy.meta.stepsLeft}
          runLabel={copy.brief.collapsedNode}
          hint={copy.brief.hint}
        />
      </div>
    </Section>
  );
}
