"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { searchFaq, type FaqHit } from "@/lib/chat/faq-fallback";
import {
  MAX_ASSISTANT_CHARS,
  MAX_TURNS_SENT,
  MAX_USER_CHARS,
  type ChatRole,
  type ChatTurn,
} from "@/lib/chat/limits";
import { plainText } from "@/lib/chat/markdown";

export type ChatEntry = {
  id: number;
  role: ChatRole;
  text: string;
  /** Written by the site, not the model: never sent back as history. */
  notice?: boolean;
  faq?: FaqHit[];
};

const STORAGE_KEY = "nirmaan.chat";
const MAX_STORED = 20;

const isEntry = (e: unknown): e is ChatEntry =>
  typeof e === "object" &&
  e !== null &&
  "id" in e &&
  typeof e.id === "number" &&
  "text" in e &&
  typeof e.text === "string" &&
  "role" in e &&
  (e.role === "user" || e.role === "assistant");

function load(): ChatEntry[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isEntry) : [];
  } catch {
    return [];
  }
}

function toTurns(entries: ChatEntry[]): ChatTurn[] {
  const turns = entries
    .filter((e) => !e.notice && e.text.trim())
    .map(({ role, text }) => ({
      role,
      content: text.slice(0, role === "user" ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS),
    }))
    .slice(-MAX_TURNS_SENT);
  // The window can open on a bot reply; the API needs a question first.
  return turns.slice(turns.findIndex((t) => t.role === "user"));
}

/** Conversation state for the panel (ARCHITECTURE §4). Browser only: the panel is never server-rendered. */
export function useChat({
  faq,
  rateLimited,
  resting,
}: {
  faq: readonly FaqHit[];
  rateLimited: string;
  resting: string;
}) {
  const [entries, setEntries] = useState<ChatEntry[]>(load);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const latest = useRef(entries);
  const request = useRef<AbortController | null>(null);

  const commit = useCallback((next: ChatEntry[], persist = true) => {
    latest.current = next.slice(-MAX_STORED);
    setEntries(latest.current);
    if (!persist) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(latest.current));
    } catch {
      // Storage full or blocked: the chat still works for this page view.
    }
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const question = raw.trim().slice(0, MAX_USER_CHARS);
      if (!question) return;
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;

      const add = (entry: Omit<ChatEntry, "id">, persist = true) => {
        const id = (latest.current.at(-1)?.id ?? 0) + 1;
        commit([...latest.current, { id, ...entry }], persist);
        return id;
      };
      const notice = (text: string, hits?: FaqHit[]) => {
        add({ role: "assistant", text, notice: true, faq: hits });
        setAnnouncement([text, ...(hits ?? []).map((h) => `${h.q} ${h.a}`)].join(" "));
      };

      add({ role: "user", text: question });
      setBusy(true);
      setAnnouncement("");
      try {
        const psId = /\bPS-\d{2}\b/.exec(question)?.[0];
        track("bot_message", { problem: !!psId });
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: toTurns(latest.current), ...(psId && { context: { psId } }) }),
          signal: controller.signal,
        });
        // The daily limit also answers 429, but "try again in a minute" would be untrue.
        if (res.status === 429 && Number(res.headers.get("Retry-After") ?? 60) <= 120) return notice(rateLimited);
        if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);

        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let text = "";
        let id: number | null = null;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += value;
          if (!text.trim()) continue;
          if (id === null) id = add({ role: "assistant", text }, false);
          else commit(latest.current.map((e) => (e.id === id ? { ...e, text } : e)), false);
        }
        if (id === null) throw new Error("empty reply");
        commit(latest.current);
        setAnnouncement(plainText(text));
      } catch {
        // Aborted = the visitor asked something else or left; nothing to report.
        if (!controller.signal.aborted) notice(resting, searchFaq(question, faq));
      } finally {
        if (request.current === controller) setBusy(false);
      }
    },
    [commit, faq, rateLimited, resting],
  );

  useEffect(() => () => request.current?.abort(), []);

  return { entries, busy, announcement, send };
}
