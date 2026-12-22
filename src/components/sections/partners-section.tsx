import clsx from "clsx";
import Image from "next/image";
import { content } from "@/content";
import { StaggerIn } from "@/components/motion/stagger-in";
import { Section } from "@/components/ui/section";

const { copy, partners } = content;

/**
 * Partners as an "integrations" grid (DESIGN §5.9). Logos keep their own
 * colours, so they sit on a light tile; without a logo file the name is typeset.
 * Hover or focus slides up who they are and what they do; touch screens show it
 * all the time. Transform/opacity only.
 */
export function PartnersSection() {
  return (
    <Section id="partners" surface="ink" node="partners" title={copy.partners.title}>
      <StaggerIn className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-12" each={0.06}>
        {partners.map((p, i) => {
          const lead = p.role === "co-organiser";
          return (
            <li
              key={p.name}
              data-partner={p.name}
              tabIndex={0}
              className={clsx(
                "surface-paper group relative flex h-60 flex-col md:h-52 overflow-hidden rounded-node",
                lead ? "col-span-2 md:col-span-6" : i < 3 ? "md:col-span-3" : "last:col-span-2 md:col-span-4 md:last:col-span-4",
              )}
            >
              <div className="flex h-full items-center justify-center px-6 transition-transform duration-300 ease-out group-hover:-translate-y-14 group-focus-visible:-translate-y-14 calm:transition-none max-md:[@media(hover:none)]:-translate-y-18 md:[@media(hover:none)]:-translate-y-14">
                {p.logo ? (
                  <Image
                    src={p.logo.src}
                    width={p.logo.width}
                    height={p.logo.height}
                    alt=""
                    unoptimized
                    className="h-auto max-h-14 w-auto max-w-[min(100%,10rem)] object-contain"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={clsx("font-display font-semibold", lead ? "text-h2 text-award" : "text-h3")}
                  >
                    {p.name}
                  </span>
                )}
              </div>
              <div
                data-partner-about
                className="surface-ink-2 absolute inset-x-0 bottom-0 flex h-36 translate-y-full flex-col justify-center px-4 opacity-0 transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 calm:transition-none md:h-28 md:px-5 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
              >
                <p className="font-display text-body font-semibold">{p.name}</p>
                <p className="font-mono text-mono-s uppercase text-link">
                  {lead ? copy.partners.coOrganiserLabel : copy.partners.partnerLabel}
                </p>
                {p.about && <p className="mt-1 font-body text-[0.875rem] leading-snug text-muted">{p.about}</p>}
              </div>
            </li>
          );
        })}
      </StaggerIn>
    </Section>
  );
}
