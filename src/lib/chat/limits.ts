/** Chat limits shared by the browser and the server. No secrets, no imports. */
export const MAX_USER_CHARS = 500;
/** Bot replies sent back as history can be longer than a question (D-028). */
export const MAX_ASSISTANT_CHARS = 2000;
export const MAX_TURNS_SENT = 8;

export type ChatRole = "user" | "assistant";
export type ChatTurn = { role: ChatRole; content: string };
