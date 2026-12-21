# HANDOVER.md — Read this at the start of every fresh session

> Rewritten (not appended) at the end of each session via `/handover`. Keep it under ~60 lines.

**Last updated:** 21 Dec 2026 · by: Ayaan + Claude (planning kit)
**Current phase:** Phase 0 — nothing built yet
**Next task:** **T-01 Scaffold** (see ROADMAP.md)

## State of the project

- Planning kit complete: PRD, DESIGN, CONTENT, CHATBOT, ARCHITECTURE, FLOW and all context files are in `docs/`.
- No code exists yet. No repo pushed yet. No Vercel project yet.
- Launch target: **28 Dec 2026**. Round 1 opens **1 Jan 2027, 12:00 PM IST**.

## What works

- (nothing yet)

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

## Ideas parked (don't do unless asked)

- Builder pass ticket (v2), winners page (v2), India map of participating colleges (v2).
