"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { scrollToHash, useLenis } from "@/components/motion/smooth-scroll-provider";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { gsap, useGSAP } from "@/lib/gsap";

type NavLink = { href: string; label: string };

const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Mobile overlay menu (DESIGN §5.1): full-screen ink dialog, links stagger in
 * as node rows `01 → About`, × closes, Esc closes, focus is trapped and
 * returned to the trigger. Portalled to <body> because the header is
 * transformed when it hides, which would re-anchor a fixed child.
 * No-JS keeps the <details> fallback in SiteNav (this button is `no-js:hidden`).
 */
export function MobileMenu({
  links,
  menuLabel,
  closeLabel,
}: {
  links: readonly NavLink[];
  menuLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingHash = useRef<string | null>(null);
  const lenis = useLenis();
  const tier = useDeviceTier();

  // Scroll lock, Esc, focus trap, and restoring focus/scroll on close.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    root.setAttribute("data-menu-open", "");
    root.style.overflow = "hidden";
    lenis?.stop();
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      root.removeAttribute("data-menu-open");
      root.style.overflow = "";
      lenis?.start();
      const hash = pendingHash.current;
      pendingHash.current = null;
      // Scroll only after the lock is released, else Lenis/native ignore it.
      if (hash) requestAnimationFrame(() => scrollToHash(hash, lenis));
      else trigger?.focus();
    };
  }, [open, lenis]);

  useGSAP(
    () => {
      if (!open || !panelRef.current || !tier) return;
      const rows = panelRef.current.querySelectorAll("[data-menu-row]");
      if (tier === "reduced") {
        gsap.from(panelRef.current, { opacity: 0, duration: 0.15 });
        return;
      }
      gsap.from(panelRef.current, { opacity: 0, duration: 0.25 });
      gsap.from(rows, { y: 24, opacity: 0, duration: 0.5, ease: "nirmaan.out", stagger: 0.06, delay: 0.05 });
    },
    { dependencies: [open, tier], scope: panelRef },
  );

  const panel = (
    <div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={menuLabel}
      data-lenis-prevent
      className="surface-ink blueprint-grid fixed inset-0 z-[60] flex flex-col px-gutter-mobile pb-10 pt-3 md:hidden"
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={closeLabel}
          className="flex size-11 items-center justify-center rounded-pill border border-paper/20"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      <ul className="mt-10 space-y-2">
        {links.map((l, i) => (
          <li key={l.href} data-menu-row>
            <a
              href={l.href}
              onClick={(e) => {
                if (!l.href.startsWith("#")) return; // another page: a normal link
                e.preventDefault();
                pendingHash.current = l.href;
                setOpen(false);
              }}
              className="flex items-baseline gap-4 border-b border-paper/10 py-4 font-display text-h2 font-semibold"
            >
              <span aria-hidden="true" className="font-mono text-mono-s font-normal text-muted">
                {String(i + 1).padStart(2, "0")} →
              </span>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={menuLabel}
        aria-expanded={open}
        aria-controls="mobile-menu"
        data-mobile-menu-trigger
        className="flex size-11 items-center justify-center rounded-pill border border-paper/20 md:hidden no-js:hidden"
      >
        <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
      </button>
      {open && createPortal(panel, document.body)}
    </>
  );
}
