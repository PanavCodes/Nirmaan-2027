import { content } from "@/content";
import { formatDateIN, formatINR } from "@/lib/time";
import { siteUrl } from "@/lib/site-url";

const { copy, dates, event, links, prizes } = content;

/** Search/share strings, composed only from content values (never hand-written facts). */
export const seo = {
  title: `${event.name} · ${event.type}`,
  description: `${copy.hero.sub} ${formatINR(prizes.totalINR)} prize pool. ${copy.venue.title}: ${formatDateIN(dates.finale)}.`,
  imageAlt: `${event.name}: ${event.tagline} ${event.type}, ${formatDateIN(dates.round1Start)} to ${formatDateIN(dates.finale)}.`,
};

/** IST calendar day of an ISO string with offset (content dates are all +05:30). */
const day = (iso: string) => iso.slice(0, 10);

/**
 * schema.org Event (FR-9). Unconfirmed details (registration close *time*,
 * finale hours, fee basis) are left out or reduced to the confirmed date, so
 * search engines never show something the page itself marks "to be confirmed".
 */
export const eventJsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: event.name,
  description: event.description,
  url: siteUrl,
  image: `${siteUrl}/opengraph-image`,
  startDate: dates.round1Start.at,
  endDate: day(dates.finale.at),
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
  location: [
    { "@type": "VirtualLocation", url: links.register },
    {
      "@type": "Place",
      name: event.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.venue.area,
        addressLocality: event.venue.city,
        postalCode: event.venue.pincode,
        addressCountry: "IN",
      },
    },
  ],
  organizer: [
    { "@type": "Organization", name: event.organiser.full, alternateName: event.organiser.short, url: siteUrl },
    { "@type": "Organization", name: event.coOrganiser },
  ],
  offers: {
    "@type": "Offer",
    url: links.register,
    price: event.fee.value.amountINR,
    priceCurrency: "INR",
    validThrough: day(dates.registrationClose.at),
  },
};
