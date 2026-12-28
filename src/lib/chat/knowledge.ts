import { content } from "@/content";
import type { MomentT } from "@/content/schema";
import { formatINR, formatMoment, problemsUnlocked } from "@/lib/time";

const { dates, event, faq, links, partners, prizes, problemStatements, rounds } = content;

const when = (m: MomentT) => ({
  value: formatMoment(m),
  ...(m.unconfirmed && { unconfirmed: true }),
  ...(m.note && { note: m.note }),
});

/**
 * Everything the bot may say (CHATBOT §5), built from the same content as the
 * page. Problem statements are included only once released: an unreleased one
 * must not be in the prompt at all, or a clever question could extract it.
 */
export function buildKnowledge(now: Date) {
  const released = problemsUnlocked(problemStatements.release, problemStatements.items.length, now);
  return {
    event: {
      name: event.name,
      meaning: `${event.devanagari}: ${event.devanagariMeaning}`,
      tagline: event.tagline,
      type: event.type,
      theme: event.theme,
      format: event.format,
      description: event.description,
      coreIdea: event.coreIdea,
      organiser: { ...event.organiser, logo: undefined },
      coOrganiser: event.coOrganiser,
      partners: partners.map(({ name, title }) => ({ name, ...(title && { title }) })),
    },
    dates: {
      round1Start: when(dates.round1Start),
      round1End: when(dates.round1End),
      registrationClose: when(dates.registrationClose),
      shortlistAnnounce: when(dates.shortlistAnnounce),
      finale: when(dates.finale),
      prizesReleasedWithinDays: dates.prizesReleasedWithinDays,
    },
    rounds: rounds.map(({ title, start, end, summary, details, mode, unconfirmed }) => ({
      title,
      ...(start && { start: when(start) }),
      ...(end && { end: when(end) }),
      summary,
      details,
      ...(mode && { mode }),
      ...(unconfirmed && { unconfirmed }),
    })),
    teams: event.team,
    eligibility: event.eligibility,
    fee: {
      value: formatINR(event.fee.value.amountINR),
      basis: event.fee.value.basis,
      ...(event.fee.unconfirmed && { unconfirmed: true }),
    },
    prizes: {
      total: formatINR(prizes.totalINR),
      podium: prizes.podium.map((p) => ({ place: p.place, amount: formatINR(p.amountINR), perks: p.perks })),
      perksSummary: prizes.perksSummary,
      releaseNote: prizes.releaseNote,
    },
    specialAwards: prizes.special.map(({ title, description, sponsor }) => ({ title, description, sponsor })),
    venue: event.venue,
    links: {
      register: links.register,
      registrationPlatform: event.registrationPlatform,
      whatsapp: links.whatsapp,
      ...(links.discord && { discord: links.discord }),
      email: links.email,
      maps: links.maps,
    },
    problemStatements: {
      released,
      releaseAt: when(problemStatements.release),
      items: released ? problemStatements.items : [],
    },
    faq: faq.map(({ q, a, unconfirmed }) => ({ q, a, ...(unconfirmed && { unconfirmed }) })),
  };
}
