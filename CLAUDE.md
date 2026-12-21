# CLAUDE.md — Nirmaan '27 Website

> Read this file first, every session. Then read `docs/HANDOVER.md` and the next open task in `docs/ROADMAP.md`. Do nothing else until you have read those three.

## What we are building

The official website for **Nirmaan '27**, a national-level AI & Workflow Automation hackathon run by **SPARC (Smart Process Automation & Research Club), MPSTME, NMIMS Mumbai**, co-organised with **SheBuilds**. The site must feel like the event's theme in motion: **the website itself is a running automation workflow** (see `docs/DESIGN.md` → "Concept"). Heavy, polished animation and interaction — but fast on a mid-range Android phone over 4G.

It also includes **NirmaanBot**, a chatbot that answers questions about the event and its problem statements (spec: `docs/CHATBOT.md`).

## Source-of-truth map

| Need | Read |
|---|---|
| What to build and why | `docs/PRD.md` |
| Look, feel, motion, every section's interactions | `docs/DESIGN.md` |
| Every fact, date, prize, link, line of copy | `docs/CONTENT.md` → mirrored in `src/content/*.ts` |
| Chatbot behaviour and prompt | `docs/CHATBOT.md` |
| Stack, folders, schemas | `docs/ARCHITECTURE.md` |
| How data moves (chat, CTA, state) | `docs/FLOW.md` |
| What you must never touch | `docs/CONSTRAINTS.md` |
| What packages are allowed | `docs/DEPENDENCIES.md` |
| Why things are the way they are | `docs/DECISIONS.md` |
| What to do next | `docs/ROADMAP.md` |
| How to prove a task is done | `docs/CHECKLIST.md` |
| Known bugs / past hallucinations | `docs/BUGS.md` |
| Where we left off | `docs/HANDOVER.md` |
| Undo recipes | `docs/ROLLBACK.md` |
| Secrets explained | `docs/ENV.template.md` |
| Plain-English system logic | `docs/MENTAL-MODEL.md` |
| Visual references studied | `docs/REFERENCES.md` |

## Tech stack (locked — see DECISIONS.md before proposing changes)

- **Next.js (latest stable) App Router + TypeScript (strict)**
- **Tailwind CSS v4** with design tokens defined as CSS variables in `src/styles/tokens.css`
- **GSAP** (core + ScrollTrigger + SplitText + DrawSVG + MorphSVG; all plugins are free) via `@gsap/react` `useGSAP()`
- **Lenis** for smooth scroll, driven by GSAP's ticker
- **Canvas 2D** (no Three.js) for the hero node-graph
- **@anthropic-ai/sdk** in one server route `/api/chat` for NirmaanBot
- **zod** for validating chat input and content
- **Playwright + axe** for smoke and accessibility tests
- Deploy: **Vercel**

## Working rules (non-negotiable)

1. **One ROADMAP task per prompt.** Don't start the next task until the current one passes `docs/CHECKLIST.md` and is logged in `docs/DIFFS.md`.
2. **Never invent event facts.** Every date, prize, name, link and rule comes from `src/content/`. If something isn't there, render the `TBA` state and add a line to `docs/PRD.md` → Open Questions. Never guess problem statements.
3. **Never install a package that isn't in `docs/DEPENDENCIES.md`.** If you think you need one, stop and propose it with: name, gzip size, why the existing stack can't do it.
4. **Don't touch the files listed in `docs/CONSTRAINTS.md`.**
5. **Plan before editing.** For any task touching more than 2 files: list the files you'll change and why, then wait for "go".
6. **Small diffs.** No full-file rewrites of working components. Edit in place.
7. **Every animation must have a reduced-motion path** (`prefers-reduced-motion: reduce` → final state, no movement, ≤150ms fades only).
8. **Animate only `transform` and `opacity`** (plus `clip-path` and SVG `stroke-dashoffset` where specified). Never animate `width`, `height`, `top`, `left`, `margin`, `box-shadow`, `filter: blur` on large areas.
9. **All GSAP code lives in `useGSAP()` with a `scope` ref** so it cleans up on unmount. No global `gsap.to()` in module scope.
10. **Client components only where needed.** Sections are server components that import small `"use client"` animation islands.
11. **Log it.** If you hit a bug or catch yourself hallucinating an API, add it to `docs/BUGS.md`. If you choose a pattern or library, add it to `docs/DECISIONS.md` with the *why*.
12. **End of every session:** update `docs/HANDOVER.md` (run `/handover`).
13. **Look up APIs with Context7 before using them.** Before writing any GSAP, Lenis, Next.js, Tailwind v4, zod or Anthropic SDK API call, fetch the current docs for the installed version with the Context7 MCP. If Context7 isn't available, say so and check the package's types in `node_modules` instead of writing from memory.
14. **Use the `frontend-design` skill for UI tasks**, but `docs/DESIGN.md` wins: its tokens, fonts, palette and motion rules are locked. Use the skill to make the work more polished within that system, not to bring in a new look.
15. **Check UI in a real browser with the Playwright MCP during `/verify`.** Load the page at the CHECKLIST §B viewports, with reduced motion and with JS disabled, and look at screenshots before marking a line ✅.
16. **Deploy with the Vercel plugin** (T-26c onwards: deploys, env vars, logs, rollbacks per `docs/ROLLBACK.md` §8).

## Code conventions

- File names: `kebab-case.tsx` for components, `PascalCase` exports.
- Sections: `src/components/sections/<name>-section.tsx`. Animation islands: `src/components/motion/<name>.tsx`.
- Imports via `@/` alias.
- No default exports except Next.js pages/layouts.
- Styling: Tailwind utilities + tokens. No inline hex colors — use `var(--color-*)` / Tailwind theme names.
- Text: all copy comes from `src/content/`. No hard-coded copy in components.
- Units: `rem` for type/spacing, `svh`/`dvh` for full-screen sections (never raw `vh` on mobile).
- Indian locale: dates like `30 Jan 2027`, times in IST with "IST" shown, money as `₹11,000` (use `Intl.NumberFormat('en-IN')`).
- Comments: explain *why*, not *what*.

## Commands

```bash
pnpm dev          # local dev
pnpm build        # production build — must pass before any task is "done"
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm test:e2e     # playwright smoke + axe
```

## Slash commands in this repo

- `/next` — read HANDOVER + ROADMAP, propose a plan for the next unchecked task, wait for go.
- `/verify` — run the CHECKLIST for the task just finished and report pass/fail per line.
- `/handover` — rewrite `docs/HANDOVER.md` for the next fresh session.
