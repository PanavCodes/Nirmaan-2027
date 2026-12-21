import { content } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatINR, formatMoment } from "@/lib/time";

const { copy, links, dates, event } = content;

/** Final CTA (DESIGN §5.12). T-24 adds the run-workflow animation (open first, then animate). */
export function FinalCtaSection() {
  return (
    <section
      id="register"
      aria-labelledby="register-title"
      data-section="register"
      className="surface-ink blueprint-grid py-section"
    >
      <Container className="flex flex-col items-start gap-10">
        <h2 id="register-title" className="max-w-5xl font-display text-display-l font-semibold text-balance">
          {copy.finalCta.line}
        </h2>
        <ButtonLink
          href={links.register}
          external
          size="lg"
          data-register="final"
        >
          {copy.finalCta.button}
        </ButtonLink>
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
