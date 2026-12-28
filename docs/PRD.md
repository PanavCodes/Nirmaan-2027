# PRD — Nirmaan '27 Website

| | |
|---|---|
| Owner | Ayaan (SPARC, MPSTME) |
| Status | Draft v1 — 21 Dec 2026 |
| Target launch | **Sat 28 Dec 2026** (before Round 1 opens on 1 Jan 2027) |
| Hard deadline | Live and stable by **31 Dec 2026, 11:59 PM IST** |
| Site lifetime | Until results/after-movie, ~Feb 2027 |

---

## 1. Problem

Nirmaan '27 currently lives on an Unstop listing and a WhatsApp poster. Neither shows what the event *feels* like, neither answers questions at 2 AM, and neither stands out next to the dozens of other hackathons students see in January. We need a destination that:

1. Converts visitors into Unstop registrations.
2. Answers questions (rules, eligibility, problem statements) without the organising team replying to every DM.
3. Signals that SPARC is a serious automation club — the site itself should look like something an automation team would build.

## 2. Goals & success metrics

| Goal | Metric | Target |
|---|---|---|
| Drive registrations | Click-through on "Register" CTAs → Unstop | ≥ 25% of unique visitors |
| Reduce organiser load | % of chatbot sessions that don't end in "email us" | ≥ 70% |
| Be memorable | Shares / screenshots in WhatsApp & LinkedIn | Qualitative; aim for organic reposts |
| Be fast | Lighthouse mobile Performance | ≥ 85 |
| Be accessible | Lighthouse Accessibility, axe violations | ≥ 95, 0 serious/critical |
| Be smooth | Scroll animations on a Redmi/Realme-class phone | No visible jank; ≥ 50fps |

## 3. Audience

- **Primary:** Indian college students (UG/PG), all streams — engineering, management, arts/commerce/sciences, law, medical — mostly on **mobile**, many on mid-range Android, arriving from WhatsApp/Instagram/LinkedIn/Unstop links.
- **Secondary:** Faculty, sponsors and partner companies (I-Foc etc.) who want to judge credibility quickly.
- **Tertiary:** Shortlisted teams needing finale logistics (venue, timing).

## 4. Scope

### In scope (v1, must ship by 28 Dec)

| # | Feature | Priority |
|---|---|---|
| F1 | Single-page site with the sections listed in §5 | P0 |
| F2 | Signature animated hero (node-graph canvas + Devanagari→Latin title morph) | P0 |
| F3 | Scroll-driven pipeline timeline with live date-based status | P0 |
| F4 | Countdown to registration close | P0 |
| F5 | Prizes ("Outputs") with counters and tilt cards | P0 |
| F6 | FAQ with filter tabs + accordion | P0 |
| F7 | Register CTAs everywhere → Unstop (new tab) | P0 |
| F8 | Sticky mobile register pill | P0 |
| F9 | Reduced-motion and no-JS fallbacks | P0 |
| F10 | SEO: metadata, OG image, JSON-LD `Event` schema | P0 |
| F11 | NirmaanBot chatbot (event + problem statement Q&A) | P1 — ship by 31 Dec |
| F12 | Problem statements section with locked "unlocking" state until released | P1 |
| F13 | Custom cursor, magnetic buttons, preloader | P1 |
| F14 | Team-size interactive "who can join" widget | P2 |
| F15 | Analytics (Vercel Analytics, privacy-friendly) | P2 |

### Out of scope (v1)

- Registration/payment on our site (Unstop handles it — fee ₹300 per team, see Open Questions).
- User accounts, login, dashboards, submissions.
- CMS. Content is TypeScript files in the repo.
- Results/winners page (could be a v2 after 30 Jan, modelled on OpenAI Build Week's winners grid).
- Multi-language UI (Devanagari is used decoratively only).

## 5. Information architecture (one page, anchor nav)

Order is fixed. Full interaction spec per section is in `docs/DESIGN.md`.

| # | Section | Anchor | Purpose |
|---|---|---|---|
| 0 | Preloader | — | "Initialising workflow…" (≤1.2s, once per session) |
| 1 | Nav | — | Anchors + Register; wire-style scroll progress |
| 2 | Hero | `#top` | Title, tagline, countdown, 2 CTAs |
| 3 | Ticker | — | Velocity-reactive marquee of key facts |
| 4 | The Brief | `#about` | "Manual steps removed" scroll story |
| 5 | Problem Statements | `#problems` | Track nodes; locked until release |
| 6 | Pipeline (Timeline) | `#timeline` | Rounds as a running workflow |
| 7 | Outputs (Prizes) | `#prizes` | Prize podium + special awards |
| 8 | Who Can Join | `#eligibility` | Team-size widget + eligibility chips |
| 9 | Partners | `#partners` | Logos |
| 10 | Venue | `#venue` | Finale location, map |
| 11 | FAQ | `#faq` | Filterable accordion + "still stuck?" |
| 12 | Final CTA | `#register` | "Run the workflow" button |
| 13 | Footer | — | Contact, socials, credits |
| ∞ | NirmaanBot | — | Floating chat launcher, all pages |

## 6. Functional requirements

**FR-1 Countdown.** Counts down to the registration deadline from `src/content/event.ts`. Shows DD:HH:MM:SS with flip/roll digits. After the deadline it switches to "Registrations closed" and the hero CTA changes to "View timeline". Computed client-side in IST (`Asia/Kolkata`); server renders a static fallback to avoid hydration mismatch.

**FR-2 Pipeline status.** Each timeline node computes `done | running | queued` from current IST time vs its start/end. Status badge updates on load (no live ticking needed).

**FR-3 Register CTAs.** All point to `links.register` (Unstop). `target="_blank" rel="noopener"`. Fire analytics event `register_click` with `location` prop.

**FR-4 Problem statements.** If `problemStatements.length === 0` or `releaseAt` is in the future, show locked nodes ("Unlocking 1 Jan, 12:00 PM IST") with a scramble-text animation. When released, show cards → drawer with full statement, "Ask NirmaanBot about this" button that opens the bot pre-filled.

**FR-5 FAQ.** Categories: All / The Hackathon / Rounds & Judging / Teams & Eligibility / Logistics. Deep-linkable (`#faq-<slug>`). FAQPage JSON-LD.

**FR-6 NirmaanBot.** See `docs/CHATBOT.md`. Must: stream responses, stay on topic, never invent facts, offer email/WhatsApp handoff, rate-limited, degrade to FAQ search when API is unavailable.

**FR-7 Reduced motion.** With `prefers-reduced-motion: reduce`: no Lenis, no parallax, no canvas animation (static frame), no preloader, no cursor, counters show final values. Site must be fully usable.

**FR-8 No-JS.** All content readable and all links working with JS disabled (sections render server-side; animations are progressive enhancement). Initial hidden states are applied by a `.js` class on `<html>`, never by default CSS.

**FR-9 SEO/share.** Title, description, canonical, OG/Twitter image (1200×630, generated via `next/og`), JSON-LD `Event` (name, dates, location, organizer, offers url), `robots.txt`, `sitemap.xml`.

## 7. Non-functional requirements

- **Performance budget:** initial JS ≤ 180 KB gzip; LCP ≤ 2.5s (Moto G Power / 4G throttle); CLS ≤ 0.05; fonts self-hosted, `font-display: swap`, ≤ 4 font files preloaded.
- **Devices:** 360px → 1920px. Test 360×800, 390×844, 768×1024, 1440×900.
- **Browsers:** Chrome/Edge/Safari/Firefox latest 2; Samsung Internet.
- **Accessibility:** WCAG 2.2 AA. Keyboard-navigable chatbot and FAQ, focus rings visible, all canvas content decorative (`aria-hidden`) with text equivalents.
- **Security:** API key server-side only; chat input validated (zod, ≤ 500 chars); rate limiting; no PII stored.
- **Cost:** Chatbot ≤ ₹1,500 total for the event. Cheapest capable model, short responses, prompt caching on the system prompt.

## 8. Risks

| Risk | Mitigation |
|---|---|
| Problem statements not ready by launch | Locked state is a feature, not a gap (FR-4). |
| Animation jank on low-end phones | Device-tier detection: `navigator.hardwareConcurrency <= 4` or Save-Data → "lite" mode (fewer particles, no cursor, no Lenis). |
| Chatbot hallucinates rules | Closed-book prompt over `src/content/`, explicit "I don't know → contact" rule, eval set in `docs/CHATBOT.md`. |
| Chatbot abused / cost spike | Rate limit + max tokens + daily spend cap kill-switch env var. |
| Content drift between poster, Unstop and site | `src/content/` is the single source; Open Questions below must be resolved by organisers. |

## 9. Open questions (organisers must answer — do not guess)

| # | Question | Why it matters | Current placeholder |
|---|---|---|---|
| Q1 | Registration deadline: poster says **21 Jan 2027**, Unstop shows Round 1 submissions until **23 Jan 11:59 PM**. Is registration closing 21 Jan and submission 23 Jan? What time on 21 Jan? | Countdown target | `2027-01-21T23:59:00+05:30` |
| Q2 | Finale timing: Unstop says **8:00 AM – 6:00 PM**, poster says **10:00 AM onwards**. Which is right (reporting vs start)? | Timeline + venue | Show "Reporting 8:00 AM · Kick-off 10:00 AM" only if confirmed; else "From 10:00 AM" |
| Q3 | Registration fee: Unstop shows **₹300**. Per team or per person? Show it on the site? | FAQ | "₹300 registration fee (per team) — confirm on Unstop" |
| Q4 | Problem statements: count, titles, full text, release date/time. **The hero countdown runs to this time since D-032, so it needs confirming first.** | F12 + chatbot knowledge + countdown | Locked state, release `2027-01-01T12:00:00+05:30` |
| Q5 | Presentation format/template link for Round 1. | FAQ + bot | "Format will be shared by organisers" |
| Q6 | Judging criteria and weights. | FAQ + bot | Not shown |
| Q7 | Logo files (SVG) for SPARC, SheBuilds, Notion, Unstop, I-Foc, Dr. Rashel — and permission to display them. | Partners section | Text wordmarks |
| Q8 | Does SPARC have brand colours/logo guidelines? | DESIGN tokens | Use DESIGN.md palette |
| Q9 | Domain: `nirmaan27.in`? subdomain of college? Vercel default? | SEO/OG | `nirmaan27.vercel.app` |
| Q10 | Which Unstop URL — clean canonical or a referral link (`lb=…`)? The poster's link carries a personal referral code. | Attribution | Clean URL + `utm_source=website` |
| Q11 | Social handles (Instagram/LinkedIn) for SPARC. | Footer | Hidden until provided |
| Q12 | Chatbot budget + whose API key. | F11 | Anthropic, Haiku tier |
| Q13 | Is accommodation/food/travel provided for outstation finalists? | FAQ (very common question) | "Contact organisers" |
| Q14 | Prize distribution: "within 14 days after the event" — keep on site? | FAQ | Yes |
| Q15 | Can teams change members after registering? Can one person be in two teams? | FAQ | Not shown |
| Q16 | Who triggers a site rebuild at the problem-statement release (1 Jan 2027, 12:00 PM IST)? Statements are only included in a build made after that time (D-023), so the statements must be in `src/content/problem-statements.ts` *and* a redeploy must run at release (Vercel deploy hook on a schedule, or a person). | Problems section | Locked until someone redeploys |
| Q17 | **Changes the user gave in chat on 22 Dec 2026, already on the site; `CONTENT.md` still has the old version:** Zepto is a partner; "Industry Connect" is now "Internship opportunities" without "including I-Foc"; Instagram `sparc_mpstme` and LinkedIn `company/sparc-mpstme` (answers Q11); the hero countdown runs to the problem statement release, not to registration closing (D-032, also changes FR-1). | CONTENT.md §1, §5, §7, §9; PRD FR-1 | Site follows the user |
| Q18 | Each partner's official title (all say "Partner"), and a larger **I-Foc** logo (the file we got is 248 px wide). SheBuilds and I-Foc logos came from the user on 22 Dec 2026; I-Foc's description is the line in its logo. Logos of Notion, Unstop, Zepto and Dr. Rashel come from their own sites; permission to display them is still Q7. | Partners section | "Partner" for all |
| Q19 | Unstop shows the finale as **08:00 AM to 06:00 PM**; the site says from 10:00 AM (to be confirmed). Which is right? | Timeline, venue, bot | 10:00 AM, unconfirmed |

**Answered 27 Dec 2026** (Unstop listing + organisers): Q1 20 Jan, 11:59 PM · Q2/Q19 8:00 AM to 6:00 PM · Q3 ₹300 per team · Q4 release 1 Jan, 12:00 PM (three statements, final; text still to be added) · Q6 judging criteria: not shown, by the organisers' choice · Q13 no travel or stay (food undecided: say nothing about it) · Q15 no team changes, one team per person · Q16 the organisers' team redeploys · Q18 titles: Notion is Documentation Partner; I-Foc, Dr. Rashel and Zepto are Talent Partners.
**On hold until after 1 Jan:** Q5 presentation template and any other new submission details (GitHub link, format).
