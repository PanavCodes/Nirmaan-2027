import { content } from "@/content";
import { StaggerIn } from "@/components/motion/stagger-in";
import { TeamSize } from "@/components/motion/team-size";
import { ButtonLink } from "@/components/ui/button-link";
import { Chip } from "@/components/ui/chip";
import { Section } from "@/components/ui/section";

const { copy, event, links } = content;
const sizes = [1, 2, 3] as const;

/**
 * Who can join (DESIGN §5.8). With JS: the team-size widget; without it, the
 * three captions as a list. Chips stagger in; the condition node branches to
 * Register (true) and NirmaanBot (false).
 */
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
          <div className="mt-6">
            <TeamSize
              label={copy.eligibility.teamSizeLabel}
              captions={copy.eligibility.captions}
              initial={event.team.min === 1 ? 1 : 2}
            />
          </div>
          <ul className="mt-6 space-y-3 js:hidden" data-team-captions>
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
          <StaggerIn className="mt-6 flex flex-wrap gap-2" data-eligibility-chips="">
            {chips.map((c) => (
              <li key={c}>
                <Chip>{c}</Chip>
              </li>
            ))}
          </StaggerIn>

          {/* Condition node: ◇ if (you.canBuild) → true / false branches. */}
          <div className="mt-12" data-condition>
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="size-5 shrink-0 rotate-45 border-2 border-blueprint bg-paper" />
              <span className="font-mono text-mono-s text-link">{copy.nodes.eligibility.name}</span>
            </div>
            {/* Branch wires: trunk under the diamond, a tap into each button. */}
            <div className="relative ml-[0.55rem] mt-1 border-l border-blueprint/50 pt-5 pl-6">
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={links.register} external data-register="eligibility">
                  {copy.eligibility.conditionTrue}
                </ButtonLink>
                <ButtonLink href="#faq" variant="ghost" data-open-bot="">
                  {copy.eligibility.conditionFalse}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
