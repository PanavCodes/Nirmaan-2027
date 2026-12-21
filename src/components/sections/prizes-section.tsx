import clsx from "clsx";
import { content } from "@/content";
import { Section } from "@/components/ui/section";
import { formatINR } from "@/lib/time";

const { copy, prizes } = content;

// Visual podium order 2 · 1 · 3 (DESIGN §5.7); DOM stays 1 · 2 · 3 for reading order.
const order: Record<1 | 2 | 3, string> = {
  1: "md:order-2 md:-translate-y-6",
  2: "md:order-1",
  3: "md:order-3",
};

const accentText = { signal: "text-accent", shebuilds: "text-award", blueprint: "text-link" } as const;
const accentBorder = {
  signal: "border-signal/40",
  shebuilds: "border-shebuilds/50",
  blueprint: "border-blueprint/40",
} as const;

/** Outputs / prizes (DESIGN §5.7). T-20 adds counters, entrance order and spark. */
export function PrizesSection() {
  return (
    <Section id="prizes" surface="paper" node="prizes" title={copy.prizes.title}>
      <div className="mt-10">
        <p className="font-display text-display-l font-semibold" data-prize-total>
          {formatINR(prizes.totalINR)}
        </p>
        <p className="mt-2 max-w-2xl font-body text-body-l text-muted">{prizes.perksSummary}</p>
      </div>

      <ol className="mt-16 grid gap-5 md:grid-cols-3 md:items-end">
        {prizes.podium.map((p) => (
          <li
            key={p.place}
            data-podium={p.place}
            className={clsx(
              "rounded-card border bg-paper-2 p-6 md:p-8",
              p.place === 1 ? "border-text/30" : "border-text/10",
              order[p.place],
            )}
          >
            <p className="font-mono text-mono-s uppercase text-muted">{copy.prizes.placeLabels[p.place]}</p>
            <p className="mt-3 font-display text-h2 font-semibold">{formatINR(p.amountINR)}</p>
            <ul className="mt-4 space-y-1 font-body text-body text-muted">
              {p.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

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
