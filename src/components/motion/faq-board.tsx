"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDeviceTier } from "@/components/providers/device-tier-provider";
import { track } from "@/lib/analytics";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { useClientValue } from "@/lib/use-client-value";

export type FaqEntry = { id: string; category: string; q: string; a: string; unconfirmed: boolean };
type Tab = { key: string; label: string };

/**
 * FAQ (DESIGN §5.11, FR-5). One markup for every case: without JS every answer
 * is shown (CSS `no-js:`), with JS answers collapse pre-paint and open one at
 * a time — button + aria-expanded + region, height via the grid-template-rows
 * 0fr → 1fr trick (the allowed exception) plus opacity. Filter buttons with
 * counts; the underline slides and items FLIP out/in on change. Deep links
 * `#faq-<id>` open (and filter to) that question.
 */
export function FaqBoard({
  items,
  tabs,
  groupLabel,
  unconfirmedHint,
}: {
  items: FaqEntry[];
  tabs: Tab[];
  groupLabel: string;
  unconfirmedHint: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const [filter, setFilter] = useState(tabs[0]?.key ?? "all");
  const [openId, setOpenId] = useState<string | null>(null);
  // false on the server and during hydration, true after — no effect needed.
  const hydrated = useClientValue(() => true) === true;
  const flipState = useRef<Flip.FlipState | null>(null);
  const animate = tier === "full" || tier === "lite";

  const count = (key: string) => (key === tabs[0]?.key ? items.length : items.filter((i) => i.category === key).length);
  const shown = (item: FaqEntry) => filter === tabs[0]?.key || item.category === filter;

  const choose = (key: string) => {
    if (key === filter) return;
    if (animate && ref.current) flipState.current = Flip.getState(ref.current.querySelectorAll("[data-faq-item]"));
    setFilter(key);
  };

  // Deep links: #faq-<id> shows everything and opens that question.
  useEffect(() => {
    const open = () => {
      const m = window.location.hash.match(/^#faq-([a-z0-9-]+)$/);
      if (m && items.some((i) => i.id === m[1])) {
        setFilter(tabs[0]?.key ?? "all");
        setOpenId(m[1]);
      }
    };
    // Next frame: after hydration has committed the server state.
    const raf = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", open);
    };
  }, [items, tabs]);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      // Underline under the active filter (x + scaleX of a 1px-wide bar).
      const active = root.querySelector<HTMLElement>(`[data-faq-tab="${filter}"]`);
      const bar = root.querySelector<HTMLElement>("[data-faq-underline]");
      if (active && bar) {
        gsap.to(bar, {
          x: active.offsetLeft,
          // The filters wrap on phones: lift the bar to the active one's row.
          y: active.offsetTop + active.offsetHeight - (bar.offsetTop + bar.offsetHeight),
          scaleX: active.offsetWidth,
          duration: animate ? 0.35 : 0,
          ease: "power3.out",
        });
      }
      const state = flipState.current;
      flipState.current = null;
      if (!state || !animate) return;
      Flip.from(state, {
        duration: 0.4,
        ease: "power2.inOut",
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, delay: 0.1 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.2 }),
      });
    },
    { scope: ref, dependencies: [filter, tier] },
  );

  return (
    <div ref={ref}>
      <div role="group" aria-label={groupLabel} className="relative flex flex-wrap gap-x-6 gap-y-2 no-js:hidden">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={t.key === filter}
            data-faq-tab={t.key}
            onClick={() => choose(t.key)}
            className="pb-2 font-body text-body font-medium text-muted aria-pressed:text-text"
          >
            {t.label} <span className="font-mono text-mono-s">({count(t.key)})</span>
          </button>
        ))}
        <span
          aria-hidden="true"
          data-faq-underline
          className="absolute bottom-0 left-0 h-0.5 w-px origin-left bg-blueprint"
        />
      </div>

      <div className="mt-6 border-t border-text/10">
        {items.map((item) => {
          const open = openId === item.id;
          return (
            <div
              key={item.id}
              id={`faq-${item.id}`}
              data-faq-item={item.id}
              data-category={item.category}
              data-open={open || undefined}
              hidden={!shown(item)}
              className="scroll-mt-24 border-b border-text/10"
            >
              <h3>
                <button
                  type="button"
                  id={`faq-${item.id}-q`}
                  aria-expanded={open}
                  aria-controls={`faq-${item.id}-a`}
                  onClick={() => {
                    if (!open) track("faq_open", { id: item.id });
                    setOpenId(open ? null : item.id);
                  }}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left font-body text-body-l font-medium"
                >
                  {item.q}
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className={clsx(
                      "size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none no-js:hidden",
                      open && "rotate-180",
                    )}
                  />
                </button>
              </h3>
              <div
                id={`faq-${item.id}-a`}
                role="region"
                aria-labelledby={`faq-${item.id}-q`}
                // Closed answers leave the tab order and the a11y tree — but only
                // once hydrated, so no-JS readers keep every answer.
                inert={hydrated && !open}
                className={clsx(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                  "no-js:grid-rows-[1fr] no-js:opacity-100",
                  open ? "grid-rows-[1fr] opacity-100" : "js:grid-rows-[0fr] js:opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="pb-6 pr-10 font-body text-body text-muted">
                    {item.a}
                    {item.unconfirmed && (
                      <span className="ml-1 font-mono text-mono-s normal-case text-muted">({unconfirmedHint})</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
