# CONTENT.md — Single source of truth for every fact and line of copy

> Compiled 21 Dec 2026 from (a) the official WhatsApp poster text and (b) the Unstop listing (updated 17 Dec 2026).
> Mirror this file into `src/content/*.ts` (typed, zod-validated). Components and NirmaanBot read **only** from there.
> Updated 27 Dec 2026 from the Unstop listing (updated 23 Dec 2026) and the organisers' answers.
> ⚠️ = conflict or unconfirmed — see `PRD.md` → Open Questions. Do not resolve these yourself.

## 1. Event identity

| Field | Value |
|---|---|
| Name | Nirmaan '27 |
| Devanagari | निर्माण (meaning: construction / creation) |
| Tagline | Build beyond boundaries. |
| Type | National-level AI & Workflow Automation Hackathon |
| Organiser | Smart Process Automation and Research Club (SPARC), Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai. Always the full names on the site (organisers, 28 Dec 2026) |
| Co-organiser | SheBuilds |
| Partners | SheBuilds (co-organiser) · Notion (Documentation Partner) · I-Foc, Dr. Rashel, Zepto (Talent Partners) · Unstop |
| Format | Online qualifier + on-campus Grand Finale |
| Theme | AI / Workflow Automation |
| Core idea (quote) | "Find a task worth automating, and build a solution that actually delivers." |
| Description | Nirmaan is the flagship hackathon of the Smart Process Automation and Research Club, under the Department of Computer Engineering. It brings together developers, problem-solvers and builders to tackle real-world problems through AI and workflow automation, starting with an online qualifier and ending in an on-campus finale. |

## 2. Dates (all IST, `Asia/Kolkata`)

| Key | Date/time | Source | Note |
|---|---|---|---|
| `registrationOpen` | Open now | Poster | |
| `round1Start` | 1 Jan 2027, 12:00 PM | Unstop | |
| `registrationClose` | 20 Jan 2027, 11:59 PM | Unstop | Replaces the poster's 21 Jan |
| `round1End` | 23 Jan 2027, 11:59 PM | Unstop | |
| `shortlistAnnounce` | 24 Jan 2027 | Both | Email + phone; fixed (organisers, 27 Dec) |
| `finale` | 30 Jan 2027, 8:00 AM to 6:00 PM | Unstop | Replaces the poster's 10:00 AM |
| `problemStatementsRelease` | 1 Jan 2027, 12:00 PM | Unstop | When Round 1 opens |
| `prizesReleasedWithin` | 14 days after the event | Unstop | |

## 3. Rounds

**Round 1 — Online Qualifier** (1 Jan 12:00 PM → 23 Jan 11:59 PM IST)
- Registered teams submit, on Unstop: a presentation of 6 to 8 slides in the Nirmaan '27 template, a demo video of up to 3 minutes, and a GitHub repository with commit history (from the briefs, 1 Jan 2027).
- Submissions are assessed by the organising and evaluation panel.
- Shortlisted teams announced on 24 Jan 2027, notified by email and phone.

**Round 2 — Grand Finale (Offline)** (30 Jan 2027)
- Shortlisted teams present their solutions to the jury at Mukesh Patel School of Technology Management & Engineering, Vile Parle, Mumbai 400056.
- Each team gets 10 minutes to present, then 5 minutes of Q&A.
- Every team member must attend in person, or the team is disqualified.
- Bring (mandatory): laptop and charger, college ID, government ID.

## 4. Teams & eligibility

- Team size: 1–3 members. Solo participation allowed.
- Cross-college teams allowed.
- Teams can't be changed once registered. Each participant can be on only one team.
- Open to students from colleges across India. All skill levels welcome.
- Eligible: Undergraduate, Postgraduate — Engineering, Management, Arts/Commerce/Sciences & others, Law, Medical.
- Registration fee: ₹300 per team. Registration on Unstop.

## 5. Prizes

| Place | Amount | Plus |
|---|---|---|
| 1st | ₹11,000 | Certificate + goodies from Unstop/Notion |
| 2nd | ₹6,000 | Certificate + goodies from Unstop/Notion |
| 3rd | ₹3,000 | Certificate + goodies from Unstop/Notion |
| **Total cash** | **₹20,000** | |

Special:
- **Best All-Girls Team** — in-kind prize from SheBuilds for the best project built by an all-girls team. Certificate.
- **Industry Connect** — businesses that find a team's automation useful can reach out directly for interview or internship opportunities (Pre-Placement Interviews), including I-Foc.
- **Participation certificate** for all participants.
- All prizes and certificates released within 14 days after the event.

Poster summary line (fix typo "prices" → "prizes"): "Cash prizes, in-kind prizes and internship opportunities. Swag from Notion and Unstop for top performers."

## 6. Venue

Mukesh Patel School of Technology Management & Engineering, Vile Parle (West), Mumbai 400056.
Google Maps search link: `https://www.google.com/maps/search/?api=1&query=MPSTME+NMIMS+Vile+Parle+Mumbai`

## 7. Links

| Key | URL | Note |
|---|---|---|
| `register` | `https://unstop.com/p/nirmaan-27-mukesh-patel-school-of-technology-management-and-engineering-nmims-mumbai-1844726?utm_source=website&utm_medium=cta&utm_campaign=nirmaan27` | ⚠️ Q10: poster link carries a personal referral code `lb=L6XnlXkV`; using clean URL + UTM until told otherwise |
| `whatsapp` | `https://chat.whatsapp.com/JUhBayMIVYO00mb2YuXuA7` | Updates community |
| `email` | `mailto:sparc.mpstme@outlook.com` | Queries |
| `instagram` | `https://www.instagram.com/sparc_mpstme/` | |
| `linkedin` | `https://www.linkedin.com/company/sparc-mpstme` | |
| `discord` | `https://discord.gg/enYEtUgJmY` | From Unstop |

## 8. Problem statements

Released 1 Jan 2027, 12:00 PM IST. Order and numbers as given by the organisers (1 Jan 2027). Full text: `src/content/briefs/*.json`, converted word for word from their documents.

| ID | Title | Company | Page |
|---|---|---|---|
| PS-01 | LaunchSync | Dr. Rashel | `/problems/ps-01` |
| PS-02 | FollowThrough | IFOC (Thermaflow) | `/problems/ps-02` |
| PS-03 | Ghost Stock | Zepto | `/problems/ps-03` |
| PS-04 | Campaign Autopilot | Supervity | `/problems/ps-04` |

Files: `public/briefs/` (PDF) and `public/data/` (ZIP). Left out of page and PDF: the evaluation weights (organisers, 27 Dec: don't publish judging criteria; Dr. Rashel's still needed sign-off) and the "Organiser notes" in PS-01. One sentence in PS-01 requirement 9 was cut off in the document ("or t") and ends after "moved".

## 9. Copy blocks

**Hero**
- Eyebrow: `Smart Process Automation and Research Club × SheBuilds present`
- Title: `NIRMAAN '27` (intro from `निर्माण`)
- Tagline: `Build beyond boundaries.`
- Sub: `A national-level AI & Workflow Automation hackathon. Online qualifier, on-campus finale at Mukesh Patel School of Technology Management & Engineering, Mumbai.`
- CTAs: `Register ▶` · `Ask NirmaanBot`
- Countdown label: `Registrations close in`
- Chips: `₹20,000 prize pool` · `Teams of 1–3` · `Open to all colleges`

**The Brief**
- Statement: "Find a task worth automating, and build a solution that actually delivers."
- Manual steps (struck through on scroll): Open spreadsheet · Copy rows · Paste into email · Chase replies · Update tracker · Remind again · Export report · Rename files · Upload to drive · Repeat tomorrow
- Collapsed node: `⚙ Your workflow — runs itself.`
- Paragraph: use §1 Description + "Co-organised with SheBuilds. Starts online on 1 January, ends on our campus in Mumbai on 30 January."

**Problems (locked)**: `Problem statements unlock when Round 1 opens.` · `Unlocking 1 Jan 2027 · 12:00 PM IST`

**Final CTA**: "Don't just imagine solutions. Build them. Automate them. Make an impact." · Button `▶ Run workflow` · Small: `One hackathon. Endless possibilities.`

**Footer**: `Nirmaan '27 is organised by the Smart Process Automation and Research Club, Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai, with SheBuilds.` · `Queries: sparc.mpstme@outlook.com`

## 10. FAQ (draft — answers only from facts above)

**The Hackathon**
1. *What is Nirmaan '27?* — A national-level AI & workflow automation hackathon by the Smart Process Automation and Research Club, Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai, co-organised with SheBuilds. Online qualifier, then an on-campus finale.
2. *What kind of projects should we build?* — Find a task worth automating and build a solution that actually delivers. Pick one of the four problem statements on this site. Each has its full brief, a PDF and sample data.
3. *Do I need AI/ML experience?* — No. All skill levels are welcome.
4. *Is there a registration fee?* — Yes, ₹300 per team, paid on Unstop.

**Rounds & Judging**
5. *What do we submit in Round 1?* — Three things, on Unstop: a presentation of 6 to 8 slides in the Nirmaan '27 template, a demo video of up to 3 minutes, and a GitHub repository with commit history.
6. *When is Round 1?* — 1 Jan 2027, 12:00 PM to 23 Jan 2027, 11:59 PM IST.
7. *When are results out?* — 24 Jan 2027. Shortlisted teams are notified by email and phone.
8. *What happens at the finale?* — Shortlisted teams present to the jury in person at Mukesh Patel School of Technology Management & Engineering, Mumbai, on 30 Jan 2027, 8:00 AM to 6:00 PM IST. Each team gets 10 minutes to present, then 5 minutes of Q&A. Every team member must attend.
   - *What should we bring to the finale?* — Your laptop and charger, college ID and a valid government ID. All of these are mandatory.

**Teams & Eligibility**
9. *How big can a team be?* — Teams have 1 to 3 members. Solo is allowed.
10. *Can my teammates be from other colleges?* — Yes, cross-college teams are allowed.
    - *Can we change our team after registering?* — No. Teams can't be changed once registered.
    - *Can I be in more than one team?* — No. Each participant can be on only one team.
11. *Who can participate?* — UG and PG students from any college in India, across engineering, management, arts/commerce/sciences, law and medical streams.

**Logistics**
12. *Where is the finale?* — Mukesh Patel School of Technology Management & Engineering, Vile Parle (W), Mumbai 400056.
13. *When do winners get prizes?* — Within 14 days after the event.
14. *Is travel/stay provided?* — No, travel and stay are not provided.
15. *How do I get updates?* — Join the WhatsApp community or our Discord, and watch your email/phone.
