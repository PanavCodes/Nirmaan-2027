/*
 * Device tier (DESIGN §4.8, D-012). Decided once, in one place; components read
 * the tier and never sniff the device themselves.
 */

export type DeviceTier = "full" | "lite" | "reduced";

const TIERS: readonly DeviceTier[] = ["full", "lite", "reduced"];

const isTier = (v: unknown): v is DeviceTier =>
  typeof v === "string" && (TIERS as readonly string[]).includes(v);

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** Browser-only. `?tier=` (CHECKLIST B) or NEXT_PUBLIC_FORCE_TIER (dev) override. */
export function detectDeviceTier(): DeviceTier {
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (isTier(forced)) return forced;
  const envForced = process.env.NEXT_PUBLIC_FORCE_TIER;
  if (isTier(envForced)) return envForced;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";

  const nav = navigator as NavigatorHints;
  const lowCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const saveData = nav.connection?.saveData === true;
  const lowMemory = nav.deviceMemory !== undefined && nav.deviceMemory <= 4;
  const narrow = window.innerWidth < 400;
  return lowCores || saveData || lowMemory || narrow ? "lite" : "full";
}
