/**
 * Runs setup jobs one per idle slot, in the order they were added (D-027), so
 * every section's animation setup isn't one long main-thread task at load.
 * The first sign of the visitor moving runs everything left at once, so nobody
 * scrolls into a section that isn't ready. Jobs must not change page height.
 * html[data-staged] marks the end, for tests that act straight after load.
 */
type Job = () => void;

const INTENT = ["wheel", "touchstart", "pointerdown", "keydown", "scroll"] as const;
const MAX_WAIT_MS = 200; // per job, if the page never goes idle

const jobs: Job[] = [];
let running = false;

const nextSlot = (fn: () => void) => {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: MAX_WAIT_MS });
  else window.setTimeout(fn, 16);
};

function stop() {
  running = false;
  document.documentElement.dataset.staged = "";
  INTENT.forEach((type) => window.removeEventListener(type, flush, true));
}

function flush() {
  stop();
  jobs.splice(0).forEach((job) => job());
}

function tick() {
  if (!running) return;
  jobs.shift()?.();
  if (jobs.length) nextSlot(tick);
  else stop();
}

/** Returns a cancel function for unmount. */
export function stage(job: Job): () => void {
  jobs.push(job);
  if (!running) {
    running = true;
    INTENT.forEach((type) => window.addEventListener(type, flush, { capture: true, passive: true }));
    nextSlot(tick);
  }
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}
