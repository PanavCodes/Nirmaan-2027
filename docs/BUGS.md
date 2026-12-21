# BUGS.md — Ledger of bugs, hallucinations and regressions

Add an entry whenever: something breaks, the AI invents an API/package/prop that doesn't exist, a fix regresses something else, or an edge case surprises us. The point is to **stop the same mistake twice** — the AI reads this before working.

Format:
```
### B-0XX · DD Mon YYYY · [bug | hallucination | regression | edge-case] · status: open | fixed (commit) | wontfix
**Symptom:**
**Cause:**
**Fix:**
**Guard:** (test, lint rule, or CONSTRAINTS line added so it can't recur)
**Model:** (which model introduced / fixed it)
```

---

## Pre-loaded: known AI pitfalls for this stack (read before coding)

### B-000a · known · hallucination risk · GSAP plugin imports
AI often writes `import { ScrollTrigger } from "gsap/all"` everywhere, imports from a "gsap-trial"/"club" package, or calls `gsap.registerPlugin` in every component. **Correct:** import plugins in `src/lib/gsap.ts` only (`import { ScrollTrigger } from "gsap/ScrollTrigger"`, etc.), register once, re-export.

### B-000b · known · hallucination risk · Lenis package name
Old tutorials use `@studio-freight/lenis` or `@studio-freight/react-lenis`. The current package is **`lenis`** (with `lenis/react` if needed). Verify with `pnpm view lenis version`.

### B-000c · known · edge-case · ScrollTrigger + Lenis desync
Symptom: pins jump, triggers fire late. Cause: Lenis running its own rAF while ScrollTrigger listens to native scroll. Fix: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`.

### B-000d · known · edge-case · pinned sections + fonts/images loading late
Symptom: pin positions wrong after fonts load. Fix: `document.fonts.ready.then(() => ScrollTrigger.refresh())`; give images explicit dimensions.

### B-000e · known · edge-case · hydration mismatch from time
Symptom: React hydration error on countdown/statuses. Cause: `Date.now()` in render on server and client. Fix: render static server value, update in `useEffect`.

### B-000f · known · edge-case · popup blocked on Run-workflow CTA
Cause: `window.open` called after an `await`/timeline `onComplete`. Fix: open synchronously first, animate after.

### B-000g · known · edge-case · iOS Safari `100vh` + address bar
Use `svh`/`dvh`. Chat sheet uses `100dvh` so the keyboard doesn't cover the input.

### B-000h · known · hallucination risk · Next.js App Router APIs
AI mixes Pages Router APIs (`getStaticProps`, `next/router`, `_app.tsx`) into App Router. Use `next/navigation`, route handlers (`app/api/*/route.ts`), `generateMetadata`/`metadata` exports.

### B-000i · known · hallucination risk · Anthropic SDK
Use `client.messages.stream({...})` or `messages.create({ stream: true })` from `@anthropic-ai/sdk`. Don't invent methods like `client.chat.completions` (that's OpenAI's API shape). Model id comes from env `CHAT_MODEL`.

### B-000j · known · edge-case · SplitText + responsive
Split lines break on resize. Use `autoSplit: true` with the `onSplit` callback returning the animation (GSAP 3.13+), or revert and re-split on resize.

---

## Log

(empty — first real entry goes here)
