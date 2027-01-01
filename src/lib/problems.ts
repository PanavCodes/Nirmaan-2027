import { content } from "@/content";
import { problemsUnlocked } from "@/lib/time";

const { release, items } = content.problemStatements;

/**
 * The statements this build may show. D-023: they reach the HTML only when the page
 * is built after their release time, otherwise view-source would leak them early.
 * The clock gates inclusion at build time; it is never rendered.
 */
export const releasedProblems = problemsUnlocked(release, items.length, new Date()) ? items : [];

export const problemHref = (slug: string) => `/problems/${slug}`;
