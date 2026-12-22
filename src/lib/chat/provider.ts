import Anthropic from "@anthropic-ai/sdk";
import type { ChatTurn } from "./limits";

export type ReplyEvent = { type: "text"; text: string } | { type: "end"; reason: "done" | "truncated" | "refused" };

/** The one place that talks to the model vendor (D-007). Server only. */
export async function* streamReply(
  system: { cached: string; volatile: string },
  messages: ChatTurn[],
  signal: AbortSignal,
): AsyncGenerator<ReplyEvent> {
  // Short timeout: a visitor is waiting, and the FAQ fallback beats a long spinner.
  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
  const stream = client.messages.stream(
    {
      model: process.env.CHAT_MODEL || "claude-haiku-5-5",
      // Thinking counts toward this cap, and the model takes no temperature (D-028).
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: [
        { type: "text", text: system.cached, cache_control: { type: "ephemeral" } },
        { type: "text", text: system.volatile },
      ],
      messages,
    },
    { signal },
  );
  let stop: Anthropic.StopReason | null = null;
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield { type: "text", text: event.delta.text };
    } else if (event.type === "message_delta") {
      stop = event.delta.stop_reason;
    }
  }
  yield { type: "end", reason: stop === "refusal" ? "refused" : stop === "max_tokens" ? "truncated" : "done" };
}
