# ROADMAP.md — Atomic tasks, one per prompt

**How to use:** Run `/next`. The AI takes the **first unchecked task**, plans it, waits for "go", builds it, runs `/verify`, logs it in DIFFS.md, ticks the box here, and stops.
Each task lists: **Done when** (acceptance) and **Files** (expected scope). If a task grows beyond its files, split it — add `T-xxa`, `T-xxb`.

Target: launch **Sat 28 Dec 2026**; bot + polish by **31 Dec**.

---

## Phase 0 — Foundation (Day 1–2: 21–22 Dec)

- [x] **T-01 Scaffold.** `create-next-app` (TS, App Router, ESLint, `src/`, `@/` alias, pnpm). Remove boilerplate. Add scripts `typecheck`, `test:e2e`. Commit.
  Done when: `pnpm build` passes; blank page renders "Nirmaan '27".  Files: project root.
- [x] **T-02 Tailwind v4 + tokens.** `tokens.css` from DESIGN.md §2; `@theme` mapping; blueprint grid + noise utilities; `.js/.no-js` base rules.
  Done when: a test div using `bg-ink text-paper font-display` renders right.  Files: `src/styles/*`, `layout.tsx`.
- [x] **T-03 Fonts.** Self-host Clash Display + General Sans (woff2 in `public/fonts`), `next/font` for JetBrains Mono + Tiro Devanagari (subset). CSS vars `--font-display/body/mono/deva`.
  Done when: no layout shift on load (CLS 0 on hero text); fonts in Network tab are woff2 and preloaded only for display/body.  Files: `layout.tsx`, `public/fonts`.
- [x] **T-04 Content layer.** `src/content/schema.ts` + all content files mirroring CONTENT.md exactly (⚠️ items with `unconfirmed: true`); `index.ts` validates.
  Done when: build fails if you break a date format; `content` is fully typed.  Files: `src/content/*`.
- [x] **T-05 Lib utilities.** `lib/time.ts` (nowIST, stageStatus, formatINR, formatDateIN, countdownParts) with unit-like tests in a small script or Playwright `test()`; `lib/gsap.ts` (register plugins once); `lib/device-tier.ts` + provider.
  Done when: stageStatus returns correct status for 5 fixture dates.  Files: `src/lib/*`.
- [x] **T-06 Static skeleton of all sections.** Every section from PRD §5 as a server component with real content, semantic HTML, anchors, correct order, dark/light backgrounds. **No animation yet.**
  Done when: whole page is readable with JS disabled; all anchors scroll; Lighthouse a11y ≥ 95.  Files: `components/sections/*`, `components/ui/*`, `page.tsx`.
- [x] **T-07 Playwright baseline.** smoke, a11y (axe), reduced-motion specs.
  Done when: `pnpm test:e2e` green.  Files: `tests/e2e/*`, `playwright.config.ts`.

## Phase 1 — Motion foundation (Day 3: 23 Dec)

- [x] **T-08 Smooth scroll provider.** Lenis + GSAP ticker + ScrollTrigger sync; disabled in reduced/lite; anchor links via `lenis.scrollTo`.
- [x] **T-09 Generic motion islands.** `split-reveal`, `counter`, `magnetic`, `tilt-card`, `marquee` — each with reduced-motion path. Apply split-reveal to all section headings.
- [x] **T-10 NodeLabel + StatusBadge components** (with CSS keyframe pulse) on every section.
- [x] **T-11 Nav behaviours.** Hide/show on scroll, active-section sliding underline (Flip), progress wire, mobile overlay menu with focus trap.

## Phase 2 — Signature moments (Day 4–6: 24–26 Dec)

- [x] **T-12 Hero canvas.** Node graph per DESIGN §5.2: drift, wires, packets, pointer attraction, tap-to-spawn (max 5), pause off-screen/hidden, DPR cap, tier-aware node count, static frame for reduced.
  Done when: 60fps on desktop, ≥ 50fps with 4× CPU throttle in DevTools; 0 allocations per frame in the hot loop (reuse arrays).
- [x] **T-13 Title morph.** निर्माण stroke draw → NIRMAAN line rise → '27 typed + caret. ≤ 2.2s total; skipped to final in reduced.
- [x] **T-14 Countdown.** Rolling digits, IST target from content, SSR-safe, "closed" state switch.
- [x] **T-15 Page wire + packet.** SVG path through section anchors, DrawSVG + MotionPath scrub, node status flips, resize-safe. Desktop only; mobile uses nav progress wire.
- [x] **T-16 Brief strike-list.** Pinned scrub on desktop; per-item on mobile; collapse into single node (Flip); counter 10 → 0.
- [x] **T-17 Pipeline.** Horizontal pinned scrub (desktop) / vertical (mobile); live statuses; packet; node expansion; run-log lines.
- [x] **T-18 Ticker.** Two rows, velocity-reactive speed + skew, hover pause.

## Phase 3 — Remaining sections (Day 6–7: 26–27 Dec)

- [x] **T-19 Problems section.** Locked state with scramble text + release time; released state cards with tilt + drawer/bottom sheet; "Ask NirmaanBot about PS-0X" hook (no-op until T-27).
- [x] **T-20 Prizes.** Total counter, podium entrance order 3→2→1, spark burst, special awards row.
- [x] **T-21 Eligibility widget.** Segmented 1–3 control with avatar nodes + captions; chips; condition diamond branches.
- [x] **T-22 Partners + Venue.** Integration-style tiles; blueprint map SVG with pin; "Load interactive map" swap.
- [x] **T-23 FAQ.** Tabs with counts + Flip filtering; accessible accordion (button/aria-expanded/region); deep links `#faq-<id>`; FAQPage JSON-LD.
- [x] **T-24 Final CTA + footer.** Run-workflow button (open first, then animate); footer wordmark reveal; back-to-top.
- [x] **T-25 Global extras.** Custom cursor (fine pointer only), preloader (once per session), section clip-path transitions, sticky mobile register pill.

## Phase 4 — Launch readiness (Day 7–8: 27–28 Dec) 🚀

- [x] **T-26 SEO & share.** Metadata, `opengraph-image.tsx`, JSON-LD Event, robots, sitemap, favicon.
- [x] **T-26b Performance pass.** Bundle analysis, dynamic imports, image/font audit, Lighthouse mobile ≥ 85, CLS ≤ 0.05; real phone test.
- [ ] **T-26c Deploy.** Vercel project, env vars, domain (Q9), production smoke test. **LAUNCH.**

## Phase 5 — NirmaanBot (Day 8–10: 28–31 Dec)

- [x] **T-27 Chat API.** `/api/chat` with zod, kill switch, rate limit, knowledge builder, system prompt w/ caching, streaming.
- [x] **T-28 Chat UI.** Launcher (lazy), panel/sheet, streaming render, suggested chips, PS pre-fill, sessionStorage, errors + FAQ fallback, a11y (focus, Esc, aria-live).
- [ ] **T-29 Chat evals.** `tests/chat-evals.json` + `scripts/eval-chat.ts`; all 15 pass. *(Set and runner written; the run needs `ANTHROPIC_API_KEY`, Q12.)*
- [x] **T-30 Analytics events.** `register_click{location}`, `bot_open`, `bot_message`, `bot_feedback`, `faq_open{id}`.

## Phase 6 — Content drops & post-launch

- [ ] **T-31 Problem statements drop (≈1 Jan).** Fill `problem-statements.ts` from organisers; run evals; verify unlock at release time.
- [ ] **T-32 Resolve Open Questions** as answers arrive (each answer = content edit + DIFFS entry).
- [ ] **T-33 Finalist logistics block** (after 24 Jan): reporting time, what to bring.
- [ ] **T-34 (v2) Winners + jury page** modelled on OpenAI Build Week grid.
- [ ] **T-35 (v2) Shareable "Builder pass"** image (Wispr-style ticket) via `next/og`.
