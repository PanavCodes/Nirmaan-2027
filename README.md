# Nirmaan '27

Official website for **Nirmaan '27**, a national-level AI & Workflow Automation hackathon organised by the **Smart Process Automation and Research Club (SPARC), Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai**, in collaboration with **SheBuilds**.

> [!IMPORTANT]
> Keep this repository **private** — see `docs/DECISIONS.md` (D-015) regarding the self-hosted ITF font licence.

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** with CSS design tokens in `src/styles/tokens.css`
- **GSAP** (`@gsap/react`, ScrollTrigger, SplitText, DrawSVG, MorphSVG) + **Lenis** smooth scroll
- **Zod** for validating content and API inputs
- **Playwright + axe** for end-to-end smoke, accessibility, and reduced-motion checks
- **pnpm** package manager

## Getting Started

```bash
pnpm install
cp .env.example .env.local   # fill in values when needed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Scripts

```bash
pnpm dev          # start local dev server
pnpm build        # production build
pnpm start        # serve production build
pnpm lint         # run ESLint
pnpm typecheck    # run next typegen && tsc --noEmit
pnpm test:unit    # run unit tests
pnpm test:e2e     # run Playwright smoke + axe tests
```

## Deploying to Cloudflare

### As a Pages project

Create a Pages project **connected to this GitHub repository** (a project made by direct upload can't be connected later):

| Setting | Value |
|---|---|
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npx next build` |
| Build output directory | `out` |
| Environment variable | `PNPM_VERSION` = `12.30.1` |

Every push to `main` then deploys by itself. With your own domain, also set `NEXT_PUBLIC_SITE_URL`. NirmaanBot needs a server, so there it shows matching FAQs instead of live answers (`docs/DECISIONS.md`, D-033).

### As a Worker

`wrangler.jsonc` holds the setup, so keep the default commands (`pnpm run build`, `npx wrangler deploy`). The Worker must be called `sparc`, or change `name` in that file to match. Add the **build** variable `PNPM_VERSION` = `12.30.1`. If the site's address changes, update `WORKER_URL` in `src/lib/site-url.ts` or set `NEXT_PUBLIC_SITE_URL`; link previews depend on it.

## Project Structure

```text
src/
  app/            # Next.js App Router pages, layout, styles
  components/     # UI primitives, sections, and motion islands
  content/        # Typed, zod-validated event facts and copy
  lib/            # Shared utilities (time, GSAP setup, device tier)
  styles/         # Design tokens and global styles
docs/             # PRD, design spec, content source, roadmap, decisions
tests/            # Unit and Playwright E2E tests
```

## Documentation & Workflow

Agent instructions live in [`CLAUDE.md`](CLAUDE.md) (referenced by [`AGENTS.md`](AGENTS.md)). Start with:

- [`docs/HANDOVER.md`](docs/HANDOVER.md) — current progress and next task
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phased task list
- [`docs/PRD.md`](docs/PRD.md) — scope, requirements, and open questions
- [`docs/DESIGN.md`](docs/DESIGN.md) — tokens, typography, and motion spec
- [`docs/CONTENT.md`](docs/CONTENT.md) — single source of truth for event facts
- [`docs/CONSTRAINTS.md`](docs/CONSTRAINTS.md) — non-negotiable guardrails
