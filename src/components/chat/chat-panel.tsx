"use client";

import { SendHorizontal, X } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type FormEvent } from "react";
import { useLenis } from "@/components/motion/smooth-scroll-provider";
// Type-only Zod schema behind it, so this adds text to the lazy chunk, no library.
import { faq } from "@/content/faq";
import { MAX_USER_CHARS } from "@/lib/chat/limits";
import { ChatMessage, type MessageCopy } from "./chat-message";
import { useChat } from "./use-chat";

export type ChatCopy = MessageCopy & {
  name: string;
  online: string;
  greeting: string;
  placeholder: string;
  send: string;
  close: string;
  typing: string;
  chips: readonly string[];
  disclaimer: string;
  rateLimited: string;
  resting: string;
};

/** A new object per opening; `prefill` is asked straight away (CHATBOT §6). */
export type ChatOpening = { prefill?: string };

const MOBILE = "(max-width: 767px)";
const FOCUSABLE = "a[href], button:not([disabled]), input";

/**
 * NirmaanBot panel (DESIGN §5.14): 380×560 card on desktop, full-screen modal
 * sheet on mobile. Loaded on first use and kept mounted, so a reply keeps
 * streaming while the panel is closed.
 */
export function ChatPanel({
  open,
  opening,
  onClose,
  copy,
}: {
  open: boolean;
  opening: ChatOpening;
  onClose: () => void;
  copy: ChatCopy;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { entries, busy, announcement, send } = useChat({
    faq,
    rateLimited: copy.rateLimited,
    resting: copy.resting,
  });

  useEffect(() => {
    const { prefill } = opening;
    if (!prefill) return;
    let live = true;
    queueMicrotask(() => live && void send(prefill));
    return () => {
      live = false;
    };
  }, [opening, send]);

  // Focus, Esc, and on mobile: scroll lock, focus trap, and fitting the sheet
  // to the space above the on-screen keyboard (dvh ignores the keyboard).
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const root = document.documentElement;
    const mobile = window.matchMedia(MOBILE).matches;
    root.dataset.chatOpen = "";
    panel.setAttribute("aria-modal", String(mobile));
    // On a phone, focusing the input would raise the keyboard over the chips.
    (mobile ? panel : inputRef.current)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel.contains(document.activeElement)) return onClose();
      if (e.key !== "Tab" || !mobile) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement === edge || document.activeElement === panel) {
        if (document.activeElement === panel && !e.shiftKey) return;
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    const viewport = mobile ? window.visualViewport : null;
    const fit = () => {
      if (!viewport) return;
      panel.style.height = `${viewport.height}px`;
      panel.style.top = `${viewport.offsetTop}px`;
    };
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    if (mobile) {
      root.style.overflow = "hidden";
      lenis?.stop();
    }
    return () => {
      delete root.dataset.chatOpen;
      document.removeEventListener("keydown", onKey);
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      panel.style.height = "";
      panel.style.top = "";
      if (mobile) {
        root.style.overflow = "";
        lenis?.start();
      }
    };
  }, [open, onClose, lenis]);

  // Follow the reply, unless the visitor scrolled up to reread something.
  const count = useRef(0);
  useEffect(() => {
    const list = listRef.current;
    if (!list || !open) return;
    const added = entries.length !== count.current;
    count.current = entries.length;
    if (added || list.scrollHeight - list.scrollTop - list.clientHeight < 80) list.scrollTop = list.scrollHeight;
  }, [entries, busy, open]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input = inputRef.current;
    if (!input || busy || !input.value.trim()) return;
    void send(input.value);
    input.value = "";
  };

  const last = entries.at(-1);
  const waiting = busy && last?.role === "user";
  // The FAQ fallback means the bot didn't answer: don't claim it's online.
  const resting = !!last?.faq;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={copy.name}
      tabIndex={-1}
      hidden={!open}
      data-chat-panel
      className="surface-ink animate-chat-in fixed inset-x-0 top-0 z-[55] flex h-dvh origin-bottom-right flex-col text-body outline-none [&[hidden]]:hidden md:inset-x-auto md:top-auto md:right-6 md:bottom-6 md:h-[35rem] md:max-h-[calc(100svh-6.5rem)] md:w-[23.75rem] md:rounded-card md:border md:border-paper/20 md:shadow-2xl"
    >
      <header className="flex items-center justify-between gap-4 border-b border-paper/10 py-2 pr-2 pl-4">
        <p className="flex items-center gap-2 font-mono text-mono-s">
          <span className="font-medium">{copy.name}</span>
          {!resting && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-status-done">
                {copy.online} <span aria-hidden="true">●</span>
              </span>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="flex size-11 items-center justify-center rounded-pill hover:bg-paper/10"
        >
          <X aria-hidden="true" strokeWidth={1.5} className="size-5" />
        </button>
      </header>

      {/* Focusable, so a long conversation can be scrolled with the keyboard. */}
      <div ref={listRef} tabIndex={0} role="group" aria-label={copy.name} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {entries.length === 0 && (
          <div className="space-y-4">
            <p>{copy.greeting}</p>
            <ul className="flex flex-wrap gap-2">
              {copy.chips.map((chip) => (
                <li key={chip}>
                  <button
                    type="button"
                    onClick={() => {
                      void send(chip);
                      // The chip disappears; keep the keyboard user inside the panel.
                      panelRef.current?.focus({ preventScroll: true });
                    }}
                    className="min-h-11 rounded-pill border border-paper/20 px-4 py-2 text-left hover:border-accent"
                  >
                    {chip}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ol className="space-y-4">
          {entries.map((entry) => (
            <ChatMessage key={entry.id} entry={entry} done={!(busy && entry === last)} copy={copy} />
          ))}
        </ol>
        {waiting && (
          <div data-chat-typing className="mt-4 flex items-center" role="img" aria-label={copy.typing}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex items-center">
                {i > 0 && <span className="h-px w-5 bg-paper/30" />}
                <span
                  data-pulse
                  className="size-2.5 animate-node-pulse rounded-full bg-signal [animation-delay:var(--delay)]"
                  style={{ "--delay": `${i * 0.2}s` } as CSSProperties}
                />
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Announced once, when complete: reading out every token would be noise. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <form onSubmit={onSubmit} className="border-t border-paper/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            name="question"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={MAX_USER_CHARS}
            aria-label={copy.placeholder}
            placeholder={copy.placeholder}
            className="min-h-11 min-w-0 flex-1 rounded-pill border border-paper/30 bg-ink-2 px-4 placeholder:text-muted"
          />
          <button
            type="submit"
            aria-label={copy.send}
            aria-disabled={busy}
            className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-signal text-ink aria-disabled:opacity-50"
          >
            <SendHorizontal aria-hidden="true" strokeWidth={1.75} className="size-5" />
          </button>
        </div>
        <p className="mt-2 text-mono-s text-muted">{copy.disclaimer}</p>
      </form>
    </div>
  );
}
