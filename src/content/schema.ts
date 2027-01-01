import { z } from "zod";

/*
 * The "DB schema" of the site (ARCHITECTURE.md §3, extended in D-016).
 * src/content/index.ts parses every content file at import time, so a bad
 * value fails `pnpm build` instead of reaching visitors.
 */

/** Every timestamp carries an explicit IST offset, never a bare local time. */
export const IsoIST = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/,
    "Use YYYY-MM-DDTHH:mm:ss+05:30 (explicit IST offset)",
  )
  .refine((s) => !Number.isNaN(Date.parse(s)), "Not a real date");

/** A value organisers haven't confirmed yet renders with a "to be confirmed" hint. */
export const Maybe = <T extends z.ZodType>(t: T) =>
  z.object({ value: t, unconfirmed: z.boolean().default(false) });

/**
 * A point in time. `precision: "date"` means only the day is known — the UI
 * must not print a time (e.g. shortlist on 24 Jan, no time announced).
 */
export const Moment = z.object({
  at: IsoIST,
  precision: z.enum(["datetime", "date"]),
  unconfirmed: z.boolean().default(false),
  /** Extra timing text shown next to the date, e.g. "From 10:00 AM IST". */
  note: Maybe(z.string()).optional(),
});

export const Dates = z.object({
  round1Start: Moment,
  round1End: Moment,
  registrationClose: Moment,
  shortlistAnnounce: Moment,
  finale: Moment,
  problemStatementsRelease: Moment,
  prizesReleasedWithinDays: z.number().int().positive(),
});

export const Stage = z.object({
  id: z.enum(["registration", "round1", "regClose", "shortlist", "finale"]),
  title: z.string(),
  /** Absent when it has already started with no announced date ("open now"). */
  start: Moment.optional(),
  end: Moment.optional(),
  summary: z.string(),
  details: z.array(z.string()),
  mode: z.enum(["online", "offline"]).optional(),
  unconfirmed: z.boolean().default(false),
});

export const Prize = z.object({
  place: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  amountINR: z.number().int().positive(),
  perks: z.array(z.string()),
});

export const SpecialAward = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  sponsor: z.string().optional(),
  accent: z.enum(["signal", "shebuilds", "blueprint"]),
});

export const Prizes = z
  .object({
    totalINR: z.number().int().positive(),
    podium: z.array(Prize).length(3),
    perksSummary: z.string(),
    special: z.array(SpecialAward),
    releaseNote: z.string(),
  })
  .refine(
    (p) => p.podium.reduce((sum, x) => sum + x.amountINR, 0) === p.totalINR,
    "Podium amounts must add up to totalINR",
  );

export const ProblemStatement = z.object({
  id: z.string().regex(/^PS-\d{2}$/),
  title: z.string(),
  domain: z.string(),
  summary: z.string().max(160),
  statement: z.string(),
  deliverables: z.array(z.string()),
  tags: z.array(z.string()),
  /** What the title stands for, shown under it. */
  subtitle: z.string(),
  /** Address of its page: /problems/<slug>. */
  slug: z.string().regex(/^ps-\d{2}$/),
  company: z.object({
    name: z.string(),
    logo: z.object({ src: z.string().startsWith("/logos/"), width: z.number(), height: z.number() }),
  }),
  files: z.object({
    pdf: z.string().startsWith("/briefs/"),
    data: z.string().startsWith("/data/"),
    dataSize: z.string(),
  }),
});

/** A full brief (src/content/briefs/*.json), converted word for word from the organisers' document. */
const BriefRun = z.object({
  t: z.string(),
  b: z.boolean().optional(),
  i: z.boolean().optional(),
  c: z.boolean().optional(), // code
});
export type BriefRunT = z.infer<typeof BriefRun>;
export type BriefBlockT =
  | { type: "h"; text: string }
  | { type: "p"; runs: BriefRunT[] }
  | { type: "ul" | "ol"; items: BriefBlockT[][] }
  | { type: "table"; head: string[]; rows: BriefRunT[][][] };
const BriefBlock: z.ZodType<BriefBlockT> = z.lazy(() =>
  z.union([
    z.object({ type: z.literal("h"), text: z.string() }),
    z.object({ type: z.literal("p"), runs: z.array(BriefRun) }),
    z.object({ type: z.enum(["ul", "ol"]), items: z.array(z.array(BriefBlock)) }),
    z.object({ type: z.literal("table"), head: z.array(z.string()), rows: z.array(z.array(z.array(BriefRun))) }),
  ]),
);
export const Brief = z.object({
  id: z.string().regex(/^PS-\d{2}$/),
  lede: z.string(),
  facts: z.array(z.object({ label: z.string(), value: z.string() })),
  sections: z.array(z.object({ id: z.string(), title: z.string(), blocks: z.array(BriefBlock) })),
});
export type BriefT = z.infer<typeof Brief>;

export const ProblemSet = z.object({
  release: Moment,
  items: z.array(ProblemStatement),
});

export const FaqCategory = z.enum(["hackathon", "rounds", "teams", "logistics"]);

export const FaqItem = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Slug: lowercase, digits, hyphens"), // used for #faq-<id>
  category: FaqCategory,
  q: z.string(),
  a: z.string(),
  unconfirmed: z.boolean().default(false),
});

export const Partner = z.object({
  name: z.string(),
  role: z.enum(["co-organiser", "partner"]),
  /** Official title, e.g. "Talent Partner"; without one the UI shows the role. */
  title: z.string().optional(),
  url: z.url().optional(),
  about: z.string().optional(),
  logo: z.object({ src: z.string().startsWith("/logos/"), width: z.number(), height: z.number() }).optional(),
});

export const Links = z.object({
  register: z.url(),
  registerUnconfirmed: z.boolean(),
  whatsapp: z.url(),
  email: z.email(),
  maps: z.url(),
  mapsEmbed: z.url(),
  /** null = not provided yet (Q11); UI hides them. */
  instagram: z.url().nullable(),
  linkedin: z.url().nullable(),
  discord: z.url().nullable(),
});

export const Event = z.object({
  name: z.string(),
  shortName: z.string(),
  year: z.string(),
  devanagari: z.string(),
  devanagariMeaning: z.string(),
  tagline: z.string(),
  type: z.string(),
  theme: z.string(),
  format: z.string(),
  coreIdea: z.string(),
  description: z.string(),
  organiser: z.object({
    short: z.string(),
    full: z.string(),
    department: z.string(),
    institute: z.string(),
    /** White artwork: always on a dark tile. */
    logo: z.object({ src: z.string().startsWith("/logos/"), width: z.number(), height: z.number() }),
  }),
  coOrganiser: z.string(),
  team: z.object({
    min: z.number().int().positive(),
    max: z.number().int().positive(),
    soloAllowed: z.boolean(),
    crossCollege: z.boolean(),
  }),
  eligibility: z.object({
    openTo: z.string(),
    skillLevel: z.string(),
    levels: z.array(z.string()),
    streams: z.array(z.string()),
  }),
  fee: Maybe(z.object({ amountINR: z.number().int().positive(), basis: z.string() })),
  registrationPlatform: z.string(),
  venue: z.object({
    name: z.string(),
    shortName: z.string(),
    institution: z.string(),
    area: z.string(),
    city: z.string(),
    pincode: z.string().regex(/^\d{6}$/),
  }),
});

export type MomentT = z.infer<typeof Moment>;
export type StageT = z.infer<typeof Stage>;
export type PrizeT = z.infer<typeof Prize>;
export type SpecialAwardT = z.infer<typeof SpecialAward>;
export type ProblemStatementT = z.infer<typeof ProblemStatement>;
export type FaqItemT = z.infer<typeof FaqItem>;
export type FaqCategoryT = z.infer<typeof FaqCategory>;
export type PartnerT = z.infer<typeof Partner>;
