import { content } from "@/content";
import { streamReply } from "@/lib/chat/provider";
import { limitVisitor } from "@/lib/chat/rate-limit";
import { ChatRequest } from "@/lib/chat/request";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";

export const maxDuration = 30;

const MAX_BODY_CHARS = 20_000;

const fail = (status: number, error: string, headers?: HeadersInit) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });

/**
 * NirmaanBot (CHATBOT, FLOW §5): validate → kill switch → rate limit → stream
 * plain text. Nothing about the visitor or the conversation is stored or logged.
 */
export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  let body: unknown = null;
  try {
    if (raw.length <= MAX_BODY_CHARS) body = JSON.parse(raw);
  } catch {
    // Falls through to the 400 below.
  }
  const parsed = ChatRequest.safeParse(body);
  if (!parsed.success) return fail(400, "invalid_request");

  if (process.env.CHAT_ENABLED === "false" || !process.env.ANTHROPIC_API_KEY) return fail(503, "unavailable");

  const limit = await limitVisitor(request.headers);
  if (!limit.ok) return fail(429, "rate_limited", { "Retry-After": String(limit.retryAfterSeconds) });

  const upstream = new AbortController();
  request.signal.addEventListener("abort", () => upstream.abort(), { once: true });
  const { messages, context } = parsed.data;
  const reply = streamReply(buildSystemPrompt(new Date(), context?.psId), messages, upstream.signal);

  // Wait for the first event, so a failing upstream is a 503 (→ FAQ fallback in
  // the UI) rather than a 200 that breaks off.
  let next: Awaited<ReturnType<typeof reply.next>>;
  try {
    next = await reply.next();
  } catch (error) {
    // Type only: SDK error messages can echo request details.
    console.error("[chat] upstream failed:", error instanceof Error ? error.constructor.name : "unknown");
    return fail(503, "unavailable");
  }

  const encoder = new TextEncoder();
  let sentText = false;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        if (next.done) return controller.close();
        const event = next.value;
        if (event.type === "text") {
          sentText = true;
          controller.enqueue(encoder.encode(event.text));
          next = await reply.next();
          return;
        }
        if (event.reason === "refused" || !sentText) {
          controller.enqueue(encoder.encode(`${sentText ? "\n\n" : ""}${content.copy.bot.cannotHelp}`));
        } else if (event.reason === "truncated") {
          controller.enqueue(encoder.encode("…"));
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
    cancel() {
      upstream.abort();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
