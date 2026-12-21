"use client";

import { useSyncExternalStore } from "react";

const subscribers = new Set<() => void>();
let timer = 0;

/** One shared 1s interval for every clock on the page, started on first use. */
function subscribe(onTick: () => void) {
  subscribers.add(onTick);
  if (subscribers.size === 1) timer = window.setInterval(() => subscribers.forEach((f) => f()), 1000);
  return () => {
    subscribers.delete(onTick);
    if (subscribers.size === 0) window.clearInterval(timer);
  };
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

/**
 * Current time in whole seconds, browser only. `null` during SSR and hydration
 * (CONSTRAINTS: never Date.now() in server render), then ticks every second.
 */
export function useNowSeconds(): number | null {
  return useSyncExternalStore(subscribe, nowSeconds, () => null);
}
