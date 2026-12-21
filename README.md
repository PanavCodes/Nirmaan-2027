# Nirmaan '27 Website — Claude Code Planning Kit

Everything Claude Code (or Codex/Antigravity/Cursor) needs to build the Nirmaan '27 site **without guessing**: product spec, design/motion spec, a single source of truth for every fact, chatbot spec, and the 15 context files that keep an AI agent on rails across sessions.

## How to use

1. Create an empty folder for the project and copy **everything in this kit** into it (including the hidden `.claude/` folder and `.env.example`).
2. `git init && git add -A && git commit -m "planning kit"`
3. Open Claude Code in that folder and paste the **kickoff prompt** below.
4. After that, every session is just: `/next` → review plan → "go" → `/verify` → commit → repeat. End each session with `/handover`.
5. Before launch, send the organisers the **Open Questions** in `docs/PRD.md` §9 — the site renders "to be confirmed" until they answer.

## Kickoff prompt (paste into Claude Code)

```
Read CLAUDE.md, then every file in docs/ (start with PRD.md, DESIGN.md, CONTENT.md,
CONSTRAINTS.md, ROADMAP.md). Don't write any code yet.

Reply with:
1. A 10-line summary of what we're building and the "site is the workflow" concept.
2. Anything in the docs that is contradictory, ambiguous, or that you think won't work
   technically — with a suggested fix. Don't change the docs yourself.
3. Your plan for T-01 (per /next format).

Then wait for "go".
```

## What's inside

| File | What it's for |
|---|---|
| `CLAUDE.md` | Agent instructions, stack, rules, conventions — read every session |
| `AGENTS.md` | Points Codex/other agents to CLAUDE.md |
| `docs/PRD.md` | Goals, scope, sections, requirements, risks, **open questions** |
| `docs/DESIGN.md` | Concept, tokens, type, motion rules, spec for every section & interaction |
| `docs/CONTENT.md` | Every fact, date, prize, link, FAQ and line of copy |
| `docs/REFERENCES.md` | What we took from the Scaler × Wispr and OpenAI Build Week sites |
| `docs/CHATBOT.md` | NirmaanBot: approach, model, system prompt, UI, 15-question eval set |
| `docs/ARCHITECTURE.md` | Stack, folder tree, content schemas, state, API contract |
| `docs/FLOW.md` | Mermaid diagrams: load, content→UI→bot, time states, CTA, chat, scroll |
| `docs/CONSTRAINTS.md` | Files/deps/logic the AI must never touch |
| `docs/DECISIONS.md` | Why each library/pattern was chosen |
| `docs/DEPENDENCIES.md` | Allow-list of packages |
| `docs/ROADMAP.md` | 35 atomic tasks, phased to launch on 28 Dec |
| `docs/CHECKLIST.md` | Evidence-based verification per task type |
| `docs/HANDOVER.md` | Living "where we left off" |
| `docs/BUGS.md` | Bug/hallucination ledger, pre-loaded with known stack pitfalls |
| `docs/ROLLBACK.md` | git + Vercel undo recipes |
| `docs/DIFFS.md` | Audit trail of approved changes |
| `docs/ENV.template.md` + `.env.example` | Every secret explained |
| `docs/MODELS.md` | Which model builds what, and a ledger |
| `docs/MENTAL-MODEL.md` | The whole system in plain English |
| `.claude/commands/` | `/next`, `/verify`, `/handover` slash commands |
