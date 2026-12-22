/** Local FAQ search for when the bot can't answer (CHATBOT §6). Browser-safe. */
export type FaqHit = { id: string; q: string; a: string };

const STOP = new Set(
  "a an and any are be can could do does for from have how i in is it me my of on or our please show tell the there this to us we what when where which who will with you your".split(
    " ",
  ),
);

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** "team" ~ "teams", "register" ~ "registration": same first five letters. */
const same = (a: string, b: string) =>
  a === b || (a.length > 3 && b.length > 3 && a.slice(0, 5) === b.slice(0, 5)) || `${a}s` === b || `${b}s` === a;

/** Best matches first; question words count more than answer words. */
export function searchFaq(query: string, items: readonly FaqHit[], limit = 3): FaqHit[] {
  const terms = [...new Set(words(query))].filter((w) => !STOP.has(w));
  const scored = items.map((item, i) => {
    const q = words(item.q);
    const a = words(item.a);
    const score = terms.reduce(
      (sum, t) => sum + (q.some((w) => same(w, t)) ? 3 : 0) + (a.some((w) => same(w, t)) ? 1 : 0),
      0,
    );
    return { item, i, score };
  });
  const matches = scored.filter((s) => s.score > 0);
  return (matches.length ? matches : scored)
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .slice(0, limit)
    .map(({ item: { id, q, a } }) => ({ id, q, a }));
}
