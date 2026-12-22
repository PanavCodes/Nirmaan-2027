/**
 * The small Markdown subset the bot may use (CHATBOT §6): bold, lists, links.
 * Returns data, never HTML, so nothing the model writes can become markup;
 * anything unrecognised stays visible as plain text.
 */
export type Inline =
  | { type: "text" | "bold" | "date"; text: string }
  | { type: "link"; text: string; href: string };
export type Block = { type: "p"; lines: Inline[][] } | { type: "ul"; items: Inline[][] };

const DATE = String.raw`\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}\b(?:,? \d{1,2}:\d{2} ?[AaPp][Mm](?: IST)?)?`;
const TOKEN = new RegExp(
  [
    String.raw`\[(?<label>[^\]\n]+)\]\((?<href>[^\s)]+)\)`,
    String.raw`\*\*(?<bold>[^*\n]+)\*\*`,
    String.raw`(?<url>https:\/\/[^\s<>()]+[^\s<>().,;:!?'"*])`,
    String.raw`(?<email>[\w.+-]+@[\w-]+(?:\.[\w-]+)+)`,
    `(?<date>${DATE})`,
  ].join("|"),
  "g",
);

/** Only https: and mailto: ever become links. */
export function safeHref(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "mailto:" ? url.href : null;
  } catch {
    return null;
  }
}

function inline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    last = m.index + m[0].length;
    const g = m.groups ?? {};
    if (g.label && g.href) {
      const href = safeHref(g.href);
      out.push(href ? { type: "link", text: g.label.replaceAll("**", ""), href } : { type: "text", text: g.label });
    } else if (g.bold) out.push({ type: "bold", text: g.bold });
    else if (g.url) out.push({ type: "link", text: g.url.replace("https://", ""), href: g.url });
    else if (g.email) out.push({ type: "link", text: g.email, href: `mailto:${g.email}` });
    else out.push({ type: "date", text: m[0] });
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let gap = true;
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim()) {
      gap = true;
      continue;
    }
    const item = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    const prev = blocks.at(-1);
    if (item) {
      if (prev?.type === "ul") prev.items.push(inline(item[1]));
      else blocks.push({ type: "ul", items: [inline(item[1])] });
    } else if (!gap && prev?.type === "p") prev.lines.push(inline(line));
    else blocks.push({ type: "p", lines: [inline(line)] });
    gap = false;
  }
  return blocks;
}

/** What a screen reader should hear once a reply is complete. */
export const plainText = (source: string): string =>
  parseMarkdown(source)
    .flatMap((b) => (b.type === "p" ? b.lines : b.items))
    .map((parts) => parts.map((p) => p.text).join(""))
    .join(" ");
