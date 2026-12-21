import { content } from "@/content";
import type { FaqCategoryT } from "@/content/schema";
import { FaqBoard } from "@/components/motion/faq-board";
import { Section } from "@/components/ui/section";

const { copy, faq, links } = content;
const categories: FaqCategoryT[] = ["hackathon", "rounds", "teams", "logistics"];

/** FAQPage structured data (FR-5); "<" escaped so an answer can't close the script tag. */
const faqJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
}).replace(/</g, "\\u003c");

/**
 * FAQ (DESIGN §5.11). FaqBoard's server render is also the no-JS version
 * (every answer shown); with JS it filters and works as a single-open accordion.
 */
export function FaqSection() {
  return (
    <Section id="faq" surface="paper" node="faq" title={copy.faq.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <FaqBoard
          items={faq.map(({ id, category, q, a, unconfirmed }) => ({ id, category, q, a, unconfirmed }))}
          tabs={[
            { key: "all", label: copy.faq.categories.all },
            ...categories.map((c) => ({ key: c, label: copy.faq.categories[c] })),
          ]}
          groupLabel={copy.faq.filterLabel}
          unconfirmedHint={copy.unconfirmedHint}
        />

        <aside className="h-fit rounded-card border border-text/10 bg-paper-2 p-6" aria-labelledby="faq-stuck">
          <h3 id="faq-stuck" className="font-display text-h3 font-semibold">
            {copy.faq.stuckTitle}
          </h3>
          <ul className="mt-4 space-y-3 font-body text-body">
            <li>
              <a href="#faq" data-open-bot="" className="text-link underline underline-offset-4 hover:no-underline">
                {copy.faq.stuckBot}
              </a>
            </li>
            <li>
              <a href={`mailto:${links.email}`} className="text-link underline underline-offset-4 hover:no-underline">
                {copy.faq.stuckEmail}: {links.email}
              </a>
            </li>
            <li>
              <a
                href={links.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link underline underline-offset-4 hover:no-underline"
              >
                {copy.faq.stuckWhatsapp}
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            </li>
          </ul>
        </aside>
      </div>
    </Section>
  );
}
