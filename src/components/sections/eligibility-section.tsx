import { content } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { Chip } from "@/components/ui/chip";
import { Section } from "@/components/ui/section";

const { copy, event, links } = content;
const sizes = [1, 2, 3] as const;

/** Who can join (DESIGN §5.8). Static = all three team-size captions; T-21 makes it a widget. */
export function EligibilitySection() {
  const chips = [
    ...event.eligibility.levels,
    ...event.eligibility.streams,
    copy.eligibility.crossCollege,
    copy.eligibility.anySkill,
  ];

  return (
    <Section id="eligibility" surface="paper" node="eligibility" title={copy.eligibility.title}>
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <div>
          <p className="font-mono text-mono-s uppercase text-muted">{copy.eligibility.teamSizeLabel}</p>
          <p className="mt-2 font-display text-h3 font-semibold">
            {copy.meta.teamsLabel} {event.team.min}–{event.team.max}
            {event.team.soloAllowed && ` · ${copy.meta.soloAllowed}`}
          </p>
          <ul className="mt-6 space-y-3" data-team-captions>
            {sizes.map((n) => (
              <li key={n} className="flex items-baseline gap-4 font-body text-body-l">
                <span className="w-6 shrink-0 font-mono text-mono-s text-muted">{n}</span>
                {copy.eligibility.captions[n]}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-body text-body-l">
            {event.eligibility.openTo}. {event.eligibility.skillLevel}.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" data-eligibility-chips>
            {chips.map((c) => (
              <li key={c}>
                <Chip>{c}</Chip>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row" data-condition>
            <ButtonLink href={links.register} external data-register="eligibility">
              {copy.eligibility.conditionTrue}
            </ButtonLink>
            <ButtonLink href="#faq" variant="ghost" data-open-bot="">
              {copy.eligibility.conditionFalse}
            </ButtonLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
