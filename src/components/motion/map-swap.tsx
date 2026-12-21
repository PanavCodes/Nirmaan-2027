"use client";

import { useState, type ReactNode } from "react";

/**
 * Venue map (DESIGN §5.10): the static blueprint map is shown by default (no
 * third-party requests, no layout cost); "Load interactive map" swaps in the
 * Google Maps iframe on click and moves focus to it. Without JS the button is
 * hidden and the "Open in Google Maps" link beside it still works.
 */
export function MapSwap({
  src,
  title,
  buttonLabel,
  children,
}: {
  src: string;
  title: string;
  buttonLabel: string;
  children: ReactNode;
}) {
  const [live, setLive] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-card border border-paper/10 bg-ink" data-venue-map={live ? "live" : "static"}>
      {live ? (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full border-0"
          ref={(el) => el?.focus()}
        />
      ) : (
        <>
          {children}
          <button
            type="button"
            onClick={() => setLive(true)}
            className="absolute bottom-4 right-4 rounded-full border border-paper/20 bg-ink-2 px-4 py-2 font-body text-body font-medium no-js:hidden hover:border-paper/50"
          >
            {buttonLabel}
          </button>
        </>
      )}
    </div>
  );
}
