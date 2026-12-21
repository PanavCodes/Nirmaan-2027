import { content } from "@/content";
import { Countdown, DeadlineSwitch } from "@/components/motion/countdown";
import { HeroCanvasLoader } from "@/components/motion/hero-canvas-loader";
import { TitleMorph } from "@/components/motion/title-morph";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatMoment } from "@/lib/time";

const { copy, links, dates } = content;

/** Hero (DESIGN §5.2). Canvas (T-12), title intro (T-13); countdown arrives in T-14. */
export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      data-section="top"
      className="surface-ink blueprint-grid relative flex min-h-svh items-center pb-16 pt-28"
    >
      <HeroCanvasLoader />
      <Container className="relative z-10 flex flex-col items-center text-center">
        <p className="font-mono text-mono-s uppercase text-muted">{copy.hero.eyebrow}</p>

        <TitleMorph
          id="hero-title"
          word={copy.hero.titleWord}
          year={copy.hero.titleYear}
          deva={content.event.devanagari}
          className="mt-6 font-display text-display-xl font-semibold"
        />

        <p className="mt-6 font-display text-h3 font-medium">{content.event.tagline}</p>
        <p className="mt-4 max-w-2xl font-body text-body-l text-muted text-pretty">{copy.hero.sub}</p>

        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <DeadlineSwitch
            target={dates.registrationClose.at}
            before={
              <ButtonLink href={links.register} external data-register="hero">
                {copy.hero.ctaRegister}
              </ButtonLink>
            }
            after={<ButtonLink href="#timeline">{copy.hero.closedCta}</ButtonLink>}
          />
          <ButtonLink href="#faq" variant="ghost" data-open-bot="">
            {copy.hero.ctaBot}
          </ButtonLink>
        </div>

        <Countdown
          className="mt-10"
          target={dates.registrationClose.at}
          label={copy.hero.countdownLabel}
          closedLabel={copy.hero.closedLabel}
          units={copy.hero.countdownUnits}
        />
        {/* The deadline as text: what screen readers and no-JS visitors get. */}
        <p className="mt-4 font-mono text-mono-s uppercase text-muted" data-countdown-fallback>
          {copy.meta.deadlineLabel}: {formatMoment(dates.registrationClose)}
          <Unconfirmed show={dates.registrationClose.unconfirmed} />
        </p>

        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {copy.hero.chips.map((c) => (
            <li
              key={c}
              className="rounded-pill border border-paper/15 bg-ink-2/60 px-3.5 py-1.5 font-body text-body"
            >
              {c}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
