"use client";

import { Workflow } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { scrollToHash, useLenis } from "@/components/motion/smooth-scroll-provider";
import { track } from "@/lib/analytics";
import { BOT_OPEN_EVENT, type BotOpenDetail } from "@/lib/bot-events";
import type { ChatCopy, ChatOpening, ChatPanel } from "./chat-panel";

type PanelProps = Parameters<typeof ChatPanel>[0];

const TIP_KEY = "nirmaan.botTip";
const loadPanel = () => import("./chat-panel");

/**
 * NirmaanBot launcher (DESIGN §5.14). The panel's code is fetched on first
 * hover, focus or open. import() by hand rather than next/dynamic: a chunk that
 * fails to load (flaky 4G) should fall back to the FAQ, not crash the page.
 */
export function ChatLauncher({ label, copy }: { label: string; copy: ChatCopy }) {
  const [Panel, setPanel] = useState<ComponentType<PanelProps> | null>(null);
  const [opening, setOpening] = useState<ChatOpening | null>(null);
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const lenis = useLenis();

  const show = useCallback(
    (source: "launcher" | "link" | "problem", detail: BotOpenDetail = {}) => {
      track("bot_open", { source });
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      loadPanel().then(
        (m) => {
          setPanel(() => m.ChatPanel);
          setOpening({ prefill: detail.prefill });
          setOpen(true);
          setTip(false);
        },
        () => scrollToHash("#faq", lenis),
      );
    },
    [lenis],
  );

  const close = useCallback(() => {
    setOpen(false);
    // After React has shown the launcher again; hidden elements can't take focus.
    requestAnimationFrame(() => {
      const from = opener.current;
      const back = from && from !== document.body && from.isConnected && from.checkVisibility() ? from : buttonRef.current;
      back?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => show("problem", (e as CustomEvent<BotOpenDetail>).detail);
    // Capture: runs before the smooth-scroll handler, which skips prevented
    // clicks. Without JS (or a modified click) these stay plain #faq links.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target instanceof Element) || !e.target.closest("[data-open-bot]")) return;
      e.preventDefault();
      show("link");
    };
    window.addEventListener(BOT_OPEN_EVENT, onOpen);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(BOT_OPEN_EVENT, onOpen);
      document.removeEventListener("click", onClick, true);
    };
  }, [show]);

  // Tooltip on the first visit only, once the page has settled. Desktop only
  // (md:block below): on a phone it would cover the countdown.
  useEffect(() => {
    try {
      if (localStorage.getItem(TIP_KEY)) return;
    } catch {
      return;
    }
    const on = setTimeout(() => {
      setTip(true);
      try {
        localStorage.setItem(TIP_KEY, "1");
      } catch {
        // Blocked storage: it may show again next visit.
      }
    }, 5000);
    const off = setTimeout(() => setTip(false), 12_000);
    return () => {
      clearTimeout(on);
      clearTimeout(off);
    };
  }, []);

  return (
    <>
      <div
        className={`fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 md:right-6 md:bottom-6 no-js:hidden ${open ? "invisible" : ""}`}
      >
        <span
          aria-hidden="true"
          data-chat-tip
          className={`surface-paper pointer-events-none absolute hidden md:block top-1/2 right-full mr-3 -translate-y-1/2 rounded-pill px-4 py-2 text-mono-s whitespace-nowrap transition-opacity duration-150 ${tip && !open ? "opacity-100" : "opacity-0"}`}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          data-pulse
          className="absolute inset-0 animate-ring-pulse rounded-full border-2 border-signal opacity-0"
        />
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={open}
          data-chat-launcher
          onClick={() => show("launcher")}
          onPointerEnter={() => void loadPanel().catch(() => {})}
          onFocus={() => void loadPanel().catch(() => {})}
          className="relative flex size-14 items-center justify-center rounded-full border border-paper/20 bg-ink-2 text-paper shadow-lg"
        >
          <Workflow aria-hidden="true" strokeWidth={1.5} className="size-6" />
        </button>
      </div>
      {Panel && opening && <Panel open={open} opening={opening} onClose={close} copy={copy} />}
    </>
  );
}
