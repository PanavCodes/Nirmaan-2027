import { z } from "zod";
import { copy } from "./copy";
import { dates } from "./dates";
import { event } from "./event";
import { faq } from "./faq";
import { links } from "./links";
import { partners } from "./partners";
import { prizes } from "./prizes";
import { problemStatements } from "./problem-statements";
import { rounds } from "./rounds";
import {
  Dates,
  Event,
  FaqItem,
  Links,
  Partner,
  Prizes,
  ProblemSet,
  Stage,
} from "./schema";

const Content = z.object({
  event: Event,
  dates: Dates,
  rounds: z.array(Stage).length(5),
  prizes: Prizes,
  problemStatements: ProblemSet,
  faq: z
    .array(FaqItem)
    .refine((items) => new Set(items.map((i) => i.id)).size === items.length, "Duplicate FAQ id"),
  partners: z.array(Partner),
  links: Links,
});

/**
 * Parsed at import time: a schema error throws while `next build` prerenders
 * the page, so broken content can't be deployed.
 */
export const content = {
  ...Content.parse({ event, dates, rounds, prizes, problemStatements, faq, partners, links }),
  copy,
};

export type SiteContent = typeof content;
