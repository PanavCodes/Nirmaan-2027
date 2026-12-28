# BUGS.md — Ledger of bugs, hallucinations and regressions

Add an entry whenever: something breaks, the AI invents an API/package/prop that doesn't exist, a fix regresses something else, or an edge case surprises us. The point is to **stop the same mistake twice** — the AI reads this before working.

Format:
```
### B-0XX · DD Mon YYYY · [bug | hallucination | regression | edge-case] · status: open | fixed (commit) | wontfix
**Symptom:**
**Cause:**
**Fix:**
**Guard:** (test, lint rule, or CONSTRAINTS line added so it can't recur)
**Model:** (which model introduced / fixed it)
```

---

## Pre-loaded: known AI pitfalls for this stack (read before coding)

### B-000a · known · hallucination risk · GSAP plugin imports
AI often writes `import { ScrollTrigger } from "gsap/all"` everywhere, imports from a "gsap-trial"/"club" package, or calls `gsap.registerPlugin` in every component. **Correct:** import plugins in `src/lib/gsap.ts` only (`import { ScrollTrigger } from "gsap/ScrollTrigger"`, etc.), register once, re-export.

### B-000b · known · hallucination risk · Lenis package name
Old tutorials use `@studio-freight/lenis` or `@studio-freight/react-lenis`. The current package is **`lenis`** (with `lenis/react` if needed). Verify with `pnpm view lenis version`.

### B-000c · known · edge-case · ScrollTrigger + Lenis desync
Symptom: pins jump, triggers fire late. Cause: Lenis running its own rAF while ScrollTrigger listens to native scroll. Fix: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`.

### B-000d · known · edge-case · pinned sections + fonts/images loading late
Symptom: pin positions wrong after fonts load. Fix: `document.fonts.ready.then(() => ScrollTrigger.refresh())`; give images explicit dimensions.

### B-000e · known · edge-case · hydration mismatch from time
Symptom: React hydration error on countdown/statuses. Cause: `Date.now()` in render on server and client. Fix: render static server value, update in `useEffect`.

### B-000f · known · edge-case · popup blocked on Run-workflow CTA
Cause: `window.open` called after an `await`/timeline `onComplete`. Fix: open synchronously first, animate after.

### B-000g · known · edge-case · iOS Safari `100vh` + address bar
Use `svh`/`dvh`. Chat sheet uses `100dvh` so the keyboard doesn't cover the input.

### B-000h · known · hallucination risk · Next.js App Router APIs
AI mixes Pages Router APIs (`getStaticProps`, `next/router`, `_app.tsx`) into App Router. Use `next/navigation`, route handlers (`app/api/*/route.ts`), `generateMetadata`/`metadata` exports.

### B-000i · known · hallucination risk · Anthropic SDK
Use `client.messages.stream({...})` or `messages.create({ stream: true })` from `@anthropic-ai/sdk`. Don't invent methods like `client.chat.completions` (that's OpenAI's API shape). Model id comes from env `CHAT_MODEL`.

### B-000j · known · edge-case · SplitText + responsive
Split lines break on resize. Use `autoSplit: true` with the `onSplit` callback returning the animation (GSAP 3.13+), or revert and re-split on resize.

---

## Log

### B-001 · 21 Dec 2026 · edge-case · status: fixed (T-01)
**Symptom:** `pnpm typecheck` (plain `tsc --noEmit`) fails on a clean checkout: `Cannot find name 'LayoutProps'`.
**Cause:** Next 16 route helper types (`LayoutProps`, `PageProps`) are generated into `.next/types` by build/dev, so they don't exist before the first build.
**Fix:** `typecheck` script is `next typegen && tsc --noEmit`.
**Guard:** CHECKLIST A runs `pnpm typecheck` (which now generates types first).
**Model:** Claude Opus 5.5

### B-002 · 21 Dec 2026 · edge-case · status: open (watch)
**Symptom:** `create-next-app@16.5.3` installs `eslint@10`, but `eslint-config-next`'s plugins (`eslint-plugin-react`, `-jsx-a11y`, `-import`) declare peers up to eslint 9 → pnpm peer warning.
**Cause:** upstream plugins lag eslint 10.
**Fix:** none needed yet — `pnpm lint` runs clean. If lint crashes or rules silently stop firing, pin `eslint@^9` (already allow-listed).
**Model:** Claude Opus 5.5

### B-003 · 21 Dec 2026 · edge-case · status: wontfix (env)
**Symptom:** `corepack enable pnpm` → `EPERM ... C:\Program Files\nodejs\pnpx` on this Windows machine.
**Cause:** corepack writes shims into the Node install folder, which needs admin.
**Fix:** `npm i -g pnpm` (installed pnpm 12.30.1; `package.json` pins `packageManager: pnpm@12.30.1`).
**Model:** Claude Opus 5.5

### B-004 · 21 Dec 2026 · edge-case · status: wontfix (env)
**Symptom:** On the dev machine the site always runs the `reduced` tier — no animations visible.
**Cause:** Windows has animation effects off, so the browser reports `prefers-reduced-motion: reduce` (correct behaviour, not a bug in the site).
**Fix:** when testing motion here, append `?tier=full` (or `lite`).
**Guard:** reduced path is the default here, so it's exercised constantly; CHECKLIST B still requires checking `?tier=full`.
**Model:** Claude Opus 5.5

### B-005 · 21 Dec 2026 · bug · status: fixed
**Symptom:** At 360px the nav's "Ask NirmaanBot" button still showed and the Register button wrapped, despite `className="hidden lg:inline-flex"` passed to `ButtonLink`.
**Cause:** `ButtonLink`'s base classes include `inline-flex`; Tailwind utilities of equal specificity resolve by stylesheet order, not by order in `class`, so a caller's `hidden` can't reliably beat the base `inline-flex`.
**Fix:** `ButtonLink` takes a `size` prop instead of size overrides, adds `whitespace-nowrap`; responsive visibility is done on a wrapper element.
**Guard:** comment in `button-link.tsx`; never pass display/size utilities to a component that sets its own.
**Model:** Claude Opus 5.5

### B-006 · 21 Dec 2026 · bug · status: fixed
**Symptom:** axe `color-contrast` (serious) on the "ran in 0.42s" part of node labels on paper sections.
**Cause:** `text-muted` plus `opacity-70` — muted-on-paper is 5.1:1, dimming it drops below 4.5:1.
**Fix:** removed the opacity; muted is the floor for small text.
**Guard:** `tests/e2e/a11y.spec.ts` (axe at both tiers, both viewports). Never stack opacity on `text-muted`.
**Model:** Claude Opus 5.5

### B-007 · 21 Dec 2026 · bug · status: fixed
**Symptom:** console error "Failed to load resource: 404" on every page load.
**Cause:** the scaffold's `favicon.ico` was removed in T-01 and nothing replaced it, so the browser's default `/favicon.ico` request 404s.
**Fix:** `src/app/icon.svg` (Next emits `<link rel=icon>`); T-26 adds the full icon set.
**Guard:** smoke spec "no console errors on load and full scroll".
**Model:** Claude Opus 5.5

### B-008 · 21 Dec 2026 · flaky · status: fixed (env)
**Symptom:** e2e flakes under parallel runs: one `browserContext.newPage: … has been closed`, and in T-11 scroll-driven nav tests timing out (`aria-current` never set, a tween frozen at opacity 0.486), while the same tests pass alone and the site works in a real browser.
**Cause:** with 4 local headless Edge workers, measured `requestAnimationFrame` runs at ~1 fps for the first ~2 s after load (61 fps afterwards) — GSAP ticker, Lenis and ScrollTrigger all starve.
**Fix:** `workers: 2` locally (CI unchanged), `expect.timeout` 10 s, and nav tests wait for `html.lenis` (islands hydrated) before interacting.
**Guard:** comment in `playwright.config.ts`. If flakes return, measure rAF before touching site code.
**Model:** Claude Opus 5.5

### B-009 · 22 Dec 2026 · process · status: noted
**Symptom:** during T-16 `npx prettier --write` was run on two files. Prettier is not a project dependency, so npx fetched it into the global npx cache and ran it.
**Cause:** assumed a formatter was installed without checking `package.json`.
**Fix:** nothing entered the repo or `package.json`; the only effect was line-wrapping at 80 columns in `brief-section.tsx` / `brief-strike.tsx` (reviewed). Formatting is by hand + eslint only.
**Guard:** never run `npx <tool>` for a tool not in `node_modules/.bin` (check first); DEPENDENCIES.md applies to tools run, not just packages installed.
**Model:** Claude Opus 5.5

### B-010 · 22 Dec 2026 · ui · status: fixed
**Symptom:** (caught before commit) 1st-place podium card would lose its raised position as soon as GSAP animated it; separately, podium amounts sat at ₹0 inside cards already on screen.
**Cause:** Tailwind v4 `translate-*` utilities use the CSS `translate` property; GSAP writes `translate: none` when it takes over an element's transform. And each Counter triggered on its own line (top 85%), below the card's entrance trigger.
**Fix:** raise with margin (`md:mb-6`); Counter `scope` prop so podium counts share the podium's trigger.
**Guard:** never use Tailwind translate/rotate/scale utilities on an element GSAP animates — put static offsets on a parent or use margin. e2e `prizes.spec.ts` checks 1st sits highest and counts with the podium just inside the viewport.
**Model:** Claude Opus 5.5

### B-011 · 22 Dec 2026 · tests · status: fixed
**Symptom:** adding `tests/unit/seo.test.ts` made the hero-canvas "allocates nothing per frame" test fail about 2 runs in 3 (8.1–8.9 B/frame against a limit of 8), with the engine unchanged.
**Cause:** `--test-isolation=none` ran every unit file in one process, so the heap measurement included other files' work. Plain process isolation hid it differently: children don't inherit `--expose-gc`, so the test was skipped.
**Fix:** the test turns on `gc()` itself (`v8.setFlagsFromString` + `vm`), and each file runs in its own process. No skip condition remains.
**Guard:** `test:unit` must report `skipped 0`.
**Model:** Claude Opus 5.6

### B-012 · 22 Dec 2026 · ui · status: fixed
**Symptom:** (caught before commit) with staged setup, clicking "FAQ" in the nav within about a second of load scrolled to the wrong place; three other specs failed the same way.
**Cause:** the brief and pipeline pins were set up late. Pins add page height, so the scroll target moved while the page was already scrolling to it.
**Fix:** sections that pin are never staged (D-027). Tests that use an island straight after load wait for `html[data-staged]`.
**Guard:** smoke spec "nav link scrolls its section into view", which deliberately doesn't wait. A new pinned section must not be wrapped in `<StagedTier>`.
**Model:** Claude Opus 5.6

### B-013 · 22 Dec 2026 · ui · status: fixed
**Symptom:** the user opened the review link and saw no animations. `?tier=full` only brought back some of them.
**Cause:** Windows "Show animations" is off on their computer, so browsers report reduced motion and the site correctly picks the reduced tier. But six islands and some CSS tested `prefers-reduced-motion` a second time, on top of the tier, so the override half worked.
**Fix:** the tier is the only switch. Islands use `ANY_VIEWPORT` when they need no viewport condition; the CSS media rules skip an explicit full/lite tier; `motion-reduce:` became the `calm:` variant. Default behaviour for reduced-motion visitors is unchanged.
**Guard:** e2e `reduced-motion.spec.ts` "?tier=full plays everything even when the device asks for less motion". Don't query `prefers-reduced-motion` in an island.
**Model:** Claude Opus 5.6

### B-014 · 22 Dec 2026 · ui · status: fixed
**Symptom:** the user couldn't get "click the background to add nodes" any more, and tapping did nothing in Safari on their iPhone.
**Cause:** three things. The purple theme made a visitor's wires the same dim violet as the background ones. The effect only ran on the full tier, and many phones get lite. Taps on text were ignored, and text covers most of the hero on a phone.
**Fix:** a visitor's node and wires are bright lilac; taps work on every tier (lite runs the graph only while the node is alive, reduced shows it without movement); only links and buttons are excluded.
**Guard:** e2e `hero-canvas.spec.ts` "a tap adds a bright node…" on full, lite and reduced. The user confirmed it on an iPhone 18 Pro Max (iOS 27.2, Safari).
**Model:** Claude Opus 5.6

### B-015 · 22 Dec 2026 · ui · status: fixed
**Symptom:** the user saw the hero's white dots on their iPhone (and PC), but frozen.
**Cause:** the lite tier drew a still picture. Safari on iPhone caps `hardwareConcurrency` at 4 or less, so `lowCores` puts every iPhone in lite, however fast it is. On the PC, Windows "Show animations" is off (reduced tier, as in B-013), which stays still by design.
**Fix:** the graph runs on lite too; it still pauses off-screen and in hidden tabs.
**Guard:** e2e "a phone that reports few cores (every iPhone) still gets moving dots". Don't treat a low core count as proof of a slow phone.
**Model:** Claude Opus 5.6

### B-016 · 22 Dec 2026 · ui · status: fixed
**Symptom:** the user saw glitches in the FAQ when opening questions and switching filters.
**Cause:** two things. The filter used GSAP Flip with `absolute: true`: for half a second every question left the flow, so the list was 1px high, the page below jumped up and back, and questions flew over the "Still stuck?" card. Quick switching stacked these. Separately, every change of page height made the page wire re-sample its whole path 200ms later, which froze the page (about 1s with 4× CPU slowdown) although no node had moved.
**Fix:** the list takes its new layout at once; only moved or new questions fade in with a 12px rise. The wire skips the rebuild when its path is unchanged, and measures the pinned pipeline from its pin start, so its shape no longer depends on the scroll position.
**Guard:** e2e "switching filters quickly never collapses the list…" and "opening a FAQ answer doesn't measure the whole wire again". Don't use Flip `absolute` on a list that has content below it.
**Model:** Claude Opus 5.6

### B-017 · 22 Dec 2026 · ui · status: fixed
**Symptom:** found in a check of the whole site: on computers, menu links stopped 80px too early; between 640 and 1023px wide the page could be dragged 7px sideways; at 320px wide the locked problem cards were 17px wider than the screen.
**Cause:** current Lenis subtracts each target's own `scroll-margin`, and we passed an offset as well. The bigger countdown's canvas (D-032) overhangs its digits past the screen edge. The cards' block characters can't wrap, and an `auto` grid column grows with them.
**Fix:** no Lenis offset; the hero clips sideways; the cards' column is `minmax(0, 1fr)` and the characters are cut off.
**Guard:** smoke spec "anchor links stop just below the nav" and "nothing sticks out sideways at in-between widths". Compare `scrollWidth` with the real width, not `innerWidth`: on phones that grows with the overflow.
**Model:** Claude Opus 5.6

### B-018 · 28 Dec 2026 · ui · status: fixed
**Symptom:** a box added by a click right after load could vanish at once; the "a tap adds a bright node" tests failed about 1 run in 5, also before the 3D infinity (D-036).
**Cause:** the size observer always fires once at the start, and 150ms later the graph was rebuilt although its size hadn't changed.
**Fix:** `resize()` in `hero-canvas.tsx` stops when the size is the same.
**Guard:** e2e `hero-canvas.spec.ts` "a tap adds a bright node…", repeated 6 times without a failure.
**Model:** Claude Opus 5.6

### B-019 · 28 Dec 2026 · deploy · status: fixed
**Symptom:** right after a deploy the live page showed "This page couldn't load", and kept doing so in that browser.
**Cause:** for a few seconds new files answer 404. `public/_headers` marked everything under `/_next/static/` as `immutable` for a year, 404s included, so the browser kept the 404.
**Fix:** 5 minutes instead of a year, and a `deploymentId` per Cloudflare release, which gives every file a new address.
**Guard:** never put `immutable` on a path rule in `_headers`.
**Model:** Claude Opus 5.6
