# FLOW.md — How data and control move through the site

No auth, no user accounts, no database. The "data" is: static content, the visitor's time, scroll position, and chat messages.

## 1. Page load

```mermaid
sequenceDiagram
  participant B as Browser
  participant V as Vercel CDN
  participant C as Client islands
  B->>V: GET /
  V-->>B: Static HTML (all sections, content baked in) + CSS + fonts
  Note over B: <head> script: html.no-js → html.js
  B->>C: Hydrate islands (Lenis, wire, hero canvas [dynamic], countdown)
  C->>C: deviceTier = full | lite | reduced
  alt not booted this session AND not reduced
    C->>C: Preloader overlay (≤1.2s) → sessionStorage.nirmaanBooted = 1
  end
  C->>C: Hero intro timeline
  C->>C: ScrollTriggers registered per section (useGSAP scope)
```

## 2. Content → UI → Bot (single source of truth)

```mermaid
flowchart LR
  D[docs/CONTENT.md<br/>human-readable] -. mirrored by dev .-> S[src/content/*.ts]
  S --> Z{zod validate<br/>at build}
  Z -- fail --> X[Build fails ❌]
  Z -- ok --> P[Server Components<br/>sections render HTML]
  Z -- ok --> K[lib/chat/knowledge.ts]
  K --> SP[system prompt + KNOWLEDGE JSON]
  SP --> API[/api/chat/]
  S --> T[lib/time.ts stageStatus]
  T --> PL[Pipeline badges / Countdown / Locked PS]
```

Rule: if a fact changes, edit `src/content/` (and CONTENT.md). The site and bot update together.

## 3. Time-based state

```mermaid
flowchart TD
  N[now in Asia/Kolkata] --> A{now < round1Start?}
  A -- yes --> R1[round1: queued]
  A -- no --> B{now <= round1End?}
  B -- yes --> R2[round1: running]
  B -- no --> R3[round1: done]
  N --> C{now < registrationClose?}
  C -- yes --> CD[Countdown ticking + Register CTAs]
  C -- no --> CL[“Registrations closed” + CTA → #timeline]
  N --> E{now >= problems.releaseAt AND items.length > 0?}
  E -- yes --> PS[Problem cards unlocked]
  E -- no --> LK[Locked nodes + release time]
```

## 4. Register CTA

```mermaid
sequenceDiagram
  actor U as Visitor
  participant S as Site
  participant A as Analytics
  participant UN as Unstop
  U->>S: click Register / ▶ Run workflow
  S->>UN: window.open(links.register) — synchronously in click handler
  S->>A: track("register_click", { location })
  S->>S: play "workflow executed" animation (non-blocking)
  Note over UN: Registration + ₹ fee handled entirely by Unstop
```

## 5. NirmaanBot

```mermaid
sequenceDiagram
  actor U as Visitor
  participant L as Launcher
  participant P as Chat panel (client)
  participant R as /api/chat (server)
  participant RL as Upstash rate limit
  participant M as Anthropic API
  U->>L: hover/focus → prefetch panel chunk
  U->>L: click
  L->>P: open (focus input), restore sessionStorage history
  U->>P: types question (≤500 chars)
  P->>R: POST {messages[-8:], context?}
  R->>R: zod validate → 400 if bad
  R->>R: CHAT_ENABLED? else 503
  R->>RL: limit(ip)
  RL-->>R: ok / 429
  R->>M: messages.stream(system[cached] + history)
  M-->>R: text deltas
  R-->>P: streamed text/plain
  P->>P: append tokens, render sanitized markdown
  P->>P: save to sessionStorage
  alt 429 / 503 / network error
    P->>P: friendly message + local FAQ fallback (top 3 matches)
  end
```

**Secrets:** `ANTHROPIC_API_KEY` and Upstash tokens exist only in the server route. Nothing about the user is stored server-side. IP is used only as the rate-limit key (hashed).

## 6. Scroll choreography (who owns what)

```mermaid
flowchart TD
  L[Lenis] -->|raf via gsap.ticker| ST[ScrollTrigger.update]
  ST --> W[page-wire: DrawSVG + MotionPath scrub]
  ST --> SEC[Section timelines play once]
  ST --> PIN[Pinned: Brief strike-list, Pipeline horizontal]
  W -->|packet passes anchor| NB[NodeLabel status: queued→running→done]
  ST --> NAV[nav hide/show + progress wire]
  IO[IntersectionObserver] --> AS[active section → nav underline]
  IO --> HC[hero canvas pause/resume]
```

Order of pinned sections matters: create ScrollTriggers top-to-bottom, or call `ScrollTrigger.sort()` + `refresh()` after all islands mount (done in `SmoothScrollProvider`).
