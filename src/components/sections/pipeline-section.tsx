import { content } from "@/content";
import type { StageT } from "@/content/schema";
import { PipelineRun } from "@/components/motion/pipeline-run";
import { Section } from "@/components/ui/section";
import { StageStatusBadge } from "@/components/ui/stage-status";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatLogClock, formatMoment } from "@/lib/time";

const { copy, rounds } = content;

function StageWhen({ stage }: { stage: StageT }) {
  const note = stage.start?.note;
  return (
    <p className="font-mono text-mono-s uppercase text-muted">
      {stage.start && formatMoment(stage.start)}
      {stage.start && stage.end && " → "}
      {stage.end && formatMoment(stage.end)}
      {note && ` · ${note.value}`}
      <Unconfirmed show={stage.unconfirmed || note?.unconfirmed === true} />
    </p>
  );
}

/** "[12:00:00] round1.start()" — the moment the stage is pinned to, as a log line. */
function RunLog({ stage }: { stage: StageT }) {
  const moment = stage.start ?? stage.end;
  if (!moment) return null;
  const verb = stage.start ? copy.timeline.logStart : copy.timeline.logEnd;
  return (
    <p aria-hidden="true" className="mt-4 font-mono text-mono-s text-muted" data-run-log>
      <span className="text-link">[{formatLogClock(moment)}]</span> {stage.id}.{verb}()
    </p>
  );
}

/**
 * Pipeline / timeline (DESIGN §5.6). Server markup is the reduced layout's
 * content — all stages expanded, wire complete. Layout: vertical by default;
 * horizontal track on the full tier at ≥1024px, chosen pre-paint from
 * html[data-tier] (tier-full variant, D-020) so hydration never re-flows it.
 * PipelineRun adds the scrubbed run (pin + packet, or wire draw on mobile).
 */
export function PipelineSection() {
  return (
    <Section
      id="timeline"
      surface="ink"
      node="timeline"
      title={copy.timeline.title}
      className="tier-full:lg:min-h-svh tier-full:lg:overflow-x-clip"
    >
      <PipelineRun>
      <ol
        className="relative mt-12 space-y-6 pl-6 md:pl-10 tier-full:lg:flex tier-full:lg:w-max tier-full:lg:items-start tier-full:lg:gap-8 tier-full:lg:space-y-0 tier-full:lg:pl-0 tier-full:lg:pt-12"
        data-pipeline
      >
        {/* Wire: ghost track + drawn fill (scaled) + packet. Vertical rail by default, horizontal on the full-tier desktop track. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-px bg-blueprint/20 tier-full:lg:inset-x-0 tier-full:lg:inset-y-auto tier-full:lg:top-[calc(0.75rem-0.5px)] tier-full:lg:h-px tier-full:lg:w-auto"
        />
        <span
          aria-hidden="true"
          data-pipeline-fill
          className="absolute inset-y-0 left-0 w-px origin-top bg-blueprint tier-full:lg:inset-x-0 tier-full:lg:inset-y-auto tier-full:lg:top-[calc(0.75rem-0.5px)] tier-full:lg:h-px tier-full:lg:w-auto tier-full:lg:origin-left"
        />
        <span
          aria-hidden="true"
          data-pipeline-packet
          className="invisible absolute left-0 top-[0.75rem] -ml-1.5 -mt-1.5 hidden size-3 rounded-full bg-signal shadow-[0_0_0.75rem_0.125rem_var(--color-signal)] tier-full:lg:block"
        />
        {rounds.map((stage, i) => (
          <li
            key={stage.id}
            data-stage={stage.id}
            className="relative tier-full:lg:w-[min(26rem,40vw)] tier-full:lg:shrink-0"
          >
            <span
              aria-hidden="true"
              data-stage-dot
              className="absolute -left-[calc(1.5rem+5px)] top-6 size-2.5 rounded-full bg-blueprint md:-left-[calc(2.5rem+5px)] tier-full:lg:-top-[calc(3rem-0.75rem+5px)] tier-full:lg:left-6"
            />
            <article data-stage-card className="rounded-node border border-paper/10 bg-ink-2 p-5 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-mono-s uppercase text-muted" aria-hidden="true">
                  [{String(i + 1).padStart(2, "0")}] {copy.timeline.logPrefix}.{stage.id}()
                </p>
                <StageStatusBadge stage={stage} labels={copy.status} />
              </div>
              <h3 className="mt-3 font-display text-h3 font-semibold">{stage.title}</h3>
              <div className="mt-2">
                <StageWhen stage={stage} />
              </div>
              <div data-stage-details>
                <p className="mt-4 font-body text-body-l">{stage.summary}</p>
                {stage.details.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 font-body text-body text-muted marker:text-blueprint">
                    {stage.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
                <RunLog stage={stage} />
              </div>
            </article>
          </li>
        ))}
      </ol>
      </PipelineRun>
    </Section>
  );
}
