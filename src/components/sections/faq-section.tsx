import { ChevronDown } from "lucide-react";
import { content } from "@/content";
import type { FaqCategoryT } from "@/content/schema";
import { Section } from "@/components/ui/section";
import { Unconfirmed } from "@/components/ui/unconfirmed";

const { copy, faq, links } = content;
const categories: FaqCategoryT[] = ["hackathon", "rounds", "teams", "logistics"];

/**
 * FAQ (DESIGN §5.11). Native <details> works without JS and is keyboard
 * accessible; T-23 adds tabs, single-open behaviour and JSON-LD.
 */
export function FaqSection() {
  return (
    <Section id="faq" surface="paper" node="faq" title={copy.faq.title}>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-12">
          {categories.map((cat) => (
            <div key={cat} data-faq-category={cat}>
              <h3 className="font-mono text-mono-s uppercase text-muted">{copy.faq.categories[cat]}</h3>
              <div className="mt-4 divide-y divide-text/10 border-y border-text/10">
                {faq
                  .filter((f) => f.category === cat)
                  .map((f) => (
                    <details key={f.id} id={`faq-${f.id}`} className="group scroll-mt-24" data-faq-item={f.id}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-body text-body-l font-medium [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <ChevronDown
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                        />
                      </summary>
                      <p className="pb-6 pr-10 font-body text-body text-muted">
                        {f.a}
                        <Unconfirmed show={f.unconfirmed} />
                      </p>
                    </details>
                  ))}
              </div>
            </div>
          ))}
        </div>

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
