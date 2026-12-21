# DIFFS.md — Audit trail of approved changes

One row per approved task/commit. Newest at the top. The AI writes the row; the human sets "Approved".

| Date | Task | Commit | Files changed | Summary (what + why) | Model | Checklist | Approved |
|---|---|---|---|---|---|---|---|
| 21 Dec 2026 | T-06 | (this commit) | `src/components/sections/*` (13 new: nav, hero, ticker, brief, problems, pipeline, prizes, eligibility, partners, venue, faq, final-cta, footer), `src/components/ui/{container,section,node-label,button-link,chip,unconfirmed,stage-status}.tsx` (new), `src/lib/use-client-value.ts` (new), `src/content/copy.ts` (ticker/meta/a11y/social labels), `src/app/page.tsx`, `package.json` + lockfile (clsx, lucide-react), `docs/*` | Static skeleton of every section in PRD §5 order as server components, all copy/facts from `src/content`; unconfirmed values tagged "(to be confirmed)"; problems locked (no fake titles); podium DOM 1·2·3, visual 2·1·3. JS-off friendly: native `<details>` for mobile menu + FAQ, all content in SSR HTML. Only client island = live stage status via `useSyncExternalStore` (null on server → no `Date.now()` in SSR). Verified: all 10 section ids + 7 nav anchors resolve, 1×h1 and ordered h2/h3, no horizontal overflow at 360/768/1440, no console errors, external links `noopener` + sr-only "opens in a new tab" | Claude Opus 5.5 | A ✅ B ✅ (axe pass deferred to T-07) | ⬜ |
| 21 Dec 2026 | T-05 | `f0fc0c4` | `src/lib/{time,gsap,device-tier}.ts`, `src/components/providers/device-tier-provider.tsx`, `tests/unit/time.test.ts` (new), `src/app/layout.tsx`, `package.json` (gsap, @gsap/react, tsx, `test:unit`), `pnpm-workspace.yaml` (esbuild build declined), lockfile, `docs/*` | IST time helpers (stageStatus, formatINR/DateIN/TimeIN/Moment, countdownParts, problemsUnlocked) all taking explicit `now`; 13 node:test unit tests via tsx incl. 5 fixture dates — all pass. `lib/gsap.ts` registers every plugin once + CustomEase `nirmaan.out/inOut` matching tokens. Device tier detection (`?tier=` / NEXT_PUBLIC_FORCE_TIER override, reduced → lite → full) in a provider that also sets `html[data-tier]` | Claude Opus 5.5 | A ✅ | ⬜ |
| 21 Dec 2026 | T-04 | `85135b4` | `src/content/{schema,event,dates,rounds,prizes,problem-statements,partners,links,faq,copy,index}.ts` (new), `src/app/page.tsx`, `package.json` + lockfile (zod), `docs/{DECISIONS,DIFFS,ROADMAP,MODELS}.md` | Content layer mirroring CONTENT.md: zod 4 schemas (IST-offset timestamps, Moment precision, podium-sum + unique-FAQ refinements), all ⚠️ items `unconfirmed: true`, problem statements empty (locked). `content` parsed at import → bad content fails `next build` (verified: dropping `+05:30` from round1End fails build naming the field). UI microcopy from DESIGN.md in `copy.ts` (D-016) | Claude Opus 5.5 | A ✅ C ✅ | ⬜ |
| 21 Dec 2026 | T-03 | 30789c5 | `src/fonts/ClashDisplay-Variable.woff2`, `src/fonts/GeneralSans-Variable.woff2`, `src/fonts/ITF-FFL.txt` (new), `src/app/layout.tsx`, `src/app/page.tsx`, `docs/{DECISIONS,DIFFS,ROADMAP,MODELS,HANDOVER}.md` | Self-hosted fonts via next/font: Fontshare variable woff2 (local, preloaded — 2 files) + JetBrains Mono / Tiro Devanagari Hindi (google, self-hosted, not preloaded); vars match tokens.css. Fonts in `src/fonts/` not `public/fonts` (D-015). Measured CLS 0; fallback vs real heights identical at 360/390/768/1440 | Claude Opus 5.5 | A ✅ B ✅ | ⬜ |
| 21 Dec 2026 | T-02 | 948a124 | `src/styles/tokens.css` (new), `src/styles/globals.css` (moved from `src/app/`), `src/app/layout.tsx`, `src/app/page.tsx`, `scripts/generate-noise.mjs` (new), `public/textures/noise.png` (new), `docs/{DECISIONS,DIFFS,ROADMAP,MODELS,HANDOVER}.md` | DESIGN §2 tokens in Tailwind v4 `@theme` (palette only — defaults reset; fluid type 360→1440; spacing/radii/easing); surface utilities + AA text variants (D-014); `blueprint-grid` + `grain` utilities; `js:`/`no-js:` variants with pre-paint `no-js→js` head script; deterministic 64×64 noise PNG generator | Claude Opus 5.5 | A ✅ B ✅ (static, no motion) | ⬜ |
| 21 Dec 2026 | T-01 | 9431d2f | `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`, `src/app/{layout,page}.tsx`, `src/app/globals.css`, `.claude/launch.json`, `docs/{DECISIONS,BUGS,ROADMAP,MODELS,DIFFS,HANDOVER}.md` | Scaffolded Next 16.5.3 (TS strict, App Router, `src/`, `@/*`, pnpm, Tailwind v4 via PostCSS) at repo root; removed boilerplate; added `typecheck`/`test:e2e` scripts; turned off scaffold's Cache Components (D-013); `.env.example` un-ignored; `.claude/launch.json` added so `/verify` can start the server in the browser pane | Claude Opus 5.5 | A ✅ | ⬜ |
| 21 Dec 2026 | — | — | `docs/*`, `CLAUDE.md`, `AGENTS.md`, `.claude/commands/*`, `.env.example` | Planning kit created | Claude Opus 5.5 | N/A | ✅ Ayaan |

<!-- Row template:
| DD Mon YYYY | T-xx | abc1234 | `path/a.tsx`, `path/b.ts` | Added X so that Y | <model> | A ✅ B ✅ | ⬜ |
-->

## Commit message convention

```
T-xx: <imperative summary>

- what changed
- why
Model: <model name>
```
