import { content } from "@/content";
import { BriefStrike } from "@/components/motion/brief-strike";
import { Section } from "@/components/ui/section";

const { copy, event } = content;

/**
 * The Brief (DESIGN §5.4). Server markup is the end state — every step struck,
 * counter at 0, the workflow node shown — which reduced motion and no-JS keep.
 * BriefStrike resets it and plays the strike-through on full/lite.
 */
export function BriefSection() {
  return (
    <Section
      id="about"
      surface="paper"
      node="brief"
      title={copy.brief.statement}
      titleClassName="max-w-3xl"
      // Pinned on desktop: at least a screen tall, so no bare pin spacer shows.
      className="lg:min-h-svh"
    >
      <BriefStrike>
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
          <div
            className="space-y-5 font-body text-body-l text-pretty"
            data-brief-copy
          >
            <p>{event.description}</p>
            <p className="text-muted">{copy.brief.paragraphExtra}</p>
          </div>

          <div
            data-brief-card
            className="relative rounded-card border border-text/10 bg-paper-2 p-6 md:p-8"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-text/10 pb-4 font-mono text-mono-s uppercase text-muted">
              <span>{copy.brief.manualTitle}</span>
              <span data-steps-counter>
                {copy.meta.stepsLeft} <span data-steps-count>0</span>
              </span>
            </div>
            <ul className="mt-4 space-y-2.5" data-steps>
              {copy.brief.manualSteps.map((step) => (
                <li
                  key={step}
                  className="flex items-center gap-3 font-body text-body"
                  data-step
                >
                  <span
                    aria-hidden="true"
                    className="relative size-4 shrink-0 rounded-[4px] border border-text/30"
                  >
                    <span
                      data-check
                      className="absolute inset-[3px] rounded-[2px] bg-blueprint"
                    />
                  </span>
                  <span className="relative">
                    {step}
                    {/* Hand-drawn strike; viewBox stretched to the word, so 1 unit ≈ 1px tall. */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 4"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-[-0.15rem] top-1/2 h-1 w-[calc(100%+0.3rem)] -translate-y-1/2 overflow-visible text-text"
                    >
                      <path
                        data-strike
                        d="M0 2.6 C 28 1.4, 64 3.2, 100 1.6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </li>
              ))}
            </ul>
            <p
              data-brief-node
              className="mt-6 rounded-node border border-blueprint/40 bg-paper px-4 py-3 font-mono text-body text-link shadow-[0_0_1.75rem_-0.25rem_color-mix(in_oklab,var(--color-blueprint)_45%,transparent)]"
            >
              {copy.brief.collapsedNode}
            </p>
          </div>
        </div>
      </BriefStrike>
    </Section>
  );
}
