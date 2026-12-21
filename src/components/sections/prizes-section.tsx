import clsx from "clsx";
import { content } from "@/content";
import { Counter } from "@/components/motion/counter";
import { PodiumEntrance } from "@/components/motion/podium-entrance";
import { TiltCard } from "@/components/motion/tilt-card";
import { Section } from "@/components/ui/section";

const { copy, prizes } = content;

// Visual podium order 2 · 1 · 3 (DESIGN §5.7); DOM stays 1 · 2 · 3 for reading order.
// 1st is raised with margin, not translate: GSAP owns these cards' transforms.
const order: Record<1 | 2 | 3, string> = {
  1: "md:order-2 md:mb-6",
  2: "md:order-1",
  3: "md:order-3",
};

const accentText = { signal: "text-accent", shebuilds: "text-award", blueprint: "text-link" } as const;
const accentBorder = {
  signal: "border-signal/40",
  shebuilds: "border-shebuilds/50",
  blueprint: "border-blueprint/40",
} as const;

/**
 * Outputs / prizes (DESIGN §5.7). Server renders final numbers (reduced/no-JS);
 * Counter ticks them up on enter, PodiumEntrance raises 3rd → 2nd → 1st with a
 * spark on 1st, TiltCard tilts on hover (full tier, fine pointer).
 */
export function PrizesSection() {
  return (
    <Section id="prizes" surface="paper" node="prizes" title={copy.prizes.title}>
      <div className="mt-10">
        <p className="font-display text-display-l font-semibold" data-prize-total>
          <Counter value={prizes.totalINR} format="inr" />
        </p>
        <p className="mt-2 max-w-2xl font-body text-body-l text-muted">{prizes.perksSummary}</p>
      </div>

      <PodiumEntrance>
      <ol className="mt-16 grid gap-5 md:grid-cols-3 md:items-end">
        {prizes.podium.map((p) => (
          <TiltCard
            as="li"
            key={p.place}
            data-podium={p.place}
            className={clsx(
              "rounded-card border bg-paper-2 p-6 md:p-8",
              p.place === 1 ? "border-text/30" : "border-text/10",
              order[p.place],
            )}
          >
            {p.place === 1 && (
              // Spark burst origin (decorative; hidden until PodiumEntrance fires it).
              <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span key={i} data-spark className="invisible absolute -ml-1 -mt-1 size-2 rounded-full bg-signal" />
                ))}
              </span>
            )}
            <p className="font-mono text-mono-s uppercase text-muted">{copy.prizes.placeLabels[p.place]}</p>
            <p className="mt-3 font-display text-h2 font-semibold">
              <Counter value={p.amountINR} format="inr" scope="[data-podium-root]" />
            </p>
            <ul className="mt-4 space-y-1 font-body text-body text-muted">
              {p.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
          </TiltCard>
        ))}
      </ol>
      </PodiumEntrance>

      <h3 className="mt-20 font-display text-h3 font-semibold">{copy.prizes.specialTitle}</h3>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {prizes.special.map((s) => (
          <li key={s.id} className={clsx("rounded-card border-2 bg-paper p-6", accentBorder[s.accent])}>
            <p className={clsx("font-display text-h3 font-semibold", accentText[s.accent])}>{s.title}</p>
            <p className="mt-2 font-body text-body">{s.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 font-mono text-mono-s uppercase text-muted">{prizes.releaseNote}</p>
    </Section>
  );
}
