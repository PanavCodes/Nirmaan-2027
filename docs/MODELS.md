# MODELS.md — Which model built (or should build) what

Different models have different strengths and different blind spots. Tracking this tells you whom to blame — and whom to re-ask — when a subsystem breaks.

## 1. Recommended assignment

| Work | Recommended | Why |
|---|---|---|
| Planning, architecture, tricky refactors, debugging pins/scroll sync | Claude Opus 5.5 (in Claude Code) | Deepest reasoning; best at holding the whole doc set in mind |
| Day-to-day component building (T-06, T-09, T-19–T-24) | Claude Sonnet 5.5 | Fast, strong at React/Tailwind, cheaper per task |
| Hero canvas math, pipeline scroll choreography (T-12, T-15–T-17) | Claude Opus 5.5 | Geometry + performance + GSAP edge cases |
| Copy tweaks, content mirroring (T-04, T-31, T-32) | Claude Haiku 5.5 or Sonnet 5.5 | Mechanical; low risk |
| **NirmaanBot runtime** (production) | `claude-haiku-5-5` via env `CHAT_MODEL` | Cheap, fast, follows closed-book rules well |
| Second-opinion code review before launch | A different model/tool than the one that wrote the code (e.g. Codex or a fresh Claude session with no build context) | Avoids a model grading its own work |

## 2. Ledger

| Date | Subsystem / Task | Model + tool | Outcome | Notes |
|---|---|---|---|---|
| 21 Dec 2026 | Planning kit (all docs) | Claude Opus 5.5 · Claude app | ✅ | Reference sites studied live |
| 21 Dec 2026 | T-01 Scaffold | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Overrode 2 scaffold defaults (D-013); see B-001–B-003 |
| 21 Dec 2026 | T-02 Tailwind + tokens | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Contrast audit → AA text variants (D-014); Context7 not loaded, syntax checked against installed tailwindcss 4.3.3 |
| 21 Dec 2026 | T-03 Fonts | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Switched to variable files after measuring (D-015); APIs checked in `node_modules/next/dist/docs` |
| 21 Dec 2026 | T-04 Content layer | Claude Opus 5.5 · Claude Code (desktop) | ✅ | zod 4.6.7; schema extended per D-016 |
| 21 Dec 2026 | T-05 Lib utilities | Claude Opus 5.5 · Claude Code (desktop) | ✅ | gsap 3.15.1 / @gsap/react 2.1.2 APIs checked in node_modules types |
| 21 Dec 2026 | T-06 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Sections + UI primitives; caught a Tailwind class-order override bug on mobile nav (B-005) |
| 21 Dec 2026 | T-07 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | E2E baseline; axe found contrast regression + favicon 404 |
| 21 Dec 2026 | T-08 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Lenis provider; read lenis.mjs onClick to find the anchors/preventDefault gap |
| 21 Dec 2026 | T-09 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Motion islands; SplitText API checked in gsap/types/split-text.d.ts |
| 21 Dec 2026 | Update README + push to GitHub | Gemini Helium (Medium) · Antigravity | ✅ | Updated README.md to reflect the built Next.js app, kept existing .gitignore, added origin and pushed main |
| 21 Dec 2026 | T-10 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | StatusBadge + live node labels; kept content out of client bundles |
| 21 Dec 2026 | T-11 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Nav islands; measured rAF starvation behind e2e flakes |
| 21 Dec 2026 | T-12 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Hero canvas engine; measured allocations + throttled fps instead of eyeballing |
| 21 Dec 2026 | T-13 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Title morph + pre-paint tier; caught esbuild __name in serialised fn |
| 21 Dec 2026 | T-14 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Countdown with clock-controlled e2e; caught stale ghost digit + title wrap |
| 21 Dec 2026 | T-15 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Wire rerouted after first try crossed text; found nav/page attribute collision via test |
| 21 Dec 2026 | T-16 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Brief strike-list; caught counter race on simultaneous strikes before running |
| 21 Dec 2026 | T-17 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Pipeline run; found offsetParent mismatch in distance maths and gutter overlap before testing |
| 21 Dec 2026 | T-18 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Ticker rows; fixed two latent clock-test flakes |
| 21 Dec 2026 | T-19 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Problems locked graph + released drawers; leak-safe release gate |
| 21 Dec 2026 | T-20 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Prizes; found counter-vs-entrance trigger gap and GSAP translate clobbering |
| 21 Dec 2026 | T-21 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Eligibility widget; radio-group semantics + drag |
| 21 Dec 2026 | T-22 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Partners/venue; opt-in third-party map verified by request log |
| 21 Dec 2026 | T-23 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | FAQ board; single markup for JS/no-JS; React 19 lint rule on setState-in-effect |
| 21 Dec 2026 | T-24 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Final CTA run + footer; React 19 refs lint on contextSafe during render |
| 21 Dec 2026 | T-25 | Claude Opus 5.5 · Claude Code (desktop) | ✅ | Global extras; moved preloader from GSAP to CSS keyframes after timing it on a slow hydration |
| 21 Dec 2026 | T-26 | Claude Opus 5.6 · Claude Code (desktop) | ✅ | SEO + share image; next/og can't read WOFF2, so wordmark outlined and a static mono TTF added (D-026) |
| 22 Dec 2026 | T-26b performance pass | Claude Opus 5.6 · Claude Code (desktop) | ✅ | First version staged the pinned sections too; the full suite caught a nav click landing in the wrong place (B-012). |
| 22 Dec 2026 | T-27 chat API | Claude Opus 5.6 · Claude Code (desktop) | ✅ | CHATBOT §3 asked for temperature 0.2, which claude-haiku-5-5 rejects; caught from the API docs before any call (D-028). |
| 22 Dec 2026 | T-28 chat UI | Claude Opus 5.6 · Claude Code (desktop) | ✅ | Replies are parsed to data, never HTML. Header drops "online" while the FAQ fallback is showing. |
| 22 Dec 2026 | T-30 analytics events | Claude Opus 5.6 · Claude Code (desktop) | ✅ | Register links stay plain anchors: one capture listener observes them all. |

<!-- | DD Mon | T-xx <name> | <model> · <Claude Code / Codex / Antigravity / Cursor> | ✅/⚠️/❌ | e.g. "needed 2 fixes, see B-003" | -->

## 3. Rules

- Every DIFFS.md row names the model.
- If a model introduced a bug, note it in BUGS.md with the model name.
- If you switch tools mid-task, start the new tool with `/next` so it reads HANDOVER first.
