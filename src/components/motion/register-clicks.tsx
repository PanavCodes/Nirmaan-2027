"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * FR-3 `register_click`: one listener for every register link, so the links stay
 * plain server-rendered anchors. It only observes; the browser opens Unstop.
 */
export function RegisterClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // auxclick also fires for right clicks; only the middle button opens a tab.
      if (e.type === "auxclick" && e.button !== 1) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-register]") : null;
      if (link?.dataset.register) track("register_click", { location: link.dataset.register });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);
  return null;
}
