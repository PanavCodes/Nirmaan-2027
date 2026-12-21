# DIFFS.md — Audit trail of approved changes

One row per approved task/commit. Newest at the top. The AI writes the row; the human sets "Approved".

| Date | Task | Commit | Files changed | Summary (what + why) | Model | Checklist | Approved |
|---|---|---|---|---|---|---|---|
| 21 Dec 2026 | T-01 | (this commit) | `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`, `src/app/{layout,page}.tsx`, `src/app/globals.css`, `.claude/launch.json`, `docs/{DECISIONS,BUGS,ROADMAP,MODELS,DIFFS,HANDOVER}.md` | Scaffolded Next 16.5.3 (TS strict, App Router, `src/`, `@/*`, pnpm, Tailwind v4 via PostCSS) at repo root; removed boilerplate; added `typecheck`/`test:e2e` scripts; turned off scaffold's Cache Components (D-013); `.env.example` un-ignored; `.claude/launch.json` added so `/verify` can start the server in the browser pane | Claude Opus 5.5 | A ✅ | ⬜ |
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
