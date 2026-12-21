# MENTAL-MODEL.md — How this site works, in plain English

Read this when you feel you've lost track of your own app.

## The one-sentence version

It's a **single, mostly static web page** about Nirmaan '27 whose facts all come from **one folder** (`src/content/`), with **animations layered on top** that never hide content, a **register button that just sends people to Unstop**, and a **small chatbot** that answers questions by reading that same content folder.

## The five moving parts

**1. The content folder is the brain.**
Every date, prize, link, FAQ and problem statement lives in `src/content/`. The page reads it to show text. The chatbot reads it to answer questions. Change a date there and both update. If something is wrong on the site, it's wrong in that folder.

**2. The page is built on the server, then "brought to life" in the browser.**
When someone opens the site, Vercel sends ready-made HTML with all the text already inside — readable even if JavaScript fails. Then small pieces of JavaScript ("islands") wake up and add the motion: smooth scrolling, the node-graph in the hero, the wire with the glowing packet, the countdown. If someone prefers reduced motion or has a slow phone, the islands do less or nothing — the page still works.

**3. Scrolling is the remote control.**
Lenis makes scrolling smooth. GSAP's ScrollTrigger watches how far you've scrolled and plays or scrubs animations: the wire draws itself, the packet travels, sections "execute" and turn green, manual steps get crossed out, the timeline slides sideways. Scroll back up and scrubbed things rewind.

**4. Time decides some states.**
The site checks today's date in Indian time and decides: is Round 1 queued, running or done? Are registrations still open (show countdown) or closed? Are problem statements released (show cards) or locked? No server needed — it's arithmetic against dates in the content folder.

**5. The chatbot is a well-briefed receptionist.**
When you send a message, the browser posts it to our one server route (`/api/chat`). The server checks you're not spamming (rate limit), then sends Claude: strict rules + the whole content folder as JSON + your last few messages. Claude replies only from that info, streaming word by word back to the panel. If it doesn't know, it says so and gives the email. If the bot is switched off or broken, the panel shows matching FAQs instead. Nothing you type is saved on our side.

## What the site does NOT do

- It doesn't register anyone, take payments or store emails — **Unstop does that**.
- It has no database, no login and no admin panel.
- It never makes up facts — missing info shows as "TBA" or "to be confirmed".

## If X breaks, look at Y

| Symptom | Look at |
|---|---|
| Wrong date/prize/link anywhere | `src/content/` (then `docs/CONTENT.md`) |
| Animation stuck / content invisible | That section's island in `src/components/motion/`; check `html.js` class and reduced-motion path |
| Pins/scroll positions off | `smooth-scroll-provider.tsx` (Lenis↔ScrollTrigger sync), fonts loading → `ScrollTrigger.refresh()` |
| Countdown wrong | target in `src/content/dates.ts`, helpers in `src/lib/time.ts` (IST!) |
| Bot says "resting" | Vercel env: `CHAT_ENABLED`, `ANTHROPIC_API_KEY`; provider status |
| Bot answers something wrong | The content it was given (`lib/chat/knowledge.ts`) or the rules (`system-prompt.ts`); add a test to `chat-evals.json` |
| Site down after deploy | ROLLBACK.md §8 — promote previous deployment |

## Glossary

- **Node** — a box in the workflow visual; each page section is one.
- **Wire / packet** — the line down the page and the glowing dot travelling along it.
- **Island** — a small client-side component that adds interactivity to server-rendered HTML.
- **Pin** — holding a section still on screen while scrolling drives its animation.
- **Scrub** — animation progress tied directly to scroll position.
- **Tier** — `full`, `lite`, `reduced`: how much motion this device gets.
- **Context-stuffing** — giving the AI all the knowledge in its prompt instead of searching a database.
