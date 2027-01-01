/**
 * Preloader gate (DESIGN §4.6). The head script decides pre-paint whether the
 * boot overlay plays (`html[data-boot="1"]`): once per session, never on the
 * reduced tier, never on a deep link or another page (the visitor is heading somewhere).
 * The preloader island sets "done" when the hero is being revealed.
 */
export const BOOT_KEY = "nirmaanBooted";
export const BOOTED_EVENT = "nirmaan:booted";

/** Pre-paint script body; must run after the tier script (reads data-tier). */
export function bootScript(): string {
  return `try{var d=document.documentElement;if(d.dataset.tier!=="reduced"&&!location.hash&&location.pathname==="/"&&!sessionStorage.getItem(${JSON.stringify(BOOT_KEY)}))d.dataset.boot="1"}catch(e){}`;
}

const BOOT_MAX_MS = 2500; // never hold the hero longer than this

/** Resolves once the preloader has handed over (immediately if it isn't playing). */
export function whenBooted(): Promise<void> {
  if (document.documentElement.dataset.boot !== "1") return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener(BOOTED_EVENT, () => resolve(), { once: true });
    window.setTimeout(resolve, BOOT_MAX_MS);
  });
}
