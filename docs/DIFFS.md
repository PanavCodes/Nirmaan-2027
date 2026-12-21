# DIFFS.md — Audit trail of approved changes

One row per approved task/commit. Newest at the top. The AI writes the row; the human sets "Approved".

| Date | Task | Commit | Files changed | Summary (what + why) | Model | Checklist | Approved |
|---|---|---|---|---|---|---|---|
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
