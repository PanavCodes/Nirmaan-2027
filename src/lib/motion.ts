"use client";

/** Shared motion constants (DESIGN §3) so islands stay one family. */
export const EASE_OUT = "nirmaan.out";
export const EASE_IN_OUT = "nirmaan.inOut";
export const LINE_STAGGER = 0.07;
export const ENTRANCE_DURATION = 0.8;

/** Plays once when the element's top reaches 85% of the viewport (DESIGN §3.5). */
export const ONCE_ON_ENTER = { start: "top 85%", once: true } as const;

/**
 * Already on screen when the island set up (reload mid-page, deep link)?
 * Then skip the entrance: hiding visible text to replay it is a flash, not motion.
 */
export function alreadyInView(el: Element): boolean {
  return el.getBoundingClientRect().top < window.innerHeight * 0.85;
}

/** Fine pointer = mouse/trackpad; hover effects never run on touch. */
export function hasFinePointer(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Where the page-wire packet rides, as a fraction of viewport height (DESIGN
 * §4.2). Node labels flip to "running" when their dot reaches this line —
 * i.e. when the packet arrives — and to "done" at NODE_DONE_LINE.
 */
export const PACKET_LINE = 0.55;
export const NODE_DONE_LINE = 0.25;

/**
 * ScrollTrigger `start` for pinning a section taller (or nearly) than the
 * viewport: the scroll position that centres `focus`, clamped so the section
 * never pins above its own top and its bottom edge never rises above the
 * viewport's (the pin spacer behind it is bare page). Re-evaluated on refresh.
 */
export function centredPinStart(section: HTMLElement, focus: HTMLElement): () => number {
  return () => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const f = focus.getBoundingClientRect();
    const toFocus = f.top + f.height / 2 + window.scrollY - top - window.innerHeight / 2;
    return top + Math.max(0, Math.min(toFocus, section.offsetHeight - window.innerHeight));
  };
}
