# HANDOVER.md — Read this at the start of every fresh session

> Rewritten (not appended) at the end of each session via `/handover`. Keep it under ~60 lines.

**Last updated:** 22 Dec 2026 · by: Ayaan + Claude Opus 5.5 (Claude Code)
**Current phase:** Phase 3 — Sections
**Next task:** **T-21 Eligibility widget** (see ROADMAP.md)

## State of the project

- Planning kit + Next.js app at the repo root. Local git repo (`main`), not pushed; one commit per task (`T-xx: …`). No Vercel project yet.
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
- `lib/bot-events.ts`: `openBot({prefill})` dispatches `nirmaanbot:open` — the chat widget (T-27) must listen for it. Until then "Ask NirmaanBot" buttons are no-ops.

## What's in progress / half-done

- (nothing)

## Known problems

- See BUGS.md. **Repo must stay private** (ITF font licence, D-015).
- This machine reports `prefers-reduced-motion` → always tier "reduced" here; test motion with `?tier=full` (B-004).
- Local e2e runs 2 workers: more starves rAF in headless Edge (B-008). Perf numbers only via `pnpm test:perf`. Full suite ≈ 110 tests, ~4–5 min.
- Cosmetic: during the brief/pipeline pins the page wire's spur into that section's node label scrolls away from the (pinned) label. Revisit in T-26b if it reads as a bug.
- **Problem statements need a redeploy at release** (1 Jan 2027 12:00 PM IST) — PRD Q16.

## Waiting on organisers (blocks some tasks, not the build)

- Q1 registration close time · Q2 finale time · Q3 fee · Q4 problem statements · Q7 partner logos · Q9 domain · Q10 Unstop link · Q11 socials · Q12 chatbot API key/budget — PRD.md §9.

## Gotchas for the next session

- Context7 isn't loaded: check APIs in `node_modules/<pkg>/dist/*.d.ts`; Next docs in `node_modules/next/dist/docs/`.
- Never pass display/size utilities to a component that sets its own (Tailwind order ≠ class order, B-005).
- Never stack `opacity-*` on `text-muted` (fails AA on paper, B-006).
- Never put Tailwind `translate-*/rotate-*/scale-*` on an element GSAP animates — GSAP sets `translate: none` (B-010).
- Only run tools that are in `node_modules/.bin` — `npx` fetches anything else (B-009).
- Playwright `evaluate` callbacks can't close over test variables — pass them as arguments.
- Status/countdown/time-dependent UI must render nothing time-based on the server (`useClientValue`).
- `typecheck` runs `next typegen` first (B-001). `next dev` rewrites a block in `AGENTS.md` — committed on purpose.
- Cache Components is deliberately OFF (D-013).
- Scratch helper `log-task.mjs` (session scratchpad) ticks ROADMAP and writes DIFFS/MODELS/BUGS rows; it may be gone in a new session — edit the docs by hand if so.

## Ideas parked (don't do unless asked)

- Builder pass ticket (v2), winners page (v2), India map of participating colleges (v2).
