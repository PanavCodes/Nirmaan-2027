/*
 * Device tier (DESIGN §4.8, D-012). Decided once, in one place; components read
 * the tier and never sniff the device themselves.
 */

export type DeviceTier = "full" | "lite" | "reduced";

/**
 * For gsap.matchMedia() blocks that need no viewport condition. Don't test
 * prefers-reduced-motion there: the tier already covers it (live changes too),
 * and a second check makes `?tier=full` only half work.
 */
export const ANY_VIEWPORT = "(min-width: 0px)";

/**
 * Browser-only. `?tier=` (CHECKLIST B) or NEXT_PUBLIC_FORCE_TIER (passed in)
 * override. Deliberately self-contained — no imports, no outer variables — so
 * `tierScript()` can serialise this exact function into the pre-paint <head>
 * script (D-020) and the inline and React tiers can never disagree.
 */
export function detectDeviceTier(envForced?: string): DeviceTier {
  // No inner functions: bundlers may wrap them in helpers (e.g. esbuild keepNames
  // → __name) that don't exist inside the serialised script.
  const query = new URLSearchParams(window.location.search).get("tier");
  if (query === "full" || query === "lite" || query === "reduced") return query;
  if (envForced === "full" || envForced === "lite" || envForced === "reduced") return envForced;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const lowCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const saveData = nav.connection?.saveData === true;
  const lowMemory = nav.deviceMemory !== undefined && nav.deviceMemory <= 4;
  const narrow = window.innerWidth < 400;
  return lowCores || saveData || lowMemory || narrow ? "lite" : "full";
}

/** Pre-paint script body: sets `html[data-tier]` before first paint. */
export function tierScript(envForced = process.env.NEXT_PUBLIC_FORCE_TIER ?? ""): string {
  return `try{document.documentElement.dataset.tier=(${detectDeviceTier.toString()})(${JSON.stringify(envForced)})}catch(e){}`;
}
