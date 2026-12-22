import { z } from "zod";
import { MAX_ASSISTANT_CHARS, MAX_TURNS_SENT, MAX_USER_CHARS } from "./limits";

const text = (max: number) => z.string().trim().min(1).max(max);

/** POST /api/chat body (ARCHITECTURE §5). Strict: unknown keys are a 400. */
export const ChatRequest = z.strictObject({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.strictObject({ role: z.literal("user"), content: text(MAX_USER_CHARS) }),
        z.strictObject({ role: z.literal("assistant"), content: text(MAX_ASSISTANT_CHARS) }),
      ]),
    )
    .min(1)
    .max(MAX_TURNS_SENT)
    .refine((m) => m[0]?.role === "user" && m.at(-1)?.role === "user", "Must start and end with a user message"),
  context: z.strictObject({ psId: z.string().regex(/^PS-\d{2}$/) }).optional(),
});

export type ChatRequestT = z.infer<typeof ChatRequest>;
