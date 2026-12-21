import { MapPin } from "lucide-react";
import { content } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
import { Unconfirmed } from "@/components/ui/unconfirmed";
import { formatDateIN } from "@/lib/time";

const { copy, event, dates, links } = content;

/** Venue (DESIGN §5.10). T-22 adds the blueprint map and the opt-in Google map. */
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
        <div
          data-venue-map
          aria-hidden="true"
          className="blueprint-grid min-h-64 rounded-card border border-paper/10 bg-ink"
        />
      </div>
    </Section>
  );
}
