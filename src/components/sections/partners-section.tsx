import clsx from "clsx";
import Image from "next/image";
import { content } from "@/content";
import { StaggerIn } from "@/components/motion/stagger-in";
import { Section } from "@/components/ui/section";

const { copy, event, partners } = content;

/**
 * Partners as an "integrations" grid (DESIGN §5.9). Logos keep their own
 * colours, so they sit on a white tile (one of them has a white background); without a logo file the name is typeset.
 * Hover or focus splits the tile: the logo moves left and who they are slides in
 * from the right; touch screens always show both. Transform/opacity only. The
 * organiser comes first, across the full width, on dark: its logo is white.
 */
export function PartnersSection() {
  return (
    <Section id="partners" surface="ink" node="partners" title={copy.partners.title}>
      <StaggerIn className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3" each={0.06}>
        <li
          data-organiser
          className="surface-ink-2 flex flex-col items-center justify-center gap-6 rounded-node border border-paper/10 px-6 py-8 text-center md:col-span-2 md:flex-row md:gap-10 md:text-left lg:col-span-3"
        >
          <Image
            src={event.organiser.logo.src}
            width={event.organiser.logo.width}
            height={event.organiser.logo.height}
            alt={event.organiser.short}
            unoptimized
            className="h-auto w-48 shrink-0 md:w-56"
          />
          <div>
            <p className="font-mono text-mono-s uppercase text-link">{copy.partners.organiserLabel}</p>
            <p className="mt-2 font-display text-h3 font-semibold text-balance">{event.organiser.full}</p>
            <p className="mt-2 font-body text-body text-muted text-pretty">
              {event.organiser.department}, {event.organiser.institute}
            </p>
          </div>
        </li>
        {partners.map((p) => {
          const lead = p.role === "co-organiser";
          return (
            <li
              key={p.name}
              data-partner={p.name}
              tabIndex={0}
              className="surface-paper bg-logo-tile! group relative h-44 overflow-hidden rounded-node md:h-52"
            >
              <div className="flex h-full items-center justify-center transition-transform duration-300 ease-out group-hover:-translate-x-1/4 group-focus-visible:-translate-x-1/4 calm:transition-none [@media(hover:none)]:-translate-x-1/4">
                {p.logo ? (
                  <Image
                    src={p.logo.src}
                    width={p.logo.width}
                    height={p.logo.height}
                    alt=""
                    unoptimized
                    className={clsx("h-auto w-auto max-w-[min(40%,10rem)] object-contain", lead ? "max-h-20" : "max-h-16")}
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
                className="surface-ink-2 absolute inset-y-0 right-0 flex w-1/2 translate-x-full flex-col justify-center px-4 opacity-0 transition duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 calm:transition-none xl:px-5 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
              >
                <p className="font-display text-body font-semibold">{p.name}</p>
                <p className="font-mono text-mono-s uppercase text-link">
                  {p.title ?? (lead ? copy.partners.coOrganiserLabel : copy.partners.partnerLabel)}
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
