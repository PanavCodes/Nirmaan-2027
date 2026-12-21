import clsx from "clsx";
import { content } from "@/content";
import { Section } from "@/components/ui/section";

const { copy, partners } = content;

/** Partners as an "integrations" grid (DESIGN §5.9). Wordmarks until logos arrive (Q7). */
export function PartnersSection() {
  return (
    <Section id="partners" surface="ink" node="partners" title={copy.partners.title}>
      <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {partners.map((p) => {
          const lead = p.role === "co-organiser";
          return (
            <li
              key={p.name}
              data-partner={p.name}
              className={clsx(
                "flex min-h-32 flex-col justify-between rounded-node border border-paper/10 bg-ink-2 p-5",
                lead && "col-span-2 md:row-span-2 md:min-h-full",
              )}
            >
              {lead && (
                <span className="font-mono text-mono-s uppercase text-muted">{copy.partners.coOrganiserLabel}</span>
              )}
              <span className={clsx("font-display font-semibold", lead ? "text-h2" : "text-h3")}>{p.name}</span>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
