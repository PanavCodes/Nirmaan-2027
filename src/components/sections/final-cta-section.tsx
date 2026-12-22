import { content } from "@/content";
import { Magnetic } from "@/components/motion/magnetic";
import { RunWorkflow } from "@/components/motion/run-workflow";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatINR, formatMoment } from "@/lib/time";

const { copy, links, dates, event } = content;

/**
 * Final CTA (DESIGN §5.12). The button is a plain target=_blank link (works
 * without JS; opens synchronously on click); RunWorkflow animates beside it.
 * Both labels are rendered and the island's data-run state picks one.
 */
export function FinalCtaSection() {
  return (
    <section
      id="register"
      aria-labelledby="register-title"
      data-section="register"
      className="surface-ink blueprint-grid relative scroll-mt-20 py-section"
    >
      <Container className="flex flex-col items-start gap-10">
        <h2 id="register-title" className="max-w-5xl font-display text-display-l font-semibold text-balance">
          {copy.finalCta.line}
        </h2>
        <RunWorkflow nodes={copy.finalCta.graphNodes} doneLabel={copy.status.done}>
          <Magnetic>
            <ButtonLink href={links.register} external size="lg" data-register="final">
              <span className="group-data-[run=running]:hidden">{copy.finalCta.button}</span>
              <span className="hidden group-data-[run=running]:inline">{copy.finalCta.running}</span>
            </ButtonLink>
          </Magnetic>
        </RunWorkflow>
        <div className="space-y-2 font-mono text-mono-s uppercase text-muted">
          <p>
            {copy.meta.deadlineLabel}: {formatMoment(dates.registrationClose)}
            <Unconfirmed show={dates.registrationClose.unconfirmed} />
          </p>
          <p>
            {formatINR(event.fee.value.amountINR)} {copy.meta.feeLabel} ({event.fee.value.basis})
            <Unconfirmed show={event.fee.unconfirmed} />
          </p>
          <p>{copy.finalCta.small}</p>
        </div>
      </Container>
    </section>
  );
}
