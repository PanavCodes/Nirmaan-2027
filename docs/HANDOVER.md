# HANDOVER.md — Read this at the start of every fresh session

> Rewritten (not appended) at the end of each session via `/handover`. Keep it under ~60 lines.

**Last updated:** 21 Dec 2026 · by: Ayaan + Claude Opus 5.5 (Claude Code)
**Current phase:** Phase 0 — Foundation
**Next task:** **T-02 Tailwind v4 + tokens** (see ROADMAP.md)

## State of the project

- Planning kit + Next.js app both live at the repo root (kit folder was flattened; root duplicates of DESIGN/PRD removed).
- Local git repo (`main`), not pushed. No Vercel project yet.
- Launch target: **28 Dec 2026**. Round 1 opens **1 Jan 2027, 12:00 PM IST**.

## What works

- T-01: Next 16.5.3 + React 19.3 + TS strict, App Router, `src/`, `@/*`, pnpm 12. `pnpm typecheck|lint|build` green; `/` renders "Nirmaan '27" statically.
- Tailwind v4 installed via `@tailwindcss/postcss` (`postcss.config.mjs`); `src/app/globals.css` only has `@import "tailwindcss"` — T-02 moves it to `src/styles/`.
- `.claude/launch.json`: `next-dev` / `next-prod` for the browser pane.

## What's in progress / half-done

- (nothing)

## Known problems

- See BUGS.md (empty).

## Waiting on organisers (blocks some tasks, not the build)

- Q1 registration close time · Q2 finale time · Q3 fee per team/person · Q4 problem statements · Q7 partner logos · Q9 domain · Q10 which Unstop link · Q12 chatbot API key/budget — full list in PRD.md §9.

## Gotchas for the next session

- Don't start animating before T-06 (static skeleton) is green — motion is progressive enhancement.
- `src/lib/gsap.ts` is the only place plugins get registered.
- Countdown/statuses must not use `Date.now()` during SSR render.
- Cache Components is deliberately OFF (D-013). Don't re-enable.
- `typecheck` runs `next typegen` first (B-001). ESLint 10 peer warning is known (B-002).
- Plugins (Context7, frontend-design, Playwright, Vercel) were offered for install; CLAUDE.md rules 13–16 assume them. Context7 wasn't loaded in the T-01 session.

## Ideas parked (don't do unless asked)

- Builder pass ticket (v2), winners page (v2), India map of participating colleges (v2).
