# ARCHITECTURE.md — Stack, structure, schemas

## 1. Stack at a glance

```
Browser ── Next.js App Router (RSC + small client islands)
            ├─ Sections: Server Components (static HTML, SEO, no-JS safe)
            ├─ Motion islands: "use client" + GSAP/Lenis/Canvas
            ├─ Content: src/content/*.ts (typed + zod-validated at build)
            └─ /api/chat (Node runtime) ──► Anthropic API (Haiku)
                                         └► Upstash Redis (rate limit)
Hosting: Vercel (static pages + 1 serverless route). Analytics: Vercel Analytics.
```

No database. No CMS. No auth.

## 2. Folder structure

```
.
├─ CLAUDE.md, AGENTS.md
├─ docs/                         # all planning/context files (this kit)
├─ .claude/commands/             # /next, /verify, /handover
├─ public/
│  ├─ fonts/                     # Clash Display, General Sans (woff2, subset)
│  ├─ textures/noise.png
│  └─ logos/                     # partner SVGs (when provided)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # fonts, <html class="no-js">, providers, metadata
│  │  ├─ page.tsx                # composes sections in order
│  │  ├─ opengraph-image.tsx     # next/og
│  │  ├─ robots.ts, sitemap.ts
│  │  ├─ not-found.tsx
│  │  └─ api/chat/route.server.ts # NirmaanBot endpoint (POST, streaming); not in static builds (D-033)
│  ├─ components/
│  │  ├─ sections/               # server components, one per section
│  │  │  ├─ hero-section.tsx
│  │  │  ├─ ticker-section.tsx
│  │  │  ├─ brief-section.tsx
│  │  │  ├─ problems-section.tsx
│  │  │  ├─ pipeline-section.tsx
│  │  │  ├─ prizes-section.tsx
│  │  │  ├─ eligibility-section.tsx
│  │  │  ├─ partners-section.tsx
│  │  │  ├─ venue-section.tsx
│  │  │  ├─ faq-section.tsx
│  │  │  ├─ final-cta-section.tsx
│  │  │  └─ footer.tsx
│  │  ├─ motion/                 # "use client" animation islands
│  │  │  ├─ smooth-scroll-provider.tsx   # Lenis + GSAP ticker
│  │  │  ├─ page-wire.tsx                # the wire + packet (signature)
│  │  │  ├─ hero-canvas.tsx              # canvas node graph
│  │  │  ├─ title-morph.tsx              # निर्माण → NIRMAAN
│  │  │  ├─ countdown.tsx
│  │  │  ├─ split-reveal.tsx             # generic SplitText line reveal
│  │  │  ├─ counter.tsx                  # number count-up (en-IN)
│  │  │  ├─ tilt-card.tsx
│  │  │  ├─ magnetic.tsx
│  │  │  ├─ cursor.tsx
│  │  │  ├─ marquee.tsx
│  │  │  ├─ strike-list.tsx              # Brief section scrub
│  │  │  ├─ pipeline-scroller.tsx
│  │  │  └─ preloader.tsx
│  │  ├─ chat/
│  │  │  ├─ chat-launcher.tsx
│  │  │  ├─ chat-panel.tsx
│  │  │  ├─ chat-message.tsx
│  │  │  └─ use-chat.ts                  # fetch + stream reader + sessionStorage
│  │  └─ ui/                     # Button, NodeLabel, StatusBadge, Chip, Drawer, Accordion, Tabs
│  ├─ content/                   # SINGLE SOURCE OF TRUTH (mirrors docs/CONTENT.md)
│  │  ├─ event.ts  dates.ts  rounds.ts  prizes.ts  faq.ts
│  │  ├─ problem-statements.ts   partners.ts  links.ts  copy.ts
│  │  ├─ schema.ts               # zod schemas
│  │  └─ index.ts                # validates + exports typed `content`
│  ├─ lib/
│  │  ├─ gsap.ts                 # registers plugins ONCE; re-export gsap
│  │  ├─ device-tier.ts          # full | lite | reduced  (+ React context)
│  │  ├─ time.ts                 # IST helpers, stageStatus(), formatINR()
│  │  ├─ analytics.ts            # track(event, props)
│  │  └─ chat/
│  │     ├─ system-prompt.ts  knowledge.ts  rate-limit.ts  faq-fallback.ts
│  └─ styles/
│     ├─ globals.css             # tailwind import, base, .js/.no-js rules
│     └─ tokens.css              # CSS variables (DESIGN.md §2)
├─ tests/
│  ├─ e2e/smoke.spec.ts          # loads, anchors work, CTA href, no console errors
│  ├─ e2e/a11y.spec.ts           # axe on full page + chat open
│  ├─ e2e/reduced-motion.spec.ts # emulate reduce → content visible
│  └─ chat-evals.json
└─ .env.example
```

## 3. Content schemas (`src/content/schema.ts`) — the "DB schema" of this project

```ts
import { z } from "zod";

export const IsoIST = z.string().regex(/\+05:30$/, "Use explicit +05:30 offset");

export const Maybe = <T extends z.ZodTypeAny>(t: T) =>
  z.object({ value: t, unconfirmed: z.boolean().default(false) });

export const Stage = z.object({
  id: z.enum(["registration", "round1", "regClose", "shortlist", "finale"]),
  title: z.string(),
  start: IsoIST,
  end: IsoIST.optional(),
  summary: z.string(),
  details: z.array(z.string()),
  mode: z.enum(["online", "offline"]).optional(),
  unconfirmed: z.boolean().default(false),
});

export const Prize = z.object({
  place: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  amountINR: z.number().int().positive(),
  perks: z.array(z.string()),
});

export const SpecialAward = z.object({
  id: z.string(), title: z.string(), description: z.string(),
  sponsor: z.string().optional(), accent: z.enum(["signal", "shebuilds", "blueprint"]),
});

export const ProblemStatement = z.object({
  id: z.string().regex(/^PS-\d{2}$/),
  title: z.string(),
  domain: z.string(),
  summary: z.string().max(160),
  statement: z.string(),
  deliverables: z.array(z.string()),
  tags: z.array(z.string()),
});

export const ProblemSet = z.object({
  releaseAt: IsoIST,
  items: z.array(ProblemStatement),
});

export const FaqItem = z.object({
  id: z.string(),                       // slug, used for #faq-<id>
  category: z.enum(["hackathon", "rounds", "teams", "logistics"]),
  q: z.string(), a: z.string(),
  unconfirmed: z.boolean().default(false),
});

export const Partner = z.object({
  name: z.string(), role: z.enum(["co-organiser", "partner"]),
  url: z.string().url().optional(), logo: z.string().optional(),
});
```

`src/content/index.ts` parses everything at import time; a schema error **fails the build** (good — catches bad content before deploy).

## 4. Runtime state (client)

| State | Where | Notes |
|---|---|---|
| Device tier | React context (`DeviceTierProvider`) | computed once on mount |
| Lenis instance | ref in `SmoothScrollProvider`, exposed via context | null when reduced/lite |
| Active section | `useActiveSection()` (IntersectionObserver) | drives nav underline |
| Chat open / messages | `ChatProvider` + `sessionStorage("nirmaan.chat")` | max 20 messages kept |
| Preloader seen | `sessionStorage("nirmaanBooted")` | |
| Countdown | local `useState` in `<Countdown/>`, 1s interval, paused when hidden | |

No global store library — React context is enough.

## 5. API contract — `POST /api/chat`

Request:
```json
{ "messages": [{ "role": "user" | "assistant", "content": "string ≤ 500" }], "context": { "psId": "PS-01" } }
```
Response: `200 text/plain; charset=utf-8` streamed text. Errors: `400` invalid body, `429` rate limited (`Retry-After` header), `503` disabled/upstream down.

## 6. Rendering & hydration rules

- `<html class="no-js">` → inline script in `<head>` swaps to `js` before paint. CSS hides animated-in elements only under `.js`.
- Anything time-dependent (countdown, stage status) renders a deterministic server value, then updates in `useEffect` — never compute `Date.now()` during SSR render for displayed text.
- `src/lib/gsap.ts` is the only file that calls `gsap.registerPlugin`.
- Heavy islands (`hero-canvas`, `chat-panel`) load with `next/dynamic` `{ ssr: false }`; chat panel loads on first launcher hover/focus/click.
