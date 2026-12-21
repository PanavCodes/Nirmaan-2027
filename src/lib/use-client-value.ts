"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * A value that only exists in the browser (time-based status, media queries).
 * Server render and hydration see `null`; React then swaps in the client value
 * without a hydration mismatch (B-000e). `get` must return a primitive or a
 * cached object — it's called on every render.
 */
export function useClientValue<T>(
  get: () => T,
  subscribe: (onChange: () => void) => () => void = noopSubscribe,
): T | null {
  return useSyncExternalStore(subscribe, get, () => null);
}
