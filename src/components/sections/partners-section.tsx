import clsx from "clsx";
import { content } from "@/content";
import { StaggerIn } from "@/components/motion/stagger-in";
import { Section } from "@/components/ui/section";

const { copy, partners } = content;

// Brand colour revealed on hover — only where we have the brand's token.
const brand: Record<string, string> = { SheBuilds: "text-shebuilds" };

/**
 * Partners as an "integrations" grid (DESIGN §5.9). Wordmarks until logos
 * arrive (Q7). Monochrome by default; hover (or always, on touch screens)
 * fades in the coloured wordmark and "connected ✓" — opacity/transform only.
 */
export function PartnersSection() {
  return (
    <Section id="partners" surface="ink" node="partners" title={copy.partners.title}>
      <StaggerIn className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4" each={0.06}>
        {partners.map((p) => {
          const lead = p.role === "co-organiser";
          return (
            <li
              key={p.name}
              data-partner={p.name}
              className={clsx(
                "group relative flex min-h-32 flex-col justify-between rounded-node border border-paper/10 bg-ink-2 p-5",
                lead && "col-span-2 md:row-span-2 md:min-h-full",
              )}
            >
              {lead && (
                <span className="font-mono text-mono-s uppercase text-muted">{copy.partners.coOrganiserLabel}</span>
              )}
              <span className={clsx("relative font-display font-semibold", lead ? "text-h2" : "text-h3")}>
                <span className="text-muted">{p.name}</span>
                <span
                  aria-hidden="true"
                  className={clsx(
                    "absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:none)]:opacity-100",
                    brand[p.name] ?? "text-text",
                  )}
                >
                  {p.name}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 translate-y-1 font-mono text-mono-s text-status-done opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
              >
                {copy.partners.connected}
              </span>
            </li>
          );
        })}
      </StaggerIn>
    </Section>
  );
}
