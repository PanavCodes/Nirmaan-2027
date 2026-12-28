# HANDOVER.md — Read this at the start of every fresh session

> Rewritten (not appended) at the end of each session via `/handover`. Keep it under ~60 lines.

**Last updated:** 22 Dec 2026 · by: Claude Opus 5.6 (Claude Code, autonomous run)
**Current phase:** Phase 4/5 — built; waiting on accounts, keys and organiser data
**Next task:** **T-26c Deploy** (needs the user's Vercel account), then run `pnpm eval:chat` once there is an API key (T-29)

## State of the project

- Planning kit + Next.js app at the repo root. Git `main`, one commit per task (`T-xx: …`); T-01–T-28 and T-30 done; T-29 is written but not run. No Vercel project yet.
- **Remote:** `origin` = github.com/PanavCodes/Nirmaan-2027 — it is **PUBLIC** and holds `main` through T-30 (pushed 22 Dec 2026; ask before pushing new work), including `src/fonts/*.woff2` — pushed on the user's say-so despite the font-licence risk (D-015); making it private remains advisable.
- **Attribution (user's rule, 22 Dec 2026):** PanavCodes must be the repo's only contributor. Commits are authored as `Panav Khungar <230622925+PanavCodes@users.noreply.github.com>` (repo-local git config) with **no `Co-Authored-By` trailer**. History was rewritten and force-pushed to apply this; the pre-rewrite history is in the local branch `backup/pre-author-rewrite` (never push it).
- User authorised an autonomous run through the ROADMAP ("continue do everything and committing"); stop only for things needing them: Vercel account/domain (T-26c), Anthropic API key (Q12), organiser data (T-31–T-33).
- Launch target: **28 Dec 2026**. Round 1 opens **1 Jan 2027, 12:00 PM IST**.

## What works

- T-01–T-03: Next 16.5.3 + React 19.3, TS strict, Tailwind 4 tokens (`src/styles/tokens.css`), surfaces `surface-ink|ink-2|paper` with contextual text colours (`text-text|muted|link|status-done|accent|award`, D-014), fonts via next/font (CLS 0).
- T-04: `src/content/*` (zod-parsed at build; bad content fails the build). UI microcopy in `copy.ts` (D-016). Unconfirmed values → `unconfirmed: true`.
- T-05: `lib/time.ts` (IST formatting, `stageStatus`, countdown — all take explicit `now`), `lib/gsap.ts` (only plugin registration point), `lib/device-tier.ts` + `DeviceTierProvider` (`html[data-tier]`, `?tier=` override).
- T-06: all 13 sections as server components (`components/sections/*`), UI primitives in `components/ui/*` (`Section`, `NodeLabel`, `ButtonLink` with `size` prop, `Unconfirmed`, `StageStatusBadge` via `useClientValue`). JS-off works (native `<details>` for mobile menu + FAQ).
- T-07: `pnpm test:e2e` — Playwright on a prod build at :3100, desktop 1440 + mobile 360, smoke + axe (0 violations) + reduced-motion. Locally uses installed Edge (D-017). `pnpm test:unit` — 13 node:test tests.
- T-08: `components/motion/smooth-scroll-provider.tsx` — Lenis on full tier only, gsap.ticker-driven, own anchor handler (D-018), `useLenis()`.

- T-09: motion islands in `components/motion/` (split-reveal on all h2s; counter/magnetic/tilt-card/marquee built, applied in T-18/T-20/T-24).
- T-10: `StatusBadge` + live `NodeLabel` (queued → running → done on scroll; SSR = done). Labels passed as props — client islands must never import `@/content`.
- T-11: nav islands — solid after 80px, hide/show, progress wire, active underline + aria-current, mobile overlay dialog (focus trap). `scrollToHash()` is the one way to scroll to an anchor.
- T-12: hero canvas (`lib/node-graph.ts` engine, zero per-frame allocations proven by unit test; `pnpm test:perf` = 58fps @4× throttle).
- T-13: title intro; head script sets `html[data-tier]` pre-paint via serialised `detectDeviceTier` (keep it self-contained, D-020). LCP trade-off to measure in T-26b.
- T-14: countdown + DeadlineSwitch (shared `useNowSeconds` clock; tests use Playwright `page.clock` — frozen via `setFixedTime` when asserting exact values).
- T-15: desktop page wire + packet (`page-wire.tsx`), built from node-label positions; labels run at the packet line (`PACKET_LINE` in `lib/motion.ts`).
- T-16: brief strike-list (pinned scrub desktop, per-item mobile; D-021). T-17: pipeline (horizontal pinned track on full desktop chosen **pre-paint in CSS** via the `tier-full:` variant, D-022). Pins use `centredPinStart()` + `ScrollTrigger.sort()`.
- T-18: two-row velocity ticker. T-19: problems — locked graph with scramble; released cards + native `<dialog>` drawers, gated by **build time** (D-023), checked with a dev-only fixture (`next-dev-fixtures` launch config). T-20: prizes counters, podium entrance, spark.
- T-21: team-size radiogroup + chip stagger + condition node. T-22: partner tiles, venue blueprint map with opt-in Google iframe (D-024; CSP needs `frame-src https://www.google.com`).
- T-23: FAQ — one markup for JS/no-JS (`faq-board.tsx`): filters with counts, single-open accordion (grid-rows trick, `inert` when closed), `#faq-<id>` deep links, FAQPage JSON-LD.
- T-24: final CTA — the button is a plain `target=_blank` link (opens synchronously); `RunWorkflow` animates the 5-node graph on click. Footer wordmark reveal.
- T-25: preloader = CSS keyframes gated pre-paint by `html[data-boot]` (`lib/boot.ts`, D-025), hero intro waits for `whenBooted()`; custom cursor (native pointer kept); ink↔paper `SectionSeams` (sections must be `position: relative`); mobile `RegisterPill`.
- T-26: metadata, share image + apple icon (`next/og`, D-026), Event JSON-LD, robots, sitemap, 404. Site URL from `NEXT_PUBLIC_SITE_URL` (`lib/site-url.ts`).
- T-26b: below-the-fold sections set up in stages (`StagedTier`, D-027). **Never wrap a section that pins** (B-012). Tests acting right after load wait for `html[data-staged]`.
- T-27: `/api/chat` (`lib/chat/*`, D-028): no key or `CHAT_ENABLED=false` → 503. Tested against a fake model server (`tests/unit/chat.test.ts`), never yet the real model.
- T-28: `components/chat/*`. Opens from the launcher, any `[data-open-bot]` link, or `openBot({prefill})`; sets `html[data-chat-open]`. Bot unavailable → related FAQs.
- The user's Windows has animations off, so they get the reduced tier: give them links with `?tier=full` (B-013).
- Countdown = dot clock (D-030): engine in `lib/dot-clock.ts`, tests read its `data-value`.
- D-031: brief is a tickable list (no pin); partners have logos and `about`.
- D-033: `CF_PAGES=1` makes a static export for Cloudflare Pages (no chat endpoint); settings in README. D-034: `WORKERS_CI=1` does the same for a Cloudflare Worker (`wrangler.jsonc`), live at sparc.nirmaan27.workers.dev and deployed on every push to `main`; its address is `WORKER_URL` in `lib/site-url.ts`.
- D-032: hero countdown runs to the problem statement release (1 Jan 2027, 12:00 PM IST, confirmed), two lines on phones.
- Purple theme since D-029: same token names (`signal` = lilac CTA, `blueprint` = violet wires), new values in `tokens.css`, `lib/brand.ts` and `icon.svg`.
- T-30: `lib/analytics.ts` `track()`; the Vercel script loads only on Vercel. Custom events may need a paid Vercel plan: check when deploying.

## What's in progress / half-done

- **T-29:** `tests/chat-evals.json` + `pnpm eval:chat` are ready; all 15 must pass before launch. Needs `ANTHROPIC_API_KEY` in `.env.local` (Q12).
- **T-26b leftovers:** Lighthouse and a real-phone test need the deployed URL.

## Known problems

- Hero 3D infinity (D-036): eases off by itself on slow devices; still worth a look on a budget Android.
- See BUGS.md. The repo is public but the font licence (ITF, D-015) forbids redistributing the font files.
- Initial JS is ~235 KB gzip vs the PRD's 180 KB. Loading some GSAP plugins on demand would cut it, but means editing the protected registration in `lib/gsap.ts`: ask first (D-027).
- This machine reports `prefers-reduced-motion` → always tier "reduced" here; test motion with `?tier=full` (B-004).
- Local e2e runs 2 workers: more starves rAF in headless Edge (B-008). Perf numbers only via `pnpm test:perf`. Full suite 200 passed / 22 skipped (viewport-specific), ~5 min; unit 48. Tests that don't test the preloader set `sessionStorage.nirmaanBooted` via `addInitScript`.
- Cosmetic: during the brief/pipeline pins the page wire's spur into that section's node label scrolls away from the (pinned) label. Left as is.
- **Problem statements need a redeploy at release** (1 Jan 2027 12:00 PM IST) — PRD Q16.

## Waiting on organisers (blocks some tasks, not the build)

- Q4 problem statement text (add at release, never earlier: the repo may be public) · Q7 logo permission · Q9 domain · Q10 Unstop link · Q12 chatbot API key/budget — PRD.md §9.
- Answered 27 Dec 2026: see the end of PRD.md §9. New submission details stay off the site until after 1 Jan. Say nothing about food.

## Gotchas for the next session

- Context7 isn't loaded: check APIs in `node_modules/<pkg>/dist/*.d.ts`; Next docs in `node_modules/next/dist/docs/`.
- Never pass display/size utilities to a component that sets its own (Tailwind order ≠ class order, B-005).
- Never stack `opacity-*` on `text-muted` (fails AA on paper, B-006).
- Never put Tailwind `translate-*/rotate-*/scale-*` on an element GSAP animates — GSAP sets `translate: none` (B-010).
- pnpm refuses packages published in the last day and may add an exception to `pnpm-workspace.yaml` by itself: revert that and pick an older version.
- Only run tools that are in `node_modules/.bin` — `npx` fetches anything else (B-009).
- Playwright `evaluate` callbacks can't close over test variables — pass them as arguments.
- Status/countdown/time-dependent UI must render nothing time-based on the server (`useClientValue`).
- `typecheck` runs `next typegen` first (B-001). `next dev` rewrites a block in `AGENTS.md` — committed on purpose.
- Cache Components is deliberately OFF (D-013).
- Scratch helper `log-task.mjs` (session scratchpad) ticks ROADMAP and writes DIFFS/MODELS/BUGS rows; it may be gone in a new session — edit the docs by hand if so.

## Ideas parked (don't do unless asked)

- Builder pass ticket (v2), winners page (v2), India map of participating colleges (v2).
