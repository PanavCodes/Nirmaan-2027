"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { parseMarkdown, type Inline } from "@/lib/chat/markdown";
import type { ChatEntry } from "./use-chat";

export type MessageCopy = { you: string; bot: string; helpful: string; yes: string; no: string; newTab: string };

function Parts({ parts, newTab }: { parts: Inline[]; newTab: string }) {
  return parts.map((part, i) => {
    switch (part.type) {
      case "bold":
        return <strong key={i}>{part.text}</strong>;
      case "date":
        return (
          <span key={i} className="font-mono text-[0.9em]">
            {part.text}
          </span>
        );
      case "link":
        return (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[0.9em] text-link underline underline-offset-4 [overflow-wrap:anywhere] hover:no-underline"
          >
            {part.text}
            <span className="sr-only"> {newTab}</span>
          </a>
        );
      default:
        return part.text;
    }
  });
}

function BotText({ text, newTab }: { text: string; newTab: string }) {
  return parseMarkdown(text).map((block, i) =>
    block.type === "ul" ? (
      <ul key={i} className="list-disc space-y-1 pl-5 marker:text-accent">
        {block.items.map((item, j) => (
          <li key={j}>
            <Parts parts={item} newTab={newTab} />
          </li>
        ))}
      </ul>
    ) : (
      <p key={i}>
        {block.lines.map((line, j) => (
          <span key={j}>
            {j > 0 && <br />}
            <Parts parts={line} newTab={newTab} />
          </span>
        ))}
      </p>
    ),
  );
}

function Feedback({ copy }: { copy: MessageCopy }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const button = (value: "up" | "down", label: string, Icon: typeof ThumbsUp) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={vote === value}
      onClick={() => {
        if (vote !== value) track("bot_feedback", { helpful: value === "up" });
        setVote(value);
      }}
      className="flex size-8 items-center justify-center rounded-pill text-muted hover:text-text aria-pressed:text-accent"
    >
      <Icon aria-hidden="true" strokeWidth={1.75} className="size-4" />
    </button>
  );
  return (
    <div role="group" aria-label={copy.helpful} className="mt-1 flex items-center text-mono-s text-muted">
      <span aria-hidden="true" className="mr-1">
        {copy.helpful}
      </span>
      {button("up", copy.yes, ThumbsUp)}
      {button("down", copy.no, ThumbsDown)}
    </div>
  );
}

/** One bubble. `done` is false while the reply is still streaming in. */
export function ChatMessage({ entry, done, copy }: { entry: ChatEntry; done: boolean; copy: MessageCopy }) {
  if (entry.role === "user") {
    return (
      <li className="ml-10 flex justify-end" data-chat-role="user">
        <p className="rounded-node rounded-br-sm bg-signal px-4 py-2.5 text-ink [overflow-wrap:anywhere]">
          <span className="sr-only">{copy.you}: </span>
          {entry.text}
        </p>
      </li>
    );
  }
  return (
    <li className="mr-6" data-chat-role="assistant">
      <div className="surface-ink-2 space-y-2 rounded-node rounded-bl-sm border border-paper/10 px-4 py-3 [overflow-wrap:anywhere]">
        <span className="sr-only">{copy.bot}: </span>
        <BotText text={entry.text} newTab={copy.newTab} />
        {entry.faq?.map((hit) => (
          <div key={hit.id} className="border-t border-paper/10 pt-2" data-chat-faq={hit.id}>
            <p className="font-medium">{hit.q}</p>
            <p className="text-muted">{hit.a}</p>
          </div>
        ))}
      </div>
      {done && !entry.notice && <Feedback copy={copy} />}
    </li>
  );
}
