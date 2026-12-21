# CONSTRAINTS.md — Hard blacklist. The AI must never do these.

If a task seems to require breaking one of these, **stop and ask**. Don't work around it.

## 1. Files you must not edit (without explicit "you may edit X" in the prompt)

| Path | Why |
|---|---|
| `docs/CONSTRAINTS.md` (this file) | Human-owned rules |
| `docs/CONTENT.md` | Human-owned facts; propose changes in chat instead |
| `docs/PRD.md` §1–§8 | Scope is decided by the owner. (You *may* append to §9 Open Questions.) |
| `src/content/**` values | Only change values to mirror an updated CONTENT.md. Never invent or "improve" facts. Schema changes need a DECISIONS entry. |
| `.env*` (real env files) | Secrets. Only `.env.example` may be edited. |
| `public/logos/**` | Partner brand assets — never recolour, redraw or AI-generate logos |
| `package.json` → `dependencies` / `devDependencies` | Only via an approved DEPENDENCIES.md entry |
| `pnpm-lock.yaml` | Only changes as a result of an approved install |
| `src/lib/gsap.ts` plugin registration | One place, already correct; don't add registrations elsewhere |
| `next.config.*` security headers block | Don't loosen CSP/headers |
| `.github/workflows/**`, `vercel.json` | Deploy pipeline |

## 2. Dependencies you must never add

- `three`, `@react-three/*`, `ogl`, `pixi.js` — hero is Canvas 2D (D-004)
- `framer-motion` / `motion`, `animejs`, `react-spring`, `aos`, `locomotive-scroll` — GSAP + Lenis only (D-003)
- `jquery`, `lodash` (full), `moment`, `dayjs` plugins for tz — use `Intl` + `lib/time.ts`
- Any UI kit: `@mui/*`, `antd`, `chakra`, `bootstrap`, `shadcn` CLI-generated bulk components (hand-write the few UI pieces)
- `langchain`, `llamaindex`, any vector DB SDK — bot is context-stuffed (CHATBOT.md §2)
- `openai` SDK (unless D-007 is changed), `ai` (Vercel AI SDK) — direct Anthropic SDK + manual stream
- Anything not listed in `docs/DEPENDENCIES.md`

## 3. Logic you must not change or write

- **Never hard-code event facts in components.** Read from `@/content`.
- **Never invent problem statements, judges, sponsors, prizes, dates, fees, social handles, or testimonials** — not even as "placeholder" text that looks real. Use `TBA` UI states.
- **Never expose `ANTHROPIC_API_KEY`** to the client (no `NEXT_PUBLIC_` prefix, no client imports of `lib/chat/*` server files).
- **Never remove the rate limiter or the `CHAT_ENABLED` kill switch.**
- **Never weaken the bot's system-prompt rules** (CHATBOT.md §4) without a DECISIONS entry.
- **Never block content behind JS.** Default CSS shows everything; hidden-initial states only under `html.js`.
- **Never animate layout properties** (width/height/top/left/margin/padding) — exception: FAQ `grid-template-rows` trick.
- **Never hijack scroll on mobile** (no pinning on < 768px except where DESIGN.md says).
- **Never hide the native cursor on inputs/textareas** or remove focus outlines.
- **Never autoplay audio.** No sound at all in v1.
- **Never open the register link from an async callback** (popup blockers) — open synchronously in the click handler.
- **Never store visitor PII** (names, emails, chat logs) server-side.
- **Never use `Date.now()` in render output during SSR** (hydration mismatch).
- **Never `gsap.registerPlugin` outside `src/lib/gsap.ts`.**
- **Never use `any`** in TypeScript. `unknown` + narrowing.
- **Never commit** with failing `pnpm build`, `pnpm typecheck` or `pnpm lint`.

## 4. Process constraints

- One ROADMAP task per prompt.
- No full-file rewrites of components that already pass CHECKLIST — edit in place.
- No "while I'm here" refactors. Note them in HANDOVER.md → "Ideas", don't do them.
- Ask before deleting any file.
