# CHECKLIST.md — Prove it works before approving a diff

Run `/verify` after every task. The AI must report **each line as ✅ / ❌ / N/A with evidence** (command output, screenshot note, or file:line). "Should work" is not evidence.

## A. Every task (always)

- [ ] `pnpm typecheck` passes (paste last line)
- [ ] `pnpm lint` passes with 0 warnings in changed files
- [ ] `pnpm build` passes (paste route size table for changed routes)
- [ ] Only files listed in the task's plan were changed (`git diff --stat`)
- [ ] No new packages, or the new package is in DEPENDENCIES.md
- [ ] No hard-coded event facts/copy in components (`grep -rn "₹\|Jan 2027\|MPSTME" src/components` returns nothing new)
- [ ] No `any`, no `// @ts-ignore`, no `console.log` left
- [ ] No CONSTRAINTS.md violation
- [ ] DIFFS.md entry written; ROADMAP box ticked

## B. Any UI / animation task

- [ ] Viewed at **360×800, 390×844, 768×1024, 1440×900** — nothing overflows horizontally (`document.documentElement.scrollWidth === innerWidth`)
- [ ] **Reduced motion** (DevTools → Rendering → emulate `prefers-reduced-motion: reduce`): content visible, no movement beyond fades, nothing stuck invisible
- [ ] **JS disabled:** section content still readable
- [ ] **Lite tier** (force via `?tier=lite`): works, fewer effects
- [ ] **Performance panel**, 4× CPU throttle, scroll through the section: no long frames > 50ms caused by our code; only transform/opacity animated (check "Layout Shift"/"Layout" events)
- [ ] Unmount/remount (navigate hash away and back, or hot reload): no duplicate ScrollTriggers (`ScrollTrigger.getAll().length` stable)
- [ ] `ScrollTrigger.refresh()` after resize: pins and wire still aligned
- [ ] Keyboard: Tab through the section — focus visible, logical order, no traps (except open modal/menu/chat)
- [ ] Hover-only effects have a non-hover equivalent on touch
- [ ] Colour contrast of new text/background pairs ≥ 4.5:1 (≥ 3:1 for ≥ 24px)
- [ ] No console errors or hydration warnings

## C. Content task

- [ ] Every changed value matches `docs/CONTENT.md` exactly (dates, ₹ amounts, names, links)
- [ ] Unconfirmed values carry `unconfirmed: true` and render the "to be confirmed" hint
- [ ] Register link opens the right Unstop page in a new tab
- [ ] Dates render as `30 Jan 2027`, times with `IST`

## D. Chatbot task

- [ ] `ANTHROPIC_API_KEY` not present in any client bundle (`grep -r "sk-ant" .next/static` → nothing)
- [ ] Invalid body → 400; >500 chars → 400; 7th request in a minute → 429 with `Retry-After`; `CHAT_ENABLED=false` → 503 and UI shows FAQ fallback
- [ ] `pnpm eval:chat` — all 15 evals pass (paste summary)
- [ ] Streaming visible (tokens appear progressively)
- [ ] Chat usable by keyboard only; Esc closes; focus returns to launcher; new messages announced (`aria-live="polite"`)
- [ ] Mobile: panel is full-screen sheet, input not hidden by keyboard (`dvh`), sticky pill hidden while open

## E. Pre-launch (T-26c)

- [ ] Lighthouse mobile: Perf ≥ 85, A11y ≥ 95, Best Practices ≥ 95, SEO = 100
- [ ] axe: 0 serious/critical
- [ ] OG image renders in WhatsApp + LinkedIn previews (use a share debugger)
- [ ] Tested on a real mid-range Android (Chrome) and an iPhone (Safari)
- [ ] All Open Questions either answered or rendered as "to be confirmed"
- [ ] 404 page works; `robots.txt` and `sitemap.xml` reachable
- [ ] Vercel env vars set for Production; preview deploy URL checked
- [ ] ROLLBACK.md "last known good" commit recorded
