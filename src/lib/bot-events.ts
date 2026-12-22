/**
 * The page-wide way to open NirmaanBot (FLOW: CTA → chat). Anything can ask;
 * the chat launcher (T-28) listens.
 */
export const BOT_OPEN_EVENT = "nirmaanbot:open";

export type BotOpenDetail = { prefill?: string };

export function openBot(detail: BotOpenDetail = {}): void {
  window.dispatchEvent(new CustomEvent<BotOpenDetail>(BOT_OPEN_EVENT, { detail }));
}
