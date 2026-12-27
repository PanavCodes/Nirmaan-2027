# DESIGN.md — Visual system, motion & section-by-section interaction spec

## 1. Concept: "The site is the workflow"

The Wispr hackathon site (see `REFERENCES.md`) works because the page *behaves like the product*: filler words get struck out, rounds are railway platforms, sections carry recording timecodes. We do the same for **automation**.

**Nirmaan (निर्माण) means "construction / creation".** Automation means **triggers → steps → outputs**. So:

- The page is a **workflow canvas** drawn on **blueprint paper**. Sections are **nodes**; a single **wire** runs down the page connecting them; as you scroll, a glowing **data packet** travels the wire and each node **executes** (status: `queued → running → done ✓`).
- Every section header carries a small **node label** in mono, like `03 · TRIGGER · on_scroll` or `07 · OUTPUT · prizes.json`, plus an execution time stamp (`ran in 0.42s`) — our equivalent of Wispr's timecodes.
- Manual effort gets **automated away on screen**: in "The Brief", a messy list of manual steps (copy, paste, email, follow up, repeat…) is struck through one by one and collapses into a single clean node.
- The title starts as **निर्माण** in Devanagari, then morphs into **NIRMAAN '27** — "construction" being built.
- The final CTA is a big **▶ Run workflow** button. Pressing it fires the whole graph, then opens Unstop.

Tone: confident, a little playful, engineering-literate. Not "cyberpunk neon". Think *precise drafting table + live system log*.

## 2. Design tokens

Define in `src/styles/tokens.css` and map in Tailwind v4 `@theme`.

### Colour

| Token | Hex | Use |
|---|---|---|
| `--color-ink` | `#0F0A1A` | Primary dark background (hero, pipeline, final CTA) |
| `--color-ink-2` | `#1b1330` | Raised dark surfaces, cards on dark |
| `--color-paper` | `#F4F0FB` | Light "blueprint paper" sections (brief, prizes, FAQ) |
| `--color-paper-2` | `#E6DEF5` | Cards on paper |
| `--color-grid` | `rgba(124, 82, 255, 0.10)` | Blueprint grid lines (on both themes) |
| `--color-blueprint` | `#6B3DF5` | Wires, links, focus, "running" |
| `--color-signal` | `#A97BFF` | Primary CTA, packet glow, highlights (lilac; orange until D-029) |
| `--color-done` | `#2FD08A` | "done ✓" status, success |
| `--color-queued` | `#958DA8` | "queued" status, muted text on dark |
| `--color-text` | `#0F0A1A` on paper / `#F4F0FB` on ink | Body |
| `--color-muted` | `#5F5775` on paper / `#AEA6C2` on ink | Secondary |
| `--color-shebuilds` | `#E85DA8` | Only for the Best All-Girls Team award accent |

Contrast: **CTA buttons use ink text on lilac** `#A97BFF` (6.46:1, passes AA). Check every pair with a contrast tool and log it in `CHECKLIST.md`.

### Type

| Role | Font | Notes |
|---|---|---|
| Display | **Clash Display** (Fontshare, free licence) 600/700 | Headlines, numbers. Tight tracking (-0.02em). |
| Body | **General Sans** (Fontshare) 400/500 | Paragraphs, UI |
| Mono | **JetBrains Mono** 400/500 | Node labels, logs, countdown, timecodes |
| Devanagari | **Tiro Devanagari Hindi** (Google Fonts, OFL) | Only "निर्माण" and the occasional decorative word. Subset to the glyphs used. |

Self-host via `next/font/local` (Fontshare) and `next/font/google`. Preload Display + Body only.

Scale (fluid, `clamp`): `display-xl` 56→144px, `display-l` 40→96px, `h2` 32→64px, `h3` 22→32px, `body-l` 18→20px, `body` 16px, `mono-s` 12–13px uppercase +0.08em tracking.

### Grid, spacing, shape

- 12-column grid, max width 1320px, gutters 24px (16px mobile).
- Section vertical padding: `clamp(56px, 7vw, 96px)` (D-031; was up to 200px, which left 400px between two sections).
- Radii: cards 20px, buttons 999px (pills), nodes 14px.
- Borders: 1px `currentColor` at 15% opacity. Nodes on dark get a 1px blueprint border that brightens when "running".
- Background: blueprint grid (24px minor / 120px major lines) as a single CSS `background-image` — never DOM lines.
- Grain: one tiny tiled noise PNG at 4% opacity over everything (`pointer-events:none`).

### Iconography

Lucide icons (stroke 1.5). Node glyphs: ⚡ trigger, ◇ condition, ⚙ action, ⬡ AI, ▣ output — drawn as SVG, not emoji.

## 3. Motion principles

1. **Everything has a cause.** Motion is triggered by scroll position, hover, click or time — never ambient wiggle for its own sake (except the hero canvas and packet).
2. **One easing family.** `--ease-out: cubic-bezier(.16,1,.3,1)` (expo-out) for entrances; `--ease-inout: cubic-bezier(.65,0,.35,1)` for scrubbed/morph; `power2.out` in GSAP terms where simpler.
3. **Durations:** micro 150–250ms; UI 300–500ms; section entrances 600–900ms; hero intro total ≤ 2.2s.
4. **Stagger** text by line (SplitText `type: "lines,words"`, mask lines), 0.06–0.08s.
5. **Scrub sparingly.** Only the wire/packet, "The Brief" strike-through, and the pipeline use `scrub`. Everything else plays once (`toggleActions: "play none none none"`), `once: true`.
6. **60fps or cut it.** If a tween can't hold frame rate on a 4-core phone, it goes in lite mode only.
7. **Reduced motion** = final states, opacity fades ≤150ms, no scroll-jacking, no parallax, no canvas loop.

## 4. Global systems

### 4.1 Smooth scroll
Lenis (`lerp: 0.1`, `smoothWheel: true`, touch native). Drive with `gsap.ticker` and call `ScrollTrigger.update` on Lenis scroll. Disabled in reduced-motion and lite mode. Anchor links use `lenis.scrollTo(target, { offset: -80 })`.

### 4.2 The wire + packet (signature)
A single absolutely-positioned SVG path running down the page's left gutter (desktop) or centre seam between sections (mobile: hidden; replaced by a thin top progress wire in the nav).
- Path is drawn with `DrawSVG` scrubbed to page scroll.
- A packet (8px lilac circle + 24px soft glow via a pre-rendered radial-gradient, not CSS blur) rides the path with `MotionPathPlugin`, scrubbed.
- When the packet passes a section's node anchor, that section's node badge flips `queued → running` (blueprint pulse) and then `done ✓` (green) once the section is 60% through the viewport.
- Recompute path on resize (debounced 200ms) via `ScrollTrigger.refresh()`.

### 4.3 Node labels
Component `<NodeLabel index="03" kind="trigger" name="on_scroll" ranIn="0.42s" status={…} />`. Mono, uppercase, tiny status dot. On enter: label types in (scramble text, 400ms).

### 4.4 Custom cursor (desktop, fine pointer only)
- 10px ring that lags the pointer (quickTo, 0.15s).
- Over interactive elements: ring snaps to the element's bounds as a rounded rectangle "selection box" (like selecting a node in n8n) — achieved by tweening a fixed-position div's transform/scale, not width/height.
- Over the hero canvas: ring becomes a "+" (connect mode).
- Hidden on touch, lite mode, reduced motion. Native cursor never hidden on text inputs.

### 4.5 Magnetic buttons
Primary CTAs pull toward the pointer up to 10px within a 80px radius; inner label moves 1.5× for depth. `quickTo` on x/y.

### 4.6 Preloader (once per session)
Black ink screen, mono log lines type in fast:
```
> nirmaan.init()
> loading nodes ........ 12/12
> connecting wires ..... ok
> status: ready
```
Then a horizontal wipe (clip-path) reveals the hero. Total ≤ 1.2s, skipped if `sessionStorage.nirmaanBooted`, skipped in reduced motion. Must not block LCP: hero HTML is rendered underneath; preloader is an overlay that starts at opacity 1 only when `.js` is present.

### 4.7 Section transitions
Between dark (ink) and light (paper) sections: the next section's top edge enters with a clip-path "blueprint unroll" (inset from 100% bottom → 0) scrubbed over 20% of viewport. No page transitions (single page).

### 4.8 Device tiers
`src/lib/device-tier.ts` → `"full" | "lite" | "reduced"`.
- `reduced`: prefers-reduced-motion.
- `lite`: `hardwareConcurrency <= 4` OR `navigator.connection.saveData` OR `deviceMemory <= 4` OR viewport < 400px.
- `full`: everything else.
Expose via React context; components read it, never sniff themselves.

## 5. Section specs

Each section lists: **layout**, **entrance**, **interactions**, **mobile**, **reduced/lite**.

### 5.1 Nav
- **Layout:** Left: SPARC mark + "NIRMAAN '27" wordmark. Centre (desktop): About · Problems · Timeline · Prizes · FAQ. Right: "Ask NirmaanBot" ghost button + "Register" lilac pill.
- Transparent over hero; after 80px scroll, becomes ink at 80% with `backdrop-filter: blur(12px)` (static, not animated).
- Hides on scroll down, shows on scroll up (translateY).
- Active section link gets a small blueprint underline that slides between links (FLIP via GSAP).
- **Progress wire:** 2px line under nav fills with scroll; tiny lilac packet at its head.
- **Mobile:** hamburger → full-screen ink overlay; links stagger in as node rows (`01 → About`), close with ×. Focus trapped.

### 5.2 Hero (`#top`) — dark
- **Layout:** Full `100svh`. Centre: eyebrow mono `SPARC × SheBuilds present` · title · tagline `Build beyond boundaries.` · sub: `National-level AI & Workflow Automation Hackathon · Online qualifier + on-campus finale at MPSTME, Mumbai` · CTA row (Register / Ask NirmaanBot) · countdown strip · 3 fact chips (`₹20,000 prize pool` · `Teams of 1–3` · `Open to all colleges`).
- **Background canvas (signature):** Canvas 2D node graph. 14–22 nodes (lite: 8) drift slowly on a blueprint grid; bezier wires connect them; packets (small glowing dots) travel along wires. Near the pointer (≤160px), nodes gently attract and wires brighten. Clicking/tapping empty canvas spawns a new "trigger" node that emits a burst of 3 packets, then fades after 6s (max 5 user nodes). Pauses when hero is off-screen (IntersectionObserver) and when tab hidden. DPR capped at 2 (lite: 1).
- **3D infinity (D-036):** behind the graph, a violet wireframe tube shaped like ∞ turns once every 22s, slower when it faces the viewer. Visitor nodes appear in front of it. Lite: less detail. Devices that can't keep up: lighter, then still. Reduced: still.
- **Title intro:** "निर्माण" (Tiro Devanagari, huge, blueprint-stroke outline only) draws in with stroke-dashoffset (0.8s) → cross-fades/morphs to "NIRMAAN" (Clash Display) letters rising from masked lines (0.6s, stagger 0.04) → "'27" types in mono with lilac caret. Implement the morph as two stacked SVG/text layers with clip-path wipe — do not attempt glyph-to-glyph MorphSVG (scripts differ).
- **Countdown:** mono digits `DD:HH:MM:SS` made of dots on a canvas (D-030). Dots move away from the pointer or finger, turn lilac and spring back; a click/tap throws them. A changed digit morphs dot by dot. Label: `Problem statements release in`; target = the release time from content, with the date as text below; the timer disappears at zero (D-032). Max width 56rem.
- **Scroll-out:** title scales to 0.92 and fades to 0.4 while canvas parallaxes at 0.5× (full tier only).
- **Mobile:** canvas at lower node count, title size `clamp`, CTAs stacked full width, countdown on two lines (`DD:HH` over `MM:SS`), narrow enough to stay clear of the chat button.
- **Lite:** the graph and its white packets keep moving, with 8 nodes and no pointer attraction (B-015).
- **Reduced:** static canvas frame (a tap still adds a node, without movement).
- **Reduced/lite:** title shows final state, countdown still ticks (no morph). Lite keeps the dots' reaction to touch; reduced only changes their colour.

### 5.3 Ticker
- Two counter-direction rows of uppercase Clash Display: `NATIONAL-LEVEL ✦ AI & WORKFLOW AUTOMATION ✦ ₹20,000 PRIZE POOL ✦ SOLO OR TEAMS OF 3 ✦ CROSS-COLLEGE TEAMS ✦ FINALE AT MPSTME MUMBAI ✦ 30 JAN 2027 ✦`.
- Base speed constant; scroll velocity adds speed and skews the row (`skewX` up to 6°) then eases back (Observer / ScrollTrigger `getVelocity`).
- Hover pauses (desktop).
- Rows are CSS-transform loops (duplicated content), GSAP only for velocity modulation.
- Reduced: static single row.

### 5.4 The Brief (`#about`) — paper
- **Node label:** `01 · TRIGGER · find_task()`
- **Layout:** Left column: big statement *"Find a task worth automating, and build a solution that actually delivers."* Right column: a "manual process" card listing 8–10 manual steps with checkboxes: `Open spreadsheet`, `Copy rows`, `Paste into email`, `Chase replies`, `Update tracker`, `Remind again`, `Export report`, `Repeat tomorrow`.
- **Interaction (D-031):** real checkboxes the visitor ticks: the step is struck through and `Manual steps` counts down. The button `⚙ Your workflow — runs itself` ticks whatever is left, one by one, and starts over when pressed again. Not pinned.
- **Reduced:** same, without transitions; the button ticks everything at once.
- **No JS:** steps can be ticked; counter and button hidden.

### 5.5 Problem Statements (`#problems`) — ink
- **Node label:** `02 · INPUT · problem_statements[]`
- **Locked state (until release):** 4–6 node cards in a connected graph layout, each with a lock glyph, scrambled title text that re-scrambles every 3s (mono), and `Unlocking 1 Jan 2027 · 12:00 PM IST`. Hover: card lifts 4px, wire to it brightens. A note: "Problem statements drop when Round 1 opens. Want a nudge? Join the WhatsApp community." (link).
- **Released state:** cards show track number, title, one-line summary, domain tags. Hover: 3D tilt (max 6°, perspective 800px) + glare gradient following pointer. Click → right-side drawer (mobile: bottom sheet) with full statement, expected deliverables, and **"Ask NirmaanBot about PS-0X"** button that opens chat pre-filled.
- **Entrance:** cards connect in sequence — wire draws to card 1, card 1 pops (scale 0.9→1, opacity), wire to card 2… (0.15s apart).
- **Reduced:** static cards, no tilt, no scramble.

### 5.6 Pipeline / Timeline (`#timeline`) — ink
- **Node label:** `03 · PIPELINE · rounds.run()`
- **Layout (desktop):** horizontal pipeline, **pinned and scrubbed horizontally** across ~250vh: five stage nodes connected by a thick wire:
  1. `Registrations open` — now
  2. `Round 1 · Online Qualifier` — 1 Jan, 12:00 PM → 23 Jan, 11:59 PM IST — "Submit a presentation in the organisers' format + a video demo of your prototype."
  3. `Registration deadline` — 20 Jan 2027, 11:59 PM IST
  4. `Shortlist announced` — 24 Jan 2027 — "By email and phone."
  5. `Round 2 · Grand Finale (Offline)` — 30 Jan 2027 at MPSTME, Vile Parle — "Present to the jury in person. Attendance required."
- Each node shows status badge from FR-2 (`done ✓` green, `running ●` pulsing blue, `queued ○` grey) and a mono run log line (`[12:00:00] round_1.start()`).
- The packet travels the wire with scroll; on reaching a node, node expands its details (height via FLIP/scale, not height tween).
- **Mobile:** vertical pipeline, not pinned. Wire draws as you scroll; nodes expand on enter.
- **Reduced:** vertical list, all expanded.

### 5.7 Outputs / Prizes (`#prizes`) — paper
- **Node label:** `04 · OUTPUT · prizes.json`
- **Total:** huge `₹20,000` counter (0 → 20,000 over 1.2s, en-IN format) + caption "in cash, plus goodies from Notion & Unstop, certificates and internship opportunities".
- **Podium:** three cards — 2nd (left, ₹6,000), 1st (centre, raised, ₹11,000), 3rd (right, ₹3,000). Each: "Cash prize + Certificate + Goodies from Unstop/Notion". Entrance: cards rise from below in order 3rd → 2nd → 1st, 1st lands with a small lilac spark burst (6 particles, CSS transforms).
- Hover: tilt + glare (desktop). Numbers count up on enter.
- **Special outputs row:** `Best All-Girls Team — in-kind prize from SheBuilds` (pink accent), `Internship opportunities — PPIs/internship conversations with companies`, `Participation certificate for everyone`.
- Footnote: "Prizes and certificates released within 14 days after the event."
- **Reduced:** final numbers, no tilt.

### 5.8 Who Can Join (`#eligibility`) — paper
- **Node label:** `05 · CONDITION · if (you.canBuild)`
- **Team-size widget:** a 1–3 segmented control (also draggable slider). Selecting 1/2/3 adds/removes avatar nodes connected by wires (spring in). Caption updates: `1 → "Solo? Absolutely allowed."`, `2 → "Duo. Split the build and the pitch."`, `3 → "Full squad. Max team size."`.
- **Eligibility chips** (stagger in): Undergraduate · Postgraduate · Engineering · Management · Arts, Commerce & Sciences · Law · Medical · Cross-college teams ✓ · Any skill level ✓.
- **Condition visual:** a diamond `◇` node with two branches: `true → Register` (lilac), `false → Ask NirmaanBot` (ghost).

### 5.9 Partners (`#partners`) — ink
- **Node label:** `06 · INTEGRATIONS · partners`
- Grid of logo tiles styled as "integrations" (like Zapier's app grid): SheBuilds (co-organiser), Notion, Unstop, I-Foc, Dr. Rashel, Zepto. Logos in their own colours on white tiles; hover, focus or a touch screen splits the tile down the middle: logo left, name, role and what they do right (D-031). Three equal columns, so half a tile fits the text; one column on phones.
- Without a logo file (Q7): typeset name.

### 5.10 Venue (`#venue`) — ink-2
- **Node label:** `07 · DEPLOY · on_campus`
- Left: "Grand Finale · 30 Jan 2027", "Mukesh Patel School of Technology Management & Engineering, NMIMS, Vile Parle (W), Mumbai 400056", "Open in Google Maps" link.
- Right: stylised blueprint map (static SVG of Vile Parle area with a pulsing pin) — **not** an embedded Google map by default (perf). Button "Load interactive map" swaps in the iframe on click.

### 5.11 FAQ (`#faq`) — paper
- **Node label:** `08 · DEBUG · faq`
- Filter tabs with counts; active tab underline slides. Filtering changes the layout at once; questions that moved or are new rise 12px and fade in, the others stay still (B-016).
- Accordion: one open at a time; content height animated with the CSS `grid-template-rows: 0fr → 1fr` trick (allowed exception) + opacity.
- "Still stuck?" card: Ask NirmaanBot (opens chat) · Email `sparc.mpstme@outlook.com` · WhatsApp community.
- "Follow for updates" card below it: LinkedIn · Instagram · Discord.

### 5.12 Final CTA (`#register`) — ink
- Huge line: *"Don't just imagine solutions. Build them. Automate them."*
- **▶ Run workflow** button (very large, lilac, magnetic). On click: button text → `running…`, a mini graph of 5 nodes beside it lights up in sequence (0.6s total), packet reaches the last node `register()` → `done ✓`, then `window.open(register)` **in the same click handler synchronously** (to avoid popup blockers, open first, then play the animation on the page).
- Sub-copy: registration deadline, fee note.

### 5.13 Footer — ink
- SPARC block, email, WhatsApp, Unstop, socials (when provided), "Built by SPARC with ⚙", back-to-top that scrolls with Lenis while the packet "returns" up the nav progress wire.
- Big outlined "NIRMAAN" wordmark at the bottom, always the full word, revealed letter by letter as footer enters.

### 5.14 NirmaanBot UI
- Launcher: bottom-right 56px circle (mobile: above the sticky register pill), node glyph with a slow pulse ring; tooltip "Ask about Nirmaan" first visit only.
- Panel: 380×560 desktop; full-screen sheet on mobile. Header `NirmaanBot · online ●`. Suggested chips: "Who can participate?", "What's in Round 1?", "Show problem statements", "Where is the finale?".
- Messages stream token-by-token; bot bubbles use mono for any dates/links. Typing indicator = three nodes pulsing along a wire.
- Open: scale from launcher origin (0.9→1) + opacity, 250ms. Escape closes, focus returns to launcher.

### 5.15 Sticky mobile register pill
Inspired by Wispr's bottom pill: on mobile after the hero, a pill at the bottom: `Register`, without a countdown (D-032). Hides when the final CTA is in view and when the chat is open.

## 6. Imagery & assets to produce

- OG image (1200×630) via `next/og`: ink bg, blueprint grid, NIRMAAN '27, dates, partner line.
- Favicon: lilac node glyph.
- Noise PNG (64×64 tile).
- Venue blueprint map SVG.
- No stock photos. No AI-generated people.
