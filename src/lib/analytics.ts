import { track as send } from "@vercel/analytics";

/** Every custom event the site sends (ROADMAP T-30). No free text, no PII. */
type Events = {
  register_click: { location: string };
  bot_open: { source: "launcher" | "link" | "problem" };
  bot_message: { problem: boolean };
  bot_feedback: { helpful: boolean };
  faq_open: { id: string };
};

/** Safe anywhere in the browser: a no-op where Vercel Analytics isn't loaded. */
export function track<K extends keyof Events>(event: K, props: Events[K]): void {
  send(event, props);
}
