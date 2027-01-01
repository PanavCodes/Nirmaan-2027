# DECISIONS.md — Why we chose what we chose

Format: **ID · Date · Decision · Why · Alternatives rejected · Revisit if…**
Append new decisions at the bottom. Never edit an old one — supersede it with a new ID.

---

### D-001 · 21 Dec 2026 · Next.js App Router + TypeScript
**Why:** Server Components give us full static HTML (SEO, no-JS, fast LCP) with small client islands for animation. One framework covers the site, the OG image (`next/og`) and the chatbot API route. Most AI coding tools know it best, which reduces hallucinated APIs.
**Rejected:** Astro (great for static, but React islands + API + streaming chat is smoother in Next for this team); Vite SPA (no SSR → worse SEO/LCP, no-JS fails).
**Revisit if:** we drop the chatbot and want a pure static export.

### D-002 · 21 Dec 2026 · Tailwind CSS v4 + CSS variable tokens
**Why:** Fast to write, tokens in one CSS file, no runtime cost. v4's `@theme` maps tokens directly.
**Rejected:** CSS Modules only (slower iteration), styled-components (runtime cost, RSC friction).

### D-003 · 21 Dec 2026 · GSAP (+ScrollTrigger, SplitText, DrawSVG, MotionPath) as the only animation library
**Why:** The site is scroll-choreographed (pins, scrubs, path-following packet, text splitting). GSAP is the most capable and reliable tool for exactly this, all its plugins are free, and `@gsap/react`'s `useGSAP` handles React cleanup. One library = one mental model, no fights over the same element.
**Rejected:** Motion/Framer Motion (great for component presence/layout, weaker for long scroll timelines and path motion; having both invites conflicts); CSS scroll-driven animations alone (Safari support and control are not enough yet for pins/scrubs).
**Note:** Small ambient loops (pulses, carets, blinks) are plain CSS keyframes — cheaper than GSAP (lesson from the Wispr site).

### D-004 · 21 Dec 2026 · Canvas 2D for the hero node graph, not Three.js/WebGL
**Why:** The effect is 2D (nodes, bezier wires, glowing dots). Canvas 2D does it in < 6 KB of our own code, works on every phone, no shader compile hitch, no 150 KB+ library. Pre-rendered glow sprites avoid `shadowBlur` cost.
**Rejected:** Three.js/R3F (bundle size, overkill), OGL (still WebGL complexity), SVG with 100+ animated elements (DOM cost).
**Revisit if:** the design changes to genuine 3D.

### D-005 · 21 Dec 2026 · Lenis smooth scroll, driven by GSAP ticker
**Why:** Gives the premium "weighted" scroll the reference sites have, and keeps ScrollTrigger in sync. Disabled for reduced motion and lite tier; touch uses native scroll.
**Rejected:** Locomotive Scroll (heavier, transforms the whole page), GSAP ScrollSmoother (requires wrapper restructuring; Lenis is lighter and keeps native scroll semantics).

### D-006 · 21 Dec 2026 · Content as typed TS files, zod-validated at build; no CMS, no DB
**Why:** ~1 month site lifetime, a handful of editors who can use GitHub. Build-time validation catches content mistakes. The same content object feeds UI and chatbot (single source of truth).
**Rejected:** Sanity/Contentful (setup time, accounts, cost), Google Sheet fetch (runtime failure modes).
**Revisit if:** non-technical organisers need to edit daily.

### D-007 · 21 Dec 2026 · NirmaanBot on Anthropic `claude-haiku-5-5`, context-stuffed, streamed via direct SDK
**Why:** Knowledge base is tiny → no RAG needed; whole content in the system prompt with prompt caching is cheap and avoids retrieval misses. Haiku-tier is fast and inexpensive and is good at following "only answer from this JSON" rules. Direct SDK keeps dependencies minimal and the stream code is ~30 lines.
**Rejected:** Vector DB + embeddings (needless complexity), Vercel AI SDK (extra abstraction/dependency for one endpoint), a no-code widget (can't control tone/rules/design).
**Open:** Q12 — budget and key owner. If no Anthropic key is available, alternatives are OpenAI or Google Gemini small models; would require a new decision ID and swapping `lib/chat/provider.ts` only.

### D-008 · 21 Dec 2026 · Upstash Ratelimit for the chat endpoint
**Why:** Serverless functions don't share memory; a hosted Redis counter is the simplest correct limiter on Vercel, with a free tier.
**Fallback:** in-memory limiter in dev / if Upstash env vars are missing (logs a warning).

### D-009 · 21 Dec 2026 · Registration stays on Unstop
**Why:** Unstop already has the listing, fee collection and team management. Building our own would duplicate payments and data protection work.

### D-010 · 21 Dec 2026 · Concept: "The site is the workflow"
**Why:** Learned from the Wispr site — a page that *performs* the theme is far more memorable than a generic "hackathon template". Automation's grammar (nodes, wires, triggers, runs, statuses) gives every section a natural visual language and a reason for each animation.
**Rejected:** Generic neon/cyberpunk hackathon look; 3D globe hero.

### D-011 · 21 Dec 2026 · Fonts: Clash Display + General Sans (Fontshare), JetBrains Mono, Tiro Devanagari Hindi
**Why:** Distinctive display face without licence cost; mono supports the "system log" language; Devanagari reflects the event's name. All self-hosted for performance and privacy.

### D-012 · 21 Dec 2026 · Device tiers (full / lite / reduced) decided once in a provider
**Why:** Most visitors are on mid-range Android from WhatsApp links. A central tier avoids every component sniffing devices differently and makes "lite" testable.

### D-013 · 21 Dec 2026 · Next 16.5 scaffold: Cache Components off, Tailwind via PostCSS
**Why:** `create-next-app@16.5.3` defaults to `cacheComponents: true` + `partialPrefetching: true` and wires Tailwind through `@tailwindcss/turbopack`. The site is one fully static page whose time-based UI (countdown, stage status) is computed client-side; Cache Components would force `"use cache"`/`<Suspense>` around any `Date` use and adds a rendering model none of the docs plan for. `@tailwindcss/turbopack` isn't on the DEPENDENCIES allow-list; `@tailwindcss/postcss` is and works with Turbopack via `postcss.config.mjs`.
**Rejected:** keeping the scaffold defaults (unplanned rendering semantics + unapproved package).
**Revisit if:** we add dynamic routes, or want the turbopack Tailwind loader for build speed (propose it in DEPENDENCIES first).
**Made by:** Claude Opus 5.5 (approved scope of T-01)

### D-014 · 21 Dec 2026 · Surface-aware text colours (WCAG AA fixes to the DESIGN palette)
**Why:** Measured against WCAG AA (4.5:1 normal text), several DESIGN §2 pairs fail as *text*: blueprint on ink 3.75 / ink-2 3.42, done-green on paper **1.75**, signal on paper 2.74, shebuilds on paper 2.81, blueprint on paper-2 4.04. The palette is kept exactly for fills, glows, wires and canvas; text uses variants instead — `blueprint-on-ink #6B8BFF`, `blueprint-on-paper #2449CC`, `done-on-paper #0F6A42`, `signal-on-paper #A93408`, `shebuilds-on-paper #A62A6A` (all ≥ 5.1:1 on both paper and paper-2, ≥ 5.7:1 on both inks). Sections set `surface-ink | surface-ink-2 | surface-paper`, and contextual utilities (`text-text`, `text-muted`, `text-link`, `text-status-done`, `text-accent`, `text-award`) resolve to the right variant automatically. Tailwind's default palette is reset (`--color-*: initial`) so only tokens exist.
**Rejected:** changing the base palette (loses the brand colours in fills); per-component manual variant picks (easy to get wrong on the next section).
**Revisit if:** organisers supply brand colours (Q8).
**Made by:** Claude Opus 5.5, approved by Ayaan (T-02 plan)

### D-015 · 21 Dec 2026 · Fontshare fonts as variable woff2 in `src/fonts/` via `next/font/local` (not `public/fonts`)
**Why:** `next/font/local` bundles the file itself into `/_next/static/media` (hashed, immutable cache, auto size-adjusted fallback); a copy in `public/` would also be served at `/fonts/*` and never used. Variable files beat the two static weights we need: Clash Display 29.4 KB vs 32.0 KB (600+700), General Sans 38.1 KB vs 47.7 KB (400+500) — and it's 2 preloads instead of 4 (PRD cap ≤ 4). Both cover weights 200–700. JetBrains Mono (latin) and Tiro Devanagari Hindi (devanagari) come from `next/font/google`, self-hosted at build time, `preload: false`.
**Licence (ITF FFL, kept at `src/fonts/ITF-FFL.txt`):** self-hosting on our own site is allowed; modifying/subsetting and redistributing via "repository … publicly accessible servers" are not. **⇒ The GitHub repo must stay private** (or the fonts must be removed before it goes public).
**Rejected:** static weights (bigger, 4 preloads); Fontshare API/CDN (third-party request, privacy, no size-adjusted fallback).
**Revisit if:** the repo needs to be public.
**Made by:** Claude Opus 5.5, approved by Ayaan (T-03 plan)

### D-016 · 21 Dec 2026 · Content schema extensions + where DESIGN.md microcopy lives
**Why:** ARCHITECTURE §3's schema can't represent some CONTENT.md facts without inventing data: "Registrations open — now" has no start date, the shortlist (24 Jan) and finale (30 Jan) have no announced time. Added a `Moment` type `{ at, precision: "datetime" | "date", unconfirmed, note? }` — `precision: "date"` stores midnight IST but the UI must never print a time; `Stage.start` is optional (absent = already running). Added schemas the doc omitted (Event, Dates, Links, Prizes with a podium-sum refinement). UI microcopy that exists only in DESIGN.md (nav labels, node labels, captions, status words, preloader lines) lives in `src/content/copy.ts`, each block tagged with its source section; facts inside UI strings (ticker prize/date, countdown target) are derived from structured content at render time so they can't drift. CONTENT.md stays human-owned and unedited.
**Rejected:** inventing times/dates to fit the original schema; hard-coding DESIGN microcopy in components (violates the no-copy-in-components rule).
**Revisit if:** organisers answer Q1/Q2 (set `precision: "datetime"`, drop `unconfirmed`).
**Made by:** Claude Opus 5.5 (T-04, user-authorised autonomous run)

---

### D-017 · 21 Dec 2026 · E2E runs on a production build, locally in installed Edge
**Why:** tests should see what users get (`next build && next start`), not the dev server (different chunking, no HMR noise). Port 3100 so a running `pnpm dev` doesn't collide; `reuseExistingServer` locally for fast reruns. This Windows machine has Edge but no Chrome; `channel: "msedge"` drives it without downloading Playwright's Chromium. CI (no `PW_CHANNEL`, `CI` set) uses the bundled Chromium. Two projects: desktop 1440×900 and mobile 360×800 (isMobile + touch) — the CHECKLIST B extremes.
**Rejected:** downloading browsers on every dev machine; testing only one viewport.
**Revisit if:** Safari-specific bugs appear (add a webkit project) or the build makes the suite too slow (split build from test in CI).
**Made by:** Claude Opus 5.5 (T-07, user-authorised autonomous run)

---

### D-018 · 21 Dec 2026 · Our own anchor-click handler instead of Lenis `anchors`
**Why:** in lenis 1.3.32 the `anchors` option calls `scrollTo` from a click listener but never `preventDefault`s, so the browser also does its instant jump, and the URL hash never updates (breaks deep links, back button, and the T-23 FAQ deep links). The provider listens on `document`, skips modified/new-tab clicks, prevents default, calls `lenis.scrollTo(target, { offset: -80 })` (`#top` → 0), `history.pushState`es the hash, and focuses `tabIndex=-1` targets (skip link → `#main`) on complete. Only active while Lenis is (full tier); other tiers use native anchors + `scroll-mt-20`.
**Rejected:** `anchors: { offset: -80 }` (double scroll, no hash); `scroll-behavior: smooth` for lite (ScrollTrigger warns it breaks refresh/restoration).
**Revisit if:** Lenis adds preventDefault + hash support to `anchors`.
**Made by:** Claude Opus 5.5 (T-08, user-authorised autonomous run)

---

### D-019 · 21 Dec 2026 · How perf budgets are tested
**Why:** T-12's done-when ("≥50fps with 4× CPU throttle", "0 allocations per frame") needs evidence, not eyeballing. Allocation: `tests/unit/node-graph.test.ts` runs 20k step+draw frames against a no-op context and asserts heap growth < 8 B/frame — any per-frame object/array/closure/string (≥16 B) fails it (verified by mutation: one array/frame → 60 B/frame). Needs `gc()`, which the test enables itself via `v8.setFlagsFromString` so every unit file runs in its own process (changed in T-26, B-011). FPS: tagged `@perf` and run alone via `pnpm test:perf` (desktop, 1 worker, CDP `Emulation.setCPUThrottlingRate 4`); `test:e2e` excludes it because parallel workers starve rAF (B-008) and the number becomes meaningless.
**Rejected:** Chrome heap snapshots in e2e (slow, noisy with Lenis/GSAP running); asserting fps inside the parallel suite.
**Revisit if:** CI runners are much slower than a dev laptop — then compare against a baseline rather than a fixed 50.
**Made by:** Claude Opus 5.5 (T-12, user-authorised autonomous run)

---

### D-020 · 22 Dec 2026 · Device tier decided pre-paint; hero title hidden until its intro
**Why:** islands mount after hydration, so any intro that hides content flashes final → hidden → animated. The <head> script (already flipping no-js → js) now also sets `html[data-tier]` by running `detectDeviceTier` itself — serialised with `Function.prototype.toString` via `tierScript()`, so there is one implementation. That function must stay self-contained (no imports, no outer variables, no inner functions: esbuild's keepNames wraps them in `__name`, which doesn't exist in the page); `tests/unit/device-tier.test.ts` runs the serialised script in a fake browser. CSS hides the hero h1 only for `html.js[data-tier="full"]` until TitleMorph sets `data-intro`; a 3s CSS failsafe reveals it if the island never runs. Reduced/lite/no-JS never hide anything.
**Trade-off:** on full-tier devices LCP waits for the intro (~hydration + ≤0.5s font + 2.2s). T-26b must measure this; if Lighthouse LCP suffers, options are a shorter first beat or letting LCP be the tagline.
**Rejected:** hiding with `js:` alone (would hide on reduced/lite too until hydration); hard-coding a second copy of the tier logic inline.
**Made by:** Claude Opus 5.5 (T-13, user-authorised autonomous run)

---

### D-021 · 22 Dec 2026 · Brief collapse uses computed transforms, not Flip.from
**Why:** the collapse sits inside a scrubbed, reversible timeline. `Flip.from` applies the end layout to the DOM when it is created and animates from the old one; scrubbing back would leave the end layout in place. Here nothing changes layout: steps translate (y from offsetTop/offsetHeight, so transforms from a half-played timeline can't skew the maths) and fade into the middle of the list + node block, and the node scales in there. Same First-Last-Invert-Play idea, transform/opacity only, with `invalidateOnRefresh` re-measuring on resize. Flip stays registered for a non-scrubbed use (e.g. T-17 node expansion).
**Rejected:** `Flip.fit` per step (10 extra tweens, same result); changing layout (list → display:none) at the end of the pin (layout shift under a pinned section).
**Made by:** Claude Opus 5.5 (T-16, user-authorised autonomous run)

---

### D-022 · 22 Dec 2026 · Layout that depends on the tier is chosen in CSS, pre-paint
**Why:** the pipeline is vertical everywhere except the full tier on desktop, where it is a horizontal pinned track. Switching layout from JS after hydration would reflow the page under the reader (and shift every ScrollTrigger below it). The head script already sets `html[data-tier]` before first paint (D-020), so a Tailwind variant `tier-full:` (`[data-tier="full"]` ancestor) picks the layout in CSS; JS only animates. No-JS has no data-tier, so it gets the vertical default.
**Also:** pinned sections use one helper, `centredPinStart(section, focus)` in `lib/motion.ts`: centre the focus element, never pin above the section's top, never let its bottom rise above the viewport's. Every island that pins calls `ScrollTrigger.sort()` + `refresh()` so triggers created earlier (nav, labels) account for the spacer.
**Rejected:** a JS-toggled `data-mode` on the list (reflow at hydration); `matchMedia` only (would make lite/reduced desktops horizontal too).
**Made by:** Claude Opus 5.5 (T-17, user-authorised autonomous run)

---

### D-023 · 22 Dec 2026 · Problem statements are gated by build time, verified with a dev-only fixture
**Why:** FR-4 locks statements until the release time. A client-side switch would mean the text sits in the HTML (and the RSC payload) before release — anyone could read it in view-source. And CONSTRAINTS forbid time in SSR output. So the server includes statements only when the page is *built* after the release time (`problemsUnlocked(release, count, new Date())` at module scope — a gate, never rendered). Consequence: someone must redeploy at 1 Jan 2027 12:00 PM IST (PRD Q16); until then the locked state shows, which is the intended fallback.
**Fixture:** the released cards/drawers can't be seen without real statements, and inventing statements is forbidden. `src/content/fixtures/problem-statements.fixture.ts` is loaded only when `NODE_ENV === "development"` and `NIRMAAN_FIXTURE_PS=1` (launch config `next-dev-fixtures`); every string says "fixture". Production builds replace NODE_ENV, so the branch is dead code — an e2e guard asserts the built HTML has no fixture text.
**Drawer:** native `<dialog>` + `showModal()` (focus containment, Esc, focus return from the browser); GSAP only animates.
**Rejected:** client-side unlock after hydration (leaks early, and no-JS would never unlock); ISR with a server clock (time in SSR).
**Made by:** Claude Opus 5.5 (T-19, user-authorised autonomous run)

---

### D-024 · 22 Dec 2026 · Google map is opt-in; brand colours only from tokens
**Why:** an embedded Google map costs ~500 KB+ and third-party requests on load (and cookies) for a section most visitors skim. The venue shows a decorative SVG "blueprint" and a button that swaps in the iframe on click (tested: zero google.com requests before the click). The embed URL (`links.mapsEmbed`) uses Google's keyless `?q=…&output=embed` form with the same place query as `links.maps`, so the two can't point at different places. If a CSP is added later (T-26), it needs `frame-src https://www.google.com`.
**Also:** partner tiles reveal a brand colour on hover only where the brand has a token (`--color-shebuilds`). We don't invent brand colours for Notion, Unstop, I-Foc or Dr. Rashel; real logos (Q7) will carry their own.
**Rejected:** always-on iframe (perf/privacy); Maps JS API (needs a key and billing).
**Made by:** Claude Opus 5.5 (T-22, user-authorised autonomous run)

---

### D-025 · 22 Dec 2026 · Preloader runs on CSS keyframes; the custom cursor keeps the native pointer
**Context:** T-25. A GSAP preloader starts only at hydration: on a slow phone the overlay would cover the painted hero until JS ran, and the 3s CSS failsafe could cut it off mid-wipe.
**Decision:** The boot animation (log typing + clip-path wipe) is CSS keyframes gated by the pre-paint `html[data-boot]`, so it ends ~1.15s after first paint whatever JS does; the island only hands over (sessionStorage + `nirmaan:booted`, which the hero intro awaits, capped at 2.5s). The custom cursor is an addition: the native pointer is never hidden.
**Why:** Bounded LCP cost with no dependency on hydration time; keeping the native pointer leaves text inputs, focus and assistive tech untouched (CONSTRAINTS).
**Made by:** Claude Opus 5.5 (T-25)

---

### D-026 · 22 Dec 2026 · Share image uses an outlined wordmark and a static JetBrains Mono file
**Why:** `next/og` reads only TTF/OTF/WOFF and no variable fonts; our Clash Display is a variable WOFF2. The NIRMAAN wordmark is therefore stored as path outlines (`lib/og-wordmark.ts`), and all other text uses a static Medium instance of JetBrains Mono (latin, 57 KB, OFL text alongside it). Both were generated from the fonts the site already ships; the TTF is read only at build and never sent to browsers.
**Also:** CSS variables don't exist in generated images, so `lib/brand.ts` repeats the few palette values needed; a unit test fails if they drift from `tokens.css`.
**Rejected:** the default Geist font (off-brand); fetching a font at build time (network-dependent builds); a hand-made PNG (goes stale when a date changes).
**Made by:** Claude Opus 5.6 (T-26, user-authorised autonomous run)

---

### D-027 · 22 Dec 2026 · Sections below the fold set up their animations in stages
**Context:** T-26b. When the device tier is detected, every section's `useGSAP` ran in one React commit: a 380–500 ms main-thread task on a 4×-throttled phone profile, when visitors first try to tap.
**Decision:** `<StagedTier>` hands the tier to one section per idle slot (`lib/stage-queue.ts`), in page order. Any scroll, tap or key runs the rest at once; deep links and the reduced tier aren't staged. The brief and pipeline are **not** staged: their pins add page height, so a nav click before they exist would scroll to the wrong place (B-012).
**Result:** 5 interleaved loads each way on one build: median blocking time 672 → 518 ms, longest task 382 → 275 ms. LCP 1.4–1.7 s and CLS 0.01 are unchanged.
**Not met:** initial JS is about 235 KB gzip against the PRD's 180 KB. React + Next take 122 KB and GSAP, its plugins, Lenis and the islands 78 KB. The remaining lever is loading DrawSVG/MorphSVG/SplitText on demand, which means editing the protected plugin registration in `lib/gsap.ts`, so it needs the user's OK.
**Rejected:** `content-visibility: auto` (breaks ScrollTrigger measurements); loading each island with its own dynamic import (more requests on 4G, same setup work).
**Made by:** Claude Opus 5.6 (T-26b, user-authorised autonomous run)

---

---

### D-028 · 22 Dec 2026 · NirmaanBot request settings differ from CHATBOT §3
**Why:** `claude-haiku-5-5` returns a 400 for any temperature other than the default, and it thinks before answering, with that thinking counted inside `max_tokens`.
**Decision:** no temperature; `effort: "low"`; `max_tokens` 1024 instead of 400, so thinking can't cut an answer short (rule 3 of the prompt keeps replies to 1–4 sentences). Bot replies sent back as history may be up to 2,000 characters, since a reply is often longer than the 500 allowed for a question. `{{today}}` moved after the knowledge JSON: before it, the changing time would defeat prompt caching. Added a FORMAT note matching what the UI can render. The nine rules are word for word.
**Also:** a missing API key counts as switched off (503 → FAQ fallback), so the site can launch before Q12 is answered. Without Upstash or `RATE_LIMIT_SALT`, limits are per server instance and a warning is logged. IPs are only ever used as a salted hash. Unreleased problem statements are never put in the prompt, but once released they appear at the release time without a redeploy, unlike the page (D-023).
**Rejected:** a different model just to keep temperature; turning thinking off (low effort already skips it on simple questions).
**Made by:** Claude Opus 5.6 (T-27, user-authorised autonomous run)

---

---

### D-029 · 22 Dec 2026 · Purple theme; the orange accent is gone
**Why:** the user passed on a friend's review: make the site a bit more purple, and drop the orange button.
**Decision:** only token values changed, not names or usage: ink and paper are tinted purple, `blueprint` (wires, nodes, grid) goes from blue to violet `#6B3DF5`, and `signal` (register buttons, packets, highlights) from orange to lilac `#A97BFF`. Buttons keep dark text (6.46:1). Every text colour was re-measured: at least 5.1:1 on both light surfaces and 5.5:1 on both dark ones. Green still means "done" and pink is still only for the All-Girls award.
**Trade-off:** the buttons no longer have a contrasting hue; they stand out by brightness instead.
**Rejected:** dark violet buttons with white text (on the dark sections they sank into the background: violet on ink is 3.35:1).
**Made by:** Claude Opus 5.6, at the user's request

---

### D-030 · 22 Dec 2026 · The countdown is an interactive dot-matrix clock
**Why:** the user asked for the reaction of the timer on openai.com/build-week in place of our digit cells.
**Decision:** own Canvas 2D engine (`lib/dot-clock.ts`), no new package. Dots are sampled from JetBrains Mono, so the numerals are ours. Each dot is a spring that the pointer pushes away. The loop stops as soon as everything is at rest, so an untouched clock costs a few frames per second at most. The canvas overhangs its box so scattered dots aren't cut off, and `touch-action: pan-y` keeps page scroll native.
**Rejected:** DOM dots (about 1,700 elements); GSAP per dot (same count of tweens); running the animation all the time.
**Revisit if:** the hero gets a second heavy canvas.
**Made by:** Claude Opus 5.6, at the user's request

---

### D-031 · 22 Dec 2026 · Tickable brief, tighter sections, real partner logos
**Why:** the user's review: too much empty space, "I should be able to tick", logos with what each partner does instead of "connected", and a cut-off footer name with odd A's.
**Decision:** the brief is a list of real checkboxes plus a "run" button, and no longer a pinned scroll animation: a scroll that ticks boxes would fight the visitor's own ticks, and the pin and collapse were what left the card empty. Section padding is halved. Partner logos keep their own colours on light tiles (CONSTRAINTS: never recolour). The footer name is sized to fit, and `paint-order: stroke` with a page-coloured fill hides the variable font's overlapping outlines. `Partner` schema: `about` added, `logo` is now `{ src, width, height }`.
**Trade-off:** one scroll effect less on desktop.
**Rejected:** guessing the SheBuilds and I-Foc logos (Q18).
**Made by:** Claude Opus 5.6, at the user's request

---
### D-032 · 22 Dec 2026 · The countdown runs to the problem statement release, and is bigger
**Why:** the user asked for a bigger timer, not for registration closing but for the problem statement release.
**Decision:** the hero counts to `dates.problemStatementsRelease` (still the Q4 placeholder, shown as "to be confirmed") and disappears at zero. It is about 1.5× bigger; on phones the only way to do that is two lines, kept narrow enough to clear the chat button. The mobile register pill lost its "29d left" for the same reason. The registration deadline stays as text in the timeline and the final CTA, and still switches the hero button to "View timeline". This replaces the target in PRD FR-1 (human-owned, see Q17).
**Performance:** the bigger canvas cost frames, so a tick now repaints only the digits that change.
**Rejected:** an "out now" message at zero: statements only appear after a rebuild (D-023), so it could be untrue.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-033 · 22 Dec 2026 · The repo also builds for Cloudflare Pages, as static files
**Why:** the user shows the site on Cloudflare Pages and wants to deploy it from GitHub. Until now that needed a hand-edited copy of the project.
**Decision:** with `CF_PAGES=1` (Cloudflare sets it in every build) `next build` exports to `out/`. The chat endpoint is `route.server.ts`, and `pageExtensions` only includes that ending in the normal build. `public/_headers` holds Cloudflare's file types and caching. No new package. Vercel stays the plan for the real launch (CLAUDE.md).
**Trade-off:** NirmaanBot can't answer on Cloudflare; the panel says it is resting and shows matching FAQs. Same for statements: a rebuild is needed at release (Q16).
**Rejected:** the OpenNext or vinext adapters: new packages, and the free plan's limits would still need checking.
**Settings:** preset "Next.js (Static HTML Export)", build command `npx next build`, output `out`, variable `PNPM_VERSION=12.30.1`. A project created by direct upload can't be connected to Git later: create a new one.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-034 · 22 Dec 2026 · The same static build also deploys as a Cloudflare Worker
**Why:** the user's GitHub import created a Worker, not a Pages project. Without a config file `wrangler deploy` set up the OpenNext adapter by itself and failed on a Worker name that doesn't exist (package name `nirmaan-27`, project `nirmaan-2027`, since renamed `sparc`; the name in the file must match).
**Decision:** `wrangler.jsonc` describes an assets-only Worker serving `out/` with our 404 page; its presence turns the automatic setup off. `WORKERS_CI=1` (set by Cloudflare) switches on the same static export as `CF_PAGES=1`. No new package. The file has no `pages_build_output_dir`, so it is not a Pages config.
**Trade-off:** same as D-033. Workers doesn't tell the build its address, so it is written in `src/lib/site-url.ts` (`WORKER_URL`): change it there, or set the build variable `NEXT_PUBLIC_SITE_URL`, whenever the address changes. Without it, link previews pointed to localhost.
**Rejected:** the OpenNext adapter, as in D-033.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-035 · 27 Dec 2026 · Partners have an optional title; links include Discord
**Why:** Unstop and the organisers gave official partner titles, and asked for the Discord link beside WhatsApp, Instagram and LinkedIn.
**Decision:** `Partner.title` (optional; without one the tile shows the role) and `Links.discord` (nullable like the other socials). NirmaanBot's knowledge gets both.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-036 · 28 Dec 2026 · A rotating 3D infinity behind the hero graph, drawn on Canvas 2D
**Why:** the user asked for a 3D infinity turning behind the hero, keeping the boxes that appear on click.
**Decision:** own small engine (`lib/infinity.ts`), no new package. It has its own canvas behind the graph, redrawn 30 times a second at up to 1.25× resolution, with the soft surface at half resolution under sharp lines. A dark veil, not a mask, dims it behind the text. A device below about 36 fps gets a lighter version, then a still one (`data-level`). The highlight is `blueprint-on-ink`; `signal` stays reserved for a visitor's own nodes, so the hero test matches that colour more tightly.
**Measured without a GPU (worst case), before the infinity → with it:** laptop 60 → 60 fps, 2× screen 59 → 41 (21 in the first version), laptop with 4× slowdown 60 → 52 (infinity still), phone with 4× slowdown 60 → 60. Not yet measured on a real phone.
**Rejected:** ready-made 3D models (tens of thousands of triangles, licence limits, and they need a 3D library, D-004).
**Revisit if:** a real device still stutters.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-037 · 28 Dec 2026 · Full organiser and school names; SPARC logo as a vector
**Why:** the organisers asked for the full names instead of SPARC and MPSTME, and for their logo on the site.
**Decision:** visible copy uses the full names; `organiser.short` stays for the logo's alt text and NirmaanBot. `public/logos/sparc.svg` was traced from the logo in the Unstop banner, at the organisers' request, with "AND RESEARCH CLUB" in the tagline. It is white, so it always sits on dark: first in the partners section and in the footer.
**Revisit if:** the organisers have the original vector file: replace the SVG.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-038 · 1 Jan 2027 · Each problem statement has its own page
**Why:** the briefs are 1,500 to 2,000 words with tables. The side panel (DESIGN §5.5) showed one paragraph and had no place for the PDF or the sample data. The user asked for a new page with the hero's infinity, the timer's digits for the number, and the company's logo.
**Decision:** `/problems/ps-01` to `ps-04`, static, built only after the release time (D-023 still holds). Homepage cards link there in a new tab; the panel and its dev fixture are gone. The number is `DotClock` with "P" and "S" added. Briefs are typed JSON outside `content`, so the homepage and NirmaanBot don't carry them. `ProblemStatement` gained `slug`, `subtitle`, `company` and `files`. The boot overlay plays on the homepage only.
**Trade-off:** the pages have no chat button. Files in `public/` are public as soon as they are pushed, whatever the clock says.
**Limit:** Cloudflare refuses files over 25 MB; the biggest ZIP is 10 MB.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-039 · 1 Jan 2027 · After the release, the countdown runs to the end of submissions
**Why:** the timer vanished at 12:00 PM on 1 Jan, and the hero had no way to the statements. The user asked for both, and for the outdated submission text to be fixed.
**Decision:** the hero counts to `dates.round1End` and has a "View problem statements" button. The FAQ and Round 1 list what the briefs ask for. Replaces the target in D-032.
**Made by:** Claude Opus 5.6, at the user's request

---
### D-040 · 1 Jan 2027 · Cloudflare Web Analytics counts visits
**Why:** the user asked for a visitor count. Vercel Analytics (F15) only works on Vercel, and the site is served by a Cloudflare Worker.
**Decision:** the Cloudflare snippet is in the root layout, only when `WORKERS_CI=1`. No package and no cookies. Numbers are in the Cloudflare dashboard, not on the site.
**Made by:** Claude Opus 5.6, at the user's request

---
<!-- Template for new entries
### D-0XX · DD Mon YYYY · <decision>
**Why:**
**Rejected:**
**Revisit if:**
**Made by:** (human / model name — also log in MODELS.md)
-->
