---
description: Run the CHECKLIST for the task just finished and report evidence
---

1. Identify the task just completed (from ROADMAP.md / conversation).
2. Run `pnpm typecheck`, `pnpm lint`, `pnpm build` (and `pnpm test:e2e` / `pnpm eval:chat` where relevant). Paste the key output lines.
3. Go through `docs/CHECKLIST.md` section A plus whichever of B/C/D/E apply. For each line write ✅ / ❌ / N/A with **evidence** (output, file:line, or what you inspected). Items you cannot check yourself (e.g. real phone test), mark 🧑 "needs human" with exact steps.
4. If anything is ❌: fix it (within the task's scope), then re-run.
5. When all green: add a row to `docs/DIFFS.md`, tick the box in `docs/ROADMAP.md`, log any new bug/hallucination in `docs/BUGS.md`, any new decision in `docs/DECISIONS.md`, and the model in `docs/MODELS.md`.
6. Suggest a commit message in the DIFFS.md convention. Do not start the next task.
