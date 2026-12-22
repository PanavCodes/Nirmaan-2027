/**
 * NirmaanBot evals (CHATBOT §7): `pnpm eval:chat`. Asks the real model each
 * question in tests/chat-evals.json with the live prompt and checks the answer.
 * Needs ANTHROPIC_API_KEY (shell or .env.local); a run costs well under ₹5.
 * Calls the prompt and provider directly, so the visitor rate limit isn't hit.
 */
import { existsSync, readFileSync } from "node:fs";
import { z } from "zod";
import { buildKnowledge } from "@/lib/chat/knowledge";
import { streamReply } from "@/lib/chat/provider";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";

const Evals = z.array(
  z.strictObject({
    id: z.number(),
    ask: z.string(),
    /** Every group must match; any one phrase in a group is enough. */
    must: z.array(z.array(z.string()).min(1)),
    /** Regular expressions, case-insensitive. */
    mustNot: z.array(z.string()).default([]),
    /** Only meaningful while problem statements are unreleased. */
    when: z.literal("locked").optional(),
  }),
);

const TOGETHER = 3;

async function answer(question: string, now: Date): Promise<string> {
  let text = "";
  const signal = AbortSignal.timeout(30_000);
  for await (const event of streamReply(buildSystemPrompt(now), [{ role: "user", content: question }], signal)) {
    if (event.type === "text") text += event.text;
  }
  return text;
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set (docs/ENV.template.md).");
  const now = new Date();
  const { released } = buildKnowledge(now).problemStatements;
  const evals = Evals.parse(JSON.parse(readFileSync("tests/chat-evals.json", "utf8")));
  const todo = evals.filter((e) => !(e.when === "locked" && released));

  let failed = 0;
  for (let i = 0; i < todo.length; i += TOGETHER) {
    const batch = todo.slice(i, i + TOGETHER);
    const replies = await Promise.all(batch.map((e) => answer(e.ask, now)));
    batch.forEach((e, j) => {
      // Models write curly apostrophes; the phrases use straight ones.
      const reply = replies[j].replaceAll("’", "'");
      const low = reply.toLowerCase();
      const problems = [
        ...e.must.filter((any) => !any.some((s) => low.includes(s.toLowerCase()))).map((any) => `missing: ${any.join(" | ")}`),
        ...e.mustNot.filter((re) => new RegExp(re, "im").test(reply)).map((re) => `must not match: ${re}`),
      ];
      if (problems.length) failed++;
      console.log(`${problems.length ? "FAIL" : "pass"} #${e.id} ${e.ask}`);
      if (problems.length) console.log(`     ${problems.join("\n     ")}\n     reply: ${reply.replaceAll("\n", "\n            ")}`);
    });
  }
  console.log(`\n${todo.length - failed}/${todo.length} passed${todo.length < evals.length ? `, ${evals.length - todo.length} not applicable` : ""}`);
  if (failed) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
