import { content } from "@/content";
import type { StageT } from "@/content/schema";
import { Section } from "@/components/ui/section";
import { StageStatusBadge } from "@/components/ui/stage-status";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatMoment } from "@/lib/time";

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

/** Pipeline / timeline (DESIGN §5.6). Static = the reduced layout: vertical, all expanded. */
export function PipelineSection() {
  return (
    <Section id="timeline" surface="ink" node="timeline" title={copy.timeline.title}>
      <ol className="relative mt-12 space-y-6 border-l border-blueprint/40 pl-6 md:pl-10" data-pipeline>
        {rounds.map((stage, i) => (
          <li key={stage.id} data-stage={stage.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[calc(1.5rem+5px)] top-6 size-2.5 rounded-full bg-blueprint md:-left-[calc(2.5rem+5px)]"
            />
            <article className="rounded-node border border-paper/10 bg-ink-2 p-5 md:p-7">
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
              <p className="mt-4 font-body text-body-l">{stage.summary}</p>
              {stage.details.length > 0 && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 font-body text-body text-muted marker:text-blueprint">
                  {stage.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
