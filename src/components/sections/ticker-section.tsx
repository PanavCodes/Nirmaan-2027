import { content } from "@/content";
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
 * Decorative marquee (DESIGN §5.3); every fact in it appears elsewhere as
 * real text, so it's hidden from assistive tech. T-18 adds motion.
 */
export function TickerSection() {
  return (
    <div
      aria-hidden="true"
      data-ticker
      className="surface-ink-2 overflow-hidden border-y border-paper/10 py-5"
    >
      <p className="flex w-max gap-6 whitespace-nowrap px-6 font-display text-h3 font-semibold uppercase">
        {tickerItems.map((item) => (
          <span key={item} className="flex items-center gap-6">
            {item}
            <span className="text-accent">{t.separator}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
