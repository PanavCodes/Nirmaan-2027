# HANDOVER.md — Read this at the start of every fresh session

> Rewritten (not appended) at the end of each session via `/handover`. Keep it under ~60 lines.

**Last updated:** 21 Dec 2026 · by: Ayaan + Claude Opus 5.5 (Claude Code)
**Current phase:** Phase 0 — Foundation
**Next task:** **T-04 Content layer** (see ROADMAP.md)

## State of the project

- Planning kit + Next.js app both live at the repo root (kit folder was flattened; root duplicates of DESIGN/PRD removed).
- Local git repo (`main`), not pushed. No Vercel project yet.
- Launch target: **28 Dec 2026**. Round 1 opens **1 Jan 2027, 12:00 PM IST**.

## What works

- T-01: Next 16.5.3 + React 19.3 + TS strict, App Router, `src/`, `@/*`, pnpm 12. `pnpm typecheck|lint|build` green; `/` renders "Nirmaan '27" statically.
- T-02: tokens in `src/styles/tokens.css` (`@theme`), base + utilities in `src/styles/globals.css`. Use `surface-ink|surface-ink-2|surface-paper` on sections and the contextual text colours (`text-text`, `text-muted`, `text-link`, `text-status-done`, `text-accent`, `text-award`) — never raw `text-done`/`text-signal` on paper (D-014). `js:` variant for hide-before-animate states. Fonts in tokens point at `--font-clash-display`, `--font-general-sans`, `--font-jetbrains-mono`, `--font-tiro-devanagari` — T-03 must define exactly these next/font variable names.
- T-03: fonts wired in `layout.tsx` — Clash Display + General Sans variable woff2 in `src/fonts/` (preloaded), JetBrains Mono + Tiro Devanagari via next/font/google (not preloaded). CLS 0. Use `font-display` (600/700), `font-body` (400/500), `font-mono`, `font-deva`.
- `src/app/page.tsx` is a temporary token/font test page.
- `.claude/launch.json`: `next-dev` / `next-prod` for the browser pane.

## What's in progress / half-done

- (nothing)

## Known problems

- See BUGS.md (B-002 eslint 10 peer warning, watch).
- **Repo must stay private**: the ITF font licence forbids redistributing the Fontshare files via public repositories (D-015).

## Waiting on organisers (blocks some tasks, not the build)

- Q1 registration close time · Q2 finale time · Q3 fee per team/person · Q4 problem statements · Q7 partner logos · Q9 domain · Q10 which Unstop link · Q12 chatbot API key/budget — full list in PRD.md §9.

## Gotchas for the next session

- Don't start animating before T-06 (static skeleton) is green — motion is progressive enhancement.
- `src/lib/gsap.ts` is the only place plugins get registered.
- Countdown/statuses must not use `Date.now()` during SSR render.
- Cache Components is deliberately OFF (D-013). Don't re-enable.
- `typecheck` runs `next typegen` first (B-001). ESLint 10 peer warning is known (B-002).
- Plugins (Context7, frontend-design, Playwright, Vercel) were offered for install; CLAUDE.md rules 13–16 assume them. Context7 wasn't loaded in T-01–T-03; fallback: Next ships its docs at `node_modules/next/dist/docs/`.
- `next dev` rewrites a managed block in `AGENTS.md` on every run — committed on purpose; don't strip it.

## Ideas parked (don't do unless asked)

- Builder pass ticket (v2), winners page (v2), India map of participating colleges (v2).
