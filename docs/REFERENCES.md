# REFERENCES.md — What we took from the reference sites

Studied 21 Dec 2026 in a live browser (structure, computed styles, keyframe names, screenshots).

## 1. hackos.scaler.com/wispr — "India Runs on Voice" (Scaler × Wispr Flow)

**What it does well — and what we borrow:**

| Observation | How Nirmaan uses it |
|---|---|
| **The site acts out the product.** Headlines contain filler words ("Three rounds, **um,** two online…") with a "Filler removed" tag — the site performs Wispr's feature. | "The Brief" section strikes out manual steps and collapses them into one automated node. Whole page = a running workflow. |
| **Section timecodes** like a voice recording (`00:37`, `01:09`). | Mono **node labels** with execution metadata: `03 · PIPELINE · rounds.run() · ran in 0.42s`. |
| **Rounds as Indian railway platforms** — yellow station signboards ("WARM-UP · PF 1 · ONLINE"), "Now announcing: Round 1 departs from platform 1", line-art city skyline. Deeply local, memorable metaphor. | Rounds as **pipeline stages** with live statuses. Keep one local touch: Devanagari **निर्माण** in the hero intro. |
| **Multilingual greetings** pinned to a glowing India map (नमस्ते Delhi, வணக்கம் Chennai…). | Devanagari title morph; optional v2: map of participating colleges. |
| **Hero countdown** + strong two-line headline with a serif-italic emphasis ("*Build for them.*"). | Countdown in hero; display + mono contrast. |
| **Marquee band** ("FREE TO ENTER · India Runs on Voice · ₹30 L in prizes"). | Velocity-reactive ticker. |
| **Big prize figure** + tiered list + perks. | `₹20,000` counter + podium + special outputs. |
| **FAQ with filter tabs and counts** + "Still stuck?" box (Discord, email). | Same pattern, with NirmaanBot as the first "still stuck" option. |
| **Sticky bottom pill** (`Registrations · Closed · Log in →`). | Sticky mobile register pill with countdown. |
| **"Download pass" ticket card** ("Admit one", builder number). | v2 idea: after registering, generate a shareable "Builder pass" image. Not in v1. |
| Palette: dark green-black hero → cream (`#FFFFEB`) body, lavender CTA (`#F0D7FF`), warm accent chips (`#FFA946`, `#FFCF26`). Fonts: Plus Jakarta Sans, DM Sans, **DM Serif Display** italic for emphasis, Noto Indic scripts. | Same dark→light rhythm (ink ↔ paper), but our own palette (blueprint blue + construction orange) and type (Clash Display / General Sans / JetBrains Mono). |
| ~30 named CSS keyframes (`blink`, `scan`, `wiggle`, `pulse`, `pop`, `bump`…) — lots of small, cheap CSS micro-animations rather than one heavy library. No GSAP/Three globals detected; one canvas. | Use CSS keyframes for ambient micro-motion (pulses, blinks, carets); reserve GSAP for scroll choreography. One canvas only (hero). |

**Don't copy:** their illustrations, copy, station-board art, colours or layout one-to-one. Borrow the *principles*.

## 2. openai.com/build-week — OpenAI Build Week

| Observation | How Nirmaan uses it |
|---|---|
| Pure black hero with a **starfield and a planet horizon** rising from the bottom — cinematic, minimal text ("OpenAI Build Week"). | Hero restraint: one big title, lots of negative space, living background (our node graph instead of stars). |
| Timecode `00:00:00:00` in the hero. | Our mono countdown; since D-030 also made of dots that scatter from the pointer (own code and numerals). |
| Two CTAs: primary white pill + secondary dark pill. | Primary orange pill + ghost pill. |
| **Winners grid** by category with screenshots, project names, builders; **judges grid** with portraits. | v2 (post-30 Jan): winners page + jury section once names are confirmed. |
| Closing CTA: "What will you build?" | Final CTA: "Don't just imagine solutions. Build them." |
| Calm, generous spacing; huge type; very few elements per screen. | Section padding `clamp(96px,14vw,200px)`; max ~3 ideas per viewport. |

## 3. Other inspiration (look, don't copy)

- **n8n / Zapier / Make** editors — node shapes, wire curves, "execute workflow" button, run logs with green ticks.
- **Linear / Vercel launch pages** — gradient-free dark UI, crisp mono metadata.
- **Blueprint / architectural drafting** — grid paper, dimension lines, title blocks (use a drafting "title block" in the footer: `PROJECT: NIRMAAN '27 · SHEET 01/01 · DRAWN BY: SPARC`).
