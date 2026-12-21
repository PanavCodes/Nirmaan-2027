import { MapPin } from "lucide-react";
import { content } from "@/content";
import { MapSwap } from "@/components/motion/map-swap";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatDateIN } from "@/lib/time";

const { copy, event, dates, links } = content;

/**
 * A stylised, decorative "blueprint" of the campus area: invented street lines,
 * no claims about real geography beyond the area name from content.
 */
function BlueprintMap({ area }: { area: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="blueprint-grid aspect-[4/3] w-full"
      fill="none"
      stroke="var(--color-blueprint)"
    >
      <g strokeOpacity="0.55" strokeWidth="1">
        <path d="M-10 210 C 90 190, 160 120, 240 110 S 360 60, 420 40" strokeWidth="3" />
        <path d="M60 -10 L 130 310" />
        <path d="M300 -10 C 280 90, 290 200, 260 310" />
        <path d="M-10 90 L 410 140" />
        <path d="M150 -10 C 170 60, 200 100, 210 160 S 230 260, 250 310" strokeWidth="2" />
      </g>
      {/* Rail line: double rail with ties. */}
      <g strokeOpacity="0.4">
        <path d="M335 -10 L 355 310" />
        <path d="M343 -10 L 363 310" />
        <path d="M339 -10 L 359 310" strokeWidth="8" strokeDasharray="1 9" />
      </g>
      <text x="24" y="276" fill="var(--color-muted)" stroke="none" className="font-mono text-[10px] uppercase tracking-widest">
        {area}
      </text>
      {/* Pin: pulse ring (stops on reduced via [data-pulse]) + core. */}
      <circle cx="205" cy="148" r="7" stroke="var(--color-signal)" strokeWidth="2" data-pulse className="animate-ping origin-center [transform-box:fill-box]" />
      <circle cx="205" cy="148" r="5" fill="var(--color-signal)" stroke="none" />
    </svg>
  );
}

/** Venue (DESIGN §5.10): address + maps link; blueprint map, Google map on request. */
export function VenueSection() {
  const v = event.venue;
  const note = dates.finale.note;
  return (
    <Section
      id="venue"
      surface="ink-2"
      node="venue"
      title={`${copy.venue.title} · ${formatDateIN(dates.finale)}`}
    >
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div>
          {note && (
            <p className="font-mono text-mono-s uppercase text-muted">
              {note.value}
              <Unconfirmed show={note.unconfirmed} />
            </p>
          )}
          <address className="mt-6 flex gap-3 font-body text-body-l not-italic">
            <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-link" strokeWidth={1.5} />
            <span>
              {v.name} ({v.shortName}), {v.institution}
              <br />
              {v.area}, {v.city} {v.pincode}
            </span>
          </address>
          <ButtonLink href={links.maps} variant="ghost" external className="mt-8">
            {copy.venue.openMaps}
          </ButtonLink>
        </div>
        <MapSwap src={links.mapsEmbed} title={copy.venue.mapTitle} buttonLabel={copy.venue.loadMap}>
          <BlueprintMap area={v.area} />
        </MapSwap>
      </div>
    </Section>
  );
}
