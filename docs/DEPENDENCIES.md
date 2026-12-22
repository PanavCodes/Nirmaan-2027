# DEPENDENCIES.md — Approved packages (allow-list)

**Only packages in this file may be installed.** If you (AI) believe another is needed, stop and propose it in this format — do not install:

> **Proposed:** `name@version` · gzip size · what it does · why the current stack can't · what we'd remove

Verify every package exists on npm (`pnpm view <name> version`) before using it. AI tools sometimes invent package names — see BUGS.md.

Package manager: **pnpm**. Node: **LTS (≥ 20)**.

## Runtime dependencies

| Package | Purpose | Notes |
|---|---|---|
| `next` | Framework | latest stable |
| `react`, `react-dom` | UI | version required by Next |
| `gsap` | Animation core + plugins (ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, ScrambleTextPlugin, Observer, Flip) | All plugins ship in the `gsap` package; import from `gsap/ScrollTrigger` etc. No separate "club" package. |
| `@gsap/react` | `useGSAP()` hook | cleanup + scoping |
| `lenis` | Smooth scroll | the package is `lenis` (not the old `@studio-freight/lenis`) |
| `@anthropic-ai/sdk` | NirmaanBot | server-only |
| `zod` | Content + API validation | |
| `@upstash/ratelimit`, `@upstash/redis` | Chat rate limiting | server-only |
| `clsx` | Conditional classNames | |
| `lucide-react` | Icons | import individual icons only |
| `@vercel/analytics` | Privacy-friendly analytics | P2 |

## Dev dependencies

| Package | Purpose |
|---|---|
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | Types |
| `tailwindcss`, `@tailwindcss/postcss` | Styling (v4) |
| `eslint`, `eslint-config-next` | Lint |
| `prettier`, `prettier-plugin-tailwindcss` | Formatting |
| `@playwright/test` | E2E smoke tests |
| `@axe-core/playwright` | Accessibility checks |
| `tsx` | Run `scripts/eval-chat.ts` |

## Fonts & assets (not npm)

| Asset | Source | Licence |
|---|---|---|
| Clash Display, General Sans | fontshare.com (download woff2) | ITF Free Font Licence — free for commercial/web |
| JetBrains Mono | `next/font/google`; static Medium TTF in `src/fonts/og/` for the share image (D-026) | OFL |
| Tiro Devanagari Hindi | `next/font/google` (subset `devanagari`) | OFL |

## Explicitly banned

See `CONSTRAINTS.md` §2.

## Change log

| Date | Change | Approved by |
|---|---|---|
| 21 Dec 2026 | Initial allow-list | Ayaan |
