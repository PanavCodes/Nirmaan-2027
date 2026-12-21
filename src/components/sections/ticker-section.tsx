import { content } from "@/content";
import { Marquee } from "@/components/motion/marquee";
import { formatDateIN, formatINR } from "@/lib/time";

const t = content.copy.ticker;

/** Ticker items: fixed labels + facts derived from content so they can't drift (D-016). */
export const tickerItems = [
  t.nationalLevel,
  t.theme,
  `${formatINR(content.prizes.totalINR)} ${t.prizePoolSuffix}`,
  `${t.teamsPrefix} ${content.event.team.max}`,
  t.crossCollege,
  t.finale,
  formatDateIN(content.dates.finale).toUpperCase(),
];

/**
 * Decorative marquee (DESIGN §5.3): two counter-direction rows; every fact in
 * it appears elsewhere as real text, so it's hidden from assistive tech.
 * Without JS the CSS loop still runs (and stops under reduced-motion media).
 */
export function TickerSection() {
  return (
    <div
      aria-hidden="true"
      data-ticker
      className="surface-ink-2 space-y-3 overflow-hidden border-y border-paper/10 py-5 font-display text-h3 font-semibold uppercase"
    >
      <Marquee items={tickerItems} separator={t.separator} data-ticker-row="1" />
      <Marquee items={tickerItems} separator={t.separator} reverse className="text-muted" data-ticker-row="2" />
    </div>
  );
}
